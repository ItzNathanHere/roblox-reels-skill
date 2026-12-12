// Turnaround sheet: one frame per character (and one per monster form). Top row: the whole body at 0, 45, 90, 135 and
// 180 degrees. Middle: ten expressions. Bottom: the face at -60 to 60 degrees, where a badly fitted face shows first.
// The console prints checkCharSheet()'s report (face on the head surface, eyes visible, nothing floating).
//   COMP=Turnaround node stills.mjs out/turn_ 0,1,2,3,4,5,6,7 0.5
// A story makes its own with makeTurnaround(() => ({ name: char, ... })) using its own cast.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Char, Expr } from "./look/char";
import { World } from "./look/town";
import { useSoftLook } from "./look/post";
import { checkCharSheet } from "./look/qa";

const EXPR: Expr[] = ["smile", "happy", "talk", "worried", "shocked", "determined", "sad", "smirk", "proud", "scared"];
type Entry = { name: string; char: Char; monster: boolean };

export const entriesOf = (cast: Record<string, Char>): Entry[] => {
  const out: Entry[] = [];
  for (const [name, char] of Object.entries(cast)) { out.push({ name, char, monster: false }); if (char.look.fur) out.push({ name, char, monster: true }); }
  return out;
};

class Sheet {
  g = new THREE.Group(); copies: Char[] = [];
  constructor(e: Entry) {
    const mk = (x: number, y: number, ry: number, s: number, face: Expr, headOnly: boolean) => {
      const c = new Char(e.char.look); if (e.monster) c.setMonster(true);
      c.setFace(e.monster ? (face === "shocked" ? "monsterRoar" : "monster") : face);
      c.root.scale.setScalar(s); c.root.rotation.y = ry;
      if (headOnly) { c.hips.children.forEach((o) => { if (o !== c.head) o.visible = false; }); c.root.position.set(x, y - 4.68 * s, 0); }
      else c.root.position.set(x, y, 0);
      this.g.add(c.root); this.copies.push(c);
    };
    [0, 45, 90, 135, 180].forEach((d, i) => mk(-10.8 + i * 5.4, 33, (d * Math.PI) / 180, 1.3, "smile", false));
    EXPR.forEach((x, i) => mk(-10.8 + (i % 5) * 5.4, i < 5 ? 26 : 19, 0, 2.2, x, true));
    [-60, -30, 0, 30, 60].forEach((d, i) => mk(-10.8 + i * 5.4, 8.5, (d * Math.PI) / 180, 2.2, "smile", true));
  }
}

export const makeTurnaround = (getCast: () => Record<string, Char>) => {
  let cache: Entry[] | null = null;
  const entries = () => (cache ??= entriesOf(getCast()));
  const Inner: React.FC<{ e: Entry }> = ({ e }) => {
    const { camera, scene } = useThree();
    useSoftLook();
    const sheet = useMemo(() => new Sheet(e), [e]);
    const lights = useMemo(() => {
      const g = new THREE.Group();
      g.add(new THREE.HemisphereLight("#eef6ff", "#b9c4a8", 1.4));
      const d = new THREE.DirectionalLight("#fff4e0", 2.2); d.position.set(30, 60, 80); d.target.position.set(0, 20, 0); g.add(d, d.target);
      return g;
    }, []);
    scene.fog = null; scene.background = new THREE.Color("#dfe9f5");
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(0, 21.5, 300); cam.fov = 9.6; cam.near = 200; cam.far = 400; cam.lookAt(0, 21.5, 0); cam.updateProjectionMatrix();
    return <><primitive object={lights} /><primitive object={sheet.g} dispose={null} /></>;
  };
  const Comp: React.FC = () => {
    const f = useCurrentFrame(), list = entries(), e = list[Math.min(f, list.length - 1)];
    useEffect(() => {
      if (f !== 0) return;
      const lines: string[] = [];
      for (const x of list) {
        const c = new Char(x.char.look); if (x.monster) c.setMonster(true);
        const n = `${x.name}${x.monster ? " (monster)" : ""}`, r = checkCharSheet(c, n), bad = r.filter((l) => !l.startsWith("OK"));
        lines.push(...(bad.length ? bad : [`OK   ${n}: face sits on the head, eyes visible from 0, 45 and 70 degrees each side, every part attached`]));
      }
      console.log("TURNAROUND\n" + lines.join("\n"));
    }, [f]);
    return (
      <AbsoluteFill style={{ background: "#dfe9f5" }}>
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 10, near: 200, far: 400 }}>
          <Inner e={e} />
        </ThreeCanvas>
        <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", font: "700 54px sans-serif", color: "#24304a" }}>
          {e.name}{e.monster ? " (monster)" : ""} - turnaround
        </div>
        <div style={{ position: "absolute", top: 600, width: "100%", textAlign: "center", font: "600 34px sans-serif", color: "#4a5876" }}>expressions</div>
        <div style={{ position: "absolute", top: 1290, width: "100%", textAlign: "center", font: "600 34px sans-serif", color: "#4a5876" }}>face at -60, -30, 0, 30, 60 degrees</div>
      </AbsoluteFill>
    );
  };
  return { Comp, count: () => entries().length };
};

// the template's own cast plus three townsfolk
export const TemplateTurnaround = makeTurnaround(() => {
  const w = new World();
  return { ...w.cast, "townsperson 1": w.extras[0], "townsperson 2": w.extras[1], "townsperson 3": w.extras[3] };
});
export const TURN_TOTAL = 15; // hero, milo, grandma, baker, mailman and three townsfolk, plus every monster form
