// Wardrobe for the blocky cast (look/char.ts): hats, eyewear, facial hair, neckwear, skirts and hand-held props.
// Everything is built from the Look when the character is made, so the R6 story body and the R15 dance body of the
// same person always match. Heights are in the head's own space (head mesh centre y 0.66, top of the head 1.29,
// top of the hair 1.51, eyes y 0.73, mouth y 0.40, face front z 0.6) or the chest's (torso top 1.9, front z 0.5).
import * as THREE from "three";
import { box, mat } from "./mat";
import type { Char, Look } from "./char";

export type Hat = "top" | "police" | "chef" | "beanie" | "cowboy" | "crown" | "party" | "hardhat" | "witch" | "bow" | "headphones" | "beret";
export type Eyewear = "sun" | "round" | "nerd" | "monocle" | "star";
export type Facial = "mustache" | "beard" | "goatee" | "stubble";
export type Neck = "tie" | "bowtie" | "chain" | "scarf" | "pearls" | "sash";
export type Held = "cane" | "phone" | "money" | "briefcase" | "mic" | "book" | "spatula" | "baton" | "clipboard" | "moneybag" | "wand" | "flashlight";
/** hats that sit over the crown of the head: spiky and swoop tufts are left off under them */
export const COVERS_TOP: Hat[] = ["top", "police", "chef", "beanie", "cowboy", "hardhat", "witch", "beret"];

const shine = (color: string) => new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.3, emissive: color, emissiveIntensity: 0.12 }); // own material each time
const cyl = (p: THREE.Object3D, rt: number, rb: number, h: number, m: THREE.Material | string, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === "string" ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = true; p.add(o); return o;
};
const ball = (p: THREE.Object3D, r: number, m: THREE.Material | string, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), typeof m === "string" ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = true; p.add(o); return o;
};
const ring = (p: THREE.Object3D, r: number, t: number, m: THREE.Material | string, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 24), typeof m === "string" ? mat(m) : m);
  o.position.set(x, y, z); p.add(o); return o;
};

/** hat on the head group. `top` = where the hat sits (top of the hair, or of the head when bald) */
const hat = (c: Char, h: Hat, col: string | undefined, top: number) => {
  const g = new THREE.Group(); c.head.add(g); c.humanParts.push(g); const H = c.head;
  switch (h) {
    case "top": { const m = mat(col ?? "#1d1d24", { rough: 0.5 }); cyl(g, 0.86, 0.86, 0.08, m, 0, top - 0.02, 0); cyl(g, 0.56, 0.6, 1.1, m, 0, top + 0.55, 0); cyl(g, 0.61, 0.61, 0.18, "#c0392b", 0, top + 0.12, 0); break; }
    case "police": {
      const m = mat(col ?? "#1f2a4d", { rough: 0.6 });
      box(g, 1.48, 0.42, 1.42, m, 0, top - 0.02, 0, 0.12); box(g, 1.62, 0.16, 1.56, m, 0, top + 0.24, -0.02, 0.06);
      box(g, 1.3, 0.08, 0.5, "#111318", 0, top - 0.2, 0.84, 0.03); box(g, 1.5, 0.08, 0.05, "#d9b13a", 0, top - 0.12, 0.72, 0.02);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 6), shine("#ffcf3a")); b.rotation.x = Math.PI / 2; b.position.set(0, top + 0.06, 0.73); g.add(b);
      break;
    }
    case "chef": { cyl(g, 0.7, 0.7, 0.42, "#ffffff", 0, top + 0.1, 0); for (const [x, z] of [[0, 0], [-0.32, 0.1], [0.32, 0.1], [0, -0.3], [0, 0.3]]) ball(g, 0.46, "#ffffff", x, top + 0.62, z); break; }
    case "beanie": { box(g, 1.5, 0.62, 1.44, col ?? "#e2453c", 0, top - 0.12, 0, 0.3); box(g, 1.54, 0.2, 1.48, mat(col ?? "#e2453c", { rough: 1 }), 0, top - 0.38, 0, 0.08); ball(g, 0.2, "#ffffff", 0, top + 0.24, 0); break; }
    case "cowboy": { const m = mat(col ?? "#9a6a3e", { rough: 0.8 }); const b = cyl(g, 1.25, 1.25, 0.07, m, 0, top - 0.04, 0, 32); b.scale.z = 0.85; box(g, 1.1, 0.6, 1.0, m, 0, top + 0.28, 0, 0.22); box(g, 1.14, 0.12, 1.04, "#4a2c1a", 0, top + 0.06, 0, 0.04); break; }
    case "crown": {
      const gold = shine(col ?? "#ffc93a"); gold.side = THREE.DoubleSide;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.3, 24, 1, true), gold); band.position.y = top - 0.05; g.add(band);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, s = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 4), gold); s.position.set(Math.sin(a) * 0.6, top + 0.27, Math.cos(a) * 0.6); g.add(s); ball(g, 0.07, mat(["#ff4a5a", "#3ab0ff", "#3fdc7a"][i % 3], { rough: 0.2, emissive: 0.3 }), Math.sin(a) * 0.65, top - 0.03, Math.cos(a) * 0.65); }
      break;
    }
    case "party": { const k = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 20), mat(col ?? "#ff5fa2")); k.position.set(0.2, top + 0.42, 0); k.rotation.z = -0.2; k.castShadow = true; g.add(k); ball(g, 0.14, "#ffe14a", 0.3, top + 0.95, 0); break; }
    case "hardhat": { const m = mat(col ?? "#ffcc1a", { rough: 0.4 }); const d = new THREE.Mesh(new THREE.SphereGeometry(0.78, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); d.position.y = top - 0.22; d.scale.y = 0.85; d.castShadow = true; g.add(d); const b = cyl(g, 0.95, 0.95, 0.07, m, 0, top - 0.22, 0.08); b.scale.z = 1.05; box(g, 0.16, 0.5, 1.3, m, 0, top + 0.18, 0, 0.06); break; }
    case "witch": { const m = mat(col ?? "#3b2a5a"); cyl(g, 1.15, 1.15, 0.07, m, 0, top - 0.02, 0, 32); const k = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.7, 20), m); k.position.set(0, top + 0.82, -0.1); k.rotation.x = -0.15; k.castShadow = true; g.add(k); cyl(g, 0.64, 0.66, 0.18, "#ffcf3a", 0, top + 0.1, 0); break; }
    case "bow": { const m = mat(col ?? "#ff5fa2"); for (const s of [-1, 1]) { const b = box(g, 0.42, 0.34, 0.16, m, 0.45 + s * 0.24, top + 0.02, 0.3, 0.1); b.rotation.z = s * 0.35; } box(g, 0.16, 0.18, 0.2, m, 0.45, top + 0.02, 0.3, 0.06); break; }
    case "headphones": { const m = mat(col ?? "#2b2f3a", { rough: 0.4 }); const band = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 8, 24, Math.PI), m); band.position.y = top - 0.62; g.add(band); for (const s of [-1, 1]) box(g, 0.24, 0.52, 0.5, m, s * 0.78, top - 0.68, 0, 0.12); break; }
    case "beret": { const b = cyl(g, 0.82, 0.74, 0.22, col ?? "#c0392b", 0.08, top + 0.02, 0, 24); b.rotation.z = -0.12; ball(g, 0.07, col ?? "#c0392b", 0.08, top + 0.17, 0); break; }
  }
  void H; return g;
};

const eyewear = (c: Char, e: Eyewear, col: string | undefined) => {
  const g = new THREE.Group(); c.head.add(g); const y = 0.73, z = 0.63;
  const frame = col ?? "#2a2a2a";
  if (e === "sun") { for (const x of [-0.3, 0.3]) box(g, 0.5, 0.36, 0.06, frame === "#2a2a2a" ? "#1c1c22" : frame, x, y, z, 0.05); box(g, 0.2, 0.06, 0.05, "#1c1c22", 0, y + 0.1, z, 0.02); }
  if (e === "round") { for (const x of [-0.3, 0.3]) ring(g, 0.2, 0.035, frame, x, y, z); box(g, 0.2, 0.05, 0.05, frame, 0, y + 0.04, z, 0.02); }
  if (e === "nerd") { for (const x of [-0.3, 0.3]) { box(g, 0.5, 0.08, 0.06, frame, x, y + 0.2, z, 0.02); box(g, 0.5, 0.06, 0.06, frame, x, y - 0.2, z, 0.02); box(g, 0.07, 0.44, 0.06, frame, x - 0.23, y, z, 0.02); box(g, 0.07, 0.44, 0.06, frame, x + 0.23, y, z, 0.02); } box(g, 0.14, 0.06, 0.05, frame, 0, y + 0.1, z, 0.02); }
  if (e === "monocle") { ring(g, 0.22, 0.035, shine("#d9b13a"), 0.3, y, z); const ch = box(g, 0.03, 0.55, 0.03, "#d9b13a", 0.44, y - 0.35, z - 0.01, 0.01); ch.rotation.z = 0.25; }
  if (e === "star") { for (const x of [-0.3, 0.3]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 5), mat(col ?? "#ff5fa2", { rough: 0.3 })); s.rotation.x = Math.PI / 2; s.position.set(x, y, z); g.add(s); } }
  g.traverse((o) => (o.userData.overEyes = true)); // eyewear sits over the eyes on purpose (qa.ts skips it)
  return g;
};

const facial = (c: Char, f: Facial, col: string) => {
  const g = new THREE.Group(); c.head.add(g); c.humanParts.push(g); const m = mat(col, { rough: 0.95 });
  if (f === "mustache") for (const s of [-1, 1]) { const b = box(g, 0.34, 0.13, 0.08, m, s * 0.15, 0.5, 0.62, 0.05); b.rotation.z = s * -0.18; }
  if (f === "beard") { box(g, 1.1, 0.42, 0.14, m, 0, 0.2, 0.56, 0.08); for (const s of [-1, 1]) box(g, 0.14, 0.62, 0.9, m, s * 0.62, 0.42, 0.14, 0.05); for (const s of [-1, 1]) { const b = box(g, 0.34, 0.13, 0.08, m, s * 0.15, 0.5, 0.62, 0.05); b.rotation.z = s * -0.18; } }
  if (f === "goatee") { box(g, 0.34, 0.24, 0.1, m, 0, 0.2, 0.6, 0.05); }
  if (f === "stubble") { const t = new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.28, roughness: 1, depthWrite: false }); box(g, 1.04, 0.42, 0.04, t, 0, 0.3, 0.6, 0.12); }
  return g;
};

const neck = (c: Char, n: Neck, col: string | undefined) => {
  const g = new THREE.Group(); c.chest.add(g); const T = c.body === "r15" ? 1.88 : 1.9, z = 0.52;
  if (n === "tie") { const m = mat(col ?? "#c0392b"); box(g, 0.24, 0.2, 0.08, m, 0, T - 0.12, z + 0.02, 0.04); const b = box(g, 0.26, 0.85, 0.05, m, 0, T - 0.65, z, 0.04); b.scale.x = 1; }
  if (n === "bowtie") { const m = mat(col ?? "#c0392b"); for (const s of [-1, 1]) { const b = box(g, 0.28, 0.22, 0.08, m, s * 0.17, T - 0.14, z + 0.02, 0.06); b.rotation.z = s * 0.25; } box(g, 0.12, 0.14, 0.1, m, 0, T - 0.14, z + 0.03, 0.04); }
  if (n === "chain" || n === "pearls") {
    const gold = n === "chain" ? shine(col ?? "#ffc93a") : mat(col ?? "#fff8ee", { rough: 0.25 });
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); const x = -Math.cos(a) * 0.58, y = T - 0.08 - Math.sin(a) * 0.62; ball(g, n === "chain" ? 0.07 : 0.075, gold, x, y, z + 0.02); }
    if (n === "chain") { const md = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20), gold); md.rotation.x = Math.PI / 2; md.position.set(0, T - 0.86, z + 0.04); g.add(md); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 4), mat("#ffffff", { rough: 0.1, emissive: 0.2 })); d.rotation.x = Math.PI / 2; d.position.set(0, T - 0.86, z + 0.06); g.add(d); }
  }
  if (n === "scarf") { const m = mat(col ?? "#e2453c", { rough: 1 }); box(g, 1.5, 0.3, 1.12, m, 0, T + 0.04, 0, 0.12); box(g, 0.34, 0.9, 0.12, m, 0.35, T - 0.45, z + 0.02, 0.06); }
  if (n === "sash") { const s = box(g, 0.34, 2.5, 0.05, mat(col ?? "#d63031"), 0, 0.92, z + 0.01, 0.02); s.rotation.z = 0.78; s.scale.y = 0.82; }
  return g;
};

/** hand-held prop on Char.prop (the hand). Origin at the grip; the arm hangs down, so "down" is -y */
const held = (c: Char, h: Held, col: string | undefined) => {
  const g = new THREE.Group(); c.prop.add(g);
  switch (h) {
    case "cane": box(g, 0.16, 2.0, 0.16, mat(col ?? "#8a5a36", { rough: 0.6 }), 0, -0.9, 0.05, 0.05); box(g, 0.5, 0.16, 0.16, mat(col ?? "#8a5a36"), 0.17, 0.12, 0.05, 0.05); break;
    case "phone": box(g, 0.34, 0.6, 0.08, "#1c1c22", 0, -0.15, 0.25, 0.05); box(g, 0.28, 0.5, 0.02, mat("#7fd3ff", { emissive: 0.5 }), 0, -0.15, 0.3, 0.01); break;
    case "money": for (let i = 0; i < 3; i++) { const b = box(g, 0.75, 0.04, 0.38, "#4caf50", 0.05 * i, -0.05 - i * 0.05, 0.25, 0.01); b.rotation.y = i * 0.15; } box(g, 0.2, 0.17, 0.4, "#f1e3a0", 0, -0.1, 0.25, 0.01); break;
    case "briefcase": box(g, 1.0, 0.75, 0.3, col ?? "#5a3b24", 0, -0.55, 0, 0.06); box(g, 0.4, 0.12, 0.1, "#2a1a10", 0, -0.12, 0, 0.03); box(g, 0.14, 0.1, 0.32, shine("#d9b13a"), 0, -0.3, 0, 0.02); break;
    case "mic": cyl(g, 0.07, 0.05, 0.6, "#2b2f3a", 0, -0.05, 0.25, 12).rotation.x = 1.2; ball(g, 0.15, "#9aa3b0", 0, 0.08, 0.55); break;
    case "book": box(g, 0.65, 0.85, 0.2, col ?? "#2e86de", 0, -0.35, 0.2, 0.03); box(g, 0.6, 0.8, 0.16, "#fffdf4", 0.03, -0.35, 0.2, 0.01); break;
    case "spatula": box(g, 0.1, 1.0, 0.1, "#2b2f3a", 0, -0.35, 0.25, 0.03); box(g, 0.42, 0.42, 0.04, "#c9ced6", 0, -0.95, 0.25, 0.03); break;
    case "baton": box(g, 0.15, 1.4, 0.15, "#1c1c22", 0, -0.55, 0.2, 0.05); break;
    case "clipboard": box(g, 0.7, 0.95, 0.06, "#a0703e", 0, -0.35, 0.25, 0.03); box(g, 0.6, 0.75, 0.02, "#ffffff", 0, -0.4, 0.29, 0.01); box(g, 0.3, 0.08, 0.06, "#9aa3b0", 0, 0.08, 0.29, 0.02); break;
    case "moneybag": { const b = ball(g, 0.55, col ?? "#c9a66b", 0, -0.75, 0.1); b.scale.y = 0.95; cyl(g, 0.16, 0.24, 0.25, col ?? "#c9a66b", 0, -0.12, 0.1, 12); const s = box(g, 0.32, 0.4, 0.02, "#3d7a3a", 0, -0.75, 0.66, 0.02); s.userData.dollar = true; break; }
    case "wand": box(g, 0.08, 1.1, 0.08, "#2a1a10", 0, -0.15, 0.4, 0.02).rotation.x = 1.0; ball(g, 0.14, mat("#ffe14a", { emissive: 0.8 }), 0, 0.15, 0.85); break;
    case "flashlight": { cyl(g, 0.12, 0.12, 0.7, "#3a3f4b", 0, -0.05, 0.3, 12).rotation.x = Math.PI / 2; cyl(g, 0.17, 0.12, 0.14, mat("#fff6c0", { emissive: 1 }), 0, -0.05, 0.7, 12).rotation.x = Math.PI / 2; break; }
  }
  return g;
};

/** build every wardrobe piece the Look names (called at the end of the Char constructor) */
export const addWear = (c: Char, L: Look) => {
  const bald = L.hairStyle === "bald", afro = L.hairStyle === "afro";
  const top = L.hairStyle === "cap" ? 1.62 : bald ? 1.29 : afro ? 1.78 : 1.51;
  if (L.hat) hat(c, L.hat, L.hatColor, top);
  const eye = L.eyewear ?? (L.glasses ? "sun" : undefined);
  if (eye) eyewear(c, eye, L.eyewearColor);
  if (L.facial) facial(c, L.facial, L.facialColor ?? L.hair);
  if (L.neck) neck(c, L.neck, L.neckColor);
  if (L.skirt) {
    // skirt: a flared four-sided cone from the belt to mid-thigh, on the hips (the legs swing underneath)
    const s = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.75, 1.15, 4, 1), mat(L.skirt));
    s.rotation.y = Math.PI / 4; s.scale.set(1, 1, 0.62); s.position.y = 1.55; s.castShadow = true; c.hips.add(s);
  }
  if (L.held) held(c, L.held, L.heldColor);
  if (L.build === "big") { c.chest.scale.set(1.22, 1, 1.18); c.head.scale.set(1 / 1.22, 1, 1 / 1.18); c.hips.children.forEach((o) => { if (o !== c.chest) o.scale.x *= 1.1; }); }
};
