// Casting sheets for the character kit (landscape stills, check them before using a new role, face or act):
//   CastSheet   frame = page + 5 * variant: 6 roles per page beside a front door at true scale (look/cast.ts);
//               variant 0, 1, 2 ... re-rolls everyone's seed, to show how the same role changes between reels
//   FaceSheet   frame 0: every expression (look/char.ts ALL_EXPR), frame 1: the same on another skin tone
//   ActSheet    frame = act index: the act at 5 moments across its length, R6 story body (look/acting.ts)
//   COMP=CastSheet node stills.mjs out/cast_ 0,1,2,3,4 0.5
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Char, ALL_EXPR } from "./look/char";
import { useSoftLook } from "./look/post";
import { canvasTex, box } from "./look/mat";
import { ROLES, role } from "./look/cast";
import { ACTS, act } from "./look/acting";
import { makeTurnaround } from "./Turnaround";

export const CAST_PAGES = Math.ceil(ROLES.length / 6);
export const CAST_TOTAL = CAST_PAGES * 3;
export const ACT_TOTAL = ACTS.length;

const label = (text: string, w = 6, size = 64, color = "#1f2a44") => {
  const t = canvasTex(1024, 160, (g) => { g.fillStyle = color; g.font = `800 ${size}px sans-serif`; while (g.measureText(text).width > 1000 && size > 20) { size -= 2; g.font = `800 ${size}px sans-serif`; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 512, 80); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(w, (w * 160) / 1024, 1); s.renderOrder = 10; return s;
};
const lights = () => {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight("#eef6ff", "#b9c4a8", 1.4));
  const d = new THREE.DirectionalLight("#fff4e0", 2.2); d.position.set(30, 60, 80); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  const sc = d.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; g.add(d, d.target);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: "#e8eef5", roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  return g;
};
const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#dfe9f5" }}>
    <ThreeCanvas width={1920} height={1080} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 1, far: 600 }}>{children}</ThreeCanvas>
  </AbsoluteFill>
);
const useCam = (pos: [number, number, number], look: [number, number, number], fov: number) => {
  const { camera, scene } = useThree();
  scene.fog = null; scene.background = new THREE.Color("#dfe9f5");
  const c = camera as THREE.PerspectiveCamera; c.position.set(...pos); c.fov = fov; c.near = 1; c.far = 600; c.updateProjectionMatrix(); c.lookAt(...look);
};

// --- cast lineup ---------------------------------------------------------------------------------------------
const CastInner: React.FC = () => {
  const f = useCurrentFrame(); useSoftLook();
  const page = f % CAST_PAGES, variant = Math.floor(f / CAST_PAGES);
  const g = useMemo(() => {
    const g = lights();
    // a front door at true scale (SCALE in look/town.ts: 4.6 x 7.6) on a strip of wall, for proportion
    box(g, 6.2, 9.4, 0.4, "#f6e7d0", -16.5, 4.7, -0.6, 0.04); box(g, 4.6, 7.6, 0.2, "#8a5a36", -16.5, 3.8, -0.3, 0.06);
    const dl = label("door 7.6 tall", 5, 80, "#6b7a93"); dl.position.set(-16.5, -1.1, 1); g.add(dl);
    ROLES.slice(page * 6, page * 6 + 6).forEach((name, i) => {
      const r = role(name, variant * 101 + 3), c = new Char(r.look);
      const s = Math.min(r.scale, 1.3); c.root.scale.setScalar(s);
      const x = -10.5 + i * 5.2; act(c, "idle", 0.9, { x, y: 0, z: 0, ry: 0.3 }); c.root.scale.setScalar(s); c.setFace(r.face);
      g.add(c.root);
      const l = label(name + (r.scale > 1.3 ? ` (x${r.scale})` : ""), 5.4, 84); l.position.set(x, -1.1, 1); g.add(l);
    });
    return g;
  }, [page, variant]);
  useCam([-1.2, 6, 64], [-1.2, 3.4, 0], 22);
  return <primitive object={g} dispose={null} />;
};
export const CastSheet: React.FC = () => <Canvas><CastInner /></Canvas>;

// --- faces ---------------------------------------------------------------------------------------------------
const FaceInner: React.FC = () => {
  const f = useCurrentFrame(); useSoftLook();
  const g = useMemo(() => {
    const g = lights(); g.children.pop(); // no floor
    const cols = 7;
    ALL_EXPR.forEach((e, i) => {
      const c = new Char({ skin: f ? "#8d5a3b" : "#f3c9a2", shirt: "#5b8def", pants: "#2c3e70", hair: f ? "#1b1b1b" : "#6a3a1a", hairStyle: f ? "afro" : "swoop" });
      c.onlyHead(); c.setFace(e); const x = -15 + (i % cols) * 5, y = 12 - Math.floor(i / cols) * 6.2;
      c.root.scale.setScalar(2); c.root.position.set(x, y - 4.68 * 2, 0); g.add(c.root);
      const l = label(e, 4.4, 70); l.position.set(x, y - 2.6, 1); g.add(l);
    });
    return g;
  }, [f]);
  useCam([0, 2.4, 66], [0, 2.4, 0], 22);
  return <primitive object={g} dispose={null} />;
};
export const FaceSheet: React.FC = () => <Canvas><FaceInner /></Canvas>;

// --- acting --------------------------------------------------------------------------------------------------
const ActInner: React.FC = () => {
  const f = useCurrentFrame(); useSoftLook();
  const a = ACTS[f % ACTS.length];
  const g = useMemo(() => {
    const g = lights();
    for (let j = 0; j < 5; j++) {
      const t = a.loop === false ? (a.beats * j) / 4 : (a.beats * j) / 5;
      const c = new Char({ skin: "#e8b48f", shirt: "#ff9f43", logo: "star", logoColor: "#ffffff", pants: "#2a3352", hair: "#4a2c1a", hairStyle: "side" });
      const x = -12 + j * 6; act(c, a.name, t, { x, y: 0, z: 0, ry: 0.45 });
      g.add(c.root);
      const l = label(`${t.toFixed(2)} s`, 3, 60, "#6b7a93"); l.position.set(x, -0.9, 1.5); g.add(l);
    }
    const title = label(`${a.name}: ${a.what}`, 30, 46); title.position.set(0, 9.8, 0); g.add(title);
    return g;
  }, [a]);
  useCam([0, 5.5, 62], [0, 4.2, 0], 17);
  return <primitive object={g} dispose={null} />;
};
export const ActSheet: React.FC = () => <Canvas><ActInner /></Canvas>;

// --- turnaround of every role (face fit, eyes visible past hats and glasses, nothing floating) ------------------
export const CastTurnaround = makeTurnaround(() => Object.fromEntries(ROLES.map((n) => [n, new Char(role(n, 3).look)])));

// --- the kit in the town: a street scene of roles acting (frame = seed variant), portrait like a reel ------------
import { World } from "./look/town";
const DEMO: [string, string, number, number][] = [ // role, act, x offset, z
  ["scariest-cop", "angry", 0, 0], ["richest-man", "show-off", -4, -5.2], ["grandma", "shocked", -3.5, 5.2], ["little-brother", "tantrum", 3.5, 3.4], ["narrator", "shrug", 2.5, -3.6], ["popular-girl", "sus", -7, 2.2],
];
const DemoInner: React.FC = () => {
  const f = useCurrentFrame(); const { camera, scene } = useThree(); useSoftLook();
  const s = useMemo(() => {
    const w = new World(); const at = { x: -60, z: 0 };
    DEMO.forEach(([name, a, dx, z], i) => {
      const r = role(name, f * 31 + i + 5), c = new Char(r.look); c.root.scale.setScalar(r.scale);
      act(c, a, 0.55 + i * 0.13, { x: at.x + dx, y: 0.02, z, ry: Math.PI / 2 + (z ? -Math.sign(z) * 0.35 : 0) }); w.root.add(c.root);
    });
    return w;
  }, [f]);
  if (scene.fog) (scene.fog as THREE.Fog).color.set("#cfe2f6");
  const cam = camera as THREE.PerspectiveCamera; cam.position.set(-60 + 24, 4.6, 0.3); cam.fov = 44; cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(-60, 4.6, 0);
  return <primitive object={s.root} dispose={null} />;
};
export const CastDemo: React.FC = () => (
  <AbsoluteFill style={{ background: "#cfe7ff" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.2, far: 3000 }}><DemoInner /></ThreeCanvas>
  </AbsoluteFill>
);

// --- formula props: the pile at full / half / last-one size, every pet, a title card and a number pop -------------
import { Pile, PileKind } from "./look/pile";
import { Pet, PET_KINDS } from "./look/pets";
import { TitleCard, NumberPop } from "./look/cards";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
loadFont({ family: "Montserrat", url: staticFile("Montserrat.ttf"), weight: "100 900" });
const PILES: PileKind[] = ["key", "straw", "potato", "coin", "apple", "sock"];
export const FORMULA_TOTAL = PILES.length * 3 + 1;
const FormulaInner: React.FC = () => {
  const f = useCurrentFrame(); const { camera, scene } = useThree(); useSoftLook();
  const kind = PILES[Math.floor(f / 3) % PILES.length], stage = f % 3, petsFrame = f === FORMULA_TOTAL - 1;
  const s = useMemo(() => {
    const w = new World(); const at = new THREE.Vector3(-60, 0, 0);
    if (!petsFrame) {
      const p = new Pile({ kind, radius: 9, height: 10, count: 8000, seed: 2 }); p.g.position.set(at.x - 8, 0, -4); p.setSize([1, 0.45, 0][stage], true); w.root.add(p.g);
      const r = role("narrator", 4), c = new Char(r.look); c.root.scale.setScalar(r.scale); act(c, stage === 2 ? "shocked" : "point", 1.2, { x: at.x + 2, y: 0.02, z: 3.5, ry: Math.PI * 0.75 }); c.root.scale.setScalar(r.scale); w.root.add(c.root);
    } else PET_KINDS.forEach((k, i) => { const p = new Pet(k); p.update(0.4 + i, i % 2 ? "happy" : "neutral"); p.root.position.set(at.x + (i < 3 ? 2 : -1.5), 0.02, ((i % 3) - 1) * 2.4 + (i < 3 ? -0.6 : 0.6)); p.root.rotation.y = Math.PI / 2; w.root.add(p.root); });
    return w;
  }, [f]);
  if (scene.fog) (scene.fog as THREE.Fog).color.set("#cfe2f6");
  const cam = camera as THREE.PerspectiveCamera;
  if (petsFrame) { cam.position.set(-60 + 14, 4.4, 0); cam.fov = 50; cam.updateProjectionMatrix(); cam.lookAt(-60, 1.0, 0); }
  else { cam.position.set(-60 + 22, 6, 9); cam.fov = 50; cam.updateProjectionMatrix(); cam.lookAt(-66, 4.5, -2); }
  return <primitive object={s.root} dispose={null} />;
};
export const FormulaSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#cfe7ff" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.2, far: 3000 }}><FormulaInner /></ThreeCanvas>
      {f % 3 === 0 && f < FORMULA_TOTAL - 1 && <NumberPop value={5000000} from={f - 20} y={0.18} />}
      {f % 3 === 1 && <TitleCard text="1 WEEK LATER" from={f - 12} />}
    </AbsoluteFill>
  );
};
