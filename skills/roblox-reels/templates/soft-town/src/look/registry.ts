// Prop registry: every prop a set or a story builds says what kind of thing it is, and checkScale() measures its real
// size against the cast. Sizes are multiples of a person's height with hair (SCALE.person.h, about 5.3 units).
//   registerProp(key, "hand", "front-door key")            // in props.ts, right after building it
//   registerProp(bigKey, "hand", "giant key", { beat: "the key is huge on purpose (line 12)" })  // a story beat, not an accident
import * as THREE from "three";

/** [min, max] of the measured height as a multiple of a person's height ("hand" and "ledge" use the longest side). */
export const PROP_KINDS = {
  hand: [0.03, 0.28],     // held in one hand: key, phone, bread, letter (0.15-1.5 units long)
  ledge: [0.05, 0.4],     // sits on a window ledge or a table: fishbowl, vase, lamp, plant pot
  seat: [0.28, 0.5],      // stool or bench without a back: seat about 2 units high
  chair: [0.53, 1.13],    // chair or bench with a back
  table: [0.43, 0.6],     // table top 2.3-3.2
  counter: [0.51, 0.66],  // kitchen or shop counter 2.7-3.5
  bed: [0.23, 0.49],      // mattress top 1.2-2.6
  shelf: [0.2, 1.4],      // bookcase, fridge: top shelf reachable (under 7.5)
  mailbox: [0.45, 0.8],   // post box on a stand: top about chest height
  fence: [0.35, 0.6],     // picket fence: about hip height
  car: [0.7, 1.0],        // roof between shoulder and head height
  lamp: [1.6, 2.6],       // street lamp: about twice a person
  tree: [1.2, 4.5],       // street tree: crown well above heads
  sign: [0.6, 3.0],       // street or shop sign: readable above heads
} as const;
export type PropKind = keyof typeof PROP_KINDS;
export type PropInfo = { kind: PropKind; name: string; beat?: string };

export const registerProp = <T extends THREE.Object3D>(o: T, kind: PropKind, name: string, opts: { beat?: string } = {}): T => {
  o.userData.prop = { kind, name, beat: opts.beat } as PropInfo;
  return o;
};

/** All registered props under root (one entry per object). */
export const findProps = (root: THREE.Object3D) => {
  const out: { o: THREE.Object3D; info: PropInfo }[] = [];
  root.traverse((o) => { if (o.userData.prop) out.push({ o, info: o.userData.prop }); });
  return out;
};

/** World-space size of an object, including hidden parts (a prop may be hidden until its shot). */
export const sizeOf = (o: THREE.Object3D) => {
  o.updateWorldMatrix(true, true);
  const b = new THREE.Box3();
  o.traverse((m) => {
    const g = (m as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    if (!g || !(m as THREE.Mesh).isMesh) return;
    if (!g.boundingBox) g.computeBoundingBox();
    b.union(g.boundingBox!.clone().applyMatrix4(m.matrixWorld));
  });
  return b.getSize(new THREE.Vector3());
};

/** One line per prop name (repeats of the same name are measured together and reported once, with the worst one). */
export const measureProps = (root: THREE.Object3D, personH: number): string[] => {
  const worst = new Map<string, { line: string; bad: boolean; n: number }>();
  for (const { o, info } of findProps(root)) {
    const s = sizeOf(o), [lo, hi] = PROP_KINDS[info.kind];
    const long = info.kind === "hand" || info.kind === "ledge";
    const v = long ? Math.max(s.x, s.y, s.z) : s.y, r = v / personH;
    const bad = r < lo || r > hi;
    const what = `${info.name} (${info.kind}) ${long ? "longest side" : "height"} ${v.toFixed(2)} = ${r.toFixed(2)}x a person (${lo}-${hi})`;
    const line = info.beat ? `BEAT ${what}: ${info.beat}` : `${bad ? "FAIL" : "OK  "} ${what}`;
    const k = info.kind + "|" + info.name, prev = worst.get(k);
    const isBad = bad && !info.beat;
    if (!prev) worst.set(k, { line, bad: isBad, n: 1 });
    else { prev.n++; if (isBad && !prev.bad) { prev.line = line; prev.bad = true; } }
  }
  return [...worst.values()].map((w) => (w.n > 1 ? `${w.line} [${w.n} of them]` : w.line));
};
