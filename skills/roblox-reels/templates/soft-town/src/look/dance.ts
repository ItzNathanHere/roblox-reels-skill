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
}>;
/** a key on the beat grid: b = beat (0 = start of the move, fractions allowed), ease = how it arrives */
export type Key = { b: number; p: Pose; ease?: "smooth" | "snap" | "linear" };
/** a dance move: loops every `beats` beats. `src` says where it was taken from (video + time) */
export type Move = { name: string; beats: number; keys: Key[]; src?: string; note?: string;
  /** false = a one-off choreography that holds its last pose instead of looping */ loop?: boolean;
  /** the song it was danced to: file under public/dances/, tempo, first downbeat (s into the file) */ song?: { file: string; bpm: number; downbeat: number } };

const D = Math.PI / 180;
const NUM_KEYS = ["dy", "dx", "dz", "ry", "foreL", "foreR", "shinL", "shinR"] as const;
const VEC_KEYS = ["hips", "chest", "head", "armL", "armR", "legL", "legR", "handL", "handR"] as const;

/** hip drop that keeps both feet flat under the hips: returns thigh-forward and knee-bend angles for a drop of d units */
export const crouch = (d: number): { leg: number; shin: number } => {
  const a = 0.92, b = 1.08, h = Math.max(0.6, a + b - Math.max(0, d)); // hip-knee, knee-sole, hip height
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
  // the hips group's origin is at the feet; turn it about the hip joint (y 2) instead, so a hip hinge bends at the hips
  const piv = new THREE.Vector3(0, 2, 0), turned = piv.clone().applyEuler(c.hips.rotation);
  c.hips.position.set((p.dx ?? 0) + piv.x - turned.x, (p.dy ?? 0) + piv.y - turned.y, (p.dz ?? 0) + piv.z - turned.z);
  if (base) { c.root.position.set(base.x, base.y, base.z); c.root.rotation.y = base.ry + (p.ry ?? 0) * D; }
};

const ease = (t: number, e: Key["ease"]) => e === "linear" ? t : e === "snap" ? 1 - Math.pow(1 - t, 3) : t * t * (3 - 2 * t);
const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const o: any = {};
  for (const k of NUM_KEYS) { const x = (a as any)[k] ?? 0, y = (b as any)[k] ?? 0; if (x || y) o[k] = x + (y - x) * t; }
  for (const k of VEC_KEYS) {
    const x = (a as any)[k], y = (b as any)[k]; if (!x && !y) continue;
    const xa = x ?? (y.length === 2 ? [0, 0] : [0, 0, 0]), ya = y ?? (x.length === 2 ? [0, 0] : [0, 0, 0]);
    o[k] = xa.map((q: number, i: number) => q + (ya[i] - q) * t);
  }
  return o;
};
/** the pose of a move at a beat position (loops; a key at b = beats is implied from the key at 0) */
export const sampleMove = (m: Move, beat: number): Pose => {
  const keys = [...m.keys].sort((x, y) => x.b - y.b);
  if (!keys.length) return {};
  if (m.loop === false) { if (beat <= keys[0].b) return keys[0].p; if (beat >= keys[keys.length - 1].b) return keys[keys.length - 1].p; }
  const b = m.loop === false ? beat : ((beat % m.beats) + m.beats) % m.beats;
  const loop = [...keys, { ...keys[0], b: keys[0].b + m.beats }];
  for (let i = 0; i < loop.length - 1; i++) {
    const k0 = loop[i], k1 = loop[i + 1];
    if (b >= k0.b && b < k1.b) return lerpPose(k0.p, k1.p, ease((b - k0.b) / (k1.b - k0.b), k1.ease));
  }
  const last = loop[loop.length - 2], first = loop[loop.length - 1]; // before the first key: blend from the last
  return lerpPose(last.p, first.p, ease((b + m.beats - last.b) / (first.b - last.b), first.ease));
};

/** beat clock: frame -> beat for a song with a given BPM and first downbeat (seconds into the clip) */
export const beatAt = (frame: number, fps: number, bpm: number, downbeat = 0) => ((frame / fps - downbeat) * bpm) / 60;

/** blend between two poses (e.g. into and out of a dance) */
export const blendPose = (a: Pose, b: Pose, t: number) => lerpPose(a, b, Math.min(1, Math.max(0, t)));
