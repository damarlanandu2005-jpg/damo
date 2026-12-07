// Places for the dopamine video, built by code. Each place is its own set, far apart on x.
// room: the bedroom (bed left, desk ten feet right). stage: night side vs morning side. beach: the lazy brain.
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
  night: makeSky([[-1, [10, 12, 24]], [0, [40, 46, 84]], [0.15, [22, 28, 58]], [0.6, [12, 16, 36]], [1, [6, 8, 22]]], [18, 22, 40], [60, 68, 110], 0.4, {stars: 260, th: 0.55}),
  dawn: makeSky([[-1, [60, 60, 80]], [0, [255, 196, 150]], [0.1, [250, 200, 170]], [0.35, [150, 180, 230]], [1, [90, 130, 210]]], [200, 170, 170], [255, 240, 230], 0.5, {th: 0.5}),
  day: makeSky([[-1, [90, 100, 110]], [0, [230, 238, 250]], [0.2, [150, 200, 250]], [1, [60, 130, 230]]], [220, 230, 245], [255, 255, 255], 0.55, {th: 0.5}),
  stage: makeSky([[-1, [20, 20, 30]], [0, [60, 56, 80]], [1, [24, 22, 40]]], [0, 0, 0], [0, 0, 0], 0),
};

/* ---------- painted surfaces ---------- */
const woodT = canvasTex(512, 512, (c) => { for (let i = 0; i < 8; i++) { const v = 150 + rnd() * 30; c.fillStyle = `rgb(${v},${v * 0.66},${v * 0.42})`; c.fillRect(0, i * 64, 512, 64); c.fillStyle = 'rgba(60,30,10,.5)'; c.fillRect(0, i * 64, 512, 3); c.fillRect(((i * 197) % 400) + 40, i * 64, 3, 64);
  for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(90,50,20,${0.08 + rnd() * 0.12})`; c.lineWidth = 1 + rnd() * 2; c.beginPath(); const y = i * 64 + 6 + rnd() * 54; c.moveTo(0, y); c.bezierCurveTo(170, y + rnd() * 8 - 4, 340, y + rnd() * 8 - 4, 512, y); c.stroke(); } } }, [3, 3]);
const wallT = canvasTex(256, 256, (c) => { c.fillStyle = '#d8cfc4'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(80,60,50,.05)'; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [5, 2]);
const rugT = canvasTex(512, 512, (c) => { c.fillStyle = '#b8503a'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#f0d8a0'; c.lineWidth = 14; c.strokeRect(30, 30, 452, 452); c.lineWidth = 6; c.strokeRect(62, 62, 388, 388); c.fillStyle = '#2e5a7a'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { c.save(); c.translate(116 + i * 70, 116 + j * 70); c.rotate(Math.PI / 4); c.fillRect(-14, -14, 28, 28); c.restore(); } });
const sheetT = canvasTex(256, 256, (c) => { c.fillStyle = '#e8eef8'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#9ab4d8'; for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 12, 256); });
const sandT = canvasTex(512, 512, (c) => { c.fillStyle = '#e8cf98'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,250,230,.25)' : 'rgba(150,110,60,.18)'; c.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2); } for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(170,130,80,.25)'; c.lineWidth = 2; c.beginPath(); const y = rnd() * 512; c.moveTo(0, y); c.bezierCurveTo(170, y + 14, 340, y - 14, 512, y); c.stroke(); } }, [10, 10]);
const seaT = canvasTex(512, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1d7fb8'); g.addColorStop(1, '#3fc0d8'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; const x = rnd() * 512, y = rnd() * 512; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 4, x + 22, y); c.stroke(); } }, [6, 3]);
export const chrome = mat('#e8ecf2', 0.15, 1.0), iron = mat('#3a3640', 0.45, 0.7);
const LABELS = [];   // text textures are drawn again once the font has loaded
const label = (txt, w, h, bg, fg, size, o = {}) => { const draw = (c) => { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, o.r ?? 30); c.fill(); if (o.edge) { c.lineWidth = 10; c.strokeStyle = o.edge; c.stroke(); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${size}px BT2, sans-serif`; txt.split('\n').forEach((s, i, a) => c.fillText(s, w / 2, h / 2 + (i - (a.length - 1) / 2) * size * 1.1)); }; const t = canvasTex(w, h, draw); LABELS.push([t, draw]); return t; };
export const redrawLabels = () => LABELS.forEach(([t, draw]) => { const c = t.image.getContext('2d'); c.clearRect(0, 0, t.image.width, t.image.height); draw(c); t.needsUpdate = true; });

/* ---------- a digital clock whose screen we redraw ---------- */
export function screenTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return {c, g: c.getContext('2d'), t}; }
export function drawTime(S, txt, col = '#ff4a3a', bg = '#140c10') { const {c, g, t} = S; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 18; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${c.height * 0.62}px BT2, sans-serif`; g.fillText(txt, c.width / 2, c.height * 0.56); g.shadowBlur = 0; t.needsUpdate = true; }

/* ---------- the twin-bell alarm clock (our own design) ---------- */
export function alarmClock(p, x, y, z, s = 1) {
  const g = group(x, y, z, p); g.scale.setScalar(s); const body = group(0, 0, 0, g);
  const red = mat('#d8342c', 0.35, 0.2), cream = mat('#fff6e4', 0.6);
  const rim = add(new THREE.TorusGeometry(0.3, 0.06, 12, 40), red, 0, 0.42, 0, body); rim.castShadow = true;
  add(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 40), red, 0, 0.42, -0.02, body).rotation.x = Math.PI / 2;
  const scr = screenTex(256, 256); g.userData.screen = scr;
  const faceM = new THREE.MeshBasicMaterial({map: scr.t, toneMapped: false});
  add(new THREE.CircleGeometry(0.27, 40), faceM, 0, 0.42, 0.061, body, false);
  for (const sx of [-1, 1]) { const b = add(new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), chrome, sx * 0.2, 0.7, -0.02, body); b.rotation.z = -sx * 0.5; add(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), iron, sx * 0.16, 0.66, -0.02, body).rotation.z = -sx * 0.5; }
  const ham = add(new THREE.BoxGeometry(0.03, 0.14, 0.03), iron, 0, 0.78, -0.02, body); g.userData.hammer = ham;
  const btn = add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), mat('#ffd23a', 0.4), 0, 0.76, 0.08, body); g.userData.button = btn;
  for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.025, 0.04, 0.16, 8), iron, sx * 0.2, 0.1, 0, body).rotation.z = sx * 0.4;
  g.userData.body = body; return g;
}

/* ---------- SET 1: the bedroom ---------- */
export const SETS = {};
export const BED = {x: -2.9, z: -0.9, top: 0.55}, DESK = {x: 1.9, z: -2.2, top: 0.78};
function makeRoom() {
  const g = group(0, 0, 0); const U = g.userData;
  const floor = add(new THREE.PlaneGeometry(14, 18), mat('#ffffff', 0.55, 0, {map: woodT}), 0, 0, 4, g, false); floor.rotation.x = -Math.PI / 2;
  const wallM = mat('#b4c0e2', 0.9, 0, {map: wallT}); U.wallM = wallM;
  const back = add(new THREE.PlaneGeometry(14, 4), wallM, 0, 2, -2.8, g, false);
  const left = add(new THREE.PlaneGeometry(18, 4), wallM, -4.6, 2, 4, g, false); left.rotation.y = Math.PI / 2;
  box(0.06, 0.14, 0.02, mat('#f2ece0', 0.6), 0, 0.07, -2.78, g); const skirt = add(new THREE.BoxGeometry(14, 0.14, 0.03), mat('#f2ece0', 0.6), 0, 0.07, -2.78, g);
  const rug = add(new THREE.PlaneGeometry(3.0, 2.0), mat('#ffffff', 0.95, 0, {map: rugT}), -0.4, 0.006, 0.7, g, false); rug.rotation.x = -Math.PI / 2;
  // window: night sky or morning light behind the glass
  const winS = screenTex(512, 512); U.winS = winS;
  const glass = add(new THREE.PlaneGeometry(1.5, 1.3), new THREE.MeshBasicMaterial({map: winS.t, toneMapped: false}), -0.7, 1.85, -2.79, g, false); U.glass = glass;
  const fr = mat('#f4efe6', 0.5); for (const [w, h, x, y] of [[1.7, 0.1, -0.7, 2.55], [1.7, 0.12, -0.7, 1.15], [0.1, 1.4, -1.5, 1.85], [0.1, 1.4, 0.1, 1.85], [0.05, 1.3, -0.7, 1.85], [1.5, 0.05, -0.7, 1.85]]) box(w, h, 0.08, fr, x, y, -2.75, g);
  for (const sx of [-1, 1]) { const cur = add(new THREE.BoxGeometry(0.4, 1.7, 0.05), mat('#3a5a8a', 0.9), -0.7 + sx * 1.0, 1.85, -2.7, g); cur.castShadow = false; }
  // poster and a shelf with books
  add(new THREE.PlaneGeometry(0.8, 1.05), new THREE.MeshStandardMaterial({map: label('NO\nPAIN\nNO\nGAIN', 400, 520, '#1e2a44', '#ffd23a', 92, {r: 10, edge: '#ffffff'}), roughness: 0.8}), 1.15, 1.95, -2.77, g, false);
  box(1.3, 0.05, 0.28, mat('#7a5030', 0.7), DESK.x + 0.3, 1.75, -2.64, g);
  ['#c8402e', '#2e6ab8', '#e8b83a', '#3a9a5a', '#8a4ab0'].forEach((c, i) => box(0.07, 0.3 + (i % 2) * 0.05, 0.22, mat(c, 0.7), DESK.x - 0.15 + i * 0.09, 1.93 + (i % 2) * 0.025, -2.64, g));
  // the bed: frame, mattress, sheet, pillow, a folded blanket at the foot
  const bx = BED.x, bz = BED.z, woodM = mat('#8a5a34', 0.65);
  box(2.3, 0.3, 1.5, woodM, bx, 0.2, bz, g, 0.04); box(0.12, 1.1, 1.5, woodM, bx - 1.12, 0.55, bz, g, 0.04); box(0.1, 0.55, 1.5, woodM, bx + 1.14, 0.35, bz, g, 0.04);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.1, 0.1, 0.1, woodM, bx + sx * 1.08, 0.05, bz + sz * 0.68, g);
  box(2.1, 0.2, 1.4, mat('#ffffff', 0.85, 0, {map: sheetT}), bx, 0.45, bz, g, 0.08);
  const pillow = box(0.45, 0.14, 0.9, mat('#fbf8f2', 0.9), bx - 0.8, 0.6, bz, g, 0.07); pillow.rotation.z = 0.15;
  // nightstand with a lamp and the clock
  const nx = bx - 0.6, nz = -2.3; box(0.6, 0.6, 0.45, woodM, nx, 0.3, nz, g, 0.03); box(0.5, 0.02, 0.02, mat('#d8b070', 0.4, 0.6), nx, 0.42, nz + 0.23, g);
  cyl(0.08, 0.1, 0.05, mat('#e8e0d0', 0.5), nx - 0.18, 0.62, nz - 0.05, g, 16); cyl(0.015, 0.015, 0.3, chrome, nx - 0.18, 0.78, nz - 0.05, g, 8);
  const shade = cyl(0.09, 0.15, 0.17, mat('#ffe8b8', 0.8, 0, {emissive: '#ffb860', emissiveIntensity: 0}), nx - 0.18, 0.98, nz - 0.05, g, 20); U.shade = shade;
  const dc = screenTex(256, 96); U.dclock = dc; const dg = group(nx + 0.1, 0.67, nz + 0.05, g); U.dclockG = dg; box(0.32, 0.13, 0.1, mat('#18141c', 0.4), 0, 0, 0, dg, 0.02);
  add(new THREE.PlaneGeometry(0.28, 0.1), new THREE.MeshBasicMaterial({map: dc.t, toneMapped: false}), 0, 0, 0.052, dg, false);
  U.alarm = alarmClock(g, nx + 0.05, 0.6, nz + 0.05, 0.55); U.alarm.visible = false;
  // desk, chair, laptop, books, and the phone on its charger
  const dx = DESK.x, dz = DESK.z; box(1.5, 0.06, 0.75, mat('#b07a48', 0.6), dx, DESK.top, dz, g, 0.02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, DESK.top, 0.06, mat('#5a3a24', 0.6), dx + sx * 0.68, DESK.top / 2, dz + sz * 0.32, g);
  box(0.42, 0.03, 0.3, mat('#a0a4b0', 0.3, 0.6), dx + 0.35, DESK.top + 0.045, dz - 0.05, g); const lid = box(0.42, 0.28, 0.02, mat('#a0a4b0', 0.3, 0.6), dx + 0.35, DESK.top + 0.19, dz - 0.2, g); lid.rotation.x = -0.25;
  box(0.3, 0.08, 0.22, mat('#2e6ab8', 0.7), dx - 0.45, DESK.top + 0.07, dz - 0.1, g); box(0.28, 0.06, 0.21, mat('#e8b83a', 0.7), dx - 0.45, DESK.top + 0.14, dz - 0.1, g);
  const chair = group(dx + 0.05, 0, dz + 0.75, g); box(0.5, 0.06, 0.48, mat('#3a3a48', 0.6), 0, 0.48, 0, chair); box(0.5, 0.5, 0.05, mat('#3a3a48', 0.6), 0, 0.75, 0.22, chair); cyl(0.03, 0.03, 0.45, chrome, 0, 0.24, 0, chair, 8);
  const ph = group(dx - 0.1, DESK.top + 0.04, dz + 0.15, g); box(0.09, 0.012, 0.18, mat('#16161c', 0.3), 0, 0, 0, ph, 0.01);
  const phS = add(new THREE.PlaneGeometry(0.075, 0.16), new THREE.MeshBasicMaterial({color: '#203040', toneMapped: false}), 0, 0.008, 0, ph, false); phS.rotation.x = -Math.PI / 2; U.phone = ph; U.phoneScreen = phS;
  // a plant in the corner and a wardrobe on the left wall
  const pot = cyl(0.18, 0.14, 0.35, mat('#c86a3a', 0.7), 3.4, 0.18, -2.3, g, 16); for (let i = 0; i < 7; i++) { const l = add(new THREE.SphereGeometry(0.2, 10, 8), mat('#3a8a4a', 0.8, 0, {flatShading: true}), 3.4 + Math.sin(i * 2.3) * 0.16, 0.55 + (i % 3) * 0.12, -2.3 + Math.cos(i * 2.3) * 0.12, g); l.scale.set(0.8, 1.4, 0.8); }
  box(0.6, 2.2, 1.4, mat('#a87a50', 0.7), -4.28, 1.1, 1.6, g, 0.03); box(0.02, 2.0, 0.02, mat('#5a3a24', 0.7), -3.97, 1.1, 1.6, g);
  U.cx = 0; return g;
}

/* ---------- SET 2: the brain stage (night side left, morning side right) ---------- */
export const BOULDER = {r: 0.75};
function makeStage() {
  const g = group(400, 0, 0); const U = g.userData;
  const nightM = mat('#1c2448', 0.35, 0.1), dayM = mat('#ffd860', 0.6);
  const fl = add(new THREE.PlaneGeometry(7, 16), nightM, -3.5, 0, 3, g, false); fl.rotation.x = -Math.PI / 2;
  const fr = add(new THREE.PlaneGeometry(7, 16), dayM, 3.5, 0, 3, g, false); fr.rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(7, 7), mat('#141a3a', 0.9), -3.5, 3.5, -3, g, false); add(new THREE.PlaneGeometry(7, 7), mat('#ffe9a0', 0.9), 3.5, 3.5, -3, g, false);
  // stars and a moon on the night side, a sun with rays on the day side
  for (let i = 0; i < 40; i++) { const s = add(new THREE.CircleGeometry(0.02 + rnd() * 0.03, 6), new THREE.MeshBasicMaterial({color: '#fff6c8', toneMapped: false}), -6.5 + rnd() * 6.2, 2.2 + rnd() * 4, -2.98, g, false); }
  add(new THREE.CircleGeometry(0.55, 40), new THREE.MeshBasicMaterial({color: '#fff0c0', toneMapped: false}), -4.6, 4.6, -2.97, g, false); add(new THREE.CircleGeometry(0.5, 40), new THREE.MeshBasicMaterial({color: '#141a3a'}), -4.35, 4.75, -2.96, g, false);
  const sunG = group(4.2, 4.6, -2.97, g); add(new THREE.CircleGeometry(0.6, 40), new THREE.MeshBasicMaterial({color: '#ff9a2a', toneMapped: false}), 0, 0, 0, sunG, false);
  for (let i = 0; i < 12; i++) { const r = add(new THREE.PlaneGeometry(0.12, 0.5), new THREE.MeshBasicMaterial({color: '#ffb84a', toneMapped: false}), Math.sin(i / 12 * TAU) * 0.95, Math.cos(i / 12 * TAU) * 0.95, 0, sunG, false); r.rotation.z = -i / 12 * TAU; }
  U.sun = sunG;
  // the divider, painted half and half
  box(0.16, 1.3, 5, mat('#f4efe6', 0.5), 0, 0.65, -0.5, g, 0.05); for (let i = 0; i < 6; i++) box(0.18, 0.12, 0.3, mat(i % 2 ? '#1c2448' : '#ffd860', 0.5), 0, 1.32, -2.6 + i * 0.84, g, 0.03);
  // the sofa on the morning side
  const so = group(1.95, 0, 0.2, g); const sm = mat('#e86a8a', 0.85); box(2.0, 0.4, 0.9, sm, 0, 0.3, 0, so, 0.12); box(2.0, 0.6, 0.25, sm, 0, 0.75, -0.35, so, 0.12); for (const sx of [-1, 1]) box(0.25, 0.55, 0.9, sm, sx * 1.0, 0.45, 0, so, 0.12);
  for (const sx of [-1, 1]) cyl(0.04, 0.03, 0.12, mat('#4a2a1a', 0.6), sx * 0.85, 0.05, 0.3, so, 8);
  U.sofa = so;
  // the HARD WORK boulder with its tag
  const bo = group(0, 0, 0, g); const rock = add(new THREE.IcosahedronGeometry(BOULDER.r, 1), mat('#8a8490', 0.95, 0, {flatShading: true}), 0, 0, 0, bo); rock.scale.set(1.1, 0.9, 1);
  const tag = add(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({map: label('HARD WORK\n500 kg', 512, 256, '#fff6e4', '#c8201c', 84, {edge: '#17101a'}), transparent: true}), 0, 0.05, BOULDER.r * 0.95, bo, false); U.tag = tag;
  U.boulder = bo; bo.visible = false;
  // the hologram board for the 2 AM plan
  const hs = screenTex(1024, 1024); U.holo = hs;
  const holo = add(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({map: hs.t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}), -1.35, 2.25, -1.2, g, false); U.holoM = holo;
  U.ped = []; for (let i = 0; i < 2; i++) { const pr = cyl(0.5 - i * 0.12, 0.6 - i * 0.12, 0.08, mat('#2a3a6a', 0.3, 0.6, {emissive: '#3ac8ff', emissiveIntensity: 0.6}), -1.35, 0.04 + i * 0.08, -1.2, g, 30); U.ped.push(pr); }
  const beam = add(new THREE.CylinderGeometry(1.25, 0.45, 1.4, 30, 1, true), new THREE.MeshBasicMaterial({color: '#3ac8ff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}), -1.35, 0.75, -1.2, g, false); U.beam = beam;
  U.promises = [...Array(10)].map((_, i) => { const m = add(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshStandardMaterial({map: label('PROMISE', 256, 160, '#fffaf0', '#2a5bd0', 50, {r: 12, edge: '#17101a'}), side: THREE.DoubleSide, roughness: 0.8}), 0, 0, 0, g); m.visible = false; return m; });
  return g;
}

/* ---------- SET 3: the beach ---------- */
function makeBeach() {
  const g = group(800, 0, 0); const U = g.userData;
  const sand = add(new THREE.PlaneGeometry(40, 30), mat('#ffffff', 0.95, 0, {map: sandT}), 0, 0, 0, g, false); sand.rotation.x = -Math.PI / 2;
  const sea = add(new THREE.PlaneGeometry(120, 60), mat('#ffffff', 0.15, 0.1, {map: seaT}), 0, 0.02, -36, g, false); sea.rotation.x = -Math.PI / 2; U.sea = sea;
  const foam = add(new THREE.PlaneGeometry(120, 0.5), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.8}), 0, 0.03, -6.1, g, false); foam.rotation.x = -Math.PI / 2; U.foam = foam;
  // beach chair (wood frame, striped cloth) and a side table
  const ch = group(0, 0, 0, g); const wm = mat('#c89058', 0.6);
  for (const sz of [-1, 1]) { box(1.6, 0.06, 0.06, wm, 0, 0.32, sz * 0.36, ch); const back = box(0.9, 0.06, 0.06, wm, -0.95, 0.62, sz * 0.36, ch); back.rotation.z = -1.0; box(0.06, 0.32, 0.06, wm, 0.7, 0.16, sz * 0.36, ch); box(0.06, 0.32, 0.06, wm, -0.6, 0.16, sz * 0.36, ch); }
  const stT = canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#2a8ad8'; c.fillRect(i * 32, 0, 32, 256); } });
  const seat = box(1.5, 0.04, 0.7, mat('#ffffff', 0.9, 0, {map: stT}), 0.05, 0.36, 0, ch, 0.01); const bk = box(0.85, 0.04, 0.7, mat('#ffffff', 0.9, 0, {map: stT}), -0.93, 0.66, 0, ch, 0.01); bk.rotation.z = -1.0;
  U.chair = ch;
  const tb = group(0.9, 0, 0.75, g); cyl(0.3, 0.3, 0.04, mat('#ffffff', 0.5), 0, 0.5, 0, tb, 20); cyl(0.03, 0.03, 0.5, chrome, 0, 0.25, 0, tb, 8);
  cyl(0.07, 0.06, 0.2, mat('#ffa030', 0.2, 0, {transparent: true, opacity: 0.85}), 0.05, 0.62, 0, tb, 16); const strw = cyl(0.008, 0.008, 0.22, mat('#ff4a6a', 0.5), 0.08, 0.76, 0, tb, 6); strw.rotation.z = -0.3;
  // umbrella
  const um = group(-0.6, 0, -0.8, g); cyl(0.03, 0.03, 2.4, mat('#f4efe6', 0.5), 0, 1.2, 0, um, 8);
  const can = add(new THREE.ConeGeometry(1.6, 0.6, 12, 1, true), mat('#ffffff', 0.8, 0, {side: THREE.DoubleSide, map: canvasTex(512, 64, (c) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f4efe6' : '#e8402e'; c.fillRect(i * 512 / 12, 0, 512 / 12 + 1, 64); } })}), 0, 2.5, 0, um); um.rotation.z = 0.15;
  // palms
  for (const [x, z, s] of [[-4.2, -3.5, 1.1], [5.5, -4.5, 1.3], [-8, -5, 1.2]]) { const pt = group(x, 0, z, g); pt.scale.setScalar(s); for (let i = 0; i < 7; i++) { const seg = cyl(0.14 - i * 0.01, 0.16 - i * 0.01, 0.5, mat('#9a7048', 0.9), i * 0.07, 0.25 + i * 0.48, 0, pt, 8); seg.rotation.z = -0.08; }
    for (let i = 0; i < 7; i++) { const l = add(new THREE.ConeGeometry(0.28, 2.0, 4), mat('#2e8a3a', 0.8, 0, {flatShading: true}), 0.5, 3.4, 0, pt); l.position.set(0.5 + Math.cos(i / 7 * TAU) * 0.8, 3.3, Math.sin(i / 7 * TAU) * 0.8); l.rotation.set(Math.sin(i / 7 * TAU) * 1.2, 0, -Math.cos(i / 7 * TAU) * 1.2 - 0.2); l.scale.set(1, 1, 0.3); } }
  // the forgotten dumbbell, half in the sand, with a cobweb
  const db = group(3.2, 0, 1.0, g); db.rotation.y = 0.5; cyl(0.03, 0.03, 0.9, chrome, 0, 0.17, 0, db, 10).rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) for (const k of [0, 1]) cyl(0.17 - k * 0.03, 0.17 - k * 0.03, 0.07, iron, sx * (0.3 + k * 0.08), 0.17, 0, db, 24).rotation.z = Math.PI / 2;
  const webT = canvasTex(256, 256, (c) => { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(i / 8 * TAU) * 125, 128 + Math.sin(i / 8 * TAU) * 125); c.stroke(); } for (let r = 20; r < 125; r += 18) { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, rr2 = r * (0.92 + 0.08 * Math.sin(i * 3)); c[i ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * rr2, 128 + Math.sin(a) * rr2); } c.stroke(); } });
  for (const [x, y, z, ry, s] of [[-0.3, 0.3, 0.02, 0.2, 0.5], [0.33, 0.28, -0.03, -0.3, 0.45]]) { const w = add(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({map: webT, transparent: true, depthWrite: false, side: THREE.DoubleSide}), x, y, z, db, false); w.rotation.y = ry; }
  const dust = canvasTex(128, 128, (c) => { for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(200,190,170,${rnd() * 0.6})`; c.fillRect(rnd() * 128, rnd() * 128, 2, 2); } });
  U.dumbbell = db;
  // coins: gold discs that rain onto the brain
  const coinM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 20), mat('#ffc83a', 0.25, 0.9, {emissive: '#ff9a00', emissiveIntensity: 0.35}), 60); coinM.frustumCulled = false; coinM.count = 0; coinM.castShadow = true; g.add(coinM); U.coins = coinM;
  return g;
}
SETS.room = {x: 0, g: makeRoom()}; SETS.stage = {x: 400, g: makeStage()}; SETS.beach = {x: 800, g: makeBeach()};

/* ---------- lights shared by all sets ---------- */
export const hemi = new THREE.HemisphereLight('#a0b0d0', '#3a3a40', 1.0); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffd8b0', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.028;
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 70}); scene.add(sun, sun.target);
export const lamp = new THREE.PointLight('#ffb860', 0, 7, 1.5); lamp.castShadow = false; scene.add(lamp);
export const glowL = new THREE.PointLight('#ff7a2a', 0, 8, 1.4); scene.add(glowL);
export const fill = new THREE.PointLight('#7ad8ff', 0, 4, 1.6); scene.add(fill);
export const spot = new THREE.SpotLight('#fff2d0', 0, 14, 0.45, 0.5, 1.2); scene.add(spot, spot.target);

/* ---------- glowing particles ---------- */
export function particles(p, n, color, size) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), glowMat(color, 1), n); m.frustumCulled = false; m.count = 0; p.add(m); return m; }
const _o = new THREE.Object3D();
export function setInst(m, list) { m.count = list.length; list.forEach(([x, y, z, s, sy, rx = 0, rz = 0], i) => { _o.position.set(x, y, z); _o.scale.set(s, s * (sy ?? 1), s); _o.rotation.set(rx, 0, rz); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; }
