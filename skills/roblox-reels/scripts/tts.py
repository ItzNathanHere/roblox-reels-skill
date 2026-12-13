# Voice: Kokoro reads story/script.txt, one line at a time.   python tts.py [voice] [speed] [out.wav]
# Run from the project folder. Defaults: af_heart (the channel voice), speed 1.3, story/voice/voice.wav (24 kHz).
# Pauses: a line ending in "..." gets a long breath (0.45 s); "[pause]" or "[pause 0.8]" at the end of a line sets the gap
# after it in seconds (the marker is not spoken). Every other line gets a short breath (0.12 s).
# Also writes story/voice/script_lines.txt: the spoken lines, markers removed (words.py and captions read it).
import os, re, sys, numpy as np, soundfile as sf
from kokoro import KPipeline
voice = sys.argv[1] if len(sys.argv) > 1 else "af_heart"
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.3
out = sys.argv[3] if len(sys.argv) > 3 else "story/voice/voice.wav"
PAUSE = re.compile(r"\s*\[pause(?:\s+([\d.]+))?\]\s*$", re.I)
lines, gaps = [], []
for raw in open("story/script.txt", encoding="utf-8"):
    l = raw.strip()
    if not l or l.startswith("#"): continue
    m = PAUSE.search(l)
    if m: l = PAUSE.sub("", l); gaps.append(float(m.group(1) or 0.6))
    else: gaps.append(0.45 if l.endswith("...") else 0.12)
    lines.append(l)
p = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
sr = 24000; chunks = [np.zeros(int(sr * 0.05))]
for l, gap in zip(lines, gaps):
    for _, _, a in p(l, voice=voice, speed=speed):
        chunks.append(np.asarray(a))
    chunks.append(np.zeros(int(sr * gap)))
y = np.concatenate(chunks)
y = y / max(1e-6, np.abs(y).max()) * 0.89
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
sf.write(out, y, sr)
open(os.path.join(os.path.dirname(out) or ".", "script_lines.txt"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
words = sum(len(l.split()) for l in lines)
print(f"{out}: {len(y) / sr:.1f} s, {words} words, {words / (len(y) / sr) * 60:.0f} wpm (target ~195 incl. pauses)")
