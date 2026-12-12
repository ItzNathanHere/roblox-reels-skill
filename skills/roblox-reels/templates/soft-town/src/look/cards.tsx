// Title cards and number pops: HTML overlays drawn over the 3D canvas (references/formula.md, "Pictures").
//   <TitleCard text="1 WEEK LATER" from={W(9,0)} dur={36} />          time jumps, centred, pops in, holds, slides out
//   <NumberPop value={5000000} from={W(1,6)} dur={30} y={0.3} />      a count that rolls up and pops (formatted 5,000,000)
//   <NumberPop text="x1000" from={...} />                              any short text in the same style
// Both use the caption font (Montserrat Black, loaded by the story) and stay above the caption band (y 0.68).
import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";

const outline = (px: number, c = "#111") => {
  const s: string[] = []; for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; s.push(`${(Math.cos(t) * px).toFixed(1)}px ${(Math.sin(t) * px).toFixed(1)}px 0 ${c}`); }
  return s.join(",") + `, 0 ${px * 1.6}px 0 ${c}`;
};
const pop = (f: number, dur: number) => {
  const inS = interpolate(f, [0, 5, 9], [0.3, 1.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const out = interpolate(f, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { scale: inS * (0.6 + 0.4 * out), opacity: Math.min(1, f / 3) * out };
};

export const TitleCard: React.FC<{ text: string; from: number; dur?: number; y?: number; color?: string; dim?: boolean }> = ({ text, from, dur = 36, y = 0.3, color = "#ffe14a", dim = true }) => {
  const f = useCurrentFrame() - from; if (f < 0 || f > dur) return null;
  const { scale, opacity } = pop(f, dur);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {dim && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 35%, rgba(0,0,0,0) 30%, rgba(10,14,40,0.45) 100%)", opacity }} />}
      <div style={{ position: "absolute", top: `${y * 100}%`, width: "100%", textAlign: "center", transform: `translateY(-50%) scale(${scale}) rotate(${interpolate(f, [0, 9], [-6, -2], { extrapolateRight: "clamp" })}deg)`,
        opacity, fontFamily: "Montserrat", fontWeight: 900, fontSize: Math.min(132, Math.round(1500 / Math.max(6, text.length))), letterSpacing: 2, color, textShadow: outline(9), whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

export const NumberPop: React.FC<{ value?: number; text?: string; from: number; dur?: number; x?: number; y?: number; roll?: number; color?: string; size?: number }> = ({ value, text, from, dur = 30, x = 0.5, y = 0.3, roll = 14, color = "#ffffff", size = 120 }) => {
  const f = useCurrentFrame() - from; if (f < 0 || f > dur) return null;
  const { scale, opacity } = pop(f, dur);
  const shown = text ?? Math.round((value ?? 0) * interpolate(f, [0, roll], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })).toLocaleString("en-US");
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%,-50%) scale(${scale})`, opacity, pointerEvents: "none",
      fontFamily: "Montserrat", fontWeight: 900, fontSize: size, color, textShadow: outline(8), whiteSpace: "nowrap" }}>{shown}</div>
  );
};
