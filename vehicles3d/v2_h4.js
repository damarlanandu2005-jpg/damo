/* ===== ROUND 4: Hyderabad city (roads, flyover, signals, traffic, shops, vendors, hoardings, streetlights, landmarks) ===== */
function drive(o, dir) { o.userData.mv = {ax: 'x', p0: o.position.x, v: dir * (3.5 + rr(Math.floor(o.position.x * 3 + o.position.z), 9) * 3), lo: -95, hi: 95, mode: 'wrap'}; return o; }
function car(g, x, z, ry, col) { return carModel(g, x, z, ry, ['hatch', 'sedan', 'suv', 'van'][Math.abs(Math.floor(x * 0.37 + z)) % 4], col); }
function bike(g, x, z, ry) { return bikeModel(g, x, z, ry, ['#c8342c', '#2a5ac8', '#17101a', '#e0a030'][Math.abs(Math.floor(x * 0.7)) % 4], Math.abs(Math.floor(x)) % 3 === 0); }
function trafficSignal(g, x, z, state, ry = 0) {
  const t = group(x, 0, z, g); t.rotation.y = ry; cyl(0.1, 0.12, 6, mc('#3a3a42', 0.5, 0.5), 0, 3, 0, t, 8); box(0.12, 0.12, 3.2, mc('#3a3a42', 0.5, 0.5), 0, 5.8, 1.6, t, 0.02, false);
  for (const zz of [0.0, 3.0]) { box(0.45, 1.2, 0.35, mc('#17101a'), 0, 5.2, zz, t, 0.06, false); for (const [i, c, on] of [[0, '#ff3a2a', 'red'], [1, '#ffcc2a', 'yellow'], [2, '#2aff6a', 'green']]) ball(0.13, new THREE.MeshBasicMaterial({color: state === on ? c : '#2a1a1a', toneMapped: false}), 0.0, 5.55 - i * 0.35, zz - 0.2, t, false); }
}
function streetLight(g, x, z, face = 1) { cyl(0.08, 0.1, 6.5, mc('#6c7078', 0.5, 0.6), x, 3.25, z, g, 8); const a = box(2.2, 0.1, 0.1, mc('#6c7078', 0.5, 0.6), x, 6.4, z + face * 1.0, g, 0.01, false); a.rotation.y = Math.PI / 2; box(0.7, 0.14, 0.3, mc('#e8e4d0'), x, 6.3, z + face * 2.0, g, 0.04, false); box(0.6, 0.02, 0.24, glowMat('#fff3c0', 0.9), x, 6.22, z + face * 2.0, g, 0.01, false); }
function shopRow(g, x0, z, n, facing) {   // shops with shutters, awnings, bilingual boards and two storeys above
  const names = [['MEDICAL', 'మెడికల్'], ['SWEETS', 'స్వీట్స్'], ['MOBILES', 'మొబైల్స్'], ['HOTEL', 'హోటల్'], ['BOOK STALL', 'పుస్తకాలు'], ['TAILORS', 'టైలర్స్'], ['FRUITS', 'పండ్లు'], ['JEWELLERS', 'నగలు'], ['GROCERY', 'కిరాణా'], ['SALON', 'సెలూన్']];
  for (let i = 0; i < n; i++) { const x = x0 + i * 6.2, h = 9 + rr(i, 3) * 4, col = ['#e0b898', '#d8c8a8', '#c8b8c8', '#b8c8d8', '#e8d098'][i % 5], t = winTex(col); t.repeat.set(2, Math.round(h / 3.2) - 1);
    box(6, h, 7, mc(col, 0.9), x, h / 2, z, g, 0.05, false); const up = add(new THREE.PlaneGeometry(6, h - 3.4), mat('#ffffff', 0.9, 0, {map: t}), x, 3.4 + (h - 3.4) / 2, z - facing * 3.52, g, false); if (facing < 0) up.rotation.y = Math.PI;
    box(5.2, 2.8, 0.1, mc(['#8a8e98', '#2a5ac8', '#c8342c'][i % 3], 0.6), x, 1.4, z - facing * 3.5, g, 0.02, false);   // rolled shutter
    const aw = box(5.8, 0.12, 1.4, mc(['#c8342c', '#2a9a5a', '#e0a030', '#2a5ac8'][i % 4], 0.7), x, 3.4, z - facing * 4.1, g, 0.02, false); aw.rotation.x = facing * 0.18;
    const nm = names[i % names.length]; signBoard(g, `${nm[0]}\n${nm[1]}`, x, 3.95, z - facing * 3.62, 4.6, 0.9, '#f4f0e4', '#7a1a14', facing > 0 ? Math.PI : 0, 26);
    for (let k = 0; k < 3; k++) box(0.8, 0.5, 0.6, mc(['#e0a030', '#c8342c', '#3a8a3a'][(i + k) % 3], 0.8), x - 1.6 + k * 1.6, 0.3, z - facing * 4.4, g, 0.06, false);
    decorShop(g, x, z, facing, h, i);
    human(g, x + (rr(i, 6) - 0.5) * 3, 0.1, z - facing * 5.2, {kind: ['man', 'woman', 'man', 'kid'][i % 4], id: 200 + i, item: i % 2 ? 'bag' : 'phone'}); }
}
function vendorCart(g, x, z, kind) {
  const c = group(x, 0, z, g); box(1.6, 0.18, 0.9, mc('#8a5a2a'), 0, 0.85, 0, c, 0.02); for (const dx of [-0.6, 0.6]) cylZ(0.4, 0.08, mc('#17101a', 0.6), dx, 0.4, 0.5, c, 14), cylZ(0.4, 0.08, mc('#17101a', 0.6), dx, 0.4, -0.5, c, 14);
  const um = cyl(0.01, 1.4, 0.5, mc(['#c8342c', '#e0a030', '#2a9a5a', '#2a5ac8'][kind % 4], 0.7), 0, 2.6, 0, c, 20); cyl(0.04, 0.04, 1.8, mc('#6c7078'), 0, 1.7, 0, c, 8);
  for (let i = 0; i < 8; i++) ball(0.14, mc(kind % 2 ? ['#e8302a', '#f0c030'][i % 2] : ['#e07030', '#3a9a3a'][i % 2], 0.6), -0.6 + (i % 4) * 0.4, 1.05, -0.2 + Math.floor(i / 4) * 0.4, c, false);
  human(c, 1.3, 0, 0.2, {kind: 'man', id: 220 + kind, item: 'none'}); human(c, -1.2, 0, -0.7, {kind: 'woman', id: 230 + kind, item: 'bag'});
}
function hoarding(g, x, z, text, col) { cyl(0.2, 0.25, 7, mc('#6c7078', 0.5, 0.6), x - 3, 3.5, z, g, 10); cyl(0.2, 0.25, 7, mc('#6c7078', 0.5, 0.6), x + 3, 3.5, z, g, 10); box(8.4, 4, 0.3, mc('#2a2a30'), x, 8.6, z, g, 0.03); signBoard(g, text, x, 8.6, z - 0.18, 8, 3.6, col, '#fff', Math.PI, 40); }
function flyover(g, x0, x1, z, y) {   // an elevated road: deck, parapets, pillars, vehicles on top
  const len = x1 - x0, cx = (x0 + x1) / 2, conc = mc('#b6b2aa', 0.9);
  box(len, 0.9, 12, conc, cx, y, z, g, 0.05); box(len, 0.7, 0.3, mc('#d8d4cc'), cx, y + 0.8, z - 6, g, 0.03, false); box(len, 0.7, 0.3, mc('#d8d4cc'), cx, y + 0.8, z + 6, g, 0.03, false); box(len, 0.1, 11.4, mc('#4a4a52', 0.9), cx, y + 0.5, z, g, 0.02, false); box(len, 0.1, 0.25, mc('#e8e0a0'), cx, y + 0.57, z, g, 0.01, false);
  for (let x = x0 + 6; x < x1; x += 14) { box(2.6, y - 0.4, 2.0, conc, x, (y - 0.4) / 2, z, g, 0.12); box(8, 0.8, 2.6, conc, x, y - 0.8, z, g, 0.1); }
  const up = (o) => { o.position.y += y + 0.55; return o; };
  for (let i = 0; i < 5; i++) up(car(g, x0 + 20 + i * 24, z - 3, 0, ['#e8e4dc', '#c8342c', '#2a5ac8', '#17101a', '#d8a82a'][i]));
  for (let i = 0; i < 4; i++) up(car(g, x0 + 30 + i * 26, z + 3, Math.PI, ['#2a9a5a', '#e8e4dc', '#6a3a9a', '#c8342c'][i])); up(bike(g, x0 + 50, z - 4.4, 0)); up(bike(g, x0 + 90, z + 4.4, Math.PI));
  for (let x = x0 + 8; x < x1; x += 20) { cyl(0.08, 0.1, 5.5, mc('#6c7078', 0.5, 0.6), x, y + 3, z - 6, g, 8); box(0.6, 0.14, 0.3, mc('#e8e4d0'), x, y + 5.6, z - 5.3, g, 0.04, false); }
}
function archFace(c, x, y, z, ry, w, hgt, col, dark) {   // a pointed-arch opening: dark recess, round arch head, frame
  const f = group(x, y, z, c); f.rotation.y = ry; box(w, hgt - w / 2, 0.5, dark, 0, -w / 4 + 0.0, 0, f, 0.05, false); const hd = cylZ(w / 2, 0.5, dark, 0, hgt / 2 - w / 2 - w / 4 + w / 4, 0, f, 20); hd.position.y = (hgt - w / 2) / 2 - w / 4 + 0.0;
  box(0.35, hgt - w / 2 + 0.2, 0.7, col, -w / 2 - 0.15, -w / 4, 0.05, f, 0.04, false); box(0.35, hgt - w / 2 + 0.2, 0.7, col, w / 2 + 0.15, -w / 4, 0.05, f, 0.04, false);
  const fr = add(new THREE.TorusGeometry(w / 2 + 0.15, 0.17, 8, 20, Math.PI), col, 0, (hgt - w / 2) / 2 - w / 4, 0.1, f, false); return f;
}
function charminar(g, x, z, s = 1) {   // four-minaret monument over an arched base (inspired, simplified)
  const c = group(x, 0, z, g); c.scale.setScalar(s); const st = mc('#d8c8a0', 0.9), dk = mc('#b8a880', 0.9), lt = mc('#ece0c0', 0.9), shade = mc('#1a1a22', 0.6);
  for (let i = 0; i < 4; i++) box(26 - i * 0.6, 0.35, 26 - i * 0.6, mc('#a8a498', 0.95), 0, 0.17 + i * 0.35, 0, c, 0.03, false);   // stepped plinth
  box(20, 11, 20, st, 0, 6.4, 0, c, 0.1); box(20.6, 0.7, 20.6, dk, 0, 11.9, 0, c, 0.08); box(20.6, 0.5, 20.6, dk, 0, 5.2, 0, c, 0.05, false);
  for (const [rot, dx, dz] of [[0, 0, 10.1], [Math.PI, 0, -10.1], [Math.PI / 2, 10.1, 0], [-Math.PI / 2, -10.1, 0]]) { const f = archFace(c, dx, 4.8, dz, rot, 6, 8, lt, shade);
    for (let k = -1; k <= 1; k += 2) { const ff = group(0, 0, 0, c); ff.rotation.y = rot; ff.position.set(dx, 8.8, dz); for (const wx of [-5, 0, 5]) { box(1.6, 1.8, 0.15, shade, wx, 0, 0.0, ff, 0.04, false); box(1.9, 0.12, 0.3, lt, wx, -1.0, 0.1, ff, 0.02, false); const tp = add(new THREE.TorusGeometry(0.8, 0.08, 6, 12, Math.PI), lt, wx, 0.9, 0.1, ff, false); } }
    const gal = group(dx, 10.6, dz, c); gal.rotation.y = rot; box(12, 0.18, 1.0, dk, 0, 0, 0.5, gal, 0.03, false); for (let q = -5; q <= 5; q++) box(0.07, 0.8, 0.07, lt, q * 1.0, 0.45, 0.95, gal, 0.01, false); box(12, 0.08, 0.1, lt, 0, 0.85, 0.95, gal, 0.01, false);   // balcony with railing
    signBoard(c, '', 0, 0, 0, 0.01, 0.01, '#000', '#000', 0, 1); }
  box(14.4, 3.6, 14.4, st, 0, 14.1, 0, c, 0.1); for (let q = 0; q < 16; q++) { const a = q / 16 * 4; for (const sd of [0, 1, 2, 3]) { const px = ((q % 4) - 1.5) * 3.4, rot = sd * Math.PI / 2; const mx = Math.cos(rot) * px + Math.sin(rot) * 7.3, mz = -Math.sin(rot) * px + Math.cos(rot) * 7.3; if (q < 4) box(1.0, 1.0, 0.6, lt, mx, 16.2, mz, c, 0.05, false).rotation.y = rot; } }   // parapet merlons
  for (const [px, pz] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]) { cyl(0.7, 0.8, 1.6, st, px, 17.2, pz, c, 12); ball(0.9, lt, px, 18.4, pz, c, false); cyl(0.05, 0.05, 1.4, dk, px, 19.5, pz, c, 6); }
  ball(3.4, lt, 0, 17.8, 0, c, false).scale.set(1, 0.7, 1); cyl(0.08, 0.08, 2.2, dk, 0, 21, 0, c, 6);   // central dome
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const mx = a * 9.9, mz = b * 9.9; cyl(1.25, 1.5, 24, st, mx, 12.5, mz, c, 18);
    for (const yy of [8, 14, 20.2]) { cyl(1.9, 1.9, 0.45, dk, mx, yy, mz, c, 20); cyl(1.8, 1.8, 0.12, lt, mx, yy + 0.3, mz, c, 20); for (let q = 0; q < 12; q++) { const an = q / 12 * 6.28; cyl(0.05, 0.05, 0.7, lt, mx + Math.cos(an) * 1.75, yy + 0.65, mz + Math.sin(an) * 1.75, c, 5); } }
    for (let r = 0; r < 4; r++) cyl(1.28, 1.28, 0.1, lt, mx, 3 + r * 5.2, mz, c, 18);
    cyl(1.4, 1.2, 1.2, dk, mx, 25.5, mz, c, 18); ball(1.4, lt, mx, 26.4, mz, c, false); ball(0.3, dk, mx, 27.9, mz, c, false); cyl(0.07, 0.07, 1.8, dk, mx, 28.8, mz, c, 6); }
  signBoard(c, 'చార్మినార్ · CHARMINAR', 0, 20, 10.3, 10, 1.4, '#7a1a14', '#fff', 0, 40); signBoard(c, 'చార్మినార్ · CHARMINAR', 0, 20, -10.3, 10, 1.4, '#7a1a14', '#fff', Math.PI, 40);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; vendorCart(g, x + Math.cos(a) * 32 * s, z + Math.sin(a) * 32 * s, i); }
  for (let i = 0; i < 10; i++) human(g, x + (rr(i, 1) - 0.5) * 40 * s, 0.02, z + 15 * s + rr(i, 2) * 10, {kind: ['man', 'woman', 'kid'][i % 3], id: 300 + i, item: i % 2 ? 'bag' : 'phone'});
}
function lakeSide(g, x, z) {   // lake with shore, reeds, rocks, lily pads, boats, and a Buddha statue on a pedestal island; tank-bund road with railing and trees
  const wt = canvasTex(256, 256, (c) => { c.fillStyle = '#3f86c4'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(255,255,255,${0.1 + rr(i, 3) * 0.12})`; c.lineWidth = 2; c.beginPath(); const px = rr(i, 1) * 256, py = rr(i, 2) * 256; c.moveTo(px, py); c.quadraticCurveTo(px + 14, py - 5, px + 28, py); c.stroke(); } }, [10, 6]);
  const lk = add(new THREE.PlaneGeometry(220, 120), mat('#ffffff', 0.12, 0.3, {map: wt}), x, 0.05, z, g, false); lk.rotation.x = -Math.PI / 2;
  const bank = add(new THREE.RingGeometry(58, 64, 4, 1), mc('#8a7a56', 0.95), x, 0.03, z, g, false); bank.visible = false;
  for (const sg of [-1, 1]) { box(224, 0.5, 2.6, mc('#8a7a56', 0.95), x, 0.08, z + sg * 61.3, g, 0.05, false); box(2.6, 0.5, 124, mc('#8a7a56', 0.95), x + sg * 111.3, 0.08, z, g, 0.05, false); }
  for (let i = 0; i < 60; i++) { const a = rr(i, 1) * 6.28, d = rr(i, 2); const px = x + (i % 2 ? 1 : -1) * (30 + d * 75), pz = z + (rr(i, 3) - 0.5) * 110; if (Math.abs(pz - z) < 58 && Math.abs(px - x) < 108) for (let k = 0; k < 4; k++) cyl(0.03, 0.04, 1.6 + rr(i, k) * 0.8, mc(['#5a8a3a', '#6a9a46'][k % 2], 0.9), px + k * 0.12, 0.8, pz + (k % 2) * 0.1, g, 4); }   // reeds
  for (let i = 0; i < 34; i++) { const lp = cyl(0.7 + rr(i, 3) * 0.4, 0.7, 0.04, mc('#3a8a4a', 0.8), x - 80 + rr(i, 1) * 160, 0.1, z - 50 + rr(i, 2) * 100, g, 12); if (i % 5 === 0) ball(0.2, mc('#f0a0c0', 0.7), lp.position.x, 0.25, lp.position.z, g, false); }
  for (let i = 0; i < 5; i++) { const bt = group(x - 60 + i * 28, 0.1, z - 20 + (i % 2) * 40, g); bt.rotation.y = rr(i, 4) * 3; box(3.4, 0.5, 1.2, mc(['#c8342c', '#e0a030', '#2a5ac8', '#f0f0f0', '#2a9a5a'][i], 0.6), 0, 0.3, 0, bt, 0.2); box(1.6, 0.9, 1.0, mc('#f4f0e4', 0.8), 0.2, 0.9, 0, bt, 0.06, false); human(bt, 0.8, 0.3, 0, {kind: 'man', id: 330 + i, pose: 'sit', seatY: 0.3, scale: 0.7}); }   // boats
  const px = x + 20, pz = z + 30; ball(9, mc('#8a8478', 0.95), px, -3, pz, g, true).scale.set(1.15, 0.7, 1); for (let i = 0; i < 6; i++) stones(g, px + Math.cos(i * 1.05) * 8, pz + Math.sin(i * 1.05) * 8, 3, i + 20, 1.2);
  box(7, 1.0, 7, mc('#b8b4a8', 0.9), px, 1.9, pz, g, 0.1); box(5, 0.8, 5, mc('#c8c4b8', 0.9), px, 2.8, pz, g, 0.08); box(3.6, 3.2, 3.6, mc('#b8b4a8', 0.9), px, 4.8, pz, g, 0.1);
  const bd = group(px, 6.4, pz, g); const w = mc('#ece8dc', 0.8); box(3.6, 0.7, 2.2, w, 0, 0.35, 0, bd, 0.3); cyl(1.2, 1.6, 1.5, w, 0, 1.4, 0, bd, 16); box(2.0, 2.4, 1.2, w, 0, 2.7, 0, bd, 0.4); ball(0.8, w, 0, 4.4, 0, bd, false); ball(0.32, w, 0, 5.1, 0, bd, false); for (const sg of [-1, 1]) box(0.5, 1.8, 0.5, w, sg * 1.3, 2.6, 0.2, bd, 0.2, false);   // seated figure
  box(224, 0.3, 14, mc('#5a5a62', 0.95), x, 0.12, z - 66, g, 0.05, false); box(224, 0.12, 0.3, mc('#e8e0a0'), x, 0.3, z - 66, g, 0.01, false);
  for (let i = 0; i < 40; i++) { cyl(0.2, 0.28, 3.4, mc('#6a4a2a'), x - 105 + i * 5.4, 1.7, z - 60, g, 6); ball(2.0, mc('#3a8a3a', 0.9), x - 105 + i * 5.4, 4.2, z - 60, g, false); }
  for (let i = 0; i < 80; i++) { box(0.1, 1.0, 0.1, mc('#d8d4cc'), x - 110 + i * 2.8, 0.6, z - 60.6, g, 0.01, false); } box(224, 0.12, 0.12, mc('#d8d4cc'), x, 1.1, z - 60.6, g, 0.01, false);
  for (let i = 0; i < 12; i++) { streetLight(g, x - 100 + i * 18, z - 72, 1); }
}
function hitec(g, x, z) {   // glass towers with podium, roof plant, antennas, lobby canopy, lit signage, plaza trees
  const tex = (col) => { const t = canvasTex(64, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 64, 128); c.fillStyle = 'rgba(210,235,255,.5)'; for (let y = 0; y < 128; y += 8) c.fillRect(0, y, 64, 4); c.fillStyle = 'rgba(30,60,90,.35)'; for (let k = 0; k < 4; k++) c.fillRect(k * 16, 0, 2, 128); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  box(70, 1.2, 56, mc('#b8b4aa', 0.95), x + 22, 0.6, z + 16, g, 0.05, false);
  const nm = ['CYBER TOWERS', 'SILICON HUB', 'TECH PARK'];
  for (let i = 0; i < 9; i++) { const w = 8 + rr(i, 1) * 5, h = 26 + rr(i, 2) * 34, t = tex(['#3a6a9a', '#4a7aaa', '#2a5a8a'][i % 3]), tx = x + (i % 3) * 18 + rr(i, 3) * 6, tz = z + Math.floor(i / 3) * 16; t.repeat.set(Math.round(w / 4), Math.round(h / 10));
    add(new THREE.BoxGeometry(w, h, w), mat('#ffffff', 0.25, 0.3, {map: t}), tx, h / 2 + 1.2, tz, g, false); box(w + 0.6, 0.6, w + 0.6, mc('#6a6e78', 0.6), tx, h + 1.5, tz, g, 0.05, false);
    box(w * 0.5, 1.8, w * 0.5, mc('#8a8e98', 0.7), tx, h + 2.4, tz, g, 0.05, false); cyl(0.08, 0.1, 6 + rr(i, 5) * 4, mc('#c8ccd4', 0.4, 0.7), tx + 1, h + 6, tz, g, 6); ball(0.25, new THREE.MeshBasicMaterial({color: '#ff3a2a', toneMapped: false}), tx + 1, h + 9.5 + rr(i, 5) * 3, tz, g, false);
    box(w * 0.7, 0.4, 3, mc('#2a2a30'), tx, 4.5, tz - w / 2 - 1.5, g, 0.05, false); for (const sx of [-1, 1]) cyl(0.12, 0.12, 3.3, mc('#c8ccd4', 0.4, 0.7), tx + sx * w * 0.3, 2.8, tz - w / 2 - 2.5, g, 6);
    signBoard(g, nm[i % 3], tx, 7.5, tz - w / 2 - 0.15, w * 0.8, 1.2, '#102a4a', '#7ad0ff', Math.PI, 40); }
  for (let i = 0; i < 12; i++) treeModel(g, x - 4 + i * 6, z - 14, [0, 1, 3][i % 3], 0.6, i + 5);
}
function golconda(g, x, z) {   // hill fortress: rocky hill, double crenellated walls, bastions, gate with steps, citadel pavilion with flag
  const hl = cyl(20, 38, 24, mc('#8f8466', 0.97), x, 12, z, g, 28); for (let i = 0; i < 30; i++) { const a = rr(i, 1) * 6.28, d = 8 + rr(i, 2) * 26, y = Math.max(0.6, 24 - d * 0.7); stones(g, x + Math.cos(a) * d, z + Math.sin(a) * d, 2, i, 1.8); }
  const w = group(x, 0, z, g), st = mc('#b8a888', 0.9), dk = mc('#9a8a6a', 0.9);
  for (const [R, Y, H] of [[36, 4, 6], [22.5, 14, 5]]) { const N = Math.round(R * 1.1); for (let a = 0; a < N; a++) { const an = a / N * 6.28; box(Math.PI * 2 * R / N + 0.2, H, 2.2, st, Math.cos(an) * R, Y + H / 2, Math.sin(an) * R, w, 0.08, false).rotation.y = -an + Math.PI / 2; if (a % 2 === 0) box(1.3, 1.3, 1.6, st, Math.cos(an) * R, Y + H + 0.7, Math.sin(an) * R, w, 0.05, false).rotation.y = -an + Math.PI / 2; }   // curtain wall + merlons
    for (let k = 0; k < 8; k++) { const an = k / 8 * 6.28 + 0.2; cyl(3.0, 3.3, H + 3, st, Math.cos(an) * (R + 0.5), Y + (H + 3) / 2, Math.sin(an) * (R + 0.5), w, 16); for (let m = 0; m < 8; m++) { const am = m / 8 * 6.28; box(0.9, 1.0, 0.9, st, Math.cos(an) * (R + 0.5) + Math.cos(am) * 3.0, Y + H + 3.5, Math.sin(an) * (R + 0.5) + Math.sin(am) * 3.0, w, 0.04, false); } } }
  const gt = group(0, 0, -36, w); box(9, 10, 5, st, 0, 5, 0, gt, 0.1); box(4, 6, 0.4, mc('#17101a', 0.6), 0, 3, -2.6, gt, 0.1, false); cyl(2, 2, 0.4, mc('#17101a', 0.6), 0, 6, -2.6, gt, 16).rotation.x = Math.PI / 2; for (const sx of [-4.5, 4.5]) { cyl(2, 2.3, 12, st, sx, 6, 0, gt, 16); ball(2.2, st, sx, 12.4, 0, gt, false); }
  for (let i = 0; i < 12; i++) box(5, 0.5, 1.2, dk, 0, 0.3 + i * 0.3, -39 - i * 1.0, w, 0.03, false);   // approach steps
  box(14, 8, 10, st, 0, 28, 0, w, 0.1); box(9, 5, 7, st, 0, 34, 0, w, 0.1); ball(3.6, mc('#d8c8a0', 0.8), 0, 38, 0, w, false); cyl(0.08, 0.08, 6, mc('#6c7078'), 0, 43, 0, w, 6); box(2.4, 1.4, 0.05, mc('#e88a2a', 0.8), 1.3, 45, 0, w, 0.005, false);
  for (const sx of [-3, 0, 3]) box(1.4, 3.2, 0.3, mc('#17101a', 0.6), sx, 28, -5.1, w, 0.1, false);
  signBoard(g, 'గోల్కొండ · GOLCONDA', x, 7, z - 40.2, 9, 1.2, '#7a1a14', '#fff', Math.PI, 36);
}
function ext4(g) {
  // main street along x (z 35-53): lanes, median with shrubs, footpaths, crossings, signals
  const med = box(160, 0.3, 1.2, mc('#9a968e'), 0, 0.15, 44, g, 0.03, false); for (let x = -78; x <= 78; x += 5) ball(0.5, mc('#3a8a3a', 0.9), x, 0.7, 44, g, false);
  box(170, 0.18, 3, mc('#b4b0a8'), 0, 0.09, 33.4, g, 0.02, false); box(170, 0.18, 3, mc('#b4b0a8'), 0, 0.09, 54.6, g, 0.02, false);
  for (let x = -60; x <= 60; x += 40) for (let k = 0; k < 9; k++) box(0.5, 0.02, 2.4, mc('#f2eee4'), x, 0.03, 36 + k * 1.2 + (k > 4 ? 1.6 : 0), g, 0.002, false);   // zebra crossings
  trafficSignal(g, -58, 36.5, 'red', 0); trafficSignal(g, -62, 52.5, 'green', Math.PI); trafficSignal(g, 20, 36.5, 'green', 0); trafficSignal(g, 24, 52.5, 'red', Math.PI);
  for (let x = -76; x <= 76; x += 18) { streetLight(g, x, 34.4, 1); streetLight(g, x + 9, 53.6, -1); }
  // traffic on the left-hand lanes (heading +x on the -z side, -x on the +z side)
  const cols = ['#e8e4dc', '#c8342c', '#2a5ac8', '#17101a', '#d8a82a', '#2a9a5a'];
  for (let i = 0; i < 9; i++) drive(car(g, -75 + i * 17 + rr(i, 1) * 5, 38.5 + (i % 2) * 3.2, 0, cols[i % 6]), 1); for (let i = 0; i < 8; i++) drive(car(g, -70 + i * 18 + rr(i, 2) * 5, 49 + (i % 2) * 2.8, Math.PI, cols[(i + 2) % 6]), -1);
  for (let i = 0; i < 12; i++) drive(bike(g, -80 + i * 13 + rr(i, 4) * 4, i % 2 ? 40.8 : 36.8, 0), 1); for (let i = 0; i < 10; i++) drive(bike(g, -76 + i * 15 + rr(i, 5) * 4, i % 2 ? 46.5 : 51.5, Math.PI), -1);
  for (let i = 0; i < 6; i++) drive(autoRick(g, -70 + i * 26, 42.2, 0), 1); for (let i = 0; i < 5; i++) drive(autoRick(g, -60 + i * 28, 47.8, Math.PI), -1);
  // shops along both sides with vendors on the footpath
  shopRow(g, -78, 63, 9, 1); shopRow(g, -78, 24, 0, -1);
  [['#e8302a', 0], ['#2a9a5a', 1], ['#e0a030', 2], ['#2a5ac8', 3], ['#c8342c', 4]].forEach(([c, k], i) => vendorCart(g, -70 + i * 15, 55.6, k));
  hoarding(g, -50, 71, 'MOBILES · మొబైల్స్\nBIG SALE', '#c8342c'); hoarding(g, -10, 71, 'CITY HOSPITAL\nసిటీ హాస్పిటల్', '#2a9a5a'); hoarding(g, 26, 22, 'JEWELLERS\nనగల ప్రదర్శన', '#6a3a9a');
  // a cross road with a flyover beyond the metro, and the landmarks in their own districts
  for (let x = -76; x <= 76; x += 14) { treeModel(g, x + 4, 33.4, [0, 3, 0, 4][Math.round(x / 14) & 3], 0.6, x); }
  for (let i = 0; i < 14; i++) { treeModel(g, -20 + i * 11, 100 + rr(i, 1) * 6, [0, 1, 2, 3, 4][i % 5], 1.1, i); grassPatch(g, -20 + i * 11 + 3, 104, 3, 40, i + 3); stones(g, -20 + i * 11 - 4, 105, 5, i + 9, 1); }
  flyover(g, -125, 45, 112, 7.2);
  charminar(g, -130, 80, 0.9); golconda(g, 170, 20); lakeSide(g, 90, 200); hitec(g, -40, 140);
}
