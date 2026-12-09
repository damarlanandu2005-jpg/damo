// ---- staged life: tea stall + tiffin centre plaza, boarding scenes, chasers (all time-driven by actor()/tl())
const END = 600;
function loopKeys(t0, pattern, n) { const keys = []; let t = t0; for (let i = 0; i < n; i++) for (const [dur, pose, p, extra] of pattern) { keys.push({t, p, pose, ...extra}); t += dur; } keys.push({...keys[keys.length - 1], t}); return keys; }
function steam(g, x, y, z, n = 3) { const m = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false}); for (let i = 0; i < n; i++) { const b = ball(0.09 + i * 0.02, m, x + (i - 1) * 0.04, y, z, g, false); b.userData.mv = {ax: 'y', p0: y + i * 0.22, v: 0.35, lo: y, hi: y + 0.7, mode: 'wrap'}; } }
function stool(g, x, z, col = '#c8342c') { cyl(0.22, 0.22, 0.04, mc(col, 0.6), x, 0.46, z, g, 14); cyl(0.04, 0.04, 0.44, mc('#4a4a50', 0.5, 0.5), x, 0.24, z, g, 6); }
function hightable(g, x, z) { cyl(0.45, 0.45, 0.05, mc('#d8d0c0', 0.6), x, 1.02, z, g, 18); cyl(0.05, 0.05, 1.0, mc('#4a4a50', 0.5, 0.5), x, 0.5, z, g, 8); cyl(0.2, 0.2, 0.03, mc('#4a4a50', 0.5, 0.5), x, 0.02, z, g, 12);
  for (let i = 0; i < 2; i++) cyl(0.11, 0.11, 0.02, mc('#c8ccd4', 0.3, 0.8), x - 0.15 + i * 0.3, 1.06, z + (i - 0.5) * 0.15, g, 12); }
function foodPlaza(g, x0, z0) {
  box(30, 0.06, 10, mc('#b9b4a8', 0.95), x0, 0.03, z0, g, 0.01, false);
  // ---- tea stall (left)
  const tx = x0 - 9, T = group(tx, 0, z0 - 1.2, g);
  box(3.6, 1.0, 1.2, mc('#2a5a9a', 0.6), 0, 0.5, 0, T, 0.05); box(3.8, 0.1, 1.4, mc('#8a5a2a', 0.7), 0, 1.03, 0, T, 0.03, false);
  for (const sx of [-1.8, 1.8]) for (const sz of [-0.7, 0.7]) cyl(0.05, 0.05, 2.6, mc('#6a4a2a', 0.8), sx, 1.3, sz - 0.3, T, 6);
  const roof = box(4.4, 0.08, 2.4, mc('#9a3a2a', 0.7), 0, 2.65, -0.3, T, 0.03); roof.rotation.x = 0.1; box(4.4, 0.12, 0.06, mc('#f0e0b0'), 0, 2.55, 0.85, T, 0.01, false);
  signBoard(T, 'చాయ్ · CHAI', 0, 2.25, 0.86, 3.0, 0.5, '#f4f0e0', '#9a3a2a', 0, 30);
  box(1.0, 0.1, 0.7, mc('#17101a', 0.7), -1.0, 1.13, -0.1, T, 0.02, false); cyl(0.28, 0.3, 0.45, mc('#b8bcc4', 0.3, 0.8), -1.0, 1.42, -0.1, T, 16);   // stove + pot
  steam(T, -1.0, 1.7, -0.1, 3);
  for (let i = 0; i < 7; i++) cyl(0.05, 0.05, 0.12, mc('#f4f0e4', 0.2), 0.3 + i * 0.12 - 0.1, 1.14, 0.35, T, 8);   // glasses
  for (let k = 0; k < 3; k++) box(0.5, 0.28, 0.4, mc(['#d8a82a', '#c8342c', '#2a9a5a'][k], 0.6), 1.0 + k * 0.38, 1.22, -0.3, T, 0.03, false);   // biscuit jars
  box(3.4, 0.05, 0.4, mc('#6a4a2a'), 0, 1.9, -0.9, T, 0.01, false);
  for (const [dx, col] of [[-2.8, '#c8342c'], [-2.4, '#2a5ac8']]) stool(g, tx + dx, z0 + 0.8, col);
  box(2.2, 0.08, 0.6, mc('#8a5a2a', 0.8), tx + 0.2, 0.5, z0 + 1.7, g, 0.02); for (const sx of [-1, 1]) box(0.08, 0.5, 0.5, mc('#4a4a50'), tx + 0.2 + sx * 0.95, 0.25, z0 + 1.7, g, 0.01, false);
  // tea man: pour then serve, repeating
  actor(T, {kind: 'worker', id: 31, keys: loopKeys(0, [[3.6, 'pour', [-0.2, 0, -0.8]], [2.2, 'stand', [-0.2, 0, -0.8], {item: 'cup'}], [3.2, 'pour', [-0.2, 0, -0.8]], [2.4, 'talk', [-0.2, 0, -0.8]]], 40)});
  // customers at the stall
  actor(g, {kind: 'man', id: 33, keys: loopKeys(0, [[4, 'stand', [tx - 1.0, 0, z0 + 0.5], {item: 'cup'}], [3, 'talk', [tx - 1.0, 0, z0 + 0.5]]], 60)});
  actor(g, {kind: 'woman', id: 34, keys: loopKeys(0, [[3, 'talk', [tx + 0.7, 0, z0 + 0.5]], [4, 'stand', [tx + 0.7, 0, z0 + 0.5], {item: 'cup'}]], 60)});
  actor(g, {kind: 'man', id: 35, seatY: 0.5, keys: [{t: 0, p: [tx + 0.2, 0.0, z0 + 1.7], pose: 'sit', item: 'cup'}, {t: END, p: [tx + 0.2, 0.0, z0 + 1.7], pose: 'sit', item: 'cup'}]});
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
