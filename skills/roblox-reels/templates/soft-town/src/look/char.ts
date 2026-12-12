// Classic blocky avatar (original designs): 2x2x1 torso, 1x2x1 limbs, rounded head, chunky hair, white-soled shoes,
// soft drawn faces painted onto the round head itself (a thin shell cut from the head's own front, not a flat card).
// Monster form: fur, horns, fangs, claws and glowing eyes swap in per character.
import * as THREE from "three";
import { box, mat, rgeo, canvasTex } from "./mat";
import { bendyBox } from "./bendy";
import { addWear, COVERS_TOP, Hat, Eyewear, Facial, Neck, Held } from "./wear";

export type Expr = "happy" | "smile" | "neutral" | "worried" | "scared" | "shocked" | "determined" | "sad" | "talk" | "monster" | "monsterRoar" | "soft" | "smirk" | "proud"
  // reactions (drawn by drawReaction below)
  | "cry" | "laugh" | "angry" | "evil" | "love" | "sleepy" | "embarrassed" | "sus" | "dead" | "starstruck" | "nervous" | "disgust" | "cool" | "pout";
export const REACTIONS: Expr[] = ["cry", "laugh", "angry", "evil", "love", "sleepy", "embarrassed", "sus", "dead", "starstruck", "nervous", "disgust", "cool", "pout"];
export const ALL_EXPR: Expr[] = ["happy", "smile", "soft", "neutral", "talk", "proud", "smirk", "determined", "worried", "sad", "scared", "shocked", ...REACTIONS];
const INK = "#2a1d1a";
const star = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const heart = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.35); g.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); g.closePath(); };
const drop = (g: CanvasRenderingContext2D, x: number, y: number, s: number, c = "#8fd3ff") => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16 * s, y + 34 * s, x, y + 40 * s); g.quadraticCurveTo(x - 16 * s, y + 34 * s, x, y); g.fill(); };
const brows = (g: CanvasRenderingContext2D, inner: number, outer: number, ex: number[], lw = 11) => {
  g.lineWidth = lw; g.strokeStyle = INK; ex.forEach((x, i) => { const s = i ? -1 : 1; g.beginPath(); g.moveTo(x - 18 * s, 78 + outer); g.lineTo(x + 16 * s, 78 + inner); g.stroke(); });
};
/** the reaction faces: each draws its own eyes, brows, mouth and extras (tears, sweat, hearts, z's) */
const drawReaction = (g: CanvasRenderingContext2D, e: Expr, talk: boolean, blink: boolean) => {
  const EY = 118, ex = [84, 172], my = 182; g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = "round"; g.lineJoin = "round";
  const openEye = (x: number, dx = 0, dy = 0, sc = 1) => { g.fillStyle = INK; g.beginPath(); g.ellipse(x + dx, EY + dy, 15 * sc, 22 * sc, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + dx - 5, EY + dy - 9, 6 * sc, 0, 7); g.fill(); g.fillStyle = INK; };
  const lid = (x: number, frac: number, tilt = 0) => { // eye with the top `frac` hidden under a lid line
    g.save(); g.beginPath(); g.rect(x - 30, EY - 22 + 44 * frac + tilt, 60, 60); g.clip(); openEye(x); g.restore();
    g.lineWidth = 9; g.beginPath(); g.moveTo(x - 19, EY - 22 + 44 * frac + tilt * 1.6); g.lineTo(x + 19, EY - 22 + 44 * frac - tilt * 0.4); g.stroke();
  };
  const arcEye = (x: number, up: boolean) => { g.lineWidth = 10; g.beginPath(); if (up) g.arc(x, EY + 8, 17, Math.PI * 1.1, Math.PI * 1.9); else g.arc(x, EY - 6, 17, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); };
  const bigMouth = (w: number, h: number, tongue = true, y = my) => { g.fillStyle = INK; g.beginPath(); g.moveTo(128 - w, y - 8); g.quadraticCurveTo(128, y - 2, 128 + w, y - 8); g.quadraticCurveTo(128 + w * 0.8, y + h, 128, y + h); g.quadraticCurveTo(128 - w * 0.8, y + h, 128 - w, y - 8); g.fill(); if (tongue) { g.fillStyle = "#e5717c"; g.beginPath(); g.ellipse(128, y + h * 0.62, w * 0.5, h * 0.25, 0, 0, 7); g.fill(); } g.fillStyle = INK; };
  const line = (pts: number[][], lw = 9) => { g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  switch (e) {
    case "cry":
      ex.forEach((x) => arcEye(x, false)); brows(g, -12, 8, ex);
      g.fillStyle = "rgba(143,211,255,0.9)"; ex.forEach((x) => { g.beginPath(); g.roundRect(x - 9, EY + 6, 18, 130, 9); g.fill(); });
      g.fillStyle = INK; g.beginPath(); g.ellipse(128, my + 10, 26, talk ? 26 : 20, 0, Math.PI, 0); g.lineTo(154, my + 22); g.quadraticCurveTo(128, my + 4, 102, my + 22); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(128, my + 14, 24, talk ? 22 : 16, 0, 0, 7); g.fill(); g.fillStyle = "#e5717c"; g.beginPath(); g.ellipse(128, my + 22, 12, 6, 0, 0, 7); g.fill(); break;
    case "laugh":
      ex.forEach((x) => arcEye(x, true)); brows(g, -10, -14, ex);
      bigMouth(36, 44); drop(g, 46, 96, 0.7); drop(g, 210, 96, 0.7); break;
    case "angry":
      ex.forEach((x) => lid(x, 0.32, x < 128 ? 6 : -6)); brows(g, 20, -10, ex, 13);
      g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(98, my - 8, 60, 28, 8); g.fill(); g.stroke();
      line([[98, my + 6], [158, my + 6]], 4); for (const x of [113, 128, 143]) line([[x, my - 8], [x, my + 20]], 4);
      g.strokeStyle = "#e2453c"; g.lineWidth = 7; for (const [a, b] of [[[196, 32], [210, 46]], [[214, 30], [200, 46]]]) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(205, 40, b[0], b[1]); g.stroke(); } break;
    case "evil":
      ex.forEach((x) => lid(x, 0.45, x < 128 ? 8 : -8)); brows(g, 22, -14, ex, 13);
      g.fillStyle = INK; g.beginPath(); g.moveTo(88, my - 16); g.quadraticCurveTo(128, my + 4, 168, my - 16); g.quadraticCurveTo(150, my + 34, 128, my + 34); g.quadraticCurveTo(106, my + 34, 88, my - 16); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.moveTo(94, my - 12); g.quadraticCurveTo(128, my + 6, 162, my - 12); g.lineTo(158, my - 2); g.quadraticCurveTo(128, my + 14, 98, my - 2); g.closePath(); g.fill(); break;
    case "love":
      g.fillStyle = "#ff4d79"; ex.forEach((x) => { heart(g, x, EY, 24); g.fill(); }); g.fillStyle = "#fff"; ex.forEach((x) => { g.beginPath(); g.arc(x - 9, EY - 10, 5, 0, 7); g.fill(); });
      bigMouth(28, 30); g.fillStyle = "#ff4d79"; heart(g, 214, 52, 12); g.fill(); break;
    case "sleepy":
      ex.forEach((x) => lid(x, blink ? 1 : 0.62)); brows(g, -4, 4, ex);
      g.beginPath(); g.ellipse(128, my + 4, 9, 11, 0, 0, 7); g.fill();
      g.fillStyle = "#6a7fd8"; g.font = "bold 34px sans-serif"; g.fillText("z", 196, 64); g.font = "bold 24px sans-serif"; g.fillText("z", 222, 38); break;
    case "embarrassed":
      g.fillStyle = "rgba(255,90,110,0.55)"; ex.forEach((x) => { g.beginPath(); g.ellipse(x + (x < 128 ? -12 : 12), 160, 30, 16, 0, 0, 7); g.fill(); });
      g.strokeStyle = "rgba(220,60,80,0.8)"; g.lineWidth = 4; ex.forEach((x) => { for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + i * 12 - 4 + (x < 128 ? -12 : 12), 154); g.lineTo(x + i * 12 + 4 + (x < 128 ? -12 : 12), 166); g.stroke(); } });
      g.strokeStyle = INK; ex.forEach((x) => openEye(x, 0, 6, 0.85)); brows(g, -8, 6, ex);
      line([[104, my + 2], [116, my - 4], [128, my + 2], [140, my - 4], [152, my + 2]], 7); drop(g, 214, 50, 0.8); break;
    case "sus":
      ex.forEach((x) => { lid(x, 0.45); g.fillStyle = "#fff"; }); g.fillStyle = INK; ex.forEach((x) => { g.beginPath(); g.ellipse(x + 8, EY + 6, 9, 12, 0, 0, 7); g.fill(); });
      g.lineWidth = 11; g.beginPath(); g.moveTo(66, 82); g.lineTo(100, 78); g.stroke(); g.beginPath(); g.moveTo(154, 66); g.lineTo(190, 58); g.stroke();
      line([[112, my + 4], [152, my - 2]], 8); break;
    case "dead":
      ex.forEach((x) => { line([[x - 16, EY - 16], [x + 16, EY + 16]], 10); line([[x + 16, EY - 16], [x - 16, EY + 16]], 10); });
      line([[104, my], [118, my - 6], [132, my], [146, my - 6], [158, my]], 7); g.fillStyle = "#e5717c"; g.beginPath(); g.roundRect(134, my - 2, 18, 22, 9); g.fill(); break;
    case "starstruck":
      ex.forEach((x) => { g.fillStyle = "#ffc93a"; star(g, x, EY, 28); g.fill(); g.strokeStyle = "#b07a00"; g.lineWidth = 4; g.stroke(); }); g.strokeStyle = INK; brows(g, -14, -10, ex);
      bigMouth(30, 36); break;
    case "nervous":
      ex.forEach((x) => openEye(x, 0, 0, 0.9)); brows(g, -14, 8, ex);
      g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(100, my - 8, 56, 22, 8); g.fill(); g.stroke(); line([[100, my + 3], [156, my + 3]], 3);
      drop(g, 206, 40, 1.1); drop(g, 40, 70, 0.7); break;
    case "disgust":
      lid(84, 0.55, 4); lid(172, 0.2); brows(g, 16, -2, [84], 12); brows(g, -6, -8, [172], 11);
      line([[102, my + 6], [116, my - 4], [140, my + 4], [156, my - 6]], 8); g.fillStyle = "#e5717c"; g.beginPath(); g.roundRect(126, my, 20, 26, 10); g.fill(); break;
    case "cool":
      ex.forEach((x) => lid(x, 0.5)); brows(g, 4, -6, ex);
      g.lineWidth = 9; g.beginPath(); g.moveTo(106, my + 2); g.quadraticCurveTo(136, my + 12, 158, my - 10); g.stroke(); break;
    case "pout":
      ex.forEach((x) => openEye(x, 0, 4, 0.9)); brows(g, 12, -4, ex);
      g.fillStyle = "rgba(255,120,130,0.6)"; ex.forEach((x) => { g.beginPath(); g.ellipse(x + (x < 128 ? -14 : 14), 162, 24, 14, 0, 0, 7); g.fill(); });
      g.strokeStyle = INK; line([[118, my - 6], [130, my + 2], [118, my + 10]], 8); break;
  }
};
const faceCache = new Map<string, THREE.Texture>();
export const faceTex = (skin: string, e: Expr, talk: boolean, blink: boolean, eyeGlow = "#ffe14a") => {
  const k = `${skin}|${e}|${talk}|${blink}|${eyeGlow}`;
  if (faceCache.has(k)) return faceCache.get(k)!;
  const S = 256, ink = "#2a1d1a";
  // features only, on a transparent canvas: the skin colour comes from the head underneath
  const t = canvasTex(S, S, (g) => {
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = ink; g.fillStyle = ink;
    const EY = 118, ex = [84, 172];
    const monster = e === "monster" || e === "monsterRoar";
    // blush
    if (!monster) { g.fillStyle = "rgba(255,120,130,0.45)"; ex.forEach((x) => { g.beginPath(); g.ellipse(x + (x < 128 ? -14 : 14), 158, 20, 11, 0, 0, 7); g.fill(); }); g.fillStyle = ink; }
    if (monster) {
      ex.forEach((x, i) => {
        g.fillStyle = eyeGlow; g.beginPath(); g.moveTo(x - 26, EY - (i ? -6 : 6) - 8); g.lineTo(x + 26, EY + (i ? -6 : 6) - 8); g.lineTo(x + 18, EY + 16); g.lineTo(x - 18, EY + 16); g.closePath(); g.fill();
        g.fillStyle = "#1a0e0e"; g.beginPath(); g.ellipse(x, EY + 4, 5, 12, 0, 0, 7); g.fill();
      });
      g.fillStyle = "#2a0d10";
      const o = e === "monsterRoar" || talk;
      g.beginPath(); g.roundRect(70, 168, 116, o ? 62 : 26, 12); g.fill();
      g.fillStyle = "#fffdf4";
      for (let i = 0; i < 5; i++) { const x = 78 + i * 24; g.beginPath(); g.moveTo(x, 168); g.lineTo(x + 18, 168); g.lineTo(x + 9, 168 + (i % 4 === 0 ? 30 : 16)); g.fill(); }
      if (o) for (let i = 0; i < 4; i++) { const x = 90 + i * 24; g.beginPath(); g.moveTo(x, 230); g.lineTo(x + 16, 230); g.lineTo(x + 8, 216); g.fill(); }
      return;
    }
    if (REACTIONS.includes(e)) {
      drawReaction(g, e, talk, blink); return;
    }
    const closed = blink || e === "happy" || e === "proud";
    ex.forEach((x) => {
      if (closed) { g.lineWidth = 10; g.beginPath(); if (e === "happy" || e === "proud") g.arc(x, EY + 8, 17, Math.PI * 1.1, Math.PI * 1.9); else { g.moveTo(x - 16, EY + 2); g.quadraticCurveTo(x, EY + 12, x + 16, EY + 2); } g.stroke(); return; }
      const big = e === "shocked" || e === "scared" ? 1.22 : 1;
      g.fillStyle = ink; g.beginPath(); g.ellipse(x, EY, 15 * big, 22 * big, 0, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 5, EY - 9, 6, 0, 7); g.fill(); g.beginPath(); g.arc(x + 5, EY + 8, 3, 0, 7); g.fill();
    });
    // brows
    g.lineWidth = 11; g.strokeStyle = ink;
    const br: Record<string, [number, number]> = { worried: [-10, 8], scared: [-14, 10], shocked: [-18, -18], determined: [12, -8], sad: [-8, 10], smirk: [10, -6], proud: [-6, -6], neutral: [0, 0], smile: [-4, -2], talk: [-2, -2] };
    const b = br[e];
    if (b) ex.forEach((x, i) => { const s = i ? -1 : 1; g.beginPath(); g.moveTo(x - 18 * s, 78 + b[1] * (s > 0 ? 1 : 1)); g.lineTo(x + 16 * s, 78 + b[0]); g.stroke(); });
    const my = 182; g.lineWidth = 9;
    const m = talk ? "talk" : e;
    g.fillStyle = ink;
    if (m === "happy" || m === "talk") {
      g.beginPath(); g.moveTo(98, my - 8); g.quadraticCurveTo(128, my - 4, 158, my - 8); g.quadraticCurveTo(152, my + (m === "talk" ? 30 : 26), 128, my + (m === "talk" ? 30 : 26)); g.quadraticCurveTo(104, my + 26, 98, my - 8); g.fill();
      g.fillStyle = "#e5717c"; g.beginPath(); g.ellipse(128, my + 14, 15, 7, 0, 0, 7); g.fill();
    } else if (m === "smile" || m === "soft") { g.beginPath(); g.moveTo(104, my - 4); g.quadraticCurveTo(128, my + 18, 152, my - 4); g.stroke(); }
    else if (m === "shocked" || m === "scared") { g.beginPath(); g.ellipse(128, my + 6, 15, 21, 0, 0, 7); g.fill(); }
    else if (m === "worried" || m === "sad") { g.beginPath(); g.moveTo(106, my + 10); g.quadraticCurveTo(128, my - 6, 150, my + 10); g.stroke(); }
    else if (m === "smirk") { g.beginPath(); g.moveTo(108, my + 4); g.quadraticCurveTo(140, my + 10, 158, my - 12); g.stroke(); }
    else if (m === "proud") { g.beginPath(); g.moveTo(100, my - 6); g.quadraticCurveTo(128, my + 24, 156, my - 6); g.closePath(); g.fill(); }
    else if (m === "determined") { g.beginPath(); g.moveTo(106, my + 2); g.lineTo(150, my - 2); g.stroke(); }
    else { g.beginPath(); g.moveTo(110, my); g.lineTo(146, my); g.stroke(); }
    if (e === "scared") { g.fillStyle = "#8fd3ff"; g.beginPath(); g.moveTo(214, 54); g.quadraticCurveTo(230, 88, 214, 94); g.quadraticCurveTo(198, 88, 214, 54); g.fill(); }
  });
  faceCache.set(k, t); return t;
};

/** The front of the rounded head as its own thin shell: every triangle that faces forward, nudged out a hair along
 *  its normal and given a straight-on (planar) UV, so the drawn face wraps over the head's curved edges like a decal. */
const shellCache = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();
export const faceShell = (head: THREE.BufferGeometry, size: number, cy: number) => {
  if (shellCache.has(head)) return shellCache.get(head)!;
  const src = head.index ? head.toNonIndexed() : head;
  const P = src.getAttribute("position"), N = src.getAttribute("normal");
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  for (let i = 0; i < P.count; i += 3) {
    if (N.getZ(i) < 0.05 || N.getZ(i + 1) < 0.05 || N.getZ(i + 2) < 0.05) continue;
    for (let j = i; j < i + 3; j++) {
      const nx = N.getX(j), ny = N.getY(j), nz = N.getZ(j), x = P.getX(j), y = P.getY(j);
      pos.push(x + nx * 0.004, y + ny * 0.004, P.getZ(j) + nz * 0.004); nor.push(nx, ny, nz);
      uv.push(x / size + 0.5, (y - cy) / size + 0.5);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  shellCache.set(head, g); return g;
};

export type Look = {
  skin: string; shirt: string; pants: string; hair: string; shoes?: string;
  hairStyle?: "spiky" | "bob" | "bun" | "cap" | "bald" | "swoop" | "long" | "pony" | "afro" | "mohawk" | "pigtails" | "side";
  cap?: string; logo?: "star" | "key" | "heart" | "bolt" | "none"; logoColor?: string;
  /** printed shirt front: suit jacket, police uniform, hoodie, lab/chef coat, stripes, overalls (pants colour), vest,
   *  sweater (cardigan), jersey. logoColor is the second colour (inner shirt, stripes, buttons) */
  shirtStyle?: "plain" | "suit" | "police" | "hoodie" | "labcoat" | "stripes" | "overalls" | "vest" | "cardigan" | "jersey";
  apron?: string; /** old flag: same as eyewear "sun" */ glasses?: boolean;
  // wardrobe (look/wear.ts)
  hat?: Hat; hatColor?: string; eyewear?: Eyewear; eyewearColor?: string; facial?: Facial; facialColor?: string;
  neck?: Neck; neckColor?: string; skirt?: string; held?: Held; heldColor?: string;
  /** "big" = broad shoulders and belly (scale the whole person with tall) */ build?: "normal" | "big";
  fur?: string; horns?: string; eyeGlow?: string; tall?: number;
  /** r6 = story body (default), r15 = jointed dance body (look/dance.ts) */ body?: "r6" | "r15";
  /** R15 only: "bendy" (default) = each limb and the torso is one block that bends smoothly at its joints;
   *  "seams" = separate parts with small gaps, like a stock Roblox R15 avatar */ joints?: "bendy" | "seams";
};

const logoCache = new Map<string, THREE.Texture>();
const shirtTex = (shirt: string, logo: string, lc: string, style = "plain", pants = "#2c3e70") => {
  const k = shirt + logo + lc + style + pants;
  if (!logoCache.has(k)) logoCache.set(k, canvasTex(256, 256, (g) => {
    g.fillStyle = shirt; g.fillRect(0, 0, 256, 256);
    drawStyle(g, style, shirt, lc, pants);
    if (style !== "plain") logo = style === "stripes" || style === "hoodie" || style === "jersey" ? logo : "none";
    g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 10; g.beginPath(); g.arc(128, -10, 70, 0.2, Math.PI - 0.2); g.stroke();
    if (logo !== "none") { g.fillStyle = "rgba(0,0,0,0.12)"; g.beginPath(); g.arc(128, 140, 66, 0, 7); g.fill(); }
    g.fillStyle = lc;
    if (logo === "star") { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 20 : 48; g.lineTo(128 + Math.cos(a) * r, 140 + Math.sin(a) * r); } g.fill(); }
    if (logo === "key") { g.beginPath(); g.arc(128, 112, 24, 0, 7); g.fill(); g.fillStyle = shirt; g.beginPath(); g.arc(128, 112, 10, 0, 7); g.fill(); g.fillStyle = lc; g.fillRect(120, 130, 16, 54); g.fillRect(136, 160, 16, 10); g.fillRect(136, 176, 12, 8); }
    if (logo === "bolt") { g.beginPath(); g.moveTo(140, 88); g.lineTo(100, 146); g.lineTo(126, 146); g.lineTo(114, 194); g.lineTo(158, 128); g.lineTo(132, 128); g.closePath(); g.fill(); }
    if (logo === "heart") { g.beginPath(); g.moveTo(128, 180); g.bezierCurveTo(70, 140, 90, 90, 128, 118); g.bezierCurveTo(166, 90, 186, 140, 128, 180); g.fill(); }
  }));
  return logoCache.get(k)!;
};

const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return "#" + c.getHexString(); };
/** the printed front of each shirt style, drawn under the logo (256 x 256, top = shoulders) */
const drawStyle = (g: CanvasRenderingContext2D, st: string, shirt: string, lc: string, pants: string) => {
  const dark = shade(shirt, 0.7), btn = (x: number, y: number, c = dark) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); };
  if (st === "suit" || st === "labcoat" || st === "cardigan") {
    // inner shirt V, lapels, buttons
    g.fillStyle = st === "cardigan" ? lc : "#ffffff"; g.beginPath(); g.moveTo(84, 0); g.lineTo(172, 0); g.lineTo(128, st === "cardigan" ? 256 : 150); g.closePath(); g.fill();
    if (st === "cardigan") { g.fillRect(118, 0, 20, 256); }
    g.fillStyle = dark; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 150); g.lineTo(104, 120); g.lineTo(70, 40); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(172, 0); g.lineTo(128, 150); g.lineTo(152, 120); g.lineTo(186, 40); g.closePath(); g.fill();
    if (st === "suit") { btn(128, 185); btn(128, 222); g.fillStyle = "#ffffff"; g.fillRect(170, 70, 34, 8); }
    if (st === "labcoat") { g.fillStyle = dark; g.fillRect(150, 150, 60, 50); g.fillStyle = "#2e86de"; g.fillRect(162, 130, 8, 30); g.fillStyle = "#e2453c"; g.fillRect(176, 136, 8, 24); g.fillStyle = dark; g.fillRect(124, 150, 8, 106); }
    if (st === "cardigan") { for (const y of [150, 190, 230]) btn(128, y, shade(lc, 0.6)); }
  }
  if (st === "police") {
    g.fillStyle = dark; g.fillRect(124, 0, 8, 256); for (const y of [40, 100, 160, 220]) btn(128, y, "#d9b13a");
    for (const x of [44, 150]) { g.fillStyle = dark; g.fillRect(x, 60, 62, 46); g.fillStyle = shade(shirt, 0.55); g.fillRect(x, 60, 62, 12); }
    g.fillStyle = "#ffcf3a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 9 : 22; g.lineTo(76 + Math.cos(a) * r, 36 + Math.sin(a) * r); } g.fill();
  }
  if (st === "hoodie") {
    g.fillStyle = dark; g.beginPath(); g.roundRect(56, 160, 144, 70, 18); g.fill(); g.fillStyle = shirt; g.fillRect(70, 160, 116, 12);
    g.strokeStyle = "#f4f4f4"; g.lineWidth = 7; g.lineCap = "round"; for (const x of [108, 148]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 2, 70); g.stroke(); }
  }
  if (st === "stripes") { g.fillStyle = lc; for (let y = 18; y < 256; y += 52) g.fillRect(0, y, 256, 24); }
  if (st === "jersey") { g.fillStyle = lc; g.fillRect(0, 0, 30, 256); g.fillRect(226, 0, 30, 256); }
  if (st === "overalls") {
    g.fillStyle = pants; g.fillRect(48, 110, 160, 146); g.fillRect(52, 0, 28, 120); g.fillRect(176, 0, 28, 120);
    g.fillStyle = shade(pants, 0.7); g.fillRect(96, 140, 64, 46); btn(66, 118, "#d9b13a"); btn(190, 118, "#d9b13a");
  }
  if (st === "vest") { g.fillStyle = lc; g.beginPath(); g.moveTo(40, 0); g.lineTo(128, 200); g.lineTo(216, 0); g.lineTo(256, 0); g.lineTo(256, 256); g.lineTo(0, 256); g.lineTo(0, 0); g.closePath(); g.fill(); for (const y of [170, 215]) btn(128, y, shade(lc, 0.6)); }
};

export class Char {
  root = new THREE.Group(); hips = new THREE.Group(); head = new THREE.Group();
  armL = new THREE.Group(); armR = new THREE.Group(); legL = new THREE.Group(); legR = new THREE.Group();
  /** dance joints: waist, elbows, wrists, knees, ankles. They only show on the R15 body (Look.body = "r15"), which
   *  dance shots use; the R6 story body keeps one piece per limb. Pose them with setPose() (look/dance.ts). */
  chest = new THREE.Group(); foreL = new THREE.Group(); foreR = new THREE.Group(); handL = new THREE.Group(); handR = new THREE.Group();
  shinL = new THREE.Group(); shinR = new THREE.Group(); footL = new THREE.Group(); footR = new THREE.Group();
  /** which body was built: "r6" (story, the default) or "r15" (dance shots; Look.body = "r15") */
  body: "r6" | "r15" = "r6";
  prop = new THREE.Group(); humanParts: THREE.Object3D[] = []; monsterParts: THREE.Object3D[] = [];
  faceMat: THREE.MeshStandardMaterial; look: Look; isMonster = false;
  furParts: THREE.Mesh[] = []; skinParts: THREE.Mesh[] = [];
  /** the round head and the face decal painted on it (look/qa.ts checks the decal follows the head) */
  headMesh!: THREE.Mesh; faceMesh!: THREE.Mesh;
  constructor(look: Look) {
    this.look = look; const L = look; Object.defineProperty(this.root.userData, "char", { value: this, enumerable: false }); // hidden from clone()'s JSON copy
    this.root.add(this.hips);
    const furM = mat(L.fur ?? "#5b4a6e", { rough: 0.95 });
    // waist joint: everything above the belt hangs off the chest, pivoting at the belt line (y 2.1)
    const W = 2.1; this.chest.position.y = W; this.hips.add(this.chest);
    const r15 = L.body === "r15"; this.body = r15 ? "r15" : "r6";
    const sm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 }); sm.map = shirtTex(L.shirt, L.logo ?? "none", L.logoColor ?? "#ffd23a", L.shirtStyle ?? "plain", L.pants);
    const sideM = mat(L.shirt);
    const claws = (p: THREE.Object3D, y: number) => {
      const cl = new THREE.Group(); p.add(cl); cl.userData.claw = true;
      for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 6), mat("#f6f0dc", { rough: 0.4 })); c.position.set(-0.3 + i * 0.3, y, 0.3); c.rotation.x = Math.PI; cl.add(c); }
      this.monsterParts.push(cl);
    };
    if (!r15) {
      // R6 (story body): one piece per limb, exactly the classic look. The joint groups exist but hold nothing,
      // so a pose that bends elbows or knees does nothing visible; dance shots use an R15 copy of the character.
      for (const [g, sh, ft, x] of [[this.legL, this.shinL, this.footL, -0.5], [this.legR, this.shinR, this.footR, 0.5]] as const) {
        g.position.set(x, 2, 0); this.hips.add(g); g.add(sh); sh.add(ft);
        box(g, 0.98, 1.7, 1, L.pants, 0, -0.85, 0, 0.08);
        box(g, 1.0, 0.3, 1.04, L.shoes ?? "#f4f4f4", 0, -1.85, 0.02, 0.08);
        box(g, 1.02, 0.08, 1.06, "#d94a3a", 0, -1.68, 0.02, 0.02);
      }
      const torso = new THREE.Mesh(rgeo(2, 2, 1, 0.08), sideM); torso.position.y = 3 - W; torso.castShadow = torso.receiveShadow = true; this.chest.add(torso);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.86), sm); front.position.set(0, 3 - W, 0.505); this.chest.add(front);
      box(this.hips, 2.02, 0.14, 1.02, "#3a2a22", 0, 2.06, 0, 0.03); // belt
      for (const [g, fo, hd, x] of [[this.armL, this.foreL, this.handL, -1.5], [this.armR, this.foreR, this.handR, 1.5]] as const) {
        g.position.set(x, 3.9 - W, 0); this.chest.add(g); g.add(fo); fo.add(hd);
        box(g, 0.98, 1.3, 1, L.shirt, 0, -0.55, 0, 0.08);
        this.skinParts.push(box(g, 0.96, 0.75, 0.98, L.skin, 0, -1.55, 0, 0.12));
        claws(g, -2.05);
      }
      this.armR.add(this.prop); this.prop.position.set(0, -1.9, 0.3);
    } else if (L.joints !== "seams") {
      // R15 bendy (dance body, default): the same parts as the seamed R15 body below, but each limb, the torso and the
      // waist are single blocks skinned to the joint groups (look/bendy.ts), so elbows, knees and the waist bend
      // smoothly with no gaps. Joint heights below are in character space at rest (hips at the origin).
      const LW = 0.94, pantsM = mat(L.pants), skinM = mat(L.skin, { rough: 0.6 });
      for (const [g, sh, ft, x] of [[this.legL, this.shinL, this.footL, -0.5], [this.legR, this.shinR, this.footR, 0.5]] as const) {
        g.position.set(x, 2, 0); this.hips.add(g); sh.position.y = -0.95; g.add(sh); ft.position.y = -0.8; sh.add(ft);
        this.root.updateMatrixWorld(true);
        // hip (y 2) blends the top of the thigh into the hips; knee at y 1.05; runs into the shoe at the ankle
        bendyBox(this.root, [this.hips, g, sh], [{ y: 2.0, w: 0.3 }, { y: 1.05, w: 0.5 }], pantsM, LW, LW, x, 2.06, 0.2, 0, 0.1);
        box(ft, 1.0, 0.27, 1.22, L.shoes ?? "#f4f4f4", 0, -0.065, 0.1, 0.08); // foot (ankle down), longer toward the toe
        box(ft, 1.02, 0.07, 1.24, "#d94a3a", 0, 0.08, 0.1, 0.02);
      }
      // torso: shirt above the waist, pants below, belt between; all bend together at the waist (pivot y 2.1)
      const waist = [{ y: 2.35, w: 0.5 }];
      bendyBox(this.root, [this.chest, this.hips], waist, sideM, 2, 1, 0, 3.99, 2.36, 0, 0.1);
      bendyBox(this.root, [this.chest, this.hips], waist, pantsM, 1.96, 0.96, 0, 2.42, 1.95, 0, 0.08);
      bendyBox(this.root, [this.chest, this.hips], waist, mat("#3a2a22"), 2.0, 1.0, 0, 2.42, 2.3, 0, 0.03, 4);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.84), sm); front.position.set(0, 3.2 - W, 0.505); front.scale.y = 1.42 / 1.84; this.chest.add(front);
      for (const [g, fo, hd, x] of [[this.armL, this.foreL, this.handL, -1.5], [this.armR, this.foreR, this.handR, 1.5]] as const) {
        g.position.set(x, 3.9 - W, 0); this.chest.add(g); fo.position.y = -1.02; g.add(fo); hd.position.y = -0.78; fo.add(hd);
        this.root.updateMatrixWorld(true);
        const j = [{ y: 2.88, w: 0.45 }, { y: 2.1, w: 0.18 }]; // elbow, wrist
        bendyBox(this.root, [g, fo, hd], j, sideM, LW, LW, x, 3.93, 2.86, 0, 0.1);                   // sleeve, ends at the elbow
        this.skinParts.push(bendyBox(this.root, [g, fo, hd], j, skinM, LW * 0.95, LW * 0.95, x, 2.95, 1.74, 0, 0.12)); // forearm + hand
        claws(hd, -0.5);
      }
      this.handR.add(this.prop); this.prop.position.set(0, -0.28, 0.3);
    } else {
      // R15 (dance body): upper/lower torso, upper arm, lower arm, hand, upper leg, lower leg, foot - 15 parts with
      // small seams between them, like a Roblox R15 avatar. Same height, colours and face as the R6 body.
      const LW = 0.94; // limbs a touch slimmer than R6, so the seams read
      for (const [g, sh, ft, x] of [[this.legL, this.shinL, this.footL, -0.5], [this.legR, this.shinR, this.footR, 0.5]] as const) {
        g.position.set(x, 2, 0); this.hips.add(g);
        box(g, LW, 0.9, LW, L.pants, 0, -0.47, 0, 0.1);                       // upper leg (hip to knee)
        sh.position.y = -0.95; g.add(sh);
        box(sh, LW * 0.97, 0.74, LW * 0.97, L.pants, 0, -0.38, 0, 0.1);       // lower leg (knee to ankle)
        ft.position.y = -0.8; sh.add(ft);
        box(ft, 1.0, 0.27, 1.22, L.shoes ?? "#f4f4f4", 0, -0.065, 0.1, 0.08); // foot (ankle down), longer toward the toe
        box(ft, 1.02, 0.07, 1.24, "#d94a3a", 0, 0.08, 0.1, 0.02);
      }
      const torso = new THREE.Mesh(rgeo(2, 1.58, 1, 0.1), sideM); torso.position.y = 3.2 - W; torso.castShadow = torso.receiveShadow = true; this.chest.add(torso); // upper torso
      const front = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.84), sm); front.position.set(0, 3.2 - W, 0.505); front.scale.y = 1.42 / 1.84; this.chest.add(front);
      box(this.hips, 1.96, 0.44, 0.96, L.pants, 0, 2.17, 0, 0.08);         // lower torso
      box(this.hips, 2.0, 0.12, 1.0, "#3a2a22", 0, 2.36, 0, 0.03);          // belt on the lower torso
      for (const [g, fo, hd, x] of [[this.armL, this.foreL, this.handL, -1.5], [this.armR, this.foreR, this.handR, 1.5]] as const) {
        g.position.set(x, 3.9 - W, 0); this.chest.add(g);
        // R15 arms are a little longer than R6 (hand to mid-thigh), so the forearms can cross in front of the body
        box(g, LW, 0.98, LW, L.shirt, 0, -0.46, 0, 0.1);                       // upper arm (shoulder to elbow)
        fo.position.y = -1.02; g.add(fo);
        this.skinParts.push(box(fo, LW * 0.95, 0.72, LW * 0.95, L.skin, 0, -0.38, 0, 0.12)); // lower arm
        hd.position.y = -0.78; fo.add(hd);
        this.skinParts.push(box(hd, LW * 0.9, 0.34, LW * 0.9, L.skin, 0, -0.19, 0, 0.1));    // hand
        claws(hd, -0.5);
      }
      this.handR.add(this.prop); this.prop.position.set(0, -0.28, 0.3);
    }
    if (L.apron) box(this.chest, 1.5, 1.6, 0.06, L.apron, 0, 2.6 - W, 0.53, 0.02);
    this.head.position.set(0, 4.02 - W, 0); this.chest.add(this.head);
    const sk = mat(L.skin, { rough: 0.6 });
    this.faceMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const hg = rgeo(1.3, 1.25, 1.2, 0.34);
    const hm = new THREE.Mesh(hg, sk); hm.position.y = 0.66; hm.castShadow = true; this.head.add(hm);
    this.skinParts.push(hm);
    // face decal: same 1.12-unit drawing as before, centred 0.02 below the head's middle, following the curve
    const face = new THREE.Mesh(faceShell(hg, 1.12, -0.02), this.faceMat); face.position.y = 0.66; face.renderOrder = 1; this.head.add(face);
    this.headMesh = hm; this.faceMesh = face;
    // hair
    const hs = L.hairStyle ?? "spiky", hc = L.hair;
    const hair = new THREE.Group(); this.head.add(hair); this.humanParts.push(hair);
    const capped = !!L.hat && COVERS_TOP.includes(L.hat);
    if (hs === "afro") { const a = new THREE.Mesh(rgeo(1.95, 1.3, 1.75, 0.6), mat(hc, { rough: 0.95 })); a.position.set(0, 1.22, -0.18); a.castShadow = true; hair.add(a); }
    else if (hs === "mohawk") { box(hair, 1.36, 0.1, 1.28, hc, 0, 1.3, -0.02, 0.04); if (!capped) for (let i = 0; i < 5; i++) box(hair, 0.28, 0.5 - Math.abs(i - 1.5) * 0.06, 0.32, hc, 0, 1.55, 0.45 - i * 0.26, 0.08); }
    else if (hs !== "bald" && hs !== "cap") {
      box(hair, 1.42, 0.38, 1.34, hc, 0, 1.32, -0.02, 0.14);
      box(hair, 1.42, 1.0, 0.3, hc, 0, 0.92, -0.55, 0.12);
      box(hair, 0.2, 0.7, 1.2, hc, -0.66, 1.0, -0.05, 0.08); box(hair, 0.2, 0.7, 1.2, hc, 0.66, 1.0, -0.05, 0.08);
      if (hs === "spiky" && !capped) for (let i = 0; i < 5; i++) { const b = box(hair, 0.42, 0.42, 0.6, hc, -0.5 + i * 0.25, 1.48, 0.38 - (i % 2) * 0.15, 0.1); b.rotation.set(0.5, 0, (i - 2) * 0.22); }
      if (hs === "swoop" && !capped) { const b = box(hair, 1.2, 0.35, 0.5, hc, 0.1, 1.38, 0.45, 0.14); b.rotation.z = -0.18; }
      if (hs === "bob") { box(hair, 0.32, 1.1, 1.3, hc, -0.72, 0.68, -0.05, 0.12); box(hair, 0.32, 1.1, 1.3, hc, 0.72, 0.68, -0.05, 0.12); box(hair, 1.42, 0.3, 0.3, hc, 0, 1.24, 0.52, 0.1); }
      if (hs === "long") { box(hair, 1.46, 1.9, 0.34, hc, 0, 0.42, -0.56, 0.14); box(hair, 0.3, 1.5, 1.2, hc, -0.72, 0.6, -0.1, 0.12); box(hair, 0.3, 1.5, 1.2, hc, 0.72, 0.6, -0.1, 0.12); box(hair, 1.42, 0.28, 0.3, hc, 0, 1.25, 0.52, 0.1); }
      if (hs === "pony") { box(hair, 0.42, 1.2, 0.42, hc, 0, 0.75, -0.95, 0.16); box(hair, 0.5, 0.18, 0.5, L.hatColor ?? "#ff5fa2", 0, 1.32, -0.82, 0.06); }
      if (hs === "pigtails") for (const x of [-0.85, 0.85]) { box(hair, 0.42, 0.95, 0.42, hc, x, 0.7, -0.25, 0.16); box(hair, 0.46, 0.16, 0.46, L.hatColor ?? "#ff5fa2", x, 1.1, -0.25, 0.06); }
      if (hs === "side") { const b = box(hair, 1.44, 0.3, 0.42, hc, -0.05, 1.3, 0.5, 0.12); b.rotation.z = 0.08; box(hair, 0.36, 0.5, 0.3, hc, -0.55, 1.05, 0.52, 0.1); }
      if (hs === "bun") { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), mat(hc)); b.position.set(0, 1.75, -0.3); b.castShadow = true; hair.add(b); }
    }
    if (hs === "cap") { box(hair, 1.42, 0.42, 1.36, L.cap ?? "#d33", 0, 1.38, 0, 0.16); box(hair, 1.2, 0.1, 0.6, L.cap ?? "#d33", 0, 1.2, 0.85, 0.04); }
    // monster kit (hidden while human)
    const mh = new THREE.Group(); this.head.add(mh); this.monsterParts.push(mh);
    const hornM = mat(L.horns ?? "#efe3c4", { rough: 0.5 });
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 8), hornM); h.position.set(0.45 * s, 1.55, 0); h.rotation.z = -0.45 * s; h.castShadow = true; mh.add(h);
      const ear = box(mh, 0.32, 0.55, 0.16, L.fur ?? "#5b4a6e", 0.62 * s, 1.35, -0.1, 0.06); ear.rotation.z = -0.5 * s;
    }
    // shaggy fur tufts on the shoulders/back
    const tuft = new THREE.Group(); tuft.position.y = -W; this.chest.add(tuft); this.monsterParts.push(tuft);
    for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 + (i % 3) * 0.1, 0), furM); t.position.set(-1 + (i % 4) * 0.66, 3.9 + (i % 2) * 0.15, -0.35 - (i > 3 ? 0.2 : 0)); t.castShadow = true; tuft.add(t); }
    this.monsterParts.forEach((o) => (o.visible = false));
    addWear(this, L);
    if (L.shirtStyle === "hoodie") box(this.chest, 1.5, 0.55, 0.5, L.shirt, 0, 1.92, -0.42, 0.2); // the hood, down behind the neck
    if (L.tall) this.root.scale.setScalar(L.tall);
  }
  /** hide everything but the head (turnaround sheets) */
  onlyHead() { this.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && !this.isHeadPart(o)) o.visible = false; }); }
  private isHeadPart(o: THREE.Object3D) { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p === this.head) return true; return false; }
  setMonster(on: boolean) {
    if (this.isMonster === on) return; this.isMonster = on;
    this.monsterParts.forEach((o) => (o.visible = on)); this.humanParts.forEach((o) => (o.visible = !on || !this.look.fur));
    const sk = mat(on ? (this.look.fur ?? "#5b4a6e") : this.look.skin, { rough: on ? 0.95 : 0.6 });
    this.skinParts.forEach((m) => (m.material = sk));
  }
  setFace(e: Expr, talk = false, blink = false) {
    const skin = this.isMonster ? (this.look.fur ?? "#5b4a6e") : this.look.skin;
    const ex: Expr = this.isMonster && e !== "monsterRoar" ? "monster" : e;
    const t = faceTex(skin, ex, talk, blink && !this.isMonster, this.look.eyeGlow);
    if (this.faceMat.map !== t) { this.faceMat.map = t; this.faceMat.needsUpdate = true; }
    this.faceMat.emissive.set(this.isMonster ? "#ffffff" : "#000000"); this.faceMat.emissiveMap = this.isMonster ? t : null; this.faceMat.emissiveIntensity = this.isMonster ? 0.35 : 0;
  }
}
