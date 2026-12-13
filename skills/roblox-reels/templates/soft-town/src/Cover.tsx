// Cover frame: one full-quality still of the reel's best moment with a big title in the caption style, delivered as
// cover.jpg with every reel and uploaded as the TikTok / YouTube cover, so the profile grid reads as one series.
//   export const Cover = makeCover(Picture, { frame: 300, title: "THE GOLDEN KEY" });     (in the story's Reel.tsx)
//   COMP=Cover node stills.mjs out/final/cover_ 0 1        -> out/final/cover_0000.jpg (build.sh does this)
// Pick a frame with the main character big and facing the camera, and the hunted thing or the gag in shot.
// The title sits in the top third, clear of TikTok's profile-grid crop (the grid shows the middle 3:4 of the frame).
import React from "react";
import { AbsoluteFill } from "remotion";

const outline = (px: number, c = "#111") => {
  const s: string[] = []; for (let a = 0; a < 24; a++) { const t = (a / 24) * Math.PI * 2; s.push(`${(Math.cos(t) * px).toFixed(1)}px ${(Math.sin(t) * px).toFixed(1)}px 0 ${c}`); }
  return s.join(",") + `, 0 ${px * 1.8}px 0 ${c}`;
};

export type CoverOpts = { frame: number; title: string; kicker?: string; color?: string };

export const makeCover = (Picture: React.FC<{ at?: number }>, o: CoverOpts): React.FC => () => {
  const words = o.title.toUpperCase().split(/\s+/);
  // wrap into lines of about 12 characters, biggest type that fits
  const lines: string[] = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > 12 && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) lines.push(cur);
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(190, Math.round(1500 / Math.max(6, longest)));
  return (
    <AbsoluteFill style={{ background: "#cfe7ff" }}>
      <Picture at={o.frame} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,14,40,0.45) 0%, rgba(10,14,40,0) 38%, rgba(10,14,40,0) 80%, rgba(10,14,40,0.25) 100%)" }} />
      <div style={{ position: "absolute", top: "17%", width: "100%", textAlign: "center", transform: "translateY(-50%) rotate(-3deg)" }}>
        {o.kicker && <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#ffffff", textShadow: outline(6), marginBottom: 14, letterSpacing: 1 }}>{o.kicker}</div>}
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: size, lineHeight: 1.02, color: o.color ?? "#FFEE2E", textShadow: outline(Math.round(size * 0.085)), whiteSpace: "nowrap", letterSpacing: 2 }}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
