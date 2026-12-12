// The giant dance-off reel: the 3D story plus its sound. The narration + music bed is public/mix.wav (dance_mix.py);
// each dance's song snippet plays from its first downbeat for the length of the dance segment, then fades.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/fonts";
import { useSoftLook } from "../look/post";
import { MOVES } from "../look/moves";
import timeline from "./timeline.json";
import { Director, TOTAL, FPS } from "./story";

loadFont({ family: "Montserrat", url: staticFile("Montserrat.ttf"), weight: "100 900" });
export { TOTAL };
const DS = (timeline as any).segments.filter((s: any) => s.kind === "dance") as { move: string; s: number; e: number }[];

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const bloom = useSoftLook();
  const dir = useMemo(() => new Director(), []);
  dir.update(f, camera as THREE.PerspectiveCamera, scene, bloom);
  return <primitive object={dir.w.root} dispose={null} />;
};

export const GiantDance: React.FC = () => (
  <AbsoluteFill style={{ background: "#cfe7ff" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.2, far: 3000 }}>
      <Inner />
    </ThreeCanvas>
    <Audio src={staticFile("mix.wav")} />
    {DS.map((d, i) => {
      const song = MOVES[d.move].song!, from = Math.round(d.s * FPS), len = Math.round((d.e - d.s + 0.45) * FPS);
      return (
        <Sequence key={i} from={from} durationInFrames={len}>
          <Audio src={staticFile(`dances/${song.file}`)} startFrom={Math.round(song.downbeat * FPS)}
            volume={(fr) => interpolate(fr, [0, 3, len - 12, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

// shot lint for this reel: the named people (both bodies) are the cast the linter checks
import { makeLint } from "../Lint";
import { shotAt } from "./story";
export const GiantDanceLint = makeLint({
  make: () => { const d = new Director(); const cast: Record<string, any> = {};
    for (const [k, p] of Object.entries(d.people)) { cast[k] = p.story; cast[k + "15"] = p.dance; }
    return { update: d.update.bind(d), w: { root: d.w.root, cast, houses: d.w.houses } }; },
  total: TOTAL, shotOf: shotAt,
});
