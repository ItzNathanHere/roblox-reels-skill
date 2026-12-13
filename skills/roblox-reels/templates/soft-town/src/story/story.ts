// The story: who is in it, where they stand, what the camera does, all anchored to the voice.
// This is the STARTER: a short sample that shows every part (cast from the kit, the duck mascot, a giant pile, acts,
// title card, number pop, shots cut on words). Rewrite it for each reel; keep the shape.
//
// The voice is the clock: W(line, word) is the frame where that word of story/script.txt starts (from words.json,
// made by scripts/words.py). Every cut, act, card and sound lands on a word, so a new voice take re-times everything.
import * as THREE from "three";
import words from "./words.json";
import meta from "./meta.json";
import { World } from "../look/town";
import { Char } from "../look/char";
import { FX } from "../look/fx";
import { smooth } from "../look/mat";
import { setBloom } from "../look/post";
import { role } from "../look/cast";
import { act } from "../look/acting";
import { makeMascot } from "../look/pets";
import { Pile } from "../look/pile";
import { registerProp } from "../look/registry";

export const FPS = 30;
const byLine: { w: string; s: number }[][] = [];
for (const w of words as { w: string; line: number; s: number }[]) (byLine[w.line] ||= []).push(w);
/** frame where word `i` of script line `l` starts (both from 0) */
export const W = (l: number, i: number) => Math.round(byLine[l][Math.min(i, byLine[l].length - 1)].s * FPS);
/** reel length in frames: voice + tail, written by scripts/mix.py so picture and sound are the same length */
export const TOTAL = (meta as { frames: number }).frames;

/** NEW seed every reel: the house rule is a fresh cast each time (the duck is the only one who comes back) */
export const SEED = 101;

// one shot per phrase, cut 2 frames before the word so the picture changes as the new idea is spoken
const SHOTS: [number, string][] = ([
  [0, "pile-wide"], [W(1, 0) - 2, "pile-cu"], [W(2, 0) - 2, "guy"], [W(2, 4) - 2, "guy-dig"],
  [W(3, 0) - 2, "me"], [W(3, 6) - 2, "duck"], [W(4, 0) - 2, "day1"], [W(5, 0) - 2, "luck"],
] as [number, string][]).sort((a, b) => a[0] - b[0]);
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= f) i++; return i; };
export const shotName = (f: number) => SHOTS[shotAt(f)][1];

/** overlays drawn over the 3D (Reel.tsx): title cards on time jumps, number pops on counts */
export const CARDS: ({ kind: "title"; text: string; from: number; dur?: number } | { kind: "number"; value: number; from: number; dur?: number; y?: number })[] = [
  { kind: "number", value: 10000, from: W(1, 6), dur: 40, y: 0.28 },
  { kind: "title", text: "DAY 1", from: W(4, 0), dur: 34 },
];

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type V = [number, number, number];
const PILE = v(-2, 0, 0);                  // the pile sits on the main street road (parked cars at x -14 and 30)
const FACE_CAM = Math.PI / 2;              // ry that turns a character to face +x (toward the street cameras)

export class Director {
  w = new World(); fx = new FX();
  me: Char; guy: Char; meScale: number; guyScale: number;
  duck = makeMascot(1.1); pile: Pile;
  constructor() {
    const w = this.w, R = w.root;
    Object.values(w.cast).forEach((c) => (c.root.visible = false)); // the template's own people stay out of stories
    const me = role("narrator", SEED), guy = role("builder", SEED);
    this.me = new Char({ ...me.look, held: "spatula" }); this.meScale = me.scale;     // "a spoon": the closest held prop
    this.guy = new Char(guy.look); this.guyScale = guy.scale;
    [this.me, this.guy].forEach((c) => R.add(c.root));
    w.cast = { me: this.me, digger: this.guy };     // named cast: what the shot lint and the turnaround check
    R.add(this.duck.root);
    this.pile = new Pile({ kind: "key", radius: 5, height: 5, count: 3000, seed: SEED });
    this.pile.g.position.copy(PILE); R.add(this.pile.g);
    registerProp(this.pile.g, "sign", "pile of keys", { beat: "line 1: the pile is meant to be enormous" });
    this.fx.sparkles(v(PILE.x, 5, 0), 18, v(6, 3, 6), [0.15, 0.4], SEED); R.add(this.fx.g);
  }
  /** townsfolk digging round the pile (world extras), bent over it */
  diggers(f: number, mood: "dig" | "cheer") {
    this.w.extras.forEach((e, i) => {
      if (i >= 8) { e.root.visible = false; return; }
      const a = (i / 8) * Math.PI * 2 + 0.3, p = v(PILE.x + Math.cos(a) * 6.6, 0, Math.sin(a) * 6.6);
      const ry = Math.atan2(PILE.x - p.x, PILE.z - p.z);
      e.root.visible = true;
      act(e, mood === "cheer" ? "cheer" : i % 2 ? "bow" : "look-around", (f / FPS + i * 0.37) % 2, { x: p.x, y: 0, z: p.z, ry }, { seed: i });
      e.root.scale.setScalar(0.95 + ((i * 37) % 10) / 50);
    });
  }
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, bloom: any) {
    const w = this.w, si = shotAt(f), [a, name] = SHOTS[si], lf = f - a, dur = (SHOTS[si + 1]?.[0] ?? TOTAL) - a;
    const k = smooth(lf / Math.max(1, dur)), t = lf / FPS;
    w.setNight(false); setBloom(bloom, false); (scene.fog as THREE.Fog).color.set("#cfe2f6");
    w.sun.target.position.set(PILE.x, 0, 0); w.sun.position.set(PILE.x + 40, 80, 50); w.sun.target.updateMatrixWorld();
    // every frame starts from nothing shown: a frame must not depend on the one before (renders run in chunks,
    // each in a fresh browser, so anything left visible by an earlier shot would pop at a chunk boundary)
    [this.me.root, this.guy.root, this.duck.root].forEach((o) => (o.visible = false));
    w.extras.forEach((e) => (e.root.visible = false));
    this.pile.setSize(1);
    let p: V = [40, 7, 3], l: V = [PILE.x, 3, 0], fov = 50;
    const meAt = v(7.6, 0, -3.6), guyAt = v(7.2, 0, 3.2), duckAt = v(8.8, 0, -5.2);   // clear of the diggers' ring (radius 6.6)
    const showMe = (name: string, face?: any) => { this.me.root.visible = true; act(this.me, name, t, { x: meAt.x, y: 0, z: meAt.z, ry: FACE_CAM - 0.25 }, { face }); this.me.root.scale.setScalar(this.meScale); };
    const showDuck = (hop = 0) => { this.duck.root.visible = true; this.duck.root.position.copy(duckAt); this.duck.root.rotation.y = FACE_CAM - 0.4; this.duck.update(f / FPS, "happy", hop); };
    switch (name) {
      case "pile-wide": this.diggers(f, "dig"); p = [24 - 4 * k, 8, 3]; l = [PILE.x, 3.5, 0]; fov = 50; break;
      case "pile-cu": this.diggers(f, "dig"); p = [PILE.x - 12 + 1.5 * k, 12.5, 5.5]; l = [PILE.x, 2.5, 0]; fov = 46; break;   // from the far side, above the diggers' heads
      case "guy": case "guy-dig": {
        this.diggers(f, "dig"); this.guy.root.visible = true;
        act(this.guy, name === "guy" ? "hands-on-hips" : "bow", name === "guy" ? t : t % 1.6, { x: guyAt.x, y: 0, z: guyAt.z, ry: FACE_CAM + (name === "guy" ? 0.2 : -1.2) }, { face: "proud" });
        this.guy.root.scale.setScalar(this.guyScale);
        if (name === "guy") { p = [guyAt.x + 10.5 - 0.8 * k, 4.4, guyAt.z + 1]; l = [guyAt.x, 3.6, guyAt.z]; fov = 46; }
        else { p = [guyAt.x + 9, 2.6, guyAt.z + 5 - 0.3 * k]; l = [guyAt.x - 1.5, 2.8, guyAt.z - 0.5]; fov = 50; }   // new angle: no jump cut
        break;
      }
      case "me": showMe("shrug", "neutral"); showDuck(); p = [meAt.x + 9.5 - 0.6 * k, 3.6, meAt.z + 0.4]; l = [meAt.x, 3, meAt.z - 0.6]; fov = 46; break;
      case "duck": showMe("idle", "smile"); showDuck(1); p = [duckAt.x + 6.4, 2.4, duckAt.z - 3.4 + 0.4 * k]; l = [duckAt.x - 1.2, 2.2, duckAt.z + 1.2]; fov = 50; break;
      case "day1": this.diggers(f, "cheer"); showMe("cheer"); showDuck(1); p = [26 + 3 * k, 11, 5]; l = [PILE.x + 3, 3, -1]; fov = 50; break;
      case "luck": showMe("wave", "happy"); showDuck(1); p = [meAt.x + 10 - 0.6 * k, 4.2, meAt.z + 3]; l = [meAt.x - 2, 3.2, meAt.z + 0.5]; fov = 50;   // the pile behind break;
    }
    // long holds get a punch-in every 1.5 s so nothing sits still for more than ~2 s
    if (dur > 75 && Math.floor(lf / 45) % 2 === 1) { fov *= 0.84; l = [l[0], l[1] + 0.3, l[2]]; }
    this.fx.update(f); this.fx.g.visible = name.startsWith("pile");
    cam.position.set(...p); cam.fov = fov; cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(...l);
  }
}
