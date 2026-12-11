// Soft-lit "game engine" look: standard materials, no ink outlines, soft shadows.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const cache = new Map<string, THREE.Material>();
export const mat = (color: string, o: { rough?: number; emissive?: number; flat?: boolean; metal?: number } = {}) => {
  const k = `${color}|${o.rough ?? 0.75}|${o.emissive ?? 0}|${o.flat ?? false}|${o.metal ?? 0}`;
  if (!cache.has(k)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.75, metalness: o.metal ?? 0, flatShading: o.flat ?? false });
    if (o.emissive) { m.emissive = new THREE.Color(color); m.emissiveIntensity = o.emissive; }
    cache.set(k, m);
  }
  return cache.get(k)!;
};
const gcache = new Map<string, THREE.BufferGeometry>();
export const rgeo = (w: number, h: number, d: number, r = 0.06) => {
  const k = `${w}|${h}|${d}|${r}`;
  if (!gcache.has(k)) gcache.set(k, r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new THREE.BoxGeometry(w, h, d));
  return gcache.get(k)!;
};
export const box = (p: THREE.Object3D, w: number, h: number, d: number, m: string | THREE.Material | THREE.Material[],
  x = 0, y = 0, z = 0, r = 0.06) => {
  const mm = typeof m === "string" ? mat(m) : m;
  const o = new THREE.Mesh(rgeo(w, h, d, r), mm as THREE.Material);
  o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
  p.add(o); return o;
};
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
export const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };

/** soft round glow sprite (fake bloom for lamps / sparkles) */
let glowT: THREE.Texture | null = null;
export const glowTex = () => glowT ??= canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.55)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
export const glow = (p: THREE.Object3D, color: string, size: number, x: number, y: number, z: number, op = 0.8) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(x, y, z); s.scale.set(size, size, 1); p.add(s); return s;
};
/** four-point sparkle star sprite */
let sparkT: THREE.Texture | null = null;
export const sparkTex = () => sparkT ??= canvasTex(128, 128, (g) => {
  g.fillStyle = "#fff"; g.beginPath();
  g.moveTo(64, 2); g.quadraticCurveTo(70, 58, 126, 64); g.quadraticCurveTo(70, 70, 64, 126); g.quadraticCurveTo(58, 70, 2, 64); g.quadraticCurveTo(58, 58, 64, 2); g.fill();
});
