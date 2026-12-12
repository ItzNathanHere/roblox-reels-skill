// Dance mode set pieces: the spotlit dance stage, the dancer pair (R6 story body + R15 dance body of one person),
// and the timeline a dance reel is cut to (story/voice/timeline.json from scripts/dance_voice.py).
import * as THREE from "three";
import { Char, Look, Expr } from "./char";
import { canvasTex, mat } from "./mat";
import { Move, beatAt, blendPose, sampleMove, setPose } from "./dance";

/** A round warm-lit stage with a gold rim and a banner on two poles behind it. `facing` = the direction the audience
 *  (and the camera) is, as a y-rotation: 0 faces +z, PI/2 faces +x. Returns the group (stage top at y 0.3). */
export const makeStage = (root: THREE.Object3D, at: THREE.Vector3, facing: number, banner = "DANCE-OFF!") => {
  const g = new THREE.Group(); g.position.copy(at); g.rotation.y = facing; root.add(g);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.3, 64), new THREE.MeshStandardMaterial({ color: "#ffe9a8", roughness: 0.4, emissive: "#ffd56a", emissiveIntensity: 0.35 }));
  disc.position.y = 0.15; disc.receiveShadow = true; g.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.75, 0.12, 12, 64), mat("#e8b23a", { metal: 0.5, rough: 0.35 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.3; g.add(rim);
  const tex = canvasTex(1024, 160, (c) => {
    c.fillStyle = "#e2453c"; c.fillRect(0, 0, 1024, 160); c.fillStyle = "#ffffff"; c.font = "900 104px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(banner, 512, 84);
    c.strokeStyle = "#ffd23a"; c.lineWidth = 10; c.strokeRect(8, 8, 1008, 144);
  });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide }));
  b.position.set(0, 11.2, -12); g.add(b);
  for (const x of [-7.2, 7.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12.4, 12), mat("#f4f4f4")); p.position.set(x, 6.2, -12); p.castShadow = true; g.add(p); }
  return g;
};

/** One person in a dance reel: the R6 body for story shots and an R15 copy (look/char.ts body "r15") for dances. */
export class Dancer {
  story: Char; dance: Char; scale: number;
  constructor(root: THREE.Object3D, look: Look, scale = 1) {
    this.story = new Char({ ...look, body: "r6" }); this.dance = new Char({ ...look, body: "r15" }); this.scale = scale;
    [this.story, this.dance].forEach((c) => { c.root.scale.setScalar(scale); root.add(c.root); c.root.visible = false; });
  }
  hide() { this.story.root.visible = this.dance.root.visible = false; }
  /** show the story body (R6) at p facing ry; returns it for posing */
  at(p: THREE.Vector3 | [number, number, number], ry = 0, face?: Expr) {
    this.dance.root.visible = false; const c = this.story; c.root.visible = true;
    if (Array.isArray(p)) c.root.position.set(...p); else c.root.position.copy(p); c.root.rotation.set(0, ry, 0);
    if (face) c.setFace(face); return c;
  }
  /** show the dance body doing `move` at `sec` seconds into the dance (beat 0 = sec 0), standing at p facing ry */
  dancing(move: Move, sec: number, bpm: number, p: THREE.Vector3, ry: number, face?: Expr, blink = false) {
    this.story.root.visible = false; const c = this.dance; c.root.visible = true;
    const beat = beatAt(sec * 30, 30, bpm, 0), into = Math.min(1, sec / 0.2);
    setPose(c, blendPose({}, sampleMove(move, beat), into), { x: p.x, y: p.y, z: p.z, ry });
    c.root.scale.setScalar(this.scale); // setPose places the root; keep the person's size
    if (face) c.setFace(face, false, blink); return c;
  }
}

export type Segment = { kind: "say"; line: number; s: number; e: number } | { kind: "dance"; who: string; move: string; beats: number; bpm: number; s: number; e: number };
export type Timeline = { total: number; segments: Segment[] };
/** the dance segment playing at time t (seconds), with seconds into it, or null during narration */
export const danceAt = (tl: Timeline, t: number) => {
  for (const s of tl.segments) if (s.kind === "dance" && t >= s.s - 0.35 && t < s.e + 0.45) return { seg: s, sec: Math.max(0, t - s.s) };
  return null;
};
