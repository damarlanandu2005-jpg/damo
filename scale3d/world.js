// Places for the weighing-machine video, built by code. Each place is its own set, far apart on x.
// shop: old-goods shop (x 0). park: park gate (x 400). home: the bride's house (x 800). gym: gym front (x 1200).
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import teUrl from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-telugu-700-normal.woff2';
import laUrl from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-latin-700-normal.woff2';
export {THREE};
let seed = 91; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (i, k) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5; return s - Math.floor(s); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y, o = 5) => { let s = 0, a = 0.5; for (let k = 0; k < o; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };

const TAU = Math.PI * 2;
export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#2a3048', 0.01);

/* ---------- helpers ---------- */
export const mat = (color, rough = 0.85, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
export const add = (g, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
export const box = (w, h, d, m, x, y, z, p = scene, r = 0.02, cast = true) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p, cast);
export const cyl = (r1, r2, h, m, x, y, z, p = scene, s = 20) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
export const ball = (r, m, x, y, z, p = scene, cast = true) => add(new THREE.SphereGeometry(r, 16, 12), m, x, y, z, p, cast);
export const group = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
const glowMat = (color, op = 1) => new THREE.MeshBasicMaterial({color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false});

/* ---------- the font (Telugu + Latin halves of Baloo Tammudu 2) ---------- */
export const fontReady = Promise.all([
  new FontFace('BT2', `url(${teUrl})`, {weight: '700', unicodeRange: 'U+0951-0952,U+0964-0965,U+0C00-0C7F,U+1CDA,U+1CF2,U+200C-200D,U+25CC'}).load(),
  new FontFace('BT2', `url(${laUrl})`, {weight: '700', unicodeRange: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}).load(),
]).then((fs) => fs.forEach((f) => document.fonts.add(f)));

/* ---------- painted skies (also used as reflections) ---------- */
function makeSky(stops, cloudDark, cloudLit, cover, o = {}) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w) * Math.PI * 2; let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (y > (o.low ?? 0.015) && cover) { const dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az), s = 1 / (Math.abs(y) + 0.16);
        const d = fbm(dx * s * 1.4 + 3.1, dz * s * 2.6 + 7.7), cv = clamp((d - (o.th ?? 0.42)) * 3.2) * clamp((y - 0.015) * 14) * cover;
        const lit = clamp((fbm(dx * s * 1.4 + 2.96, dz * s * 2.6 + 7.56) - d) * 7 + 0.5); col = col.map((v, n) => lerp(v, lerp(cloudDark[n], cloudLit[n], lit), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < (o.stars ?? 0); i++) { x.fillStyle = `rgba(255,255,240,${0.3 + rnd() * 0.6})`; x.fillRect(rnd() * w, rnd() * h * 0.4, 1 + rnd(), 1 + rnd()); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
/* ---------- soft sprites ---------- */
const radial = (stops) => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 63); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const glowT = radial([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]);
export const glowSprite = (x, y, z, s, p = scene, color = '#ffffff', op = 1) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: op, toneMapped: false})); o.position.set(x, y, z); o.scale.setScalar(s); p.add(o); return o; };
const smokeT = radial([[0, 'rgba(255,255,255,.65)'], [0.5, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']]);
export function smokeSet(p, x, y, z, n = 8, color = '#9a96a0') { const g = group(x, y, z, p); g.userData.puffs = [...Array(n)].map(() => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: smokeT, color, transparent: true, depthWrite: false, opacity: 0})); g.add(o); return o; }); return g; }
export function smokeUpdate(g, t, on = 1, rise = 1.2, size = 0.5) { g.userData.puffs.forEach((o, i) => { const u = ((t * 0.35 + i / g.userData.puffs.length) % 1); o.position.set(Math.sin(u * 5 + i * 2.1) * 0.2 * u + u * 0.3, u * rise, Math.cos(u * 4 + i) * 0.1); o.scale.setScalar(size * (0.4 + u * 1.5)); o.material.opacity = 0.45 * on * Math.sin(u * Math.PI) ** 1.3; }); }
export const SKY = {
  day: makeSky([[-1, [90, 100, 110]], [0, [236, 240, 246]], [0.18, [160, 205, 250]], [1, [70, 140, 230]]], [215, 225, 240], [255, 255, 255], 0.5, {th: 0.5}),
};
const LABELS = [];   // text textures are drawn again once the font has loaded
const label = (txt, w, h, bg, fg, size, o = {}) => { const draw = (c) => { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, o.r ?? 30); c.fill(); if (o.edge) { c.lineWidth = 10; c.strokeStyle = o.edge; c.stroke(); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${size}px BT2, sans-serif`; txt.split('\n').forEach((s, i, a) => c.fillText(s, w / 2, h / 2 + size * 0.1 + (i - (a.length - 1) / 2) * size * 1.15)); }; const t = canvasTex(w, h, draw); LABELS.push([t, draw]); return t; };
export const redrawLabels = () => LABELS.forEach(([t, draw]) => { const c = t.image.getContext('2d'); c.clearRect(0, 0, t.image.width, t.image.height); draw(c); t.needsUpdate = true; });


export const SETS = {};
export function screenTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return {c, g: c.getContext('2d'), t}; }

/* ---------- painted surfaces ---------- */
const speck = (c, w, h, n, a = 0.07) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},${a})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); } };
const paint = (col, rep) => canvasTex(256, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 256); speck(c, 256, 256, 3500); }, rep);
const tiles = (col, rep, grout = 'rgba(80,60,40,.35)') => canvasTex(256, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 256); c.strokeStyle = grout; c.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } speck(c, 256, 256, 2500); }, rep);
const sheet = (w, h, m, x, y, z, p) => add(new THREE.PlaneGeometry(w, h), m, x, y, z, p, false);
const floor = (w, d, m, x, y, z, p) => { const f = sheet(w, d, m, x, y, z, p); f.rotation.x = -Math.PI / 2; return f; };
const T = (map, r = 0.9, o = {}) => mat('#ffffff', r, 0, {map, ...o});
const flat = (map) => new THREE.MeshBasicMaterial({map, toneMapped: false});
const sign = (p, txt, w, h, x, y, z, bg, fg, size, edge = '#ffd23a') => sheet(w, h, flat(label(txt, Math.round(w * 420), Math.round(h * 420), bg, fg, size, {r: 28, edge})), x, y, z, p);
const wood = mat('#8a5a34', 0.7), dwood = mat('#5a3a22', 0.7), gold = mat('#e8b83a', 0.3, 0.7), steel = mat('#9aa0ac', 0.45, 0.6), black = mat('#22222a', 0.6);
const flower = (p, a, b, sag, n, cols, r = 0.04) => { for (let i = 0; i <= n; i++) { const u = i / n; ball(r, mat(cols[i % cols.length], 0.8, 0, {flatShading: true}), lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u), p, false); } };
function tree(p, x, z, s = 1) { const g = group(x, 0, z, p); g.scale.setScalar(s); cyl(0.12, 0.18, 1.6, dwood, 0, 0.8, 0, g, 10); [[0, 2.1, 0, 0.75], [-0.55, 1.75, 0.1, 0.5], [0.55, 1.8, -0.1, 0.52], [0.1, 2.65, 0, 0.5]].forEach(([a, b, c, r], i) => add(new THREE.IcosahedronGeometry(r, 1), mat(['#4a9a3a', '#5aaa44', '#3f8a38', '#66b04a'][i], 0.9, 0, {flatShading: true}), a, b, c, g)); return g; }

/* ---------- the hero: a platform weighing machine with a big round dial. set(kg) turns the needle ---------- */
export function makeScale(p, x = 0, y = 0, z = 0) {
  const g = group(x, y, z, p), U = g.userData, body = mat('#d8342c', 0.45, 0.2);
  box(0.74, 0.1, 0.56, body, 0, 0.05, 0, g, 0.03); box(0.64, 0.025, 0.46, mat('#3a3a44', 0.7, 0.3), 0, 0.118, 0, g, 0.008);
  for (let i = -2; i <= 2; i++) box(0.02, 0.008, 0.4, steel, i * 0.11, 0.138, 0, g, 0.003);
  const head = group(0.5, 0, -0.24, g); U.head = head;
  cyl(0.045, 0.06, 1.62, body, 0, 0.81, 0, head, 14); box(0.2, 0.06, 0.2, body, 0, 0.03, 0, head, 0.02); box(0.2, 0.05, 0.09, body, -0.09, 0.07, 0.05, head, 0.01);
  const dial = group(0, 1.92, 0, head); U.dial = dial;
  const rim = cyl(0.37, 0.37, 0.14, body, 0, 0, 0, dial, 36); rim.rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.345, 0.025, 8, 40), gold, 0, 0, 0.075, dial);
  U.scr = screenTex(384, 384); const face = add(new THREE.CircleGeometry(0.335, 40), flat(U.scr.t), 0, 0, 0.095, dial, false); face.receiveShadow = false;
  U.last = null; U.set = (kg, hot = false) => { const key = `${kg.toFixed(1)}|${hot}`; if (key === U.last) return; U.last = key; drawDial(U.scr, kg, hot); };
  U.set(0); return g;
}
export function drawDial({c, g, t}, kg, hot) {
  const W = c.width, R = W / 2; g.fillStyle = hot ? '#fff3a8' : '#fffdf6'; g.fillRect(0, 0, W, W);
  g.save(); g.translate(R, R); g.strokeStyle = '#17101a'; g.fillStyle = '#17101a';
  for (let i = 0; i <= 30; i++) { const a = Math.PI * (0.75 + 1.5 * i / 30); g.lineWidth = i % 5 === 0 ? 8 : 3; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93); g.lineTo(Math.cos(a) * R * (i % 5 === 0 ? 0.78 : 0.85), Math.sin(a) * R * (i % 5 === 0 ? 0.78 : 0.85)); g.stroke(); }
  const a = Math.PI * (0.75 + 1.5 * clamp(kg / 150)); g.strokeStyle = '#e8201c'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.7); g.stroke();
  g.fillStyle = '#17101a'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 128px BT2, sans-serif'; g.fillStyle = '#17101a'; g.fillText(String(Math.round(kg)), 0, R * 0.5);
  g.font = '700 44px BT2, sans-serif'; g.fillText('KG', 0, -R * 0.38); g.restore(); t.needsUpdate = true;
}
// a signboard on two legs; U.show(i) swaps what is written on it
function standBoard(p, x, z, texts, w = 0.95, h = 0.72, y = 1.05) {
  const g = group(x, 0, z, p); for (const s of [-1, 1]) box(0.06, y + h / 2, 0.06, wood, s * (w / 2 - 0.08), (y + h / 2) / 2, -0.05, g, 0.01);
  box(w + 0.06, h + 0.06, 0.05, dwood, 0, y, 0, g, 0.015);
  const faces = texts.map(([txt, size]) => sign(g, txt, w, h, 0, y, 0.048, '#fff4d0', '#a81818', size, '#2a6ab8'));
  g.userData.show = (i) => faces.forEach((f, k) => { f.visible = k === i; }); g.userData.show(0); return g;
}

/* ---------- SET 1: the old-goods shop ---------- */
function makeShop() {
  const g = group(0, 0, 0), U = g.userData;
  floor(10, 12, T(paint('#a08868', [8, 8])), 0, 0, 2, g);
  const wm = T(paint('#6a9a94', [3, 1])); sheet(10, 6.4, wm, 0, 3.2, -2.6, g);
  for (const sd of [-1, 1]) { const w = sheet(12, 6.4, wm, sd * 3.4, 3.2, 3.4, g); w.rotation.y = -sd * Math.PI / 2; }
  sign(g, 'పాత సామాన్ల కొట్టు', 2.2, 0.46, 0, 2.82, -2.33, '#2a3a8a', '#fff4d0', 88);
  for (const y of [0.95, 1.75, 2.45]) box(4.6, 0.06, 0.4, wood, 0, y, -2.36, g, 0.01);
  for (const x of [-2.3, 0, 2.3]) box(0.08, 2.5, 0.42, dwood, x, 1.25, -2.36, g, 0.01);
  const cols = ['#c8342c', '#3a6ab8', '#e8a030', '#2a8a5a', '#8a5ab8', '#c8c0b0', '#6a7080'];
  [0.0, 0.98, 1.78, 2.48].forEach((y, row) => { for (let i = 0; i < 9; i++) { const x = -2.0 + i * 0.5 + (rnd() - 0.5) * 0.1, k = (i + row * 3) % 5, col = mat(cols[(i * 3 + row) % cols.length], 0.7), z = -2.34;
    if (row === 0 && Math.abs(x) < 0.5) continue;
    if (k === 0) { box(0.36, 0.3, 0.26, col, x, y + 0.15, z, g, 0.04); box(0.24, 0.18, 0.012, black, x - 0.03, y + 0.16, z + 0.14, g, 0.003); cyl(0.006, 0.006, 0.22, steel, x + 0.08, y + 0.4, z, g, 6).rotation.z = -0.5; }
    else if (k === 1) { cyl(0.1, 0.13, 0.24, col, x, y + 0.12, z, g, 14); cyl(0.07, 0.07, 0.05, col, x, y + 0.27, z, g, 14); }
    else if (k === 2) { add(new THREE.TorusGeometry(0.15, 0.04, 8, 20), black, x, y + 0.19, z, g); }
    else if (k === 3) { box(0.34, 0.2, 0.2, col, x, y + 0.1, z, g, 0.03); for (const s of [-1, 1]) { const d = cyl(0.05, 0.05, 0.012, steel, x + s * 0.09, y + 0.1, z + 0.115, g, 14); d.rotation.x = Math.PI / 2; } }
    else { box(0.18, 0.22, 0.18, col, x, y + 0.11, z, g, 0.02); box(0.2, 0.18, 0.2, mat(cols[(i + 2) % 7], 0.7), x + 0.02, y + 0.32, z, g, 0.02); } } });
  // a junk heap on the right and a table fan, a steel trunk on the left
  const tr = group(-1.65, 0, -1.2, g); box(0.8, 0.4, 0.45, mat('#4a6a8a', 0.5, 0.5), 0, 0.2, 0, tr, 0.04); box(0.84, 0.06, 0.49, steel, 0, 0.43, 0, tr, 0.02);
  const fan = group(-1.65, 0.46, -1.2, g); cyl(0.12, 0.15, 0.05, black, 0, 0.025, 0, fan, 14); cyl(0.02, 0.02, 0.3, steel, 0, 0.2, 0, fan, 8); add(new THREE.TorusGeometry(0.2, 0.012, 6, 24), steel, 0, 0.47, 0.04, fan); for (let i = 0; i < 3; i++) { const b = box(0.07, 0.16, 0.012, mat('#c8d8e0', 0.5), Math.sin(i / 3 * TAU) * 0.09, 0.47 + Math.cos(i / 3 * TAU) * 0.09, 0.02, fan, 0.004); b.rotation.z = -i / 3 * TAU; }
  [[1.75, 0.18, -1.3, '#c8a060'], [1.55, 0.5, -1.35, '#a87a48'], [2.1, 0.18, -1.0, '#b08850'], [1.9, 0.52, -1.1, '#c8a060']].forEach(([x, y, z, c], i) => { const b = box(0.46, 0.34, 0.4, mat(c, 0.9), x, y, z, g, 0.015); b.rotation.y = (i - 1.5) * 0.15; box(0.1, 0.38, 0.44, mat('#7a5a34', 0.9), x, y, z, g, 0.005).rotation.y = b.rotation.y; });
  U.dust = group(0, 0, 0, g);
  return g;
}

/* ---------- SET 2: the park gate ---------- */
function makePark() {
  const g = group(400, 0, 0), U = g.userData;
  floor(40, 30, T(paint('#b8a488', [20, 15]), 0.95), 0, 0, 0, g);
  floor(40, 3.4, T(paint('#70686a', [20, 2])), 0, 0.016, 5.4, g);
  floor(40, 8, T(canvasTex(256, 256, (c) => { c.fillStyle = '#7ab04a'; c.fillRect(0, 0, 256, 256); speck(c, 256, 256, 5000, 0.12); }, [24, 5])), 0, 0.018, -7.2, g);
  // the gate: two pillars, an arch with the park name, railings both sides
  const stone = mat('#d8b890', 0.85);
  for (const sd of [-1, 1]) { box(0.42, 2.9, 0.42, stone, sd * 1.55, 1.45, -3.0, g, 0.04); box(0.54, 0.14, 0.54, mat('#b8885a', 0.8), sd * 1.55, 2.97, -3.0, g, 0.03); ball(0.17, gold, sd * 1.55, 3.2, -3.0, g);
    for (let i = 0; i < 26; i++) cyl(0.022, 0.022, 1.1, mat('#2a5a3a', 0.5, 0.4), sd * (1.85 + i * 0.22), 0.57, -3.0, g, 8);
    for (const y of [0.35, 1.0]) box(5.6, 0.05, 0.05, mat('#2a5a3a', 0.5, 0.4), sd * 4.6, y, -3.0, g, 0.01); }
  box(3.5, 0.52, 0.2, mat('#2a6a4a', 0.7), 0, 3.34, -3.0, g, 0.04); sign(g, 'గాంధీ పార్క్', 2.3, 0.44, 0, 3.34, -2.88, '#fff4d0', '#1e5a2a', 98, '#c8a040');
  for (const [x, z, s] of [[-3.0, -4.6, 1.3], [-1.6, -6.2, 1.5], [0.5, -7.0, 1.2], [2.0, -5.0, 1.4], [3.8, -4.2, 1.1], [-4.8, -3.8, 1.0], [4.8, -6.0, 1.6], [-0.9, -4.6, 0.9]]) tree(g, x, z, s);
  for (const [x, z] of [[-0.55, -4.2], [0.9, -5.2]]) { const b = group(x, 0, z, g); box(1.0, 0.07, 0.32, wood, 0, 0.42, 0, b, 0.02); box(1.0, 0.3, 0.05, wood, 0, 0.68, -0.16, b, 0.02); for (const s of [-1, 1]) box(0.07, 0.4, 0.3, black, s * 0.4, 0.2, 0, b, 0.01); }
  for (let i = 0; i < 60; i++) { const x = (rnd() - 0.5) * 12, z = -3.5 - rnd() * 3; ball(0.05, mat(['#f04a5a', '#f4d040', '#fff4e0', '#e87ac0'][i % 4], 0.8), x, 0.07, z, g, false); }
  // lamp post and a balloon seller's bunch
  const lp = group(2.55, 0, -1.6, g); cyl(0.04, 0.06, 2.8, black, 0, 1.4, 0, lp, 10); ball(0.13, mat('#fff6c0', 0.4, 0, {emissive: '#fff0a0', emissiveIntensity: 0.4}), 0, 2.9, 0, lp);
  U.board = standBoard(g, -1.12, -0.55, [['జపాన్ మెషిన్\nబరువు చూసుకోండి\n₹10', 41], ['జపాన్ మెషిన్\nబరువు చూసుకోండి\n₹20', 41]], 0.9, 0.7, 0.95);
  U.scale = makeScale(g, 0, 0, 0);
  return g;
}

/* ---------- SET 3: the bride's house ---------- */
function makeHome() {
  const g = group(800, 0, 0), U = g.userData;
  floor(10, 12, T(tiles('#e8d0a8', [8, 9]), 0.45), 0, 0, 2, g);
  const wm = T(paint('#f0c878', [3, 1])); sheet(10, 6.4, wm, 0, 3.2, -2.6, g);
  for (const sd of [-1, 1]) { const w = sheet(12, 6.4, wm, sd * 3.4, 3.2, 3.4, g); w.rotation.y = -sd * Math.PI / 2; }
  for (const s of [-1, 1]) box(2.74, 0.28, 0.05, mat('#a8402c', 0.8), s * 2.03, 0.14, -2.54, g, 0.01);
  // a doorway with a mango-leaf toran and marigolds
  box(1.2, 2.3, 0.08, dwood, 0, 1.15, -2.56, g, 0.02); for (const s of [-1, 1]) box(0.5, 2.1, 0.04, wood, s * 0.27, 1.08, -2.5, g, 0.02);
  for (let i = 0; i < 13; i++) { const x = -0.66 + i * 0.11, l = add(new THREE.ConeGeometry(0.045, 0.19, 4), mat(i % 2 ? '#3a8a3a' : '#4aa844', 0.8), x, 2.27, -2.44, g, false); l.rotation.x = Math.PI; }
  flower(g, [-0.72, 2.42, -2.46], [0.72, 2.42, -2.46], 0, 26, ['#f08a24', '#f4d040']); for (const s of [-1, 1]) flower(g, [s * 0.72, 2.4, -2.46], [s * 0.72, 0.7, -2.46], 0, 22, ['#f08a24', '#f4d040']);
  for (const [x, y, c] of [[-1.55, 2.2, '#c8342c'], [1.55, 2.2, '#2a6ab8'], [-2.4, 1.9, '#2a8a5a'], [2.4, 1.9, '#e8a030']]) { box(0.55, 0.68, 0.04, gold, x, y, -2.565, g, 0.01); box(0.45, 0.58, 0.02, mat(c, 0.7), x, y, -2.535, g, 0.005); ball(0.11, mat('#ffffff', 0.5), x, y + 0.08, -2.49, g, false); }
  for (let i = 0; i < 6; i++) flower(g, [-3 + i, 3.5, -2.5], [-2 + i, 3.5, -2.5], 0.25, 12, ['#f08a24', '#fff4e0', '#f4d040']);
  const banner = sign(g, 'నిశ్చితార్థం', 1.9, 0.46, 0, 2.66, -2.54, '#a81848', '#ffe08a', 96); U.banner = banner;
  // a rug, a sofa on the left, a side table with sweets, a brass lamp
  const rugT = canvasTex(256, 256, (c) => { c.fillStyle = '#a82c3a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#f4d040'; c.lineWidth = 12; c.strokeRect(14, 14, 228, 228); c.lineWidth = 5; c.strokeRect(34, 34, 188, 188); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(128, 128, 18 + i * 14, 0, TAU); c.stroke(); } });
  floor(2.6, 2.0, T(rugT), 0, 0.018, 0.1, g);
  const sofa = group(-1.75, 0, -1.9, g), sm = mat('#3a6a8a', 0.9); box(1.5, 0.3, 0.6, sm, 0, 0.3, 0, sofa, 0.08); box(1.5, 0.65, 0.18, sm, 0, 0.68, -0.27, sofa, 0.08); for (const s of [-1, 1]) box(0.18, 0.4, 0.62, sm, s * 0.78, 0.45, 0, sofa, 0.07); for (const s of [-1, 1]) box(0.4, 0.34, 0.12, mat('#f4d040', 0.9), s * 0.4, 0.62, -0.12, sofa, 0.06);
  const tb = group(1.9, 0, -1.8, g); cyl(0.36, 0.36, 0.05, wood, 0, 0.6, 0, tb, 20); cyl(0.05, 0.08, 0.58, dwood, 0, 0.29, 0, tb, 10); cyl(0.24, 0.2, 0.04, steel, 0, 0.65, 0, tb, 18); [[0, 0], [-0.1, 0.04], [0.1, -0.02], [0.02, -0.11], [0.0, 0.1]].forEach(([a, b]) => ball(0.055, mat('#f0a020', 0.8), a, 0.71, b, tb)); ball(0.055, mat('#f0a020', 0.8), 0, 0.8, 0, tb);
  const lamp = group(-2.55, 0, -0.9, g); cyl(0.14, 0.2, 0.07, gold, 0, 0.035, 0, lamp, 14); cyl(0.025, 0.03, 1.1, gold, 0, 0.6, 0, lamp, 10); cyl(0.15, 0.05, 0.09, gold, 0, 1.18, 0, lamp, 14); glowSprite(0, 1.3, 0, 0.24, lamp, '#ffb040', 0.9);
  // the chair that will break: seat, back and four legs that can fly apart
  const chair = group(0, 0, 0, g); U.chair = chair; const cm = mat('#f4ecd8', 0.6);
  const part = (w, h, d, m, x, y, z, vx, vz, spin) => { const o = box(w, h, d, m, x, y, z, chair, 0.015); o.userData.home = [x, y, z, vx, vz, spin]; return o; };
  part(0.52, 0.07, 0.48, cm, 0, 0.44, 0, 0.25, 0.2, 0.35); part(0.52, 0.6, 0.06, cm, 0, 0.8, -0.23, -0.1, -0.25, -1.5); part(0.54, 0.08, 0.08, gold, 0, 1.12, -0.23, -0.55, -0.1, 2.4);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => part(0.05, 0.42, 0.05, gold, a * 0.22, 0.21, b * 0.2, a * 0.5, b * 0.35, a * 1.55));
  chair.userData.break = (u) => { for (const o of chair.children) { const [x, y, z, vx, vz, spin] = o.userData.home, e = Math.min(1, u * 1.4), low = o.scale.y * (o.geometry.parameters ? 0.04 : 0.04); o.position.set(x + vx * e, lerp(y, 0.06, e * e) + Math.sin(Math.PI * Math.min(1, u * 1.4)) * 0.12 * Math.abs(spin) * 0.3, z + vz * e); o.rotation.z = spin * e; } };
  U.scale = makeScale(g, 0, 0, 0);
  return g;
}

/* ---------- SET 4: the gym front ---------- */
function makeGym() {
  const g = group(1200, 0, 0), U = g.userData;
  floor(30, 16, T(tiles('#a8a4a0', [20, 10])), 0, 0, 0, g);
  floor(30, 3.0, T(paint('#5c5860', [16, 2])), 0, 0.016, 4.6, g);
  const wall = T(paint('#34405a', [4, 2])); sheet(12, 7.0, wall, 0, 3.5, -2.4, g);
  box(3.8, 0.62, 0.12, mat('#e8501c', 0.6), 0, 3.15, -2.33, g, 0.03); sign(g, 'పవర్ జిమ్', 2.6, 0.54, 0, 3.15, -2.25, '#17101a', '#ffd23a', 108, '#e8501c');
  // glass door and two windows with posters of strong stick arms
  box(1.3, 2.3, 0.06, steel, 0.0, 1.15, -2.37, g, 0.02); for (const s of [-1, 1]) { box(0.56, 2.1, 0.04, mat('#7ac0e0', 0.1, 0.4), s * 0.3, 1.1, -2.31, g, 0.01); box(0.05, 0.5, 0.05, gold, s * 0.07, 1.15, -2.27, g, 0.01); }
  const poster = (k) => canvasTex(256, 360, (c) => { c.fillStyle = k ? '#f4d040' : '#e8501c'; c.fillRect(0, 0, 256, 360); c.strokeStyle = '#17101a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 150); c.lineTo(128, 250); c.moveTo(128, 175); c.lineTo(70, 175); c.lineTo(66, 118); c.moveTo(128, 175); c.lineTo(186, 175); c.lineTo(190, 118); c.moveTo(128, 250); c.lineTo(92, 330); c.moveTo(128, 250); c.lineTo(164, 330); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 96, 46, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#17101a'; for (const s of [-1, 1]) { c.beginPath(); c.arc(128 + s * 16, 90, 6, 0, TAU); c.fill(); c.beginPath(); c.arc(128 + s * 62, 140 - 10, 20, 0, TAU); c.fill(); } });
  for (const [x, k] of [[-1.6, 0], [1.6, 1]]) { box(1.05, 1.45, 0.05, steel, x, 1.55, -2.37, g, 0.02); sheet(0.95, 1.35, flat(poster(k)), x, 1.55, -2.32, g); }
  for (const [x, z] of [[-1.7, -1.4], [1.9, -1.5], [2.3, -0.9]]) { const d = group(x, 0.14, z, g); const bar = cyl(0.03, 0.03, 0.6, steel, 0, 0, 0, d, 10); bar.rotation.z = Math.PI / 2; for (const s of [-1, 1]) for (const [o, r] of [[0.22, 0.14], [0.3, 0.1]]) { const w = cyl(r, r, 0.07, black, s * o, 0, 0, d, 18); w.rotation.z = Math.PI / 2; } }
  for (const x of [-3.4, 3.4]) { cyl(0.3, 0.24, 0.5, mat('#a85a34', 0.9), x, 0.25, -1.9, g, 16); add(new THREE.IcosahedronGeometry(0.42, 1), mat('#4a9a3a', 0.9, 0, {flatShading: true}), x, 0.8, -1.9, g); }
  U.board = standBoard(g, -1.12, -0.55, [['బరువు చూసుకోండి\n₹10', 43]], 0.9, 0.6, 0.9);
  U.scale = makeScale(g, 0, 0, 0);
  return g;
}
SETS.shop = {x: 0, g: makeShop()}; SETS.park = {x: 400, g: makePark()}; SETS.home = {x: 800, g: makeHome()}; SETS.gym = {x: 1200, g: makeGym()};
SETS.shop.g.userData.scale = makeScale(SETS.shop.g, 0, 0, -0.35);
SETS.shop.g.userData.scale2 = makeScale(SETS.shop.g, 0, 0, -0.35);
/* ---------- lights shared by all sets ---------- */
export const hemi = new THREE.HemisphereLight('#a0b0d0', '#3a3a40', 1.0); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffd8b0', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.028;
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 70}); scene.add(sun, sun.target);
export const spot = new THREE.SpotLight("#fff2d0", 0, 14, 0.45, 0.5, 1.2); scene.add(spot, spot.target);
/* ---------- glowing particles ---------- */
export function particles(p, n, color, size) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), glowMat(color, 1), n); m.frustumCulled = false; m.count = 0; p.add(m); return m; }
const _o = new THREE.Object3D();
export function setInst(m, list) { m.count = list.length; list.forEach(([x, y, z, s, sy, rx = 0, rz = 0], i) => { _o.position.set(x, y, z); _o.scale.set(s, s * (sy ?? 1), s); _o.rotation.set(rx, 0, rz); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; }
export const flashL = new THREE.PointLight('#f4f8ff', 0, 8, 1.2); scene.add(flashL);
