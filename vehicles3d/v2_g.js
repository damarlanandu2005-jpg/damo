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
  if (bed) { const gt = gravelT.clone(); gt.needsUpdate = true; gt.repeat.set(L / 2.2, 1.6); const b = add(new THREE.PlaneGeometry(L, 3.8), mat('#ffffff', 1, 0, {map: gt}), cx, 0.14, z, g, false); b.rotation.x = -Math.PI / 2; }
  for (const dz of [-0.72, 0.72]) box(L, 0.12, 0.09, mc('#8a8c94', 0.35, 0.7), cx, 0.2, z + dz, g, 0.01, false);
  { const sl = [], fa = []; for (let x = x0 + 1; x <= x1 - 1; x += 0.7) { sl.push([x, 0.17, z, 0]); for (const dz of [-0.72, 0.72]) fa.push([x, 0.255, z + dz, 0]); } inst(g, new THREE.BoxGeometry(0.2, 0.1, 2.5), mc('#6a6a66'), sl); inst(g, new THREE.BoxGeometry(0.16, 0.03, 0.2), mc('#3a3a3e', 0.5, 0.6), fa); }
}
function stPlatform(g, z0, z1, x0, x1, o = {}) {
  { const t = canvasTex(64, 64, (c) => { c.fillStyle = '#b8b4ac'; c.fillRect(0, 0, 64, 64); c.strokeStyle = 'rgba(60,56,50,.35)'; c.lineWidth = 2; c.strokeRect(1, 1, 62, 62); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / 2, (z1 - z0) / 2); const f = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat('#ffffff', 0.9, 0, {map: t}), (x0 + x1) / 2, PT + 0.004, (z0 + z1) / 2, g, false); f.rotation.x = -Math.PI / 2; }
  const zc = (z0 + z1) / 2, w = z1 - z0, L = x1 - x0, cx = (x0 + x1) / 2;
  box(L, PT, w, mc('#b4b0a8'), cx, PT / 2, zc, g, 0.02);
  box(L, 0.04, 0.38, mc('#f0c830'), cx, PT + 0.012, z0 + 0.3, g, 0.005, false);
  if (!o.oneSided) box(L, 0.04, 0.38, mc('#f0c830'), cx, PT + 0.012, z1 - 0.3, g, 0.005, false);
  box(L, 0.5, 0.06, mc('#8e8a82'), cx, 0.8, z0 - 0.02, g, 0.01, false); if (!o.oneSided) box(L, 0.5, 0.06, mc('#8e8a82'), cx, 0.8, z1 + 0.02, g, 0.01, false);
}
function stCanopy(g0, z0, z1, x0, x1, y = 5.3) {
  const g = group(0, 0, 0, g0); g.userData.roof = 'st';
  const w = z1 - z0, L = x1 - x0, zc = (z0 + z1) / 2, cx = (x0 + x1) / 2;
  box(L, 0.18, w, mc('#c9ccd2', 0.5, 0.3), cx, y, zc, g, 0.03); box(L, 0.4, 0.12, mc('#2a6aa8'), cx, y - 0.1, z0, g, 0.02, false); box(L, 0.4, 0.12, mc('#2a6aa8'), cx, y - 0.1, z1, g, 0.02, false);
  const zm = zc; for (let x = x0 + 4; x <= x1 - 3; x += 12) { box(0.34, y, 0.34, mc('#7c8088', 0.5, 0.5), x, y / 2 + PT * 0 + 0.0, zm, g, 0.03); box(0.5, 0.5, 0.5, mc('#6c7078', 0.5, 0.5), x, PT + 0.25, zm, g, 0.03);
    box(0.9, 0.05, 0.02, mc('#e8e8e8'), x, y - 0.65, zm - 0.2, g, 0.005, false); // tube light
    cyl(0.5, 0.5, 0.03, mc('#f4f4ec', 0.4), x + 6, y - 0.4, zm, g, 24).rotation.x = Math.PI / 2; }
  decorCanopy(g, y, z0, z1, x0, x1);
}
function bench(g, x, z, ry = 0) { const b = group(x, PT, z, g); b.rotation.y = ry; box(1.8, 0.07, 0.5, mc('#5a3a22'), 0, 0.45, 0, b, 0.02); box(1.8, 0.4, 0.06, mc('#5a3a22'), 0, 0.72, -0.24, b, 0.02); for (const dx of [-0.8, 0.8]) box(0.08, 0.45, 0.4, mc('#3a3a40', 0.5, 0.6), dx, 0.22, 0, b, 0.01, false);
  const id = Math.floor(Math.abs(x * 7 + z * 3)); for (let k = 0; k < 2; k++) if (rr(id, k) < 0.6) human(g, x + (k - 0.5) * 0.7, PT, z + 0.1, {pose: 'sit', kind: ['man', 'woman', 'man', 'kid'][(id + k) % 4], id: id + k, item: ['phone', undefined, 'bag', 'cup'][(id + k) % 4], seatY: 0.5}); decorBench(b); return b; }
function waterPoint(g, x, z, dir) {   // a riser pipe with arms and taps to both tracks
  cyl(0.28, 0.28, 0.5, mc('#2a6aa8', 0.5, 0.3), x + 0.5, PT + 0.25, z, g, 14); { const rl = cyl(0.36, 0.36, 0.16, mc('#c8342c', 0.5), x - 0.55, PT + 0.5, z, g, 20); rl.rotation.z = Math.PI / 2; const tr = add(new THREE.TorusGeometry(0.24, 0.06, 8, 18), mc('#1f6ab8', 0.6), x - 0.66, PT + 0.5, z, g, false); tr.rotation.y = Math.PI / 2; } signBoard(g, 'WATER · నీరు', x, PT + 2.1, z - 0.02, 0.9, 0.3, '#1f6ab8', '#fff', Math.PI, 20); signBoard(g, 'WATER · నీరు', x, PT + 2.1, z + 0.02, 0.9, 0.3, '#1f6ab8', '#fff', 0, 20);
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
  const kinds = ['man', 'man', 'woman', 'man', 'woman', 'kid', 'man', 'porter'];
  const acts = [['stand', 'phone'], ['stand', undefined], ['stand', 'bag'], ['stand', 'satchel'], ['stand', 'cup'], ['walk', 'bag'], ['walk', 'trolleybag'], ['walk', 'bottle'], ['read', 'newspaper'], ['wave', 'none'], ['namaste', 'none'], ['point', 'none'], ['squat', 'cup'], ['stand', 'trolleybag'], ['walk', 'phone'], ['stand', 'bottle']];
  for (let i = 0; i < n; i++) { const id = seed * 100 + i, x = x0 + rr(id, 1) * (x1 - x0), z = z0 + 0.7 + rr(id, 2) * (z1 - z0 - 1.4); let k = kinds[Math.floor(rr(id, 3) * kinds.length)];
    let [pose, item] = acts[Math.floor(rr(id, 5) * acts.length)]; if (k === 'porter') { pose = 'stand'; item = undefined; } if (k === 'kid' && (pose === 'read' || item === 'newspaper')) { pose = 'wave'; item = 'none'; }
    human(g, x, PT, z, {kind: k, yaw: rr(id, 4) * Math.PI * 2, id, pose, item, seatY: pose === 'squat' ? 0.25 : 0.45});
    if (rr(id, 6) < 0.3) { box(0.5, 0.3, 0.3, mc(['#2a4a8a', '#8a2a2a', '#3a6a3a'][i % 3], 0.8), x + 0.4, PT + 0.15, z + 0.1, g, 0.04); }
  }
  // staff and special characters
  const sx = x0 + (x1 - x0) * 0.3, sz = (z0 + z1) / 2;
  human(g, sx, PT, sz, {kind: 'tt', id: seed + 71, pose: 'stand', item: 'flag'});           // guard with a green flag
  human(g, x0 + (x1 - x0) * 0.62, PT, z0 + 0.9, {kind: 'worker', id: seed + 72, pose: 'walk', item: 'broom'});   // sweeper
  human(g, x0 + (x1 - x0) * 0.8, PT, sz, {kind: 'man', id: 11 + seed, pose: 'stand', item: 'cane'});         // old man with a cane
  human(g, x0 + (x1 - x0) * 0.45, PT, z1 - 0.9, {kind: 'kid', id: seed + 5, pose: 'cheer', item: 'none'});   // kid cheering at the train
  human(g, x0 + (x1 - x0) * 0.12, PT, sz + 0.3, {kind: 'man', id: seed + 9, pose: 'run', item: 'bag'});      // someone late, running
}
function foot(g, x, z0, z1) {   // foot over bridge across all the tracks, with stairs down to each platform
  const y = 7.4, w = 2.6, zc = (z0 + z1) / 2, L = z1 - z0, steel = mc('#6c7078', 0.5, 0.5);
  box(w, 0.25, L, mc('#8e8a82'), x, y, zc, g, 0.03); box(w + 0.2, 0.08, L, mc('#c9ccd2', 0.5, 0.3), x, y + 2.7, zc, g, 0.02);
  for (const s of [-1, 1]) { box(0.1, 2.7, L, steel, x + s * (w / 2), y + 1.3, zc, g, 0.02); }
  for (let z = z0 + 1; z <= z1 - 1; z += 6) for (const s of [-1, 1]) box(0.14, 2.7, 0.14, steel, x + s * (w / 2), y + 1.3, z, g, 0.02, false);
  for (const z of [-30, -22, -15, -7, 3, 11]) if (z > z0 && z < z1) box(2.6, y, 0.5, steel, x, y / 2, z, g, 0.05, false);   // columns (between tracks, on platforms)
  for (const pz of [-14.5, -5, 8]) { const run = 11, ang = Math.atan2(y - PT, run), len = Math.hypot(run, y - PT), n = 34;
    for (let i = 0; i < n; i++) { const t = i / n; add(new THREE.BoxGeometry(run / n * 1.0, 0.14, 2.2), mc(i % 2 ? '#a8a49c' : '#9a968e'), x + 1.6 + t * run, y - 0.12 - t * (y - PT - 0.05), pz, g, false); }
    for (const s2 of [-1.15, 1.15]) { const pn = box(len, 0.9, 0.08, mc('#c9ccd2', 0.5, 0.3), x + 1.6 + run / 2, (y + PT) / 2 + 0.35, pz + s2, g, 0.02, false); pn.rotation.z = -ang; const rl = box(len, 0.06, 0.1, steel, x + 1.6 + run / 2, (y + PT) / 2 + 0.85, pz + s2, g, 0.01, false); rl.rotation.z = -ang; }
    for (let k = 0; k <= 4; k++) for (const s2 of [-1.15, 1.15]) { const t = k / 4; box(0.08, 1.3, 0.08, steel, x + 1.6 + t * run, y - t * (y - PT) - 0.1, pz + s2, g, 0.01, false); }
    box(2.8, 0.06, 2.8, mc('#c9ccd2', 0.5, 0.3), x + 1.9, y + 1.3, pz, g, 0.02, false); }
  signBoard(g, 'PLATFORM 1 · 2\nప్లాట్‌ఫారం 1 · 2', x - 3, y + 1.0, z0 + 6, 3.2, 0.8, '#1f4f9c', '#fff', 0, 34);
}
function stGantry(g, x, z0, z1) {   // overhead wire gantry across all tracks
  const steel = mc('#8a8c94', 0.5, 0.6);
  for (const z of [z0, z1]) box(0.3, 9, 0.3, steel, x, 4.5, z, g, 0.02, false);
  box(0.2, 0.25, z1 - z0, steel, x, 8.7, (z0 + z1) / 2, g, 0.02, false);
  for (const tz of [-27, -19, -10, 0]) box(0.05, 2.4, 0.05, steel, x, 7.4, tz, g, 0.005, false);
  decorGantry(g, x, z0, z1);
}

function chaiStall(g, x, z, y = PT) {
  const st = group(x, y, z, g);
  box(2.8, 1.0, 0.9, mc('#2f8a4a'), 0, 0.5, 0, st, 0.05); box(3.0, 0.08, 1.1, mc('#d8a85a'), 0, 1.02, 0, st, 0.02);
  for (const dx of [-1.4, 1.4]) box(0.1, 2.6, 0.1, mc('#5a3a22'), dx, 1.3, -0.45, st, 0.02, false), box(0.1, 2.6, 0.1, mc('#5a3a22'), dx, 1.3, 0.45, st, 0.02, false);
  const aw = box(3.2, 0.1, 1.5, mc('#c8342c'), 0, 2.65, 0, st, 0.02); for (let i = -3; i <= 3; i += 2) box(0.4, 0.11, 1.52, mc('#f4f0e4'), i * 0.4, 2.65, 0, st, 0.01, false);
  signBoard(st, 'CHAI · చాయ్', 0, 2.2, -0.77, 1.9, 0.45, '#f0c830', '#7a1a14', Math.PI, 30);
  box(0.4, 0.3, 0.4, mc('#2a2a2e'), -0.8, 1.2, 0.1, st, 0.03); cyl(0.2, 0.17, 0.28, mc('#b8bcc4', 0.3, 0.8), -0.8, 1.48, 0.1, st, 14); cyl(0.04, 0.04, 0.22, mc('#b8bcc4', 0.3, 0.8), -0.62, 1.55, 0.1, st, 8).rotation.z = -0.9;
  for (let i = 0; i < 4; i++) { cyl(0.13, 0.13, 0.28, mc(['#e8c8a0', '#d8503a', '#4a8ac8', '#e8e0c0'][i], 0.5), 0.2 + i * 0.3, 1.2, 0.2, st, 10); box(0.28, 0.02, 0.28, mc('#fff'), 0.2 + i * 0.3, 1.36, 0.2, st, 0.005, false); }
  for (let i = 0; i < 6; i++) cyl(0.045, 0.045, 0.1, mc('#e8e0c8'), 0.7 + (i % 3) * 0.2, 1.1, -0.1 - Math.floor(i / 3) * 0.2, st, 8);
  human(st, 0.2, 0, 0.75, {kind: 'man', id: 3, item: 'cup', yaw: 0});   // the chai seller behind the counter
  human(st, -1.2, 0, -1.4, {kind: 'man', id: 5, item: 'cup'}); human(st, 0.1, 0, -1.5, {kind: 'woman', id: 2, item: 'cup'}); human(st, 1.2, 0, -1.45, {kind: 'kid', id: 1}); decorChai(st);
}
function ticketCounter(g, x, z) {
  const tc = group(x, PT, z, g);
  box(7, 3.2, 1.2, mc('#8aa6c8'), 0, 1.6, 0, tc, 0.06); box(7.4, 0.3, 1.5, mc('#1f4f9c'), 0, 3.3, 0, tc, 0.05);
  for (const wx of [-2.2, 0, 2.2]) { box(1.3, 0.9, 0.1, mc('#17202c', 0.3, 0.2), wx, 1.9, -0.62, tc, 0.04, false); box(1.6, 0.12, 0.5, mc('#d8d4cc'), wx, 1.4, -0.75, tc, 0.02, false); human(tc, wx, 0.5, 0.0, {kind: 'tt', id: 2 + wx}); }
  signBoard(tc, 'TICKETS · టికెట్లు', 0, 3.3, -0.77, 4.2, 0.55, '#1f4f9c', '#fff', Math.PI, 34);
  for (let i = 0; i < 5; i++) { cyl(0.04, 0.04, 0.9, mc('#c8a040', 0.3, 0.8), -2.9 + i * 0.0, 0.45, -1.3 - i * 1.0, tc, 8); box(0.02, 0.05, 0.9, mc('#c8342c'), -2.9, 0.8, -1.3 - i * 1.0 - 0.5, tc, 0.005, false); }
  for (let i = 0; i < 6; i++) human(tc, -2.2 + (i % 2) * 0.5, 0, -1.3 - i * 0.95, {kind: i % 3 === 2 ? 'woman' : 'man', id: i + 11, item: i % 2 ? 'phone' : 'bag'});
  decorTicket(tc);
}
function trolley(g, x, z) {
  const t = group(x, PT, z, g); box(1.8, 0.1, 0.8, mc('#3a3a42'), 0, 0.45, 0, t, 0.02); box(0.06, 0.8, 0.8, mc('#3a3a42'), 0.9, 0.85, 0, t, 0.02);
  for (const [dx, dz] of [[-0.7, 0.35], [-0.7, -0.35], [0.7, 0.35], [0.7, -0.35]]) cylZ(0.18, 0.06, mc('#222'), dx, 0.2, dz, t, 12);
  for (let i = 0; i < 4; i++) box(0.5 + (i % 2) * 0.2, 0.35, 0.4, mc(['#2a4a8a', '#8a2a2a', '#3a6a3a', '#8a6a2a'][i], 0.7), -0.5 + i * 0.35, 0.7, (i % 2) * 0.1, t, 0.05);
  human(t, 1.5, 0, 0, {kind: 'porter', id: 4, pose: 'stand', item: 'none'}); decorTrolley(t);
}
function signal(g, x, z) {
  cyl(0.08, 0.1, 6.5, mc('#6c7078', 0.5, 0.6), x, 3.25, z, g, 8); box(0.5, 1.6, 0.4, mc('#17101a'), x, 6.2, z, g, 0.06);
  for (const [i, c] of [[0, '#ff3a2a'], [1, '#ffcc2a'], [2, '#2aff6a']]) ball(0.14, new THREE.MeshBasicMaterial({color: i === 2 ? c : '#3a1a1a', toneMapped: false}), x, 6.7 - i * 0.5, z - 0.22, g, false);
}
function liveBoard(g, x, y, z, ry) { signBoard(g, '12724 · TELANGANA EXP · PF 2 · 12:40\n12760 · CHARMINAR EXP · PF 1 · 12:55', x, y, z, 5.2, 1.1, '#101018', '#ffa030', ry, 26); }
function clockFace(g, x, y, z, ry) { const m = new THREE.MeshBasicMaterial({map: ctex(128, 128, (c, w, h) => { c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#17101a'; c.lineWidth = 6; c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(94, 76); c.stroke(); }), transparent: true, toneMapped: false}); const o = add(new THREE.CircleGeometry(0.5, 24), m, x, y, z, g, false); o.rotation.y = ry; return o; }
function goodsYard(g, x, z) {
  const gy = group(x, 0, z, g); box(30, 0.2, 9, mc('#8e8a82'), 0, 0.1, 0, gy, 0.03);
  for (let i = 0; i < 8; i++) { const c = box(6, 2.6, 2.4, mc(['#2a5a9a', '#c8342c', '#d8a82a', '#3a8a5a'][i % 4], 0.6), -10 + (i % 4) * 7, 1.5 + Math.floor(i / 4) * 2.6, -2 + Math.floor(i / 4) * 0.2, gy, 0.05); for (let r = -2; r <= 2; r++) box(0.05, 2.5, 2.42, mc('#00000033', 1), c.position.x + r * 1.1, c.position.y, c.position.z, gy, 0.01, false); }
  for (let i = 0; i < 18; i++) box(1.0, 0.45, 0.6, mc(['#d8c8a0', '#c8b890'][i % 2], 0.95), 9 + (i % 6) * 1.1, 0.4 + Math.floor(i / 6) * 0.45, 2.5 + (i % 3) * 0.2, gy, 0.15);   // gunny sacks
  for (const dx of [-6, 6]) box(0.5, 6.5, 0.5, mc('#c8a02a'), dx, 3.3, 3.8, gy, 0.05); box(13, 0.6, 0.6, mc('#c8a02a'), 0, 6.6, 3.8, gy, 0.05); box(0.3, 1.5, 0.3, mc('#17101a'), 0, 5.7, 3.8, gy, 0.03);   // a small gantry crane
  human(gy, 7, 0.2, 1.6, {kind: 'khaki', id: 3}); human(gy, 11, 0.2, 0.8, {kind: 'porter', id: 8, item: 'none'}); decorYard(gy);
}

function autoRick(g, x, z, ry = 0) { return autoModel(g, x, z, ry); }
function forecourt(g) {
  autoRick(g, -20, 27.5, 0.2); autoRick(g, -12, 28, -0.1); autoRick(g, 6, 27.8, 0.15); autoRick(g, 14, 28.4, 0); autoRick(g, 40, 28, 0.1);
  signBoard(g, 'BUS STAND · బస్ స్టాండ్', 0, 6.5, 34, 6, 1.0, '#1f4f9c', '#fff', Math.PI, 30); cyl(0.1, 0.1, 6, mc('#6c7078', 0.5, 0.6), -2.8, 3, 34, g, 8); cyl(0.1, 0.1, 6, mc('#6c7078', 0.5, 0.6), 2.8, 3, 34, g, 8);
  for (let i = 0; i < 22; i++) { const act = [['stand', 'phone'], ['walk', 'bag'], ['walk', 'trolleybag'], ['stand', 'bag'], ['wave', 'none'], ['walk', 'bottle'], ['namaste', 'none'], ['run', 'bag'], ['read', 'newspaper'], ['stand', 'cup']][i % 10], kd = ['man', 'woman', 'man', 'kid', 'porter'][i % 5]; human(g, -34 + rr(i, 1) * 68, 0.02, 24 + rr(i, 2) * 6, {kind: kd, id: i + 40, pose: kd === 'porter' ? 'stand' : (kd === 'kid' && act[0] === 'read' ? 'wave' : act[0]), item: kd === 'porter' ? undefined : (kd === 'kid' && act[0] === 'read' ? 'none' : act[1])}); }
}
function stDetails(g) {
  forecourt(g);
  for (const x of [-52, 14]) chaiStall(g, x, -5);          // two chai stalls on platform 2
  chaiStall(g, -66, 8); ticketCounter(g, -28, 14.8); trolley(g, -45, 5); trolley(g, 18, -14.5);
  for (const x of [-60, 20]) for (const z of [-14.5, -5, 8]) { liveBoard(g, x, 4.2, z - 0.4, Math.PI); liveBoard(g, x, 4.2, z + 0.4, 0); }
  for (const x of [-30, 40]) for (const z of [-14.5, -5, 8]) { clockFace(g, x, 4.0, z - 0.2, Math.PI); clockFace(g, x, 4.0, z + 0.2, 0); }
  goodsYard(g, 50, -38);
  for (let x = -95; x <= 70; x += 12) { box(0.45, 0.7, 0.45, mc('#2f8a4a', 0.6), x + 3, PT + 0.35, -3.2, g, 0.05); box(0.45, 0.7, 0.45, mc('#2f8a4a', 0.6), x + 3, PT + 0.35, 3.5, g, 0.05); }   // dustbins
}
const winTex = (col) => { const t = canvasTex(64, 64, (c) => { c.fillStyle = col; c.fillRect(0, 0, 64, 64); c.fillStyle = '#3a4e68'; for (const [x, y] of [[8, 10], [36, 10], [8, 38], [36, 38]]) c.fillRect(x, y, 20, 18); c.fillStyle = 'rgba(255,255,255,.3)'; for (const [x, y] of [[8, 10], [36, 10], [8, 38], [36, 38]]) c.fillRect(x, y, 20, 4); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
function cityBlock(g, x, z, w, h, d, col, i) { const t = winTex(col); t.repeat.set(Math.max(1, Math.round(w / 3.2)), Math.max(1, Math.round(h / 3.2))); const o = add(new THREE.BoxGeometry(w, h, d), mat('#ffffff', 0.9, 0, {map: t}), x, h / 2, z, g, false); box(w + 0.4, 0.5, d + 0.4, mc('#8a8680'), x, h + 0.25, z, g, 0.05, false); if (i % 3 === 0) signBoard(g, ['హోటల్ · HOTEL', 'మెడికల్ · MEDICAL', 'స్వీట్స్ · SWEETS'][i % 3 === 0 ? (i / 3) % 3 : 0], x, 4, z + d / 2 + 0.05, 5, 1.1, '#c8342c', '#fff', 0, 28); }
function boarding(tr, doorXs, zs, seed) {
  doorXs.forEach((dx, i) => zs.forEach((zz, j) => { const id = seed + i * 7 + j * 3, sg = Math.sign(zz), n = 2 + ((id) % 2);
    for (let k = 0; k < n; k++) human(tr, dx + (k - 1) * 0.6 + rr(id, k) * 0.3, PT, zz + sg * (0.2 + k * 0.5 + rr(id, k + 5) * 0.4), {kind: ['man', 'woman', 'kid', 'man'][(id + k) % 4], id: id + k * 5, item: ['bag', 'phone', undefined, 'satchel'][(id + k) % 4]});
    if (i % 3 === 0) human(tr, dx + 1.2, PT, zz + sg * 0.5, {kind: 'tt', id: id + 2, item: 'none'}); }));
}
function makeStation() {
  const g = group(2000, 0, 0);
  const X0 = -110, X1 = 110;
  const gd = add(new THREE.PlaneGeometry(520, 300), mat('#8f9068', 0.95), 0, 0, 30, g, false); gd.rotation.x = -Math.PI / 2;
  // ---- the four lines
  const lines = {goods: -27, mmts: -19, exA: -10, exB: 0};
  for (const z of Object.values(lines)) stTrack(g, z, X0, X1);
  // ---- platforms: 1 (local + express), 2 (express both sides, water fillers), 3 (main + building side)
  stPlatform(g, -17, -12, X0, X1); stPlatform(g, -8, -2, X0, X1); stPlatform(g, 2, 14, X0, X1, {oneSided: true}); platformEnds(g, -17, -12, X0, X1); platformEnds(g, -8, -2, X0, X1); platformEnds(g, 2, 14, X0, X1);
  stCanopy(g, -17, -12, -80, 70); stCanopy(g, -8, -2, -80, 70); stCanopy(g, 2, 14, -80, 70);
  // ---- the trains
  const a = group(0, 0, lines.exB, g); makeExpress(a);                       // express heading +x on the main line
  const b = group(8, 0, lines.exA, g); b.rotation.y = Math.PI; makeExpress(b); // another express going the opposite way
  const m = group(10, 0, lines.mmts, g); makeMMTS(m);                          // local train
  const gd2 = group(-20, 0, lines.goods, g); gd2.rotation.y = Math.PI; makeGoods(gd2); // goods train, the other way
  STAGE.a = a; STAGE.b = b; STAGE.g = g;
  // ---- overhead wires
  for (const z of Object.values(lines)) box(X1 - X0, 0.035, 0.035, mc('#d8a050', 0.4, 0.8), 0, 6.05, z, g, 0.005, false);
  for (let x = -100; x <= 100; x += 30) stGantry(g, x, -33, 16);
  // ---- platform furniture + water fillers on platform 2, between the two express trains
  for (let x = -90; x <= 90; x += 7) waterPoint(g, x, -5, 0);
  waterHose(g, 4, -5, -1.7, 3.5);              // a hose filling a coach of the main-line express
  waterHose(g, -24, -5, -8.3, 3.6);            // and one filling the opposite express
  box(2.2, 3.0, 2.2, mc('#7c8088', 0.6, 0.4), -97, 1.5 + PT, -5, g, 0.1); cyl(1.4, 1.4, 2.4, mc('#9aa8b8', 0.5, 0.4), -97, 4.4 + PT, -5, g, 20); decorTank(-97, -5, g);   // water tank on its stand at the platform end
  signBoard(g, 'DRINKING WATER · తాగునీరు', -60, 4.5, -5.2, 2.6, 0.5, '#1f9a4a', '#fff', 0, 30);
  signBoard(g, 'DRINKING WATER · తాగునీరు', -60, 4.5, -4.8, 2.6, 0.5, '#1f9a4a', '#fff', Math.PI, 30);
  for (const [px, pz, t] of [[-70, -14.5, '1'], [-10, -14.5, '1'], [-70, -5, '2'], [-10, -5, '2'], [-70, 8, '3'], [-10, 8, '3']]) { signBoard(g, `PLATFORM ${t}\nప్లాట్‌ఫారం ${t}`, px, 4.3, pz - 0.3, 2.6, 0.9, '#1f4f9c', '#fff', Math.PI, 30); signBoard(g, `PLATFORM ${t}\nప్లాట్‌ఫారం ${t}`, px, 4.3, pz + 0.3, 2.6, 0.9, '#1f4f9c', '#fff', 0, 30); }
  for (let x = -85; x <= 70; x += 15) { bench(g, x, -14.5, 0); bench(g, x + 5, 8, 0); }
  for (let x = -80; x <= 60; x += 20) { box(0.08, 1.9, 0.08, mc('#6c7078'), x - 0.6, PT + 0.95, 11, g, 0.01, false); box(0.08, 1.9, 0.08, mc('#6c7078'), x + 0.6, PT + 0.95, 11, g, 0.01, false); const ad = ['SWEETS · స్వీట్స్', 'MOBILES · మొబైల్స్', 'HOTEL · హోటల్'][Math.abs(x / 20 | 0) % 3]; signBoard(g, ad, x, PT + 1.6, 10.9, 1.4, 0.9, '#d8503a', '#fff', Math.PI, 22); signBoard(g, ad, x, PT + 1.6, 11.1, 1.4, 0.9, '#d8503a', '#fff', 0, 22); }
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
  signBoard(sb, 'ENTRY · EXIT\nప్రవేశం · నిష్క్రమణ', 0, 5.4, -5.35, 5, 1.0, '#1f9a4a', '#fff', Math.PI, 34); decorFront(sb);
  // ---- forecourt, road and bus stand
  const fc = add(new THREE.PlaneGeometry(240, 12), mat('#b6b0a4', 0.9), 0, 0.02, 31, g, false); fc.rotation.x = -Math.PI / 2;
  const bus = group(0, 0, 44, g); makeBus(bus);
  // ---- metro viaduct beyond the road
  const mt = group(0, 0, 84, g); makeMetro(mt);
  boundary(g);
  // ---- some trees and the city behind the goods line
  for (let i = 0; i < 24; i++) { const x = -105 + i * 9 + rr(i, 1) * 3, z = -54 - rr(i, 2) * 8; treeModel(g, x, z, [0, 1, 0, 2, 4, 3][i % 6], 0.75 + rr(i, 3) * 0.4, i); }
  for (let i = 0; i < 20; i++) grassPatch(g, -100 + i * 10 + rr(i, 8) * 4, -50 - rr(i, 9) * 4, 2 + rr(i, 3) * 2, 40, i); for (let i = 0; i < 12; i++) stones(g, -95 + i * 16 + rr(i, 6) * 5, -48 - rr(i, 7) * 5, 4 + i % 4, i);
  for (let i = 0; i < 18; i++) { const x = -105 + i * 12 + rr(i, 4) * 3, h = 8 + rr(i, 5) * 14; cityBlock(g, x, -78 - rr(i, 7) * 6, 6 + rr(i, 6) * 4, h, 6, ['#d8c8a8', '#b8c8d8', '#e0b898', '#c8b8c8'][i % 4], i); }
  const exDoors = []; { let x0 = 8.4 - 17 / 2 - 1.0 - 15.5 / 2; for (let i = 0; i < 4; i++) { exDoors.push(x0 - 7.0, x0 + 7.0); x0 -= 16.8; } }
  boarding(a, exDoors, [-2.35, 2.35], 3); boarding(b, exDoors, [-2.35, 2.35], 9);
  boarding(m, [-6.15, -2.65, 2.65, 6.15].flatMap((d) => [6 + d, 6 - 16.8 + d]), [2.35], 21);
  { let x0 = 8.4 - 17 / 2 - 1.0 - 15.5 / 2; const nm = ['AC 3 TIER · B2', 'SLEEPER · S5', 'GENERAL', 'GENERAL'];
    for (let i = 0; i < 4; i++) { for (const [tr, ln] of [[a, '12724 TELANGANA EXP'], [b, '12760 CHARMINAR EXP']]) for (const sg of [-1, 1]) signBoard(tr, `${ln}\nSECUNDERABAD → NEW DELHI`, x0 - 2, 3.0, sg * 1.66, 2.4, 0.5, '#f4f0e4', '#17101a', sg < 0 ? Math.PI : 0, 20); x0 -= 16.8; } }
  for (let i = 0; i < 16; i++) { const px = -90 + rr(i, 1) * 150, pz = [-14.5, -5, 8][i % 3] + (rr(i, 2) - 0.5) * 3; const pg = group(px, PT, pz, g); ball(0.12, mc('#8a8e98', 0.9), 0, 0.14, 0, pg, false).scale.set(1.3, 0.9, 0.8); ball(0.06, mc('#6a6e78', 0.9), 0.14, 0.24, 0, pg, false); box(0.05, 0.02, 0.02, mc('#e0a030'), 0.21, 0.23, 0, pg, 0.005, false); pg.rotation.y = rr(i, 3) * 6.28; }
  stDetails(g); ext1(g); ext2(g); ext3(g); ext4(g); ext5(g); foodPlaza(g, 32, 19); stageScenes(g); objectLab(g, 400, 400); propLab(g, 400, 450); actionLab(g, 400, 500);
  // ---- people
  people(g, -17, -12, -75, 60, 26, 1); people(g, -8, -2, -75, 60, 30, 2); people(g, 2, 14, -75, 60, 34, 3);
  return g;
}
SETS.station = makeStation();
