// Classic blocky avatar (original designs): 2x2x1 torso, 1x2x1 limbs, rounded head, chunky hair, white-soled shoes,
// soft drawn faces painted onto the round head itself (a thin shell cut from the head's own front, not a flat card).
// Monster form: fur, horns, fangs, claws and glowing eyes swap in per character.
import * as THREE from "three";
import { box, mat, rgeo, canvasTex } from "./mat";
import { bendyBox } from "./bendy";

export type Expr = "happy" | "smile" | "neutral" | "worried" | "scared" | "shocked" | "determined" | "sad" | "talk" | "monster" | "monsterRoar" | "soft" | "smirk" | "proud";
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
const faceShell = (head: THREE.BufferGeometry, size: number, cy: number) => {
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
  hairStyle?: "spiky" | "bob" | "bun" | "cap" | "bald" | "swoop"; cap?: string; logo?: "star" | "key" | "heart" | "bolt" | "none"; logoColor?: string;
  apron?: string; glasses?: boolean;
  fur?: string; horns?: string; eyeGlow?: string; tall?: number;
  /** r6 = story body (default), r15 = jointed dance body (look/dance.ts) */ body?: "r6" | "r15";
  /** R15 only: "bendy" (default) = each limb and the torso is one block that bends smoothly at its joints;
   *  "seams" = separate parts with small gaps, like a stock Roblox R15 avatar */ joints?: "bendy" | "seams";
};

const logoCache = new Map<string, THREE.Texture>();
const shirtTex = (shirt: string, logo: string, lc: string) => {
  const k = shirt + logo + lc;
  if (!logoCache.has(k)) logoCache.set(k, canvasTex(256, 256, (g) => {
    g.fillStyle = shirt; g.fillRect(0, 0, 256, 256);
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
    const sm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 }); sm.map = shirtTex(L.shirt, L.logo ?? "none", L.logoColor ?? "#ffd23a");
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
    if (hs !== "bald" && hs !== "cap") {
      box(hair, 1.42, 0.38, 1.34, hc, 0, 1.32, -0.02, 0.14);
      box(hair, 1.42, 1.0, 0.3, hc, 0, 0.92, -0.55, 0.12);
      box(hair, 0.2, 0.7, 1.2, hc, -0.66, 1.0, -0.05, 0.08); box(hair, 0.2, 0.7, 1.2, hc, 0.66, 1.0, -0.05, 0.08);
      if (hs === "spiky") for (let i = 0; i < 5; i++) { const b = box(hair, 0.42, 0.42, 0.6, hc, -0.5 + i * 0.25, 1.48, 0.38 - (i % 2) * 0.15, 0.1); b.rotation.set(0.5, 0, (i - 2) * 0.22); }
      if (hs === "swoop") { const b = box(hair, 1.2, 0.35, 0.5, hc, 0.1, 1.38, 0.45, 0.14); b.rotation.z = -0.18; }
      if (hs === "bob") { box(hair, 0.32, 1.1, 1.3, hc, -0.72, 0.68, -0.05, 0.12); box(hair, 0.32, 1.1, 1.3, hc, 0.72, 0.68, -0.05, 0.12); box(hair, 1.42, 0.3, 0.3, hc, 0, 1.24, 0.52, 0.1); }
      if (hs === "bun") { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), mat(hc)); b.position.set(0, 1.75, -0.3); b.castShadow = true; hair.add(b); }
    }
    if (hs === "cap") { box(hair, 1.42, 0.42, 1.36, L.cap ?? "#d33", 0, 1.38, 0, 0.16); box(hair, 1.2, 0.1, 0.6, L.cap ?? "#d33", 0, 1.2, 0.85, 0.04); }
    if (L.glasses) for (const x of [-0.3, 0.3]) box(this.head, 0.5, 0.36, 0.06, "#2a2a2a", x, 0.73, 0.62, 0.05).userData.overEyes = true; // glasses cover the eyes on purpose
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
