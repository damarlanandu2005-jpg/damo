// ---- staged life: tea stall + tiffin centre plaza, boarding scenes, chasers (all time-driven by actor()/tl())
const END = 600;
function loopKeys(t0, pattern, n) { const keys = []; let t = t0; for (let i = 0; i < n; i++) for (const [dur, pose, p, extra] of pattern) { keys.push({t, p, pose, ...extra}); t += dur; } keys.push({...keys[keys.length - 1], t}); return keys; }
function steam(g, x, y, z, n = 3) { const m = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false}); for (let i = 0; i < n; i++) { const b = ball(0.09 + i * 0.02, m, x + (i - 1) * 0.04, y, z, g, false); b.userData.mv = {ax: 'y', p0: y + i * 0.22, v: 0.35, lo: y, hi: y + 0.7, mode: 'wrap'}; } }
function stool(g, x, z, col = '#c8342c') { cyl(0.22, 0.22, 0.04, mc(col, 0.6), x, 0.46, z, g, 14); cyl(0.04, 0.04, 0.44, mc('#4a4a50', 0.5, 0.5), x, 0.24, z, g, 6); }
function hightable(g, x, z) { cyl(0.45, 0.45, 0.05, mc('#d8d0c0', 0.6), x, 1.02, z, g, 18); cyl(0.05, 0.05, 1.0, mc('#4a4a50', 0.5, 0.5), x, 0.5, z, g, 8); cyl(0.2, 0.2, 0.03, mc('#4a4a50', 0.5, 0.5), x, 0.02, z, g, 12);
  for (let i = 0; i < 2; i++) cyl(0.11, 0.11, 0.02, mc('#c8ccd4', 0.3, 0.8), x - 0.15 + i * 0.3, 1.06, z + (i - 0.5) * 0.15, g, 12); }
function foodPlaza(g, x0, z0) {
  box(30, 0.06, 10, mc('#b9b4a8', 0.95), x0, 0.03, z0, g, 0.01, false);
  // ---- tea stall (left): see v2_tea.js
  const tx = x0 - 9; teaStall(g, tx, z0 - 1.2);
  // ---- tiffin centre (right)
  const fx = x0 + 8, F = group(fx, 0, z0 - 1.4, g);
  box(5.0, 1.0, 1.3, mc('#e8e0cc', 0.6), 0, 0.5, 0, F, 0.05); box(5.2, 0.08, 1.5, mc('#9a9ea8', 0.4, 0.5), 0, 1.04, 0, F, 0.03, false);
  for (const sx of [-2.5, 2.5]) for (const sz of [-0.6, 0.6]) cyl(0.05, 0.05, 2.8, mc('#4a4a50', 0.5, 0.5), sx, 1.4, sz - 0.2, F, 6);
  box(5.6, 0.1, 2.6, mc('#2a8a5a', 0.7), 0, 2.85, -0.2, F, 0.03); box(5.6, 0.14, 0.06, mc('#f0e0b0'), 0, 2.75, 1.1, F, 0.01, false);
  signBoard(F, 'టిఫిన్ సెంటర్ · TIFFIN CENTRE', 0, 2.45, 1.12, 4.4, 0.5, '#f4f0e0', '#2a6a4a', 0, 26); signBoard(F, 'ఇడ్లీ · దోస · వడ · IDLI DOSA VADA', 0, 1.7, -0.9, 3.8, 0.5, '#17101a', '#ffd070', 0, 22);
  for (let i = 0; i < 3; i++) { cyl(0.32, 0.34, 0.5, mc('#c8ccd4', 0.3, 0.8), -1.6 + i * 0.85, 1.35, -0.1, F, 16); } steam(F, -1.6, 1.7, -0.1, 3); steam(F, -0.75, 1.7, -0.1, 2);
  cyl(0.45, 0.45, 0.05, mc('#17101a', 0.5, 0.6), 1.1, 1.13, -0.1, F, 20); for (let i = 0; i < 4; i++) cyl(0.2, 0.2, 0.02, mc('#e8c870', 0.6), 1.0 + (i % 2) * 0.3 - 0.1, 1.18, -0.1 + Math.floor(i / 2) * 0.2 - 0.05, F, 14);
  for (let i = 0; i < 4; i++) cyl(0.17, 0.17, 0.35, mc(['#c8ccd4', '#b9a888'][i % 2], 0.3, 0.7), 1.9 + i * 0.12, 1.23, 0.3 - i * 0.05, F, 12);
  actor(F, {kind: 'khaki', id: 41, keys: loopKeys(0, [[3, 'talk', [0.6, 0, -0.9]], [2.4, 'stand', [0.6, 0, -0.9], {item: 'phone'}]], 60)});
  hightable(g, fx - 2.6, z0 + 1.4); hightable(g, fx, z0 + 2.2); hightable(g, fx + 2.8, z0 + 1.4);
  const eaters = [[fx - 2.9, z0 + 1.0, 'man', 43], [fx - 2.2, z0 + 1.8, 'woman', 44], [fx - 0.35, z0 + 1.8, 'man', 45], [fx + 0.35, z0 + 2.6, 'kid', 46], [fx + 2.5, z0 + 1.0, 'woman', 47], [fx + 3.2, z0 + 1.8, 'man', 48]];
  for (const [x, z, k, id] of eaters) actor(g, {kind: k, id, keys: loopKeys(id * 0.2, [[3.6, 'eat', [x, 0, z]], [2.0, 'talk', [x, 0, z]]], 70)});
  // ---- chatting pairs and a reader
  for (const [x, z, a, b, id] of [[x0 - 2.2, z0 + 3.4, 'man', 'woman', 50], [x0 + 3.0, z0 + 3.8, 'man', 'man', 52], [x0 - 4.8, z0 + 4.0, 'woman', 'woman', 54]]) {
    actor(g, {kind: a, id, keys: loopKeys(id * 0.1, [[2.4, 'talk', [x, 0, z]], [2.8, 'stand', [x, 0, z]]], 80)}); actor(g, {kind: b, id: id + 1, keys: loopKeys(id * 0.1 + 2.4, [[2.8, 'stand', [x + 0.9, 0, z - 0.1]], [2.4, 'talk', [x + 0.9, 0, z - 0.1]]], 80)}); }
}
