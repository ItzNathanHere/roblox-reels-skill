// Example dance-mode reel: "In this town, once a year, a giant makes everyone dance." Cut to the voice timeline
// (story/voice/timeline.json from scripts/dance_voice.py): narration shots are anchored to words with W(line, word),
// dance shots run for the dance segments, where the person swaps to their R15 dance body and their move plays.
import * as THREE from "three";
import words from "./words.json";
import timeline from "./timeline.json";
import { World } from "../look/town";
import { Char, Look, Expr } from "../look/char";
import { FX } from "../look/fx";
import { smooth } from "../look/mat";
import { setBloom } from "../look/post";
import { Pose, setPose, beatAt } from "../look/dance";
import { MOVES } from "../look/moves";
import { makeStage, Dancer, Timeline, Segment } from "../look/stage";
import * as P from "./props";

export const FPS = 30;
const TL = timeline as Timeline;
const byLine: { w: string; s: number }[][] = [];
for (const w of words as { w: string; line: number; s: number }[]) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][Math.min(i, byLine[l].length - 1)].s * FPS);
const DS = TL.segments.filter((s) => s.kind === "dance") as Extract<Segment, { kind: "dance" }>[];
const T = (s: number) => Math.round(s * FPS);
export const TOTAL = T(TL.total + 1.2);

const SHOTS: [number, string][] = ([
  [0, "arrive"], [W(0, 14) - 2, "crowd-up"],
  [T(DS[0].s) - 10, "giant-dance"], [T((DS[0].s + DS[0].e) / 2), "giant-dance2"],
  [W(1, 0) - 2, "crown"], [W(2, 0) - 2, "gnome-poof"], [W(3, 0) - 2, "flowerbed"],
  [W(4, 0) - 2, "cop-walk"], [W(5, 0) - 2, "cop-cu"], [T(DS[1].s) - 8, "dance"],
  [W(6, 0) - 2, "giant-lean"], [W(6, 12) - 2, "cop-crown"], [W(7, 0) - 2, "cop-cry"],
  [W(8, 0) - 2, "gran-walk"], [W(9, 0) - 2, "cane-throw"], [T(DS[2].s) - 8, "dance"],
  [W(10, 0) - 2, "gran-crown"], [W(10, 2) - 2, "giant-clap"], [W(10, 6) - 2, "knock"],
  [W(11, 0) - 2, "bro-walk"], [T(DS[3].s) - 8, "dance"],
  [W(12, 0) - 2, "bro-crown"], [W(12, 1) - 2, "hold-crown"],
  [W(13, 0) - 2, "my-turn"], [W(14, 0) - 2, "me-cu"], [T(DS[4].s) - 8, "dance"],
  [W(15, 0) - 2, "silence"], [W(15, 3) - 2, "giant-point"], [W(16, 0) - 2, "eyes-closed"], [W(17, 0) - 2, "nothing"],
  [W(18, 0) - 2, "eyes-open"], [W(18, 5) - 2, "giant-bad"],
  [W(19, 0) - 2, "cheer"], [W(20, 0) - 2, "giant-cu"], [W(21, 0) - 2, "crown-me"], [W(22, 0) - 2, "teacher"],
] as [number, string][]).sort((a, b) => a[0] - b[0]);
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= f) i++; return i; };

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type V = [number, number, number];
const STAGE = v(-100, 0, 0), TOP = 0.3;   // stage in the town-hall square, audience toward +x
const G = v(-68, 0, 0), GS = 5.5;         // the giant stands in the square facing the stage; 5.5x a person (29 units)
const L = (o: Partial<Look>): Look => ({ skin: "#f3c9a2", shirt: "#5b8def", pants: "#2c3e70", hair: "#4a2c1a", ...o });

export class Director {
  w = new World(); fx = new FX();
  giant: Dancer; cop: Dancer; gran: Dancer; bro: Dancer; me: Dancer; kids: Dancer[] = [];
  people: Record<string, Dancer>;
  crowns: Record<string, THREE.Group> = {}; heldCrown = P.makeCrown(); flyCrown = P.makeCrown(); bigCrown = P.makeCrown();
  cane = P.makeCane(); gnome = P.makeGnome(); bedGnomes: THREE.Group[] = []; bed = P.makeFlowerBed(5.6, 2.2); poof: P.Poof;
  bedAt = v(0, 0, 0); bedOut = 1; victim: Char;
  constructor() {
    const w = this.w, R = w.root;
    Object.values(w.cast).forEach((c) => (c.root.visible = false));
    makeStage(R, STAGE, Math.PI / 2, "DANCE-OFF!");
    this.giant = new Dancer(R, L({ skin: "#c9a98a", shirt: "#6f8f4a", logo: "star", logoColor: "#ffd23a", pants: "#5a4a3a", shoes: "#4a3a2a", hair: "#ececec", hairStyle: "spiky" }), GS);
    this.cop = new Dancer(R, L({ skin: "#e8b48f", shirt: "#26355e", pants: "#1e2a48", hair: "#151515", hairStyle: "cap", cap: "#26355e", glasses: true }));
    this.gran = new Dancer(R, L({ skin: "#f0cfb4", shirt: "#ff9cc0", logo: "heart", logoColor: "#3fb8a0", pants: "#f2dccb", shoes: "#ffffff", hair: "#e6e6ea", hairStyle: "bun", glasses: true }));
    this.bro = new Dancer(R, L({ skin: "#c98b5e", shirt: "#3fbf6a", logo: "star", logoColor: "#ffffff", pants: "#5a2e2a", shoes: "#ff7a2a", hair: "#1c1410", hairStyle: "swoop" }), 0.72);
    this.me = new Dancer(R, L({ skin: "#f3c9a2", shirt: "#ff9f43", logo: "bolt", logoColor: "#ffffff", pants: "#2a3352", hair: "#6a3a1a", hairStyle: "bob" }));
    const kl: Partial<Look>[] = [{ shirt: "#8fd3ff", hairStyle: "spiky" }, { shirt: "#ff6f61", hairStyle: "bun", skin: "#8d5a3b" }, { shirt: "#ffd447", hairStyle: "swoop", skin: "#e8b48f" }, { shirt: "#b49cff", hairStyle: "bob", skin: "#c98b5e" }];
    this.kids = kl.map((o) => new Dancer(R, L({ hair: "#2a1a10", ...o }), 0.72));
    this.people = { giant: this.giant, cop: this.cop, grandma: this.gran, brother: this.bro, me: this.me };
    // crowns: one per winner, on the head of both bodies (the R6 and R15 heads are separate objects)
    for (const k of ["cop", "grandma", "brother", "me"]) {
      const d = this.people[k]; const a = P.makeCrown(), b = P.makeCrown();
      a.position.y = 1.42; b.position.y = 1.42; d.story.head.add(a); d.dance.head.add(b);
      this.crowns[k] = new THREE.Group(); this.crowns[k].userData.pair = [a, b];
    }
    for (const c of [this.giant.story, this.giant.dance]) { const k = P.makeCrown(); k.position.y = 1.42; c.head.add(k); c.root.userData.crown = k; }
    [this.heldCrown, this.flyCrown, this.cane, this.gnome, this.bed].forEach((o) => R.add(o));
    // flower bed of gnomes in front of the first house on the street
    const h = w.houses[0], side = Math.sign(h.doorWorld.z) || 1; this.bedOut = side;
    this.bedAt = v(h.doorWorld.x + 4.3, 0, side * 8.3); this.bed.position.copy(this.bedAt);
    const coats = ["#3a6fd8", "#3fbf6a", "#b49cff", "#ff8a3a", "#ffd447", "#ff6f91"];
    for (let i = 0; i < 5; i++) { const g = P.makeGnome(coats[i]); g.position.set(this.bedAt.x - 2.1 + i * 1.05, 0.35, this.bedAt.z + (i % 2 ? 0.4 : -0.4)); g.rotation.y = side > 0 ? Math.PI : 0; R.add(g); this.bedGnomes.push(g); }
    this.poof = new P.Poof(R);
    this.victim = w.extras[0];
    this.fx.sparkles(v(STAGE.x, 4, 0), 30, v(8, 6, 8), [0.15, 0.45], 9);
    R.add(this.fx.g);
  }
  crown(k: string, on: boolean, pop = 1) { (this.crowns[k].userData.pair as THREE.Group[]).forEach((c) => { c.visible = on; c.scale.setScalar(pop); }); }
  walkPose(t: number, amp = 1): Pose { const a = Math.sin(t * 0.32) * 30 * amp; return { legL: [a, 0, 0], legR: [-a, 0, 0], armL: [-a * 0.8, 0, 6], armR: [a * 0.8, 0, 6], dy: Math.abs(Math.cos(t * 0.32)) * 0.1 * amp }; }
  pose(c: Char, p: Pose, at: THREE.Vector3, ry: number, scale = 1) { setPose(c, p, { x: at.x, y: at.y, z: at.z, ry }); c.root.scale.setScalar(scale); }
  /** the crowd: a ring of townsfolk on the audience side of the stage, all looking at `look` */
  crowd(f: number, look: THREE.Vector3, mode: "watch" | "cheer" | "worried" | "frozen", beat = f / 15) {
    this.w.extras.forEach((e, i) => {
      if (e === this.victim && f < W(4, 0)) { e.root.visible = false; return; }
      // two wings either side of the stage-to-giant line, leaving the camera corridor (|z| < 8) clear
      const side = i % 2 ? 1 : -1, j = Math.floor(i / 2);
      // (the back row on the -z side moves west, clear of the square's fountain at x -89, z -15)
      const p = j >= 5 && side < 0 ? v(STAGE.x - 8 + (j % 5) * 3.2, 0, -12.4) : v(STAGE.x - 3 + (j % 5) * 4.4 + (j >= 5 ? 2.2 : 0), 0, side * (9.6 + (j >= 5 ? 2.8 : 0)));
      const ry = Math.atan2(look.x - p.x, look.z - p.z), up = look.y > 12 ? -22 : 0, bb = beat + (i % 4) * 0.25;
      const pp: Pose = mode === "cheer" ? { armL: [165, 0, -20], armR: [165, 0, -20], foreL: 15, foreR: 15, dy: Math.abs(Math.sin(bb * Math.PI)) * 0.25, head: [up, 0, 0] }
        : mode === "watch" ? (i % 3 === 0 ? { armL: [165, 0, -15], armR: [165, 0, -15], dy: Math.abs(Math.sin(bb * Math.PI)) * 0.2, head: [up, 0, 0] } : { dy: -Math.abs(Math.sin(bb * Math.PI)) * 0.08, head: [up, 0, Math.sin(bb * Math.PI) * 6] })
        : mode === "worried" ? { head: [up, 0, Math.sin(f * 0.05 + i) * 4], armL: [30, -90, -20], armR: [30, -90, -20], foreL: 60, foreR: 60 } : { head: [up, 0, 0] };
      e.root.visible = true; this.pose(e, pp, p, ry, 0.95 + ((i * 37) % 10) / 50);
      e.setFace(mode === "cheer" || mode === "watch" ? (i % 2 ? "happy" : "smile") : mode === "worried" ? "worried" : "shocked", false, (f + i * 13) % 80 < 3);
    });
  }
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, bloom: any) {
    const w = this.w, t = f / FPS, si = shotAt(f), [a, name] = SHOTS[si], lf = f - a, dur = (SHOTS[si + 1]?.[0] ?? TOTAL) - a, k = smooth(lf / Math.max(1, dur));
    w.setNight(false); setBloom(bloom, false); (scene.fog as THREE.Fog).color.set("#cfe2f6");
    w.sun.target.position.set(-85, 0, 0); w.sun.position.set(-35, 80, 45); w.sun.target.updateMatrixWorld();
    Object.values(this.people).forEach((d) => d.hide()); this.kids.forEach((d) => d.hide());
    [this.heldCrown, this.flyCrown, this.cane, this.gnome].forEach((o) => (o.visible = false));
    w.extras.forEach((e) => { e.root.visible = false; e.root.rotation.set(0, 0, 0); });
    // who has a crown by now
    this.crown("cop", f >= W(6, 16)); this.crown("grandma", f >= W(10, 0)); this.crown("brother", f >= W(12, 0) && f < W(12, 1) - 2); this.crown("me", f >= W(21, 7));
    const gotGiantCrown = f < W(21, 0);
    [this.giant.story, this.giant.dance].forEach((c) => (c.root.userData.crown.visible = gotGiantCrown));
    const S = (y = TOP) => v(STAGE.x, y, STAGE.z), AUD = Math.PI / 2; // facing the audience (+x)
    const seg = DS.find((d) => t >= d.s - 0.6 && t < d.e + 0.5);
    const beat = seg ? beatAt((t - seg.s) * FPS, FPS, seg.bpm, 0) : t * 2;
    let p: V = [STAGE.x + 13.5, 4, 0.5], l: V = [STAGE.x, 3.5, 0], fov = 38;
    const giantStand = (pp: Pose = {}, face: Expr = "smirk") => { const c = this.giant.at(G, -AUD, face); this.pose(c, pp, G, -AUD, GS); return c; };
    const dance = (d: Dancer, move: string, at: THREE.Vector3, ry: number, face: Expr, loop = 0) => {
      const sg = DS.find((x) => x.move === move && this.people[x.who] === d) ?? DS[0];
      let sec = t - sg.s; if (loop > 0 && sec > loop) sec %= loop;
      return d.dancing(MOVES[move], Math.max(0, sec), sg.bpm, at, ry, face, (f % 70) > 66);
    };
    switch (name) {
      case "arrive": {
        const x = 40 - 95 * smooth(f / (W(0, 14) - 2)), c = this.giant.at(v(x, 0, 0), -AUD, "smirk"); this.pose(c, this.walkPose(f * 0.6, 0.8), v(x, 0, 0), -AUD, GS);
        this.crowd(f, v(x, 20, 0), "worried");
        p = [-108, 5, 3]; l = [-30, 14, 0]; fov = 50; break;
      }
      case "crowd-up": giantStand(); this.crowd(f, v(G.x, 22, 0), "worried"); p = [-79 - k * 1.5, 3, 2.5]; l = [-93, 4.6, 9.6]; fov = 48; break;
      case "giant-dance": case "giant-dance2": case "giant-bad": {
        const mv = name === "giant-bad" ? "bad-dance" : "robot-stomp";
        dance(this.giant, mv, G, -AUD, name === "giant-bad" ? "happy" : "determined"); this.crowd(f, v(G.x, 20, 0), "watch", beat);
        if (name === "giant-dance2") { p = [-99, 9, -28]; l = [-68, 13, 0]; fov = 60; } else { p = [-108, 2.6, 4.5 - k]; l = [-68, 13, 0]; fov = 56; }
        break;
      }
      case "crown": {
        this.flyCrown.visible = true; this.flyCrown.position.set(STAGE.x, 3.2 + Math.sin(f * 0.1) * 0.15, 0); this.flyCrown.rotation.y = f * 0.05; this.flyCrown.scale.setScalar(1.6);
        this.crowd(f, S(3), "watch"); p = [STAGE.x + 8.5 - k, 4, 0.8]; l = [STAGE.x, 3.2, 0]; fov = 34; break;
      }
      case "gnome-poof": {
        const at = W(2, 8), e = this.victim;
        if (f < at + 3) { e.root.visible = true; this.pose(e, { armL: [30, 0, 40], armR: [30, 0, 40], foreL: 40, foreR: 40 }, S(), AUD); e.setFace(f > at - 20 ? "shocked" : "worried"); }
        else { this.gnome.visible = true; this.gnome.position.copy(S()); this.gnome.rotation.y = AUD; this.gnome.scale.setScalar(Math.min(1, (f - at) / 5) * 1.1); }
        this.poof.update(f, at, S(2.4), 1.3);
        p = [STAGE.x + 11, 3.6, 0.8]; l = [STAGE.x, 2.4, 0]; fov = 40; break;
      }
      case "flowerbed": {
        const b = this.bedAt, o = this.bedOut;
        this.bedGnomes.forEach((g, i) => { g.rotation.z = Math.sin(f * 0.15 + i) * 0.04; });
        p = [b.x + 1.2 - k * 1.5, 2.4, b.z - o * 7.5]; l = [b.x, 1.3, b.z]; fov = 38; break;
      }
      case "cop-walk": case "gran-walk": case "bro-walk": case "my-turn": {
        const d = name === "cop-walk" ? this.cop : name === "gran-walk" ? this.gran : name === "bro-walk" ? this.bro : this.me;
        const sc = d.scale, wk = Math.min(1, lf / Math.max(1, dur * 0.7)), z = 3.2 * (1 - smooth(wk)), at = v(STAGE.x, TOP, z);
        const c = d.at(at, wk < 1 ? Math.PI : AUD, name === "cop-walk" ? "determined" : name === "gran-walk" ? "smile" : name === "bro-walk" ? "determined" : "worried");
        const base = wk < 1 ? this.walkPose(f, 0.8) : {};
        const extra: Pose = name === "gran-walk" ? { chest: [15, 0, 0], armL: [40, 0, 6] } : {};
        this.pose(c, { ...base, ...extra }, at, wk < 1 ? Math.PI : AUD, sc);
        if (name === "gran-walk") { this.cane.visible = true; c.root.updateMatrixWorld(true); this.cane.position.copy(c.armL.localToWorld(v(0, -1.9, 0.3))); this.cane.quaternion.copy(c.armL.getWorldQuaternion(new THREE.Quaternion())); }
        this.crowd(f, S(3), "watch");
        p = [STAGE.x + 15 * (0.75 + 0.25 * sc), 4.2 * sc, 1.6]; l = [STAGE.x, 3 * sc, 1.4]; fov = 42; break;
      }
      case "cop-cu": case "cop-cry": case "me-cu": case "eyes-closed": case "eyes-open": {
        const d = name.startsWith("cop") ? this.cop : this.me;
        const face: Expr = name === "cop-cu" ? "determined" : name === "cop-cry" ? "sad" : name === "me-cu" ? "worried" : name === "eyes-closed" ? "worried" : "shocked";
        const c = d.at(S(), AUD); c.setFace(face, false, name === "eyes-closed" || (name === "eyes-open" && lf < 8));
        this.pose(c, name === "me-cu" ? { armL: [20, 0, 30], armR: [20, 0, 30], foreL: 60, foreR: 60, head: [0, 0, 6] } : { head: [name === "cop-cry" ? 8 : 0, 0, 0] }, S(), AUD);
        this.crowd(f, S(3), name === "eyes-closed" || name === "eyes-open" ? "frozen" : "watch");
        p = name === "cop-cry" ? [STAGE.x + 7.5, 4.8, 6.5] : [STAGE.x + 10 - k * 0.6, 4.6, 0.4]; l = [STAGE.x, 4.2, 0]; fov = 30; break;
      }
      case "dance": {
        const sg = seg ?? DS[0], d = this.people[sg.who], sc = d.scale;
        const face: Expr = sg.who === "cop" ? "determined" : sg.who === "me" ? "worried" : sg.who === "brother" ? "determined" : "happy";
        if (sg.who === "grandma" && t < sg.s) { /* the cane is already in the crowd */ }
        d.dancing(MOVES[sg.move], Math.max(0, t - sg.s), sg.bpm, S(), AUD, face, (f % 70) > 66);
        this.crowd(f, S(3), sg.who === "me" ? "frozen" : "watch", beat);
        const push = (beat % 4) / 4;
        p = [STAGE.x + (13.5 - push * 0.5) * (0.6 + 0.4 * sc), 4.0 * (0.55 + 0.45 * sc), 0.5]; l = [STAGE.x, 3.5 * (0.55 + 0.45 * sc), 0]; fov = 38; break;
      }
      case "giant-lean": {
        giantStand({ chest: [28 * k, 0, 0], head: [22 * k, 0, 0], armL: [10, 0, 10], armR: [10, 0, 10] }, "neutral");
        const c = this.cop.at(S(), AUD, "determined"); this.pose(c, { head: [-20, 0, 0] }, S(), AUD);
        this.crowd(f, v(G.x, 20, 0), "frozen");
        p = [STAGE.x - 5, 3.6, -2.6]; l = [G.x, 18 - 2 * k, 0]; fov = 56; break;
      }
      case "cop-crown": case "gran-crown": case "bro-crown": {
        const key = name === "cop-crown" ? "cop" : name === "gran-crown" ? "grandma" : "brother", d = this.people[key], sc = d.scale;
        const at = name === "cop-crown" ? W(6, 16) : name === "gran-crown" ? W(10, 0) : W(12, 0);
        const c = d.at(S(), AUD, f >= at ? (key === "cop" ? "shocked" : "proud") : "neutral"); this.pose(c, f >= at ? { armL: [20, 0, 25], armR: [20, 0, 25] } : {}, S(), AUD, sc);
        const pop = f < at ? 0 : Math.min(1.25, (f - at) / 4) - Math.max(0, (f - at - 5) / 20) * 0.25; this.crown(key, f >= at, Math.max(0.01, Math.min(1.25, pop)));
        this.crowd(f, S(3), f >= at ? "cheer" : "frozen", f / 10);
        p = [STAGE.x + 9 * (0.6 + 0.4 * sc), 4.4 * sc + 0.2, 0.6]; l = [STAGE.x, 4.1 * sc + 0.2, 0]; fov = 38; break;
      }
      case "cane-throw": {
        const c = this.gran.at(S(), AUD, "smirk"), q = smooth(Math.min(1, lf / 10));
        this.pose(c, { armR: [40 + 120 * q, 0, 10], chest: [10 - 20 * q, 0, 0] }, S(), AUD);
        this.cane.visible = true; const u = Math.min(1, Math.max(0, (lf - 8) / 22));
        this.cane.position.set(STAGE.x + 1 + u * 7, 6 + Math.sin(u * Math.PI) * 6 - u * 3, 0.5 + u * 9); this.cane.rotation.set(u * 9, 0, u * 6);
        this.crowd(f, S(3), lf > 22 ? "cheer" : "watch", f / 10);
        p = [STAGE.x + 19, 6, -1]; l = [STAGE.x + 1.2, 4, 3]; fov = 50; break;
      }
      case "giant-clap": {
        const cl = Math.abs(Math.sin(lf * 0.25)); giantStand({ armL: [80, 0, -2 + cl * 25], armR: [80, 0, -2 + cl * 25], foreL: 20, foreR: 20 }, "happy");
        this.crowd(f, v(G.x, 20, 0), "cheer", f / 10); p = [STAGE.x + 2, 5.5, 0.5]; l = [G.x, 15, 0]; fov = 54; break;
      }
      case "knock": {
        giantStand({ armL: [80, 0, 4], armR: [80, 0, 4], foreL: 20, foreR: 20 }, "shocked");
        this.crowd(f, v(G.x, 20, 0), "frozen");
        [1, 2, 3].forEach((n, i) => { const e = w.extras[n]; const at = v(G.x - 9 - i * 1.6, 0, -4 + i * 3.5); e.root.visible = true;
          const fall = smooth(Math.min(1, Math.max(0, (lf - 4 - i * 3) / 9))); this.pose(e, { armL: [150 * fall, 0, 30], armR: [150 * fall, 0, 30] }, at, -AUD);
          e.root.rotation.z = 0; e.root.rotateX(-fall * 1.45); e.setFace("shocked"); });
        p = [G.x - 4, 4.5, 19]; l = [G.x - 7, 6, 0]; fov = 52; break;
      }
      case "hold-crown": {
        dance(this.bro, "dino-shuffle", v(STAGE.x, TOP, -1.3), AUD, "happy", 16 * 60 / 123);
        const c = this.me.at(v(STAGE.x + 0.6, TOP, 2.2), AUD - 0.3, "neutral"); this.pose(c, { armR: [55, 0, 6] }, v(STAGE.x + 0.6, TOP, 2.2), AUD - 0.3);
        c.root.updateMatrixWorld(true); this.heldCrown.visible = true; this.heldCrown.position.copy(c.armR.localToWorld(v(0, -2.1, 0.25))); this.heldCrown.rotation.set(0.3, 0, 0);
        this.crowd(f, S(3), "watch", beat);
        p = [STAGE.x + 11, 3.6, 1.2]; l = [STAGE.x, 2.9, 1.1]; fov = 40; break;
      }
      case "silence": { const c = this.me.at(S(), AUD, "worried"); this.pose(c, { armL: [10, 0, 20], armR: [10, 0, 20] }, S(), AUD); this.crowd(f, S(3), "frozen"); giantStand({}, "neutral"); p = [STAGE.x + 22, 6.5, 2]; l = [STAGE.x, 3, 0]; fov = 44; break; }
      case "giant-point": {
        giantStand({ armR: [55 + 10 * k, 0, 4], chest: [14, 0, 0], head: [18, 0, 0] }, "neutral");
        const c = this.me.at(S(), AUD, "scared"); this.pose(c, { head: [-25, 0, 0] }, S(), AUD); this.crowd(f, v(G.x, 20, 0), "frozen");
        p = [STAGE.x - 4.5, 3.2, -2.8]; l = [G.x, 15, 0]; fov = 54; break;
      }
      case "nothing": { const c = this.me.at(S(), AUD, "worried"); c.setFace("worried", false, true); this.crowd(f, S(3), "frozen"); giantStand({}, "neutral"); p = [STAGE.x + 16, 5, 1.5]; l = [STAGE.x, 3, 0]; fov = 42; break; }
      case "cheer": {
        dance(this.giant, "bad-dance", G, -AUD, "happy", 12 * 60 / 129.2); this.crowd(f, v(G.x, 20, 0), "cheer", f / 9);
        p = [STAGE.x - 4, 10, -18]; l = [G.x, 14, 0]; fov = 60; break;
      }
      case "giant-cu": giantStand({ head: [10, 0, Math.sin(f * 0.1) * 5], chest: [6, 0, 0] }, "proud"); this.crowd(f, v(G.x, 20, 0), "cheer", f / 9); p = [G.x - 30, 24, 5]; l = [G.x, 25, 0]; fov = 38; break;
      case "crown-me": {
        giantStand({ chest: [25, 0, 0], head: [20, 0, 0], armR: [70, 0, 0] }, "proud");
        const c = this.me.at(S(), AUD, "shocked"); this.pose(c, { head: [-28, 0, 0] }, S(), AUD);
        const land = W(21, 7), u = smooth(Math.min(1, lf / Math.max(1, land - a)));
        if (f < land) { this.flyCrown.visible = true; this.flyCrown.scale.setScalar(1); this.flyCrown.rotation.set(0, f * 0.04, 0);
          this.flyCrown.position.set(STAGE.x, TOP + 5.45 + 14 * (1 - u), 0); }
        this.crowd(f, S(3), f >= land ? "cheer" : "frozen", f / 9);
        p = [STAGE.x + 9, 4, 1]; l = [STAGE.x, 4.8, 0]; fov = 52; break;
      }
      case "teacher": {
        dance(this.me, "bad-dance", S(), AUD, "proud", 12 * 60 / 129.2);
        this.kids.forEach((d, i) => { const at = v(STAGE.x + 5.5 + Math.floor(i / 2) * 2.2, 0, i % 2 ? 1.5 : -1.5); d.dancing(MOVES["bad-dance"], (t - W(22, 0) / FPS + i * 0.08) % (12 * 60 / 129.2), 129.2, at, -AUD, i % 2 ? "happy" : "determined"); });
        p = [STAGE.x + 19, 7, 1]; l = [STAGE.x + 2, 3, 0]; fov = 44; break;
      }
    }
    // pace: the format cuts about every 1-2 s, so long narration shots alternate with a punch-in every 1.5 s
    // (locked shots stay locked during dances)
    if (!["dance", "giant-dance", "giant-dance2", "giant-bad"].includes(name) && dur > 60 && Math.floor(lf / 45) % 2 === 1) { fov *= 0.8; l = [l[0], l[1] + 0.5, l[2]]; }
    this.fx.update(f); this.fx.g.visible = name.includes("crown");
    cam.position.set(...p); cam.fov = fov; cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(...l);
  }
}
