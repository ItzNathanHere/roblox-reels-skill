// Style lab: the four reference scenes of the soft-town look (day street, night square, close-up, stadium), 2.5 s each.
// Render it to check the look after any change to src/look/: `npx remotion render src/index.ts StyleLab out/lab.mp4 --gl=swangle`.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import type { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { World, DAY, NIGHT } from "./look/town";
import { FX } from "./look/fx";
import { Char, Expr } from "./look/char";
import { smooth } from "./look/mat";
import { useSoftLook, setBloom } from "./look/post";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("Montserrat.ttf"), weight: "100 900" });
export const SCENE = 75;
export const LAB_TOTAL = SCENE * 4;
const WORDS = ["street", "midnight", "lucky", "race"];

type V = [number, number, number];
type Cam = { p0: V; p1: V; l0: V; l1: V; fov: number };
const CAMS: Cam[] = [
  { p0: [-30, 3.6, -3.6], p1: [-26, 3.8, -3.4], l0: [25, 6.4, 9], l1: [29, 6.4, 9], fov: 55 },
  { p0: [-66, 4.2, 9], p1: [-69, 4.8, 7.5], l0: [-121, 13, -1], l1: [-121, 13.5, -1], fov: 52 },
  { p0: [-38.6, 5.0, 2.2], p1: [-38.9, 4.95, 1.2], l0: [-40, 5.0, -7.5], l1: [-40, 5.05, -7.5], fov: 36 },
  { p0: [50, 4.0, -158], p1: [48, 4.4, -161], l0: [38, 6, -212], l1: [38, 6.4, -212], fov: 55 },
];
const SUN_T: V[] = [[0, 0, 0], [-100, 0, 0], [-40, 0, -8], [40, 0, -185]];
const EXPR: Expr[] = ["smile", "happy", "smirk", "talk", "determined"];

const walk = (c: Char, t: number, sp = 1) => {
  const a = Math.sin(t * 0.32 * sp) * 0.7;
  c.legL.rotation.x = a; c.legR.rotation.x = -a; c.armL.rotation.x = -a * 0.8; c.armR.rotation.x = a * 0.8;
  c.hips.position.y = Math.abs(Math.cos(t * 0.32 * sp)) * 0.12;
};
const idle = (c: Char, t: number, ph: number) => {
  c.legL.rotation.x = c.legR.rotation.x = 0; c.armL.rotation.set(0, 0, 0); c.armR.rotation.set(0, 0, 0);
  c.hips.position.y = Math.sin(t * 0.1 + ph) * 0.03; c.head.rotation.y = Math.sin(t * 0.03 + ph) * 0.25;
};

class Director {
  w = new World(); fx = new FX(); fxN = new FX(); fxS = new FX();
  ring: THREE.Mesh; plus: THREE.Sprite;
  constructor() {
    const C = new THREE.Vector3(-40, 5.4, -7.5);
    this.fx.orbs(C, 16, new THREE.Vector3(6, 4, 3), "#ffe7a0", [0.22, 0.6], 3);
    this.fx.sparkles(C, 10, new THREE.Vector3(5, 4, 2), [0.18, 0.45], 4);
    this.ring = this.fx.ring(new THREE.Vector3(-40, 6.9, -7.5), 1.2, [1.25, 0.2]);
    this.plus = this.fx.plusOne(new THREE.Vector3(-38.6, 6.6, -6.4), "+1", 0.55);
    this.fxN.orbs(new THREE.Vector3(-95, 4, 0), 40, new THREE.Vector3(40, 8, 30), "#ffd98a", [0.15, 0.45], 7);
    this.fxS.sparkles(new THREE.Vector3(40, 22, -230), 26, new THREE.Vector3(90, 30, 10), [0.8, 2.0], 8);
    this.w.root.add(this.fx.g, this.fxN.g, this.fxS.g);
  }
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, bloom: UnrealBloomPass) {
    const s = Math.min(3, Math.floor(f / SCENE)), lf = f - s * SCENE, k = smooth(lf / SCENE);
    const W = this.w;
    W.setNight(s === 1);
    const P = s === 1 ? NIGHT : DAY;
    (scene.fog as THREE.Fog).color.set(P.fog);
    setBloom(bloom, s === 1);
    this.fx.g.visible = s === 2; this.fxN.g.visible = s === 1; this.fxS.g.visible = s === 3;
    const st = SUN_T[s];
    W.sun.target.position.set(...st);
    const off = s === 1 ? [45, 70, 35] : [40, 80, 50];
    W.sun.position.set(st[0] + off[0], off[1], st[2] + off[2]);
    W.sun.target.updateMatrixWorld();
    const c = CAMS[s], L = (a: V, b: V) => new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
    cam.position.copy(L(c.p0, c.p1)); cam.fov = c.fov; cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(L(c.l0, c.l1));
    this.fx.update(f); this.fxN.update(f); this.fxS.update(f);
    // cast placement per scene
    const all = [...Object.values(W.cast), ...W.extras];
    all.forEach((ch) => (ch.root.visible = false));
    const put = (ch: Char, x: number, z: number, ry: number) => { ch.root.visible = true; ch.root.position.set(x, 0, z); ch.root.rotation.y = ry; };
    if (s === 0) {
      W.extras.slice(0, 10).forEach((e, i) => {
        const side = i % 2 ? 1 : -1, dir = i % 3 ? 1 : -1;
        const x = -6 + i * 6 + dir * lf * 0.12;
        put(e, x, side * (7.2 + (i % 3) * 0.5), dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        walk(e, f + i * 9); e.setFace(i % 2 ? "smile" : "talk");
      });
    } else if (s === 1) {
      W.extras.slice(0, 12).forEach((e, i) => {
        const a = i * 0.55 + 0.4, R = 8 + (i % 4) * 4;
        const x = -98 + Math.cos(a) * R, z = Math.sin(a) * R - 2;
        put(e, x, z, -a + (i % 2 ? Math.PI : 0));
        if (i % 3) walk(e, f + i * 7, 0.9); else idle(e, f, i);
        e.setFace(i % 4 === 0 ? "happy" : "smile");
      });
    } else if (s === 2) {
      const h = W.cast.hero; put(h, -40, -7.5, 0.12);
      idle(h, f, 0); h.armR.rotation.x = -2.6 + Math.sin(f * 0.2) * 0.1; h.armR.rotation.z = 0.15; h.head.rotation.y = 0.12;
      h.setFace(lf < 40 ? "smirk" : "proud", false, false);
      const t = lf - 40; this.plus.visible = t > 0; const sc = t < 4 ? 0.3 + t * 0.2 : 1; this.plus.scale.set(0.9 * sc, 0.55 * sc, 1);
      this.plus.position.y = 6.6 + Math.max(0, t) * 0.012;
      this.ring.rotation.z = f * 0.05;
      const bg = W.extras[3]; put(bg, -33, -8.2, -0.6); walk(bg, f); bg.root.position.x = -33 + lf * 0.03;
    } else {
      const S = new THREE.Vector3(40, 0, -170);
      W.crowd.forEach((c, i) => {
        const t = f + c.root.userData.seed * 10;
        idle(c, f, i);
        if (c.root.userData.cheer) { const a = 2.6 + Math.sin(t * 0.35) * 0.35; c.armL.rotation.z = -a; c.armR.rotation.z = a; c.hips.position.y = Math.abs(Math.sin(t * 0.3)) * 0.3; c.setFace("happy"); }
        else c.setFace(i % 3 ? "smile" : "talk");
      });
      W.extras.slice(10, 13).forEach((e, i) => {
        put(e, S.x - 1 + lf * 0.12 - i * 2.6, S.z - 8 - i * 3, Math.PI / 2);
        walk(e, f * 1.6 + i * 5, 1.4); e.setFace(i === 0 ? "determined" : "happy");
      });
    }
  }
}

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const bloom = useSoftLook();
  const dir = useMemo(() => new Director(), []);
  dir.update(f, camera as THREE.PerspectiveCamera, scene, bloom);
  return <primitive object={dir.w.root} dispose={null} />;
};

export const StyleLab: React.FC = () => {
  const f = useCurrentFrame();
  const s = Math.min(3, Math.floor(f / SCENE)), lf = f - s * SCENE;
  const pop = lf < 2 ? 0.8 : lf < 4 ? 1.08 : 1;
  return (
    <AbsoluteFill style={{ background: DAY.hor }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.2, far: 3000 }}>
        <Inner />
      </ThreeCanvas>
      <AbsoluteFill style={{ alignItems: "center", top: 1260, height: 200, justifyContent: "flex-start" }}>
        <div style={{ fontFamily, fontWeight: 900, fontSize: 112, color: "#ffee2e", WebkitTextStroke: "22px #111", paintOrder: "stroke fill", letterSpacing: 1,
          textShadow: "0 6px 0 rgba(0,0,0,0.35)", transform: `scale(${pop})` }}>{WORDS[s]}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
