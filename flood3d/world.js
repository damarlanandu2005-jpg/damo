// London, October 1814, built by code. Every place is its own set, far apart on x; only the one in use is shown.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
let seed = 41; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (i, k) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5; return s - Math.floor(s); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y, o = 5) => { let s = 0, a = 0.5; for (let k = 0; k < o; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };

export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#c9b0a4', 0.012);

/* ---------- helpers ---------- */
export const mat = (color, rough = 0.85, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
export const add = (g, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
export const box = (w, h, d, m, x, y, z, p = scene, r = 0.02, cast = true) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p, cast);
export const cyl = (r1, r2, h, m, x, y, z, p = scene, s = 20) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
export const group = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
const rep = (t, x, y) => { const n = t.clone(); n.repeat.set(x, y); n.needsUpdate = true; return n; };

/* ---------- painted surfaces ---------- */
const brickTex = (base, mortar) => canvasTex(512, 512, (c) => { c.fillStyle = mortar; c.fillRect(0, 0, 512, 512); for (let r = 0; r < 16; r++) for (let k = -1; k < 8; k++) { const x = k * 64 + (r % 2) * 32, y = r * 32; c.fillStyle = base[Math.floor(rnd() * base.length)]; c.beginPath(); c.roundRect(x + 3, y + 3, 59, 27, 4); c.fill(); c.fillStyle = 'rgba(255,225,190,.22)'; c.fillRect(x + 6, y + 5, 52, 4); c.fillStyle = 'rgba(40,10,20,.2)'; c.fillRect(x + 6, y + 24, 52, 4); } for (let i = 0; i < 1500; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(40,15,20,.18)' : 'rgba(255,230,200,.14)'; c.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 3, 2 + rnd() * 3); } }, [1, 1]);
export const BRICK = {red: brickTex(['#a84a38', '#bd5a40', '#943c32', '#c86a48'], '#cdb49c'), ochre: brickTex(['#c4904a', '#b07c40', '#d4a25a', '#a06c3a'], '#d8c4a0'), umber: brickTex(['#7a4a42', '#8c5648', '#6a3e3c', '#9a6450'], '#b09c8c'), soot: brickTex(['#5c4450', '#6e5058', '#4e3a46', '#7a5a5c'], '#968896')};
const cobble = canvasTex(512, 512, (c) => { c.fillStyle = '#3a3038'; c.fillRect(0, 0, 512, 512); for (let r = 0; r < 14; r++) for (let k = -1; k < 12; k++) { const x = k * 46 + (r % 2) * 23 + rnd() * 6, y = r * 36.6 + rnd() * 5; c.fillStyle = ['#8a7e84', '#76707c', '#9a8a86', '#6a6470'][Math.floor(rnd() * 4)]; c.beginPath(); c.roundRect(x, y, 40, 31, 13); c.fill(); c.fillStyle = 'rgba(255,245,230,.28)'; c.beginPath(); c.ellipse(x + 16, y + 9, 12, 5, 0, 0, 7); c.fill(); } }, [5, 26]);
export const woodTex = canvasTex(256, 512, (c) => { c.fillStyle = '#b98a62'; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 260; i++) { c.strokeStyle = rnd() < 0.6 ? 'rgba(70,32,16,.28)' : 'rgba(255,230,200,.25)'; c.lineWidth = 0.6 + rnd() * 3; const x = rnd() * 256; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + rnd() * 8 - 4, 170, x + rnd() * 8 - 4, 340, x, 512); c.stroke(); } }, [1, 1]);
export const wood = (color, rx = 1, ry = 1) => mat(color, 0.62, 0.02, {map: rep(woodTex, rx, ry)});
export const brick = (kind, rx, ry) => mat('#ffffff', 0.9, 0, {map: rep(BRICK[kind], rx, ry)});
export const iron = mat('#4c4654', 0.38, 0.75);
export const brass = mat('#ffc544', 0.26, 0.9, {emissive: '#5a3400', emissiveIntensity: 0.45});
const stone = mat('#d9cbb4', 0.8);

/* ---------- painted skies ---------- */
function makeSky(stops, cloudDark, cloudLit, cover, stars) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w) * Math.PI * 2; let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (y > 0.015 && cover) { const dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az), s = 1 / (y + 0.16);
        const d = fbm(dx * s * 1.6 + 3.1, dz * s * 3.1 + 7.7), cv = clamp((d - 0.47) * 3.6) * clamp((y - 0.015) * 14) * cover;
        const lit = clamp((fbm(dx * s * 1.6 + 2.98, dz * s * 3.1 + 7.58) - d) * 7 + 0.55); col = col.map((v, n) => lerp(v, lerp(cloudDark[n], cloudLit[n], lit), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < stars; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + rnd() * 0.6})`; x.fillRect(rnd() * w, rnd() * h * 0.46, 1 + rnd(), 1 + rnd()); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const SKY = {
  day: makeSky([[-1, [120, 96, 96]], [0, [248, 208, 168]], [0.1, [204, 206, 224]], [0.3, [112, 160, 214]], [0.65, [66, 116, 184]], [1, [44, 84, 150]]], [128, 132, 168], [255, 232, 206], 0.95, 0),
  night: makeSky([[-1, [8, 10, 30]], [0, [58, 68, 128]], [0.16, [30, 40, 96]], [0.5, [12, 18, 58]], [1, [5, 8, 30]]], [28, 34, 72], [86, 96, 150], 0.5, 900),
  grey: makeSky([[-1, [90, 84, 100]], [0, [188, 170, 180]], [0.12, [158, 158, 186]], [0.4, [102, 112, 150]], [1, [66, 76, 116]]], [92, 90, 120], [214, 200, 206], 1, 0),
};

const glow = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,245,200,1)'); g.addColorStop(0.3, 'rgba(255,185,90,.4)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const glowSprite = (x, y, z, s, p = scene) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false})); o.position.set(x, y, z); o.scale.setScalar(s); p.add(o); return o; };
export function candle(x, y, z, p, s = 1) { const g = group(x, y, z, p); cyl(0.035 * s, 0.04 * s, 0.2 * s, mat('#fff0d4', 0.5, 0, {emissive: '#7a5a30', emissiveIntensity: 0.5}), 0, 0.1 * s, 0, g, 10);
  const f = add(new THREE.SphereGeometry(0.03 * s, 10, 8), mat('#ffd56a', 0.4, 0, {emissive: '#ffae30', emissiveIntensity: 3}), 0, 0.245 * s, 0, g, false); f.scale.y = 1.9; const halo = glowSprite(0, 0.25 * s, 0.02, 0.55 * s, g); g.userData = {f, halo}; return g; }
export function lantern(x, y, z, p = scene) { const g = group(x, y, z, p); box(0.17, 0.24, 0.17, mat('#ffe0a0', 0.4, 0, {emissive: '#ffb347', emissiveIntensity: 1.8}), 0, 0, 0, g); box(0.24, 0.05, 0.24, iron, 0, 0.15, 0, g); box(0.2, 0.04, 0.2, iron, 0, -0.14, 0, g); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.018, 0.27, 0.018, iron, a * 0.088, 0, b * 0.088, g); glowSprite(0, 0, 0.12, 0.95, g); return g; }
const lampPost = (x, z, p) => { cyl(0.04, 0.07, 2.0, iron, x, 1.0, z, p, 10); lantern(x, 2.14, z, p); };

/* ---------- barrels and the giant vat ---------- */
const barrelProfile = [[0.001, 0], [0.34, 0], [0.4, 0.12], [0.44, 0.45], [0.4, 0.78], [0.34, 0.9], [0.001, 0.9]].map(([x, y]) => new THREE.Vector2(x, y));
const barrelGeo = new THREE.LatheGeometry(barrelProfile, 22), barrelMat = wood('#d2986a', 6, 1);
export function barrel(x, y, z, p = scene, s = 1) { const g = group(x, y, z, p); add(barrelGeo, barrelMat, 0, 0, 0, g); for (const [yy, r] of [[0.13, 0.405], [0.3, 0.432], [0.62, 0.432], [0.77, 0.405]]) { const t = add(new THREE.TorusGeometry(r, 0.018, 6, 30), iron, 0, yy, 0, g); t.rotation.x = Math.PI / 2; } g.scale.setScalar(s); return g; }

export const VAT = {r: 1.55, h: 5.2};
export function makeVat(p) {
  const g = group(0, 0.45, -1.2, p), N = 34, staves = [];
  for (const x of [-1.1, 0, 1.1]) box(0.42, 0.45, 3.0, wood('#6a4434'), x, -0.22, 0, g, 0.05);
  const rad = (v) => VAT.r * (1 + 0.075 * Math.sin(v * Math.PI));
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, st = group(0, 0, 0, g); const m = wood(['#c98a54', '#b87844', '#d89a62', '#a86a3c'][i % 4], 1, 2);
    for (let k = 0; k < 5; k++) { const v = (k + 0.5) / 5, r = rad(v); const b = box(r * Math.PI * 2 / N * 1.03, VAT.h / 5 + 0.01, 0.12, m, Math.sin(a) * r, v * VAT.h, Math.cos(a) * r, st, 0.025); b.rotation.y = a; }
    st.userData = {a}; staves.push(st); }
  const hoops = [0.07, 0.27, 0.5, 0.73, 0.93].map((v) => { const h = add(new THREE.TorusGeometry(rad(v) + 0.085, 0.055, 8, 64), iron, 0, v * VAT.h, 0, g); h.rotation.x = Math.PI / 2; h.userData = {v}; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; add(new THREE.SphereGeometry(0.035, 6, 5), mat('#8a8494', 0.3, 0.8), Math.sin(a) * (rad(v) + 0.135), Math.cos(a) * (rad(v) + 0.135), 0, h, false).userData = {}; } return h; });
  const lid = cyl(VAT.r - 0.02, VAT.r - 0.02, 0.1, wood('#8a5a34', 3, 1), 0, VAT.h - 0.06, 0, g, 48);
  const beer = cyl(VAT.r - 0.14, VAT.r - 0.14, VAT.h - 0.4, mat('#3a1606', 0.15, 0.1), 0, (VAT.h - 0.4) / 2 + 0.05, 0, g, 40); beer.visible = false;
  return {g, staves, hoops, lid, beer, rad};
}

/* ---------- a London house, front facing +z of its own group ---------- */
export function house(p, o) {
  const g = group(o.x ?? 0, 0, o.z ?? 0, p); g.rotation.y = o.rot ?? 0;
  const {w = 3.4, h = 4.2, d = 1.6, kind = 'red'} = o;
  box(w, h, d, brick(kind, w / 2.4, h / 2.4), 0, h / 2, -d / 2, g, 0.03);
  box(w + 0.08, 0.14, d + 0.14, stone, 0, h + 0.02, -d / 2, g); box(w + 0.04, 0.1, 0.1, stone, 0, h * 0.52, 0.03, g);
  const roof = new THREE.Shape(); roof.moveTo(-d / 2 - 0.1, 0); roof.lineTo(0, d * 0.55); roof.lineTo(d / 2 + 0.1, 0);
  const rg = new THREE.ExtrudeGeometry(roof, {depth: w, bevelEnabled: false}); rg.rotateY(Math.PI / 2); add(rg, mat(o.roof ?? '#3f4660', 0.6, 0.1), -w / 2, h + 0.08, -d / 2, g);
  for (const sx of [-0.32, 0.34]) { box(0.34, 0.75, 0.34, brick('umber', 0.2, 0.35), sx * w, h + d * 0.55, -d / 2, g); for (const k of [-0.08, 0.08]) cyl(0.055, 0.07, 0.2, mat('#b8664a'), sx * w + k, h + d * 0.55 + 0.47, -d / 2, g, 8); }
  const lit = mat('#ffd890', 0.35, 0, {emissive: '#e89a40', emissiveIntensity: 0.9}), dark = mat('#34425e', 0.12, 0.45);
  const cols = w > 2.8 ? [-0.29, 0.29] : [0];
  for (const [fy, row] of [[h * 0.74, 0], [h * 0.34, 1]]) for (const [i, cx] of cols.entries()) { if (row === 1 && i === 0 && !o.noDoor) continue; const x = cx * w, glass = rr(Math.round(o.z ?? 0) + i * 3 + row * 7, o.x ?? 1) < 0.35 ? lit : dark;
    box(0.74, 1.04, 0.08, mat('#f2ead8'), x, fy, 0.02, g); box(0.62, 0.92, 0.03, glass, x, fy, 0.065, g); box(0.035, 0.92, 0.03, mat('#f2ead8'), x, fy, 0.085, g); for (const k of [-0.15, 0.15]) box(0.62, 0.028, 0.03, mat('#f2ead8'), x, fy + k, 0.085, g); box(0.86, 0.09, 0.2, stone, x, fy - 0.56, 0.07, g); box(0.84, 0.13, 0.1, stone, x, fy + 0.57, 0.04, g); }
  if (!o.noDoor) { const x = cols[0] * w; box(0.82, 1.5, 0.07, mat('#f2ead8'), x, 0.75, 0.02, g); box(0.66, 1.4, 0.09, wood(o.door ?? '#2e6a5a'), x, 0.7, 0.04, g); add(new THREE.SphereGeometry(0.04, 8, 6), brass, x + 0.2, 0.7, 0.11, g); box(0.95, 0.1, 0.35, stone, x, 0.05, 0.16, g); }
  return g;
}

/* ================= the sets ================= */
export const SETS = {};
const newSet = (name, x) => { const g = group(x, 0, 0); g.visible = false; SETS[name] = {g, x}; return g; };

/* ---------- 1. the street, running away from the camera, brewery wall at the far end ---------- */
export const street = {whole: [], ruins: null};
{ const g = newSet('street', 0);
  const road = add(new THREE.PlaneGeometry(8, 52), mat('#ffffff', 0.55, 0.12, {map: cobble}), 0, 0, -12, g, false); road.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const pave = add(new THREE.PlaneGeometry(12, 52), mat('#a89a94', 0.9), s * 10, -0.01, -12, g, false); pave.rotation.x = -Math.PI / 2; box(0.18, 0.1, 52, stone, s * 3.1, 0.05, -12, g); }
  const kinds = ['red', 'ochre', 'umber', 'red', 'soot', 'ochre'], doors = ['#2e6a5a', '#7a2a2a', '#2a3a6a', '#5a3a22'];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = 3.4 - i * 3.55 - (s > 0 ? 0.9 : 0), h = 3.5 + rr(i, s + 5) * 1.7; const hg = house(g, {x: s * 3.55, z, rot: -s * Math.PI / 2, w: 3.45, h, kind: kinds[(i + (s > 0 ? 3 : 0)) % 6], door: doors[(i + s + 5) % 4]}); street.whole.push({g: hg, s, i, z}); }
  for (const [x, z] of [[-2.75, 1.4], [2.75, -3.2], [-2.75, -9], [2.75, -14.5]]) lampPost(x, z, g);
  for (const [x, z, s] of [[-2.7, -0.7, 0.8], [-2.72, -1.45, 0.62], [2.65, -6.2, 0.85], [2.7, 2.6, 0.7]]) barrel(x, 0, z, g, s);
  // hanging shop signs for foreground depth
  for (const [x, z, col] of [[-2.9, 0.2, '#2e6a5a'], [2.9, -4.6, '#7a2a3a'], [-2.9, -7.4, '#31507f']]) { box(0.7, 0.05, 0.05, iron, x - Math.sign(x) * 0.0, 2.95, z, g); const b = box(0.5, 0.55, 0.06, wood(col), x - Math.sign(x) * 0.12, 2.62, z, g); add(new THREE.TorusGeometry(0.12, 0.03, 8, 20), brass, 0, 0, 0.045, b); }
  // distant London: a domed church and roof lines in the haze
  const far = mat('#5c648c', 1), dome = group(5.5, 0, -52, g);
  box(9, 6, 2, far, 0, 3, 0, dome, 0.05, false); cyl(3, 3, 3.2, far, 0, 7.6, 0, dome, 24); add(new THREE.SphereGeometry(3.1, 24, 12, 0, 6.29, 0, Math.PI / 2), far, 0, 9.2, 0, dome, false); cyl(0.5, 0.5, 1.6, far, 0, 12.9, 0, dome, 10); cyl(0.02, 0.35, 1.1, far, 0, 14.2, 0, dome, 8);
  for (let i = 0; i < 22; i++) { const x = -22 + i * 2.1, h = 2.5 + rr(i, 61) * 5; box(1.9, h, 1, mat(i % 2 ? '#6c7298' : '#545a80', 1), x, h / 2, -46 - rr(i, 62) * 4, g, 0.03, false); for (let r = 0; r < Math.floor(h / 0.9); r++) for (const dx of [-0.5, 0, 0.5]) if (rr(i * 7 + r, dx * 4 + 66) < 0.4) box(0.18, 0.32, 0.05, mat('#ffd8a0', 0.5, 0, {emissive: '#c89050', emissiveIntensity: 0.6}), x + dx, 0.8 + r * 0.9, -45.4 - rr(i, 62) * 4 + 0.0, g, 0.01, false); if (i % 6 === 2) cyl(0.02, 0.5, 4, far, x, h + 2, -46, g, 8); }
}
// wreckage shown after the flood
{ const g = street.ruins = group(0, 0, 0, SETS.street.g); g.visible = false;
  for (let i = 0; i < 90; i++) { const x = (rr(i, 71) - 0.5) * 5.8, z = 3 - rr(i, 72) * 13; if (Math.abs(x) < 1.5 && z > -3.2) continue; const b = box(0.1 + rr(i, 73) * 1.1, 0.08, 0.14, wood(['#8a5a3a', '#6a4030', '#a8744a'][i % 3]), x, 0.06 + rr(i, 74) * 0.3, z, g); b.rotation.set((rr(i, 75) - 0.5) * 0.8, rr(i, 76) * 3, (rr(i, 77) - 0.5) * 0.8); }
  for (let i = 0; i < 150; i++) { const side = i % 2 ? 1 : -1; const b = box(0.2, 0.1, 0.1, brick(i % 3 ? 'red' : 'umber', 0.12, 0.2), side * (1.7 + rr(i, 78) * 1.3), 0.06 + rr(i, 79) * rr(i, 80) * 0.6, 1.5 - rr(i, 81) * 10, g, 0.01); b.rotation.set(rr(i, 82), rr(i, 83) * 3, rr(i, 84)); }
}
// the brewery wall that closes the far end of the street, built brick-block by block so it can burst
export const wall = {bricks: [], g: null};
{ const g = wall.g = group(0, 0, -17, SETS.street.g);
  for (const s of [-1, 1]) box(2.2, 6.4, 0.9, brick('soot', 1, 2.6), s * 3.5, 3.2, 0, g, 0.03);
  box(4.8, 2.0, 0.9, brick('soot', 2, 0.85), 0, 5.4, 0, g, 0.03); box(9.6, 0.25, 1.1, stone, 0, 6.5, 0, g);
  const m = [brick('soot', 0.25, 0.18), brick('umber', 0.25, 0.18)];
  for (let r = 0; r < 12; r++) for (let k = 0; k < 8; k++) { const x = -2.4 + 0.3 + k * 0.6 + (r % 2 ? 0.08 : -0.08), y = 0.19 + r * 0.37; const b = box(0.6, 0.37, 0.7, m[(r + k) % 4 ? 0 : 1], x, y, 0, g, 0.015); b.userData = {x, y, r, k, i: r * 8 + k}; wall.bricks.push(b); }
  for (const x of [-3.5, 3.5]) for (const y of [2.2, 4.4]) { box(0.9, 1.2, 0.1, stone, x, y, 0.46, g); box(0.76, 1.06, 0.05, mat('#2a3450', 0.15, 0.4), x, y, 0.52, g); }
  for (const x of [-1.4, 0, 1.4]) { const w = cyl(0.42, 0.42, 0.1, stone, x, 5.45, 0.45, g, 24); w.rotation.x = Math.PI / 2; const gl = cyl(0.32, 0.32, 0.05, mat('#ffcf80', 0.4, 0, {emissive: '#c87a28', emissiveIntensity: 0.8}), x, 5.45, 0.51, g, 24); gl.rotation.x = Math.PI / 2; }
  for (const x of [-3.2, 3.4]) { cyl(0.38, 0.55, 5, brick('umber', 2, 2), x, 8.8, -0.6, g, 14); cyl(0.46, 0.46, 0.2, stone, x, 11.35, -0.6, g, 14); }
}

/* ---------- 2. inside the brewery ---------- */
export const brew = {};
{ const g = newSet('brew', 120);
  const floor = add(new THREE.PlaneGeometry(26, 20), wood('#7a5240', 12, 4), 0, 0, 2, g, false); floor.rotation.x = -Math.PI / 2;
  box(26, 16, 0.4, brick('ochre', 9, 6), 0, 8, -5.6, g, 0.01, false);
  for (const x of [-6.4, -3.4, 3.4, 6.4]) { // tall arched windows
    box(1.5, 3.0, 0.1, mat('#bfe0ff', 0.4, 0, {emissive: '#7aa8e0', emissiveIntensity: 0.95}), x, 4.4, -5.34, g); const top = cyl(0.75, 0.75, 0.1, mat('#bfe0ff', 0.4, 0, {emissive: '#7aa8e0', emissiveIntensity: 0.95}), x, 5.9, -5.35, g, 24); top.rotation.x = Math.PI / 2;
    const arch = add(new THREE.TorusGeometry(0.84, 0.12, 8, 24, Math.PI), stone, x, 5.9, -5.28, g); for (const dx of [-0.82, 0, 0.82]) box(dx ? 0.16 : 0.07, 3.1, 0.08, dx ? stone : iron, x + dx, 4.4, -5.28, g); for (const dy of [3.7, 4.6, 5.5]) box(1.5, 0.07, 0.08, iron, x, dy, -5.27, g); box(1.9, 0.18, 0.3, stone, x, 2.85, -5.25, g); }
  for (const x of [-4.6, 4.6]) { box(0.4, 10, 0.4, wood('#5a3628', 1, 4), x, 5, -3.2, g, 0.05); lantern(x - Math.sign(x) * 0.34, 2.6, -2.95, g); }
  box(22, 0.35, 0.35, wood('#5a3628', 8, 1), 0, 7.3, -3.2, g, 0.05);
  brew.vat = makeVat(g);
  brew.vat2 = makeVat(g); brew.vat2.g.position.set(-3.0, 0.45, -3.2); brew.vat2.g.scale.setScalar(0.68);
  brew.stack = []; // the barrels counted in line 5
  const spots = [[1.45, 0, 0.9], [-1.5, 0, 0.55], [2.25, 0, 0.35], [-2.35, 0, 0.1], [1.85, 0.86, 0.6], [-1.95, 0.86, 0.3], [0.95, 0, 1.75], [-0.9, 0, 1.55], [2.35, 0, 1.5], [-2.5, 0, 1.2], [0.05, 0, 2.15], [1.65, 0.86, 1.55], [-3.1, 0, -0.6], [3.15, 0, -0.5]];
  spots.forEach(([x, y, z], i) => { const b = barrel(x, y, z, g, 0.82); b.rotation.y = i; b.userData = {x, y, z, i}; brew.stack.push(b); });
  // clerk's desk
  const desk = brew.desk = group(-2.05, 0, 1.15, g); box(0.95, 0.08, 0.55, wood('#9a5a34'), 0, 0.62, 0, desk); for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) box(0.07, 0.62, 0.07, wood('#6a3a24'), x, 0.31, z, desk); box(0.34, 0.012, 0.26, mat('#fff4dc'), 0.05, 0.668, 0.03, desk); cyl(0.035, 0.045, 0.09, mat('#1a1428', 0.2, 0.3), -0.27, 0.705, 0, desk, 10); candle(0.32, 0.66, -0.08, desk, 0.9);
  // wall clock
  const clock = brew.clock = group(2.55, 3.45, -1.35, g); const face = cyl(0.55, 0.55, 0.1, mat('#fff6e0', 0.6), 0, 0, 0, clock, 32); face.rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(0.57, 0.07, 10, 40), brass, 0, 0, 0.05, clock);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(0.03, i % 3 ? 0.06 : 0.11, 0.02, mat('#1a1020'), Math.sin(a) * 0.44, Math.cos(a) * 0.44, 0.062, clock).rotation.z = -a; }
  brew.hands = [[0.27, 0.06], [0.42, 0.035]].map(([len, w]) => { const h = group(0, 0, 0.08, clock); box(w, len, 0.025, mat('#1a1020'), 0, len / 2 - 0.04, 0, h); return h; });
  cyl(0.06, 0.06, 4, wood('#6a3a24'), 2.55, 2.0, -1.45, g, 8);
}

/* ---------- 3. a family's room ---------- */
export const home = {};
{ const g = newSet('home', 240);
  const floor = add(new THREE.PlaneGeometry(16, 14), wood('#8a5a40', 7, 3), 0, 0, 1, g, false); floor.rotation.x = -Math.PI / 2;
  const paper = canvasTex(256, 256, (c) => { c.fillStyle = '#4f7a78'; c.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = k * 64 + 32, y = r * 64 + 32; c.fillStyle = 'rgba(255,238,200,.22)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.256) * 8, y + Math.sin(i * 1.256) * 8, 5, 0, 7); c.fill(); } } }, [8, 5]);
  const wm = mat('#ffffff', 0.9, 0, {map: paper});
  box(4.9, 10, 0.3, wm, -3.25, 5, -2.4, g); box(4.9, 10, 0.3, wm, 3.25, 5, -2.4, g); box(1.6, 1.25, 0.3, wm, 0, 0.625, -2.4, g); box(1.6, 7.1, 0.3, wm, 0, 6.45, -2.4, g);
  for (const dx of [-0.82, 0, 0.82]) box(dx ? 0.14 : 0.06, 1.75, 0.12, wood('#e8d8bc'), dx, 2.07, -2.24, g); for (const y of [1.22, 2.1, 2.92]) box(1.78, y === 2.1 ? 0.06 : 0.14, 0.12, wood('#e8d8bc'), 0, y, -2.24, g);
  home.outside = box(14, 9, 0.1, mat('#24345a', 0.8, 0, {emissive: '#182448', emissiveIntensity: 0.9}), 0, 3, -9, g, 0.01, false);
  box(1.4, 0.09, 0.8, wood('#a8704a'), -0.55, 0.72, -0.9, g); for (const x of [-1.15, 0.05]) for (const z of [-1.2, -0.6]) box(0.09, 0.72, 0.09, wood('#7a4a30'), x, 0.36, z, g);
  home.cups = [-0.9, -0.3].map((x) => cyl(0.09, 0.07, 0.15, mat('#f4ece0', 0.3), x, 0.85, -0.75, g, 14));
  home.candle = candle(-0.6, 0.76, -1.0, g, 1.1);
  const chair = (x, r) => { const c = group(x, 0, -0.55, g); c.rotation.y = r; box(0.5, 0.07, 0.5, wood('#8a5634'), 0, 0.42, 0, c); for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) box(0.06, 0.42, 0.06, wood('#6a3a24'), a, 0.21, b, c); for (const a of [-0.2, 0.2]) box(0.06, 0.65, 0.06, wood('#6a3a24'), a, 0.75, -0.22, c); box(0.46, 0.14, 0.05, wood('#8a5634'), 0, 0.98, -0.22, c); return c; };
  home.chairs = [chair(-1.55, 1.2), chair(0.55, -1.2)];
  box(0.9, 0.06, 0.2, wood('#8a5634'), 1.75, 2.3, -2.15, g); for (let i = 0; i < 3; i++) cyl(0.1, 0.12, 0.22, mat(['#d8884a', '#f4ece0', '#7a9ac4'][i], 0.35), 1.5 + i * 0.25, 2.44, -2.15, g, 12);
  const frame = box(0.62, 0.75, 0.06, brass, -1.75, 2.45, -2.2, g); box(0.5, 0.63, 0.02, mat('#7a5a6a'), 0, 0, 0.035, frame);
}

/* ---------- 4. the inquiry ---------- */
export const court = {};
{ const g = newSet('court', 360);
  const floor = add(new THREE.PlaneGeometry(16, 14), wood('#6a4030', 7, 3), 0, 0, 1, g, false); floor.rotation.x = -Math.PI / 2;
  box(16, 12, 0.3, mat('#3d5c4a', 0.9), 0, 6, -3, g, 0.01, false);
  for (let x = -6; x <= 6; x += 1.2) box(1.05, 1.7, 0.1, wood('#7a4428'), x, 0.95, -2.8, g, 0.04);
  for (const x of [-2.6, 2.6]) { cyl(0.2, 0.24, 6.5, stone, x, 3.25, -2.6, g, 20); box(0.6, 0.2, 0.6, stone, x, 6.5, -2.6, g); box(0.6, 0.2, 0.6, stone, x, 0.1, -2.6, g); }
  box(2.3, 1.25, 0.8, wood('#8a4a2c', 2, 1), 0, 0.62, -1.35, g, 0.05); box(2.5, 0.12, 0.95, wood('#a85e38', 2, 1), 0, 1.3, -1.35, g, 0.04); for (const x of [-0.7, 0, 0.7]) box(0.5, 0.75, 0.04, wood('#5a2e1c'), x, 0.6, -0.93, g, 0.03);
  court.block = box(0.34, 0.08, 0.26, wood('#4a2416'), 0.48, 1.4, -1.0, g);
  court.paper = box(0.42, 0.012, 0.3, mat('#fff4dc'), -0.35, 1.37, -1.0, g);
  const seal = cyl(0.55, 0.55, 0.12, brass, 0, 3.9, -2.8, g, 32); seal.rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(0.42, 0.05, 8, 30), wood('#6a3a24'), 0, 3.9, -2.72, g);
  for (const x of [-1.5, 1.5]) candle(x, 1.36, -1.35, g, 1.2);
  box(4.6, 0.1, 0.12, wood('#a85e38', 4, 1), 0, 0.72, 1.55, g); for (let x = -2.2; x <= 2.2; x += 0.44) cyl(0.035, 0.035, 0.68, wood('#7a4428'), x, 0.36, 1.55, g, 8);
}

/* ---------- 5. Parliament ---------- */
export const hall = {};
{ const g = newSet('hall', 480);
  const floor = add(new THREE.PlaneGeometry(18, 18), wood('#7a4a34', 8, 4), 0, 0, 0, g, false); floor.rotation.x = -Math.PI / 2;
  const rug = add(new THREE.PlaneGeometry(2.2, 10), mat('#8a2a30', 0.95), 0, 0.012, 0, g, false); rug.rotation.x = -Math.PI / 2;
  box(18, 13, 0.3, mat('#b89a70', 0.9), 0, 6.5, -5.2, g, 0.01, false);
  for (const x of [-3.6, 0, 3.6]) { box(1.4, 3.6, 0.08, mat('#cfe6ff', 0.4, 0, {emissive: '#7aa0d8', emissiveIntensity: 0.9}), x, 4.2, -5.02, g); const a = add(new THREE.TorusGeometry(0.78, 0.13, 8, 24, Math.PI), stone, x, 6, -4.95, g); for (const dx of [-0.76, 0, 0.76]) box(dx ? 0.15 : 0.07, 3.7, 0.08, stone, x + dx, 4.2, -4.95, g); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { box(1.0, 0.34 + k * 0.38, 7.5, wood('#6a3626', 1, 4), s * (2.0 + k * 0.82), (0.34 + k * 0.38) / 2, -1.2, g, 0.04); box(0.62, 0.14, 7.4, mat('#a8323a', 0.75), s * (1.92 + k * 0.82), 0.41 + k * 0.38, -1.2, g, 0.07); }
  box(1.3, 1.2, 0.8, wood('#8a4a2c'), 0, 0.6, -4.2, g, 0.06); box(1.1, 1.5, 0.15, mat('#a8323a', 0.7), 0, 1.9, -4.55, g, 0.1); add(new THREE.TorusGeometry(0.2, 0.05, 8, 24), brass, 0, 2.45, -4.45, g);
  for (const x of [-1.7, 1.7]) lampPost(x, -3.6, g);
}

/* ---------- 6. the brewery owner's office ---------- */
export const office = {coins: []};
{ const g = newSet('office', 600);
  const floor = add(new THREE.PlaneGeometry(16, 14), wood('#8a5a38', 7, 3), 0, 0, 1, g, false); floor.rotation.x = -Math.PI / 2;
  const stripes = canvasTex(256, 256, (c) => { c.fillStyle = '#6a2a44'; c.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 64) { c.fillStyle = '#7e3452'; c.fillRect(x, 0, 30, 256); c.fillStyle = '#c89a4a'; c.fillRect(x + 34, 0, 3, 256); } }, [9, 1]);
  box(14, 10, 0.3, mat('#ffffff', 0.85, 0, {map: stripes}), 0, 5, -2.4, g, 0.01, false); box(14, 1.2, 0.12, wood('#7a4428', 12, 1), 0, 0.6, -2.18, g);
  const fire = office.fire = group(1.7, 0, -2.05, g); box(1.5, 1.35, 0.35, stone, 0, 0.67, 0, fire, 0.05); box(1.7, 0.14, 0.5, stone, 0, 1.4, 0.03, fire); box(0.95, 0.85, 0.05, mat('#1a0e10'), 0, 0.45, 0.18, fire);
  office.flames = [0, 1, 2, 3].map((i) => { const f = add(new THREE.ConeGeometry(0.13, 0.45, 8), new THREE.MeshBasicMaterial({color: i % 2 ? '#ff5a12' : '#ffa21a', toneMapped: false}), -0.3 + i * 0.2, 0.3, 0.24, fire, false); return f; }); glowSprite(0, 0.45, 0.4, 1.5, fire);
  const frame = box(1.1, 1.35, 0.1, brass, -1.4, 2.7, -2.18, g); box(0.9, 1.15, 0.04, mat('#3a5a6a'), 0, 0, 0.055, frame); barrel(0, -0.4, 0.09, frame, 0.6).scale.z = 0.12;
  box(1.9, 0.1, 0.8, wood('#a85e34', 2, 1), 0, 0.78, -0.45, g, 0.04); box(1.8, 0.7, 0.07, wood('#7a3e24', 2, 1), 0, 0.4, -0.12, g); for (const x of [-0.85, 0.85]) box(0.1, 0.75, 0.7, wood('#6a3420'), x, 0.37, -0.45, g);
  const coin = new THREE.CylinderGeometry(0.075, 0.075, 0.022, 16);
  for (let i = 0; i < 70; i++) { const stack = i % 7, x = -0.7 + stack * 0.2 + (stack > 3 ? 0.12 : 0), n = Math.floor(i / 7); if (n > 2 + ((stack * 3) % 7)) continue; const c = add(coin, brass, x + (rr(i, 91) - 0.5) * 0.012, 0.845 + n * 0.023, -0.2 - (stack % 2) * 0.18, g); office.coins.push(c); }
  candle(0.78, 0.83, -0.6, g, 1.1);
  box(0.75, 0.55, 0.5, mat('#2f4a5a', 0.35, 0.7), -1.75, 0.28, -1.2, g, 0.05); for (let i = 0; i < 25; i++) add(coin, brass, -1.75 + (rr(i, 92) - 0.5) * 0.55, 0.57 + rr(i, 93) * 0.07, -1.2 + (rr(i, 94) - 0.5) * 0.3, g).rotation.set(rr(i, 95), 0, rr(i, 96));
}

/* ---------- light ---------- */
export const hemi = new THREE.HemisphereLight('#b8d4ff', '#a8684a', 1.4); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffe2bc', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 9, bottom: -8, near: 1, far: 60}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; scene.add(sun, sun.target);
// four real lamps, moved to wherever the flames of the current place are
export const lamps = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ffa850', 0, 9, 1.5); scene.add(l); return l; });
