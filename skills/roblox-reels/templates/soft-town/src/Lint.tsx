// Shot linter: steps the story's director through every frame without drawing anything, finds the cuts, and checks
// the first, middle and last frame of every shot with look/qa.ts (camera inside things, faces turned away or blocked,
// faces under the caption or outside the phone safe area, people inside walls, each other or cars, feet off the
// ground, people taller than a door, jump cuts, crossing the line). Takes seconds, not minutes.
//   COMP=Lint node lint.mjs out/lint.md          (exit code 1 when any line says FAIL)
// A story registers its own: makeLint({ make: () => new Director(), total: TOTAL, shotOf: shotAt })
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { Linter, Sample, Issue, LintOpts } from "./look/qa";
import type { Char } from "./look/char";

export type Directed = {
  update: (f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, bloom: any) => void;
  w: { root: THREE.Object3D; cast?: Record<string, Char>; houses?: any[] };
};
export type LintSetup = { make: () => Directed; total: number; shotOf?: (f: number) => number; shotName?: (f: number) => string; opts?: LintOpts };

const tick = () => new Promise((r) => setTimeout(r, 0));

export const runLint = async (s: LintSetup, log: (l: string) => void) => {
  const dir = s.make();
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog("#cfe2f6", 160, 1200); scene.add(dir.w.root);
  const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 3000);
  const bloom = { strength: 0, threshold: 0, radius: 0, enabled: true };
  const step = (f: number) => { dir.update(f, cam, scene, bloom); cam.aspect = 1080 / 1920; cam.updateProjectionMatrix(); scene.updateMatrixWorld(true); };
  // 1. find the shots (from shotOf, or from camera jumps)
  const starts: number[] = [0];
  let pp: THREE.Vector3 | null = null, pd: THREE.Vector3 | null = null, ps = -1;
  for (let f = 0; f < s.total; f++) {
    step(f);
    if (s.shotOf) { const k = s.shotOf(f); if (f > 0 && k !== ps) starts.push(f); ps = k; }
    else {
      const p = cam.getWorldPosition(new THREE.Vector3()), d = cam.getWorldDirection(new THREE.Vector3());
      if (pp && pd && (p.distanceTo(pp) > 2.0 || d.angleTo(pd) > 0.26)) starts.push(f);
      pp = p; pd = d;
    }
    if (f % 200 === 0) await tick();
  }
  const L = new Linter(dir.w.root, cam, dir.w.cast ?? {}, dir.w.houses ?? [], s.opts);
  let fails = 0, warns = 0, prev: Sample | null = null;
  const lines: string[] = [];
  for (let i = 0; i < starts.length; i++) {
    const a = starts[i], b = (starts[i + 1] ?? s.total) - 1;
    const fr = [...new Set([Math.min(a + 1, b), Math.round((a + b) / 2), Math.max(b - 1, a)])];
    const seen = new Map<string, Issue & { at: number[] }>(); let first: Sample | null = null, last: Sample | null = null;
    for (const f of fr) {
      step(f); const sm = L.sample(f); first ??= sm; last = sm;
      for (const is of sm.issues) { const e = seen.get(is.msg); if (e) e.at.push(f); else seen.set(is.msg, { ...is, at: [f] }); }
    }
    if (prev && first) for (const is of Linter.cut(prev, first)) seen.set(is.msg, { ...is, at: [a] });
    prev = last;
    const name = s.shotName ? ` "${s.shotName(a)}"` : "";
    const iss = [...seen.values()].sort((x, y) => (x.level === y.level ? 0 : x.level === "FAIL" ? -1 : 1));
    fails += iss.filter((x) => x.level === "FAIL").length; warns += iss.filter((x) => x.level === "WARN").length;
    const head = `shot ${String(i + 1).padStart(3)} f${a}-${b}${name}`;
    if (!iss.length) lines.push(`OK   ${head}`);
    else for (const x of iss) lines.push(`${x.level === "FAIL" ? "FAIL" : "WARN"} ${head}: ${x.msg} (frames ${x.at.join(",")})`);
    if (i % 10 === 0) await tick();
  }
  for (let i = 0; i < lines.length; i += 40) log("LINT\n" + lines.slice(i, i + 40).join("\n"));
  log(`LINT DONE ${starts.length} shots, ${fails} FAIL, ${warns} WARN`);
};

export const makeLint = (s: LintSetup): React.FC => () => {
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender("lint", { timeoutInMilliseconds: 1_800_000 }));
  useEffect(() => {
    if (f !== 0) { continueRender(handle); return; }
    runLint(s, (l) => console.log(l)).catch((e) => console.log("LINT FAIL linter crashed: " + (e?.stack ?? e))).finally(() => continueRender(handle));
  }, []);
  return <AbsoluteFill style={{ background: "#111", color: "#eee", font: "40px sans-serif", padding: 60 }}>shot linter: see the render log</AbsoluteFill>;
};
