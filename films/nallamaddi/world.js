// The places: dry/green forest with the water tree, Papikonda river hills, hamlet, forest office corner, soil cutaway, city.
import {THREE, clamp, lerp, rr, V, tex, mat, flat, add, group, cyl, box, ball, limb, softDot, textTex} from './kit.js';

/* ---------- textures (made once, after fonts) ---------- */
export function textures() {
  const T = {};
  // Terminalia bark: dark grey-brown plates split by deep vertical cracks
  T.bark = tex(512, 1024, (c, w, h) => { c.fillStyle = '#66594f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) { const x = rr(i, 1) * w, y = rr(i, 2) * h, bw = 14 + rr(i, 3) * 34, bh = 40 + rr(i, 4) * 130; c.fillStyle = ['#766a60', '#52473f', '#857a70', '#605449', '#8f857a'][i % 5];
      c.beginPath(); c.roundRect(x, y, bw, bh, 9); c.fill(); c.strokeStyle = '#2b1d14'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(230,205,175,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 4, y + 6); c.lineTo(x + 4, y + bh - 8); c.stroke(); }
    c.strokeStyle = '#1e130c'; c.lineCap = 'round'; for (let i = 0; i < 46; i++) { let x = rr(i, 7) * w, y = rr(i, 8) * h; c.lineWidth = 4 + rr(i, 9) * 7; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rr(i, k + 10) - 0.5) * 22; y += 38; c.lineTo(x, y); } c.stroke(); } }, [3, 2]);
  const earth = (base, a, b, litter) => (c, w) => { c.fillStyle = base; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 5000; i++) { c.fillStyle = i % 2 ? a : b; c.beginPath(); c.arc(rr(i, 1) * w, rr(i, 2) * w, 1 + rr(i, 3) * rr(i, 4) * 9, 0, 7); c.fill(); }
    for (let i = 0; i < 900; i++) { const x = rr(i, 5) * w, y = rr(i, 6) * w; c.save(); c.translate(x, y); c.rotate(rr(i, 7) * 7); c.fillStyle = litter[i % litter.length]; c.beginPath(); c.ellipse(0, 0, 9 + rr(i, 8) * 8, 4 + rr(i, 9) * 3, 0, 0, 7); c.fill(); c.restore(); } };
  T.dry = tex(1024, 1024, earth('#b08a64', 'rgba(110,60,32,.28)', 'rgba(250,220,170,.32)', ['#c99a48', '#9a5e30', '#b88a44', '#7c6a3a', '#8d8a52']), [9, 9]);
  T.wet = tex(1024, 1024, earth('#5d5a2c', 'rgba(30,50,10,.35)', 'rgba(150,180,70,.3)', ['#5f8c2c', '#6f9a30', '#4a6e24', '#8a6a30']), [9, 9]);
  const leaves = (cols) => tex(256, 256, (c) => { for (let i = 0; i < 80; i++) { const a = rr(i, 1) * 7, d = Math.sqrt(rr(i, 2)) * 96; c.save(); c.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); c.rotate(rr(i, 3) * 7);
    c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(0, 0, 27, 13, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,25,0,.45)'; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.stroke(); c.restore(); } });
  T.leafDry = leaves(['#d9a83c', '#b9732a', '#8f8a34', '#cfc25a', '#6f7d30']);
  T.leafGreen = leaves(['#4f8a2a', '#6aa636', '#3b6e22', '#82b83e', '#58952f']);
  T.shadow = softDot('30,14,10', 0.55); T.glow = softDot('255,246,200', 1); T.blue = softDot('90,200,255', 1); T.dust = softDot('220,170,110', 0.8); T.smoke = softDot('235,235,240', 0.85);
  return T;
}

export function skyDome(stops, sunCol) {
  const t = tex(64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); for (const [u, col] of stops) g.addColorStop(u, col); c.fillStyle = g; c.fillRect(0, 0, 64, 512); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 24), new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, fog: false, toneMapped: false}));
  if (sunCol) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: softDot(sunCol, 1), fog: false, depthWrite: false, toneMapped: false})); s.position.set(-22, 52, -105); s.scale.setScalar(36); m.add(s); const d = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), flat('#fffbe4', {fog: false, toneMapped: false})); d.position.set(-22, 52, -104); d.lookAt(0, 0, 0); m.add(d); }
  return m;
}

// a cloud of leaf cards; returns an InstancedMesh and the card list so leaves can fall
export function crown(parent, texture, centres, n, size, seed) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({map: texture, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.28}), n);
  const list = [], o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const [c, r] = centres[i % centres.length]; const a = rr(i, seed) * 6.28, u = rr(i, seed + 1) * 2 - 1, d = Math.cbrt(rr(i, seed + 2)) * r, k = Math.sqrt(1 - u * u);
    const p = V(c.x + Math.cos(a) * k * d, c.y + u * d * 0.62, c.z + Math.sin(a) * k * d), rot = [(rr(i, seed + 3) - 0.5) * 1.2, (rr(i, seed + 4) - 0.5) * 2, rr(i, seed + 5) * 6.28], s = size * (0.7 + rr(i, seed + 6) * 0.6);
    list.push({p, rot, s}); o.position.copy(p); o.rotation.set(...rot); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  m.castShadow = true; m.frustumCulled = false; parent.add(m);
  return {mesh: m, list};
}

// the hero: a Nallamaddi trunk with root flare, deep vertical cracks and a raised ridge. radius(y, a) is used to stick things on the bark.
export function waterTree(parent, T, {H = 6.2, R0 = 0.52, seed = 1, ridge = true, leaf = 'leafDry', leaves = 420, bend = 0.12} = {}) {
  const g = group(parent);
  const radius = (y, a) => { const flare = 1 + 0.55 * Math.exp(-y * 3.2) * (0.7 + 0.5 * Math.abs(Math.sin(a * 3 + seed))), taper = 1 - 0.42 * (y / H);
    const crack = -0.045 * Math.pow(Math.abs(Math.sin(a * 9 + Math.sin(y * 2.3 + seed) * 0.8)), 8) * 1.4;
    const rdg = ridge ? 0.17 * Math.exp(-Math.pow((a - 0.05) / 0.2, 2)) * Math.exp(-Math.pow((y - 2.0) / 1.1, 2)) * (1 + 0.15 * Math.sin(y * 11)) : 0;
    return R0 * flare * taper + crack + rdg + Math.sin(a * 4 + y * 3 + seed) * 0.012; };
  const sway = (y) => Math.sin(y / H * 2.4 + seed) * bend * (y / H);
  const geo = new THREE.CylinderGeometry(1, 1, H, 128, 90, true); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i) + H / 2, a = Math.atan2(x, z), r = radius(y, a); p.setXYZ(i, Math.sin(a) * r + sway(y), y, Math.cos(a) * r); }
  geo.computeVertexNormals();
  const barkM = new THREE.MeshStandardMaterial({map: T.bark, roughness: 0.95, emissive: '#ffffff', emissiveMap: T.bark, emissiveIntensity: 0.14});
  add(g, geo, barkM);
  const tips = [], top = V(sway(H), H - 0.1, 0);
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed, y0 = H * (0.66 + 0.06 * i), from = V(sway(y0), Math.min(y0, H - 0.1), 0), len = 1.5 + rr(i, seed) * 1.1;
    const mid = V(from.x + Math.sin(a) * len * 0.75, from.y + len * 0.55, Math.cos(a) * len * 0.6), end = V(mid.x + Math.sin(a) * len * 0.6, mid.y + len * 0.5, mid.z + Math.cos(a) * len * 0.45);
    limb(g, from, mid, 0.17, 0.09, barkM); limb(g, mid, end, 0.09, 0.025, barkM); const side = V(mid.x + Math.sin(a + 1.3) * 0.8, mid.y + 0.7, mid.z + Math.cos(a + 1.3) * 0.6); limb(g, mid, side, 0.06, 0.02, barkM); tips.push([end, 0.85], [side, 0.65]); }
  limb(g, top, V(top.x + 0.2, H + 1.5, 0), R0 * 0.55, 0.05, barkM); tips.push([V(top.x + 0.2, H + 1.6, 0), 1.0]);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed * 2, r = radius(0, a) * 0.85; limb(g, V(Math.sin(a) * r, 0.2, Math.cos(a) * r), V(Math.sin(a) * (r + 0.36), -0.04, Math.cos(a) * (r + 0.36)), 0.09, 0.025, barkM); }
  const cr = crown(g, T[leaf], tips, leaves, 0.62, seed * 7);
  const surface = (y, a, out = 0) => { const r = radius(y, a) + out; return V(Math.sin(a) * r + sway(y), y, Math.cos(a) * r); };
  return {g, crown: cr, surface, radius, tips, barkM};
}

// background forest, grass, rocks and dry bushes around a clearing
export function forest(parent, T, {green = false, n = 110, seed = 3, clear = 4.2, front = true} = {}) {
  const g = group(parent);
  const barkM = new THREE.MeshStandardMaterial({map: T.bark, color: '#c9b8a8', roughness: 1});
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.2, 1, 9), barkM, n), o = new THREE.Object3D(), tops = [];
  let k = 0;
  for (let i = 0; k < n && i < n * 6; i++) { const x = (rr(i, seed) - 0.5) * 46, z = -34 + rr(i, seed + 1) * 46; if (Math.hypot(x, z) < clear + 1.2) continue; if (z > -3 && Math.abs(x) < 5.5) continue;
    const h = 3.5 + rr(i, seed + 2) * 4.5; o.position.set(x, h / 2, z); o.scale.set(0.7 + rr(i, seed + 3), h, 0.7 + rr(i, seed + 3)); o.rotation.set((rr(i, 9) - 0.5) * 0.14, rr(i, 8) * 6, (rr(i, 10) - 0.5) * 0.14); o.updateMatrix(); trunks.setMatrixAt(k++, o.matrix);
    tops.push([V(x, h + 0.2, z), 1.2 + rr(i, seed + 4) * 0.9]); if (rr(i, seed + 5) > 0.5) tops.push([V(x + 0.6, h * 0.72, z), 0.7]); }
  trunks.count = k; trunks.receiveShadow = true; g.add(trunks);
  const cr = crown(g, T[green ? 'leafGreen' : 'leafDry'], tops, green ? 2300 : 1300, green ? 1.5 : 1.1, seed + 11); cr.mesh.castShadow = false;
  // grass tufts
  const blade = new THREE.ConeGeometry(0.025, 0.34, 3); blade.translate(0, 0.17, 0);
  const gm = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({color: green ? '#6fa832' : '#e0b45a', roughness: 1, emissive: green ? '#233a0c' : '#4a3410'}), 2600);
  for (let i = 0; i < 2600; i++) { const c = Math.floor(i / 8); let x = (rr(c, 21) - 0.5) * 26, z = -18 + rr(c, 22) * 24; if (Math.hypot(x, z) < 1.7) x += 2.4 * Math.sign(x || 1);
    o.position.set(x + (rr(i, 23) - 0.5) * 0.25, 0, z + (rr(i, 24) - 0.5) * 0.25); o.rotation.set((rr(i, 25) - 0.5) * 0.9, 0, (rr(i, 26) - 0.5) * 0.9); o.scale.setScalar(0.5 + rr(i, 27) * (green ? 1.1 : 0.8)); o.updateMatrix(); gm.setMatrixAt(i, o.matrix); }
  g.add(gm);
  const rockG = new THREE.DodecahedronGeometry(1, 1);
  for (let i = 0; i < 26; i++) { let x = (rr(i, 31) - 0.5) * 18, z = -11 + rr(i, 32) * 15; if (Math.hypot(x, z) < 2.4) x += 3 * Math.sign(x || 1); const s = 0.1 + rr(i, 33) * rr(i, 34) * 0.55; const r = add(g, rockG, mat(['#9a7a66', '#7f6456', '#a98a70'][i % 3], {flatShading: true}), x, s * 0.35, z); r.scale.set(s, s * 0.7, s * 0.85); r.rotation.y = i; }
  for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (2.6 + rr(i, 41) * 6), z = -9 + rr(i, 42) * 10; for (let j = 0; j < 7; j++) { const a = j * 0.9 + i; limb(g, V(x, 0, z), V(x + Math.sin(a) * 0.3, 0.3 + rr(i + j, 43) * 0.45, z + Math.cos(a) * 0.3), 0.018, 0.004, mat(green ? '#4d5c24' : '#8a6238'), 5); } if (green) ball(g, 0.17, mat('#41701f', {flatShading: true}), x, 0.14, z); }
  // termite mound and a fallen log
  for (let j = 0; j < 4; j++) add(g, new THREE.ConeGeometry(0.28 - j * 0.045, 0.9 - j * 0.14, 9), mat('#a4562c'), -2.9 + [0, 0.2, -0.17, 0.05][j], (0.9 - j * 0.14) / 2, -1.6 + [0, 0.1, 0.12, -0.17][j]);
  const log = cyl(g, 0.17, 0.21, 2.2, barkM, 3.1, 0.18, -2.2); log.rotation.z = Math.PI / 2; log.rotation.y = 0.5;
  return {g, crown: cr};
}

export function ground(parent, T, texture, size = 90) { const m = add(parent, new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({map: T[texture], roughness: 1}), 0, 0, 0, false); m.rotation.x = -Math.PI / 2; return m; }

// far hill ridges (flat layered silhouettes)
export function ridges(parent, cols, {z = -36, h = 7, seed = 2} = {}) {
  cols.forEach((col, k) => { const s = new THREE.Shape(); s.moveTo(-70, -1); for (let x = -70; x <= 70; x += 2.5) s.lineTo(x, h * (0.45 + 0.28 * k) + Math.sin(x * 0.11 + k * 2 + seed) * h * 0.22 + Math.sin(x * 0.31 + k) * h * 0.09 + rr(x, k) * 0.6); s.lineTo(70, -1);
    add(parent, new THREE.ShapeGeometry(s), flat(col, {fog: false}), 0, 0, z - k * 9, false); });
}

export function hut(parent, x, z, ry, s = 1) {
  const g = group(parent, x, 0, z); g.rotation.y = ry; g.scale.setScalar(s);
  cyl(g, 1.05, 1.1, 1.3, mat('#c98a52'), 0, 0.65, 0, 20);
  for (let i = 0; i < 3; i++) add(g, new THREE.ConeGeometry(1.6 - i * 0.32, 0.85 - i * 0.1, 22), mat(['#b9892f', '#cfa042', '#a87826'][i], {flatShading: true}), 0, 1.6 + i * 0.36, 0);
  box(g, 0.55, 0.95, 0.1, mat('#4a2c18'), 0, 0.48, 1.06);
  for (let i = -2; i <= 2; i += 4) box(g, 0.12, 0.5, 0.06, mat('#f2e6cf'), i * 0.22, 0.75, 1.02);
  for (let i = 0; i < 9; i++) ball(g, 0.035, flat('#fff3d8'), -0.75 + i * 0.07, 0.35 + Math.sin(i) * 0.05, 0.82 - Math.abs(i - 4) * 0.02);
  return g;
}
export const clayPot = (parent, x, y, z, s = 1) => { const g = group(parent, x, y, z); g.scale.setScalar(s); const pts = [[0, 0], [0.13, 0.01], [0.23, 0.12], [0.24, 0.22], [0.17, 0.33], [0.1, 0.37], [0.13, 0.42]].map(([a, b]) => new THREE.Vector2(a, b)); add(g, new THREE.LatheGeometry(pts, 20), mat('#b4562c', {side: THREE.DoubleSide, roughness: 0.65})); const r = add(g, new THREE.TorusGeometry(0.225, 0.012, 6, 24), mat('#f1dfc0'), 0, 0.19, 0, false); r.rotation.x = Math.PI / 2; return g; };
export const bottle = (parent, x, y, z, s = 1) => { const g = group(parent, x, y, z); g.scale.setScalar(s);
  const glass = new THREE.MeshStandardMaterial({color: '#d8f4ff', transparent: true, opacity: 0.32, roughness: 0.15, depthWrite: false});
  cyl(g, 0.085, 0.085, 0.34, glass, 0, 0.17, 0, 18).castShadow = false; cyl(g, 0.032, 0.085, 0.07, glass, 0, 0.375, 0, 18).castShadow = false; cyl(g, 0.036, 0.036, 0.04, mat('#1f7fd0'), 0, 0.43, 0, 14);
  const w = cyl(g, 0.074, 0.074, 1, new THREE.MeshStandardMaterial({color: '#48b8ee', emissive: '#1a6f9e', roughness: 0.2}), 0, 0.01, 0, 18);
  return {g, fill(u) { const h = 0.31 * clamp(u); w.visible = u > 0.01; w.scale.y = Math.max(h, 0.001); w.position.y = 0.012 + h / 2; }}; };

export function sprite(parent, map, x, y, z, s, opacity = 1, blending) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({map, transparent: true, opacity, depthWrite: false, toneMapped: false, ...(blending ? {blending} : {})})); sp.position.set(x, y, z); sp.scale.setScalar(s); parent.add(sp); return sp; }
export function board(parent, text, x, y, z, w = 1.6, opts = {}) { const t = textTex(text, opts); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * (opts.h ?? 256) / (opts.w ?? 1024)), new THREE.MeshBasicMaterial({map: t, transparent: true, toneMapped: false, fog: false})); m.position.set(x, y, z); parent.add(m); return m; }
