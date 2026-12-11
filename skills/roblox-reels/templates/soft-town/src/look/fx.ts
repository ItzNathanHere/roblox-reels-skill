// Feel layer: soft bokeh orbs, four-point sparkles, golden glow ring, "+1" pops. All additive/emissive so the
// bloom pass picks them up.
import * as THREE from "three";
import { canvasTex, rng, sparkTex } from "./mat";

let hexT: THREE.Texture | null = null;
const hexTex = () => hexT ??= canvasTex(128, 128, (g) => {
  // soft hexagonal bokeh: bright core, soft edge
  g.save(); g.translate(64, 64);
  for (let k = 0; k < 6; k++) {
    const r = 58 - k * 6, a = 0.18 + k * 0.14;
    g.fillStyle = `rgba(255,255,255,${Math.min(1, a)})`; g.beginPath();
    for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2 + Math.PI / 6; g.lineTo(Math.cos(t) * r, Math.sin(t) * r); }
    g.closePath(); g.fill();
  }
  g.restore();
});
const add = (map: THREE.Texture, color: string, op: number) => new THREE.SpriteMaterial({ map, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });

export type Float = { s: THREE.Sprite; base: THREE.Vector3; ph: number; amp: number; size: number; tw?: boolean };
export class FX {
  g = new THREE.Group();
  floats: Float[] = [];
  /** drifting bokeh orbs in a box around c */
  orbs(c: THREE.Vector3, n: number, spread: THREE.Vector3, color = "#ffe9a0", size = [0.25, 0.7], seed = 1) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(add(hexTex(), color, 0.55 + r() * 0.35));
      const base = new THREE.Vector3(c.x + (r() - 0.5) * spread.x, c.y + (r() - 0.5) * spread.y, c.z + (r() - 0.5) * spread.z);
      const sz = size[0] + r() * (size[1] - size[0]);
      s.scale.setScalar(sz); s.renderOrder = 50; this.g.add(s);
      this.floats.push({ s, base, ph: r() * 6.28, amp: 0.15 + r() * 0.3, size: sz });
    }
  }
  sparkles(c: THREE.Vector3, n: number, spread: THREE.Vector3, size = [0.2, 0.6], seed = 2, color = "#ffffff") {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(add(sparkTex(), color, 1));
      const base = new THREE.Vector3(c.x + (r() - 0.5) * spread.x, c.y + (r() - 0.5) * spread.y, c.z + (r() - 0.5) * spread.z);
      const sz = size[0] + r() * (size[1] - size[0]);
      s.scale.setScalar(sz); s.renderOrder = 51; this.g.add(s);
      this.floats.push({ s, base, ph: r() * 6.28, amp: 0.05, size: sz, tw: true });
    }
  }
  ring(c: THREE.Vector3, rad: number, tilt: [number, number], color = "#ffd84a") {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, toneMapped: false });
    (m.color as THREE.Color).multiplyScalar(2.2); // HDR so bloom catches it
    const t = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.035, 8, 96), m);
    t.position.copy(c); t.rotation.set(tilt[0], tilt[1], 0); this.g.add(t); return t;
  }
  plusOne(pos: THREE.Vector3, text = "+1", size = 0.9) {
    const tex = canvasTex(256, 160, (g) => {
      g.font = "900 120px Montserrat, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineJoin = "round"; g.strokeStyle = "#1c1a24"; g.lineWidth = 22; g.strokeText(text, 128, 84);
      g.fillStyle = "#ffffff"; g.fillText(text, 128, 84);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    s.position.copy(pos); s.scale.set(size * 1.6, size, 1); s.renderOrder = 60; this.g.add(s); return s;
  }
  update(f: number) {
    for (const o of this.floats) {
      const t = f / 30;
      o.s.position.set(o.base.x + Math.sin(t * 0.7 + o.ph) * o.amp, o.base.y + Math.sin(t * 0.9 + o.ph * 1.3) * o.amp + t * 0.08, o.base.z);
      if (o.tw) { const k = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.2 + o.ph)); o.s.scale.setScalar(o.size * k); o.s.material.rotation = t * 0.6 + o.ph; }
    }
  }
}
