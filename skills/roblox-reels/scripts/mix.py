# Sound: the voice, the music bed ducked under it, and sound effects on words.   Run from the project folder:
#   python mix.py [--bgm music.wav] [--voice story/voice/voice_t.wav] [--words story/voice/words.json]
#                 [--events story/sfx.txt] [--out audio/mix_raw.wav] [--meta src/story/meta.json] [--tail 1.5] [--fps 30]
# Music: --bgm, else $BGM, else Nathan's edit /mnt/project-files/roblox-background-music.WAV (the channel default; for a
# YouTube cut use BGM=/mnt/project-files/reels/music/youtube-safe-bgm.wav). Starts at 0:00, ducked to -7 dB with -13 dB
# under speech, loops with a 2 s crossfade only if the reel is longer than the track, fades out over the last 1.3 s.
# Events (story/sfx.txt), one per line, '#' for comments:   <line> <word> <sound> [gain] [frames offset]
#   sounds: pop ding ding-low thump thump-low saw boing whoosh whoosh3 whoosh-down, and quiet / back (music drops to
#   silence from the quiet word to the back word, for the "nothing. Silence." beat). Line and word count from 0.
# Writes the mix (48 kHz stereo, exact reel length), audio/cues.md and the reel length in frames (--meta, read by story.ts).
import argparse, json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, lfilter
from scipy.ndimage import maximum_filter1d, uniform_filter1d
ap = argparse.ArgumentParser()
ap.add_argument("--bgm", default=os.environ.get("BGM", "/mnt/project-files/roblox-background-music.WAV"))
ap.add_argument("--voice", default="story/voice/voice_t.wav"); ap.add_argument("--words", default="story/voice/words.json")
ap.add_argument("--events", default="story/sfx.txt"); ap.add_argument("--out", default="audio/mix_raw.wav")
ap.add_argument("--meta", default="src/story/meta.json"); ap.add_argument("--tail", type=float, default=1.5)
ap.add_argument("--fps", type=int, default=30); ap.add_argument("--sfx-dir", default="audio")
a = ap.parse_args()
SR, FPS = 48000, a.fps

def load(p):
    y, sr = sf.read(p, always_2d=True)
    if sr != SR: y = resample_poly(y, SR, sr, axis=0)
    return y if y.shape[1] == 2 else np.repeat(y[:, :1], 2, 1)

voice = load(a.voice)[:, 0]
frames = int(np.ceil((len(voice) / SR + a.tail) * FPS)); N = int(frames / FPS * SR)
v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]
words = json.load(open(a.words)); byline = {}
for w in words: byline.setdefault(w["line"], []).append(w)
def W(line, word):  # frame of a word's start
    ws = byline[line]; return round(ws[min(word, len(ws) - 1)]["s"] * FPS)
fr = lambda f: int(f / FPS * SR)

# music: loop with a crossfade if needed
m = load(a.bgm)
while len(m) < N:
    xf = 2 * SR; r = np.linspace(0, 1, xf)[:, None]
    m = np.concatenate([m[:-xf], m[-xf:] * (1 - r) + m[:xf] * r, m[xf:]])
m = m[:N]

# synthesized effects
rng = np.random.default_rng(3)
T = lambda d: np.arange(int(d * SR)) / SR
def env(n, at=0.004, d=0.12): x = np.arange(n) / SR; return np.minimum(1, x / at) * np.exp(-x / d)
def pop():
    x = T(0.16); f = 900 * np.exp(-x * 9) + 380; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.002, 0.05)
def ding(p=1320):
    x = T(0.6); return (np.sin(2 * np.pi * p * x) + 0.4 * np.sin(2 * np.pi * p * 2.01 * x)) * env(len(x), 0.002, 0.18) * 0.6
def thump(p=70):
    x = T(0.45); f = p * (1 + 2 * np.exp(-x * 30)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.002, 0.14) * 1.2
def saw(d=0.75):
    x = T(d); n = rng.standard_normal(len(x)); g = (np.sin(2 * np.pi * 5.5 * x) > 0).astype(float) * 0.8 + 0.2
    b, c = butter(2, [1200 / (SR / 2), 5000 / (SR / 2)], "band"); return lfilter(b, c, n) * g * 0.5 * np.minimum(1, x / 0.02)
def boing():
    x = T(0.5); f = 220 + 160 * np.sin(2 * np.pi * 9 * x) * np.exp(-x * 5); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.003, 0.2) * 0.6
def file(name):
    p = os.path.join(a.sfx_dir, name)
    return load(p) if os.path.exists(p) else None
SOUNDS = {"pop": pop, "ding": ding, "ding-low": lambda: ding(990), "thump": thump, "thump-low": lambda: thump(45), "saw": saw, "boing": boing,
          "whoosh": lambda: file("in-this-town-huss.wav"), "whoosh3": lambda: file("huss-huss-huss.wav"),
          "whoosh-down": lambda: (lambda y: None if y is None else y[::-1].copy())(file("in-this-town-huss.wav"))}
sfx = np.zeros((N, 2)); cues = []; quiet = []
if os.path.exists(a.events):
    for raw in open(a.events, encoding="utf-8"):
        t = raw.split("#")[0].split()
        if not t: continue
        line, word, kind = int(t[0]), int(t[1]), t[2]
        gain = float(t[3]) if len(t) > 3 else 0.7; off = int(t[4]) if len(t) > 4 else 0
        f = W(line, word) + off
        if kind in ("quiet", "back"): quiet.append((kind, f)); cues.append(f"{f:5d}  {f / FPS:6.2f}s  music {kind}"); continue
        if kind not in SOUNDS: raise SystemExit(f"unknown sound '{kind}' in {a.events}; sounds: {', '.join(SOUNDS)}, quiet, back")
        sig = SOUNDS[kind]()
        if sig is None: print(f"skip {kind}: {a.sfx_dir} has no whoosh file"); continue
        if sig.ndim == 1: sig = np.stack([sig, sig], 1)
        s = fr(f)
        if s < 0: sig = sig[-s:]; s = 0
        e = min(N, s + len(sig))
        if s < N: sfx[s:e] += sig[: e - s] * gain
        cues.append(f"{f:5d}  {f / FPS:6.2f}s  {kind} (line {line} word {word})")

# duck the music under the voice, drop it for quiet spans, fade out at the end
act = uniform_filter1d(maximum_filter1d((np.abs(v) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-7 - 6 * act) / 20)
ramp = np.ones(N); q = sorted(quiet, key=lambda x: x[1]); i = 0
while i < len(q):
    if q[i][0] == "quiet":
        s = fr(q[i][1]); e = next((fr(f) for k, f in q[i + 1:] if k == "back"), N)
        ramp[s:e] = 0; d = fr(6); ramp[max(0, s - d):s] = np.minimum(ramp[max(0, s - d):s], np.linspace(1, 0, s - max(0, s - d)))
        d = min(fr(10), N - e); ramp[e:e + d] = np.linspace(0, 1, d)
    i += 1
fade = np.ones(N); nf = min(N, int(1.3 * SR)); fade[-nf:] = np.linspace(1, 0, nf)
mix = np.stack([v, v], 1) + m * (gain * ramp * fade)[:, None] * 0.55 + sfx * 0.5
os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True); sf.write(a.out, mix, SR)
os.makedirs("audio", exist_ok=True)
open("audio/cues.md", "w").write("frame  time    event\n" + "\n".join(sorted(cues)) + "\n")
if a.meta:
    os.makedirs(os.path.dirname(a.meta) or ".", exist_ok=True)
    json.dump({"frames": frames, "fps": FPS}, open(a.meta, "w"))
print(f"{a.out}: {frames} frames ({frames / FPS:.1f} s), music {os.path.basename(a.bgm)}, {len(cues)} cues")
