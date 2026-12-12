# Dance mode (work in progress)

Reels in the "In this town" + viral dances style: townsfolk take turns dancing on a stage between story beats.
This file covers the rig, the move format and the library. The story template and the two-cut music mix come later.

## Rig v2 (look/char.ts)

Every `Char` now has dance joints: `chest` (waist), `foreL/foreR` (elbows), `handL/handR` (wrists) and
`shinL/shinR` (knees), plus rounded elbow and knee caps so a bent limb shows no gap. At rest they are straight, so
old stories that only swing `armL/armR/legL/legR` look the same. `prop` now hangs off `handR`.

Rig note: `armL/legL` sit at x < 0, which is the character's **right** (they face +z). Pose files use the
character's own sides; `setPose()` does the mapping.

## Poses and moves (look/dance.ts)

- `Pose`: joint angles in degrees, written the same for both sides (arm `[fwd, twist, out]`, `fore` = elbow bend,
  leg `[fwd, twist, out]`, `shin` = knee bend, chest/hips/head `[fwd, turn, tilt]`, `dy/dx/dz`, `ry`).
  Anything left out is at rest. Arm twist -90 makes the elbow bend toward the body (hands on hips, arms across).
- `squat(d, extra)` drops the hips by d and folds the legs so the feet stay planted.
- A hip hinge (`hips: [fwd, …]`) turns about the hip joint. The legs turn with the hips, so counter them: hips
  forward 58 needs legs forward about 64 to keep them upright.
- `mirror(p)` swaps sides. `Move = { name, beats, keys: [{ b, p, ease }], loop?, song? }`.
  `sampleMove(move, beat)` interpolates; `beatAt(frame, fps, bpm, downbeat)` is the clock.
- **Fluid, not slow motion.** Keys are joined with a Catmull-Rom curve, so the body moves through each key
  instead of stopping on it (stopping on every beat reads as slow motion). `ease: "hit"` arrives fast and settles,
  `"hold"` freezes on the key, `"linear"` is a straight line. `sampleMove` also trails the head and hands a touch
  behind the body (follow-through) and adds `groove()`: a drop into every beat, a chest pulse, a lagging head nod
  and a two-beat sway (`move.groove`, default 1, 0 = off).
- Key the "and" too: real footwork changes every half beat. Reference dances move about twice as much per beat
  as a one-key-per-beat version, so add half-beat keys wherever the reference moves between beats.
- Frame the dance shot close (the dancer about two thirds of the frame height); a small dancer reads as slow.
- Check every new move in the DanceTest composition (stills at a few beats) before using it in a reel.

## The library (look/moves.ts)

Moves are keyframed by hand, one key per beat, from reference clips. Pose tracking (MediaPipe) was tried on the
reference videos and does not follow blocky characters reliably, so keys are read off beat-sampled frame grids:

    python beatgrid.py <clip> <bpm> <first-downbeat> <beats> <step>   # one frame per beat, labelled

The reference clips, their songs and the tempo/downbeat table live in the project's private dance-library folder,
**not in this repo** (the songs are third-party music). Copy the songs a reel uses into its `public/dances/`.

| Move | From | Beats | BPM | Notes |
| --- | --- | --- | --- | --- |
| dino-shuffle | d06 | 16, loops | 123 | knees-bent footwork, heel kicks, arms across the chest |
| hands-on-knees | d04 | 32, one-off | 143.6 | routine that follows the song: hands on knees, lunge, side steps, bent-over wiggle, spin |

## Publishing note

YouTube blocks Shorts longer than one minute that carry a Content ID claim, so a reel using these songs is a
TikTok cut. A YouTube cut needs original music at the same tempo (planned).
