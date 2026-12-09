/* ---------- a cab window with a driver visible behind glass (metro, local train) ---------- */
function cabFront(parent, x, y, w, h, o = {}) {
  const e = group(x, 0, 0, parent); e.rotation.y = Math.PI / 2;
  add(new THREE.PlaneGeometry(w, h), mc('#16222e', 0.7), 0, y, 0.03, e, false);
  box(w + 0.1, 0.4, 0.5, mc(o.col ?? '#e6eaf0', 0.5), 0, y - h / 2 - 0.1, 0.3, e, 0.05); box(w + 0.1, 0.2, 0.5, mc(o.col ?? '#e6eaf0', 0.5), 0, y + h / 2 + 0.1, 0.3, e, 0.04);
  for (const px of [-w / 2 - 0.05, w / 2 + 0.05]) box(0.12, h, 0.3, mc(o.col ?? '#e6eaf0', 0.5), px, y, 0.35, e, 0.02);
  const dr = human(e, 0.0, y - h / 2 - 0.4 - 0.3, 0.14, {pose: 'stand', kind: 'khaki', id: o.id ?? 5, item: 'cup'}); dr.scale.setScalar(0.95);
  box(w * 0.5, 0.06, 0.25, mc('#2a2a30'), 0, y - h / 2 + 0.07, 0.4, e, 0.02, false); box(0.1, 0.14, 0.1, emis('#ff9a2a'), -0.2, y - h / 2 + 0.16, 0.4, e, 0.02, false);
  add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({color: '#6a90b0', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.6}), 0, y, 0.52, e, false);
  for (const wx of [-0.5, 0.5]) { const wp = box(0.02, 0.6, 0.02, mc('#17101a'), wx, y - 0.1, 0.56, e, 0.005, false); wp.rotation.z = wx > 0 ? -0.9 : 0.9; }
  return e;
}
/* ================= SET: a goods train: freight loco, coal wagons, tank wagons, container wagons ================= */
function wagon(parent, x, kind, L = 10) {
  const FY = 1.5, g = group(x, FY, 0, parent), W = 2.9, bo = {wb: 0.9, r: 0.42, floor: FY, rail: 0.25};
  box(L, 0.3, W - 0.2, mc('#2a2a30', 0.6), 0, -0.1, 0, g, 0.03);
  bogie(g, -L / 2 + 1.8, bo); bogie(g, L / 2 - 1.8, bo);
  for (const e of [1, -1]) { box(0.4, 0.3, 0.7, mc('#17101a', 0.8), e * (L / 2 + 0.3), 0, 0, g, 0.05); cylX(0.1, 0.5, mc('#2a2a30', 0.5, 0.6), e * (L / 2 + 0.35), -0.15, 0, g, 10); for (const z of [-0.8, 0.8]) { box(0.1, 0.25, 0.25, mc('#b8bcc4', 0.3, 0.8), e * (L / 2 + 0.15), 0.1, z, g, 0.02); } }
  if (kind === 'coal') {
    const body = mc('#8a3a24', 0.8); box(L, 0.1, W, body, 0, 0.08, 0, g, 0.02);
    for (const z of [1, -1]) { box(L, 1.9, 0.12, body, 0, 1.1, z * (W / 2), g, 0.03); for (let i = 0; i < 14; i++) box(0.14, 1.8, 0.1, mc('#6a2a1a', 0.8), -L / 2 + 0.6 + i * ((L - 1.2) / 13), 1.1, z * (W / 2 + 0.08), g, 0.02, false); box(L + 0.1, 0.12, 0.2, mc('#6a2a1a', 0.7), 0, 2.08, z * (W / 2), g, 0.02, false); }
    for (const e of [1, -1]) box(0.12, 1.9, W, body, e * (L / 2), 1.1, 0, g, 0.03);
    for (let i = 0; i < 26; i++) { const b = ball(0.45 + rr(i, 3) * 0.3, mc(i % 4 ? '#1a1a1c' : '#2a2a2e', 0.9), -L / 2 + 0.8 + (i % 13) * ((L - 1.6) / 12), 2.0 + rr(i, 2) * 0.25, (i < 13 ? -0.45 : 0.45) + (rr(i, 5) - 0.5) * 0.5, g, false); b.scale.set(1.2, 0.8, 1); }
    add(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshBasicMaterial({map: label('BOXN · COAL\nSCCL', 512, 140, '#8a3a24', '#f4f2ec', 46, {r: 8}), toneMapped: false}), 0, 1.0, W / 2 + 0.07, g, false);
  } else if (kind === 'tank') {
    const t = cylX(1.35, L - 1.2, mc('#2c2c30', 0.45, 0.2), 0, 1.75, 0, g, 28);
    for (const e of [1, -1]) { const cap = ball(1.35, mc('#2c2c30', 0.45, 0.2), e * (L / 2 - 0.6), 1.75, 0, g, true); cap.scale.set(0.35, 1, 1); }
    cyl(0.45, 0.5, 0.45, mc('#3a3a40', 0.5, 0.5), 0, 3.2, 0, g, 16); cyl(0.38, 0.38, 0.06, mc('#c8ccd4', 0.3, 0.8), 0, 3.46, 0, g, 16);
    box(L - 2, 0.06, 0.5, mc('#c8ccd4', 0.4, 0.6), 0, 3.15, 0, g, 0.01, false);
    for (const s of [1, -1]) { for (let i = 0; i < 5; i++) box(0.04, 0.04, 0.4, mc('#c8ccd4', 0.3, 0.8), L / 2 - 1.2, 0.3 + i * 0.5, s * 1.4, g, 0.005, false); box(0.04, 2.3, 0.04, mc('#c8ccd4', 0.3, 0.8), L / 2 - 1.2, 1.5, s * 1.55, g, 0.005, false); }
    for (const s of [1, -1]) add(new THREE.PlaneGeometry(2.4, 0.9), new THREE.MeshBasicMaterial({map: label('HIGH SPEED DIESEL\nDANGEROUS · మండే పదార్థం', 640, 230, '#f4f2ec', '#c8342c', 46, {r: 10}), toneMapped: false}), 0, 1.75, s * 1.36, g, false).rotation.y = s > 0 ? 0 : Math.PI;
    box(L - 1.5, 0.1, 0.3, mc('#2c2c30'), 0, 0.5, 0, g, 0.02, false);
  } else {   // container wagon
    box(L, 0.08, W, mc('#4a4a52', 0.7), 0, 0.12, 0, g, 0.02);
    for (let i = 0; i < 2; i++) for (const [j, c] of [[0, ['#2a5aa4', '#c8342c'][i % 2]], [1, i ? '#e0a030' : '#f4f2ec']]) { const cx = (i - 0.5) * (L / 2 - 0.1); const cb = box(L / 2 - 0.4, 2.55, 2.45, mc(c, 0.7), cx, 1.45 + j * 2.6, 0, g, 0.03);
      for (let k = 0; k < 16; k++) box(0.05, 2.45, 0.02, mc('#00000022'.slice(0, 7), 0.9), cx - (L / 4 - 0.3) + k * ((L / 2 - 0.6) / 15), 1.45 + j * 2.6, 1.23, g, 0.005, false); if (j === 0) for (const s of [1, -1]) { add(new THREE.PlaneGeometry(L / 2 - 1, 0.8), new THREE.MeshBasicMaterial({map: label(i ? 'SEACARGO · 20ft' : 'TS EXPRESS · 20ft', 512, 128, 'rgba(0,0,0,0)', '#ffffff', 56, {r: 4}), transparent: true, toneMapped: false}), cx, 1.7, s * 1.235, g, false).rotation.y = s > 0 ? 0 : Math.PI; } }
  }
  g.userData = {L};
}
function makeGoods(into) {
  const g = into ?? group(400, 0, 0); if (!into) trackSet(g, {platform: false});
  makeLoco(g, 12, {liv: ['#2f6a3a', '#f0c830', '#c8342c'], name: 'WAG-9HC · 31022 · KAZIPET'});
  let x = 12 - 17 / 2 - 0.9 - 5; for (const k of ['tank', 'coal', 'coal', 'cont', 'tank']) { wagon(g, x, k, 10); x -= 11.1; }
  return g;
}
SETS.goods = makeGoods();
