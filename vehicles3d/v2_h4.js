/* ===== ROUND 4: Hyderabad city (roads, flyover, signals, traffic, shops, vendors, hoardings, streetlights, landmarks) ===== */
function car(g, x, z, ry, col) {
  const c = group(x, 0, z, g); c.rotation.y = ry; box(4.2, 0.85, 1.8, mc(col, 0.4, 0.2), 0, 0.75, 0, c, 0.2); box(2.3, 0.8, 1.6, mc(col, 0.4, 0.2), -0.2, 1.55, 0, c, 0.25);
  for (const sg of [-1, 1]) box(1.9, 0.5, 0.04, mc('#26384e', 0.2, 0.3), -0.2, 1.6, sg * 0.82, c, 0.01, false); box(0.04, 0.5, 1.4, mc('#26384e', 0.2, 0.3), 0.97, 1.6, 0, c, 0.01, false);
  for (const sg of [-1, 1]) { ball(0.12, emis('#fff3c0'), 2.1, 0.8, sg * 0.6, c, false); ball(0.1, emis('#c82a22'), -2.1, 0.8, sg * 0.6, c, false); for (const wx of [-1.3, 1.3]) cylZ(0.38, 0.25, mc('#17101a', 0.6), wx, 0.38, sg * 0.85, c, 14); }
  human(c, -0.1, 0.5, 0.45, {kind: 'man', id: Math.floor(x) + 3, pose: 'sit', seatY: 0.7, scale: 0.7}); return c;
}
function bike(g, x, z, ry) {
  const b = group(x, 0, z, g); b.rotation.y = ry; for (const wx of [-0.7, 0.7]) cylZ(0.34, 0.1, mc('#17101a', 0.6), wx, 0.34, 0, b, 14); box(1.5, 0.12, 0.2, mc('#c8342c', 0.5), 0, 0.75, 0, b, 0.04); box(0.6, 0.3, 0.3, mc('#2a2a30', 0.5), 0.1, 0.9, 0, b, 0.05); box(0.1, 0.1, 0.8, mc('#8a8e98', 0.4, 0.7), 0.65, 1.1, 0, b, 0.02, false); ball(0.1, emis('#fff3c0'), 0.8, 0.95, 0, b, false);
  human(b, -0.1, 0.2, 0, {kind: ['man', 'woman', 'man'][Math.abs(Math.floor(x)) % 3], id: Math.floor(x) + 9, pose: 'sit', seatY: 0.75, scale: 0.75}); return b;
}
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
  for (const [i, x] of [0, 1, 2, 3, 4].entries()) car(g, x0 + 20 + i * 24, z - 3, 0, ['#e8e4dc', '#c8342c', '#2a5ac8', '#17101a', '#d8a82a'][i]);
  for (let i = 0; i < 4; i++) car(g, x0 + 30 + i * 26, z + 3, Math.PI, ['#2a9a5a', '#e8e4dc', '#6a3a9a', '#c8342c'][i]); bike(g, x0 + 50, z - 4.4, 0); bike(g, x0 + 90, z + 4.4, Math.PI);
  for (let x = x0 + 8; x < x1; x += 20) { cyl(0.08, 0.1, 5.5, mc('#6c7078', 0.5, 0.6), x, y + 3, z - 6, g, 8); box(0.6, 0.14, 0.3, mc('#e8e4d0'), x, y + 5.6, z - 5.3, g, 0.04, false); }
}
function charminar(g, x, z, s = 1) {   // a generic four-minaret monument over a square arch base (inspired, simplified)
  const c = group(x, 0, z, g); c.scale.setScalar(s); const st = mc('#d8c8a0', 0.9), dk = mc('#b8a880', 0.9);
  box(20, 11, 20, st, 0, 5.5, 0, c, 0.1); for (const sg of [-1, 1]) { box(8, 8, 20.2, mc('#1a1a22', 0.5), 0, 4, 0, c, 0.2).visible = sg > 0; }
  box(20.4, 1, 20.4, dk, 0, 11.4, 0, c, 0.1); box(14, 3, 14, st, 0, 13.5, 0, c, 0.1); for (const a of [-1, 1]) for (const b of [-1, 1]) { cyl(1.2, 1.4, 24, st, a * 9.3, 12, b * 9.3, c, 16); for (const yy of [8, 14, 20]) cyl(1.8, 1.8, 0.5, dk, a * 9.3, yy, b * 9.3, c, 16); ball(1.4, st, a * 9.3, 25, b * 9.3, c, false); cyl(0.12, 0.12, 2.4, dk, a * 9.3, 27.2, b * 9.3, c, 6); }
  for (const dx of [-3.2, 0, 3.2]) box(2.2, 3.6, 0.2, mc('#2a2a32', 0.5), dx, 13, 10.15, c, 0.1, false), box(2.2, 3.6, 0.2, mc('#2a2a32', 0.5), dx, 13, -10.15, c, 0.1, false);
  signBoard(c, 'చార్మినార్ · CHARMINAR', 0, 17.5, -10.1, 10, 1.4, '#7a1a14', '#fff', Math.PI, 40);
}
function lakeSide(g, x, z) {   // a lake with a Buddha-statue rock and a tank-bund road along it
  const lk = add(new THREE.PlaneGeometry(220, 120), mat('#4a8ac8', 0.15, 0.3), x, 0.04, z, g, false); lk.rotation.x = -Math.PI / 2; const r = cyl(7, 9, 3, mc('#8a8478', 0.95), x + 20, 1.5, z + 30, g, 16); const sb = cyl(2.2, 3, 2.4, mc('#b8b4a8', 0.9), x + 20, 4.2, z + 30, g, 16);
  const bd = group(x + 20, 5.4, z + 30, g); ball(2.5, mc('#e8e4d8', 0.8), 0, 2.2, 0, bd, false); ball(1.1, mc('#e8e4d8', 0.8), 0, 5.2, 0, bd, false); cyl(1.0, 2.8, 1.4, mc('#e8e4d8', 0.8), 0, 0.7, 0, bd, 16);
  box(220, 0.4, 12, mc('#5a5a62', 0.95), x, 0.1, z - 66, g, 0.05, false); for (let i = 0; i < 20; i++) { cyl(0.2, 0.28, 3.4, mc('#6a4a2a'), x - 100 + i * 10, 1.7, z - 61, g, 6); ball(2.0, mc('#3a8a3a', 0.9), x - 100 + i * 10, 4.2, z - 61, g, false); }
}
function hitec(g, x, z) {   // glass towers
  const tex = (col) => { const t = canvasTex(64, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 64, 128); c.fillStyle = 'rgba(210,235,255,.5)'; for (let y = 0; y < 128; y += 8) c.fillRect(0, y, 64, 4); c.fillStyle = 'rgba(30,60,90,.35)'; for (let k = 0; k < 4; k++) c.fillRect(k * 16, 0, 2, 128); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  for (let i = 0; i < 9; i++) { const w = 8 + rr(i, 1) * 5, h = 26 + rr(i, 2) * 34, t = tex(['#3a6a9a', '#4a7aaa', '#2a5a8a'][i % 3]); t.repeat.set(Math.round(w / 4), Math.round(h / 10)); add(new THREE.BoxGeometry(w, h, w), mat('#ffffff', 0.25, 0.3, {map: t}), x + (i % 3) * 18 + rr(i, 3) * 6, h / 2, z + Math.floor(i / 3) * 16, g, false); }
}
function golconda(g, x, z) {   // a hill with fort walls, bastions and a gate
  const h = cyl(18, 34, 22, mc('#9a8a6a', 0.95), x, 11, z, g, 24); const w = group(x, 0, z, g); const st = mc('#b8a888', 0.9);
  for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2, rr2 = 22 + (a % 2) * 0.5; const b = box(5, 3, 2.4, st, Math.cos(an) * rr2, 14 + Math.abs(Math.sin(an)) * 0, Math.sin(an) * rr2, w, 0.1, false); b.rotation.y = -an + Math.PI / 2; if (a % 4 === 0) { cyl(2, 2.2, 5, st, Math.cos(an) * (rr2 + 1), 14, Math.sin(an) * (rr2 + 1), w, 12); ball(2.1, st, Math.cos(an) * (rr2 + 1), 17, Math.sin(an) * (rr2 + 1), w, false); } }
  box(9, 6, 7, st, 0, 25, 0, w, 0.2); box(6, 4, 5, st, 0, 30, 0, w, 0.2); signBoard(g, 'గోల్కొండ · GOLCONDA', x, 12, z - 26, 9, 1.2, '#7a1a14', '#fff', Math.PI, 36);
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
  for (let i = 0; i < 9; i++) car(g, -75 + i * 17 + rr(i, 1) * 5, 38.5 + (i % 2) * 3.2, 0, cols[i % 6]); for (let i = 0; i < 8; i++) car(g, -70 + i * 18 + rr(i, 2) * 5, 49 + (i % 2) * 2.8, Math.PI, cols[(i + 2) % 6]);
  for (let i = 0; i < 12; i++) bike(g, -80 + i * 13 + rr(i, 4) * 4, i % 2 ? 40.8 : 36.8, 0); for (let i = 0; i < 10; i++) bike(g, -76 + i * 15 + rr(i, 5) * 4, i % 2 ? 46.5 : 51.5, Math.PI);
  for (let i = 0; i < 6; i++) autoRick(g, -70 + i * 26, 42.2, 0); for (let i = 0; i < 5; i++) autoRick(g, -60 + i * 28, 47.8, Math.PI);
  // shops along both sides with vendors on the footpath
  shopRow(g, -78, 63, 9, 1); shopRow(g, -78, 24, 0, -1);
  [['#e8302a', 0], ['#2a9a5a', 1], ['#e0a030', 2], ['#2a5ac8', 3], ['#c8342c', 4]].forEach(([c, k], i) => vendorCart(g, -70 + i * 15, 55.6, k));
  hoarding(g, -50, 71, 'MOBILES · మొబైల్స్\nBIG SALE', '#c8342c'); hoarding(g, -10, 71, 'CITY HOSPITAL\nసిటీ హాస్పిటల్', '#2a9a5a'); hoarding(g, 26, 22, 'JEWELLERS\nనగల ప్రదర్శన', '#6a3a9a');
  // a cross road with a flyover beyond the metro, and the landmarks in their own districts
  flyover(g, -125, 45, 112, 7.2);
  charminar(g, -130, 80, 0.9); golconda(g, 170, 20); lakeSide(g, 90, 150); hitec(g, -40, 140);
}
