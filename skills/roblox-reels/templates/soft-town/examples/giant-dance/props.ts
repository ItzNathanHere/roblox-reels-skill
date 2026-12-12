// Props for the giant dance-off reel: golden crown, grandma's cane, garden gnomes, a flower bed, a poof cloud.
import * as THREE from "three";
import { box, mat } from "../look/mat";

/** gold crown, sized for a normal head (put it on Char.head at y 1.42; the giant's is the same, scaled with him) */
export const makeCrown = () => {
  const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: "#ffc93a", metalness: 0.6, roughness: 0.3, emissive: "#ffb020", emissiveIntensity: 0.2, side: THREE.DoubleSide }); // own material: never change a shared one
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.3, 24, 1, true), gold); band.castShadow = true; g.add(band);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, s = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 4), gold);
    s.position.set(Math.sin(a) * 0.6, 0.32, Math.cos(a) * 0.6); g.add(s);
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(["#ff4a5a", "#3ab0ff", "#3fdc7a"][i % 3], { rough: 0.2, emissive: 0.3 }));
    j.position.set(Math.sin(a) * 0.65, 0.02, Math.cos(a) * 0.65); g.add(j);
  }
  return g;
};
/** walking cane (hook at the top), held in the hand: origin at the grip */
export const makeCane = () => {
  const g = new THREE.Group(), m = mat("#8a5a36", { rough: 0.6 });
  box(g, 0.16, 2.6, 0.16, m, 0, -1.2, 0, 0.05);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 16, Math.PI), m); hook.position.set(0.28, 0.08, 0); g.add(hook);
  return g;
};
/** garden gnome, about knee high (1.6 units): red hat, white beard, blue coat */
export const makeGnome = (coat = "#3a6fd8", hat = "#e2453c") => {
  const g = new THREE.Group();
  box(g, 0.9, 0.8, 0.7, coat, 0, 0.4, 0, 0.12);
  box(g, 0.7, 0.55, 0.6, "#f3c9a2", 0, 1.05, 0, 0.18);
  box(g, 0.66, 0.4, 0.2, "#f4f4f4", 0, 0.82, 0.32, 0.1); // beard
  const h = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 12), mat(hat)); h.position.y = 1.72; h.castShadow = true; g.add(h);
  for (const x of [-0.14, 0.14]) box(g, 0.08, 0.08, 0.04, "#2a1a14", x, 1.12, 0.31, 0.02);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
  return g;
};
/** flower bed: soil box with flowers, w x d */
export const makeFlowerBed = (w: number, d: number) => {
  const g = new THREE.Group();
  box(g, w, 0.35, d, "#6b4a2e", 0, 0.17, 0, 0.08);
  const cols = ["#ff6f91", "#ffd447", "#ffffff", "#c38bff", "#ff8a3a"];
  for (let i = 0; i < Math.round(w * d * 1.4); i++) {
    const x = ((i * 0.618) % 1 - 0.5) * (w - 0.4), z = ((i * 0.382 + 0.17) % 1 - 0.5) * (d - 0.4);
    box(g, 0.06, 0.5, 0.06, "#3f9a3f", x, 0.55, z, 0.02);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(cols[i % 5])); f.position.set(x, 0.82, z); g.add(f);
  }
  return g;
};
/** poof: a ring of white puffs that bursts out and fades over `len` frames from frame `at` */
export class Poof {
  g = new THREE.Group(); puffs: THREE.Mesh[] = []; m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true });
  constructor(root: THREE.Object3D, n = 12) { root.add(this.g); for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 10), this.m); this.g.add(p); this.puffs.push(p); } }
  update(f: number, at: number, p: THREE.Vector3, size = 1, len = 18) {
    const k = (f - at) / len; this.g.visible = k >= 0 && k < 1; if (!this.g.visible) return;
    this.g.position.copy(p); this.m.opacity = 1 - k * k;
    this.puffs.forEach((q, i) => { const a = (i / this.puffs.length) * Math.PI * 2, r = (0.4 + k * 2.2) * size, y = Math.sin(i * 2.3) * 0.8 * size;
      q.position.set(Math.cos(a) * r, y + k * 0.6 * size, Math.sin(a) * r); q.scale.setScalar((0.7 + 0.6 * Math.sin(k * Math.PI)) * size); });
  }
}
