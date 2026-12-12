// The dance library: moves keyframed by hand, on the beat grid, from reference dances (see references/dance.md).
// Each move works on any character (it only names joints). `src` is the reference clip id in the private dance
// library folder; the song files are NOT in this repo (copy them into the story's public/dances/ when building).
import { Move, Pose, mirror, squat } from "./dance";

// ---- d06: "dino shuffle" (little brother, video 1) - knees bent footwork with heel kicks, arms across the chest,
// then forearms crossed low, then a wide arm swing. 16-beat loop at 123 BPM.
const across = (p: Pose): Pose => ({ ...p, armL: [75, -90, 5], foreL: 105, armR: [12, 0, 18], foreR: 35, handR: [0, 0] }); // left forearm across chest, right hand points down
const crossedLow: Pose = { armL: [38, -90, -4], foreL: 80, armR: [38, -90, -4], foreR: 80 };
const kickR = (b: number, extra: Pose = {}): Pose => squat(0.3, { legR: [32, 0, 12], shinR: 26, chest: [8, -10, 0], head: [0, 6, -4], ...extra });
const down = (extra: Pose = {}): Pose => squat(0.42, { chest: [10, 0, 0], ...extra });
// the "and" between beats: the kicking foot flicks out further before it comes back down
const flick = (p: Pose): Pose => ({ ...p, legR: [48, 0, 22], shinR: 8, dy: (p.dy ?? 0) + 0.06 });
// add a flick on the "and" after every kick (even beats); odd-beat keys are the mirrored side, so flick the left foot
const withFlicks = (keys: { b: number; p: Pose }[]) => keys.flatMap((k) => k.b % 2 === 0
  ? [k, { b: k.b + 0.5, p: k.b % 4 === 2 || (k.b >= 4 && k.b % 4 === 2) ? mirror(flick(mirror(k.p))) : flick(k.p) }] : [k]);
const DINO: Move = {
  name: "dino-shuffle", beats: 16, src: "d06", song: { file: "d06.wav", bpm: 123, downbeat: 0.86 },
  note: "footwork loop; good for kids and anyone showing off",
  keys: withFlicks([
    { b: 0, p: across(kickR(0)) }, { b: 1, p: across(down()) },
    { b: 2, p: mirror(across(kickR(0))) }, { b: 3, p: mirror(across(down())) },
    { b: 4, p: kickR(0, { ...crossedLow, dx: -0.15, chest: [12, 12, 0] }) }, { b: 5, p: down({ ...crossedLow, chest: [12, 0, 0] }) },
    { b: 6, p: mirror(kickR(0, { ...crossedLow, dx: -0.15, chest: [12, 12, 0] })) }, { b: 7, p: down({ ...crossedLow, chest: [12, 0, 0] }) },
    { b: 8, p: kickR(0, { ...crossedLow, chest: [12, 15, 6], head: [0, 0, 10] }) }, { b: 9, p: down({ ...crossedLow }) },
    { b: 10, p: mirror(kickR(0, { ...crossedLow, chest: [12, 15, 6], head: [0, 0, 10] })) }, { b: 11, p: down({ ...crossedLow }) },
    { b: 12, p: kickR(0, { armL: [40, 0, 62], foreL: 30, armR: [20, -90, 0], foreR: 70, head: [0, -10, 12] }) },
    { b: 13, p: down({ armL: [25, 0, 30], foreL: 40, armR: [20, -90, 0], foreR: 70 }) },
    { b: 14, p: mirror(kickR(0, { armL: [40, 0, 62], foreL: 30, armR: [20, -90, 0], foreR: 70, head: [0, -10, 12] })) },
    { b: 15, p: mirror(down({ armL: [25, 0, 30], foreL: 40, armR: [20, -90, 0], foreR: 70 })) },
  ]),
};

// ---- d04: "hands on your knees" (grandma, video 1) - a 32-beat one-off routine that follows the song's
// instructions: wave, hands on knees, knee knocks, deep lunge, side steps, bent-over wiggle with arms on the back,
// arms wide, knee up, spin and fall back. 143.6 BPM.
const knees = (d: number, out: number, extra: Pose = {}): Pose =>
  squat(d, { chest: [28, 0, 0], head: [-18, 0, 0], armL: [42, 0, 4], foreL: 12, armR: [42, 0, 4], foreR: 12, legL: [0, 0, out], legR: [0, 0, out], ...extra });
const step = (ry: number, l: number, r: number, extra: Pose = {}): Pose => ({ ry, legL: [l, 0, 0], shinL: Math.max(0, l) * 1.1, legR: [r, 0, 0], shinR: Math.max(0, r) * 1.1, dy: -0.08, ...extra });
const bent = (dy: number, tilt: number): Pose => ({ ry: -70, dy: -0.15 - dy, hips: [58, 0, tilt], legL: [64, 0, 0], legR: [64, 0, 0], shinL: 20, shinR: 20,
  chest: [8, 0, 0], head: [-35, 10, 0], armL: [-55, 20, 10], foreL: 95, armR: [-55, 20, 10], foreR: 95 });
const KNEES: Move = {
  name: "hands-on-knees", beats: 32, loop: false, src: "d04", song: { file: "d04.wav", bpm: 143.6, downbeat: 0 },
  note: "one-off routine (13.4 s); comedy for grandparents and anyone unexpected",
  keys: [
    { b: 0, p: { ry: -20, armL: [100, -90, 30], foreL: 115, armR: [10, 0, 10], chest: [0, -8, 0] } },
    { b: 1, p: { ry: -20, armL: [100, -60, 45], foreL: 70, armR: [10, 0, 10], chest: [0, -12, 0] } },
    { b: 2, p: knees(0.6, 6), ease: "hit" }, { b: 3, p: knees(0.68, 6) },
    { b: 4, p: knees(0.65, 16) }, { b: 5, p: knees(0.65, -4) }, { b: 6, p: knees(0.65, 16) },
    { b: 7, p: squat(0.95, { legL: [30, 0, 0], chest: [20, 15, 0], armR: [60, 0, 50], foreR: 20, armL: [50, 0, 10], foreL: 30 }) },
    { b: 8, p: squat(1.1, { shinR: 30, chest: [24, 20, 0], armL: [70, 0, 20], foreL: 20, armR: [40, 0, 40] }) },
    { b: 9, p: squat(0.9, { armL: [40, 0, 70], foreL: 40, armR: [30, 0, 20], chest: [15, 10, 0] }) },
    { b: 10, p: step(60, 40, -10, { armR: [80, 0, 10], foreR: 40, armL: [20, 0, 30] }) },
    { b: 11, p: step(80, -15, 30, { armL: [70, 0, 40], foreL: 30, armR: [20, 0, 20] }) },
    { b: 12, p: step(80, 45, -10, { armR: [95, 0, 10], foreR: 30, armL: [10, 0, 25] }) },
    { b: 13, p: step(80, -10, 50, { armL: [60, 0, 50], foreL: 40, armR: [30, 0, 10], chest: [10, 0, 0] }) },
    { b: 14, p: step(75, 30, -5, { armR: [120, 0, 20], foreR: 50, armL: [20, 0, 30] }) },
    { b: 15, p: step(60, -5, 25, { armL: [60, 0, 60], foreL: 30, armR: [60, 0, 60], foreR: 30 }) },
    ...Array.from({ length: 10 }, (_, i) => ({ b: 16 + i, p: bent(i % 2 ? 0.15 : 0, i % 2 ? -12 : 12) })),
    { b: 26, p: { ry: -20, hips: [10, 0, 0], armL: [30, 0, 80], foreL: 20, armR: [30, 0, 40] } },
    { b: 27, p: { ry: 150, armL: [20, 0, 70], foreL: 30, armR: [20, 0, 70], foreR: 30 } },
    { b: 28, p: { ry: 360, legL: [0, 0, 8], legR: [0, 0, 8], armL: [10, 0, 78], foreL: 45, armR: [10, 0, 78], foreR: 45 } },
    { b: 29, p: { ry: 360, legL: [80, 0, 0], shinL: 95, armL: [160, 0, 30], foreL: 40, armR: [160, 0, 30], foreR: 40, dy: 0.1 } },
    { b: 30, p: { ry: 540 - 90, armL: [60, 0, 80], armR: [60, 0, 80], chest: [-10, 0, 0] } },
    { b: 31, p: { ry: 720, dy: -0.5, hips: [-32, 0, 8], legL: [34, 0, 0], legR: [26, 0, 0], shinL: 34, shinR: 28, armL: [120, 0, 60], armR: [100, 0, 70], head: [-10, 0, 0] } },
  ],
};

export const MOVES: Record<string, Move> = { [DINO.name]: DINO, [KNEES.name]: KNEES };
