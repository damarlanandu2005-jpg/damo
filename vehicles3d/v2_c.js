/* ---------- fittings every coach shares ---------- */
function fittings(cg, o = {}) {
  const {L, W, H, kind, doors} = cg.userData, gold = mc('#f0c830', 0.5, 0.2);
  for (const s of [1, -1]) {
    for (const dx of doors) { box(0.9, 0.08, 0.38, mc('#8a8c94', 0.5, 0.6), dx - L / 2, -0.55, s * (W / 2 + 0.2), cg, 0.01); box(0.9, 0.08, 0.38, mc('#8a8c94', 0.5, 0.6), dx - L / 2, -0.95, s * (W / 2 + 0.22), cg, 0.01);
      for (const hx of [-0.5, 0.5]) cyl(0.025, 0.025, 1.3, gold, dx - L / 2 + hx, 0.7, s * (W / 2 + 0.08), cg, 8); }
    for (const tx of [-3.2, 3.2]) box(1.4, 0.5, 0.7, mc('#2a2a30', 0.6), tx, -0.55, s * 0.85, cg, 0.06);   // under-slung tanks
  }
  box(L - 2.5, 0.18, W - 0.5, mc('#17356a', 0.6), 0, -0.3, 0, cg, 0.04);
  for (const e of [1, -1]) { cylX(0.12, 0.6, mc('#2a2a30', 0.5, 0.6), e * (L / 2 + 0.3), -0.05, 0, cg, 12); box(0.12, 0.3, 0.3, mc('#b8bcc4', 0.3, 0.8), e * (L / 2 + 0.1), -0.2, 0.7, cg, 0.02); box(0.12, 0.3, 0.3, mc('#b8bcc4', 0.3, 0.8), e * (L / 2 + 0.1), -0.2, -0.7, cg, 0.02); }
  if (kind === 'ac') for (const ax of [-3.5, 3.5]) box(2.4, 0.38, 1.3, mc('#e8ecf2', 0.5, 0.3), ax, H + 0.5, 0, cg, 0.08).userData.roof = true;
  else if (kind !== 'metro') for (let i = 0; i < 5; i++) cyl(0.11, 0.14, 0.2, mc('#9a9ca4', 0.5, 0.5), -5.5 + i * 2.7, H + 0.43, 0, cg, 12).userData.roof = true;
  for (const s of [1, -1]) box(L - 3, 0.06, 0.05, mc('#c8ccd4', 0.3, 0.8), 0, 1.45, s * (W / 2 + 0.03), cg, 0.005, false);   // grab rail
  const bo = {wb: 1.0, r: 0.45, floor: cg.userData.floor, rail: cg.userData.rail}; bogie(cg, -L / 2 + 2.6, bo); bogie(cg, L / 2 - 2.6, bo);
}
/* ---------- the rubber vestibule (gangway) joining two coaches ---------- */
function gangway(parent, x, gap, floor, kind) {
  const w = kind === 'metro' || kind === 'emu' ? 2.2 : 1.0, g = group(x, floor, 0, parent);
  box(gap + 0.2, 0.08, w + 0.3, mc('#3a3a42', 0.7), 0, -0.04, 0, g, 0.02);
  for (const s of [1, -1]) box(gap + 0.1, 2.2, 0.12, mc('#1a1a1e', 0.9), 0, 1.05, s * (w / 2 + 0.12), g, 0.02);
  box(gap + 0.1, 0.12, w + 0.36, mc('#1a1a1e', 0.9), 0, 2.15, 0, g, 0.02);
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) box(0.03, 2.2, 0.16, mc('#3a3a3e', 0.9), -gap / 2 + 0.1 + i * (gap - 0.2) / 4, 1.05, s * (w / 2 + 0.12), g, 0.005, false);
}
/* ---------- electric loco: blue, with a driver and assistant visible in the cab ---------- */
function makeLoco(parent, x, o = {}) {
  const L = 17, TW = 3.0, g = group(x, 0, 0, parent), [c1, c2, c3] = o.liv ?? ['#1f4f9c', '#f4f2ec', '#e0782a'];
  add(shapedBody(L, 3.2, TW, {nose: 1.7, taper: 0.86, drop: 0.5, front: true, back: true, base: c1, bands: [[1.1, 1.38, c2], [0.98, 1.08, c3]]}), vcMat(), 0, 3.05, 0, g);
  box(L - 1.0, 0.6, TW + 0.06, mc(c3, 0.6), 0, 1.3, 0, g, 0.03); box(L - 1.0, 0.1, TW + 0.08, mc('#17356a', 0.5), 0, 4.72, 0, g, 0.03);
  const sd = (len) => wallMat(len, 2.7, (c, u, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h); c.fillStyle = c2; c.fillRect(0, h * 0.58, w, 0.28 * u); c.fillStyle = c3; c.fillRect(0, h * 0.58 + 0.3 * u, w, 0.1 * u);
    c.fillStyle = '#0e2447'; for (const [x0, n] of [[1.8, 7], [5.6, 7], [9.4, 5]]) for (let i = 0; i < n; i++) rrect(c, (x0 + i * 0.3) * u, 0.3 * u, 0.18 * u, 1.2 * u, 8);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${0.34 * u}px BT2, sans-serif`; c.fillText('INDIAN RAILWAYS', w * 0.5, h * 0.58 + 0.72 * u); c.font = `700 ${0.26 * u}px BT2, sans-serif`; c.fillText((o.name ?? 'WAP-7 · 30421 · LALLAGUDA'), w * 0.5, h * 0.18);
    c.fillStyle = '#0e1a2a'; rrect(c, 0.15 * u, 0.35 * u, 0.7 * u, 1.5 * u, 10); rrect(c, w - 0.85 * u, 0.35 * u, 0.7 * u, 1.5 * u, 10); c.fillStyle = '#7ab0d8'; rrect(c, 0.25 * u, 0.45 * u, 0.5 * u, 0.55 * u, 8); rrect(c, w - 0.75 * u, 0.45 * u, 0.5 * u, 0.55 * u, 8); });
  for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(L - 3.4, 2.7), sd(L - 3.4), 0, 3.05, s * (TW / 2 + 0.012), g, false); if (s < 0) p.rotation.y = Math.PI; }
  // cab ends
  for (const s of [1, -1]) {
    const e = group(s * (L / 2 + 0.01), 0, 0, g); e.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    add(new THREE.PlaneGeometry(2.6, 1.0), mc('#1a2a3a', 0.7), 0, 3.5, 0.03, e, false);               // the cab window's dark inside
    box(2.7, 0.5, 0.5, mc(c1, 0.5), 0, 2.95, 0.3, e, 0.05); box(2.7, 0.22, 0.5, mc('#0e2447'), 0, 4.1, 0.3, e, 0.04);   // console and visor
    for (const px of [-1.18, 0, 1.18]) box(0.1, 1.0, 0.3, mc('#0e2447'), px, 3.55, 0.35, e, 0.02);
    const pilots = [[-0.55, 'khaki'], [0.55, 'khaki']]; pilots.forEach(([px, k], i) => { const h = human(e, px, 2.0, 0.12, {pose: 'stand', kind: k, id: i + (s > 0 ? 7 : 2), item: i ? 'cup' : undefined}); h.scale.setScalar(0.95); });
    add(new THREE.PlaneGeometry(2.5, 1.0), new THREE.MeshStandardMaterial({color: '#6a90b0', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.6}), 0, 3.5, 0.52, e, false);
    for (const wx of [-0.6, 0.6]) { cylZ(0.015, 0.55, mc('#17101a'), wx * 0.9, 3.75, 0.56, e, 6).rotation.set(0, 0, 0.9 * (wx > 0 ? -1 : 1)); }   // wipers
    for (const hx of [-0.55, 0.55]) box(0.38, 0.4, 0.12, emis('#fff6d0'), hx, 2.3, 0.1, e, 0.1, false);
    box(0.16, 0.16, 0.1, emis('#ff3a2a'), -1.1, 2.3, 0.1, e, 0.03, false); box(0.16, 0.16, 0.1, emis('#ff3a2a'), 1.1, 2.3, 0.1, e, 0.03, false);
    box(0.9, 0.24, 0.05, mc('#f6f2e8'), 0, 1.75, 0.1, e, 0.02, false); box(2.7, 0.28, 0.14, mc(c3, 0.6), 0, 1.0, 0.08, e, 0.03);
    for (const bz of [-1.0, 1.0]) { cylZ(0.0001, 0.001, mc('#000'), 0, 0, 0, e, 3).visible = false; const b = cyl(0.16, 0.16, 0.6, mc('#2a2a30', 0.4, 0.6), bz, 1.25, 0.35, e, 16); b.rotation.x = Math.PI / 2; box(0.1, 0.5, 0.05, mc('#b8bcc4', 0.3, 0.8), bz, 1.25, 0.65, e, 0.01, false); }
    box(0.4, 0.5, 0.5, mc('#2a2a30'), -0.9, 1.3, 0.3, e, 0.05); cyl(0.05, 0.05, 0.4, mc('#c8342c'), 0.9, 1.35, 0.35, e, 8);   // air hoses
    // side mirrors on stalks
    for (const mz of [-1, 1]) { box(0.5, 0.05, 0.06, mc('#2a2a30', 0.5, 0.5), mz * 1.52, 3.65, 0.35, e, 0.01); box(0.05, 0.3, 0.2, mc('#1a1a22', 0.5), mz * 1.78, 3.65, 0.35, e, 0.02); box(0.02, 0.26, 0.17, mc('#b8d0e8', 0.1, 0.8), mz * 1.78 + (mz > 0 ? -0.03 : 0.03), 3.65, 0.36, e, 0.005, false); }
  }
  for (const px of [-2.5, 3.2]) { const pg = group(px, 4.72, 0, g); for (const sz of [-0.6, 0.6]) { box(0.1, 0.08, 0.1, mc('#2a2a30'), 0, 0.02, sz, pg, 0.01); const a = box(0.06, 1.3, 0.06, mc('#9a9ca4', 0.4, 0.7), 0, 0.6, sz, pg, 0.01); a.rotation.z = 0.5; const b = box(0.06, 1.3, 0.06, mc('#9a9ca4', 0.4, 0.7), 0, 1.4, sz, pg, 0.01); b.rotation.z = -0.5; } box(0.14, 0.06, 1.8, mc('#3a3a40'), 0.0, 1.9, 0, pg, 0.01, false); box(0.1, 0.06, 1.7, mc('#2a2a30'), 0, 0.05, 0, pg, 0.01, false); }
  for (const rx of [-6.4, 6.4]) box(1.4, 0.35, 2.1, mc('#9a9ca4', 0.5, 0.5), rx, 4.9, 0, g, 0.05);
  for (const bx of [-5.6, 5.6]) { const bg = group(bx, 0, 0, g); box(4.4, 0.3, 1.6, mc('#2a2a30', 0.5, 0.5), 0, 1.05, 0, bg, 0.04); for (const sz of [-0.95, 0.95]) box(4.4, 0.4, 0.14, mc('#3a3a40', 0.5, 0.5), 0, 0.8, sz, bg, 0.03); for (const wx of [-1.8, 0, 1.8]) { for (const wz of [-0.75, 0.75]) wheel(bg, wx, 0.8, wz, 0.55); cylZ(0.07, 1.8, mc('#2a2a30', 0.5, 0.6), wx, 0.8, 0, bg, 10); } }
  return g;
}
/* ---------- a track with a platform, masts and wire ---------- */
function trackSet(g, o = {}) {
  groundPlane(g, 220, 120, '#9a9a72', 0);
  const gt2 = gravelT.clone(); gt2.needsUpdate = true; gt2.repeat.set(90, 1.6); const bed = add(new THREE.PlaneGeometry(200, 3.8), mat('#ffffff', 1, 0, {map: gt2}), 0, 0.14, 0, g, false); bed.rotation.x = -Math.PI / 2;
  for (const z of [-0.72, 0.72]) box(200, 0.12, 0.09, mc('#8a8c94', 0.35, 0.7), 0, 0.2, z, g, 0.01, false);
  for (let x = -98; x <= 98; x += 0.62) box(0.2, 0.1, 2.5, mc('#6a6a66'), x, 0.17, 0, g, 0.01, false);
  if (o.platform !== false) { box(200, 1.1, 5.2, mc('#b4b0a8'), 0, 0.55, 4.55, g, 0.02); box(200, 0.03, 0.4, mc('#f0c830'), 0, 1.115, 2.1, g, 0.005, false); }
  if (o.wire !== false) { for (let x = -96; x <= 96; x += 11) { box(0.22, 7.8, 0.22, mc('#8a8c94', 0.5, 0.6), x, 3.9, -5.2, g, 0.01); box(0.14, 0.14, 6.0, mc('#8a8c94', 0.5, 0.6), x, 7.2, -2.2, g, 0.01, false); box(0.04, 1.1, 0.04, mc('#6a6c74'), x, 6.55, 0, g, 0.005, false); }
    box(200, 0.035, 0.035, mc('#d8a050', 0.4, 0.8), 0, 6.05, 0, g, 0.005, false); box(200, 0.03, 0.03, mc('#3a3a40'), 0, 6.65, 0, g, 0.005, false); }
  for (let i = 0; i < 26; i++) { const x = -90 + i * 7 + rr(i, 1) * 2, z = -26 - rr(i, 2) * 14; cyl(0.2, 0.28, 3.4, mc('#6a4a2a'), x, 1.7, z, g, 6); ball(2.0 + rr(i, 3), mc(['#3a8a3a', '#4aa04a', '#5a9a3a'][i % 3], 0.9), x, 4.2, z, g, false); }
  for (let i = 0; i < 16; i++) { const x = -80 + i * 10 + rr(i, 4) * 3, h = 5 + rr(i, 5) * 8; box(5 + rr(i, 6) * 3, h, 5, mc(['#d8c8a8', '#b8c8d8', '#e0b898', '#c8b8c8'][i % 4]), x, h / 2, -42 - rr(i, 7) * 6, g, 0.1, false); }
}
/* ================= SET: the long-distance express (loco + AC, sleeper and two general coaches) ================= */
function makeExpress(into) {
  const g = into ?? group(0, 0, 0); if (!into) trackSet(g);
  makeLoco(g, 8.4);
  const gap = 0.9, Lc = 15.5; let x = 8.4 - 17 / 2 - 1.0 - Lc / 2;
  const kinds = ['ac', 'sl', 'gs', 'gs'];
  kinds.forEach((k, i) => { const cg = railCar(g, x, {kind: k, L: Lc, solidEnds: [...(i === 0 ? [1] : []), ...(i === kinds.length - 1 ? [-1] : [])]}); fittings(cg); if (i < kinds.length - 1) gangway(g, x - (Lc + 1.3) / 2, 1.3, FLOOR, k); x -= Lc + 1.3; });
  return g;
}
