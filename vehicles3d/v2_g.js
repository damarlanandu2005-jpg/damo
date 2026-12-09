/* ================= SET: Hyderabad-style station (round 1: layout) =================
   x = along the tracks, z = across them. Cameras sit on the -z side.
   z: -27 goods line | -19 local (MMTS) | platform 1 | -10 express (opposite way) | platform 2 with water fillers | 0 express | platform 3 + station building | forecourt | bus stand road | metro viaduct */
const PT = 1.1;   // platform top
function signBoard(g, text, x, y, z, w, h, bg, fg, ry = 0, fs = 44) {
  const m = new THREE.MeshBasicMaterial({map: ctex(512, Math.round(512 * h / w), (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.fillStyle = fg; c.font = `700 ${fs}px BT2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const ls = text.split('\n'); ls.forEach((t, i) => c.fillText(t, cw / 2, ch * (i + 0.5) / ls.length + 2)); }), toneMapped: false});
  const o = add(new THREE.PlaneGeometry(w, h), m, x, y, z, g, false); o.rotation.y = ry; return o;
}
function stTrack(g, z, x0 = -100, x1 = 100, bed = true) {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  if (bed) { const b = add(new THREE.PlaneGeometry(L, 3.8), mat('#ffffff', 1, 0, {map: gravelT}), cx, 0.14, z, g, false); b.rotation.x = -Math.PI / 2; }
  for (const dz of [-0.72, 0.72]) box(L, 0.12, 0.09, mc('#8a8c94', 0.35, 0.7), cx, 0.2, z + dz, g, 0.01, false);
  for (let x = x0 + 1; x <= x1 - 1; x += 0.7) add(new THREE.BoxGeometry(0.2, 0.1, 2.5), mc('#6a6a66'), x, 0.17, z, g, false);
}
function stPlatform(g, z0, z1, x0, x1, o = {}) {
  const zc = (z0 + z1) / 2, w = z1 - z0, L = x1 - x0, cx = (x0 + x1) / 2;
  box(L, PT, w, mc('#b4b0a8'), cx, PT / 2, zc, g, 0.02);
  box(L, 0.04, 0.38, mc('#f0c830'), cx, PT + 0.012, z0 + 0.3, g, 0.005, false);
  if (!o.oneSided) box(L, 0.04, 0.38, mc('#f0c830'), cx, PT + 0.012, z1 - 0.3, g, 0.005, false);
  box(L, 0.5, 0.06, mc('#8e8a82'), cx, 0.8, z0 - 0.02, g, 0.01, false); if (!o.oneSided) box(L, 0.5, 0.06, mc('#8e8a82'), cx, 0.8, z1 + 0.02, g, 0.01, false);
}
function stCanopy(g, z0, z1, x0, x1, y = 5.3) {
  const w = z1 - z0, L = x1 - x0, zc = (z0 + z1) / 2, cx = (x0 + x1) / 2;
  box(L, 0.18, w, mc('#c9ccd2', 0.5, 0.3), cx, y, zc, g, 0.03); box(L, 0.4, 0.12, mc('#2a6aa8'), cx, y - 0.1, z0, g, 0.02, false); box(L, 0.4, 0.12, mc('#2a6aa8'), cx, y - 0.1, z1, g, 0.02, false);
  const zm = zc; for (let x = x0 + 4; x <= x1 - 3; x += 12) { box(0.34, y, 0.34, mc('#7c8088', 0.5, 0.5), x, y / 2 + PT * 0 + 0.0, zm, g, 0.03); box(0.5, 0.5, 0.5, mc('#6c7078', 0.5, 0.5), x, PT + 0.25, zm, g, 0.03);
    box(0.9, 0.05, 0.02, mc('#e8e8e8'), x, y - 0.65, zm - 0.2, g, 0.005, false); // tube light
    cyl(0.5, 0.5, 0.03, mc('#f4f4ec', 0.4), x + 6, y - 0.4, zm, g, 24).rotation.x = Math.PI / 2; }
}
function bench(g, x, z, ry = 0) { const b = group(x, PT, z, g); b.rotation.y = ry; box(1.8, 0.07, 0.5, mc('#5a3a22'), 0, 0.45, 0, b, 0.02); box(1.8, 0.4, 0.06, mc('#5a3a22'), 0, 0.72, -0.24, b, 0.02); for (const dx of [-0.8, 0.8]) box(0.08, 0.45, 0.4, mc('#3a3a40', 0.5, 0.6), dx, 0.22, 0, b, 0.01, false); return b; }
function waterPoint(g, x, z, dir) {   // a riser pipe with arms and taps to both tracks
  cyl(0.07, 0.07, 1.5, mc('#8a8e98', 0.35, 0.8), x, PT + 0.75, z, g, 10); box(0.5, 0.35, 0.5, mc('#9a9ea6', 0.5, 0.6), x, PT + 0.17, z, g, 0.03);
  for (const s of [-1, 1]) { const arm = box(0.09, 0.09, 1.3, mc('#8a8e98', 0.35, 0.8), x, PT + 1.4, z + s * 0.65, g, 0.02); cyl(0.06, 0.06, 0.1, mc('#c8342c'), x, PT + 1.52, z + s * 0.5, g, 10); cyl(0.045, 0.03, 0.22, mc('#8a8e98', 0.3, 0.9), x, PT + 1.27, z + s * 1.28, g, 10); }
}
function waterHose(g, x, z0, z1, y1) {   // hose from a riser to a coach filling inlet
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x, PT + 1.3, z0), new THREE.Vector3(x + 0.2, PT + 0.5, (z0 + z1) / 2), new THREE.Vector3(x + 0.1, y1 - 0.8, z1 - Math.sign(z1 - z0) * 0.7), new THREE.Vector3(x, y1, z1)]);
  add(new THREE.TubeGeometry(curve, 24, 0.05, 8), mc('#1f6ab8', 0.6), 0, 0, 0, g, false);
  // a puddle under the hose
  const p = add(new THREE.CircleGeometry(0.7, 20), mat('#7aa8c8', 0.2, 0.2), x + 0.2, PT + 0.012, (z0 + z1) / 2, g, false); p.rotation.x = -Math.PI / 2;
}
function people(g, z0, z1, x0, x1, n, seed) {
  const kinds = ['man', 'man', 'woman', 'man', 'woman', 'kid', 'man', 'porter'], items = ['phone', undefined, 'bag', 'satchel', 'cup', undefined];
  for (let i = 0; i < n; i++) { const id = seed * 100 + i, x = x0 + rr(id, 1) * (x1 - x0), z = z0 + 0.7 + rr(id, 2) * (z1 - z0 - 1.4), k = kinds[Math.floor(rr(id, 3) * kinds.length)];
    human(g, x, PT, z, {kind: k, yaw: rr(id, 4) * Math.PI * 2, id, item: items[Math.floor(rr(id, 5) * items.length)]});
    if (rr(id, 6) < 0.3) { box(0.5, 0.3, 0.3, mc(['#2a4a8a', '#8a2a2a', '#3a6a3a'][i % 3], 0.8), x + 0.4, PT + 0.15, z + 0.1, g, 0.04); }   // luggage beside them
  }
}
function foot(g, x, z0, z1) {   // foot over bridge across all the tracks, with stairs down to each platform
  const y = 7.4, w = 2.6, zc = (z0 + z1) / 2, L = z1 - z0, steel = mc('#6c7078', 0.5, 0.5);
  box(w, 0.25, L, mc('#8e8a82'), x, y, zc, g, 0.03); box(w + 0.2, 0.08, L, mc('#c9ccd2', 0.5, 0.3), x, y + 2.7, zc, g, 0.02);
  for (const s of [-1, 1]) { box(0.1, 2.7, L, steel, x + s * (w / 2), y + 1.3, zc, g, 0.02); }
  for (let z = z0 + 1; z <= z1 - 1; z += 6) for (const s of [-1, 1]) box(0.14, 2.7, 0.14, steel, x + s * (w / 2), y + 1.3, z, g, 0.02, false);
  for (const z of [-30, -22, -15, -7, 3, 11]) if (z > z0 && z < z1) box(2.6, y, 0.5, steel, x, y / 2, z, g, 0.05, false);   // columns (between tracks, on platforms)
  // stairs: from the deck down the +x side to every platform
  for (const pz of [-14.5, -5, 8]) { const n = 34, run = 11; for (let i = 0; i < n; i++) { const t = i / n; add(new THREE.BoxGeometry(run / n * 1.05, 0.12, 2.2), mc('#a8a49c'), x + 1.6 + t * run, y - 0.12 - t * (y - PT - 0.05), pz, g, false); }
    for (const s2 of [-1.1, 1.1]) { const r = box(Math.hypot(run, y - PT), 0.08, 0.08, steel, x + 1.6 + run / 2, (y + PT) / 2 + 0.9, pz + s2, g, 0.01, false); r.rotation.z = -Math.atan2(y - PT, run); } }
  signBoard(g, 'PLATFORM 1 · 2\nప్లాట్‌ఫారం 1 · 2', x - 3, y + 1.0, z0 + 6, 3.2, 0.8, '#1f4f9c', '#fff', 0, 34);
}
function stGantry(g, x, z0, z1) {   // overhead wire gantry across all tracks
  const steel = mc('#8a8c94', 0.5, 0.6);
  for (const z of [z0, z1]) box(0.3, 9, 0.3, steel, x, 4.5, z, g, 0.02, false);
  box(0.2, 0.25, z1 - z0, steel, x, 8.7, (z0 + z1) / 2, g, 0.02, false);
  for (const tz of [-27, -19, -10, 0]) box(0.05, 2.4, 0.05, steel, x, 7.4, tz, g, 0.005, false);
}
function makeStation() {
  const g = group(2000, 0, 0);
  const X0 = -110, X1 = 110;
  const gd = add(new THREE.PlaneGeometry(520, 300), mat('#8f9068', 0.95), 0, 0, 30, g, false); gd.rotation.x = -Math.PI / 2;
  // ---- the four lines
  const lines = {goods: -27, mmts: -19, exA: -10, exB: 0};
  for (const z of Object.values(lines)) stTrack(g, z, X0, X1);
  // ---- platforms: 1 (local + express), 2 (express both sides, water fillers), 3 (main + building side)
  stPlatform(g, -17, -12, X0, X1); stPlatform(g, -8, -2, X0, X1); stPlatform(g, 2, 14, X0, X1, {oneSided: true});
  stCanopy(g, -17, -12, -80, 70); stCanopy(g, -8, -2, -80, 70); stCanopy(g, 2, 14, -80, 70);
  // ---- the trains
  const a = group(0, 0, lines.exB, g); makeExpress(a);                       // express heading +x on the main line
  const b = group(8, 0, lines.exA, g); b.rotation.y = Math.PI; makeExpress(b); // another express going the opposite way
  const m = group(10, 0, lines.mmts, g); makeMMTS(m);                          // local train
  const gd2 = group(-20, 0, lines.goods, g); gd2.rotation.y = Math.PI; makeGoods(gd2); // goods train, the other way
  // ---- overhead wires
  for (const z of Object.values(lines)) box(X1 - X0, 0.035, 0.035, mc('#d8a050', 0.4, 0.8), 0, 6.05, z, g, 0.005, false);
  for (let x = -100; x <= 100; x += 30) stGantry(g, x, -33, 16);
  // ---- platform furniture + water fillers on platform 2, between the two express trains
  for (let x = -90; x <= 90; x += 7) waterPoint(g, x, -5, 0);
  waterHose(g, 4, -5, -1.7, 3.5);              // a hose filling a coach of the main-line express
  waterHose(g, -24, -5, -8.3, 3.6);            // and one filling the opposite express
  box(2.2, 3.0, 2.2, mc('#7c8088', 0.6, 0.4), -97, 1.5 + PT, -5, g, 0.1); cyl(1.4, 1.4, 2.4, mc('#9aa8b8', 0.5, 0.4), -97, 4.4 + PT, -5, g, 20);   // water tank on its stand at the platform end
  signBoard(g, 'DRINKING WATER · తాగునీరు', -60, 3.0, -5.2, 2.6, 0.5, '#1f9a4a', '#fff', 0, 30);
  signBoard(g, 'DRINKING WATER · తాగునీరు', -60, 3.0, -4.8, 2.6, 0.5, '#1f9a4a', '#fff', Math.PI, 30);
  for (const [px, pz, t] of [[-70, -14.5, '1'], [-10, -14.5, '1'], [-70, -5, '2'], [-10, -5, '2'], [-70, 8, '3'], [-10, 8, '3']]) { signBoard(g, `PLATFORM ${t}\nప్లాట్‌ఫారం ${t}`, px, 4.3, pz - 0.3, 2.6, 0.9, '#1f4f9c', '#fff', Math.PI, 30); signBoard(g, `PLATFORM ${t}\nప్లాట్‌ఫారం ${t}`, px, 4.3, pz + 0.3, 2.6, 0.9, '#1f4f9c', '#fff', 0, 30); }
  for (let x = -85; x <= 70; x += 15) { bench(g, x, -14.5, 0); bench(g, x + 5, 8, 0); }
  for (let x = -80; x <= 60; x += 20) { box(1.4, 0.9, 0.12, mc('#2a2a30'), x, PT + 1.6, 11, g, 0.02, false); }
  // ---- foot over bridge
  foot(g, -14, -34, 16);
  // ---- station building along the back of platform 3
  const bz = 20, sb = group(-35, 0, bz, g);
  box(44, 8.5, 10, mc('#e2cfa8'), 0, 4.25, 0, sb, 0.1); box(44.6, 0.7, 10.6, mc('#a8483a'), 0, 8.8, 0, sb, 0.08);
  box(10, 4.0, 4, mc('#d8c090'), 0, 10.6, 0, sb, 0.1); box(10.6, 0.6, 4.6, mc('#a8483a'), 0, 12.9, 0, sb, 0.08);
  signBoard(sb, 'HYDERABAD\nహైదరాబాద్', 0, 10.6, -2.06, 9, 3.4, '#1f4f9c', '#fff', Math.PI, 70);
  signBoard(sb, 'HYDERABAD\nహైదరాబాద్', 0, 10.6, 2.06, 9, 3.4, '#1f4f9c', '#fff', 0, 70);
  for (const x of [-18, -12, -6, 6, 12, 18]) { box(2.2, 3.0, 0.2, mc('#2a3a4a', 0.3, 0.2), x, 5.2, -5.02, sb, 0.04, false); box(2.5, 0.25, 0.4, mc('#a8483a'), x, 6.8, -5.1, sb, 0.04, false); }
  box(5, 4.5, 0.3, mc('#17202c', 0.3, 0.2), 0, 2.5, -5.05, sb, 0.04, false);   // the entrance (to the platform)
  signBoard(sb, 'ENTRY · EXIT\nప్రవేశం · నిష్క్రమణ', 0, 5.4, -5.35, 5, 1.0, '#1f9a4a', '#fff', Math.PI, 34);
  // ---- forecourt, road and bus stand
  const fc = add(new THREE.PlaneGeometry(240, 12), mat('#b6b0a4', 0.9), 0, 0.02, 31, g, false); fc.rotation.x = -Math.PI / 2;
  const bus = group(0, 0, 44, g); makeBus(bus);
  // ---- metro viaduct beyond the road
  const mt = group(0, 0, 84, g); makeMetro(mt);
  // ---- some trees and the city behind the goods line
  for (let i = 0; i < 24; i++) { const x = -105 + i * 9 + rr(i, 1) * 3, z = -38 - rr(i, 2) * 10; cyl(0.2, 0.28, 3.4, mc('#6a4a2a'), x, 1.7, z, g, 6); ball(2.0 + rr(i, 3), mc(['#3a8a3a', '#4aa04a', '#5a9a3a'][i % 3], 0.9), x, 4.2, z, g, false); }
  for (let i = 0; i < 18; i++) { const x = -105 + i * 12 + rr(i, 4) * 3, h = 8 + rr(i, 5) * 14; box(6 + rr(i, 6) * 4, h, 6, mc(['#d8c8a8', '#b8c8d8', '#e0b898', '#c8b8c8'][i % 4]), x, h / 2, -60 - rr(i, 7) * 6, g, 0.1, false); }
  // ---- people
  people(g, -17, -12, -75, 60, 26, 1); people(g, -8, -2, -75, 60, 30, 2); people(g, 2, 14, -75, 60, 34, 3);
  return g;
}
SETS.station = makeStation();
