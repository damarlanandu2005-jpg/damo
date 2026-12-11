// Platform and station props. All stand on y = 0 and face +z.
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel, wrapLabel} from './signs.js';
import {strut} from './trackside.js';
const wood = () => mat('#8a5a30', 0.65), steel = () => mat('#ced4dc', 0.35, 0.45), dk = () => mat('#2a2a30', 0.6, 0.4), red = () => mat('#c0342c', 0.55), cream = () => mat('#f2e6c4', 0.7);
// soft steam / smoke puffs that rise and fade
const puffT = () => canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
export function steam(p, x, y, z, n = 6) { const g = group(x, y, z, p), tx = puffT(); const s = [...Array(n)].map(() => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: tx, transparent: true, depthWrite: false, opacity: 0})); o.userData.air = true; g.add(o); return o; });
  g.userData.update = (t) => s.forEach((o, i) => { const u = (((t * 0.35 + i / n) % 1) + 1) % 1; o.position.set(Math.sin(u * 5 + i * 2) * 0.06 * u, u * 0.6, Math.cos(u * 4 + i) * 0.04); o.scale.setScalar(0.1 + u * 0.3); o.material.opacity = 0.5 * Math.sin(u * Math.PI); }); g.userData.update(0); return g; }
const awning = (g, w, y, z, c1, c2) => { const tx = canvasTex(256, 32, (c) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? c1 : c2; c.fillRect(i * 25.6, 0, 26, 32); } }); const m = new THREE.MeshStandardMaterial({map: tx, roughness: 0.9, side: THREE.DoubleSide}); const a = add(new THREE.BoxGeometry(w, 0.03, 0.75), m, 0, y, z, g); a.rotation.x = 0.28; for (let x = -w / 2 + w / 24; x < w / 2; x += w / 12) { const v = add(new THREE.CircleGeometry(w / 24, 10, Math.PI, Math.PI), m, x, y - 0.11, z + 0.36, g, false); } };
const jar = (g, x, y, z, fill) => { cyl(0.09, 0.09, 0.2, mat('#dff0f4', 0.1, 0.1, {transparent: true, opacity: 0.35, depthWrite: false}), x, y + 0.1, z, g, 14); for (let i = 0; i < 9; i++) cyl(0.045, 0.045, 0.025, mat(fill, 0.8), x + (rr(i, x * 9) - 0.5) * 0.08, y + 0.02 + i * 0.018, z + (rr(i, 5) - 0.5) * 0.08, g, 10); cyl(0.095, 0.095, 0.035, red(), x, y + 0.215, z, g, 14); };
// the rear of a stall: framed boards, a serving door, a poster and a stock of crates
function stallBack(g, c1, bg, lines) {
  const trim = () => mat('#e8d8b0', 0.8);
  for (const x of [-1.17, -0.2, 1.17]) box(0.07, 2.2, 0.03, trim(), x, 1.1, -0.73, g, 0.008); for (const y of [0.04, 1.1, 2.17]) box(2.4, 0.07, 0.03, trim(), 0, y, -0.73, g, 0.008);
  box(0.8, 1.85, 0.025, mat(c1, 0.55), 0.5, 0.96, -0.73, g, 0.01); box(0.05, 0.16, 0.05, steel(), 0.18, 1.0, -0.755, g, 0.012); for (const y of [0.45, 1.55]) box(0.6, 0.45, 0.012, mat(c1, 0.9), 0.5, y, -0.745, g, 0.004);
  const pst = panel(0.7, 0.8, lines, {bg: '#fdf6e0', fg: bg, edge: bg, t: 0.02}, g, -0.68, 1.62, -0.735); pst.rotation.y = Math.PI;
  for (const [x, y, c] of [[-0.9, 0.2, '#2a6aa8'], [-0.5, 0.2, '#c0342c'], [-0.72, 0.56, '#3a8a4a']]) { box(0.36, 0.34, 0.26, mat(c, 0.7), x, y, -0.88, g, 0.03); for (const dy of [-0.07, 0.07]) box(0.3, 0.035, 0.008, dk(), x, y + dy, -1.012, g, 0.002); }
  box(0.36, 0.07, 0.26, mat('#2a6aa8', 0.7), -0.9, 0.035, -0.88, g, 0.005);
}
// a stall: counter, posts, roof board with name, striped awning
function shell(g, title, bg, c1) {
  box(2.4, 0.95, 0.7, mat(c1, 0.7), 0, 0.475, 0.35, g, 0.03); box(2.55, 0.07, 0.85, wood(), 0, 0.985, 0.35, g, 0.02); box(2.42, 0.1, 0.72, dk(), 0, 0.05, 0.35, g, 0.02);
  for (let x = -0.9; x <= 0.9; x += 0.6) box(0.45, 0.55, 0.03, cream(), x, 0.5, 0.71, g, 0.02);
  for (const x of [-1.15, 1.15]) for (const z of [-0.65, 0.65]) cyl(0.035, 0.035, 2.3, dk(), x, 1.15, z, g, 8);
  box(2.4, 2.2, 0.08, mat(c1, 0.8), 0, 1.1, -0.68, g, 0.02); box(2.55, 0.1, 1.55, mat(c1, 0.7), 0, 2.33, 0, g, 0.03);
  panel(2.4, 0.45, [title], {bg, fg: '#ffffff', edge: '#ffffff', frame: '#3a2a20', both: true}, g, 0, 2.62, 0.7);
  strut([-1.22, 2.055, 1.355], [1.22, 2.055, 1.355], 0.018, dk(), g); for (const x of [-1.15, 1.15]) { strut([x, 1.78, 0.65], [x, 2.05, 1.355], 0.018, dk(), g); strut([x, 2.28, 0.65], [x, 2.055, 1.355], 0.012, dk(), g); strut([x, 0.95, -0.65], [x, 0.95, 0.35], 0.02, dk(), g); }
  stallBack(g, c1, bg, title.startsWith('BOOKS') ? ['కథలు · పేపర్', 'పెన్నులు · మ్యాప్', '₹5 నుంచి'] : ['చాయ్ · టిఫిన్', 'నీళ్లు · బిస్కెట్', '₹10 నుంచి']);
  awning(g, 2.5, 2.16, 1.0, '#e8e0d0', c1);
}
export function teaStall() {
  const g = group(); shell(g, 'TEA · చాయ్ · چائے', '#a8342c', '#2a6a5a');
  const kettle = group(-0.7, 1.02, 0.3, g); cyl(0.2, 0.2, 0.04, dk(), 0, 0.02, 0, kettle, 20); cyl(0.17, 0.2, 0.32, steel(), 0, 0.2, 0, kettle, 20); cyl(0.12, 0.17, 0.05, steel(), 0, 0.385, 0, kettle, 20); ball(0.035, dk(), 0, 0.43, 0, kettle); strut([0.15, 0.2, 0], [0.34, 0.36, 0], 0.025, steel(), kettle); const h = add(new THREE.TorusGeometry(0.11, 0.018, 8, 20, Math.PI), dk(), -0.17, 0.22, 0, kettle); h.rotation.z = Math.PI / 2;
  steam(g, -0.35, 1.4, 0.3); steam(g, -0.7, 1.48, 0.3, 4);
  for (let i = 0; i < 8; i++) { const x = -0.2 + (i % 4) * 0.11, z = 0.55 - Math.floor(i / 4) * 0.12; cyl(0.036, 0.028, 0.09, mat('#e8f4f8', 0.1, 0.1, {transparent: true, opacity: 0.45, depthWrite: false}), x, 1.065, z, g, 12); cyl(0.028, 0.025, 0.065, mat('#b9772e', 0.3), x, 1.055, z, g, 12); }
  jar(g, 0.45, 1.02, 0.45, '#d8a050'); jar(g, 0.7, 1.02, 0.45, '#e8d090'); jar(g, 0.95, 1.02, 0.45, '#a86830');
  for (const y of [1.25, 1.7]) { box(2.2, 0.04, 0.3, wood(), 0, y, -0.5, g, 0.01); for (let i = 0; i < 12; i++) box(0.12, 0.18 + rr(i, y * 7) * 0.1, 0.18, mat(['#c0342c', '#e8a82a', '#2a6aa8', '#3a8a4a', '#7a3a8a'][(i + Math.floor(y * 3)) % 5], 0.7), -0.95 + i * 0.17, y + 0.12 + rr(i, y * 7) * 0.05, -0.5, g, 0.01); }
  for (let i = 0; i < 7; i++) box(0.06, 0.22, 0.05, mat(['#e8c02a', '#3a8a4a', '#d84a2a'][i % 3], 0.5), -0.9 + i * 0.3, 2.14, 0.66, g, 0.01);
  return g;
}
export function tiffinStall() {
  const g = group(); shell(g, 'TIFFIN · టిఫిన్', '#1f6a3a', '#b0503c');
  box(0.9, 0.09, 0.55, dk(), -0.6, 1.065, 0.3, g, 0.02); for (let i = 0; i < 3; i++) { const d = cyl(0.12, 0.12, 0.012, mat('#d89a40', 0.6), -0.85 + i * 0.25, 1.118, 0.3 + (i % 2) * 0.08, g, 24); }
  for (let i = 0; i < 4; i++) { cyl(0.22, 0.22, 0.12, steel(), 0.35, 1.08 + i * 0.125, 0.3, g, 24); cyl(0.235, 0.235, 0.015, steel(), 0.35, 1.145 + i * 0.125, 0.3, g, 24); } ball(0.04, dk(), 0.35, 1.555, 0.3, g);
  steam(g, 0.35, 1.58, 0.3); steam(g, -0.6, 1.14, 0.3, 4);
  for (const [x, c] of [[0.75, '#f4f0e4'], [0.98, '#c84a20']]) { cyl(0.1, 0.08, 0.14, steel(), x, 1.09, 0.5, g, 16); cyl(0.088, 0.088, 0.01, mat(c, 0.6), x, 1.158, 0.5, g, 16); }
  for (let i = 0; i < 6; i++) cyl(0.12, 0.12, 0.012, steel(), 0.85, 1.025 + i * 0.014, 0.18, g, 20);
  for (const y of [1.35, 1.8]) { box(2.2, 0.04, 0.3, wood(), 0, y, -0.5, g, 0.01); for (let i = 0; i < 8; i++) { cyl(0.1, 0.08, 0.2, steel(), -0.9 + i * 0.26, y + 0.12, -0.5, g, 14); cyl(0.105, 0.105, 0.02, steel(), -0.9 + i * 0.26, y + 0.23, -0.5, g, 14); } }
  return g;
}
export function bookStall() {
  const g = group(); shell(g, 'BOOKS · పుస్తకాలు', '#1f4f9c', '#6a4a8a');
  const cover = (i, w, h, x, y, z, p, tilt = 0) => { const cols = ['#c0342c', '#e8a82a', '#2a6aa8', '#3a8a4a', '#d84a8a', '#f4f0e4']; const b = group(x, y, z, p); b.rotation.x = tilt; box(w, h, 0.025, mat(cols[i % 6], 0.6), 0, h / 2, 0, b, 0.004); box(w * 0.7, h * 0.18, 0.027, mat(cols[(i + 3) % 6], 0.6), 0, h * 0.72, 0.001, b, 0.002); box(w * 0.5, h * 0.3, 0.027, mat('#fdf6e0', 0.8), 0, h * 0.35, 0.001, b, 0.002); };
  for (const y of [1.15, 1.55, 1.95]) { box(2.2, 0.035, 0.2, wood(), 0, y - 0.02, -0.55, g, 0.008); for (let i = 0; i < 11; i++) cover(i * 5 + Math.floor(y * 4), 0.17, 0.3, -0.95 + i * 0.19, y, -0.55, g, -0.1); }
  for (let i = 0; i < 10; i++) cover(i * 7, 0.2, 0.27, -1.0 + i * 0.222, 1.02, 0.5, g, -1.15);
  for (let i = 0; i < 5; i++) box(0.34, 0.025, 0.26, mat(i % 2 ? '#e8e4d8' : '#d8d4c8', 0.9), -0.8, 1.035 + i * 0.027, 0.15, g, 0.003);
  return g;
}
export function waterTaps() {
  const g = group(); box(1.9, 0.12, 0.8, mat('#9a9288', 0.9), 0, 0.06, 0.1, g, 0.02);
  const tile = canvasTex(128, 128, (c) => { c.fillStyle = '#dfeaf2'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#8aa8c0'; c.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } }, [3, 2]);
  box(1.7, 1.35, 0.25, new THREE.MeshStandardMaterial({map: tile, roughness: 0.4}), 0, 0.79, -0.18, g, 0.02); box(1.8, 0.09, 0.32, mat('#2a6aa8', 0.5), 0, 1.5, -0.18, g, 0.02);
  box(1.7, 0.1, 0.4, steel(), 0, 0.55, 0.12, g, 0.02); box(1.7, 0.12, 0.04, steel(), 0, 0.64, 0.31, g, 0.012); box(0.1, 0.45, 0.1, steel(), -0.7, 0.33, 0.12, g, 0.02); box(0.1, 0.45, 0.1, steel(), 0.7, 0.33, 0.12, g, 0.02);
  const drops = []; for (const [i, x] of [-0.5, 0, 0.5].entries()) { strut([x, 0.95, -0.06], [x, 0.95, 0.1], 0.025, steel(), g); strut([x, 0.95, 0.1], [x, 0.87, 0.1], 0.02, steel(), g); box(0.1, 0.025, 0.025, mat('#2a6aa8', 0.4, 0.5), x, 0.99, 0.04, g, 0.006); if (i === 1) { const w = cyl(0.01, 0.014, 0.28, mat('#9fd8ff', 0.1, 0.2, {transparent: true, opacity: 0.75}), x, 0.73, 0.1, g, 8); for (let k = 0; k < 6; k++) { const d = ball(0.012, mat('#9fd8ff', 0.1, 0.2), x, 0.62, 0.1, g); d.userData.air = true; drops.push(d); } } }
  for (const y of [1.05, 0.4]) strut([-0.78, y, -0.34], [0.78, y, -0.34], 0.025, steel(), g); strut([0.65, 1.05, -0.34], [0.65, 0.12, -0.34], 0.025, steel(), g); for (const x of [-0.5, 0, 0.5]) for (const y of [1.05, 0.4]) box(0.05, 0.08, 0.05, dk(), x, y, -0.32, g, 0.008); add(new THREE.TorusGeometry(0.07, 0.012, 8, 20), red(), 0.65, 0.7, -0.375, g); strut([0.65, 0.7, -0.375], [0.65, 0.7, -0.34], 0.012, dk(), g); const bs = panel(0.7, 0.22, ['నీటిని ఆదా చేయండి'], {bg: '#fdf8ec', fg: '#1f4f9c', t: 0.02}, g, -0.2, 0.75, -0.318); bs.rotation.y = Math.PI;
  panel(1.3, 0.28, ['DRINKING WATER · తాగునీరు'], {bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff'}, g, 0, 1.25, -0.02);
  g.userData.update = (t) => drops.forEach((d, i) => { const u = (((t * 2.5 + i / 6) % 1) + 1) % 1; d.position.set(Math.sin(i * 7) * 0.1 * u, 0.61 + Math.sin(u * Math.PI) * 0.1 - u * 0.0, 0.1 + Math.cos(i * 4) * 0.08 * u); });
  g.userData.update(0); return g;
}
export function weighingMachine() {
  const g = group(); box(0.7, 0.12, 0.8, red(), 0, 0.06, 0.1, g, 0.04); box(0.5, 0.025, 0.4, dk(), 0, 0.13, 0.27, g, 0.01);
  box(0.46, 1.25, 0.26, red(), 0, 0.74, -0.14, g, 0.08); const head = cyl(0.34, 0.34, 0.26, red(), 0, 1.55, -0.14, g, 32); head.rotation.x = Math.PI / 2; const rim = add(new THREE.TorusGeometry(0.25, 0.03, 10, 40), mat('#e0aa3a', 0.3, 0.8), 0, 1.55, 0.0, g);
  const disc = group(0, 1.55, 0.005, g); const tx = canvasTex(256, 256, (c) => { c.fillStyle = '#fdf8ec'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 24; i++) { c.fillStyle = ['#c0342c', '#2a6aa8', '#3a8a4a', '#e8a82a'][i % 4]; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 120, i * 0.2618, (i + 1) * 0.2618); c.fill(); } c.fillStyle = '#fdf8ec'; c.beginPath(); c.arc(128, 128, 70, 0, 7); c.fill(); c.fillStyle = '#17101a'; c.font = '700 40px BT2'; c.textAlign = 'center'; c.fillText('kg', 128, 142); });
  add(new THREE.CircleGeometry(0.24, 40), new THREE.MeshStandardMaterial({map: tx, roughness: 0.4}), 0, 0, 0.004, disc, false);
  box(0.025, 0.12, 0.012, dk(), 0, 1.74, 0.025, g, 0.004);
  panel(0.4, 0.22, ['బరువు ₹5'], {bg: '#f6cf3a', t: 0.03}, g, 0, 1.05, 0.0);
  box(0.32, 0.8, 0.025, mat('#9a2620', 0.6), 0, 0.62, -0.28, g, 0.01); for (const x of [-0.12, 0.12]) for (const y of [0.28, 0.96]) ball(0.018, steel(), x, y, -0.295, g); const mk = panel(0.22, 0.14, ['భారత్ తూకం'], {bg: '#f6cf3a', t: 0.012}, g, 0, 0.7, -0.298); mk.rotation.y = Math.PI;
  const bk = add(new THREE.TorusGeometry(0.25, 0.022, 8, 40), mat('#e0aa3a', 0.3, 0.8), 0, 1.55, -0.275, g); cyl(0.06, 0.06, 0.04, dk(), 0, 1.55, -0.285, g, 20).rotation.x = Math.PI / 2; strut([0.1, 0.2, -0.28], [0.22, 0.015, -0.5], 0.012, dk(), g); box(0.18, 0.03, 0.03, dk(), 0, 0.78, 0.0, g, 0.006);
  const bulbs = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const m = new THREE.MeshStandardMaterial({color: '#ffe090', emissive: '#ffc030', emissiveIntensity: 1}); ball(0.025, m, Math.cos(a) * 0.3, 1.55 + Math.sin(a) * 0.3, 0.0, g); bulbs.push(m); }
  g.userData.update = (t) => { disc.rotation.z = t * 0.8; bulbs.forEach((m, i) => m.emissiveIntensity = (i + Math.floor(t * 5)) % 3 === 0 ? 1.6 : 0.2); }; g.userData.update(0);
  return g;
}
export function suitcase(w, h, d, color) { const g = group(); box(w, h, d, mat(color, 0.55), 0, h / 2, 0, g, 0.05); for (const x of [-w * 0.3, w * 0.3]) box(0.035, h + 0.008, d + 0.008, dk(), x, h / 2, 0, g, 0.006); const t = add(new THREE.TorusGeometry(w * 0.13, 0.015, 8, 16, Math.PI), dk(), 0, h, 0, g); return g; }
export function sack(s = 1, color = '#b89a6a') { const g = group(); const b = add(new THREE.SphereGeometry(0.3 * s, 16, 12), mat(color, 1), 0, 0.22 * s, 0, g); b.scale.set(1, 0.78, 0.85); cyl(0.08 * s, 0.13 * s, 0.14 * s, mat(color, 1), 0, 0.47 * s, 0, g, 10); const t = add(new THREE.TorusGeometry(0.09 * s, 0.018 * s, 6, 16), mat('#6a4a2a', 0.9), 0, 0.46 * s, 0, g); t.rotation.x = Math.PI / 2; return g; }
export function luggageTrolley() {
  const g = group(); box(1.5, 0.08, 0.8, mat('#8a6a40', 0.8), 0, 0.36, 0, g, 0.015); for (const z of [-0.36, 0.36]) strut([-0.73, 0.34, z], [0.73, 0.34, z], 0.025, dk(), g);
  for (const x of [-0.55, 0.55]) for (const z of [-0.43, 0.43]) { const w = cyl(0.16, 0.16, 0.07, dk(), x, 0.16, z, g, 24); w.rotation.x = Math.PI / 2; const h = cyl(0.06, 0.06, 0.09, red(), x, 0.16, z, g, 12); h.rotation.x = Math.PI / 2; const side = Math.sign(z); const rim = add(new THREE.TorusGeometry(0.11, 0.012, 6, 28), steel(), x, 0.16, z + side * 0.036, g); for (let k = 0; k < 3; k++) box(0.2, 0.018, 0.008, steel(), x, 0.16, z + side * 0.036, g, 0.003).rotation.z = k * Math.PI / 3; ball(0.025, steel(), x, 0.16, z + side * 0.05, g); } for (const x of [-0.55, 0.55]) { strut([x, 0.16, -0.43], [x, 0.16, 0.43], 0.02, dk(), g); strut([x, 0.16, 0], [x, 0.34, 0], 0.03, dk(), g); }
  for (const z of [-0.34, 0.34]) { strut([0.73, 0.36, z], [0.98, 1.0, z], 0.022, steel(), g); } strut([0.98, 1.0, -0.38], [0.98, 1.0, 0.38], 0.028, red(), g);
  const a = suitcase(0.55, 0.4, 0.3, '#7a2a2a'); a.position.set(-0.4, 0.4, 0.1); g.add(a); const b = suitcase(0.5, 0.34, 0.5, '#2a4a7a'); b.position.set(0.2, 0.4, -0.05); g.add(b); const c = suitcase(0.34, 0.22, 0.28, '#3a6a3a'); c.position.set(-0.35, 0.8, 0.1); g.add(c); const s = sack(0.8); s.position.set(0.55, 0.4, 0.1); g.add(s);
  return g;
}
export function parcels() {
  const g = group(); box(1.5, 0.1, 1.0, wood(), 0, 0.05, 0, g, 0.01);
  [[-0.45, 0.1, 0.1, 0.55, 0.42, 0.5], [0.12, 0.1, 0.12, 0.5, 0.34, 0.55], [-0.4, 0.52, 0.05, 0.4, 0.3, 0.4], [0.15, 0.44, 0.1, 0.34, 0.24, 0.34]].forEach(([x, y, z, w, h, d], i) => { box(w, h, d, mat(['#b88a52', '#c89a62', '#a87a42'][i % 3], 0.95), x, y + h / 2, z, g, 0.015); box(w + 0.006, 0.07, d + 0.006, mat('#d8c8a0', 0.6), x, y + h / 2, z, g, 0.004); for (const sd of [1, -1]) box(0.14, 0.1, 0.008, mat('#fdf8ec', 0.9), x + 0.06 * sd, y + h * 0.75, z + sd * (d / 2 + 0.002), g, 0.002); box(0.016, h + 0.012, d + 0.012, mat('#6a4a2a', 0.9), x - w * 0.22, y + h / 2, z, g, 0.003); });
  const a = sack(1.1); a.position.set(0.55, 0.1, -0.2); g.add(a); const b = sack(0.9, '#a8905a'); b.position.set(0.5, 0.1, 0.25); g.add(b);
  return g;
}
export function bins() {
  const g = group(); for (const [x, c, l] of [[-0.33, '#2a8a4a', 'తడి WET'], [0.33, '#2a5aa8', 'పొడి DRY']]) { cyl(0.26, 0.21, 0.78, mat(c, 0.55, 0.2), x, 0.43, 0, g, 24); cyl(0.285, 0.285, 0.07, mat(c, 0.45, 0.3), x, 0.855, 0, g, 24); const dome = add(new THREE.SphereGeometry(0.25, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, 0.5, 0.2), x, 0.89, 0, g); dome.scale.y = 0.45; box(0.2, 0.09, 0.05, dk(), x, 0.94, 0.19, g, 0.02); cyl(0.22, 0.22, 0.05, dk(), x, 0.025, 0, g, 20); wrapLabel(0.253, 0.242, 0.17, [l], {bg: '#fdf8ec'}, g, x, 0.55, 0); }
  return g;
}
export function cooler() {
  const g = group(); box(0.9, 0.12, 0.65, dk(), 0, 0.06, 0, g, 0.02); box(0.85, 1.4, 0.6, mat('#dde2e8', 0.45, 0.25), 0, 0.82, 0, g, 0.06); box(0.6, 0.5, 0.02, mat('#b8c0c8', 0.5, 0.3), 0, 0.45, -0.3, g, 0.008); for (let i = 0; i < 6; i++) box(0.48, 0.022, 0.015, dk(), 0, 0.27 + i * 0.07, -0.312, g, 0.004); strut([0.3, 0.75, -0.31], [0.34, 0.1, -0.34], 0.012, dk(), g); strut([0.34, 0.1, -0.34], [0.55, 0.015, -0.42], 0.012, dk(), g); strut([-0.32, 1.4, -0.31], [-0.32, 0.12, -0.31], 0.022, steel(), g); const pl = panel(0.34, 0.2, ['సర్వీస్ 07'], {bg: '#f6cf3a', t: 0.01}, g, 0, 1.15, -0.308); pl.rotation.y = Math.PI; box(0.7, 0.45, 0.03, mat('#8e9aa6', 0.45, 0.35), 0, 0.95, 0.3, g, 0.02); box(0.72, 0.05, 0.16, steel(), 0, 0.7, 0.36, g, 0.012);
  for (const x of [-0.18, 0.18]) { strut([x, 1.06, 0.3], [x, 1.06, 0.4], 0.022, steel(), g); box(0.05, 0.07, 0.05, mat('#2a6aa8', 0.4, 0.5), x, 1.07, 0.42, g, 0.01); }
  cyl(0.04, 0.032, 0.09, steel(), 0.18, 0.77, 0.38, g, 12); for (let i = 0; i < 5; i++) box(0.5, 0.018, 0.02, dk(), 0, 0.25 + i * 0.06, 0.305, g, 0.004);
  panel(0.7, 0.22, ['చల్లని నీరు COLD WATER'], {bg: '#1f4f9c', fg: '#ffffff', edge: null}, g, 0, 1.35, 0.31);
  return g;
}
export function fireBuckets() {
  const g = group(); box(1.3, 0.1, 0.4, dk(), 0, 0.05, 0, g, 0.02); for (const x of [-0.55, 0.55]) box(0.06, 1.2, 0.06, dk(), x, 0.65, -0.05, g, 0.01); box(1.2, 0.06, 0.06, dk(), 0, 1.2, -0.05, g, 0.01);
  for (const x of [-0.34, 0, 0.34]) { strut([x, 1.2, -0.05], [x, 1.08, 0.08], 0.012, dk(), g); const h = add(new THREE.TorusGeometry(0.13, 0.01, 6, 20, Math.PI), dk(), x, 0.97, 0.08, g); cyl(0.14, 0.1, 0.3, red(), x, 0.82, 0.08, g, 20); cyl(0.145, 0.145, 0.025, red(), x, 0.975, 0.08, g, 20); cyl(0.125, 0.125, 0.012, mat('#c8aa70', 1), x, 0.975, 0.08, g, 16); wrapLabel(0.132, 0.12, 0.09, ['FIRE'], {bg: '#fdf8ec', fg: '#c0342c', edge: null}, g, x, 0.83, 0.08, 1.7); add(new THREE.ConeGeometry(0.1, 0.05, 16), mat('#d4b678', 1), x, 1.0, 0.08, g); }
  return g;
}
export function stationBoard() { const g = group(); for (const x of [-1.2, 1.2]) { box(0.3, 0.2, 0.3, mat('#9a9288', 0.9), x, 0.1, 0, g, 0.02); cyl(0.07, 0.07, 1.9, mat('#d8d8d4', 0.5, 0.4), x, 1.05, 0, g, 14); ball(0.09, red(), x, 2.02, 0, g); } panel(2.8, 1.15, ['హైదరాబాద్', 'حیدرآباد', 'HYDERABAD'], {bg: '#f6cf3a', both: true, frame: '#7a5a3a'}, g, 0, 1.4, 0); return g; }
