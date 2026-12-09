// ---- tiffin centre (idli / dosa / vada): counter, idli steamers, dosa tawa with a live cook, chutney pots, plates, grinder, price board
function tiffinShop(F) {
  const PER = 9, steel = mat('#bfc6d0', 0.32, 0.55), dark = mc('#17101a', 0.5, 0.6), cream = mc('#e8e0cc', 0.6), maroon = mc('#8a2a2a', 0.6);
  const C = group(0, -0.22, 0, F);   // everything on the counter sits in C (counter is lower so the cook shows)
  // counter with painted front and steel top
  box(5.0, 0.78, 1.3, cream, 0, 0.39, 0, F, 0.05); box(4.6, 0.55, 0.04, maroon, 0, 0.4, 0.66, F, 0.02, false); for (let i = 0; i < 9; i++) ball(0.025, mc('#e5b13a', 0.3, 0.8), -2.0 + i * 0.5, 0.6, 0.69, F, false);
  box(5.2, 0.08, 1.5, mc('#9a9ea8', 0.4, 0.5), 0, 0.82, 0, F, 0.03, false);
  // idli steamers (left): stacked pots, lid ajar, steam
  for (let i = 0; i < 2; i++) { const x = -1.8 + i * 0.85; cyl(0.34, 0.36, 0.3, steel, x, 1.23, -0.15, C, 18); cyl(0.3, 0.34, 0.22, steel, x, 1.49, -0.15, C, 18); const lid = cyl(0.34, 0.34, 0.03, steel, x + 0.1, 1.62, -0.15, C, 18); lid.rotation.z = 0.25; ball(0.035, dark, x + 0.1, 1.67, -0.15, C, false);
    for (let k = 0; k < 4; k++) { const b = ball(0.07, mc('#fffaf0', 0.8), x - 0.12 + (k % 2) * 0.2, 1.6, -0.15 + (k > 1 ? 0.12 : -0.05), C, false); b.scale.y = 0.55; }
    for (const yy of [1.1, 1.38]) { const tb = add(new THREE.TorusGeometry(i === 0 && yy === 1.1 ? 0.355 : 0.34, 0.016, 8, 28), mc('#2a2a30', 0.5, 0.5), x, yy, -0.15, C); tb.rotation.x = Math.PI / 2; }
    for (const sd of [-1, 1]) { const hd = add(new THREE.TorusGeometry(0.07, 0.016, 8, 14, Math.PI), mc('#2a2a30', 0.5, 0.5), x + sd * 0.36, 1.28, -0.15, C); hd.rotation.z = sd > 0 ? -Math.PI / 2 : Math.PI / 2; }
    box(0.18, 0.09, 0.01, mc('#e5b13a', 0.4, 0.4), x, 1.2, 0.2, C, 0.004, false);
    puffGroup(C, x, 1.72, -0.15, 6, {rise: 0.8, s0: 0.1, grow: 2.2, op: 0.4, per: 3.0, ph: i * 0.4}); }
  box(0.5, 0.025, 0.36, steel, -1.15, 1.09, 0.4, C, 0.01, false); for (let k = 0; k < 6; k++) { const b = ball(0.075, mc('#fffaf0', 0.8), -1.31 + (k % 3) * 0.16, 1.15, 0.33 + Math.floor(k / 3) * 0.14, C, false); b.scale.y = 0.55; }
  // dosa tawa (centre): burner under a big black plate, the cook's batter bowl, oil bottle
  const TW = new THREE.Vector3(0.5, 1.1, -0.1), BW = new THREE.Vector3(1.25, 1.12, -0.2), PL = new THREE.Vector3(0.0, 1.09, 0.2), HD = new THREE.Vector3(0.3, 1.18, 0.8);
  cyl(0.28, 0.3, 0.1, dark, TW.x, 1.1, TW.z, C, 16); cyl(0.55, 0.55, 0.035, dark, TW.x, 1.17, TW.z, C, 28);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ball(0.016, new THREE.MeshBasicMaterial({color: '#5ab8ff', toneMapped: false}), TW.x + Math.cos(a) * 0.3, 1.12, TW.z + Math.sin(a) * 0.3, C, false); }
  cyl(0.17, 0.14, 0.2, mc('#e8dcc0', 0.6), BW.x, 1.14, BW.z, C, 16); cyl(0.15, 0.15, 0.01, mc('#fffaf0', 0.7), BW.x, 1.245, BW.z, C, 16);
  cyl(0.04, 0.05, 0.2, mc('#c8a020', 0.3, 0.2), 1.6, 1.14, 0.2, C, 10);
  const DM = mc('#f0e0b0', 0.7), dosa = cyl(0.3, 0.3, 0.012, DM, TW.x, 1.195, TW.z, C, 28); dosa.visible = false; dosa.material = dosa.material.clone();
  const plate = group(PL.x, PL.y, PL.z, C); cyl(0.17, 0.15, 0.025, mc('#fffaf0', 0.4, 0.2), 0, 0, 0, plate, 20); const pdosa = cyl(0.14, 0.14, 0.012, mc('#d89a48', 0.7), 0, 0.02, 0, plate, 16);
  const tools = group(0, 0, 0, C), handle = cyl(0.012, 0.012, 0.34, mc('#8a5a2a', 0.7), 0, 0, 0, tools, 6); handle.rotation.z = -1.0; const head = cyl(0.05, 0.05, 0.015, steel, 0.15, 0.26, 0, tools, 10);
  // chutney / sambar pots (right)
  for (let i = 0; i < 3; i++) { const x = 1.95 + i * 0.36; cyl(0.15, 0.17, 0.24, steel, x, 1.2, -0.3, C, 14); cyl(0.13, 0.13, 0.01, mc(['#f4f0e4', '#4aa04a', '#d8503a'][i], 0.6), x, 1.325, -0.3, C, 14); }
  cyl(0.2, 0.22, 0.34, steel, 2.1, 1.25, 0.25, C, 16); cyl(0.19, 0.19, 0.01, mc('#d8a030', 0.6), 2.1, 1.425, 0.25, C, 16);   // big sambar vessel
  // stack of plates, glasses
  for (let i = 0; i < 6; i++) cyl(0.16, 0.14, 0.02, mc('#fffaf0', 0.4, 0.2), -0.7, 1.09 + i * 0.022, 0.35, C, 18);
  for (let i = 0; i < 4; i++) cyl(0.04, 0.035, 0.1, mc('#e8f4f8', 0.2), 1.1 + i * 0.1, 1.13, 0.5, C, 10);
  // wet grinder at the side
  cyl(0.38, 0.4, 0.55, mc('#9a9ea8', 0.5, 0.4), -3.1, 0.28, 0.2, F, 18); cyl(0.3, 0.3, 0.08, mc('#d8d4cc', 0.9), -3.1, 0.6, 0.2, F, 18); cyl(0.12, 0.14, 0.1, mc('#6a6670', 0.6), -3.1, 0.7, 0.2, F, 12);
  // price board by the roof, banana bunch, hanging vadas
  signBoard(F, 'ఇడ్లీ ₹30 · దోస ₹50 · వడ ₹20', -1.55, 1.75, 1.12, 1.9, 0.34, '#17101a', '#ffd070', 0, 15);
  for (let i = 0; i < 5; i++) box(0.1, 0.34, 0.1, mc('#e8c840', 0.7), 1.6 + i * 0.07, 2.3 - Math.abs(i - 2) * 0.03, 1.0, F, 0.04, false).rotation.z = (i - 2) * 0.12;
  box(2.2, 0.32, 0.8, mc('#8a6a3a', 0.8), 0.7, 0.16, -0.7, F, 0.02, false);   // duckboard step so the cook shows above the counter
  // ---- the cook (live-drawn) and his motion
  const cook = hero(F, {kind: 'man', id: 3, spec: CAST.caterer, pos: () => [0.7, 0.32, -0.7], pose: (t, H) => cookPose(t, H), props: (t, H) => cookProps(t, H), ppu: 300});
  const Wd = (v) => C.localToWorld(v.clone()), Ld = (w) => C.worldToLocal(w.clone());
  const phs = (t) => ((t % PER) + PER) % PER, mix = (a, b, u) => a.clone().lerp(b, ease(u));
  const cookTarget = (ph) => {                    // where the working hand goes (F-local) and which tool it holds
    const circ = new THREE.Vector3(Math.cos(ph * 5) * 0.2, 0.05, Math.sin(ph * 5) * 0.2);
    if (ph < 1.0) return {p: mix(new THREE.Vector3(0.9, 1.45, -0.45), BW.clone().add(new THREE.Vector3(0, 0.22, 0)), ph), tool: 'ladle'};
    if (ph < 1.8) return {p: mix(BW.clone().add(new THREE.Vector3(0, 0.22, 0)), TW.clone().add(new THREE.Vector3(0, 0.3, 0)), ph - 1.0 > 0 ? (ph - 1.0) / 0.8 : 0), tool: 'ladle'};
    if (ph < 3.8) return {p: TW.clone().add(new THREE.Vector3(0, 0.12, 0)).add(circ.multiplyScalar(Math.min(1, (ph - 1.8) / 0.6) * (1 - (ph - 1.8) / 2.6 * 0.4))), tool: 'ladle'};
    if (ph < 4.6) return {p: mix(TW.clone().add(new THREE.Vector3(0, 0.15, 0)), new THREE.Vector3(1.0, 1.55, -0.5), (ph - 3.8) / 0.8), tool: 'ladle'};
    if (ph < 5.4) return {p: mix(new THREE.Vector3(1.0, 1.55, -0.5), TW.clone().add(new THREE.Vector3(0.18, 0.1, 0)), (ph - 4.6) / 0.8), tool: 'spatula'};
    if (ph < 6.2) return {p: TW.clone().add(new THREE.Vector3(0.18 - (ph - 5.4) * 0.5, 0.1 + Math.sin((ph - 5.4) / 0.8 * Math.PI) * 0.25, 0)), tool: 'spatula'};
    if (ph < 7.0) return {p: mix(TW.clone().add(new THREE.Vector3(-0.2, 0.12, 0)), PL.clone().add(new THREE.Vector3(0, 0.22, 0)), (ph - 6.2) / 0.8), tool: 'spatula'};
    if (ph < 8.0) return {p: mix(PL.clone().add(new THREE.Vector3(0, 0.2, 0)), HD.clone().add(new THREE.Vector3(0, 0.1, 0)), (ph - 7.0) / 1.0), tool: null};
    return {p: HD.clone().add(new THREE.Vector3(0, 0.1, 0)), tool: null};
  };
  function cookPose(t, H) {
    const ph = phs(t), tg = cookTarget(ph), w = Wd(tg.p), which = H.sideOf(w), hc = H.reach(w, which), idle = which === 0 ? [-0.27, 0.46] : [0.27, 0.46];
    const hands = [[0.27, 0.46], [-0.27, 0.46]]; hands[which] = hc; hands[1 - which] = [which === 0 ? -0.3 : 0.3, 0.62];
    const hot = ph > 1.8 && ph < 6; const f = ph > 8.0 ? face('calm', {talk: Math.sin(t * 12) > 0.1 ? 0.5 : 0}) : (ph > 6.4 && ph < 8.0 ? face('proud') : face('neutral', {px: -0.5, py: -0.8}));
    H._w = which; return rest({hip: [0, 0.46 + Math.sin(t * 2.2) * 0.01], lean: hot ? 0.06 : 0.02, hA: hands[0], hB: hands[1], eA: 1, eB: -1, face: f});
  }
  function cookProps(t, H) {
    const ph = phs(t), tg = cookTarget(ph), which = H._w ?? 0, wp = Ld(H.world(H.hand[which]));
    tools.visible = !!tg.tool; tools.position.copy(wp); tools.rotation.set(0, 0, tg.tool === 'spatula' ? 0.3 : -0.2);
    head.scale.set(tg.tool === 'ladle' ? 1 : 1.6, 1, tg.tool === 'ladle' ? 1 : 1.0);
    // dosa on the tawa: batter spreads, browns, flips and folds, slides to the plate
    const spread = ph < 1.8 ? 0 : Math.min(1, (ph - 1.8) / 2.0), browning = Math.min(1, Math.max(0, (ph - 3.6) / 1.8));
    dosa.visible = ph >= 1.8 && ph < 6.9; dosa.scale.set(0.12 + spread * 0.88, 1, 0.12 + spread * 0.88); dosa.material.color.setRGB(0.94 - browning * 0.26, 0.88 - browning * 0.34, 0.69 - browning * 0.47);
    if (ph >= 5.4 && ph < 6.2) { const u = (ph - 5.4) / 0.8; dosa.rotation.z = Math.sin(u * Math.PI) * 0.8; dosa.position.y = 1.195 + Math.sin(u * Math.PI) * 0.12; dosa.scale.z = 1 - 0.45 * ease(u); } else if (ph >= 6.2 && ph < 6.9) { const u = ease((ph - 6.2) / 0.7); dosa.rotation.z = 0; dosa.scale.set(1 - 0.5 * u, 1, 0.55); dosa.position.set(TW.x + (PL.x - TW.x) * u, 1.195 + 0.05 * Math.sin(u * Math.PI), TW.z + (PL.z - TW.z) * u); } else { dosa.rotation.z = 0; dosa.position.set(TW.x, 1.195, TW.z); }
    pdosa.visible = ph >= 6.9 && ph < 8.6; plate.visible = ph < 8.6 || ph > 8.9;
    if (ph >= 7.0 && ph < 8.0) { const u = ease(ph - 7.0); plate.position.set(PL.x + (HD.x - PL.x) * u, PL.y + (HD.y - PL.y) * u, PL.z + (HD.z - PL.z) * u); } else if (ph >= 8.0 && ph < 8.6) plate.position.copy(HD); else plate.position.copy(PL);
    if (ph >= 6.9 && ph < 7.0) pdosa.visible = true;
  }
  return F;
}
