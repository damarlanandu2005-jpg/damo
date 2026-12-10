// Station animals, built round so they read from every side. Nose to +x, standing on y = 0.
import {THREE, mat, add, box, cyl, ball, group, rr} from './kit.js';
import {strut} from './trackside.js';
const oval = (rx, ry, rz, m, x, y, z, p) => { const o = ball(1, m, x, y, z, p); o.scale.set(rx, ry, rz); return o; };
const ink = () => mat('#17101a', 0.6);
const eyes = (g, x, y, z, r = 0.035) => { for (const s of [-1, 1]) { ball(r, mat('#ffffff', 0.4), x, y, s * z, g); ball(r * 0.6, ink(), x + r * 0.6, y, s * z * 1.03, g); } };
const leg = (g, x, z, len, r, m, hoof) => { const j = group(x, len, z, g); cyl(r * 0.85, r, len - 0.05, m, 0, -(len - 0.05) / 2, 0, j, 10); cyl(r * 1.05, r * 1.2, 0.07, hoof, 0, -len + 0.035, 0, j, 10); return j; };
export function cow() {
  const g = group(), hide = mat('#f2ece0', 0.85), patch = mat('#b07848', 0.85), hoof = mat('#4a3a30', 0.7);
  const legs = [[0.45, 0.2], [0.45, -0.2], [-0.45, 0.2], [-0.45, -0.2]].map(([x, z]) => leg(g, x, z, 0.55, 0.085, hide, hoof));
  oval(0.72, 0.38, 0.34, hide, 0, 0.78, 0, g); oval(0.34, 0.34, 0.31, hide, -0.42, 0.8, 0, g); oval(0.34, 0.16, 0.23, hide, 0.24, 1.07, 0, g).rotation.z = 0.2;
  oval(0.26, 0.2, 0.355, patch, -0.2, 0.9, 0, g); oval(0.16, 0.14, 0.33, patch, 0.28, 0.72, 0, g);
  oval(0.16, 0.1, 0.14, mat('#e8a8a0', 0.8), -0.15, 0.44, 0, g);
  const neck = group(0.55, 0.9, 0, g); oval(0.26, 0.2, 0.18, hide, 0.1, 0.1, 0, neck); const head = group(0.3, 0.24, 0, neck); oval(0.2, 0.18, 0.17, hide, 0.04, 0, 0, head); oval(0.15, 0.11, 0.13, mat('#e8c0a8', 0.8), 0.2, -0.08, 0, head); for (const s of [-1, 1]) { ball(0.02, ink(), 0.34, -0.06, s * 0.06, head); const e = oval(0.04, 0.05, 0.12, patch, -0.07, 0.07, s * 0.2, head); const h = new THREE.CatmullRomCurve3([[-0.02, 0.13, s * 0.09], [0.0, 0.24, s * 0.17], [0.07, 0.3, s * 0.15]].map((v) => new THREE.Vector3(...v))); add(new THREE.TubeGeometry(h, 12, 0.025, 8), mat('#d8c8a0', 0.5), 0, 0, 0, head); }
  eyes(head, 0.17, 0.05, 0.12); oval(0.06, 0.08, 0.06, patch, 0.05, 0.12, 0, head);
  add(new THREE.TorusGeometry(0.2, 0.028, 8, 24), mat('#c0342c', 0.7), 0.1, 0.07, 0, neck).rotation.set(0, Math.PI / 2, -0.5); ball(0.065, mat('#d8a840', 0.35, 0.7), 0.17, -0.16, 0, neck);
  const tail = group(-0.7, 0.98, 0, g); strut([0, 0, 0], [-0.12, -0.5, 0], 0.025, hide, tail); oval(0.05, 0.13, 0.05, patch, -0.13, -0.57, 0, tail);
  g.userData.update = (t) => { neck.rotation.z = -0.05 - Math.max(0, Math.sin(t * 0.45)) * 0.55; head.rotation.x = Math.sin(t * 5) * 0.03; tail.rotation.x = Math.sin(t * 2.4) * 0.35; };
  return g;
}
export function dog() {
  const g = group(), fur = mat('#b8743a', 0.9), pale = mat('#ecc794', 0.9), dark = mat('#6a3a20', 0.9);
  const legs = [[0.2, 0.09], [0.2, -0.09], [-0.2, 0.09], [-0.2, -0.09]].map(([x, z]) => leg(g, x, z, 0.24, 0.042, fur, pale));
  oval(0.34, 0.17, 0.15, fur, 0, 0.32, 0, g); oval(0.17, 0.14, 0.13, pale, 0.14, 0.29, 0, g);
  const head = group(0.34, 0.5, 0, g); strut([0.26, 0.36, 0], [0.34, 0.47, 0], 0.08, fur, g); oval(0.15, 0.14, 0.14, fur, 0, 0, 0, head); oval(0.11, 0.07, 0.085, pale, 0.12, -0.045, 0, head); ball(0.032, ink(), 0.23, -0.025, 0, head); eyes(head, 0.11, 0.035, 0.07, 0.032);
  for (const s of [-1, 1]) { const e = oval(0.05, 0.11, 0.03, dark, -0.03, 0.06, s * 0.145, head); e.rotation.x = -s * 0.35; } box(0.05, 0.012, 0.045, mat('#e8606c', 0.6), 0.17, -0.115, 0, head, 0.005);
  add(new THREE.TorusGeometry(0.085, 0.017, 8, 24), mat('#c0342c', 0.6), 0.28, 0.4, 0, g).rotation.set(0, Math.PI / 2, -0.7); ball(0.026, mat('#d8a840', 0.35, 0.7), 0.37, 0.34, 0, g);
  const tail = group(-0.31, 0.38, 0, g); const c = new THREE.CatmullRomCurve3([[0, 0, 0], [-0.12, 0.08, 0], [-0.13, 0.2, 0], [-0.07, 0.25, 0]].map((v) => new THREE.Vector3(...v))); add(new THREE.TubeGeometry(c, 16, 0.028, 8), fur, 0, 0, 0, tail); ball(0.032, pale, -0.07, 0.25, 0, tail);
  g.userData.update = (t) => { tail.rotation.x = Math.sin(t * 11) * 0.45; head.rotation.z = Math.sin(t * 1.4) * 0.12; head.rotation.y = Math.sin(t * 0.7) * 0.35; };
  return g;
}
export function monkey() {
  const g = group(), fur = mat('#8a6a48', 0.95), skin = mat('#e0a888', 0.8);
  oval(0.15, 0.2, 0.15, fur, 0, 0.23, 0, g); oval(0.09, 0.13, 0.11, mat('#c8a880', 0.95), 0.085, 0.22, 0, g);
  for (const s of [-1, 1]) { oval(0.13, 0.08, 0.07, fur, 0.07, 0.1, s * 0.13, g); strut([0.17, 0.12, s * 0.14], [0.19, 0.03, s * 0.12], 0.032, fur, g); oval(0.07, 0.025, 0.04, skin, 0.22, 0.025, s * 0.12, g); }
  const head = group(0.04, 0.52, 0, g); strut([0.02, 0.38, 0], [0.04, 0.46, 0], 0.07, fur, g); oval(0.13, 0.13, 0.125, fur, 0, 0, 0, head); oval(0.06, 0.1, 0.095, skin, 0.09, -0.005, 0, head); oval(0.06, 0.045, 0.06, skin, 0.13, -0.045, 0, head); for (const s of [-1, 1]) { oval(0.025, 0.045, 0.045, skin, -0.01, 0.015, s * 0.13, head); ball(0.012, ink(), 0.185, -0.032, s * 0.018, head); } eyes(head, 0.135, 0.025, 0.04, 0.024); box(0.008, 0.008, 0.06, ink(), 0.186, -0.065, 0, head, 0.002);
  const armA = group(0.05, 0.36, 0.14, g), armB = group(0.05, 0.36, -0.14, g); strut([0, 0, 0], [0.09, -0.12, 0.02], 0.033, fur, armA); strut([0.09, -0.12, 0.02], [0.19, -0.07, -0.05], 0.028, fur, armA); ball(0.032, skin, 0.19, -0.07, -0.05, armA); strut([0, 0, 0], [0.08, -0.13, -0.02], 0.033, fur, armB); strut([0.08, -0.13, -0.02], [0.2, -0.12, 0.06], 0.028, fur, armB); ball(0.032, skin, 0.2, -0.12, 0.06, armB);
  const ban = add(new THREE.TorusGeometry(0.075, 0.022, 8, 14, Math.PI * 0.8), mat('#f4cc28', 0.5), 0.24, 0.33, 0.08, g); ban.rotation.set(0, 0.5, 2.0);
  const c = new THREE.CatmullRomCurve3([[-0.1, 0.12, 0], [-0.28, 0.04, 0.03], [-0.42, 0.12, 0.05], [-0.4, 0.3, 0.03], [-0.32, 0.33, 0.02]].map((v) => new THREE.Vector3(...v))); add(new THREE.TubeGeometry(c, 30, 0.025, 8), fur, 0, 0, 0, g);
  g.userData.update = (t) => { head.rotation.y = Math.sin(t * 1.3) * 0.6; head.rotation.z = Math.sin(t * 3.1) * 0.08; const eat = Math.max(0, Math.sin(t * 1.8)); armA.rotation.z = eat * 0.7; ban.position.y = 0.33 + eat * 0.1; };
  return g;
}
function bird(body, neckC, beakC, legC, tailC) {
  const g = group(), m = mat(body, 0.7); const trunk = group(0, 0.13, 0, g); oval(0.11, 0.07, 0.07, m, 0, 0, 0, trunk); const tl = box(0.13, 0.018, 0.07, mat(tailC, 0.7), -0.13, 0.01, 0, trunk, 0.006); tl.rotation.z = -0.15;
  const neck = group(0.07, 0.025, 0, trunk); strut([0, 0, 0], [0.035, 0.065, 0], 0.03, mat(neckC, 0.5, 0.3), neck); ball(0.042, m, 0.045, 0.08, 0, neck); add(new THREE.ConeGeometry(0.014, 0.045, 8), mat(beakC, 0.6), 0.1, 0.075, 0, neck).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) { ball(0.01, mat('#ff9a30', 0.5), 0.065, 0.092, s * 0.032, neck); ball(0.005, ink(), 0.072, 0.092, s * 0.038, neck); }
  const wings = [-1, 1].map((s) => { const w = group(0.01, 0.02, s * 0.058, trunk); oval(0.09, 0.03, 0.02, mat(tailC, 0.7), -0.025, 0, s * 0.008, w); return w; });
  for (const s of [-1, 1]) { strut([0, 0.012, s * 0.028], [0.005, 0.09, s * 0.028], 0.008, mat(legC, 0.6), g); box(0.045, 0.01, 0.016, mat(legC, 0.6), 0.018, 0.005, s * 0.028, g, 0.003); }
  g.userData.parts = {trunk, neck, wings}; return g;
}
const peck = (b, t, i) => { const {trunk, neck, wings} = b.userData.parts, u = (t * 0.7 + i * 0.37) % 1, down = u < 0.45 ? Math.abs(Math.sin(u / 0.45 * Math.PI * 3)) : 0; trunk.rotation.z = -down * 0.45; neck.rotation.z = -down * 0.9; const flap = Math.sin(t * 0.9 + i * 2.3) > 0.96 ? Math.abs(Math.sin(t * 30)) : 0; wings.forEach((w, k) => w.rotation.x = (k ? -1 : 1) * flap * 1.2); };
// a few pigeons pecking at spilt grain
export function pigeons(n = 7, spread = 0.8) {
  const g = group(); for (let i = 0; i < 26; i++) ball(0.012, mat('#e0b850', 0.8), (rr(i, 1) - 0.5) * spread * 1.4, 0.01, (rr(i, 2) - 0.5) * spread * 1.4, g);
  const birds = [...Array(n)].map((_, i) => { const b = bird(['#8a94a8', '#a8b0c0', '#6a7488', '#d8dce4'][i % 4], '#3a8a7a', '#4a4a52', '#d8605a', '#4a5468'); const a = i / n * 6.28 + rr(i, 4), d = spread * (0.3 + rr(i, 5) * 0.6); b.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); b.rotation.y = rr(i, 6) * 6.28; g.add(b); return b; });
  g.userData.update = (t) => birds.forEach((b, i) => { peck(b, t, i); b.rotation.y = rr(i, 6) * 6.28 + Math.sin(t * 0.6 + i) * 0.5; });
  g.userData.update(0); return g;
}
export function crow() { const g = group(); const b = bird('#1c1c26', '#4a4a5a', '#2a2a30', '#3a3a40', '#101018'); b.scale.setScalar(1.25); g.add(b); g.userData.update = (t) => { peck(b, t, 1); b.userData.parts.neck.rotation.y = Math.sin(t * 2.1) * 0.5; }; return g; }
export function cat() {
  const g = group(), fur = mat('#e8963a', 0.95), white = mat('#fdf6e8', 0.95), dark = mat('#b8662a', 0.95);
  oval(0.14, 0.17, 0.13, fur, -0.02, 0.17, 0, g); oval(0.08, 0.11, 0.09, white, 0.07, 0.15, 0, g); for (const s of [-1, 1]) { strut([0.09, 0.16, s * 0.06], [0.12, 0.02, s * 0.065], 0.028, fur, g); oval(0.045, 0.025, 0.035, white, 0.135, 0.025, s * 0.065, g); oval(0.09, 0.07, 0.05, fur, -0.04, 0.07, s * 0.1, g); }
  const head = group(0.07, 0.39, 0, g); strut([0.02, 0.28, 0], [0.06, 0.35, 0], 0.06, fur, g); oval(0.095, 0.085, 0.1, fur, 0, 0, 0, head); oval(0.04, 0.035, 0.055, white, 0.07, -0.025, 0, head); ball(0.012, mat('#e8707a', 0.6), 0.11, -0.012, 0, head); eyes(head, 0.08, 0.018, 0.038, 0.02); for (const s of [-1, 1]) { add(new THREE.ConeGeometry(0.035, 0.075, 4), dark, -0.005, 0.09, s * 0.055, head).rotation.x = s * 0.25; for (const k of [-1, 0, 1]) strut([0.09, -0.028, s * 0.03], [0.1, -0.028 + k * 0.018, s * 0.13], 0.002, white, head); } for (const k of [-0.03, 0.01, 0.05]) box(0.06, 0.012, 0.016, dark, k - 0.02, 0.082, 0, head, 0.004);
  const tail = group(-0.14, 0.06, 0, g); const c = new THREE.CatmullRomCurve3([[0, 0, 0], [-0.1, -0.02, 0.08], [0, -0.03, 0.17], [0.13, -0.02, 0.16]].map((v) => new THREE.Vector3(...v))); add(new THREE.TubeGeometry(c, 24, 0.028, 8), fur, 0, 0, 0, tail); ball(0.03, white, 0.13, -0.02, 0.16, tail);
  g.userData.update = (t) => { head.rotation.y = Math.sin(t * 0.8) * 0.5; head.rotation.z = Math.sin(t * 1.9) * 0.06; tail.rotation.y = Math.sin(t * 2.2) * 0.12; };
  return g;
}
export function goat() {
  const g = group(), fur = mat('#d8d0c4', 0.95), dark = mat('#5a4a40', 0.9), hoof = mat('#3a2c26', 0.7);
  [[0.24, 0.11], [0.24, -0.11], [-0.24, 0.11], [-0.24, -0.11]].forEach(([x, z]) => leg(g, x, z, 0.36, 0.04, fur, hoof)); oval(0.38, 0.21, 0.18, fur, 0, 0.49, 0, g); oval(0.17, 0.15, 0.19, dark, -0.18, 0.53, 0, g);
  const neck = group(0.28, 0.58, 0, g); strut([0, 0, 0], [0.13, 0.18, 0], 0.075, fur, neck); const head = group(0.17, 0.23, 0, neck); oval(0.13, 0.09, 0.085, fur, 0.03, 0, 0, head); oval(0.07, 0.055, 0.06, dark, 0.13, -0.025, 0, head); eyes(head, 0.08, 0.035, 0.065, 0.025); for (const s of [-1, 1]) { const e = oval(0.04, 0.11, 0.025, dark, -0.04, -0.03, s * 0.11, head); e.rotation.x = -s * 0.5; strut([-0.01, 0.07, s * 0.04], [-0.07, 0.17, s * 0.07], 0.018, hoof, head); } add(new THREE.ConeGeometry(0.03, 0.09, 6), fur, 0.09, -0.11, 0, head).rotation.z = Math.PI;
  const tail = box(0.1, 0.035, 0.05, fur, -0.39, 0.6, 0, g, 0.015); tail.rotation.z = -0.7;
  g.userData.update = (t) => { neck.rotation.z = -Math.max(0, Math.sin(t * 0.6)) * 0.9; head.rotation.x = Math.sin(t * 7) * 0.05; };
  return g;
}
