# Dance mode

Reels in the "In this town" + viral dances style: townsfolk take turns dancing on a stage between story beats.
This file covers the rig, the move format, the library of 17 moves and how a dance reel is built
(templates/soft-town/examples/giant-dance is a complete example).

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
- Check every new move in the DanceSheet composition (8 poses per move, frame = move index * 8 + sample) next to
  its reference clip at the same beats, then in DanceTest with its song.
- Raised arms: the arm's "out" angle turns a raised arm inward (it is a sideways turn made for a hanging arm), so
  splay raised arms with a negative out (`[160, 0, -30]`), and build elbows-out, forearms-up shapes ("raise the roof",
  fist by the head, hands on the head) with twist +90 and the upper arm out to the side (`[100, 90, 90]`). A forward
  elbow bend on a raised arm drops the hand over the face.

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
| robot-stomp | d01 | 28, one-off | 123 | heavy stomps hugging the chest, knee lifts, wave, running man; giants and robots |
| money-roll | d02 | 20, one-off | 129.2 | hand roll, fist by the head, shrug, chin stroke; rich and smug |
| cop-roll | d03 | 29, one-off | 129.2 | fists rolling at the chest, elbow across the face, low fists with knee lifts; tough guys |
| cheek-sway | d05 | 13, one-off | 123 | hands by the cheek swaying, arms bouncing out, side shuffle; cute and shy |
| wave-stomp | d07 | 11, one-off | 129.2 | waving while stepping, a stomping turn, lunging run; creatures |
| cop-jig | d08 | 28, one-off | 161.5 | bouncy knee jig, palms up, fist pump, side skips, spin; giddy |
| hip-sway | d09 | 22, one-off | 136 | airplane arms, hand roll, hands on hips with a hip sway; sassy |
| bad-dance | d10 | 12, one-off | 129.2 | stumbling boxer bounce, bent-over flail; awkward on purpose |
| raise-and-turn | d11 | 16, loops | 107.7 | arms rise to a V, hands on head, walking turn; parties |
| robot-roll | d12 | 8, one-off | 76 | slow half-time arm swings and hand rolls; huge robots |
| happy-skip | d13 | 14, loops | 123 | knee-up skip with pumping arms; carefree |
| boxer-kick | d14 | 14, one-off | 129.2 | guard rolls, fists high, turn, front kicks; scrappy |
| elevator-bounce | d15 | 15, one-off | 129.2 | shrugging jazz hands, T-rex arms, flapping; goofy in small spaces |
| peace-spin | d16 | 22, one-off | 152 | two spins, high steps, wave, peace signs by the face; joyful |
| raise-the-roof | d17 | 15, one-off | 112.3 | raise the roof with high knees, clap, crouch, big walk; the hero's turn |

All keyed every half beat. Moves d01-d17 except d04/d06 are in look/moves2.ts, built from a shared vocabulary of
arm and leg shapes. A dance segment can be shorter than its move (the cop's 29-beat routine fits 16 beats).

## Making a dance reel

The formula (from the reference reels): a hook line, a giant or judge dancing as the cold open, the rule and the
stakes, 2-4 townsfolk dances (6-15 s each, a locked shot on the spotlit stage, then a verdict and a prop gag),
"and then it was my turn", the narrator's bad dance, a twist, a punchline. Dances are about a third to a half of the
runtime, so narration is about 200-280 words. No narration and no captions during a dance; one song snippet per dance.

1. **Script** (`story/script.txt`): narration lines, plus one line per dance: `[dance <who> <move> <beats> <bpm>]`
   (bpm = the move's song bpm in look/moves.ts). See examples/giant-dance/script.txt.
2. **Voice**: `python scripts/dance_voice.py af_heart 1.2` speaks each line (Kokoro), leaves a silent gap of
   beats*60/bpm seconds (plus a breath either side) for each dance, and writes `story/voice/voice.wav`,
   `timeline.json` (every line and dance with start/end seconds) and `words.json` (narration words only).
3. **Story**: copy examples/giant-dance into `src/`, add a Composition in Root.tsx, copy `timeline.json` and
   `words.json` next to story.ts. Shots are anchored to words with `W(line, word)` and to dance segments from the
   timeline. look/stage.ts has `makeStage()` (spotlit stage + banner), `Dancer` (one person as an R6 story body
   and an R15 dance body: `.at()` for story shots, `.dancing(move, sec, bpm, ...)` for dances) and `danceAt()`.
4. **Sound**: `python scripts/dance_mix.py <music.wav> public/mix.wav` ducks the music bed under the voice and
   fades it out for every dance. The composition plays each dance's song from its first downbeat. For a muted
   frame render, mix everything in one file instead:
   `python scripts/dance_mix.py <music.wav> out/full_mix.wav --songs story/songs.json --dir <songs folder>`
   (songs.json: move -> [song file, first downbeat]), then loudnorm to -14 LUFS.
5. **Check, render, caption**: stills of every shot (framing, crowd not in front of the camera, proportions), render
   in `--frames` chunks, mux with the full mix, then captions.py with words.json (captions stop during dances
   because the dances have no words).

Crowd note: keep extras in two wings either side of the stage-to-judge line (|z| > 9 in the example), so cameras
on that line never end up inside a crowd member.

## Publishing note

Dance reels are TikTok cuts with the real song snippets. YouTube blocks Shorts longer than one minute that carry a
Content ID claim, so they are not made for YouTube.
