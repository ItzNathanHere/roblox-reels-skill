// Lineup sheet: every registered prop (look/registry.ts) next to a person at true scale, on a grid of 1-unit lines
// (bold every 3 units = about 1 m). Frame 0: a house, the person and the big props. Frame 1: hand-sized and
// ledge props beside the person's hand. The console prints the measured report (every line OK or BEAT).
//   COMP=Lineup node stills.mjs out/lineup_ 0,1 0.5
// A story makes its own with makeLineup(() => director.w.root) so its own props are measured and shown too.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Char } from "./look/char";
import { World } from "./look/town";
import { useSoftLook } from "./look/post";
import { canvasTex } from "./look/mat";
import { findProps, measureProps, sizeOf } from "./look/registry";

const gridTex = (n: number) => {
  const t = canvasTex(64, 64, (g) => {
    g.fillStyle = "#eef3fa"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#c3cfe0"; g.fillRect(0, 0, 64, 2); g.fillRect(0, 0, 2, 64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, n); return t;
};
const metreLines = (g: THREE.Group, w: number, h: number, cx: number) => {
  for (let y = 0; y <= h; y += 3) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.12), new THREE.MeshBasicMaterial({ color: y === 0 ? "#6b7a93" : "#9fb0c9" })); m.position.set(cx, y, -5.9); g.add(m); }
};

/** a copy of a prop standing on the floor with its centre at x (copies share geometry and materials with the set) */
const place = (src: THREE.Object3D, x: number, g: THREE.Group, y0 = 0) => {
  const s = src.getWorldScale(new THREE.Vector3());
  const c = src.clone(true); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.copy(s); g.add(c);
  c.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(c), ctr = b.getCenter(new THREE.Vector3());
  c.position.set(x - ctr.x, y0 - b.min.y, -ctr.z); return b.getSize(new THREE.Vector3());
};

export const makeLineup = (getRoot: () => THREE.Object3D) => {
  let root: THREE.Object3D | null = null;
  const R = () => (root ??= getRoot());
  class Sheet {
    big = new THREE.Group(); small = new THREE.Group(); bigW = 0; bigH = 0; smallW = 0; hasSmall = false;
    constructor() {
      const r = R(); r.updateMatrixWorld(true);
      const seen = new Set<string>(), bigs: THREE.Object3D[] = [], smalls: THREE.Object3D[] = [];
      for (const { o, info } of findProps(r)) {
        const k = info.kind + "|" + info.name; if (seen.has(k)) continue; seen.add(k);
        const s = sizeOf(o); if (Math.max(s.x, s.z) > 24) continue; // long runs (fences) are measured, not shown
        (info.kind === "hand" || info.kind === "ledge" ? smalls : bigs).push(o);
      }
      bigs.sort((a, b) => sizeOf(a).y - sizeOf(b).y);
      // frame 0: a house with a person at its door, then a person and the props, wrapped into rows about 30 wide
      const items: { o: THREE.Object3D | "person"; w: number; h: number }[] = [];
      let house: THREE.Object3D | null = null; r.traverse((o) => { if (!house && o.userData.house) house = o; });
      if (house) { const s = sizeOf(house); items.push({ o: house, w: s.x, h: s.y }); }
      items.push({ o: "person", w: 4, h: 6 });
      for (const o of bigs) { const s = sizeOf(o); items.push({ o, w: s.x, h: s.y }); }
      const rows: (typeof items)[] = [[]]; let rw = 0;
      for (const it of items) { if (rw + it.w > 26 && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(it); rw += it.w + 2.5; }
      const look = { skin: "#f3c9a2", shirt: "#19b8a6", pants: "#2a3352", hair: "#e0782a", hairStyle: "spiky" as const };
      const person = (x: number, y: number, z = 0) => { const c = new Char(look); c.setFace("smile"); c.root.position.set(x, y, z); return c; };
      let y = 0, maxW = 0;
      for (const row of rows.reverse()) {
        let x = 0;
        if (!row.some((i) => i.o === house || i.o === "person")) { this.big.add(person(2, y).root); x = 6.5; } // a person in every row for scale
        for (const it of row) {
          if (it.o === "person") this.big.add(person(x + 2, y).root);
          else { place(it.o, x + it.w / 2, this.big, y); if (it.o === house) { const h = (it.o as THREE.Object3D).userData.house; this.big.add(person(x + it.w / 2, y + (h?.door.position.y ?? 0), (h?.front ?? 7) + 1.2).root); } }
          x += it.w + 2.5;
        }
        maxW = Math.max(maxW, x); y += Math.max(...row.map((i) => i.h)) + 5;
      }
      this.bigW = maxW; this.bigH = y;
      const p = person(0, 0);
      // frame 1: the small things on a pedestal at hand height (about 1.9) next to a person
      const p3 = person(0, 0); p3.armR.rotation.x = -0.9; this.small.add(p3.root); this.hasSmall = smalls.length > 0; p.root.removeFromParent();
      let sx = 3.2;
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#c9d3e2" })); this.small.add(ped);
      for (const o of smalls) { const s = place(o, sx + sizeOf(o).x / 2, this.small, 1.9); sx += Math.max(s.x, 0.6) + 0.8; }
      ped.scale.set(Math.max(sx - 2.6, 1), 1.9, 2.2); ped.position.set((sx + 2.6) / 2, 0.95, 0);
      this.smallW = sx + 1;
      for (const [g, w, h] of [[this.big, this.bigW, this.bigH], [this.small, this.smallW, 12]] as const) {
        const bg = new THREE.Mesh(new THREE.PlaneGeometry(w + 40, h + 40), new THREE.MeshBasicMaterial({ map: gridTex(w + 40) }));
        (bg.material.map as THREE.Texture).repeat.set(w + 40, h + 40); bg.position.set(w / 2, (h + 40) / 2 - 10, -6); g.add(bg); metreLines(g, w + 40, h, w / 2);
        g.position.x = -w / 2;
      }
    }
  }
  const Inner: React.FC<{ f: number }> = ({ f }) => {
    const { camera, scene } = useThree();
    useSoftLook();
    const sheet = useMemo(() => new Sheet(), []);
    const lights = useMemo(() => { const g = new THREE.Group(); g.add(new THREE.HemisphereLight("#eef6ff", "#b9c4a8", 1.5)); const d = new THREE.DirectionalLight("#fff4e0", 2.0); d.position.set(30, 60, 80); g.add(d); return g; }, []);
    scene.fog = null; scene.background = new THREE.Color("#eef3fa");
    const cam = camera as THREE.PerspectiveCamera, small = f === 1;
    sheet.big.visible = !small; sheet.small.visible = small;
    const w = small ? Math.max(sheet.smallW, 9) : sheet.bigW, d = 600, h = Math.max((w * 1.12) / (9 / 16), small ? 0 : sheet.bigH * 1.25);
    const cy = small ? Math.max(3, h * 0.38) : sheet.bigH / 2;
    cam.position.set(0, cy, d); cam.fov = (2 * Math.atan(h / 2 / d) * 180) / Math.PI; cam.near = d - 100; cam.far = d + 100; cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
    return <><primitive object={lights} /><primitive object={sheet.big} dispose={null} /><primitive object={sheet.small} dispose={null} /></>;
  };
  const Comp: React.FC = () => {
    const f = useCurrentFrame();
    const smallN = useMemo(() => findProps(R()).filter((p) => p.info.kind === "hand" || p.info.kind === "ledge").length, []);
    useEffect(() => {
      if (f !== 0) return;
      const probe = new Char({ skin: "#fff", shirt: "#fff", pants: "#fff", hair: "#fff", hairStyle: "spiky" });
      probe.root.updateMatrixWorld(true); const ph = new THREE.Box3().setFromObject(probe.root).getSize(new THREE.Vector3()).y;
      console.log("LINEUP\n" + measureProps(R(), ph).join("\n"));
    }, [f]);
    return (
      <AbsoluteFill style={{ background: "#eef3fa" }}>
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 10, near: 1, far: 1000 }}>
          <Inner f={f} />
        </ThreeCanvas>
        <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", font: "700 50px sans-serif", color: "#24304a" }}>
          {f === 1 ? "lineup: hand and ledge props" : "lineup: set and big props"}
          {f === 1 && !smallN && <div style={{ font: "500 30px sans-serif", marginTop: 12 }}>(none registered: shows the hand height only)</div>}
        </div>
        <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center", font: "500 30px sans-serif", color: "#4a5876" }}>grid 1 unit, bold line every 3 units (about 1 m)</div>
      </AbsoluteFill>
    );
  };
  return Comp;
};

export const TemplateLineup = makeLineup(() => new World().root);
