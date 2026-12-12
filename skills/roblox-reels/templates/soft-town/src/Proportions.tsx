// Proportions check: four stills (frames 0-3) that put the cast against the set at true scale.
//   0 doorway  - a character standing in an open front door, straight on
//   1 porch    - three-quarter view: character, door, ground-floor windows, fence, lamp
//   2 street   - along the sidewalk: people, a car, lamps, fences, houses
//   3 night    - medium close-up in front of a lit house (the shot that shows window scale)
// Render after any change to the set or the cast: `COMP=Proportions node stills.mjs out/prop_ 0,1,2,3 0.5`.
// The console also prints the numeric proportion report (see checkScale in look/town.ts).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import type { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import * as Town from "./look/town";
import { Char } from "./look/char";
import { useSoftLook, setBloom } from "./look/post";

export const PROP_TOTAL = 4;
type V = [number, number, number];

export class Director {
  w = new Town.World();
  constructor() {
    const chk = (Town as any).checkScale;
    if (chk) console.log("PROPORTIONS\n" + chk(this.w).join("\n"));
  }
  open(h: Town.House, a: number) {
    if ((h as any).setOpen) { (h as any).setOpen(a); return; }
    // old town: no hinge, no opening; fake one like the first monster reel did
    if (!h.door.userData.hinged) {
      h.door.userData.hinged = true; h.door.position.x -= 1; h.door.children.forEach((c) => (c.position.x += 1));
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.4), new THREE.MeshBasicMaterial({ color: "#120c18" })); hole.position.set(0, 2.2, 4.58); h.g.add(hole);
    }
    h.door.rotation.y = -a * 1.5;
  }
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, bloom: UnrealBloomPass) {
    const W = this.w, night = f === 3;
    W.setNight(night); (scene.fog as THREE.Fog).color.set(night ? Town.NIGHT.fog : Town.DAY.fog); setBloom(bloom, night);
    const all: Char[] = [...Object.values(W.cast), ...W.extras]; all.forEach((c) => (c.root.visible = false));
    (W as any).crowd?.forEach((c: Char) => (c.root.visible = false));
    const h = W.houses[4]; // north side, x -10, front faces +z
    const L = (x: number, y: number, z: number) => h.g.localToWorld(new THREE.Vector3(x, y, z));
    const zf = (h as any).front ?? 4.56; // local z of the front wall
    const put = (c: Char, p: THREE.Vector3, ry = 0) => { c.root.visible = true; c.root.position.copy(p); c.root.rotation.y = ry; c.setFace("smile"); };
    const C = W.cast;
    let p: V = [0, 5, 10], l: V = [0, 4, 0], fov = 50;
    W.sun.target.position.set(-10, 0, -10); W.sun.position.set(30, 80, 40); W.sun.target.updateMatrixWorld();
    if (f === 0) {
      this.open(h, 1);
      put(C.hero, L(0, 0.5, zf - 0.3)); // on the threshold
      put(C.grandma, L(-4.8, 0, zf + 3.6), 0.3);
      const a = L(0.6, 4.6, zf + 17), b = L(0, 4.4, zf); p = [a.x, a.y, a.z]; l = [b.x, b.y, b.z]; fov = 50;
    } else if (f === 1) {
      this.open(h, 0.35);
      put(C.hero, L(2.6, 0.08, zf + 2.4), 0.4); put(C.milo, L(-3.6, 0, zf + 6.6), 0.6);
      const a = L(9, 3.6, zf + 13), b = L(-1, 4.6, zf + 1); p = [a.x, a.y, a.z]; l = [b.x, b.y, b.z]; fov = 50;
    } else if (f === 2) {
      this.open(h, 0);
      put(C.baker, new THREE.Vector3(-16, 0.3, -7.6), -Math.PI / 2 + 0.3); put(C.mailman, new THREE.Vector3(-6, 0.3, -7.2), -Math.PI / 2);
      put(C.hero, new THREE.Vector3(-1, 0.3, -8.0), -Math.PI / 2 - 0.4);
      p = [-34, 5.2, -2.0]; l = [0, 5.0, -9.5]; fov = 52;
    } else {
      this.open(h, 0);
      const hp = L(3.6, 0.08, zf + 2.6); put(C.hero, hp, 0.1); C.hero.setFace("worried");
      const a = L(5.6, 4.9, zf + 10.4), b = L(3.6, 4.4, zf + 1.6); p = [a.x, a.y, a.z]; l = [b.x, b.y, b.z]; fov = 48;
    }
    cam.position.set(...p); cam.fov = fov; cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(...l);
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

export const Proportions: React.FC = () => (
  <AbsoluteFill style={{ background: Town.DAY.hor }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.2, far: 3000 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
