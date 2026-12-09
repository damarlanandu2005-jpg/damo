/* ---------- a rail car with real window holes and a furnished inside ---------- */
const FLOOR = 1.25;   // floor height above the ground; rails top at 0.25
function wallMat(len, h, draw, tint, u = 100) {
  const pw = Math.round(len * u), ph = Math.round(h * u), t = ctex(pw, ph, (c) => draw(c, u, pw, ph));
  return new THREE.MeshStandardMaterial({map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45, metalness: tint ? 0.25 : 0.05});
}
const cut = (c, f) => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over'; };
function seatRow(p, x, z, dir, col = '#8a3a2a', len = 1.1) { box(len, 0.1, 0.52, mc(col, 0.8), x, 0.42, z, p, 0.03); box(len, 0.5, 0.08, mc(col, 0.8), x, 0.72, z + dir * 0.28, p, 0.03); }
function bogie(p, x, o = {}) {
  const wb = o.wb ?? 1.0, r = o.r ?? 0.45, y = r + (o.rail ?? 0.25) - (o.floor ?? FLOOR) + (o.dy ?? 0);   // wheel centre relative to the floor
  box(wb * 2 + 1.0, 0.22, 1.7, mc('#2a2a30', 0.5, 0.5), x, y + 0.5, 0, p, 0.04); for (const sz of [-0.95, 0.95]) { box(wb * 2 + 1.1, 0.3, 0.12, mc('#3a3a40', 0.5, 0.5), x, y + 0.25, sz, p, 0.03); for (const sx of [-wb * 0.9, wb * 0.9]) cyl(0.07, 0.07, 0.3, mc('#9a9ca4', 0.4, 0.7), x + sx, y + 0.4, sz, p, 8); }
  for (const wx of [-wb, wb]) { for (const wz of [-0.75, 0.75]) wheel(p, x + wx, y, wz, r); cylZ(0.07, 1.8, mc('#2a2a30', 0.5, 0.6), x + wx, y, 0, p, 10); }
}
// kind: gs | sl | ac | emu | metro | pantry.  Returns the car group; floor is y=0 inside it.
function railCar(parent, x, o = {}) {
  const L = o.L ?? 15.5, W = o.W ?? 3.1, H = o.H ?? 2.6, kind = o.kind ?? 'sl', cg = group(x, o.floor ?? FLOOR, o.z ?? 0, parent);
  const LIV = {gs: ['#2a55a4', '#f4f2ec'], sl: ['#2a55a4', '#f4f2ec'], ac: ['#d4d9e2', '#7a1f2a'], emu: ['#eef0f4', '#1f4f9c'], metro: ['#e6eaf0', '#c8342c'], pantry: ['#2a55a4', '#f4f2ec']}[kind], [base, stripe] = LIV;
  const nW = o.nWin ?? (kind === 'ac' ? 9 : kind === 'gs' ? 10 : 9), winW = kind === 'metro' ? 1.5 : 1.05, wy = kind === 'ac' ? 0.78 : 0.82, wh = kind === 'ac' ? 1.0 : kind === 'metro' ? 1.2 : 1.05;
  const doors = o.doors ?? (kind === 'metro' ? [1.9, 5.7, 9.5, 13.3] : [0.75, L - 0.75]), span = L - 3.4;
  const winX = []; if (kind === 'metro' || kind === 'emu') { for (let i = 0; i < doors.length - 1; i++) { const a = doors[i] + 0.8, c2 = doors[i + 1] - 0.8, n = kind === 'metro' ? 1 : Math.max(1, Math.round((c2 - a) / 1.5)); for (let j = 0; j < n; j++) winX.push(a + (c2 - a) * (j + 0.5) / n); } } else for (let i = 0; i < nW; i++) winX.push(1.8 + (i + 0.5) * (span / nW));
  const draw = (c, u, w, h) => {
    const Y = (m) => h - (m + 0.0) * u;   // metres above the floor -> pixel row
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    if (kind === 'ac') { c.fillStyle = stripe; c.fillRect(0, Y(2.35), w, 0.12 * u); c.fillRect(0, Y(0.45), w, 0.12 * u); c.fillStyle = '#2a55a4'; c.fillRect(0, Y(2.2), w, 0.05 * u); }
    else if (kind === 'metro') { c.fillStyle = stripe; c.fillRect(0, Y(0.35), w, 0.2 * u); c.fillStyle = '#1f6a3a'; c.fillRect(0, Y(0.12), w, 0.07 * u); }
    else if (kind === 'emu') { c.fillStyle = '#f0c830'; c.fillRect(0, Y(0.5), w, 0.35 * u); c.fillStyle = stripe; c.fillRect(0, Y(2.1), w, 0.18 * u); c.fillRect(0, Y(0.5) - 0.12 * u, w, 0.1 * u); }
    else { c.fillStyle = stripe; c.fillRect(0, Y(2.45), w, 0.1 * u); c.fillRect(0, Y(0.2), w, 0.1 * u); c.fillStyle = '#f0c830'; c.fillRect(0, Y(2.32), w, 0.06 * u); }
    c.fillStyle = '#17101a'; c.font = `700 ${0.26 * u}px BT2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = kind === 'ac' || kind === 'metro' || kind === 'emu' ? '#17101a' : '#ffffff';
    const label = {gs: 'జనరల్ · GENERAL', sl: 'S5 · SLEEPER', ac: 'B2 · 3 TIER AC', emu: 'MMTS · హైదరాబాద్', metro: 'హైదరాబాద్ మెట్రో · HYDERABAD METRO', pantry: 'PANTRY CAR'}[kind];
    c.fillText(label, w * 0.5, Y(0.27)); if (kind !== 'metro') c.fillText(kind === 'emu' ? 'SOUTH CENTRAL RAILWAY' : 'INDIAN RAILWAYS', w * 0.5, Y(2.1) + 0.0);
    // doors and windows are holes
    cut(c, () => {
      for (const dx of doors) { const dw = kind === 'metro' ? 1.3 : 0.95; rrect(c, (dx - dw / 2) * u, Y(2.4), dw * u, 2.4 * u, 10); }
      for (const wx of winX) rrect(c, (wx - winW / 2) * u, Y(wy + wh), winW * u, wh * u, kind === 'metro' ? 14 : 10);
    });
    // frames and bars over the holes
    c.strokeStyle = kind === 'ac' || kind === 'metro' ? '#8a909a' : '#d8dce2'; c.lineWidth = 7;
    for (const wx of winX) { c.strokeRect((wx - winW / 2) * u, Y(wy + wh), winW * u, wh * u); if (kind === 'gs' || kind === 'sl' || kind === 'emu') { c.strokeStyle = '#2a2c34'; c.lineWidth = 5; const nb = kind === 'gs' ? 5 : 2; for (let b = 0; b < nb; b++) { const t = (b + 1) / (nb + 1); c.beginPath(); if (kind === 'gs') { c.moveTo((wx - winW / 2 + t * winW) * u, Y(wy + wh)); c.lineTo((wx - winW / 2 + t * winW) * u, Y(wy)); } else { c.moveTo((wx - winW / 2) * u, Y(wy) - t * wh * u); c.lineTo((wx + winW / 2) * u, Y(wy) - t * wh * u); } c.stroke(); } c.strokeStyle = '#d8dce2'; c.lineWidth = 7; } }
    for (const dx of doors) { const dw = kind === 'metro' ? 1.3 : 0.95; c.strokeStyle = '#f0c830'; c.lineWidth = 8; c.strokeRect((dx - dw / 2) * u, Y(2.4), dw * u, 2.4 * u); }
  };
  const wm = wallMat(L, H + 0.1, draw, kind === 'ac');
  for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(L, H + 0.1), wm, 0, H / 2 - 0.05, s * W / 2, cg, false); p.userData.wall = s; if (s < 0) p.rotation.y = Math.PI; }
  // tinted glass for sealed windows (AC, metro, EMU)
  if (kind === 'ac' || kind === 'metro' || kind === 'emu') for (const s of [1, -1]) for (const wx of winX) add(new THREE.PlaneGeometry(winW, wh), new THREE.MeshStandardMaterial({color: '#304860', transparent: true, opacity: kind === 'ac' ? 0.55 : 0.22, roughness: 0.1, metalness: 0.5}), wx - L / 2, wy + wh / 2 - 0.0, s * (W / 2 - 0.015), cg, false).userData.wall = s;
  box(L, 0.18, W - 0.02, mc('#4a4a52', 0.8), 0, -0.09, 0, cg, 0.02);                          // floor
  box(L - 0.1, 0.07, W - 0.14, mc('#eee8dc', 0.9), 0, H + 0.03, 0, cg, 0.02, false).userData.roof = true;          // ceiling
  for (let i = 0; i < 6; i++) box(0.9, 0.03, 0.18, emis('#fff6d8'), -L / 2 + 1.5 + i * ((L - 3) / 5), H - 0.01, 0, cg, 0.01, false).userData.roof = true;   // lights
  const solid = o.solidEnds ?? [], ow = kind === 'metro' || kind === 'emu' ? 2.2 : 0.95, oh = 2.1, Wi = W - 0.04;
  for (const e of [1, -1]) { const ex = e * (L / 2 - 0.06);
    if (solid.includes(e)) { box(0.12, H + 0.1, Wi, mc(base, 0.6), ex, H / 2 - 0.05, 0, cg, 0.02); continue; }
    for (const sg of [1, -1]) box(0.12, H + 0.1, (Wi - ow) / 2, mc(base, 0.6), ex, H / 2 - 0.05, sg * (ow / 2 + (Wi - ow) / 4), cg, 0.02);
    box(0.12, H - oh, ow, mc(base, 0.6), ex, (oh + H) / 2, 0, cg, 0.02);
    box(0.5, 0.06, ow + 0.1, mc('#3a3a42', 0.7), e * (L / 2 + 0.0), 0.0, 0, cg, 0.01, false); }   // the doorway through the end wall, with a floor plate
  if (kind === 'gs' || kind === 'sl' || kind === 'ac' || kind === 'pantry') {   // a toilet cubicle at one end, with its door facing the aisle
    box(1.3, 2.3, 1.3, mc('#d8d4c8', 0.8), -L / 2 + 1.2, 1.15, W / 2 - 0.85, cg, 0.04); add(new THREE.PlaneGeometry(0.8, 1.9), new THREE.MeshBasicMaterial({map: label('TOILET\nటాయిలెట్', 256, 480, '#2a55a4', '#ffffff', 52, {r: 10}), toneMapped: false}), -L / 2 + 1.2, 1.1, W / 2 - 0.85 - 0.66, cg, false).rotation.y = Math.PI; box(0.1, 0.1, 0.03, emis('#3ad06a'), -L / 2 + 1.55, 1.7, W / 2 - 0.85 - 0.67, cg, 0.01, false); }
  for (const dx of doors) for (const s of [1, -1]) box(0.14, 0.14, 0.08, mc('#c8342c', 0.5), dx - L / 2 + 0.62, 1.9, s * (W / 2 - 0.1), cg, 0.02, false);   // alarm chain box beside each door
  if (kind === 'metro') for (const dx of doors) for (const s of [1, -1]) box(0.5, 0.08, 0.05, emis('#ff3a2a'), dx - L / 2, H - 0.15, s * (W / 2 - 0.05), cg, 0.01, false);   // door-closing light
  if (kind === 'gs' || kind === 'sl' || kind === 'pantry') for (let i = 0; i < 4; i++) { const fx = -L / 2 + 2.5 + i * 3.4; for (const r of [0, 1.57]) { const bl = box(1.1, 0.02, 0.14, mc('#9a9ca4', 0.4, 0.5), fx, H - 0.1, 0, cg, 0.005, false); bl.rotation.y = r; bl.userData.roof = true; } cyl(0.06, 0.06, 0.12, mc('#6a6a72'), fx, H - 0.04, 0, cg, 8).userData.roof = true; }   // ceiling fans
  const roof = cylX(W / 2 + 0.02, L, mc(kind === 'ac' || kind === 'metro' || kind === 'emu' ? '#c8ccd4' : '#b8bcc4', 0.6), 0, H, 0, cg, 28); roof.scale.set(0.27, 1, 1); roof.userData.roof = true;
  // furnishing and people
  const furnish = {gs: furnishGS, sl: furnishSL, ac: furnishAC, emu: furnishEMU, metro: furnishMetro, pantry: furnishGS}[kind]; furnish(cg, L, W, H, winX, doors);
  cg.userData = {L, W, H, kind, winX, doors, floor: o.floor ?? FLOOR, rail: o.rail ?? 0.25};
  return cg;
}
function furnishGS(cg, L, W, H, winX, doors) {
  for (const z of [1, -1]) winX.forEach((wx, i) => { const x = wx - L / 2; seatRow(cg, x, z * (W / 2 - 0.42), -z, '#8a4a2a', 1.05);
    for (const k of [-0.28, 0.28]) if (rr(i * 3 + k, z) < 0.85) human(cg, x + k, 0, z * (W / 2 - 0.45), {pose: 'sit', yaw: z > 0 ? Math.PI : 0, kind: rr(i, z + k) < 0.3 ? 'woman' : 'man', id: i * 2 + (z > 0 ? 1 : 0), item: rr(i, k * 5) < 0.3 ? 'phone' : rr(i, k * 7) < 0.4 ? 'cup' : undefined}); });
  for (let i = 0; i < 12; i++) human(cg, -L / 2 + 1.6 + rr(i, 4) * (L - 3.2), 0, (rr(i, 5) - 0.5) * 1.1, {pose: 'stand', yaw: rr(i, 6) < 0.5 ? Math.PI / 2 : -Math.PI / 2, kind: i % 5 === 0 ? 'woman' : i % 7 === 0 ? 'kid' : 'man', id: i + 3, item: i % 4 === 0 ? 'bag' : i % 3 === 0 ? 'phone' : undefined});
  for (const z of [1, -1]) { box(L - 1.2, 0.05, 0.5, mc('#9a9a9a', 0.5, 0.5), 0, 1.7, z * (W / 2 - 0.3), cg, 0.01, false); for (let i = 0; i < 7; i++) box(0.5 + rr(i, 9 * z) * 0.4, 0.3 + rr(i, 3) * 0.2, 0.4, mc(['#8a4a2a', '#2a6a8a', '#7a3a7a', '#c8a050', '#4a7a3a'][i % 5], 0.9), -L / 2 + 1.6 + i * 1.9, 1.87, z * (W / 2 - 0.3), cg, 0.06, false); }
  { const hl = human(cg, 0, 0, 0, {pose: 'lie', kind: 'man', id: 9, item: 'phone'}); hl.rotation.order = 'YXZ'; hl.rotation.set(-Math.PI / 2, 0, Math.PI / 2); hl.position.set(-2.4, 1.8, W / 2 - 0.35); }   // sleeping on the luggage rack
  { const hl = human(cg, 0, 0, 0, {pose: 'lie', kind: 'woman', id: 2}); hl.rotation.order = 'YXZ'; hl.rotation.set(-Math.PI / 2, 0, Math.PI / 2); hl.position.set(2.8, 0.12, 0.3); }   // and one on the floor
  for (const dx of doors) for (let k = 0; k < 2; k++) human(cg, dx - L / 2 + (k - 0.5) * 0.4, 0, 0.5 * (k ? 1 : -1) + 0.2, {pose: 'stand', yaw: Math.PI / 2 * (k ? 1 : -1), kind: 'man', id: 40 + k + (dx > 5 ? 3 : 0), item: 'phone'});
  for (const i of [-4.5, -1.5, 1.8, 4.8]) { cyl(0.04, 0.04, H, mc('#c8ccd4', 0.3, 0.8), i, H / 2, 0, cg, 8); }
}
function berths(cg, L, W, H, ac) {
  const n = 6, x0 = -L / 2 + 2.9, pitch = 2.1, blank = ['#e8e4dc', '#c8d8e8', '#e0c8c8'], col = ac ? '#c8c4bc' : '#2a55a4', upc = ac ? '#bdb9b0' : '#3a68b8';
  const lay = (x, y, z, k, id, ph) => { const h = human(cg, 0, 0, 0, {pose: 'lie', kind: k, id, item: ph ? 'phone' : undefined}); h.rotation.order = 'YXZ'; h.rotation.set(-Math.PI / 2, 0, Math.PI / 2); h.position.set(x + 0.85, y + 0.1, z); return h; };
  for (let i = 0; i < n; i++) { const xb = x0 + i * pitch;
    for (const s of [1, -1]) { const zz = s * (W / 2 - 0.45), zw = s * (W / 2 - 0.12), q = i * 2 + (s > 0 ? 1 : 0);
      box(1.9, 0.1, 0.6, mc(col, 0.85), xb, 0.42, zz, cg, 0.03); box(1.9, 0.5, 0.06, mc(col, 0.85), xb, 0.72, zw, cg, 0.03);
      box(1.9, 0.08, 0.62, mc(upc, 0.85), xb, 1.95, zz, cg, 0.02);
      const down = q % 3 === 0;
      if (down) box(1.9, 0.08, 0.62, mc(col, 0.85), xb, 1.2, zz, cg, 0.02); else box(1.9, 0.05, 0.5, mc(col, 0.85), xb, 1.5, zw, cg, 0.02).rotation.x = s * 1.5;   // middle berth: down, or folded against the wall
      box(0.05, 0.9, 0.5, mc('#8a8c94', 0.5, 0.5), xb + pitch / 2 - 0.12, 1.0, zz, cg, 0.01, false); for (let r = 0; r < 4; r++) box(0.04, 0.03, 0.3, mc('#c8ccd4', 0.4, 0.7), xb + pitch / 2 - 0.15, 0.7 + r * 0.38, zz, cg, 0.005, false);   // ladder
      if (ac) { if (rr(q, 1) < 0.8) { lay(xb, 0.5, zz, rr(q, 2) < 0.4 ? 'woman' : 'man', q, rr(q, 3) < 0.5); box(1.1, 0.14, 0.55, mc(blank[q % 3], 0.95), xb - 0.1, 0.62, zz, cg, 0.06, false); }
        if (down && rr(q, 4) < 0.8) lay(xb, 1.28, zz, 'man', q + 40, true); if (rr(q, 5) < 0.7) { lay(xb, 2.03, zz, rr(q, 6) < 0.4 ? 'woman' : 'man', q + 7, rr(q, 8) < 0.4); box(1.1, 0.14, 0.55, mc(blank[(q + 1) % 3], 0.95), xb - 0.1, 2.15, zz, cg, 0.06, false); }
        box(0.02, 1.0, 0.5, mc('#7a1f2a', 0.9), xb - 0.9, 1.4, zz + s * 0.0, cg, 0.01, false); }
      else { if (q % 2) lay(xb, 0.5, zz, 'man', q, true); else for (const k of [-0.45, 0.45]) human(cg, xb + k, 0, zz - s * 0.02, {pose: 'sit', yaw: s > 0 ? Math.PI : 0, kind: rr(q, k + 3) < 0.35 ? 'woman' : 'man', id: q * 3 + k * 5, item: rr(q, k * 8) < 0.5 ? 'phone' : rr(q, k * 3) < 0.4 ? 'cup' : undefined});
        if (down) lay(xb, 1.28, zz, 'man', q + 40, rr(q, 6) < 0.5); if (q % 3) lay(xb, 2.03, zz, rr(q, 6) < 0.4 ? 'woman' : 'man', q + 7, true); }
      box(0.3, 0.2, 0.4, mc(['#8a4a2a', '#2a6a8a', '#c8a050'][q % 3], 0.9), xb, 0.15, zz - s * 0.12, cg, 0.05); }   // bag under the lower berth
  }
}
function furnishSL(cg, L, W, H, winX, doors) {
  berths(cg, L, W, H, false);
  for (const k of [0, 1]) human(cg, -3 + k * 6, 0, 0, {pose: 'stand', yaw: Math.PI / 2, kind: k ? 'porter' : 'man', id: 22 + k, item: 'cup'});
  cyl(0.14, 0.12, 0.35, mc('#c8ccd4', 0.3, 0.8), -3 + 0.35, 0.85, 0.22, cg, 12);   // the chai vendor's kettle
  box(0.8, 0.6, 0.5, mc('#c8342c', 0.7), 3.0, 0.35, 0.0, cg, 0.05); human(cg, 3.9, 0, 0.0, {pose: 'stand', yaw: -Math.PI / 2, kind: 'porter', id: 7, item: 'cup'});   // pantry trolley and the boy pushing it
}
function furnishAC(cg, L, W, H, winX, doors) {
  berths(cg, L, W, H, true);
  human(cg, 1.2, 0, 0.05, {pose: 'stand', yaw: Math.PI / 2, kind: 'tt', id: 3, item: 'satchel'}); box(0.3, 0.02, 0.22, mc('#fff4d0'), 1.2, 1.2, 0.25, cg, 0.005, false);   // the ticket checker with his chart
  human(cg, 1.9, 0, 0.05, {pose: 'stand', yaw: -Math.PI / 2, kind: 'man', id: 4, item: 'phone', arm: true});                                  // a passenger showing the e-ticket
  box(1.6, 0.05, 0.6, mc('#7a1f2a', 0.8), 5, 0.04, 0, cg, 0.02);
}
function furnishEMU(cg, L, W, H, winX, doors) {
  for (const z of [1, -1]) { for (let i = 0; i < 5; i++) { const x = -L / 2 + 2.2 + i * 2.6; box(2.0, 0.1, 0.5, mc('#2a55a4', 0.8), x, 0.42, z * (W / 2 - 0.35), cg, 0.03); box(2.0, 0.45, 0.07, mc('#2a55a4', 0.8), x, 0.7, z * (W / 2 - 0.08), cg, 0.03);
      for (const k of [-0.6, 0, 0.6]) if (rr(i + k, z) < 0.8) human(cg, x + k, 0, z * (W / 2 - 0.37), {pose: 'sit', yaw: z > 0 ? Math.PI : 0, kind: rr(i, k + z) < 0.3 ? 'woman' : 'man', id: i * 3 + (z > 0), item: rr(i, k * 4) < 0.45 ? 'phone' : undefined}); } }
  for (let i = 0; i < 16; i++) human(cg, -L / 2 + 1.5 + rr(i, 8) * (L - 3), 0, (rr(i, 9) - 0.5) * 1.1, {pose: 'stand', yaw: rr(i, 2) < 0.5 ? Math.PI / 2 : -Math.PI / 2, kind: i % 4 === 0 ? 'woman' : 'man', id: i + 9, item: i % 3 === 0 ? 'phone' : i % 5 === 0 ? 'bag' : undefined, arm: i % 2 === 0});
  for (const z of [-0.5, 0.5]) box(L - 1, 0.04, 0.04, mc('#c8ccd4', 0.3, 0.8), 0, H - 0.35, z, cg, 0.005, false);
  for (let i = 0; i < 12; i++) { const x = -L / 2 + 1 + i * 1.3; for (const z of [-0.5, 0.5]) cyl(0.012, 0.012, 0.32, mc('#c8ccd4', 0.3, 0.8), x, H - 0.51, z, cg, 6); }
}
function furnishMetro(cg, L, W, H, winX, doors) {
  for (const z of [1, -1]) { for (let i = 0; i < winX.length; i++) { const x = winX[i] - L / 2; for (const k of [-0.42, 0.42]) { box(0.8, 0.08, 0.5, mc(i % 2 ? '#e0782a' : '#2a55a4', 0.7), x + k * 0.0, 0.46, z * (W / 2 - 0.35), cg, 0.04); } }
    for (let i = 0; i < winX.length; i++) { const x = winX[i] - L / 2; for (const k of [-0.42, 0.42]) { if (rr(i + k, z) < 0.8) human(cg, x + k, 0, z * (W / 2 - 0.37), {pose: 'sit', seatY: 0.46, yaw: z > 0 ? Math.PI : 0, kind: rr(i, k * 3 + z) < 0.35 ? 'woman' : 'man', id: i * 2 + (z > 0) + (k > 0), item: rr(i, k * 6) < 0.55 ? 'phone' : undefined}); } } }
  for (let i = 0; i < 11; i++) human(cg, -L / 2 + 1.4 + rr(i, 8) * (L - 2.8), 0, (rr(i, 9) - 0.5) * 1.0, {pose: 'stand', yaw: rr(i, 2) < 0.5 ? Math.PI / 2 : -Math.PI / 2, kind: i % 3 === 0 ? 'woman' : 'man', id: i + 4, item: i % 2 ? 'phone' : undefined, arm: true});
  for (const x of [-4.2, -1.4, 1.4, 4.2]) cyl(0.035, 0.035, H, mc('#e8ecf2', 0.3, 0.8), x, H / 2, 0, cg, 8);
  for (const z of [-0.3, 0.3]) box(L - 1.5, 0.05, 0.05, mc('#e8ecf2', 0.3, 0.8), 0, H - 0.1, z, cg, 0.005, false);
  box(L - 3, 0.28, 0.02, mc('#fff6d8', 0.6), 0, H - 0.2, W / 2 - 0.1, cg, 0.01, false); box(L - 3, 0.28, 0.02, mc('#fff6d8', 0.6), 0, H - 0.2, -(W / 2 - 0.1), cg, 0.01, false);   // route strips
}
