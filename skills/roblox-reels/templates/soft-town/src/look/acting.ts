// Acting library: story gestures and reactions for the cast, keyed in SECONDS (not beats) with the same Pose and
// Catmull-Rom curves as the dance moves (look/dance.ts). Each act has a default face, so one call stages a reaction:
//
//   act(c, "facepalm", t, { x, y, z, ry })     // t = seconds since the act began; sets the pose AND the face
//   const p = actPose("shrug", t)              // just the pose (merge it with addPose, or blend with blendPose)
//
// Built for the R15 body (the default for story and dance shots): elbows (fore) and knees (shin) bend, so hands reach
// the hips, the chin, an ear or the other arm. On an R6 body (Look.body = "r6") the elbow and knee values do nothing
// and those acts fall back to straight arms. "loop: false" acts play once and hold
// their last pose (good for reactions that land on a word); looping acts can run under a whole line.
//
// Arm reminders (from the dance rig): [fwd, twist, out]. Out swings a HANGING arm away from the body but turns a
// RAISED arm in toward the head, so a hand on the face is [135, 0, 50-60] and a splayed raised arm uses a negative out.
import type { Char, Expr } from "./char";
import { Key, Move, Pose, V3, addPose, sampleMove, setPose, squat } from "./dance";

export type Act = Move & { face: Expr; talk?: boolean; what: string };
const A = (name: string, what: string, face: Expr, secs: number, keys: Key[], o: Partial<Act> = {}): Act =>
  ({ name, what, face, beats: secs, keys, groove: 0, ...o });
const k = (b: number, p: Pose, ease?: Key["ease"]): Key => ({ b, p, ease });
const down: V3 = [0, 0, 4];
const rest: Pose = { armL: down, armR: down };
const step = (a: number, lean = 0): Pose => ({ legL: [a, 0, 0], legR: [-a, 0, 0], armL: [-a * 0.8, 0, 6], armR: [a * 0.8, 0, 6], chest: [lean, 0, 0], dy: -Math.abs(a) * 0.002 });

export const ACTS: Act[] = [
  // --- everyday ------------------------------------------------------------------------------------------------
  A("idle", "standing, breathing, small weight shifts", "smile", 4, [k(0, rest), k(2, { ...rest, hips: [0, 0, 2], chest: [0, 0, -1.5], head: [0, 4, 1] }), k(4, rest)]),
  A("talk", "talking with one hand, small nods", "talk", 2.4, [
    k(0, { armL: down, armR: [25, 0, 6], head: [2, 0, 0] }), k(0.6, { armL: down, armR: [45, 0, 10], head: [-3, 4, 2] }),
    k(1.2, { armL: [15, 0, 6], armR: [30, 0, 8], head: [3, -3, 0] }), k(1.8, { armL: down, armR: [50, 0, 12], head: [-2, 2, -2] }), k(2.4, { armL: down, armR: [25, 0, 6], head: [2, 0, 0] })], { talk: true }),
  A("explain", "talking with both hands out", "talk", 2, [
    k(0, { armL: [35, 0, 14], armR: [35, 0, 14], head: [0, 0, 0] }), k(0.5, { armL: [50, 0, 22], armR: [40, 0, 10], head: [-3, 5, 0] }),
    k(1, { armL: [35, 0, 10], armR: [55, 0, 22], head: [2, -5, 0] }), k(1.5, { armL: [45, 0, 18], armR: [45, 0, 18], head: [-2, 0, 0] }), k(2, { armL: [35, 0, 14], armR: [35, 0, 14] })], { talk: true }),
  A("walk", "walking (move the root yourself, about 3.2 units/s)", "smile", 1.2, [k(0, step(28)), k(0.3, { ...step(0), dy: 0.08 }), k(0.6, step(-28)), k(0.9, { ...step(0), dy: 0.08 }), k(1.2, step(28))]),
  A("run", "running, leaning in (about 7 units/s)", "determined", 0.6, [k(0, step(55, 12)), k(0.15, { ...step(0, 12), dy: 0.25 }), k(0.3, step(-55, 12)), k(0.45, { ...step(0, 12), dy: 0.25 }), k(0.6, step(55, 12))]),
  A("sneak", "tiptoe sneaking, crouched and leaning", "nervous", 1.6, [
    k(0, squat(0.35, { ...step(30, 18), armL: [40, 0, 8], armR: [20, 0, 8] })), k(0.8, squat(0.35, { ...step(-30, 18), armL: [20, 0, 8], armR: [40, 0, 8] })), k(1.6, squat(0.35, { ...step(30, 18), armL: [40, 0, 8], armR: [20, 0, 8] }))]),
  A("wave", "waving hello", "happy", 1, [k(0, { armL: down, armR: [165, 0, -10], head: [0, 0, 4] }), k(0.25, { armL: down, armR: [160, 0, -35], head: [0, 0, 6] }), k(0.5, { armL: down, armR: [165, 0, -5] }), k(0.75, { armL: down, armR: [160, 0, -35] }), k(1, { armL: down, armR: [165, 0, -10], head: [0, 0, 4] })]),
  A("point", "pointing ahead at something", "determined", 1.2, [k(0, rest), k(0.25, { armL: down, armR: [92, 0, 0], chest: [0, -8, 0], head: [0, -6, 0] }, "hit"), k(1.2, { armL: down, armR: [90, 0, 0], chest: [0, -8, 0], head: [-2, -6, 0] })], { loop: false }),
  A("point-up", "pointing at the sky", "shocked", 1, [k(0, rest), k(0.25, { armL: down, armR: [175, 0, -6], head: [-22, 0, 0], chest: [-6, 0, 0] }, "hit"), k(1, { armL: down, armR: [176, 0, -6], head: [-25, 0, 0], chest: [-6, 0, 0] })], { loop: false }),
  A("knock", "knocking on a door", "neutral", 0.8, [k(0, { armL: down, armR: [95, 0, -8] }), k(0.13, { armL: down, armR: [112, 0, -8] }), k(0.26, { armL: down, armR: [95, 0, -8] }, "hit"), k(0.4, { armL: down, armR: [112, 0, -8] }), k(0.53, { armL: down, armR: [95, 0, -8] }, "hit"), k(0.8, { armL: down, armR: [100, 0, -8] })]),
  A("offer", "holding something out (a prop in the hand) to someone", "smile", 1, [k(0, rest), k(0.35, { armL: down, armR: [78, 0, -4], chest: [6, 0, 0], head: [6, 0, 0] }), k(1, { armL: down, armR: [80, 0, -4], chest: [6, 0, 0], head: [4, 0, 4] })], { loop: false }),
  A("show-off", "holding a prop up high, proud", "proud", 2, [k(0, { armL: [-15, 0, 8], armR: [150, 0, -12], chest: [-6, 0, 0], head: [-8, 0, 0] }), k(1, { armL: [-15, 0, 8], armR: [158, 0, -16], chest: [-8, 6, 0], head: [-10, 6, 0], dy: 0.05 }), k(2, { armL: [-15, 0, 8], armR: [150, 0, -12], chest: [-6, 0, 0], head: [-8, 0, 0] })]),
  A("hands-behind", "stern, hands behind the back, rocking on the heels", "determined", 3, [k(0, { armL: [-28, 0, 6], armR: [-28, 0, 6], chest: [-4, 0, 0], head: [-6, 0, 0] }), k(1.5, { armL: [-30, 0, 6], armR: [-30, 0, 6], chest: [-6, 0, 0], head: [-8, 0, 0], dy: 0.08 }), k(3, { armL: [-28, 0, 6], armR: [-28, 0, 6], chest: [-4, 0, 0], head: [-6, 0, 0] })]),
  A("salute", "a sharp salute", "determined", 0.8, [k(0, rest), k(0.25, { armL: [0, 0, 2], armR: [150, 0, 55], chest: [-4, 0, 0], head: [-4, 0, 0] }, "hit"), k(0.8, { armL: [0, 0, 2], armR: [150, 0, 55], chest: [-4, 0, 0], head: [-4, 0, 0] })], { loop: false }),
  A("bow", "a polite bow", "smile", 1.6, [k(0, rest), k(0.5, { hips: [45, 0, 0], legL: [45, 0, 0], legR: [45, 0, 0], armL: [45, 0, 2], armR: [45, 0, 2], head: [10, 0, 0] }), k(1.0, { hips: [45, 0, 0], legL: [45, 0, 0], legR: [45, 0, 0], armL: [45, 0, 2], armR: [45, 0, 2], head: [10, 0, 0] }), k(1.6, rest)], { loop: false }),
  A("nod", "nodding yes", "smile", 0.8, [k(0, { ...rest, head: [0, 0, 0] }), k(0.2, { ...rest, head: [16, 0, 0] }), k(0.4, { ...rest, head: [-4, 0, 0] }), k(0.6, { ...rest, head: [14, 0, 0] }), k(0.8, { ...rest, head: [0, 0, 0] })]),
  A("head-shake", "shaking the head no", "neutral", 0.8, [k(0, { ...rest, head: [4, 0, 0] }), k(0.2, { ...rest, head: [4, 22, 0] }), k(0.4, { ...rest, head: [4, -22, 0] }), k(0.6, { ...rest, head: [4, 18, 0] }), k(0.8, { ...rest, head: [4, 0, 0] })]),
  A("look-around", "nervously looking left and right", "worried", 2.4, [k(0, { ...rest, head: [0, 0, 0] }), k(0.5, { ...rest, head: [0, 40, 0], chest: [0, 10, 0] }), k(1.1, { ...rest, head: [0, 40, 0], chest: [0, 10, 0] }), k(1.5, { ...rest, head: [0, -40, 0], chest: [0, -10, 0] }), k(2.1, { ...rest, head: [0, -40, 0], chest: [0, -10, 0] }), k(2.4, { ...rest, head: [0, 0, 0] })]),
  A("think", "hand at the chin, head tilted", "neutral", 3, [k(0, { armL: [30, -90, -30], foreL: 70, armR: [120, -60, 55], foreR: 70, head: [4, 0, 10], chest: [4, 0, 0] }), k(1.5, { armL: [30, -90, -30], foreL: 70, armR: [122, -60, 55], foreR: 72, head: [0, 8, 12], chest: [4, 0, 0] }), k(3, { armL: [30, -90, -30], foreL: 70, armR: [120, -60, 55], foreR: 70, head: [4, 0, 10], chest: [4, 0, 0] })]),
  A("sit", "sitting (set dy so the seat is under the hips: dy = seat height - 2)", "smile", 4, [k(0, { legL: [90, 0, 2], legR: [90, 0, 2], shinL: 90, shinR: 90, footL: 0, footR: 0, armL: [40, 0, 4], foreL: 30, armR: [40, 0, 4], foreR: 30, dy: -0.7 }), k(2, { legL: [90, 0, 2], legR: [90, 0, 2], shinL: 90, shinR: 90, footL: 0, footR: 0, armL: [42, 0, 4], foreL: 32, armR: [40, 0, 4], foreR: 30, dy: -0.7, head: [0, 6, 0] }), k(4, { legL: [90, 0, 2], legR: [90, 0, 2], shinL: 90, shinR: 90, footL: 0, footR: 0, armL: [40, 0, 4], foreL: 30, armR: [40, 0, 4], foreR: 30, dy: -0.7 })]),
  // --- R15 gestures (elbows) -----------------------------------------------------------------------------------
  A("hands-on-hips", "hands on the hips, impatient or proud", "determined", 3, [k(0, { armL: [-30, 15, -20], foreL: 70, armR: [-30, 15, -20], foreR: 70, chest: [-3, 0, 0] }), k(1.5, { armL: [-30, 15, -20], foreL: 70, armR: [-30, 15, -20], foreR: 70, chest: [-4, 0, 2], head: [0, 6, 3], hips: [0, 0, -2] }), k(3, { armL: [-30, 15, -20], foreL: 70, armR: [-30, 15, -20], foreR: 70, chest: [-3, 0, 0] })]),
  A("arms-crossed", "arms crossed, not impressed", "smirk", 3, [k(0, { armL: [40, -90, -30], foreL: 70, armR: [30, -105, -40], foreR: 20, chest: [-4, 0, 0] }), k(1.5, { armL: [40, -90, -30], foreL: 70, armR: [30, -105, -40], foreR: 20, chest: [-5, 0, 0], head: [-3, 8, 4] }), k(3, { armL: [40, -90, -30], foreL: 70, armR: [30, -105, -40], foreR: 20, chest: [-4, 0, 0] })]),
  A("phone-call", "talking on a phone held to the ear", "talk", 2.4, [k(0, { armR: [120, -15, 25], foreR: 110, armL: down, head: [0, 0, -6] }), k(1.2, { armR: [120, -15, 25], foreR: 110, armL: [20, 0, 10], foreL: 20, head: [-3, 6, -8] }), k(2.4, { armR: [120, -15, 25], foreR: 110, armL: down, head: [0, 0, -6] })], { talk: true }),
  // --- reactions -----------------------------------------------------------------------------------------------
  A("cheer", "both arms up, bouncing", "happy", 0.6, [k(0, { armL: [165, 0, -22], armR: [165, 0, -22], dy: 0 }), k(0.3, { armL: [170, 0, -12], armR: [170, 0, -12], dy: 0.3, head: [-8, 0, 0] }), k(0.6, { armL: [165, 0, -22], armR: [165, 0, -22], dy: 0 })]),
  A("clap", "clapping", "happy", 0.5, [k(0, { armL: [50, 0, -44], armR: [50, 0, -44] }), k(0.25, { armL: [52, 0, -22], armR: [52, 0, -22] }), k(0.5, { armL: [50, 0, -44], armR: [50, 0, -44] }, "hit")]),
  A("jump-joy", "jumping for joy, once", "laugh", 1.1, [k(0, rest), k(0.2, squat(0.4, { armL: [10, 0, 10], armR: [10, 0, 10] })), k(0.5, { armL: [170, 0, -25], armR: [170, 0, -25], dy: 1.2, legL: [20, 0, 0], legR: [-10, 0, 0] }), k(0.8, squat(0.3, { armL: [150, 0, -20], armR: [150, 0, -20] })), k(1.1, { armL: [160, 0, -20], armR: [160, 0, -20] })], { loop: false }),
  A("laugh", "laughing, holding the belly", "laugh", 0.5, [k(0, { armL: [30, 0, -28], armR: [30, 0, -28], chest: [-14, 0, 0], head: [-14, 0, 0] }), k(0.25, { armL: [32, 0, -30], armR: [32, 0, -30], chest: [8, 0, 0], head: [6, 0, 0], dy: -0.06 }), k(0.5, { armL: [30, 0, -28], armR: [30, 0, -28], chest: [-14, 0, 0], head: [-14, 0, 0] })], { talk: true }),
  A("evil-laugh", "arms raised, leaning back, cackling", "evil", 0.6, [k(0, { armL: [120, 0, -45], armR: [120, 0, -45], chest: [-16, 0, 0], head: [-18, 0, 0] }), k(0.3, { armL: [128, 0, -50], armR: [128, 0, -50], chest: [-10, 0, 0], head: [-10, 0, 0], dy: 0.05 }), k(0.6, { armL: [120, 0, -45], armR: [120, 0, -45], chest: [-16, 0, 0], head: [-18, 0, 0] })], { talk: true }),
  A("shocked", "jumps back, arms flung up", "shocked", 0.9, [k(0, rest), k(0.15, { armL: [150, 0, -45], armR: [150, 0, -45], chest: [-14, 0, 0], head: [-10, 0, 0], dz: -0.4, dy: 0.35 }, "hit"), k(0.45, { armL: [140, 0, -40], armR: [140, 0, -40], chest: [-10, 0, 0], head: [-6, 0, 0], dz: -0.6 }), k(0.9, { armL: [125, 0, -35], armR: [125, 0, -35], chest: [-8, 0, 0], head: [-6, 0, 0], dz: -0.6 })], { loop: false }),
  A("gasp", "a small gasp, hands to the mouth", "shocked", 0.8, [k(0, rest), k(0.2, { armL: [128, 0, 50], armR: [128, 0, 50], chest: [-6, 0, 0], head: [-6, 0, 0] }, "hit"), k(0.8, { armL: [128, 0, 50], armR: [128, 0, 50], chest: [-5, 0, 0], head: [-4, 0, 0] })], { loop: false }),
  A("scared", "cowering, arms up to shield the face, trembling", "scared", 0.2, [k(0, squat(0.45, { armL: [125, 0, 38], armR: [125, 0, 38], chest: [16, 0, 0], head: [10, 0, 0] })), k(0.1, squat(0.45, { armL: [127, 0, 40], armR: [123, 0, 36], chest: [16, 0, 2], head: [10, 0, -2], dx: 0.04 })), k(0.2, squat(0.45, { armL: [125, 0, 38], armR: [125, 0, 38], chest: [16, 0, 0], head: [10, 0, 0] }))]),
  A("facepalm", "hand on the face, head down", "sad", 1.2, [k(0, rest), k(0.35, { armL: [10, 0, 6], armR: [135, 0, 60], chest: [10, 0, 0], head: [16, 0, 0] }, "hit"), k(1.2, { armL: [10, 0, 6], armR: [135, 0, 60], chest: [12, 0, 0], head: [18, 4, 0] })], { loop: false }),
  A("cry", "sobbing into both hands, shoulders shaking", "cry", 0.5, [k(0, { armL: [135, 0, 50], armR: [135, 0, 50], chest: [12, 0, 0], head: [20, 0, 0] }), k(0.25, { armL: [137, 0, 50], armR: [137, 0, 50], chest: [16, 0, 3], head: [22, 0, 2], dy: -0.06 }), k(0.5, { armL: [135, 0, 50], armR: [135, 0, 50], chest: [12, 0, 0], head: [20, 0, 0] })]),
  A("sad", "slumped, head hanging, slow sway", "sad", 3, [k(0, { armL: [6, 0, 2], armR: [6, 0, 2], chest: [14, 0, 0], head: [24, 0, 0], dy: -0.05 }), k(1.5, { armL: [6, 0, 2], armR: [6, 0, 2], chest: [14, 0, 3], head: [26, 0, 4], dy: -0.08 }), k(3, { armL: [6, 0, 2], armR: [6, 0, 2], chest: [14, 0, 0], head: [24, 0, 0], dy: -0.05 })]),
  A("shrug", "shrugging: no idea", "neutral", 1.2, [k(0, rest), k(0.3, { armL: [22, 0, 32], armR: [22, 0, 32], head: [0, 0, 14], chest: [-4, 0, 0], dy: 0.06 }, "hit"), k(0.8, { armL: [22, 0, 32], armR: [22, 0, 32], head: [0, 0, 14], chest: [-4, 0, 0], dy: 0.06 }), k(1.2, rest)], { loop: false }),
  A("angry", "stomping, fists down, head shaking", "angry", 0.6, [k(0, { armL: [8, 0, 18], armR: [8, 0, 18], chest: [10, 0, 0], head: [6, 8, 0], legL: [30, 0, 0] }), k(0.15, { armL: [8, 0, 18], armR: [8, 0, 18], chest: [12, 0, 0], head: [8, 0, 0], dy: -0.08 }, "hit"), k(0.3, { armL: [8, 0, 18], armR: [8, 0, 18], chest: [10, 0, 0], head: [6, -8, 0], legR: [30, 0, 0] }), k(0.45, { armL: [8, 0, 18], armR: [8, 0, 18], chest: [12, 0, 0], head: [8, 0, 0], dy: -0.08 }, "hit"), k(0.6, { armL: [8, 0, 18], armR: [8, 0, 18], chest: [10, 0, 0], head: [6, 8, 0], legL: [30, 0, 0] })], { talk: true }),
  A("tantrum", "kid tantrum: flailing arms, stamping", "cry", 0.5, [k(0, { armL: [150, 0, -30], armR: [20, 0, 25], legL: [25, 0, 0], head: [-10, 10, 0] }), k(0.25, { armL: [20, 0, 25], armR: [150, 0, -30], legR: [25, 0, 0], head: [-10, -10, 0], dy: -0.06 }), k(0.5, { armL: [150, 0, -30], armR: [20, 0, 25], legL: [25, 0, 0], head: [-10, 10, 0] })], { talk: true }),
  A("plead", "begging: arms out in front, bobbing", "worried", 0.8, [k(0, { armL: [75, 0, -14], armR: [75, 0, -14], chest: [14, 0, 0], head: [-10, 0, 0] }), k(0.4, { armL: [82, 0, -16], armR: [82, 0, -16], chest: [18, 0, 0], head: [-12, 0, 0], dy: -0.1 }), k(0.8, { armL: [75, 0, -14], armR: [75, 0, -14], chest: [14, 0, 0], head: [-10, 0, 0] })], { talk: true }),
  A("faint", "fainting backwards, once (lands lying on the ground)", "dead", 1.4, [k(0, rest), k(0.3, { armL: [20, 0, 20], armR: [20, 0, 20], head: [-20, 0, 8], chest: [-8, 0, 0] }), k(1.0, { hips: [-88, 0, 0], legL: [8, 0, 4], legR: [8, 0, 4], armL: [10, 0, 50], armR: [10, 0, 50], head: [-10, 0, 0], dy: -1.45 }, "hit"), k(1.4, { hips: [-90, 0, 0], legL: [8, 0, 4], legR: [8, 0, 4], armL: [10, 0, 55], armR: [10, 0, 55], head: [-6, 30, 0], dy: -1.5 })], { loop: false }),
  A("yawn", "stretching and yawning", "sleepy", 2, [k(0, rest), k(0.6, { armL: [172, 0, -14], armR: [172, 0, -14], chest: [-12, 0, 0], head: [-16, 0, 0], dy: 0.05 }), k(1.4, { armL: [172, 0, -14], armR: [172, 0, -14], chest: [-12, 0, 0], head: [-18, 0, 0], dy: 0.05 }), k(2, rest)], { loop: false, talk: true }),
  A("flex", "showing off strength, chest out", "cool", 1.2, [k(0, rest), k(0.3, { armL: [8, 0, 80], armR: [8, 0, 80], chest: [-10, 0, 0], head: [-8, 0, 0] }, "hit"), k(0.7, { armL: [10, 0, 128], armR: [10, 0, 128], chest: [-12, 0, 0], head: [-10, 0, 0] }), k(1.2, { armL: [10, 0, 132], armR: [10, 0, 132], chest: [-12, 6, 0], head: [-10, 6, 0] })], { loop: false }),
  A("in-love", "swaying dreamily, hands together", "love", 2, [k(0, { armL: [60, 0, -40], armR: [60, 0, -40], head: [0, 0, 14], chest: [0, 0, 6] }), k(1, { armL: [62, 0, -40], armR: [62, 0, -40], head: [0, 0, -14], chest: [0, 0, -6], dy: 0.05 }), k(2, { armL: [60, 0, -40], armR: [60, 0, -40], head: [0, 0, 14], chest: [0, 0, 6] })]),
  A("sus", "leaning in, side-eye, one hand on the chin", "sus", 2, [k(0, { armL: [30, 0, -24], armR: [118, 0, 58], chest: [8, 14, 0], head: [6, 16, -6] }), k(1, { armL: [30, 0, -24], armR: [118, 0, 58], chest: [10, 18, 0], head: [8, 20, -8] }), k(2, { armL: [30, 0, -24], armR: [118, 0, 58], chest: [8, 14, 0], head: [6, 16, -6] })]),
];
export const ACT: Record<string, Act> = Object.fromEntries(ACTS.map((a) => [a.name, a]));

/** a little breathing on top of every act, so a held pose never freezes solid */
const breath = (t: number): Pose => ({ chest: [Math.sin(t * 2.2) * 1.2, 0, 0], head: [Math.sin(t * 2.2 - 0.4) * 0.8, 0, 0] });

/** the pose of an act t seconds after it began (one-off acts hold their last pose) */
export const actPose = (name: string, t: number): Pose => {
  const a = ACT[name]; if (!a) throw new Error(`unknown act "${name}" (see ACTS in look/acting.ts)`);
  return addPose(sampleMove(a, t), breath(t));
};

/** stage an act on a character: pose, face (its default unless `face` is given), mouth moving for talk acts,
 *  and a blink every ~3 s. base = where they stand and which way they face (ry in radians, as setPose takes it) */
export const act = (c: Char, name: string, t: number, base?: { x: number; y: number; z: number; ry: number }, o: { face?: Expr; talk?: boolean; seed?: number } = {}) => {
  const a = ACT[name]; if (!a) throw new Error(`unknown act "${name}"`);
  setPose(c, actPose(name, t), base);
  const talk = o.talk ?? !!a.talk, blink = ((t + (o.seed ?? 0) * 0.37) % 3.1) < 0.12;
  c.setFace(o.face ?? a.face, talk && Math.floor(t * 8) % 2 === 0, blink);
};
