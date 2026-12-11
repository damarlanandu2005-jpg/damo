// A canyon railway town, built by code. Street runs along x. Buildings face +z, the railway runs in front of them at z = 3.2.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
let seed = 23; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y, o = 5) => { let s = 0, a = 0.5; for (let k = 0; k < o; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };

export const scene = new THREE.Scene();
export const X = {shack: -17, rich: -8.5, bank: 0, jail: 9};

/* ---------- three painted skies: evening, night, morning ---------- */
function makeSky(stops, cloudDark, cloudLit, cover, stars, moon) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w) * Math.PI * 2; let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (y > 0.015 && cover) { const dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az), s = 1 / (y + 0.16);
        const d = fbm(dx * s * 1.6 + 3.1, dz * s * 3.1 + 7.7), cv = clamp((d - 0.5) * 3.8) * clamp((y - 0.015) * 14) * cover;
        const lit = clamp((fbm(dx * s * 1.6 + 2.98, dz * s * 3.1 + 7.58) - d) * 7 + 0.55); col = col.map((v, n) => lerp(v, lerp(cloudDark[n], cloudLit[n], lit), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < stars; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + rnd() * 0.6})`; x.fillRect(rnd() * w, rnd() * h * 0.46, 1 + rnd(), 1 + rnd()); }
  if (moon) { const mx = w * 0.72, my = h * 0.37; const g = x.createRadialGradient(mx, my, 6, mx, my, 50); g.addColorStop(0, 'rgba(220,235,255,.7)'); g.addColorStop(1, 'rgba(220,235,255,0)'); x.fillStyle = g; x.fillRect(mx - 50, my - 50, 100, 100); x.fillStyle = '#f4f6ff'; x.beginPath(); x.arc(mx, my, 13, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const SKY = {
  eve: makeSky([[-1, [180, 90, 80]], [0, [255, 190, 130]], [0.08, [246, 190, 180]], [0.22, [130, 165, 230]], [0.5, [62, 112, 205]], [1, [34, 66, 160]]], [170, 110, 160], [255, 222, 196], 0.95, 0, false),
  night: makeSky([[-1, [10, 10, 34]], [0, [62, 66, 130]], [0.15, [34, 40, 100]], [0.5, [14, 20, 62]], [1, [6, 8, 34]]], [30, 34, 74], [90, 100, 160], 0.5, 900, true),
  morn: makeSky([[-1, [190, 130, 100]], [0, [250, 214, 180]], [0.08, [214, 226, 240]], [0.24, [120, 188, 244]], [0.55, [52, 134, 226]], [1, [26, 88, 190]]], [176, 186, 220], [255, 255, 255], 0.9, 0, false),
};
scene.fog = new THREE.FogExp2('#f0b494', 0.011);

export const mat = (color, rough = 0.85, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
export const add = (g, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
export const box = (w, h, d, m, x, y, z, p = scene, r = 0.02, cast = true) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p, cast);
export const cyl = (r1, r2, h, m, x, y, z, p = scene, s = 20) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
export const group = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };

/* ---------- layered canyon rock with fine strata ---------- */
const BANDS = ['#a03a28', '#c8502a', '#e47c34', '#b8402e', '#f2a04c', '#94303a', '#d8662c', '#f4b86e', '#c0503c'].map((c) => new THREE.Color(c));
const strata = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#e8e0e0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.strokeStyle = rnd() < 0.5 ? `rgba(90,30,40,${0.08 + rnd() * 0.3})` : `rgba(255,255,255,${0.2 + rnd() * 0.5})`; x.lineWidth = 0.6 + rnd() * rnd() * 7; const y = rnd() * h; x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= w; px += 16) x.lineTo(px, y + Math.sin(px * 0.049 + i) * 2.4 + (rnd() - 0.5) * 3); x.stroke(); } for (let i = 0; i < 90; i++) { x.strokeStyle = 'rgba(80,20,30,.22)'; x.lineWidth = 1 + rnd() * 2; const px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 8, py + 10 + rnd() * 40); x.stroke(); } }, [1, 1]);
const rockMat = new THREE.MeshStandardMaterial({vertexColors: true, map: strata, roughness: 0.92, side: THREE.DoubleSide});
function rockWall(x0, x1, z, height, depth, seedK, cast = false) {
  const len = x1 - x0, g = new THREE.PlaneGeometry(len, height, Math.round(len * 2.2), 60), p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + (x0 + x1) / 2, v = p.getY(i) + height / 2;
    const ledge = Math.floor(v * 0.7 + fbm(u * 0.08, seedK) * 1.6);
    const bump = fbm(u * 0.16 + seedK, v * 0.07) * depth + fbm(u * 0.7, v * 0.5 + seedK) * 0.7 - ledge * 0.3 + Math.abs(Math.sin(u * 0.9 + fbm(u * 0.3, seedK) * 6)) * 0.45;
    const top = v > height - 0.01 ? (fbm(u * 0.09 + seedK, 3) - 0.5) * height * 0.4 : 0;
    p.setXYZ(i, u, v + top - 0.3, z + bump);
    const c = BANDS[(((Math.floor(v * 1.15 + fbm(u * 0.11 + seedK, v * 0.2) * 2.6)) % 9) + 9) % 9], k = 0.92 + hash(i, seedK) * 0.14; col.set([c.r * k, c.g * k, c.b * k], i * 3);
    uv.setXY(i, u / 7, v / 9); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = add(g, rockMat, 0, 0, 0, scene, cast); return m;
}
rockWall(-55, 45, -13, 15, 4.5, 2.1);
rockWall(-80, -34, -9, 20, 6, 7.3);
rockWall(28, 80, -9, 18, 6, 4.8);
rockWall(-90, 90, -34, 30, 8, 9.9);

/* ---------- ground, pebbles, railway ---------- */
const sand = canvasTex(512, 512, (x) => { x.fillStyle = '#d9854a'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { x.fillStyle = ['rgba(120,45,30,.22)', 'rgba(255,205,145,.26)', 'rgba(150,70,60,.2)'][i % 3]; x.beginPath(); x.arc(rnd() * 512, rnd() * 512, rnd() * rnd() * 5, 0, 7); x.fill(); } }, [50, 22]);
const ground = add(new THREE.PlaneGeometry(200, 80), mat('#fff', 1, 0, {map: sand}), 0, 0, 0, scene, false); ground.rotation.x = -Math.PI / 2;
const dummy = new THREE.Object3D(), C3 = new THREE.Color();
function scatter(geo, material, n, place, colors, cast = false) {
  const im = new THREE.InstancedMesh(geo, material, n); im.receiveShadow = true; im.castShadow = cast;
  for (let i = 0; i < n; i++) { const [x, y, z, s, sy = s] = place(i); dummy.position.set(x, y, z); dummy.rotation.set(rnd() * 0.5, rnd() * 6, rnd() * 0.5); dummy.scale.set(s * (0.8 + rnd() * 0.5), sy, s * (0.8 + rnd() * 0.5)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); if (colors) im.setColorAt(i, C3.set(colors[Math.floor(rnd() * colors.length)])); }
  scene.add(im); return im;
}
// round river pebbles for the rail bed
scatter(new THREE.SphereGeometry(1, 7, 5), mat('#fff', 0.7), 9000, () => { const s = 0.025 + rnd() * 0.035; return [-34 + rnd() * 68, 0.02 + rnd() * 0.025, 3.2 + (rnd() - 0.5) * 1.45, s, s * 0.65]; }, ['#c9a99c', '#a8756a', '#e6cbb0', '#7e5d66', '#c8805c', '#b9aab4', '#f0dcc0']);
scatter(new THREE.SphereGeometry(1, 6, 4), mat('#fff', 0.9), 1100, () => { const s = 0.02 + rnd() * rnd() * 0.14; return [-34 + rnd() * 68, s * 0.2, rnd() < 0.7 ? -3 + rnd() * 5.1 : 4.3 + rnd() * 5, s, s * 0.6]; }, ['#c4552e', '#a8402a', '#e08a45', '#8a3624', '#f0b878']);
const woodTex = canvasTex(256, 256, (x) => { x.fillStyle = '#c9b8b0'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 170; i++) { x.strokeStyle = rnd() < 0.6 ? 'rgba(60,30,30,.22)' : 'rgba(255,255,255,.3)'; x.lineWidth = 0.5 + rnd() * 3; const y = rnd() * 256; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(80, y + rnd() * 8 - 4, 170, y + rnd() * 8 - 4, 256, y); x.stroke(); } }, [1, 1]);
export const wood = (c, r = 0.8) => mat(c, r, 0, {map: woodTex});
const tie = new RoundedBoxGeometry(0.2, 0.07, 1.35, 2, 0.015), tieM = wood('#8a5a44');
for (let x = -34; x < 34; x += 0.46) add(tie, tieM, x + (rnd() - 0.5) * 0.04, 0.07, 3.2, scene, false).rotation.y = (rnd() - 0.5) * 0.05;
const steel = mat('#d6d0e0', 0.22, 0.92), rust = mat('#8a4e3e', 0.5, 0.7);
for (const z of [2.74, 3.66]) { box(70, 0.028, 0.075, steel, 0, 0.2, z, scene, 0.008, false); box(70, 0.08, 0.03, rust, 0, 0.15, z, scene, 0.004, false); }

/* ---------- plants and telegraph poles ---------- */
const green = mat('#3f8a5a', 0.75);
export function cactus(x, z, h) { add(new THREE.CapsuleGeometry(0.15, h, 6, 12), green, x, h / 2, z);
  for (const s of [-1, 1]) { const y = h * (s > 0 ? 0.6 : 0.42), a = add(new THREE.CapsuleGeometry(0.095, 0.26, 4, 10), green, x + s * 0.26, y, z); a.rotation.z = Math.PI / 2; add(new THREE.CapsuleGeometry(0.095, h * 0.26, 4, 10), green, x + s * 0.42, y + h * 0.17, z); } }
for (const [x, z, h] of [[-27, -2, 1.7], [-22, -5, 2.2], [-13, -5.5, 1.6], [-4.8, -4.6, 2.0], [4.9, -5, 1.4], [13.5, -3, 2.1], [18, -5, 1.5], [24, -1.5, 2.4], [-30, 7, 1.5], [22, 7, 1.7]]) cactus(x, z, h);
scatter(new THREE.ConeGeometry(0.5, 1, 5), mat('#c0a040', 0.95), 700, () => [-34 + rnd() * 68, 0.05, rnd() < 0.6 ? -4.6 + rnd() * 3 : 4.4 + rnd() * 4, 0.035 + rnd() * 0.04, 0.13 + rnd() * 0.17]);
const poleM = wood('#7a4a36');
for (let x = -30; x <= 32; x += 7.5) { cyl(0.07, 0.09, 5.4, poleM, x + 2.2, 2.7, -6.2); box(0.9, 0.08, 0.08, poleM, x + 2.2, 5.15, -6.2); }

/* ---------- signs ---------- */
export function sign(text, w, h, x, y, z, bg = '#f4dca8', fg = '#5a2418', p = scene) {
  const t = canvasTex(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 12; c.strokeRect(12, 12, W - 24, H - 24); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const rows = text.split('\n'); let s = H * 0.66 / rows.length; c.font = `bold ${s}px Georgia, serif`; const widest = Math.max(...rows.map((r) => c.measureText(r).width)); if (widest > W * 0.84) { s *= W * 0.84 / widest; c.font = `bold ${s}px Georgia, serif`; } rows.forEach((r, i) => c.fillText(r, W / 2, H / 2 + (i - (rows.length - 1) / 2) * s * 1.12)); });
  const m = mat('#fff', 0.8, 0, {map: t}), side = mat(fg, 0.8);
  return add(new THREE.BoxGeometry(w, h, 0.05), [side, side, side, side, m, side], x, y, z, p);
}

/* ---------- buildings ---------- */
export const lights = [];                              // lanterns that glow at night
const glow = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,245,200,1)'); g.addColorStop(0.35, 'rgba(255,185,90,.35)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const glowSprite = (x, y, z, s, p = scene) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false})); o.position.set(x, y, z); o.scale.setScalar(s); p.add(o); return o; };
export function lantern(x, y, z) { box(0.13, 0.19, 0.13, mat('#ffd98a', 0.4, 0, {emissive: '#ffb347', emissiveIntensity: 1.6}), x, y, z); box(0.18, 0.04, 0.18, mat('#2a1a20', 0.5, 0.6), x, y + 0.12, z); box(0.15, 0.03, 0.15, mat('#2a1a20', 0.5, 0.6), x, y - 0.11, z); const s = glowSprite(x, y, z + 0.08, 1.1); lights.push(s); }
const glass = mat('#9fd8ee', 0.08, 0.6);
function windowAt(x, y, z, w = 0.65, h = 0.75, trim = '#f4e0b8') { const t = mat(trim, 0.7); box(w + 0.13, h + 0.13, 0.07, t, x, y, z); const g = box(w, h, 0.04, glass, x, y, z + 0.03); box(0.045, h, 0.03, t, x, y, z + 0.065); box(w, 0.045, 0.03, t, x, y, z + 0.065); box(w + 0.26, 0.07, 0.16, t, x, y - h / 2 - 0.09, z + 0.03); return g; }
function planks(x0, x1, y0, y1, z, color) { const m = wood(color); for (let x = x0; x < x1 - 0.01; x += 0.3) box(Math.min(0.292, x1 - x), y1 - y0, 0.14, m, x + Math.min(0.292, x1 - x) / 2, (y0 + y1) / 2, z + (rnd() - 0.5) * 0.015, scene, 0.02); }
function porch(x, w, color, roofColor, depth = 1.3) {
  const m = wood('#a86a44'); box(w, 0.18, depth, m, x, 0.09, -2.5 + depth / 2); const pm = wood(color);
  for (const s of [-1, 1]) box(0.14, 2.35, 0.14, pm, x + s * (w / 2 - 0.12), 1.27, -2.5 + depth - 0.12);
  const r = box(w + 0.25, 0.09, depth + 0.35, wood(roofColor), x, 2.52, -2.5 + depth / 2 + 0.02); r.rotation.x = 0.09;
}
/* bank: open doorway in the middle with a dark room behind it */
export const bankDoors = [];
{ const x = X.bank;
  planks(x - 2.3, x - 0.85, 0, 3.4, -2.55, '#e8b04a'); planks(x + 0.85, x + 2.3, 0, 3.4, -2.55, '#e8b04a'); planks(x - 0.85, x + 0.85, 2.15, 3.4, -2.55, '#e8b04a');
  box(1.7, 2.15, 0.1, mat('#3a1c26', 0.9), x, 1.07, -3.55); for (const s of [-1, 1]) box(0.1, 2.15, 1.0, mat('#4a2430', 0.9), x + s * 0.9, 1.07, -3.05); box(1.7, 0.1, 1.0, mat('#4a2430'), x, 2.2, -3.05);
  for (const s of [-1, 1]) { const hinge = group(x + s * 0.84, 0, -2.45); const d = box(0.82, 1.95, 0.09, wood('#8a3a2a', 0.6), -s * 0.41, 1.16, 0, hinge); for (const y of [0.55, 1.75]) box(0.7, 0.07, 0.03, mat('#e5b13a', 0.3, 0.9), -s * 0.41, y, 0.06, hinge); add(new THREE.SphereGeometry(0.045, 12, 8), mat('#ffd24a', 0.2, 1), -s * 0.72, 1.12, 0.09, hinge); bankDoors.push({hinge, s, d}); }
  for (const s of [-1, 1]) { windowAt(x + s * 1.55, 1.35, -2.45); box(0.17, 2.2, 0.12, wood('#8a3a2a'), x + s * 0.93, 1.2, -2.43); }
  box(4.9, 0.18, 0.34, wood('#8a3a2a'), x, 3.45, -2.5); box(2.9, 0.95, 0.16, wood('#e8b04a'), x, 3.98, -2.55); box(3.1, 0.13, 0.28, wood('#8a3a2a'), x, 4.5, -2.52);
  sign('BANK', 2.1, 0.7, x, 3.97, -2.43, '#8a2a22', '#ffd98a');
  porch(x, 4.4, '#8a3a2a', '#2f7a78'); lantern(x - 1.18, 1.78, -2.35); lantern(x + 1.18, 1.78, -2.35); }
/* honey barrel by the bank door, in plain view all along */
export const barrel = group(X.bank + 1.62, 0.18, -1.62);
{ const prof = [[0, 0], [0.27, 0], [0.32, 0.12], [0.345, 0.34], [0.32, 0.56], [0.27, 0.68]].map(([r, y]) => new THREE.Vector2(r, y)); add(new THREE.LatheGeometry(prof, 26), wood('#b06a38', 0.55), 0, 0, 0, barrel);
  for (const [y, r] of [[0.1, 0.318], [0.57, 0.322]]) { const t = add(new THREE.TorusGeometry(r, 0.018, 6, 32), mat('#4a3038', 0.35, 0.8), 0, y, 0, barrel); t.rotation.x = Math.PI / 2; }
  sign('HONEY', 0.46, 0.17, 0, 0.35, 0.35, '#ffd24a', '#5a2d10', barrel); }
export const barrelLid = group(X.bank + 1.62, 0.87, -1.62); cyl(0.285, 0.285, 0.045, wood('#c98046', 0.5), 0, 0, 0, barrelLid, 26); add(new THREE.SphereGeometry(0.04, 10, 8), mat('#4a3038', 0.4, 0.7), 0, 0.05, 0, barrelLid);
export const gold = group(X.bank + 1.62, 0.18, -1.62); gold.visible = false;
{ const g = mat('#ffcb30', 0.18, 0.95, {emissive: '#a86a00', emissiveIntensity: 0.55}); cyl(0.255, 0.255, 0.05, mat('#e0920a', 0.12, 0.3), 0, 0.6, 0, gold, 26); for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.22, c = cyl(0.045, 0.045, 0.014, g, Math.cos(a) * r, 0.63 + (0.22 - r) * 0.55 * rnd(), Math.sin(a) * r, gold, 14); c.rotation.set((rnd() - 0.5) * 1.1, 0, (rnd() - 0.5) * 1.1); } }
/* jail: sheriff office with an open barred cell facing the street */
export const jailDoor = group(X.jail - 0.7, 0, -1.55);
{ const x = X.jail;
  planks(x - 2.1, x + 2.1, 0, 2.9, -3.55, '#7a8fc0'); for (const s of [-1, 1]) planks(x + s * 1.75 - 0.35, x + s * 1.75 + 0.35, 0, 2.9, -1.62, '#8aa0d0');
  box(4.3, 0.16, 2.3, wood('#a86a44'), x, 0.08, -2.5); box(4.5, 0.16, 2.35, wood('#4a5a8a'), x, 2.97, -2.55); box(2.4, 0.7, 0.14, wood('#8aa0d0'), x, 3.4, -1.55); sign('JAIL', 1.5, 0.52, x, 3.4, -1.45, '#22304f', '#ffd98a');
  const iron = mat('#3a3448', 0.3, 0.85);
  for (let i = 0; i <= 6; i++) { const bx = x - 1.4 + i * (2.8 / 6); if (bx < x - 0.72 || bx > x + 0.72) { cyl(0.032, 0.032, 2.75, iron, bx, 1.52, -1.55); } }
  for (let i = 0; i <= 6; i++) cyl(0.032, 0.032, 2.0, iron, i * (1.4 / 6), 1.18, 0, jailDoor, 10);
  for (const y of [0.2, 1.2, 2.18]) box(1.45, 0.07, 0.07, iron, 0.7, y, 0, jailDoor);
  box(2.85, 0.08, 0.09, iron, x, 2.45, -1.55); lantern(x - 1.75, 1.9, -1.45); }
/* rich man's house */
{ const x = X.rich;
  planks(x - 1.8, x + 1.8, 0, 3.2, -2.9, '#b87ac8'); box(3.9, 0.18, 0.34, wood('#f4e0b8'), x, 3.25, -2.85); for (const s of [-1, 1]) windowAt(x + s * 1.05, 1.5, -2.8, 0.62, 0.85);
  box(0.85, 1.75, 0.1, wood('#f4e0b8', 0.6), x, 1.05, -2.78); add(new THREE.SphereGeometry(0.05, 10, 8), mat('#ffd24a', 0.2, 1), x + 0.28, 1.0, -2.7);
  for (const s of [-1, 1]) windowAt(x + s * 0.9, 2.72, -2.8, 0.5, 0.45);
  porch(x, 3.6, '#f4e0b8', '#7a3fa8'); sign('NO. 1', 0.55, 0.22, x, 2.18, -2.74); lantern(x + 0.68, 1.75, -2.65); }
/* the cleaner's little shack, front open so we can see him in bed */
{ const x = X.shack;
  planks(x - 1.7, x + 1.7, 0, 2.5, -2.9, '#c07a4a'); for (const s of [-1, 1]) box(0.14, 2.5, 1.9, wood('#a8603a'), x + s * 1.7, 1.25, -1.95);
  const r = box(3.9, 0.13, 2.4, wood('#6a3a4a'), x, 2.58, -1.85); r.rotation.x = 0.06; box(3.4, 0.1, 1.9, wood('#8a5636'), x, 0.05, -1.95);
  windowAt(x + 0.85, 1.6, -2.8, 0.7, 0.6, '#e8c89a'); lantern(x - 1.2, 1.7, -2.7);
  box(1.95, 0.22, 0.85, wood('#7a4a2e'), x - 0.15, 0.3, -2.1); box(1.85, 0.16, 0.8, mat('#f4ead8'), x - 0.15, 0.47, -2.1); box(0.14, 0.9, 0.9, wood('#7a4a2e'), x - 1.15, 0.55, -2.1); box(0.45, 0.14, 0.6, mat('#ffffff'), x - 0.82, 0.62, -2.1, scene, 0.07);
  cyl(0.09, 0.11, 0.2, mat('#ffcf3a', 0.1, 0.2), x + 1.2, 0.2, -1.4); sign('HOME\nSWEET HOME', 0.65, 0.4, x - 0.35, 1.7, -2.8); }
/* wanted poster on a post */
box(0.1, 1.7, 0.1, poleM, -3.3, 0.85, -0.55); sign('WANTED\nTHE CROW\nGANG', 0.9, 1.05, -3.3, 1.55, -0.45, '#f4dca8', '#3a1c14');
/* a few barrels and crates for depth */
for (const [x, z, s] of [[-2.6, -2.0, 0.42], [-2.2, -2.15, 0.3], [4.2, -2.4, 0.5], [-11, -2.0, 0.45], [13.2, -2.2, 0.55], [-21, -1.8, 0.4]]) { box(s, s, s, wood('#b8804a'), x, s / 2, z); box(s * 1.04, 0.04, s * 1.04, wood('#7a4a2e'), x, s * 0.8, z); }
export const town = true;

/* ---------- light for the time of day ---------- */
export const hemi = new THREE.HemisphereLight('#9cc4ff', '#c4663a', 1.1); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffd2a0', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 50}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; scene.add(sun, sun.target);
export const TIMES = {
  eve: {sky: 'eve', fog: '#eab09c', hemiS: '#9cb4ff', hemiG: '#c4663a', hemi: 1.65, sun: '#ffc48a', sunI: 3.6, dir: [-0.5, 0.36, 0.78], lamp: 0.45, tint: '#ffe6d2'},
  night: {sky: 'night', fog: '#232a5c', hemiS: '#8ea0ff', hemiG: '#7a4a80', hemi: 2.2, sun: '#a8c0ff', sunI: 2.3, dir: [0.35, 0.45, 0.8], lamp: 1, tint: '#c4ccf4'},
  morn: {sky: 'morn', fog: '#e8c4ae', hemiS: '#b0d4ff', hemiG: '#c4703a', hemi: 1.5, sun: '#fff0d4', sunI: 3.4, dir: [0.45, 0.42, 0.78], lamp: 0.1, tint: '#fff8f0'},
};
