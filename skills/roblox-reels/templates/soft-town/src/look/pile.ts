// A mountain of stuff: the giant pile at the heart of a "hunt for one thing" story (references/formula.md).
// Thousands of small items (instanced, so they are cheap) heaped on a solid core in the same colours. setSize()
// shrinks the pile from the outside in, the way the town digs through it: mountain -> hill -> pile -> one left.
//
//   const p = new Pile({ kind: "potato", radius: 12, height: 13, count: 6000, seed: 3 });
//   world.root.add(p.g); p.g.position.set(-80, 0, -18);
//   p.setSize(1 - smooth((t - 60) / 25));   // in beat 7: from a mountain down to nothing
//   p.setSize(0, 1)                          // nothing but the very last item
//
// Item sizes are in person units (an adult is about 5.3 tall): key 0.7, straw 1.3, potato 0.6, coin 0.45.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "./mat";

export type PileKind = "key" | "straw" | "potato" | "coin" | "apple" | "box" | "sock" | "custom";
export type PileOpts = { kind: PileKind; radius?: number; height?: number; count?: number; seed?: number;
  /** colours picked at random per item (defaults per kind) */ colors?: string[];
  /** your own item geometry for kind "custom" (about 0.6 units across) */ geometry?: THREE.BufferGeometry;
  /** colour of the solid core under the items (default: the first colour, a bit darker) */ core?: string };

const DEF: Record<Exclude<PileKind, "custom">, { colors: string[]; rough: number; metal: number }> = {
  key: { colors: ["#d9b13a", "#c9ced6", "#b8862f", "#e3c46a", "#a8afb9"], rough: 0.35, metal: 0.6 },
  straw: { colors: ["#e8c65a", "#d9b44a", "#f0d77a", "#c9a23c"], rough: 0.9, metal: 0 },
  potato: { colors: ["#b8864f", "#a97a45", "#c49460", "#9c6e3c"], rough: 0.85, metal: 0 },
  coin: { colors: ["#ffc93a", "#f2b632", "#ffd866"], rough: 0.3, metal: 0.7 },
  apple: { colors: ["#e2453c", "#d63031", "#7cc242", "#f0a020"], rough: 0.5, metal: 0 },
  box: { colors: ["#c9a06a", "#b88d58", "#d8b27c"], rough: 0.85, metal: 0 },
  sock: { colors: ["#ff6f61", "#4aa3ff", "#ffd447", "#ffffff", "#8f7cff", "#3fbf6a"], rough: 0.95, metal: 0 },
};

const itemGeo = (k: PileKind): THREE.BufferGeometry => {
  switch (k) {
    case "key": {
      const ring = new THREE.TorusGeometry(0.13, 0.05, 6, 12); ring.translate(-0.28, 0, 0);
      const shaft = new THREE.BoxGeometry(0.42, 0.07, 0.05); shaft.translate(0.06, 0, 0);
      const t1 = new THREE.BoxGeometry(0.06, 0.1, 0.05); t1.translate(0.2, -0.07, 0);
      const t2 = new THREE.BoxGeometry(0.06, 0.07, 0.05); t2.translate(0.08, -0.06, 0);
      return mergeGeometries([ring.toNonIndexed(), shaft.toNonIndexed(), t1.toNonIndexed(), t2.toNonIndexed()])!;
    }
    case "straw": return new THREE.CylinderGeometry(0.035, 0.035, 1.3, 5);
    case "potato": { const g = new THREE.IcosahedronGeometry(0.3, 1); g.scale(1.25, 0.85, 0.95); return g; }
    case "coin": { const g = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14); return g; }
    case "apple": return new THREE.SphereGeometry(0.26, 10, 8);
    case "box": return new THREE.BoxGeometry(0.6, 0.45, 0.5);
    case "sock": { const a = new THREE.BoxGeometry(0.18, 0.5, 0.16); a.translate(0, 0.1, 0); const b = new THREE.BoxGeometry(0.18, 0.16, 0.32); b.translate(0, -0.15, 0.08); return mergeGeometries([a, b])!; }
    default: return new THREE.IcosahedronGeometry(0.3, 0);
  }
};

export class Pile {
  g = new THREE.Group();
  mesh: THREE.InstancedMesh; core: THREE.Mesh; last: THREE.Mesh;
  radius: number; height: number;
  private rank: Float32Array; private order: number[]; private mats: THREE.Matrix4[];
  constructor(o: PileOpts) {
    const R = (this.radius = o.radius ?? 10), H = (this.height = o.height ?? 10), n = o.count ?? 5000, r = rng((o.seed ?? 1) * 7717 + 3);
    const d = o.kind === "custom" ? { colors: o.colors ?? ["#cccccc"], rough: 0.7, metal: 0 } : DEF[o.kind];
    const colors = o.colors ?? d.colors;
    const geo = o.kind === "custom" ? o.geometry ?? itemGeo("custom") : itemGeo(o.kind);
    const m = new THREE.MeshStandardMaterial({ roughness: d.rough, metalness: d.metal }); // own material: instance colours
    this.mesh = new THREE.InstancedMesh(geo, m, n); this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    // items sit on the surface of nested cones: an item at height y, distance q from the axis belongs to every pile
    // bigger than rank = y/H + q/R, so shrinking the pile hides the outer shell first and keeps the mountain shape
    const items: { p: THREE.Vector3; rank: number; m: THREE.Matrix4 }[] = [];
    const col = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const rank = Math.cbrt(r()); // uniform through the volume
      const a = r() * Math.PI * 2, u = r();
      const y = H * rank * u * 0.98, qd = R * rank * (1 - u); // on the cone of this rank
      const p = new THREE.Vector3(Math.cos(a) * qd, y, Math.sin(a) * qd);
      e.set(r() * 6.3, r() * 6.3, r() * 6.3); q.setFromEuler(e); const k = 0.85 + r() * 0.35; s.set(k, k, k);
      items.push({ p, rank, m: new THREE.Matrix4().compose(p, q, s) });
      col.set(colors[Math.floor(r() * colors.length)]).multiplyScalar(0.9 + r() * 0.2);
      this.mesh.setColorAt(i, col);
    }
    this.order = items.map((_, i) => i).sort((x, y) => items[x].rank - items[y].rank);
    this.rank = new Float32Array(this.order.map((i) => items[i].rank)); this.mats = this.order.map((i) => items[i].m);
    // re-pack colours in rank order so mesh.count can cut the outer shell off
    const cs = this.order.map((i) => { const c = new THREE.Color(); this.mesh.getColorAt(i, c); return c; });
    this.mats.forEach((mt, j) => { this.mesh.setMatrixAt(j, mt); this.mesh.setColorAt(j, cs[j]); });
    this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    // solid core just under the surface, so a few thousand items read as a solid mountain
    const coreCol = new THREE.Color(o.core ?? colors[0]).multiplyScalar(o.core ? 1 : 0.8);
    this.core = new THREE.Mesh(new THREE.ConeGeometry(R * 0.93, H * 0.93, 32, 1), new THREE.MeshStandardMaterial({ color: coreCol, roughness: 0.95 }));
    this.core.position.y = (H * 0.93) / 2; this.core.receiveShadow = true;
    // the very last item, kept for the "one left" shot (scaled up a touch so it reads)
    this.last = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colors[0], roughness: d.rough, metalness: d.metal }));
    this.last.scale.setScalar(1.3); this.last.position.y = 0.25; this.last.castShadow = true; this.last.visible = false;
    this.g.add(this.core, this.mesh, this.last);
  }
  /** size 1 = the full mountain, 0 = gone; lastOne shows the single remaining item when size is 0 */
  setSize(size: number, lastOne = false) {
    const sz = Math.max(0, Math.min(1, size));
    let lo = 0, hi = this.rank.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (this.rank[mid] <= sz) lo = mid + 1; else hi = mid; }
    this.mesh.count = lo;
    this.core.scale.setScalar(Math.max(1e-3, sz)); this.core.position.y = (this.height * 0.93 * sz) / 2; this.core.visible = sz > 0.02;
    this.last.visible = sz <= 0.02 && lastOne;
  }
}
