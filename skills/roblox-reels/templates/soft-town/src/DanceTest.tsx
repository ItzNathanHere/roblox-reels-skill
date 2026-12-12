// Dance test: dancers take turns on a spotlit stage in the town-hall square, each to the song their move was
// keyframed from. Checks the rig v2 joints, the beat sync and the dance-stage framing.
//   npx remotion render src/index.ts DanceTest out/dance.mp4 --gl=swangle
// The songs are not in the repo: put them in public/dances/ (from the private dance library folder) before rendering.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { World } from "./look/town";
import { Char, Look, Expr } from "./look/char";
import { canvasTex, mat } from "./look/mat";
import { useSoftLook, setBloom } from "./look/post";
import { Move, beatAt, sampleMove, setPose, blendPose } from "./look/dance";
import { MOVES } from "./look/moves";

const FPS = 30;
const L = (o: Partial<Look>): Look => ({ skin: "#f3c9a2", shirt: "#5b8def", pants: "#2c3e70", hair: "#4a2c1a", body: "r15", ...o }); // dancers use the R15 body
type Turn = { look: Look; move: Move; face: Expr; secs: number };
const TURNS: Turn[] = [
  { look: L({ shirt: "#3fbf6a", logo: "star", logoColor: "#ffffff", pants: "#5a2e2a", shoes: "#ff7a2a", hair: "#6a3a1a", hairStyle: "swoop" }), move: MOVES["dino-shuffle"], face: "determined", secs: 16 * 60 / 123 },
  { look: L({ skin: "#f0cfb4", shirt: "#ff9cc0", pants: "#f2dccb", shoes: "#ffffff", hair: "#e6e6ea", hairStyle: "bun", glasses: true, logo: "heart", logoColor: "#3fb8a0" }), move: MOVES["hands-on-knees"], face: "happy", secs: 32 * 60 / 143.6 + 0.6 },
];
const starts = TURNS.reduce<number[]>((a, t, i) => [...a, (a[i] ?? 0) + Math.round(t.secs * FPS)], [0]);
export const DANCE_TOTAL = starts[TURNS.length];

const STAGE = new THREE.Vector3(-100, 0, 0); // in the town-hall square, the hall behind (x -121)

class Director {
  w = new World(); dancers: Char[] = [];
  constructor() {
    const R = this.w.root;
    // stage: a round warm-lit disc with a gold rim
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.3, 64), new THREE.MeshStandardMaterial({ color: "#ffe9a8", roughness: 0.4, emissive: "#ffd56a", emissiveIntensity: 0.35 }));
    disc.position.set(STAGE.x, 0.15, STAGE.z); disc.receiveShadow = true; R.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(3.75, 0.12, 12, 64), mat("#e8b23a", { metal: 0.5, rough: 0.35 })); rim.rotation.x = Math.PI / 2; rim.position.set(STAGE.x, 0.3, STAGE.z); R.add(rim);
    // banner on two poles behind the stage
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), new THREE.MeshStandardMaterial({ map: canvasTex(1024, 160, (g) => {
      g.fillStyle = "#e2453c"; g.fillRect(0, 0, 1024, 160); g.fillStyle = "#ffffff"; g.font = "900 104px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DANCE-OFF!", 512, 84);
      g.strokeStyle = "#ffd23a"; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 144);
    }), roughness: 0.7, side: THREE.DoubleSide }));
    banner.position.set(STAGE.x - 12, 11.2, STAGE.z); banner.rotation.y = Math.PI / 2; R.add(banner);
    for (const z of [-7.2, 7.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12.4, 12), mat("#f4f4f4")); p.position.set(STAGE.x - 12, 6.2, STAGE.z + z); p.castShadow = true; R.add(p); }
    Object.values(this.w.cast).forEach((c) => (c.root.visible = false));
    this.dancers = TURNS.map((t) => { const c = new Char(t.look); c.setFace(t.face); R.add(c.root); return c; });
  }
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, bloom: any) {
    const W = this.w; W.setNight(false); setBloom(bloom, false); (scene.fog as THREE.Fog).color.set("#cfe2f6");
    W.sun.target.position.copy(STAGE); W.sun.position.set(STAGE.x + 50, 70, STAGE.z + 35); W.sun.target.updateMatrixWorld();
    const ti = Math.max(0, starts.findIndex((s, i) => f >= s && f < starts[i + 1]));
    const lf = f - starts[ti], T = TURNS[ti];
    this.dancers.forEach((c, i) => (c.root.visible = i === ti));
    const c = this.dancers[ti], m = T.move, song = m.song!;
    const beat = beatAt(lf, FPS, song.bpm, song.downbeat);
    const into = Math.min(1, lf / 6); // ease in from rest over the first 6 frames
    setPose(c, blendPose({}, sampleMove(m, beat), into), { x: STAGE.x, y: 0.3, z: STAGE.z, ry: Math.PI / 2 });
    c.setFace(T.face, false, lf % 70 > 66);
    // crowd ring behind and beside the stage, bouncing on the beat
    W.extras.forEach((e, i) => {
      const a = -1.1 + (i / (W.extras.length - 1)) * 2.2, r = 15 + (i % 3) * 2.2;
      e.root.visible = true; e.root.position.set(STAGE.x - Math.cos(a) * r, 0, STAGE.z + Math.sin(a) * r * 1.1);
      e.root.rotation.y = Math.atan2(STAGE.x - e.root.position.x, STAGE.z - e.root.position.z);
      const bb = beat + (i % 4) * 0.25, cheer = i % 3 === 0;
      setPose(e, cheer ? { armL: [165, 0, 25], armR: [165, 0, 25], foreL: 20, foreR: 20, dy: Math.abs(Math.sin(bb * Math.PI)) * 0.25 }
        : { dy: -Math.abs(Math.sin(bb * Math.PI)) * 0.08, head: [0, 0, Math.sin(bb * Math.PI) * 6] });
      e.setFace(cheer ? "happy" : "smile");
    });
    // locked medium-full shot, gentle push-in on each bar
    const push = (beat % 4) / 4;
    cam.position.set(STAGE.x + 13.5 - push * 0.5, 4.0, STAGE.z + 0.5); cam.fov = 38; cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix();
    cam.lookAt(STAGE.x, 3.5, STAGE.z);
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

export const DanceTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#cfe7ff" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 36, near: 0.2, far: 3000 }}>
      <Inner />
    </ThreeCanvas>
    {TURNS.map((t, i) => (
      <Sequence key={i} from={starts[i]} durationInFrames={starts[i + 1] - starts[i]}>
        <Audio src={staticFile(`dances/${t.move.song!.file}`)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
