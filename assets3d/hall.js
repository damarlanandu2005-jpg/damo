// Booking hall furniture. All stand on y = 0 and face +z (ceiling pieces hang from their top, given as drop).
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel, wrapLabel} from './signs.js';
import {strut} from './trackside.js';
import {suitcase, sack} from './props.js';
const wood = () => mat('#7a4a28', 0.6), woodL = () => mat('#a8703c', 0.6), steel = () => mat('#ced4dc', 0.35, 0.45), brass = () => mat('#d8a840', 0.35, 0.65), dk = () => mat('#2a2a30', 0.6, 0.4), red = () => mat('#b83830', 0.55);
const stone = () => mat('#e8dcc0', 0.85), trim = () => mat('#a8503c', 0.8);
const glow = (c, i = 1) => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: i, roughness: 0.5});
const glass = () => mat('#cfeaf4', 0.08, 0.2, {transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide});

export function hallFloor(w = 36, d = 9.6) {
  const tx = canvasTex(256, 256, (c) => { c.fillStyle = '#e4d8c0'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#c9b694'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); c.strokeStyle = '#8a7458'; c.lineWidth = 3; for (const v of [0, 128, 256]) { c.beginPath(); c.moveTo(v, 0); c.lineTo(v, 256); c.moveTo(0, v); c.lineTo(256, v); c.stroke(); }
    c.fillStyle = '#9a4a38'; for (const [x, y] of [[128, 128], [0, 0], [256, 256], [0, 256], [256, 0]]) { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-16, -16, 32, 32); c.restore(); } }, [w / 2, d / 2]);
  const g = group(); box(w, 0.04, d, new THREE.MeshStandardMaterial({map: tx, roughness: 0.45}), 0, 0.02, 0, g, 0.004);
  for (const s of [-1, 1]) { box(w, 0.046, 0.18, trim(), 0, 0.023, s * (d / 2 - 0.2), g, 0.002); box(0.18, 0.046, d - 0.4, trim(), s * (w / 2 - 0.2), 0.023, 0, g, 0.002); }
  return g;
}
export function pillar(h = 7.4) {
  const g = group(); box(0.9, 0.22, 0.9, trim(), 0, 0.11, 0, g, 0.03); box(0.74, 0.6, 0.74, stone(), 0, 0.52, 0, g, 0.05); for (const a of [0, 1, 2, 3]) { const p = group(0, 0.52, 0, g); p.rotation.y = a * Math.PI / 2; box(0.46, 0.4, 0.015, trim(), 0, 0, 0.373, p, 0.004); box(0.36, 0.3, 0.02, stone(), 0, 0, 0.376, p, 0.004); }
  const top = h - 0.75; cyl(0.24, 0.29, top - 0.82, stone(), 0, 0.82 + (top - 0.82) / 2, 0, g, 24); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; strut([Math.cos(a) * 0.285, 0.95, Math.sin(a) * 0.285], [Math.cos(a) * 0.24, top - 0.15, Math.sin(a) * 0.24], 0.022, stone(), g); }
  for (const [y, r] of [[0.9, 0.33], [top - 0.05, 0.31]]) cyl(r, r, 0.12, trim(), 0, y, 0, g, 24); cyl(0.46, 0.26, 0.4, stone(), 0, top + 0.2, 0, g, 24); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ball(0.065, brass(), Math.cos(a) * 0.36, top + 0.24, Math.sin(a) * 0.36, g); } box(1.0, 0.16, 1.0, trim(), 0, top + 0.48, 0, g, 0.03); box(1.15, 0.2, 1.15, stone(), 0, top + 0.65, 0, g, 0.03);
  return g;
}
// two ticket windows in one wooden booth
export function ticketCounter() {
  const g = group(), w = 3.2;
  box(w, 1.0, 0.8, wood(), 0, 0.5, 0, g, 0.04); box(w + 0.14, 0.08, 1.0, mat('#d8cdb8', 0.3), 0, 1.04, 0.05, g, 0.02); box(w + 0.02, 0.12, 0.82, dk(), 0, 0.06, 0, g, 0.02);
  for (let i = 0; i < 6; i++) box(0.4, 0.62, 0.025, woodL(), -w / 2 + 0.3 + i * 0.52, 0.52, 0.41, g, 0.012);
  for (const x of [-w / 2 + 0.06, 0, w / 2 - 0.06]) { box(0.12, 1.5, 0.14, wood(), x, 1.8, 0.3, g, 0.02); box(0.12, 2.5, 0.14, wood(), x, 1.25, -0.4, g, 0.02); }
  for (const s of [-1, 1]) { box(0.08, 1.5, 0.7, wood(), s * (w / 2 - 0.06), 1.8, -0.05, g, 0.02);
    const x = s * w / 4; add(new THREE.PlaneGeometry(w / 2 - 0.2, 1.35), glass(), x, 1.85, 0.3, g, false); for (let i = -3; i <= 3; i++) box(0.018, 0.9, 0.018, brass(), x + i * 0.1, 2.0, 0.33, g, 0.004); for (const y of [1.55, 2.45]) box(0.74, 0.035, 0.035, brass(), x, y, 0.33, g, 0.008);
    const half = add(new THREE.TorusGeometry(0.16, 0.022, 8, 24, Math.PI), brass(), x, 1.28, 0.32, g); box(0.36, 0.03, 0.05, brass(), x, 1.28, 0.32, g, 0.008);
    for (const dx of [-0.17, 0.17]) strut([x + dx, 1.28, 0.32], [x + dx, 1.55, 0.32], 0.012, brass(), g);
    panel(0.5, 0.2, [s < 0 ? 'కౌంటర్ 1' : 'కౌంటర్ 2'], {bg: '#f6cf3a', t: 0.025}, g, x, 2.34, 0.375);
    box(0.28, 0.2, 0.22, dk(), x + 0.35, 1.18, -0.12, g, 0.02); for (let i = 0; i < 4; i++) box(0.17, 0.012, 0.006, steel(), x + 0.33, 1.13 + i * 0.03, -0.008, g, 0.002); ball(0.012, glow('#50e070', 1), x + 0.45, 1.25, -0.008, g); strut([x + 0.35, 1.1, -0.01], [x + 0.2, 1.085, 0.12], 0.007, dk(), g); box(0.2, 0.12, 0.01, glow('#7fe0a0', 0.7), x + 0.35, 1.2, -0.235, g, 0.003);
    for (let i = 0; i < 3; i++) cyl(0.035, 0.035, 0.012 + i * 0.01, brass(), x - 0.3 + i * 0.09, 1.09 + i * 0.005, 0.42, g, 14); box(0.2, 0.012, 0.13, mat('#f4e8c8', 0.9), x + 0.18, 1.088, 0.44, g, 0.002); }
  box(w + 0.1, 0.1, 0.95, wood(), 0, 2.55, -0.05, g, 0.02); panel(w, 0.5, ['TICKETS · టికెట్లు · ٹکٹ'], {bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff', both: true}, g, 0, 2.88, 0.3);
  box(w - 0.2, 2.4, 0.06, mat('#c8b890', 0.9), 0, 1.3, -0.46, g, 0.01); for (const y of [1.35, 1.8]) { box(w - 0.4, 0.04, 0.2, woodL(), 0, y, -0.34, g, 0.008); for (let i = 0; i < 14; i++) box(0.12, 0.22, 0.14, mat(['#b83830', '#2a6aa8', '#3a8a4a', '#e0a030'][(i + Math.round(y * 3)) % 4], 0.7), -1.25 + i * 0.19, y + 0.13, -0.34, g, 0.008); }
  for (let i = 0; i < 5; i++) box(0.5, 0.35, 0.02, woodL(), -1.2 + i * 0.6, 0.65 + (i % 1), -0.5, g, 0.006); const bk = panel(1.6, 0.45, ['టికెట్ కార్యాలయం', 'సిబ్బందికి మాత్రమే'], {bg: '#fdf6e0', t: 0.02}, g, 0, 1.6, -0.5); bk.rotation.y = Math.PI;
  return g;
}
export function queueRails(len = 3, rows = 2) {
  const g = group(); for (let r = 0; r < rows; r++) { const z = (r - (rows - 1) / 2) * 1.0; for (let i = 0; i <= 3; i++) { const x = -len / 2 + i * len / 3; cyl(0.12, 0.14, 0.05, dk(), x, 0.025, z, g, 20); cyl(0.028, 0.028, 0.95, steel(), x, 0.5, z, g, 12); ball(0.045, brass(), x, 1.0, z, g); } for (const y of [0.55, 0.92]) strut([-len / 2, y, z], [len / 2, y, z], 0.022, y > 0.8 ? brass() : steel(), g); }
  return g;
}
const TRAINS = [['17603', 'కాచిగూడ ఎక్స్‌ప్రెస్', '09:10', '1'], ['12785', 'మైసూరు ఎక్స్‌ప్రెస్', '09:25', '2'], ['57307', 'ప్యాసింజర్', '09:40', '3'], ['12703', 'ఫలక్‌నుమా', '10:05', '1'], ['17064', 'అజంతా ఎక్స్‌ప్రెస్', '10:30', '2']];
export function departureBoard() {
  const g = group(), W = 3.4, H = 1.8;
  const draw = (blink) => (c) => { c.fillStyle = '#101018'; c.fillRect(0, 0, 1024, 544); c.textBaseline = 'middle'; c.font = '700 44px BT2'; c.fillStyle = '#ffd23a'; c.textAlign = 'center'; c.fillText('బయలుదేరే రైళ్లు · DEPARTURES', 512, 42); c.font = '700 40px BT2';
    TRAINS.forEach((r, i) => { const y = 130 + i * 84; c.fillStyle = i % 2 ? '#1a1a28' : '#14141f'; c.fillRect(12, y - 38, 1000, 76); c.textAlign = 'left'; c.fillStyle = '#9fe0ff'; c.fillText(r[0], 30, y); c.fillStyle = '#ffffff'; c.fillText(r[1], 200, y); c.fillStyle = '#ffd23a'; c.fillText(r[2], 690, y); c.fillStyle = i === 0 && blink ? '#101018' : '#7fe07a'; c.fillText('PF ' + r[3], 880, y); }); };
  const a = canvasTex(1024, 544, draw(false)), b = canvasTex(1024, 544, draw(true));
  for (const x of [-W / 2 + 0.2, W / 2 - 0.2]) { box(0.45, 0.08, 0.55, dk(), x, 0.04, 0, g, 0.02); cyl(0.06, 0.06, 2.0, steel(), x, 1.05, 0, g, 14); }
  box(W + 0.16, H + 0.16, 0.14, wood(), 0, 2.85, 0, g, 0.04); const m = new THREE.MeshStandardMaterial({map: a, emissive: '#ffffff', emissiveMap: a, emissiveIntensity: 0.75, roughness: 0.5});
  add(new THREE.PlaneGeometry(W, H), m, 0, 2.85, 0.073, g, false); add(new THREE.PlaneGeometry(W, H), m, 0, 2.85, -0.073, g, false).rotation.y = Math.PI;
  for (const x of [-1.2, 0, 1.2]) ball(0.07, brass(), x, 3.85, 0, g);
  g.userData.update = (t) => { const tx = Math.floor(t * 2) % 2 ? b : a; m.map = m.emissiveMap = tx; };
  return g;
}
export function securityFrame() {
  const g = group(); for (const x of [-0.6, 0.6]) { box(0.26, 2.3, 0.5, mat('#b8c0ca', 0.5, 0.3), x, 1.15, 0, g, 0.07); box(0.34, 0.06, 0.62, dk(), x, 0.03, 0, g, 0.015); for (const z of [-0.256, 0.256]) box(0.05, 1.7, 0.012, dk(), x, 1.15, z, g, 0.003); }
  box(1.46, 0.3, 0.52, mat('#8a94a0', 0.5, 0.35), 0, 2.42, 0, g, 0.07);
  const lamps = []; for (const s of [-1, 1]) { const m = glow('#40e060', 1); for (let i = 0; i < 5; i++) ball(0.025, m, -0.2 + i * 0.1, 2.42, s * 0.265, g); lamps.push(m); const pl = panel(0.7, 0.13, ['SECURITY · తనిఖీ'], {bg: '#fdf8ec', t: 0.015}, g, 0, 2.66, s * 0.2); if (s < 0) pl.rotation.y = Math.PI; }
  g.userData.update = (t) => { const bad = Math.floor(t / 3) % 3 === 2; lamps.forEach((m) => { m.color.set(bad ? '#ff4030' : '#40e060'); m.emissive.copy(m.color); }); };
  return g;
}
export function bagScanner() {
  const g = group(); box(1.2, 1.35, 1.0, mat('#c8ced6', 0.5, 0.3), 0, 0.68, 0, g, 0.1); box(1.22, 0.5, 0.74, dk(), 0, 0.92, 0, g, 0.02);
  box(3.2, 0.1, 0.66, mat('#202026', 0.9), 0, 0.68, 0, g, 0.02); for (const x of [-1.5, -0.85, 0.85, 1.5]) { for (const z of [-0.26, 0.26]) box(0.06, 0.64, 0.06, steel(), x, 0.32, z, g, 0.01); } for (const z of [-0.36, 0.36]) box(3.24, 0.1, 0.05, steel(), 0, 0.68, z, g, 0.012);
  for (const x of [-1.6, 1.6]) cyl(0.07, 0.07, 0.68, steel(), x, 0.66, 0, g, 16).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(0.02, 0.46, 0.068, mat('#4a4a52', 0.9), s * 0.62, 0.95, -0.32 + i * 0.08, g, 0.004);
  const slats = [...Array(16)].map(() => box(0.025, 0.008, 0.62, dk(), 0, 0.735, 0, g, 0.002));
  const bags = [suitcase(0.45, 0.3, 0.3, '#2a4a7a'), suitcase(0.38, 0.26, 0.34, '#7a2a2a'), sack(0.65, '#8a7a50')]; bags.forEach((b) => { b.position.y = 0.73; g.add(b); });
  box(0.55, 0.4, 0.06, dk(), 0.2, 1.68, 0.1, g, 0.02); box(0.47, 0.32, 0.01, glow('#3a90d0', 0.8), 0.2, 1.68, 0.136, g, 0.004); for (const [x, y, c] of [[0.1, 1.66, '#f0a030'], [0.28, 1.72, '#60e080']]) box(0.12, 0.09, 0.005, glow(c, 0.8), x, y, 0.144, g, 0.002); box(0.08, 0.14, 0.06, dk(), 0.2, 1.42, 0.08, g, 0.01); box(0.36, 0.22, 0.03, mat('#6a707a', 0.6, 0.3), 0.2, 1.68, 0.055, g, 0.01); for (let i = 0; i < 4; i++) box(0.26, 0.014, 0.012, dk(), 0.2, 1.62 + i * 0.04, 0.036, g, 0.002);
  panel(0.7, 0.18, ['BAG SCAN · సామాను'], {bg: '#f6cf3a', t: 0.02}, g, -0.1, 0.42, 0.512); const bk = panel(0.7, 0.18, ['BAG SCAN · సామాను'], {bg: '#f6cf3a', t: 0.02}, g, 0, 0.42, -0.512); bk.rotation.y = Math.PI;
  g.userData.update = (t) => { slats.forEach((s, i) => s.position.x = -1.55 + (((t * 0.35 + i * 3.1 / 16) % 3.1) + 3.1) % 3.1); bags.forEach((b, i) => b.position.x = -1.45 + (((t * 0.35 + i * 1.07) % 2.9) + 2.9) % 2.9); };
  g.userData.update(0); return g;
}
export function waitingChairs(n = 4) {
  const g = group(), w = 0.62, L = n * w, frame = dk();
  for (const x of [-L / 2 + 0.2, L / 2 - 0.2]) { box(0.07, 0.3, 0.07, frame, x, 0.15, 0, g, 0.012); box(0.08, 0.05, 0.55, frame, x, 0.025, 0, g, 0.012); strut([x, 0.28, -0.16], [x, 0.78, -0.3], 0.022, frame, g); }
  box(L, 0.07, 0.08, frame, 0, 0.27, 0, g, 0.015);
  for (let i = 0; i < n; i++) { const x = -L / 2 + w / 2 + i * w, m = mat(i % 2 ? '#2a6aa8' : '#3278b8', 0.4, 0.25); box(w - 0.08, 0.05, 0.42, m, x, 0.33, 0.02, g, 0.02); const b = box(w - 0.1, 0.4, 0.05, m, x, 0.6, -0.24, g, 0.025); b.rotation.x = -0.2; for (const dx of [-0.15, 0.15]) strut([x + dx, 0.31, -0.16], [x + dx, 0.5, -0.245], 0.018, dk(), g); for (let k = 0; k < 3; k++) { const s = box(w - 0.3, 0.025, 0.008, dk(), x, 0.52 + k * 0.07, -0.205 - k * 0.014, g, 0.003); s.rotation.x = -0.2; } }
  for (let i = 0; i <= n; i++) { const x = -L / 2 + i * w; strut([x, 0.28, 0.1], [x, 0.46, 0.14], 0.016, steel(), g); box(0.05, 0.035, 0.34, wood(), x, 0.47, 0.0, g, 0.012); strut([x, 0.47, -0.14], [x, 0.3, -0.1], 0.016, steel(), g); strut([x, 0.29, -0.1], [x, 0.29, 0.1], 0.016, frame, g); }
  return g;
}
export function cloakRoom() {
  const g = group(), w = 2.6;
  box(w, 0.95, 0.55, wood(), 0, 0.475, 0.3, g, 0.03); box(w + 0.1, 0.07, 0.7, mat('#d8cdb8', 0.35), 0, 0.985, 0.32, g, 0.02); for (let i = 0; i < 5; i++) box(0.4, 0.55, 0.02, woodL(), -1.04 + i * 0.52, 0.5, 0.585, g, 0.01);
  for (const x of [-w / 2 + 0.05, -0.43, 0.43, w / 2 - 0.05]) box(0.07, 2.4, 0.45, wood(), x, 1.2, -0.7, g, 0.012);
  const cols = ['#7a2a2a', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a3a6a', '#2a6a6a'];
  [0.12, 0.85, 1.55].forEach((y, r) => { box(w, 0.05, 0.5, woodL(), 0, y, -0.7, g, 0.008); for (let i = 0; i < 6; i++) { const x = -1.08 + i * 0.43; const k = i * 3 + r * 5; if (Math.abs(x) % 0.43 > 0.4) continue; if ((k % 7) === 3) { const s = sack(0.55); s.position.set(x, y + 0.02, -0.68); g.add(s); } else { const c = suitcase(0.3, 0.24 + rr(i, r) * 0.18, 0.3, cols[k % 6]); c.position.set(x, y + 0.025, -0.68); g.add(c); } box(0.07, 0.05, 0.008, mat('#fdf8ec', 0.9), x, y - 0.035, -0.445, g, 0.002); } });
  box(w, 2.4, 0.05, mat('#c8b890', 0.9), 0, 1.2, -0.96, g, 0.008); for (const y of [0.3, 1.2, 2.1]) box(w, 0.09, 0.03, wood(), 0, y, -0.995, g, 0.006); const bk = panel(1.5, 0.4, ['నిల్వ గది', 'ప్రవేశం లేదు'], {bg: '#fdf6e0', t: 0.02}, g, 0, 1.65, -1.01); bk.rotation.y = Math.PI;
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) box(0.07, 2.4, 0.07, wood(), x, 1.2, 0.0, g, 0.012); box(w, 0.08, 1.1, wood(), 0, 2.42, -0.45, g, 0.02);
  panel(2.4, 0.4, ['CLOAK ROOM · సామాను గది'], {bg: '#a8342c', fg: '#ffffff', edge: '#ffffff', both: true}, g, 0, 2.68, 0.02);
  cyl(0.07, 0.09, 0.03, brass(), 0.7, 1.035, 0.45, g, 20); const bell = add(new THREE.SphereGeometry(0.065, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass(), 0.7, 1.05, 0.45, g); ball(0.015, dk(), 0.7, 1.12, 0.45, g); box(0.3, 0.025, 0.22, mat('#2a5a4a', 0.8), -0.5, 1.035, 0.38, g, 0.006);
  return g;
}
// hangs from y = drop
export function ceilingFan(drop = 5.4) {
  const g = group(); cyl(0.09, 0.09, 0.05, dk(), 0, drop - 0.025, 0, g, 16).userData.mounted = true; cyl(0.018, 0.018, 0.7, steel(), 0, drop - 0.4, 0, g, 10); const hub = group(0, drop - 0.8, 0, g); cyl(0.14, 0.14, 0.12, mat('#e8e0cc', 0.4, 0.3), 0, 0, 0, hub, 24); ball(0.06, brass(), 0, -0.08, 0, hub);
  for (let i = 0; i < 3; i++) { const a = group(0, 0, 0, hub); a.rotation.y = i * Math.PI * 2 / 3; box(0.2, 0.012, 0.05, steel(), 0.2, 0, 0, a, 0.004); const bl = box(0.62, 0.012, 0.17, wood(), 0.6, 0, 0, a, 0.005); bl.rotation.x = 0.12; }
  g.userData.update = (t) => { hub.rotation.y = t * 9; };
  return g;
}
export function chandelier(drop = 7.6) {
  const g = group(); cyl(0.22, 0.22, 0.07, brass(), 0, drop - 0.035, 0, g, 24).userData.mounted = true; for (let i = 0; i < 12; i++) { const l = add(new THREE.TorusGeometry(0.05, 0.012, 6, 14), brass(), 0, drop - 0.12 - i * 0.085, 0, g); l.rotation.y = i % 2 ? Math.PI / 2 : 0; }
  const y = drop - 1.35; cyl(0.05, 0.05, 0.4, brass(), 0, y + 0.15, 0, g, 12); const lamps = [];
  for (const [r, yy, n] of [[0.85, y - 0.1, 10], [0.5, y + 0.2, 6]]) { const ring = add(new THREE.TorusGeometry(r, 0.035, 8, 48), brass(), 0, yy, 0, g); ring.rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (i % 2 === 0) strut([0, y + 0.3, 0], [x, yy, z], 0.012, brass(), g); cyl(0.06, 0.035, 0.05, brass(), x, yy + 0.05, z, g, 12); const m = glow('#ffd98a', 1.1); lamps.push(m); const s = ball(0.07, m, x, yy + 0.13, z, g); s.scale.y = 1.35; strut([x, yy, z], [x, yy - 0.14, z], 0.006, brass(), g); ball(0.03, mat('#e8f8ff', 0.05, 0.4), x, yy - 0.16, z, g); } }
  ball(0.1, brass(), 0, y - 0.12, 0, g); strut([0, y, 0], [0, y - 0.1, 0], 0.02, brass(), g);
  g.userData.update = (t) => lamps.forEach((m, i) => m.emissiveIntensity = 1.05 + Math.sin(t * 3 + i * 1.7) * 0.12);
  return g;
}
// framed tourism poster on two feet; kind 0 four-minaret arch, 1 lake and hills, 2 fort
export function posterStand(kind = 0) {
  const g = group(); const tx = canvasTex(384, 512, (c) => { const sky = [['#f8b060', '#fce8b0'], ['#60b0e0', '#d0f0f8'], ['#9068b0', '#f8c0a0']][kind]; const gr = c.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); c.fillStyle = gr; c.fillRect(0, 0, 384, 512); c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(300, 80, 34, 0, 7); c.fill();
    c.fillStyle = '#6a3a30'; if (kind === 0) { c.fillRect(92, 220, 200, 150); for (const x of [76, 148, 236, 308]) { const h = x === 148 || x === 236 ? 130 : 170; c.fillRect(x - 13, 370 - h - 60, 26, h + 60); c.beginPath(); c.arc(x, 370 - h - 60, 18, Math.PI, 0); c.fill(); c.fillRect(x - 2, 370 - h - 100, 4, 24); } c.fillStyle = sky[1]; c.beginPath(); c.moveTo(150, 370); c.lineTo(150, 300); c.quadraticCurveTo(150, 250, 192, 232); c.quadraticCurveTo(234, 250, 234, 300); c.lineTo(234, 370); c.fill(); }
    else if (kind === 1) { c.fillStyle = '#4a8a5a'; c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(90, 190, 190, 300); c.quadraticCurveTo(300, 210, 384, 290); c.lineTo(384, 370); c.lineTo(0, 370); c.fill(); c.fillStyle = '#3a80c0'; c.fillRect(0, 300, 384, 70); c.fillStyle = '#e8e8f0'; c.fillRect(180, 250, 22, 70); c.beginPath(); c.arc(191, 244, 14, 0, 7); c.fill(); c.fillStyle = '#c0342c'; c.beginPath(); c.moveTo(60, 340); c.lineTo(140, 340); c.lineTo(122, 358); c.lineTo(76, 358); c.fill(); }
    else { c.beginPath(); c.moveTo(0, 370); c.quadraticCurveTo(192, 190, 384, 370); c.fill(); c.fillStyle = '#c89a60'; c.fillRect(100, 220, 184, 70); for (let x = 100; x < 284; x += 28) c.fillRect(x, 204, 16, 18); for (const x of [90, 270]) { c.fillRect(x, 200, 34, 100); } c.fillStyle = '#6a3a30'; c.beginPath(); c.arc(192, 290, 24, Math.PI, 0); c.fill(); c.fillRect(168, 290, 48, 10); }
    c.fillStyle = '#fdf6e0'; c.fillRect(0, 370, 384, 142); c.fillStyle = '#a8342c'; c.textAlign = 'center'; c.font = '700 52px BT2'; c.fillText(['మన నగరం', 'సరస్సు తీరం', 'కోట యాత్ర'][kind], 192, 430); c.fillStyle = '#17101a'; c.font = '700 34px BT2'; c.fillText(['VISIT THE OLD CITY', 'EVENING BY THE LAKE', 'WALK THE OLD FORT'][kind], 192, 480); });
  for (const x of [-0.42, 0.42]) { box(0.16, 0.05, 0.45, dk(), x, 0.025, 0, g, 0.012); cyl(0.025, 0.025, 0.8, brass(), x, 0.42, 0, g, 10); }
  box(1.08, 1.42, 0.07, wood(), 0, 1.5, 0, g, 0.02); const m = new THREE.MeshStandardMaterial({map: tx, roughness: 0.55, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.18}); add(new THREE.PlaneGeometry(0.98, 1.32), m, 0, 1.5, 0.037, g, false); add(new THREE.PlaneGeometry(0.98, 1.32), m, 0, 1.5, -0.037, g, false).rotation.y = Math.PI;
  ball(0.045, brass(), 0, 2.24, 0, g);
  return g;
}
export function enquiryKiosk() {
  const g = group(); cyl(0.85, 0.85, 1.0, wood(), 0, 0.5, 0, g, 40); cyl(0.95, 0.95, 0.08, mat('#d8cdb8', 0.35), 0, 1.04, 0, g, 40); cyl(0.87, 0.87, 0.1, dk(), 0, 0.05, 0, g, 40); for (const y of [0.22, 0.88]) cyl(0.87, 0.87, 0.04, brass(), 0, y, 0, g, 40);
  wrapLabel(0.857, 0.857, 0.34, ['ENQUIRY · విచారణ'], {bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff'}, g, 0, 0.56, 0, 1.7); const b = wrapLabel(0.857, 0.857, 0.34, ['ENQUIRY · విచారణ'], {bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff'}, g, 0, 0.56, 0, 1.7); b.rotation.y = Math.PI;
  cyl(0.05, 0.05, 1.5, brass(), -0.0, 1.8, -0.3, g, 12); const top = group(0, 2.75, -0.3, g); cyl(0.3, 0.3, 0.12, mat('#1f4f9c', 0.5), 0, 0, 0, top, 32).rotation.x = Math.PI / 2; const rim = add(new THREE.TorusGeometry(0.3, 0.035, 8, 32), brass(), 0, 0, 0, top); const q = canvasTex(128, 128, (c) => { c.fillStyle = '#1f4f9c'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ffffff'; c.font = '700 112px BT2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 64, 70); }); const qm = new THREE.MeshStandardMaterial({map: q, emissive: '#ffffff', emissiveMap: q, emissiveIntensity: 0.3}); for (const s of [-1, 1]) { const f = add(new THREE.CircleGeometry(0.29, 32), qm, 0, 0, s * 0.062, top, false); if (s < 0) f.rotation.y = Math.PI; }
  box(0.4, 0.28, 0.05, dk(), 0.35, 1.34, 0.1, g, 0.015); box(0.33, 0.22, 0.008, glow('#70c0f0', 0.7), 0.35, 1.34, 0.071, g, 0.003).position.z = 0.07; strut([0.35, 1.07, 0.1], [0.35, 1.22, 0.1], 0.022, dk(), g); for (let i = 0; i < 6; i++) box(0.18, 0.012, 0.13, mat(['#f4f0e4', '#f6cf3a'][i % 2], 0.8), -0.45, 1.09 + i * 0.013, 0.35, g, 0.002);
  cyl(0.05, 0.05, 0.09, dk(), 0.0, 1.12, 0.55, g, 14); strut([0, 1.15, 0.55], [0.03, 1.36, 0.62], 0.01, dk(), g); ball(0.035, dk(), 0.03, 1.38, 0.63, g);
  return g;
}
export function ticketMachine() {
  const g = group(); box(0.86, 1.8, 0.55, mat('#2a6a8a', 0.45, 0.3), 0, 0.92, 0, g, 0.07); box(0.9, 0.08, 0.6, dk(), 0, 0.04, 0, g, 0.015);
  const sc = canvasTex(256, 192, (c) => { c.fillStyle = '#0e2a40'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#ffd23a'; c.textAlign = 'center'; c.font = '700 30px BT2'; c.fillText('టికెట్ తీసుకోండి', 128, 38); ['జనరల్ ₹10', 'ప్లాట్‌ఫారం ₹5', 'సీజన్'].forEach((s, i) => { c.fillStyle = ['#2a8a5a', '#a8342c', '#6a4a8a'][i]; c.fillRect(24, 58 + i * 42, 208, 34); c.fillStyle = '#fff'; c.font = '700 24px BT2'; c.fillText(s, 128, 82 + i * 42); }); });
  const sm = new THREE.MeshStandardMaterial({map: sc, emissive: '#ffffff', emissiveMap: sc, emissiveIntensity: 0.7}); add(new THREE.PlaneGeometry(0.62, 0.47), sm, 0, 1.38, 0.279, g, false); box(0.68, 0.53, 0.012, dk(), 0, 1.38, 0.27, g, 0.004);
  box(0.3, 0.035, 0.03, dk(), -0.16, 0.98, 0.28, g, 0.006); box(0.09, 0.12, 0.03, steel(), 0.22, 0.98, 0.28, g, 0.006); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) box(0.05, 0.04, 0.025, steel(), 0.14 + i * 0.07, 0.84 - r * 0.055, 0.28, g, 0.006);
  box(0.42, 0.14, 0.05, dk(), -0.1, 0.55, 0.28, g, 0.01); const tk = box(0.16, 0.1, 0.006, mat('#f4e0a0', 0.8), -0.1, 0.53, 0.31, g, 0.002);
  const lm = glow('#40e060', 1); ball(0.03, lm, 0.3, 1.74, 0.275, g); panel(0.7, 0.2, ['AUTO TICKET'], {bg: '#f6cf3a', t: 0.02}, g, 0, 1.96, 0.1); box(0.5, 0.14, 0.3, dk(), 0, 1.88, 0, g, 0.02);
  for (let i = 0; i < 7; i++) box(0.55, 0.02, 0.015, dk(), 0, 0.3 + i * 0.05, -0.277, g, 0.004); const bk = panel(0.5, 0.22, ['యంత్రం 03'], {bg: '#fdf8ec', t: 0.012}, g, 0, 1.4, -0.282); bk.rotation.y = Math.PI;
  g.userData.update = (t) => { lm.emissiveIntensity = Math.floor(t * 2) % 2 ? 1.4 : 0.2; tk.position.z = 0.31 + Math.min(0.06, Math.max(0, ((t % 4) - 2) * 0.06)); };
  g.userData.update(0); return g;
}
export function pottedPalm() {
  const g = group(); cyl(0.32, 0.22, 0.55, mat('#b0603c', 0.85), 0, 0.275, 0, g, 24); cyl(0.36, 0.36, 0.08, mat('#9a4e30', 0.85), 0, 0.55, 0, g, 24); cyl(0.3, 0.3, 0.03, mat('#3a2a1a', 1), 0, 0.585, 0, g, 24); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ball(0.035, mat('#e8d8b0', 0.8), Math.cos(a) * 0.29, 0.4, Math.sin(a) * 0.29, g); }
  strut([0, 0.58, 0], [0.03, 1.3, 0], 0.05, mat('#6a5030', 1), g); for (let i = 0; i < 4; i++) cyl(0.06, 0.06, 0.03, mat('#5a4028', 1), 0.005 * i, 0.72 + i * 0.15, 0, g, 12);
  // each frond is an arching rib with pointed leaflets crowding both sides
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.045, 0.07, 0, 0.26); leafShape.quadraticCurveTo(-0.045, 0.07, 0, 0); const leafGeo = new THREE.ShapeGeometry(leafShape); leafGeo.rotateX(Math.PI / 2);
  const greens = ['#3a8a3a', '#4a9a40', '#2f7a34'].map((c) => mat(c, 0.75, 0, {side: THREE.DoubleSide}));
  const fronds = group(0.03, 1.3, 0, g); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + (i % 2) * 0.2, up = 0.4 + (i % 3) * 0.3; const f = group(0, 0, 0, fronds); f.rotation.y = a; let px = 0, py = 0, ang = up; for (let k = 0; k < 7; k++) { const L = 0.125, nx = px + Math.cos(ang) * L, ny = py + Math.sin(ang) * L; strut([px, py, 0], [nx, ny, 0], 0.013 - k * 0.0015, mat('#4a7a30', 0.8), f); for (const u of [0.25, 0.75]) for (const s of [-1, 1]) { const lf = add(leafGeo, greens[i % 3], px + (nx - px) * u, py + (ny - py) * u, 0, f); lf.rotation.order = 'ZYX'; lf.rotation.set(s * 0.28, s * 0.75, ang); lf.scale.setScalar(1 - k * 0.09); } px = nx; py = ny; ang -= 0.27; } }
  g.userData.update = (t) => { fronds.rotation.z = Math.sin(t * 1.3) * 0.025; fronds.rotation.x = Math.sin(t * 0.9 + 1) * 0.02; };
  return g;
}
