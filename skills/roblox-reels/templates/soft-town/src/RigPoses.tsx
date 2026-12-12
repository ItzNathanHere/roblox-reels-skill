// Rig poses sheet: six test poses of the dance rig (rig v2: waist, elbows, wrists, knees) on a plain background.
// Frames: pose * 3 + view (front, three-quarter, side). Look for gaps at the joints, limbs through the body,
// and feet that float or sink.   COMP=RigPoses node stills.mjs out/rig_ 0,1,2,...,17 0.25
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Char, Look } from "./look/char";
import { useSoftLook } from "./look/post";
import { Pose, setPose, squat } from "./look/dance";

// frame = pose * 3 + view (0 front, 1 three-quarter, 2 side); one character per frame, tile them with sheet.sh
export const RIG_TOTAL = 18;
const L = (o: Partial<Look>): Look => ({ skin: "#f3c9a2", shirt: "#5b8def", pants: "#2c3e70", hair: "#4a2c1a", body: "r15", ...o }); // dancers use the R15 body
export const POSES: [string, Pose][] = [
  ["rest", {}],
  ["arms up, elbows bent", { armL: [160, 0, 20], armR: [160, 0, 20], foreL: 60, foreR: 60, head: [-10, 0, 0] }],
  ["hands on hips", { armL: [-15, -90, 35], armR: [-15, -90, 35], foreL: 95, foreR: 95, handL: [0, 0], handR: [0, 0], chest: [0, 0, 6] }],
  ["deep squat, arms forward", squat(1.0, { armL: [90, 0, 10], armR: [90, 0, 10], foreL: 20, foreR: 20, chest: [20, 0, 0] })],
  ["knee up, punch", { legL: [80, 0, 0], shinL: 90, armR: [90, 0, 0], foreR: 0, armL: [20, 0, 20], foreL: 120, dy: 0, chest: [0, 20, 0] }],
  ["twist and tilt", { chest: [10, 35, 15], head: [0, 20, -10], armL: [40, 0, 70], armR: [-30, 0, 30], foreL: 30, foreR: 60, hips: [0, -10, 0] }],
];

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
    const looks = [L({}), L({ shirt: "#ff8fb1", pants: "#6a5a8a", hairStyle: "bun", hair: "#d9d9e0", glasses: true }), L({ shirt: "#2f3f6a", pants: "#24344f", hairStyle: "cap", cap: "#2f3f6a" }),
      L({ shirt: "#3fbf6a", logo: "star", logoColor: "#fff", pants: "#4a3f35", skin: "#c98b5e" }), L({ shirt: "#b49cff", pants: "#3d4352", hairStyle: "swoop" }), L({ shirt: "#ffd447", pants: "#2c3e70", skin: "#8d5a3b", hairStyle: "spiky" })];
    const chars = POSES.map(([, p], i) => {
      const c = new Char(looks[i]); c.setFace("happy"); g.add(c.root);
      setPose(c, p, { x: 0, y: 0, z: 0, ry: 0 }); return c;
    });
    g.userData.chars = chars;
    return g;
  }, []);
  const pose = Math.floor(f / 3), view = f % 3;
  (g.userData.chars as Char[]).forEach((c, i) => (c.root.visible = i === pose));
  scene.fog = null; scene.background = new THREE.Color("#dfe9f5");
  const cam = camera as THREE.PerspectiveCamera;
  const a = [0, 0.75, 1.5][view], R = 30;
  cam.position.set(Math.sin(a) * R, 6, Math.cos(a) * R); cam.fov = 21; cam.near = 1; cam.far = 400; cam.updateProjectionMatrix(); cam.lookAt(0, 2.9, 0);
  return <primitive object={g} dispose={null} />;
};

export const RigPoses: React.FC = () => (
  <AbsoluteFill style={{ background: "#dfe9f5" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 1, far: 400 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
