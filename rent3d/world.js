// Places for the rent/ghost video, built by code. Each place is its own set, far apart on x.
// room: Suresh's old rented room (door, fan, bulb, bed with the hidden speaker). house: the owner's own bungalow with the TO-LET board.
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

/* ---------- SET 1: Suresh's room. Back wall z=-2.2, floor y=0, ceiling y=2.8, walls x=+-3.2; open toward the camera (+z) ---------- */
export const ROOM = {back: -2.2, ceil: 2.8, door: {x: -1.9, w: 0.95, h: 2.05}, fan: [0.0, 2.8, -0.7], bed: {x: 2.1, z: -1.3, top: 0.52}, spk: [2.0, 0.09, -1.15], bulb: [-0.7, 2.35, 0.1]};
function makeRoom() {
  const g = group(0, 0, 0); const U = g.userData; const R = ROOM;
  const fl = add(new THREE.PlaneGeometry(6.4, 11), mat('#ffffff', 0.75, 0, {map: floorT}), 0, 0, 3.2, g, false); fl.rotation.x = -Math.PI / 2;
  const wallM = mat('#ffffff', 0.9, 0, {map: wallT});
  // back wall with a hole for the door
  const D = R.door; const bw = new THREE.Shape(); bw.moveTo(-3.2, 0); bw.lineTo(D.x - D.w / 2, 0); bw.lineTo(D.x - D.w / 2, D.h); bw.lineTo(D.x + D.w / 2, D.h); bw.lineTo(D.x + D.w / 2, 0); bw.lineTo(3.2, 0); bw.lineTo(3.2, R.ceil); bw.lineTo(-3.2, R.ceil); bw.closePath();
  add(new THREE.ShapeGeometry(bw), wallM, 0, 0, R.back, g, false);
  for (const sd of [-1, 1]) { const w = add(new THREE.PlaneGeometry(10.4, R.ceil), wallM, sd * 3.2, R.ceil / 2, 3.0, g, false); w.rotation.y = -sd * Math.PI / 2; }
  const ce = add(new THREE.PlaneGeometry(6.4, 10.4), mat('#f2efe6', 0.95), 0, R.ceil, 3.0, g, false); ce.rotation.x = Math.PI / 2;
  box(6.4, 0.12, 0.03, mat('#6a8a7a', 0.7), 0, 0.06, R.back + 0.015, g, 0.01, false);   // skirting
  // the door: frame, a panel door hinged on its left edge, the corridor behind it
  const fr = mat('#5a3a22', 0.7); box(0.08, D.h + 0.08, 0.12, fr, D.x - D.w / 2 - 0.04, D.h / 2, R.back, g); box(0.08, D.h + 0.08, 0.12, fr, D.x + D.w / 2 + 0.04, D.h / 2, R.back, g); box(D.w + 0.16, 0.08, 0.12, fr, D.x, D.h + 0.04, R.back, g);
  const hinge = group(D.x - D.w / 2, 0, R.back - 0.02, g); U.door = hinge;
  const dm = mat('#ffffff', 0.7, 0, {map: woodT}); box(D.w, D.h, 0.05, dm, D.w / 2, D.h / 2, 0, hinge, 0.01);
  for (const y of [0.55, 1.45]) box(D.w * 0.7, 0.6, 0.02, mat('#7a4c2a', 0.7), D.w / 2, y, 0.03, hinge, 0.01);
  ball(0.035, chrome, D.w - 0.1, 1.0, 0.05, hinge);
  const cor = group(D.x, 0, R.back - 1.2, g); box(2.2, 0.05, 2.4, mat('#9a948a', 0.9), 0, 0, 0, cor); box(2.2, 2.8, 0.05, mat('#e8dcc0', 0.9), 0, 1.4, -1.1, cor);
  add(new THREE.PlaneGeometry(0.8, 0.9), new THREE.MeshBasicMaterial({color: '#fff6dc', toneMapped: false}), 0.3, 1.6, -1.07, cor, false);
  // the calendar and the clock (redrawn), clothes on a line, a cricket bat, a small table, the suitcase
  U.cal = screenTex(256, 320); add(new THREE.PlaneGeometry(0.42, 0.52), new THREE.MeshStandardMaterial({map: U.cal.t, roughness: 0.9}), -0.85, 1.55, R.back + 0.01, g, false);
  U.clock = screenTex(256, 256); const ck = add(new THREE.CircleGeometry(0.19, 40), new THREE.MeshStandardMaterial({map: U.clock.t, roughness: 0.6}), -0.2, 2.15, R.back + 0.02, g, false);
  add(new THREE.TorusGeometry(0.19, 0.02, 8, 40), mat('#3a2a22', 0.5), -0.2, 2.15, R.back + 0.02, g);
  cyl(0.006, 0.006, 2.6, mat('#3a3a3a', 0.6), -2.2, 2.2, -0.3, g, 6).rotation.x = Math.PI / 2;
  for (const [z, col, h] of [[-1.2, '#3a6ab8', 0.5], [-0.6, '#e8b83a', 0.4], [0.1, '#c8362c', 0.55], [0.6, '#f4efe6', 0.45]]) box(0.03, h, 0.36, mat(col, 0.9), -2.2, 2.2 - h / 2, z, g, 0.01);
  for (const z of [-1.6]) { const bat = box(0.1, 0.85, 0.03, mat('#d8b878', 0.7), -3.05, 0.45, z, g, 0.01); bat.rotation.z = -0.12; }
  const tb = group(-2.5, 0, 0.5, g); box(0.9, 0.05, 0.6, mat('#7a5034', 0.7), 0, 0.72, 0, tb); for (const [x, z] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) box(0.05, 0.72, 0.05, mat('#5a3a22', 0.7), x, 0.36, z, tb);
  box(0.25, 0.3, 0.2, mat('#d8d0c0', 0.8), 0.2, 0.9, 0, tb); cyl(0.05, 0.05, 0.16, mat('#4a8ad8', 0.4), -0.2, 0.83, 0.1, tb, 12);
  const suit = group(-1.0, 0, -1.75, g); U.suit = suit; box(0.62, 0.48, 0.22, mat('#3a4a6a', 0.6), 0, 0.26, 0, suit, 0.04); box(0.2, 0.04, 0.03, mat('#1c1c22', 0.5), 0, 0.53, 0, suit, 0.01); box(0.5, 0.36, 0.2, mat('#8a3a2a', 0.7), 0.05, 0.68, -0.01, suit, 0.04);
  // the bed: frame, mattress, blanket, pillow; space under it for the speaker
  const B = R.bed, bed = group(B.x, 0, B.z, g); U.bedG = bed;
  for (const [x, z] of [[-0.9, -0.85], [0.9, -0.85], [-0.9, 0.85], [0.9, 0.85]]) box(0.07, 0.36, 0.07, mat('#5a3a22', 0.7), x, 0.18, z, bed, 0.01);
  box(1.9, 0.08, 1.8, mat('#6a4428', 0.7), 0, 0.34, 0, bed, 0.02); box(1.85, 0.14, 1.75, mat('#f0ece0', 0.9), 0, 0.45, 0, bed, 0.05);
  box(1.4, 0.05, 1.78, mat('#ffffff', 0.9, 0, {map: blanketT}), 0.2, 0.53, 0, bed, 0.02); box(0.35, 0.12, 0.7, mat('#f4efe6', 0.9), -0.72, 0.58, 0.0, bed, 0.05);
  box(1.9, 0.7, 0.06, mat('#6a4428', 0.7), 0, 0.5, -0.9, bed, 0.02);
  // the hidden speaker under the bed
  const spk = group(...R.spk, g); U.spk = spk; box(0.34, 0.16, 0.14, mat('#22242c', 0.4, 0.2), 0, 0, 0, spk, 0.04); for (const sd of [-1, 1]) { cyl(0.045, 0.045, 0.01, mat('#4a4e58', 0.5), sd * 0.08, 0, 0.072, spk, 16).rotation.x = Math.PI / 2; }
  U.spkLed = add(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({color: '#3a8aff', toneMapped: false}), 0, 0.05, 0.072, spk, false);
  // the ceiling fan
  const F = R.fan, fan = group(F[0], F[1], F[2], g); cyl(0.02, 0.02, 0.3, mat('#f2efe6', 0.5), 0, -0.15, 0, fan, 8); const hub = group(0, -0.32, 0, fan); U.fanHub = hub;
  cyl(0.11, 0.09, 0.1, mat('#f2efe6', 0.5), 0, 0, 0, hub, 20); for (let i = 0; i < 3; i++) { const bl = group(0, 0, 0, hub); bl.rotation.y = i / 3 * TAU; box(0.62, 0.015, 0.12, mat('#f2efe6', 0.6), 0.4, -0.01, 0, bl, 0.01); }
  // the bulb hanging on a wire
  const Bu = R.bulb; cyl(0.004, 0.004, R.ceil - Bu[1], mat('#1c1c1c', 0.6), Bu[0], (R.ceil + Bu[1]) / 2 + 0.04, Bu[2], g, 6);
  U.bulbM = new THREE.MeshBasicMaterial({color: '#fff4c0', toneMapped: false}); add(new THREE.SphereGeometry(0.06, 16, 12), U.bulbM, Bu[0], Bu[1], Bu[2], g, false);
  U.bulbL = new THREE.PointLight('#ffe8b0', 4, 9, 1.4); U.bulbL.position.set(Bu[0], Bu[1] - 0.1, Bu[2]); g.add(U.bulbL);
  // the window on the left wall
  add(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({color: '#cfe8ff', toneMapped: false}), -3.18, 1.55, -1.0, g, false).rotation.y = Math.PI / 2;
  for (const dz of [-0.5, 0, 0.5]) box(0.05, 1.05, 0.05, mat('#5a6a7a', 0.5), -3.16, 1.55, -1.0 + dz, g, 0.01);
  // a rug, slippers, old newspapers, a water bottle on the floor
  const rugT = canvasTex(256, 160, (c) => { c.fillStyle = '#c86a3a'; c.fillRect(0, 0, 256, 160); c.strokeStyle = '#f4d48a'; c.lineWidth = 8; c.strokeRect(12, 12, 232, 136); c.strokeStyle = '#2a4a8a'; c.lineWidth = 6; c.strokeRect(26, 26, 204, 108); c.fillStyle = '#f4d48a'; for (let i = 0; i < 5; i++) { c.save(); c.translate(56 + i * 36, 80); c.rotate(Math.PI / 4); c.fillRect(-9, -9, 18, 18); c.restore(); } });
  const rug = add(new THREE.PlaneGeometry(2.6, 1.6), mat('#ffffff', 0.95, 0, {map: rugT}), 0.0, 0.006, 0.75, g, false); rug.rotation.x = -Math.PI / 2;
  for (const [x, z, a] of [[1.25, 0.35, 0.3], [1.42, 0.42, 0.1]]) { const sl = box(0.11, 0.03, 0.27, mat('#2a6ad8', 0.7), x, 0.015, z, g, 0.012); sl.rotation.y = a; }
  for (let i = 0; i < 4; i++) { const np = box(0.42, 0.012, 0.3, mat(i % 2 ? '#e8e2d4' : '#f2eee4', 0.95), -1.35 + i * 0.02, 0.008 + i * 0.012, 1.15 + i * 0.015, g, 0.004); np.rotation.y = i * 0.25; }
  cyl(0.045, 0.045, 0.26, mat('#4ab0e8', 0.2, 0, {transparent: true, opacity: 0.8}), 1.55, 0.13, 1.4, g, 14); cyl(0.022, 0.022, 0.04, mat('#2a4aa8', 0.5), 1.55, 0.28, 1.4, g, 10);
  // the plastic chair for the happy ending
  const ch = group(0.0, 0, 0.6, g); U.chair = ch; const cm = mat('#2a8a5a', 0.5);
  box(0.5, 0.05, 0.46, cm, 0, 0.44, 0, ch, 0.03); box(0.5, 0.5, 0.05, cm, 0, 0.72, -0.22, ch, 0.03); for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) box(0.04, 0.44, 0.04, cm, x, 0.22, z, ch, 0.01);
  return g;
}
export function drawCalendar(S, day, month = 'JULY') { const {c, g, t} = S; g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#c8201c'; g.fillRect(0, 0, c.width, 70); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 44px BT2, sans-serif'; g.fillText(month, c.width / 2, 38);
  g.fillStyle = '#17101a'; g.font = `700 ${day.length > 2 ? 90 : 170}px BT2, sans-serif`; g.fillText(day, c.width / 2, 200); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(28 + i * 25, 8, 6, 0, TAU); g.stroke(); } t.needsUpdate = true; }
export function drawClock(S, hh, mm) { const {c, g, t} = S, w = c.width; g.fillStyle = '#fff8ec'; g.fillRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2); g.strokeStyle = '#17101a'; g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(Math.sin(a) * 100, -Math.cos(a) * 100); g.lineTo(Math.sin(a) * 116, -Math.cos(a) * 116); g.stroke(); }
  const ha = (hh % 12 + mm / 60) / 12 * TAU, ma = mm / 60 * TAU; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * 62, -Math.cos(ha) * 62); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * 94, -Math.cos(ma) * 94); g.stroke();
  g.fillStyle = '#d8342c'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.restore(); t.needsUpdate = true; }

/* ---------- SET 2: the owner's own bungalow, a compound wall, the TO-LET board ---------- */
export const HOUSE = {door: [0, 0, -3.0]};
function makeHouse() {
  const g = group(400, 0, 0); const U = g.userData;
  const gr = add(new THREE.PlaneGeometry(200, 200), mat('#ffffff', 1, 0, {map: grassT}), 0, 0, 0, g, false); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true;
  const rd = add(new THREE.PlaneGeometry(60, 4), mat('#ffffff', 0.9, 0, {map: roadT}), 0, 0.01, 3.2, g, false); rd.rotation.x = -Math.PI / 2; rd.receiveShadow = true;
  // the house: two floors, a balcony, windows, a sun shade
  const h = group(0, 0, -4.2, g), cream = mat('#f4e4c0', 0.8), pink = mat('#e89a8a', 0.7);
  box(6, 2.8, 3.4, cream, 0, 1.4, 0, h, 0.05); box(5.2, 2.5, 3.0, pink, -0.3, 2.8 + 1.25, -0.2, h, 0.05); box(6.4, 0.15, 3.8, mat('#c8c0b0', 0.8), 0, 2.85, 0, h, 0.03); box(5.6, 0.15, 3.4, mat('#c8c0b0', 0.8), -0.3, 5.35, -0.2, h, 0.03);
  box(1.1, 2.0, 0.08, mat('#ffffff', 0.7, 0, {map: woodT}), 0, 1.0, 1.72, h, 0.02);
  for (const [x, y] of [[-2.0, 1.5], [2.0, 1.5], [-2.0, 4.1], [1.0, 4.1]]) { box(1.0, 0.9, 0.06, mat('#3a5a7a', 0.25, 0.2), x, y, x === 1.0 && y > 3 ? 1.32 : 1.72, h, 0.02); box(1.2, 0.08, 0.35, mat('#8a4a3a', 0.7), x, y + 0.55, (x === 1.0 && y > 3 ? 1.32 : 1.72) + 0.15, h, 0.02); }
  for (let i = 0; i < 9; i++) box(0.04, 0.6, 0.04, mat('#e8e4dc', 0.5), -2.4 + i * 0.6, 3.25, 1.55, h, 0.01); box(5.0, 0.05, 0.05, mat('#e8e4dc', 0.5), -0.0, 3.55, 1.55, h, 0.01);
  // compound wall and gate with the boards
  const wm = mat('#e8dcc8', 0.85); box(3.4, 1.2, 0.2, wm, -3.6, 0.6, 1.5, g, 0.03); box(3.4, 1.2, 0.2, wm, 3.6, 0.6, 1.5, g, 0.03);
  for (const sd of [-1, 1]) box(0.35, 1.5, 0.35, wm, sd * 1.75, 0.75, 1.5, g, 0.03);
  const gate = group(0, 0, 1.5, g); for (let i = 0; i < 12; i++) box(0.03, 1.1, 0.03, mat('#2a2a30', 0.5, 0.5), -1.45 + i * 0.265, 0.6, 0, gate, 0.005); box(3.1, 0.05, 0.04, mat('#2a2a30', 0.5, 0.5), 0, 1.1, 0, gate, 0.01); box(3.1, 0.05, 0.04, mat('#2a2a30', 0.5, 0.5), 0, 0.2, 0, gate, 0.01);
  const toLet = add(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({map: label('TO-LET', 512, 256, '#fff4d0', '#c8201c', 150, {r: 18, edge: '#c8201c'}), toneMapped: false}), -0.7, 0.75, 1.54, g, false); U.toLet = toLet;
  const sale = add(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshBasicMaterial({map: label('FOR SALE', 512, 256, '#1c6a3a', '#ffffff', 110, {r: 18}), toneMapped: false}), 0.75, 0.75, 1.54, g, false); U.sale = sale;
  // a tree and a lamp post
  const tr = group(4.6, 0, -0.5, g); cyl(0.15, 0.2, 2.6, mat('#7a5034', 0.9), 0, 1.3, 0, tr, 8); for (let k = 0; k < 4; k++) ball(1.0 - k * 0.1, mat(['#3a8a3a', '#4aa04a', '#2e7a44'][k % 3], 0.85, 0, {flatShading: true}), (k % 2 - 0.5) * 0.6, 2.8 + k * 0.4, (k % 3 - 1) * 0.3, tr);
  const lp = group(-3.4, 0, 2.4, g); cyl(0.05, 0.07, 3.4, mat('#5a5a62', 0.5, 0.5), 0, 1.7, 0, lp, 8); box(0.6, 0.06, 0.06, mat('#5a5a62', 0.5, 0.5), 0.3, 3.4, 0, lp, 0.01);
  // other houses behind
  for (let i = 0; i < 5; i++) box(4, 3 + (i % 3), 3, mat(['#c8d8e8', '#f0c87a', '#d8c8e8', '#b8d8b0', '#f4d0c0'][i], 0.85), -12 + i * 6 + (i > 1 ? 6 : 0), (3 + (i % 3)) / 2, -9, g, 0.05);
  return g;
}
SETS.room = {x: 0, g: makeRoom()}; SETS.house = {x: 400, g: makeHouse()};
/* ---------- lights shared by all sets ---------- */
export const hemi = new THREE.HemisphereLight('#a0b0d0', '#3a3a40', 1.0); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffd8b0', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.028;
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 70}); scene.add(sun, sun.target);
export const spot = new THREE.SpotLight("#fff2d0", 0, 14, 0.45, 0.5, 1.2); scene.add(spot, spot.target);
/* ---------- glowing particles ---------- */
export function particles(p, n, color, size) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), glowMat(color, 1), n); m.frustumCulled = false; m.count = 0; p.add(m); return m; }
const _o = new THREE.Object3D();
export function setInst(m, list) { m.count = list.length; list.forEach(([x, y, z, s, sy, rx = 0, rz = 0], i) => { _o.position.set(x, y, z); _o.scale.set(s, s * (sy ?? 1), s); _o.rotation.set(rx, 0, rz); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; }
