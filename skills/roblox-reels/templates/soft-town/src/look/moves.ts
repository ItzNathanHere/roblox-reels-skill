// The dance library: moves keyframed by hand from reference clips, one key every HALF beat (read off half- and
// quarter-beat frame grids, scripts/beatgrid.py). Each move works on any character: it only names joints.
// `src` is the reference clip id in the private dance-library folder; the songs are NOT in this repo (copy them
// into the story's public/dances/ when building). Sides are the character's own (their right = screen left when
// they face the camera).
import { Move, Pose, squat } from "./dance";
import { MOVES2 } from "./moves2";

// ---- d06 "dino shuffle" (little brother, video 1): knees-bent footwork with a kick on every beat, hand to mouth
// and forearm across the chest, then forearms crossed at the waist with heel kicks, then a dab-like arm swing with
// the head dipping into it. 16-beat loop at 123 BPM, 32 keys.
// hand placements solved against the R15 arm (hand to the mouth, forearms crossing in front, and so on)
const A = {
  mouthR: { armR: [120, -30, 50], foreR: 60, handR: [10, 0] } as Pose,           // right hand up at the mouth
  acrossRHi: { armR: [40, -90, -30], foreR: 70 } as Pose,                         // right forearm across the chest
  acrossRLo: { armR: [30, -105, -40], foreR: 20 } as Pose,                          // right forearm across the belly
  acrossLLo: { armL: [30, -105, -40], foreL: 20, handL: [-15, 0] } as Pose,         // left forearm across the belly, hand points down
  pointL: { armL: [12, 0, 16], foreL: 32, handL: [-10, 0] } as Pose,             // left arm hangs, hand points down
  pointR: { armR: [12, 0, 16], foreR: 32, handR: [-10, 0] } as Pose,
  belly: { armL: [30, -105, -25], foreL: 30, armR: [30, -105, -25], foreR: 30 } as Pose, // both hands at the belly, pointing down
  front: { armL: [20, -90, -25], foreL: 10, armR: [20, -90, -25], foreR: 10 } as Pose, // both hands low in front
  crossed: { armL: [30, -105, -35], foreL: 30, armR: [40, -105, -40], foreR: 30 } as Pose, // forearms crossed at the waist
  dabR: { armR: [70, -90, -10], foreR: 70, armL: [14, 0, 26], foreL: 20, head: [18, 14, -22] } as Pose, // right arm across, head dips into it
  hang: { armL: [6, 0, 12], foreL: 16, armR: [6, 0, 12], foreR: 16 } as Pose,
};
const kL = (extra: Pose = {}): Pose => squat(0.3, { legL: [34, 0, 10], shinL: 30, ...extra });   // left foot kicks forward
const kR = (extra: Pose = {}): Pose => squat(0.3, { legR: [34, 0, 10], shinR: 30, ...extra });
const bkL = (extra: Pose = {}): Pose => squat(0.32, { legL: [-12, 0, 6], shinL: 72, ...extra }); // left heel kicks up behind
const bkR = (extra: Pose = {}): Pose => squat(0.32, { legR: [-12, 0, 6], shinR: 72, ...extra });
const dn = (extra: Pose = {}): Pose => squat(0.42, { chest: [8, 0, 0], ...extra });              // both feet down, knees bent
const DINO: Move = {
  name: "dino-shuffle", beats: 16, src: "d06", song: { file: "d06.wav", bpm: 123, downbeat: 0.86 },
  note: "footwork loop; good for kids and anyone showing off",
  keys: [
    { b: 0, p: kL({ ...A.mouthR, ...A.acrossLLo }) },
    { b: 0.5, p: dn({ ...A.acrossRHi, ...A.pointL, head: [0, 15, 0], chest: [8, 10, 0] }) },
    { b: 1, p: bkL({ ...A.acrossRHi, ...A.pointL, chest: [8, 6, 8], head: [0, 10, 4] }) },
    { b: 1.5, p: dn({ ...A.belly }) },
    { b: 2, p: kR({ ...A.acrossLLo, ...A.pointR, chest: [8, -6, 0] }) },
    { b: 2.5, p: dn({ ...A.acrossLLo, ...A.pointR }) },
    { b: 3, p: kR({ ...A.acrossLLo, ...A.pointR, chest: [8, -8, -4] }) },
    { b: 3.5, p: dn({ ...A.mouthR, ...A.acrossLLo }) },
    { b: 4, p: kL({ ...A.acrossRLo, ...A.pointL }) },
    { b: 4.5, p: dn({ ...A.front, legL: [0, 0, -4], legR: [0, 0, -4] }) },
    { b: 5, p: squat(0.3, { ...A.front }) },
    { b: 5.5, p: dn({ ...A.crossed }) },
    { b: 6, p: dn({ ...A.crossed, chest: [8, 6, 0] }) },
    { b: 6.5, p: dn({ ...A.crossed, chest: [10, -15, 0], head: [0, -8, 0] }) },
    { b: 7, p: kR({ ...A.crossed, chest: [10, -15, 0] }) },
    { b: 7.5, p: dn({ ...A.crossed }) },
    { b: 8, p: dn({ ...A.crossed, chest: [10, 10, 0] }) },
    { b: 8.5, p: kL({ ...A.crossed, chest: [10, 12, 4] }) },
    { b: 9, p: dn({ ...A.crossed, chest: [10, -10, 0], head: [0, 0, 8] }) },
    { b: 9.5, p: kL({ ...A.crossed, chest: [10, -6, 0] }) },
    { b: 10, p: dn({ ...A.crossed, chest: [10, 10, 0] }) },
    { b: 10.5, p: bkR({ ...A.crossed, chest: [10, 8, -4] }) },
    { b: 11, p: dn({ ...A.crossed }) },
    { b: 11.5, p: kR({ ...A.crossed, chest: [10, -8, 0] }) },
    { b: 12, p: dn({ ...A.crossed }) },
    { b: 12.5, p: kL({ ...A.dabR }), ease: "hit" },
    { b: 13, p: squat(0.36, { ...A.hang, legL: [0, 0, 10], legR: [0, 0, 10] }) },
    { b: 13.5, p: kL({ ...A.hang }) },
    { b: 14, p: dn({ ...A.dabR }), ease: "hit" },
    { b: 14.5, p: kL({ ...A.dabR, armR: [70, -90, 20], foreR: 60 }) },
    { b: 15, p: squat(0.2, { ...A.hang }) },
    { b: 15.5, p: dn({ ...A.hang }) },
  ],
};

// ---- d04 "hands on your knees" (grandma, video 1): a 32-beat one-off routine that follows the song's
// instructions. Cha-cha arm wave, squat with hands on knees, Charleston knee-cross, deep crouch, side steps, high-knee
// walk, bent-over wiggle (hands to knees, then arms on the back), turn round, arms wide, knee up, spin and a fall
// backwards. 143.6 BPM, 64 keys.
const hk = (d: number, out: number, extra: Pose = {}): Pose => // squat, hands on knees
  squat(d, { chest: [28, 0, 0], head: [-18, 0, 0], armL: [44, 0, 4], foreL: 12, armR: [44, 0, 4], foreR: 12, legL: [0, 0, out], legR: [0, 0, out], ...extra });
const cross = (d: number, extra: Pose = {}): Pose => // Charleston: knees knock together, hands swap to the other knee
  squat(d, { chest: [26, 0, 0], head: [-16, 0, 0], legL: [0, 0, -8], legR: [0, 0, -8], armL: [46, -20, -14], foreL: 14, armR: [46, -20, -14], foreR: 14, ...extra });
const walk = (ry: number, l: number, r: number, extra: Pose = {}): Pose => ({ ry, dy: -0.1,
  legL: [l, 0, 0], shinL: Math.max(10, l * 1.2), legR: [r, 0, 0], shinR: Math.max(10, r * 1.2), ...extra });
// bent over at the hips (facing her right), legs kept upright, a hip wiggle each half beat
const bend = (i: number, arms: Pose): Pose => ({ ry: -70, dy: -0.18 - (i % 2 ? 0.14 : 0), hips: [58, 0, i % 2 ? -12 : 12],
  legL: [64, 0, 0], legR: [64, 0, 0], shinL: 20 + (i % 2 ? 10 : 0), shinR: 20 + (i % 2 ? 10 : 0), chest: [6, 0, 0], head: [-35, 10, 0], ...arms });
const toKnees: Pose = { armL: [42, 0, 6], foreL: 6, armR: [42, 0, 6], foreR: 6 };             // arms hang to the knees
const onBack: Pose = { armL: [-55, 20, 10], foreL: 95, armR: [-55, 20, 10], foreR: 95 };      // hands on the lower back
const KNEES: Move = {
  name: "hands-on-knees", beats: 32, loop: false, src: "d04", song: { file: "d04.wav", bpm: 143.6, downbeat: 0 },
  note: "one-off routine (13.4 s); comedy for grandparents and anyone unexpected",
  keys: [
    // cha-cha arm wave, turned toward her right
    { b: 0, p: { ry: -25, armR: [100, -90, 30], foreR: 118, armL: [12, 0, 10], chest: [0, -8, 0] } },
    { b: 0.5, p: { ry: -25, armR: [110, -60, 40], foreR: 80, armL: [20, 0, 10], chest: [0, -12, 4], dy: -0.06 } },
    { b: 1, p: { ry: -15, armR: [70, -90, 0], foreR: 100, armL: [60, -90, 0], foreL: 100, chest: [4, -6, 0] } },
    { b: 1.5, p: { ry: -5, armR: [80, -90, 0], foreR: 70, armL: [80, -90, 0], foreL: 70, dy: -0.1 } },
    // hands on knees
    { b: 2, p: hk(0.6, 6), ease: "hit" }, { b: 2.5, p: hk(0.7, 12) }, { b: 3, p: hk(0.6, 10) }, { b: 3.5, p: hk(0.7, 14) },
    // Charleston knee-cross
    { b: 4, p: hk(0.62, 14, { chest: [24, 10, 0] }) }, { b: 4.5, p: cross(0.62) }, { b: 5, p: hk(0.62, 14) }, { b: 5.5, p: cross(0.62) },
    { b: 6, p: hk(0.65, 16, { armL: [40, 0, 20], armR: [40, 0, 20] }) }, { b: 6.5, p: hk(0.7, 18, { armL: [36, 0, 26], armR: [36, 0, 26] }) },
    // deep crouch and lunge
    { b: 7, p: squat(0.9, { ry: 35, legL: [26, 0, 0], chest: [22, 10, 0], armR: [62, 0, 46], foreR: 20, armL: [50, 0, 10], foreL: 30 }) },
    { b: 7.5, p: squat(1.05, { ry: 30, shinR: 24, chest: [24, 16, 0], armL: [70, 0, 24], foreL: 20, armR: [40, 0, 40] }) },
    { b: 8, p: squat(1.1, { ry: -20, chest: [24, -10, 0], armL: [60, -90, 0], foreL: 90, armR: [60, -90, 0], foreR: 90 }) },
    { b: 8.5, p: squat(1.0, { ry: -20, chest: [20, -10, 0], armL: [80, 0, 10], foreL: 40, armR: [80, 0, 10], foreR: 40 }) },
    { b: 9, p: squat(1.05, { ry: -15, chest: [20, -6, 0], armL: [50, -90, 0], foreL: 90, armR: [50, -90, 0], foreR: 90 }) },
    { b: 9.5, p: squat(0.95, { ry: -10, chest: [18, 0, 0], armL: [40, 0, 60], foreL: 40, armR: [30, 0, 20] }) },
    // rise and step out, then side steps toward her left
    { b: 10, p: walk(20, 30, -5, { armL: [90, 0, 30], foreL: 70, armR: [20, 0, 20] }) },
    { b: 10.5, p: walk(35, -5, 25, { armR: [80, 0, 40], foreR: 20, armL: [20, 0, 30] }) },
    { b: 11, p: walk(40, 30, -10, { armR: [70, 0, 70], foreR: 20, armL: [20, 0, 40] }) },
    { b: 11.5, p: walk(35, -5, 25, { armL: [50, 0, 60], foreL: 30, armR: [30, 0, 50] }) },
    // high-knee walk toward her right, arms swinging
    { b: 12, p: walk(-45, 50, -10, { armR: [80, 0, 20], foreR: 30, armL: [10, 0, 30] }) },
    { b: 12.5, p: walk(-55, -10, 20, { armL: [70, 0, 30], foreL: 40, armR: [20, 0, 20] }) },
    { b: 13, p: walk(-60, 60, -10, { armR: [100, 0, 30], foreR: 50, armL: [10, 0, 30], chest: [8, 0, 0] }) },
    { b: 13.5, p: walk(-55, -10, 30, { armL: [80, 0, 40], foreL: 30, armR: [30, 0, 20] }) },
    { b: 14, p: walk(-50, 45, -5, { armR: [120, 0, 20], foreR: 50, armL: [20, 0, 30] }) },
    { b: 14.5, p: walk(-50, -5, 35, { armL: [90, 0, 40], foreL: 40, armR: [30, 0, 30] }) },
    { b: 15, p: walk(-55, 30, -5, { armL: [60, 0, 60], foreL: 30, armR: [60, 0, 60], foreR: 30 }) },
    { b: 15.5, p: walk(-65, -5, 20, { armL: [40, 0, 40], armR: [40, 0, 40], chest: [20, 0, 0] }) },
    // bent over: hands to the knees, then arms on the back, wiggling on every half beat
    ...Array.from({ length: 12 }, (_, i) => ({ b: 16 + i * 0.5, p: bend(i, toKnees) })),
    ...Array.from({ length: 8 }, (_, i) => ({ b: 22 + i * 0.5, p: bend(i, onBack) })),
    // stand, turn round, arms wide, knee up
    { b: 26, p: { ry: -40, hips: [10, 0, 0], armL: [30, 0, 80], foreL: 20, armR: [30, 0, 40] } },
    { b: 26.5, p: { ry: 100, armL: [-20, -90, 40], foreL: 100, armR: [-20, -90, 40], foreR: 100 } },
    { b: 27, p: { ry: 170, armR: [150, 0, 30], foreR: 30, armL: [20, 0, 40] } },
    { b: 27.5, p: { ry: 280, armL: [40, 0, 80], foreL: 20, armR: [40, 0, 80], foreR: 20 } },
    { b: 28, p: { ry: 360, legL: [0, 0, 8], legR: [10, 0, -6], shinR: 20, armL: [10, 0, 80], foreL: 50, armR: [10, 0, 80], foreR: 50, head: [0, 0, 8] } },
    { b: 28.5, p: { ry: 360, legL: [10, 0, -6], shinL: 20, legR: [0, 0, 8], armL: [10, 0, 85], foreL: 60, armR: [10, 0, 85], foreR: 60, head: [0, 0, -8] } },
    { b: 29, p: { ry: 360, legL: [80, 0, 0], shinL: 95, armL: [160, 0, 30], foreL: 40, armR: [160, 0, 30], foreR: 40, dy: 0.1 } },
    { b: 29.5, p: { ry: 360, legR: [40, 0, 0], shinR: 40, armL: [150, 0, 40], foreL: 20, armR: [150, 0, 40], foreR: 20 } },
    // spin and fall backwards
    { b: 30, p: { ry: 450, armL: [60, 0, 80], armR: [60, 0, 80], chest: [-10, 0, 10] } },
    { b: 30.5, p: { ry: 540, armL: [140, 0, 60], armR: [80, 0, 70], chest: [-20, 0, 20], hips: [-15, 0, 10], legL: [15, 0, 0], dy: -0.2 } },
    { b: 31, p: { ry: 680, dy: -0.5, hips: [-32, 0, 8], legL: [34, 0, 0], legR: [26, 0, 0], shinL: 34, shinR: 28, armL: [120, 0, 60], armR: [100, 0, 70], head: [-10, 0, 0] } },
    { b: 31.5, p: { ry: 720, dy: -1.0, hips: [-70, 0, 6], legL: [60, 0, 0], legR: [70, 0, 0], shinL: 20, shinR: 30, armL: [150, 0, 50], armR: [140, 0, 60], head: [-15, 0, 0] } },
  ],
};

export const MOVES: Record<string, Move> = Object.fromEntries([DINO, KNEES, ...MOVES2].map((m) => [m.name, m]));
