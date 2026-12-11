// Forecourt and street: vehicles (nose to +x), carts, trees, lamps, road pieces. All stand on y = 0.
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel, wrapLabel} from './signs.js';
import {strut} from './trackside.js';
import {sack} from './props.js';
const dk = () => mat('#232328', 0.6, 0.35), rubber = () => mat('#18181c', 0.85), steel = () => mat('#ced4dc', 0.35, 0.45), brass = () => mat('#d8a840', 0.35, 0.65), wood = () => mat('#8a5a30', 0.65);
const paint = (c) => mat(c, 0.35, 0.25), cream = () => mat('#f2e6c4', 0.6), red = () => mat('#c0342c', 0.45, 0.2);
const glass = () => mat('#bfe4f4', 0.08, 0.3, {transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide});
const lamp = (c, i = 0.9) => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: i, roughness: 0.3});
// extruded side profile (points in x,y), centred on z with width d
export function prism(pts, d, m, p, z = 0, bevel = 0.04) {
  const s = new THREE.Shape(); pts.forEach((q, i) => { if (!i) s.moveTo(q[0], q[1]); else if (q.length === 4) s.quadraticCurveTo(...q.slice(2), q[0], q[1]); else s.lineTo(q[0], q[1]); }); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, curveSegments: 12}); return add(geo, m, 0, 0, z - d / 2 + bevel, p);
}
export function wheel(p, x, y, z, r, w, {hub = '#ced4dc', spokes = 0, list} = {}) {
  const g = group(x, y, z, p);
  if (spokes) { add(new THREE.TorusGeometry(r - w / 2, w / 2, 10, 36), rubber(), 0, 0, 0, g); add(new THREE.TorusGeometry(r - w * 1.15, w * 0.22, 6, 36), steel(), 0, 0, 0, g); for (let i = 0; i < spokes; i++) box((r - w) * 2, w * 0.14, w * 0.14, steel(), 0, 0, 0, g, 0).rotation.z = i * Math.PI / spokes; cyl(w * 0.7, w * 0.7, w * 2.2, mat(hub, 0.35, 0.45), 0, 0, 0, g, 12).rotation.x = Math.PI / 2; }
  else { cyl(r, r, w, rubber(), 0, 0, 0, g, 28).rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(r * 0.8, r * 0.05, 6, 32), dk(), 0, 0, w / 2, g); add(new THREE.TorusGeometry(r * 0.8, r * 0.05, 6, 32), dk(), 0, 0, -w / 2, g); cyl(r * 0.52, r * 0.52, w + 0.02, mat(hub, 0.35, 0.45), 0, 0, 0, g, 20).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ball(r * 0.07, dk(), Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, s * (w / 2 + 0.012), g); } ball(r * 0.13, steel(), 0, 0, s * (w / 2 + 0.012), g); } }
  if (list) list.push({g, r}); return g;
}
const rolling = (g, list) => { g.userData.roll = (d) => list.forEach((o) => { o.g.rotation.z = -d / o.r; }); g.userData.update = (t) => g.userData.roll(t * 1.2); return g; };

export function autoRickshaw() {
  const g = group(), W = 1.3, ws = [], Y = paint('#f4c21c'), K = paint('#1c1c20');
  wheel(g, 0.92, 0.24, 0, 0.24, 0.14, {list: ws}); for (const s of [-1, 1]) wheel(g, -0.72, 0.24, s * 0.56, 0.24, 0.15, {list: ws});
  // floor and lower body
  box(1.75, 0.09, W - 0.2, K, -0.06, 0.3, 0, g, 0.03);
  for (const s of [-1, 1]) { prism([[-1.12, 0.46], [-1.12, 0.92], [-0.7, 0.92], [-0.42, 0.62], [-0.35, 0.36], [-0.44, 0.36], [-0.72, 0.56, -0.5, 0.56], [-1.0, 0.36, -0.94, 0.56], [-1.1, 0.36]], 0.07, Y, g, s * (W / 2 - 0.04), 0.012); box(0.6, 0.05, 0.075, K, -0.82, 0.78, s * (W / 2 - 0.035), g, 0.01); }
  box(0.09, 0.6, W - 0.12, Y, -1.1, 0.66, 0, g, 0.03); box(0.04, 0.12, 0.7, K, -1.155, 0.62, 0, g, 0.01);
  // nose: curved front panel and mudguard
  prism([[0.62, 0.36], [0.74, 0.98], [0.9, 0.98], [1.12, 0.72, 1.1, 0.96], [1.06, 0.5], [0.92, 0.55, 1.0, 0.56], [0.74, 0.34, 0.78, 0.52]], 0.62, Y, g, 0, 0.05);
  const guard = add(new THREE.TorusGeometry(0.29, 0.045, 8, 20, Math.PI * 0.8), K, 0.92, 0.25, 0, g); guard.rotation.z = Math.PI * 0.1;
  ball(0.085, lamp('#fff4c0', 0.8), 1.11, 0.74, 0, g); add(new THREE.TorusGeometry(0.09, 0.018, 8, 24), steel(), 1.13, 0.74, 0, g).rotation.y = Math.PI / 2; for (const s of [-1, 1]) ball(0.04, lamp('#ff9a20', 0.6), 1.05, 0.62, s * 0.3, g);
  // windscreen frame and glass
  const post = (a, b, s, r = 0.028) => strut([a[0], a[1], s * a[2]], [b[0], b[1], s * b[2]], r, K, g);
  for (const s of [-1, 1]) { post([0.8, 0.96, 0.42], [0.62, 1.55, 0.5], s); post([0.74, 0.5, 0.33], [0.8, 0.96, 0.42], s); post([-0.42, 0.36, 0.6], [-0.42, 1.58, 0.58], s); post([-1.1, 0.92, 0.6], [-1.06, 1.55, 0.58], s); }
  strut([0.8, 0.98, -0.42], [0.8, 0.98, 0.42], 0.025, K, g); strut([0.62, 1.55, -0.5], [0.62, 1.55, 0.5], 0.025, K, g);
  const sc = add(new THREE.PlaneGeometry(0.86, 0.58), glass(), 0.71, 1.26, 0, g, false); sc.rotation.order = 'ZYX'; sc.rotation.set(0, Math.PI / 2, 0.29); strut([0.77, 1.02, 0.1], [0.7, 1.22, -0.12], 0.008, K, g);
  // canopy
  prism([[-1.14, 1.5], [-1.1, 1.72, -1.2, 1.68], [0.45, 1.76, -0.3, 1.86], [0.72, 1.57, 0.68, 1.72], [0.6, 1.55], [-0.4, 1.66, 0.1, 1.68]], W + 0.04, K, g, 0, 0.05);
  box(1.2, 0.035, W + 0.06, Y, -0.35, 1.585, 0, g, 0.012);
  box(0.05, 0.62, W - 0.18, K, -1.09, 1.22, 0, g, 0.02); box(0.02, 0.22, 0.5, glass(), -1.12, 1.3, 0, g, 0.004);
  // seats, driver controls
  box(0.4, 0.14, W - 0.26, red(), -0.8, 0.56, 0, g, 0.05); box(0.12, 0.45, W - 0.26, red(), -1.0, 0.84, 0, g, 0.05); box(0.4, 0.2, W - 0.3, K, -0.8, 0.43, 0, g, 0.02);
  box(0.28, 0.09, 0.4, K, 0.12, 0.6, 0, g, 0.03); cyl(0.05, 0.07, 0.26, K, 0.12, 0.46, 0, g, 12);
  strut([0.66, 0.5, 0], [0.55, 0.98, 0], 0.028, steel(), g); strut([0.55, 0.98, -0.3], [0.55, 0.98, 0.3], 0.022, steel(), g); for (const s of [-1, 1]) cyl(0.032, 0.032, 0.13, K, 0.55, 0.98, s * 0.32, g, 10).rotation.x = Math.PI / 2;
  box(0.1, 0.14, 0.14, K, 0.68, 1.04, 0.26, g, 0.02); box(0.006, 0.07, 0.09, lamp('#80ff90', 0.6), 0.625, 1.05, 0.26, g, 0.002);
  for (const s of [-1, 1]) { strut([0.74, 1.14, s * 0.46], [0.84, 1.14, s * 0.62], 0.012, K, g); box(0.04, 0.16, 0.1, K, 0.86, 1.16, s * 0.64, g, 0.02); box(0.006, 0.12, 0.075, steel(), 0.836, 1.16, s * 0.64, g, 0.002); }
  // back: engine cover, lamps, plate, painted lines
  for (const s of [-1, 1]) ball(0.05, lamp('#ff3020', 0.7), -1.16, 0.54, s * 0.48, g); const pl = panel(0.5, 0.14, ['TS 09 UA 4821'], {bg: '#f6cf3a', t: 0.015}, g, -1.165, 0.78, 0); pl.rotation.y = -Math.PI / 2;
  const jk = panel(0.6, 0.18, ['జై తెలంగాణ'], {bg: '#1c1c20', fg: '#f4c21c', edge: '#f4c21c', t: 0.012}, g, -1.125, 1.62, 0); jk.rotation.y = -Math.PI / 2; for (let i = 0; i < 4; i++) box(0.015, 0.018, 0.5, steel(), -1.165, 0.44 + i * 0.045, 0, g, 0.004);
  for (const s of [-1, 1]) { const n = panel(0.36, 0.14, ['AUTO 4821'], {bg: '#f4f0e4', t: 0.008}, g, -0.88, 0.67, s * (W / 2 + 0.005)); if (s < 0) n.rotation.y = Math.PI; }
  for (let i = 0; i < 7; i++) cyl(0.012, 0.004, 0.07, [red(), brass()][i % 2], 0.63, 1.5, -0.36 + i * 0.12, g, 6);
  return rolling(g, ws);
}
export function bicycle(color = '#2a6a8a') {
  const g = group(), ws = [], m = paint(color), R = 0.36;
  wheel(g, -0.55, R, 0, R, 0.035, {spokes: 8, list: ws}); wheel(g, 0.55, R, 0, R, 0.035, {spokes: 8, list: ws});
  const bb = [-0.08, 0.32, 0], seat = [-0.22, 0.82, 0], head = [0.36, 0.78, 0], rear = [-0.55, R, 0];
  for (const [a, b] of [[bb, seat], [bb, head], [seat, head], [rear, bb], [rear, seat]]) strut(a, b, 0.018, m, g);
  strut([0.33, 0.86, 0], [0.55, R, 0], 0.018, m, g); strut([0.33, 0.86, 0], [0.3, 0.98, 0], 0.014, steel(), g); strut([0.3, 0.98, -0.24], [0.3, 0.98, 0.24], 0.012, steel(), g); for (const s of [-1, 1]) cyl(0.022, 0.022, 0.1, rubber(), 0.3, 0.98, s * 0.22, g, 8).rotation.x = Math.PI / 2; ball(0.028, brass(), 0.3, 1.01, 0.12, g);
  box(0.24, 0.045, 0.12, wood(), -0.23, 0.89, 0, g, 0.018); strut([...seat], [-0.23, 0.87, 0], 0.012, steel(), g);
  const crank = group(...bb, g); add(new THREE.TorusGeometry(0.1, 0.012, 6, 24), steel(), 0, 0, 0.04, crank); for (const s of [-1, 1]) { strut([0, 0, s * 0.05], [s * 0.13, 0, s * 0.05], 0.012, dk(), crank); box(0.09, 0.025, 0.07, rubber(), s * 0.13, 0, s * 0.09, crank, 0.006); } ws.push({g: crank, r: 0.8});
  box(0.34, 0.02, 0.16, dk(), -0.58, 0.76, 0, g, 0.005); for (const s of [-1, 1]) strut([-0.55, R, s * 0.04], [-0.68, 0.75, s * 0.06], 0.008, dk(), g);
  const tin = group(-0.6, 0.77, 0, g); cyl(0.1, 0.09, 0.2, steel(), 0, 0.1, 0, tin, 18); cyl(0.105, 0.105, 0.025, brass(), 0, 0.21, 0, tin, 18);
  box(0.24, 0.18, 0.26, mat('#b89a6a', 0.95), 0.52, 0.86, 0, g, 0.03); strut([0.5, 0.6, 0], [0.52, 0.78, 0], 0.012, dk(), g); strut([0.34, 0.8, 0], [0.5, 0.8, 0], 0.012, dk(), g);
  return rolling(g, ws);
}
export function scooter(color = '#2a8a7a') {
  const g = group(), ws = [], m = paint(color);
  wheel(g, -0.55, 0.22, 0, 0.22, 0.12, {list: ws}); wheel(g, 0.6, 0.22, 0, 0.22, 0.11, {list: ws});
  prism([[-0.86, 0.42], [-0.7, 0.74, -0.9, 0.7], [-0.14, 0.72], [-0.05, 0.34], [-0.3, 0.34], [-0.55, 0.5, -0.34, 0.5], [-0.8, 0.34, -0.76, 0.5]], 0.36, m, g, 0, 0.07);
  box(0.52, 0.07, 0.3, dk(), 0.2, 0.28, 0, g, 0.025); prism([[0.4, 0.28], [0.56, 0.92], [0.66, 0.9], [0.62, 0.42, 0.68, 0.6]], 0.36, m, g, 0, 0.04);
  const fg = add(new THREE.TorusGeometry(0.255, 0.035, 8, 20, Math.PI * 0.7), m, 0.6, 0.23, 0, g); fg.rotation.z = Math.PI * 0.15; for (const s of [-1, 1]) strut([0.6, 0.22, s * 0.08], [0.58, 0.55, s * 0.05], 0.018, steel(), g);
  strut([0.6, 0.86, 0], [0.55, 1.0, 0], 0.04, m, g); box(0.16, 0.12, 0.28, m, 0.55, 1.03, 0, g, 0.05); strut([0.52, 1.04, -0.32], [0.52, 1.04, 0.32], 0.015, steel(), g); for (const s of [-1, 1]) { cyl(0.025, 0.025, 0.1, rubber(), 0.52, 1.04, s * 0.3, g, 10).rotation.x = Math.PI / 2; strut([0.52, 1.05, s * 0.2], [0.5, 1.17, s * 0.28], 0.008, steel(), g); cyl(0.045, 0.045, 0.012, steel(), 0.5, 1.18, s * 0.28, g, 14).rotation.z = Math.PI / 2; }
  ball(0.055, lamp('#fff4c0', 0.7), 0.64, 1.03, 0, g); box(0.62, 0.09, 0.26, dk(), -0.42, 0.78, 0, g, 0.045); ball(0.035, lamp('#ff3020', 0.7), -0.88, 0.56, 0, g);
  for (const s of [-1, 1]) { box(0.42, 0.025, 0.012, steel(), -0.5, 0.58, s * 0.182, g, 0.004); strut([-0.62, 0.74, s * 0.14], [-0.92, 0.78, s * 0.1], 0.012, steel(), g); } strut([-0.92, 0.78, -0.1], [-0.92, 0.78, 0.1], 0.012, steel(), g); strut([-0.1, 0.26, 0.1], [-0.18, 0.015, 0.24], 0.015, dk(), g);
  const pl = panel(0.2, 0.12, ['TS 07'], {bg: '#f4f0e4', t: 0.01}, g, -0.9, 0.42, 0); pl.rotation.y = -Math.PI / 2;
  return rolling(g, ws);
}
export function car(color = '#e8ecf0') {
  const g = group(), ws = [], m = paint(color), W = 1.5;
  for (const x of [-1.08, 1.12]) for (const s of [-1, 1]) wheel(g, x, 0.3, s * 0.68, 0.3, 0.18, {list: ws});
  prism([[-1.75, 0.3], [-1.78, 0.9, -1.84, 0.7], [-1.45, 0.98], [0.95, 0.96], [1.72, 0.72, 1.62, 0.92], [1.78, 0.36, 1.82, 0.52], [1.6, 0.25], [1.49, 0.25], [0.75, 0.25, 1.12, 0.99], [-0.71, 0.25], [-1.45, 0.25, -1.08, 0.99]], W, m, g, 0, 0.07);
  prism([[-1.42, 0.95], [-1.18, 1.46, -1.34, 1.36], [0.3, 1.47, -0.4, 1.56], [0.98, 0.95]], W - 0.16, glass(), g, 0, 0.02);
  prism([[-1.2, 1.43], [0.32, 1.45, -0.4, 1.56], [0.24, 1.5], [-1.12, 1.49, -0.4, 1.6]], W - 0.12, m, g, 0, 0.02);
  for (const s of [-1, 1]) { for (const [a, b] of [[[-1.4, 0.97], [-1.16, 1.44]], [[-0.25, 0.97], [-0.25, 1.51]], [[0.95, 0.97], [0.32, 1.46]]]) strut([a[0], a[1], s * (W / 2 - 0.08)], [b[0], b[1], s * (W / 2 - 0.08)], 0.04, m, g);
    for (const x of [-0.55, 0.45]) { box(0.14, 0.035, 0.03, steel(), x, 0.84, s * (W / 2 + 0.005), g, 0.01); } for (const x of [-0.78, -0.22, 0.74]) box(0.012, 0.55, 0.008, dk(), x, 0.66, s * (W / 2 + 0.002), g, 0.002);
    box(2.0, 0.07, 0.05, dk(), 0.02, 0.34, s * (W / 2 - 0.0), g, 0.015); box(0.12, 0.1, 0.16, m, 0.82, 1.06, s * (W / 2 + 0.06), g, 0.04); strut([0.82, 0.98, s * 0.68], [0.82, 1.05, s * (W / 2 + 0.05)], 0.018, dk(), g);
    box(0.06, 0.12, 0.3, lamp('#fff4c0', 0.8), 1.84, 0.68, s * 0.46, g, 0.025); box(0.06, 0.2, 0.2, lamp('#e02820', 0.6), -1.85, 0.76, s * 0.54, g, 0.025); }
  box(0.04, 0.16, 0.5, dk(), 1.865, 0.66, 0, g, 0.015); for (let i = 0; i < 3; i++) box(0.012, 0.014, 0.46, steel(), 1.89, 0.61 + i * 0.05, 0, g, 0.003);
  for (const x of [1.85, -1.87]) { box(0.14, 0.18, W - 0.06, dk(), x, 0.34, 0, g, 0.05); const p = panel(0.44, 0.12, ['TS 08 FK 3307'], {bg: '#fdfdfd', t: 0.01}, g, x + Math.sign(x) * 0.078, 0.36, 0); p.rotation.y = Math.sign(x) * Math.PI / 2; }
  for (const x of [-0.7, 0.1]) { box(0.36, 0.12, 1.1, mat('#6a4a3a', 0.9), x, 0.8, 0, g, 0.04); box(0.12, 0.45, 1.1, mat('#6a4a3a', 0.9), x - 0.2, 1.05, 0, g, 0.05); }
  add(new THREE.TorusGeometry(0.16, 0.022, 8, 24), dk(), 0.55, 1.05, 0.35, g).rotation.y = Math.PI / 2 - 0.0;
  return rolling(g, ws);
}
export function cityBus({color = '#c0342c', trim = '#f2e6c4', label = 'సిటీ బస్సు · CITY LINK'} = {}) {
  const g = group(), ws = [], L = 7.2, W = 2.1, R = paint(color), C = mat(trim, 0.6);
  for (const x of [-2.4, 2.35]) for (const s of [-1, 1]) wheel(g, x, 0.42, s * 0.94, 0.42, 0.26, {hub: '#c8ccd4', list: ws});
  box(L, 0.16, W - 0.1, dk(), 0, 0.55, 0, g, 0.04);
  for (const s of [-1, 1]) { const z = s * (W / 2 - 0.03);
    for (const [a, b] of [[-3.6, -2.92], [-1.88, 1.83], [2.87, 3.6]]) box(b - a, 0.62, 0.06, R, (a + b) / 2, 0.82, z, g, 0.01); for (const x of [-2.4, 2.35]) { box(1.06, 0.2, 0.06, R, x, 1.03, z, g, 0.008); add(new THREE.TorusGeometry(0.52, 0.045, 8, 24, Math.PI), dk(), x, 0.42, s * (W / 2), g); }
    box(L, 0.34, 0.06, C, 0, 1.3, z, g, 0.01); box(L, 0.06, 0.07, brass(), 0, 1.15, z, g, 0.006);
    for (let i = 0; i <= 8; i++) box(0.09, 0.82, 0.07, C, -3.55 + i * 0.8875, 1.87, z, g, 0.01); box(L, 0.2, 0.06, C, 0, 2.37, z, g, 0.01); for (let i = 0; i < 8; i++) { const x = -3.11 + i * 0.8875; box(0.8, 0.8, 0.012, glass(), x, 1.87, z, g, 0.002); box(0.82, 0.03, 0.03, dk(), x, 1.98, z + s * 0.012, g, 0.004); }
    const nm = panel(2.6, 0.24, [label], {bg: trim, fg: color, edge: null, t: 0.01, frame: trim}, g, -0.2, 1.3, s * (W / 2 + 0.008)); if (s < 0) nm.rotation.y = Math.PI;
    box(0.2, 0.1, 0.05, lamp('#ff9a20', 0.6), 3.3, 0.72, s * (W / 2 + 0.01), g, 0.015); }
  for (let i = 0; i < 7; i++) { box(0.38, 0.1, 1.7, mat('#2a5a8a', 0.8), -2.9 + i * 0.85, 1.05, 0, g, 0.03); box(0.1, 0.5, 1.7, mat('#2a5a8a', 0.8), -3.08 + i * 0.85, 1.33, 0, g, 0.04); box(0.1, 0.42, 0.1, dk(), -2.9 + i * 0.85, 0.82, 0, g, 0.01); }
  for (const z of [-0.45, 0.45]) { strut([-3.4, 2.3, z], [3.3, 2.3, z], 0.018, steel(), g); for (let i = 0; i < 8; i++) { add(new THREE.TorusGeometry(0.055, 0.011, 6, 14), cream(), -2.9 + i * 0.85, 2.18, z, g); strut([-2.9 + i * 0.85, 2.3, z], [-2.9 + i * 0.85, 2.235, z], 0.006, dk(), g); strut([-2.9 + i * 0.85, 2.3, z], [-2.9 + i * 0.85, 2.46, z], 0.01, steel(), g); } }
  prism([[-3.68, 2.44], [-3.3, 2.7, -3.68, 2.7], [3.3, 2.7], [3.68, 2.44, 3.68, 2.7]], W, C, g, 0, 0.04); box(5.6, 0.1, 1.4, R, 0, 2.72, 0, g, 0.03);
  // front and back faces
  for (const s of [1, -1]) { const x = s * (L / 2 - 0.02); box(0.07, 0.85, W - 0.08, R, x, 0.93, 0, g, 0.015); for (const z of [-W / 2 + 0.08, 0, W / 2 - 0.08]) box(0.08, 1.1, 0.09, C, x, 1.9, z, g, 0.012); for (const z of [-0.49, 0.49]) box(0.015, 0.9, 0.88, glass(), x, 1.82, z, g, 0.003);
    box(0.16, 0.22, W, dk(), x + s * 0.04, 0.5, 0, g, 0.06); for (const z of [-0.74, 0.74]) { cyl(0.11, 0.11, 0.05, s > 0 ? lamp('#fff4c0', 0.8) : lamp('#e02820', 0.6), x + s * 0.045, 0.86, z, g, 20).rotation.z = Math.PI / 2; add(new THREE.TorusGeometry(0.12, 0.018, 8, 24), steel(), x + s * 0.065, 0.86, z, g).rotation.y = Math.PI / 2; }
    const d = panel(1.5, 0.28, [s > 0 ? '8A  హైదరాబాద్ స్టేషన్' : '8A  CITY LINK'], {bg: '#101018', fg: '#ffd23a', edge: null, t: 0.04}, g, x + s * 0.06, 2.38, 0); d.rotation.y = s * Math.PI / 2; const p = panel(0.55, 0.14, ['TS 10 Z 5528'], {bg: '#f6cf3a', t: 0.012}, g, x + s * 0.13, 0.52, 0); p.rotation.y = s * Math.PI / 2; for (let i = 0; i < 4; i++) box(0.02, 0.025, 0.8, steel(), x + s * 0.04, 0.72 + i * 0.07, 0, g, 0.005); }
  for (const z of [-1.15, 1.15]) { strut([3.55, 2.0, z * 0.9], [3.75, 1.9, z], 0.018, dk(), g); box(0.07, 0.26, 0.14, dk(), 3.77, 1.8, z, g, 0.03); }
  add(new THREE.TorusGeometry(0.22, 0.028, 8, 28), dk(), 3.1, 1.3, 0.5, g).rotation.set(0, Math.PI / 2, 0); strut([3.4, 0.6, 0.5], [3.1, 1.3, 0.5], 0.03, dk(), g);
  return rolling(g, ws);
}
// a tall four-wheel hand cart
function cart(g, color, ws) {
  box(1.5, 0.09, 0.85, wood(), 0, 0.5, 0, g, 0.02); for (const z of [-0.42, 0.42]) box(1.56, 0.14, 0.04, paint(color), 0, 0.57, z, g, 0.012); for (const x of [-0.76, 0.76]) box(0.04, 0.14, 0.85, paint(color), x, 0.57, 0, g, 0.012);
  for (const s of [-1, 1]) { wheel(g, -0.42, 0.28, s * 0.5, 0.28, 0.04, {spokes: 6, list: ws}); wheel(g, 0.42, 0.28, s * 0.5, 0.28, 0.04, {spokes: 6, list: ws}); strut([-0.75, 0.55, s * 0.34], [-1.02, 0.72, s * 0.34], 0.022, wood(), g); }
  for (const x of [-0.42, 0.42]) { strut([x, 0.28, -0.5], [x, 0.28, 0.5], 0.018, dk(), g); strut([x, 0.28, 0], [x, 0.47, 0], 0.03, dk(), g); } strut([-1.02, 0.72, -0.34], [-1.02, 0.72, 0.34], 0.025, wood(), g);
}
const umbrella = (g, x, y0, c1, c2) => { strut([x, y0, 0], [x, 2.15, 0], 0.025, dk(), g); const top = group(x, 2.15, 0, g); for (let i = 0; i < 12; i++) { const geo = new THREE.ConeGeometry(0.95, 0.34, 3, 1, true, i * Math.PI / 6, Math.PI / 6); add(geo, mat(i % 2 ? c1 : c2, 0.8, 0, {side: THREE.DoubleSide}), 0, 0, 0, top); const a = (i + 0.5) * Math.PI / 6; strut([0, 0.16, 0], [Math.sin(i * Math.PI / 6) * 0.93, -0.165, Math.cos(i * Math.PI / 6) * 0.93], 0.007, dk(), top); ball(0.03, mat(c1, 0.8), Math.sin(i * Math.PI / 6) * 0.95, -0.18, Math.cos(i * Math.PI / 6) * 0.95, top); } ball(0.04, brass(), 0, 0.2, 0, top); return top; };
const heap = (g, x, z, r, color, n, leaf) => { const m = mat(color, 0.55); let k = 0; for (let L = 0; k < n; L++) { const side = Math.max(1, 4 - L); for (let i = 0; i < side && k < n; i++) for (let j = 0; j < side && k < n; j++, k++) { const f = ball(r, m, x + (i - (side - 1) / 2) * r * 1.85, 0.6 + r + L * r * 1.45, z + (j - (side - 1) / 2) * r * 1.85, g); if (leaf && k % 5 === 0) box(r * 0.9, 0.006, r * 0.4, mat('#3a8a3a', 0.8), f.position.x, f.position.y + r, f.position.z, g, 0.002); } } };
export function fruitCart() {
  const g = group(), ws = []; cart(g, '#2a6a8a', ws);
  heap(g, -0.48, -0.17, 0.075, '#f08a1c', 26, true); heap(g, -0.02, -0.18, 0.065, '#c8d028', 28, false); heap(g, 0.45, -0.17, 0.07, '#c8302c', 26, true); heap(g, -0.45, 0.24, 0.06, '#7ab030', 16, false);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const b = add(new THREE.TorusGeometry(0.11, 0.025, 8, 14, Math.PI * 0.75), mat('#f4cc28', 0.5), -0.1 + i * 0.12, 0.74 + (k % 2) * 0.012, 0.16 + k * 0.045, g); b.rotation.z = Math.PI * 1.12; }
  box(0.5, 0.08, 0.3, wood(), 0.08, 0.6, 0.25, g, 0.02);
  box(0.26, 0.07, 0.22, wood(), 0.55, 0.575, 0.25, g, 0.012); const sc = group(0.55, 0.6, 0.25, g); box(0.2, 0.06, 0.16, dk(), 0, 0.03, 0, sc, 0.02); cyl(0.012, 0.012, 0.1, steel(), 0, 0.1, 0, sc, 8); cyl(0.11, 0.09, 0.03, steel(), 0, 0.16, 0, sc, 20);
  umbrella(g, 0.72, 0.5, '#e8403a', '#f4e8c8');
  const p = panel(0.7, 0.2, ['తాజా పండ్లు ₹40'], {bg: '#fdf8ec', fg: '#2a6a3a', t: 0.02}, g, -0.2, 0.56, 0.452); const q = panel(0.7, 0.2, ['తాజా పండ్లు ₹40'], {bg: '#fdf8ec', fg: '#2a6a3a', t: 0.02}, g, -0.2, 0.56, -0.452); q.rotation.y = Math.PI;
  return rolling(g, ws);
}
export function coconutCart() {
  const g = group(), ws = []; cart(g, '#3a7a3a', ws); const green = ['#5a9a30', '#6aaa38', '#4a8a28'];
  let k = 0; for (let L = 0; L < 3; L++) for (let i = 0; i < 5 - L; i++) for (let j = 0; j < 3 - L && k < 40; j++, k++) { const c = ball(0.13, mat(green[k % 3], 0.6), -0.55 + L * 0.13 + i * 0.25, 0.7 + L * 0.19, (j - (2 - L) / 2) * 0.25, g); c.scale.y = 1.15; cyl(0.03, 0.05, 0.03, mat('#8a6a30', 0.9), c.position.x, c.position.y + 0.15, c.position.z, g, 8); }
  const open = ball(0.12, mat('#5a9a30', 0.6), 0.6, 0.7, 0.22, g); cyl(0.07, 0.07, 0.02, mat('#f4f0e0', 0.8), 0.6, 0.82, 0.22, g, 14); strut([0.6, 0.8, 0.22], [0.66, 1.02, 0.28], 0.008, red(), g);
  box(0.2, 0.012, 0.07, steel(), 0.55, 0.625, 0.34, g, 0.003); box(0.1, 0.03, 0.04, wood(), 0.69, 0.63, 0.34, g, 0.01);
  const p = panel(0.8, 0.2, ['కొబ్బరి బోండం ₹30'], {bg: '#fdf8ec', fg: '#2a6a3a', t: 0.02}, g, 0, 0.55, 0.452); const q = panel(0.8, 0.2, ['కొబ్బరి బోండం ₹30'], {bg: '#fdf8ec', fg: '#2a6a3a', t: 0.02}, g, 0, 0.55, -0.452); q.rotation.y = Math.PI;
  return rolling(g, ws);
}
export function flowerStall() {
  const g = group(); box(2.0, 0.7, 0.8, mat('#6a3a6a', 0.7), 0, 0.35, 0, g, 0.03); box(2.15, 0.07, 0.95, wood(), 0, 0.735, 0, g, 0.02); for (let i = -2; i <= 2; i++) box(0.3, 0.42, 0.02, cream(), i * 0.38, 0.37, 0.405, g, 0.01);
  for (const x of [-1.0, 1.0]) for (const z of [-0.42, 0.42]) cyl(0.03, 0.03, 2.0, dk(), x, 1.0, z, g, 8); box(2.25, 0.08, 1.15, mat('#2a7a6a', 0.7), 0, 2.02, 0, g, 0.025); strut([-1.0, 1.82, 0.42], [1.0, 1.82, 0.42], 0.018, wood(), g);
  const cols = ['#f4a01c', '#f4d028', '#fdfaf0', '#e8407a', '#f07818'];
  for (let i = 0; i < 11; i++) { const x = -0.92 + i * 0.184, n = 9 + (i % 3) * 3; strut([x, 1.82, 0.42], [x, 1.82 - n * 0.055, 0.42], 0.004, mat('#3a6a2a', 0.9), g); for (let k = 0; k < n; k++) ball(0.032, mat(cols[(i + (k % 4 === 3 ? 2 : 0)) % 5], 0.7), x + Math.sin(k * 1.7) * 0.008, 1.79 - k * 0.055, 0.42, g); ball(0.045, mat(cols[(i + 3) % 5], 0.7), x, 1.79 - n * 0.055, 0.42, g); }
  for (let b = 0; b < 5; b++) { const x = -0.78 + b * 0.39; cyl(0.17, 0.12, 0.13, mat('#c89a5a', 0.9), x, 0.835, 0.08, g, 18); for (let k = 0; k < 22; k++) { const a = rr(k, b) * 7, d = Math.sqrt(rr(k, b + 9)) * 0.13; ball(0.038, mat(cols[b % 5], 0.7), x + Math.cos(a) * d, 0.9 + rr(k, 3) * 0.06 + (0.13 - d) * 0.3, 0.08 + Math.sin(a) * d, g); } }
  box(2.0, 1.3, 0.05, mat('#6a3a6a', 0.8), 0, 1.38, -0.43, g, 0.01); for (let i = 0; i < 6; i++) { const t = add(new THREE.TorusGeometry(0.13, 0.03, 8, 24, Math.PI), mat(cols[i % 5], 0.7), -0.8 + i * 0.32, 1.75, -0.39, g); t.rotation.z = Math.PI; }
  panel(1.8, 0.34, ['పూలు · FLOWERS'], {bg: '#c8307a', fg: '#ffffff', edge: '#ffffff', both: true}, g, 0, 2.27, 0.3);
  const bk = panel(1.2, 0.4, ['మల్లె · బంతి', 'మూర ₹20'], {bg: '#fdf6e0', fg: '#6a3a6a', t: 0.02}, g, 0, 1.2, -0.465); bk.rotation.y = Math.PI;
  for (const x of [-0.7, 0.75]) { const s = sack(0.7); s.position.set(x, 0, -0.66); g.add(s); }
  return g;
}
export function streetLamp() {
  const g = group(), iron = () => mat('#22403a', 0.45, 0.5); cyl(0.2, 0.26, 0.3, iron(), 0, 0.15, 0, g, 16); cyl(0.14, 0.18, 0.22, iron(), 0, 0.4, 0, g, 16); cyl(0.065, 0.1, 3.4, iron(), 0, 2.2, 0, g, 14); for (const y of [0.55, 1.3, 3.2]) add(new THREE.TorusGeometry(0.11, 0.028, 8, 20), brass(), 0, y, 0, g).rotation.x = Math.PI / 2;
  const lamps = []; const lantern = (x, y) => { cyl(0.17, 0.1, 0.34, mat('#fff0c0', 0.1, 0.1, {transparent: true, opacity: 0.35, depthWrite: false}), x, y, 0, g, 6); const m = lamp('#ffd878', 1.1); lamps.push(m); ball(0.075, m, x, y, 0, g); cyl(0.06, 0.12, 0.07, iron(), x, y - 0.2, 0, g, 6); cyl(0.04, 0.23, 0.16, iron(), x, y + 0.25, 0, g, 6); ball(0.035, brass(), x, y + 0.36, 0, g); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; strut([x + Math.cos(a) * 0.1, y - 0.17, Math.sin(a) * 0.1], [x + Math.cos(a) * 0.17, y + 0.17, Math.sin(a) * 0.17], 0.008, iron(), g); } };
  strut([0, 3.9, 0], [0, 4.05, 0], 0.05, iron(), g); lantern(0, 4.27);
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0, 3.35, 0], [s * 0.25, 3.7, 0], [s * 0.55, 3.72, 0], [s * 0.65, 3.55, 0]].map((p) => new THREE.Vector3(...p))); add(new THREE.TubeGeometry(c, 24, 0.028, 8), iron(), 0, 0, 0, g); const curl = add(new THREE.TorusGeometry(0.11, 0.018, 8, 20, Math.PI * 1.6), brass(), s * 0.24, 3.5, 0, g); curl.rotation.z = s > 0 ? 0 : Math.PI; strut([s * 0.65, 3.55, 0], [s * 0.65, 3.44, 0], 0.012, iron(), g); lantern(s * 0.65, 3.07); }
  g.userData.update = (t) => lamps.forEach((m, i) => m.emissiveIntensity = 1.05 + Math.sin(t * 4 + i * 2.1) * 0.1);
  return g;
}
// crown of leaves: soft lumps under a skin of many small pointed leaves
function crown(g, lumps, cols, nLeaf, seed, extra) {
  const core = mat(cols[0], 0.95); for (const [x, y, z, r] of lumps) { const b = add(new THREE.IcosahedronGeometry(r * 0.78, 2), core, x, y, z, g); b.scale.y = 0.82; }
  const sh = new THREE.Shape(); sh.moveTo(0, -0.1); sh.quadraticCurveTo(0.075, 0, 0, 0.12); sh.quadraticCurveTo(-0.075, 0, 0, -0.1); const geo = new THREE.ShapeGeometry(sh);
  const sets = [...cols, ...(extra ? [extra] : [])]; const dummy = new THREE.Object3D();
  sets.forEach((c, si) => { const flower = extra && si === sets.length - 1; const n = flower ? Math.round(nLeaf * 0.45) : Math.round(nLeaf / cols.length); const im = new THREE.InstancedMesh(geo, mat(c, 0.8, 0, {side: THREE.DoubleSide}), n); im.castShadow = true;
    for (let i = 0; i < n; i++) { const k = seed + si * 1000 + i, L = lumps[Math.floor(rr(k, 1) * lumps.length)], a = rr(k, 2) * Math.PI * 2, v = flower ? rr(k, 3) * 1.1 - 0.1 : rr(k, 3) * 2 - 1, q = Math.sqrt(Math.max(0, 1 - v * v)), d = L[3] * (0.8 + rr(k, 4) * 0.25);
      dummy.position.set(L[0] + Math.cos(a) * q * d, L[1] + v * d * 0.82, L[2] + Math.sin(a) * q * d); dummy.lookAt(L[0] + Math.cos(a) * q * 9, L[1] + v * 9, L[2] + Math.sin(a) * q * 9); dummy.rotateZ(rr(k, 5) * 6.28); dummy.rotateX((rr(k, 6) - 0.5) * 1.2); dummy.scale.setScalar((flower ? 0.7 : 0.9) + rr(k, 7) * 0.6); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }
    g.add(im); });
}
export function tree(kind = 0, seed = 3) {
  const g = group(), bark = mat('#6a4a30', 1); cyl(0.17, 0.3, 1.7, bark, 0, 0.85, 0, g, 12); for (let i = 0; i < 5; i++) { const a = i * 1.26; strut([Math.cos(a) * 0.5, 0.02, Math.sin(a) * 0.5], [Math.cos(a) * 0.14, 0.45, Math.sin(a) * 0.14], 0.07, bark, g); }
  const top = group(0, 0, 0, g); const lumps = [[0, 3.5, 0, 1.15], [1.05, 3.0, 0.2, 0.85], [-1.0, 3.05, -0.2, 0.9], [0.25, 2.95, 0.95, 0.8], [-0.2, 3.0, -0.95, 0.8], [0.35, 4.2, -0.1, 0.75]];
  for (const [x, y, z] of lumps) strut([0, 1.65, 0], [x * 0.8, y - 0.25, z * 0.8], 0.075, bark, g);
  crown(top, lumps, kind ? ['#3a7a2c', '#4a8a30', '#5a9a38'] : ['#2f6e2c', '#3f8434', '#55983a'], kind ? 900 : 1500, seed, kind ? '#e8502a' : null);
  add(new THREE.TorusGeometry(0.85, 0.12, 8, 32), mat('#b0a090', 0.9), 0, 0.1, 0, g).rotation.x = Math.PI / 2; cyl(0.8, 0.8, 0.07, mat('#5a4030', 1), 0, 0.035, 0, g, 32);
  g.userData.update = (t) => { top.position.x = Math.sin(t * 1.1 + seed) * 0.025; top.position.z = Math.sin(t * 0.8 + seed * 2) * 0.018; };
  return g;
}
export function coconutPalm(h = 5.5, seed = 1) {
  const g = group(); let px = 0, py = 0; const bark = mat('#8a7050', 1), ring = mat('#6a5038', 1), n = 14;
  for (let i = 0; i < n; i++) { const u = (i + 1) / n, x = Math.sin(u * 1.4) * 0.55 * u, y = h * u; strut([px, py + (i ? 0 : 0.0), 0], [x, y, 0], 0.17 - 0.07 * u, bark, g); add(new THREE.TorusGeometry(0.17 - 0.07 * u, 0.02, 6, 16), ring, x, y, 0, g).rotation.x = Math.PI / 2; px = x; py = y; }
  const top = group(px, py, 0, g); for (let i = 0; i < 5; i++) ball(0.14, mat('#6a9a30', 0.7), Math.cos(i * 1.3) * 0.17, -0.16, Math.sin(i * 1.3) * 0.17, top);
  const leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.055, 0.2, 0, 0.62); leaf.quadraticCurveTo(-0.055, 0.2, 0, 0); const geo = new THREE.ShapeGeometry(leaf); geo.rotateX(Math.PI / 2); const greens = ['#3a8030', '#4a9038'].map((c) => mat(c, 0.75, 0, {side: THREE.DoubleSide}));
  for (let i = 0; i < 12; i++) { const f = group(0, 0, 0, top); f.rotation.y = i / 12 * Math.PI * 2 + seed; let ax = 0, ay = 0, ang = 0.75 - (i % 3) * 0.35; for (let k = 0; k < 8; k++) { const L = 0.27, bx = ax + Math.cos(ang) * L, by = ay + Math.sin(ang) * L; strut([ax, ay, 0], [bx, by, 0], 0.03 - k * 0.003, mat('#6a8a30', 0.8), f); for (const u of [0.2, 0.7]) for (const s of [-1, 1]) { const lf = add(geo, greens[i % 2], ax + (bx - ax) * u, ay + (by - ay) * u, 0, f); lf.rotation.order = 'ZYX'; lf.rotation.set(s * 0.45, s * 0.8, ang); lf.scale.setScalar(1 - k * 0.07); } ax = bx; ay = by; ang -= 0.24; } }
  g.userData.update = (t) => { top.rotation.z = Math.sin(t * 1.2 + seed) * 0.04; top.rotation.x = Math.sin(t * 0.85 + seed * 3) * 0.03; };
  return g;
}
export function planter(len = 2.4) {
  const g = group(); box(len, 0.35, 0.55, mat('#b8604a', 0.85), 0, 0.175, 0, g, 0.04); box(len + 0.08, 0.07, 0.63, mat('#e8dcc0', 0.85), 0, 0.37, 0, g, 0.02); for (let x = -len / 2 + 0.3; x < len / 2; x += 0.45) for (const s of [-1, 1]) box(0.26, 0.17, 0.014, mat('#e8dcc0', 0.85), x, 0.18, s * 0.278, g, 0.004);
  const n = Math.floor(len / 0.3); for (let i = 0; i < n; i++) { const x = -len / 2 + 0.18 + i * (len - 0.36) / (n - 1); const b = add(new THREE.IcosahedronGeometry(0.2, 1), mat(['#3a7a30', '#4a8a38'][i % 2], 0.95), x, 0.5, 0, g); b.scale.y = 0.85; for (let k = 0; k < 7; k++) { const a = rr(i, k) * 7, v = rr(i, k + 9); ball(0.032, mat(['#e8404a', '#f4c028', '#e870b0'][i % 3], 0.6), x + Math.cos(a) * 0.15 * (1 - v * 0.6), 0.55 + v * 0.14, Math.sin(a) * 0.16 * (1 - v * 0.6), g); } }
  return g;
}
export function ironFence(len = 4) {
  const g = group(), iron = () => mat('#22403a', 0.5, 0.45); box(len, 0.25, 0.3, mat('#e8dcc0', 0.9), 0, 0.125, 0, g, 0.02); for (const y of [0.4, 1.2]) box(len, 0.05, 0.04, iron(), 0, y, 0, g, 0.008);
  for (let x = -len / 2 + 0.2; x < len / 2 - 0.1; x += 0.18) { box(0.028, 1.2, 0.028, iron(), x, 0.85, 0, g, 0.004); add(new THREE.ConeGeometry(0.035, 0.11, 8), brass(), x, 1.5, 0, g); add(new THREE.TorusGeometry(0.05, 0.008, 6, 14), iron(), x, 0.8, 0, g); }
  for (const x of [-len / 2, len / 2]) { box(0.36, 1.55, 0.36, mat('#e8dcc0', 0.9), x, 0.775, 0, g, 0.04); box(0.46, 0.1, 0.46, mat('#a8503c', 0.85), x, 1.6, 0, g, 0.025); ball(0.13, mat('#e8dcc0', 0.9), x, 1.76, 0, g); }
  return g;
}
export function postBox() {
  const g = group(), r = () => mat('#c02820', 0.4, 0.3); cyl(0.3, 0.34, 0.12, dk(), 0, 0.06, 0, g, 28); cyl(0.26, 0.27, 1.05, r(), 0, 0.64, 0, g, 28); cyl(0.31, 0.31, 0.08, r(), 0, 1.2, 0, g, 28); const d = add(new THREE.SphereGeometry(0.29, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), r(), 0, 1.23, 0, g); d.scale.y = 0.55; ball(0.05, r(), 0, 1.41, 0, g);
  box(0.28, 0.07, 0.1, r(), 0, 1.02, 0.25, g, 0.02); box(0.2, 0.025, 0.012, dk(), 0, 1.02, 0.302, g, 0.003); wrapLabel(0.2655, 0.2685, 0.24, ['పోస్ట్ · POST'], {bg: '#fdf8ec', fg: '#c02820'}, g, 0, 0.7, 0, 1.5); for (const y of [0.3, 1.1]) add(new THREE.TorusGeometry(0.268, 0.015, 8, 36), brass(), 0, y, 0, g).rotation.x = Math.PI / 2;
  box(0.14, 0.2, 0.02, r(), 0, 0.42, -0.262, g, 0.005); ball(0.012, brass(), 0.04, 0.42, -0.278, g);
  return g;
}
export function busShelter() {
  const g = group(), post = () => mat('#2a5a8a', 0.4, 0.4);
  for (const x of [-1.5, 1.5]) { for (const z of [-0.55, 0.55]) { cyl(0.045, 0.045, 2.25, post(), x, 1.125, z, g, 10); cyl(0.09, 0.09, 0.04, dk(), x, 0.02, z, g, 12); } strut([x, 2.25, -0.55], [x, 2.25, 0.55], 0.035, post(), g); }
  prism([[-1.7, 2.25], [1.7, 2.25], [1.7, 2.33], [-1.7, 2.33, 0, 2.7]], 1.45, mat('#e0a828', 0.5, 0.3), g, 0, 0.015);
  box(2.95, 1.2, 0.03, glass(), 0, 1.25, -0.55, g, 0.004); for (const y of [0.64, 1.86]) box(3.0, 0.05, 0.05, post(), 0, y, -0.55, g, 0.008);
  box(2.6, 0.06, 0.34, wood(), 0, 0.42, -0.33, g, 0.02); for (const x of [-1.1, 0, 1.1]) box(0.08, 0.4, 0.26, dk(), x, 0.2, -0.34, g, 0.012);
  panel(2.2, 0.32, ['BUS STOP · బస్ స్టాప్'], {bg: '#2a5a8a', fg: '#ffffff', edge: '#ffffff', both: true}, g, 0, 2.08, 0.55);
  const map = panel(0.8, 0.6, ['8A → స్టేషన్', '5K → చార్మినార్', '10 → కోఠి'], {bg: '#fdf8ec', t: 0.02, both: true}, g, 0.7, 1.28, -0.53);
  return g;
}
export function trafficLight() {
  const g = group(); cyl(0.16, 0.2, 0.2, dk(), 0, 0.1, 0, g, 16); for (let i = 0; i < 6; i++) cyl(0.062, 0.062, 0.42, mat(i % 2 ? '#f4f0e4' : '#232328', 0.6), 0, 0.41 + i * 0.42, 0, g, 12);
  box(0.34, 0.86, 0.26, dk(), 0, 3.12, 0, g, 0.07); const m = ['#ff3020', '#ffc020', '#30e060'].map((c) => lamp(c, 1)); m.forEach((mm, i) => { const y = 3.4 - i * 0.27; ball(0.095, mm, 0, y, 0.11, g); const v = add(new THREE.CylinderGeometry(0.115, 0.115, 0.13, 20, 1, true, -1.7, 3.4), mat('#232328', 0.6, 0.2, {side: THREE.DoubleSide}), 0, y + 0.02, 0.17, g); v.rotation.x = Math.PI / 2; v.rotation.y = Math.PI; });
  box(0.28, 0.75, 0.02, mat('#3a3a42', 0.7), 0, 3.12, -0.14, g, 0.008); ball(0.04, steel(), 0, 3.6, 0, g);
  g.userData.update = (t) => { const u = t % 12, on = u < 5 ? 0 : u < 6.5 ? 1 : 2; m.forEach((mm, i) => mm.emissiveIntensity = i === on ? 1.5 : 0.08); };
  g.userData.update(0); return g;
}
export function signPost() {
  const g = group(); cyl(0.05, 0.065, 2.7, steel(), 0, 1.35, 0, g, 12); cyl(0.17, 0.2, 0.1, dk(), 0, 0.05, 0, g, 16); ball(0.07, brass(), 0, 2.76, 0, g);
  const a = panel(1.2, 0.26, ['← టికెట్లు TICKETS'], {bg: '#1f6a3a', fg: '#ffffff', edge: '#ffffff', both: true, t: 0.14}, g, -0.2, 2.45, 0); const b = panel(1.2, 0.26, ['PARKING పార్కింగ్ →'], {bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff', both: true, t: 0.14}, g, 0.2, 2.08, 0); const c = panel(1.0, 0.26, ['AUTO స్టాండ్ →'], {bg: '#f6cf3a', both: true, t: 0.14}, g, 0.12, 1.71, 0);
  return g;
}
export function fountain() {
  const g = group(), stone = () => mat('#e8dcc0', 0.8); const basin = (r, y, h) => { add(new THREE.CylinderGeometry(r, r * 0.92, h, 48, 1, true), mat('#e8dcc0', 0.8, 0, {side: THREE.DoubleSide}), 0, y + h / 2, 0, g); add(new THREE.TorusGeometry(r, h * 0.16, 10, 56), mat('#a8503c', 0.8), 0, y + h, 0, g).rotation.x = Math.PI / 2; cyl(r * 0.93, r * 0.93, 0.04, stone(), 0, y + 0.02, 0, g, 48); cyl(r * 0.96, r * 0.96, 0.02, mat('#58b0d8', 0.08, 0.3, {transparent: true, opacity: 0.8}), 0, y + h * 0.72, 0, g, 48); };
  basin(1.7, 0, 0.42); cyl(0.22, 0.34, 0.9, stone(), 0, 0.75, 0, g, 20); basin(0.8, 1.12, 0.2); cyl(0.1, 0.15, 0.55, stone(), 0, 1.55, 0, g, 16); basin(0.36, 1.78, 0.12); ball(0.09, brass(), 0, 2.02, 0, g);
  const water = mat('#c8ecff', 0.1, 0.1, {transparent: true, opacity: 0.8}); const drops = []; const arcs = [[0.05, 1.98, 0.62, 0.45, 1.27, 10], [0.74, 1.32, 1.35, 0.35, 0.34, 14], [1.55, 0.35, 0.55, 0.9, 0.32, 10]];
  for (const [r0, y0, r1, up, y1, n] of arcs) for (let j = 0; j < n; j++) for (let k = 0; k < 8; k++) { const d = ball(0.022, water, 0, y0, 0, g); d.userData.air = true; drops.push({d, a: j / n * Math.PI * 2 + (r0 > 1 ? 0.2 : 0), ph: k / 8, r0, y0, r1, up, y1}); }
  g.userData.update = (t) => drops.forEach((o) => { const u = (((t * 0.9 + o.ph) % 1) + 1) % 1, r = o.r0 + (o.r1 - o.r0) * u, y = o.y0 + (o.y1 - o.y0) * u + o.up * Math.sin(u * Math.PI); o.d.position.set(Math.cos(o.a) * r, y, Math.sin(o.a) * r); });
  g.userData.update(0); return g;
}
export function roadPiece(len = 12) {
  const g = group(); const tx = canvasTex(512, 256, (c) => { c.fillStyle = '#4a4a52'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 1400; i++) { c.fillStyle = rr(i, 1) > 0.5 ? '#55555e' : '#404048'; c.fillRect(rr(i, 2) * 512, rr(i, 3) * 256, 2, 2); } c.fillStyle = '#f4f0e0'; c.fillRect(0, 12, 512, 6); c.fillRect(0, 238, 512, 6); c.fillStyle = '#f4d040'; for (let x = 30; x < 512; x += 170) c.fillRect(x, 124, 90, 8); }, [len / 8, 1]);
  box(len, 0.03, 5, new THREE.MeshStandardMaterial({map: tx, roughness: 0.92}), 0, 0.015, 0, g, 0.002);
  for (let i = 0; i < 7; i++) box(2.2, 0.008, 0.36, mat('#f4f0e0', 0.8), -len / 2 + 2.2, 0.033, -2.0 + i * 0.66, g, 0.001);
  for (const s of [-1, 1]) { for (let x = -len / 2 + 0.3; x < len / 2; x += 0.6) box(0.58, 0.16, 0.22, mat(Math.round((x + len) / 0.6) % 2 ? '#f4d040' : '#2a2a30', 0.8), x, 0.08, s * 2.62, g, 0.015); box(len, 0.13, 1.4, mat('#c0b4a0', 0.95), 0, 0.065, s * 3.42, g, 0.01); for (let x = -len / 2 + 0.5; x < len / 2; x += 0.7) box(0.014, 0.003, 1.38, mat('#98907c', 1), x, 0.132, s * 3.42, g, 0); }
  box(0.7, 0.008, 0.42, mat('#33333a', 0.5, 0.6), len / 4, 0.034, 1.4, g, 0.001); for (let i = 0; i < 5; i++) box(0.6, 0.004, 0.025, mat('#17171c', 0.6), len / 4, 0.039, 1.25 + i * 0.075, g, 0);
  return g;
}
