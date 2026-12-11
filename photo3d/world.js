// Places for the memory-card video, built by code. Each place is its own set, far apart on x.
// studio: the photographer's small photo studio (x 0). wedding: the wedding mandapam (x 400).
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
const label = (txt, w, h, bg, fg, size, o = {}) => { const draw = (c) => { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, o.r ?? 30); c.fill(); if (o.edge) { c.lineWidth = 10; c.strokeStyle = o.edge; c.stroke(); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${size}px BT2, sans-serif`; txt.split('\n').forEach((s, i, a) => c.fillText(s, w / 2, h / 2 + (i - (a.length - 1) / 2) * size * 1.1)); }; const t = canvasTex(w, h, draw); LABELS.push([t, draw]); return t; };
export const redrawLabels = () => LABELS.forEach(([t, draw]) => { const c = t.image.getContext('2d'); c.clearRect(0, 0, t.image.width, t.image.height); draw(c); t.needsUpdate = true; });

/* ---------- a digital clock whose screen we redraw ---------- */
export function screenTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return {c, g: c.getContext('2d'), t}; }
export function drawTime(S, txt, col = '#ff4a3a', bg = '#140c10') { const {c, g, t} = S; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 18; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${c.height * 0.62}px BT2, sans-serif`; g.fillText(txt, c.width / 2, c.height * 0.56); g.shadowBlur = 0; t.needsUpdate = true; }

/* ---------- painted surfaces ---------- */
const floorT = canvasTex(256, 256, (c) => { c.fillStyle = '#a8503a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(60,20,10,.35)'; c.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,220,200' : '40,10,0'},.07)`; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [8, 6]);
const wallT = canvasTex(512, 512, (c) => { c.fillStyle = '#a8d0c0'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9; i++) { const x = rnd() * 512, y = rnd() * 512, r = 30 + rnd() * 70, g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(110,130,100,.35)'); g.addColorStop(1, 'rgba(110,130,100,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 3000; i++) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(rnd() * 512, rnd() * 512, 2, 2); } }, [3, 1]);
const blanketT = canvasTex(256, 256, (c) => { c.fillStyle = '#c8402e'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#f0c040'; c.lineWidth = 8; for (let i = 0; i < 256; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); } c.strokeStyle = '#2a3a8a'; c.lineWidth = 6; for (let i = 16; i < 256; i += 32) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } });
const woodT = canvasTex(256, 512, (c) => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(60,30,10,${0.15 + rnd() * 0.2})`; c.lineWidth = 2 + rnd() * 3; c.beginPath(); const x = rnd() * 256; c.moveTo(x, 0); c.bezierCurveTo(x + 10, 170, x - 10, 340, x + 5, 512); c.stroke(); } });
const grassT = canvasTex(256, 256, (c) => { c.fillStyle = '#7ab04a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(60,110,30,.35)' : 'rgba(180,210,110,.3)'; c.fillRect(rnd() * 256, rnd() * 256, 2, 3); } }, [30, 30]);
const roadT = canvasTex(256, 256, (c) => { c.fillStyle = '#8a8478'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},.08)`; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [20, 2]);
export const chrome = mat('#e8ecf2', 0.25, 0.9);
export const SETS = {};
const tileT = canvasTex(256, 256, (c) => { c.fillStyle = '#d8d2c4'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(90,80,70,.35)'; c.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '60,50,40'},.06)`; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [8, 8]);
const studioWallT = canvasTex(512, 512, (c) => { c.fillStyle = '#f0d8a8'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(rnd() * 512, rnd() * 512, 2, 2); } }, [3, 1]);
// framed photos on the studio wall: simple painted scenes (a couple, a baby, mountains, a family)
const photoT = (k) => canvasTex(200, 260, (c) => { const bg = ['#8ac8e8', '#f4c8d8', '#a8d890', '#f8d890', '#c8b8f0', '#f0a888'][k % 6]; c.fillStyle = bg; c.fillRect(0, 0, 200, 260);
  if (k % 3 === 0) { c.fillStyle = '#6a9a5a'; c.beginPath(); c.moveTo(0, 200); c.lineTo(70, 110); c.lineTo(120, 170); c.lineTo(160, 120); c.lineTo(200, 190); c.lineTo(200, 260); c.lineTo(0, 260); c.fill(); c.fillStyle = '#fff4c0'; c.beginPath(); c.arc(150, 60, 22, 0, TAU); c.fill(); }
  else { const n = k % 3 === 1 ? 2 : 3; for (let i = 0; i < n; i++) { const x = 100 + (i - (n - 1) / 2) * 56; c.fillStyle = ['#c8342c', '#3a6ab8', '#e8a030'][i]; c.beginPath(); c.ellipse(x, 220, 26, 50, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.strokeStyle = '#17101a'; c.lineWidth = 4; c.beginPath(); c.arc(x, 140, 24, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#17101a'; c.beginPath(); c.arc(x - 8, 138, 3, 0, TAU); c.arc(x + 8, 138, 3, 0, TAU); c.fill(); } }
  c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.strokeRect(7, 7, 186, 246); });
// a DSLR camera prop (real size); the memory card door on its right side opens
export function makeDSLR(p, s = 1) {
  const g = group(0, 0, 0, p); g.scale.setScalar(s); const U = g.userData, blk = mat('#1c1c22', 0.45, 0.1), rub = mat('#2a2a30', 0.9);
  box(0.15, 0.1, 0.07, blk, 0, 0, 0, g, 0.015); box(0.045, 0.11, 0.085, rub, -0.06, -0.003, 0.005, g, 0.015); box(0.06, 0.035, 0.05, blk, 0.01, 0.06, 0, g, 0.01);
  const lens = cyl(0.036, 0.04, 0.09, mat('#22222a', 0.35, 0.3), 0.015, -0.005, 0.075, g, 24); lens.rotation.x = Math.PI / 2;
  const glass = cyl(0.028, 0.028, 0.004, mat('#3a5a9a', 0.05, 0.6), 0.015, -0.005, 0.121, g, 24); glass.rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.037, 0.004, 6, 24), mat('#c8201c', 0.5), 0.015, -0.005, 0.1, g);
  ball(0.008, mat('#c8c8d0', 0.3, 0.8), -0.05, 0.055, 0, g); box(0.02, 0.01, 0.02, mat('#e8e8f0', 0.3, 0.6), 0.04, 0.056, 0, g, 0.003);
  // the card slot: a dark empty hole behind a small hinged door on the +x side
  box(0.004, 0.05, 0.035, mat('#050507', 0.9), 0.0755, 0, -0.005, g, 0.002);
  const hinge = group(0.077, 0, 0.012, g); U.door = hinge; box(0.004, 0.055, 0.04, blk, 0, 0, -0.02, hinge, 0.002);
  U.slotGlow = add(new THREE.PlaneGeometry(0.03, 0.045), new THREE.MeshBasicMaterial({color: '#ff3a2a', transparent: true, opacity: 0, toneMapped: false}), 0.0785, 0, -0.005, g, false); U.slotGlow.rotation.y = Math.PI / 2;
  // the back screen (redrawn: NO CARD)
  U.scr = screenTex(256, 160); const sc = add(new THREE.PlaneGeometry(0.08, 0.05), new THREE.MeshBasicMaterial({map: U.scr.t, toneMapped: false}), 0.0, 0.0, -0.0355, g, false); sc.rotation.y = Math.PI;
  return g;
}
export function drawScreen(S, txt, col = '#ff3a2a') { const {c, g, t} = S; g.fillStyle = '#0a0c12'; g.fillRect(0, 0, c.width, c.height); if (txt) { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${c.height * 0.34}px BT2, sans-serif`; g.fillText(txt, c.width / 2, c.height * 0.55); } t.needsUpdate = true; }

/* ---------- SET 1: the photo studio. Back wall z=-2.2, floor y=0; open toward the camera (+z) ---------- */
export const STUDIO = {counter: [-1.5, 0, -1.0], cam: [-1.45, 1.06, -0.95], back: -2.2};
function makeStudio() {
  const g = group(0, 0, 0); const U = g.userData;
  const fl = add(new THREE.PlaneGeometry(7, 11), mat('#ffffff', 0.6, 0, {map: tileT}), 0, 0, 3.0, g, false); fl.rotation.x = -Math.PI / 2;
  const wm = mat('#ffffff', 0.9, 0, {map: studioWallT}); add(new THREE.PlaneGeometry(7, 3.2), wm, 0, 1.6, STUDIO.back, g, false);
  for (const sd of [-1, 1]) { const w = add(new THREE.PlaneGeometry(10.4, 3.2), wm, sd * 3.5, 1.6, 3.0, g, false); w.rotation.y = -sd * Math.PI / 2; }
  const ce = add(new THREE.PlaneGeometry(7, 10.4), mat('#f4efe6', 0.95), 0, 3.2, 3.0, g, false); ce.rotation.x = Math.PI / 2;
  // the shop sign and framed photos
  add(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({map: label('శ్రీ సాయి ఫోటో స్టూడియో', 1024, 214, '#c8201c', '#fff4d0', 110, {r: 26, edge: '#ffd23a'}), toneMapped: false}), -0.4, 2.7, STUDIO.back + 0.02, g, false);
  [[-2.6, 1.8], [-2.0, 1.55], [-1.4, 1.85], [-0.75, 1.6], [2.7, 1.9], [2.7, 1.2]].forEach(([x, y], i) => { box(0.48, 0.6, 0.04, mat('#6a3a1e', 0.5), x, y, STUDIO.back + 0.03, g, 0.01); add(new THREE.PlaneGeometry(0.4, 0.52), mat('#ffffff', 0.6, 0, {map: photoT(i)}), x, y, STUDIO.back + 0.06, g, false); });
  // the paper backdrop roll (blue sweep) and two umbrella lights
  const bd = group(1.2, 0, -1.6, g); const sw = new THREE.CylinderGeometry(0.6, 0.6, 2.4, 24, 1, true, Math.PI, Math.PI / 2); const swm = mat('#5a8ad8', 0.95, 0, {side: THREE.DoubleSide});
  add(new THREE.PlaneGeometry(2.4, 2.2), swm, 0, 1.7, -0.55, bd, false); const curve = add(sw, swm, 0, 0.6, 0.05, bd, false); curve.rotation.z = Math.PI / 2; curve.rotation.y = Math.PI / 2;
  const fp = add(new THREE.PlaneGeometry(2.4, 1.2), swm, 0, 0.005, 1.25, bd, false); fp.rotation.x = -Math.PI / 2; cyl(0.05, 0.05, 2.6, mat('#2a2a30', 0.5), 0, 2.85, -0.55, bd, 10).rotation.z = Math.PI / 2;
  for (const [x, z, a] of [[0.0, -0.2, 0.5], [2.6, -0.4, -0.6]]) { const st = group(x, 0, z, g); for (let i = 0; i < 3; i++) { const l = cyl(0.012, 0.012, 0.9, mat('#2a2a30', 0.5), Math.cos(i / 3 * TAU) * 0.2, 0.42, Math.sin(i / 3 * TAU) * 0.2, st, 6); l.rotation.set(Math.sin(i / 3 * TAU) * 0.4, 0, -Math.cos(i / 3 * TAU) * 0.4); }
    cyl(0.018, 0.018, 1.2, mat('#2a2a30', 0.5), 0, 1.4, 0, st, 8); const um = group(0, 2.0, 0, st); um.rotation.set(0.2, a, 0.9 * Math.sign(-a)); const u = add(new THREE.ConeGeometry(0.55, 0.35, 16, 1, true), mat('#f8f8fa', 0.6, 0, {side: THREE.DoubleSide, emissive: '#fff4e0', emissiveIntensity: 0.5}), 0, 0, 0, um, false); u.rotation.x = Math.PI; }
  // the counter with the DSLR on it, a printer, photo albums
  const ct = group(...STUDIO.counter, g); box(1.4, 0.95, 0.6, mat('#8a5a34', 0.6), 0, 0.475, 0, ct, 0.03); box(1.46, 0.05, 0.66, mat('#cfe0e8', 0.1, 0.1, {transparent: true, opacity: 0.7}), 0, 0.975, 0, ct, 0.01);
  box(0.4, 0.22, 0.3, mat('#e8e8ec', 0.5), 0.45, 1.11, -0.1, ct, 0.03); box(0.3, 0.01, 0.2, mat('#ffffff', 0.5), 0.45, 1.225, -0.02, ct, 0.004);
  for (let i = 0; i < 3; i++) box(0.3, 0.04, 0.22, mat(['#c8201c', '#2a6ab8', '#e8a030'][i], 0.6), -0.45, 1.02 + i * 0.045, 0.05, ct, 0.01);
  U.cam = makeDSLR(g, 1.4); U.cam.position.set(...STUDIO.cam); U.cam.rotation.y = -0.5;
  // a tripod in front of the backdrop, a plant, a stool on the backdrop for customers
  const tp = group(2.6, 0, 1.0, g); for (let i = 0; i < 3; i++) { const l = cyl(0.01, 0.01, 1.3, mat('#2a2a30', 0.5), Math.cos(i / 3 * TAU) * 0.18, 0.62, Math.sin(i / 3 * TAU) * 0.18, tp, 6); l.rotation.set(Math.sin(i / 3 * TAU) * 0.28, 0, -Math.cos(i / 3 * TAU) * 0.28); }
  const pl = group(-3.0, 0, 0.6, g); cyl(0.2, 0.15, 0.4, mat('#b8603a', 0.8), 0, 0.2, 0, pl, 12); for (let k = 0; k < 5; k++) ball(0.22, mat(['#3a8a3a', '#4aa04a', '#2e7a44'][k % 3], 0.85, 0, {flatShading: true}), Math.cos(k) * 0.15, 0.6 + k * 0.12, Math.sin(k) * 0.15, pl);
  const stool = group(1.2, 0, -0.9, g); cyl(0.2, 0.2, 0.06, mat('#c8342c', 0.6), 0, 0.55, 0, stool, 16); for (const a of [0, 2.1, 4.2]) cyl(0.02, 0.02, 0.55, mat('#2a2a30', 0.5), Math.cos(a) * 0.14, 0.27, Math.sin(a) * 0.14, stool, 6);
  U.bulbL = new THREE.PointLight('#fff0d0', 3, 10, 1.4); U.bulbL.position.set(0, 2.9, 0.5); g.add(U.bulbL);
  return g;
}

/* ---------- SET 2: the wedding mandapam. Stage at the back (front edge z=-1.4), guests on both sides of the aisle ---------- */
export const WED = {stageY: 0.4, groom: [0.32, -2.3], bride: [-0.32, -2.3], photo: [-1.3, 0.2], dir: [2.0, 0.6]};
const carpetT = canvasTex(256, 512, (c) => { c.fillStyle = '#a8202c'; c.fillRect(0, 0, 256, 512); c.strokeStyle = '#e8b83a'; c.lineWidth = 10; c.beginPath(); c.moveTo(18, 0); c.lineTo(18, 512); c.moveTo(238, 0); c.lineTo(238, 512); c.stroke(); for (let y = 40; y < 512; y += 80) { c.fillStyle = 'rgba(232,184,58,.5)'; c.beginPath(); c.arc(128, y, 16, 0, TAU); c.fill(); } }, [1, 4]);
const marbleT = canvasTex(256, 256, (c) => { c.fillStyle = '#efe8dc'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(150,130,110,.25)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(rnd() * 256, 0); c.bezierCurveTo(rnd() * 256, 90, rnd() * 256, 170, rnd() * 256, 256); c.stroke(); } c.strokeStyle = 'rgba(120,100,80,.3)'; c.strokeRect(0, 0, 256, 256); }, [10, 10]);
const tentT = canvasTex(512, 64, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = ['#c8201c', '#f4d040', '#fff4e0', '#e8742c'][i % 4]; c.fillRect(i * 32, 0, 32, 64); } }, [6, 1]);
const screenBackT = canvasTex(1024, 512, (c) => { const g2 = c.createLinearGradient(0, 0, 0, 512); g2.addColorStop(0, '#8a1020'); g2.addColorStop(1, '#c8202c'); c.fillStyle = g2; c.fillRect(0, 0, 1024, 512);
  c.strokeStyle = '#ffd23a'; c.lineWidth = 16; c.strokeRect(20, 20, 984, 472); for (let i = 0; i < 9; i++) { const x = 80 + i * 108; c.fillStyle = 'rgba(255,210,58,.5)'; for (let k = 0; k < 8; k++) { c.beginPath(); c.ellipse(x + Math.cos(k / 8 * TAU) * 22, 90 + Math.sin(k / 8 * TAU) * 22, 10, 18, k / 8 * TAU, 0, TAU); c.fill(); } }
  c.fillStyle = '#ffe8a0'; c.font = '700 110px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Kiran weds Divya', 512, 300); }, null);
function garland(p, a, b, sag, n, cols) { for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a[0], b[0], u), z = lerp(a[2], b[2], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag; ball(0.045, mat(cols[i % cols.length], 0.8, 0, {flatShading: true}), x, y, z, p, false); } }
function banana(p, x, z, s = 1) { const g = group(x, 0, z, p); g.scale.setScalar(s); cyl(0.07, 0.1, 1.6, mat('#7aa040', 0.8), 0, 0.8, 0, g, 10); for (let i = 0; i < 6; i++) { const l = group(0, 1.5 + (i % 2) * 0.12, 0, g); l.rotation.set(0, i / 6 * TAU, 0); const lf = box(0.9, 0.02, 0.28, mat(i % 2 ? '#4a9a3a' : '#5aaa44', 0.8, 0, {flatShading: true}), 0.45, 0.1, 0, l, 0.01); lf.rotation.z = 0.5; } return g; }
function chair(p, x, z, ry, col = '#c8a050') { const g = group(x, 0, z, p); g.rotation.y = ry; box(0.45, 0.06, 0.45, mat('#f4ecd8', 0.6), 0, 0.45, 0, g, 0.03); box(0.45, 0.55, 0.06, mat('#f4ecd8', 0.6), 0, 0.75, -0.2, g, 0.03); box(0.47, 0.08, 0.08, mat(col, 0.3, 0.6), 0, 1.04, -0.2, g, 0.02); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(0.04, 0.45, 0.04, mat(col, 0.3, 0.6), a, 0.22, b, g, 0.01); return g; }
function makeWedding() {
  const g = group(400, 0, 0); const U = g.userData;
  const fl = add(new THREE.PlaneGeometry(14, 16), mat('#ffffff', 0.35, 0, {map: marbleT}), 0, 0, 2, g, false); fl.rotation.x = -Math.PI / 2;
  const cp = add(new THREE.PlaneGeometry(1.6, 9), mat('#ffffff', 0.9, 0, {map: carpetT}), 0, 0.006, 3.0, g, false); cp.rotation.x = -Math.PI / 2;
  // tent walls and striped ceiling
  const tw = mat('#fff4e0', 0.95); add(new THREE.PlaneGeometry(14, 4.5), tw, 0, 2.25, -4.2, g, false);
  for (const sd of [-1, 1]) { const w = add(new THREE.PlaneGeometry(16, 4.5), tw, sd * 6.5, 2.25, 2, g, false); w.rotation.y = -sd * Math.PI / 2; for (let i = 0; i < 8; i++) { const d = add(new THREE.PlaneGeometry(0.6, 4.4), mat(i % 2 ? '#e8742c' : '#f4d040', 0.95), sd * 6.45, 2.2, -3.5 + i * 1.9, g, false); d.rotation.y = -sd * Math.PI / 2; } }
  const ce = add(new THREE.PlaneGeometry(14, 16), mat('#ffffff', 0.95, 0, {map: tentT}), 0, 4.4, 2, g, false); ce.rotation.x = Math.PI / 2;
  // the stage and the mandapam: four gold pillars, a canopy with drapes, flower garlands, banana plants
  const st = mat('#e8dcc8', 0.6); box(5.2, WED.stageY, 2.8, st, 0, WED.stageY / 2, -2.8, g, 0.04); box(5.24, 0.08, 0.05, mat('#e8b83a', 0.3, 0.7), 0, WED.stageY - 0.04, -1.39, g, 0.01);
  for (let i = 0; i < 3; i++) box(1.6, 0.13, 0.3, st, 0, (i + 1) * 0.13 - 0.065, -1.25 + 0.3 * (2 - i) + 0.0 - 0.6 + 0.6, g, 0.02);
  const back = add(new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({map: screenBackT, toneMapped: false}), 0, 1.75, -4.1, g, false); U.backdrop = back;
  const gold = mat('#e8b83a', 0.3, 0.7);
  for (const [x, z] of [[-1.7, -1.6], [1.7, -1.6], [-1.7, -3.6], [1.7, -3.6]]) { cyl(0.09, 0.11, 2.6, gold, x, WED.stageY + 1.3, z, g, 14); cyl(0.17, 0.17, 0.12, gold, x, WED.stageY + 0.06, z, g, 14); garland(g, [x, WED.stageY + 2.5, z + 0.12], [x, WED.stageY + 0.3, z + 0.12], 0, 22, ['#f08a24', '#f4d040']); }
  box(3.8, 0.18, 2.4, mat('#c8201c', 0.7), 0, WED.stageY + 2.68, -2.6, g, 0.03); box(3.9, 0.06, 2.5, gold, 0, WED.stageY + 2.58, -2.6, g, 0.02);
  for (let i = 0; i < 6; i++) { const z = -1.55, x0 = -1.7 + i * 0.68; garland(g, [x0, WED.stageY + 2.55, z], [x0 + 0.68, WED.stageY + 2.55, z], 0.28, 10, ['#f08a24', '#f4d040', '#fff4e0']); }
  for (let i = 0; i < 9; i++) garland(g, [-1.6 + i * 0.4, WED.stageY + 2.55, -1.6], [-1.6 + i * 0.4, WED.stageY + 1.9 + (i % 2) * 0.2, -1.6], 0, 7, ['#f4d040', '#c8201c']);
  banana(g, -2.3, -1.5, 1.1); banana(g, 2.3, -1.5, 1.1);
  // two thrones on the stage, a brass lamp
  for (const sd of [-1, 1]) { const t = group(sd * 0.55, WED.stageY, -3.2, g); box(0.6, 0.5, 0.5, mat('#c8201c', 0.6), 0, 0.25, 0, t, 0.04); box(0.6, 0.9, 0.12, mat('#c8201c', 0.6), 0, 0.85, -0.2, t, 0.04); box(0.66, 0.08, 0.16, gold, 0, 1.33, -0.2, t, 0.03); }
  const lamp = group(-2.0, WED.stageY, -2.2, g); cyl(0.12, 0.18, 0.06, gold, 0, 0.03, 0, lamp, 14); cyl(0.025, 0.03, 1.0, gold, 0, 0.55, 0, lamp, 10); cyl(0.14, 0.05, 0.08, gold, 0, 1.08, 0, lamp, 14); U.flame = glowSprite(400 - 2.0, WED.stageY + 1.2, -2.2, 0.22, scene, '#ffb040', 0.9);
  // fairy lights along the tent edges
  for (let i = 0; i < 40; i++) { const u = i / 39, x = lerp(-6.2, 6.2, u); add(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({color: ['#fff2a0', '#ffb0b0', '#a0e0ff'][i % 3], toneMapped: false}), x, 4.1 - Math.sin(u * Math.PI * 6) * 0.15, -4.1, g, false); }
  // guest chairs both sides of the aisle
  U.chairs = []; for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const x = sd * (1.7 + k * 0.7), z = 2.3 + r * 1.0; U.chairs.push([x, z]); chair(g, x, z, Math.PI + sd * 0.25 - Math.PI); }
  // gifts table at the side, a big rangoli in front of the stage
  const gt = group(-4.6, 0, -1.0, g); box(1.2, 0.75, 0.6, mat('#fff4e0', 0.8), 0, 0.375, 0, gt, 0.03); for (let i = 0; i < 4; i++) box(0.22, 0.2, 0.2, mat(['#c8201c', '#2a6ab8', '#e8a030', '#2a8a5a'][i], 0.6), -0.4 + i * 0.27, 0.86, 0, gt, 0.02);
  const rT = canvasTex(256, 256, (c) => { c.translate(128, 128); for (let k = 0; k < 4; k++) { c.fillStyle = ['#e8342c', '#f4d040', '#2a8a5a', '#3a6ab8'][k]; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU + k * 0.2); c.beginPath(); c.ellipse(0, 40 + k * 18, 14 - k * 2, 30 - k * 4, 0, 0, TAU); c.fill(); c.restore(); } } c.fillStyle = '#fff4e0'; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); });
  const rg = add(new THREE.CircleGeometry(0.75, 32), new THREE.MeshBasicMaterial({map: rT, transparent: true}), 0, 0.01, -0.5, g, false); rg.rotation.x = -Math.PI / 2;
  return g;
}
SETS.studio = {x: 0, g: makeStudio()}; SETS.wedding = {x: 400, g: makeWedding()};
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
