// Find R15 arm angles that put the character's LEFT hand at a target point (body space, feet at 0,
// +x = character's left, +z = front). Mirror the result for the right arm (twist and out stay, swap sides).
// Run from a project that has three installed:  node solve-arm.mjs <x> <y> <z> [minElbowBend]
import * as THREE from "three";
const D = Math.PI / 180, UPPER = 1.02, LOWER = 0.97; // R15 arm lengths in look/char.ts
function hand(a, bend) {
  const sh = new THREE.Group(); sh.position.set(1.5, 3.9, 0); sh.rotation.set(-a[0] * D, a[1] * D, a[2] * D, "ZXY");
  const fo = new THREE.Group(); fo.position.y = -UPPER; sh.add(fo); fo.rotation.set(-bend * D, 0, 0);
  const h = new THREE.Object3D(); h.position.y = -LOWER; fo.add(h);
  sh.updateMatrixWorld(true);
  return [h.getWorldPosition(new THREE.Vector3()), fo.getWorldPosition(new THREE.Vector3())];
}
const [x, y, z, minB = 0] = process.argv.slice(2).map(Number);
const t = new THREE.Vector3(x, y, z); let best = null;
for (let f = -60; f <= 180; f += 10) for (let tw = -180; tw < 180; tw += 15)
  for (let o = -40; o <= 90; o += 5) for (let b = minB; b <= 150; b += 10) {
    const [h, e] = hand([f, tw, o], b); let c = h.distanceTo(t);
    if (e.x < 1.1) c += 0.5 * (1.1 - e.x); // keep the elbow out of the body
    if (e.z < -0.6) c += -0.6 - e.z;
    if (!best || c < best.c) best = { c, a: [f, tw, o], b };
  }
console.log(`armL: [${best.a.join(", ")}], foreL: ${best.b}   (miss ${best.c.toFixed(2)} studs)`);
