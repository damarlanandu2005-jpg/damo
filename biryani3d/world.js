// A naming-ceremony (barasala) function hall in a Telugu town, built by code. Each place is its own set, far apart on x.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import fontUrl from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-telugu-700-normal.woff2';
export {THREE};
let seed = 77; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (i, k) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5; return s - Math.floor(s); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y, o = 5) => { let s = 0, a = 0.5; for (let k = 0; k < o; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };

export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#7a5a7a', 0.01);

/* ---------- helpers ---------- */
export const mat = (color, rough = 0.85, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
export const add = (g, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
export const box = (w, h, d, m, x, y, z, p = scene, r = 0.02, cast = true) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p, cast);
export const cyl = (r1, r2, h, m, x, y, z, p = scene, s = 20) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
export const ball = (r, m, x, y, z, p = scene, cast = true) => add(new THREE.SphereGeometry(r, 14, 10), m, x, y, z, p, cast);
export const group = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
const rep = (t, x, y) => { const n = t.clone(); n.repeat.set(x, y); n.needsUpdate = true; return n; };

/* ---------- Telugu signs: drawn after the font is loaded ---------- */
const redraws = [];
export const fontReady = new FontFace('BT2', `url(${fontUrl})`, {weight: '700'}).load().then((f) => { document.fonts.add(f); redraws.forEach((r) => r()); });
// a sign texture: draw(ctx, w, h) is called now and again once the font is ready
export function signTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const r = () => { g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; }; r(); redraws.push(r); return t; }
export const txt = (g, s, x, y, size, color, o = {}) => { g.font = `700 ${size}px BT2, sans-serif`; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle'; if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.sw ?? size * 0.12; g.strokeStyle = o.stroke; g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y); };
const signMat = (t, glow = 0) => new THREE.MeshStandardMaterial({map: t, roughness: 0.5, emissive: glow ? '#ffffff' : '#000000', emissiveMap: glow ? t : null, emissiveIntensity: glow});

/* ---------- painted surfaces ---------- */
export const woodTex = canvasTex(256, 512, (c) => { c.fillStyle = '#b98a62'; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 260; i++) { c.strokeStyle = rnd() < 0.6 ? 'rgba(70,32,16,.28)' : 'rgba(255,230,200,.25)'; c.lineWidth = 0.6 + rnd() * 3; const x = rnd() * 256; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + rnd() * 8 - 4, 170, x + rnd() * 8 - 4, 340, x, 512); c.stroke(); } }, [1, 1]);
export const wood = (color, rx = 1, ry = 1) => mat(color, 0.62, 0.02, {map: rep(woodTex, rx, ry)});
const marbleTex = canvasTex(512, 512, (c) => { for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { c.fillStyle = (r + k) % 2 ? '#e9dcc0' : '#c9a87c'; c.fillRect(k * 128, r * 128, 128, 128); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(120,90,60,${0.05 + rnd() * 0.08})`; c.lineWidth = 1 + rnd() * 2; c.beginPath(); const x = k * 128 + rnd() * 128, y = r * 128 + rnd() * 128; c.moveTo(x, y); c.bezierCurveTo(x + 30, y + 10, x + 40, y + 50, x + 70 * rnd(), y + 90); c.stroke(); } c.strokeStyle = 'rgba(70,50,30,.55)'; c.lineWidth = 3; c.strokeRect(k * 128, r * 128, 128, 128); } }, [1, 1]);
const pave = canvasTex(512, 512, (c) => { c.fillStyle = '#9a9288'; c.fillRect(0, 0, 512, 512); for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) { c.fillStyle = ['#b0a89a', '#a69e92', '#bdb4a4', '#9c9488'][Math.floor(rnd() * 4)]; c.fillRect(k * 64 + 2, r * 64 + 2, 60, 60); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(k * 64 + 4, r * 64 + 4, 56, 5); } }, [1, 1]);
const asphalt = canvasTex(256, 256, (c) => { c.fillStyle = '#3a3840'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2200; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.18)'; c.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); } }, [1, 1]);
const cloth = (color) => mat(color, 0.9, 0, {map: canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(60,40,40,${0.04 + rnd() * 0.05})`; c.fillRect(i * 14 + rnd() * 6, 0, 3 + rnd() * 5, 128); } })});
export const steel = mat('#c4cad4', 0.3, 0.95), brass = mat('#ffc544', 0.26, 0.9, {emissive: '#5a3400', emissiveIntensity: 0.45}), iron = mat('#4c4654', 0.38, 0.75);
const white = mat('#fbf6ec', 0.45), cream = mat('#efe0c0', 0.85), gold = mat('#e8b83a', 0.3, 0.7), maroon = mat('#8a1f2c', 0.8), glass = mat('#bfe6f4', 0.1, 0.1, {transparent: true, opacity: 0.45});
const warmBulb = (e = 1.6) => mat('#ffe0a0', 0.4, 0, {emissive: '#ffb347', emissiveIntensity: e});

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
  dusk: makeSky([[-1, [70, 40, 70]], [0, [255, 158, 96]], [0.07, [246, 120, 112]], [0.22, [150, 96, 154]], [0.55, [66, 70, 138]], [1, [30, 40, 96]]], [96, 70, 118], [255, 176, 140], 0.7, 60),
  night: makeSky([[-1, [8, 10, 30]], [0, [70, 70, 128]], [0.16, [32, 42, 100]], [0.5, [14, 20, 64]], [1, [6, 9, 34]]], [28, 34, 72], [86, 96, 150], 0.45, 700),
  hall: makeSky([[-1, [70, 36, 28]], [-0.12, [150, 96, 66]], [0, [214, 168, 120]], [0.25, [255, 226, 176]], [0.6, [255, 240, 205]], [1, [255, 252, 238]]], [255, 240, 220], [255, 250, 240], 0, 0),   // soft warm room reflection
};

const glowT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,245,200,1)'); g.addColorStop(0.3, 'rgba(255,185,90,.4)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const glowSprite = (x, y, z, s, p = scene, tint = null) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, color: tint ?? '#ffffff'})); o.position.set(x, y, z); o.scale.setScalar(s); p.add(o); return o; };
const steamT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(0.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export function steamSet(p, x, y, z, n = 8) { const g = group(x, y, z, p); const s = [...Array(n)].map(() => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: steamT, transparent: true, depthWrite: false, fog: false, opacity: 0})); g.add(o); return o; }); g.userData.puffs = s; return g; }
export function steamUpdate(g, t, rise = 1.3, spread = 0.25, size = 0.55, op = 0.5) { g.userData.puffs.forEach((o, i) => { const u = ((t * 0.42 + i / g.userData.puffs.length) % 1); o.position.set(Math.sin(u * 5 + i * 2.1) * spread * u, u * rise, Math.cos(u * 4 + i) * spread * 0.4); o.scale.setScalar(size * (0.5 + u * 1.3)); o.material.opacity = op * Math.sin(u * Math.PI) ** 1.2; }); }

/* ---------- small things ---------- */
const catenary = (a, b, sag, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u)];
// strings of fairy lights: instanced glowing beads
export function fairy(p, a, b, sag, n, colors = ['#ffe0a0', '#ffb347', '#fff4d8']) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({toneMapped: false, fog: false}), n); const d = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const q = catenary(a, b, sag, i / (n - 1)); d.position.set(...q); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(colors[i % colors.length])); } p.add(im); return im; }
// marigold / mango-leaf garlands
export function garland(p, a, b, sag, n, kind = 'marigold') { const im = new THREE.InstancedMesh(kind === 'mango' ? new THREE.BoxGeometry(0.07, 0.3, 0.02) : new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({roughness: 0.8}), n); const d = new THREE.Object3D(), c = new THREE.Color();
  const cols = kind === 'mango' ? ['#2f7a2a', '#3f9a36', '#256a26'] : kind === 'rose' ? ['#c8264a', '#e8506a', '#a81c3a'] : ['#ff9a1a', '#ffc21a', '#ff7a12', '#ffd84a'];
  for (let i = 0; i < n; i++) { const q = catenary(a, b, sag, i / (n - 1)); d.position.set(q[0] + (rr(i, 3) - 0.5) * 0.04, q[1] - (kind === 'mango' ? 0.13 : 0) + (rr(i, 4) - 0.5) * 0.04, q[2]); d.rotation.set(0, 0, kind === 'mango' ? (rr(i, 5) - 0.5) * 0.3 : 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(cols[i % cols.length])); } im.castShadow = false; p.add(im); return im; }
export function lantern(x, y, z, p = scene) { const g = group(x, y, z, p); box(0.17, 0.24, 0.17, mat('#ffe0a0', 0.4, 0, {emissive: '#ffb347', emissiveIntensity: 1.8}), 0, 0, 0, g); box(0.24, 0.05, 0.24, iron, 0, 0.15, 0, g); box(0.2, 0.04, 0.2, iron, 0, -0.14, 0, g); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.018, 0.27, 0.018, iron, a * 0.088, 0, b * 0.088, g); glowSprite(0, 0, 0.12, 0.95, g); return g; }
const lampPost = (x, z, p) => { cyl(0.045, 0.075, 3.0, iron, x, 1.5, z, p, 10); lantern(x, 3.15, z, p); };
export function tube(p, x, y, z, len = 1.2) { const g = group(x, y, z, p); box(len, 0.06, 0.1, mat('#fffbe8', 0.3, 0, {emissive: '#fffbe0', emissiveIntensity: 2.2}), 0, 0, 0, g, 0.02, false); box(len + 0.06, 0.03, 0.14, iron, 0, 0.05, 0, g, 0.01, false); return g; }
export function plate(p, x, y, z, food = true, s = 1) { const g = group(x, y, z, p); g.scale.setScalar(s); cyl(0.27, 0.2, 0.035, white, 0, 0.018, 0, g, 28); add(new THREE.TorusGeometry(0.265, 0.014, 6, 28), mat('#e8d8b8', 0.4), 0, 0.034, 0, g, false).rotation.x = Math.PI / 2;
  if (food) { const m = ball(0.2, mat('#f2d58a', 0.85), 0, 0.06, 0, g); m.scale.set(1, 0.62, 1); for (let i = 0; i < 9; i++) { const a = i * 2.4; ball(0.016, mat(i % 3 ? '#f07a1a' : '#fff8e8', 0.8), Math.cos(a) * 0.1, 0.17 + (i % 3) * 0.002, Math.sin(a) * 0.1, g, false); } for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4, b = box(0.1, 0.07, 0.08, mat('#7a3a1a', 0.7), Math.cos(a) * 0.15, 0.13, Math.sin(a) * 0.12, g, 0.03); b.rotation.y = a; }
    box(0.06, 0.012, 0.06, mat('#c8366a', 0.6), -0.16, 0.05, -0.12, g, 0.005); const l = ball(0.045, mat('#d8e84a', 0.6), 0.17, 0.05, 0.12, g); l.scale.set(1.3, 0.55, 0.9); }
  return g; }
export function cup(p, x, y, z, color, s = 1) { const g = group(x, y, z, p); g.scale.setScalar(s); cyl(0.07, 0.05, 0.1, mat('#fbf6ec', 0.4), 0, 0.05, 0, g, 14); const sc = ball(0.075, mat(color, 0.55), 0, 0.12, 0, g); sc.scale.y = 0.85; return g; }

/* ---------- vehicles and trees (forecourt) ---------- */
export function scooter(p, x, z, rot, color) { const g = group(x, 0, z, p); g.rotation.y = rot; for (const dz of [-0.55, 0.55]) { const w = cyl(0.19, 0.19, 0.1, mat('#1c1c22', 0.7), 0, 0.19, dz, g, 16); w.rotation.z = Math.PI / 2; cyl(0.09, 0.09, 0.12, steel, 0, 0.19, dz, g, 10).rotation.z = Math.PI / 2; }
  box(0.4, 0.34, 0.95, mat(color, 0.35, 0.2), 0, 0.42, 0.05, g, 0.12); box(0.36, 0.1, 0.5, mat('#26222a', 0.7), 0, 0.64, 0.18, g, 0.04); box(0.3, 0.52, 0.12, mat(color, 0.35, 0.2), 0, 0.5, -0.45, g, 0.05); box(0.62, 0.05, 0.05, iron, 0, 0.98, -0.5, g); ball(0.07, warmBulb(1.2), 0, 0.86, -0.56, g); return g; }
export function auto(p, x, z, rot) { const g = group(x, 0, z, p); g.rotation.y = rot; const body = mat('#e8b92a', 0.4, 0.15), blk = mat('#1c1c22', 0.6);
  box(1.35, 0.7, 1.9, body, 0, 0.72, 0.1, g, 0.1); box(1.3, 0.12, 1.85, blk, 0, 0.4, 0.1, g, 0.04); box(1.45, 0.08, 1.5, mat('#2f7a4a', 0.5), 0, 1.42, 0.35, g, 0.05); box(1.2, 0.4, 0.5, body, 0, 1.0, -0.78, g, 0.1);
  for (const sx of [-0.7, 0.7]) box(0.05, 0.7, 0.05, iron, sx, 1.07, 0.65, g); add(new THREE.PlaneGeometry(1.15, 0.5), glass, 0, 1.18, -0.55, g, false).rotation.x = -0.25;
  for (const [wx, wz] of [[-0.62, 0.7], [0.62, 0.7], [0, -0.85]]) { const w = cyl(0.26, 0.26, 0.14, blk, wx, 0.26, wz, g, 18); w.rotation.z = Math.PI / 2; } ball(0.1, warmBulb(2), 0, 0.72, -1.03, g); glowSprite(0, 0.72, -1.1, 0.7, g); return g; }
export function car(p, x, z, rot, color) { const g = group(x, 0, z, p); g.rotation.y = rot; const body = mat(color, 0.25, 0.4), blk = mat('#17171c', 0.6);
  box(1.75, 0.62, 3.9, body, 0, 0.62, 0, g, 0.18); box(1.5, 0.5, 2.0, body, 0, 1.12, 0.15, g, 0.2); box(1.52, 0.4, 1.95, mat('#24344a', 0.1, 0.5), 0, 1.15, 0.15, g, 0.15);
  for (const [wx, wz] of [[-0.86, 1.2], [0.86, 1.2], [-0.86, -1.2], [0.86, -1.2]]) { const w = cyl(0.34, 0.34, 0.24, blk, wx, 0.34, wz, g, 18); w.rotation.z = Math.PI / 2; cyl(0.17, 0.17, 0.26, steel, wx, 0.34, wz, g, 10).rotation.z = Math.PI / 2; }
  for (const sx of [-0.6, 0.6]) { ball(0.1, warmBulb(2), sx, 0.7, -1.95, g); glowSprite(sx, 0.7, -2.05, 0.9, g); box(0.22, 0.08, 0.04, mat('#c8201c', 0.4, 0, {emissive: '#a01010', emissiveIntensity: 1}), sx, 0.72, 1.96, g); } return g; }
export function tree(p, x, z, s = 1, kind = 0) { const g = group(x, 0, z, p); g.scale.setScalar(s);
  if (kind === 1) { cyl(0.1, 0.16, 5.2, mat('#7a5a3a', 0.9), 0, 2.6, 0, g, 8).rotation.z = 0.05; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, l = box(0.16, 0.05, 2.2, mat(i % 2 ? '#2f7a2a' : '#3f9a36', 0.7), Math.cos(a) * 0.95, 5.3 + (i % 2) * 0.1, Math.sin(a) * 0.95, g, 0.02); l.rotation.y = -a + Math.PI / 2; l.rotation.x = 0.5; } }
  else { cyl(0.2, 0.3, 2.4, mat('#6a4a32', 0.9), 0, 1.2, 0, g, 8); for (const [dx, dy, dz, r] of [[0, 3.1, 0, 1.5], [-1.1, 2.7, 0.3, 1.1], [1.1, 2.8, -0.2, 1.2], [0.3, 4.0, 0.2, 1.0], [-0.5, 3.4, -0.8, 1.0]]) ball(r, mat(['#2a6a2a', '#357a32', '#2a5a2a'][Math.floor(rr(dx * 9 + dy, 6) * 3)], 0.85), dx, dy, dz, g); } return g; }
const lathe = (pts, m, x, y, z, p, seg = 32) => add(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m, x, y, z, p);
export function handi(p, x, y, z, s = 1, open = true) { const g = group(x, y, z, p); g.scale.setScalar(s);
  const pot = lathe([[0.001, 0], [0.38, 0], [0.5, 0.1], [0.56, 0.38], [0.5, 0.64], [0.54, 0.7], [0.5, 0.72], [0.46, 0.66]], steel, 0, 0, 0, g); pot.material = mat('#c4cad4', 0.3, 0.95, {side: THREE.DoubleSide});
  for (const sx of [-1, 1]) { const h = add(new THREE.TorusGeometry(0.075, 0.022, 6, 14), steel, sx * 0.56, 0.58, 0, g); h.rotation.y = Math.PI / 2; }
  const lid = group(0, 0.72, 0, g); lathe([[0.001, 0.2], [0.14, 0.17], [0.4, 0.07], [0.54, 0]], mat('#cdd2da', 0.3, 0.95, {side: THREE.DoubleSide}), 0, 0, 0, lid); ball(0.055, steel, 0, 0.21, 0, lid);
  if (open) { lid.position.set(0.62, 0.42, 0.05); lid.rotation.z = -1.1; const rice = cyl(0.47, 0.47, 0.06, mat('#f0cf80', 0.9), 0, 0.6, 0, g, 32); for (let i = 0; i < 34; i++) { const a = rr(i, 11) * 6.28, r = Math.sqrt(rr(i, 12)) * 0.4; ball(0.04 + rr(i, 13) * 0.02, mat(i % 3 ? '#7a3a1a' : i % 3 === 1 ? '#f07a1a' : '#f8f0d8', 0.8), Math.cos(a) * r, 0.66, Math.sin(a) * r, g, false); } }
  g.userData = {lid}; return g; }
export function chafing(p, x, y, z, color = '#7a1a1a') { const g = group(x, y, z, p); box(0.8, 0.12, 0.5, steel, 0, 0.05, 0, g, 0.03); box(0.7, 0.12, 0.42, steel, 0, 0.17, 0, g, 0.03); box(0.62, 0.05, 0.36, mat(color, 0.6), 0, 0.24, 0, g, 0.02); for (let i = 0; i < 7; i++) ball(0.045, mat(['#c8501a', '#8a3a1a', '#e8a32a'][i % 3], 0.8), -0.2 + (i % 4) * 0.13, 0.29, (i < 4 ? -0.06 : 0.07), g, false); for (const sx of [-0.3, 0.3]) box(0.03, 0.05, 0.03, brass, sx, 0.05, 0.22, g); return g; }
export function tray(p, x, y, z, food = 'full') { const g = group(x, y, z, p); box(0.95, 0.07, 0.6, steel, 0, 0.04, 0, g, 0.025); const n = food === 'full' ? 22 : food === 'few' ? 4 : 0; const cols = ['#d8421a', '#e89a2a', '#c8701a'];
  for (let i = 0; i < n; i++) { const b = box(0.1, 0.08, 0.1, mat(cols[i % 3], 0.7), -0.38 + (i % 8) * 0.105, 0.11 + Math.floor(i / 8) * 0.07, -0.18 + Math.floor(i / 8) * 0.17 + (rr(i, 1) - 0.5) * 0.05, g, 0.03); b.rotation.y = rr(i, 2) * 3; if (i % 5 === 0) box(0.02, 0.1, 0.02, mat('#2f9a2a', 0.6), b.position.x, 0.2, b.position.z, g); }
  if (food === 'empty') for (let i = 0; i < 3; i++) box(0.06, 0.02, 0.02, mat('#2f9a2a', 0.6), -0.2 + i * 0.2, 0.09, 0.05, g); return g; }
export function chair(p, x, z, rot, color) { const c = group(x, 0, z, p); c.rotation.y = rot; box(0.52, 0.08, 0.52, white, 0, 0.46, 0, c, 0.03); box(0.5, 0.5, 0.07, white, 0, 0.78, -0.24, c, 0.03); box(0.52, 0.34, 0.06, mat(color, 0.6), 0, 0.5, 0.0, c, 0.02).visible = false; box(0.1, 0.5, 0.1, white, 0, 0.22, 0.0, c, 0.03); box(0.54, 0.18, 0.02, mat(color, 0.6), 0, 0.5, 0.27, c, 0.01); return c; }
export function roundTable(p, x, z, o = {}) { const g = group(x, 0, z, p); const col = o.cloth ?? '#fbf6ec';
  cyl(1.02, 1.12, 0.78, cloth(col), 0, 0.39, 0, g, 36); cyl(1.04, 1.04, 0.04, cloth(col), 0, 0.8, 0, g, 36);
  const ring = add(new THREE.TorusGeometry(1.04, 0.025, 6, 36), mat(o.trim ?? '#d8a22a', 0.4, 0.5), 0, 0.64, 0, g, false); ring.rotation.x = Math.PI / 2;
  const v = cyl(0.12, 0.09, 0.28, mat('#e8d8b8', 0.4), 0, 0.96, 0, g, 12); for (let i = 0; i < 10; i++) { const a = i * 0.9; ball(0.075, mat(['#ff9a1a', '#ffc21a', '#c8264a'][i % 3], 0.8), Math.cos(a) * 0.08, 1.14 + (i % 3) * 0.05, Math.sin(a) * 0.08, g, false); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.2; plate(g, Math.cos(a) * 0.62, 0.825, Math.sin(a) * 0.62, false, 0.78); const gl = cyl(0.04, 0.035, 0.1, glass, Math.cos(a) * 0.4, 0.875, Math.sin(a) * 0.4, g, 10); gl.castShadow = false; }
  cyl(0.07, 0.08, 0.22, glass, 0.3, 0.93, 0.32, g, 12).castShadow = false;
  if (!o.noChairs) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.4; if (o.gap !== undefined && Math.abs(Math.atan2(Math.sin(a - o.gap), Math.cos(a - o.gap))) < 0.5) continue; chair(g, Math.cos(a) * 1.5, Math.sin(a) * 1.5, -a + Math.PI / 2, ['#c8362c', '#d8a22a', '#7a1f3a'][i % 3]); }
  return g; }

/* ---------- sets ---------- */
export const SETS = {};
const newSet = (name, x) => { const g = group(x, 0, 0); g.visible = false; SETS[name] = {g, x}; return g; };
export const gate = {}, hall = {};

/* ===== 1. the forecourt of the function hall at dusk (and later at night) ===== */
{ const g = newSet('gate', 0);
  const ground = add(new THREE.PlaneGeometry(70, 70), mat('#ffffff', 0.7, 0.05, {map: rep(pave, 22, 22)}), 0, 0, 0, g, false); ground.rotation.x = -Math.PI / 2;
  const road = add(new THREE.PlaneGeometry(70, 9), mat('#ffffff', 0.55, 0.1, {map: rep(asphalt, 14, 2)}), 0, 0.012, 16.5, g, false); road.rotation.x = -Math.PI / 2;
  for (let i = -8; i < 9; i++) box(1.3, 0.012, 0.16, mat('#f4efe0', 0.6), i * 3.6, 0.025, 16.5, g, 0.002, false);
  box(70, 0.2, 0.3, mat('#b8b0a2', 0.8), 0, 0.1, 11.9, g, 0.02);
  // red carpet from the road to the steps
  const carpet = add(new THREE.PlaneGeometry(2.1, 14), mat('#a8202c', 0.9), 0, 0.02, 4.7, g, false); carpet.rotation.x = -Math.PI / 2; for (const sx of [-1.05, 1.05]) { const e = add(new THREE.PlaneGeometry(0.1, 14), mat('#e8b83a', 0.5, 0.5), sx, 0.022, 4.7, g, false); e.rotation.x = -Math.PI / 2; }
  // the hall building
  const wallM = mat('#f1e0bc', 0.85), trim = mat('#d9a84a', 0.5, 0.3), glowWin = mat('#ffd890', 0.35, 0, {emissive: '#ffb04a', emissiveIntensity: 1.3});
  box(32, 7.4, 1.2, wallM, 0, 3.7, -9.4, g, 0.04); box(32.4, 0.35, 1.5, trim, 0, 7.5, -9.4, g); box(32.2, 0.5, 1.4, mat('#a8452a', 0.8), 0, 0.25, -9.4, g);
  for (let x = -14; x <= 14; x += 4) if (Math.abs(x) > 3) { box(0.7, 7.2, 0.4, mat('#e8d0a0', 0.8), x, 3.6, -8.7, g, 0.03); }
  for (const x of [-12, -8, -4.7, 4.7, 8, 12]) { box(1.5, 2.1, 0.12, trim, x, 4.2, -8.7, g); box(1.28, 1.88, 0.06, glowWin, x, 4.2, -8.62, g); box(0.05, 1.88, 0.05, trim, x, 4.2, -8.58, g); const arch = add(new THREE.TorusGeometry(0.64, 0.07, 6, 18, Math.PI), trim, x, 5.15, -8.66, g); }
  for (const x of [-12, -8, 8, 12]) { box(1.5, 2.1, 0.12, trim, x, 1.55, -8.7, g); box(1.28, 1.88, 0.06, glowWin, x, 1.55, -8.62, g); }
  // portico
  for (const sx of [-1, 1]) { cyl(0.38, 0.42, 5.6, mat('#f4e6c4', 0.7), sx * 3.0, 2.8, -6.6, g, 24); box(1.1, 0.35, 1.1, trim, sx * 3.0, 5.7, -6.6, g, 0.05); box(1.0, 0.3, 1.0, trim, sx * 3.0, 0.15, -6.6, g, 0.05); }
  box(7.8, 0.6, 3.6, mat('#f1e0bc', 0.8), 0, 6.1, -7.4, g, 0.05); box(8.1, 0.18, 3.8, trim, 0, 6.45, -7.4, g); box(8.1, 0.14, 3.8, trim, 0, 5.78, -7.4, g);
  for (let i = 0; i < 3; i++) box(5.6 - i * 0.6, 0.18, 1.0 + i * 0.3, mat('#e8d0a0', 0.8), 0, 0.09 + i * 0.18, -5.6 + (2 - i) * 0.4 + 0.2, g, 0.03);   // steps
  const door = box(3.6, 3.8, 0.1, glowWin, 0, 1.9, -8.7, g, 0.02); box(3.9, 0.2, 0.2, trim, 0, 3.9, -8.62, g); for (const dx of [-1.8, 0, 1.8]) box(0.1, 3.8, 0.12, trim, dx, 1.9, -8.6, g, 0.02); for (const dy of [0.9, 2.6]) box(3.6, 0.07, 0.12, trim, 0, dy, -8.6, g, 0.02);
  // hall name board on the roof edge
  const nameT = signTex(1024, 220, (c, w, h) => { c.fillStyle = '#7a1f3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b83a'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); txt(c, 'శ్రీ వెంకటేశ్వర ఫంక్షన్ హాల్', w / 2, h / 2 + 6, 84, '#ffe8a0', {stroke: '#3a0a18', sw: 6}); });
  const nameB = add(new THREE.PlaneGeometry(8.6, 1.85), signMat(nameT, 0.5), 0, 6.1, -5.48, g, false); gate.name = nameB;
  // toran of mango leaves and marigolds across the portico
  garland(g, [-3.0, 5.2, -5.9], [3.0, 5.2, -5.9], 0.55, 52, 'mango'); garland(g, [-3.0, 5.0, -5.88], [3.0, 5.0, -5.88], 0.55, 40, 'marigold');
  for (const sx of [-1, 1]) garland(g, [sx * 3.45, 5.5, -5.9], [sx * 3.45, 0.4, -5.9], 0, 26, 'marigold');
  // welcome arch
  const archX = [-2.3, 2.3]; for (const x of archX) cyl(0.07, 0.07, 3.3, wood('#8a5a34'), x, 1.65, -1.6, g, 8); { const am = add(new THREE.TorusGeometry(2.3, 0.08, 6, 30, Math.PI), wood('#8a5a34'), 0, 3.3, -1.6, g); }
  for (let i = 0; i < 70; i++) { const a = i / 69 * Math.PI, r = 2.3 + (rr(i, 21) - 0.5) * 0.14; ball(0.1, mat(['#ff9a1a', '#ffc21a', '#c8264a', '#ffe8a0'][i % 4], 0.8), Math.cos(a) * r, 3.3 + Math.sin(a) * r, -1.6 + (rr(i, 22) - 0.5) * 0.1, g, false); }
  for (const x of archX) for (let i = 0; i < 14; i++) ball(0.1, mat(['#ff9a1a', '#ffc21a', '#c8264a'][i % 3], 0.8), x + (rr(i, 23) - 0.5) * 0.08, 0.2 + i * 0.23, -1.6, g, false);
  const welT = signTex(640, 170, (c, w, h) => { c.fillStyle = '#2f7a4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd24a'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); txt(c, 'స్వాగతం', w / 2, h / 2 + 6, 112, '#fff4c8', {stroke: '#123a22', sw: 6}); });
  add(new THREE.PlaneGeometry(2.3, 0.62), signMat(welT, 0.45), 0, 3.0, -1.55, g, false);
  // the big flex board of the function (the clue that is passed by)
  const flex = gate.flex = group(-5.4, 0, 1.8, g); flex.rotation.y = 0.28;
  const flexT = signTex(768, 1024, (c, w, h) => { const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a7a8a'); bg.addColorStop(1, '#14485a'); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd24a'; c.lineWidth = 14; c.strokeRect(16, 16, w - 32, h - 32); c.strokeStyle = '#fff4c8'; c.lineWidth = 3; c.strokeRect(34, 34, w - 68, h - 68);
    for (let i = 0; i < 30; i++) { c.fillStyle = ['#ff9a1a', '#ffc21a', '#c8264a'][i % 3]; c.beginPath(); c.arc(60 + i * 22, 62, 11, 0, 7); c.fill(); c.beginPath(); c.arc(60 + i * 22, h - 62, 11, 0, 7); c.fill(); }
    txt(c, 'బారసాల', w / 2, 210, 190, '#ffe08a', {stroke: '#3a1a08', sw: 5});
    // cradle drawing
    c.save(); c.translate(w / 2, 580); c.strokeStyle = '#7a4a24'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-210, 150); c.lineTo(-150, -150); c.moveTo(210, 150); c.lineTo(150, -150); c.moveTo(-170, -150); c.lineTo(170, -150); c.stroke();
    c.fillStyle = '#fff0f4'; c.strokeStyle = '#d86a8a'; c.lineWidth = 8; c.beginPath(); c.moveTo(-170, -20); c.bezierCurveTo(-150, 210, 150, 210, 170, -20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fbe8d4'; c.beginPath(); c.arc(0, -10, 62, 0, 7); c.fill(); c.strokeStyle = '#3a2418'; c.lineWidth = 7; c.stroke(); c.fillStyle = '#3a2418'; c.beginPath(); c.arc(-22, -14, 7, 0, 7); c.arc(22, -14, 7, 0, 7); c.fill(); c.beginPath(); c.arc(0, 12, 14, 0.2, 2.9); c.stroke(); c.restore();
    txt(c, 'చి. ఆరవ్ నామకరణ వేడుక', w / 2, 800, 66, '#ffffff', {stroke: '#0a2a34', sw: 4}); txt(c, 'సాయి & లక్ష్మి', w / 2, 905, 74, '#ffd24a', {stroke: '#0a2a34', sw: 4}); });
  add(new THREE.PlaneGeometry(2.7, 3.6), signMat(flexT, 0.55), 0, 2.15, 0.06, flex, false); box(2.9, 3.8, 0.1, iron, 0, 2.15, 0, flex, 0.03); for (const sx of [-1.25, 1.25]) cyl(0.05, 0.06, 2.5, iron, sx, 1.1, -0.1, flex, 8); lantern(0, 4.35, 0.12, flex).scale.setScalar(0.8);
  // greeter table and the return-gift table (used at the very end)
  const gt = gate.greet = group(3.6, 0, -3.1, g); box(2.2, 0.08, 0.9, cloth('#a8202c'), 0, 0.82, 0, gt, 0.03); box(2.1, 0.8, 0.8, cloth('#a8202c'), 0, 0.4, 0, gt, 0.02); box(0.5, 0.04, 0.36, cream, -0.5, 0.88, 0.0, gt); cyl(0.2, 0.2, 0.03, steel, 0.5, 0.875, 0.05, gt, 16); for (let i = 0; i < 14; i++) ball(0.04, mat(i % 2 ? '#c8201c' : '#ffc21a', 0.8), 0.5 + (rr(i, 31) - 0.5) * 0.3, 0.9, 0.05 + (rr(i, 32) - 0.5) * 0.3, gt, false);
  const rg = gate.gifts = group(-3.2, 0, -3.2, g); box(2.8, 0.08, 1.0, cloth('#2e6a5a'), 0, 0.82, 0, rg, 0.03); box(2.7, 0.8, 0.9, cloth('#2e6a5a'), 0, 0.4, 0, rg, 0.02);
  gate.bags = []; for (let i = 0; i < 8; i++) { const b = group(-1.0 + i * 0.28, 0.86, (i % 2) * 0.2 - 0.1, rg); box(0.22, 0.28, 0.1, mat(['#e8a22a', '#c8362c', '#3a8a6a', '#d8508a'][i % 4], 0.8), 0, 0.14, 0, b, 0.02); box(0.14, 0.03, 0.04, mat('#fff0d0', 0.8), 0, 0.3, 0, b); box(0.1, 0.1, 0.02, mat('#fff4d0', 0.8), 0, 0.14, 0.055, b); b.userData = {i}; gate.bags.push(b); }
  const tamT = signTex(512, 130, (c, w, h) => { c.fillStyle = '#7a1f3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b83a'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); txt(c, 'తాంబూలం', w / 2, h / 2 + 4, 84, '#ffe8a0', {stroke: '#3a0a18', sw: 5}); });
  add(new THREE.PlaneGeometry(1.2, 0.3), signMat(tamT, 0.4), 0, 1.45, 0.42, rg, false); cyl(0.025, 0.025, 0.55, iron, -0.55, 1.12, 0.42, rg, 6); cyl(0.025, 0.025, 0.55, iron, 0.55, 1.12, 0.42, rg, 6);
  // the winners' podium for the hook (one group: podium, light stands, beams)
  const pod = gate.podium = group(5.8, 0, -0.6, g); const pm = [mat('#e8b83a', 0.25, 0.8), mat('#c9ced6', 0.25, 0.8), mat('#c8864a', 0.3, 0.7)];
  box(1.5, 1.1, 1.2, mat('#fbf6ec', 0.5), 0, 0.55, 0, pod, 0.04); box(1.56, 0.1, 1.26, pm[0], 0, 1.14, 0, pod, 0.03); box(1.2, 0.8, 1.1, mat('#fbf6ec', 0.5), -1.35, 0.4, 0.05, pod, 0.04); box(1.26, 0.08, 1.16, pm[1], -1.35, 0.84, 0.05, pod, 0.03); box(1.2, 0.6, 1.1, mat('#fbf6ec', 0.5), 1.35, 0.3, 0.05, pod, 0.04); box(1.26, 0.08, 1.16, pm[2], 1.35, 0.64, 0.05, pod, 0.03);
  const numT = (n) => canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#7a1f3a'; c.font = '700 100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 64, 70); });
  for (const [x, y, n] of [[0, 0.55, 1], [-1.35, 0.4, 2], [1.35, 0.3, 3]]) add(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshStandardMaterial({map: numT(n), roughness: 0.5}), x, y, x === 0 ? 0.62 : 0.61, pod, false);
  for (const sx of [-1, 1]) { const top = new THREE.Vector3(sx * 3.2, 4.3, 0.6), aim = new THREE.Vector3(0, 1.6, 0.2), dir = aim.clone().sub(top), len = dir.length(); cyl(0.05, 0.06, 4.2, iron, sx * 3.2, 2.1, 0.6, pod, 8); box(0.5, 0.35, 0.4, iron, sx * 3.2, 4.3, 0.6, pod, 0.05); glowSprite(sx * 3.2, 4.2, 0.8, 1.4, pod);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.85, len, 24, 1, true), new THREE.MeshBasicMaterial({color: '#fff2c8', transparent: true, opacity: 0.065, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide})); beam.position.copy(top).add(aim).multiplyScalar(0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize()); pod.add(beam); gate['beam' + sx] = beam; }
  // confetti for the hook
  gate.confetti = [...Array(110)].map((_, i) => add(new THREE.BoxGeometry(0.07, 0.012, 0.05), new THREE.MeshBasicMaterial({color: ['#ff4a6a', '#ffd24a', '#4ac8ff', '#6aff8a', '#ff8a1a'][i % 5], toneMapped: false, fog: false}), 0, -9, 0, g, false));
  // lamp posts, fairy lights and garlands, trees, vehicles, people-places
  for (const [x, z] of [[-9.4, -3.4], [9.4, -3.4], [-9.4, 5.6], [9.4, 5.6], [-9.4, 11.6], [9.4, 11.6]]) lampPost(x, z, g);
  for (const [a, b, s] of [[[-7.4, 3.1, -3.4], [-3.4, 5.9, -6.1], 0.5], [[7.4, 3.1, -3.4], [3.4, 5.9, -6.1], 0.5], [[-7.4, 3.1, -3.4], [-7.4, 3.1, 5.6], 0.7], [[7.4, 3.1, -3.4], [7.4, 3.1, 5.6], 0.7], [[-7.4, 3.1, 5.6], [7.4, 3.1, 5.6], 0.8], [[-7.4, 3.1, 11.6], [7.4, 3.1, 11.6], 0.8], [[-3.4, 5.9, -6.1], [3.4, 5.9, -6.1], 0.55], [[-7.4, 3.1, 5.6], [-7.4, 3.1, 11.6], 0.7], [[7.4, 3.1, 5.6], [7.4, 3.1, 11.6], 0.7]]) fairy(g, a, b, s, 30);
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) garland(g, [sx * (7.3 - i * 0.1), 3.0, -3.4 + i * 1.2], [sx * (7.3 - i * 0.1), 3.0, -2.5 + i * 1.2], 0.12, 9, 'mango');
  tree(g, -11, -2, 1.3); tree(g, 11.5, -3, 1.2, 1); tree(g, -13, 6, 1.1, 1); tree(g, 13.5, 6, 1.4); tree(g, -16, -4, 1.4); tree(g, 17, -1, 1.3, 1);
  scooter(g, -9.4, 4.2, 0.4, '#c8362c'); scooter(g, -10.6, 5.2, -0.2, '#2f6ab8'); scooter(g, -9.0, 6.6, 0.9, '#e8a22a'); scooter(g, 9.6, 3.6, -0.5, '#3a8a6a'); scooter(g, 10.8, 4.6, 0.2, '#6a3a9a'); auto(g, 9.8, 8.4, 2.4); car(g, -10.2, 9.0, 1.7, '#d8d8e0'); car(g, 10.4, -0.2, 1.4, '#2a3a6a');
  for (const sx of [-1, 1]) { const pil = [8.6, 12.4]; for (const z of pil) { box(0.8, 2.6, 0.8, mat('#f1e0bc', 0.8), sx * 12.2, 1.3, z - 1, g, 0.04); } box(0.5, 1.2, 12, mat('#e8d0a0', 0.8), sx * 12.2, 0.6, -2, g, 0.03).visible = false; }
  // the town behind and around: low blocks with lit windows
  const far = mat('#4a4a78', 1);
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, d = 42 + rr(i, 41) * 14, h = 4 + rr(i, 42) * 9, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d - 6; if (Math.abs(x) < 10 && z < -20) continue; box(4 + rr(i, 43) * 3, h, 4, mat(i % 2 ? '#5a5a8a' : '#4a4a78', 1), x, h / 2, z, g, 0.04, false); for (let r = 0; r < Math.floor(h / 1.4); r++) for (const dx of [-1, 1]) if (rr(i * 9 + r, dx + 44) < 0.45) box(0.4, 0.55, 0.05, mat('#ffd8a0', 0.5, 0, {emissive: '#e8a050', emissiveIntensity: 0.9}), x + dx, 1 + r * 1.4, z + Math.sign(-z) * 2.02 * 0 + (z > 0 ? -2.02 : 2.02), g, 0.01, false); }
}

/* ===== 2. inside the function hall ===== */
{ const g = newSet('hall', 120);
  const fl = add(new THREE.PlaneGeometry(34, 30), mat('#ffffff', 0.32, 0.08, {map: rep(marbleTex, 15, 13)}), 0, 0, 0.8, g, false); fl.rotation.x = -Math.PI / 2;
  const runner = add(new THREE.PlaneGeometry(2.0, 22), mat('#8a1f2c', 0.9), 0, 0.012, 1.2, g, false); runner.rotation.x = -Math.PI / 2;
  const ceil = add(new THREE.PlaneGeometry(34, 30), mat('#f4ead0', 0.9), 0, 6.6, 0.8, g, false); ceil.rotation.x = Math.PI / 2;
  for (let x = -12; x <= 12; x += 4) box(0.3, 0.3, 30, mat('#e6d4aa', 0.8), x, 6.45, 0.8, g, 0.03, false); for (let z = -8; z <= 10; z += 4.5) box(34, 0.3, 0.3, mat('#e6d4aa', 0.8), 0, 6.45, z, g, 0.03, false);
  const wallM = mat('#f3e4c0', 0.88), pan = mat('#e8cfa0', 0.8);
  box(34, 6.6, 0.4, wallM, 0, 3.3, -9.8, g, 0.01, false); box(0.4, 6.6, 24, wallM, -14.5, 3.3, 1.5, g, 0.01, false); box(0.4, 6.6, 24, wallM, 14.5, 3.3, 1.5, g, 0.01, false); box(34, 6.6, 0.4, wallM, 0, 3.3, 12, g, 0.01, false);
  for (const sx of [-1, 1]) for (let z = -8; z <= 10; z += 3.6) { box(0.3, 6.6, 0.8, pan, sx * 14.2, 3.3, z, g, 0.03, false); if (z > -7) { box(0.2, 1.4, 1.1, mat('#d8a850', 0.5, 0.3), sx * 14.12, 3.6, z + 1.8, g, 0.03, false); box(0.12, 1.2, 0.9, mat('#ffe8b8', 0.4, 0, {emissive: '#ffcf7a', emissiveIntensity: 0.55}), sx * 14.05, 3.6, z + 1.8, g, 0.02, false); } }
  box(34, 0.9, 0.2, wood('#7a4428', 14, 1), 0, 0.45, -9.58, g, 0.02, false); for (const sx of [-1, 1]) box(0.2, 0.9, 24, wood('#7a4428', 10, 1), sx * 14.3, 0.45, 1.5, g, 0.02, false);
  // stage with the cradle
  const st = hall.stage = group(0, 0, -7.4, g); box(11, 0.7, 4.2, mat('#7a1f3a', 0.9), 0, 0.35, 0, st, 0.04); box(11.2, 0.1, 4.4, gold, 0, 0.73, 0, st, 0.03); box(10.4, 0.04, 3.6, mat('#a8202c', 0.95), 0, 0.77, 0, st, 0.01, false); for (let i = 0; i < 3; i++) box(3 - i * 0.2, 0.2, 0.7, mat('#7a1f3a', 0.9), 0, 0.1 + i * 0.2 - 0.0, 2.55 - i * 0.05 + 0.0, st, 0.03).position.y = 0.1 + i * 0.2 - 0.02;
  // satin backdrop: pleated drapes with a golden valance
  for (let i = 0; i < 40; i++) { const x = -9.4 + i * 0.47, w = box(0.5, 6.3, 0.16, mat(i % 2 ? '#a8202c' : '#8a1626', 0.55, 0.1), x, 3.2, -9.45, g, 0.07, false); } box(20, 0.9, 0.5, gold, 0, 6.05, -9.2, g, 0.1, false); for (let i = 0; i < 22; i++) { const x = -9.4 + i * 0.9; ball(0.28, mat('#e8b83a', 0.4, 0.5), x, 5.7, -9.0, g, false).scale.y = 1.2; }
  const bT = signTex(1100, 360, (c, w, h) => { const bg = c.createLinearGradient(0, 0, w, 0); bg.addColorStop(0, '#2a7a8a'); bg.addColorStop(0.5, '#3a9aa0'); bg.addColorStop(1, '#2a7a8a'); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd24a'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); txt(c, 'బారసాల', w / 2, 150, 210, '#ffe08a', {stroke: '#3a1a08', sw: 5}); txt(c, 'చి. ఆరవ్', w / 2, 290, 84, '#ffffff', {stroke: '#0a2a34', sw: 4}); });
  add(new THREE.PlaneGeometry(5.27, 1.7), signMat(bT, 0.6), 0, 4.72, -9.18, g, false);
  // flower arch + cradle
  for (let i = 0; i < 90; i++) { const a = i / 89 * Math.PI, r = 2.5 + (rr(i, 51) - 0.5) * 0.2; ball(0.13, mat(['#ff9a1a', '#ffc21a', '#c8264a', '#fff4e0', '#ff6a8a'][i % 5], 0.8), Math.cos(a) * r, 0.9 + Math.sin(a) * 2.6, -8.4 + (rr(i, 52) - 0.5) * 0.15, g, false); }
  for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) ball(0.13, mat(['#ff9a1a', '#ffc21a', '#c8264a'][i % 3], 0.8), sx * 2.5 + (rr(i, 53) - 0.5) * 0.1, 0.9 + i * 0.25, -8.4, g, false);
  const cr = hall.cradle = group(0, 0.78, -7.3, g); for (const sx of [-1, 1]) { const l = box(0.1, 1.5, 0.1, wood('#7a4a24'), sx * 0.95, 0.75, 0, cr); l.rotation.z = -sx * 0.14; box(0.1, 0.08, 0.9, wood('#7a4a24'), sx * 1.05, 0.04, 0, cr); } box(2.0, 0.1, 0.1, wood('#7a4a24'), 0, 1.45, 0, cr);
  const cb = group(0, 0.85, 0, cr); lathe([[0.001, 0], [0.5, 0.05], [0.78, 0.3], [0.8, 0.42]], mat('#fff0f4', 0.8, 0, {side: THREE.DoubleSide}), 0, 0, 0, cb).scale.set(1, 1, 0.55); const bh = ball(0.2, mat('#fbe8d4', 0.7), 0, 0.5, 0.0, cb); ball(0.025, mat('#3a2418'), -0.07, 0.52, 0.18, cb, false); ball(0.025, mat('#3a2418'), 0.07, 0.52, 0.18, cb, false); box(0.5, 0.3, 0.3, mat('#fff8d0', 0.8), 0, 0.28, 0.0, cb, 0.1); cr.userData.cb = cb;
  for (const sx of [-1, 1]) { const rope = cyl(0.01, 0.01, 0.9, iron, sx * 0.6, 1.0, 0, cr, 4); rope.rotation.z = sx * 0.3; }
  const tent = lathe([[0.001, 0.55], [0.4, 0.4], [1.0, 0.0]], mat('#fff0f4', 0.85, 0, {side: THREE.DoubleSide, transparent: true, opacity: 0.55}), 0, 1.45, 0, cr, 24); tent.castShadow = false;
  for (const [sx, c1] of [[-3.6, '#d8a22a'], [3.6, '#d8a22a']]) { box(1.9, 0.5, 0.9, mat(c1, 0.5, 0.3), sx, 0.5, -7.2, g, 0.1); box(1.9, 0.9, 0.2, mat(c1, 0.5, 0.3), sx, 1.05, -7.6, g, 0.1); box(0.2, 0.7, 0.9, mat(c1, 0.5, 0.3), sx - 0.85, 0.75, -7.2, g, 0.06); box(0.2, 0.7, 0.9, mat(c1, 0.5, 0.3), sx + 0.85, 0.75, -7.2, g, 0.06); }
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) ball(0.34 - i * 0.02, mat(['#ff6a8a', '#ffd24a', '#6ac8ff', '#a8e86a'][i], 0.3, 0.1), sx * (5.2 + (i % 2) * 0.35), 2.0 + i * 0.34, -8.3 - (i % 2) * 0.1, g, false);   // balloon bunches
  // pillars
  for (const [x, z] of [[-12.2, -2.0], [12.2, -2.0], [-12.2, 6.5], [12.2, 6.5]]) { cyl(0.42, 0.46, 6.4, mat('#f6ead0', 0.5, 0.05), x, 3.2, z, g, 24); box(1.2, 0.3, 1.2, gold, x, 0.15, z, g, 0.05); box(1.2, 0.34, 1.2, gold, x, 6.3, z, g, 0.05); for (const y of [1.2, 4.4]) { const r = add(new THREE.TorusGeometry(0.45, 0.04, 6, 24), gold, x, y, z, g); r.rotation.x = Math.PI / 2; } garland(g, [x - 0.45, 3.2, z - 0.1], [x + 0.45, 3.2, z - 0.1], 0, 8, 'marigold'); }
  // back-wall decor above the buffet corner: framed paintings, wall lamps, potted palms (so the huddle corner is not a bare wall)
  { const frameM = mat('#c99a3c', 0.4, 0.5), bgs = ['#2f6f86', '#8a3a4a', '#3f7a4a'], sun = mat('#f4c542', 0.6, 0, {emissive: '#f0a020', emissiveIntensity: 0.25}), hill = mat('#1f4a3a', 0.9);
    [8.4, 10.9, 13.1].forEach((x, i) => { box(1.7, 2.3, 0.1, frameM, x, 4.3, -9.52, g, 0.03); box(1.5, 2.1, 0.06, mat(bgs[i], 0.85), x, 4.3, -9.47, g, 0.02);
      const s = ball(0.32, sun, x - 0.25 + i * 0.2, 4.7, -9.42, g, false); s.scale.z = 0.2; const h1 = ball(0.6, hill, x + 0.15, 3.5, -9.42, g, false); h1.scale.set(1.0, 0.5, 0.2); });
    [[9.6, 3.1], [12.1, 3.1]].forEach(([x, y]) => { box(0.16, 0.5, 0.2, frameM, x, y - 0.1, -9.5, g, 0.03); ball(0.13, mat('#ffe6a8', 0.4, 0, {emissive: '#ffb347', emissiveIntensity: 1.8}), x, y + 0.2, -9.4, g, false); glowSprite(x, y + 0.2, -9.3, 1.3, g); });
    const palm = (x, z, s) => { cyl(0.3 * s, 0.23 * s, 0.5 * s, mat('#9a4a2a', 0.7), x, 0.25 * s, z, g, 16); cyl(0.04 * s, 0.05 * s, 1.0 * s, mat('#6a4a2a', 0.8), x, 0.9 * s, z, g, 8); const lm = mat('#2f7d33', 0.8), lm2 = mat('#4da043', 0.8);
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r = 0.42 * s, l = ball(0.3 * s, k % 2 ? lm : lm2, x + Math.cos(a) * r * 0.8, 1.45 * s - (k % 3) * 0.1 * s, z + Math.sin(a) * r * 0.8, g); l.scale.set(0.3, 1.0, 0.12); l.rotation.y = -a; l.rotation.z = 1.1; } };
    palm(9.0, -8.7, 1.5); palm(13.6, -8.7, 1.6); palm(13.5, -3.6, 1.1); palm(-13.5, -3.6, 1.1); palm(-9.0, -8.7, 1.5); }
  // lights: chandeliers, fans, tube lights, fairy lights, garlands on the walls
  hall.fans = []; hall.chands = [];
  for (const [x, z] of [[-7, -2], [0, -2], [7, -2], [-7, 5], [0, 5], [7, 5], [-4, 10], [4, 10]]) { const c = group(x, 6.4, z, g); cyl(0.02, 0.02, 0.5, iron, 0, -0.25, 0, c, 6); const ch = group(0, -0.7, 0, c); const r1 = add(new THREE.TorusGeometry(0.55, 0.03, 6, 28), brass, 0, 0, 0, ch); r1.rotation.x = Math.PI / 2; const r2 = add(new THREE.TorusGeometry(0.32, 0.03, 6, 20), brass, 0, 0.3, 0, ch); r2.rotation.x = Math.PI / 2; cyl(0.03, 0.03, 0.5, brass, 0, 0.15, 0, ch, 6);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ball(0.06, warmBulb(2.4), Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55, ch, false); ball(0.045, glass, Math.cos(a) * 0.55, -0.12, Math.sin(a) * 0.55, ch, false); } glowSprite(0, 0.1, 0, 2.6, ch); hall.chands.push(c); }
  for (const [x, z] of [[-3.5, 1.5], [3.5, 1.5], [-10, 3], [10, 3], [-3.5, 8], [3.5, 8]]) { const f = group(x, 6.0, z, g); cyl(0.02, 0.02, 0.4, iron, 0, 0.2, 0, f, 6); cyl(0.13, 0.13, 0.12, mat('#e8d8b8', 0.5), 0, 0, 0, f, 12); const bl = group(0, -0.02, 0, f); for (let i = 0; i < 3; i++) { const b = box(0.95, 0.025, 0.2, mat('#d8c8a8', 0.6), 0, 0, 0, bl, 0.01, false); b.position.set(Math.cos(i * 2.094) * 0.55, 0, Math.sin(i * 2.094) * 0.55); b.rotation.y = -i * 2.094; } f.userData = {bl}; hall.fans.push(bl); }
  for (const [x, z] of [[-10, -6], [-10, 0], [10, -6], [10, 0], [-10, 6], [10, 6], [-3, -5], [3, -5], [-10, 10], [10, 10]]) tube(g, x, 6.3, z, 1.2);
  for (const [a, b, s] of [[[-13.8, 5.4, -8], [13.8, 5.4, -8], 0.6], [[-13.8, 5.4, 2], [13.8, 5.4, 2], 0.7], [[-13.8, 5.2, 10], [13.8, 5.2, 10], 0.7], [[-13.8, 4.8, -8], [-13.8, 4.8, 10], 0.9], [[13.8, 4.8, -8], [13.8, 4.8, 10], 0.9]]) fairy(g, a, b, s, 60, ['#ffe0a0', '#ffb347', '#ff7a7a', '#fff4d8']);
  for (const [a, b, s] of [[[-14, 4.2, -8], [-14, 4.2, 10], 0.5], [[14, 4.2, -8], [14, 4.2, 10], 0.5]]) garland(g, a, b, s, 60, 'marigold');
  // dining tables (guests sit behind them, from the camera's side)
  hall.tables = [[-2.6, 1.2], [2.8, 0.6], [8.2, 1.6], [-8.4, 2.8], [-3.4, 4.6], [3.6, 4.4]].map(([x, z], i) => roundTable(g, x, z, {cloth: i % 2 ? '#fbf6ec' : '#f6ead0', gap: Math.PI / 2}));
  // catering: starters counter on the left
  const sc = hall.starters = group(-8.4, 0, -4.4, g); box(4.4, 0.08, 1.2, cloth('#7a1f3a'), 0, 0.84, 0, sc, 0.03); box(4.3, 0.84, 1.1, cloth('#7a1f3a'), 0, 0.42, 0, sc, 0.02); box(4.5, 0.05, 1.3, gold, 0, 0.88, 0, sc, 0.01);
  hall.trays = [['empty', -1.5], ['few', -0.5], ['empty', 0.5], ['few', 1.5]].map(([f, x], i) => tray(sc, x, 0.88, 0.05, f)); chafing(sc, -1.8, 0.88, 0.0, '#5a1a1a').visible = false;
  for (const x of [-1.9, 1.9]) { cyl(0.04, 0.04, 1.6, iron, x, 1.7, 0.5, sc, 6); } const stT = signTex(900, 200, (c, w, h) => { c.fillStyle = '#7a1f3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b83a'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); txt(c, 'స్టార్టర్స్', w / 2, h / 2 + 6, 120, '#ffe8a0', {stroke: '#3a0a18', sw: 7}); }); add(new THREE.PlaneGeometry(3.8, 0.85), signMat(stT, 0.55), 0, 2.5, 0.5, sc, false);
  for (let i = 0; i < 5; i++) plate(sc, 1.7, 0.9 + i * 0.04, 0.3, false, 0.8);
  // the buffet on the right: big biryani handi, curries, plates
  const bf = hall.buffet = group(7.4, 0, -5.0, g); box(8.6, 0.08, 1.3, cloth('#fbf6ec'), 0, 0.84, 0, bf, 0.03); box(8.5, 0.84, 1.2, cloth('#f1e4c0'), 0, 0.42, 0, bf, 0.02); box(8.7, 0.05, 1.4, gold, 0, 0.88, 0, bf, 0.01);
  hall.handi = handi(bf, -0.4, 0.88, 0, 1.4, true); handi(bf, -2.6, 0.88, 0, 1.0, false); handi(bf, 1.9, 0.88, 0.0, 1.05, false); chafing(bf, 3.4, 0.88, 0, '#8a1a1a'); chafing(bf, -3.7, 0.88, 0, '#c8701a'); chafing(bf, 4.2, 0.88, 0.2, '#3a6a2a');
  for (let i = 0; i < 8; i++) plate(bf, 1.0 + (i % 2) * 0.0, 0.9 + (i % 4) * 0.04, 0.45 + Math.floor(i / 4) * 0.0, false, 0.9);
  for (const x of [-1.3, 0.6]) box(0.5, 0.012, 0.012, steel, x, 1.36, 0.05, bf);
  const biT = signTex(900, 200, (c, w, h) => { c.fillStyle = '#7a1f3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b83a'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); txt(c, 'మటన్ బిర్యానీ', w / 2, h / 2 + 6, 112, '#ffe8a0', {stroke: '#3a0a18', sw: 7}); }); add(new THREE.PlaneGeometry(2.7, 0.6), signMat(biT, 0.55), -0.4, 2.7, 0.62, bf, false); for (const x of [-1.8, 1.0]) cyl(0.04, 0.04, 1.9, iron, x, 1.85, 0.62, bf, 6);
  hall.steam = [steamSet(bf, -0.4, 1.7, 0, 9), steamSet(bf, -2.6, 1.6, 0, 5), steamSet(bf, 1.9, 1.6, 0, 5), steamSet(bf, 3.4, 1.2, 0, 4)];
  // the ice-cream counter
  const ic = hall.ice = group(-11.2, 0, 3.6, g); box(1.9, 0.9, 1.0, mat('#3aa0b0', 0.4, 0.1), 0, 0.5, 0, ic, 0.06); box(2.0, 0.08, 1.1, steel, 0, 0.99, 0, ic, 0.02);
  [['#f8a8c0', -0.6], ['#fff4e0', -0.2], ['#7a4a2a', 0.2], ['#f8a03a', 0.6]].forEach(([c, x]) => { cyl(0.17, 0.15, 0.2, mat(c, 0.6), x, 1.1, 0, ic, 14); ball(0.16, mat(c, 0.55), x, 1.2, 0, ic, false).scale.y = 0.6; });
  for (const sx of [-1, 1]) cyl(0.035, 0.035, 2.2, iron, sx * 0.9, 1.95, -0.4, ic, 6); const um = add(new THREE.ConeGeometry(1.5, 0.55, 12), mat('#c8362c', 0.7), 0, 3.05, -0.4, ic); box(0.04, 0.4, 0.04, iron, 0, 3.4, -0.4, ic, 0.01); for (let i = 0; i < 6; i++) { const w = add(new THREE.ConeGeometry(1.3, 0.5, 4, 1, true, i * 1.047, 0.52), mat('#fff4e0', 0.7, 0, {side: THREE.DoubleSide}), 0, 3.07, -0.4, ic, false); }
  const icT = signTex(640, 170, (c, w, h) => { c.fillStyle = '#3aa0b0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff4c8'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); txt(c, 'ఐస్ క్రీమ్', w / 2, h / 2 + 6, 104, '#ffffff', {stroke: '#0a3a44', sw: 7}); }); add(new THREE.PlaneGeometry(1.7, 0.45), signMat(icT, 0.5), 0, 1.55, 0.52, ic, false);
  for (let i = 0; i < 5; i++) cup(ic, 0.7 + (i % 2) * 0.0, 1.03 + i * 0.1, 0.25, '#fff4e0', 1).children[0].visible = true;
  // the entrance doors behind the camera, with an EXIT sign
  const dr = hall.doors = group(0, 0, 11.7, g); box(4.2, 3.8, 0.14, mat('#ffe8b8', 0.35, 0, {emissive: '#ffd890', emissiveIntensity: 1.1}), 0, 1.9, 0, dr); for (const dx of [-2.1, 0, 2.1]) box(0.14, 3.9, 0.2, gold, dx, 1.95, -0.02, dr, 0.02); box(4.5, 0.2, 0.3, gold, 0, 3.9, -0.02, dr, 0.02);
  const exT = canvasTex(256, 96, (c) => { c.fillStyle = '#0a5a2a'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#eaffea'; c.lineWidth = 6; c.strokeRect(5, 5, 246, 86); c.fillStyle = '#eaffea'; c.font = '700 64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', 128, 52); }); { const ex = add(new THREE.PlaneGeometry(1.5, 0.56), new THREE.MeshBasicMaterial({map: exT, toneMapped: false, fog: false}), 0, 4.45, -0.14, dr, false); ex.rotation.y = Math.PI; }   // faces the room (-z) glowSprite(0, 4.45, -0.3, 0.9, dr, '#6aff9a');
}

/* ---------- light ---------- */
export const hemi = new THREE.HemisphereLight('#b8d4ff', '#a8684a', 1.4); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffe2bc', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -11, right: 11, top: 10, bottom: -10, near: 1, far: 70}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; scene.add(sun, sun.target);
export const lamps = [0, 1, 2, 3, 4, 5].map(() => { const l = new THREE.PointLight('#ffa850', 0, 10, 1.4); scene.add(l); return l; });
