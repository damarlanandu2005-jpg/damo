/* ===== OBJECT ROUNDS: cars, bikes, autos, trees, grass, stones — detailed versions ===== */
const plateTex = (txt) => canvasTex(128, 40, (c) => { c.fillStyle = '#f4f0e0'; c.fillRect(0, 0, 128, 40); c.strokeStyle = '#17101a'; c.lineWidth = 3; c.strokeRect(2, 2, 124, 36); c.fillStyle = '#17101a'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 64, 21); });
const plate = (txt, x, y, z, ry, p, w = 0.42) => { const o = add(new THREE.PlaneGeometry(w, w * 0.31), mat('#ffffff', 0.6, 0, {map: plateTex(txt)}), x, y, z, p, false); o.rotation.y = ry; return o; };
const GLASS = () => mat('#2a3a50', 0.15, 0.4);
function wheelD(p, x, y, z, r, rim = '#b8bcc4') {   // tyre, rim, hub, spokes
  cylZ(r, r * 0.55, mc('#17101a', 0.9), x, y, z, p, 18); const s = z >= 0 ? 1 : -1; cylZ(r * 0.62, r * 0.57, mc(rim, 0.3, 0.7), x, y, z, p, 16); cylZ(r * 0.2, r * 0.6, mc('#6a6e78', 0.4, 0.6), x, y, z, p, 8);
}
function carModel(g, x, z, ry, type, col) {
  const dims = {hatch: [3.8, 0.8, 1.7, 1.72, 2.0], sedan: [4.4, 0.85, 1.8, 1.78, 2.2], suv: [4.5, 1.05, 1.9, 2.1, 2.6], van: [4.2, 1.25, 1.8, 2.3, 3.2]}[type];
  const [L, H, W, T, cabL] = dims, c = group(x, 0, z, g); c.rotation.y = ry; const body = mc(col, 0.35, 0.25), tr = mc('#1a1a20', 0.8);
  box(L, H, W, body, 0, 0.35 + H / 2, 0, c, 0.22); box(L + 0.1, 0.18, W + 0.08, tr, 0, 0.5, 0, c, 0.05, false);                      // body + bumper line
  const cabX = type === 'van' ? 0.15 : -0.25 - (type === 'sedan' ? 0.15 : 0), ch = T - 0.35 - H, cy = 0.35 + H + ch / 2, gl = mat('#8ab0d0', 0.1, 0.2, {transparent: true, opacity: 0.35, depthWrite: false});
  box(cabL - 0.1, 0.08, W - 0.2, body, cabX, T - 0.04, 0, c, 0.04);                                                                                  // roof
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.09, ch, 0.09, body, cabX + sx * (cabL / 2 - 0.06), cy, sz * (W / 2 - 0.1), c, 0.02, false);   // 4 pillars
  box(cabL - 0.1, 0.06, W - 0.2, mc('#2a2a30', 0.9), cabX, 0.35 + H - 0.02, 0, c, 0.02, false);                                              // dashboard floor
  for (const sg of [-1, 1]) { box(cabL - 0.2, ch - 0.1, 0.03, gl, cabX, cy, sg * (W / 2 - 0.1), c, 0.005, false);
    box(0.03, H * 0.75, 0.03, tr, cabX + 0.1, 0.35 + H / 2 + 0.05, sg * (W / 2 + 0.005), c, 0.003, false); box(0.28, 0.04, 0.04, mc('#b8bcc4', 0.3, 0.7), cabX + 0.4, 0.35 + H * 0.7, sg * (W / 2 + 0.03), c, 0.01, false);
    box(0.22, 0.14, 0.2, body, cabX + cabL / 2 - 0.1, 0.35 + H + 0.08, sg * (W / 2 + 0.1), c, 0.04, false);
    for (const wx of [-L * 0.32, L * 0.32]) { wheelD(c, wx, 0.36, sg * (W / 2 - 0.05), 0.36); box(0.9, 0.06, 0.05, tr, wx, 0.76, sg * (W / 2 + 0.01), c, 0.01, false); }
    box(0.34, 0.2, 0.06, emis('#fff6c8'), L / 2 - 0.05, 0.35 + H * 0.7, sg * (W / 2 - 0.28), c, 0.03, false); box(0.1, 0.18, 0.5, emis('#c82a22'), -L / 2 - 0.02, 0.35 + H * 0.7, sg * (W / 2 - 0.3), c, 0.02, false); }
  box(0.04, ch - 0.1, W - 0.2, gl, cabX + cabL / 2 - 0.02, cy, 0, c, 0.01, false); box(0.04, ch - 0.1, W - 0.2, gl, cabX - cabL / 2 + 0.02, cy, 0, c, 0.01, false);
  for (const sz of [-1, 1]) { box(0.5, 0.12, 0.5, mc('#3a3a42', 0.9), cabX + 0.2, 0.35 + H + 0.05, sz * 0.4, c, 0.04, false); box(0.1, 0.32, 0.5, mc('#3a3a42', 0.9), cabX - 0.15, 0.35 + H + 0.2, sz * 0.4, c, 0.04, false); }   // seats
  cylZ(0.17, 0.05, mc('#17101a', 0.6), cabX + 0.55, 0.35 + H + 0.35, 0.4, c, 14);                                                                // steering wheel
  box(0.05, 0.22, 0.9, mc('#2a2a30', 0.5), L / 2 + 0.02, 0.58, 0, c, 0.03, false); plate('TS 09 AB ' + (1000 + Math.floor(x * 7) % 9000), L / 2 + 0.06, 0.55, 0, Math.PI / 2, c); plate('TS 09 AB ' + (1000 + Math.floor(z * 5) % 9000), -L / 2 - 0.04, 0.58, 0, -Math.PI / 2, c);
  if (type === 'suv' || type === 'van') box(cabL - 0.4, 0.05, 0.05, mc('#b8bcc4', 0.4, 0.6), cabX, T + 0.05, W / 2 - 0.35, c, 0.01, false), box(cabL - 0.4, 0.05, 0.05, mc('#b8bcc4', 0.4, 0.6), cabX, T + 0.05, -W / 2 + 0.35, c, 0.01, false);   // roof rails
  human(c, cabX + 0.1, 0.35 + H - 0.3, 0.4, {kind: 'man', id: Math.floor(x) + 3, pose: 'sit', seatY: 0.4, scale: 0.4, item: 'none'});
  if (type !== 'hatch') human(c, cabX + 0.1, 0.35 + H - 0.3, -0.4, {kind: ['woman', 'kid', 'man'][Math.abs(Math.floor(z)) % 3], id: Math.floor(z) + 11, pose: 'sit', seatY: 0.4, scale: 0.38, item: 'none'});
  return c;
}
function bikeModel(g, x, z, ry, col, scooter) {
  const b = group(x, 0, z, g); b.rotation.y = ry; const body = mc(col, 0.4, 0.2), dk = mc('#1a1a20', 0.7), ch = mc('#b8bcc4', 0.3, 0.8);
  for (const wx of [-0.62, 0.62]) { wheelD(b, wx, 0.31, 0, 0.31, '#9a9ea8'); box(0.62, 0.05, 0.14, body, wx, 0.72, 0, b, 0.02, false); }   // wheels + mudguards
  box(1.0, 0.18, 0.2, body, 0, 0.58, 0, b, 0.06); box(0.34, 0.34, 0.26, scooter ? body : mc('#c8c8d0', 0.4, 0.5), 0.0, 0.5, 0, b, 0.08);          // frame + engine/tank
  const tk = box(0.55, 0.28, 0.3, body, 0.14, 0.9, 0, b, 0.1); const sd = box(0.5, 0.1, 0.24, dk, -0.28, 0.88, 0, b, 0.04);                       // tank + seat
  const fk = box(0.06, 0.65, 0.06, ch, 0.58, 0.62, 0, b, 0.01, false); fk.rotation.z = -0.22; box(0.08, 0.06, 0.8, ch, 0.52, 0.98, 0, b, 0.015, false);   // fork + handlebar
  box(0.24, 0.2, 0.22, mc('#e8e8e0', 0.5), 0.62, 0.98, 0, b, 0.08, false); ball(0.1, emis('#fff6c8'), 0.74, 0.97, 0, b, false); box(0.18, 0.1, 0.1, mc('#17101a'), 0.5, 1.02, 0, b, 0.03, false);   // headlamp + cluster
  for (const sg of [-1, 1]) { box(0.06, 0.14, 0.04, mc('#b8bcc4', 0.3, 0.8), 0.52, 1.08, sg * 0.34, b, 0.01, false); box(0.1, 0.1, 0.04, emis('#ffb02a'), 0.7, 0.95, sg * 0.13, b, 0.01, false); }   // mirrors + blinkers
  cylX(0.05, 0.7, ch, -0.5, 0.4, -0.2, b, 8); box(0.1, 0.1, 0.1, emis('#c82a22'), -0.78, 0.82, 0, b, 0.02, false); plate('TS 08 KC ' + (1000 + Math.floor(x * 11) % 9000), -0.85, 0.62, 0, -Math.PI / 2, b, 0.3);   // exhaust, tail light, plate
  const rider = human(b, -0.15, 0.25, 0, {kind: ['man', 'woman', 'man'][Math.abs(Math.floor(x)) % 3], id: Math.floor(x) + 9, pose: 'sit', seatY: 0.62, scale: 0.7}); return b;
}
function autoModel(g, x, z, ry) {   // three-wheeler: green-black body, hood, rear tank, canopy, bench seat, driver
  const a = group(x, 0, z, g); a.rotation.y = ry; const Y = '#f2c230', K = '#17101a', G = '#2a7a4a';
  box(1.6, 0.14, 1.2, mc(K, 0.7), -0.15, 0.4, 0, a, 0.04); box(1.6, 0.65, 1.2, mc(G, 0.45), -0.2, 0.75, 0, a, 0.16);                                // floor + lower body (green)
  box(1.0, 0.18, 1.16, mc(Y, 0.4), -0.4, 1.12, 0, a, 0.05); box(0.4, 0.34, 1.16, mc(K, 0.6), -0.98, 1.2, 0, a, 0.1);                              // yellow belt + rear hood
  box(1.5, 0.07, 1.3, mc(K, 0.6), -0.3, 2.1, 0, a, 0.03); box(0.6, 0.07, 1.3, mc(K, 0.6), 0.25, 2.18, 0, a, 0.03);                                 // canopy
  for (const sg of [-1, 1]) { box(0.05, 1.0, 0.05, mc(K, 0.6), 0.45, 1.6, sg * 0.58, a, 0.01, false); box(0.05, 0.95, 0.05, mc(K, 0.6), -1.0, 1.6, sg * 0.58, a, 0.01, false); box(1.4, 0.7, 0.03, mc('#2a3a50', 0.3), -0.3, 1.65, sg * 0.6, a, 0.01, false).visible = false; }
  box(0.04, 0.8, 1.1, mc('#a8c8e0', 0.2, 0.3), 0.55, 1.6, 0, a, 0.01, false);                                                                      // windscreen
  box(0.75, 0.7, 0.9, mc(Y, 0.4), 0.9, 0.7, 0, a, 0.2); box(0.12, 0.08, 0.6, mc('#b8bcc4', 0.3, 0.7), 1.28, 0.55, 0, a, 0.02, false);              // front fender + bumper
  ball(0.13, emis('#fff6c8'), 1.28, 0.9, 0, a, false); box(0.06, 0.8, 0.06, mc('#b8bcc4', 0.3, 0.7), 0.5, 1.1, 0.0, a, 0.01, false);              // headlamp, steering stalk
  const hb = box(0.06, 0.06, 0.7, mc('#b8bcc4', 0.3, 0.7), 0.5, 1.5, 0, a, 0.01, false);
  for (const [dx, dz] of [[-0.85, -0.65], [-0.85, 0.65]]) wheelD(a, dx, 0.3, dz, 0.3); wheelD(a, 1.05, 0.3, 0, 0.3);
  box(0.1, 0.1, 0.5, emis('#c82a22'), -1.22, 0.9, 0, a, 0.02, false); plate('TS 09 UA ' + (1000 + Math.floor(x * 3) % 9000), -1.23, 0.62, 0, -Math.PI / 2, a, 0.4);
  signBoard(a, 'ఆటో', -0.3, 1.98, 0.66, 0.8, 0.22, '#f2c230', '#17101a', 0, 14); signBoard(a, 'AUTO', -0.3, 1.98, -0.66, 0.8, 0.22, '#f2c230', '#17101a', Math.PI, 14);
  human(a, 0.45, 0.4, 0, {kind: 'khaki', id: 7, pose: 'sit', seatY: 0.75, scale: 0.7}); human(a, -0.45, 0.4, 0.2, {kind: 'woman', id: 3, pose: 'sit', seatY: 0.75, scale: 0.7}); return a;
}
function treeModel(g, x, z, kind, s = 1, k = 0) {   // 0 neem (round, layered), 1 coconut palm, 2 banyan (wide), 3 gulmohar (red flowers), 4 tamarind (tall dense)
  const t = group(x, 0, z, g); t.scale.setScalar(s); const br = mc('#6a4a2a', 0.95), lf = (c) => mc(c, 0.9);
  if (kind === 1) { const lean = rr(k, 1) * 0.3 - 0.15; const tr = cyl(0.2, 0.32, 8, br, 0, 4, 0, t, 8); tr.rotation.z = lean; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const fr = box(0.7, 0.05, 3.4, lf(i % 2 ? '#3a8a3a' : '#2f7a34'), Math.cos(a) * 1.5 - lean * 4, 8.0, Math.sin(a) * 1.5, t, 0.02, false); fr.rotation.y = -a + Math.PI / 2; fr.rotation.x = 0.45; fr.rotation.order = 'YXZ'; } for (let i = 0; i < 3; i++) ball(0.28, mc('#a8782a', 0.8), Math.cos(i * 2.1) * 0.35 - lean * 4, 7.6, Math.sin(i * 2.1) * 0.35, t, false); }
  else if (kind === 2) { cyl(0.9, 1.3, 5, br, 0, 2.5, 0, t, 12); for (const a of [0, 1, 2, 3, 4]) { const an = a * 1.26; cyl(0.1, 0.1, 4, br, Math.cos(an) * 3.6, 2, Math.sin(an) * 3.6, t, 6); } for (let i = 0; i < 7; i++) ball(3.2 + (i % 3) * 0.5, lf(['#2f7a34', '#3a8a3a', '#28702e'][i % 3]), Math.cos(i * 0.9) * 3.4, 6.5 + (i % 2) * 0.8, Math.sin(i * 0.9) * 3.4, t); ball(3.5, lf('#2f7a34'), 0, 7.6, 0, t); }
  else if (kind === 4) { cyl(0.35, 0.55, 5, br, 0, 2.5, 0, t, 8); for (let i = 0; i < 6; i++) ball(1.7 - i * 0.12, lf(['#3a7a30', '#2f6a2c'][i % 2]), Math.cos(i * 1.5) * 0.6, 5 + i * 0.9, Math.sin(i * 1.5) * 0.6, t); }
  else { const fl = kind === 3; cyl(0.28, 0.45, 4.2, br, 0, 2.1, 0, t, 8); for (const a of [0.8, 2.6, 4.4]) { const b = cyl(0.12, 0.18, 2, br, Math.cos(a) * 0.7, 4.6, Math.sin(a) * 0.7, t, 6); b.rotation.z = Math.cos(a) * 0.5; b.rotation.x = -Math.sin(a) * 0.5; }
    for (let i = 0; i < 8; i++) ball(1.5 + rr(i, k) * 0.6, lf(fl ? (i % 3 ? '#4a8a38' : '#d8402a') : ['#3a8a3a', '#2f7a34', '#47963f'][i % 3]), Math.cos(i * 0.8) * 1.5, 5.2 + (i % 3) * 0.8, Math.sin(i * 0.8) * 1.5, t); if (fl) for (let i = 0; i < 10; i++) ball(0.35, lf('#e0402a'), Math.cos(i * 0.63) * 2.4, 5.6 + rr(i, 5) * 2, Math.sin(i * 0.63) * 2.4, t, false); }
  return t;
}
function grassPatch(g, x, z, r, n = 40, k = 0) {   // clumps of blades, tufts and small flowers on a soft darker ground patch
  const gp = add(new THREE.CircleGeometry(r, 18), mat('#5a9a48', 0.95), x, 0.025, z, g, false); gp.rotation.x = -Math.PI / 2; const bl = [];
  for (let i = 0; i < n; i++) { const a = rr(i, k) * 6.28, d = Math.sqrt(rr(i, k + 1)) * r; const h = 0.25 + rr(i, k + 2) * 0.3; for (let j = 0; j < 3; j++) { const b = box(0.04, h, 0.03, mc(['#4a9a3a', '#6ab048', '#3a8a34'][(i + j) % 3], 0.9), x + Math.cos(a) * d + j * 0.05, h / 2, z + Math.sin(a) * d, g, 0.005, false); b.rotation.z = (rr(i + j, 3) - 0.5) * 0.5; b.rotation.y = rr(i, j) * 3; } }
  for (let i = 0; i < Math.floor(n / 6); i++) { const a = rr(i, k + 7) * 6.28, d = Math.sqrt(rr(i, k + 8)) * r; ball(0.07, mc(['#f0e050', '#f0f0f0', '#e07090'][i % 3], 0.7), x + Math.cos(a) * d, 0.3, z + Math.sin(a) * d, g, false); }
}
function stones(g, x, z, n, k = 0, sc = 1) {   // rocks: irregular boulders, flat slabs, pebbles
  for (let i = 0; i < n; i++) { const a = rr(i, k) * 6.28, d = rr(i, k + 1) * 2.2 * sc, s = (0.15 + rr(i, k + 2) * 0.45) * sc, col = ['#8a867c', '#7a766e', '#9a968c', '#6a6862'][i % 4];
    const geo = new THREE.IcosahedronGeometry(s, 1); const p = geo.attributes.position; for (let v = 0; v < p.count; v++) { const f = 0.88 + rr(Math.round(p.getX(v) * 7 + p.getY(v) * 13 + p.getZ(v) * 5) + i * 31, k + 5) * 0.24; p.setXYZ(v, p.getX(v) * f * (1.2 - (i % 3) * 0.15), p.getY(v) * f * 0.7, p.getZ(v) * f); } geo.computeVertexNormals();
    const o = add(geo, mat(col, 0.98), x + Math.cos(a) * d, s * 0.45, z + Math.sin(a) * d, g); o.rotation.y = rr(i, k + 3) * 6; if (i % 4 === 0) { const sl = box(s * 2.4, s * 0.3, s * 1.7, mc(col, 0.98), x + Math.cos(a + 1) * d * 0.7, s * 0.15, z + Math.sin(a + 1) * d * 0.7, g, 0.04); sl.rotation.y = rr(i, k + 6) * 3; } }
  for (let i = 0; i < n * 2; i++) { const a = rr(i, k + 9) * 6.28, d = rr(i, k + 10) * 3 * sc; ball(0.05 + rr(i, 4) * 0.05, mc('#a8a498', 0.98), x + Math.cos(a) * d, 0.05, z + Math.sin(a) * d, g, false); }
}
function objectLab(g, x, z) {   // test bench: one of each object, in a row, for close-up checks
  const f = add(new THREE.PlaneGeometry(80, 40), mat('#7a8a70', 0.95), x, 0.01, z, g, false); f.rotation.x = -Math.PI / 2;
  [['hatch', '#c8342c'], ['sedan', '#e8e4dc'], ['suv', '#2a5ac8'], ['van', '#f0f0f0']].forEach(([t, c], i) => carModel(g, x - 30 + i * 6, z - 12, 0.5, t, c));
  [['#c8342c', 0], ['#2a5ac8', 1], ['#17101a', 0]].forEach(([c, s], i) => bikeModel(g, x - 4 + i * 3, z - 12, 0.4, c, s)); autoModel(g, x + 8, z - 12, 0.4); autoModel(g, x + 12, z - 12, -0.6);
  [0, 1, 2, 3, 4].forEach((k, i) => treeModel(g, x - 30 + i * 12, z + 4, k, 1, i)); grassPatch(g, x - 26, z - 2, 3.5, 60, 1); grassPatch(g, x - 14, z - 2, 3.5, 60, 2); stones(g, x + 2, z - 3, 8, 1); stones(g, x + 12, z - 3, 6, 4, 1.4);
}
function propLab(g, x, z) {   // showroom of station + street props on a platform-height slab, spaced 8 apart
  const f = box(140, PT, 30, mc('#b8b4aa', 0.95), x + 56, PT / 2, z, g, 0.02, false);
  bench(g, x, z, 0); bench(g, x + 6, z, Math.PI); chaiStall(g, x + 14, z); ticketCounter(g, x + 24, z); trolley(g, x + 32, z); waterPoint(g, x + 40, z, 1); signal(g, x + 48, z);
  liveBoard(g, x + 56, 3.2, z, 0); clockFace(g, x + 64, 3.6, z, 0); waterBooth(g, x + 72, z); toiletBlock(g, x + 82, z); waitingRoom(g, x + 94, z); parcelOffice(g, x + 106, z);
  trafficSignal(g, x + 116, z, 'green', 0); streetLight(g, x + 122, z, 1); vendorCart(g, x + 128, z, 2); signalHead(g, x + 134, z, 'yellow', 1);
}
