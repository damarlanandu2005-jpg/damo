// Our own goods train: a hooded diesel locomotive and four kinds of wagon. Local x along the train, platform level y = 0.
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel} from './signs.js';
import {strut, RAIL_TOP} from './trackside.js';
import {bogie, WHEEL} from './train.js';
import {CAST} from './cast.js';
import {who} from './people.js';

const dk = () => mat('#23242a', 0.7, 0.35), steel = () => mat('#c2c8d0', 0.35, 0.8), yellow = () => mat('#efc02c', 0.45, 0.3);
function frame(g, len, wheels) {
  box(len, 0.2, 2.6, dk(), 0, 0.12, 0, g, 0.04);
  for (const s of [-1, 1]) { for (const z of [-0.9, 0.9]) { const b = cyl(0.15, 0.15, 0.1, steel(), s * (len / 2 + 0.28), 0.14, z, g, 14); b.rotation.z = Math.PI / 2; strut([s * len / 2, 0.14, z], [s * (len / 2 + 0.26), 0.14, z], 0.06, dk(), g); } box(0.45, 0.13, 0.2, dk(), s * (len / 2 + 0.2), 0.04, 0, g, 0.02); }
  bogie(g, -len / 2 + 1.7, wheels); bogie(g, len / 2 - 1.7, wheels);
}
const finish = (g, wheels) => { g.userData.floorY = RAIL_TOP; g.userData.roll = (d) => wheels.forEach((w) => { w.rotation.z = -d / WHEEL; }); g.userData.update = (t) => { if (g.userData.demo) g.userData.roll(t * 2); }; return g; };
const ribs = (g, len, y0, h, z, m, step = 0.9) => { for (let x = -len / 2 + 0.2; x <= len / 2 - 0.2 + 0.01; x += step) box(0.1, h, 0.07, m, x, y0 + h / 2, z, g, 0.015); };

// open wagon heaped with coal
export function coalWagon({len = 10, color = '#7a4630', seed = 1} = {}) {
  const g = group(), w = [], body = mat(color, 0.75, 0.3), edge = mat('#4a2a1c', 0.7, 0.35); frame(g, len, w);
  for (const s of [-1, 1]) { box(len, 1.5, 0.09, body, 0, 0.98, s * 1.33, g, 0.02); box(len + 0.06, 0.12, 0.16, edge, 0, 1.76, s * 1.33, g, 0.03); ribs(g, len, 0.24, 1.46, s * 1.42, edge); box(0.09, 1.5, 2.6, body, s * (len / 2 - 0.05), 0.98, 0, g, 0.02); box(0.16, 0.12, 2.74, edge, s * (len / 2 - 0.05), 1.76, 0, g, 0.03); }
  const coal = new THREE.DodecahedronGeometry(0.2, 0), n = 240, m = new THREE.InstancedMesh(coal, mat('#1c1c20', 0.55, 0.15), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  box(len - 0.2, 0.9, 2.55, mat('#141418', 0.9), 0, 0.78, 0, g, 0.01);
  for (let i = 0; i < n; i++) { const x = (rr(i, seed) - 0.5) * (len - 0.5), z = (rr(i, seed + 1) - 0.5) * 2.3, heap = 0.55 * Math.cos(x / len * Math.PI * 2.6) ** 2 * (1 - (z / 1.4) ** 2); e.set(rr(i, 3) * 6, rr(i, 4) * 6, rr(i, 5) * 6); q.setFromEuler(e); const k = 0.7 + rr(i, 6) * 0.8; M.compose(new THREE.Vector3(x, 1.3 + heap + rr(i, 7) * 0.12, z), q, new THREE.Vector3(k, k, k)); m.setMatrixAt(i, M); }
  m.castShadow = m.receiveShadow = true; g.add(m);
  return finish(g, w);
}
// closed box wagon with sliding doors
export function boxWagon({len = 10, color = '#8a5a34', no = 'DCN 24817'} = {}) {
  const g = group(), w = [], body = mat(color, 0.8, 0.2), dark = mat('#5a3820', 0.75, 0.25); frame(g, len, w);
  box(len, 2.4, 2.7, body, 0, 1.43, 0, g, 0.06); const roof = cyl(1.42, 1.42, len, mat('#9aa0a8', 0.55, 0.45), 0, 2.47, 0, g, 28); roof.rotation.z = Math.PI / 2; roof.scale.set(0.24, 1, 1);
  for (const s of [-1, 1]) { ribs(g, len, 0.24, 2.38, s * 1.39, dark, 1.3); box(2.5, 2.1, 0.08, dark, 0, 1.34, s * 1.44, g, 0.02); for (const x of [-1.1, 0, 1.1]) box(0.07, 2.0, 0.05, body, x, 1.34, s * 1.5, g, 0.012); for (const y of [0.24, 2.45]) box(5.2, 0.08, 0.07, dk(), 0.8, y, s * 1.5, g, 0.01); box(0.05, 0.4, 0.07, steel(), -0.3, 1.25, s * 1.512, g, 0.012);
    const p = panel(1.9, 0.42, [no], {bg: color, fg: '#f4f0e0', edge: null, frame: color}, g, -3.2, 1.85, s * 1.47); p.rotation.y = s > 0 ? 0 : Math.PI; }
  return finish(g, w);
}
// tank wagon
export function tankWagon({len = 10, color = '#2c3440', label = 'HSD · డీజిల్'} = {}) {
  const g = group(), w = [], body = mat(color, 0.4, 0.55); frame(g, len, w);
  const t = cyl(1.2, 1.2, len - 1.4, body, 0, 1.55, 0, g, 36); t.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const end = ball(1.2, body, s * (len / 2 - 0.7), 1.55, 0, g); end.scale.set(0.35, 1, 1); for (const x of [-2.9, 2.9]) box(0.35, 0.5, 2.0, dk(), x, 0.47, 0, g, 0.05); }
  for (const x of [-2.9, 0, 2.9]) { const band = add(new THREE.TorusGeometry(1.215, 0.035, 8, 48), steel(), x, 1.55, 0, g); band.rotation.y = Math.PI / 2; }
  cyl(0.42, 0.42, 0.34, body, 0, 2.88, 0, g, 20); cyl(0.46, 0.46, 0.07, steel(), 0, 3.08, 0, g, 20);
  for (const dz of [-0.22, 0.22]) strut([0.9, 0.25, 1.3 + 0], [0.9, 2.75, 0.55], 0.025, steel(), g); for (let i = 1; i < 9; i++) strut([0.72, 0.25 + i * 0.28, 1.3 - i * 0.083], [1.08, 0.25 + i * 0.28, 1.3 - i * 0.083], 0.018, steel(), g); for (const x of [0.72, 1.08]) strut([x, 0.25, 1.3], [x, 2.75, 0.55], 0.025, steel(), g);
  for (const s of [-1, 1]) { const p = panel(2.4, 0.5, [label], {bg: '#f4c030', fg: '#17101a'}, g, -1.4, 1.55, s * 1.25); p.rotation.y = s > 0 ? 0 : Math.PI; }
  return finish(g, w);
}
// flat wagon carrying two shipping containers
export function containerWagon({len = 12, colors = ['#b03028', '#1f6a8a'], names = ['DECCAN CARGO', 'చార్మినార్ లైన్స్']} = {}) {
  const g = group(), w = []; frame(g, len, w);
  [-1, 1].forEach((s, i) => { const c = group(s * (len / 4), 0.24, 0, g), m = mat(colors[i], 0.6, 0.35), L = len / 2 - 0.25; box(L, 2.3, 2.55, m, 0, 1.17, 0, c, 0.03);
    for (const z of [-1, 1]) { ribs(c, L, 0.06, 2.2, z * 1.3, m, 0.42); const p = panel(3.4, 0.55, [names[i]], {bg: colors[i], fg: '#ffffff', edge: '#ffffff', frame: colors[i], t: 0.04}, c, 0, 1.4, z * 1.37); p.rotation.y = z > 0 ? 0 : Math.PI; }
    for (const x of [-L / 2, L / 2]) for (const z of [-1.28, 1.28]) box(0.14, 2.34, 0.14, dk(), x, 1.17, z, c, 0.02);
    for (const z of [-0.5, 0.5]) strut([s * (L / 2 + 0.03), 0.15, z], [s * (L / 2 + 0.03), 2.2, z], 0.025, steel(), c); });
  return finish(g, w);
}
// hooded diesel locomotive with a driver in the cab, nose towards -x
export function dieselLoco({len = 13} = {}) {
  const g = group(), w = [], green = mat('#1f6a4a', 0.45, 0.35), cream = mat('#f2e6c4', 0.55), glass = mat('#243a52', 0.15, 0.6); frame(g, len, w);
  box(len - 5.2, 1.9, 1.9, green, 1.4, 1.17, 0, g, 0.16);                       // long hood
  box(2.4, 3.0, 2.8, green, -len / 2 + 3.4, 1.72, 0, g, 0.18); box(2.5, 0.14, 2.9, mat('#9aa0a8', 0.5, 0.5), -len / 2 + 3.4, 3.29, 0, g, 0.05);
  box(1.6, 1.25, 1.9, green, -len / 2 + 1.35, 0.85, 0, g, 0.2);                  // short nose
  for (const s of [-1, 1]) {
    box(len - 5.2, 0.22, 0.04, cream, 1.4, 0.75, s * 0.975, g, 0.006); box(2.4, 0.22, 0.04, cream, -len / 2 + 3.4, 0.75, s * 1.425, g, 0.006);
    for (let x = -1.4; x <= 4.8; x += 0.62) box(0.4, 0.85, 0.05, dk(), x, 1.5, s * 0.97, g, 0.01);
    for (const dx of [-0.55, 0.55]) box(0.8, 0.85, 0.05, glass, -len / 2 + 3.4 + dx, 2.45, s * 1.42, g, 0.02);
    for (let x = -len / 2 + 0.2; x < len / 2; x += 1.1) strut([x, 0.2, s * 1.28], [x, 1.2, s * 1.28], 0.025, yellow(), g); strut([-len / 2 + 0.2, 1.2, s * 1.28], [-len / 2 + 2.1, 1.2, s * 1.28], 0.025, yellow(), g); strut([-len / 2 + 4.6, 1.2, s * 1.28], [len / 2 - 0.1, 1.2, s * 1.28], 0.025, yellow(), g);
    box(len, 0.06, 0.2, yellow(), 0, 0.26, s * 1.24, g, 0.01);
    const p = panel(2.2, 0.4, ['WDG · డెక్కన్ 12409'], {bg: '#f2e6c4', fg: '#14301f'}, g, 2.2, 1.9, s * 1.0); p.rotation.y = s > 0 ? 0 : Math.PI;
  }
  for (const z of [-0.65, 0.65]) box(0.05, 0.7, 0.9, glass, -len / 2 + 2.17, 2.5, z, g, 0.02);
  for (const x of [0.2, 2.2, 4.2]) { cyl(0.5, 0.5, 0.12, dk(), x, 2.2, 0, g, 24); cyl(0.12, 0.12, 0.08, steel(), x, 2.3, 0, g, 10); }
  cyl(0.18, 0.2, 0.5, dk(), -0.9, 2.35, 0, g, 14);
  const hm = new THREE.MeshStandardMaterial({color: '#fff8e0', emissive: '#fff2c0', emissiveIntensity: 1}); const hd = cyl(0.17, 0.17, 0.08, hm, -len / 2 + 0.5, 1.15, 0, g, 20); hd.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) for (let z = -1.1; z <= 1.1; z += 0.3) strut([s * (len / 2 + 0.02), 0.02, z], [s * (len / 2 + 0.3), -0.28, z], 0.025, yellow(), g);
  const man = who(CAST[4], 'bye', {facing: 0, push: false}); man.position.set(-len / 2 + 5.4, 0.23, 1.12); man.userData.mounted = true; g.add(man);   // the driver's mate, waving from the walkway
  // smoke from the stack
  const smoke = [...Array(14)].map((_, i) => { const o = ball(0.22, new THREE.MeshStandardMaterial({color: '#8a8a90', transparent: true, opacity: 0.35, depthWrite: false, roughness: 1}), 0, 0, 0, g); o.castShadow = false; o.userData.air = true; return o; });
  finish(g, w);
  g.userData.update = (t) => { if (g.userData.demo) g.userData.roll(t * 2); smoke.forEach((o, i) => { const u = ((t * 0.55 + i / smoke.length) % 1 + 1) % 1; o.position.set(-0.9 + u * u * 4.5, 2.7 + u * 2.4, Math.sin(i * 2.4 + t) * 0.3 * u); o.scale.setScalar(0.5 + u * 2.6); o.material.opacity = 0.42 * (1 - u); }); };
  g.userData.update(0);
  return g;
}
// the whole train: loco then wagons going +x behind it
export function goodsTrain() {
  const g = group(); const parts = [dieselLoco(), coalWagon({seed: 1}), coalWagon({seed: 5, color: '#6a4a3a'}), tankWagon(), tankWagon({color: '#3a3a3e', label: 'LPG · గ్యాస్'}), containerWagon(), boxWagon(), containerWagon({colors: ['#e8a82a', '#4a6a3a'], names: ['గోల్కొండ ఫ్రైట్', 'MUSI LOGISTICS']}), boxWagon({color: '#6a6e76', no: 'DCN 31052'}), coalWagon({seed: 9})];
  const lens = [13, 10, 10, 10, 10, 12, 10, 12, 10, 10]; let x = 0; parts.forEach((p, i) => { if (i) x += lens[i - 1] / 2 + lens[i] / 2 + 0.9; p.position.x = x; g.add(p); });
  g.userData.length = x + 5; g.userData.parts = parts;
  return g;
}
