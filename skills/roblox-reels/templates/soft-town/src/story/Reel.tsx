// The reel: the story's 3D picture, its overlays (title cards, number pops) and its sound (public/mix.wav from
// scripts/mix.py, for previews in Remotion Studio; build.sh renders muted frames and adds the mix with ffmpeg).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getStaticFiles } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/fonts";
import { useSoftLook } from "../look/post";
import { TitleCard, NumberPop } from "../look/cards";
import { Director, TOTAL, CARDS, shotAt, shotName } from "./story";
import { makeLint } from "../Lint";
import { makeTurnaround } from "../Turnaround";
import { makeLineup } from "../Lineup";
import { makeCover } from "../Cover";

loadFont({ family: "Montserrat", url: staticFile("Montserrat.ttf"), weight: "100 900" });
export { TOTAL };

const Inner: React.FC<{ at?: number }> = ({ at }) => {
  const frame = useCurrentFrame(), f = at ?? frame;
  const { camera, scene } = useThree();
  const bloom = useSoftLook();
  const dir = useMemo(() => new Director(), []);
  dir.update(f, camera as THREE.PerspectiveCamera, scene, bloom);
  return <primitive object={dir.w.root} dispose={null} />;
};

/** the 3D picture of the story at frame `at` (or the current frame) */
export const Picture: React.FC<{ at?: number }> = ({ at }) => (
  <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.2, far: 3000 }}>
    <Inner at={at} />
  </ThreeCanvas>
);

export const Reel: React.FC = () => {
  const hasMix = getStaticFiles().some((s) => s.name === "mix.wav");
  return (
    <AbsoluteFill style={{ background: "#cfe7ff" }}>
      <Picture />
      {CARDS.map((c, i) => c.kind === "title"
        ? <TitleCard key={i} text={c.text} from={c.from} dur={c.dur} />
        : <NumberPop key={i} value={c.value} from={c.from} dur={c.dur} y={c.y} />)}
      {hasMix && <Audio src={staticFile("mix.wav")} />}
    </AbsoluteFill>
  );
};

// picture QA for this story (references/qa.md): shot lint, turnaround of the named cast, lineup of its props
export const ReelLint = makeLint({ make: () => new Director(), total: TOTAL, shotOf: shotAt, shotName });
export const ReelTurnaround = makeTurnaround(() => new Director().w.cast);
export const ReelLineup = makeLineup(() => new Director().w.root);

// cover frame: the reel's best moment with a big title, uploaded as the TikTok / YouTube cover (build.sh renders it)
export const COVER = { frame: 430, title: "THE GOLDEN KEY" };
export const Cover = makeCover(Picture, COVER);
