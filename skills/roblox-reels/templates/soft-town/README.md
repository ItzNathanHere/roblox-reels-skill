# Soft-town look kit (the channel's default look)

Everything visual for a reel: world, cast, effects and the render setup. See [../../references/style.md](../../references/style.md).

| Path | What it is |
|---|---|
| `src/look/mat.ts` | Standard materials, rounded boxes, canvas textures, glow and sparkle sprites |
| `src/look/char.ts` | Blocky avatars with rounded heads, chunky hair, logo shirts, drawn faces (plus optional monster forms) |
| `src/look/town.ts` | The town: candy street, town-hall square, glass towers, mountains, clouds, forest gate, stadium. `setNight()` switches day/night |
| `src/look/fx.ts` | Bokeh orbs, sparkles, glow rings, "+1" pops |
| `src/look/post.ts` | `useSoftLook()`: tone mapping, soft shadows, fog, bloom. Call once inside `<ThreeCanvas>` |
| `src/StyleLab.tsx` | Four reference scenes (10 s). Re-render after any change to the look to compare with `references/style/` |
| `public/Montserrat.ttf` | Caption font (SIL OFL, `public/OFL.txt`) |

## Making a reel with it
1. Copy `templates/hat-town/` (story machinery: `story.ts` shot plan anchored to word times, `build.sh` chain).
2. Copy this folder's `src/look/` and `public/` into it, and install `@remotion/fonts @remotion/bundler @remotion/renderer`.
3. Replace hat-town's `kit.ts / chars.ts / world.ts` imports with `look/`, and in the composition call `useSoftLook()`
   instead of setting tone mapping and fog by hand (see `StyleLab.tsx` `Inner`).
4. Check stills: `node stills.mjs out/stills/a_ 37,112 0.5` (`COMP=YourComp` for your composition).

```bash
npm install
npx remotion render src/index.ts StyleLab out/lab.mp4 --gl=swangle --concurrency=4   # ~1 s a frame at 1080x1920
```
