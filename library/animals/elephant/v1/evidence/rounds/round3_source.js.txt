// Indian elephant in the flat cartoon look. Nose to +x, stands on y = 0, about 2.7 m at the shoulder. Legs are static (no walk cycle).
// The trunk is a chain of nested joints; ears, trunk, tail and head move in one idle loop driven only by time.
import {THREE, mat, add, cyl, ball, group} from './kit.js';
import {strut} from './trackside.js';
const oval = (rx, ry, rz, m, x, y, z, p) => { const o = ball(1, m, x, y, z, p); o.scale.set(rx, ry, rz); return o; };
const ink = () => mat('#17101a', 0.6);
export function elephant() {
  const g = group(), skin = mat('#938f96', 0.9), dark = mat('#74707a', 0.9), pale = mat('#a9a5ad', 0.9), pink = mat('#c4a0a4', 0.85), nail = mat('#e8dcc4', 0.7), ivory = mat('#f0e6cc', 0.55);
  for (const [x, z] of [[0.85, 0.5], [0.85, -0.5], [-0.85, 0.5], [-0.85, -0.5]]) {
    cyl(0.29, 0.33, 1.5, skin, x, 0.89, z, g, 14); for (const ry of [0.5, 1.15]) add(new THREE.TorusGeometry(0.31 - ry * 0.015, 0.022, 6, 20), dark, x, ry, z, g).rotation.x = Math.PI / 2;   // skin folds oval(0.4, 0.14, 0.4, dark, x, 0.14, z, g);
    for (const a of [-0.5, 0, 0.5]) oval(0.06, 0.06, 0.045, nail, x + 0.36, 0.08, z + a * 0.22, g);
  }
  oval(1.25, 0.92, 0.8, skin, 0, 2.3, 0, g); oval(0.55, 0.72, 0.62, skin, 0.9, 2.4, 0, g); oval(0.6, 0.75, 0.64, skin, -0.85, 2.33, 0, g);
  oval(0.9, 0.16, 0.62, pale, 0.0, 1.55, 0, g);
  const head = group(1.4, 2.7, 0, g); head.scale.setScalar(1.25);
  oval(0.5, 0.58, 0.46, skin, 0.0, 0.0, 0, head); oval(0.3, 0.22, 0.22, skin, 0.15, 0.5, 0.12, head); oval(0.3, 0.22, 0.22, skin, 0.15, 0.5, -0.12, head);
  const ears = [-1, 1].map((s) => { const e = group(-0.15, 0.28, s * 0.4, head); oval(0.06, 0.62, 0.56, skin, 0, -0.3, s * 0.4, e); oval(0.035, 0.5, 0.44, pink, 0.0, -0.3, s * 0.41, e); e.rotation.y = s * 0.4; return e; });
  for (const s of [-1, 1]) { ball(0.06, mat('#ffffff', 0.4), 0.38, 0.12, s * 0.36, head); ball(0.035, ink(), 0.42, 0.12, s * 0.38, head); oval(0.09, 0.025, 0.05, dark, 0.36, 0.2, s * 0.37, head).rotation.z = 0.25; strut([0.42, -0.25, s * 0.2], [0.68, -0.5, s * 0.25], 0.07, ivory, head); }
  let tip = group(0.45, -0.2, 0, head); const chain = [];
  for (let i = 0; i < 5; i++) { const L = 0.28, r1 = 0.26 - i * 0.028, r2 = 0.26 - (i + 1) * 0.028; cyl(r2, r1, L, skin, 0, -L / 2, 0, tip, 12); chain.push(tip); const nx = group(0, -L, 0, tip); ball(r2, skin, 0, 0, 0, nx); tip = nx; }
  oval(0.07, 0.04, 0.07, pink, 0.0, -0.04, 0, tip); oval(0.035, 0.05, 0.03, skin, 0.09, 0.0, 0, tip).rotation.z = -0.4;   // trunk finger
  const tail = group(-1.45, 2.55, 0, g); strut([0, 0, 0], [-0.1, -0.9, 0], 0.03, dark, tail); oval(0.06, 0.16, 0.06, ink(), -0.11, -1.0, 0, tail);
  g.scale.setScalar(0.85);
  g.userData.update = (t) => {
    chain.forEach((c, i) => { c.rotation.z = [0.2, 0.05, 0.08, 0.2, 0.32][i] + Math.sin(t * 1.1 - i * 0.5) * 0.08; });
    ears.forEach((e, k) => { const s = k ? 1 : -1; e.rotation.y = s * (0.4 + Math.sin(t * 2.4) * 0.28); });
    tail.rotation.x = Math.sin(t * 1.7) * 0.3; head.rotation.z = Math.sin(t * 0.8) * 0.05; head.rotation.y = Math.sin(t * 0.5) * 0.12;
  };
  return g;
}
