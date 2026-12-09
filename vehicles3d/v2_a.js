/* ================= v2: vehicles with see-through windows, interiors and people ================= */
const ctex = (w, h, draw) => { const t = canvasTex(w, h, draw); LABELS.push([t, (c) => draw(c, w, h)]); return t; };
const mm = (c, r = 0.7, m = 0) => mat(c, r, m);
const M = {};   // cached materials
const mc = (c, r = 0.7, m = 0) => M[c + r + m] ?? (M[c + r + m] = mat(c, r, m));
const emis = (c) => new THREE.MeshBasicMaterial({color: c, toneMapped: false});
const vcMat = (r = 0.4, m = 0.15) => new THREE.MeshStandardMaterial({vertexColors: true, roughness: r, metalness: m});
function shapedBody(L, H, W, {nose = 1.2, taper = 0.78, drop = 0.5, front = true, back = false, base = '#ffffff', bands = null} = {}) {
  const geo = new THREE.BoxGeometry(L, H, W, 16, bands ? 28 : 6, 8), p = geo.attributes.position;
  if (bands) { const col = new Float32Array(p.count * 3), cc = new THREE.Color(); for (let i = 0; i < p.count; i++) { const ya = p.getY(i) + H / 2; cc.set(base); for (const [y0, y1, c] of bands) if (ya >= y0 - 0.001 && ya < y1) cc.set(c); col.set([cc.r, cc.g, cc.b], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    for (const [sgn, on] of [[1, front], [-1, back]]) { if (!on) continue; const u = clamp((sgn * x - (L / 2 - nose)) / nose); if (u > 0) { z *= lerp(1, taper, u * u); if (y > 0) y -= drop * u * u * (y / (H / 2)); } }
    p.setXYZ(i, x, y, z); }
  geo.computeVertexNormals(); return geo;
}
const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const cylX = (r, len, m, x, y, z, p, seg = 16) => { const o = cyl(r, r, len, m, x, y, z, p, seg); o.rotation.z = Math.PI / 2; return o; };   // axis along x
const cylZ = (r, len, m, x, y, z, p, seg = 16) => { const o = cyl(r, r, len, m, x, y, z, p, seg); o.rotation.x = Math.PI / 2; return o; };   // axis along z
function groundPlane(g, w, d, color, y = 0) { const o = add(new THREE.PlaneGeometry(w, d), mat(color, 0.95), 0, y, 0, g, false); o.rotation.x = -Math.PI / 2; return o; }
function wheel(g, x, y, z, r = 0.45, w = 0.16) { cylZ(r, w, mc('#2a2824', 0.5, 0.6), x, y, z, g, 24); cylZ(r * 0.5, w + 0.03, mc('#b8bcc4', 0.3, 0.8), x, y, z, g, 14); cylZ(r * 1.04, 0.03, mc('#3a3834', 0.5, 0.7), x, y, z + (z > 0 ? -w / 2 : w / 2), g, 24); }

/* ---------- people: round white heads, small bodies. kind: man, woman, kid, khaki (uniform), tt, porter ---------- */
const OUT = {
  man: [['#3a6ab0', '#2a2a40'], ['#c8483a', '#3a3a3a'], ['#4a9a5a', '#2a3a6a'], ['#e0a83a', '#4a3a2a'], ['#7a4a9a', '#2a2a2a'], ['#d8d4c8', '#3a4a6a']],
  woman: [['#d83a7a', '#d83a7a'], ['#2a9a8a', '#2a9a8a'], ['#e0a030', '#e0a030'], ['#8a3ab0', '#8a3ab0']],
};
let hc = 0;
function human(parent, x, y, z, o = {}) {
  const k = o.kind ?? 'man', pose = o.pose ?? 'stand', g = group(x, y, z, parent), id = o.id ?? hc++;
  const [shirtC, pantsC] = o.colors ?? (k === 'khaki' ? ['#b8a878', '#8a7a58'] : k === 'tt' ? ['#f2f2f2', '#17101a'] : k === 'kid' ? ['#e8c030', '#3a6ab0'] : OUT[k === 'woman' ? 'woman' : 'man'][Math.abs(Math.floor(id)) % (k === 'woman' ? 4 : 6)]);
  g.rotation.y = o.yaw ?? 0;
  const body = group(0, 0, 0, g); const sc = k === 'kid' ? 0.68 : 1; body.scale.setScalar(sc);
  const skin = mc('#f4efe6', 0.6), shirt = mc(shirtC, 0.8), pants = mc(pantsC, 0.8), ink = mc('#17101a', 0.6);
  const head = (hy) => { ball(0.17, skin, 0, hy + 0.02, 0, body, true); for (const ex of [-0.045, 0.045]) ball(0.021, ink, ex * 1.3, hy + 0.04, 0.155, body, false);
    if (k === 'man' || k === 'porter') { if (Math.floor(id) % 3 === 0) box(0.1, 0.02, 0.03, ink, 0, hy - 0.04, 0.12, body, 0.005, false); ball(0.135, mc(Math.floor(id) % 2 ? '#2a2420' : '#1a1a1a'), 0, hy + 0.04, -0.015, body, false).scale.set(1, 0.6, 1); }
    if (k === 'woman') { ball(0.14, mc('#1a1414'), 0, hy + 0.03, -0.02, body, false).scale.set(1, 0.7, 1); ball(0.07, mc('#1a1414'), 0, hy - 0.02, -0.14, body, false); }
    if (k === 'khaki' || k === 'tt') { box(0.3, 0.07, 0.3, mc(k === 'tt' ? '#17101a' : '#c8b888'), 0, hy + 0.12, 0, body, 0.02, false); }
    if (k === 'kid') ball(0.135, mc('#1a1414'), 0, hy + 0.045, -0.01, body, false).scale.set(1, 0.55, 1);
  };
  if (pose === 'stand' || pose === 'lie') {
    if (k === 'woman' && pose !== 'lie') { const sk = cyl(0.12, 0.32, 0.85, shirt, 0, 0.45, 0, body, 14); }
    else for (const lx of [-0.08, 0.08]) cyl(0.065, 0.065, 0.82, pants, lx, 0.41, 0, body, 8);
    box(0.36, 0.55, 0.21, shirt, 0, 1.07, 0, body, 0.06);
    for (const ax of [-1, 1]) { const a = cyl(0.045, 0.04, 0.5, shirt, ax * 0.22, 1.1, 0, body, 8); a.rotation.z = -ax * 0.12; ball(0.045, skin, ax * 0.25, 0.84, 0, body, false); }
    head(1.5);
    if (o.arm) { const a = cyl(0.045, 0.04, 0.5, shirt, 0.2, 1.38, 0.1, body, 8); a.rotation.x = -1.4; a.rotation.z = -0.1; }
  } else {   // sit
    const sy = o.seatY ?? 0.45;
    for (const lx of [-0.08, 0.08]) { cylZ(0.065, 0.4, pants, lx, sy + 0.07, 0.2, body, 8).rotation.set(Math.PI / 2, 0, 0); cyl(0.06, 0.06, 0.46, pants, lx, sy - 0.2, 0.4, body, 8); }
    box(0.36, 0.52, 0.2, shirt, 0, sy + 0.4, 0, body, 0.06);
    for (const ax of [-1, 1]) { const a = cyl(0.045, 0.04, 0.44, shirt, ax * 0.22, sy + 0.4, 0.12, body, 8); a.rotation.x = -0.9; }
    head(sy + 0.88);
  }
  if (o.item === 'phone') { box(0.06, 0.1, 0.01, emis('#9ad8ff'), 0.04, (pose === 'sit' ? (o.seatY ?? 0.45) + 0.55 : 1.15), 0.28, body, 0.005, false); }
  if (o.item === 'cup') cyl(0.04, 0.03, 0.08, mc('#c8a070'), 0.12, pose === 'sit' ? (o.seatY ?? 0.45) + 0.45 : 1.15, 0.26, body, 8);
  if (o.item === 'bag') box(0.3, 0.26, 0.14, mc('#8a4a2a'), 0.0, 0.14, 0.26, g, 0.04);
  if (o.item === 'satchel') box(0.3, 0.24, 0.12, mc('#5a3a1a'), 0.2, 0.85, 0.12, body, 0.04);
  if (pose === 'lie') { g.rotation.x = -Math.PI / 2; g.position.y += 0.0; }
  return g;
}
