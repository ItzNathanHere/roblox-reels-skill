# Dance mode voice: narration with silent gaps where the dances go, plus the timeline and word times.
#   python dance_voice.py [voice] [speed]      (run from the project folder; reads story/script.txt)
# Script lines are narration, except dance lines:   [dance <who> <move> <beats> <bpm>]
# A dance gets a silent gap of beats*60/bpm seconds (plus a short breath either side); its song plays there (dance_mix.py).
# Writes story/voice/voice.wav (48 kHz), story/voice/timeline.json and story/voice/words.json (narration lines only,
# numbered from 0 skipping dance lines, same format as words.py).
import sys, json, re, difflib, numpy as np, soundfile as sf
from scipy.signal import resample_poly
voice = sys.argv[1] if len(sys.argv) > 1 else "af_heart"; speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
LEAD, TAIL = 0.35, 0.45  # breath before a dance starts / after it ends
raw = [l.strip() for l in open("story/script.txt") if l.strip()]
from kokoro import KPipeline
p = KPipeline(lang_code="a"); SR = 24000
out = [np.zeros(int(SR * 0.05))]; t = 0.05; timeline = []; lines = []
for l in raw:
    m = re.match(r"\[dance\s+(\S+)\s+(\S+)\s+([\d.]+)\s+([\d.]+)\]", l)
    if m:
        who, move, beats, bpm = m.group(1), m.group(2), float(m.group(3)), float(m.group(4))
        d = beats * 60 / bpm; out.append(np.zeros(int(SR * (LEAD + d + TAIL))))
        timeline.append({"kind": "dance", "who": who, "move": move, "beats": beats, "bpm": bpm, "s": round(t + LEAD, 3), "e": round(t + LEAD + d, 3)})
        t += LEAD + d + TAIL; continue
    a = np.concatenate([np.asarray(x) for _, _, x in p(l, voice=voice, speed=speed)])
    # trim the model's own leading/trailing silence so the gaps are ours
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 1200] if len(nz) else a
    timeline.append({"kind": "say", "line": len(lines), "s": round(t, 3), "e": round(t + len(a) / SR, 3)})
    lines.append(l); out.append(a); t += len(a) / SR
    gap = 0.5 if l.endswith("...") or l.endswith("turn.") else 0.16
    out.append(np.zeros(int(SR * gap))); t += gap
y = np.concatenate(out); y = y / max(1e-6, np.abs(y).max()) * 0.89
y48 = resample_poly(y, 2, 1)
import os; os.makedirs("story/voice", exist_ok=True)
sf.write("story/voice/voice.wav", y48, 48000)
open("story/voice/script_lines.txt", "w").write("\n".join(lines) + "\n")
json.dump({"total": round(len(y) / SR, 3), "segments": timeline}, open("story/voice/timeline.json", "w"), indent=1)
print("voice", round(len(y) / SR, 2), "s;", sum(1 for s in timeline if s["kind"] == "dance"), "dances")

# word times: whisper over the whole voice, aligned to the narration words
from faster_whisper import WhisperModel
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = wm.transcribe("story/voice/voice.wav", word_timestamps=True)
hw = [w for s in segs for w in s.words]
sw = [(tok, li) for li, l in enumerate(lines) for tok in l.split()]
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
A = [norm(w) for w, _ in sw]; B = [norm(w.word) for w in hw]
times = [None] * len(A)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(a=A, b=B, autojunk=False).get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): times[i1 + k] = (hw[j1 + k].start, hw[j1 + k].end)
    elif tag == "replace":
        s, e = hw[j1].start, hw[j2 - 1].end
        for k in range(i2 - i1): times[i1 + k] = (s + (e - s) * k / (i2 - i1), s + (e - s) * (k + 1) / (i2 - i1))
# anything whisper missed: spread it over its own line's span from the timeline
span = {s["line"]: (s["s"], s["e"]) for s in timeline if s["kind"] == "say"}
for li in span:
    idx = [i for i, (_, l) in enumerate(sw) if l == li]
    for n, i in enumerate(idx):
        if times[i] is None or not (span[li][0] - 0.3 <= times[i][0] <= span[li][1] + 0.3):
            a, b = span[li]; times[i] = (a + (b - a) * n / len(idx), a + (b - a) * (n + 1) / len(idx))
json.dump([{"w": w, "line": li, "s": round(t[0], 3), "e": round(t[1], 3)} for (w, li), t in zip(sw, times)], open("story/voice/words.json", "w"), indent=0)
for s in timeline:
    print(f"{s['s']:7.2f}-{s['e']:7.2f}", f"DANCE {s['who']} {s['move']}" if s["kind"] == "dance" else lines[s["line"]])
