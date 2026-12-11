// Indian vehicles showcase: train (loco + coaches), Hyderabad-style metro, TSRTC-style bus. Built by code, one set per vehicle, far apart on x.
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
/* ---------- a rail car with real window holes and a furnished inside ---------- */
const FLOOR = 1.25;   // floor height above the ground; rails top at 0.25
function wallMat(len, h, draw, tint, u = 100) {
  const pw = Math.round(len * u), ph = Math.round(h * u), t = ctex(pw, ph, (c) => draw(c, u, pw, ph));
  return new THREE.MeshStandardMaterial({map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45, metalness: tint ? 0.25 : 0.05});
}
const cut = (c, f) => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over'; };
function seatRow(p, x, z, dir, col = '#8a3a2a', len = 1.1) { box(len, 0.1, 0.52, mc(col, 0.8), x, 0.42, z, p, 0.03); box(len, 0.5, 0.08, mc(col, 0.8), x, 0.72, z + dir * 0.28, p, 0.03); }
function bogie(p, x, o = {}) {
  const wb = o.wb ?? 1.0, r = o.r ?? 0.45, y = r + (o.rail ?? 0.25) - (o.floor ?? FLOOR) + (o.dy ?? 0);   // wheel centre relative to the floor
  box(wb * 2 + 1.0, 0.22, 1.7, mc('#2a2a30', 0.5, 0.5), x, y + 0.5, 0, p, 0.04); for (const sz of [-0.95, 0.95]) { box(wb * 2 + 1.1, 0.3, 0.12, mc('#3a3a40', 0.5, 0.5), x, y + 0.25, sz, p, 0.03); for (const sx of [-wb * 0.9, wb * 0.9]) cyl(0.07, 0.07, 0.3, mc('#9a9ca4', 0.4, 0.7), x + sx, y + 0.4, sz, p, 8); }
  for (const wx of [-wb, wb]) { for (const wz of [-0.75, 0.75]) wheel(p, x + wx, y, wz, r); cylZ(0.07, 1.8, mc('#2a2a30', 0.5, 0.6), x + wx, y, 0, p, 10); }
}
// kind: gs | sl | ac | emu | metro | pantry.  Returns the car group; floor is y=0 inside it.
function railCar(parent, x, o = {}) {
  const L = o.L ?? 15.5, W = o.W ?? 3.1, H = o.H ?? 2.6, kind = o.kind ?? 'sl', cg = group(x, o.floor ?? FLOOR, o.z ?? 0, parent);
  const LIV = {gs: ['#2a55a4', '#f4f2ec'], sl: ['#2a55a4', '#f4f2ec'], ac: ['#d4d9e2', '#7a1f2a'], emu: ['#eef0f4', '#1f4f9c'], metro: ['#e6eaf0', '#c8342c'], pantry: ['#2a55a4', '#f4f2ec']}[kind], [base, stripe] = LIV;
  const nW = o.nWin ?? (kind === 'ac' ? 9 : kind === 'gs' ? 10 : 9), winW = kind === 'metro' ? 1.5 : 1.05, wy = kind === 'ac' ? 0.78 : 0.82, wh = kind === 'ac' ? 1.0 : kind === 'metro' ? 1.2 : 1.05;
  const doors = o.doors ?? (kind === 'metro' ? [1.9, 5.7, 9.5, 13.3] : [0.75, L - 0.75]), span = L - 3.4;
  const winX = []; if (kind === 'metro' || kind === 'emu') { for (let i = 0; i < doors.length - 1; i++) { const a = doors[i] + 0.8, c2 = doors[i + 1] - 0.8, n = kind === 'metro' ? 1 : Math.max(1, Math.round((c2 - a) / 1.5)); for (let j = 0; j < n; j++) winX.push(a + (c2 - a) * (j + 0.5) / n); } } else for (let i = 0; i < nW; i++) winX.push(1.8 + (i + 0.5) * (span / nW));
  const draw = (c, u, w, h) => {
    const Y = (m) => h - (m + 0.0) * u;   // metres above the floor -> pixel row
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    if (kind === 'ac') { c.fillStyle = stripe; c.fillRect(0, Y(2.35), w, 0.12 * u); c.fillRect(0, Y(0.45), w, 0.12 * u); c.fillStyle = '#2a55a4'; c.fillRect(0, Y(2.2), w, 0.05 * u); }
    else if (kind === 'metro') { c.fillStyle = stripe; c.fillRect(0, Y(0.35), w, 0.2 * u); c.fillStyle = '#1f6a3a'; c.fillRect(0, Y(0.12), w, 0.07 * u); }
    else if (kind === 'emu') { c.fillStyle = '#f0c830'; c.fillRect(0, Y(0.5), w, 0.35 * u); c.fillStyle = stripe; c.fillRect(0, Y(2.1), w, 0.18 * u); c.fillRect(0, Y(0.5) - 0.12 * u, w, 0.1 * u); }
    else { c.fillStyle = stripe; c.fillRect(0, Y(2.45), w, 0.1 * u); c.fillRect(0, Y(0.2), w, 0.1 * u); c.fillStyle = '#f0c830'; c.fillRect(0, Y(2.32), w, 0.06 * u); }
    c.fillStyle = '#17101a'; c.font = `700 ${0.26 * u}px BT2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = kind === 'ac' || kind === 'metro' || kind === 'emu' ? '#17101a' : '#ffffff';
    const label = {gs: 'జనరల్ · GENERAL', sl: 'S5 · SLEEPER', ac: 'B2 · 3 TIER AC', emu: 'MMTS · హైదరాబాద్', metro: 'హైదరాబాద్ మెట్రో · HYDERABAD METRO', pantry: 'PANTRY CAR'}[kind];
    c.fillText(label, w * 0.5, Y(0.27)); if (kind !== 'metro') c.fillText(kind === 'emu' ? 'SOUTH CENTRAL RAILWAY' : 'INDIAN RAILWAYS', w * 0.5, Y(2.1) + 0.0);
    // doors and windows are holes
    cut(c, () => {
      for (const dx of doors) { const dw = kind === 'metro' ? 1.3 : 0.95; rrect(c, (dx - dw / 2) * u, Y(2.4), dw * u, 2.4 * u, 10); }
      for (const wx of winX) rrect(c, (wx - winW / 2) * u, Y(wy + wh), winW * u, wh * u, kind === 'metro' ? 14 : 10);
    });
    // frames and bars over the holes
    c.strokeStyle = kind === 'ac' || kind === 'metro' ? '#8a909a' : '#d8dce2'; c.lineWidth = 7;
    for (const wx of winX) { c.strokeRect((wx - winW / 2) * u, Y(wy + wh), winW * u, wh * u); if (kind === 'gs' || kind === 'sl' || kind === 'emu') { c.strokeStyle = '#2a2c34'; c.lineWidth = 5; const nb = kind === 'gs' ? 5 : 2; for (let b = 0; b < nb; b++) { const t = (b + 1) / (nb + 1); c.beginPath(); if (kind === 'gs') { c.moveTo((wx - winW / 2 + t * winW) * u, Y(wy + wh)); c.lineTo((wx - winW / 2 + t * winW) * u, Y(wy)); } else { c.moveTo((wx - winW / 2) * u, Y(wy) - t * wh * u); c.lineTo((wx + winW / 2) * u, Y(wy) - t * wh * u); } c.stroke(); } c.strokeStyle = '#d8dce2'; c.lineWidth = 7; } }
    for (const dx of doors) { const dw = kind === 'metro' ? 1.3 : 0.95; c.strokeStyle = '#f0c830'; c.lineWidth = 8; c.strokeRect((dx - dw / 2) * u, Y(2.4), dw * u, 2.4 * u); }
  };
  const wm = wallMat(L, H + 0.1, draw, kind === 'ac');
  for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(L, H + 0.1), wm, 0, H / 2 - 0.05, s * W / 2, cg, false); p.userData.wall = s; if (s < 0) p.rotation.y = Math.PI; }
  // tinted glass for sealed windows (AC, metro, EMU)
  if (kind === 'ac' || kind === 'metro' || kind === 'emu') for (const s of [1, -1]) for (const wx of winX) add(new THREE.PlaneGeometry(winW, wh), new THREE.MeshStandardMaterial({color: '#304860', transparent: true, opacity: kind === 'ac' ? 0.55 : 0.22, roughness: 0.1, metalness: 0.5}), wx - L / 2, wy + wh / 2 - 0.0, s * (W / 2 - 0.015), cg, false).userData.wall = s;
  box(L, 0.18, W - 0.02, mc('#4a4a52', 0.8), 0, -0.09, 0, cg, 0.02);                          // floor
  box(L - 0.1, 0.07, W - 0.14, mc('#eee8dc', 0.9), 0, H + 0.03, 0, cg, 0.02, false).userData.roof = true;          // ceiling
  for (let i = 0; i < 6; i++) box(0.9, 0.03, 0.18, emis('#fff6d8'), -L / 2 + 1.5 + i * ((L - 3) / 5), H - 0.01, 0, cg, 0.01, false).userData.roof = true;   // lights
  const solid = o.solidEnds ?? [], ow = kind === 'metro' || kind === 'emu' ? 2.2 : 0.95, oh = 2.1, Wi = W - 0.04;
  for (const e of [1, -1]) { const ex = e * (L / 2 - 0.06);
    if (solid.includes(e)) { box(0.12, H + 0.1, Wi, mc(base, 0.6), ex, H / 2 - 0.05, 0, cg, 0.02); continue; }
    for (const sg of [1, -1]) box(0.12, H + 0.1, (Wi - ow) / 2, mc(base, 0.6), ex, H / 2 - 0.05, sg * (ow / 2 + (Wi - ow) / 4), cg, 0.02);
    box(0.12, H - oh, ow, mc(base, 0.6), ex, (oh + H) / 2, 0, cg, 0.02);
    box(0.5, 0.06, ow + 0.1, mc('#3a3a42', 0.7), e * (L / 2 + 0.0), 0.0, 0, cg, 0.01, false); }   // the doorway through the end wall, with a floor plate
  if (kind === 'gs' || kind === 'sl' || kind === 'ac' || kind === 'pantry') {   // a toilet cubicle at one end, with its door facing the aisle
    box(1.3, 2.3, 1.3, mc('#d8d4c8', 0.8), -L / 2 + 1.2, 1.15, W / 2 - 0.85, cg, 0.04); add(new THREE.PlaneGeometry(0.8, 1.9), new THREE.MeshBasicMaterial({map: label('TOILET\nటాయిలెట్', 256, 480, '#2a55a4', '#ffffff', 52, {r: 10}), toneMapped: false}), -L / 2 + 1.2, 1.1, W / 2 - 0.85 - 0.66, cg, false).rotation.y = Math.PI; box(0.1, 0.1, 0.03, emis('#3ad06a'), -L / 2 + 1.55, 1.7, W / 2 - 0.85 - 0.67, cg, 0.01, false); }
  for (const dx of doors) for (const s of [1, -1]) box(0.14, 0.14, 0.08, mc('#c8342c', 0.5), dx - L / 2 + 0.62, 1.9, s * (W / 2 - 0.1), cg, 0.02, false);   // alarm chain box beside each door
  if (kind === 'metro') for (const dx of doors) for (const s of [1, -1]) box(0.5, 0.08, 0.05, emis('#ff3a2a'), dx - L / 2, H - 0.15, s * (W / 2 - 0.05), cg, 0.01, false);   // door-closing light
  if (kind === 'gs' || kind === 'sl' || kind === 'pantry') for (let i = 0; i < 4; i++) { const fx = -L / 2 + 2.5 + i * 3.4; for (const r of [0, 1.57]) { const bl = box(1.1, 0.02, 0.14, mc('#9a9ca4', 0.4, 0.5), fx, H - 0.1, 0, cg, 0.005, false); bl.rotation.y = r; bl.userData.roof = true; } cyl(0.06, 0.06, 0.12, mc('#6a6a72'), fx, H - 0.04, 0, cg, 8).userData.roof = true; }   // ceiling fans
  const roof = cylX(W / 2 + 0.02, L, mc(kind === 'ac' || kind === 'metro' || kind === 'emu' ? '#c8ccd4' : '#b8bcc4', 0.6), 0, H, 0, cg, 28); roof.scale.set(0.27, 1, 1); roof.userData.roof = true;
  // furnishing and people
  const furnish = {gs: furnishGS, sl: furnishSL, ac: furnishAC, emu: furnishEMU, metro: furnishMetro, pantry: furnishGS}[kind]; furnish(cg, L, W, H, winX, doors);
  cg.userData = {L, W, H, kind, winX, doors, floor: o.floor ?? FLOOR, rail: o.rail ?? 0.25};
  return cg;
}
function furnishGS(cg, L, W, H, winX, doors) {
  for (const z of [1, -1]) winX.forEach((wx, i) => { const x = wx - L / 2; seatRow(cg, x, z * (W / 2 - 0.42), -z, '#8a4a2a', 1.05);
    for (const k of [-0.28, 0.28]) if (rr(i * 3 + k, z) < 0.85) human(cg, x + k, 0, z * (W / 2 - 0.45), {pose: 'sit', yaw: z > 0 ? Math.PI : 0, kind: rr(i, z + k) < 0.3 ? 'woman' : 'man', id: i * 2 + (z > 0 ? 1 : 0), item: rr(i, k * 5) < 0.3 ? 'phone' : rr(i, k * 7) < 0.4 ? 'cup' : undefined}); });
  for (let i = 0; i < 12; i++) human(cg, -L / 2 + 1.6 + rr(i, 4) * (L - 3.2), 0, (rr(i, 5) - 0.5) * 1.1, {pose: 'stand', yaw: rr(i, 6) < 0.5 ? Math.PI / 2 : -Math.PI / 2, kind: i % 5 === 0 ? 'woman' : i % 7 === 0 ? 'kid' : 'man', id: i + 3, item: i % 4 === 0 ? 'bag' : i % 3 === 0 ? 'phone' : undefined});
  for (const z of [1, -1]) { box(L - 1.2, 0.05, 0.5, mc('#9a9a9a', 0.5, 0.5), 0, 1.7, z * (W / 2 - 0.3), cg, 0.01, false); for (let i = 0; i < 7; i++) box(0.5 + rr(i, 9 * z) * 0.4, 0.3 + rr(i, 3) * 0.2, 0.4, mc(['#8a4a2a', '#2a6a8a', '#7a3a7a', '#c8a050', '#4a7a3a'][i % 5], 0.9), -L / 2 + 1.6 + i * 1.9, 1.87, z * (W / 2 - 0.3), cg, 0.06, false); }
  { const hl = human(cg, 0, 0, 0, {pose: 'lie', kind: 'man', id: 9, item: 'phone'}); hl.rotation.order = 'YXZ'; hl.rotation.set(-Math.PI / 2, 0, Math.PI / 2); hl.position.set(-2.4, 1.8, W / 2 - 0.35); }   // sleeping on the luggage rack
  { const hl = human(cg, 0, 0, 0, {pose: 'lie', kind: 'woman', id: 2}); hl.rotation.order = 'YXZ'; hl.rotation.set(-Math.PI / 2, 0, Math.PI / 2); hl.position.set(2.8, 0.12, 0.3); }   // and one on the floor
  for (const dx of doors) for (let k = 0; k < 2; k++) human(cg, dx - L / 2 + (k - 0.5) * 0.4, 0, 0.5 * (k ? 1 : -1) + 0.2, {pose: 'stand', yaw: Math.PI / 2 * (k ? 1 : -1), kind: 'man', id: 40 + k + (dx > 5 ? 3 : 0), item: 'phone'});
  for (const i of [-4.5, -1.5, 1.8, 4.8]) { cyl(0.04, 0.04, H, mc('#c8ccd4', 0.3, 0.8), i, H / 2, 0, cg, 8); }
}
function berths(cg, L, W, H, ac) {
  const n = 6, x0 = -L / 2 + 2.9, pitch = 2.1, blank = ['#e8e4dc', '#c8d8e8', '#e0c8c8'], col = ac ? '#c8c4bc' : '#2a55a4', upc = ac ? '#bdb9b0' : '#3a68b8';
  const lay = (x, y, z, k, id, ph) => { const h = human(cg, 0, 0, 0, {pose: 'lie', kind: k, id, item: ph ? 'phone' : undefined}); h.rotation.order = 'YXZ'; h.rotation.set(-Math.PI / 2, 0, Math.PI / 2); h.position.set(x + 0.85, y + 0.1, z); return h; };
  for (let i = 0; i < n; i++) { const xb = x0 + i * pitch;
    for (const s of [1, -1]) { const zz = s * (W / 2 - 0.45), zw = s * (W / 2 - 0.12), q = i * 2 + (s > 0 ? 1 : 0);
      box(1.9, 0.1, 0.6, mc(col, 0.85), xb, 0.42, zz, cg, 0.03); box(1.9, 0.5, 0.06, mc(col, 0.85), xb, 0.72, zw, cg, 0.03);
      box(1.9, 0.08, 0.62, mc(upc, 0.85), xb, 1.95, zz, cg, 0.02);
      const down = q % 3 === 0;
      if (down) box(1.9, 0.08, 0.62, mc(col, 0.85), xb, 1.2, zz, cg, 0.02); else box(1.9, 0.05, 0.5, mc(col, 0.85), xb, 1.5, zw, cg, 0.02).rotation.x = s * 1.5;   // middle berth: down, or folded against the wall
      box(0.05, 0.9, 0.5, mc('#8a8c94', 0.5, 0.5), xb + pitch / 2 - 0.12, 1.0, zz, cg, 0.01, false); for (let r = 0; r < 4; r++) box(0.04, 0.03, 0.3, mc('#c8ccd4', 0.4, 0.7), xb + pitch / 2 - 0.15, 0.7 + r * 0.38, zz, cg, 0.005, false);   // ladder
      if (ac) { if (rr(q, 1) < 0.8) { lay(xb, 0.5, zz, rr(q, 2) < 0.4 ? 'woman' : 'man', q, rr(q, 3) < 0.5); box(1.1, 0.14, 0.55, mc(blank[q % 3], 0.95), xb - 0.1, 0.62, zz, cg, 0.06, false); }
        if (down && rr(q, 4) < 0.8) lay(xb, 1.28, zz, 'man', q + 40, true); if (rr(q, 5) < 0.7) { lay(xb, 2.03, zz, rr(q, 6) < 0.4 ? 'woman' : 'man', q + 7, rr(q, 8) < 0.4); box(1.1, 0.14, 0.55, mc(blank[(q + 1) % 3], 0.95), xb - 0.1, 2.15, zz, cg, 0.06, false); }
        box(0.02, 1.0, 0.5, mc('#7a1f2a', 0.9), xb - 0.9, 1.4, zz + s * 0.0, cg, 0.01, false); }
      else { if (q % 2) lay(xb, 0.5, zz, 'man', q, true); else for (const k of [-0.45, 0.45]) human(cg, xb + k, 0, zz - s * 0.02, {pose: 'sit', yaw: s > 0 ? Math.PI : 0, kind: rr(q, k + 3) < 0.35 ? 'woman' : 'man', id: q * 3 + k * 5, item: rr(q, k * 8) < 0.5 ? 'phone' : rr(q, k * 3) < 0.4 ? 'cup' : undefined});
        if (down) lay(xb, 1.28, zz, 'man', q + 40, rr(q, 6) < 0.5); if (q % 3) lay(xb, 2.03, zz, rr(q, 6) < 0.4 ? 'woman' : 'man', q + 7, true); }
      box(0.3, 0.2, 0.4, mc(['#8a4a2a', '#2a6a8a', '#c8a050'][q % 3], 0.9), xb, 0.15, zz - s * 0.12, cg, 0.05); }   // bag under the lower berth
  }
}
function furnishSL(cg, L, W, H, winX, doors) {
  berths(cg, L, W, H, false);
  for (const k of [0, 1]) human(cg, -3 + k * 6, 0, 0, {pose: 'stand', yaw: Math.PI / 2, kind: k ? 'porter' : 'man', id: 22 + k, item: 'cup'});
  cyl(0.14, 0.12, 0.35, mc('#c8ccd4', 0.3, 0.8), -3 + 0.35, 0.85, 0.22, cg, 12);   // the chai vendor's kettle
  box(0.8, 0.6, 0.5, mc('#c8342c', 0.7), 3.0, 0.35, 0.0, cg, 0.05); human(cg, 3.9, 0, 0.0, {pose: 'stand', yaw: -Math.PI / 2, kind: 'porter', id: 7, item: 'cup'});   // pantry trolley and the boy pushing it
}
function furnishAC(cg, L, W, H, winX, doors) {
  berths(cg, L, W, H, true);
  human(cg, 1.2, 0, 0.05, {pose: 'stand', yaw: Math.PI / 2, kind: 'tt', id: 3, item: 'satchel'}); box(0.3, 0.02, 0.22, mc('#fff4d0'), 1.2, 1.2, 0.25, cg, 0.005, false);   // the ticket checker with his chart
  human(cg, 1.9, 0, 0.05, {pose: 'stand', yaw: -Math.PI / 2, kind: 'man', id: 4, item: 'phone', arm: true});                                  // a passenger showing the e-ticket
  box(1.6, 0.05, 0.6, mc('#7a1f2a', 0.8), 5, 0.04, 0, cg, 0.02);
}
function furnishEMU(cg, L, W, H, winX, doors) {
  for (const z of [1, -1]) { for (let i = 0; i < 5; i++) { const x = -L / 2 + 2.2 + i * 2.6; box(2.0, 0.1, 0.5, mc('#2a55a4', 0.8), x, 0.42, z * (W / 2 - 0.35), cg, 0.03); box(2.0, 0.45, 0.07, mc('#2a55a4', 0.8), x, 0.7, z * (W / 2 - 0.08), cg, 0.03);
      for (const k of [-0.6, 0, 0.6]) if (rr(i + k, z) < 0.8) human(cg, x + k, 0, z * (W / 2 - 0.37), {pose: 'sit', yaw: z > 0 ? Math.PI : 0, kind: rr(i, k + z) < 0.3 ? 'woman' : 'man', id: i * 3 + (z > 0), item: rr(i, k * 4) < 0.45 ? 'phone' : undefined}); } }
  for (let i = 0; i < 16; i++) human(cg, -L / 2 + 1.5 + rr(i, 8) * (L - 3), 0, (rr(i, 9) - 0.5) * 1.1, {pose: 'stand', yaw: rr(i, 2) < 0.5 ? Math.PI / 2 : -Math.PI / 2, kind: i % 4 === 0 ? 'woman' : 'man', id: i + 9, item: i % 3 === 0 ? 'phone' : i % 5 === 0 ? 'bag' : undefined, arm: i % 2 === 0});
  for (const z of [-0.5, 0.5]) box(L - 1, 0.04, 0.04, mc('#c8ccd4', 0.3, 0.8), 0, H - 0.35, z, cg, 0.005, false);
  for (let i = 0; i < 12; i++) { const x = -L / 2 + 1 + i * 1.3; for (const z of [-0.5, 0.5]) cyl(0.012, 0.012, 0.32, mc('#c8ccd4', 0.3, 0.8), x, H - 0.51, z, cg, 6); }
}
function furnishMetro(cg, L, W, H, winX, doors) {
  for (const z of [1, -1]) { for (let i = 0; i < winX.length; i++) { const x = winX[i] - L / 2; for (const k of [-0.42, 0.42]) { box(0.8, 0.08, 0.5, mc(i % 2 ? '#e0782a' : '#2a55a4', 0.7), x + k * 0.0, 0.46, z * (W / 2 - 0.35), cg, 0.04); } }
    for (let i = 0; i < winX.length; i++) { const x = winX[i] - L / 2; for (const k of [-0.42, 0.42]) { if (rr(i + k, z) < 0.8) human(cg, x + k, 0, z * (W / 2 - 0.37), {pose: 'sit', seatY: 0.46, yaw: z > 0 ? Math.PI : 0, kind: rr(i, k * 3 + z) < 0.35 ? 'woman' : 'man', id: i * 2 + (z > 0) + (k > 0), item: rr(i, k * 6) < 0.55 ? 'phone' : undefined}); } } }
  for (let i = 0; i < 11; i++) human(cg, -L / 2 + 1.4 + rr(i, 8) * (L - 2.8), 0, (rr(i, 9) - 0.5) * 1.0, {pose: 'stand', yaw: rr(i, 2) < 0.5 ? Math.PI / 2 : -Math.PI / 2, kind: i % 3 === 0 ? 'woman' : 'man', id: i + 4, item: i % 2 ? 'phone' : undefined, arm: true});
  for (const x of [-4.2, -1.4, 1.4, 4.2]) cyl(0.035, 0.035, H, mc('#e8ecf2', 0.3, 0.8), x, H / 2, 0, cg, 8);
  for (const z of [-0.3, 0.3]) box(L - 1.5, 0.05, 0.05, mc('#e8ecf2', 0.3, 0.8), 0, H - 0.1, z, cg, 0.005, false);
  box(L - 3, 0.28, 0.02, mc('#fff6d8', 0.6), 0, H - 0.2, W / 2 - 0.1, cg, 0.01, false); box(L - 3, 0.28, 0.02, mc('#fff6d8', 0.6), 0, H - 0.2, -(W / 2 - 0.1), cg, 0.01, false);   // route strips
}
/* ---------- fittings every coach shares ---------- */
function fittings(cg, o = {}) {
  const {L, W, H, kind, doors} = cg.userData, gold = mc('#f0c830', 0.5, 0.2);
  for (const s of [1, -1]) {
    for (const dx of doors) { box(0.9, 0.08, 0.38, mc('#8a8c94', 0.5, 0.6), dx - L / 2, -0.55, s * (W / 2 + 0.2), cg, 0.01); box(0.9, 0.08, 0.38, mc('#8a8c94', 0.5, 0.6), dx - L / 2, -0.95, s * (W / 2 + 0.22), cg, 0.01);
      for (const hx of [-0.5, 0.5]) cyl(0.025, 0.025, 1.3, gold, dx - L / 2 + hx, 0.7, s * (W / 2 + 0.08), cg, 8); }
    for (const tx of [-3.2, 3.2]) box(1.4, 0.5, 0.7, mc('#2a2a30', 0.6), tx, -0.55, s * 0.85, cg, 0.06);   // under-slung tanks
  }
  box(L - 2.5, 0.18, W - 0.5, mc('#17356a', 0.6), 0, -0.3, 0, cg, 0.04);
  for (const e of [1, -1]) { cylX(0.12, 0.6, mc('#2a2a30', 0.5, 0.6), e * (L / 2 + 0.3), -0.05, 0, cg, 12); box(0.12, 0.3, 0.3, mc('#b8bcc4', 0.3, 0.8), e * (L / 2 + 0.1), -0.2, 0.7, cg, 0.02); box(0.12, 0.3, 0.3, mc('#b8bcc4', 0.3, 0.8), e * (L / 2 + 0.1), -0.2, -0.7, cg, 0.02); }
  if (kind === 'ac') for (const ax of [-3.5, 3.5]) box(2.4, 0.38, 1.3, mc('#e8ecf2', 0.5, 0.3), ax, H + 0.5, 0, cg, 0.08).userData.roof = true;
  else if (kind !== 'metro') for (let i = 0; i < 5; i++) cyl(0.11, 0.14, 0.2, mc('#9a9ca4', 0.5, 0.5), -5.5 + i * 2.7, H + 0.43, 0, cg, 12).userData.roof = true;
  for (const s of [1, -1]) box(L - 3, 0.06, 0.05, mc('#c8ccd4', 0.3, 0.8), 0, 1.45, s * (W / 2 + 0.03), cg, 0.005, false);   // grab rail
  const bo = {wb: 1.0, r: 0.45, floor: cg.userData.floor, rail: cg.userData.rail}; bogie(cg, -L / 2 + 2.6, bo); bogie(cg, L / 2 - 2.6, bo);
}
/* ---------- the rubber vestibule (gangway) joining two coaches ---------- */
function gangway(parent, x, gap, floor, kind) {
  const w = kind === 'metro' || kind === 'emu' ? 2.2 : 1.0, g = group(x, floor, 0, parent);
  box(gap + 0.2, 0.08, w + 0.3, mc('#3a3a42', 0.7), 0, -0.04, 0, g, 0.02);
  for (const s of [1, -1]) box(gap + 0.1, 2.2, 0.12, mc('#1a1a1e', 0.9), 0, 1.05, s * (w / 2 + 0.12), g, 0.02);
  box(gap + 0.1, 0.12, w + 0.36, mc('#1a1a1e', 0.9), 0, 2.15, 0, g, 0.02);
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) box(0.03, 2.2, 0.16, mc('#3a3a3e', 0.9), -gap / 2 + 0.1 + i * (gap - 0.2) / 4, 1.05, s * (w / 2 + 0.12), g, 0.005, false);
}
/* ---------- electric loco: blue, with a driver and assistant visible in the cab ---------- */
function makeLoco(parent, x, o = {}) {
  const L = 17, TW = 3.0, g = group(x, 0, 0, parent), [c1, c2, c3] = o.liv ?? ['#1f4f9c', '#f4f2ec', '#e0782a'];
  add(shapedBody(L, 3.2, TW, {nose: 1.7, taper: 0.86, drop: 0.5, front: true, back: true, base: c1, bands: [[1.1, 1.38, c2], [0.98, 1.08, c3]]}), vcMat(), 0, 3.05, 0, g);
  box(L - 1.0, 0.6, TW + 0.06, mc(c3, 0.6), 0, 1.3, 0, g, 0.03); box(L - 1.0, 0.1, TW + 0.08, mc('#17356a', 0.5), 0, 4.72, 0, g, 0.03);
  const sd = (len) => wallMat(len, 2.7, (c, u, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h); c.fillStyle = c2; c.fillRect(0, h * 0.58, w, 0.28 * u); c.fillStyle = c3; c.fillRect(0, h * 0.58 + 0.3 * u, w, 0.1 * u);
    c.fillStyle = '#0e2447'; for (const [x0, n] of [[1.8, 7], [5.6, 7], [9.4, 5]]) for (let i = 0; i < n; i++) rrect(c, (x0 + i * 0.3) * u, 0.3 * u, 0.18 * u, 1.2 * u, 8);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${0.34 * u}px BT2, sans-serif`; c.fillText('INDIAN RAILWAYS', w * 0.5, h * 0.58 + 0.72 * u); c.font = `700 ${0.26 * u}px BT2, sans-serif`; c.fillText((o.name ?? 'WAP-7 · 30421 · LALLAGUDA'), w * 0.5, h * 0.18);
    c.fillStyle = '#0e1a2a'; rrect(c, 0.15 * u, 0.35 * u, 0.7 * u, 1.5 * u, 10); rrect(c, w - 0.85 * u, 0.35 * u, 0.7 * u, 1.5 * u, 10); c.fillStyle = '#7ab0d8'; rrect(c, 0.25 * u, 0.45 * u, 0.5 * u, 0.55 * u, 8); rrect(c, w - 0.75 * u, 0.45 * u, 0.5 * u, 0.55 * u, 8); });
  for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(L - 3.4, 2.7), sd(L - 3.4), 0, 3.05, s * (TW / 2 + 0.012), g, false); if (s < 0) p.rotation.y = Math.PI; }
  // cab ends
  for (const s of [1, -1]) {
    const e = group(s * (L / 2 + 0.01), 0, 0, g); e.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    add(new THREE.PlaneGeometry(2.6, 1.0), mc('#1a2a3a', 0.7), 0, 3.5, 0.03, e, false);               // the cab window's dark inside
    box(2.7, 0.5, 0.5, mc(c1, 0.5), 0, 2.95, 0.3, e, 0.05); box(2.7, 0.22, 0.5, mc('#0e2447'), 0, 4.1, 0.3, e, 0.04);   // console and visor
    for (const px of [-1.18, 0, 1.18]) box(0.1, 1.0, 0.3, mc('#0e2447'), px, 3.55, 0.35, e, 0.02);
    const pilots = [[-0.55, 'khaki'], [0.55, 'khaki']]; pilots.forEach(([px, k], i) => { const h = human(e, px, 2.0, 0.12, {pose: 'stand', kind: k, id: i + (s > 0 ? 7 : 2), item: i ? 'cup' : undefined}); h.scale.setScalar(0.95); });
    add(new THREE.PlaneGeometry(2.5, 1.0), new THREE.MeshStandardMaterial({color: '#6a90b0', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.6}), 0, 3.5, 0.52, e, false);
    for (const wx of [-0.6, 0.6]) { cylZ(0.015, 0.55, mc('#17101a'), wx * 0.9, 3.75, 0.56, e, 6).rotation.set(0, 0, 0.9 * (wx > 0 ? -1 : 1)); }   // wipers
    for (const hx of [-0.55, 0.55]) box(0.38, 0.4, 0.12, emis('#fff6d0'), hx, 2.3, 0.1, e, 0.1, false);
    box(0.16, 0.16, 0.1, emis('#ff3a2a'), -1.1, 2.3, 0.1, e, 0.03, false); box(0.16, 0.16, 0.1, emis('#ff3a2a'), 1.1, 2.3, 0.1, e, 0.03, false);
    box(0.9, 0.24, 0.05, mc('#f6f2e8'), 0, 1.75, 0.1, e, 0.02, false); box(2.7, 0.28, 0.14, mc(c3, 0.6), 0, 1.0, 0.08, e, 0.03);
    for (const bz of [-1.0, 1.0]) { cylZ(0.0001, 0.001, mc('#000'), 0, 0, 0, e, 3).visible = false; const b = cyl(0.16, 0.16, 0.6, mc('#2a2a30', 0.4, 0.6), bz, 1.25, 0.35, e, 16); b.rotation.x = Math.PI / 2; box(0.1, 0.5, 0.05, mc('#b8bcc4', 0.3, 0.8), bz, 1.25, 0.65, e, 0.01, false); }
    box(0.4, 0.5, 0.5, mc('#2a2a30'), -0.9, 1.3, 0.3, e, 0.05); cyl(0.05, 0.05, 0.4, mc('#c8342c'), 0.9, 1.35, 0.35, e, 8);   // air hoses
    // side mirrors on stalks
    for (const mz of [-1, 1]) { box(0.5, 0.05, 0.06, mc('#2a2a30', 0.5, 0.5), mz * 1.52, 3.65, 0.35, e, 0.01); box(0.05, 0.3, 0.2, mc('#1a1a22', 0.5), mz * 1.78, 3.65, 0.35, e, 0.02); box(0.02, 0.26, 0.17, mc('#b8d0e8', 0.1, 0.8), mz * 1.78 + (mz > 0 ? -0.03 : 0.03), 3.65, 0.36, e, 0.005, false); }
  }
  for (const px of [-2.5, 3.2]) { const pg = group(px, 4.72, 0, g); for (const sz of [-0.6, 0.6]) { box(0.1, 0.08, 0.1, mc('#2a2a30'), 0, 0.02, sz, pg, 0.01); const a = box(0.06, 1.3, 0.06, mc('#9a9ca4', 0.4, 0.7), 0, 0.6, sz, pg, 0.01); a.rotation.z = 0.5; const b = box(0.06, 1.3, 0.06, mc('#9a9ca4', 0.4, 0.7), 0, 1.4, sz, pg, 0.01); b.rotation.z = -0.5; } box(0.14, 0.06, 1.8, mc('#3a3a40'), 0.0, 1.9, 0, pg, 0.01, false); box(0.1, 0.06, 1.7, mc('#2a2a30'), 0, 0.05, 0, pg, 0.01, false); }
  for (const rx of [-6.4, 6.4]) box(1.4, 0.35, 2.1, mc('#9a9ca4', 0.5, 0.5), rx, 4.9, 0, g, 0.05);
  for (const bx of [-5.6, 5.6]) { const bg = group(bx, 0, 0, g); box(4.4, 0.3, 1.6, mc('#2a2a30', 0.5, 0.5), 0, 1.05, 0, bg, 0.04); for (const sz of [-0.95, 0.95]) box(4.4, 0.4, 0.14, mc('#3a3a40', 0.5, 0.5), 0, 0.8, sz, bg, 0.03); for (const wx of [-1.8, 0, 1.8]) { for (const wz of [-0.75, 0.75]) wheel(bg, wx, 0.8, wz, 0.55); cylZ(0.07, 1.8, mc('#2a2a30', 0.5, 0.6), wx, 0.8, 0, bg, 10); } }
  return g;
}
/* ---------- a track with a platform, masts and wire ---------- */
function trackSet(g, o = {}) {
  groundPlane(g, 220, 120, '#9a9a72', 0);
  const bed = add(new THREE.PlaneGeometry(200, 3.8), mat('#ffffff', 1, 0, {map: gravelT}), 0, 0.14, 0, g, false); bed.rotation.x = -Math.PI / 2;
  for (const z of [-0.72, 0.72]) box(200, 0.12, 0.09, mc('#8a8c94', 0.35, 0.7), 0, 0.2, z, g, 0.01, false);
  for (let x = -98; x <= 98; x += 0.62) box(0.2, 0.1, 2.5, mc('#6a6a66'), x, 0.17, 0, g, 0.01, false);
  if (o.platform !== false) { box(200, 1.1, 5.2, mc('#b4b0a8'), 0, 0.55, 4.55, g, 0.02); box(200, 0.03, 0.4, mc('#f0c830'), 0, 1.115, 2.1, g, 0.005, false); }
  if (o.wire !== false) { for (let x = -96; x <= 96; x += 11) { box(0.22, 7.8, 0.22, mc('#8a8c94', 0.5, 0.6), x, 3.9, -5.2, g, 0.01); box(0.14, 0.14, 6.0, mc('#8a8c94', 0.5, 0.6), x, 7.2, -2.2, g, 0.01, false); box(0.04, 1.1, 0.04, mc('#6a6c74'), x, 6.55, 0, g, 0.005, false); }
    box(200, 0.035, 0.035, mc('#d8a050', 0.4, 0.8), 0, 6.05, 0, g, 0.005, false); box(200, 0.03, 0.03, mc('#3a3a40'), 0, 6.65, 0, g, 0.005, false); }
  for (let i = 0; i < 26; i++) { const x = -90 + i * 7 + rr(i, 1) * 2, z = -26 - rr(i, 2) * 14; cyl(0.2, 0.28, 3.4, mc('#6a4a2a'), x, 1.7, z, g, 6); ball(2.0 + rr(i, 3), mc(['#3a8a3a', '#4aa04a', '#5a9a3a'][i % 3], 0.9), x, 4.2, z, g, false); }
  for (let i = 0; i < 16; i++) { const x = -80 + i * 10 + rr(i, 4) * 3, h = 5 + rr(i, 5) * 8; box(5 + rr(i, 6) * 3, h, 5, mc(['#d8c8a8', '#b8c8d8', '#e0b898', '#c8b8c8'][i % 4]), x, h / 2, -42 - rr(i, 7) * 6, g, 0.1, false); }
}
/* ================= SET: the long-distance express (loco + AC, sleeper and two general coaches) ================= */
function makeExpress(into) {
  const g = into ?? group(0, 0, 0); if (!into) trackSet(g);
  makeLoco(g, 8.4);
  const gap = 0.9, Lc = 15.5; let x = 8.4 - 17 / 2 - 1.0 - Lc / 2;
  const kinds = ['ac', 'sl', 'gs', 'gs'];
  kinds.forEach((k, i) => { const cg = railCar(g, x, {kind: k, L: Lc, solidEnds: [...(i === 0 ? [1] : []), ...(i === kinds.length - 1 ? [-1] : [])]}); fittings(cg); if (i < kinds.length - 1) gangway(g, x - (Lc + 1.3) / 2, 1.3, FLOOR, k); x -= Lc + 1.3; });
  return g;
}
/* ---------- a cab window with a driver visible behind glass (metro, local train) ---------- */
function cabFront(parent, x, y, w, h, o = {}) {
  const e = group(x, 0, 0, parent); e.rotation.y = Math.PI / 2;
  add(new THREE.PlaneGeometry(w, h), mc('#16222e', 0.7), 0, y, 0.03, e, false);
  box(w + 0.1, 0.4, 0.5, mc(o.col ?? '#e6eaf0', 0.5), 0, y - h / 2 - 0.1, 0.3, e, 0.05); box(w + 0.1, 0.2, 0.5, mc(o.col ?? '#e6eaf0', 0.5), 0, y + h / 2 + 0.1, 0.3, e, 0.04);
  for (const px of [-w / 2 - 0.05, w / 2 + 0.05]) box(0.12, h, 0.3, mc(o.col ?? '#e6eaf0', 0.5), px, y, 0.35, e, 0.02);
  const dr = human(e, 0.0, y - h / 2 - 0.4 - 0.3, 0.14, {pose: 'stand', kind: 'khaki', id: o.id ?? 5, item: 'cup'}); dr.scale.setScalar(0.95);
  box(w * 0.5, 0.06, 0.25, mc('#2a2a30'), 0, y - h / 2 + 0.07, 0.4, e, 0.02, false); box(0.1, 0.14, 0.1, emis('#ff9a2a'), -0.2, y - h / 2 + 0.16, 0.4, e, 0.02, false);
  add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({color: '#6a90b0', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.6}), 0, y, 0.52, e, false);
  for (const wx of [-0.5, 0.5]) { const wp = box(0.02, 0.6, 0.02, mc('#17101a'), wx, y - 0.1, 0.56, e, 0.005, false); wp.rotation.z = wx > 0 ? -0.9 : 0.9; }
  return e;
}
/* ================= SET: a goods train: freight loco, coal wagons, tank wagons, container wagons ================= */
function wagon(parent, x, kind, L = 10) {
  const FY = 1.5, g = group(x, FY, 0, parent), W = 2.9, bo = {wb: 0.9, r: 0.42, floor: FY, rail: 0.25};
  box(L, 0.3, W - 0.2, mc('#2a2a30', 0.6), 0, -0.1, 0, g, 0.03);
  bogie(g, -L / 2 + 1.8, bo); bogie(g, L / 2 - 1.8, bo);
  for (const e of [1, -1]) { box(0.4, 0.3, 0.7, mc('#17101a', 0.8), e * (L / 2 + 0.3), 0, 0, g, 0.05); cylX(0.1, 0.5, mc('#2a2a30', 0.5, 0.6), e * (L / 2 + 0.35), -0.15, 0, g, 10); for (const z of [-0.8, 0.8]) { box(0.1, 0.25, 0.25, mc('#b8bcc4', 0.3, 0.8), e * (L / 2 + 0.15), 0.1, z, g, 0.02); } }
  if (kind === 'coal') {
    const body = mc('#8a3a24', 0.8); box(L, 0.1, W, body, 0, 0.08, 0, g, 0.02);
    for (const z of [1, -1]) { box(L, 1.9, 0.12, body, 0, 1.1, z * (W / 2), g, 0.03); for (let i = 0; i < 14; i++) box(0.14, 1.8, 0.1, mc('#6a2a1a', 0.8), -L / 2 + 0.6 + i * ((L - 1.2) / 13), 1.1, z * (W / 2 + 0.08), g, 0.02, false); box(L + 0.1, 0.12, 0.2, mc('#6a2a1a', 0.7), 0, 2.08, z * (W / 2), g, 0.02, false); }
    for (const e of [1, -1]) box(0.12, 1.9, W, body, e * (L / 2), 1.1, 0, g, 0.03);
    for (let i = 0; i < 26; i++) { const b = ball(0.45 + rr(i, 3) * 0.3, mc(i % 4 ? '#1a1a1c' : '#2a2a2e', 0.9), -L / 2 + 0.8 + (i % 13) * ((L - 1.6) / 12), 2.0 + rr(i, 2) * 0.25, (i < 13 ? -0.45 : 0.45) + (rr(i, 5) - 0.5) * 0.5, g, false); b.scale.set(1.2, 0.8, 1); }
    add(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshBasicMaterial({map: label('BOXN · COAL\nSCCL', 512, 140, '#8a3a24', '#f4f2ec', 46, {r: 8}), toneMapped: false}), 0, 1.0, W / 2 + 0.07, g, false);
  } else if (kind === 'tank') {
    const t = cylX(1.35, L - 1.2, mc('#2c2c30', 0.45, 0.2), 0, 1.75, 0, g, 28);
    for (const e of [1, -1]) { const cap = ball(1.35, mc('#2c2c30', 0.45, 0.2), e * (L / 2 - 0.6), 1.75, 0, g, true); cap.scale.set(0.35, 1, 1); }
    cyl(0.45, 0.5, 0.45, mc('#3a3a40', 0.5, 0.5), 0, 3.2, 0, g, 16); cyl(0.38, 0.38, 0.06, mc('#c8ccd4', 0.3, 0.8), 0, 3.46, 0, g, 16);
    box(L - 2, 0.06, 0.5, mc('#c8ccd4', 0.4, 0.6), 0, 3.15, 0, g, 0.01, false);
    for (const s of [1, -1]) { for (let i = 0; i < 5; i++) box(0.04, 0.04, 0.4, mc('#c8ccd4', 0.3, 0.8), L / 2 - 1.2, 0.3 + i * 0.5, s * 1.4, g, 0.005, false); box(0.04, 2.3, 0.04, mc('#c8ccd4', 0.3, 0.8), L / 2 - 1.2, 1.5, s * 1.55, g, 0.005, false); }
    for (const s of [1, -1]) add(new THREE.PlaneGeometry(2.4, 0.9), new THREE.MeshBasicMaterial({map: label('HIGH SPEED DIESEL\nDANGEROUS · మండే పదార్థం', 640, 230, '#f4f2ec', '#c8342c', 46, {r: 10}), toneMapped: false}), 0, 1.75, s * 1.36, g, false).rotation.y = s > 0 ? 0 : Math.PI;
    box(L - 1.5, 0.1, 0.3, mc('#2c2c30'), 0, 0.5, 0, g, 0.02, false);
  } else {   // container wagon
    box(L, 0.08, W, mc('#4a4a52', 0.7), 0, 0.12, 0, g, 0.02);
    for (let i = 0; i < 2; i++) for (const [j, c] of [[0, ['#2a5aa4', '#c8342c'][i % 2]], [1, i ? '#e0a030' : '#f4f2ec']]) { const cx = (i - 0.5) * (L / 2 - 0.1); const cb = box(L / 2 - 0.4, 2.55, 2.45, mc(c, 0.7), cx, 1.45 + j * 2.6, 0, g, 0.03);
      for (let k = 0; k < 16; k++) box(0.05, 2.45, 0.02, mc('#00000022'.slice(0, 7), 0.9), cx - (L / 4 - 0.3) + k * ((L / 2 - 0.6) / 15), 1.45 + j * 2.6, 1.23, g, 0.005, false); if (j === 0) for (const s of [1, -1]) { add(new THREE.PlaneGeometry(L / 2 - 1, 0.8), new THREE.MeshBasicMaterial({map: label(i ? 'SEACARGO · 20ft' : 'TS EXPRESS · 20ft', 512, 128, 'rgba(0,0,0,0)', '#ffffff', 56, {r: 4}), transparent: true, toneMapped: false}), cx, 1.7, s * 1.235, g, false).rotation.y = s > 0 ? 0 : Math.PI; } }
  }
  g.userData = {L};
}
function makeGoods(into) {
  const g = into ?? group(400, 0, 0); if (!into) trackSet(g, {platform: false});
  makeLoco(g, 12, {liv: ['#2f6a3a', '#f0c830', '#c8342c'], name: 'WAG-9HC · 31022 · KAZIPET'});
  let x = 12 - 17 / 2 - 0.9 - 5; for (const k of ['tank', 'coal', 'coal', 'cont', 'tank']) { wagon(g, x, k, 10); x -= 11.1; }
  return g;
}
SETS.goods = makeGoods();
/* ================= SET: MMTS local train (3 cars, cab at the front) ================= */
function cabBlock(parent, xFace, floor, W, col, label2, bands) {
  const bl = 3.6; add(shapedBody(bl, 3.2, W, {nose: 3.0, taper: 0.8, drop: 0.6, front: true, base: col, bands}), vcMat(0.35, 0.2), xFace - bl / 2, floor + 1.35, 0, parent);
  const e = cabFront(parent, xFace + 0.01, floor + 1.72, 2.0, 1.0, {col, id: 8});
  for (const hz of [-0.95, 0.95]) { box(0.14, 0.34, 0.34, emis('#fff6d0'), xFace + 0.02, floor + 0.55, hz, parent, 0.08, false); box(0.1, 0.16, 0.2, emis('#ff9a2a'), xFace + 0.0, floor + 0.55, hz * 1.35, parent, 0.03, false); }
  box(0.08, 0.2, 1.0, emis('#101010'), xFace + 0.03, floor + 2.5, 0, parent, 0.02, false);
  add(new THREE.PlaneGeometry(1.0, 0.2), new THREE.MeshBasicMaterial({map: ctex(256, 64, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff9a2a'; c.font = '700 40px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label2, w / 2, h / 2 + 2); }), toneMapped: false}), xFace + 0.075, floor + 2.5, 0, parent, false).rotation.y = Math.PI / 2;
  for (const s of [1, -1]) { box(0.5, 0.05, 0.06, mc('#2a2a30', 0.5, 0.5), xFace - 0.9, floor + 1.7, s * (W / 2 + 0.1), parent, 0.01); box(0.05, 0.3, 0.2, mc('#1a1a22', 0.5), xFace - 0.9, floor + 1.7, s * (W / 2 + 0.35), parent, 0.02); }
}
function makeMMTS(into) {
  const g = into ?? group(800, 0, 0); if (!into) trackSet(g);
  const L = 15.5, cars = 3; let x = 6;
  for (let k = 0; k < cars; k++) { const front = k === 0; const cg = railCar(g, x, {kind: 'emu', L: 15.5, doors: [1.6, 5.1, L - 5.1, L - 1.6], solidEnds: [...(k === 0 ? [1] : []), ...(k === cars - 1 ? [-1] : [])]}); fittings(cg); if (k < cars - 1) gangway(g, x - (L + 1.3) / 2, 1.3, FLOOR, 'emu'); if (front) cabBlock(g, x + L / 2 + 3.6, FLOOR, 3.1, '#eef0f4', 'SECUNDERABAD', [[0.25, 0.75, '#f0c830'], [0.85, 0.97, '#1f4f9c']]); x -= L + 1.3; }
  return g;
}
SETS.mmts = makeMMTS();
/* ================= SET: Hyderabad-style metro: a station on a viaduct, doors open, people boarding ================= */
function makeMetro(into) {
  const g = into ?? group(1200, 0, 0), conc = mc('#b6b2aa', 0.9), DY = 10.5, RAIL = DY + 0.4, FL = RAIL + 1.0;
  if (!into) groundPlane(g, 220, 90, '#6d6a62', 0);
  const road = add(new THREE.PlaneGeometry(200, 14), mat('#ffffff', 0.95, 0, {map: canvasTex(256, 64, (c) => { c.fillStyle = '#62626a'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#e8e4dc'; for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 8, 30, 36, 4); }, [32, 1])}), 0, 0.02, 14, g, false); road.rotation.x = -Math.PI / 2;
  for (let x = -90; x <= 90; x += 22) { cyl(0.95, 1.15, DY - 1.0, conc, x, (DY - 1.0) / 2, 0, g, 24); box(2.8, 1.5, 9.8, conc, x, DY - 0.75, 0, g, 0.3); }
  box(200, 1.1, 9.4, conc, 0, DY - 0.05, 0, g, 0.1);
  for (const s of [1, -1]) { box(200, 0.9, 0.18, mc('#d8d4cc'), 0, DY + 1.0, s * 4.7, g, 0.02); box(200, 0.14, 0.2, mc('#c8342c'), 0, DY + 1.5, s * 4.7, g, 0.02, false); }
  box(200, 0.3, 9.0, mc('#4a4a50'), 0, DY + 0.65, 0, g, 0.02);
  for (const tz of [-2.6, 2.6]) { for (const z of [-0.72, 0.72]) box(200, 0.1, 0.08, mc('#9a9ca4', 0.3, 0.8), 0, RAIL - 0.05, tz + z, g, 0.01, false); for (let x = -98; x <= 98; x += 0.7) box(0.2, 0.08, 2.0, mc('#2a2a2e'), x, RAIL - 0.12, tz, g, 0.01, false); }
  // station: an island platform, glass canopy, name boards, benches, signs
  box(60, 0.95, 2.2, mc('#c8c4bc'), 0, FL - 0.55, 0, g, 0.03); box(60, 0.04, 0.3, mc('#f0c830'), 0, FL - 0.06, 0.95, g, 0.005, false); box(60, 0.04, 0.3, mc('#f0c830'), 0, FL - 0.06, -0.95, g, 0.005, false);
  box(60, 0.2, 8.0, mat('#9ac8e8', 0.2, 0.3, {transparent: true, opacity: 0.55}), 0, DY + 6.2, 0, g, 0.03);
  for (const s of [1, -1]) box(60, 0.14, 0.14, mc('#4a5a6a', 0.4, 0.6), 0, DY + 6.05, s * 4.0, g, 0.01, false);
  for (let x = -26; x <= 26; x += 8) cyl(0.14, 0.14, 5.4, mc('#c8ccd4', 0.4, 0.5), x, FL + 2.5, 0, g, 12);
  for (const sz of [1.2, -1.2]) add(new THREE.PlaneGeometry(4.2, 1.0), new THREE.MeshBasicMaterial({map: label('అమీర్‌పేట్\nAMEERPET', 768, 200, '#c8342c', '#ffffff', 68, {edge: '#ffffff', r: 20}), toneMapped: false}), 0, DY + 5.2, sz, g, false).rotation.y = sz > 0 ? 0 : Math.PI;
  for (const x of [-18, 18]) { box(1.8, 0.1, 0.5, mc('#2a55a4'), x, FL + 0.45, 0, g, 0.03); box(1.8, 0.5, 0.08, mc('#2a55a4'), x, FL + 0.75, -0.22, g, 0.03); for (const k of [0, 1]) human(g, x - 0.4 + k * 0.8, FL, 0.05, {pose: 'sit', seatY: 0.45, yaw: Math.PI, kind: k ? 'woman' : 'man', id: x + k, item: 'phone'}); }
  for (let i = 0; i < 9; i++) human(g, -26 + i * 6.2 + rr(i, 1) * 2, FL, (rr(i, 2) - 0.5) * 1.2, {pose: 'stand', yaw: rr(i, 3) * 6, kind: i % 3 === 0 ? 'woman' : 'man', id: i + 2, item: i % 2 ? 'phone' : 'bag'});
  // trees and buildings
  for (let x = -80; x <= 80; x += 7) { const z = 6 + rr(x, 3) * 3; cyl(0.1, 0.14, 1.8, mc('#6a4a2a'), x + 2, 0.9, z, g, 6); ball(1.1, mc(['#3a8a3a', '#4aa04a'][Math.abs(Math.floor(x)) % 2], 0.9), x + 2, 2.5, z, g, false); }
  for (let i = 0; i < 12; i++) { const h = 8 + rr(i, 5) * 14; box(6 + rr(i, 6) * 3, h, 6, mc(['#d8c8a8', '#b8c8d8', '#e0b898', '#c8b8c8'][i % 4]), -70 + i * 13, h / 2, -26, g, 0.1, false); }
  // the train: 3 cars, the front car with a cab, on the +z track
  const L = 15.2; let x = 8; for (let k = 0; k < 3; k++) { const cg = railCar(g, x, {kind: 'metro', L, floor: FL, rail: RAIL, z: 2.6, solidEnds: [...(k === 0 ? [1] : []), ...(k === 2 ? [-1] : [])]}); fittings(cg); if (k < 2) gangway(group(0, 0, 2.6, g), x - (L + 1.3) / 2, 1.3, FL, 'metro'); if (k === 0) cabBlock(group(0, 0, 2.6, g), x + L / 2 + 3.6, FL, 3.1, '#e6eaf0', 'MIYAPUR', [[0.4, 0.62, '#c8342c'], [0.28, 0.36, '#1f6a3a']]); x -= L + 1.3; }
  return g;
}
SETS.metro = makeMetro();
/* ================= SET: TSRTC-style express bus, see-through windows, driver, conductor and passengers ================= */
function makeBus(into) {
  const g = into ?? group(1600, 0, 0), BL = 11.6, BW = 2.6, FY = 0.95, H = 2.35, red = '#c8342c', cream = '#f2ead8';
  if (!into) groundPlane(g, 160, 80, '#6d6a62', 0);
  const road = add(new THREE.PlaneGeometry(160, 18), mat('#ffffff', 0.95, 0, {map: canvasTex(256, 64, (c) => { c.fillStyle = '#62626a'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#e8e4dc'; for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 8, 30, 36, 4); }, [24, 1])}), 0, 0.02, 0, g, false); road.rotation.x = -Math.PI / 2;
  box(160, 0.2, 6, mc('#b4b0a8'), 0, 0.1, -11, g, 0.02);
  for (const x of [-10, -3]) cyl(0.07, 0.07, 3, mc('#2a55a4', 0.5, 0.4), x, 1.5, -9, g, 10); box(7.4, 0.12, 2.2, mc('#2a55a4'), -6.5, 3.05, -9.6, g, 0.03); box(6.8, 1.6, 0.06, mat('#9ac8e8', 0.2, 0.3, {transparent: true, opacity: 0.45}), -6.5, 1.5, -10.6, g, 0.01, false);
  add(new THREE.PlaneGeometry(3.2, 0.55), new THREE.MeshBasicMaterial({map: label('బస్ స్టాప్ · BUS STOP', 768, 140, '#2a55a4', '#ffffff', 60, {r: 14}), toneMapped: false}), -6.5, 3.4, -8.45, g, false);
  for (const k of [0, 1, 2]) human(g, -9 + k * 1.2, 0.2, -9.7, {pose: 'stand', yaw: 0.4, kind: k === 1 ? 'woman' : 'man', id: k + 11, item: k === 0 ? 'bag' : 'phone'});
  const bg = group(0, FY, 0, g);
  // shell
  box(BL, 0.2, BW, mc('#4a4a52', 0.8), 0, -0.1, 0, bg, 0.02); box(BL - 0.1, 0.07, BW - 0.1, mc('#eee8dc', 0.9), 0, H + 0.03, 0, bg, 0.02, false).userData.roof = true;
  box(BL + 0.1, 0.22, BW + 0.08, mc(cream, 0.5), 0, H + 0.2, 0, bg, 0.1).userData.roof = true; box(BL, 0.5, BW + 0.04, mc('#2a2a30', 0.6), 0, -0.45, 0, bg, 0.05);
  const win = [-4.5, -2.9, -1.3, 0.3, 1.9], dX = BL / 2 - 1.7;
  const side = (s) => wallMat(BL, H + 0.2, (c, u, w, h) => {
    const Y = (m) => h - m * u, X = (m) => (m + BL / 2) * u;
    c.fillStyle = red; c.fillRect(0, 0, w, h); c.fillStyle = cream; c.fillRect(0, Y(0.62), w, 0.5 * u); c.fillRect(0, Y(H + 0.18), w, 0.1 * u); c.fillStyle = '#1f4f9c'; c.fillRect(0, Y(0.12), w, 0.1 * u);
    c.fillStyle = red; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${0.34 * u}px BT2, sans-serif`; c.fillText('TSRTC EXPRESS', X(-1.2), Y(0.36)); c.fillStyle = '#ffd23a'; c.font = `700 ${0.22 * u}px BT2, sans-serif`;
    cut(c, () => { for (const x of win) rrect(c, X(x) - 0.7 * u, Y(1.95), 1.4 * u, 1.1 * u, 10); if (s < 0) rrect(c, X(dX) - 0.55 * u, Y(2.2), 1.1 * u, 2.2 * u, 8); else rrect(c, X(BL / 2 - 0.95) - 0.45 * u, Y(2.0), 0.9 * u, 1.1 * u, 8); });
    c.strokeStyle = '#2a2a30'; c.lineWidth = 8; for (const x of win) { c.strokeRect(X(x) - 0.7 * u, Y(1.95), 1.4 * u, 1.1 * u); c.beginPath(); c.moveTo(X(x), Y(1.95)); c.lineTo(X(x), Y(0.85)); c.stroke(); }
    if (s < 0) { c.strokeStyle = '#c8ccd4'; c.lineWidth = 8; c.strokeRect(X(dX) - 0.55 * u, Y(2.2), 1.1 * u, 2.2 * u); }
    c.fillStyle = '#ffffff'; c.fillRect(0, Y(0.2), 0, 0);
  }, false, 110);
  for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(BL, H + 0.2), side(s), 0, H / 2 - 0.0, s * BW / 2, bg, false); p.userData.wall = s; if (s < 0) p.rotation.y = Math.PI; }
  for (const s of [1, -1]) for (const x of win) add(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshStandardMaterial({color: '#304860', transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.5}), x, 1.4, s * (BW / 2 - 0.02), bg, false).userData.wall = s;
  // front wall: a big windscreen
  const fr = group(BL / 2 - 0.02, 0, 0, bg); fr.rotation.y = Math.PI / 2;
  add(new THREE.PlaneGeometry(BW, H + 0.2), wallMat(BW, H + 0.2, (c, u, w, h) => { c.fillStyle = red; c.fillRect(0, 0, w, h); c.fillStyle = cream; c.fillRect(0, h - 0.7 * u, w, 0.1 * u); cut(c, () => rrect(c, 0.2 * u, h - 2.15 * u, w - 0.4 * u, 1.35 * u, 14)); c.strokeStyle = '#2a2a30'; c.lineWidth = 9; c.strokeRect(0.2 * u, h - 2.15 * u, w - 0.4 * u, 1.35 * u); c.beginPath(); c.moveTo(w / 2, h - 2.15 * u); c.lineTo(w / 2, h - 0.8 * u); c.stroke(); }, false, 130), 0, H / 2, 0.02, fr, false);
  add(new THREE.PlaneGeometry(BW - 0.3, 1.3), new THREE.MeshStandardMaterial({color: '#304860', transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.5}), 0, 1.45, 0.04, fr, false);
  add(new THREE.PlaneGeometry(BW - 0.3, 0.3), new THREE.MeshBasicMaterial({map: ctex(768, 90, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff9a2a'; c.font = '700 56px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HYDERABAD → VIZAG', w / 2, h / 2 + 2); }), toneMapped: false}), 0, 2.28, 0.05, fr, false);
  box(BW + 0.1, 0.95, 0.3, mc(red, 0.45), 0, -0.4, 0.1, fr, 0.08); box(BW + 0.06, 0.1, 0.3, mc(cream, 0.5), 0, -0.05, 0.13, fr, 0.03);
  box(BW - 0.7, 0.45, 0.06, mc('#2a2a30', 0.6), 0, -0.45, 0.28, fr, 0.02, false); for (let i = 0; i < 6; i++) box(BW - 0.8, 0.03, 0.04, mc('#9a9ca4', 0.4, 0.6), 0, -0.6 + i * 0.07, 0.31, fr, 0.005, false);
  box(BW + 0.12, 0.28, 0.3, mc('#2a2a30', 0.5, 0.5), 0, -0.8, 0.22, fr, 0.06); cylZ(0.04, 0.2, mc('#9a9ca4', 0.3, 0.8), 0.6, -0.78, 0.4, fr, 8);   // bumper and tow hook
  for (const hz of [-1, 1]) { cylZ(0.2, 0.12, mc('#2a2a30', 0.4, 0.5), hz * 0.9, -0.35, 0.27, fr, 20).rotation.set(Math.PI / 2, 0, 0); const hl = cylZ(0.16, 0.14, emis('#fff6d0'), hz * 0.9, -0.35, 0.28, fr, 20); box(0.28, 0.1, 0.1, emis('#ffa030'), hz * 1.14, -0.15, 0.25, fr, 0.03, false); cylZ(0.07, 0.1, emis('#ffffe0'), hz * 0.55, -0.7, 0.3, fr, 12); }
  add(new THREE.PlaneGeometry(0.62, 0.16), new THREE.MeshBasicMaterial({map: ctex(256, 66, (c, w, h) => { c.fillStyle = '#f2ead8'; c.fillRect(0, 0, w, h); c.fillStyle = '#17101a'; c.font = '700 40px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TS 08 Z 0421', w / 2, h / 2 + 2); }), toneMapped: false}), 0, -0.62, 0.275, fr, false);
  // wipers
  for (const wx of [-0.55, 0.45]) { const a = box(0.03, 0.95, 0.03, mc('#17101a'), wx, 0.95, 0.07, fr, 0.005, false); a.rotation.z = wx < 0 ? 0.55 : 0.5; box(0.03, 0.04, 0.04, mc('#17101a'), wx, 0.5, 0.07, fr, 0.005, false); }
  // big side mirrors on double arms, a convex mirror beneath each, and a small mirror inside above the windscreen
  for (const s of [1, -1]) { const mx = s * (BW / 2 + 0.68);
    for (const my of [1.8, 1.25]) box(0.75, 0.05, 0.06, mc('#2a2a30', 0.5, 0.6), s * (BW / 2 + 0.32), my, 0.04, fr, 0.01);
    const br = box(0.5, 0.04, 0.05, mc('#2a2a30', 0.5, 0.6), s * (BW / 2 + 0.1), 1.0, 0.04, fr, 0.01); br.rotation.z = s * 0.9;
    box(0.06, 0.7, 0.07, mc('#2a2a30', 0.5, 0.6), s * (BW / 2 + 0.62), 1.55, 0.04, fr, 0.01);
    box(0.3, 0.8, 0.14, mc('#1a1a22', 0.6), mx, 1.55, 0.05, fr, 0.05); box(0.24, 0.7, 0.02, mc('#c8e0f4', 0.05, 0.9), mx, 1.55, 0.13, fr, 0.005, false);
    const cv = ball(0.12, mc('#c8e0f4', 0.05, 0.9), s * (BW / 2 + 0.55), 0.95, 0.07, fr, false); cv.scale.set(1, 1, 0.45); box(0.03, 0.45, 0.03, mc('#2a2a30'), s * (BW / 2 + 0.5), 1.2, 0.04, fr, 0.005, false); box(0.28, 0.03, 0.03, mc('#2a2a30'), s * (BW / 2 + 0.38), 1.2, 0.04, fr, 0.005, false); }
  box(0.5, 0.2, 0.06, mc('#1a1a22', 0.6), 0.5, 2.05, -0.15, fr, 0.02, false); box(0.46, 0.16, 0.02, mc('#c8e0f4', 0.05, 0.9), 0.5, 2.05, -0.12, fr, 0.005, false);
  // tail
  const tl = group(-BL / 2 + 0.02, 0, 0, bg); tl.rotation.y = -Math.PI / 2;
  add(new THREE.PlaneGeometry(BW, H + 0.2), wallMat(BW, H + 0.2, (c, u, w, h) => { c.fillStyle = red; c.fillRect(0, 0, w, h); c.fillStyle = cream; c.fillRect(0, h - 0.7 * u, w, 0.1 * u); cut(c, () => { rrect(c, 0.8 * u, h - 2.05 * u, 1.0 * u, 1.95 * u, 8); }); c.strokeStyle = '#c8ccd4'; c.lineWidth = 8; c.strokeRect(0.8 * u, h - 2.05 * u, 1.0 * u, 1.95 * u); c.fillStyle = '#ffffff'; c.font = `700 ${0.3 * u}px BT2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TSRTC', w / 2, h - 0.35 * u); }, false, 130), 0, H / 2, 0.02, tl, false);
  box(0.08, 0.35, 0.06, mc('#c8342c', 0.5), -0.55, 0.95, 0.06, tl, 0.02, false); add(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({map: ctex(256, 66, (c, w, h) => { c.fillStyle = '#1f9a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 32px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT · నిష్క్రమణ', w / 2, h / 2 + 2); }), toneMapped: false}), -0.5, 2.15, 0.06, tl, false);
  box(BW + 0.1, 0.9, 0.3, mc(red, 0.45), 0, -0.4, 0.1, tl, 0.08); for (const hz of [-1, 1]) { box(0.3, 0.2, 0.08, emis('#ff2a2a'), hz * 1.05, 0.2, 0.15, tl, 0.04, false); box(0.14, 0.1, 0.08, emis('#ffa030'), hz * 1.05, 0.55, 0.15, tl, 0.02, false); }
  for (let i = 0; i < 6; i++) box(0.05, 0.04, 0.3, mc('#c8ccd4', 0.3, 0.8), -0.9, 0.0 + i * 0.4, 0.2, tl, 0.005, false);
  // wheels, arches, mud flaps, steps, handrail
  for (const bx of [3.9, -3.0]) { box(1.9, 0.9, BW + 0.06, mc('#1a1a1e', 0.9), bx, -0.15, 0, bg, 0.06); for (const wz of [-1.22, 1.22]) { wheel(bg, bx, 0.58 - FY, wz, 0.58, 0.26); } for (const wz of [-1.37, 1.37]) box(0.9, 0.5, 0.03, mc('#17101a', 0.9), bx - 0.8, -0.7, wz, bg, 0.01, false); }
  for (const wz of [-1.22, 1.22]) wheel(bg, -3.0, 0.58 - FY, wz * 0.0 + wz * 1.0, 0.58, 0.26);
  for (const k of [0, 1]) box(1.0, 0.1, 0.4, mc('#8a8c94', 0.5, 0.5), dX, -0.35 - k * 0.45, -BW / 2 - 0.22, bg, 0.01); for (const hx of [-0.55, 0.55]) cyl(0.025, 0.025, 1.6, mc('#f0c830', 0.4, 0.4), dX + hx, 0.8, -BW / 2 - 0.05, bg, 8);
  // inside: 2 + 2 seats, driver, conductor, passengers
  const seatC = ['#2a55a4', '#8a3a2a'];
  for (let r = 0; r < 8; r++) { const x = -4.7 + r * 1.0 + (r > 4 ? 0.3 : 0); for (const z of [-1.0, -0.55, 0.55, 1.0]) { if (x > 3.0 && z < 0) continue; box(0.5, 0.1, 0.42, mc(seatC[r % 2], 0.8), x, 0.42, z, bg, 0.03); box(0.08, 0.6, 0.42, mc(seatC[r % 2], 0.8), x - 0.28, 0.75, z, bg, 0.03);
      const id = r * 4 + (z > 0 ? 2 : 0) + (Math.abs(z) > 0.7 ? 1 : 0); if (rr(id, 9) < 0.78) human(bg, x - 0.05, 0, z, {pose: 'sit', yaw: Math.PI / 2, kind: rr(id, 3) < 0.35 ? 'woman' : rr(id, 4) < 0.08 ? 'kid' : 'man', id, item: rr(id, 5) < 0.35 ? 'phone' : rr(id, 6) < 0.2 ? 'bag' : undefined}); } }
  cylX(0.02, BL - 3, mc('#c8ccd4', 0.3, 0.8), -0.8, H - 0.3, 0.0, bg, 8);
  for (const [x, z] of [[1.2, 0.0], [-1.6, 0.1], [-3.5, -0.05]]) human(bg, x, 0, z, {pose: 'stand', yaw: Math.PI / 2, kind: x > 0 ? 'woman' : 'man', id: x * 3 + 20, item: x > 0 ? 'bag' : 'phone', arm: true});
  const drv = human(bg, BL / 2 - 1.1, 0, 0.95, {pose: 'sit', seatY: 0.5, yaw: Math.PI / 2, kind: 'khaki', id: 6, item: 'cup'});
  box(0.5, 0.1, 0.5, mc('#17101a', 0.9), BL / 2 - 1.3, 0.45, 0.95, bg, 0.04); box(0.1, 0.6, 0.5, mc('#17101a', 0.9), BL / 2 - 1.55, 0.78, 0.95, bg, 0.04);
  box(0.4, 0.6, BW - 0.3, mc('#2a2a30', 0.7), BL / 2 - 0.4, 0.6, 0, bg, 0.05); const sw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24), mc('#17101a', 0.6)); sw.position.set(BL / 2 - 0.6, 1.0, 0.95); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.4; sw.castShadow = true; bg.add(sw);
  const cond = human(bg, dX + 0.9, 0, -0.35, {pose: 'stand', yaw: -Math.PI / 2.4, kind: 'khaki', id: 3, item: 'satchel'}); box(0.12, 0.18, 0.1, emis('#9ad8ff'), dX + 0.78, 1.12, -0.6, bg, 0.02, false);
  const brd = human(g, dX, 0.62, -BW / 2 - 0.5, {pose: 'stand', yaw: Math.PI, kind: 'woman', id: 3, item: 'bag'}); brd.scale.setScalar(0.95);
  // exits: folding front door leaves, an EXIT sign, a cab partition, a fire extinguisher and a roof hatch
  for (const dxs of [-0.5, 0.5]) { const lf = box(0.5, 2.0, 0.04, mc('#c8ccd4', 0.4, 0.6), dX + dxs * 0.8, 1.0, -BW / 2 + 0.25, bg, 0.01, false); lf.rotation.y = dxs * 2.2; }
  box(0.5, 0.12, 0.04, emis('#3ad06a'), dX, 2.28, -BW / 2 + 0.08, bg, 0.01, false);
  box(0.06, 1.3, 1.25, mc('#2a2a30', 0.7), BL / 2 - 1.9, 0.75, 0.6, bg, 0.02); cyl(0.07, 0.07, 0.35, mc('#c8342c', 0.6), BL / 2 - 1.5, 0.28, 1.15, bg, 10);
  const roofStart = bg.children.length; box(0.9, 0.12, 0.9, mc('#c8ccd4', 0.4, 0.5), 1.8, H + 0.36, 0, bg, 0.03);   // roof emergency hatch
  // luggage on the roof, tied down
  box(BL - 1.5, 0.05, BW - 0.3, mc('#6a6a72', 0.4, 0.6), -0.2, H + 0.5, 0, bg, 0.01, false); for (const z of [-1.1, 1.1]) box(BL - 1.5, 0.12, 0.05, mc('#6a6a72', 0.4, 0.6), -0.2, H + 0.6, z, bg, 0.01, false);
  for (let i = 0; i < 6; i++) box(0.8 + rr(i, 2) * 0.7, 0.4 + rr(i, 3) * 0.4, 0.8 + rr(i, 4) * 0.5, mc(['#8a4a2a', '#2a6a8a', '#7a3a7a', '#c8a050', '#4a7a3a', '#c8342c'][i], 0.9), -4.5 + i * 1.7, H + 0.75, (rr(i, 5) - 0.5) * 0.8, bg, 0.08);
  box(BL - 2, 0.03, 0.03, mc('#c8a050', 0.9), -0.2, H + 0.78, 0.5, bg, 0.005, false);
  for (let i = roofStart; i < bg.children.length; i++) bg.children[i].userData.roof = true;
  return g;
}
SETS.bus = makeBus();
/* ================= SET: Hyderabad-style station (round 1: layout) =================
   x = along the tracks, z = across them. Cameras sit on the -z side.
   z: -27 goods line | -19 local (MMTS) | platform 1 | -10 express (opposite way) | platform 2 with water fillers | 0 express | platform 3 + station building | forecourt | bus stand road | metro viaduct */
const PT = 1.1;   // platform top
function signBoard(g, text, x, y, z, w, h, bg, fg, ry = 0, fs = 44) {
  const m = new THREE.MeshBasicMaterial({map: ctex(512, Math.round(512 * h / w), (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.fillStyle = fg; c.font = `700 ${fs}px BT2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const ls = text.split('\n'); ls.forEach((t, i) => c.fillText(t, cw / 2, ch * (i + 0.5) / ls.length + 2)); }), toneMapped: false});
  const o = add(new THREE.PlaneGeometry(w, h), m, x, y, z, g, false); o.rotation.y = ry; return o;
}
function stTrack(g, z, x0 = -100, x1 = 100, bed = true) {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  if (bed) { const b = add(new THREE.PlaneGeometry(L, 3.8), mat('#ffffff', 1, 0, {map: gravelT}), cx, 0.14, z, g, false); b.rotation.x = -Math.PI / 2; }
  for (const dz of [-0.72, 0.72]) box(L, 0.12, 0.09, mc('#8a8c94', 0.35, 0.7), cx, 0.2, z + dz, g, 0.01, false);
  for (let x = x0 + 1; x <= x1 - 1; x += 0.7) add(new THREE.BoxGeometry(0.2, 0.1, 2.5), mc('#6a6a66'), x, 0.17, z, g, false);
}
function stPlatform(g, z0, z1, x0, x1, o = {}) {
  const zc = (z0 + z1) / 2, w = z1 - z0, L = x1 - x0, cx = (x0 + x1) / 2;
  box(L, PT, w, mc('#b4b0a8'), cx, PT / 2, zc, g, 0.02);
  box(L, 0.04, 0.38, mc('#f0c830'), cx, PT + 0.012, z0 + 0.3, g, 0.005, false);
  if (!o.oneSided) box(L, 0.04, 0.38, mc('#f0c830'), cx, PT + 0.012, z1 - 0.3, g, 0.005, false);
  box(L, 0.5, 0.06, mc('#8e8a82'), cx, 0.8, z0 - 0.02, g, 0.01, false); if (!o.oneSided) box(L, 0.5, 0.06, mc('#8e8a82'), cx, 0.8, z1 + 0.02, g, 0.01, false);
}
function stCanopy(g, z0, z1, x0, x1, y = 5.3) {
  const w = z1 - z0, L = x1 - x0, zc = (z0 + z1) / 2, cx = (x0 + x1) / 2;
  box(L, 0.18, w, mc('#c9ccd2', 0.5, 0.3), cx, y, zc, g, 0.03); box(L, 0.4, 0.12, mc('#2a6aa8'), cx, y - 0.1, z0, g, 0.02, false); box(L, 0.4, 0.12, mc('#2a6aa8'), cx, y - 0.1, z1, g, 0.02, false);
  const zm = zc; for (let x = x0 + 4; x <= x1 - 3; x += 12) { box(0.34, y, 0.34, mc('#7c8088', 0.5, 0.5), x, y / 2 + PT * 0 + 0.0, zm, g, 0.03); box(0.5, 0.5, 0.5, mc('#6c7078', 0.5, 0.5), x, PT + 0.25, zm, g, 0.03);
    box(0.9, 0.05, 0.02, mc('#e8e8e8'), x, y - 0.65, zm - 0.2, g, 0.005, false); // tube light
    cyl(0.5, 0.5, 0.03, mc('#f4f4ec', 0.4), x + 6, y - 0.4, zm, g, 24).rotation.x = Math.PI / 2; }
}
function bench(g, x, z, ry = 0) { const b = group(x, PT, z, g); b.rotation.y = ry; box(1.8, 0.07, 0.5, mc('#5a3a22'), 0, 0.45, 0, b, 0.02); box(1.8, 0.4, 0.06, mc('#5a3a22'), 0, 0.72, -0.24, b, 0.02); for (const dx of [-0.8, 0.8]) box(0.08, 0.45, 0.4, mc('#3a3a40', 0.5, 0.6), dx, 0.22, 0, b, 0.01, false); return b; }
function waterPoint(g, x, z, dir) {   // a riser pipe with arms and taps to both tracks
  cyl(0.07, 0.07, 1.5, mc('#8a8e98', 0.35, 0.8), x, PT + 0.75, z, g, 10); box(0.5, 0.35, 0.5, mc('#9a9ea6', 0.5, 0.6), x, PT + 0.17, z, g, 0.03);
  for (const s of [-1, 1]) { const arm = box(0.09, 0.09, 1.3, mc('#8a8e98', 0.35, 0.8), x, PT + 1.4, z + s * 0.65, g, 0.02); cyl(0.06, 0.06, 0.1, mc('#c8342c'), x, PT + 1.52, z + s * 0.5, g, 10); cyl(0.045, 0.03, 0.22, mc('#8a8e98', 0.3, 0.9), x, PT + 1.27, z + s * 1.28, g, 10); }
}
function waterHose(g, x, z0, z1, y1) {   // hose from a riser to a coach filling inlet
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x, PT + 1.3, z0), new THREE.Vector3(x + 0.2, PT + 0.5, (z0 + z1) / 2), new THREE.Vector3(x + 0.1, y1 - 0.8, z1 - Math.sign(z1 - z0) * 0.7), new THREE.Vector3(x, y1, z1)]);
  add(new THREE.TubeGeometry(curve, 24, 0.05, 8), mc('#1f6ab8', 0.6), 0, 0, 0, g, false);
  // a puddle under the hose
  const p = add(new THREE.CircleGeometry(0.7, 20), mat('#7aa8c8', 0.2, 0.2), x + 0.2, PT + 0.012, (z0 + z1) / 2, g, false); p.rotation.x = -Math.PI / 2;
}
function people(g, z0, z1, x0, x1, n, seed) {
  const kinds = ['man', 'man', 'woman', 'man', 'woman', 'kid', 'man', 'porter'], items = ['phone', undefined, 'bag', 'satchel', 'cup', undefined];
  for (let i = 0; i < n; i++) { const id = seed * 100 + i, x = x0 + rr(id, 1) * (x1 - x0), z = z0 + 0.7 + rr(id, 2) * (z1 - z0 - 1.4), k = kinds[Math.floor(rr(id, 3) * kinds.length)];
    human(g, x, PT, z, {kind: k, yaw: rr(id, 4) * Math.PI * 2, id, item: items[Math.floor(rr(id, 5) * items.length)]});
    if (rr(id, 6) < 0.3) { box(0.5, 0.3, 0.3, mc(['#2a4a8a', '#8a2a2a', '#3a6a3a'][i % 3], 0.8), x + 0.4, PT + 0.15, z + 0.1, g, 0.04); }   // luggage beside them
  }
}
function foot(g, x, z0, z1) {   // foot over bridge across all the tracks, with stairs down to each platform
  const y = 7.4, w = 2.6, zc = (z0 + z1) / 2, L = z1 - z0, steel = mc('#6c7078', 0.5, 0.5);
  box(w, 0.25, L, mc('#8e8a82'), x, y, zc, g, 0.03); box(w + 0.2, 0.08, L, mc('#c9ccd2', 0.5, 0.3), x, y + 2.7, zc, g, 0.02);
  for (const s of [-1, 1]) { box(0.1, 2.7, L, steel, x + s * (w / 2), y + 1.3, zc, g, 0.02); }
  for (let z = z0 + 1; z <= z1 - 1; z += 6) for (const s of [-1, 1]) box(0.14, 2.7, 0.14, steel, x + s * (w / 2), y + 1.3, z, g, 0.02, false);
  for (const z of [-30, -22, -15, -7, 3, 11]) if (z > z0 && z < z1) box(2.6, y, 0.5, steel, x, y / 2, z, g, 0.05, false);   // columns (between tracks, on platforms)
  // stairs: from the deck down the +x side to every platform
  for (const pz of [-14.5, -5, 8]) { const n = 34, run = 11; for (let i = 0; i < n; i++) { const t = i / n; add(new THREE.BoxGeometry(run / n * 1.05, 0.12, 2.2), mc('#a8a49c'), x + 1.6 + t * run, y - 0.12 - t * (y - PT - 0.05), pz, g, false); }
    for (const s2 of [-1.1, 1.1]) { const r = box(Math.hypot(run, y - PT), 0.08, 0.08, steel, x + 1.6 + run / 2, (y + PT) / 2 + 0.9, pz + s2, g, 0.01, false); r.rotation.z = -Math.atan2(y - PT, run); } }
  signBoard(g, 'PLATFORM 1 · 2\nప్లాట్‌ఫారం 1 · 2', x - 3, y + 1.0, z0 + 6, 3.2, 0.8, '#1f4f9c', '#fff', 0, 34);
}
function stGantry(g, x, z0, z1) {   // overhead wire gantry across all tracks
  const steel = mc('#8a8c94', 0.5, 0.6);
  for (const z of [z0, z1]) box(0.3, 9, 0.3, steel, x, 4.5, z, g, 0.02, false);
  box(0.2, 0.25, z1 - z0, steel, x, 8.7, (z0 + z1) / 2, g, 0.02, false);
  for (const tz of [-27, -19, -10, 0]) box(0.05, 2.4, 0.05, steel, x, 7.4, tz, g, 0.005, false);
}
function makeStation() {
  const g = group(2000, 0, 0);
  const X0 = -110, X1 = 110;
  const gd = add(new THREE.PlaneGeometry(520, 300), mat('#8f9068', 0.95), 0, 0, 30, g, false); gd.rotation.x = -Math.PI / 2;
  // ---- the four lines
  const lines = {goods: -27, mmts: -19, exA: -10, exB: 0};
  for (const z of Object.values(lines)) stTrack(g, z, X0, X1);
  // ---- platforms: 1 (local + express), 2 (express both sides, water fillers), 3 (main + building side)
  stPlatform(g, -17, -12, X0, X1); stPlatform(g, -8, -2, X0, X1); stPlatform(g, 2, 14, X0, X1, {oneSided: true});
  stCanopy(g, -17, -12, -80, 70); stCanopy(g, -8, -2, -80, 70); stCanopy(g, 2, 14, -80, 70);
  // ---- the trains
  const a = group(0, 0, lines.exB, g); makeExpress(a);                       // express heading +x on the main line
  const b = group(8, 0, lines.exA, g); b.rotation.y = Math.PI; makeExpress(b); // another express going the opposite way
  const m = group(10, 0, lines.mmts, g); makeMMTS(m);                          // local train
  const gd2 = group(-20, 0, lines.goods, g); gd2.rotation.y = Math.PI; makeGoods(gd2); // goods train, the other way
  // ---- overhead wires
  for (const z of Object.values(lines)) box(X1 - X0, 0.035, 0.035, mc('#d8a050', 0.4, 0.8), 0, 6.05, z, g, 0.005, false);
  for (let x = -100; x <= 100; x += 30) stGantry(g, x, -33, 16);
  // ---- platform furniture + water fillers on platform 2, between the two express trains
  for (let x = -90; x <= 90; x += 7) waterPoint(g, x, -5, 0);
  waterHose(g, 4, -5, -1.7, 3.5);              // a hose filling a coach of the main-line express
  waterHose(g, -24, -5, -8.3, 3.6);            // and one filling the opposite express
  box(2.2, 3.0, 2.2, mc('#7c8088', 0.6, 0.4), -97, 1.5 + PT, -5, g, 0.1); cyl(1.4, 1.4, 2.4, mc('#9aa8b8', 0.5, 0.4), -97, 4.4 + PT, -5, g, 20);   // water tank on its stand at the platform end
  signBoard(g, 'DRINKING WATER · తాగునీరు', -60, 3.0, -5.2, 2.6, 0.5, '#1f9a4a', '#fff', 0, 30);
  signBoard(g, 'DRINKING WATER · తాగునీరు', -60, 3.0, -4.8, 2.6, 0.5, '#1f9a4a', '#fff', Math.PI, 30);
  for (const [px, pz, t] of [[-70, -14.5, '1'], [-10, -14.5, '1'], [-70, -5, '2'], [-10, -5, '2'], [-70, 8, '3'], [-10, 8, '3']]) { signBoard(g, `PLATFORM ${t}\nప్లాట్‌ఫారం ${t}`, px, 4.3, pz - 0.3, 2.6, 0.9, '#1f4f9c', '#fff', Math.PI, 30); signBoard(g, `PLATFORM ${t}\nప్లాట్‌ఫారం ${t}`, px, 4.3, pz + 0.3, 2.6, 0.9, '#1f4f9c', '#fff', 0, 30); }
  for (let x = -85; x <= 70; x += 15) { bench(g, x, -14.5, 0); bench(g, x + 5, 8, 0); }
  for (let x = -80; x <= 60; x += 20) { box(1.4, 0.9, 0.12, mc('#2a2a30'), x, PT + 1.6, 11, g, 0.02, false); }
  // ---- foot over bridge
  foot(g, -14, -34, 16);
  // ---- station building along the back of platform 3
  const bz = 20, sb = group(-35, 0, bz, g);
  box(44, 8.5, 10, mc('#e2cfa8'), 0, 4.25, 0, sb, 0.1); box(44.6, 0.7, 10.6, mc('#a8483a'), 0, 8.8, 0, sb, 0.08);
  box(10, 4.0, 4, mc('#d8c090'), 0, 10.6, 0, sb, 0.1); box(10.6, 0.6, 4.6, mc('#a8483a'), 0, 12.9, 0, sb, 0.08);
  signBoard(sb, 'HYDERABAD\nహైదరాబాద్', 0, 10.6, -2.06, 9, 3.4, '#1f4f9c', '#fff', Math.PI, 70);
  signBoard(sb, 'HYDERABAD\nహైదరాబాద్', 0, 10.6, 2.06, 9, 3.4, '#1f4f9c', '#fff', 0, 70);
  for (const x of [-18, -12, -6, 6, 12, 18]) { box(2.2, 3.0, 0.2, mc('#2a3a4a', 0.3, 0.2), x, 5.2, -5.02, sb, 0.04, false); box(2.5, 0.25, 0.4, mc('#a8483a'), x, 6.8, -5.1, sb, 0.04, false); }
  box(5, 4.5, 0.3, mc('#17202c', 0.3, 0.2), 0, 2.5, -5.05, sb, 0.04, false);   // the entrance (to the platform)
  signBoard(sb, 'ENTRY · EXIT\nప్రవేశం · నిష్క్రమణ', 0, 5.4, -5.35, 5, 1.0, '#1f9a4a', '#fff', Math.PI, 34);
  // ---- forecourt, road and bus stand
  const fc = add(new THREE.PlaneGeometry(240, 12), mat('#b6b0a4', 0.9), 0, 0.02, 31, g, false); fc.rotation.x = -Math.PI / 2;
  const bus = group(0, 0, 44, g); makeBus(bus);
  // ---- metro viaduct beyond the road
  const mt = group(0, 0, 84, g); makeMetro(mt);
  // ---- some trees and the city behind the goods line
  for (let i = 0; i < 24; i++) { const x = -105 + i * 9 + rr(i, 1) * 3, z = -38 - rr(i, 2) * 10; cyl(0.2, 0.28, 3.4, mc('#6a4a2a'), x, 1.7, z, g, 6); ball(2.0 + rr(i, 3), mc(['#3a8a3a', '#4aa04a', '#5a9a3a'][i % 3], 0.9), x, 4.2, z, g, false); }
  for (let i = 0; i < 18; i++) { const x = -105 + i * 12 + rr(i, 4) * 3, h = 8 + rr(i, 5) * 14; box(6 + rr(i, 6) * 4, h, 6, mc(['#d8c8a8', '#b8c8d8', '#e0b898', '#c8b8c8'][i % 4]), x, h / 2, -60 - rr(i, 7) * 6, g, 0.1, false); }
  // ---- people
  people(g, -17, -12, -75, 60, 26, 1); people(g, -8, -2, -75, 60, 30, 2); people(g, 2, 14, -75, 60, 34, 3);
  return g;
}
SETS.station = makeStation();

export const hemi = new THREE.HemisphereLight('#bcd0ee', '#5a5850', 1.1); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#fff0d8', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, {left: -26, right: 26, top: 18, bottom: -18, near: 1, far: 120}); scene.add(sun, sun.target);
