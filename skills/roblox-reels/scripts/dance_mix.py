# Dance mode sound bed: the narration over the music bed, with the bed ducked under the voice and faded right out
# for every dance (the dance's own song plays there; the reel's composition adds the songs from look/moves.ts).
#   python dance_mix.py <music.wav> [out.wav] [--songs songs.json --dir <songs folder>]
# Run from the project folder, after dance_voice.py. Reads story/voice/voice.wav + story/voice/timeline.json.
# Output: 48 kHz stereo, timeline length + 1.2 s. With --songs, the dance songs are mixed in too (for the final
# mux when frames are rendered muted): songs.json maps move name -> [song file, first downbeat in seconds], the
# same values as the move's `song` in look/moves.ts / moves2.ts.
import sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000
args = sys.argv[1:]; opt = {}
for k in ("--songs", "--dir"):
    if k in args: i = args.index(k); opt[k] = args[i + 1]; del args[i:i + 2]
bgm_path = args[0]; out = args[1] if len(args) > 1 else "public/mix.wav"
tl = json.load(open("story/voice/timeline.json")); N = int((tl["total"] + 1.2) * SR)
v, sr = sf.read("story/voice/voice.wav", always_2d=True); v = v[:, 0]
if sr != SR: v = resample_poly(v, SR, sr)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
m, sr = sf.read(bgm_path, always_2d=True)
if sr != SR: m = resample_poly(m, SR, sr, axis=0)
if m.shape[1] == 1: m = np.repeat(m, 2, 1)
# loop with a 2 s crossfade if the reel is longer than the music
while len(m) < N:
    xf = 2 * SR; r = np.linspace(0, 1, xf)[:, None]
    m = np.concatenate([m[:-xf], m[-xf:] * (1 - r) + m[:xf] * r, m[xf:]])
m = m[:N]
# duck under speech (-7 dB bed, -13 dB while talking), zero during dances with 0.3 s fades
act = uniform_filter1d(maximum_filter1d((np.abs(voice) > 0.02).astype(float), int(0.25 * SR)), int(0.1 * SR))
gain = 10 ** ((-7 - 6 * act) / 20)
dz = np.ones(N); fade = int(0.3 * SR)
for s in tl["segments"]:
    if s["kind"] != "dance": continue
    a, b = int((s["s"] - 0.3) * SR), int((s["e"] + 0.3) * SR)
    dz[max(0, a - fade):a] = np.minimum(dz[max(0, a - fade):a], np.linspace(1, 0, a - max(0, a - fade)))
    dz[a:b] = 0; dz[b:b + fade] = np.minimum(dz[b:b + fade], np.linspace(0, 1, len(dz[b:b + fade])))
y = m * (gain * dz)[:, None] + voice[:, None] * 0.95
if "--songs" in opt:
    table = json.load(open(opt["--songs"]))
    for sg in tl["segments"]:
        if sg["kind"] != "dance": continue
        fn, db = table[sg["move"]]; a, sr = sf.read(f'{opt["--dir"]}/{fn}', always_2d=True)
        if sr != SR: a = resample_poly(a, SR, sr, axis=0)
        if a.shape[1] == 1: a = np.repeat(a, 2, 1)
        n = int((sg["e"] - sg["s"] + 0.45) * SR); clip = a[int(db * SR): int(db * SR) + n]
        env = np.ones(len(clip)); f0 = min(len(clip), int(0.4 * SR)); env[-f0:] = np.linspace(1, 0, f0); env[:int(0.01 * SR)] = np.linspace(0, 1, int(0.01 * SR))
        st = int(sg["s"] * SR); e = min(N, st + len(clip)); y[st:e] += clip[:e - st] * env[:e - st, None] * 0.8
y = y / max(1e-6, np.abs(y).max()) * 0.9
import os; os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
sf.write(out, y.astype(np.float32), SR)
print(out, round(N / SR, 2), "s")
