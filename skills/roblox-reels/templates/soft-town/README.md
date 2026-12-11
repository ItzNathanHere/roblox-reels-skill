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
| `src/StyleLab.tsx` | Four reference scenes (10 s). Re-render after any change to the look to compare with `references/style/` |
| `public/Montserrat.ttf` | Caption font (SIL OFL, `public/OFL.txt`) |

## Making a reel with it
1. Copy `templates/hat-town/` (story machinery: `story.ts` shot plan anchored to word times, `build.sh` chain).
2. Copy this folder's `src/look/` and `public/` into it, and install `@remotion/fonts @remotion/bundler @remotion/renderer`.
3. Replace hat-town's `kit.ts / chars.ts / world.ts` imports with `look/`, and in the composition call `useSoftLook()`
   instead of setting tone mapping and fog by hand (see `StyleLab.tsx` `Inner`).
4. Check scale: `COMP=Proportions node stills.mjs out/prop_ 0,1,2,3 0.5` (every report line OK). House helpers:
   `house.front` (local z of the front wall), `house.door` (hinge; negative `rotation.y` opens it), `house.setOpen(0..1)`,
   `house.winX` / `house.sillY` (ground-floor window ledge), `house.doorW` / `house.doorH`.
5. Check stills: `node stills.mjs out/stills/a_ 37,112 0.5` (`COMP=YourComp` for your composition).

```bash
npm install
npx remotion render src/index.ts StyleLab out/lab.mp4 --gl=swangle --concurrency=4   # ~1 s a frame at 1080x1920
```
