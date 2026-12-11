/* ================= SET: TSRTC-style express bus, see-through windows, driver, conductor and passengers ================= */
function makeBus(into) {
  const g = into ?? group(1600, 0, 0), BL = 11.6, BW = 2.6, FY = 0.95, H = 2.35, red = '#c8342c', cream = '#f2ead8';
  if (!into) groundPlane(g, 160, 80, '#6d6a62', 0);
  const road = add(new THREE.PlaneGeometry(160, 18), mat('#ffffff', 0.95, 0, {map: canvasTex(256, 64, (c) => { c.fillStyle = '#62626a'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#e8e4dc'; for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 8, 30, 36, 4); }, [24, 1])}), 0, 0.02, 0, g, false); road.rotation.x = -Math.PI / 2;
  box(160, 0.2, 6, mc('#b4b0a8'), 0, 0.1, -11, g, 0.02);
  for (const x of [-10, -3]) cyl(0.07, 0.07, 3, mc('#2a55a4', 0.5, 0.4), x, 1.5, -9, g, 10); box(7.4, 0.12, 2.2, mc('#2a55a4'), -6.5, 3.05, -9.6, g, 0.03); box(6.8, 1.6, 0.06, mat('#9ac8e8', 0.2, 0.3, {transparent: true, opacity: 0.45}), -6.5, 1.5, -10.6, g, 0.01, false);
  add(new THREE.PlaneGeometry(3.2, 0.55), new THREE.MeshBasicMaterial({map: label('బస్ స్టాప్ · BUS STOP', 768, 140, '#2a55a4', '#ffffff', 60, {r: 14}), toneMapped: false}), -6.5, 3.4, -8.45, g, false);
  for (const k of [0, 1, 2]) human(g, -9 + k * 1.2, 0.2, -9.7, {pose: 'stand', yaw: 0.4, kind: k === 1 ? 'woman' : 'man', id: k + 11, item: k === 0 ? 'bag' : 'phone'});
  const bg = group(0, FY, 0, g);
  // shell
  box(BL, 0.2, BW, mc('#4a4a52', 0.8), 0, -0.1, 0, bg, 0.02); box(BL - 0.1, 0.07, BW - 0.1, mc('#eee8dc', 0.9), 0, H + 0.03, 0, bg, 0.02, false).userData.roof = true;
  box(BL + 0.1, 0.22, BW + 0.08, mc(cream, 0.5), 0, H + 0.2, 0, bg, 0.1).userData.roof = true; box(BL, 0.5, BW + 0.04, mc('#2a2a30', 0.6), 0, -0.45, 0, bg, 0.05);
  const win = [-4.5, -2.9, -1.3, 0.3, 1.9], dX = BL / 2 - 1.7;
  const side = (s) => wallMat(BL, H + 0.2, (c, u, w, h) => {
    const Y = (m) => h - m * u, X = (m) => (m + BL / 2) * u;
    c.fillStyle = red; c.fillRect(0, 0, w, h); c.fillStyle = cream; c.fillRect(0, Y(0.62), w, 0.5 * u); c.fillRect(0, Y(H + 0.18), w, 0.1 * u); c.fillStyle = '#1f4f9c'; c.fillRect(0, Y(0.12), w, 0.1 * u);
    c.fillStyle = red; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${0.34 * u}px BT2, sans-serif`; c.fillText('TSRTC EXPRESS', X(-1.2), Y(0.36)); c.fillStyle = '#ffd23a'; c.font = `700 ${0.22 * u}px BT2, sans-serif`;
    cut(c, () => { for (const x of win) rrect(c, X(x) - 0.7 * u, Y(1.95), 1.4 * u, 1.1 * u, 10); if (s < 0) rrect(c, X(dX) - 0.55 * u, Y(2.2), 1.1 * u, 2.2 * u, 8); else rrect(c, X(BL / 2 - 0.95) - 0.45 * u, Y(2.0), 0.9 * u, 1.1 * u, 8); });
    c.strokeStyle = '#2a2a30'; c.lineWidth = 8; for (const x of win) { c.strokeRect(X(x) - 0.7 * u, Y(1.95), 1.4 * u, 1.1 * u); c.beginPath(); c.moveTo(X(x), Y(1.95)); c.lineTo(X(x), Y(0.85)); c.stroke(); }
    if (s < 0) { c.strokeStyle = '#c8ccd4'; c.lineWidth = 8; c.strokeRect(X(dX) - 0.55 * u, Y(2.2), 1.1 * u, 2.2 * u); }
    c.fillStyle = '#ffffff'; c.fillRect(0, Y(0.2), 0, 0);
  }, false, 110);
  for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(BL, H + 0.2), side(s), 0, H / 2 - 0.0, s * BW / 2, bg, false); p.userData.wall = s; if (s < 0) p.rotation.y = Math.PI; }
  for (const s of [1, -1]) for (const x of win) add(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshStandardMaterial({color: '#304860', transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.5}), x, 1.4, s * (BW / 2 - 0.02), bg, false).userData.wall = s;
  // front wall: a big windscreen
  const fr = group(BL / 2 - 0.02, 0, 0, bg); fr.rotation.y = Math.PI / 2;
  add(new THREE.PlaneGeometry(BW, H + 0.2), wallMat(BW, H + 0.2, (c, u, w, h) => { c.fillStyle = red; c.fillRect(0, 0, w, h); c.fillStyle = cream; c.fillRect(0, h - 0.7 * u, w, 0.1 * u); cut(c, () => rrect(c, 0.2 * u, h - 2.15 * u, w - 0.4 * u, 1.35 * u, 14)); c.strokeStyle = '#2a2a30'; c.lineWidth = 9; c.strokeRect(0.2 * u, h - 2.15 * u, w - 0.4 * u, 1.35 * u); c.beginPath(); c.moveTo(w / 2, h - 2.15 * u); c.lineTo(w / 2, h - 0.8 * u); c.stroke(); }, false, 130), 0, H / 2, 0.02, fr, false);
  add(new THREE.PlaneGeometry(BW - 0.3, 1.3), new THREE.MeshStandardMaterial({color: '#304860', transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.5}), 0, 1.45, 0.04, fr, false);
  add(new THREE.PlaneGeometry(BW - 0.3, 0.3), new THREE.MeshBasicMaterial({map: ctex(768, 90, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff9a2a'; c.font = '700 56px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HYDERABAD → VIZAG', w / 2, h / 2 + 2); }), toneMapped: false}), 0, 2.28, 0.05, fr, false);
  box(BW + 0.1, 0.95, 0.3, mc(red, 0.45), 0, -0.4, 0.1, fr, 0.08); box(BW + 0.06, 0.1, 0.3, mc(cream, 0.5), 0, -0.05, 0.13, fr, 0.03);
  box(BW - 0.7, 0.45, 0.06, mc('#2a2a30', 0.6), 0, -0.45, 0.28, fr, 0.02, false); for (let i = 0; i < 6; i++) box(BW - 0.8, 0.03, 0.04, mc('#9a9ca4', 0.4, 0.6), 0, -0.6 + i * 0.07, 0.31, fr, 0.005, false);
  box(BW + 0.12, 0.28, 0.3, mc('#2a2a30', 0.5, 0.5), 0, -0.8, 0.22, fr, 0.06); cylZ(0.04, 0.2, mc('#9a9ca4', 0.3, 0.8), 0.6, -0.78, 0.4, fr, 8);   // bumper and tow hook
  for (const hz of [-1, 1]) { cylZ(0.2, 0.12, mc('#2a2a30', 0.4, 0.5), hz * 0.9, -0.35, 0.27, fr, 20).rotation.set(Math.PI / 2, 0, 0); const hl = cylZ(0.16, 0.14, emis('#fff6d0'), hz * 0.9, -0.35, 0.28, fr, 20); box(0.28, 0.1, 0.1, emis('#ffa030'), hz * 1.14, -0.15, 0.25, fr, 0.03, false); cylZ(0.07, 0.1, emis('#ffffe0'), hz * 0.55, -0.7, 0.3, fr, 12); }
  add(new THREE.PlaneGeometry(0.62, 0.16), new THREE.MeshBasicMaterial({map: ctex(256, 66, (c, w, h) => { c.fillStyle = '#f2ead8'; c.fillRect(0, 0, w, h); c.fillStyle = '#17101a'; c.font = '700 40px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TS 08 Z 0421', w / 2, h / 2 + 2); }), toneMapped: false}), 0, -0.62, 0.275, fr, false);
  // wipers
  for (const wx of [-0.55, 0.45]) { const a = box(0.03, 0.95, 0.03, mc('#17101a'), wx, 0.95, 0.07, fr, 0.005, false); a.rotation.z = wx < 0 ? 0.55 : 0.5; box(0.03, 0.04, 0.04, mc('#17101a'), wx, 0.5, 0.07, fr, 0.005, false); }
  // big side mirrors on double arms, a convex mirror beneath each, and a small mirror inside above the windscreen
  for (const s of [1, -1]) { const mx = s * (BW / 2 + 0.68);
    for (const my of [1.8, 1.25]) box(0.75, 0.05, 0.06, mc('#2a2a30', 0.5, 0.6), s * (BW / 2 + 0.32), my, 0.04, fr, 0.01);
    const br = box(0.5, 0.04, 0.05, mc('#2a2a30', 0.5, 0.6), s * (BW / 2 + 0.1), 1.0, 0.04, fr, 0.01); br.rotation.z = s * 0.9;
    box(0.06, 0.7, 0.07, mc('#2a2a30', 0.5, 0.6), s * (BW / 2 + 0.62), 1.55, 0.04, fr, 0.01);
    box(0.3, 0.8, 0.14, mc('#1a1a22', 0.6), mx, 1.55, 0.05, fr, 0.05); box(0.24, 0.7, 0.02, mc('#c8e0f4', 0.05, 0.9), mx, 1.55, 0.13, fr, 0.005, false);
    const cv = ball(0.12, mc('#c8e0f4', 0.05, 0.9), s * (BW / 2 + 0.55), 0.95, 0.07, fr, false); cv.scale.set(1, 1, 0.45); box(0.03, 0.45, 0.03, mc('#2a2a30'), s * (BW / 2 + 0.5), 1.2, 0.04, fr, 0.005, false); box(0.28, 0.03, 0.03, mc('#2a2a30'), s * (BW / 2 + 0.38), 1.2, 0.04, fr, 0.005, false); }
  box(0.5, 0.2, 0.06, mc('#1a1a22', 0.6), 0.5, 2.05, -0.15, fr, 0.02, false); box(0.46, 0.16, 0.02, mc('#c8e0f4', 0.05, 0.9), 0.5, 2.05, -0.12, fr, 0.005, false);
  // tail
  const tl = group(-BL / 2 + 0.02, 0, 0, bg); tl.rotation.y = -Math.PI / 2;
  add(new THREE.PlaneGeometry(BW, H + 0.2), wallMat(BW, H + 0.2, (c, u, w, h) => { c.fillStyle = red; c.fillRect(0, 0, w, h); c.fillStyle = cream; c.fillRect(0, h - 0.7 * u, w, 0.1 * u); cut(c, () => { rrect(c, 0.8 * u, h - 2.05 * u, 1.0 * u, 1.95 * u, 8); }); c.strokeStyle = '#c8ccd4'; c.lineWidth = 8; c.strokeRect(0.8 * u, h - 2.05 * u, 1.0 * u, 1.95 * u); c.fillStyle = '#ffffff'; c.font = `700 ${0.3 * u}px BT2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TSRTC', w / 2, h - 0.35 * u); }, false, 130), 0, H / 2, 0.02, tl, false);
  box(0.08, 0.35, 0.06, mc('#c8342c', 0.5), -0.55, 0.95, 0.06, tl, 0.02, false); add(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({map: ctex(256, 66, (c, w, h) => { c.fillStyle = '#1f9a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 32px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT · నిష్క్రమణ', w / 2, h / 2 + 2); }), toneMapped: false}), -0.5, 2.15, 0.06, tl, false);
  box(BW + 0.1, 0.9, 0.3, mc(red, 0.45), 0, -0.4, 0.1, tl, 0.08); for (const hz of [-1, 1]) { box(0.3, 0.2, 0.08, emis('#ff2a2a'), hz * 1.05, 0.2, 0.15, tl, 0.04, false); box(0.14, 0.1, 0.08, emis('#ffa030'), hz * 1.05, 0.55, 0.15, tl, 0.02, false); }
  for (let i = 0; i < 6; i++) box(0.05, 0.04, 0.3, mc('#c8ccd4', 0.3, 0.8), -0.9, 0.0 + i * 0.4, 0.2, tl, 0.005, false);
  // wheels, arches, mud flaps, steps, handrail
  for (const bx of [3.9, -3.0]) { box(1.9, 0.9, BW + 0.06, mc('#1a1a1e', 0.9), bx, -0.15, 0, bg, 0.06); for (const wz of [-1.22, 1.22]) { wheel(bg, bx, 0.58 - FY, wz, 0.58, 0.26); } for (const wz of [-1.37, 1.37]) box(0.9, 0.5, 0.03, mc('#17101a', 0.9), bx - 0.8, -0.7, wz, bg, 0.01, false); }
  for (const wz of [-1.22, 1.22]) wheel(bg, -3.0, 0.58 - FY, wz * 0.0 + wz * 1.0, 0.58, 0.26);
  for (const k of [0, 1]) box(1.0, 0.1, 0.4, mc('#8a8c94', 0.5, 0.5), dX, -0.35 - k * 0.45, -BW / 2 - 0.22, bg, 0.01); for (const hx of [-0.55, 0.55]) cyl(0.025, 0.025, 1.6, mc('#f0c830', 0.4, 0.4), dX + hx, 0.8, -BW / 2 - 0.05, bg, 8);
  // inside: 2 + 2 seats, driver, conductor, passengers
  const seatC = ['#2a55a4', '#8a3a2a'];
  for (let r = 0; r < 8; r++) { const x = -4.7 + r * 1.0 + (r > 4 ? 0.3 : 0); for (const z of [-1.0, -0.55, 0.55, 1.0]) { if (x > 3.0 && z < 0) continue; box(0.5, 0.1, 0.42, mc(seatC[r % 2], 0.8), x, 0.42, z, bg, 0.03); box(0.08, 0.6, 0.42, mc(seatC[r % 2], 0.8), x - 0.28, 0.75, z, bg, 0.03);
      const id = r * 4 + (z > 0 ? 2 : 0) + (Math.abs(z) > 0.7 ? 1 : 0); if (rr(id, 9) < 0.78) human(bg, x - 0.05, 0, z, {pose: 'sit', yaw: Math.PI / 2, kind: rr(id, 3) < 0.35 ? 'woman' : rr(id, 4) < 0.08 ? 'kid' : 'man', id, item: rr(id, 5) < 0.35 ? 'phone' : rr(id, 6) < 0.2 ? 'bag' : undefined}); } }
  cylX(0.02, BL - 3, mc('#c8ccd4', 0.3, 0.8), -0.8, H - 0.3, 0.0, bg, 8);
  for (const [x, z] of [[1.2, 0.0], [-1.6, 0.1], [-3.5, -0.05]]) human(bg, x, 0, z, {pose: 'stand', yaw: Math.PI / 2, kind: x > 0 ? 'woman' : 'man', id: x * 3 + 20, item: x > 0 ? 'bag' : 'phone', arm: true});
  const drv = human(bg, BL / 2 - 1.1, 0, 0.95, {pose: 'sit', seatY: 0.5, yaw: Math.PI / 2, kind: 'khaki', id: 6, item: 'cup'});
  box(0.5, 0.1, 0.5, mc('#17101a', 0.9), BL / 2 - 1.3, 0.45, 0.95, bg, 0.04); box(0.1, 0.6, 0.5, mc('#17101a', 0.9), BL / 2 - 1.55, 0.78, 0.95, bg, 0.04);
  box(0.4, 0.6, BW - 0.3, mc('#2a2a30', 0.7), BL / 2 - 0.4, 0.6, 0, bg, 0.05); const sw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24), mc('#17101a', 0.6)); sw.position.set(BL / 2 - 0.6, 1.0, 0.95); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.4; sw.castShadow = true; bg.add(sw);
  const cond = human(bg, dX + 0.9, 0, -0.35, {pose: 'stand', yaw: -Math.PI / 2.4, kind: 'khaki', id: 3, item: 'satchel'}); box(0.12, 0.18, 0.1, emis('#9ad8ff'), dX + 0.78, 1.12, -0.6, bg, 0.02, false);
  const brd = human(g, dX, 0.62, -BW / 2 - 0.5, {pose: 'stand', yaw: Math.PI, kind: 'woman', id: 3, item: 'bag'}); brd.scale.setScalar(0.95);
  // exits: folding front door leaves, an EXIT sign, a cab partition, a fire extinguisher and a roof hatch
  for (const dxs of [-0.5, 0.5]) { const lf = box(0.5, 2.0, 0.04, mc('#c8ccd4', 0.4, 0.6), dX + dxs * 0.8, 1.0, -BW / 2 + 0.25, bg, 0.01, false); lf.rotation.y = dxs * 2.2; }
  box(0.5, 0.12, 0.04, emis('#3ad06a'), dX, 2.28, -BW / 2 + 0.08, bg, 0.01, false);
  box(0.06, 1.3, 1.25, mc('#2a2a30', 0.7), BL / 2 - 1.9, 0.75, 0.6, bg, 0.02); cyl(0.07, 0.07, 0.35, mc('#c8342c', 0.6), BL / 2 - 1.5, 0.28, 1.15, bg, 10);
  const roofStart = bg.children.length; box(0.9, 0.12, 0.9, mc('#c8ccd4', 0.4, 0.5), 1.8, H + 0.36, 0, bg, 0.03);   // roof emergency hatch
  // luggage on the roof, tied down
  box(BL - 1.5, 0.05, BW - 0.3, mc('#6a6a72', 0.4, 0.6), -0.2, H + 0.5, 0, bg, 0.01, false); for (const z of [-1.1, 1.1]) box(BL - 1.5, 0.12, 0.05, mc('#6a6a72', 0.4, 0.6), -0.2, H + 0.6, z, bg, 0.01, false);
  for (let i = 0; i < 6; i++) box(0.8 + rr(i, 2) * 0.7, 0.4 + rr(i, 3) * 0.4, 0.8 + rr(i, 4) * 0.5, mc(['#8a4a2a', '#2a6a8a', '#7a3a7a', '#c8a050', '#4a7a3a', '#c8342c'][i], 0.9), -4.5 + i * 1.7, H + 0.75, (rr(i, 5) - 0.5) * 0.8, bg, 0.08);
  box(BL - 2, 0.03, 0.03, mc('#c8a050', 0.9), -0.2, H + 0.78, 0.5, bg, 0.005, false);
  for (let i = roofStart; i < bg.children.length; i++) bg.children[i].userData.roof = true;
  return g;
}
SETS.bus = makeBus();
