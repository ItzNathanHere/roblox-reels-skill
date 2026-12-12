// The town: a main street of candy-coloured houses behind picket fences, glass towers behind, snowy low-poly
// mountains, puffy clouds; the town-hall square with its clock tower; the forest at the east end of the road.
// One World, switched between day and night.
import * as THREE from "three";
import { registerProp, measureProps } from "./registry";
import { box, mat, canvasTex, rng, glow, rgeo } from "./mat";
import { Char, Look } from "./char";

export const DAY = { top: "#4a8ee6", hor: "#cfe7ff", fog: "#cfe2f6" };
export const NIGHT = { top: "#07103a", hor: "#253a7a", fog: "#1b2a5c" };

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(DAY.top) }, hor: { value: new THREE.Color(DAY.hor) } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.5+0.05,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.7)),1.0); }",
});

// shared, day/night-switched materials
const winDay = new THREE.MeshStandardMaterial({ color: "#bfe6f7", roughness: 0.15, metalness: 0.1 });
const winM = winDay;
const towerTex = (night: boolean, seed: number) => canvasTex(256, 512, (g) => {
  const r = rng(seed);
  g.fillStyle = night ? "#1d2748" : "#8fc3f0"; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 8; x++) {
    if (night) { const on = r() < 0.5; g.fillStyle = on ? (r() < 0.8 ? "#ffd98a" : "#fff1c4") : "#2c3866"; }
    else { const l = r(); g.fillStyle = l < 0.15 ? "#d9efff" : l < 0.3 ? "#7fb2e6" : "#a9d4f7"; }
    g.fillRect(x * 32 + 4, y * 16 + 3, 24, 11);
  }
});
const towerMats: THREE.MeshStandardMaterial[] = [];
const towerTexes: [THREE.Texture, THREE.Texture][] = [];

const checkerTex = () => { const t = canvasTex(256, 256, (g) => {
  g.fillStyle = "#e9e6ee"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c9c4d2"; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(22, 22); return t; };

const roadTex = () => { const t = canvasTex(512, 256, (g) => {
  g.fillStyle = "#4a4f5c"; g.fillRect(0, 0, 512, 256); const r = rng(3);
  for (let i = 0; i < 900; i++) { const l = 66 + r() * 22; g.fillStyle = `rgba(${l},${l + 4},${l + 14},0.5)`; g.fillRect(r() * 512, r() * 256, 3, 3); }
  g.fillStyle = "#f2c230"; g.fillRect(40, 120, 180, 16); g.fillRect(296, 120, 180, 16);
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 1); return t; };

/** One scale for the whole set, measured against the cast (look/char.ts): a person is 5.3 units tall (5.5 with hair),
 *  4 units wide at the arms, hips at 2, shoulders at 3.9. Roughly 1 m = 3 units. Every building, door, window and prop
 *  is sized from these numbers so a person fits through a door with headroom and stands waist-high to a fence.
 *  checkScale() below measures the built world against them; the Proportions composition shows it. */
export const SCALE = {
  person: { h: 5.3, w: 4.0, hips: 2.0, shoulder: 3.9 },
  door: { w: 4.6, h: 7.6 },        // >= 1.25x a person's height with hair (1.43x to the head top), >= person width + 0.5
  storey: 9,                       // floor to floor: door + lintel + floor
  plinth: 0.5,                     // the house's base step; floors and doors start here
  win: { w: 3.4, h: 3.8, sill: 2.6 }, // sill near hip height, window top above head height
  fence: 2.6,                      // about hip height (0.4-0.6x a person)
  lamp: 11,                        // street lamps about 2x a person
  car: 1.6,                        // car body scale: roof just under a person's shoulder
  tree: 1.35,                      // street tree scale: canopy well above heads
};
const S_ = SCALE;

type HouseOpts = { x: number; z: number; face: number; w: number; h: number; wall: string; roof: string; door?: string; storeys?: number; shutters?: string; depth?: number };
/** door: the hinge (rotate .rotation.y negative to swing it open); front: local z of the front wall; winX/sillY: ground-floor
 *  window centre offsets and the top of their sills (local), for props on a window ledge. */
export type House = { g: THREE.Group; door: THREE.Object3D; doorWorld: THREE.Vector3; lock: THREE.Mesh; front: number; doorW: number; doorH: number;
  winX: number; sillY: number; opening: THREE.Mesh; setOpen: (a: number) => void; w: number; d: number };

export class World {
  root = new THREE.Group();
  hemi: THREE.HemisphereLight; sun: THREE.DirectionalLight;
  stars: THREE.Points; clouds = new THREE.Group(); dust: THREE.Points;
  lampGlows: THREE.Sprite[] = []; lampLights: THREE.PointLight[] = [];
  houses: House[] = [];
  cast: Record<string, Char> = {};
  extras: Char[] = [];
  night = false;
  forestThing = new THREE.Group();
  constructor() {
    const R = this.root;
    R.add(new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), skyMat));
    this.hemi = new THREE.HemisphereLight("#dff0ff", "#a6b98e", 1.25); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#fff4e0", 2.6); this.sun.position.set(40, 80, 50); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); const sc = this.sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.far = 300;
    this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.05; this.sun.shadow.radius = 4;
    R.add(this.sun); R.add(this.sun.target);
    // ground
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mat("#6fc150", { rough: 1 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; R.add(grass);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 11), new THREE.MeshStandardMaterial({ map: roadTex(), roughness: 0.9 }));
    road.rotation.x = -Math.PI / 2; road.position.set(60, 0.02, 0); road.receiveShadow = true; R.add(road);
    for (const s of [-1, 1]) { // sidewalks + curbs
      box(R, 400, 0.3, 4.2, "#d9dde6", 60, 0.15, s * 7.6, 0.04);
      for (let i = 0; i < 100; i++) box(R, 0.06, 0.02, 4.0, "#b9bfcc", -140 + i * 4, 0.31, s * 7.6, 0);
    }
    this.street(); this.square(); this.skyline(); this.backdrop(); this.forest(); this.stadium();
    // stars, clouds, dust
    const sp: number[] = []; const r = rng(11);
    for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 1000, Math.sin(e) * 1000, Math.sin(a) * Math.cos(e) * 1000); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, fog: false }));
    this.stars.visible = false; R.add(this.stars);
    const cm = mat("#ffffff", { rough: 1, emissive: 0.25 });
    [[-60, 70, -220], [40, 85, -260], [140, 75, -230], [-150, 90, -280], [90, 60, -180], [220, 80, -260], [-20, 60, -160], [10, 70, 200], [150, 70, 180]].forEach(([x, y, z], i) => {
      const c = new THREE.Group(); c.position.set(x, y, z); this.clouds.add(c);
      const n = 4 + (i % 3);
      for (let j = 0; j < n; j++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(7 + ((j * 7) % 5), 2), cm); s.position.set((j - n / 2) * 8, (j % 2) * 4 + (j === Math.floor(n / 2) ? 5 : 0), (j % 3) * 2); c.add(s); }
    });
    R.add(this.clouds);
    const dp: number[] = []; for (let i = 0; i < 700; i++) dp.push(-60 + r() * 220, r() * 18, -60 + r() * 80);
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: "#ffffff", size: 0.09, transparent: true, opacity: 0.85, depthWrite: false }));
    R.add(this.dust);
    this.makeCast();
  }

  house(o: HouseOpts): House {
    const g = new THREE.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.face; this.root.add(g);
    const W = o.w, H = o.h, D = o.depth ?? 14, P = S_.plinth, DW = S_.door.w, DH = S_.door.h, ST = S_.storey;
    box(g, W, H, D, o.wall, 0, H / 2, 0, 0.1);
    box(g, W + 0.3, P, D + 0.3, "#f3efe6", 0, P / 2, 0, 0.05);
    // gable roof (rise in proportion to the depth)
    const rise = D * 0.4, ov = 1.2;
    const sh = new THREE.Shape(); sh.moveTo(-D / 2 - ov, 0); sh.lineTo(D / 2 + ov, 0); sh.lineTo(0, rise); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: W + 1.6, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 2 }); rg.center();
    const roof = new THREE.Mesh(rg, mat(o.roof, { rough: 0.6 })); roof.rotation.y = Math.PI / 2; roof.position.y = H + rise / 2 - 0.1; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
    box(g, 1.6, 3.2, 1.6, "#c45a42", W * 0.28, H + rise * 0.55, -D * 0.2, 0.1); // chimney
    const zf = D / 2 + 0.06;
    const storeys = o.storeys ?? 2;
    const wx = Math.max(DW / 2 + 0.6 + S_.win.w / 2 + 0.25, W * 0.31), ww = S_.win.w, wh = S_.win.h;
    for (let s = 0; s < storeys; s++) for (let i = 0; i < 3; i++) {
      if (s === 0 && i === 1) continue;
      const x = (i - 1) * wx, y = P + s * ST + S_.win.sill + wh / 2;
      box(g, ww + 0.4, wh + 0.4, 0.3, "#ffffff", x, y, zf, 0.08);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), winM); pane.position.set(x, y, zf + 0.16); g.add(pane);
      box(g, 0.16, wh, 0.12, "#ffffff", x, y, zf + 0.2, 0); box(g, ww, 0.16, 0.12, "#ffffff", x, y + 0.15, zf + 0.2, 0);
      if (o.shutters) { box(g, 0.75, wh + 0.4, 0.18, o.shutters, x - ww / 2 - 0.62, y, zf + 0.05, 0.05); box(g, 0.75, wh + 0.4, 0.18, o.shutters, x + ww / 2 + 0.62, y, zf + 0.05, 0.05); }
      box(g, ww + 0.8, 0.26, 0.7, "#ffffff", x, y - wh / 2 - 0.3, zf + 0.2, 0.05); // sill
    }
    // the doorway: a dark opening in a white frame, and the door on a hinge at its left edge
    const opening = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ color: "#120c18" }));
    opening.position.set(0, P + DH / 2, zf + 0.01); g.add(opening);
    box(g, 0.35, DH + 0.35, 0.3, "#ffffff", -DW / 2 - 0.17, P + DH / 2 + 0.17, zf + 0.04, 0.05);
    box(g, 0.35, DH + 0.35, 0.3, "#ffffff", DW / 2 + 0.17, P + DH / 2 + 0.17, zf + 0.04, 0.05);
    box(g, DW + 0.7, 0.35, 0.3, "#ffffff", 0, P + DH + 0.17, zf + 0.04, 0.05);
    const door = new THREE.Group(); door.position.set(-DW / 2, P, zf + 0.06); g.add(door);
    const dc = o.door ?? "#c9761f";
    box(door, DW, DH, 0.24, dc, DW / 2, DH / 2, 0, 0.07);
    box(door, DW - 1.0, DH * 0.36, 0.1, dc, DW / 2, DH * 0.72, 0.14, 0.05); box(door, DW - 1.0, DH * 0.36, 0.1, dc, DW / 2, DH * 0.28, 0.14, 0.05); // panels
    box(door, 0.18, 0.18, 0.24, "#e9c24a", DW - 0.6, 3.0, 0.16, 0.04); // knob at hand height
    const lock = box(door, 0.6, 0.75, 0.24, "#d8a520", DW - 0.6, 3.7, 0.22, 0.07); lock.visible = false; // optional story prop (outside lock), hidden by default
    box(door, 0.1, 0.24, 0.05, "#3a2a10", DW - 0.6, 3.65, 0.36, 0);
    box(g, DW + 1.6, 0.3, 1.4, "#a7633a", 0, P + DH + 0.75, zf + 0.6, 0.06); // door canopy
    box(g, DW + 1.4, P, 1.8, "#dcd6cc", 0, P / 2, zf + 0.9, 0.05); // step
    const doorWorld = new THREE.Vector3(); g.updateMatrixWorld(true); g.localToWorld(doorWorld.set(0, P, zf));
    const setOpen = (a: number) => { door.rotation.y = -1.6 * a; };
    const h: House = { g, door, doorWorld, lock, front: zf, doorW: DW, doorH: DH, winX: wx, sillY: P + S_.win.sill - 0.17, opening, setOpen, w: W, d: D };
    Object.defineProperty(g.userData, "house", { value: h, enumerable: false }); this.houses.push(h); return h;
  }
  /** picket fence from x0 to x1, with a gap (gate opening) at each x in gaps, gapW wide */
  fence(x0: number, x1: number, z: number, gaps: number[] = [], gapW = 6.2) {
    const g = registerProp(new THREE.Group(), "fence", "picket fence"); this.root.add(g); const F = S_.fence;
    const runs: [number, number][] = []; let a = x0;
    for (const c of [...gaps].sort((p, q) => p - q)) { if (c - gapW / 2 > a) runs.push([a, c - gapW / 2]); a = c + gapW / 2; }
    if (a < x1) runs.push([a, x1]);
    for (const [r0, r1] of runs) {
      for (let x = r0; x <= r1 + 0.01; x += 1.3) box(g, 0.36, F, 0.22, "#ffffff", x, F / 2, z, 0.06);
      box(g, r1 - r0, 0.22, 0.14, "#ffffff", (r0 + r1) / 2, F * 0.38, z, 0.03); box(g, r1 - r0, 0.22, 0.14, "#ffffff", (r0 + r1) / 2, F * 0.76, z, 0.03);
      for (const x of [r0, r1]) box(g, 0.55, F + 0.35, 0.4, "#ffffff", x, (F + 0.35) / 2, z, 0.08); // gate posts
    }
  }
  tree(x: number, z: number, s = S_.tree, dark = false) {
    const t = registerProp(new THREE.Group(), "tree", s === S_.tree ? "street tree" : "big tree"); this.root.add(t);
    box(t, 0.7 * s, 3 * s, 0.7 * s, "#8a5a36", x, 1.5 * s, z, 0.1);
    const m = mat(dark ? "#2f6b3a" : "#4cae4a", { flat: true, rough: 0.9 });
    const a = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 * s, 0), m); a.position.set(x, 4.4 * s, z); a.castShadow = true; a.rotation.set(x, z, 0); t.add(a);
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 * s, 0), m); b.position.set(x + 0.6 * s, 5.8 * s, z - 0.3 * s); b.castShadow = true; t.add(b);
  }
  pine(x: number, z: number, s = 1) {
    box(this.root, 0.6 * s, 2 * s, 0.6 * s, "#6b4426", x, 1 * s, z, 0.05);
    const m = mat("#245c3a", { flat: true, rough: 0.9 });
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.6 - i * 0.6) * s, 3 * s, 6), m); c.position.set(x, (2.8 + i * 1.6) * s, z); c.castShadow = true; this.root.add(c); }
  }
  lamp(x: number, z: number, side: number) {
    const L = S_.lamp, k = L / 7, R = registerProp(new THREE.Group(), "lamp", "street lamp"); this.root.add(R);
    box(R, 0.7, 0.6, 0.7, "#2f3540", x, 0.3, z, 0.1);
    box(R, 0.4, L, 0.4, "#2f3540", x, L / 2, z, 0.1);
    box(R, 0.32, 0.32, 2.0 * k, "#2f3540", x, L, z - side * 0.9 * k, 0.06);
    box(R, 1.5, 0.45, 1.1, "#2f3540", x, L - 0.2, z - side * 1.8 * k, 0.1);
    const bulb = box(R, 1.1, 0.14, 0.75, mat("#fff4cf", { emissive: 1.2 }), x, L - 0.45, z - side * 1.8 * k, 0.04);
    const gl = glow(R, "#ffd98a", 6.5, x, L - 0.8, z - side * 1.8 * k, 0.7); gl.visible = false; this.lampGlows.push(gl);
    return bulb;
  }
  car(x: number, z: number, color: string, ry = 0) {
    const g = registerProp(new THREE.Group(), "car", "car"); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(S_.car); this.root.add(g);
    box(g, 5, 1.4, 2.4, color, 0, 1.2, 0, 0.3); box(g, 2.8, 1.1, 2.2, "#a9e3f2", -0.3, 2.35, 0, 0.25);
    for (const [a, b] of [[-1.6, 1.15], [1.6, 1.15], [-1.6, -1.15], [1.6, -1.15]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), mat("#22252c")); w.rotation.x = Math.PI / 2; w.position.set(a, 0.55, b); g.add(w); }
    return g;
  }
  street() {
    const walls = ["#ffd447", "#ffa24c", "#ff8fb1", "#8fd3ff", "#b49cff", "#7fe0a8", "#fff1c9", "#ff6f61"];
    const roofs = ["#e8433a", "#f26b2c", "#7a4bd6", "#3a7bd5", "#8a4a2a", "#e8433a", "#6b4a3a", "#2f8f6a"];
    // houses sit back from the fence (front wall at |z| 14) so there is a front yard and a path to each door
    const N = 8, SP = 17, HW = 15.2, HZ = 21, HH = S_.plinth + 2 * S_.storey + 0.5;
    const nx: number[] = [], sx: number[] = [];
    for (let i = 0; i < N; i++) {
      nx.push(-40 + i * SP); sx.push(-33 + i * SP);
      this.house({ x: nx[i], z: -HZ, face: 0, w: HW, h: HH, wall: walls[i % 8], roof: roofs[i % 8], shutters: i % 3 === 1 ? "#a8622f" : undefined });
      this.house({ x: sx[i], z: HZ, face: Math.PI, w: HW, h: HH, wall: walls[(i + 4) % 8], roof: roofs[(i + 3) % 8], shutters: i % 3 === 2 ? "#4b6fb0" : undefined });
    }
    this.fence(-48, nx[N - 1] + 8, -10.3, nx); this.fence(-41, sx[N - 1] + 8, 10.3, sx);
    // garden paths from each door to the gate
    for (const [xs, s] of [[nx, -1], [sx, 1]] as const) for (const x of xs) box(this.root, 3.6, 0.08, 3.9, "#e6ddd0", x, 0.04, s * 12.1, 0.02);
    // lamps at the back of the sidewalk, between the doors (never in front of one), heads out over the sidewalk
    for (let i = 0; i < N; i++) { this.lamp(nx[i] + SP / 2, -9.2, -1); this.lamp(sx[i] + SP / 2, 9.2, 1); }
    // trees in the front-yard corners between houses
    for (let i = 0; i <= N; i++) { this.tree(nx[0] - SP / 2 + i * SP, -12.2); this.tree(sx[0] - SP / 2 + i * SP, 12.2); }
    // flower beds behind fences (not on the paths)
    const r = rng(5), fl = ["#ff5a7a", "#ffd23a", "#ffffff", "#b07aff"];
    for (let i = 0; i < 110; i++) {
      const side = i % 2 ? -1 : 1, xs = side < 0 ? nx : sx, x = -46 + r() * (N * SP);
      if (xs.some((c) => Math.abs(c - x) < 3)) continue;
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), mat(fl[i % 4], { flat: true })); s.position.set(x, 0.5, side * (11 + r() * 1.6)); this.root.add(s);
    }
    this.car(-14, 2.7, "#e8433a"); this.car(30, -2.7, "#3a7bd5", Math.PI);
  }
  square() {
    // the town-hall square, west end of the street (x -95)
    const cx = -95, cz = 0;
    const pl = new THREE.Mesh(new THREE.CircleGeometry(34, 48), new THREE.MeshStandardMaterial({ map: checkerTex(), roughness: 0.55 }));
    pl.rotation.x = -Math.PI / 2; pl.position.set(cx, 0.03, cz); pl.receiveShadow = true; this.root.add(pl);
    const ring = new THREE.Mesh(new THREE.RingGeometry(12, 12.5, 64), mat("#4a7be0")); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.05, cz); this.root.add(ring);
    // town hall facing +x (toward the street)
    const g = new THREE.Group(); g.position.set(cx - 26, 0, cz); g.rotation.y = Math.PI / 2; g.scale.setScalar(1.4); this.root.add(g);
    box(g, 26, 10, 10, "#f1ede4", 0, 5, -2, 0.1);
    box(g, 27, 1, 11, "#ffffff", 0, 10.4, -2, 0.08);
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 8.6, 16), mat("#ffffff", { rough: 0.5 })); c.position.set(-8.5 + i * 3.4, 5, 3.6); c.castShadow = true; g.add(c); }
    box(g, 22, 0.6, 3, "#e4ded2", 0, 0.3, 4.2, 0.05); box(g, 20, 0.6, 2, "#e4ded2", 0, 0.9, 3.6, 0.05);
    const sh = new THREE.Shape(); sh.moveTo(-12, 0); sh.lineTo(12, 0); sh.lineTo(0, 3.6); sh.closePath();
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false }), mat("#ffffff")); ped.position.set(0, 10.9, 2.6); ped.castShadow = true; g.add(ped);
    box(g, 4.0, 5.8, 0.4, "#7b4a2a", 0, 1.2 + 2.9, 3.1, 0.05); // doors: 5.6 x 8.1 at the hall's 1.4 scale
    // clock tower
    box(g, 5.4, 9, 5.4, "#f1ede4", 0, 15.5, -2, 0.1);
    const clock = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => {
      c.fillStyle = "#fffdf6"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = "#2a2a35"; c.lineWidth = 10; c.stroke();
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.lineWidth = 8; c.beginPath(); c.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); c.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); c.stroke(); }
      c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(128, 128); c.lineTo(180, 150); c.stroke();
    }), emissive: "#fff6d0", emissiveIntensity: 0.15 }));
    clock.position.set(0, 16.5, 0.75); g.add(clock);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(4.4, 5, 4), mat("#2f8f7a", { rough: 0.5 })); cap.rotation.y = Math.PI / 4; cap.position.set(0, 22.5, -2); cap.castShadow = true; g.add(cap);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), mat("#ffcf3a", { metal: 0.6, rough: 0.3 })); ball.position.set(0, 25.2, -2); g.add(ball);
    const seal = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), mat("#ffcf3a", { metal: 0.5, rough: 0.3 })); seal.position.set(0, 12.2, 3.35); g.add(seal);
    // fountain
    const f1 = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.3, 1.1, 32), mat("#d9d5dc")); f1.position.set(cx + 6, 0.55, cz - 15); f1.castShadow = true; this.root.add(f1);
    const fw = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.2, 32), mat("#6cc6ff", { rough: 0.1 })); fw.position.set(cx + 6, 1.0, cz - 15); this.root.add(fw);
    const f2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 3, 16), mat("#d9d5dc")); f2.position.set(cx + 6, 2, cz - 15); this.root.add(f2);
    for (const [x, z] of [[cx - 10, cz + 22], [cx + 12, cz + 22], [cx - 10, cz - 24], [cx + 14, cz - 26]]) this.tree(x, z, 1.6);
    for (const [x, z] of [[cx + 4, cz + 14], [cx - 14, cz + 14], [cx - 14, cz - 14]]) this.lamp(x, z, 1);
  }
  skyline() {
    const r = rng(21);
    const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 14; i++) spots.push([-120 + i * 22 + r() * 6, -70 - r() * 30, 10 + r() * 8, 40 + r() * 50]);
    for (let i = 0; i < 8; i++) spots.push([-60 + i * 30 + r() * 8, 75 + r() * 25, 10 + r() * 6, 35 + r() * 40]);
    for (let i = 0; i < 6; i++) spots.push([-150 - r() * 20, -60 + i * 22, 12, 40 + r() * 40]);
    spots.forEach(([x, z, w, h], i) => {
      const td = towerTex(false, i + 1), tn = towerTex(true, i + 1);
      [td, tn].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 12, h / 26); });
      towerTexes.push([td, tn]);
      const m = new THREE.MeshStandardMaterial({ map: td, roughness: 0.25, metalness: 0.2, emissive: "#ffffff", emissiveMap: tn, emissiveIntensity: 0 });
      towerMats.push(m);
      const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); t.position.set(x, h / 2, z); t.castShadow = true; this.root.add(t);
      box(this.root, w + 0.6, 1, w + 0.6, "#dfe6f0", x, h + 0.5, z, 0.1);
    });
  }
  backdrop() {
    const r = rng(9);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + r() * 0.1, d = 420 + r() * 120, h = 110 + r() * 130, rad = 80 + r() * 60;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 5 + (i % 3)), mat("#8ea3cf", { flat: true, rough: 1 })); m.position.set(x, h / 2 - 2, z); m.rotation.y = r() * 3; this.root.add(m);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.36, h * 0.36, 5 + (i % 3)), mat("#ffffff", { flat: true, rough: 1 })); cap.position.set(x, h - h * 0.18 - 2 + 0.5, z); cap.rotation.y = m.rotation.y; this.root.add(cap);
    }
    for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = 170 + r() * 120; this.tree(Math.cos(a) * d, Math.sin(a) * d, 1.6 + r()); }
  }
  forest() {
    // dark pines at the east end of the road (x 110+) and the forest gate
    const r = rng(77);
    for (let i = 0; i < 90; i++) this.pine(112 + r() * 70, -40 + r() * 80, 1.4 + r() * 0.9);
    const gate = new THREE.Group(); gate.position.set(106, 0, 0); this.root.add(gate);
    box(gate, 0.8, 7, 0.8, "#3a3a44", 0, 3.5, -5.8, 0.1); box(gate, 0.8, 7, 0.8, "#3a3a44", 0, 3.5, 5.8, 0.1);
    for (let i = 0; i < 11; i++) box(gate, 0.2, 5.6, 0.2, "#3a3a44", 0, 2.9, -5 + i * 1, 0.04);
    box(gate, 0.3, 0.3, 11.6, "#3a3a44", 0, 5.6, 0, 0.04); box(gate, 0.3, 0.3, 11.6, "#3a3a44", 0, 1.0, 0, 0.04);
    // the tall thing: a silhouette with two pale eyes
    const T = this.forestThing; T.position.set(128, 0, 0); this.root.add(T);
    const blk = new THREE.MeshBasicMaterial({ color: "#05060a" });
    const body = new THREE.Mesh(new THREE.BoxGeometry(3, 22, 2), blk); body.position.y = 11; T.add(body);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 2.4), blk); hd.position.y = 24; T.add(hd);
    for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 18, 0.9), blk); arm.position.set(2.2 * s, 13, 0); arm.rotation.z = 0.06 * s; T.add(arm); }
    const eyeM = new THREE.MeshBasicMaterial({ color: "#f4f7ff" });
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.1), eyeM); e.position.set(0.75 * s, 24.4, -1.25); T.add(e); glow(T, "#cfe0ff", 2.2, 0.75 * s, 24.4, -1.4, 0.6); }
    T.rotation.y = -Math.PI / 2; T.visible = false;
  }

  crowd: Char[] = [];
  stadium() {
    // a sports field south of town (z -170): grass stripes, white lines, a track lane, rainbow bleachers with a crowd
    const S = new THREE.Group(); S.position.set(40, 0, -170); this.root.add(S);
    const f = canvasTex(512, 512, (g) => {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#57c84d" : "#4dbb45"; g.fillRect(0, i * 64, 512, 64); }
    }); f.wrapS = f.wrapT = THREE.RepeatWrapping; f.repeat.set(2, 2);
    const fld = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.MeshStandardMaterial({ map: f, roughness: 1 })); fld.rotation.x = -Math.PI / 2; fld.position.y = 0.04; fld.receiveShadow = true; S.add(fld);
    const line = (w: number, d: number, x: number, z: number) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat("#ffffff", { rough: 0.9 })); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.06, z); l.receiveShadow = true; S.add(l); };
    for (const z of [-30, -10, 10, 30]) line(84, 0.35, 0, z);
    line(0.35, 60, -42, 0); line(0.35, 60, 42, 0);
    // track lane in orange with yellow edge (finish lane)
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(84, 3.2), mat("#ff8a3a", { rough: 0.9 })); tr.rotation.x = -Math.PI / 2; tr.position.set(0, 0.07, 20); tr.receiveShadow = true; S.add(tr);
    line(84, 0.3, 0, 18.4);
    // bleachers on the far side, steps in rainbow stripes, crowd sitting/standing on them
    const cols = ["#ff5a5a", "#ff9a3c", "#ffd447", "#5ccf6b", "#4aa3ff", "#9a6cff"];
    const steps = 6;
    for (let i = 0; i < steps; i++) box(S, 70, 1.2, 2.4, cols[i % 6], 0, 0.6 + i * 1.2, -38 - i * 2.4, 0.06);
    for (let i = 0; i < steps; i++) box(S, 70, 1.2 * (i + 1), 2.4, "#e6e9f2", 0, 0.6 * (i + 1) - 0.01, -38 - i * 2.4 - 0.001, 0.02).scale.set(0.999, 0.999, 0.999);
    // side posts with flags and bunting
    const flagT = canvasTex(128, 80, (g) => { g.fillStyle = "#e8433a"; g.fillRect(0, 0, 128, 80); g.fillStyle = "#ffffff"; g.fillRect(0, 28, 128, 24); });
    for (const x of [-38, 38]) {
      box(S, 0.4, 16, 0.4, "#eef0f5", x, 8, -34, 0.1);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.5), new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide })); fl.position.set(x + 2.1 * Math.sign(-x), 14.6, -34); S.add(fl);
    }
    const bc = ["#ff5a5a", "#ffd447", "#4aa3ff", "#5ccf6b", "#ff8fb1"];
    for (let i = 0; i < 26; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 3), mat(bc[i % 5])); t.rotation.z = Math.PI; t.position.set(-37 + i * 2.95, 12.6 - Math.sin((i / 25) * Math.PI) * 1.6, -34); S.add(t); }
    // finish arch at the near end of the lane
    box(S, 1, 10, 1, "#2f7bf2", -6, 5, 20, 0.15); box(S, 1, 10, 1, "#2f7bf2", 6, 5, 20, 0.15);
    const banner = new THREE.Mesh(rgeo(13, 2.2, 0.6, 0.2), [mat("#ff7a1a"), mat("#ff7a1a"), mat("#ff7a1a"), mat("#ff7a1a"), new THREE.MeshStandardMaterial({ map: canvasTex(512, 96, (g) => { g.fillStyle = "#ff7a1a"; g.fillRect(0, 0, 512, 96); g.fillStyle = "#fff"; g.font = "900 64px Montserrat, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FINISH", 256, 50); }) }), mat("#ff7a1a")]);
    banner.position.set(0, 10.4, 20); banner.castShadow = true; S.add(banner);
    // towers right behind the stadium so the skyline frames it
    const r = rng(404);
    for (let i = 0; i < 7; i++) {
      const w = 10 + r() * 6, h = 40 + r() * 45, x = -60 + i * 20 + r() * 6, z = -80 - r() * 20;
      const t = towerTex(false, 90 + i); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 12, h / 26);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.2 })); m.position.set(x, h / 2, z); m.castShadow = true; S.add(m);
    }
    for (let i = 0; i < 12; i++) this.treeAt(S, -50 + i * 9, -62 - (i % 2) * 4, 1.1);
    // crowd
    const L = (o: Partial<Look>): Look => ({ skin: "#f3c9a2", shirt: "#5b8def", pants: "#2c3e70", hair: "#4a2c1a", ...o });
    const shirts = ["#ff6f61", "#ffd447", "#8fd3ff", "#b49cff", "#7fe0a8", "#ff8fb1", "#f26b2c", "#3fbf6a", "#ffffff", "#2f7bf2"];
    const skins = ["#f3c9a2", "#c98b5e", "#8d5a3b", "#e8b48f", "#6b4430", "#f0d0b0"];
    const hs: Look["hairStyle"][] = ["spiky", "bob", "swoop", "bun", "cap", "spiky"];
    let n = 0;
    for (let row = 0; row < 5; row++) for (let i = 0; i < 13; i++) {
      if (r() < 0.12) continue;
      const c = new Char(L({ skin: skins[(n * 7) % 6], shirt: shirts[(n * 3) % 10], pants: ["#2c3e70", "#4a3f35", "#3d4352", "#7a2a3a"][n % 4], hair: ["#1c1410", "#5a3420", "#d9a54a", "#7a4a2a", "#e0782a"][n % 5], hairStyle: hs[n % 6], cap: shirts[(n + 5) % 10], logo: n % 4 === 0 ? "star" : "none" }));
      c.root.position.set(-30 + i * 5 + (row % 2) * 2.5 + (r() - 0.5), 1.2 + row * 1.2, -38.4 - row * 2.4);
      c.root.userData.seed = n * 3.7; c.root.userData.cheer = r() < 0.45;
      S.add(c.root); this.crowd.push(c); n++;
    }
  }
  treeAt(p: THREE.Object3D, x: number, z: number, s = 1) {
    box(p, 0.7 * s, 3 * s, 0.7 * s, "#8a5a36", x, 1.5 * s, z, 0.1);
    const m = mat("#4cae4a", { flat: true, rough: 0.9 });
    const a = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 * s, 0), m); a.position.set(x, 4.4 * s, z); a.castShadow = true; a.rotation.set(x, z, 0); p.add(a);
  }
  makeCast() {
    const L = (o: Partial<Look>): Look => ({ skin: "#f3c9a2", shirt: "#5b8def", pants: "#2c3e70", hair: "#4a2c1a", ...o });
    const c = this.cast;
    c.hero = new Char(L({ shirt: "#19b8a6", logo: "bolt", logoColor: "#ffe14a", pants: "#2a3352", hair: "#e0782a", hairStyle: "spiky" }));
    c.milo = new Char(L({ skin: "#c98b5e", shirt: "#3fbf6a", logo: "star", logoColor: "#ffffff", pants: "#4a3f35", hair: "#1c1410", hairStyle: "swoop", fur: "#a0703c", horns: "#ffe6b0", eyeGlow: "#ffe14a" }));
    c.grandma = new Char(L({ skin: "#f0cfb4", shirt: "#b26ad6", logo: "heart", logoColor: "#ffc1d9", pants: "#6a5a8a", hair: "#d9d9e0", hairStyle: "bun", glasses: true, fur: "#7b6aa8", horns: "#f2e9ff", eyeGlow: "#9dfcff" }));
    c.baker = new Char(L({ skin: "#e8b48f", shirt: "#ffffff", apron: "#f4e3c8", pants: "#5b5f6b", hair: "#7a4a2a", hairStyle: "cap", cap: "#ffffff", fur: "#b84a3a", horns: "#fff0c8", eyeGlow: "#ffef6a" }));
    c.mailman = new Char(L({ skin: "#8d5a3b", shirt: "#2f5fb0", pants: "#24344f", hair: "#151515", hairStyle: "cap", cap: "#2f5fb0", fur: "#3f6a4a", horns: "#e8f0d0", eyeGlow: "#b6ff5a" }));
    Object.values(c).forEach((ch) => this.root.add(ch.root));
    const shirts = ["#ff6f61", "#ffd447", "#8fd3ff", "#b49cff", "#7fe0a8", "#ff8fb1", "#f26b2c", "#3fbf6a"];
    const furs = ["#5b4a6e", "#3f6a4a", "#7a3a4a", "#4a5a8a", "#8a6a3a", "#2f4f5f"];
    const hs: Look["hairStyle"][] = ["spiky", "bob", "swoop", "bun", "cap"];
    const skins = ["#f3c9a2", "#c98b5e", "#8d5a3b", "#e8b48f", "#f0d0b0"];
    for (let i = 0; i < 20; i++) {
      const e = new Char(L({ skin: skins[i % 5], shirt: shirts[i % 8], pants: ["#2c3e70", "#4a3f35", "#3d4352"][i % 3], hair: ["#1c1410", "#5a3420", "#d9a54a", "#7a4a2a"][i % 4], hairStyle: hs[i % 5], cap: shirts[(i + 3) % 8], logo: i % 3 === 0 ? "star" : "none", fur: furs[i % 6], eyeGlow: i % 2 ? "#ffe14a" : "#ff6a5a" }));
      e.root.userData.seed = i * 7.3; this.extras.push(e); this.root.add(e.root);
    }
  }
  setNight(on: boolean) {
    if (this.night === on) return; this.night = on;
    const P = on ? NIGHT : DAY;
    skyMat.uniforms.top.value.set(P.top); skyMat.uniforms.hor.value.set(P.hor);
    this.hemi.color.set(on ? "#8a9ef0" : "#dff0ff"); this.hemi.groundColor.set(on ? "#1e2440" : "#a6b98e"); this.hemi.intensity = on ? 1.5 : 1.25;
    this.sun.color.set(on ? "#9fb4ff" : "#fff4e0"); this.sun.intensity = on ? 1.3 : 2.6;
    this.sun.position.set(on ? -50 : 40, on ? 70 : 80, on ? 40 : 50);
    this.stars.visible = on; this.clouds.visible = !on;
    winM.color.set(on ? "#ffcf6a" : "#bfe6f7"); winM.emissive.set(on ? "#ffb347" : "#000000"); winM.emissiveIntensity = on ? 1.3 : 0;
    towerMats.forEach((m, i) => { m.map = towerTexes[i][on ? 1 : 0]; m.emissiveIntensity = on ? 0.55 : 0; m.needsUpdate = true; });
    this.lampGlows.forEach((g) => (g.visible = on));
    (this.dust.material as THREE.PointsMaterial).color.set(on ? "#cfe0ff" : "#ffffff");
  }
}

/** Measures the built world against the cast and returns one line per rule ("OK ..." or "FAIL ..."). Run it through the
 *  Proportions composition (prints to the render log) after any change to the set, the cast or a story's own props. */
export const checkScale = (w: World): string[] => {
  const out: string[] = [], P = SCALE.person;
  const ok = (pass: boolean, msg: string) => out.push(`${pass ? "OK  " : "FAIL"} ${msg}`);
  const probe = new Char({ skin: "#fff", shirt: "#fff", pants: "#fff", hair: "#fff", hairStyle: "spiky" });
  probe.monsterParts.forEach((o) => o.removeFromParent()); probe.root.updateMatrixWorld(true); // human form, tallest hair
  const pb = new THREE.Box3().setFromObject(probe.root); const ph = pb.max.y - pb.min.y, pw = pb.max.x - pb.min.x;
  ok(Math.abs(ph - P.h) < 0.6, `person measures ${ph.toFixed(2)} tall with hair x ${pw.toFixed(2)} wide (SCALE.person ${P.h} x ${P.w})`);
  for (const [i, h] of w.houses.entries()) {
    if (h.doorH < 1.25 * ph || h.doorW < pw + 0.5) ok(false, `house ${i}: door ${h.doorW} x ${h.doorH} is too small for a ${ph.toFixed(1)}-tall person`);
  }
  const h0 = w.houses[0];
  if (h0) {
    ok(h0.doorH >= 1.25 * ph, `door height ${h0.doorH} = ${(h0.doorH / ph).toFixed(2)}x a person with hair (>= 1.25)`);
    ok(h0.doorW >= pw + 0.5, `door width ${h0.doorW} vs person width ${pw.toFixed(1)} (>= +0.5)`);
    ok(SCALE.storey >= h0.doorH + 1.2, `storey ${SCALE.storey} >= door + 1.2`);
    ok(h0.sillY - SCALE.plinth >= P.hips * 0.8 && h0.sillY - SCALE.plinth <= P.shoulder, `window sill ${(h0.sillY - SCALE.plinth).toFixed(1)} above the floor: between hips and shoulders`);
    ok(SCALE.win.sill + SCALE.win.h >= ph, `window top ${(SCALE.win.sill + SCALE.win.h).toFixed(1)} above head height`);
  }
  // every registered prop (fences, lamps, cars, trees here; a story's own props too), measured from its built geometry
  out.push(...measureProps(w.root, ph));
  return out;
};
