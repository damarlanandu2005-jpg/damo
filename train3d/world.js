// Places for the Suresh train-ticket video, built by code. Each place is its own set, far apart on x.
// platform (x 0), info = the booking-app world with big panels (x 400), train seat (x 800), bus (x 1200).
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
const pfT = canvasTex(256, 256, (c) => { c.fillStyle = '#b4b0a8'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(70,64,58,.4)'; c.lineWidth = 3; for (let i = 0; i <= 256; i += 128) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '40,36,30'},.07)`; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [10, 6]);
const gravelT = canvasTex(128, 128, (c) => { c.fillStyle = '#6e6458'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 1800; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '200,190,170' : '30,26,22'},.35)`; c.fillRect(rnd() * 128, rnd() * 128, 3, 2); } }, [12, 2]);
const gridT = canvasTex(256, 256, (c) => { c.fillStyle = '#243a8a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(160,200,255,.28)'; c.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [28, 8]);
const infoWallT = canvasTex(256, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#5a3ab0'); g.addColorStop(0.6, '#2a2a8a'); g.addColorStop(1, '#16205a'); c.fillStyle = g; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`; c.beginPath(); c.arc(rnd() * 256, rnd() * 380, 2 + rnd() * 5, 0, TAU); c.fill(); } }, [14, 1]);

/* ---------- SET 1: the railway platform. Platform edge z=-0.7, the coach front z=-1.5, door at x=PF.doorX ---------- */
export const PF = {doorX: 1.3, coachZ: -1.5};
function makePlatform() {
  const g = group(0, 0, 0), U = g.userData, mm = (c, r = 0.8, m = 0) => mat(c, r, m);
  const fl = add(new THREE.PlaneGeometry(30, 15), mat('#ffffff', 0.9, 0, {map: pfT}), 0, 0, 6.8, g, false); fl.rotation.x = -Math.PI / 2;
  box(30, 0.014, 0.32, mm('#f0c830'), 0, 0.008, -0.5, g, 0.004, false); box(30, 0.9, 0.2, mm('#7a766e'), 0, -0.45, -0.8, g, 0.01, false);
  const gv = add(new THREE.PlaneGeometry(30, 4), mat('#ffffff', 1, 0, {map: gravelT}), 0, -0.9, -2.7, g, false); gv.rotation.x = -Math.PI / 2;
  for (const z of [-1.1, -2.55]) box(30, 0.08, 0.1, mm('#5a5650', 0.4, 0.5), 0, -0.84, z, g, 0.01, false);
  // the coach: a long blue body; its painted side (windows, the door, the number) is one canvas
  box(14, 3.6, 2.6, mm('#2a55a4'), 0, 2.1, -2.8, g, 0.06); box(14.2, 0.18, 2.7, mm('#1c3a78'), 0, 3.95, -2.8, g, 0.04);
  const side = canvasTex(2048, 527, (c) => { const u = 2048 / 14, X = (x) => (x + 7) * u, Y = (y) => 527 - y * u;
    c.fillStyle = '#2a55a4'; c.fillRect(0, 0, 2048, 527); c.fillStyle = '#e8e0c8'; c.fillRect(0, Y(3.5), 2048, 0.1 * u); c.fillStyle = '#e8e0c8'; c.fillRect(0, Y(0.62), 2048, 0.1 * u); c.fillStyle = '#1c1c20'; c.fillRect(0, Y(0.3), 2048, 0.3 * u);
    for (const x of [-6.1, -4.6, -3.1, -1.6, -0.1, 2.9, 4.4, 5.9]) { c.fillStyle = '#c8ccd4'; c.beginPath(); c.roundRect(X(x) - 0.55 * u, Y(2.75), 1.1 * u, 1.0 * u, 18); c.fill(); c.fillStyle = '#6a7a90'; c.beginPath(); c.roundRect(X(x) - 0.46 * u, Y(2.66), 0.92 * u, 0.82 * u, 12); c.fill(); c.strokeStyle = '#2a2c34'; c.lineWidth = 7; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(X(x) - 0.46 * u, Y(2.62) + k * 0.2 * u); c.lineTo(X(x) + 0.46 * u, Y(2.62) + k * 0.2 * u); c.stroke(); } }
    const dx = X(PF.doorX); c.fillStyle = '#1a1a22'; c.fillRect(dx - 0.55 * u, Y(3.2), 1.1 * u, 2.6 * u); c.fillStyle = '#2c2c38'; c.fillRect(dx - 0.45 * u, Y(3.1), 0.9 * u, 2.4 * u);
    c.strokeStyle = '#f0c830'; c.lineWidth = 12; c.beginPath(); c.moveTo(dx - 0.5 * u, Y(3.1)); c.lineTo(dx - 0.5 * u, Y(0.7)); c.moveTo(dx + 0.5 * u, Y(3.1)); c.lineTo(dx + 0.5 * u, Y(0.7)); c.stroke();
    c.fillStyle = '#6a6a74'; c.fillRect(dx - 0.55 * u, Y(0.6), 1.1 * u, 0.12 * u);
    c.fillStyle = '#ffffff'; c.font = '700 70px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S5', X(2.55), Y(3.0)); c.font = '700 44px BT2, sans-serif'; c.fillText('SLEEPER', X(-3.0), Y(3.28));
    c.fillStyle = '#f0c830'; c.font = '700 40px BT2, sans-serif'; c.fillText('SPECIAL EXPRESS', X(-3.0), Y(0.43)); }, null);
  add(new THREE.PlaneGeometry(14, 3.6), new THREE.MeshStandardMaterial({map: side, roughness: 0.6}), 0, 2.1, PF.coachZ + 0.006, g, false);
  for (const x of [-4.4, -3.2, 3.2, 4.4]) for (const z of [-2.0, -3.4]) { const w = cyl(0.42, 0.42, 0.14, mm('#2a2824', 0.5, 0.6), x, 0.22, z, g, 20); w.rotation.z = Math.PI / 2; }
  // the roof, its pillars and the name board
  box(30, 0.35, 3.4, mat('#ffffff', 0.9, 0, {map: canvasTex(256, 32, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8e4dc' : '#2a55a4'; c.fillRect(i * 32, 0, 32, 32); } }, [20, 1])}), 0, 4.75, 3.4, g, 0.02);
  for (const x of [-9, -3.6, 3.6, 9]) { cyl(0.13, 0.13, 4.6, mm('#e8e4dc'), x, 2.3, 4.0, g, 12); cyl(0.14, 0.14, 0.9, mm('#2a55a4'), x, 0.45, 4.0, g, 12); }
  add(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({map: label('సికింద్రాబాద్ జంక్షన్\nSECUNDERABAD JN', 1024, 256, '#1f4aa0', '#ffffff', 74, {edge: '#f0c830', r: 24}), toneMapped: false}), -1.0, 3.85, 4.2, g, false);
  add(new THREE.PlaneGeometry(1.5, 0.6), new THREE.MeshBasicMaterial({map: label('PLATFORM 6', 512, 205, '#f0c830', '#17101a', 78, {r: 20}), toneMapped: false}), 4.0, 3.9, 4.2, g, false);
  // benches, trunks, a dustbin
  for (const x of [-5.2, 6.4]) { const b = group(x, 0, 2.2, g); box(1.7, 0.07, 0.5, mm('#8a5a34'), 0, 0.5, 0, b, 0.02); box(1.7, 0.5, 0.06, mm('#8a5a34'), 0, 0.85, -0.22, b, 0.02); for (const sx of [-0.7, 0.7]) box(0.07, 0.5, 0.4, mm('#2a2a30', 0.5, 0.5), sx, 0.25, 0, b, 0.01); }
  const tr = group(5.0, 0, 2.4, g); box(0.9, 0.5, 0.55, mm('#8a4a2a'), 0, 0.25, 0, tr, 0.04); box(0.7, 0.4, 0.5, mm('#2a6a8a'), 0.05, 0.7, 0, tr, 0.04); box(0.9, 0.04, 0.58, mm('#e8c040'), 0, 0.3, 0, tr, 0.01);
  cyl(0.22, 0.2, 0.7, mm('#c8342c', 0.6), -7.4, 0.35, 1.6, g, 14);
  // the far town behind the train
  for (let i = 0; i < 18; i++) { const x = -26 + i * 3.1 + rr(i, 1) * 1.2, h = 3 + rr(i, 2) * 5; box(2.4 + rr(i, 3), h, 2.5, mm(['#c8b8a0', '#a8b8c8', '#d0a888', '#9aa8a0'][i % 4]), x, h / 2 - 0.9, -16 - rr(i, 4) * 4, g, 0.05, false); }
  for (let i = 0; i < 14; i++) { const x = -22 + i * 3.4 + rr(i, 5), z = -9 - rr(i, 6) * 3; cyl(0.12, 0.16, 2.2, mm('#6a4a2a'), x, 1.1, z, g, 6); ball(0.9, mm(['#3a8a3a', '#4aa04a'][i % 2], 0.9, 0, {flatShading: true}), x, 2.6, z, g, false); }
  U.pillars = [-9, -3.6, 3.6, 9];
  return g;
}

/* ---------- SET 2: the "booking app" world. A dark-blue stage with big panels on the back wall (drawn each frame by main.js) ---------- */
function panel(g, x, y, w, h, tw, edge = '#ffd23a') {
  box(w + 0.14, h + 0.14, 0.08, mat(edge, 0.4, 0.2), x, y, -3.28, g, 0.04); const S = screenTex(tw, Math.round(tw * h / w));
  add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: S.t, toneMapped: false}), x, y, -3.235, g, false); return {S, w, h, x, y};
}
function makeInfo() {
  const g = group(400, 0, 0), U = g.userData;
  const fl = add(new THREE.PlaneGeometry(70, 16), mat('#ffffff', 0.5, 0.1, {map: gridT}), 0, 0, 3.5, g, false); fl.rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(70, 7), mat('#ffffff', 1, 0, {map: infoWallT}), 0, 3.5, -3.4, g, false);
  U.pan = {regret: panel(g, -0.95, 1.9, 1.75, 2.6, 512, '#e8342c'), bus: panel(g, 0.95, 1.9, 1.75, 2.6, 512, '#ffd23a'), map: panel(g, 6.0, 2.05, 3.1, 3.5, 768), search: panel(g, 10.2, 1.9, 2.6, 3.1, 640, '#2fc05a')};
  U.phone = group(14, 0, -2.2, g); const ph = U.phone; box(2.0, 3.7, 0.16, mat('#14141c', 0.3, 0.4), 0, 2.0, 0, ph, 0.12);
  U.pan.phone = {S: screenTex(512, 944), w: 1.8, h: 3.4}; add(new THREE.PlaneGeometry(1.8, 3.4), new THREE.MeshBasicMaterial({map: U.pan.phone.S.t, toneMapped: false}), 0, 2.0, 0.085, ph, false); ph.rotation.y = -0.12;
  glowSprite(414, 2.0, -2.5, 6, scene, '#6a8aff', 0.35);
  U.pan.chart = panel(g, 18.6, 1.9, 3.2, 3.2, 700, '#2fc05a');
  for (const x of [0, 6, 10.2, 14, 18.6]) { const r = add(new THREE.CircleGeometry(1.5, 28), new THREE.MeshBasicMaterial({color: '#6a8aff', transparent: true, opacity: 0.22, toneMapped: false}), x, 0.012, -1.4, g, false); r.rotation.x = -Math.PI / 2; }
  return g;
}

/* ---------- SET 3: the train, a window seat. Back wall z=-1.8, the window shows scrolling fields ---------- */
export const sceneryT = canvasTex(1024, 512, (c) => { const w = 1024, h = 512, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ec4f0'); g.addColorStop(0.55, '#d8eefc'); g.addColorStop(0.56, '#8ec060'); g.addColorStop(1, '#4a8a3a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#7aa88a'; c.beginPath(); c.moveTo(0, 290); for (let i = 0; i <= 8; i++) c.lineTo(i * 128, 250 + Math.sin(i * 1.7) * 30 + (i === 8 ? Math.sin(0) * 0 : 0)); c.lineTo(w, 290); c.fill();
  for (let r = 0; r < 14; r++) { c.strokeStyle = r % 2 ? 'rgba(40,110,30,.45)' : 'rgba(150,210,100,.4)'; c.lineWidth = 6 + r; c.beginPath(); c.moveTo(0, 300 + r * 17); c.lineTo(w, 300 + r * 17); c.stroke(); }
  for (const x of [90, 330, 560, 800, 960]) for (const dx of [0, -1024]) { const X = x + dx, hh = 150 + (x % 60); c.strokeStyle = '#6a4a2a'; c.lineWidth = 10; c.beginPath(); c.moveTo(X, 300); c.quadraticCurveTo(X + 8, 300 - hh / 2, X + 4, 300 - hh); c.stroke(); c.strokeStyle = '#2a8a3a'; c.lineWidth = 8; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.beginPath(); c.moveTo(X + 4, 300 - hh); c.quadraticCurveTo(X + 4 + Math.cos(a) * 40, 300 - hh - 20 + Math.sin(a) * 14, X + 4 + Math.cos(a) * 70, 300 - hh + Math.sin(a) * 40 + 20); c.stroke(); } }
  for (const x of [200, 700]) for (const dx of [0, -1024]) { c.strokeStyle = '#4a4a54'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + dx, 120); c.lineTo(x + dx, 330); c.moveTo(x + dx - 30, 150); c.lineTo(x + dx + 30, 150); c.stroke(); }
}, [1, 1]);
const seatMat = () => mat('#2a4a9a', 0.7);
function windowWall(g, w) {
  const sc = add(new THREE.PlaneGeometry(w, 1.6), new THREE.MeshBasicMaterial({map: sceneryT, toneMapped: false}), 0, 1.95, -1.78, g, false); g.userData.scenery = sc.material.map;
  for (const [x, y, ww, hh] of [[0, 2.82, w + 0.3, 0.12], [0, 1.1, w + 0.3, 0.18], [-w / 2 - 0.08, 1.95, 0.16, 1.8], [w / 2 + 0.08, 1.95, 0.16, 1.8]]) box(ww, hh, 0.12, mat('#e8e4dc', 0.6), x, y, -1.74, g, 0.02);
  for (let i = 0; i < 4; i++) box(w, 0.035, 0.04, mat('#2a2c34', 0.5, 0.5), 0, 1.45 + i * 0.32, -1.68, g, 0.01);
}
function makeTrain() {
  const g = group(800, 0, 0), U = g.userData;
  const fl = add(new THREE.PlaneGeometry(10, 9), mat('#6a3a2e', 0.9), 0, 0, 2.7, g, false); fl.rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(10, 3.4), mat('#58b0a8', 0.9), -0, 1.7, -1.9, g, false);
  windowWall(g, 3.0);
  const ce = add(new THREE.PlaneGeometry(10, 9), mat('#f0ece0', 0.95), 0, 3.4, 2.7, g, false); ce.rotation.x = Math.PI / 2;
  for (const sd of [-1, 1]) { const w = add(new THREE.PlaneGeometry(9, 3.4), mat('#e8dcc0', 0.9), sd * 4.2, 1.7, 2.6, g, false); w.rotation.y = -sd * Math.PI / 2; }
  box(3.4, 0.22, 1.0, seatMat(), 0, 0.5, -1.2, g, 0.06); box(3.4, 0.95, 0.22, seatMat(), 0, 1.0, -1.66, g, 0.06); for (const sd of [-1, 1]) box(0.1, 1.2, 1.1, mat('#e8e4dc', 0.6), sd * 1.75, 0.8, -1.15, g, 0.03);
  box(1.3, 0.05, 0.7, mat('#c8a060', 0.6), 0.0, 0.92, -0.9, g, 0.01); box(0.1, 0.5, 0.08, mat('#8a8a90', 0.4, 0.5), 0.0, 0.66, -0.9, g, 0.01);
  U.fan = group(0, 3.15, -0.4, g); cyl(0.05, 0.05, 0.3, mat('#d8d8dc', 0.4, 0.5), 0, 0.15, 0, U.fan, 8); for (let k = 0; k < 3; k++) { const b = box(0.9, 0.025, 0.2, mat('#e8e8ec', 0.4, 0.3), 0.45, 0, 0, U.fan, 0.01); b.position.set(Math.cos(k * 2.09) * 0.45, 0, Math.sin(k * 2.09) * 0.45); b.rotation.y = -k * 2.09; }
  box(3.2, 0.06, 0.5, mat('#6a6a74', 0.5, 0.4), 0, 2.95, -1.5, g, 0.01); for (const [x, c] of [[-0.8, '#c8342c'], [0.5, '#2a6a8a']]) box(0.8, 0.4, 0.4, mat(c, 0.7), x, 3.2, -1.5, g, 0.05);
  return g;
}

/* ---------- SET 4: the private bus, packed. Back wall z=-1.8 with a window; aisle in the middle ---------- */
function makeBus() {
  const g = group(1200, 0, 0), U = g.userData;
  const fl = add(new THREE.PlaneGeometry(10, 9), mat('#3a3a42', 0.9), 0, 0, 2.7, g, false); fl.rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(10, 3.4), mat('#c8b8a0', 0.9), 0, 1.7, -1.9, g, false);
  windowWall(g, 3.4);
  const ce = add(new THREE.PlaneGeometry(10, 9), mat('#e8e4dc', 0.95), 0, 3.0, 2.7, g, false); ce.rotation.x = Math.PI / 2;
  for (const sd of [-1, 1]) { const w = add(new THREE.PlaneGeometry(9, 3.0), mat('#d0c8b8', 0.9), sd * 4.2, 1.5, 2.6, g, false); w.rotation.y = -sd * Math.PI / 2; }
  for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) { const x = sd * 2.55, z = -1.0 + r * 1.3; box(1.3, 0.22, 0.9, mat('#a83a2e', 0.7), x, 0.5, z, g, 0.06); box(1.3, 0.8, 0.2, mat('#a83a2e', 0.7), x, 1.0, z - 0.45, g, 0.06); }
  for (const x of [-1.0, 1.0]) cyl(0.04, 0.04, 3.0, mat('#f0c830', 0.4, 0.5), x, 1.5, 0.3, g, 8); cyl(0.04, 0.04, 8, mat('#f0c830', 0.4, 0.5), 0, 2.9, 0.3, g, 8).rotation.z = Math.PI / 2;
  add(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({map: label('HYD → VIZAG   ₹3,500', 1024, 213, '#17101a', '#ffd23a', 100, {r: 22, edge: '#ffd23a'}), toneMapped: false}), 0, 2.75, -1.7, g, false);
  return g;
}
SETS.platform = {x: 0, g: makePlatform()}; SETS.info = {x: 400, g: makeInfo()}; SETS.train = {x: 800, g: makeTrain()}; SETS.bus = {x: 1200, g: makeBus()};
export const hemi = new THREE.HemisphereLight('#a0b0d0', '#3a3a40', 1.0); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffd8b0', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.028;
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 70}); scene.add(sun, sun.target);
export const spot = new THREE.SpotLight("#fff2d0", 0, 14, 0.45, 0.5, 1.2); scene.add(spot, spot.target);
/* ---------- glowing particles ---------- */
export function particles(p, n, color, size) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), glowMat(color, 1), n); m.frustumCulled = false; m.count = 0; p.add(m); return m; }
const _o = new THREE.Object3D();
export function setInst(m, list) { m.count = list.length; list.forEach(([x, y, z, s, sy, rx = 0, rz = 0], i) => { _o.position.set(x, y, z); _o.scale.set(s, s * (sy ?? 1), s); _o.rotation.set(rx, 0, rz); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; }
