#!/usr/bin/env bash
# The whole reel in one run, the channel way: soft-town look, af_heart voice, Nathan's music, one-word yellow captions,
# picture checks before the render, a cover frame and a QA report. Run from the project folder (a copy of
# templates/soft-town with your story in story/ and src/story/):
#   bash <skill>/scripts/build.sh [voice] [speed]
# Settings (environment): BGM (music, default Nathan's edit; YouTube cut: BGM=/mnt/project-files/reels/music/youtube-safe-bgm.wav),
#   CONCURRENCY (4), CHUNK (frames per render chunk, 450), FORCE=1 (render even if the shot lint has FAIL lines),
#   SKIP_VOICE=1 (keep story/voice/ from an earlier run, e.g. after fixing shots only).
# Re-running is safe: frames already rendered are kept, so after a crash or restart the render carries on where it stopped.
# Needs: node 20+, ffmpeg, python 3.12 with kokoro + faster-whisper (the offline kit installs all of it).
set -euo pipefail
SKILL="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PY="${PYTHON:-python3}"; VOICE="${1:-af_heart}"; SPEED="${2:-1.3}"
CONC="${CONCURRENCY:-4}"; CHUNK="${CHUNK:-450}"
mkdir -p story/voice audio out/frames out/final out/qa out/checks out/captions public

if [ -z "${SKIP_VOICE:-}" ]; then
  echo "1/9 voice";      "$PY" "$SKILL/scripts/tts.py" "$VOICE" "$SPEED" story/voice/voice.wav
  # trims only dead air: pauses over 0.7 s become 0.5 s, the script's own "..." and [pause] breaths stay
  ffmpeg -y -v error -i story/voice/voice.wav -af "silenceremove=stop_periods=-1:stop_duration=0.7:stop_threshold=-45dB:stop_silence=0.5" -ar 48000 story/voice/voice_t.wav
  echo "2/9 word times"; "$PY" "$SKILL/scripts/words.py" | head -3
else echo "1-2/9 voice and word times: kept (SKIP_VOICE)"; fi
cp story/voice/words.json src/story/words.json

echo "3/9 sound"
for n in in-this-town-huss huss-huss-huss; do [ -f "audio/$n.wav" ] || ffmpeg -y -v error -i "$SKILL/assets/audio/$n.mp3" -ac 2 -ar 48000 "audio/$n.wav"; done
"$PY" "$SKILL/scripts/mix.py"
ffmpeg -y -v error -i audio/mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 audio/mix.wav
cp audio/mix.wav public/mix.wav   # for previews in Remotion Studio
FRAMES=$(node -p "require('./src/story/meta.json').frames")

echo "4/9 picture checks (references/qa.md)"
if ! COMP=ReelLint node lint.mjs out/checks/lint.md; then
  [ -n "${FORCE:-}" ] || { echo "shot lint has FAIL lines: fix them (out/checks/lint.md) or run with FORCE=1"; exit 1; }
fi
COMP=Proportions node stills.mjs out/checks/prop_ 0,1,2,3 0.5 | grep -E "^(PROPORTIONS|OK|WARN|FAIL)" || true
COMP=ReelLineup node stills.mjs out/checks/lineup_ 0,1 0.5 | grep -E "^(LINEUP|OK|BEAT|WARN|FAIL)" || true
COMP=ReelTurnaround node stills.mjs out/checks/turn_ all 0.5 | grep -E "^(TURNAROUND|OK|WARN|FAIL)" || true

echo "5/9 frames: $FRAMES at 1080x1920, $CHUNK a chunk (software GL, about 1 frame a second at concurrency 4)"
for ((a = 0; a < FRAMES; a += CHUNK)); do
  b=$((a + CHUNK - 1)); [ $b -ge $FRAMES ] && b=$((FRAMES - 1))
  have=$(ls out/frames 2>/dev/null | awk -F'[-.]' -v a=$a -v b=$b '$1=="f" && $2+0>=a && $2+0<=b' | wc -l)
  [ "$have" -eq $((b - a + 1)) ] && { echo "  frames $a-$b: already rendered"; continue; }
  rm -rf out/chunk && mkdir -p out/chunk
  npx remotion render src/index.ts Reel out/chunk --sequence --frames=$a-$b --image-format=jpeg --jpeg-quality=95 \
    --gl=swangle --concurrency "$CONC" --timeout 240000 --muted --log=error
  # Remotion names chunk frames element-<n>.jpeg (padding varies); give every frame one fixed name: f-00042.jpeg
  for p in out/chunk/*.jpeg; do n=$(basename "$p" .jpeg); n=${n##*-}; mv "$p" "out/frames/f-$(printf %05d $((10#$n))).jpeg"; done
  echo "  frames $a-$b done"
done

echo "6/9 encode"
ffmpeg -y -v error -framerate 30 -i out/frames/f-%05d.jpeg -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 16 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart out/final/clean.mp4

echo "7/9 captions (house style: one lowercase yellow word)"
"$PY" "$SKILL/scripts/captions.py" story/voice/words.json out/captions --w 1080 --h 1920 --frames "$FRAMES" \
  --max-words 1 --case lower --fill FFEE2E --stroke-k 0.2 --variation Black --font public/Montserrat.ttf \
  --size 0.042 --y 0.68 --max-width 0.62 ${KEYS:+--keys "$KEYS"} | tee out/captions/log.txt | tail -2
if grep -q "WARNING" out/captions/log.txt; then echo "caption outside the safe zone: lower --max-width"; exit 1; fi
ffmpeg -y -v error -i out/final/clean.mp4 -i out/captions/captions_alpha.mov -filter_complex "[0:v][1:v]overlay=format=auto" \
  -map 0:a:0 -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart out/final/captioned.mp4
nf() { ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$1"; }
NC=$(nf out/final/clean.mp4); NK=$(nf out/captions/captions_alpha.mov); NO=$(nf out/final/captioned.mp4)
if [ "$NC" != "$NK" ] || [ "$NC" != "$NO" ]; then
  echo "ERROR frame counts differ: video $NC, captions $NK, captioned $NO (a short caption clip freezes its last word)"; exit 1; fi

echo "8/9 cover frame"
COMP=Cover node stills.mjs out/final/cover_ 0 1 >/dev/null && mv out/final/cover_0000.jpg out/final/cover.jpg

echo "9/9 QA"; "$PY" "$SKILL/scripts/short_qa.py" out/final/captioned.mp4 out/qa | head -8
cp audio/cues.md out/final/cues.md
echo "done: out/final/captioned.mp4 (post this), clean.mp4, cover.jpg, cues.md; checks in out/checks/, QA in out/qa/"
