// Pieces of the station building (our own Indo-Saracenic design): domes, minarets, arches, parapet, clock, name board.
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
export const C = {lime: '#f2e2bd', lime2: '#e6cf9f', brick: '#b0503c', dome: '#e9e4d6', gold: '#e0aa3a', wood: '#6b3f22', teal: '#2f6e58', glass: '#31506a'};
const lathe = (pts, m, p, y = 0, seg = 40) => add(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), m, 0, y, 0, p);
// gold finial: stacked pot, disc, spike and crescent
export function finial(p, y, s = 1) { const g = group(0, y, 0, p), au = mat(C.gold, 0.28, 0.85); lathe([[0.16, 0], [0.2, 0.05], [0.09, 0.12], [0.05, 0.18], [0.13, 0.26], [0.15, 0.32], [0.06, 0.4], [0.03, 0.46], [0.09, 0.52], [0.03, 0.58], [0.018, 0.82], [0, 0.84]], au, g, 0, 20); const cr = add(new THREE.TorusGeometry(0.1, 0.022, 8, 24, Math.PI * 1.55), au, 0, 0.93, 0, g); cr.rotation.z = Math.PI * 0.72; g.scale.setScalar(s); return g; }
// onion dome of radius r: drum with little arched windows, petal collar, ribbed bulb, finial
export function dome(r = 3, {drum = 1.1, ribs = 16} = {}) {
  const g = group(), wall = mat(C.lime, 0.9), trim = mat(C.brick, 0.8), shell = mat(C.dome, 0.45, 0.05), rib = mat('#d8d0bc', 0.5);
  cyl(r * 0.92, r * 0.94, drum * r * 0.5, wall, 0, drum * r * 0.25, 0, g, 40);
  const H = drum * r * 0.5;
  for (let i = 0; i < ribs; i++) { const a = i / ribs * Math.PI * 2, n = group(Math.sin(a) * r * 0.925, H * 0.46, Math.cos(a) * r * 0.925, g); n.rotation.y = a; const w = r * 0.14, h = H * 0.5;
    box(w, h, 0.06 * r, mat(C.glass, 0.3, 0.2), 0, -h * 0.08, 0, n); const top = add(new THREE.CircleGeometry(w / 2, 16, 0, Math.PI), mat(C.glass, 0.3, 0.2), 0, h * 0.42, 0.031 * r, n, false);
    const arch = add(new THREE.TorusGeometry(w / 2, r * 0.018, 8, 16, Math.PI), trim, 0, h * 0.42, 0.03 * r, n); for (const s of [-1, 1]) box(r * 0.036, h, r * 0.05, trim, s * w / 2, -h * 0.08, 0.02 * r, n); box(w * 1.35, r * 0.04, r * 0.08, trim, 0, -h * 0.6, 0.02 * r, n); }
  for (const [y, rr2, t] of [[0.04, 0.97, 0.05], [H - 0.02 * r, 0.96, 0.045], [H + 0.06 * r, 0.99, 0.035]]) { const t1 = add(new THREE.TorusGeometry(r * rr2, r * t, 10, 64), trim, 0, y, 0, g); t1.rotation.x = Math.PI / 2; }
  // lotus petals around the foot of the bulb
  for (let i = 0; i < ribs * 2; i++) { const a = i / (ribs * 2) * Math.PI * 2, pt = add(new THREE.ConeGeometry(r * 0.095, r * 0.26, 8), shell, Math.sin(a) * r * 0.92, H + r * 0.2, Math.cos(a) * r * 0.92, g); pt.scale.z = 0.35; pt.rotation.y = a; }
  const prof = [[0.88, 0], [0.99, 0.14], [1.04, 0.34], [1.02, 0.54], [0.92, 0.76], [0.74, 0.96], [0.52, 1.12], [0.3, 1.25], [0.14, 1.36], [0.06, 1.46], [0, 1.48]];
  const y0 = H + r * 0.06; lathe(prof.map(([a, b]) => [a * r, b * r]), shell, g, y0, 64);
  const curve = new THREE.SplineCurve(prof.slice(0, 10).map(([a, b]) => new THREE.Vector2(a * r, b * r))).getPoints(30);
  for (let i = 0; i < ribs; i++) { const a = i / ribs * Math.PI * 2; add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve.map((v) => new THREE.Vector3(Math.sin(a) * v.x * 1.006, y0 + v.y, Math.cos(a) * v.x * 1.006))), 30, r * 0.018, 6), rib, 0, 0, 0, g); }
  finial(g, y0 + 1.45 * r, r * 0.55);
  return g;
}
// pointed arch outline (2D): width w, springing height h; returns a THREE.Shape standing on y=0
export function archShape(w, h, rise = w * 0.62) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.bezierCurveTo(-w / 2, h + rise * 0.55, -w * 0.16, h + rise * 0.72, 0, h + rise); s.bezierCurveTo(w * 0.16, h + rise * 0.72, w / 2, h + rise * 0.55, w / 2, h); s.lineTo(w / 2, 0); s.closePath(); return s; }
export const archTube = (w, h, t, m, p, x = 0, y = 0, z = 0, rise = w * 0.62) => { const pts = archShape(w, h, rise).getPoints(20); const curve = new THREE.CurvePath(); for (let i = 0; i < pts.length - 2; i++) curve.add(new THREE.LineCurve3(new THREE.Vector3(pts[i].x, pts[i].y, 0), new THREE.Vector3(pts[i + 1].x, pts[i + 1].y, 0))); return add(new THREE.TubeGeometry(curve, 160, t, 8), m, x, y, z, p); };
// small open pavilion with its own little dome (chhatri)
export function chhatri(r = 0.7, p, x = 0, y = 0, z = 0) {
  const g = group(x, y, z, p), wall = mat(C.lime, 0.9), trim = mat(C.brick, 0.8);
  cyl(r * 1.05, r * 1.1, r * 0.18, trim, 0, r * 0.09, 0, g, 8);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; cyl(r * 0.07, r * 0.08, r * 1.0, wall, Math.sin(a) * r * 0.86, r * 0.68, Math.cos(a) * r * 0.86, g, 10); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, n = group(Math.sin(a) * r * 0.8, r * 0.95, Math.cos(a) * r * 0.8, g); n.rotation.y = a; archTube(r * 0.56, 0, r * 0.045, trim, n, 0, 0, 0, r * 0.22); }
  cyl(r * 1.0, r * 0.96, r * 0.2, wall, 0, r * 1.26, 0, g, 24); cyl(r * 1.28, r * 1.05, r * 0.1, trim, 0, r * 1.39, 0, g, 24);
  const b = dome(r * 0.82, {drum: 0.25, ribs: 10}); b.position.y = r * 1.42; g.add(b); return g;
}
// minaret: octagonal shaft in three stages, two balconies with railings, chhatri on top
export function minaret(h = 9) {
  const g = group(), wall = mat(C.lime, 0.9), trim = mat(C.brick, 0.8), pale = mat(C.lime2, 0.9);
  box(1.5, 0.5, 1.5, trim, 0, 0.25, 0, g, 0.05); box(1.3, 0.5, 1.3, pale, 0, 0.75, 0, g, 0.05);
  let y = 1.0; const hs = [h * 0.4, h * 0.28, h * 0.18];
  hs.forEach((sh, i) => { const r0 = 0.56 - i * 0.09, r1 = r0 - 0.05;
    cyl(r1, r0, sh, wall, 0, y + sh / 2, 0, g, 8);
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2, rm = (r0 + r1) / 2 * Math.cos(Math.PI / 8), n = group(Math.sin(a) * (rm + 0.005), y + sh * 0.3, Math.cos(a) * (rm + 0.005), g); n.rotation.y = a;
      add(new THREE.ShapeGeometry(archShape(rm * 0.34, sh * 0.34)), mat(C.glass, 0.3, 0.2), 0, 0, 0.012, n, false); archTube(rm * 0.4, sh * 0.34, 0.022, trim, n, 0, 0, 0.012); }
    for (const fy of [0.06, 0.92]) cyl(r0 * 1.06 - (fy > 0.5 ? 0.05 : 0), r0 * 1.06 - (fy > 0.5 ? 0.05 : 0), 0.08, trim, 0, y + sh * fy, 0, g, 8);
    y += sh;
    if (i < 2) { const br = r1 + 0.36; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const c = box(0.1, 0.26, 0.2, trim, Math.sin(a) * (r1 + 0.1), y - 0.1, Math.cos(a) * (r1 + 0.1), g, 0.03); c.rotation.y = a; }
      cyl(br, br - 0.06, 0.12, pale, 0, y + 0.08, 0, g, 16);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; cyl(0.028, 0.028, 0.36, wall, Math.sin(a) * (br - 0.07), y + 0.32, Math.cos(a) * (br - 0.07), g, 8); }
      const rail = add(new THREE.TorusGeometry(br - 0.07, 0.045, 8, 48), trim, 0, y + 0.52, 0, g); rail.rotation.x = Math.PI / 2; y += 0.14; } });
  chhatri(0.52, g, 0, y, 0);
  return g;
}
// A wall slab with real arched holes cut in it. holes = [{x, y, w, h, rise}] (y = sill height)
export function archWall(w, h, t, holes, m, p, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const o of holes) { const pts = archShape(o.w, o.h, o.rise).getPoints(16).map((v) => new THREE.Vector2(v.x + o.x, v.y + o.y + (o.y < 0.01 ? 0.002 : 0))); s.holes.push(new THREE.Path(pts)); }
  return add(new THREE.ExtrudeGeometry(s, {depth: t, bevelEnabled: false, curveSegments: 16}), m, x, y, z - t / 2, p);
}
// one 3 m wide, 4 m high bay with an arched, shuttered window
export function windowBay({W = 3, H = 4, upper = false} = {}) {
  const g = group(), wall = mat(C.lime, 0.92), trim = mat(C.brick, 0.8), pale = mat(C.lime2, 0.9), wood = mat(C.wood, 0.6), green = mat(C.teal, 0.55);
  const ww = 1.4, hh = 1.9, sill = upper ? 0.8 : 1.0, rise = ww * 0.62;
  archWall(W, H, 0.4, [{x: 0, y: sill, w: ww, h: hh, rise}], wall, g);
  add(new THREE.ShapeGeometry(archShape(ww, hh, rise), 16), mat(C.glass, 0.18, 0.35, {side: THREE.DoubleSide}), 0, sill, -0.12, g, false);
  add(new THREE.ShapeGeometry(archShape(ww, hh, rise), 16), new THREE.MeshStandardMaterial({color: '#bcd8ec', emissive: '#a8cce8', emissiveIntensity: 0.55, roughness: 0.4}), 0, sill, -0.135, g, false).rotation.y = Math.PI;
  box(0.07, hh + rise * 0.9, 0.04, wood, 0, sill + (hh + rise * 0.9) / 2, -0.155, g); for (const y of [hh, hh * 0.55, hh * 0.06]) box(ww, 0.06, 0.04, wood, 0, sill + y, -0.155, g); for (const s of [-1, 1]) box(0.04, hh, 0.04, wood, s * ww / 4, sill + hh / 2, -0.155, g);
  // wooden frame, mullion, transom and glazing bars
  archTube(ww - 0.08, hh, 0.05, wood, g, 0, sill, -0.06, rise); box(0.07, hh + rise * 0.9, 0.06, wood, 0, sill + (hh + rise * 0.9) / 2, -0.07, g); box(ww, 0.08, 0.07, wood, 0, sill + hh, -0.07, g); for (const k of [0.34, 0.67]) box(ww, 0.035, 0.04, wood, 0, sill + hh * k, -0.09, g);
  for (const a of [-0.9, -0.45, 0.45, 0.9]) { const b = box(0.03, rise * 0.82, 0.03, wood, Math.sin(a) * rise * 0.38, sill + hh + Math.cos(a) * rise * 0.38, -0.09, g); b.rotation.z = -a; }
  // louvred shutters folded back against the wall
  for (const s of [-1, 1]) { const sh = group(s * (ww / 2 + 0.34), sill, 0.235, g); box(0.62, hh, 0.045, green, 0, hh / 2, 0, sh); for (let i = 0; i < 14; i++) { const l = box(0.48, 0.07, 0.03, mat('#3f8a70', 0.55), 0, 0.14 + i * 0.12, 0.025, sh); l.rotation.x = 0.5; } for (const y of [0.25, hh - 0.25]) box(0.1, 0.05, 0.05, mat('#222428', 0.4, 0.8), -s * 0.28, y, 0.01, sh); }
  // hood moulding, keystone, sill and brackets
  archTube(ww + 0.22, hh, 0.07, trim, g, 0, sill, 0.22, rise + 0.1); box(0.2, 0.3, 0.1, pale, 0, sill + hh + rise + 0.08, 0.24, g, 0.03);
  box(ww + 0.5, 0.13, 0.34, trim, 0, sill - 0.065, 0.27, g, 0.03); for (const dx of [-0.6, 0.6]) { box(0.14, 0.2, 0.2, pale, dx, sill - 0.22, 0.2, g, 0.04); }
  for (const dx of [-W / 2 + 0.17, W / 2 - 0.17]) { box(0.26, H, 0.12, pale, dx, H / 2, 0.24, g, 0.02); box(0.36, 0.16, 0.18, trim, dx, H - 0.08, 0.26, g, 0.02); box(0.36, 0.22, 0.18, trim, dx, 0.11, 0.26, g, 0.02); }
  box(W, 0.16, 0.24, trim, 0, H - 0.08, 0.2, g, 0.02); box(W, 0.24, 0.1, pale, 0, 0.12, 0.23, g, 0.02);
  return g;
}
// tall entrance portal you can walk through
export function portal({W = 7, H = 8.4} = {}) {
  const g = group(), wall = mat(C.lime, 0.92), trim = mat(C.brick, 0.8), pale = mat(C.lime2, 0.9), au = mat(C.gold, 0.3, 0.8);
  const aw = 4, ah = 3.6, rise = 2.5;
  archWall(W, H, 0.9, [{x: 0, y: 0, w: aw, h: ah, rise}], wall, g);
  archTube(aw + 0.14, ah, 0.11, trim, g, 0, 0, 0.47, rise + 0.08); archTube(aw + 0.6, ah, 0.07, pale, g, 0, 0, 0.47, rise + 0.36); archTube(aw + 0.9, ah, 0.09, trim, g, 0, 0, 0.47, rise + 0.52);
  for (const s of [-1, 1]) { for (const dx of [aw / 2 + 0.2]) { cyl(0.16, 0.18, ah, pale, s * dx, ah / 2, 0.52, g, 16); box(0.5, 0.4, 0.5, trim, s * dx, 0.2, 0.52, g, 0.04); box(0.46, 0.26, 0.46, trim, s * dx, ah + 0.05, 0.52, g, 0.05); }
    box(0.5, H, 0.3, pale, s * (W / 2 - 0.25), H / 2, 0.52, g, 0.03);
    const med = group(s * 1.9, ah + rise - 0.05, 0.47, g); add(new THREE.TorusGeometry(0.34, 0.06, 10, 32), trim, 0, 0, 0, med); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ball(0.075, pale, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0, med); } ball(0.09, au, 0, 0, 0.03, med); }
  box(W + 0.2, 0.28, 1.15, trim, 0, H - 0.5, 0, g, 0.03); box(W + 0.4, 0.14, 1.3, pale, 0, H - 0.28, 0, g, 0.03);
  for (let x = -W / 2 + 0.25; x <= W / 2 - 0.2; x += 0.42) box(0.14, 0.24, 0.16, pale, x, H - 0.75, 0.52, g, 0.04);
  return g;
}
// parapet strip with stepped merlons; w metres long
export function parapet(w = 6) {
  const g = group(), wall = mat(C.lime, 0.92), trim = mat(C.brick, 0.8), pale = mat(C.lime2, 0.9);
  box(w, 0.2, 0.55, trim, 0, 0.1, 0, g, 0.03); box(w, 0.5, 0.3, wall, 0, 0.45, 0, g, 0.02); box(w, 0.1, 0.42, pale, 0, 0.74, 0, g, 0.02);
  const n = Math.round(w / 0.6);
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; const sh = new THREE.Shape(); sh.moveTo(-0.2, 0); sh.lineTo(-0.2, 0.18); sh.quadraticCurveTo(-0.2, 0.3, -0.09, 0.32); sh.quadraticCurveTo(-0.11, 0.46, 0, 0.56); sh.quadraticCurveTo(0.11, 0.46, 0.09, 0.32); sh.quadraticCurveTo(0.2, 0.3, 0.2, 0.18); sh.lineTo(0.2, 0); sh.closePath();
    add(new THREE.ExtrudeGeometry(sh, {depth: 0.16, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015}), wall, x, 0.78, -0.08, g); box(0.22, 0.22, 0.31, trim, x, 0.45, 0, g, 0.08); }
  return g;
}
// big station clock; hands move with t (seconds), starting at 8:46
export function clock(r = 0.9) {
  const g = group(), trim = mat(C.brick, 0.8), au = mat(C.gold, 0.3, 0.8), cy = r * 1.2;
  const face = canvasTex(512, 512, (c) => { c.fillStyle = '#fdf8ec'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.strokeStyle = '#17101a'; for (let i = 0; i < 60; i++) { c.lineWidth = i % 5 ? 3 : 10; c.beginPath(); c.moveTo(0, -232); c.lineTo(0, i % 5 ? -216 : -196); c.stroke(); c.rotate(Math.PI / 30); } c.fillStyle = '#17101a'; c.font = '700 54px BT2'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) c.fillText(String(i), Math.sin(i * Math.PI / 6) * 160, -Math.cos(i * Math.PI / 6) * 160); });
  const ring = add(new THREE.TorusGeometry(r, r * 0.11, 14, 64), au, 0, cy, 0.09, g); const body = cyl(r, r, 0.2, trim, 0, cy, 0, g, 64); body.rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(r * 0.96, 64), new THREE.MeshStandardMaterial({map: face, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 0.25, roughness: 0.4}), 0, cy, 0.105, g, false);
  { add(new THREE.TorusGeometry(r * 0.86, r * 0.05, 10, 48), au, 0, cy, -0.11, g); add(new THREE.TorusGeometry(r * 0.4, r * 0.035, 10, 32), au, 0, cy, -0.11, g); for (let i = 0; i < 12; i++) ball(r * 0.035, au, Math.sin(i * Math.PI / 6) * r * 0.64, cy + Math.cos(i * Math.PI / 6) * r * 0.64, -0.105, g); ball(r * 0.1, au, 0, cy, -0.11, g); }
  const hand = (len, w, color, z) => { const piv = group(0, cy, z, g); box(w, len, 0.012, mat(color, 0.4, 0.3), 0, len * 0.4, 0, piv); return piv; };
  const hh = hand(r * 0.55, r * 0.07, '#17101a', 0.125), mm = hand(r * 0.8, r * 0.05, '#17101a', 0.14), ss = hand(r * 0.85, r * 0.018, '#c0282c', 0.155); ball(r * 0.06, au, 0, cy, 0.16, g);
  box(r * 0.5, r * 0.2, 0.3, trim, 0, r * 0.1, 0, g, 0.04);
  g.userData.update = (t) => { const s = 8 * 3600 + 46 * 60 + t; ss.rotation.z = -(Math.floor(s) % 60) / 60 * Math.PI * 2; mm.rotation.z = -(s % 3600) / 3600 * Math.PI * 2; hh.rotation.z = -(s % 43200) / 43200 * Math.PI * 2; };
  g.userData.update(0); return g;
}
