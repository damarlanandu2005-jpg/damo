// The city and sky behind the station, and the small things that move up there.
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel} from './signs.js';
import {strut} from './trackside.js';
import {prism} from './street.js';
const dk = () => mat('#2a2a30', 0.6, 0.35), steel = () => mat('#ced4dc', 0.35, 0.45), concrete = () => mat('#c4beb0', 0.95);
const WALLS = ['#e8c8a0', '#d8e0d0', '#f0d8b8', '#c8d4e4', '#e4b8a8', '#d4c8e0', '#f4e4b0', '#b8d8cc'];
const SHOPS = ['టిఫిన్ సెంటర్', 'MEDICALS', 'బట్టల దుకాణం', 'MOBILE CARE', 'స్వీట్ హౌస్', 'LODGE', 'బేకరీ', 'XEROX · STD'];
// one city house: floors of windows with sills and shades, shop at street level, clutter on the roof
export function cityBlock(seed = 1, floors = 3, w = 6, d = 5) {
  const g = group(), wall = mat(WALLS[seed % WALLS.length], 0.92), trim = mat(['#a8604a', '#4a6a8a', '#6a8a5a', '#8a5a7a'][seed % 4], 0.85), H = 3 + (floors - 1) * 2.6;
  box(w, H, d, wall, 0, H / 2, 0, g, 0.08); box(w + 0.3, 0.2, d + 0.3, trim, 0, H + 0.05, 0, g, 0.03);
  for (const z of [-d / 2, d / 2]) box(w + 0.1, 0.55, 0.14, wall, 0, H + 0.4, z, g, 0.02); for (const x of [-w / 2, w / 2]) box(0.14, 0.55, d, wall, x, H + 0.4, 0, g, 0.02);
  const nx = Math.max(2, Math.floor(w / 1.7));
  const glass = [mat('#5a7a9a', 0.2, 0.5), new THREE.MeshStandardMaterial({color: '#ffe0a0', emissive: '#e8b860', emissiveIntensity: 0.35})];
  for (const side of [1, -1]) { const f = group(0, 0, 0, g); f.rotation.y = side > 0 ? 0 : Math.PI;
    for (let fl = 1; fl < floors; fl++) { const y = 3 + (fl - 1) * 2.6 + 1.25; box(w + 0.16, 0.14, 0.2, trim, 0, y - 1.25, d / 2 + 0.02, f, 0.02);
      for (let i = 0; i < nx; i++) { const x = -w / 2 + (i + 0.5) * w / nx; box(0.95, 1.2, 0.06, mat('#f4f0e4', 0.8), x, y, d / 2 + 0.02, f, 0.015); box(0.8, 1.05, 0.04, glass[rr(seed + i, fl * 3 + side) > 0.7 ? 1 : 0], x, y, d / 2 + 0.05, f, 0.008); box(0.04, 1.05, 0.03, mat('#f4f0e4', 0.8), x, y, d / 2 + 0.08, f, 0.004); box(1.15, 0.09, 0.28, trim, x, y - 0.65, d / 2 + 0.12, f, 0.02); const sh = box(1.2, 0.07, 0.5, trim, x, y + 0.75, d / 2 + 0.2, f, 0.02); sh.rotation.x = 0.2;
        if (rr(seed * 7 + i, fl + side) > 0.65) { box(0.5, 0.32, 0.26, mat('#e4e8ec', 0.5, 0.3), x + 0.2, y - 0.9, d / 2 + 0.13, f, 0.04); cyl(0.11, 0.11, 0.02, dk(), x + 0.14, y - 0.9, d / 2 + 0.27, f, 16).rotation.x = Math.PI / 2; } } }
    const ns = Math.max(1, Math.floor(w / 3));
    for (let i = 0; i < ns; i++) { const x = -w / 2 + (i + 0.5) * w / ns, sw = w / ns - 0.5; box(sw, 1.9, 0.1, dk(), x, 0.97, d / 2 + 0.01, f, 0.02); for (let k = 0; k < 5; k++) box(sw - 0.12, 0.04, 0.05, steel(), x, 1.55 + k * 0.07, d / 2 + 0.07, f, 0.006); for (let k = 0; k < 8; k++) box(0.17, 0.22 + rr(k, seed + i) * 0.15, 0.05, mat(['#c0342c', '#e8a82a', '#2a6aa8', '#3a8a4a', '#f4f0e4'][(k + seed + i) % 5], 0.7), x - sw / 2 + 0.2 + k * (sw - 0.4) / 7, 0.55, d / 2 + 0.08, f, 0.008); box(sw + 0.1, 0.12, 0.4, steel(), x, 0.1, d / 2 + 0.12, f, 0.02);
      const nm = SHOPS[(seed * 3 + i + (side > 0 ? 0 : 4)) % SHOPS.length]; panel(sw + 0.1, 0.5, [nm], {bg: ['#c0342c', '#1f4f9c', '#1f6a3a', '#6a3a8a'][(seed + i) % 4], fg: '#ffffff', edge: '#ffffff', t: 0.1}, f, x, 2.32, d / 2 + 0.06); const aw = box(sw + 0.3, 0.06, 0.8, mat(['#e8a82a', '#2a8a7a', '#d8604a'][(seed + i) % 3], 0.85), x, 1.97, d / 2 + 0.42, f, 0.015); aw.rotation.x = 0.22; } }
  for (const s of [-1, 1]) for (let fl = 1; fl < floors; fl++) for (const z of [-d / 4, d / 4]) { const y = 3 + (fl - 1) * 2.6 + 1.25; box(0.06, 1.1, 0.85, mat('#f4f0e4', 0.8), s * (w / 2 + 0.02), y, z, g, 0.015); box(0.04, 0.95, 0.7, glass[0], s * (w / 2 + 0.05), y, z, g, 0.008); box(0.24, 0.08, 1.0, trim, s * (w / 2 + 0.1), y - 0.6, z, g, 0.02); }
  const tank = (x, z) => { for (const dx of [-0.3, 0.3]) for (const dz of [-0.3, 0.3]) box(0.07, 0.5, 0.07, dk(), x + dx, H + 0.35, z + dz, g, 0.01); box(0.8, 0.06, 0.8, dk(), x, H + 0.62, z, g, 0.012); cyl(0.45, 0.45, 0.85, mat(seed % 2 ? '#1c1c22' : '#e8e8e0', 0.6), x, H + 1.07, z, g, 24); cyl(0.2, 0.3, 0.14, mat('#1c1c22', 0.6), x, H + 1.56, z, g, 18); for (const y of [0.85, 1.3]) add(new THREE.TorusGeometry(0.455, 0.018, 6, 32), dk(), x, H + y, z, g).rotation.x = Math.PI / 2; };
  tank(w / 4, -d / 5);
  strut([-w / 3, H, 0.5], [-w / 3, H + 1.6, 0.5], 0.02, steel(), g); for (let i = 0; i < 4; i++) strut([-w / 3 - 0.3 + i * 0.03, H + 1.1 + i * 0.15, 0.5], [-w / 3 + 0.3 - i * 0.03, H + 1.1 + i * 0.15, 0.5], 0.01, steel(), g);
  if (seed % 3 === 0) { strut([-w / 2 + 0.2, H + 1.5, d / 2 - 0.4], [w / 4 - 0.4, H + 1.5, d / 2 - 0.4], 0.006, dk(), g); for (const x of [-w / 2 + 0.2, w / 4 - 0.4]) strut([x, H, d / 2 - 0.4], [x, H + 1.5, d / 2 - 0.4], 0.02, dk(), g); for (let i = 0; i < 6; i++) box(0.4, 0.55 + (i % 2) * 0.2, 0.015, mat(['#d84a6a', '#4a90c8', '#f4c030', '#ffffff'][i % 4], 0.9), -w / 2 + 0.55 + i * 0.52, H + 1.2 - (i % 2) * 0.1, d / 2 - 0.4, g, 0.004); }
  return g;
}
export function waterTower() {
  const g = group(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = (i + 1) / 6 * Math.PI * 2; const p = (t, y, r = 1.7) => [Math.cos(t) * r, y, Math.sin(t) * r]; cyl(0.28, 0.34, 0.2, concrete(), Math.cos(a) * 1.7, 0.1, Math.sin(a) * 1.7, g, 12); strut(p(a, 0), p(a, 7, 1.4), 0.13, concrete(), g); for (const [y, r] of [[2.4, 1.6], [4.8, 1.5]]) strut(p(a, y, r), p(b, y, r), 0.07, concrete(), g); strut(p(a, 0.2), p(b, 2.4, 1.6), 0.035, steel(), g); }
  cyl(2.3, 1.5, 1.0, concrete(), 0, 7.4, 0, g, 36); cyl(2.3, 2.3, 2.0, mat('#e8e0cc', 0.9), 0, 8.9, 0, g, 36); for (const y of [7.9, 9.9]) add(new THREE.TorusGeometry(2.32, 0.11, 10, 48), mat('#a8503c', 0.85), 0, y, 0, g).rotation.x = Math.PI / 2; add(new THREE.ConeGeometry(2.35, 0.8, 36), concrete(), 0, 10.3, 0, g); ball(0.18, mat('#a8503c', 0.85), 0, 10.78, 0, g);
  for (const dx of [-0.18, 0.18]) strut([dx, 0, 2.45], [dx, 9.9, 2.35], 0.03, dk(), g); for (let y = 0.4; y < 9.8; y += 0.4) strut([-0.18, y, 2.45 - y * 0.01], [0.18, y, 2.45 - y * 0.01], 0.018, dk(), g);
  const nm = panel(2.2, 0.7, ['హైదరాబాద్'], {bg: '#e8e0cc', fg: '#1f4f9c', edge: '#1f4f9c', t: 0.06}, g, 0, 8.9, 2.31);
  return g;
}
export function mobileTower() {
  const g = group(), H = 11, m = (i) => mat(i % 2 ? '#f4f0e4' : '#d83a2a', 0.6); const w = (y) => 1.1 - y / H * 0.8;
  for (let i = 0; i < 8; i++) { const y0 = i * H / 8, y1 = (i + 1) * H / 8; const c = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; c.forEach(([sx, sz], k) => { const [nx, nz] = c[(k + 1) % 4]; strut([sx * w(y0), y0, sz * w(y0)], [sx * w(y1), y1, sz * w(y1)], 0.05, m(i), g); strut([sx * w(y1), y1, sz * w(y1)], [nx * w(y1), y1, nz * w(y1)], 0.025, m(i), g); strut([sx * w(y0), y0, sz * w(y0)], [nx * w(y1), y1, nz * w(y1)], 0.018, m(i), g); }); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; strut([0, H - 0.3, 0], [Math.cos(a) * 0.55, H - 0.3, Math.sin(a) * 0.55], 0.025, steel(), g); box(0.12, 0.9, 0.2, mat('#e8ecf0', 0.5), Math.cos(a) * 0.62, H - 0.3, Math.sin(a) * 0.62, g, 0.04).rotation.y = -a; const dish = add(new THREE.SphereGeometry(0.28, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3), mat('#e8ecf0', 0.5, 0.3, {side: THREE.DoubleSide}), Math.cos(a + 1) * 0.3, H - 2 - i * 0.5, Math.sin(a + 1) * 0.3, g); dish.rotation.set(Math.PI / 2, 0, -a - 1 + Math.PI / 2); strut([0, H - 2 - i * 0.5, 0], [Math.cos(a + 1) * 0.3, H - 2 - i * 0.5, Math.sin(a + 1) * 0.3], 0.025, dk(), g); }
  strut([0, H - 0.3, 0], [0, H + 0.8, 0], 0.025, steel(), g); strut([-w(H), H, 0], [w(H), H, 0], 0.03, steel(), g); const lm = new THREE.MeshStandardMaterial({color: '#ff3020', emissive: '#ff3020', emissiveIntensity: 1}); ball(0.09, lm, 0, H + 0.85, 0, g);
  g.userData.update = (t) => lm.emissiveIntensity = (t % 1.6) < 0.35 ? 1.8 : 0.1;
  return g;
}
// elevated metro: two piers and deck, with a three car train that runs along it
export function metroLine(len = 40, run = true) {
  const g = group(), deck = 6.4;
  for (let x = -len / 2 + 4; x <= len / 2 - 4 + 0.1; x += 10.6) { box(1.4, 0.25, 1.4, concrete(), x, 0.12, 0, g, 0.05); box(0.85, deck - 1.1, 0.85, concrete(), x, (deck - 1.1) / 2, 0, g, 0.18); prism([[x - 0.5, deck - 1.1], [x + 0.5, deck - 1.1], [x + 0.6, deck - 0.35], [x - 0.6, deck - 0.35]], 3.2, concrete(), g, 0, 0.05); box(0.9, 0.5, 0.02, mat('#2a8a5a', 0.7), x, 2.2, 0.435, g, 0.004); }
  box(len, 0.55, 3.0, concrete(), 0, deck - 0.1, 0, g, 0.1); for (const s of [-1, 1]) { box(len, 0.65, 0.16, concrete(), 0, deck + 0.45, s * 1.5, g, 0.04); box(len, 0.12, 0.04, mat('#2a8a5a', 0.6), 0, deck + 0.45, s * 1.6, g, 0.008); box(len, 0.08, 0.07, dk(), 0, deck + 0.22, s * 0.6, g, 0.008); }
  const train = group(0, 0, 0, g);
  for (const k of [-1, 0, 1]) { const c = group(k * 6.1, deck + 0.22, 0, train); box(5.9, 0.35, 2.0, dk(), 0, 0.22, 0, c, 0.06); box(5.9, 1.7, 2.2, mat('#e4e8f0', 0.35, 0.4), 0, 1.25, 0, c, 0.25); box(5.5, 0.18, 1.8, mat('#b8c0cc', 0.5, 0.3), 0, 2.16, 0, c, 0.07);
    for (const s of [-1, 1]) { box(5.7, 0.16, 0.02, mat('#2a8a5a', 0.5), 0, 0.78, s * 1.11, c, 0.004); box(5.7, 0.07, 0.02, mat('#c8302c', 0.5), 0, 0.62, s * 1.11, c, 0.004); for (let i = 0; i < 4; i++) box(0.85, 0.7, 0.025, mat('#34465a', 0.15, 0.6), -2.25 + i * 1.5, 1.48, s * 1.11, c, 0.008); for (const x of [-1.5, 0, 1.5]) { box(0.55, 1.4, 0.02, mat('#c8ced8', 0.4, 0.4), x, 1.12, s * 1.108, c, 0.004); box(0.018, 1.4, 0.025, dk(), x, 1.12, s * 1.115, c, 0.002); for (const dx of [-0.13, 0.13]) box(0.17, 0.55, 0.028, mat('#34465a', 0.15, 0.6), x + dx, 1.5, s * 1.112, c, 0.006); } }
    if (k) { box(0.06, 0.85, 1.7, mat('#34465a', 0.15, 0.6), k * 2.95, 1.5, 0, c, 0.02); for (const z of [-0.6, 0.6]) ball(0.09, new THREE.MeshStandardMaterial({color: k > 0 ? '#fff4c0' : '#e02820', emissive: k > 0 ? '#fff4c0' : '#e02820', emissiveIntensity: 0.9}), k * 2.97, 0.72, z, c); } if (k < 1) box(0.25, 1.5, 1.5, dk(), 3.05, 1.2, 0, c, 0.06); }
  g.userData.update = (t) => { train.position.x = run ? (((t * 7) % 70) + 70) % 70 - 35 : 0; if (run) train.visible = Math.abs(train.position.x) < len / 2 + 2; };
  return g;
}
export function hoarding(kind = 0) {
  const g = group(); for (const x of [-1.8, 1.8]) { box(0.55, 0.3, 0.55, concrete(), x, 0.15, 0, g, 0.04); strut([x, 0.2, 0], [x, 3.4, 0], 0.1, dk(), g); strut([x, 0.2, -0.9], [x, 2.8, 0], 0.05, dk(), g); box(0.3, 0.2, 0.3, concrete(), x, 0.1, -0.9, g, 0.03); }
  const A = [{bg: '#c0342c', l: ['ఇరానీ చాయ్', 'IRANI CHAI · ₹15']}, {bg: '#1f6a8a', l: ['బిర్యానీ మహల్', 'HOT BIRYANI HOUSE']}, {bg: '#6a3a8a', l: ['ముత్యాల నగలు', 'PEARL JEWELLERS']}][kind % 3];
  panel(5.0, 2.2, A.l, {bg: A.bg, fg: '#ffffff', edge: '#ffd23a', t: 0.12, frame: '#e8e0cc'}, g, 0, 4.1, 0.05);
  for (const x of [-1.5, 0, 1.5]) { strut([x, 5.18, 0.05], [x, 5.45, 0.55], 0.025, dk(), g); ball(0.09, new THREE.MeshStandardMaterial({color: '#ffe8b0', emissive: '#ffd070', emissiveIntensity: 0.8}), x, 5.42, 0.57, g); }
  for (let y = 3.0; y <= 5.0; y += 1.0) strut([-2.4, y, -0.05], [2.4, y, -0.05], 0.04, dk(), g); for (const x of [-1.8, 1.8]) strut([x, 3.2, 0], [x, 5.1, -0.02], 0.06, dk(), g);
  return g;
}
export function boundaryWall(len = 8) {
  const g = group(); box(len, 1.7, 0.25, mat('#e0c8a0', 0.95), 0, 0.85, 0, g, 0.03); box(len, 0.12, 0.36, mat('#a8503c', 0.85), 0, 1.76, 0, g, 0.025); for (let x = -len / 2; x <= len / 2 + 0.01; x += 2) { box(0.36, 1.95, 0.4, mat('#d4b890', 0.95), x, 0.975, 0, g, 0.04); box(0.46, 0.12, 0.5, mat('#a8503c', 0.85), x, 2.0, 0, g, 0.025); }
  const art = (kind) => canvasTex(512, 256, (c) => { c.fillStyle = ['#f8e0b0', '#c8e4f0', '#e0f0d0'][kind]; c.fillRect(0, 0, 512, 256); if (kind === 0) { c.fillStyle = '#d84a3a'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(40 + i * 72, 190 - (i % 2) * 40, 24, 0, 7); c.fill(); } c.fillStyle = '#17101a'; c.textAlign = 'center'; c.font = '700 52px BT2'; c.fillText('స్వచ్ఛ హైదరాబాద్', 256, 80); } else if (kind === 1) { c.fillStyle = '#3a80c0'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(60 + i * 100, 250, 70, Math.PI, 0); c.fill(); } c.fillStyle = '#17101a'; c.textAlign = 'center'; c.font = '700 52px BT2'; c.fillText('నీరే ప్రాణం', 256, 80); } else { for (let i = 0; i < 5; i++) { c.fillStyle = '#6a4a30'; c.fillRect(52 + i * 100, 150, 16, 80); c.fillStyle = ['#3a8a3a', '#55a040'][i % 2]; c.beginPath(); c.arc(60 + i * 100, 140, 45, 0, 7); c.fill(); } c.fillStyle = '#17101a'; c.textAlign = 'center'; c.font = '700 52px BT2'; c.fillText('చెట్లు నాటండి', 256, 70); } });
  let k = 0; for (let x = -len / 2 + 1; x < len / 2; x += 2, k++) for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(1.5, 0.85), new THREE.MeshStandardMaterial({map: art((k + (s > 0 ? 0 : 1)) % 3), roughness: 0.9}), x, 0.95, s * 0.129, g, false); if (s < 0) p.rotation.y = Math.PI; p.userData.mounted = true; }
  return g;
}
export function flagPole(h = 6) {
  const g = group(); box(1.3, 0.2, 1.3, concrete(), 0, 0.1, 0, g, 0.04); box(0.8, 0.2, 0.8, concrete(), 0, 0.3, 0, g, 0.04); cyl(0.035, 0.06, h, steel(), 0, 0.4 + h / 2, 0, g, 12); ball(0.08, mat('#d8a840', 0.3, 0.7), 0, h + 0.46, 0, g);
  const tx = canvasTex(300, 200, (c) => { c.fillStyle = '#ff9933'; c.fillRect(0, 0, 300, 67); c.fillStyle = '#ffffff'; c.fillRect(0, 67, 300, 66); c.fillStyle = '#138808'; c.fillRect(0, 133, 300, 67); c.strokeStyle = '#000080'; c.lineWidth = 3; c.beginPath(); c.arc(150, 100, 28, 0, 7); c.stroke(); c.lineWidth = 1.5; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.beginPath(); c.moveTo(150, 100); c.lineTo(150 + Math.cos(a) * 28, 100 + Math.sin(a) * 28); c.stroke(); } });
  const geo = new THREE.PlaneGeometry(1.8, 1.2, 24, 8), base = geo.attributes.position.array.slice(); const f = add(geo, new THREE.MeshStandardMaterial({map: tx, side: THREE.DoubleSide, roughness: 0.8}), 0.93, h - 0.25, 0, g); f.userData.mounted = true;
  g.userData.update = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + 0.9, k = x / 1.8; p.setZ(i, Math.sin(x * 3.6 - t * 5) * 0.16 * k); p.setY(i, base[i * 3 + 1] - k * k * 0.1 + Math.sin(x * 2.4 - t * 4) * 0.03 * k); } p.needsUpdate = true; geo.computeVertexNormals(); };
  g.userData.update(0); return g;
}
const air = (o) => { o.userData.air = true; return o; };
// a flock circling; spread in metres
export function birds(n = 12, spread = 6, y = 8, color = '#5a6070') {
  const g = group(); const body = mat(color, 0.8), wingM = mat(color, 0.8, 0, {side: THREE.DoubleSide}), beak = mat('#e8a030', 0.7);
  const wing = new THREE.Shape(); wing.moveTo(0.07, 0); wing.quadraticCurveTo(0.05, 0.2, -0.08, 0.3); wing.quadraticCurveTo(-0.06, 0.14, -0.07, 0); const wg = new THREE.ShapeGeometry(wing); wg.rotateX(Math.PI / 2);
  const flock = [...Array(n)].map((_, i) => { const b = group(0, y, 0, g); const bd = air(ball(0.07, body, 0, 0, 0, b)); bd.scale.set(1.8, 0.9, 0.9); air(ball(0.045, body, 0.13, 0.035, 0, b)); air(add(new THREE.ConeGeometry(0.016, 0.05, 6), beak, 0.19, 0.03, 0, b)).rotation.z = -Math.PI / 2; air(add(new THREE.ConeGeometry(0.05, 0.14, 4), body, -0.17, 0, 0, b)).rotation.z = Math.PI / 2;
    const wings = [-1, 1].map((s) => { const w = group(0, 0.02, s * 0.04, b); const m = air(add(wg, wingM, 0, 0, 0, w, false)); m.scale.z = s; return w; });
    return {b, wings, a: rr(i, 3) * 6.28, r: spread * (0.45 + rr(i, 5) * 0.55), h: (rr(i, 7) - 0.5) * 1.8, sp: 0.35 + rr(i, 9) * 0.15, f: 9 + rr(i, 11) * 4}; });
  g.userData.update = (t) => flock.forEach((o, i) => { const a = o.a + t * o.sp; o.b.position.set(Math.cos(a) * o.r, y + o.h + Math.sin(t * 1.3 + i) * 0.35, Math.sin(a) * o.r * 0.6); o.b.rotation.y = -Math.atan2(Math.cos(a) * o.r * 0.6, -Math.sin(a) * o.r); const fl = Math.sin(t * o.f + i) * 0.7; o.wings.forEach((w, k) => w.rotation.x = (k ? -1 : 1) * fl); });
  g.userData.update(0); return g;
}
export function kite(c1 = '#e83a5a', c2 = '#f4c030', y = 9, ph = 0) {
  const g = group(); const k = group(0, y, 0, g); const tri = (pts, c) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); geo.computeVertexNormals(); return air(add(geo, mat(c, 0.7, 0, {side: THREE.DoubleSide}), 0, 0, 0, k)); };
  tri([[0, 0.45, 0], [-0.36, 0, 0], [0, 0, 0]], c1); tri([[0, 0.45, 0], [0, 0, 0], [0.36, 0, 0]], c2); tri([[-0.36, 0, 0], [0, -0.45, 0], [0, 0, 0]], c2); tri([[0, 0, 0], [0, -0.45, 0], [0.36, 0, 0]], c1);
  air(strut([0, -0.45, 0.01], [0, 0.45, 0.01], 0.008, dk(), k)); const bow = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; bow.push([-Math.cos(a) * 0.36, Math.sin(a) * 0.2, 0.012]); } for (let i = 0; i < 8; i++) air(strut(bow[i], bow[i + 1], 0.006, dk(), k));
  const tail = [...Array(10)].map((_, i) => air(box(0.09, 0.05, 0.008, mat(i % 2 ? c1 : c2, 0.7), 0, 0, 0, k, 0.002)));
  const thread = [...Array(14)].map(() => air(cyl(0.004, 0.004, 1, mat('#f4f0e4', 0.8), 0, 0, 0, g, 5)));
  const V = THREE.Vector3, up = new V(0, 1, 0);
  g.userData.update = (t) => { k.position.set(Math.sin(t * 0.7 + ph) * 0.9, y + Math.sin(t * 1.1 + ph) * 0.45, Math.cos(t * 0.5 + ph) * 0.4); k.rotation.z = Math.sin(t * 1.4 + ph) * 0.3; tail.forEach((o, i) => { o.position.set(Math.sin(t * 5 - i * 0.7 + ph) * 0.05 * (i * 0.3 + 1), -0.52 - i * 0.12, 0); o.rotation.z = Math.sin(t * 5 - i * 0.7) * 0.6; });
    const a = k.position.clone(), b = new V(1.5, 0, 2.5); let prev = a; thread.forEach((s, i) => { const u = (i + 1) / thread.length, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * 1.1; const d = p.clone().sub(prev); s.position.copy(prev).addScaledVector(d, 0.5); s.scale.y = d.length(); s.quaternion.setFromUnitVectors(up, d.normalize()); prev = p; }); };
  g.userData.update(0); return g;
}
// painted sky with drifting clouds on a dome, and a ring of far rocks and roofs on the horizon
export function sky(r = 220) {
  const g = group(); const tx = canvasTex(2048, 1024, (c) => { const gr = c.createLinearGradient(0, 0, 0, 920); gr.addColorStop(0, '#3a80cc'); gr.addColorStop(0.6, '#74b4ea'); gr.addColorStop(0.88, '#a8d4f4'); gr.addColorStop(1, '#e8e8dc'); c.fillStyle = gr; c.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 38; i++) { const x = rr(i, 1) * 2048, y = 430 + rr(i, 2) * 390, s = 20 + rr(i, 3) * 46; for (const dx of [-2048, 0, 2048]) { for (let k = 0; k < 9; k++) { const px = x + dx + (rr(i, k + 10) - 0.5) * s * 4, py = y - rr(i, k + 30) * s * 0.7, rad = s * (0.45 + rr(i, k + 50) * 0.55); const cg = c.createRadialGradient(px, py - rad * 0.3, rad * 0.1, px, py, rad); cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(0.7, 'rgba(255,250,244,.75)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cg; c.beginPath(); c.arc(px, py, rad, 0, 7); c.fill(); } } } });
  const dome = add(new THREE.SphereGeometry(r, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), new THREE.MeshBasicMaterial({map: tx, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false}), 0, 0, 0, g, false); dome.userData.air = true;
  const far = [mat('#7c8ea8', 1), mat('#9aa0b4', 1), mat('#6e8c88', 1)];
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2 + rr(i, 1) * 0.05, d = r * 0.78; const m = far[i % 3]; if (i % 3 === 0) { const o = add(new THREE.IcosahedronGeometry(6 + rr(i, 2) * 8, 1), m, Math.cos(a) * d, 0, Math.sin(a) * d, g, false); o.scale.y = 0.6 + rr(i, 4) * 0.5; o.userData.air = true; } else { const h = 4 + rr(i, 3) * 11, o = box(4 + rr(i, 5) * 6, h, 4, m, Math.cos(a) * d * 0.97, h / 2, Math.sin(a) * d * 0.97, g, 0, false); o.rotation.y = -a + Math.PI / 2; o.userData.air = true; if (i % 4 === 1) { const dm = ball(1.6, m, Math.cos(a) * d * 0.97, h, Math.sin(a) * d * 0.97, g, false); dm.userData.air = true; } } }
  g.userData.update = (t) => { dome.rotation.y = t * 0.006; };
  return g;
}
