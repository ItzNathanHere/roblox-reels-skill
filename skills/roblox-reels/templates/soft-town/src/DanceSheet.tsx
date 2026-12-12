// Dance library sheet: every move in look/moves.ts at 8 evenly spaced beats, one pose per frame, on a plain
// background. Frame = move index * 8 + sample. Use it to check a new move (and compare with its reference clip at
// the same beats) before putting it in a reel.   COMP=DanceSheet node stills.mjs out/ds_ 0,1,2,... 0.25
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Char, Look } from "./look/char";
import { useSoftLook } from "./look/post";
import { sampleMove, setPose } from "./look/dance";
import { MOVES } from "./look/moves";

const LIST = Object.values(MOVES);
export const SHEET_TOTAL = LIST.length * 8;
/** the beat shown in sample j (0-7) of a move */
export const sheetBeat = (beats: number, j: number) => Math.round((j * beats) / 8 * 2) / 2;
const LOOK: Look = { skin: "#f3c9a2", shirt: "#5b8def", pants: "#2c3e70", hair: "#4a2c1a", body: "r15" };

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  useSoftLook();
  const g = useMemo(() => {
    const g = new THREE.Group();
    g.add(new THREE.HemisphereLight("#eef6ff", "#b9c4a8", 1.4));
    const d = new THREE.DirectionalLight("#fff4e0", 2.2); d.position.set(30, 60, 80); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
    const sc = d.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; d.target.position.set(0, 0, 0); g.add(d, d.target);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: "#e8eef5", roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const c = new Char(LOOK); c.setFace("happy"); g.add(c.root); g.userData.c = c;
    return g;
  }, []);
  const m = LIST[Math.floor(f / 8)], b = sheetBeat(m.beats, f % 8);
  setPose(g.userData.c as Char, sampleMove(m, b), { x: 0, y: 0, z: 0, ry: 0 });
  scene.fog = null; scene.background = new THREE.Color("#dfe9f5");
  const cam = camera as THREE.PerspectiveCamera;
  const a = 0.3, R = 30;
  cam.position.set(Math.sin(a) * R, 6, Math.cos(a) * R); cam.fov = 21; cam.near = 1; cam.far = 400; cam.updateProjectionMatrix(); cam.lookAt(0, 2.9, 0);
  return <primitive object={g} dispose={null} />;
};

export const DanceSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#dfe9f5" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 1, far: 400 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
