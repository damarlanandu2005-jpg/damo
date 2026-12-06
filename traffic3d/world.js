// Two day-lit cities, a river between them and a wooden bridge made of breakable bays. Built by code, all our own design.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {TAU, clamp, lerp} from './stick.js';
export {THREE};
let seed = 77; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (i, k) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5453; return s - Math.floor(s); };
export const mat = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
export const add = (g, m, x = 0, y = 0, z = 0, p, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p?.add(o); return o; };
export const group = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
const bx = (w, h, d, m, x, y, z, p, cast = true) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p, cast);
const rbx = (w, h, d, m, x, y, z, p, r = 0.05) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p);
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y) => { let s = 0, a = 0.5; for (let k = 0; k < 5; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };

export const GY = 3.0, DY = 3.04, BED = -6, RIVER = 11;     // ground height, deck height, river bed, half width of the river

/* ---------- a bright day sky with soft clouds ---------- */
export function makeSky(gold = false) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  const stops = gold ? [[-1, [230, 150, 110]], [0, [255, 196, 130]], [0.1, [255, 168, 120]], [0.35, [224, 140, 170]], [0.7, [120, 120, 190]], [1, [70, 90, 170]]] : [[-1, [150, 190, 215]], [0, [214, 232, 244]], [0.12, [160, 203, 240]], [0.5, [92, 152, 222]], [1, [52, 108, 200]]];
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w) * TAU; let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (y > 0.03) { const dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az), s = 1 / (y + 0.25), d = fbm(dx * s * 1.7 + 3.1, dz * s * 2.6 + 7.7), cv = clamp((d - 0.5) * 3.2) * clamp((y - 0.03) * 8);
        const lit = clamp((fbm(dx * s * 1.7 + 2.96, dz * s * 2.6 + 7.52) - d) * 6 + 0.55); col = col.map((v, n) => lerp(v, lerp((gold ? [255, 190, 150] : [196, 208, 226])[n], (gold ? [255, 238, 210] : [255, 255, 255])[n], lit), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const dotT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const puffT = canvasTex(256, 256, (c) => { for (let i = 0; i < 60; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 66, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, r = 20 + rnd() * 34, g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
export const sprite = (map, color, p, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map, color, transparent: true, depthWrite: false, opacity: o.opacity ?? 1, fog: o.fog ?? true})); p?.add(s); return s; };

/* ---------- surfaces ---------- */
const grain = (base, dark, light, n, repeat, w = 256, h = 256, horiz = true) => canvasTex(w, h, (c) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.strokeStyle = i % 2 ? dark : light; c.lineWidth = 0.5 + rnd() * 2.2; const y = rnd() * h, x = rnd() * w; c.beginPath(); if (horiz) { c.moveTo(x, y); c.lineTo(x + 30 + rnd() * 120, y + (rnd() - 0.5) * 3); } else { c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 4, y + 30 + rnd() * 100); } c.stroke(); } }, repeat);
const grassT = canvasTex(256, 256, (c) => { c.fillStyle = '#6fae48'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { const v = rnd(); c.fillStyle = v < 0.4 ? '#5c9a3c' : v < 0.75 ? '#82bd55' : '#9acb62'; const x = rnd() * 256, y = rnd() * 256; c.fillRect(x, y, 2 + rnd() * 3, 3 + rnd() * 5); } }, [90, 90]);
const cobbleT = (rep) => canvasTex(256, 256, (c) => { c.fillStyle = '#9a9186'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const ox = (j % 2) * 16, v = 150 + rnd() * 50; c.fillStyle = `rgb(${v},${v - 8},${v - 20})`; c.beginPath(); c.roundRect(i * 32 + ox + 2, j * 32 + 2, 28, 28, 7); c.fill(); } }, rep);
const stoneWallT = canvasTex(256, 256, (c) => { c.fillStyle = '#6e6a66'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const ox = (j % 2) * 32, v = 132 + rnd() * 40; c.fillStyle = `rgb(${v},${v - 6},${v - 14})`; c.fillRect(i * 64 + ox + 2, j * 32 + 2, 60, 28); } }, [60, 3]);
export const woodT = grain('#8a6a46', 'rgba(40,22,10,.45)', 'rgba(255,225,170,.2)', 130, [1, 1], 256, 128, true);
const woodDarkT = grain('#6a4c30', 'rgba(20,10,4,.5)', 'rgba(230,190,140,.15)', 110, [1, 1], 256, 128, true);
const postT = grain('#6e5236', 'rgba(20,10,4,.5)', 'rgba(230,190,140,.15)', 90, [1, 1], 64, 256, false);

/* =============================== TRAFFIC TOWN =============================== */
export {bx, rbx};
const gableGeo = (w, d, h) => { const g = new THREE.BufferGeometry(), hw = w / 2, hd = d / 2, v = [-hw, 0, -hd, hw, 0, -hd, 0, h, -hd, -hw, 0, hd, hw, 0, hd, 0, h, hd]; g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex([0, 2, 1, 3, 4, 5, 0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 0, 3, 5, 0, 5, 2]); g.computeVertexNormals(); return g; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 12) => add(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, p);
const ROADW = 10;
export const ROAD = {w: ROADW, half: ROADW / 2};
const asphaltT = canvasTex(256, 256, (c) => { c.fillStyle = '#4a4d55'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { const v = 60 + rnd() * 40; c.fillStyle = `rgb(${v},${v + 2},${v + 8})`; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [14, 14]);
const tileT = canvasTex(128, 128, (c) => { c.fillStyle = '#a9a8a6'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#8c8b89'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 128); c.moveTo(0, i * 32); c.lineTo(128, i * 32); c.stroke(); } for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(0,0,0,${rnd() * 0.05})`; c.fillRect(rnd() * 128, rnd() * 128, 30, 30); } }, [30, 30]);
const redLaneT = canvasTex(128, 128, (c) => { c.fillStyle = '#c4473c'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${rnd() * 0.06})`; c.fillRect(rnd() * 128, rnd() * 128, 2, 2); } }, [1, 20]);
const brickPlazaT = canvasTex(256, 256, (c) => { c.fillStyle = '#b9694a'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const v = rnd(); c.fillStyle = v < 0.3 ? '#a85a3e' : v < 0.7 ? '#c47450' : '#b46646'; const ox = (j % 2) * 16; c.fillRect(i * 32 + ox + 1, j * 16 + 1, 30, 14); } }, [16, 16]);
const BRICKS = ['#b5523a', '#a8452e', '#c0653f', '#9a4a36', '#b86a48'];
const brickCache = {};
function brickWallT(color, nx, ny, trimC) {
  const key = color + nx + ny; if (brickCache[key]) return brickCache[key];
  const t = canvasTex(128, 128, (c) => { c.fillStyle = color; c.fillRect(0, 0, 128, 128); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '255,220,190' : '40,10,5'},${0.05 + rnd() * 0.1})`; c.fillRect(i * 16 + (j % 2) * 8, j * 8, 14, 6); }
    c.fillStyle = trimC; c.fillRect(0, 118, 128, 10); c.fillStyle = '#f4efe4'; c.fillRect(30, 18, 68, 84); c.fillStyle = '#2f4864'; c.fillRect(35, 23, 58, 74); c.fillStyle = 'rgba(190,225,255,.5)'; c.fillRect(35, 23, 26, 30); c.fillStyle = '#f4efe4'; c.fillRect(62, 23, 4, 74); c.fillRect(35, 58, 58, 4); c.fillStyle = '#d9d2c3'; c.fillRect(26, 102, 76, 6); });
  t.repeat.set(nx, ny); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (brickCache[key] = t);
}
const TILES = ['#a8452e', '#c0653f', '#4a5a6a', '#7a4a32'];
export function rowHouse(p, x, z, w, floors, face, k = 0, shop = false) {
  const g = group(x, 0, z, p); g.rotation.y = face; const d = 7, fh = 2.7, nx = Math.max(2, Math.round(w / 2.4)), ww = nx * 2.4, hh = floors * fh, col = BRICKS[k % 5];
  const bm = mat('#ffffff', 0.9, 0, {map: brickWallT(col, nx, floors, '#d6cdbd')}), side = mat(col, 0.92), trim = mat('#efe8da', 0.7);
  add(new THREE.BoxGeometry(ww, hh, d), [side, side, side, side, bm, side], 0, hh / 2, 0, g);
  for (let i = 0; i < 4; i++) { const sw = ww * (1 - i * 0.24); bx(sw, 0.75, 0.7, mat(col, 0.9), 0, hh + 0.375 + i * 0.75, d / 2 - 0.35, g); bx(sw + 0.12, 0.1, 0.8, trim, 0, hh + 0.75 + i * 0.75, d / 2 - 0.35, g); }
  bx(0.5, 0.3, 0.5, trim, 0, hh + 3.2, d / 2 - 0.35, g);
  const gr = new THREE.Mesh(gableGeo(ww, d - 0.6, 2.6), mat(TILES[k % 4], 0.75)); gr.position.set(0, hh, -0.3); gr.castShadow = gr.receiveShadow = true; g.add(gr);
  bx(0.95, 1.9, 0.12, mat('#35506a', 0.7), (k % 2 ? -1 : 1) * ww * 0.22, 0.95, d / 2 + 0.04, g); bx(1.3, 0.12, 0.5, trim, (k % 2 ? -1 : 1) * ww * 0.22, 0.06, d / 2 + 0.2, g);
  if (shop || k % 3 === 0) { const awn = mat(k % 2 ? '#2d5fa8' : '#c4473c', 0.8); for (let i = 0; i < 6; i++) bx(ww / 6 - 0.02, 0.08, 1.3, i % 2 ? mat('#f4f0e6') : awn, -ww / 2 + ww / 12 + i * ww / 6, 2.35 - 0.1, d / 2 + 0.7, g, false).rotation.x = 0.28; }
  colliders.push([x, z, Math.hypot(ww, d) / 2 + 0.5]); return g;
}
const colliders = [];
export const inCollider = (x, z, m = 0) => colliders.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r + m);
export function townHall(p, x, z) {
  const g = group(x, 0, z, p), brick = mat('#ffffff', 0.9, 0, {map: brickWallT('#a8452e', 8, 3, '#d6cdbd')}), plain = mat('#a8452e', 0.9), navy = mat('#27344f', 0.7), white = mat('#f1ece0', 0.8);
  add(new THREE.BoxGeometry(22, 8.1, 8), [plain, plain, plain, plain, brick, plain], 0, 4.05, 0, g); bx(22.4, 0.3, 8.4, white, 0, 8.2, 0, g);
  const r = new THREE.Mesh(gableGeo(22.4, 8.2, 3.2), navy); r.position.y = 8.3; r.castShadow = true; g.add(r);
  bx(6, 12, 6, mat('#ffffff', 0.9, 0, {map: brickWallT('#a8452e', 2, 4, '#d6cdbd')}), 0, 6, 3, g); bx(6.4, 0.4, 6.4, white, 0, 12.2, 3, g); bx(4.4, 4, 4.4, white, 0, 14.4, 3, g);
  const clock = canvasTex(128, 128, (c) => { c.fillStyle = '#fbf6e8'; c.beginPath(); c.arc(64, 64, 58, 0, TAU); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 6; c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.moveTo(64, 64); c.lineTo(90, 76); c.stroke(); });
  for (const [dx, dz, ry] of [[0, 2.22, 0], [2.22, 0, Math.PI / 2], [-2.22, 0, -Math.PI / 2]]) { const f = add(new THREE.CircleGeometry(1.4, 28), new THREE.MeshBasicMaterial({map: clock}), dx, 14.6, 3 + dz, g, false); f.rotation.y = ry; }
  const cup = add(new THREE.ConeGeometry(3.4, 4.2, 4), mat('#3a8f72', 0.5, 0.2), 0, 18.9, 3, g); cup.rotation.y = Math.PI / 4; cyl(0.06, 0.06, 1.4, mat('#e5b13a', 0.3, 0.8), 0, 21.6, 3, g, 6);
  bx(3.4, 3.4, 0.5, white, 0, 1.7, 4.2, g); bx(1.8, 2.8, 0.2, mat('#35506a'), 0, 1.4, 4.5, g);
  colliders.push([x, z, 14]); return g;
}
export const lampPost = (p, x, z, face = 0) => { const g = group(x, 0, z, p), iron = mat('#2c3036', 0.5, 0.6); g.rotation.y = face; cyl(0.1, 0.15, 4.4, iron, 0, 2.2, 0, g, 8); bx(0.9, 0.08, 0.08, iron, 0.4, 4.4, 0, g); cyl(0.26, 0.34, 0.22, iron, 0.82, 4.4, 0, g, 8); add(new THREE.SphereGeometry(0.25, 10, 8), mat('#fff3c0', 0.2, 0, {emissive: '#ffe69a', emissiveIntensity: 0.4}), 0.82, 4.22, 0, g, false); colliders.push([x, z, 0.5]); return g; };
export const roundTree = (p, x, z, s = 1) => { const g = group(x, 0, z, p); g.scale.setScalar(s); cyl(0.14, 0.22, 2.4, mat('#6a4a30'), 0, 1.2, 0, g, 8); const cols = ['#4f9a3c', '#5fae45', '#74bd52', '#46893a']; const k = rr(x, z); for (const [dx, dy, dz, r] of [[0, 3.5, 0, 1.7], [-1.0, 3.0, 0.3, 1.2], [1.0, 3.1, -0.2, 1.25], [0.2, 4.3, 0.3, 1.1], [-0.3, 3.2, -0.9, 1.1]]) add(new THREE.IcosahedronGeometry(r, 1), mat(cols[Math.floor(k * 9 + dx * 3 + 8) % 4], 0.9), dx, dy, dz, g); colliders.push([x, z, 1.2 * s]); return g; };

/* ---------- vehicles: toy cars; local forward is +z ---------- */
const glassM = () => mat('#26394d', 0.15, 0.4, {envMapIntensity: 1.4});
export function vehicle(p, kind, color, o = {}) {
  const g = group(0, 0, 0, p), inner = group(0, 0, 0, g), paint = mat(color, 0.4, 0.25), dark = mat('#1a1a1e', 0.8), L = {bus: 8.6, truck: 5.4, van: 4.4, estate: 4.2, mini: 4.1}[kind] ?? 3.7, Wd = kind === 'bus' ? 2.2 : 1.7;
  const wheels = [], head = [], tail = [];
  const wheelAt = (x, z, r = 0.34) => { const piv = group(x, r, z, inner), m = add(new THREE.CylinderGeometry(r, r, 0.26, 16), dark, 0, 0, 0, piv); m.rotation.z = Math.PI / 2; const hub = add(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.28, 10), mat('#c9ced6', 0.3, 0.8), 0, 0, 0, piv, false); hub.rotation.z = Math.PI / 2; wheels.push(piv); };
  if (kind === 'bus') {
    rbx(Wd, 1.2, L, paint, 0, 0.95, 0, inner, 0.1); rbx(Wd - 0.04, 1.35, L - 0.1, mat('#f3e8cf', 0.5), 0, 2.2, 0, inner, 0.1);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) bx(0.04, 0.6, 0.78, glassM(), s * (Wd / 2 + 0.01), 2.35, -L / 2 + 0.9 + i * 0.95, inner, false);
    bx(Wd - 0.2, 0.7, 0.04, glassM(), 0, 2.3, L / 2 + 0.02, inner, false); [-3, 2.4].forEach((z) => [-1, 1].forEach((s) => wheelAt(s * (Wd / 2 - 0.1), z, 0.5)));
  } else if (kind === 'truck') {
    rbx(Wd, 1.2, 1.8, paint, 0, 1.05, L / 2 - 0.9, inner); rbx(Wd - 0.1, 0.8, 1.2, paint, 0, 1.95, L / 2 - 0.8, inner); bx(Wd - 0.2, 0.5, 0.04, glassM(), 0, 2.0, L / 2 - 0.19, inner, false);
    bx(Wd, 0.2, L - 1.9, mat('#6a5a4a', 0.8), 0, 0.85, -0.95, inner); for (const s of [-1, 1]) bx(0.08, 0.5, L - 1.9, mat('#8a7a64', 0.8), s * (Wd / 2 - 0.04), 1.2, -0.95, inner); [-L / 2 + 0.8, L / 2 - 1.1].forEach((z) => [-1, 1].forEach((s) => wheelAt(s * (Wd / 2 - 0.1), z, 0.42)));
  } else if (kind === 'van') {
    rbx(Wd, 1.9, L, paint, 0, 1.3, 0, inner, 0.15); bx(Wd - 0.2, 0.55, 0.04, glassM(), 0, 1.75, L / 2 + 0.01, inner, false); bx(Wd + 0.02, 0.28, L - 0.6, mat(o.stripe ?? '#2f9a58', 0.5), 0, 1.05, -0.2, inner); [-L / 2 + 0.9, L / 2 - 0.95].forEach((z) => [-1, 1].forEach((s) => wheelAt(s * (Wd / 2 - 0.1), z, 0.36)));
  } else {
    const tall = kind === 'mini' ? 0.25 : 0; rbx(Wd, 0.62, L, paint, 0, 0.66, 0, inner, 0.14);
    const cl = kind === 'estate' ? L - 1.1 : kind === 'mini' ? L - 0.7 : L * 0.55; rbx(Wd - 0.18, 0.56 + tall, cl, paint, 0, 1.2 + tall / 2, kind === 'hatch' || kind === 'taxi' ? -0.25 : -0.3, inner, 0.18);
    const gl = glassM(); bx(Wd - 0.12, 0.38 + tall, cl - 0.5, gl, 0, 1.24 + tall / 2, -0.25, inner, false); bx(Wd - 0.02, 0.2, cl - 0.5, paint, 0, 1.42 + tall, -0.25, inner, false);
    for (const s of [-1, 1]) wheelAt(s * (Wd / 2 - 0.08), L / 2 - 0.85, 0.34), wheelAt(s * (Wd / 2 - 0.08), -L / 2 + 0.85, 0.34);
    if (kind === 'taxi') { bx(0.7, 0.2, 0.3, mat('#fff3b0', 0.3, 0, {emissive: '#ffe070', emissiveIntensity: 0.5}), 0, 1.65, -0.25, inner); bx(Wd + 0.02, 0.1, L - 0.6, mat('#222'), 0, 0.82, 0, inner, false); }
  }
  for (const s of [-1, 1]) { head.push(bx(0.34, 0.2, 0.08, mat('#fffbe0', 0.2, 0, {emissive: '#fff4c0', emissiveIntensity: 0.1}), s * (Wd / 2 - 0.3), 0.72, L / 2 + 0.01, inner, false)); tail.push(bx(0.32, 0.16, 0.08, mat('#a01818', 0.3, 0, {emissive: '#ff2020', emissiveIntensity: 0.05}), s * (Wd / 2 - 0.3), 0.76, -L / 2 - 0.01, inner, false)); }
  for (const z of [L / 2 + 0.02, -L / 2 - 0.02]) bx(0.5, 0.14, 0.04, mat('#f2c92a', 0.5), 0, 0.5, z, inner, false);
  g.userData = {wheels, head, tail, L, Wd}; return g;
}
export const bicycle = (p, box = false) => { const g = group(0, 0, 0, p), steel = mat('#2a2a2e', 0.5, 0.4), wheels = []; for (const z of [-0.65, 0.65]) { const piv = group(0, 0.36, z, g), w = add(new THREE.TorusGeometry(0.34, 0.035, 6, 18), steel, 0, 0, 0, piv, false); w.rotation.y = Math.PI / 2; bx(0.02, 0.02, 0.66, steel, 0, 0, 0, piv, false); wheels.push(piv); }
  for (const [a, b] of [[[0, 0.36, -0.65], [0, 0.78, -0.2]], [[0, 0.78, -0.2], [0, 0.8, 0.4]], [[0, 0.36, -0.65], [0, 0.4, 0.05]], [[0, 0.4, 0.05], [0, 0.36, 0.65]], [[0, 0.8, 0.4], [0, 0.36, 0.65]]]) { const dx = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dz), m = bx(0.04, 0.04, l, mat('#c9c24a', 0.5), 0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, g, false); m.rotation.x = -Math.atan2(dx, dz); }
  bx(0.5, 0.04, 0.04, steel, 0, 0.9, 0.42, g, false); if (box) { bx(0.8, 0.5, 0.9, mat('#a8733a', 0.8), 0, 0.62, -1.15, g); bx(0.84, 0.06, 0.94, mat('#8a5a2a', 0.8), 0, 0.88, -1.15, g); } g.userData = {wheels}; return g; };

/* ---------- traffic lights, gantry and signs ---------- */
export function trafficLight(p, x, z, ry = 0, ped = true) {
  const g = group(x, 0, z, p); g.rotation.y = ry; const grey = mat('#6a6e76', 0.5, 0.5), blk = mat('#16181c', 0.6);
  cyl(0.1, 0.12, 4.4, grey, 0, 2.2, 0, g, 8); bx(0.5, 1.3, 0.4, blk, 0, 4.2, 0.15, g); const lamps = [];
  for (let i = 0; i < 3; i++) lamps.push(add(new THREE.SphereGeometry(0.16, 10, 8), mat('#222', 0.3, 0, {emissive: '#000000'}), 0, 4.6 - i * 0.4, 0.37, g, false));
  if (ped) bx(0.3, 0.45, 0.25, blk, 0, 2.3, 0.18, g);
  g.userData = {lamps}; return g;
}
export const setLight = (g, st) => { const cols = {r: ['#ff2a1a', 0], y: ['#ffc21a', 1], g: ['#26e06a', 2]}; g.userData.lamps.forEach((l, i) => { l.material.emissive.set('#000000'); l.material.color.set('#222'); }); if (cols[st]) { const l = g.userData.lamps[cols[st][1]]; l.material.emissive.set(cols[st][0]); l.material.emissiveIntensity = 1.6; l.material.color.set(cols[st][0]); } };
export function gantry(p, z) {
  const g = group(0, 0, z, p), blue = mat('#2b5fa8', 0.5, 0.4); for (const s of [-1, 1]) bx(0.3, 6.4, 0.3, blue, s * 6.2, 3.2, 0, g); bx(12.8, 0.45, 0.45, blue, 0, 6.2, 0, g);
  for (let i = -5; i <= 5; i++) { const m = bx(0.06, 0.6, 0.06, blue, i * 1.1, 6.2, 0, g, false); m.rotation.z = (i % 2) * 0.7 - 0.35; }
  const lights = [-2, 2].map((x) => { const l = trafficLight(g, x, 0, 0, false); l.position.y = 1.4; l.children[0].visible = false; return l; }); g.userData = {lights}; return g;
}
const signT = (kind) => canvasTex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); if (kind === 'arrow') { c.fillStyle = '#1f5fb8'; c.beginPath(); c.arc(64, 64, 60, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#fff'; c.fillRect(22, 56, 56, 16); c.beginPath(); c.moveTo(108, 64); c.lineTo(72, 30); c.lineTo(72, 98); c.fill(); }
  else { c.fillStyle = kind === 'yield' ? '#d6342a' : '#f2c21a'; c.beginPath(); if (kind === 'yield') { c.moveTo(6, 22); c.lineTo(122, 22); c.lineTo(64, 122); } else { c.moveTo(64, 6); c.lineTo(122, 112); c.lineTo(6, 112); } c.closePath(); c.fill(); c.strokeStyle = kind === 'yield' ? '#fff' : '#17101a'; c.lineWidth = 8; c.stroke(); if (kind === 'yield') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(30, 36); c.lineTo(98, 36); c.lineTo(64, 94); c.fill(); } else { c.fillStyle = '#17101a'; c.fillRect(58, 42, 12, 40); c.fillRect(58, 90, 12, 12); } } });
export function signPost(p, x, z, kinds, ry = 0) { const g = group(x, 0, z, p); g.rotation.y = ry; cyl(0.05, 0.05, 3.2, mat('#7a7e86', 0.4, 0.6), 0, 1.6, 0, g, 6); kinds.forEach((k, i) => { const m = add(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({map: signT(k), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide}), 0, 3.1 - i * 0.95, 0.06, g, false); }); return g; }

/* ---------- the crossing, the plaza and the other places ---------- */
export function buildTown(scene) {
  const o = {cross: group(0, 0, 0, scene), plaza: group(0, 0, 0, scene), furn: group(0, 0, 0, scene), sp2: group(0, 0, 0, scene), plat: group(0, 0, 0, scene), curbs: group(0, 0, 0, scene), lines: group(0, 0, 0, scene), lights: []};
  const ground = add(new THREE.PlaneGeometry(900, 900), mat('#ffffff', 1, 0, {map: (() => { const t = grassT.clone(); t.needsUpdate = true; t.repeat.set(160, 160); return t; })()}), 0, -0.02, 0, scene, false); ground.rotation.x = -Math.PI / 2;
  const R = ROADW;
  for (const [w, d, x, z] of [[R, 280, 0, 14], [280, R, 14, 0]]) { const r = add(new THREE.PlaneGeometry(w, d), mat('#ffffff', 0.95, 0, {map: asphaltT}), x, 0.0, z, o.cross, false); r.rotation.x = -Math.PI / 2; r.material.map = asphaltT; r.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? d / 20 : w / 20) / 14 * 14; }); }
  const flat = (w, d, m, x, y, z, grp) => { const f = add(new THREE.PlaneGeometry(w, d), m, x, y, z, grp, false); f.rotation.x = -Math.PI / 2; return f; };
  const white = mat('#f2f2f0', 0.8), red = mat('#ffffff', 0.9, 0, {map: redLaneT});
  // sidewalks (curbs) along both streets, plus raised corners
  const tm = mat('#ffffff', 0.9, 0, {map: tileT}); for (const sg of [-1, 1]) { const wdt = 8; for (const [vx, vz, w2, d2, px, pz] of [[1, 0, wdt, 280, sg * (R / 2 + 1.5 + wdt / 2), 14], [0, 1, 280, wdt, 14, sg * (R / 2 + 1.5 + wdt / 2)]]) { if (vx) { for (const q of [-1, 1]) bx(wdt, 0.2, 130, tm, px, 0.1, q * (R / 2 + 1.5 + 65), o.curbs, false); } else { for (const q of [-1, 1]) bx(130, 0.2, wdt, tm, q * (R / 2 + 1.5 + 65), 0.1, pz, o.curbs, false); } } for (const q of [-1, 1]) bx(wdt, 0.2, wdt, tm, sg * (R / 2 + 1.5 + wdt / 2), 0.1, q * (R / 2 + 1.5 + wdt / 2), o.curbs, false); }
  for (const sg of [-1, 1]) { flat(1.5, 280, red, sg * (R / 2 + 0.75), 0.012, 14, o.lines); flat(280, 1.5, red, 14, 0.012, sg * (R / 2 + 0.75), o.lines); }
  // road paint: centre dashes, crosswalk stripes and arrows
  for (let i = -30; i < 30; i++) { if (Math.abs(i * 4.6) < 11) continue; flat(0.14, 2.2, white, 0, 0.014, i * 4.6, o.lines); flat(2.2, 0.14, white, i * 4.6, 0.014, 0, o.lines); }
  for (const sz of [-1, 1]) for (let i = -3; i <= 3; i++) { flat(0.7, 3.4, white, i * 1.0, 0.016, sz * 9, o.lines); flat(3.4, 0.7, white, sz * 9, 0.016, i * 1.0, o.lines); }
  const arrow = canvasTex(64, 128, (c) => { c.fillStyle = '#f2f2f0'; c.fillRect(24, 50, 16, 78); c.beginPath(); c.moveTo(32, 4); c.lineTo(62, 56); c.lineTo(2, 56); c.fill(); }); for (const [x, z, ry] of [[2.0, 16, 0], [-2.0, -16, Math.PI], [16, -2.0, Math.PI / 2], [-16, 2.0, -Math.PI / 2]]) { const f = add(new THREE.PlaneGeometry(1.4, 2.8), new THREE.MeshBasicMaterial({map: arrow, transparent: true, depthWrite: false}), x, 0.02, z, o.lines, false); f.rotation.x = -Math.PI / 2; f.rotation.z = ry; }
  o.arrow22 = add(new THREE.PlaneGeometry(1.4, 2.8), new THREE.MeshBasicMaterial({map: arrow, transparent: true, depthWrite: false}), 0, 0.022, 22, o.cross, false); o.arrow22.rotation.x = -Math.PI / 2;
  // traffic lights, gantry, signs
  for (const [x, z, ry] of [[-7, -7, 0.5], [7, -7, -0.5], [-7, 7, 0.8], [7, 7, -0.8]]) { const l = trafficLight(o.furn, x, z, ry); o.lights.push(l); }
  o.gantry = gantry(o.furn, -16); o.gantry.rotation.y = 0; for (const l of o.gantry.userData.lights) o.lights.push(l);
  o.sign1 = signPost(o.furn, 8, -14, ['arrow', 'yield', 'warn'], 0); signPost(o.furn, -9, -30, ['warn', 'yield'], 0.2); signPost(o.sp2, -1, -7, ['arrow', 'yield', 'warn'], 0);
  for (let i = 0; i < 7; i++) bx(0.1, 1.0, 0.1, mat('#2b5fa8', 0.5, 0.5), -4 + i, 0.5, -5, o.plat); bx(6.2, 0.1, 0.1, mat('#2b5fa8', 0.5, 0.5), -1, 1.0, -5, o.plat); bx(6.2, 0.1, 0.1, mat('#2b5fa8', 0.5, 0.5), -1, 0.55, -5, o.plat); bx(1.2, 1.0, 1.2, mat('#ffffff', 0.8, 0, {map: woodT}), -1, 0.5, -6, o.plat);
  // plaza: brick disc, grass island, bollards, fountains
  o.pc = group(0, 0, -4, o.plaza);
  const disc = add(new THREE.CylinderGeometry(16, 16, 0.07, 72), mat('#ffffff', 0.9, 0, {map: brickPlazaT}), 0, 0.045, 0, o.pc, false); disc.receiveShadow = true;
  for (const [w, d, x, z] of [[24, 60, 0, 40], [24, 60, 0, -40], [60, 24, 40, 0], [60, 24, -40, 0]]) { const f = add(new THREE.PlaneGeometry(w, d), mat('#ffffff', 0.9, 0, {map: brickPlazaT}), x, 0.035, z, o.plaza, false); f.rotation.x = -Math.PI / 2; f.material.map = brickPlazaT; }
  const grass = add(new THREE.CylinderGeometry(5.8, 6, 0.3, 48), mat('#6fae48', 1, 0, {map: grassT}), 0, 0.2, 0, o.pc); o.grass = grass;
  o.boll = group(0, 0, 0, o.pc); o.bolls = []; for (let i = 0; i < 24; i++) { const a2 = i / 24 * TAU; o.bolls.push(cyl(0.14, 0.16, 0.8, mat('#f2f2f0', 0.8), Math.cos(a2) * 7.5, 0.4, Math.sin(a2) * 7.5, o.boll, 8)); }
  o.fount = [[-2.4, -1.6], [2.4, -0.8], [0.2, 2.4]].map(([x, z]) => { cyl(0.6, 0.7, 0.4, mat('#9aa4ae', 0.5, 0.2), x, 0.55, z - 4, o.plaza); return [x, z - 4]; });
  o.ring = add(new THREE.RingGeometry(9.85, 10.1, 72), new THREE.MeshBasicMaterial({color: '#f4f4f0', side: THREE.DoubleSide}), 0, 0.07, 0, o.pc, false); o.ring.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) { const a2 = Math.PI * 1.1 + i / 8 * Math.PI * 0.8, x = Math.cos(a2) * 13.5, z = Math.sin(a2) * 13.5; cyl(0.04, 0.04, 2.2, mat('#ddd'), x, 1.1, z, o.pc, 6); add(new THREE.ConeGeometry(1.4, 0.5, 10), mat(i % 2 ? '#c4473c' : '#2d5fa8', 0.8), x, 2.35, z, o.pc); cyl(0.5, 0.5, 0.05, mat('#e8e0d0'), x, 0.8, z + 0.1, o.pc, 12); }
  // houses along the four arms, trees, lamps
  let n = 0; for (const [ax, az, sx, sz] of [[0, 1, 1, 1], [0, 1, -1, 1], [0, 1, 1, -1], [0, 1, -1, -1], [1, 0, 1, 1], [1, 0, 1, -1], [1, 0, -1, 1], [1, 0, -1, -1]]) {
    let u = 14; while (u < 90) { const w = 4.8 + rr(n, 1) * 3, k = Math.floor(rr(n, 2) * 100), fl = 3 + Math.floor(rr(n, 3) * 2); u += w / 2;
      const off = R / 2 + 19; let x, z, face; if (az) { x = sx * off; z = sz * u; face = sx > 0 ? -Math.PI / 2 : Math.PI / 2; } else { z = sz * off; x = sx * u; face = sz > 0 ? Math.PI : 0; }
      if (!(ax && az)) rowHouse(scene, x, z, w, fl, face, k, rr(n, 4) > 0.7); u += w / 2 + 0.25; n++; }
    for (let t = 0; t < 8; t++) { const u2 = 13 + t * 9.5, off = R / 2 + 3.1; if (u2 < 22) continue; const x = az ? sx * off : sx * u2, z = az ? sz * u2 : sz * off; if (t % 2) lampPost(scene, x * 1.0 + (az ? sx * 0.2 : 0), z + (az ? 0 : sz * 0.2), az ? (sx > 0 ? Math.PI : 0) : (sz > 0 ? -Math.PI / 2 : Math.PI / 2)); else roundTree(scene, x, z, 0.9 + rr(t, 9) * 0.3); }
  }
  townHall(scene, 0, -52); 
  for (let i = 0; i < 40; i++) { const x = (rr(i, 3) - 0.5) * 300, z = (rr(i, 4) - 0.5) * 300; if (Math.abs(x) < 40 || Math.abs(z) < 40) continue; roundTree(scene, x, z, 1.2 + rr(i, 5)); }
  for (const [x, z, r, h, c] of [[-160, -260, 100, 40, '#86a98a'], [60, -280, 120, 50, '#7c9f86'], [220, -200, 90, 34, '#8fb092'], [-260, 40, 100, 36, '#86a98a'], [270, 90, 110, 38, '#7c9f86'], [-40, 280, 110, 36, '#8fb092']]) { const m = add(new THREE.SphereGeometry(r, 24, 12), mat(c, 1), x, -r + h, z, scene, false); m.scale.y = h / r; }
  return o;
}
export function buildRoom(scene, ox) {
  const g = group(ox, 0, 0, scene); g.scale.setScalar(0.4); const _g = g, wall = mat('#efe3c6', 0.95), wood = mat('#ffffff', 0.7, 0, {map: woodT});
  bx(16, 0.2, 14, mat('#8a6a46', 0.7), 0, -0.1, 0, g); bx(16, 7, 0.3, wall, 0, 3.5, -7, g); bx(0.3, 7, 14, wall, -8, 3.5, 0, g); bx(0.3, 7, 14, wall, 8, 3.5, 0, g); bx(16, 0.3, 14, mat('#f3efe6'), 0, 7, 0, g); bx(7, 0.1, 0.5, mat('#fffbe8', 0.3, 0, {emissive: '#fff6d0', emissiveIntensity: 0.8}), 0, 6.8, -1.6, g, false);
  const map = canvasTex(256, 256, (c) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#b86a48'; c.beginPath(); c.ellipse(128, 128, 100, 84, 0, 0, TAU); c.fill(); c.strokeStyle = '#5a3a28'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(40 + i * 22, 60); c.lineTo(40 + i * 22, 196); c.stroke(); } for (let j = 0; j < 6; j++) { c.beginPath(); c.moveTo(40, 70 + j * 24); c.lineTo(216, 70 + j * 24); c.stroke(); } });
  bx(5.4, 3.6, 0.12, mat('#4a3626', 0.6), 0, 4.2, -6.8, g); add(new THREE.PlaneGeometry(5, 3.2), new THREE.MeshBasicMaterial({map: map}), 0, 4.2, -6.73, g, false);
  bx(8, 0.3, 3.2, wood, 0, 2.4, -2.0, g); for (const [x, z] of [[-3.7, -3.4], [3.7, -3.4], [-3.7, -0.7], [3.7, -0.7]]) bx(0.3, 2.3, 0.3, mat('#6a4c30'), x, 1.15, z, g);
  bx(7.4, 0.08, 2.6, mat('#6f9a5a', 0.9), 0, 2.59, -2.0, g, false); const mini = group(0, 2.6, -2.0, g); o_mini(mini);
  for (const [x, y, z, s] of [[-6.2, 0.6, 3, 1.2], [-6.6, 0.55, 4.4, 1], [-5.9, 1.6, 3.2, 0.8]]) bx(1.4 * s, 1.1 * s, 1.1 * s, mat('#b99560', 0.9), x, y, z, g);
  return g;
}
function o_mini(m) { for (let i = 0; i < 18; i++) { const x = -3 + (i % 6) * 1.2 + rr(i, 1) * 0.2, z = -0.7 + Math.floor(i / 6) * 0.7, h = 0.3 + rr(i, 2) * 0.3; bx(0.5, h, 0.4, mat(BRICKS[i % 5], 0.9), x, h / 2, z, m); const r = add(new THREE.ConeGeometry(0.36, 0.25, 4), mat('#6a3a2a', 0.8), x, h + 0.12, z, m); r.rotation.y = Math.PI / 4; } add(new THREE.ConeGeometry(0.15, 0.9, 6), mat('#cfc6b4', 0.7), 0, 0.7, 0.4, m); bx(0.32, 0.8, 0.32, mat('#cfc6b4'), 0, 0.4, 0.4, m); }
export function buildLot(scene, ox) {
  const g = group(ox, 0, 0, scene), lot = add(new THREE.PlaneGeometry(120, 100), mat('#ffffff', 0.95, 0, {map: asphaltT}), 0, 0, 0, g, false); lot.rotation.x = -Math.PI / 2; lot.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 6; });
  const ring = add(new THREE.PlaneGeometry(400, 400), mat('#6fae48', 1, 0, {map: grassT}), 0, -0.03, 0, g, false); ring.rotation.x = -Math.PI / 2;
  const band = canvasTex(512, 96, (c) => { c.fillStyle = '#d6342a'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#fff'; c.font = 'bold 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUPERMARKET', 256, 52); });
  const sm = group(0, 0, -22, g); sm.scale.x = 0.67; bx(60, 7, 14, mat('#dcdde0', 0.8), 0, 3.5, 0, sm); bx(60.4, 1.9, 0.5, mat('#ffffff', 0.5, 0, {map: band}), 0, 6.1, 7.1, sm).material = new THREE.MeshBasicMaterial({map: band}); bx(60.5, 0.4, 14.6, mat('#a8a9ae'), 0, 7.2, 0, sm);
  bx(18, 3.2, 0.2, glassM(), 0, 1.7, 7.05, sm, false); bx(0.3, 3.4, 0.3, mat('#6a6e76'), -3, 1.7, 7.1, sm); bx(0.3, 3.4, 0.3, mat('#6a6e76'), 3, 1.7, 7.1, sm); bx(0.3, 3.4, 0.3, mat('#6a6e76'), 0, 1.7, 7.1, sm);
  const fruit = canvasTex(128, 128, (c) => { c.fillStyle = '#fff3d0'; c.fillRect(0, 0, 128, 128); for (const [x, y, col] of [[40, 50, '#d6342a'], [80, 48, '#f2b21a'], [60, 84, '#6fae48'], [28, 90, '#e07a2a']]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); } }); for (const x of [-18, -10, 12, 20]) add(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({map: fruit}), x, 2.5, 7.03, sm, false);
  const ar = canvasTex(64, 128, (c) => { c.fillStyle = '#f2f2f0'; c.fillRect(24, 50, 16, 78); c.beginPath(); c.moveTo(32, 4); c.lineTo(62, 56); c.lineTo(2, 56); c.fill(); });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const f = add(new THREE.PlaneGeometry(0.3, 5.4), new THREE.MeshBasicMaterial({color: '#f2f2f0'}), -26 + i * 4.8, 0.012, -19 + r * 0, g, false); f.rotation.x = -Math.PI / 2; }
  for (const [x, z, a] of [[-2, 14, 0], [2, 10, 0], [-2, 6, 0]]) { const f = add(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshBasicMaterial({map: ar, transparent: true, depthWrite: false}), x, 0.02, z, g, false); f.rotation.x = -Math.PI / 2; f.rotation.z = a; }
  for (const [x, z] of [[-38, -4], [38, -4], [-38, 22], [38, 24]]) roundTree(g, x, z, 1.3);
  return g;
}
