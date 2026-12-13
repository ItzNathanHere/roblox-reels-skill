# Word times: faster-whisper listens to the voice and every script word gets a start and end time, spelled as in the
# script (whisper's own spelling is ignored).   python words.py [voice.wav] [out.json]
# Run from the project folder after tts.py. Defaults: story/voice/voice_t.wav (the trimmed voice), story/voice/words.json.
# Names: whisper is told the script's own names (capitalised words that don't start a sentence) plus any words in
# story/names.txt (one per line), so it hears this reel's characters and objects correctly.
import json, os, re, sys, difflib
from faster_whisper import WhisperModel
wav = sys.argv[1] if len(sys.argv) > 1 else "story/voice/voice_t.wav"
out = sys.argv[2] if len(sys.argv) > 2 else "story/voice/words.json"
src = "story/voice/script_lines.txt" if os.path.exists("story/voice/script_lines.txt") else "story/script.txt"
lines = [l.strip() for l in open(src, encoding="utf-8") if l.strip() and not l.startswith("#")]
names = []
for l in lines:
    toks = l.split()
    for i, t in enumerate(toks):
        w = re.sub(r"[^A-Za-z'-]", "", t)
        if i > 0 and w[:1].isupper() and not re.search(r"[.!?]$", toks[i - 1]) and w not in ("I", "I'm", "I've", "I'll") and w not in names:
            names.append(w)
if os.path.exists("story/names.txt"):
    names += [n.strip() for n in open("story/names.txt", encoding="utf-8") if n.strip()]
prompt = ", ".join(names[:30]) + "." if names else None
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe(wav, word_timestamps=True, initial_prompt=prompt)
hw = [w for s in segs for w in s.words]
sw = [(t, li) for li, l in enumerate(lines) for t in l.split()]  # (word, line index)
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
A = [norm(w) for w, _ in sw]; B = [norm(w.word) for w in hw]
times = [None] * len(A)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(a=A, b=B, autojunk=False).get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): times[i1 + k] = (hw[j1 + k].start, hw[j1 + k].end)
    elif tag == "replace":
        s, e = hw[j1].start, hw[j2 - 1].end
        for k in range(i2 - i1): times[i1 + k] = (s + (e - s) * k / (i2 - i1), s + (e - s) * (k + 1) / (i2 - i1))
missed = sum(1 for t in times if t is None)
for i, t in enumerate(times):  # anything whisper missed: between its neighbours
    if t is None:
        p = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
        q = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), p + 0.3)
        times[i] = (p, min(q, p + 0.3))
res = [{"w": w, "line": li, "s": round(t[0], 3), "e": round(t[1], 3)} for (w, li), t in zip(sw, times)]
json.dump(res, open(out, "w"), indent=0)
print(f"{out}: {len(res)} words, {missed} filled in; names told to whisper: {', '.join(names) or 'none'}")
for li in range(len(lines)):
    ws = [o for o in res if o["line"] == li]
    print(f"{li:3d} {ws[0]['s']:7.2f}-{ws[-1]['e']:7.2f} {lines[li]}")
