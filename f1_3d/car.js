// Our own open-wheel racing car. Local +z is forward, y up, origin on the ground under the middle. Built from lofted sections, wings, wheels.
import {THREE, mat, add, group, bx, rbx, cyl, canvasTex} from './common.js';
import {TAU} from './stick.js';

// loft: rounded-box rings along z -> smooth body. secs = [{z, hw, y0, y1, x}], ordered from back to front.
export function loft(secs, m, p, x0 = 0, y0 = 0, z0 = 0) {
  const pos = [], idx = [], R = 8;
  for (const s of secs) { const c = Math.min(s.hw, (s.y1 - s.y0) / 2) * 0.5; const ring = [[-s.hw + c, s.y0], [s.hw - c, s.y0], [s.hw, s.y0 + c], [s.hw, s.y1 - c], [s.hw - c, s.y1], [-s.hw + c, s.y1], [-s.hw, s.y1 - c], [-s.hw, s.y0 + c]]; for (const [x, y] of ring) pos.push(x + (s.x ?? 0), y, s.z); }
  const n = secs.length;
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < R; k++) { const a = i * R + k, b = i * R + (k + 1) % R, c = (i + 1) * R + k, d = (i + 1) * R + (k + 1) % R; idx.push(a, b, d, a, d, c); }
  const cap = (i, front) => { let cx = 0, cy = 0, cz = secs[i].z; for (let k = 0; k < R; k++) { cx += pos[(i * R + k) * 3]; cy += pos[(i * R + k) * 3 + 1]; } const ci = pos.length / 3; pos.push(cx / R, cy / R, cz); for (let k = 0; k < R; k++) { const a = i * R + k, b = i * R + (k + 1) % R; front ? idx.push(ci, a, b) : idx.push(ci, b, a); } };
  cap(0, false); cap(n - 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.position.set(x0, y0, z0); o.castShadow = o.receiveShadow = true; p?.add(o); return o;
}
// a round rod between two points
export function rod(a, b, r, m, p, seg = 6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, seg), m); o.position.copy(A.clone().add(B).multiplyScalar(0.5)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; p?.add(o); return o; }

const numTex = (num, fg, bg) => canvasTex(128, 128, (c) => { c.fillStyle = bg; c.beginPath(); c.arc(64, 64, 60, 0, TAU); c.fill(); c.fillStyle = fg; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), 64, 70); });
const sideTex = (main, acc, text, flip) => canvasTex(256, 128, (c) => { c.fillStyle = main; c.fillRect(0, 0, 256, 128); c.fillStyle = acc; c.beginPath(); c.moveTo(0, 128); c.lineTo(0, 70); c.lineTo(256, 20); c.lineTo(256, 70); c.lineTo(0, 128); c.fill(); c.fillStyle = 'rgba(255,255,255,.92)'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (flip) { c.translate(256, 0); c.scale(-1, 1); } c.fillText(text, 128, 44); });
const wheelMat = {tire: mat('#16171b', 0.85), rim: mat('#b9bfc9', 0.25, 0.85), hub: mat('#e8ecf2', 0.2, 0.9)};

export function buildCar(o = {}) {
  const {main = '#d8262c', accent = '#f2c23c', wing = accent, num = 1, text = 'ROCKET', helmet = '#f2c23c', band = '#e23a3a', scruffy = false} = o;
  const g = group(), car = group(0, 0.02, 0, g), paint = mat(main, 0.3, 0.3), acc = mat(accent, 0.35, 0.2), wingM = mat(wing, 0.4, 0.2), carbon = mat('#1c1d22', 0.5, 0.35), dark = mat('#0c0c10', 0.7), tit = mat('#6a6f78', 0.35, 0.8);
  const parts = {};
  // body
  loft([{z: -2.5, hw: 0.1, y0: 0.18, y1: 0.36}, {z: -2.2, hw: 0.14, y0: 0.15, y1: 0.46}, {z: -1.3, hw: 0.24, y0: 0.11, y1: 0.62}, {z: -0.5, hw: 0.28, y0: 0.1, y1: 0.6}, {z: 0.3, hw: 0.3, y0: 0.1, y1: 0.56}, {z: 1.0, hw: 0.27, y0: 0.1, y1: 0.52}, {z: 1.7, hw: 0.19, y0: 0.12, y1: 0.4}, {z: 2.5, hw: 0.1, y0: 0.15, y1: 0.29}, {z: 2.95, hw: 0.045, y0: 0.17, y1: 0.24}], paint, car);
  loft([{z: -2.0, hw: 0.07, y0: 0.5, y1: 0.56}, {z: -1.3, hw: 0.13, y0: 0.58, y1: 0.8}, {z: -0.7, hw: 0.16, y0: 0.56, y1: 0.98}, {z: -0.32, hw: 0.14, y0: 0.52, y1: 0.9}], paint, car);
  bx(0.025, 0.38, 1.7, paint, 0, 0.78, -1.45, car);                      // shark fin
  bx(0.22, 0.2, 0.03, dark, 0, 0.8, -0.3, car, false);                  // air intake mouth
  for (const s of [-1, 1]) {
    loft([{z: -2.1, hw: 0.08, y0: 0.14, y1: 0.28}, {z: -1.7, hw: 0.14, y0: 0.13, y1: 0.36}, {z: -0.8, hw: 0.26, y0: 0.12, y1: 0.5}, {z: 0.2, hw: 0.27, y0: 0.12, y1: 0.54}, {z: 0.75, hw: 0.22, y0: 0.14, y1: 0.46}], paint, car, s * 0.5);
    bx(0.4, 0.22, 0.03, dark, s * 0.5, 0.3, 0.76, car, false);              // inlet
    const sd = add(new THREE.PlaneGeometry(1.45, 0.34), new THREE.MeshStandardMaterial({map: sideTex(main, accent, text, false), roughness: 0.4, metalness: 0.2}), s * 0.775, 0.33, -0.25, car, false); sd.rotation.y = s * Math.PI / 2;
    const nm = add(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({map: numTex(num, '#111', '#fff'), transparent: true}), s * 0.778, 0.34, 0.25, car, false); nm.rotation.y = s * Math.PI / 2;
    bx(0.05, 0.05, 0.5, carbon, s * 0.55, 0.62, 0.4, car, false);       // mirror stalk is below
    rbx(0.16, 0.1, 0.03, dark, s * 0.5, 0.68, 0.62, car, 0.02);        // mirror
    bx(0.05, 0.12, 0.5, tit, s * 0.46, 0.28, 0.3, car, false);
  }
  // number and stripe on top
  const nt = add(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({map: numTex(num, '#111', '#fff'), transparent: true}), 0, 0.318, 1.9, car, false); nt.rotation.x = -Math.PI / 2; nt.rotation.z = Math.PI;
  const st = add(new THREE.PlaneGeometry(0.13, 2.9), new THREE.MeshStandardMaterial({color: accent, roughness: 0.4}), 0, 0.606, -0.1, car, false); st.rotation.x = -Math.PI / 2;
  // floor and diffuser
  rbx(1.5, 0.05, 3.9, carbon, 0, 0.07, -0.25, car, 0.02); const dif = bx(1.0, 0.04, 0.7, carbon, 0, 0.16, -2.35, car); dif.rotation.x = 0.28;
  // cockpit, driver, wheel, halo
  const hole = bx(0.46, 0.02, 0.85, dark, 0, 0.592, 0.3, car, false);
  const tub = rbx(0.5, 0.14, 0.9, paint, 0, 0.552, 0.28, car, 0.05); tub.scale.set(1, 0.4, 1);
  const hole2 = bx(0.44, 0.01, 0.8, dark, 0, 0.6, 0.28, car, false);
  const drv = group(0, 0, 0, car); drv.name = 'driver';
  rbx(0.34, 0.24, 0.28, mat(helmet === '#fff' ? '#2a3a6a' : accent, 0.7), 0, 0.64, -0.08, drv, 0.06);
  add(new THREE.SphereGeometry(0.155, 20, 14), mat(helmet, 0.25, 0.2), 0, 0.82, 0.02, drv);
  add(new THREE.SphereGeometry(0.16, 16, 8, Math.PI / 2 - 0.85, 1.7, 1.05, 0.65), mat('#14161c', 0.1, 0.6), 0, 0.82, 0.02, drv, false);
  rbx(0.1, 0.12, 0.3, mat(helmet, 0.4), 0, 0.64, -0.24, drv, 0.03);
  const wh = group(0, 0.66, 0.56, car); wh.rotation.x = -0.55; rbx(0.3, 0.16, 0.035, dark, 0, 0, 0, wh, 0.02); rbx(0.26, 0.05, 0.04, mat('#3b4a60', 0.2, 0.5, {emissive: '#2ad4ff', emissiveIntensity: 0.6}), 0, 0.03, 0.025, wh, 0.01);
  for (const [x, c] of [[-0.1, '#e23a3a'], [0.1, '#3ad45a'], [0, '#f2c23c']]) add(new THREE.SphereGeometry(0.018, 6, 6), mat(c, 0.3), x, -0.03, 0.025, wh, false);
  rod([0, 0.58, 0.8], [0, 0.88, 0.48], 0.022, tit, car);
  for (const s of [-1, 1]) { const pts = [[0, 0.88, 0.48], [s * 0.19, 0.85, 0.25], [s * 0.3, 0.72, -0.1], [s * 0.3, 0.6, -0.32]].map((q) => new THREE.Vector3(...q)); const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.022, 6), tit); tube.castShadow = true; car.add(tube); }
  // nose pylons and front wing
  const fw = group(0, 0, 0, car); parts.fw = fw;
  for (const s of [-1, 1]) { bx(0.04, 0.13, 0.34, carbon, s * 0.08, 0.17, 2.62, fw); const ep = bx(0.035, 0.32, 0.78, wingM, s * 1.0, 0.2, 2.72, fw); bx(0.036, 0.08, 0.22, acc, s * 1.0, 0.33, 2.62, fw); }
  bx(2.0, 0.03, 0.36, carbon, 0, 0.1, 2.78, fw); const f1 = bx(1.9, 0.025, 0.28, wingM, 0, 0.17, 2.68, fw); f1.rotation.x = -0.18; const f2 = bx(1.8, 0.025, 0.24, acc, 0, 0.24, 2.6, fw); f2.rotation.x = -0.3; const f3 = bx(1.2, 0.02, 0.18, wingM, 0, 0.3, 2.52, fw); f3.rotation.x = -0.4;
  // rear wing
  const rw = group(0, 0, 0, car); parts.rw = rw;
  bx(0.07, 0.42, 0.34, carbon, 0, 0.78, -2.4, rw); bx(0.9, 0.025, 0.3, carbon, 0, 0.42, -2.55, rw);
  bx(0.96, 0.03, 0.34, wingM, 0, 1.0, -2.55, rw); const r2 = bx(0.96, 0.025, 0.26, acc, 0, 1.1, -2.6, rw); r2.rotation.x = 0.28;
  for (const s of [-1, 1]) { bx(0.035, 0.62, 0.82, wingM, s * 0.5, 0.78, -2.5, rw); bx(0.036, 0.1, 0.5, acc, s * 0.5, 1.0, -2.4, rw); }
  add(new THREE.BoxGeometry(0.14, 0.05, 0.02), mat('#ff2a2a', 0.3, 0, {emissive: '#ff2020', emissiveIntensity: 0.6}), 0, 0.55, -2.76, rw, false);
  // wheels and suspension
  const wheels = [], whl = [];
  for (const [sx, az, r, w] of [[-1, 1.6, 0.34, 0.32], [1, 1.6, 0.34, 0.32], [-1, -1.8, 0.36, 0.4], [1, -1.8, 0.36, 0.4]]) {
    const x = sx * (0.82 + w / 2 - 0.1), pivot = group(x, r, az, car), spin = group(0, 0, 0, pivot); whl.push(pivot);
    const tire = add(new THREE.CylinderGeometry(r, r, w, 28), wheelMat.tire, 0, 0, 0, spin); tire.rotation.z = Math.PI / 2;
    for (const d of [-1, 1]) { const bd = add(new THREE.RingGeometry(r * 0.8, r * 0.9, 24), mat(band, 0.6, 0, {side: THREE.DoubleSide}), d * (w / 2 + 0.002), 0, 0, spin, false); bd.rotation.y = d * Math.PI / 2; const rim = add(new THREE.CylinderGeometry(r * 0.58, r * 0.58, w + 0.012, 14), wheelMat.rim, 0, 0, 0, spin, false); rim.rotation.z = Math.PI / 2; }
    const hub = add(new THREE.CylinderGeometry(r * 0.17, r * 0.17, w + 0.03, 8), wheelMat.hub, 0, 0, 0, spin, false); hub.rotation.z = Math.PI / 2;
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, sp = add(new THREE.BoxGeometry(w + 0.014, r * 0.38, 0.03), carbon, 0, Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, spin, false); sp.rotation.x = -a; }
    wheels.push(spin);
    const wx = sx * 0.2, wy = r; rod([sx * 0.3, 0.3, az + 0.12], [x - sx * (w / 2), wy + 0.05, az + 0.05], 0.018, tit, car); rod([sx * 0.3, 0.2, az - 0.12], [x - sx * (w / 2), wy - 0.05, az - 0.05], 0.018, tit, car); rod([sx * 0.3, 0.24, az], [x - sx * (w / 2), wy + 0.1, az], 0.014, carbon, car);
  }
  parts.whl = whl; g.userData = {wheels, parts, car, helmet: drv, fl: whl[0], fr: whl[1], R: [0.34, 0.34, 0.36, 0.36]};
  if (scruffy) { bx(0.02, 0.2, 0.3, mat('#fff', 0.5), 0.4, 0.1, 0, rw, false); }
  return g;
}
// spec sheet for the grid
export const CARS = [
  {id: 'rex', num: 1, main: '#d8262c', accent: '#f2c23c', helmet: '#f2c23c', text: 'ROCKET', band: '#e23a3a'},
  {num: 7, main: '#2f62c8', accent: '#e8f0ff', helmet: '#fff', text: 'NOVA CELL', band: '#e23a3a'},
  {num: 16, main: '#f2f2f2', accent: '#f28a2a', helmet: '#f28a2a', text: 'ZOOMOIL', band: '#e8c83a'},
  {num: 4, main: '#1f9a5a', accent: '#d8f06a', helmet: '#d8f06a', text: 'GREENBOLT', band: '#e23a3a'},
  {num: 11, main: '#1c1c24', accent: '#d8a22a', helmet: '#d8a22a', text: 'ONYX', band: '#e8c83a'},
  {num: 23, main: '#7a3ab8', accent: '#f2d4ff', helmet: '#f2d4ff', text: 'VIOLA', band: '#e23a3a'},
  {num: 5, main: '#17a8b8', accent: '#ffffff', helmet: '#fff', text: 'AQUADRIVE', band: '#e8c83a'},
  {num: 14, main: '#c0c6d0', accent: '#2a4a8a', helmet: '#2a4a8a', text: 'SILVERLINE', band: '#e23a3a'},
  {num: 33, main: '#ee6a3a', accent: '#2a2a32', helmet: '#2a2a32', text: 'EMBER', band: '#e8c83a'},
  {num: 8, main: '#e0508c', accent: '#fff', helmet: '#fff', text: 'ROSEWAY', band: '#e23a3a'},
  {num: 18, main: '#3a4a2a', accent: '#d8c83a', helmet: '#d8c83a', text: 'OLIVEX', band: '#e8c83a'},
  {num: 22, main: '#2a2a8a', accent: '#f23a3a', helmet: '#f23a3a', text: 'DEEPBLUE', band: '#e23a3a'},
  {num: 27, main: '#d8c83a', accent: '#1a1a22', helmet: '#1a1a22', text: 'STINGER', band: '#e8c83a'},
  {num: 31, main: '#8a1a3a', accent: '#f2e0b0', helmet: '#f2e0b0', text: 'MAROONS', band: '#e23a3a'},
  {num: 44, main: '#e8e8e0', accent: '#d82a2a', helmet: '#d82a2a', text: 'PEARL', band: '#e23a3a'},
  {num: 55, main: '#3aa86a', accent: '#1a3a2a', helmet: '#1a3a2a', text: 'FERNLEAF', band: '#e8c83a'},
  {num: 10, main: '#5a8ae8', accent: '#f2f2f8', helmet: '#f2f2f8', text: 'SKYMAX', band: '#e23a3a'},
  {num: 77, main: '#2a2a32', accent: '#e83a8a', helmet: '#e83a8a', text: 'NEONX', band: '#e8c83a'},
  {num: 3, main: '#c87a2a', accent: '#f2e8d0', helmet: '#f2e8d0', text: 'COPPER', band: '#e23a3a'},
  {id: 'pip', num: 99, main: '#f0b429', accent: '#1f9a9a', wing: '#e8e8e0', helmet: '#1f9a9a', text: 'PIP & SON', band: '#e8c83a', scruffy: true},
];
