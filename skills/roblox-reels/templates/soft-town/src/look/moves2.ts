// The rest of the dance library (d01-d03, d05, d07-d17): one key every half beat, read off half-beat frame grids of
// the reference clips (scripts/beatgrid.py, step 0.5). Built from a small vocabulary of arm and leg shapes so every
// move uses the same, checked poses. Sides are the character's own (their right = screen left facing camera).
// Songs live in the private dance-library folder (songs/dNN.wav), never in this repo.
import { Key, Move, Pose, V3, squat } from "./dance";

type Arm = [V3, number]; // [arm [fwd, twist, out], elbow bend]
// arm shapes, written for either side (the pose system mirrors them). Raised arms: "out" turns a raised arm INWARD
// (it is a sideways turn made for a hanging arm), so splay raised arms with a negative out; elbows-out-forearms-up
// shapes use twist +90 with the upper arm out to the side ([100, 90, 90]); a forward bend on a raised arm drops the
// hand over the face.
const A = {
  down: [[4, 0, 8], 10] as Arm,
  guard: [[30, -20, 5], 110] as Arm,        // boxing guard: fist in front of the chest
  guardLo: [[20, -30, 0], 70] as Arm,       // fist low in front of the belly
  guardHi: [[45, -20, 5], 125] as Arm,      // fist up in front of the face
  fistUp: [[170, 0, -8], 20] as Arm,        // fist punched straight up
  fistHead: [[100, 90, 90], 100] as Arm,     // fist up beside the head, elbow out
  wave: [[160, 0, -25], 15] as Arm,          // hand up high, waving
  waveB: [[170, 0, -8], 10] as Arm,
  out: [[0, 0, 85], 10] as Arm,             // arm straight out to the side
  outLo: [[10, 0, 40], 30] as Arm,          // arm out and low, palm up
  vUp: [[160, 0, -30], 15] as Arm,           // arms up in a V
  head: [[100, 90, 90], 140] as Arm,         // hand on top of the head
  face: [[60, -60, -10], 130] as Arm,       // hand to the face / chin
  faceWipe: [[100, -90, -20], 100] as Arm,  // forearm across the face, elbow up
  across: [[40, -90, -30], 70] as Arm,      // forearm across the chest
  acrossLo: [[30, -105, -40], 20] as Arm,   // forearm across the belly
  hips: [[-15, -90, 35], 95] as Arm,        // hand on the hip
  shrug: [[15, 0, 45], 95] as Arm,          // forearm up and out, palm up
  trex: [[10, 0, 15], 90] as Arm,           // elbow at the side, forearm forward
  point: [[60, 0, 0], 15] as Arm,           // pointing forward
  pumpF: [[40, 0, 12], 90] as Arm,          // running arm, forward
  pumpB: [[-25, 0, 12], 90] as Arm,         // running arm, back
  reach: [[80, 0, 10], 10] as Arm,          // reaching forward
  peace: [[20, -90, 50], 130] as Arm,       // hand up beside the face (peace sign)
  roof: [[100, 90, 90], 90] as Arm,          // "raise the roof": hands above the head, elbows bent
};
const L = (a: Arm): Pose => ({ armL: a[0], foreL: a[1] });
const R = (a: Arm): Pose => ({ armR: a[0], foreR: a[1] });
const B = (a: Arm, b: Arm = a): Pose => ({ ...L(a), ...R(b) });
// legs
const kneeL = (h = 1): Pose => ({ legL: [70 * h, 0, 0], shinL: 85 * h });
const kneeR = (h = 1): Pose => ({ legR: [70 * h, 0, 0], shinR: 85 * h });
const heelL = (): Pose => ({ legL: [-10, 0, 4], shinL: 80 });
const heelR = (): Pose => ({ legR: [-10, 0, 4], shinR: 80 });
const kickL = (): Pose => ({ legL: [60, 0, 0], shinL: 10 });
const kickR = (): Pose => ({ legR: [60, 0, 0], shinR: 10 });
const wide = (o = 8): Pose => ({ legL: [0, 0, o], legR: [0, 0, o] });
const walk = (s: number): Pose => ({ legL: [s, 0, 0], shinL: Math.max(8, s), legR: [-s, 0, 0], shinR: Math.max(8, -s) }); // s > 0: left leg forward
const sw = (i: number) => (i % 2 ? -1 : 1);
/** keys from b0 up to (not including) b1 every `step` beats; fn gets the step index and the beat */
const each = (b0: number, b1: number, fn: (i: number, b: number) => Pose, step = 0.5, ease?: Key["ease"]): Key[] => {
  const o: Key[] = []; for (let i = 0, b = b0; b < b1 - 1e-6; i++, b = b0 + i * step) o.push({ b, p: fn(i, b), ease }); return o;
};
const k = (b: number, p: Pose, ease?: Key["ease"]): Key => ({ b, p, ease });
const song = (id: string, bpm: number, downbeat: number) => ({ file: `${id}.wav`, bpm, downbeat });

// ---- d01 giant robot (video 1 cold open): stomps hugging its chest, knee lifts with arms across the belly, a wide
// arm swing and hop, a wave, running man, a walk with a chest twist, side tilts, back to the hug. 123 BPM.
const ROBOT_STOMP: Move = {
  name: "robot-stomp", beats: 28, loop: false, src: "d01", song: song("d01", 123, 0.77), note: "heavy, giant-sized: judges, robots, monsters",
  keys: [
    ...each(0, 7, (i) => i % 2 === 0
      ? squat(0.15, { ...B(A.across), ...(i % 4 === 0 ? { legL: [30, 0, 10], shinL: 40 } : { legR: [30, 0, 10], shinR: 40 }), chest: [4, 0, sw(i / 2) * 8], dx: sw(i / 2) * 0.15 })
      : squat(0.3, { ...B(A.across), ...wide(10), chest: [6, 0, 0] })),
    ...each(7, 13, (i) => i % 2 === 0 ? { ...B(A.acrossLo), ...(i % 4 === 0 ? kneeL(0.9) : kneeR(0.9)), chest: [6, i % 4 ? -8 : 8, 0] } : squat(0.25, { ...B(A.acrossLo) })),
    k(13, { ...R([[60, 0, 70], 20]), ...L(A.across), chest: [0, 10, 15], head: [0, 0, -8] }),
    k(13.5, { ...L([[60, 0, 70], 20]), ...R(A.down), chest: [0, -10, -15] }),
    k(14, { ...B(A.out), ...kneeL(1), dy: 0.35, chest: [-5, 0, 10] }, "hit"),
    k(14.5, squat(0.3, { ...B([[40, 0, 60], 30]), chest: [0, 0, -15] })),
    k(15, { ...L([[40, 0, 80], 20]), ...R(A.across), chest: [0, 0, 12] }),
    k(15.5, squat(0.2, { ...B(A.across) })),
    k(16, { ...R(A.waveB), ...L(A.down), chest: [0, 0, -8] }),
    k(16.5, { ...R(A.wave), ...L(A.trex), ...kneeR(0.9) }),
    k(17, { ...R(A.waveB), ...L(A.trex), dy: 0.1 }),
    ...each(17.5, 20, (i) => ({ ...(i % 2 ? { ...L(A.pumpF), ...R(A.pumpB), ...kneeR(0.8) } : { ...L(A.pumpB), ...R(A.pumpF), ...kneeL(0.8) }), chest: [8, 0, 0] })),
    ...each(20, 24, (i) => ({ ...B(A.trex), ...walk(sw(i) * 22), chest: [4, sw(i) * 14, 0], head: [0, -sw(i) * 6, 0] })),
    ...each(24, 27, (i) => i % 2 === 0
      ? { ...(i % 4 === 0 ? { ...R(A.across), ...L(A.down) } : { ...L(A.across), ...R(A.down) }), chest: [0, 0, (i % 4 === 0 ? 18 : -18)], ...wide(10) }
      : squat(0.2, { ...B(A.trex), ...wide(10) })),
    k(27, squat(0.15, { ...B(A.across), chest: [4, 0, 0] })),
    k(27.5, squat(0.3, { ...B(A.across), chest: [8, 0, 0] })),
  ],
};

// ---- d02 rich man in the gold suit: money-counting hand roll with a sway, fist up by the head (right then left)
// with the other forearm across the belly, low arm swings, a shrug, chin stroke and point. 129.2 BPM.
const MONEY_ROLL: Move = {
  name: "money-roll", beats: 20, loop: false, src: "d02", song: song("d02", 129.2, 0.21), note: "smug, flashy: rich people, bosses, show-offs",
  keys: [
    ...each(0, 4, (i) => ({ ...(i % 2 ? B(A.guard, A.guardLo) : B(A.guardLo, A.guard)), dx: sw(Math.floor(i / 2)) * 0.12, chest: [6, sw(Math.floor(i / 2)) * 8, 0], head: [0, 0, sw(Math.floor(i / 2)) * 6] })),
    ...each(4, 8, (i) => ({ ...R([A.fistHead[0], i % 2 ? 80 : 115]), ...L(A.acrossLo), ...(i % 2 ? squat(0.2) : {}), chest: [0, -6, -6], head: [0, -8, 0] })),
    ...each(8, 9.5, (i) => ({ ...L([A.fistHead[0], i % 2 ? 80 : 115]), ...R(A.acrossLo), ...(i % 2 ? squat(0.2) : {}), chest: [0, 6, 6], head: [0, 8, 0] })),
    ...each(9.5, 12, (i) => i % 2 ? squat(0.25, { ...B([[25, -100, -35], 20]), chest: [10, 0, 0] }) : { ...B([[5, 0, 30], 15]) }),
    ...each(12, 14.5, (i) => ({ ...(i % 2 ? { ...R([[20, 0, 55], 20]), ...L(A.down) } : { ...L([[20, 0, 55], 20]), ...R(A.down) }), hips: [0, 0, sw(i) * 8], chest: [0, 0, -sw(i) * 6] })),
    k(14.5, { ...B(A.shrug), head: [-8, 0, 8], dy: 0.05 }, "hit"),
    k(15, squat(0.2, { ...B([[30, -105, -25], 30]) })),
    k(15.5, { ...B([[30, -105, -25], 30]), chest: [0, 6, 0] }),
    ...each(16, 20, (i) => ({ ...(i % 2 ? R(A.point) : R(A.face)), ...L(A.acrossLo), ...walk(sw(i) * 10), head: [i % 2 ? 0 : 8, 0, 6] })),
  ],
};

// ---- d03 the scariest cop: fists rolling at the chest with a shoulder bounce, elbow across the face, face wipes,
// hand to face with a lean, elbow swings, then fists low with knee lifts. 129.2 BPM.
const COP_ROLL: Move = {
  name: "cop-roll", beats: 29, loop: false, src: "d03", song: song("d03", 129.2, 0.58), note: "tough guy grooving: cops, guards, gym types",
  keys: [
    ...each(0, 6, (i) => ({ ...(i % 2 ? B(A.guard, A.guardLo) : B(A.guardLo, A.guard)), chest: [6, sw(i) * 10, 0], ...wide(6), ...(i % 2 ? squat(0.18, wide(6)) : {}) })),
    ...each(6, 9, (i) => ({ ...(i % 4 < 2 ? { ...R(A.faceWipe), ...L(A.guardLo), chest: [6, -20, 0], head: [0, 14, 0] } : { ...L(A.faceWipe), ...R(A.guardLo), chest: [6, 20, 0], head: [0, -14, 0] }), ...(i % 2 ? squat(0.2) : {}) })),
    ...each(9, 12, (i) => ({ ...(i % 2 ? { ...R(A.faceWipe), ...L(A.down) } : { ...R(A.face), ...L(A.down) }), chest: [4, sw(i) * 12, 0] })),
    ...each(12, 17, (i) => ({ ...(i % 4 < 2 ? { ...R(A.face), ...L(A.down), chest: [10, -10, -8] } : { ...L(A.face), ...R(A.down), chest: [10, 10, 8] }), ...(i % 2 ? squat(0.2) : {}) })),
    ...each(17, 20, (i) => ({ ...(i % 2 ? { ...R([[60, 0, 60], 90]), ...L(A.hips) } : { ...L([[60, 0, 60], 90]), ...R(A.hips) }), chest: [0, 0, sw(i) * 8] })),
    k(20, { ...L([[20, 0, 70], 20]), ...R(A.guardLo), chest: [0, 0, 12] }),
    k(20.5, { ...L([[20, 0, 60], 30]), ...R(A.guardLo), chest: [0, 0, 6] }),
    k(21, { ...B(A.guardLo), chest: [6, 0, 0] }),
    ...each(21.5, 29, (i) => ({ ...(i % 2 ? B([[20, -30, 0], 85], [[15, -30, 0], 55]) : B([[15, -30, 0], 55], [[20, -30, 0], 85])), ...(i % 4 === 0 ? kneeL(0.45) : i % 4 === 2 ? kneeR(0.45) : squat(0.15)), chest: [8, sw(i) * 8, 0] })),
  ],
};

// ---- d05 the narrator in the purple hoodie: hands pressed together by the cheek swaying, arms bouncing out with a
// hand to the head, a knee up, then a side shuffle. 123 BPM.
const CHEEK_SWAY: Move = {
  name: "cheek-sway", beats: 13, loop: false, src: "d05", song: song("d05", 123, 0.12), note: "cute, shy: narrators, kids, anyone sweet",
  keys: [
    ...each(0, 4.5, (i) => ({ ...B([[60, -70, -15], 125]), head: [0, 0, sw(Math.floor(i / 2)) * 16], chest: [0, 0, sw(Math.floor(i / 2)) * 6], dx: sw(Math.floor(i / 2)) * 0.1, ...(i % 2 ? squat(0.15) : { dy: 0.04 }) })),
    ...each(4.5, 9, (i) => ({ ...(i % 2 ? { ...R([[20, 0, 60], 60]), ...L(A.head) } : { ...L([[20, 0, 60], 60]), ...R(A.head) }), ...(i % 2 ? kneeR(0.5) : kneeL(0.5)), head: [0, 0, sw(i) * 8] })),
    k(9, { ...B(A.guard), ...kneeL(1), dy: 0.15 }, "hit"),
    k(9.5, squat(0.25, { ...B(A.guard) })),
    k(10, { ...B(A.guardHi), ...kneeR(0.8) }),
    ...each(10.5, 13, (i) => ({ ...(i % 2 ? B(A.pumpF, A.pumpB) : B(A.pumpB, A.pumpF)), legL: [0, 0, i % 2 ? 14 : 2], legR: [0, 0, i % 2 ? 2 : 14], ry: 30, dy: i % 2 ? 0 : -0.15 })),
  ],
};

// ---- d07 the cloud whale (a creature): waving with one arm while stepping, a stomping turn round, then a lunging
// run with arms reaching forward. 129.2 BPM.
const WAVE_STOMP: Move = {
  name: "wave-stomp", beats: 11, loop: false, src: "d07", song: song("d07", 129.2, 0.07), note: "big creature energy: giants, animals, mascots",
  keys: [
    ...each(0, 5, (i) => ({ ...R([[160, 0, i % 2 ? -35 : -10], 15]), ...L(A.trex), ...(i % 2 ? squat(0.2) : i % 4 === 0 ? kneeL(0.5) : kneeR(0.5)), ry: sw(Math.floor(i / 2)) * 15, head: [-6, 0, sw(i) * 8] })),
    ...each(5, 9, (i) => ({ ...B(A.trex), ry: (i + 1) * 45, ...(i % 2 ? squat(0.3) : kneeL(0.6)), chest: [10, 0, 0] })),
    ...each(9, 11, (i) => ({ ...B(A.reach), ...(i % 2 ? { legR: [55, 0, 0], shinR: 20, legL: [-20, 0, 0], shinL: 30 } : { legL: [55, 0, 0], shinL: 20, legR: [-20, 0, 0], shinR: 30 }), chest: [20, 0, 0], dy: -0.25 })),
  ],
};

// ---- d08 the cop at the cloud-whale fest: a bouncy jig, knees alternating on every beat (fast song), a wave, palms
// up, a fist pump, side-on skips and a spin. 161.5 BPM.
const COP_JIG: Move = {
  name: "cop-jig", beats: 28, loop: false, src: "d08", song: song("d08", 161.5, 0.07), note: "giddy, bouncy: anyone who's secretly happy",
  keys: [
    ...each(0, 2.5, (i) => i % 2 === 0 ? { ...(i % 4 === 0 ? { ...kneeL(0.8), ...B(A.pumpB, A.pumpF) } : { ...kneeR(0.8), ...B(A.pumpF, A.pumpB) }), dy: 0.12 } : squat(0.2, { ...B(A.down) })),
    ...each(2.5, 4, (i) => ({ ...R([[165, 0, i % 2 ? -5 : -30], 10]), ...L(A.down), ...(i % 2 ? squat(0.2) : kneeL(0.6)) })),
    ...each(4, 11, (i) => i % 2 === 0 ? { ...B(A.outLo), ...(i % 4 === 0 ? kneeL(0.7) : kneeR(0.7)), dy: 0.1, chest: [0, 0, i % 4 ? -6 : 6] } : squat(0.22, { ...B([[15, 0, 30], 50]) })),
    ...each(11, 16, (i) => i % 2 === 0 ? { ...B(A.down), ...(i % 4 === 0 ? kneeL(0.7) : kneeR(0.7)), dy: 0.1 } : squat(0.2, { ...B([[10, 0, 20], 30]) })),
    k(16, { ...B(A.down), ry: -30, legL: [0, 0, 14] }), k(16.5, squat(0.2, { ry: -30, ...B(A.down) })),
    k(17, { ...B(A.down), ry: -30, legR: [0, 0, 14] }), k(17.5, squat(0.2, { ry: -15, ...B(A.down) })),
    ...each(18, 20, (i) => ({ ...R([A.fistUp[0], i % 2 ? 35 : 10]), ...L(A.pumpB), ...(i % 2 ? squat(0.2) : kneeL(0.9)) })),
    ...each(20, 26, (i) => ({ ry: 60, ...(i % 2 ? { ...heelL(), ...B(A.pumpF, A.pumpB) } : { ...kneeL(0.9), ...B(A.pumpB, A.pumpF) }), dy: i % 2 ? 0 : 0.15 })),
    ...each(26, 28, (i) => ({ ry: 60 + (i + 1) * 90, ...B(A.outLo), ...(i % 2 ? squat(0.2) : kneeR(0.5)) })),
  ],
};

// ---- d09 grandma at the fest: airplane arms swaying, hands rolling at the chest, then hands on hips with a hip
// sway and side steps. 136 BPM.
const HIP_SWAY: Move = {
  name: "hip-sway", beats: 22, loop: false, src: "d09", song: song("d09", 136, 0.09), note: "sassy and easy: grandmas, aunties, anyone confident",
  keys: [
    ...each(0, 3.5, (i) => ({ ...B(A.out), chest: [0, 0, sw(Math.floor(i / 2)) * 15], ry: sw(Math.floor(i / 2)) * 10, dx: sw(Math.floor(i / 2)) * 0.15, ...(i % 2 ? squat(0.12) : {}) })),
    ...each(3.5, 8, (i) => ({ ...(i % 2 ? B(A.guard, A.guardLo) : B(A.guardLo, A.guard)), chest: [4, sw(Math.floor(i / 2)) * 8, 0], dx: sw(Math.floor(i / 2)) * 0.1 })),
    ...each(8, 22, (i) => ({ ...B(A.hips), hips: [0, sw(Math.floor(i / 4)) * 15, sw(i) * 10], chest: [0, 0, -sw(i) * 8], head: [0, 0, sw(i) * 6], dx: sw(Math.floor(i / 2)) * 0.15, ...(i % 2 ? squat(0.15) : { legL: [0, 0, 6] }) })),
  ],
};

// ---- d10 the narrator dancing badly: stumbling in, bouncing boxer fists side to side, then bending over and
// flailing. 129.2 BPM.
const BAD_DANCE: Move = {
  name: "bad-dance", beats: 12, loop: false, src: "d10", song: song("d10", 129.2, 0.93), note: "awkward on purpose: the narrator's turn, the loser",
  keys: [
    k(0, { ...kneeL(0.8), ...B([[30, 0, 70], 40], [[60, 0, 30], 20]), chest: [10, 0, -15], dx: -0.2 }),
    k(0.5, squat(0.3, { ...B(A.down), chest: [15, 0, 10] })),
    k(1, { ...kneeR(0.7), ...B([[60, 0, 30], 20], [[30, 0, 70], 40]), chest: [10, 0, 15], dx: 0.15 }),
    k(1.5, squat(0.25, { ...B(A.guardLo) })),
    ...each(2, 9, (i) => i % 2 === 0
      ? { ...B(A.guard), dx: sw(i / 2) * 0.22, chest: [8, sw(i / 2) * 12, sw(i / 2) * 6], ...(i % 4 === 0 ? kneeL(0.4) : kneeR(0.4)) }
      : squat(0.35, { ...B(A.guardHi, A.guardLo), chest: [12, 0, 0] })),
    ...each(9, 12, (i) => ({ hips: [45 + (i % 2) * 10, 0, sw(i) * 10], legL: [50, 0, 6], legR: [50, 0, 6], ...B(i % 2 ? [[90, 0, 60], 20] : [[20, 0, 20], 40], i % 2 ? [[20, 0, 20], 40] : [[90, 0, 60], 20]), head: [-20, 0, sw(i) * 10], dy: -0.15 })),
  ],
};

// ---- d11 big brother at the party: arms rising from the sides up to a V, hands on the head, a walking turn round,
// and up again. A 16-beat loop at 107.7 BPM.
const RAISE_TURN: Move = {
  name: "raise-and-turn", beats: 16, src: "d11", song: song("d11", 107.7, 0.26), note: "party loop: parties, celebrations, crowds",
  keys: [
    k(0, B(A.guard)),
    ...[[10, 25], [20, 45], [30, 60], [40, 75], [60, 85], [120, 30], [160, -30]].map(([f, o], i) => k(0.5 + i * 0.5, { ...B([[f, 0, o], 15]), ...(i % 2 ? squat(0.15) : {}) })),
    ...each(4, 6, (i) => ({ ...B(A.head), ...(i % 2 ? squat(0.2) : {}), head: [0, 0, sw(i) * 8] })),
    ...each(6, 12.5, (i) => ({ ...B(A.guardLo), ry: (i + 1) * (360 / 13), ...walk(sw(i) * 20) })),
    ...[[10, 25], [30, 60], [60, 85], [160, -30]].map(([f, o], i) => k(12.5 + i * 0.5, { ...B([[f, 0, o], 15]), ry: 360, ...(i % 2 ? squat(0.15) : {}) })),
    k(14.5, { ...B(A.head), ry: 360 }), k(15, squat(0.2, { ...B(A.head), ry: 360 })), k(15.5, { ...B(A.head), ry: 360 }),
  ],
};

// ---- d12 giant robot (video 3 cold open): slow half-time groove, arms swinging out, hands rolling at the chest,
// a hand waving at its face. 76 BPM, keyed every half beat.
const ROBOT_ROLL: Move = {
  name: "robot-roll", beats: 8, loop: false, src: "d12", song: song("d12", 76, 0.12), note: "slow and huge: giant robots, statues come alive",
  keys: [
    ...each(0, 2, (i) => ({ ...B([[20, 0, 50], 30], [[10, 0, 30], 40]), ...(i % 2 ? { legR: [0, 0, 14] } : { legL: [0, 0, 14] }), chest: [0, 0, sw(i) * 8] })),
    ...each(2, 4, (i) => ({ ...(i % 2 ? B(A.guard, A.guardLo) : B(A.guardLo, A.guard)), ...squat(0.15 * (i % 2)), chest: [6, sw(i) * 8, 0] })),
    ...each(4, 7, (i) => ({ ...L([A.face[0], i % 2 ? 105 : 130]), ...R([[20, 0, 25], 60]), chest: [0, 8, 0], head: [0, 10, 0], ...(i % 2 ? squat(0.15) : {}) })),
    k(7, { ...B(A.down), legR: [20, 0, 10], shinR: 30 }), k(7.5, { ...B(A.down) }),
  ],
};

// ---- d13 mail carrier on the crosswalk: a happy skip, knees up on every beat with arms pumping, a side hop with
// arms out every four beats. 123 BPM.
const HAPPY_SKIP: Move = {
  name: "happy-skip", beats: 14, src: "d13", song: song("d13", 123, 0.07), note: "carefree skip: delivery people, kids, anyone on their way",
  keys: each(0, 14, (i) => i % 8 === 6
    ? { ...B(A.outLo), legL: [0, 0, 20], legR: [0, 0, 20], dy: 0.2, dx: 0.1 }
    : i % 2 === 0 ? { ...(i % 4 === 0 ? { ...kneeL(0.85), ...B(A.pumpB, A.pumpF) } : { ...kneeR(0.85), ...B(A.pumpF, A.pumpB) }), dy: 0.18 }
    : squat(0.18, { ...B(A.trex) })),
};

// ---- d14 surgeon in the operating room: boxing guard rolls with crossing steps, fists up high, a low drop, a turned
// roll, a kick and turn, then front kicks. 129.2 BPM.
const BOXER_KICK: Move = {
  name: "boxer-kick", beats: 14, loop: false, src: "d14", song: song("d14", 129.2, 2.46), note: "scrappy and sharp: doctors, athletes, rivals",
  keys: [
    ...each(0, 2, (i) => ({ ...(i % 2 ? B(A.guard, A.guardHi) : B(A.guardHi, A.guard)), legL: [10, 0, i % 2 ? -10 : 6], legR: [-6, 0, i % 2 ? 6 : -10], chest: [6, sw(i) * 12, 0] })),
    k(2, { ...B([[100, 90, 80], 80]), dy: 0.08 }, "hit"), k(2.5, { ...B([[100, 90, 80], 60], [[100, 90, 80], 100]) }),
    k(3, squat(0.2, { ...B(A.guard) })), k(3.5, { ...B([[10, 0, 25], 30]) }), k(4, squat(0.35, { ...B([[5, 0, 30], 20]) })), k(4.5, squat(0.4, { ...B([[20, 0, 20], 40]) })),
    ...each(5, 10, (i) => ({ ...(i % 2 ? B(A.guard, A.guardLo) : B(A.guardLo, A.guard)), ry: 25, ...walk(sw(i) * 15), chest: [8, sw(i) * 10, 0] })),
    k(10, { ...B(A.guard), ...kickR(), chest: [-8, 0, 0] }, "hit"), k(10.5, { ...B(A.guardLo), ry: 60, ...walk(15) }),
    k(11, { ...B(A.down), ry: 150, ...walk(-15) }), k(11.5, { ...B(A.down), ry: 200 }),
    ...each(12, 14, (i) => ({ ...B(A.guard), ry: 360, ...(i % 2 ? squat(0.2) : i % 4 === 0 ? kickL() : kickR()), chest: [-6, 0, 0] })),
  ],
};

// ---- d15 cop in the elevator: shrugging jazz hands bouncing side to side, T-rex arms with wide side steps, arms
// flapping at the sides, T-rex with a forward punch. 129.2 BPM.
const ELEVATOR_BOUNCE: Move = {
  name: "elevator-bounce", beats: 15, loop: false, src: "d15", song: song("d15", 129.2, 0.14), note: "goofy in a small space: lifts, queues, offices",
  keys: [
    ...each(0, 4, (i) => ({ ...B(A.shrug), chest: [0, 0, sw(Math.floor(i / 2)) * 12], dx: sw(Math.floor(i / 2)) * 0.12, ...(i % 2 ? squat(0.22, wide(8)) : wide(8)), head: [0, 0, sw(Math.floor(i / 2)) * 8] })),
    ...each(4, 8, (i) => ({ ...B(A.trex), chest: [0, sw(Math.floor(i / 2)) * 10, 0], dx: sw(Math.floor(i / 2)) * 0.18, ...(i % 2 ? squat(0.25, wide(12)) : wide(12)) })),
    ...each(8, 12, (i) => ({ ...(i % 2 ? B([[30, 0, 70], 40], [[0, 0, 30], 20]) : B([[0, 0, 30], 20], [[30, 0, 70], 40])), chest: [0, 0, sw(i) * 10], ...(i % 2 ? squat(0.2, wide(8)) : wide(8)) })),
    ...each(12, 15, (i) => ({ ...L(A.trex), ...R(i % 2 ? [[70, 0, 10], 20] : [[30, 0, 10], 90]), ...(i % 2 ? squat(0.2, wide(10)) : wide(10)), chest: [0, -8, 0] })),
  ],
};

// ---- d16 grandma in her living room: a knee up, two spins with knee lifts, high steps, waving, then peace signs by
// the face with a hip sway. 152 BPM.
const PEACE_SPIN: Move = {
  name: "peace-spin", beats: 22, loop: false, src: "d16", song: song("d16", 152, 0.86), note: "joyful show-off: grandmas, birthday people, winners",
  keys: [
    k(0, { ...kneeL(0.9), ...B(A.out) }), k(0.5, squat(0.2, { ...B(A.outLo) })),
    ...each(1, 6, (i) => ({ ry: (i + 1) * 72, ...(i % 2 ? squat(0.2, { ...B(A.trex) }) : { ...(i % 4 === 0 ? kneeL(0.7) : kneeR(0.7)), ...B(A.pumpF, A.pumpB) }) })),
    ...each(6, 9.5, (i) => ({ ry: 720, ...(i % 2 ? { ...kneeR(0.8), ...B(A.pumpF, A.pumpB) } : { ...kneeL(0.8), ...B(A.pumpB, A.pumpF) }), dy: 0.08 })),
    ...each(9.5, 14, (i) => ({ ry: 720, ...R([[160, 0, i % 2 ? -35 : -10], 15]), ...L([[sw(i) * 20, 0, 15], 30]), chest: [0, 0, sw(i) * 8], ...(i % 2 ? squat(0.15) : {}) })),
    ...each(14, 22, (i) => ({ ry: 720, ...(Math.floor(i / 4) % 2 ? { ...L(A.peace), ...R([[10, 0, 25], 40]) } : { ...R(A.peace), ...L([[10, 0, 25], 40]) }), hips: [0, 0, sw(i) * 10], chest: [0, 0, -sw(i) * 6], head: [0, 0, sw(i) * 8], ...(i % 2 ? squat(0.18) : {}) })),
  ],
};

// ---- d17 the narrator in front of the robot: raise the roof with high-knee jumps, low punches, hands clapping at
// face height, a crouch, then a walk with big arm swings. 112.3 BPM.
const RAISE_ROOF: Move = {
  name: "raise-the-roof", beats: 15, loop: false, src: "d17", song: song("d17", 112.3, 0.19), note: "hyped: the hero's big turn, finales",
  keys: [
    ...each(0, 6, (i) => i % 2 === 0
      ? { ...B([A.roof[0], 60]), ...(i % 4 === 0 ? kneeL(0.9) : kneeR(0.9)), dy: 0.2, chest: [0, 0, i % 4 ? -10 : 10] }
      : squat(0.25, { ...B([[110, 90, 110], 70]) })),
    k(6, squat(0.3, { ...B(A.guardLo, [[80, 0, 5], 10]) }), "hit"), k(6.5, squat(0.3, { ...B([[80, 0, 5], 10], A.guardLo) }), "hit"),
    ...each(7, 9.5, (i) => ({ ...B([[80, -60, -10], i % 2 ? 70 : 95]), ...(i % 2 ? squat(0.2) : i % 4 === 0 ? kneeL(0.6) : kneeR(0.6)), head: [0, 0, sw(i) * 8] })),
    k(9.5, squat(0.5, { ...B([[45, 0, 4], 12]), chest: [25, 0, 0] })), k(10, squat(0.85, { ...B([[45, 0, 4], 12]), chest: [30, 0, 0], head: [-15, 0, 0] })),
    k(10.5, squat(0.6, { ...B([[45, 0, 4], 12]), chest: [20, 0, 0] })),
    ...each(11, 15, (i) => ({ ...walk(sw(i) * 25), ...(i % 2 ? B([[-30, 0, 10], 20], [[35, 0, 10], 30]) : B([[35, 0, 10], 30], [[-30, 0, 10], 20])), chest: [0, sw(i) * 8, 0] })),
  ],
};

export const MOVES2: Move[] = [ROBOT_STOMP, MONEY_ROLL, COP_ROLL, CHEEK_SWAY, WAVE_STOMP, COP_JIG, HIP_SWAY, BAD_DANCE, RAISE_TURN,
  ROBOT_ROLL, HAPPY_SKIP, BOXER_KICK, ELEVATOR_BOUNCE, PEACE_SPIN, RAISE_ROOF];
