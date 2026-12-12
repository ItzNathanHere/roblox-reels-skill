// Blocky pets: the narrator's sidekick ("And I have a [pet]. His name is ..."), and the channel mascot when a pet
// recurs across reels (house rules in SKILL.md). Same soft look as the cast: rounded blocks, drawn face decal.
//   const p = new Pet("dog", { color: "#d9a066" });  world.root.add(p.root);
//   p.update(t, "happy"); p.root.position.set(x, 0, z); p.root.rotation.y = ry;   // t = seconds: tail wag, hop, blink
// About knee-high to an adult (1.3-1.8 units tall at scale 1). Original designs; never copy another creator's pet.
import * as THREE from "three";
import { box, mat, canvasTex } from "./mat";
import { faceShell } from "./char";

export type PetKind = "dog" | "cat" | "duck" | "hamster" | "frog" | "pig";
export type PetFace = "happy" | "neutral" | "shocked" | "sleepy" | "sad";
const faceCache = new Map<string, THREE.Texture>();
const petFace = (e: PetFace, blink: boolean, beak: boolean) => {
  const k = `${e}|${blink}|${beak}`; if (faceCache.has(k)) return faceCache.get(k)!;
  const t = canvasTex(256, 256, (g) => {
    const ink = "#20160f"; g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = "round"; g.lineWidth = 12;
    for (const x of [76, 180]) {
      if (blink || e === "sleepy") { g.beginPath(); g.moveTo(x - 22, 112); g.quadraticCurveTo(x, 124, x + 22, 112); g.stroke(); continue; }
      if (e === "happy") { g.beginPath(); g.arc(x, 122, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
      const sc = e === "shocked" ? 1.25 : 1; g.beginPath(); g.ellipse(x, 112, 20 * sc, 26 * sc, 0, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 7, 101, 8, 0, 7); g.fill(); g.fillStyle = ink;
    }
    g.fillStyle = "rgba(255,120,140,0.5)"; for (const x of [54, 202]) { g.beginPath(); g.ellipse(x, 160, 22, 12, 0, 0, 7); g.fill(); }
    g.fillStyle = ink;
    if (!beak) {
      if (e === "shocked") { g.beginPath(); g.ellipse(128, 185, 14, 18, 0, 0, 7); g.fill(); }
      else if (e === "sad") { g.lineWidth = 9; g.beginPath(); g.moveTo(104, 196); g.quadraticCurveTo(128, 178, 152, 196); g.stroke(); }
      else { g.lineWidth = 9; g.beginPath(); g.moveTo(102, 178); g.quadraticCurveTo(115, 196, 128, 180); g.quadraticCurveTo(141, 196, 154, 178); g.stroke(); }
    }
  });
  faceCache.set(k, t); return t;
};

export class Pet {
  root = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); tail = new THREE.Group(); legs: THREE.Object3D[] = [];
  faceMat: THREE.MeshStandardMaterial; kind: PetKind; beak: boolean;
  constructor(kind: PetKind, o: { color?: string; accent?: string; scale?: number } = {}) {
    this.kind = kind; this.beak = kind === "duck";
    const c = o.color ?? { dog: "#d9a066", cat: "#f0a050", duck: "#ffe14a", hamster: "#e8b07a", frog: "#7cc242", pig: "#ffb3c1" }[kind];
    const a = o.accent ?? { dog: "#8a5a36", cat: "#ffffff", duck: "#ff9f1a", hamster: "#fff2df", frog: "#c8ef9a", pig: "#ff8fa8" }[kind];
    this.root.add(this.body); this.body.position.y = 0.55;
    const long = kind === "dog" || kind === "cat" || kind === "pig";
    box(this.body, 1.1, 0.8, long ? 1.6 : 1.1, c, 0, 0.1, 0, 0.25);                       // body
    if (kind === "hamster" || kind === "duck") box(this.body, 0.8, 0.5, 0.2, a, 0, 0.05, long ? 0.8 : 0.55, 0.12); // belly patch
    const legY = -0.35;
    for (const [x, z] of long ? [[-0.35, 0.55], [0.35, 0.55], [-0.35, -0.55], [0.35, -0.55]] : [[-0.3, 0.1], [0.3, 0.1]]) {
      const l = new THREE.Group(); l.position.set(x, legY, z); this.body.add(l); this.legs.push(l);
      box(l, 0.32, 0.4, 0.32, kind === "duck" ? a : c, 0, -0.12, 0, 0.1);
    }
    // head
    this.head.position.set(0, kind === "frog" ? 0.45 : 0.75, long ? 0.75 : 0.25); this.body.add(this.head);
    const hw = kind === "frog" ? 1.25 : 1.0;
    const headMesh = box(this.head, hw, 0.85, 0.85, c, 0, 0, 0, 0.3);
    if (kind === "dog") { for (const s of [-1, 1]) { const e = box(this.head, 0.28, 0.6, 0.18, a, s * 0.52, -0.05, -0.05, 0.08); e.rotation.z = s * 0.25; } box(this.head, 0.5, 0.32, 0.3, "#f5d6b0", 0, -0.18, 0.5, 0.12); box(this.head, 0.18, 0.12, 0.08, "#20160f", 0, -0.08, 0.66, 0.04); }
    if (kind === "cat") { for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 4), mat(c)); e.position.set(s * 0.3, 0.55, 0); e.rotation.y = Math.PI / 4; this.head.add(e); } }
    if (kind === "hamster") for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mat(a)); e.position.set(s * 0.38, 0.45, 0); this.head.add(e); }
    if (kind === "pig") { box(this.head, 0.4, 0.28, 0.16, a, 0, -0.15, 0.48, 0.1); for (const s of [-1, 1]) { const e = box(this.head, 0.24, 0.22, 0.1, a, s * 0.35, 0.48, 0, 0.05); e.rotation.z = s * 0.4; } }
    if (kind === "duck") { box(this.head, 0.55, 0.16, 0.42, a, 0, -0.14, 0.55, 0.06); }
    if (kind === "frog") for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), mat(c)); e.position.set(s * 0.38, 0.45, 0.08); this.head.add(e); }
    // face decal on the front of the head
    this.faceMat = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
    // the face wraps over the rounded front (a shell cut from the head itself, never a flat card)
    const fp = new THREE.Mesh(faceShell(headMesh.geometry, Math.max(hw, 0.85), 0), this.faceMat); fp.renderOrder = 1; this.head.add(fp);
    // tail
    this.tail.position.set(0, 0.25, long ? -0.8 : -0.55); this.body.add(this.tail);
    if (kind === "dog" || kind === "cat") box(this.tail, 0.16, 0.16, 0.7, kind === "cat" ? c : a, 0, 0.1, -0.3, 0.07).rotation.x = -0.7;
    if (kind === "pig") { const t = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 12), mat(a)); t.position.set(0, 0.1, -0.05); this.tail.add(t); }
    if (kind === "duck") box(this.tail, 0.4, 0.2, 0.3, c, 0, 0.1, -0.05, 0.08).rotation.x = -0.5;
    if (o.scale) this.root.scale.setScalar(o.scale);
    this.update(0, "happy");
  }
  /** idle life: tail wag, a little hop every few seconds, blinks. hop = 1 for an excited bounce */
  update(t: number, face: PetFace = "happy", hop = 0) {
    this.tail.rotation.y = Math.sin(t * 12) * 0.5;
    const h = hop ? Math.abs(Math.sin(t * 9)) * 0.45 * hop : Math.max(0, Math.sin(t * 2.1)) ** 8 * 0.18;
    this.body.position.y = 0.55 + h; this.head.rotation.x = Math.sin(t * 1.7) * 0.06;
    this.legs.forEach((l, i) => (l.rotation.x = hop ? Math.sin(t * 9 + i * Math.PI) * 0.5 : 0));
    const blink = (t % 3.3) < 0.12;
    const tx = petFace(face, blink, this.beak); if (this.faceMat.map !== tx) { this.faceMat.map = tx; this.faceMat.needsUpdate = true; }
  }
}
export const PET_KINDS: PetKind[] = ["dog", "cat", "duck", "hamster", "frog", "pig"];

/** The channel mascot: the narrator's pet in every reel (house rule). The human hero is new each reel; the duck recurs. */
export const MASCOT = { kind: "duck" as PetKind, color: "#ffe14a", accent: "#ff9f1a" };
export const makeMascot = (scale = 1) => new Pet(MASCOT.kind, { color: MASCOT.color, accent: MASCOT.accent, scale });
