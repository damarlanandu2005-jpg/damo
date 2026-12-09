/* ===== ROUND 1: railway infrastructure (instanced sleepers, points, OHE with insulators, signals with states, cabinets) ===== */
function inst(g, geo, m, list) { const im = new THREE.InstancedMesh(geo, m, list.length), d = new THREE.Object3D(); list.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(0, p[3] ?? 0, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.receiveShadow = true; g.add(im); return im; }
function signalHead(g, x, z, state, face) {   // face = +1 looks along +x (stands at the right of a +x track), -1 the other way
  const steel = mc('#6c7078', 0.5, 0.6), grp = group(x, 0, z, g); grp.rotation.y = face > 0 ? 0 : Math.PI;
  cyl(0.09, 0.11, 6.6, steel, 0, 3.3, 0, grp, 8); box(0.6, 1.9, 0.5, mc('#17101a'), 0, 6.3, 0, grp, 0.08); box(0.9, 0.12, 0.7, mc('#17101a'), 0, 7.3, 0, grp, 0.03);
  for (const [i, c, on] of [[0, '#ff3a2a', 'red'], [1, '#ffcc2a', 'yellow'], [2, '#2aff6a', 'green']]) { ball(0.17, new THREE.MeshBasicMaterial({color: state === on ? c : '#2a1a1a', toneMapped: false}), 0.0, 6.85 - i * 0.55, 0.27, grp, false); if (state === on) ball(0.32, glowMat(c, 0.35), 0, 6.85 - i * 0.55, 0.3, grp, false); box(0.34, 0.06, 0.22, mc('#17101a'), 0, 7.05 - i * 0.55, 0.3, grp, 0.01, false); }
  box(0.9, 0.5, 0.06, mc('#f4f0e4'), 0, 5.1, 0.12, grp, 0.01, false);   // signal number plate
  box(0.8, 1.2, 0.5, mc('#8a8e98', 0.6), 1.1, 0.6, -0.3, grp, 0.04); box(0.7, 0.02, 0.4, mc('#17101a'), 1.1, 1.22, -0.3, grp, 0.005, false);   // relay cabinet
  box(0.06, 0.5, 0.05, mc('#c8342c'), 1.1, 1.55, -0.3, grp, 0.005, false);
}
function points(g, x0, x1, zA, zB) {   // a crossover between two lines, with a point machine and an indicator
  const dx = x1 - x0, dz = zB - zA, len = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx), steelM = mc('#8a8c94', 0.35, 0.7);
  for (const off of [-0.72, 0.72]) { const r = box(len, 0.12, 0.09, steelM, (x0 + x1) / 2, 0.2, (zA + zB) / 2 + off * Math.cos(ang), g, 0.01, false); r.rotation.y = ang; r.position.x += -off * Math.sin(ang) * 0; }
  const sl = []; for (let t = 0.04; t < 0.98; t += 0.7 / len) sl.push([x0 + dx * t, 0.17, zA + dz * t, ang]); inst(g, new THREE.BoxGeometry(0.2, 0.1, 2.5), mc('#6a6a66'), sl);
  box(0.8, 0.6, 0.5, mc('#c8342c', 0.6), x0 + 1.2, 0.5, zA - 2.3, g, 0.05); box(0.05, 0.5, 0.05, mc('#17101a'), x0 + 1.2, 1.0, zA - 2.3, g, 0.01, false); ball(0.1, new THREE.MeshBasicMaterial({color: '#4aa8ff', toneMapped: false}), x0 + 1.2, 1.35, zA - 2.3, g, false);
  box(0.06, 0.9, 0.06, mc('#c8a02a'), x0 + 2.4, 0.5, zA - 1.9, g, 0.01, false);   // hand lever
}
function oheDetail(g, x, z0, z1) {   // insulators and cantilever arms on each gantry, droppers on the wires
  const ins = mc('#e8e4d8', 0.4, 0.2), steel = mc('#8a8c94', 0.5, 0.6);
  for (const tz of [-27, -19, -10, 0]) { for (let k = 0; k < 3; k++) cyl(0.07, 0.07, 0.12, ins, x, 8.55 - k * 0.2 - 0.9 * 0, tz, g, 8).position.y = 7.9 - k * 0.22; box(0.06, 0.7, 0.06, steel, x, 6.7, tz, g, 0.005, false); const arm = box(0.1, 0.1, 1.4, steel, x, 6.1, tz + 0.5, g, 0.01, false); }
}
function ext1(g) {
  // signals: on the left of the driver in India they stand beside the line the train comes from; +x lines get a signal at the +x end, -x lines at the -x end
  signalHead(g, 106, -19 + 2.6, 'red', 1); signalHead(g, 106, 0 + 2.6, 'green', 1); signalHead(g, -106, -10 - 2.6, 'red', -1); signalHead(g, -106, -27 - 2.6, 'yellow', -1);
  points(g, 92, 106, -10, 0); points(g, 92, 106, -19, -10);   // crossovers joining the lines
  for (let x = -100; x <= 100; x += 30) oheDetail(g, x, -33, 16);
  // messenger wire above the contact wire + droppers, only over the electrified lines
  for (const z of [-27, -19, -10, 0]) { box(220, 0.03, 0.03, mc('#3a3a40'), 0, 6.65, z, g, 0.005, false); const dr = []; for (let x = -105; x <= 105; x += 9) dr.push([x, 6.35, z, 0]); inst(g, new THREE.BoxGeometry(0.02, 0.6, 0.02), mc('#3a3a40'), dr); }
  // platform tactile (warning) strips along the platform edges
  for (const [z0, z1] of [[-17, -12], [-8, -2], [2, 14]]) for (const zz of [z0 + 0.65, z1 - 0.65]) if (!(z0 === 2 && zz > 5)) { const tl = []; for (let x = -108; x <= 108; x += 0.4) tl.push([x, PT + 0.02, zz, 0]); inst(g, new THREE.BoxGeometry(0.22, 0.02, 0.5), mc('#e8b820', 0.8), tl); }
}
