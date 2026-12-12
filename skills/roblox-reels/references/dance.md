# Dance mode (work in progress)

Reels in the "In this town" + viral dances style: townsfolk take turns dancing on a stage between story beats.
This file covers the rig, the move format and the library. The story template and the two-cut music mix come later.

## Two bodies: R6 for the story, R15 for dances (look/char.ts)

- **R6 (default)**: the classic one-piece limbs. Every story shot uses it, as before.
- **R15** (`Look.body = "r15"`): jointed at the waist, elbows, wrists, knees and ankles, with slightly slimmer
  limbs. By default each limb, the torso and the waist are **one bendy block** (look/bendy.ts: a skinned mesh
  whose bones are the joint groups), so bends are smooth with no gaps. `Look.joints = "seams"` builds separate
  parts with small gaps instead, like a stock Roblox R15 avatar. Same height, colours, hair
  and face, so the same person reads as the same person. Dance shots build an R15 copy of the character:
  `new Char({ ...look, body: "r15" })`, shown only during the dance and hidden otherwise.
- Joints: `chest` (waist), `foreL/foreR` (elbows), `handL/handR` (wrists), `shinL/shinR` (knees), `footL/footR`
  (ankles). On R6 the groups exist but hold nothing, so posing them does nothing visible.
- Feet stay level with the ground automatically (unless a pose names `footL/footR`), which is what keeps squats,
  lunges and bent-over moves planted the way the reference dances are.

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

Moves are keyframed by hand, one key every half beat, from reference clips. Pose tracking (MediaPipe) was tried on the
reference videos and does not follow blocky characters reliably, so keys are read off beat-sampled frame grids:

    python beatgrid.py <clip> <bpm> <first-downbeat> <beats> <step>   # step 0.5 = one frame per half beat

For hand placements (hands on knees, arms crossed, hand at mouth) solve the arm angles instead of guessing:
`node scripts/solve-arm.mjs <x> <y> <z>` searches arm `[fwd, twist, out]` + forearm bend for an R15 hand target
in body space. Crossed arms with bent elbows can't be reached exactly by the blocky arm; use the straighter
inward solution it prints.

The reference clips, their songs and the tempo/downbeat table live in the project's private dance-library folder,
**not in this repo** (the songs are third-party music). Copy the songs a reel uses into its `public/dances/`.

| Move | From | Beats | BPM | Notes |
| --- | --- | --- | --- | --- |
| dino-shuffle | d06 | 16, loops, 32 keys | 123 | knees-bent footwork, heel kicks, arms across the chest |
| hands-on-knees | d04 | 32, one-off, 64 keys | 143.6 | routine that follows the song: hands on knees, lunge, side steps, bent-over wiggle, spin |

## Publishing note

YouTube blocks Shorts longer than one minute that carry a Content ID claim, so a reel using these songs is a
TikTok cut. A YouTube cut needs original music at the same tempo (planned).
