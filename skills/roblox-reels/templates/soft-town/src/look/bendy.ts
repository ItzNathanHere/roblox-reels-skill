// Bendy limbs for the R15 dance body: one rounded block per limb that bends smoothly at its joints instead of
// separate parts with seams. Each block is a THREE.SkinnedMesh whose "bones" are the character's own joint groups
// (arm -> fore -> hand, leg -> shin, hips -> chest), so setPose() in look/dance.ts drives it unchanged.
//
// Weights depend only on the rest height of each vertex, so two blocks built over the same joints (a sleeve and a
// bare forearm, a shirt and the pants under it) bend identically and stay joined where they meet.
import * as THREE from "three";

export type Joint = { y: number; w: number }; // joint height in character space (rest pose) and blend width

/** A rounded box, finely sliced along its height so it can bend, as a skinned mesh on `bones`.
 *  `cx, y0, y1, cz`: centre x/z and top/bottom heights in character space (rest pose, root at the origin).
 *  `joints[i]` is the joint between bones[i] and bones[i+1]. Call after the joint groups are placed. */
export const bendyBox = (root: THREE.Object3D, bones: THREE.Object3D[], joints: Joint[], m: THREE.Material,
  w: number, d: number, cx: number, y0: number, y1: number, cz: number, r = 0.1, slices = 28) => {
  const h = y0 - y1, g = new THREE.BoxGeometry(w, h, d, 6, slices, 6);
  const pos = g.attributes.position as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
  const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r, v = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3();
  const si: number[] = [], sw: number[] = [];
  const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // round the edges: pull each vertex onto a radius-r shell around the inner box
    q.set(Math.max(-ix, Math.min(ix, v.x)), Math.max(-iy, Math.min(iy, v.y)), Math.max(-iz, Math.min(iz, v.z)));
    n.subVectors(v, q); if (n.lengthSq() > 1e-9) { n.normalize(); v.copy(q).addScaledVector(n, r); nor.setXYZ(i, n.x, n.y, n.z); }
    const y = v.y + (y0 + y1) / 2; pos.setXYZ(i, v.x + cx, y, v.z + cz);
    // weights: t_k goes 0 -> 1 across joint k (top to bottom); bone k gets t_k - t_(k+1)
    const t = joints.map((j) => ss(j.y + j.w / 2, j.y - j.w / 2, y));
    const wts = bones.map((_, k) => (k === 0 ? 1 : t[k - 1]) - (k < t.length ? t[k] : 0));
    const top = wts.map((x, k) => [x, k] as const).sort((a, b) => b[0] - a[0]).slice(0, 2);
    const s = top[0][0] + top[1][0] || 1;
    si.push(top[0][1], top[1][1], 0, 0); sw.push(top[0][0] / s, top[1][0] / s, 0, 0);
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  const mesh = new THREE.SkinnedMesh(g, m);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  root.add(mesh); root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones as THREE.Bone[]), mesh.matrixWorld);
  return mesh;
};
