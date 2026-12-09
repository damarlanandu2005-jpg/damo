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
  oldStall(T); const pl = new THREE.PointLight('#ffc070', 5, 6); pl.position.set(-0.35, 1.9, 0.3); T.add(pl); puffGroup(T, 0.66, 1.1, -0.16, 5, {rise: 0.7, s0: 0.18, per: 3.4});
  // the working kettle and glass (3D, moved by the tea man's hands)
  const K = kettle3d(T), G = glass3d(T), stream = cyl(0.008, 0.008, 1, mat('#b9772e', 0.3, 0.1, {transparent: true, opacity: 0.85}), 0, 0, 0, T, 6); stream.visible = false;
  const KS = new THREE.Vector3(0.12, 0.72, -0.12), GP = new THREE.Vector3(0.43, 0.72, 0.02), HP = new THREE.Vector3(0.95, 0.98, 0.75);   // kettle rest, working glass, handoff point (stall-local)
  K.position.copy(KS).add(new THREE.Vector3(0, 0.02, 0)); K.rotation.y = Math.PI; G.position.copy(GP);
  // ---- characters
  const W = (v) => T.localToWorld(v.clone()), L = (w) => T.worldToLocal(w.clone());
  const phase = (t) => ((t % PER) + PER) % PER;
  const kettleAt = (ph, mk) => { // desired kettle centre (T-local), tilt, which phase
    const rest = KS.clone().setY(KS.y + 0.02), above = new THREE.Vector3(0.1, 1.0, 0.02);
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
  man = hero(T, {kind: 'worker', id: 31, pos: () => [-0.45, 0, -0.2], pose: manPose, props: manProps, ppu: 300});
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
  const CUST = hero(T, {kind: 'man', id: 33, pos: () => [1.0, 0, 1.3], pose: custPose, ppu: 300});
  // a second customer who chats while waiting, a reader on the bench
  hero(T, {kind: 'woman', id: 34, pos: () => [2.5, 0, 1.2], ppu: 260, pose: (t, H) => { H.sg = -1; const gx = gesture(t, 0.5); return rest({hA: [0.27, 0.46], hB: [gx[0], gx[1] * 0.8], face: talkFace(t, 5.0, 'calm'), lean: 0.02}); }});
  hero(T, {kind: 'man', id: 36, pos: () => [-3.0, 0, 1.0], ppu: 260, pose: (t, H) => { H.sg = 1; const n = sin(t * 1.4) * 0.05; return rest({hA: [0.27, 0.46], hB: [-0.27, 0.46], tilt: n, face: face('calm')}); }});
  actor(T, {kind: 'man', id: 35, seatY: 0.5, keys: [{t: 0, p: [-2.2, 0.0, 1.2], pose: 'sit', item: 'cup'}, {t: 600, p: [-2.2, 0.0, 1.2], pose: 'sit', item: 'cup'}]});
  return T;
}
