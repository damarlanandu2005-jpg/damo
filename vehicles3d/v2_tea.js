// ---- tea stall (lived-in) with a live-drawn tea man: 3D kettle in his hand, pours into a 3D glass, hands it to a customer who drinks.
function puffGroup(parent, x, y, z, n = 5, o = {}) {   // soft steam sprites: rise, grow, fade (driven by t in main.js)
  const tex = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false})); sp.position.set(x, y, z); parent.add(sp);
    sp.userData.puff = {x, y, z, ph: i / n + (o.ph ?? 0), per: o.per ?? 3.2, rise: o.rise ?? 0.7, s0: o.s0 ?? 0.18, grow: o.grow ?? 2.6, sway: 0.06 + 0.03 * (i % 3), op: o.op ?? 0.55}; }
}
function kettle3d(parent) {
  const K = group(0, 0, 0, parent), st = mc('#b8bcc4', 0.3, 0.85), dk = mc('#2a2a30', 0.7);
  cyl(0.15, 0.17, 0.28, st, 0, 0.14, 0, K, 20); cyl(0.172, 0.172, 0.05, dk, 0, 0.05, 0, K, 20); cyl(0.12, 0.14, 0.03, st, 0, 0.295, 0, K, 20); ball(0.03, dk, 0, 0.34, 0, K, false);
  const sp = cyl(0.022, 0.04, 0.22, st, -0.22, 0.2, 0, K, 10); sp.rotation.z = 1.0;
  const hd = add(new THREE.TorusGeometry(0.1, 0.017, 8, 18, Math.PI), dk, 0.21, 0.16, 0, K); hd.rotation.z = -Math.PI / 2; hd.rotation.y = 0;
  return K;
}
function glass3d(parent) {
  const G = group(0, 0, 0, parent), gl = mat('#e8f4f8', 0.1, 0.1, {transparent: true, opacity: 0.4, depthWrite: false});
  cyl(0.046, 0.036, 0.1, gl, 0, 0.05, 0, G, 14); cyl(0.034, 0.03, 0.085, mc('#b9772e', 0.3), 0, 0.045, 0, G, 14).name = 'tea';
  const fo = cyl(0.034, 0.034, 0.012, mc('#f0e0c0', 0.8), 0, 0.09, 0, G, 14); fo.name = 'foam'; return G;
}
function teaStall(g, tx, tz) {
  const T = group(tx, 0, tz, g), PER = 15, wood = mc('#6a4a2a', 0.8), steel = mc('#b8bcc4', 0.3, 0.8);
  // structure
  box(3.8, 0.72, 1.2, mc('#2a5a9a', 0.6), 0, 0.36, 0, T, 0.05); box(4.0, 0.1, 1.4, mc('#8a5a2a', 0.7), 0, 0.75, 0, T, 0.03, false);
  for (const sx of [-1.9, 1.9]) for (const sz of [-1.0, 0.45]) cyl(0.05, 0.05, 2.7, wood, sx, 1.35, sz, T, 6);
  const roof = box(4.6, 0.08, 2.6, mc('#9a3a2a', 0.7), 0, 2.72, -0.3, T, 0.03); roof.rotation.x = 0.08; box(4.6, 0.14, 0.06, mc('#f0e0b0'), 0, 2.6, 0.98, T, 0.01, false);
  for (let i = 0; i < 9; i++) box(0.5, 0.14, 0.04, mc(i % 2 ? '#f0e0b0' : '#9a3a2a'), -2.0 + i * 0.5, 2.55, 1.0, T, 0.01, false);   // valance
  signBoard(T, 'చాయ్ · CHAI', 0, 2.3, 1.0, 3.0, 0.5, '#f4f0e0', '#9a3a2a', 0, 30);
  signBoard(T, 'టీ ₹10 · కాఫీ ₹15 · బిస్కెట్', 0, 0.36, 0.62, 3.2, 0.3, '#17101a', '#ffd070', 0, 18);
  // back shelf: jars, mithai boxes, radio, flask, spare can
  box(3.6, 0.05, 0.4, wood, 0, 1.75, -1.15, T, 0.01, false); box(3.6, 0.05, 0.4, wood, 0, 2.2, -1.15, T, 0.01, false);
  for (let k = 0; k < 4; k++) { cyl(0.13, 0.13, 0.3, mat(['#e8d8a0', '#c8342c', '#2a9a5a', '#e0a030'][k], 0.4, 0.1, {transparent: true, opacity: 0.8}), -1.5 + k * 0.38, 1.93, -1.15, T, 14); cyl(0.135, 0.135, 0.04, steel, -1.5 + k * 0.38, 2.1, -1.15, T, 14); }
  for (let k = 0; k < 3; k++) { box(0.5, 0.14, 0.34, mc(['#e0a030', '#c8342c', '#2a8a5a'][k], 0.6), 0.3 + k * 0.1, 1.82 + k * 0.15, -1.15, T, 0.02, false); }
  box(0.5, 0.26, 0.2, mc('#2a2a30', 0.6), 1.1, 1.9, -1.15, T, 0.03); cyl(0.08, 0.08, 0.02, mc('#6a6a74', 0.4, 0.6), 1.0, 1.9, -1.04, T, 12).rotation.x = Math.PI / 2; cyl(0.01, 0.01, 0.4, steel, 1.3, 2.15, -1.15, T, 5).rotation.z = 0.7; ball(0.02, new THREE.MeshBasicMaterial({color: '#ff3a2a', toneMapped: false}), 1.22, 1.95, -1.04, T, false);
  cyl(0.1, 0.1, 0.36, mc('#c8342c', 0.4, 0.3), 1.5, 2.4, -1.15, T, 14); cyl(0.14, 0.14, 0.3, steel, 1.65, 1.9, -1.15, T, 14);   // flask + can
  for (let i = 0; i < 5; i++) { const b = box(0.1, 0.34, 0.1, mc('#e8c840', 0.7), -1.6 + i * 0.07, 2.35 - Math.abs(i - 2) * 0.03, 0.9, T, 0.04, false); b.rotation.z = (i - 2) * 0.12; }   // bananas
  for (let i = 0; i < 6; i++) { box(0.22, 0.3, 0.03, mc(['#c8342c', '#2a5ac8', '#e0a030'][i % 3], 0.6), 1.2 + i * 0.12, 2.3 - (i % 2) * 0.06, 0.95, T, 0.01, false); }   // hanging snack packets
  const bulb = ball(0.07, new THREE.MeshBasicMaterial({color: '#fff3c0', toneMapped: false}), 0, 2.55, 0.1, T, false); const pl = new THREE.PointLight('#ffd890', 4, 5); pl.position.set(0, 2.4, 0.1); T.add(pl);
  // stove with flames and a big steaming vessel
  box(1.0, 0.18, 0.7, mc('#17101a', 0.7), -1.05, 0.89, -0.3, T, 0.03); for (const dx of [-0.25, 0.25]) { const fl = cyl(0.0, 0.09, 0.14, new THREE.MeshBasicMaterial({color: '#5ab8ff', toneMapped: false, transparent: true, opacity: 0.85}), -1.05 + dx, 1.02, -0.3, T, 8); fl.userData.mv = {ax: 'y', p0: 1.02, v: 0.9, lo: 1.01, hi: 1.03, mode: 'wrap'}; }
  cyl(0.3, 0.32, 0.5, mc('#a8acb4', 0.3, 0.85), -1.3, 1.24, -0.3, T, 18); cyl(0.2, 0.3, 0.06, mc('#a8acb4', 0.3, 0.85), -1.3, 1.52, -0.3, T, 18); puffGroup(T, -1.3, 1.62, -0.3, 6, {rise: 0.9, s0: 0.2, per: 3.6});
  // glass rack with clean glasses and saucers, a tray of sugar and spoons
  for (let i = 0; i < 6; i++) { const gg = glass3d(T); gg.position.set(0.5 + (i % 3) * 0.12 + 0.55, 0.8, -0.05 - Math.floor(i / 3) * 0.12 + 0.35); gg.getObjectByName('tea').visible = false; gg.getObjectByName('foam').visible = false; }
  box(0.4, 0.04, 0.3, steel, 1.6, 0.81, 0.3, T, 0.01, false); cyl(0.07, 0.07, 0.1, mc('#f4f0e4', 0.5), 1.6, 0.88, 0.3, T, 12);
  // the working kettle and glass (3D, moved by the tea man's hands)
  const K = kettle3d(T), G = glass3d(T), stream = cyl(0.008, 0.008, 1, mat('#b9772e', 0.3, 0.1, {transparent: true, opacity: 0.85}), 0, 0, 0, T, 6); stream.visible = false;
  const KS = new THREE.Vector3(-0.7, 0.8, -0.3), GP = new THREE.Vector3(1.28, 0.8, -0.2), HP = new THREE.Vector3(1.75, 1.04, 0.45);   // kettle rest, working glass, handoff point (stall-local)
  K.position.copy(KS).add(new THREE.Vector3(0, 0.02, 0)); K.rotation.y = Math.PI; G.position.copy(GP);
  // benches and stools
  box(2.0, 0.08, 0.5, wood, -1.4, 0.5, 1.9, T, 0.02); for (const sx of [-1, 1]) box(0.08, 0.5, 0.4, mc('#4a4a50'), -1.4 + sx * 0.9, 0.25, 1.9, T, 0.01, false);
  // ---- characters
  const W = (v) => T.localToWorld(v.clone()), L = (w) => T.worldToLocal(w.clone());
  const phase = (t) => ((t % PER) + PER) % PER;
  const kettleAt = (ph, mk) => { // desired kettle centre (T-local), tilt, which phase
    const rest = KS.clone().setY(0.8 + 0.02), above = new THREE.Vector3(0.95, 1.0, -0.2);
    if (ph < 1.2) return {p: rest, th: 0, held: ph > 0.7};
    if (ph < 2.6) return {p: rest.clone().lerp(above, ease((ph - 1.2) / 1.4)), th: 0, held: true};
    if (ph < 3.4) return {p: above, th: 0.8 * ease((ph - 2.6) / 0.8), held: true};
    if (ph < 6.2) return {p: above.clone().add(new THREE.Vector3(0, sin(ph * 5) * 0.008, 0)), th: 0.8 - 0.1 * sin((ph - 3.4) / 2.8 * Math.PI), held: true};
    if (ph < 6.8) return {p: above, th: 0.8 * (1 - ease((ph - 6.2) / 0.6)), held: true};
    if (ph < 8.2) return {p: above.clone().lerp(rest, ease((ph - 6.8) / 1.4)), th: 0, held: true};
    return {p: rest, th: 0, held: false};
  };
  const handleOff = (th) => { const x = 0.21, y = 0.16, c = cos(th), s = sin(th); return new THREE.Vector3(-(x * c - y * s), x * s + y * c, 0); };   // handle position vs kettle centre (spout side +x after yaw pi)
  let man;
  const manPose = (t, H) => {
    const ph = phase(t); H.sg = 1; const wGlass = W(GP.clone().add(new THREE.Vector3(0, 0.1, 0))), wHP = W(HP);
    let hands = [[0.27, 0.46], [-0.27, 0.46]], face0 = (ph > 10 && ph < 14) ? talkFace(t, 1.0, 'calm') : face('calm'), lean = 0.0, over;
    const kd = kettleAt(ph, true); let kHandW = null;
    if (ph < 8.2 && (kd.held || ph > 0.0 && ph < 1.2)) { const off = handleOff(kd.th), wk = W(kd.p.clone().add(off)); const which = H.sideOf(wk); const hc = H.reach(wk, which); const base = (ph < 1.2) ? (() => { const u = ease(ph / 1.2); const idle = which === 0 ? [0.27, 0.46] : [-0.27, 0.46]; return [idle[0] + (hc[0] - idle[0]) * u, idle[1] + (hc[1] - idle[1]) * u]; })() : hc; hands[which] = base; kHandW = H.world(base); }
    else if (ph >= 8.2 && ph < 10.0) { const wk = ph < 8.8 ? wGlass : wGlass.clone().lerp(wHP, ease((ph - 8.8) / 1.2)); const which = H.sideOf(wHP); const hc = H.reach(wk, which); const idle = which === 0 ? [0.27, 0.46] : [-0.27, 0.46]; const u = ph < 8.8 ? ease((ph - 8.2) / 0.6) : 1; hands[which] = [idle[0] + (hc[0] - idle[0]) * u, idle[1] + (hc[1] - idle[1]) * u]; }
    else if (ph >= 10.0 && ph < 10.8) { const which = H.sideOf(wHP); const hc = H.reach(wHP, which); const idle = which === 0 ? [0.27, 0.46] : [-0.27, 0.46]; const u = ease((ph - 10.0) / 0.8); hands[which] = [hc[0] + (idle[0] - hc[0]) * u, hc[1] + (idle[1] - hc[1]) * u]; }
    if (ph > 10.8) { const gx = gesture(t, 2); const which = 1; hands[which] = [gx[0] * 0.9, gx[1] * 0.8]; }
    H._kHand = kHandW; return rest({hip: [0, 0.46 + sin(t * 2.2) * 0.01], lean, hA: hands[0], hB: hands[1], face: face0, over});
  };
  const manProps = (t, H) => {
    const ph = phase(t), kd = kettleAt(ph); const off = handleOff(kd.th); let kc = kd.p.clone();
    if (kd.held && H._kHand) { kc = L(H._kHand).sub(off); }
    K.position.copy(kc); K.rotation.set(0, Math.PI, kd.th);   // spout toward +x, tilt lowers it
    // spout tip world->local for the stream
    const tip = new THREE.Vector3(-0.32, 0.2, 0); K.updateMatrixWorld(true); const tipL = L(K.localToWorld(tip.clone()));
    const pouring = ph > 3.5 && ph < 6.0; stream.visible = pouring; const gTop = GP.y + 0.095 + 0.0;
    if (pouring) { const h = Math.max(0.02, tipL.y - gTop); stream.scale.set(1, h, 1); stream.position.set(GP.x + (tipL.x - GP.x) * 0.5, gTop + h / 2, GP.z); }
    const fill = ph < 3.5 ? 0 : ph < 6.2 ? (ph - 3.5) / 2.5 : 1; const showTea = fill > 0.02 && ph < 14.6, tea = G.getObjectByName('tea'), foam = G.getObjectByName('foam');
    tea.visible = showTea; foam.visible = showTea && fill > 0.5; tea.scale.y = Math.max(0.05, Math.min(1, fill * 0.95)); tea.position.y = 0.01 + 0.0425 * tea.scale.y; foam.position.y = tea.position.y + 0.0425 * tea.scale.y + 0.004;
    G.visible = ph < 14.6;
    // glass position: on the counter, in the tea man's hand while handed over, then in the customer's hand
    let gp = GP.clone(), gr = 0;
    if (ph >= 8.2 && ph < 10.0 && H._kHand === null) { /* hand set below */ }
    const gw = G; const H2 = CUST; const wHP = W(HP);
    if (ph >= 8.2 && ph < 10.8) { const which = H.sideOf(wHP); const hnd = H.hand[which]; const wp = H.world(hnd); gp = L(wp).add(new THREE.Vector3(0, -0.05, 0)); }
    else if (ph >= 10.8 && ph < 14.6) { const wp = H2.world(H2.hand[H2.cwhich ?? 0]); gp = L(wp).add(new THREE.Vector3(0, -0.05, 0)); gr = H2.gtilt ?? 0; }
    gw.position.copy(gp); gw.rotation.z = gr;
  };
  man = hero(T, {kind: 'worker', id: 31, pos: () => [0, 0, -0.78], pose: manPose, props: manProps, ppu: 300});
  // customer: waits, takes the glass, drinks twice, smiles
  const custPose = (t, H) => {
    const ph = phase(t); H.sg = 1; const wHP = W(HP); const which = H.sideOf(wHP); H.cwhich = which; const idle = which === 0 ? [0.27, 0.46] : [-0.27, 0.46];
    let hand = idle, tilt = 0, fc = face('neutral'); const hc = H.reach(wHP, which), mouth = H.reach(H.feet.clone().add(new THREE.Vector3(0, 1.1 * H.s, 0)).addScaledVector(H.right, 0.05), which);
    if (ph < 9.2) { const u = ease((ph - 8.4) / 0.8); hand = ph > 8.4 ? [idle[0] + (hc[0] - idle[0]) * u, idle[1] + (hc[1] - idle[1]) * u] : idle; if (ph < 4) fc = talkFace(t, 3.0); }
    else if (ph < 10.8) { hand = hc; fc = face('neutral'); }
    else if (ph < 11.6) { const u = ease((ph - 10.8) / 0.8); hand = [hc[0] + (mouth[0] - hc[0]) * u, hc[1] + (mouth[1] - hc[1]) * u]; tilt = 0.5 * u; fc = face('calm'); }
    else if (ph < 12.4) { hand = mouth; tilt = 0.9; fc = face('calm'); }
    else if (ph < 13.0) { const u = ease((ph - 12.4) / 0.6); hand = [mouth[0] + (hc[0] * 0.6 + idle[0] * 0.4 - mouth[0]) * u, mouth[1] + (hc[1] * 0.7 - 0.2 - mouth[1]) * u]; tilt = 0.9 * (1 - u); fc = face('laugh'); }
    else { hand = [idle[0] * 0.8, 0.62]; fc = face('laugh', {talk: sin(t * 12) > 0 ? 0.5 : 0}); }
    H.gtilt = which === 0 ? -tilt : tilt; const hands = [[0.27, 0.46], [-0.27, 0.46]]; hands[which] = hand; return rest({hip: [0, 0.46 + sin(t * 2.2 + 1) * 0.01], lean: tilt * 0.03, tilt: -tilt * 0.05, hA: hands[0], hB: hands[1], face: fc});
  };
  const CUST = hero(T, {kind: 'man', id: 33, pos: () => [2.05, 0, 1.15], pose: custPose, ppu: 300});
  // a second customer who chats while waiting, a reader on the bench
  hero(T, {kind: 'woman', id: 34, pos: () => [3.5, 0, 1.2], ppu: 260, pose: (t, H) => { H.sg = -1; const gx = gesture(t, 0.5); return rest({hA: [0.27, 0.46], hB: [gx[0], gx[1] * 0.8], face: talkFace(t, 5.0, 'calm'), lean: 0.02}); }});
  hero(T, {kind: 'man', id: 36, pos: () => [-3.1, 0, 1.2], ppu: 260, pose: (t, H) => { H.sg = 1; const n = sin(t * 1.4) * 0.05; return rest({hA: [0.27, 0.46], hB: [-0.27, 0.46], tilt: n, face: face('calm')}); }});
  actor(T, {kind: 'man', id: 35, seatY: 0.5, keys: [{t: 0, p: [-1.4, 0.0, 1.9], pose: 'sit', item: 'cup'}, {t: 600, p: [-1.4, 0.0, 1.9], pose: 'sit', item: 'cup'}]});
  return T;
}
