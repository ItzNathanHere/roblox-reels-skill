// Automatic picture checks that need no rendering: they read the three.js scene the director builds for a frame.
//   checkCharSheet(char, name)  turnaround checks for one character (Turnaround composition)
//   Linter                      per-shot staging checks (Lint composition, run by lint.mjs before any still or render)
// Every check prints "OK", "WARN" or "FAIL". FAIL = the frame is broken (camera inside something, a person taller than
// the door next to them, a face painted off the head). WARN = look at that shot's still and fix it or say why it is fine.
import * as THREE from "three";
import type { Char } from "./char";

export const isShown = (o: THREE.Object3D | null) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
export const charOf = (o: THREE.Object3D | null): Char | null => { for (let p = o; p; p = p.parent) if (p.userData.char) return p.userData.char; return null; };
const meshes = (root: THREE.Object3D) => { const out: THREE.Mesh[] = []; root.traverse((o) => { if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh); }); return out; };
const geoBox = (m: THREE.Mesh) => { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox!.clone().applyMatrix4(m.matrixWorld); };
/** see-through things never block a view or hold anything up: glows, fx, decals, sky */
const ghost = (o: THREE.Object3D) => {
  if ((o as any).isSprite || (o as any).isPoints || (o as any).isLine) return true;
  const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
  const mm = Array.isArray(m) ? m[0] : m;
  if (!mm) return true;
  if (mm.transparent && (mm.opacity < 0.6 || !mm.depthWrite)) return true;
  if ((mm as THREE.ShaderMaterial).isShaderMaterial) return true; // sky dome
  return false;
};
const label = (o: THREE.Object3D, names: Map<Char, string>) => {
  const c = charOf(o); if (c) return names.get(c) ?? "someone";
  for (let p: THREE.Object3D | null = o; p; p = p.parent) {
    if (p.userData.prop) return `the ${p.userData.prop.name}`;
    if (p.userData.house) return "a house";
    if (p.name) return p.name;
  }
  return "a set piece";
};

// ---------------------------------------------------------------------------------------------------------------
// Turnaround checks (one character at a time, standing at the origin)
const rc = new THREE.Raycaster();
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Face decal: every vertex lies on the head surface (a flat card's corners stand off it). Eyes: not hidden by hair,
 *  a cap or anything else from the front or a three-quarter view. Parts: nothing floats free of the body. */
export const checkCharSheet = (c: Char, name: string): string[] => {
  const out: string[] = [];
  const ok = (pass: boolean, warnOnly: boolean, msg: string) => out.push(`${pass ? "OK  " : warnOnly ? "WARN" : "FAIL"} ${name}: ${msg}`);
  const ry = c.root.rotation.y; c.root.rotation.y = 0; c.root.updateMatrixWorld(true);
  const head = c.headMesh, face = c.faceMesh;
  if (!head || !face) { out.push(`WARN ${name}: no headMesh/faceMesh on this character, face checks skipped`); return out; }
  // 1. the face follows the head
  const centre = head.localToWorld(V()), P = face.geometry.getAttribute("position");
  let worst = 0;
  for (let i = 0; i < P.count; i += 3) {
    const v = face.localToWorld(V(P.getX(i), P.getY(i), P.getZ(i))), d = v.distanceTo(centre), dir = v.clone().sub(centre).normalize();
    rc.set(centre.clone().addScaledVector(dir, 5), dir.clone().negate());
    const hit = rc.intersectObject(head, false)[0];
    if (hit) worst = Math.max(worst, Math.abs(d - (5 - hit.distance)));
    else worst = Math.max(worst, 1);
  }
  const s = c.root.getWorldScale(V()).y;
  ok(worst < 0.05 * s, false, worst < 0.05 * s ? "face decal sits on the head surface" : `face decal stands up to ${worst.toFixed(2)} off the head surface (a flat card on a round head?)`);
  // 2. eyes visible (the near eye from each three-quarter view, both eyes from the front)
  const eyes = [-0.1925, 0.1925].map((x) => {
    const from = face.localToWorld(V(x, 0.024, 3)), to = face.localToWorld(V(x, 0.024, 0));
    rc.set(from, to.clone().sub(from).normalize()); const h = rc.intersectObject(face, false)[0];
    return h ? h.point : face.localToWorld(V(x, 0.024, 0.6));
  });
  const all = meshes(c.root).filter((m) => isShown(m) && !m.userData.overEyes && !ghost(m) || m === face);
  for (const [deg, which] of [[0, [0, 1]], [45, [1]], [-45, [0]], [70, [1]], [-70, [0]]] as [number, number[]][]) {
    for (const e of which) {
      const fwd = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), (deg * Math.PI) / 180);
      const cam = eyes[e].clone().addScaledVector(fwd, 12);
      rc.set(cam, eyes[e].clone().sub(cam).normalize());
      const hit = rc.intersectObjects(all, false)[0];
      const seen = !!hit && (hit.object === face || hit.object === head) && hit.point.distanceTo(eyes[e]) < 0.12 * s;
      ok(seen, Math.abs(deg) > 45, `${e ? "right" : "left"} eye ${seen ? "visible" : hit ? "hidden by hair, a hat or another part" : "not found (the view ray hit nothing)"} from ${deg} degrees`);
    }
  }
  // 3. nothing floats free of the body
  const parts = meshes(c.root).filter((m) => isShown(m) && !ghost(m));
  const boxes = parts.map(geoBox);
  const loose = parts.filter((m, i) => { const b = boxes[i].clone().expandByScalar(0.12 * s); return !boxes.some((o, j) => j !== i && b.intersectsBox(o)); });
  ok(loose.length === 0, false, loose.length ? `${loose.length} part(s) float free of the body` : "every part touches the body");
  c.root.rotation.y = ry; c.root.updateMatrixWorld(true);
  return out;
};

// ---------------------------------------------------------------------------------------------------------------
// Per-shot staging checks
export type Issue = { level: "FAIL" | "WARN"; msg: string };
export type Sample = { f: number; camPos: THREE.Vector3; camDir: THREE.Vector3; main?: { name: string; frac: number };
  pair?: { a: string; b: string; side: number }; issues: Issue[] };
export type LintOpts = { captionY?: number; captionH?: number; safe?: { x0: number; x1: number; y0: number; y1: number }; minFeature?: number };
type HouseLike = { g: THREE.Object3D; door: THREE.Object3D; doorW?: number; doorH?: number };

export class Linter {
  names = new Map<Char, string>();
  houses: HouseLike[] = [];
  hc = new Map<HouseLike, { wall: THREE.Box3; front: number; doorW: number; doorTop: number }>();
  o: Required<LintOpts>;
  constructor(public root: THREE.Object3D, public cam: THREE.PerspectiveCamera, names: Record<string, Char> = {}, houses: HouseLike[] = [], o: LintOpts = {}) {
    this.o = { captionY: 0.68, captionH: 0.07, safe: { x0: 0.08, x1: 0.85, y0: 0.12, y1: 0.78 }, minFeature: 0.035, ...o };
    Object.entries(names).forEach(([k, c]) => this.names.set(c, k));
    this.houses = houses.length ? houses : (() => { const h: HouseLike[] = []; root.traverse((o) => o.userData.house && h.push(o.userData.house)); return h; })();
    let n = 0; root.traverse((o) => { const c = o.userData.char as Char | undefined; if (c && !this.names.has(c)) this.names.set(c, `extra ${++n}`); });
  }
  house(h: HouseLike) {
    if (this.hc.has(h)) return this.hc.get(h)!;
    h.g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(h.g.matrixWorld).invert();
    const wallMesh = h.g.children.find((c) => (c as THREE.Mesh).isMesh) as THREE.Mesh;
    const wall = geoBox(wallMesh).applyMatrix4(inv);
    const dl = new THREE.Box3(); h.door.traverse((m) => { if ((m as THREE.Mesh).isMesh) { const g = (m as THREE.Mesh).geometry; if (!g.boundingBox) g.computeBoundingBox();
      dl.union(g.boundingBox!.clone().applyMatrix4(new THREE.Matrix4().copy(h.door.matrixWorld).invert().multiply(m.matrixWorld))); } });
    const ds = dl.getSize(V());
    const r = { wall, front: wall.max.z, doorW: h.doorW ?? ds.x, doorTop: h.door.position.y + (h.doorH ?? ds.y) };
    this.hc.set(h, r); return r;
  }
  /** call after the director has set up frame f (scene matrices are updated here) */
  sample(f: number): Sample {
    const { root, cam, o } = this; root.updateMatrixWorld(true); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    const issues: Issue[] = []; const add = (level: Issue["level"], msg: string) => issues.push({ level, msg });
    const camPos = cam.getWorldPosition(V()), camDir = cam.getWorldDirection(V());
    const all = meshes(root).filter((m) => isShown(m));
    const solid = all.filter((m) => !ghost(m));
    // camera inside something
    for (const m of solid) {
      const b = geoBox(m); const sz = b.getSize(V());
      if (Math.max(sz.x, sz.y, sz.z) > 200 || Math.min(sz.x, sz.y, sz.z) < 0.02) continue;
      if (b.clone().expandByScalar(-0.05).containsPoint(camPos)) { add("FAIL", `camera is inside ${label(m, this.names)}`); break; }
    }
    // characters: where they are on screen, and how big
    const chars = [...this.names.keys()].filter((c) => isShown(c.root));
    const info = chars.map((c) => {
      const s = c.root.getWorldScale(V()).y;
      const hc = (c.headMesh ?? c.head).getWorldPosition(V()); if (!c.headMesh) hc.y += 0.66 * s;
      const fwd = c.head.getWorldDirection(V());
      const top = hc.clone().add(V(0, 0.7 * s, 0)).project(cam), bot = hc.clone().add(V(0, -0.7 * s, 0)).project(cam), ctr = hc.clone().project(cam);
      const behind = hc.clone().sub(camPos).dot(camDir) <= 0;
      const inFrame = !behind && Math.abs(ctr.x) < 1.05 && Math.abs(ctr.y) < 1.05;
      const frac = inFrame ? Math.abs(top.y - bot.y) / 2 : 0;
      return { c, s, hc, fwd, sx: (ctr.x + 1) / 2, sy: (1 - ctr.y) / 2, frac, inFrame, name: this.names.get(c)! };
    });
    for (const i of info) {
      const d = i.hc.distanceTo(camPos);
      if (d < 1.0 * i.s) add("FAIL", `camera is inside ${i.name}'s head`);
      else if (d < 2.0 * i.s && i.inFrame) add("WARN", `lens only ${d.toFixed(1)} from ${i.name}'s head (wide-angle distortion)`);
    }
    const feat = info.filter((i) => i.frac >= o.minFeature).sort((a, b) => b.frac - a.frac);
    // main subject: the biggest named character (cast), unless an unnamed extra is more than twice their size
    const named = feat.filter((i) => !i.name.startsWith("extra "));
    const main = named[0] && named[0].frac * 2 >= feat[0].frac ? named[0] : feat[0];
    for (const i of feat) {
      if (i !== main && (i.name.startsWith("extra ") || i.frac < 0.06)) continue; // crowds may face any way
      const toCam = camPos.clone().sub(i.hc).normalize();
      const ang = (Math.acos(THREE.MathUtils.clamp(i.fwd.dot(toCam), -1, 1)) * 180) / Math.PI;
      if (ang > 100) { add("WARN", `we see the back of ${i.name}'s head${i === main ? " (main subject)" : ""}`); continue; }
      if (ang > 90) continue;
      const fp = i.hc.clone().addScaledVector(i.fwd, 0.62 * i.s), dist = fp.distanceTo(camPos);
      rc.set(camPos, fp.clone().sub(camPos).normalize()); rc.far = dist; rc.near = 0;
      const hit = rc.intersectObjects(solid, false).find((h) => charOf(h.object) !== i.c);
      rc.far = Infinity;
      if (hit && hit.distance < dist - 0.25 * i.s) add("WARN", `${i.name}'s face is blocked by ${label(hit.object, this.names)}`);
    }
    if (main) {
      const S = o.safe;
      if (main.sx < S.x0 || main.sx > S.x1 || main.sy < S.y0 || main.sy > S.y1)
        add("WARN", `${main.name}'s face is outside the phone safe area (x ${main.sx.toFixed(2)}, y ${main.sy.toFixed(2)})`);
      const fh = 0.2 * main.frac /* eyes to mouth */, cy0 = o.captionY - o.captionH / 2, cy1 = o.captionY + o.captionH / 2;
      if (main.frac >= 0.05 && main.sy + fh > cy0 && main.sy - fh < cy1) add("WARN", `the caption (y ${o.captionY}) covers ${main.name}'s face (y ${main.sy.toFixed(2)})`);
    }
    // feet on the ground, bodies not inside each other, houses and doors
    const ground = solid.filter((m) => !charOf(m));
    for (const i of info) {
      if (!i.inFrame && i.frac === 0) { const p = i.c.root.getWorldPosition(V()).project(cam); if (Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1 || p.z > 1) continue; }
      const feet = i.c.root.getWorldPosition(V());
      if (!i.c.root.userData.air) {
        rc.set(feet.clone().add(V(0, 2.5 * i.s, 0)), V(0, -1, 0));
        const g = rc.intersectObjects(ground, false)[0], gy = g ? g.point.y : 0, dz = feet.y - gy;
        if (dz > 0.35) add("WARN", `${i.name} floats ${dz.toFixed(2)} above ${g ? label(g.object, this.names) : "the ground"}`);
        else if (dz < -0.35) add("WARN", `${i.name}'s feet sink ${(-dz).toFixed(2)} into ${g ? label(g.object, this.names) : "the ground"}`);
      }
      const top = new THREE.Box3().setFromObject(i.c.root).max.y;
      for (const h of this.houses) {
        const H = this.house(h), p = h.g.worldToLocal(feet.clone()), t = h.g.worldToLocal(V(feet.x, top, feet.z)).y;
        const nearDoor = Math.abs(p.x) < H.doorW / 2 + 1.2 && p.z > H.front - 2.5 && p.z < H.front + 3;
        if (nearDoor && t > H.doorTop - 0.1) {
          const beat = i.c.root.userData.beat;
          add(beat ? "WARN" : "FAIL", `${i.name} (head at ${t.toFixed(1)}) is taller than the door beside them (top at ${H.doorTop.toFixed(1)})${beat ? ` - story beat: ${beat}` : ""}`);
        }
        const inside = Math.abs(p.x) < (H.wall.max.x - H.wall.min.x) / 2 - 0.4 && p.z > H.wall.min.z + 0.4 && p.z < H.wall.max.z - 0.4 && p.y < H.wall.max.y;
        const inDoorway = Math.abs(p.x) < H.doorW / 2 + 0.3 && p.z > H.front - 2.5;
        if (inside && !inDoorway) add("WARN", `${i.name} is inside a house's walls`);
        if (inside && inDoorway && p.z < H.front - 0.3 && Math.abs(h.door.rotation.y) < 0.3) add("WARN", `${i.name} walks through a closed door`);
      }
    }
    const vis = info.filter((i) => i.inFrame), clash: string[] = [];
    for (let a = 0; a < vis.length; a++) for (let b = a + 1; b < vis.length; b++) {
      const A = vis[a], B = vis[b], pa = A.c.root.getWorldPosition(V()), pb = B.c.root.getWorldPosition(V());
      const d = Math.hypot(pa.x - pb.x, pa.z - pb.z), lim = 1.6 * Math.min(A.s, B.s);
      if (d < lim && Math.abs(pa.y - pb.y) < 4 * Math.min(A.s, B.s)) clash.push(`${A.name} and ${B.name} (${d.toFixed(1)} apart)`);
    }
    if (clash.length > 2) add("WARN", `${clash.length} pairs of people stand inside each other (crowd too tight), e.g. ${clash.slice(0, 2).join(", ")}`);
    else clash.forEach((c) => add("WARN", `${c.replace(" (", " stand inside each other (")}`));
    // solid props a person can't stand in
    root.traverse((p) => {
      const k = p.userData.prop?.kind; if (!k || !["car", "table", "counter", "bed", "shelf", "mailbox"].includes(k) || !isShown(p)) return;
      const pb = new THREE.Box3().setFromObject(p).expandByScalar(-0.3);
      for (const i of vis) { const f = i.c.root.getWorldPosition(V()); const cb = new THREE.Box3(f.clone().add(V(-0.8 * i.s, 0.2, -0.5 * i.s)), f.clone().add(V(0.8 * i.s, 4 * i.s, 0.5 * i.s)));
        if (cb.intersectsBox(pb)) add("WARN", `${i.name} is inside the ${p.userData.prop.name}`); }
    });
    // the line between the two biggest people (for the 180-degree check across cuts)
    let pair: Sample["pair"];
    if (feat.length >= 2) {
      const [A, B] = feat; const pa = A.c.root.getWorldPosition(V()), pb = B.c.root.getWorldPosition(V());
      const [x, y] = A.name < B.name ? [pa, pb] : [pb, pa];
      const side = Math.sign((y.x - x.x) * (camPos.z - x.z) - (y.z - x.z) * (camPos.x - x.x));
      pair = { a: A.name < B.name ? A.name : B.name, b: A.name < B.name ? B.name : A.name, side };
    }
    return { f, camPos, camDir, main: main && { name: main.name, frac: main.frac }, pair, issues };
  }
  /** checks between the last sample of one shot and the first of the next */
  static cut(a: Sample, b: Sample): Issue[] {
    const out: Issue[] = [];
    const ang = (Math.acos(THREE.MathUtils.clamp(a.camDir.dot(b.camDir), -1, 1)) * 180) / Math.PI;
    const same = a.main && b.main && a.main.name === b.main.name;
    const size = same ? b.main!.frac / a.main!.frac : 0;
    const moved = a.camPos.distanceTo(b.camPos);
    if ((same && ang < 30 && size > 0.8 && size < 1.25) || (!a.main && !b.main && ang < 20 && moved < 3))
      out.push({ level: "WARN", msg: `jump cut from the previous shot (angle changes ${ang.toFixed(0)} degrees${same ? `, ${a.main!.name} ${size.toFixed(2)}x the size` : ""}; aim for 30+ degrees or a 1.25x size change)` });
    if (a.pair && b.pair && a.pair.a === b.pair.a && a.pair.b === b.pair.b && a.pair.side && b.pair.side && a.pair.side !== b.pair.side)
      out.push({ level: "WARN", msg: `camera crossed the line between ${a.pair.a} and ${a.pair.b} (they swap sides of the screen)` });
    return out;
  }
}
