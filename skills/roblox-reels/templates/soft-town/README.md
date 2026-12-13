# Soft-town look kit (the channel's default look)

Everything visual for a reel: world, cast, effects and the render setup. See [../../references/style.md](../../references/style.md).

| Path | What it is |
|---|---|
| `src/look/mat.ts` | Standard materials, rounded boxes, canvas textures, glow and sparkle sprites |
| `src/look/char.ts` | Blocky avatars with rounded heads, chunky hair, logo shirts, drawn faces (plus optional monster forms) |
| `src/look/town.ts` | `SCALE` (every size, measured from the cast) and `checkScale()`. The town: candy street, town-hall square, glass towers, mountains, clouds, forest gate, stadium. `setNight()` switches day/night |
| `src/look/fx.ts` | Bokeh orbs, sparkles, glow rings, "+1" pops |
| `src/look/post.ts` | `useSoftLook()`: tone mapping, soft shadows, fog, bloom. Call once inside `<ThreeCanvas>` |
| `src/Proportions.tsx` | Scale check: four stills of people against doors, windows, fences, lamps, cars, plus the `checkScale()` report |
| `src/look/registry.ts` | `registerProp(obj, kind, name)` and the size range of every kind of prop, measured by `checkScale()` and the Lineup |
| `src/look/qa.ts` | Picture checks that need no rendering: `checkCharSheet()` (turnaround) and `Linter` (per-shot staging) |
| `src/Lint.tsx`, `lint.mjs` | Shot linter: every shot of a story checked in seconds (`makeLint({ make, total, shotOf })`) |
| `src/Turnaround.tsx` | Turnaround sheet per character: 5 body angles, 10 expressions, the face at -60 to 60 degrees, plus the face and eye checks |
| `src/Lineup.tsx` | Lineup sheet: every registered prop next to a person on a 1-unit grid, plus the measured report |
| `src/StyleLab.tsx` | Four reference scenes (10 s). Re-render after any change to the look to compare with `references/style/` |
| `public/Montserrat.ttf` | Caption font (SIL OFL, `public/OFL.txt`) |

## Making a reel with it
The folder is a complete reel project: the look kit plus a short starter story.

| Path | What it is |
|---|---|
| `story/script.txt` | the narration, one sentence per line (`...` or `[pause 0.8]` = a longer breath) |
| `story/sfx.txt` | sound effects on words: `<line> <word> <sound> [gain] [frame offset]` (scripts/mix.py lists the sounds) |
| `story/names.txt` | odd names or words for whisper to listen for (optional) |
| `src/story/story.ts` | the story: cast (`role()` + a new `SEED`), the duck, props, the shot list cut on words (`W(line, word)`), `CARDS` (title cards, number pops) |
| `src/story/Reel.tsx` | the reel composition plus its checks (`ReelLint`, `ReelTurnaround`, `ReelLineup`) and the `COVER` frame |
| `src/story/words.json`, `meta.json` | written by the build (word times; reel length in frames); the sample's are included so it renders as is |

1. Copy this folder, install it (`bash /mnt/project-files/offline-kit/install-offline.sh <folder>`, then `source ~/.reels-kit/env.sh`).
2. Write the script, then the story in `src/story/story.ts` (the sample shows every part; keep the shape).
3. Voice and word times first (`python <skill>/scripts/tts.py`, then `words.py`), so `W()` has real times while you plan shots.
4. Check as you go: `COMP=ReelLint node lint.mjs out/lint.md` and `COMP=Reel node stills.mjs out/s_ 60,150,300 0.5`.
5. `bash <skill>/scripts/build.sh af_heart 1.3` makes everything: `out/final/captioned.mp4`, `clean.mp4`, `cover.jpg`.

House helpers: `house.front` (local z of the front wall), `house.door` (hinge; negative `rotation.y` opens it),
`house.setOpen(0..1)`, `house.winX` / `house.sillY` (ground-floor window ledge), `house.doorW` / `house.doorH`.
Parked cars stand at x -14 (z 2.7) and x 30 (z -2.7) on the main street; keep cameras out of them.

```bash
npx remotion studio src/index.ts      # preview the reel (with sound once public/mix.wav exists)
npx remotion render src/index.ts StyleLab out/lab.mp4 --gl=swangle --concurrency=4   # the look's reference scenes
```
