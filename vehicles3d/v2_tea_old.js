// ---- the old tea stall (from teastall3d), ported into this world: teal planks, tin roof, red counter, jars, stove with pot, sachets, bananas, bench, drum, bicycle.
function oldStall(stall) {
  const TAU = Math.PI * 2;
  const box = (w, h, d, m, x, y, z, p = stall, r = 0.015, cast = true) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p, cast);
  const cyl = (r1, r2, h, m, x, y, z, p = stall, s = 24) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
  const add2 = (g, m, x = 0, y = 0, z = 0, p = stall, cast = true) => add(g, m, x, y, z, p, cast);
  const rod = (a, b, r, m, p = stall) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); const o = add(new THREE.CylinderGeometry(r, r, d.length(), 8), m, 0, 0, 0, p); o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
  const grain = (base, dark, light, n = 160, repeat = [1, 1]) => canvasTex(256, 256, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { c.strokeStyle = i % 2 ? dark : light; c.lineWidth = 0.5 + rnd() * 2.5; const x = rnd() * 256; c.beginPath(); c.moveTo(x, rnd() * 256); c.lineTo(x + (rnd() - 0.5) * 5, rnd() * 256); c.stroke(); } }, repeat);
  const wood = (c) => mat('#ffffff', 0.55, 0, {map: grain(c, 'rgba(20,8,4,.35)', 'rgba(255,225,180,.18)')});
  const glowT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const glow = (color, x, y, z, s, o = 0.5, p = stall) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); sp.position.set(x, y, z); sp.scale.setScalar(s); p.add(sp); return sp; };
const teal = wood('#1f8c88'), tealDark = wood('#14605f'), red = wood('#c24532'), cream = wood('#efdcae'), brown = wood('#7a4a2c');
const steel = mat('#d8dde4', 0.24, 0.85), brass = mat('#d9a54a', 0.3, 0.85), black = mat('#1c1a20', 0.5, 0.4);
// back wall of upright planks, and short side walls
for (let i = 0; i < 17; i++) box(0.195, 2.45, 0.07, i % 5 === 2 ? tealDark : teal, -1.6 + i * 0.2, 0 + 1.225, -1.15, stall, 0.012);
for (const s of [-1.7, 1.7]) { for (let i = 0; i < 4; i++) box(0.07, 0.9, 0.2, tealDark, s, 0 + 0.45, -1.04 + i * 0.2, stall); box(0.11, 2.55, 0.11, brown, s, 0 + 1.275, 0.42, stall); box(0.11, 2.6, 0.11, brown, s, 0 + 1.3, -1.12, stall); box(0.07, 0.09, 1.6, brown, s, 0 + 0.93, -0.35, stall); }
// shelves with tins, bottles and packets
const label = ['#e8b32c', '#d4473a', '#2f6fb8', '#3a9a58', '#f2ead8', '#8a4aa8'];
for (const [y, x0, n] of [[1.32, -1.38, 13], [1.76, -1.38, 13]]) {
  box(2.95, 0.05, 0.26, brown, 0, y, -1.0, stall);
  for (let i = 0; i < n; i++) { const x = x0 + i * 0.23, k = Math.floor(rnd() * 6), t = (i + (y > 1.5 ? 1 : 0)) % 3;
    if (t === 0) { cyl(0.08, 0.08, 0.2, mat(label[k], 0.35, 0.35), x, y + 0.125, -0.98, stall); cyl(0.083, 0.083, 0.02, steel, x, y + 0.23, -0.98, stall); cyl(0.082, 0.082, 0.07, cream, x, y + 0.12, -0.98, stall); }
    else if (t === 1) { box(0.15, 0.24, 0.1, mat(label[k], 0.55), x, y + 0.145, -0.99, stall, 0.025); box(0.1, 0.07, 0.012, mat('#fff4d8', 0.6), x, y + 0.16, -0.935, stall); }
    else { cyl(0.05, 0.065, 0.19, mat(label[k], 0.15, 0.2), x, y + 0.12, -0.98, stall); cyl(0.022, 0.03, 0.07, mat(label[k], 0.15, 0.2), x, y + 0.245, -0.98, stall); cyl(0.027, 0.027, 0.025, mat('#d4473a', 0.4), x, y + 0.29, -0.98, stall); } } }
// strings of little sachets hanging by the right post
for (let s = 0; s < 3; s++) { const x = 1.14 + s * 0.17, m = mat(['#f0b428', '#d4473a', '#38a0c8'][s], 0.28, 0.45); rod([x, 2.42, 0.16], [x, 1.5, 0.16], 0.004, black, stall); for (let i = 0; i < 6; i++) { const q = box(0.13, 0.14, 0.014, m, x, 2.2 - i * 0.145, 0.165, stall, 0.006); q.rotation.z = (rr(i, s) - 0.5) * 0.16; box(0.08, 0.04, 0.004, mat('#fff4dc', 0.5), x, 2.21 - i * 0.145, 0.175, stall); } }
// a bunch of bananas on a cord
{ const g = group(-1.38, 1.9, 0.3, stall); rod([0, 0.55, 0], [0, 0, 0], 0.008, brown, g); cyl(0.022, 0.03, 0.22, mat('#6a7a28', 0.7), 0, -0.07, 0, g);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r * 0.4; const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 0.14, -0.05, Math.sin(a) * 0.14), new THREE.Vector3(Math.cos(a) * 0.13, 0.08, Math.sin(a) * 0.13)); const b = add2(new THREE.TubeGeometry(curve, 12, 0.026, 8), mat(i % 3 ? '#f5c828' : '#e0b020', 0.45), 0, -r * 0.085, 0, g); b.scale.setScalar(1 - r * 0.1); add2(new THREE.SphereGeometry(0.014, 8, 6), brown, Math.cos(a) * 0.13 * b.scale.x, -r * 0.085 + 0.08 * b.scale.x, Math.sin(a) * 0.13 * b.scale.x, g); } }
// counter, to the right of the tea maker
const CT = 0 + 0.7;                                          // counter top
box(1.62, 0.66, 0.5, red, 0.76, 0 + 0.33, -0.03, stall, 0.025);
for (let i = 0; i < 3; i++) { box(0.44, 0.44, 0.025, cream, 0.24 + i * 0.52, 0 + 0.33, 0.23, stall, 0.02); box(0.34, 0.34, 0.02, teal, 0.24 + i * 0.52, 0 + 0.33, 0.245, stall, 0.015); const d = add2(new THREE.OctahedronGeometry(0.075), brass, 0.24 + i * 0.52, 0 + 0.33, 0.26, stall); d.scale.z = 0.25; }
box(1.76, 0.07, 0.62, wood('#a8703c'), 0.76, CT - 0.025, -0.02, stall, 0.025);
// glass jars of biscuits
const glassM = new THREE.MeshStandardMaterial({color: '#d8f0ff', roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.26, depthWrite: false});
for (let j = 0; j < 3; j++) { const x = 0.93 + j * 0.27, z = 0.1, y = CT + 0.01;
  for (let i = 0; i < 26; i++) { const a = rr(i, j + 40) * TAU, r = rr(i, j + 50) * 0.065; const b = cyl(0.045, 0.045, 0.018, mat(['#d89a48', '#e8b868', '#b87430'][(i + j) % 3], 0.8), x + Math.cos(a) * r, y + 0.02 + i * 0.0085, z + Math.sin(a) * r, stall, 12); b.rotation.set(rr(i, 60) * 0.7 - 0.35, 0, rr(i, 61) * 0.7 - 0.35); }
  const jar = cyl(0.12, 0.12, 0.3, glassM, x, y + 0.15, z, stall); jar.castShadow = false;
  cyl(0.095, 0.125, 0.045, mat('#d4473a', 0.3, 0.3), x, y + 0.32, z, stall); add2(new THREE.SphereGeometry(0.028, 12, 8), brass, x, y + 0.36, z, stall);
  box(0.012, 0.22, 0.006, mat('#ffffff', 0.2, 0, {transparent: true, opacity: 0.55}), x - 0.07, y + 0.15, z + 0.1, stall, 0.003, false); }
// stove, flame and the big boiling pot
const STOVE = [0.66, CT, -0.16];
{ const [x, y, z] = STOVE; cyl(0.19, 0.21, 0.07, black, x, y + 0.045, z, stall); const ring = add2(new THREE.TorusGeometry(0.14, 0.012, 8, 32), black, x, y + 0.13, z, stall); ring.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const f = add2(new THREE.ConeGeometry(0.018, 0.07, 8), mat('#2a60ff', 0.5, 0, {emissive: '#3a8cff', emissiveIntensity: 2.2}), x + Math.cos(a) * 0.125, y + 0.11, z + Math.sin(a) * 0.125, stall, false); f.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); }
  glow('#4a90ff', x, y + 0.09, z + 0.18, 0.28, 0.22);
  const prof = [[0, 0], [0.15, 0], [0.19, 0.05], [0.2, 0.17], [0.17, 0.23], [0.185, 0.25]].map(([a, b]) => new THREE.Vector2(a, b));
  add2(new THREE.LatheGeometry(prof, 32), mat('#f0dcc0', 0.34, 0.75, {side: THREE.DoubleSide}), x, y + 0.14, z, stall);
  const tea = add2(new THREE.CircleGeometry(0.168, 32), mat('#c88850', 0.3), x, y + 0.355, z, stall, false); tea.rotation.x = -Math.PI / 2; }
// tray of upturned glasses and a milk can
box(0.4, 0.025, 0.3, steel, 1.32, CT + 0.022, -0.17, stall);
for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const g = cyl(0.028, 0.038, 0.1, glassM, 1.18 + i * 0.09, CT + 0.085, -0.26 + j * 0.09, stall, 14); g.castShadow = false; const t = add2(new THREE.TorusGeometry(0.029, 0.004, 6, 18), steel, g.position.x, CT + 0.135, g.position.z, stall, false); t.rotation.x = Math.PI / 2; }
cyl(0.13, 0.13, 0.36, steel, 1.5, 0 + 0.18, 0.4, stall); cyl(0.07, 0.13, 0.08, steel, 1.5, 0 + 0.4, 0.4, stall); cyl(0.085, 0.085, 0.045, steel, 1.5, 0 + 0.46, 0.4, stall); for (const y of [0.07, 0.32]) { const t = add2(new THREE.TorusGeometry(0.132, 0.008, 8, 32), brass, 1.5, 0 + y, 0.4, stall); t.rotation.x = Math.PI / 2; }
// corrugated tin roof sloping to the front
function tin(w, d, color, waves) { const g = new THREE.PlaneGeometry(w, d, waves * 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + 0.5) * waves * TAU) * 0.028); g.computeVertexNormals(); const m = add2(g, mat(color, 0.3, 0.55, {side: THREE.DoubleSide, map: canvasTex(256, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 128); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(150,70,30,${rnd() * 0.45})`; c.fillRect(rnd() * 256, rnd() * rnd() * 128, 2 + rnd() * 5, 6 + rnd() * 40); } })}), 0, 0, 0, stall); return m; }
const roof = tin(3.85, 2.0, '#8fa0ae', 22); roof.rotation.x = -Math.PI / 2 + 0.15; roof.position.set(0, 2.7, -0.33);
box(3.8, 0.08, 0.09, brown, 0, 2.5, 0.5, stall); box(3.8, 0.08, 0.09, brown, 0, 2.77, -1.1, stall);
// striped scalloped cloth along the front edge
for (let i = 0; i < 19; i++) { const x = -1.8 + i * 0.2, s = new THREE.Shape(); s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.lineTo(0.1, -0.17); s.absarc(0, -0.17, 0.1, 0, Math.PI, true); s.lineTo(-0.1, 0); const m = add2(new THREE.ExtrudeGeometry(s, {depth: 0.012, bevelEnabled: false}), mat(i % 2 ? '#f4e6c4' : '#d8402e', 0.85, 0, {emissive: i % 2 ? '#3a2a14' : '#2a0806'}), x, 2.48, 0.565, stall); m.rotation.x = -0.05 + rr(i, 9) * 0.06; }
// signboard
const signT = canvasTex(1024, 320, () => {}); fontReady.then(() => paintSign());
function paintSign() { const c = signT.image.getContext('2d'); c.fillStyle = '#f2b830'; c.fillRect(0, 0, 1024, 320); c.strokeStyle = '#9a2a1e'; c.lineWidth = 22; c.strokeRect(22, 22, 980, 276);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9a2a1e'; c.font = '700 150px BT2'; c.fillText('వేడి చాయ్', 430, 135); c.fillStyle = '#14524f'; c.font = '700 70px BT2'; c.fillText('TEA STALL', 430, 245);
  c.save(); c.translate(850, 180); c.fillStyle = '#fff6e0'; c.beginPath(); c.moveTo(-70, -40); c.lineTo(70, -40); c.lineTo(48, 75); c.lineTo(-48, 75); c.closePath(); c.fill(); c.fillStyle = '#c47a34'; c.beginPath(); c.moveTo(-60, -5); c.lineTo(60, -5); c.lineTo(46, 65); c.lineTo(-46, 65); c.closePath(); c.fill(); c.strokeStyle = '#9a2a1e'; c.lineWidth = 12; c.beginPath(); c.moveTo(-70, -40); c.lineTo(70, -40); c.lineTo(48, 75); c.lineTo(-48, 75); c.closePath(); c.stroke();
  c.lineCap = 'round'; for (const x of [-30, 15]) { c.beginPath(); c.moveTo(x, -60); c.bezierCurveTo(x - 30, -90, x + 30, -105, x, -138); c.stroke(); } c.restore(); signT.needsUpdate = true; }
box(2.5, 0.8, 0.07, brown, 0, 3.05, 0.38, stall, 0.02);
add2(new THREE.PlaneGeometry(2.4, 0.72), mat('#ffffff', 0.5, 0, {map: signT, emissive: '#ffffff', emissiveMap: signT, emissiveIntensity: 0.22}), 0, 3.05, 0.42, stall, false);
for (const x of [-1.0, 1.0]) rod([x, 2.5, 0.38], [x, 2.68, 0.38], 0.025, black, stall);
// the bulb
rod([-0.35, 2.55, 0.05], [-0.35, 2.12, 0.05], 0.006, black, stall); cyl(0.03, 0.04, 0.07, black, -0.35, 2.1, 0.05, stall);
const bulb = add2(new THREE.SphereGeometry(0.058, 20, 14), mat('#fff0c0', 0.2, 0, {emissive: '#ffc860', emissiveIntensity: 3}), -0.35, 2.02, 0.05, stall, false); glow('#ffb050', -0.35, 2.02, 0.07, 0.85, 0.5);

// wooden bench in the rain, with an empty glass left on it
{ const g = group(-2.2, 0, 1.2, stall); g.rotation.y = 0.28; const m = mat('#ffffff', 0.25, 0, {map: grain('#8a5530', 'rgba(20,8,4,.4)', 'rgba(255,225,180,.22)')});
  for (const z of [-0.11, 0.11]) box(1.1, 0.055, 0.2, m, 0, 0.42, z, g); for (const x of [-0.45, 0.45]) for (const z of [-0.15, 0.15]) box(0.065, 0.4, 0.065, m, x, 0.2, z, g);
  cyl(0.045, 0.032, 0.11, glassM, 0.2, 0.505, 0.02, g, 16); cyl(0.034, 0.03, 0.025, mat('#b8743c', 0.2), 0.2, 0.47, 0.02, g, 16); }
// blue water drum with a steel mug
{ const x = -2.12, z = 0.22, m = mat('#2468c8', 0.25, 0.15); cyl(0.24, 0.22, 0.72, m, x, 0 + 0.36, z); for (const y of [0.16, 0.56]) { const t = add2(new THREE.TorusGeometry(0.245, 0.022, 8, 32), m, x, 0 + y, z); t.rotation.x = Math.PI / 2; } cyl(0.25, 0.25, 0.045, mat('#1a4a90', 0.3), x, 0 + 0.74, z); cyl(0.06, 0.05, 0.11, steel, x + 0.05, 0 + 0.82, z); }
// bicycle leaning at the right
{ const g = group(1.82, 0, 1.02, stall); g.rotation.set(-0.07, -0.22, 0); const tyre = mat('#18161c', 0.45), frame = mat('#1f6a42', 0.22, 0.5), R = 0.33;
  for (const x of [-0.45, 0.45]) { add2(new THREE.TorusGeometry(R, 0.033, 10, 48), tyre, x, R + 0.03, 0, g); add2(new THREE.TorusGeometry(R - 0.045, 0.01, 8, 48), steel, x, R + 0.03, 0, g); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; rod([x, R + 0.03, 0], [x + Math.cos(a) * (R - 0.05), R + 0.03 + Math.sin(a) * (R - 0.05), 0], 0.003, steel, g); } const f = add2(new THREE.TorusGeometry(R + 0.055, 0.016, 8, 32, Math.PI * 0.8), frame, x, R + 0.03, 0, g); f.rotation.z = Math.PI * 0.1; }
  const rear = [-0.45, 0.36, 0], front = [0.45, 0.36, 0], crank = [-0.07, 0.33, 0], seat = [-0.17, 0.77, 0], head = [0.28, 0.76, 0];
  for (const [a, b] of [[rear, crank], [rear, seat], [crank, seat], [crank, head], [seat, head], [head, front]]) rod(a, b, 0.02, frame, g);
  rod(seat, [-0.19, 0.84, 0], 0.014, steel, g); box(0.2, 0.05, 0.08, tyre, -0.21, 0.865, 0, g, 0.024); rod(head, [0.25, 0.92, 0], 0.016, steel, g); rod([0.25, 0.92, -0.18], [0.25, 0.92, 0.18], 0.014, steel, g); for (const z of [-0.18, 0.18]) rod([0.25, 0.92, z], [0.17, 0.9, z], 0.022, tyre, g);
  add2(new THREE.TorusGeometry(0.085, 0.012, 8, 24), steel, -0.07, 0.33, 0.03, g); rod([-0.07, 0.33, 0.04], [0.02, 0.24, 0.07], 0.012, steel, g); box(0.09, 0.025, 0.06, tyre, 0.03, 0.235, 0.09, g);
  box(0.3, 0.025, 0.14, steel, -0.52, 0.74, 0, g); add2(new THREE.SphereGeometry(0.035, 10, 8), brass, 0.2, 0.95, -0.1, g); }
}
