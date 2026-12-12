// Dance mode: poses, moves and the beat clock for the rig-v2 character (look/char.ts).
//
// A Pose names joint angles in DEGREES, written the same way for both sides of the body (the code mirrors the right
// side), so a move reads like choreography notes:
//   arm  [fwd, twist, out]   fwd: swing forward/up (90 = pointing ahead, 180 = straight up); out: raise sideways
//   fore bend                elbow bend, 0 = straight, 90 = forearm level when the upper arm hangs down
//   hand [fwd, out]          wrist flick
//   leg  [fwd, twist, out]   thigh forward / sideways
//   shin bend                knee bend (the shin folds back)
//   chest/hips/head [fwd, turn, tilt]   lean forward, turn toward the character's left, tilt toward their left
//   dy dx dz                 move the whole body (units; dy < 0 drops the hips, see crouch())
//   ry                       turn the whole body (degrees)
// Anything left out of a Pose is at rest. Sides are the character's own: L = their left.
import * as THREE from "three";
import type { Char } from "./char";

export type V3 = [number, number, number];
export type Pose = Partial<{
  dy: number; dx: number; dz: number; ry: number;
  hips: V3; chest: V3; head: V3;
  armL: V3; armR: V3; foreL: number; foreR: number; handL: [number, number]; handR: [number, number];
  legL: V3; legR: V3; shinL: number; shinR: number;
  /** ankle pitch (toes up +). Left out: the foot stays level with the ground (R15 body only) */ footL: number; footR: number;
}>;
/** a key on the beat grid: b = beat (0 = start of the move, fractions allowed), ease = how it arrives */
export type Key = { b: number; p: Pose; ease?: "flow" | "hit" | "hold" | "linear" };
/** a dance move: loops every `beats` beats. `src` says where it was taken from (video + time) */
export type Move = { name: string; beats: number; keys: Key[]; src?: string; note?: string;
  /** strength of the automatic groove (bounce, pulse, nod, sway); default 1, 0 = none */ groove?: number;
  /** false = a one-off choreography that holds its last pose instead of looping */ loop?: boolean;
  /** the song it was danced to: file under public/dances/, tempo, first downbeat (s into the file) */ song?: { file: string; bpm: number; downbeat: number } };

const D = Math.PI / 180;
const NUM_KEYS = ["dy", "dx", "dz", "ry", "foreL", "foreR", "shinL", "shinR", "footL", "footR"] as const;
const VEC_KEYS = ["hips", "chest", "head", "armL", "armR", "legL", "legR", "handL", "handR"] as const;

/** hip drop that keeps both feet flat under the hips: returns thigh-forward and knee-bend angles for a drop of d units */
export const crouch = (d: number): { leg: number; shin: number } => {
  const a = 0.95, b = 0.8, h = Math.max(0.5, a + b - Math.max(0, d)); // R15: hip-knee, knee-ankle; the level foot keeps the ankle 0.27 up
  const t1 = Math.acos(Math.min(1, (a * a + h * h - b * b) / (2 * a * h))), t2 = Math.acos(Math.min(1, (b * b + h * h - a * a) / (2 * b * h)));
  return { leg: t1 / D, shin: (t1 + t2) / D };
};
/** a Pose with the hips dropped by d and both legs folded to keep the feet planted (merge more joints over it) */
export const squat = (d: number, extra: Pose = {}): Pose => {
  const c = crouch(d), legL = extra.legL ?? [0, 0, 0], legR = extra.legR ?? [0, 0, 0];
  return { ...extra, dy: -d + (extra.dy ?? 0), legL: [c.leg + legL[0], legL[1], legL[2]], legR: [c.leg + legR[0], legR[1], legR[2]],
    shinL: c.shin + (extra.shinL ?? 0), shinR: c.shin + (extra.shinR ?? 0) };
};
/** mirror a pose left/right (to make the other half of a symmetric move) */
export const mirror = (p: Pose): Pose => {
  const sw = (v?: V3): V3 | undefined => v && [v[0], -v[1], -v[2]];
  const o: Pose = { ...p, armL: p.armR, armR: p.armL, foreL: p.foreR, foreR: p.foreL, handL: p.handR, handR: p.handL,
    legL: p.legR, legR: p.legL, shinL: p.shinR, shinR: p.shinL, hips: sw(p.hips), chest: sw(p.chest), head: sw(p.head) };
  if (p.dx !== undefined) o.dx = -p.dx; if (p.ry !== undefined) o.ry = -p.ry;
  return o;
};

/** put a character in a pose (everything not named goes to rest). base = where the character stands. */
export const setPose = (c: Char, p: Pose, base?: { x: number; y: number; z: number; ry: number }) => {
  const v = (k: keyof Pose) => (p[k] as V3 | undefined) ?? [0, 0, 0];
  // arms: sideways raise is -z on the character's left arm (x < 0 in the rig... see note) and +z on the right
  const arm = (g: THREE.Object3D, a: V3, s: number) => g.rotation.set(-a[0] * D, s * a[1] * D, s * a[2] * D, "ZXY");
  // rig note: armL/legL sit at x < 0. The character faces +z, so x < 0 is the character's RIGHT. We keep the rig's
  // names but map pose sides to the character's own: pose L -> rig *R parts.
  arm(c.armR, v("armL"), 1); arm(c.armL, v("armR"), -1);
  c.foreR.rotation.set(-(p.foreL ?? 0) * D, 0, 0); c.foreL.rotation.set(-(p.foreR ?? 0) * D, 0, 0);
  const hl = p.handL ?? [0, 0], hr = p.handR ?? [0, 0];
  c.handR.rotation.set(-hl[0] * D, 0, hl[1] * D); c.handL.rotation.set(-hr[0] * D, 0, -hr[1] * D);
  arm(c.legR, v("legL"), 1); arm(c.legL, v("legR"), -1);
  c.shinR.rotation.set((p.shinL ?? 0) * D, 0, 0); c.shinL.rotation.set((p.shinR ?? 0) * D, 0, 0);
  const tor = (g: THREE.Object3D, a: V3) => g.rotation.set(a[0] * D, a[1] * D, -a[2] * D, "YXZ");
  tor(c.hips, v("hips")); tor(c.chest, v("chest")); tor(c.head, v("head"));
  // ankles: keep each foot level with the ground unless the pose names an angle (pose L -> rig R parts)
  const lvl = (leg: THREE.Object3D, shin: THREE.Object3D) => -(c.hips.rotation.x + leg.rotation.x + shin.rotation.x);
  c.footR.rotation.set(p.footL !== undefined ? -p.footL * D : lvl(c.legR, c.shinR), 0, 0);
  c.footL.rotation.set(p.footR !== undefined ? -p.footR * D : lvl(c.legL, c.shinL), 0, 0);
  // the hips group's origin is at the feet; turn it about the hip joint (y 2) instead, so a hip hinge bends at the hips
  const piv = new THREE.Vector3(0, 2, 0), turned = piv.clone().applyEuler(c.hips.rotation);
  c.hips.position.set((p.dx ?? 0) + piv.x - turned.x, (p.dy ?? 0) + piv.y - turned.y, (p.dz ?? 0) + piv.z - turned.z);
  if (base) { c.root.position.set(base.x, base.y, base.z); c.root.rotation.y = base.ry + (p.ry ?? 0) * D; }
};

// --- interpolation ---------------------------------------------------------------------------------------------
// Keys are joined with a Catmull-Rom curve, so the body keeps moving THROUGH each key instead of stopping on every
// beat (stopping on every key is what makes a dance look like slow motion). ease "hit" arrives fast and settles;
// "hold" stops on the key (a freeze); "linear" is a straight line.
const combine = (ps: Pose[], ws: number[]): Pose => {
  const o: any = {};
  for (const k of NUM_KEYS) { let v = 0, any = false; ps.forEach((p, i) => { const x = (p as any)[k]; if (x) { v += x * ws[i]; any = true; } }); if (any) o[k] = v; }
  for (const k of VEC_KEYS) {
    const n = k.startsWith("hand") ? 2 : 3; let any = false; const v = new Array(n).fill(0);
    ps.forEach((p, i) => { const x = (p as any)[k]; if (x) { any = true; for (let j = 0; j < n; j++) v[j] += x[j] * ws[i]; } });
    if (any) o[k] = v;
  }
  return o;
};
const lerpPose = (a: Pose, b: Pose, t: number): Pose => combine([a, b], [1 - t, t]);
export const addPose = (a: Pose, b: Pose): Pose => combine([a, b], [1, 1]);
const shape = (t: number, e: Key["ease"]) => e === "hit" ? 1 - Math.pow(1 - t, 2.4) : e === "hold" ? t * t * (3 - 2 * t) : t;
const catmull = (p0: Pose, p1: Pose, p2: Pose, p3: Pose, t: number): Pose => {
  const t2 = t * t, t3 = t2 * t;
  return combine([p0, p1, p2, p3], [0.5 * (-t + 2 * t2 - t3), 0.5 * (2 - 5 * t2 + 3 * t3), 0.5 * (t + 4 * t2 - 3 * t3), 0.5 * (-t2 + t3)]);
};
const sampleKeys = (m: Move, beat: number): Pose => {
  const keys = [...m.keys].sort((x, y) => x.b - y.b), n = keys.length;
  if (!n) return {};
  if (n === 1) return keys[0].p;
  const once = m.loop === false;
  if (once && beat <= keys[0].b) return keys[0].p;
  if (once && beat >= keys[n - 1].b) return keys[n - 1].p;
  const b = once ? beat : ((beat - keys[0].b) % m.beats + m.beats) % m.beats + keys[0].b;
  // key i as a point on an endless (looping) or clamped (one-off) sequence
  const at = (i: number): Key => once ? keys[Math.max(0, Math.min(n - 1, i))] : { ...keys[((i % n) + n) % n], b: keys[((i % n) + n) % n].b + Math.floor(i / n) * m.beats };
  let i = 0; while (i < n - 1 + (once ? 0 : 1) && at(i + 1).b <= b) i++;
  const k1 = at(i), k2 = at(i + 1), t = shape((b - k1.b) / Math.max(1e-6, k2.b - k1.b), k2.ease);
  if (k2.ease === "linear") return lerpPose(k1.p, k2.p, t);
  if (k2.ease === "hold") return lerpPose(k1.p, k2.p, t);
  return catmull(at(i - 1).p, k1.p, k2.p, at(i + 2).p, t);
};
/** the groove every dancer has on top of the steps: a drop into each beat, a chest pulse, a head nod that lags
 *  a little, and a sway across two beats. amount 0 turns it off (move.groove sets it, default 1). */
export const groove = (beat: number, amount = 1): Pose => {
  if (!amount) return {};
  const c = Math.cos(2 * Math.PI * beat), s2 = Math.sin(Math.PI * beat);
  return { dy: -0.09 * amount * (0.5 + 0.5 * c), chest: [3.5 * amount * c, 3 * amount * s2, 2.5 * amount * s2],
    head: [5 * amount * Math.cos(2 * Math.PI * (beat - 0.18)), 0, -2 * amount * s2], hips: [0, -3 * amount * s2, 0] };
};
/** the pose of a move at a beat position: the keyed steps (head and hands trailing a touch behind the body, so
 *  limbs follow through instead of moving as one block) plus the groove. Loops unless move.loop is false. */
export const sampleMove = (m: Move, beat: number): Pose => {
  const body = sampleKeys(m, beat), lag = sampleKeys(m, beat - 0.12), lag2 = sampleKeys(m, beat - 0.06);
  const p: Pose = { ...body, head: lag.head, handL: lag.handL, handR: lag.handR, foreL: lag2.foreL, foreR: lag2.foreR };
  const end = m.loop === false && beat >= Math.max(...m.keys.map((k) => k.b));
  return end ? p : addPose(p, groove(beat, m.groove ?? 1));
};

/** beat clock: frame -> beat for a song with a given BPM and first downbeat (seconds into the clip) */
export const beatAt = (frame: number, fps: number, bpm: number, downbeat = 0) => ((frame / fps - downbeat) * bpm) / 60;

/** blend between two poses (e.g. into and out of a dance) */
export const blendPose = (a: Pose, b: Pose, t: number) => lerpPose(a, b, Math.min(1, Math.max(0, t)));
