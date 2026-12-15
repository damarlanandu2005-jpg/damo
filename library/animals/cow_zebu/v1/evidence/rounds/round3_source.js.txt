// Indian zebu-style cow in the flat cartoon look of the man. Nose to +x, stands on y = 0, about 1.45 m at the hump.
// Built in three rounds from reference (see library/animals/cow_zebu/v1/evidence/rounds/). Legs are static: there is no walk cycle.
import {THREE, mat, add, box, cyl, ball, group} from './kit.js';
import {strut} from './trackside.js';
const oval = (rx, ry, rz, m, x, y, z, p) => { const o = ball(1, m, x, y, z, p); o.scale.set(rx, ry, rz); return o; };
const ink = () => mat('#17101a', 0.6);
export function zebuCow() {
  const g = group(), hide = mat('#e8dfcf', 0.85), patch = mat('#a8683a', 0.85), shade = mat('#cfc2ad', 0.85), hoof = mat('#3e302a', 0.7), pink = mat('#e0a49a', 0.8), horn = mat('#efe4c8', 0.6);
  // legs: front = straight with a small knee bump; rear = thigh, hock bend, cannon bone. All static.
  for (const z of [-0.19, 0.19]) {
    strut([0.46, 0.84, z], [0.47, 0.46, z], 0.1, hide, g); ball(0.075, hide, 0.47, 0.45, z, g); strut([0.47, 0.45, z], [0.47, 0.09, z], 0.065, hide, g); cyl(0.075, 0.085, 0.1, hoof, 0.47, 0.05, z, g, 10);
    strut([-0.52, 0.88, z], [-0.58, 0.52, z], 0.14, hide, g); ball(0.085, hide, -0.58, 0.5, z, g); strut([-0.58, 0.5, z], [-0.55, 0.09, z], 0.062, hide, g); cyl(0.072, 0.082, 0.1, hoof, -0.55, 0.05, z, g, 10);
  }
  oval(0.9, 0.4, 0.36, hide, 0, 0.99, 0, g); oval(0.3, 0.34, 0.31, hide, 0.5, 0.97, 0, g); oval(0.3, 0.34, 0.32, hide, -0.52, 0.99, 0, g);
  oval(0.24, 0.26, 0.2, hide, 0.4, 1.28, 0, g).rotation.z = 0.3; oval(0.34, 0.2, 0.24, hide, 0.28, 1.2, 0, g).rotation.z = 0.15;   // hump and the ramp that joins it to the back                                         // hump over the shoulders
  oval(0.26, 0.2, 0.385, patch, -0.12, 1.04, 0, g); oval(0.16, 0.14, 0.375, patch, -0.52, 0.9, 0, g); oval(0.14, 0.11, 0.37, patch, 0.5, 0.82, 0, g); oval(0.16, 0.12, 0.21, patch, 0.4, 1.3, 0, g);
  oval(0.13, 0.09, 0.12, pink, -0.42, 0.64, 0, g);                                                             // udder
  const neck = group(0.62, 1.02, 0, g); oval(0.26, 0.15, 0.15, hide, 0.16, 0.0, 0, neck).rotation.z = 0.12;
  oval(0.24, 0.14, 0.07, shade, 0.2, -0.19, 0, neck);                                                             // dewlap
  add(new THREE.TorusGeometry(0.17, 0.03, 8, 24), mat('#c0342c', 0.7), 0.16, 0.0, 0, neck).rotation.set(0, Math.PI / 2, -0.15); ball(0.06, mat('#d8a840', 0.35, 0.7), 0.2, -0.2, 0, neck);
  const head = group(0.4, -0.02, 0, neck);
  oval(0.19, 0.13, 0.12, hide, 0.08, -0.03, 0, head); oval(0.125, 0.085, 0.092, pink, 0.27, -0.08, 0, head);
  for (const s of [-1, 1]) {
    ball(0.045, mat('#ffffff', 0.4), 0.13, 0.03, s * 0.105, head); ball(0.028, ink(), 0.16, 0.03, s * 0.115, head);
    ball(0.017, ink(), 0.375, -0.05, s * 0.04, head); oval(0.05, 0.016, 0.03, ink(), 0.115, 0.075, s * 0.108, head).rotation.z = 0.25;   // nostril, brow
    oval(0.03, 0.11, 0.18, patch, 0.0, -0.03, s * 0.21, head).rotation.x = s * 0.75;                              // drooping ear
    strut([0.0, 0.1, s * 0.07], [-0.02, 0.15, s * 0.17], 0.038, horn, head); strut([-0.02, 0.15, s * 0.17], [0.0, 0.3, s * 0.2], 0.026, horn, head); add(new THREE.ConeGeometry(0.026, 0.09, 8), horn, 0.0, 0.34, s * 0.2, head); oval(0.012, 0.07, 0.1, pink, 0.0, -0.03, s * 0.215, head).rotation.x = s * 0.75;   // horn tip, inner ear
  }
  const tail = group(-0.78, 1.12, 0, g); strut([0, 0, 0], [-0.1, -0.62, 0], 0.026, hide, tail); oval(0.06, 0.15, 0.06, mat('#4a3a30', 0.8), -0.11, -0.74, 0, tail);
  g.userData.update = (t) => { neck.rotation.z = -0.05 - Math.max(0, Math.sin(t * 0.45)) * 0.55; head.rotation.z = Math.sin(t * 5) * 0.03; tail.rotation.x = Math.sin(t * 2.4) * 0.35; };
  return g;
}
