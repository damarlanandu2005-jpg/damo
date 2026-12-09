/* ===== CITY LIFE: bus shelters, police booth, signs, cones, kiosks, post box, animals, birds, bunting, kites, road paint ===== */
function busShelter(g, x, z, ry = 0) {
  const s = group(x, 0, z, g); s.rotation.y = ry; const st = mc('#6c7078', 0.5, 0.6);
  box(4.2, 0.12, 1.8, mc('#2a6aa8', 0.6), 0, 2.7, 0, s, 0.03); box(4.0, 0.06, 1.7, mc('#c9ccd2', 0.5, 0.3), 0, 2.78, 0, s, 0.02, false);
  for (const sx of [-1.9, 1.9]) box(0.1, 2.7, 0.1, st, sx, 1.35, 0.8, s, 0.01, false); box(3.8, 1.9, 0.05, new THREE.MeshStandardMaterial({color: '#9ac8e8', transparent: true, opacity: 0.3, roughness: 0.2}), 0, 1.5, 0.82, s, 0.01, false);
  for (const sx of [-1.9, 1.9]) box(0.1, 2.7, 0.1, st, sx, 1.35, -0.8, s, 0.01, false); box(3.8, 0.9, 0.06, mc('#f4f0e4'), 0, 1.45, -0.84, s, 0.02, false);
  signBoard(s, 'BUS STOP · బస్ స్టాప్\n5K  8A  218  9X', 0, 2.2, -0.88, 3.2, 0.7, '#1f4f9c', '#fff', Math.PI, 20); signBoard(s, 'ADVERT · ప్రకటన\nFRESH JUICE', 0, 1.2, -0.88, 3.2, 0.7, '#e8302a', '#fff', Math.PI, 20);
  box(2.6, 0.08, 0.45, mc('#5a3a22'), 0, 0.5, -0.4, s, 0.02); for (const sx of [-1.1, 1.1]) box(0.08, 0.5, 0.4, st, sx, 0.25, -0.4, s, 0.01, false);
  human(s, -0.6, 0, -0.2, {kind: 'woman', id: x + 3, pose: 'sit', seatY: 0.5, item: 'phone'}); human(s, 0.4, 0, -0.2, {kind: 'man', id: x + 8, pose: 'sit', seatY: 0.5, item: 'newspaper'}); human(s, 1.6, 0, 0.5, {kind: 'kid', id: x + 4, pose: 'wave', item: 'none'});
  cyl(0.06, 0.06, 4, st, 2.4, 2, 0.9, s, 6); box(0.6, 0.6, 0.05, mc('#2a6aa8'), 2.4, 3.8, 0.9, s, 0.02, false); bin(s, -2.3, 0, -0.5);
}
function policeBooth(g, x, z) {
  const p = group(x, 0, z, g); box(2.4, 2.6, 2.4, mc('#f0f0f4', 0.7), 0, 1.3, 0, p, 0.06); box(2.8, 0.2, 2.8, mc('#2a5ac8'), 0, 2.7, 0, p, 0.04); box(2.5, 0.5, 2.5, mc('#2a5ac8', 0.7), 0, 0.25, 0, p, 0.03, false);
  box(1.6, 1.1, 0.05, mc('#7aa0c0', 0.2, 0.3), 0, 1.7, 1.22, p, 0.01, false); box(0.9, 1.9, 0.05, mc('#3a2a20'), -0.2, 1.0, -1.22, p, 0.02, false); signBoard(p, 'TRAFFIC POLICE\nట్రాఫిక్ పోలీస్', 0, 2.2, 1.25, 2.2, 0.55, '#2a5ac8', '#fff', 0, 14); ball(0.14, new THREE.MeshBasicMaterial({color: '#ff3a2a', toneMapped: false}), 0, 3.0, 0, p, false);
  human(p, 1.7, 0, 1.5, {kind: 'khaki', id: x, pose: 'point', item: 'none'}); human(p, -1.7, 0, 1.2, {kind: 'khaki', id: x + 1, pose: 'stand', item: 'cane'});
  for (let i = 0; i < 6; i++) { cyl(0.04, 0.3, 0.7, mc('#ff7a1a', 0.6), -2 + i * 0.9, 0.35, 3.5, p, 10); cyl(0.2, 0.2, 0.1, mc('#f4f0e4'), -2 + i * 0.9, 0.5, 3.5, p, 10); }
}
function roadSign(g, x, z, kind) {
  const p = group(x, 0, z, g); cyl(0.05, 0.05, 3, mc('#6c7078', 0.5, 0.6), 0, 1.5, 0, p, 6);
  if (kind === 0) { cyl(0.45, 0.45, 0.04, mc('#f4f0e4'), 0, 3.0, 0, p, 20).rotation.x = Math.PI / 2; const rg = add(new THREE.TorusGeometry(0.43, 0.06, 6, 20), mc('#c8342c', 0.6), 0, 3.0, 0.03, p, false); signBoard(p, '40', 0, 3.0, 0.06, 0.5, 0.35, '#f4f0e4', '#17101a', 0, 30); }
  else if (kind === 1) { signBoard(p, 'NO PARKING\nపార్కింగ్ నిషిద్ధం', 0, 2.9, 0.06, 1.2, 0.6, '#2a5ac8', '#fff', 0, 14); }
  else if (kind === 2) { signBoard(p, 'SECUNDERABAD 2 KM\nసికింద్రాబాద్', 0, 2.8, 0.06, 1.8, 0.7, '#1f9a4a', '#fff', 0, 14); box(2.0, 0.9, 0.06, mc('#1f9a4a'), 0, 2.8, 0, p, 0.03, false); }
  else { const tri = box(0.9, 0.9, 0.05, mc('#e8c82a', 0.6), 0, 2.9, 0, p, 0.03, false); tri.rotation.z = Math.PI / 4; signBoard(p, '!', 0, 2.9, 0.06, 0.3, 0.4, '#e8c82a', '#17101a', 0, 30); }
}
function kiosk(g, x, z, ry, kind) {
  const k = group(x, 0, z, g); k.rotation.y = ry; const cols = ['#c8342c', '#2a9a5a', '#e0a030'];
  box(2.4, 2.2, 1.6, mc(cols[kind % 3], 0.7), 0, 1.1, 0, k, 0.05); box(2.8, 0.15, 2.2, mc('#f4f0e4', 0.6), 0, 2.3, 0, k, 0.03); box(2.2, 0.9, 0.06, mc('#17202c', 0.3), 0, 1.4, 0.82, k, 0.02, false); box(2.4, 0.1, 0.5, mc('#d8a85a'), 0, 0.95, 0.95, k, 0.02, false);
  signBoard(k, ['NEWS PAPERS\nపత్రికలు', 'PAN SHOP\nపాన్ షాప్', 'SIM · RECHARGE\nరీచార్జ్'][kind % 3], 0, 2.05, 0.85, 2.0, 0.6, '#f4f0e4', '#7a1a14', 0, 16);
  for (let i = 0; i < 8; i++) box(0.3, 0.42, 0.02, mc(['#e8302a', '#2a5ac8', '#f0c030', '#2a9a5a'][i % 4], 0.6), -1 + i * 0.28, 1.4, 0.86, k, 0.005, false);   // hanging magazines
  human(k, 0.3, 0, 1.4, {kind: 'man', id: x, pose: 'stand', item: 'cup'}); human(k, -1.4, 0, 1.2, {kind: 'woman', id: x + 4, pose: 'read', item: 'newspaper'});
}
function postBox(g, x, z) { cyl(0.28, 0.28, 1.3, mc('#c8342c', 0.5), x, 0.65, z, g, 14); ball(0.28, mc('#c8342c', 0.5), x, 1.3, z, g, false).scale.y = 0.6; box(0.3, 0.05, 0.02, mc('#17101a'), x, 1.1, z + 0.28, g, 0.005, false); signBoard(g, 'POST', x, 0.8, z + 0.29, 0.4, 0.15, '#f4f0e4', '#c8342c', 0, 10); }
function cow(g, x, z, ry, col, lying) {
  const c = group(x, 0, z, g); c.rotation.y = ry; const b = mc(col, 0.9), dk = mc('#3a2a20', 0.9), h = lying ? 0.55 : 0.95;
  box(1.8, 0.8, 0.8, b, 0, h, 0, c, 0.3); ball(0.55, b, 0.7, h + 0.45, 0, c, false).scale.set(1, 0.7, 1);   // body + hump
  box(0.5, 0.45, 0.5, b, 1.05, h + 0.25, 0, c, 0.15); box(0.28, 0.25, 0.4, mc('#d8c0b0', 0.8), 1.35, h + 0.1, 0, c, 0.1); for (const sz of [-1, 1]) { cyl(0.025, 0.04, 0.3, mc('#e8e0d0', 0.6), 1.05, h + 0.6, sz * 0.2, c, 6).rotation.z = sz * 0.5; box(0.12, 0.2, 0.05, b, 0.9, h + 0.38, sz * 0.3, c, 0.03, false); }
  box(0.55, 0.5, 0.35, b, 0.75, h - 0.25, 0, c, 0.1); // dewlap
  if (!lying) for (const [lx, lz] of [[-0.6, -0.28], [-0.6, 0.28], [0.65, -0.28], [0.65, 0.28]]) cyl(0.07, 0.06, h - 0.1, dk, lx, (h - 0.1) / 2, lz, c, 6); else for (const [lx, lz] of [[-0.5, -0.4], [0.7, -0.4]]) box(0.5, 0.12, 0.14, dk, lx, 0.08, lz, c, 0.02, false);
  cyl(0.025, 0.02, 0.8, dk, -0.95, h - 0.1, 0, c, 5).rotation.z = 0.2; ball(0.07, dk, -1.0, h - 0.5, 0, c, false); ball(0.05, new THREE.MeshBasicMaterial({color: '#17101a'}), 1.3, h + 0.35, 0.18, c, false); ball(0.05, new THREE.MeshBasicMaterial({color: '#17101a'}), 1.3, h + 0.35, -0.18, c, false);
  box(0.5, 0.12, 0.5, mc('#e8a82a', 0.6), 0.2, h + 0.4, 0, c, 0.04, false); // marigold garland on the back
}
function dog(g, x, z, ry, col) {
  const d = group(x, 0, z, g); d.rotation.y = ry; const b = mc(col, 0.9);
  box(0.7, 0.28, 0.25, b, 0, 0.4, 0, d, 0.1); box(0.28, 0.24, 0.22, b, 0.42, 0.55, 0, d, 0.08); box(0.14, 0.12, 0.16, mc('#2a1c22'), 0.6, 0.5, 0, d, 0.05, false); for (const sz of [-1, 1]) box(0.08, 0.14, 0.04, mc('#3a2a20'), 0.4, 0.7, sz * 0.1, d, 0.02, false);
  for (const [lx, lz] of [[-0.25, -0.08], [-0.25, 0.08], [0.25, -0.08], [0.25, 0.08]]) cyl(0.03, 0.025, 0.3, b, lx, 0.15, lz, d, 5); const t = cyl(0.025, 0.015, 0.35, b, -0.45, 0.55, 0, d, 5); t.rotation.z = 0.8;
}
function bird(g, x, y, z, ry, col = '#17101a') { const b = group(x, y, z, g); b.rotation.y = ry; ball(0.1, mc(col, 0.8), 0, 0, 0, b, false).scale.set(1.5, 0.9, 0.9); ball(0.06, mc(col, 0.8), 0.15, 0.05, 0, b, false); box(0.07, 0.02, 0.02, mc('#e0a030'), 0.22, 0.04, 0, b, 0.005, false); box(0.14, 0.02, 0.05, mc(col, 0.8), -0.18, 0, 0, b, 0.005, false); }
function bunting(g, x0, x1, y, z, n) {   // a string of triangular festival flags
  const cols = ['#e8302a', '#f0c030', '#2a9a5a', '#2a5ac8', '#f08a2a', '#e8e8e4']; box(x1 - x0, 0.02, 0.02, mc('#6a5a46'), (x0 + x1) / 2, y, z, g, 0.002, false);
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; const f = box(0.9, 0.9, 0.02, mc(cols[i % 6], 0.7), x, y - 0.5, z, g, 0.005, false); f.rotation.z = Math.PI / 4; f.scale.set(1, 0.7, 1); }
}
function kite(g, x, y, z, col, ry) { const k = group(x, y, z, g); k.rotation.y = ry; k.scale.setScalar(2.4); const d = box(1.2, 1.2, 0.03, mc(col, 0.7), 0, 0, 0, k, 0.005, false); d.rotation.z = Math.PI / 4; box(0.04, 1.7, 0.04, mc('#d8c8a0'), 0, 0, 0.02, k, 0.003, false); box(1.7, 0.04, 0.04, mc('#d8c8a0'), 0, 0.1, 0.02, k, 0.003, false); for (let i = 0; i < 5; i++) box(0.25, 0.12, 0.02, mc(['#f4f0e4', col][i % 2], 0.7), -0.1 - i * 0.28, -1.0 - i * 0.12, 0, k, 0.003, false).rotation.z = 0.3; }
function roadPaint(g, x0, x1, z0, z1) {   // lane arrows, stop lines, speed breakers, manholes
  for (let x = x0 + 8; x < x1; x += 40) { box(2.2, 0.025, 0.2, mc('#f2eee4'), x, 0.04, z0 + 1.0, g, 0.002, false); box(0.2, 0.025, 1.0, mc('#f2eee4'), x - 0.5, 0.04, z0 + 0.6, g, 0.002, false); }
  for (const x of [-30, 30]) for (let k = 0; k < 6; k++) box(0.7, 0.07, z1 - z0 - 0.6, mc(k % 2 ? '#f2eee4' : '#17101a', 0.7), x + k * 0.7, 0.05, (z0 + z1) / 2, g, 0.01, false);   // speed breakers
  for (let x = x0 + 12; x < x1; x += 34) { cyl(0.4, 0.4, 0.03, mc('#3a3a42', 0.5, 0.6), x, 0.05, z0 + 3.0 + (x % 3), g, 14); }
}
function ext5(g) {
  busShelter(g, -48, 33.2, Math.PI); busShelter(g, 36, 33.2, Math.PI); busShelter(g, -30, 54.6, 0); busShelter(g, 56, 54.6, 0);
  policeBooth(g, -58, 41); policeBooth(g, 24, 41);
  for (const [x, z, k] of [[-72, 34, 0], [-12, 34, 1], [8, 34, 2], [50, 34, 3], [-66, 54, 1], [0, 54, 0], [40, 54, 2], [70, 54, 3], [-36, 34, 2]]) roadSign(g, x, z, k);
  kiosk(g, -20, 56.4, Math.PI, 0); kiosk(g, 20, 56.4, Math.PI, 1); kiosk(g, 64, 56.4, Math.PI, 2); postBox(g, -16, 33.8); postBox(g, 60, 55);
  cow(g, -40, 55.5, 0.3, '#f0ece0', false); cow(g, 12, 54.2, -0.2, '#c8a070', true); cow(g, 70, 35.5, 1.4, '#e8e0d0', false); cow(g, -85, 30, 0.2, '#b89060', false);
  for (const [x, z, c] of [[-44, 33.5, '#c8a878'], [-10, 55.3, '#3a2a20'], [28, 34, '#e0d0b0'], [52, 55.4, '#8a6a4a'], [-70, 55, '#2a1c22']]) dog(g, x, z, rr(x, 1) * 6, c);
  for (let i = 0; i < 14; i++) bird(g, -76 + i * 11 + rr(i, 1) * 3, 7.7, 53.6 + (i % 2) * -19.2, rr(i, 2) * 6);   // crows on street-light arms
  for (let i = 0; i < 26; i++) bird(g, -80 + rr(i, 3) * 160, 0.12, 31.5 + rr(i, 4) * 2.2, rr(i, 5) * 6, ['#8a8e98', '#6a6e78', '#a8acb4'][i % 3]);   // pigeons on the footpath
  bunting(g, -76, 76, 8.6, 44, 60); bunting(g, -76, 76, 8.9, 34.4, 60);
  for (let i = 0; i < 9; i++) kite(g, -90 + i * 24 + rr(i, 1) * 8, 26 + rr(i, 2) * 18, 70 + rr(i, 3) * 40, ['#e8302a', '#f0c030', '#2a5ac8', '#2aa04a', '#e870a0', '#f08a2a'][i % 6], rr(i, 4) * 3);
  roadPaint(g, -78, 78, 36, 52);
}
function decorMetro(g, DY) {   // viaduct furniture: OHE masts + catenary, cable tray, walkway line, signals, pier numbers & M logo, lamp poles, slab track bands
  const RAIL = DY + 0.4, steel = mc('#8a8e98', 0.5, 0.6), ins = mc('#d8d0c0', 0.5);
  for (const tz of [-2.6, 2.6]) box(200, 0.04, 1.9, mc('#9a9ea8', 0.9), 0, RAIL - 0.1, tz, g, 0.005, false);   // lighter slab strip under each track
  for (let x = -90; x <= 90; x += 30) { cyl(0.12, 0.14, 7.2, steel, x, DY + 4.4, 0, g, 8); box(0.7, 0.3, 0.7, steel, x, DY + 0.9, 0, g, 0.02, false);
    for (const tz of [-2.6, 2.6]) { box(0.1, 0.1, 2.6, steel, x, DY + 6.4, tz * 0.55, g, 0.01, false); for (let k = 0; k < 3; k++) cyl(0.06, 0.06, 0.05, ins, x, DY + 6.2 - k * 0.12, tz, g, 6); box(0.04, 0.4, 0.04, steel, x, DY + 5.9, tz, g, 0.005, false); }
    signBoard(g, 'DANGER 25 kV', x + 0.15, DY + 2.2, 0, 0.9, 0.4, '#c8342c', '#fff', Math.PI / 2, 12); }
  for (const tz of [-2.6, 2.6]) { box(200, 0.03, 0.03, mc('#d8a050', 0.4, 0.8), 0, DY + 5.9, tz, g, 0.003, false); box(200, 0.02, 0.02, mc('#17101a'), 0, DY + 6.2, tz, g, 0.002, false); }
  for (const s of [-1, 1]) { box(200, 0.18, 0.5, mc('#6a6e78', 0.7), 0, DY + 0.85, s * 4.2, g, 0.02, false); box(200, 0.04, 0.12, mc('#f0c830'), 0, DY + 0.96, s * 3.95, g, 0.005, false); }   // cable tray + walkway edge line
  for (let x = -86; x <= 86; x += 30) for (const sg of [-1, 1]) { const sp = group(x + 12, DY + 0.9, sg * 4.55, g); cyl(0.05, 0.05, 2.4, steel, 0, 1.2, 0, sp, 6); box(0.28, 0.7, 0.22, mc('#17101a'), 0, 2.4, 0, sp, 0.03, false); for (const [i, c] of [[0, '#2aff6a'], [1, '#ff3a2a']]) ball(0.07, new THREE.MeshBasicMaterial({color: c, toneMapped: false}), 0, 2.6 - i * 0.22, 0.13 * sg, sp, false); }
  for (let x = -90; x <= 90; x += 22) { const i = Math.round((x + 90) / 22); signBoard(g, `P ${100 + i}`, x, 5, 1.2, 0.8, 0.4, '#f4f0e4', '#c8342c', 0, 14); signBoard(g, `P ${100 + i}`, x, 5, -1.2, 0.8, 0.4, '#f4f0e4', '#c8342c', Math.PI, 14); const lg = add(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({color: '#c8342c', toneMapped: false}), x, 7.6, 1.17, g, false); signBoard(g, 'M', x, 7.6, 1.2, 0.8, 0.8, '#c8342c', '#fff', 0, 40); signBoard(g, 'M', x, 7.6, -1.2, 0.8, 0.8, '#c8342c', '#fff', Math.PI, 40); }
  for (let x = -80; x <= 80; x += 20) for (const sg of [-1, 1]) { cyl(0.06, 0.06, 4.4, steel, x, DY + 2.5, sg * 4.72, g, 6); const arm = box(0.9, 0.06, 0.06, steel, x, DY + 4.7, sg * 4.35, g, 0.005, false); arm.rotation.y = Math.PI / 2; box(0.5, 0.1, 0.25, mc('#f4f0e4', 0.5), x, DY + 4.64, sg * 4.0, g, 0.03, false); }
}
