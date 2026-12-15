// Macaque monkey sitting and eating a banana, flat cartoon look. Nose to +x, sits on y = 0. About 0.6 m tall sitting. No walk or climb cycle.
import {THREE, mat, add, ball, group} from './kit.js';
import {strut} from './trackside.js';
const oval = (rx, ry, rz, m, x, y, z, p) => { const o = ball(1, m, x, y, z, p); o.scale.set(rx, ry, rz); return o; };
const ink = () => mat('#17101a', 0.6);
export function macaque() {
  const g = group(), fur = mat('#8f7b62', 0.95), dark = mat('#6a5844', 0.95), face = mat('#dba68c', 0.8), pale = mat('#b9a58a', 0.95), yellow = mat('#f4cc28', 0.5);
  oval(0.19, 0.25, 0.18, fur, 0, 0.3, 0, g); oval(0.12, 0.19, 0.15, pale, 0.1, 0.28, 0, g);
  for (const s of [-1, 1]) { oval(0.17, 0.1, 0.09, fur, 0.04, 0.1, s * 0.15, g); oval(0.1, 0.04, 0.055, face, 0.22, 0.035, s * 0.14, g); }
  const head = group(0.07, 0.62, 0, g); for (const s of [-1, 1]) { oval(0.07, 0.06, 0.05, pale, 0.04, -0.07, s * 0.12, head); oval(0.06, 0.04, 0.06, dark, -0.02, 0.12, s * 0.04, head); }   // cheek fur, hair crest
  oval(0.14, 0.14, 0.14, fur, 0, 0, 0, head); oval(0.075, 0.1, 0.11, face, 0.1, -0.01, 0, head); oval(0.07, 0.055, 0.07, face, 0.16, -0.05, 0, head);
  for (const s of [-1, 1]) { oval(0.035, 0.07, 0.07, face, -0.01, 0.0, s * 0.15, head); ball(0.03, mat('#ffffff', 0.4), 0.12, 0.04, s * 0.06, head); ball(0.018, ink(), 0.145, 0.04, s * 0.065, head); oval(0.04, 0.012, 0.05, dark, 0.125, 0.085, s * 0.06, head); ball(0.01, ink(), 0.215, -0.04, s * 0.025, head); }
  const arm = (s) => { const a = group(0.05, 0.46, s * 0.17, g); strut([0, 0, 0], [0.1, -0.14, s * 0.02], 0.04, fur, a); strut([0.1, -0.14, s * 0.02], [0.2, -0.06, -s * 0.02], 0.035, fur, a); ball(0.04, face, 0.21, -0.06, -s * 0.02, a); for (const k of [-1, 0, 1]) ball(0.015, face, 0.24, -0.05, -s * 0.02 + k * 0.026, a); return a; };
  const armA = arm(1), armB = arm(-1);
  const ban = group(0.28, 0.4, 0.04, g); const bm = add(new THREE.TorusGeometry(0.11, 0.036, 8, 14, Math.PI * 0.75), yellow, 0, 0, 0, ban); bm.rotation.set(0, 0.2, 2.0);
  const tail = group(-0.17, 0.12, 0, g); const c = new THREE.CatmullRomCurve3([[0, 0, 0], [-0.2, -0.02, 0.04], [-0.38, 0.1, 0.06], [-0.4, 0.3, 0.03], [-0.3, 0.42, 0.0]].map((v) => new THREE.Vector3(...v))); add(new THREE.TubeGeometry(c, 30, 0.028, 8), fur, 0, 0, 0, tail);
  g.userData.update = (t) => { head.rotation.y = Math.sin(t * 1.3) * 0.6; head.rotation.z = Math.sin(t * 3.1) * 0.08; const eat = Math.max(0, Math.sin(t * 1.8)); armA.rotation.z = eat * 0.9; ban.position.y = 0.4 + eat * 0.1; tail.rotation.y = Math.sin(t * 1.5) * 0.25; };
  return g;
}
