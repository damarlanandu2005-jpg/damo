/* ================= SET: MMTS local train (3 cars, cab at the front) ================= */
function cabBlock(parent, xFace, floor, W, col, label2, bands) {
  const bl = 3.6; add(shapedBody(bl, 3.2, W, {nose: 3.0, taper: 0.8, drop: 0.6, front: true, base: col, bands}), vcMat(0.35, 0.2), xFace - bl / 2, floor + 1.35, 0, parent);
  const e = cabFront(parent, xFace + 0.01, floor + 1.72, 2.0, 1.0, {col, id: 8});
  for (const hz of [-0.95, 0.95]) { box(0.14, 0.34, 0.34, emis('#fff6d0'), xFace + 0.02, floor + 0.55, hz, parent, 0.08, false); box(0.1, 0.16, 0.2, emis('#ff9a2a'), xFace + 0.0, floor + 0.55, hz * 1.35, parent, 0.03, false); }
  box(0.08, 0.2, 1.0, emis('#101010'), xFace + 0.03, floor + 2.5, 0, parent, 0.02, false);
  add(new THREE.PlaneGeometry(1.0, 0.2), new THREE.MeshBasicMaterial({map: ctex(256, 64, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff9a2a'; c.font = '700 40px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label2, w / 2, h / 2 + 2); }), toneMapped: false}), xFace + 0.075, floor + 2.5, 0, parent, false).rotation.y = Math.PI / 2;
  for (const s of [1, -1]) { box(0.5, 0.05, 0.06, mc('#2a2a30', 0.5, 0.5), xFace - 0.9, floor + 1.7, s * (W / 2 + 0.1), parent, 0.01); box(0.05, 0.3, 0.2, mc('#1a1a22', 0.5), xFace - 0.9, floor + 1.7, s * (W / 2 + 0.35), parent, 0.02); }
}
function makeMMTS(into) {
  const g = into ?? group(800, 0, 0); if (!into) trackSet(g);
  const L = 15.5, cars = 3; let x = 6;
  for (let k = 0; k < cars; k++) { const front = k === 0; const cg = railCar(g, x, {kind: 'emu', L: 15.5, doors: [1.6, 5.1, L - 5.1, L - 1.6], solidEnds: [...(k === 0 ? [1] : []), ...(k === cars - 1 ? [-1] : [])]}); fittings(cg); if (k < cars - 1) gangway(g, x - (L + 1.3) / 2, 1.3, FLOOR, 'emu'); if (front) cabBlock(g, x + L / 2 + 3.6, FLOOR, 3.1, '#eef0f4', 'SECUNDERABAD', [[0.25, 0.75, '#f0c830'], [0.85, 0.97, '#1f4f9c']]); x -= L + 1.3; }
  return g;
}
SETS.mmts = makeMMTS();
/* ================= SET: Hyderabad-style metro: a station on a viaduct, doors open, people boarding ================= */
function makeMetro(into) {
  const g = into ?? group(1200, 0, 0), conc = mc('#b6b2aa', 0.9), DY = 10.5, RAIL = DY + 0.4, FL = RAIL + 1.0;
  if (!into) groundPlane(g, 220, 90, '#6d6a62', 0);
  const road = add(new THREE.PlaneGeometry(200, 14), mat('#ffffff', 0.95, 0, {map: canvasTex(256, 64, (c) => { c.fillStyle = '#62626a'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#e8e4dc'; for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 8, 30, 36, 4); }, [32, 1])}), 0, 0.02, 14, g, false); road.rotation.x = -Math.PI / 2;
  for (let x = -90; x <= 90; x += 22) { cyl(0.95, 1.15, DY - 1.0, conc, x, (DY - 1.0) / 2, 0, g, 24); box(2.8, 1.5, 9.8, conc, x, DY - 0.75, 0, g, 0.3); }
  box(200, 0.6, 9.4, conc, 0, DY - 0.35, 0, g, 0.1);
  for (const s of [1, -1]) { box(200, 0.9, 0.18, mc('#d8d4cc'), 0, DY + 1.0, s * 4.7, g, 0.02); box(200, 0.14, 0.2, mc('#c8342c'), 0, DY + 1.5, s * 4.7, g, 0.02, false); }
  box(200, 0.5, 9.0, mc('#4a4a50'), 0, DY + 0.05, 0, g, 0.02);
  for (const tz of [-2.6, 2.6]) { for (const z of [-0.72, 0.72]) box(200, 0.1, 0.08, mc('#9a9ca4', 0.3, 0.8), 0, RAIL - 0.05, tz + z, g, 0.01, false); for (let x = -98; x <= 98; x += 0.7) box(0.2, 0.08, 2.0, mc('#2a2a2e'), x, RAIL - 0.12, tz, g, 0.01, false); }
  decorMetro(g, DY);
  // station: an island platform, glass canopy, name boards, benches, signs
  box(60, 0.95, 2.2, mc('#c8c4bc'), 0, FL - 0.55, 0, g, 0.03); box(60, 0.04, 0.3, mc('#f0c830'), 0, FL - 0.06, 0.95, g, 0.005, false); box(60, 0.04, 0.3, mc('#f0c830'), 0, FL - 0.06, -0.95, g, 0.005, false);
  box(60, 0.2, 8.0, mat('#9ac8e8', 0.2, 0.3, {transparent: true, opacity: 0.55}), 0, DY + 6.2, 0, g, 0.03);
  for (const s of [1, -1]) box(60, 0.14, 0.14, mc('#4a5a6a', 0.4, 0.6), 0, DY + 6.05, s * 4.0, g, 0.01, false);
  for (let x = -26; x <= 26; x += 8) cyl(0.14, 0.14, 5.4, mc('#c8ccd4', 0.4, 0.5), x, FL + 2.5, 0, g, 12);
  for (const sz of [1.2, -1.2]) add(new THREE.PlaneGeometry(4.2, 1.0), new THREE.MeshBasicMaterial({map: label('అమీర్‌పేట్\nAMEERPET', 768, 200, '#c8342c', '#ffffff', 68, {edge: '#ffffff', r: 20}), toneMapped: false}), 0, DY + 5.2, sz, g, false).rotation.y = sz > 0 ? 0 : Math.PI;
  for (const x of [-18, 18]) { box(1.8, 0.1, 0.5, mc('#2a55a4'), x, FL + 0.45, 0, g, 0.03); box(1.8, 0.5, 0.08, mc('#2a55a4'), x, FL + 0.75, -0.22, g, 0.03); for (const k of [0, 1]) human(g, x - 0.4 + k * 0.8, FL, 0.05, {pose: 'sit', seatY: 0.45, yaw: Math.PI, kind: k ? 'woman' : 'man', id: x + k, item: 'phone'}); }
  for (let i = 0; i < 9; i++) human(g, -26 + i * 6.2 + rr(i, 1) * 2, FL, (rr(i, 2) - 0.5) * 1.2, {pose: 'stand', yaw: rr(i, 3) * 6, kind: i % 3 === 0 ? 'woman' : 'man', id: i + 2, item: i % 2 ? 'phone' : 'bag'});
  // trees and buildings
  for (let x = -80; x <= 80; x += 7) { const z = 6 + rr(x, 3) * 3; cyl(0.1, 0.14, 1.8, mc('#6a4a2a'), x + 2, 0.9, z, g, 6); ball(1.1, mc(['#3a8a3a', '#4aa04a'][Math.abs(Math.floor(x)) % 2], 0.9), x + 2, 2.5, z, g, false); }
  if (!into) for (let i = 0; i < 12; i++) { const h = 8 + rr(i, 5) * 14; box(6 + rr(i, 6) * 3, h, 6, mc(['#d8c8a8', '#b8c8d8', '#e0b898', '#c8b8c8'][i % 4]), -70 + i * 13, h / 2, -26, g, 0.1, false); }
  // the train: 3 cars, the front car with a cab, on the +z track
  const TR = group(0, 0, 0, g), L = 15.2; let x = 8; for (let k = 0; k < 3; k++) { const cg = railCar(TR, x, {kind: 'metro', L, floor: FL, rail: RAIL, z: 2.6, solidEnds: [...(k === 0 ? [1] : []), ...(k === 2 ? [-1] : [])]}); fittings(cg); if (k < 2) gangway(group(0, 0, 2.6, TR), x - (L + 1.3) / 2, 1.3, FL, 'metro'); if (k === 0) cabBlock(group(0, 0, 2.6, TR), x + L / 2 + 3.6, FL, 3.1, '#e6eaf0', 'MIYAPUR', [[0.4, 0.62, '#c8342c'], [0.28, 0.36, '#1f6a3a']]); x -= L + 1.3; }
  if (into) STAGE.metro = {g, TR, FL};
  return g;
}
SETS.metro = makeMetro();
