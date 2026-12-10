// Platform, track and line-side pieces. Platform top is y = 0; the track bed is 0.7 m lower (BED).
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel} from './signs.js';
export const BED = -0.7, RAIL_TOP = -0.43, GAUGE = 1.5;
const strut = (a, b, r, m, p) => { const A = new THREE.Vector3(...a), B2 = new THREE.Vector3(...b), d = B2.clone().sub(A), o = add(new THREE.CylinderGeometry(r, r, d.length(), 8), m, 0, 0, 0, p); o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
export {strut};
// ballast + sleepers + two rails, along x; local y = 0 is the bed
export function track(len = 12, density = 150) {
  const g = group(), stone = new THREE.DodecahedronGeometry(density < 100 ? 0.075 : 0.06, 0), n = Math.round(len * density);
  box(len, 0.05, 3.2, mat('#6a5c50', 1), 0, 0.025, 0, g);
  const inst = new THREE.InstancedMesh(stone, mat('#ffffff', 1), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), cols = ['#8b7d6e', '#6e6258', '#a09384', '#75675a', '#5d534b'];
  for (let i = 0; i < n; i++) { const z = (rr(i, 1) - 0.5) * 3.1, k = 0.6 + rr(i, 2) * 0.9; e.set(rr(i, 3) * 6, rr(i, 4) * 6, rr(i, 5) * 6); q.setFromEuler(e); M.compose(new THREE.Vector3((rr(i, 6) - 0.5) * (len - 0.15), 0.06 + rr(i, 7) * 0.035, z), q, new THREE.Vector3(k, k * 0.7, k)); inst.setMatrixAt(i, M); inst.setColorAt(i, col.set(cols[i % 5])); }
  inst.receiveShadow = true; inst.castShadow = true; g.add(inst);
  for (let x = -len / 2 + 0.3; x < len / 2; x += 0.6) { box(0.26, 0.09, 2.5, mat('#8f8a80', 0.95), x, 0.13, 0, g, 0.02); for (const s of [-1, 1]) for (const k of [-0.1, 0.1]) box(0.09, 0.035, 0.07, mat('#4a3a30', 0.6, 0.6), x, 0.19, s * GAUGE / 2 + k, g, 0.008); }
  for (const s of [-1, 1]) { const z = s * GAUGE / 2; box(len, 0.025, 0.14, mat('#5a4438', 0.55, 0.6), 0, 0.187, z, g, 0.005); box(len, 0.075, 0.035, mat('#5a4438', 0.55, 0.6), 0, 0.225, z, g, 0.005); box(len, 0.04, 0.075, mat('#cfd4da', 0.22, 0.9), 0, 0.272, z, g, 0.012); }
  return g;
}
// platform slab, along x, depth d (z from -d/2 to d/2), edges on both long sides if both
export function platform(len = 12, d = 7, {both = false} = {}) {
  const g = group(); g.userData.floorY = BED;
  const tile = canvasTex(256, 256, (c) => { c.fillStyle = '#c2b09a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#cdbba3', '#c6b39b', '#d3c2ab', '#bfac95'][(i * 3 + j * 5) % 4]; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); for (let k = 0; k < 26; k++) { c.fillStyle = 'rgba(90,70,50,.16)'; c.fillRect(i * 64 + rr(k, i * 4 + j) * 60, j * 64 + rr(k + 40, i + j * 4) * 60, 2, 2); } } }, [len / 2, d / 2]);
  box(len, 0.62, d - 0.1, mat('#9a8a78', 0.95), 0, BED + 0.31, 0, g, 0.01);
  const top = add(new THREE.PlaneGeometry(len, d, Math.ceil(len / 2), 4), new THREE.MeshStandardMaterial({map: tile, roughness: 0.85}), 0, 0.001, 0, g, false); top.rotation.x = -Math.PI / 2;
  box(len, 0.07, d, mat('#a8957e', 0.9), 0, -0.056, 0, g, 0.005);
  for (const s of both ? [-1, 1] : [-1]) { const z = s * d / 2;
    for (let x = -len / 2 + 0.6; x < len / 2; x += 1.2) { box(1.17, 0.11, 0.36, mat('#e4ded2', 0.8), x, -0.045, z - s * 0.13, g, 0.025); box(0.5, 0.2, 0.05, mat('#6a5a4c', 1), x, -0.4, z - s * 0.04, g, 0.01); }
    box(len, 0.012, 0.18, mat('#efc02c', 0.7), 0, 0.008, z - s * 0.62, g, 0.004);
    for (let x = -len / 2 + 0.06; x < len / 2; x += 0.12) box(0.07, 0.012, 0.14, mat('#f6d45a', 0.7), x, 0.016, z - s * 0.62, g, 0.005); }
  return g;
}
// one bay of platform roof: two iron columns with brackets, a pitched corrugated roof, a lamp and a fan
export function canopy(len = 8, {fan = true, sign = null} = {}) {
  const g = group(), iron = mat('#2f6e58', 0.45, 0.45), cap = mat('#b0503c', 0.7), under = mat('#d9d2c2', 0.8);
  const roofTex = canvasTex(256, 64, (c) => { for (let x = 0; x < 256; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#8f3c2c'); gr.addColorStop(0.5, '#c8604a'); gr.addColorStop(1, '#8f3c2c'); c.fillStyle = gr; c.fillRect(x, 0, 16, 64); } }, [len / 2, 1]);
  const sheet = new THREE.MeshStandardMaterial({map: roofTex, roughness: 0.8, metalness: 0.05, side: THREE.DoubleSide});
  for (const x of [-len / 2 + 0.4, len / 2 - 0.4]) {
    cyl(0.2, 0.24, 0.35, cap, x, 0.175, 0, g, 12); cyl(0.09, 0.11, 3.0, iron, x, 1.8, 0, g, 16); for (const y of [0.4, 2.55, 3.22]) cyl(0.14, 0.14, 0.08, cap, x, y, 0, g, 16);
    for (const s of [-1, 1]) { strut([x, 2.55, 0], [x, 3.42, s * 1.5], 0.045, iron, g); strut([x, 3.28, 0], [x, 3.5, s * 2.3], 0.035, iron, g); const sc = add(new THREE.TorusGeometry(0.2, 0.025, 8, 20, Math.PI * 1.5), iron, x, 3.05, s * 0.45, g); sc.rotation.y = Math.PI / 2; sc.rotation.z = s > 0 ? 0.6 : 2.0; strut([x, 3.28, 0], [x, 3.0, s * 0.4], 0.018, iron, g); strut([x, 2.85, 0], [x, 3.05, s * 0.28], 0.018, iron, g); strut([x, 3.25, s * 0.45], [x, 3.4, s * 0.8], 0.018, iron, g); }
    strut([x, 3.2, 0], [x, 3.75, 0], 0.07, iron, g);
  }
  for (const s of [-1, 1]) { const r = add(new THREE.BoxGeometry(len, 0.04, 2.6), sheet, 0, 3.62, s * 1.27, g); r.rotation.x = s * 0.155;
    box(len, 0.09, 0.09, iron, 0, 3.4, s * 1.5, g, 0.01);
    const lining = add(new THREE.BoxGeometry(len - 0.04, 0.012, 2.52), mat('#e4dcc4', 0.9, 0, {emissive: '#6a6250', emissiveIntensity: 0.5}), 0, 3.592, s * 1.267, g, false); lining.rotation.x = s * 0.155;
    for (let x = -len / 2 + 0.5; x < len / 2; x += 1.0) { const rf = add(new THREE.BoxGeometry(0.07, 0.05, 2.5), iron, x, 3.56, s * 1.262, g, false); rf.rotation.x = s * 0.155; }
    for (let x = -len / 2 + 0.12; x < len / 2; x += 0.24) { const v = add(new THREE.ConeGeometry(0.11, 0.24, 3), under, x, 3.26, s * 2.56, g); v.rotation.x = Math.PI; v.scale.z = 0.25; } box(len, 0.1, 0.06, cap, 0, 3.42, s * 2.55, g, 0.01); }
  box(len, 0.1, 0.16, iron, 0, 3.8, 0, g, 0.02);
  // tube light hanging on two rods
  for (const x of [-0.5, 0.5]) strut([x, 3.75, 0.25], [x, 3.08, 0.25], 0.008, mat('#3a3a40', 0.5, 0.6), g); strut([-0.5, 3.75, 0.25], [-0.5, 3.8, 0], 0.012, iron, g); strut([0.5, 3.75, 0.25], [0.5, 3.8, 0], 0.012, iron, g);
  box(1.3, 0.07, 0.16, under, 0, 3.07, 0.25, g, 0.02); box(1.2, 0.04, 0.05, new THREE.MeshBasicMaterial({color: '#fffbe6', toneMapped: false}), 0, 3.02, 0.25, g, 0.02);
  if (fan) { const f = group(-len / 4, 3.0, 0, g); strut([0, 0.8, 0], [0, 0.04, 0], 0.012, mat('#3a3a40', 0.5, 0.6), f); cyl(0.09, 0.09, 0.07, under, 0, 0, 0, f, 16); const bl = group(0, -0.01, 0, f); for (let i = 0; i < 3; i++) { const a = group(0, 0, 0, bl); a.rotation.y = i * 2.094; box(0.46, 0.012, 0.11, under, 0.3, 0, 0, a, 0.005); } g.userData.fan = bl; }
  if (sign) { const p = panel(1.5, 0.45, sign, {bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff', both: true}, g, len / 4, 2.55, 0); for (const x of [-0.6, 0.6]) strut([x, 0.22, 0], [x, 1.18, 0], 0.012, mat('#3a3a40', 0.5, 0.6), p); }
  g.userData.update = (t) => { if (g.userData.fan) g.userData.fan.rotation.y = t * 9; };
  return g;
}
// colour-light signal on a post with a ladder; green after t = 4 s of every 12
export function signal() {
  const g = group(), post = mat('#d8d8d4', 0.6, 0.3), dk = mat('#17181c', 0.6, 0.3), steel = mat('#6a6e76', 0.5, 0.6);
  box(0.6, 0.3, 0.6, mat('#9a9288', 0.95), 0, 0.15, 0, g, 0.03); cyl(0.09, 0.11, 4.2, post, 0, 2.4, 0, g, 12);
  for (let i = 0; i < 5; i++) box(0.19, 0.28, 0.19, i % 2 ? dk : post, 0, 0.5 + i * 0.28, 0, g, 0.03);
  for (const x of [-0.16, 0.16]) strut([x, 0.3, -0.32], [x, 4.2, -0.32], 0.016, steel, g); for (let y = 0.5; y < 4.2; y += 0.28) strut([-0.16, y, -0.32], [0.16, y, -0.32], 0.012, steel, g); for (const y of [0.9, 2.6, 4.1]) strut([0, y, -0.32], [0, y, 0], 0.02, steel, g);
  box(0.42, 1.15, 0.26, dk, 0, 4.9, 0, g, 0.1); const lamps = ['#ff2a20', '#ffc020', '#28e060'].map((col, i) => { const m = new THREE.MeshStandardMaterial({color: '#222', emissive: col, emissiveIntensity: 0.05, roughness: 0.3}); const y = 5.24 - i * 0.34; add(new THREE.SphereGeometry(0.105, 16, 12), m, 0, y, 0.11, g); const hood = add(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 16, 1, true, -Math.PI / 2, Math.PI), mat('#17181c', 0.6, 0.3, {side: THREE.DoubleSide}), 0, y + 0.01, 0.2, g); hood.rotation.x = Math.PI / 2; hood.rotation.y = Math.PI; return m; });
  g.userData.update = (t) => { const go = ((t % 12) + 12) % 12 >= 4; lamps[0].emissiveIntensity = go ? 0.05 : 1.6; lamps[2].emissiveIntensity = go ? 1.6 : 0.05; };
  g.userData.update(0); return g;
}
// overhead electric mast with arm, insulators and the contact wire (length len along x)
export function oheMast(len = 12, reach = 2.6) {
  const g = group(), steel = mat('#8a9098', 0.45, 0.7), ins = mat('#8a3a2a', 0.35, 0.2), wire = mat('#3a3a40', 0.4, 0.8);
  box(0.55, 0.35, 0.55, mat('#9a9288', 0.95), 0, 0.175, 0, g, 0.03);
  for (const z of [-0.09, 0.09]) box(0.11, 6.2, 0.055, steel, 0, 3.4, z, g, 0.006); for (let y = 0.5; y < 6.3; y += 0.4) { strut([0, y, -0.09], [0, y + 0.2, 0.09], 0.012, steel, g); strut([0, y + 0.2, 0.09], [0, y + 0.4, -0.09], 0.012, steel, g); }
  strut([0, 5.9, 0], [0, 5.55, reach], 0.028, steel, g); strut([0, 5.0, 0], [0, 5.55, reach * 0.85], 0.024, steel, g); strut([0, 5.55, reach], [0, 5.0, reach], 0.016, steel, g);
  for (const [y, z] of [[5.88, 0.35], [5.1, 0.28]]) for (let i = 0; i < 3; i++) { const d = cyl(0.07, 0.07, 0.035, ins, 0, y - i * 0.002, z + i * 0.07, g, 12); d.rotation.x = Math.PI / 2; }
  strut([-len / 2, 5.0, reach], [len / 2, 5.0, reach], 0.012, wire, g); strut([-len / 2, 5.55, reach], [len / 2, 5.55, reach], 0.01, wire, g); for (let x = -len / 2 + 1; x < len / 2; x += 2) strut([x, 5.0, reach], [x, 5.55, reach], 0.006, wire, g);
  return g;
}
export function bufferStop() {
  const g = group(), red = mat('#c0342c', 0.6, 0.2), steel = mat('#7a706a', 0.55, 0.35);
  for (const z of [-0.75, 0.75]) { strut([-0.9, 0.05, z], [0.1, 1.05, z], 0.07, steel, g); box(0.14, 1.1, 0.14, steel, 0.1, 0.55, z, g, 0.02); box(1.3, 0.1, 0.2, steel, -0.4, 0.05, z, g, 0.02); const b = cyl(0.17, 0.17, 0.12, steel, 0.42, 0.98, z * 0.8, g, 20); b.rotation.z = Math.PI / 2; const n = cyl(0.08, 0.08, 0.2, steel, 0.3, 0.98, z * 0.8, g, 12); n.rotation.z = Math.PI / 2; }
  box(0.18, 0.34, 2.1, red, 0.18, 0.98, 0, g, 0.03); for (let z = -0.8; z <= 0.8; z += 0.4) { const s = box(0.02, 0.4, 0.13, mat('#f4f0e4', 0.7), 0.278, 0.98, z, g, 0.004); s.rotation.x = 0.6; s.scale.y = 0.75; }
  return g;
}
// footbridge crossing the tracks along z (span), with stairs coming down along +x at both ends
// stairs: local z of each flight (they run towards +x); gaps: openings in a rail as [side, z]
export function footbridge(span = 24, H = 4.6, {stairs = [-span / 2, span / 2], gaps = []} = {}) {
  const g = group(), iron = mat('#2f6e58', 0.45, 0.45), deck = mat('#8f8a80', 0.9), red = mat('#b0503c', 0.7);
  const W = 2.4;
  box(W, 0.18, span + W, deck, 0, H, 0, g, 0.02);
  for (const x of [-W / 2, W / 2]) { box(0.14, 0.34, span + W, iron, x, H - 0.05, 0, g, 0.03);
    const open = (z) => (x > 0 && stairs.some((q) => Math.abs(z - q) < W / 2)) || gaps.some(([side, q]) => Math.sign(x) === side && Math.abs(z - q) < W / 2);   // gap where the stairs join
    for (let z = -span / 2 - W / 2; z < span / 2 + W / 2 - 0.1; z += 1.2) { if (open(z + 0.6)) continue; box(0.08, 1.15, 0.08, iron, x, H + 0.66, z, g, 0.01); strut([x, H + 0.1, z], [x, H + 1.15, z + 1.2], 0.022, iron, g); strut([x, H + 1.15, z], [x, H + 0.1, z + 1.2], 0.022, iron, g); box(0.09, 0.08, 1.22, red, x, H + 1.24, z + 0.6, g, 0.02); } }
  for (const x of [-W / 2, W / 2]) for (const z of stairs) { cyl(0.13, 0.16, H, iron, x * 0.85, H / 2, z, g, 14); box(0.5, 0.3, 0.5, deck, x * 0.85, 0.15, z, g, 0.04); }
  const steps = Math.round(H / 0.209), rise = H / steps, run = 0.34;
  for (const z of stairs) { for (let i = 0; i < steps; i++) { const x = W / 2 + (steps - i - 0.5) * run; box(run + 0.03, 0.07, W - 0.2, deck, x, (i + 1) * rise - 0.035, z, g, 0.01); box(0.03, 0.03, W - 0.2, mat('#efc02c', 0.6), x + run / 2, (i + 1) * rise, z, g, 0.005); }
    const x0 = W / 2 + steps * run, x1 = W / 2;
    for (const s of [-1, 1]) { const zz = z + s * (W / 2 - 0.1); strut([x0, 0.05, zz], [x1, H - 0.05, zz], 0.09, iron, g); strut([x0, 1.05, zz], [x1, H + 1.05, zz], 0.045, red, g); for (let i = 0; i <= steps; i += 3) strut([x0 - i * run, i * rise, zz], [x0 - i * run, i * rise + 1.05, zz], 0.025, iron, g); } }
  return g;
}
