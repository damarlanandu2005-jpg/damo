// Places for the bus window-seat video, built by code. Each place is its own set, far apart on x.
// bus: inside an RTC-style bus seen from the front (Suresh by the right window, scenery passing). road: the bus outside, the speed breaker.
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
const floorT = canvasTex(256, 256, (c) => { c.fillStyle = '#5a5e66'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(30,30,36,.5)'; c.lineWidth = 3; for (let i = 0; i < 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); } for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},.06)`; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [4, 2]);
const seatT = canvasTex(256, 256, (c) => { c.fillStyle = '#2a4a9a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2200; i++) { c.fillStyle = ['#e8b83a', '#c8362c', '#3a6ad0', '#1a2a5a'][i % 4]; c.globalAlpha = 0.35; c.fillRect(rnd() * 256, rnd() * 256, 3, 3); } c.globalAlpha = 1; });
export const roadT = canvasTex(512, 256, (c) => { c.fillStyle = '#4a4a52'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},.08)`; c.fillRect(rnd() * 512, rnd() * 256, 2, 2); } c.fillStyle = '#f4efe6'; for (let i = 0; i < 4; i++) c.fillRect(i * 128 + 20, 124, 70, 8); }, [12, 1]);
const grassT = canvasTex(256, 256, (c) => { c.fillStyle = '#7ab04a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(60,110,30,.35)' : 'rgba(180,210,110,.3)'; c.fillRect(rnd() * 256, rnd() * 256, 2, 3); } }, [30, 30]);
const breakerT = canvasTex(64, 512, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#17101a' : '#ffd23a'; c.fillRect(0, i * 32, 64, 32); } });
export const chrome = mat('#e8ecf2', 0.2, 1.0);
const TAU2 = Math.PI * 2;

/* ---------- the roadside: trees, poles, houses, hills; laid out once, moved along x every frame ---------- */
export const SCENERY_LEN = 120;
function scenery(p, side, o = {}) {   // side = -1: beyond z<0, +1: beyond z>0
  const g = group(0, 0, 0, p); const items = [];
  const trunkM = mat('#7a5034', 0.9), leafMs = ['#3a8a3a', '#4aa04a', '#2e7a44'].map((c) => mat(c, 0.85, 0, {flatShading: true}));
  const houseCols = ['#f0c87a', '#e88a6a', '#9ac8e8', '#f4efe6', '#c8a0d8'];
  for (let i = 0; i < 26; i++) {
    const x = (i / 26) * SCENERY_LEN + rnd() * 3, z = side * (o.near ?? 3.2) + side * rnd() * 4.5, kind = rnd();
    const it = group(x, 0, z, g);
    if (kind < 0.5) { const s = 0.8 + rnd() * 0.6; cyl(0.12 * s, 0.16 * s, 1.6 * s, trunkM, 0, 0.8 * s, 0, it, 8); for (let k = 0; k < 3; k++) ball(0.7 * s - k * 0.1, leafMs[(i + k) % 3], (rnd() - 0.5) * 0.5, 1.8 * s + k * 0.45, (rnd() - 0.5) * 0.5, it); }
    else if (kind < 0.75) { const w = 2 + rnd() * 2, h = 1.6 + rnd() * 2; box(w, h, 2, mat(houseCols[i % 5], 0.8), 0, h / 2, side * 1.2, it, 0.05); box(w + 0.2, 0.15, 2.2, mat('#8a4a3a', 0.7), 0, h + 0.07, side * 1.2, it, 0.03);
      for (let k = 0; k < Math.floor(w / 0.8); k++) box(0.4, 0.45, 0.05, mat('#3a5a8a', 0.3), -w / 2 + 0.5 + k * 0.8, h * 0.6, side * 0.18, it, 0.01); }
    else { cyl(0.06, 0.08, 5, mat('#b8b4ac', 0.8), 0, 2.5, 0, it, 8); box(1.0, 0.08, 0.08, mat('#8a8680', 0.8), 0, 4.7, 0, it); }
    items.push(it);
  }
  // far hills
  for (let i = 0; i < 8; i++) { const h = add(new THREE.SphereGeometry(10 + rnd() * 6, 16, 10), mat('#6a9a5a', 1, 0, {flatShading: true}), i * 15, -6, side * (28 + rnd() * 8), g, false); h.scale.y = 0.6; items.push(h); }
  g.userData.items = items.map((m) => [m, m.position.x]); return g;
}
export function moveScenery(g, dist) { for (const [m, x0] of g.userData.items) { let x = ((x0 - dist) % SCENERY_LEN + SCENERY_LEN) % SCENERY_LEN - SCENERY_LEN / 2; m.position.x = x; } }

/* ---------- SET 1: inside the bus. Forward is +x. Width z -1.25..1.25. Window side for Suresh is z<0. ---------- */
export const SETS = {};
export const BUS = {W: 1.25, floor: 0, seat: 0.34, row: 1.15, sx: 0, wz: -0.95, az: -0.5};   // Suresh's row at x=0: window seat z=-0.95, aisle seat z=-0.5
function makeBus() {
  const g = group(0, 0, 0); const U = g.userData; const body = group(0, 0, 0, g); U.body = body;
  const W = BUS.W, L0 = -9, L1 = 6.6, Lc = (L0 + L1) / 2, Ll = L1 - L0;
  const fl = add(new THREE.PlaneGeometry(Ll, 2 * W), mat('#ffffff', 0.7, 0, {map: floorT}), Lc, 0, 0, body, false); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
  const wallM = mat('#e8e4da', 0.7), panelM = mat('#c8402e', 0.6), ceilM = mat('#f4f2ec', 0.8);
  const ce = add(new THREE.PlaneGeometry(Ll, 2 * W), ceilM, Lc, 2.35, 0, body, false); ce.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const lt = add(new THREE.PlaneGeometry(1.6, 0.18), new THREE.MeshBasicMaterial({color: '#fffbe8', toneMapped: false}), L0 + 1.5 + i * 3.1, 2.34, 0, body, false); lt.rotation.x = Math.PI / 2; }
  // the two side walls: red lower panel, window band with pillars, cream upper panel
  for (const sd of [-1, 1]) {
    const wg = group(0, 0, sd * W, body); if (sd > 0) U.farWall = wg;
    add(new THREE.BoxGeometry(Ll, 0.95, 0.06), panelM, Lc, 0.475, 0, wg); add(new THREE.BoxGeometry(Ll, 0.08, 0.14), mat('#b8b4ac', 0.3, 0.8), Lc, 0.97, -sd * 0.03, wg);
    add(new THREE.BoxGeometry(Ll, 0.5, 0.06), wallM, Lc, 2.1, 0, wg); add(new THREE.BoxGeometry(Ll, 0.05, 0.1), mat('#5a5a62', 0.5), Lc, 1.86, 0, wg);
    for (let x = L0; x <= L1 + 0.01; x += 1.15) add(new THREE.BoxGeometry(0.12, 0.9, 0.1), wallM, x + 0.58, 1.4, 0, wg);
    const glass = add(new THREE.PlaneGeometry(Ll, 0.88), new THREE.MeshStandardMaterial({color: '#cfe8f8', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, depthWrite: false}), Lc, 1.41, sd * 0.02, wg, false); glass.rotation.y = sd > 0 ? Math.PI : 0;
    // overhead grab rod and hanging straps
    const rz = sd < 0 ? -0.3 : 0.42; cyl(0.018, 0.018, Ll, chrome, Lc, 2.05, rz, body, 8).rotation.z = Math.PI / 2;
    for (let x = L0 + 0.5; x < L1; x += 0.7) { const st = group(x, 2.05, rz, body); U.straps = U.straps || []; U.straps.push(st); add(new THREE.BoxGeometry(0.03, 0.22, 0.02), mat('#3a3a42', 0.6), 0, -0.12, 0, st); add(new THREE.TorusGeometry(0.055, 0.012, 6, 16), mat('#f4efe6', 0.4), 0, -0.28, 0, st); }
  }
  // the front: windscreen area, driver cabin hint, a route board and the door well (far in the back of shots)
  const front = group(L1, 0, 0, body); add(new THREE.BoxGeometry(0.06, 2.35, 2 * W), wallM, 0.03, 1.175, 0, front); U.front = front;
  const back = group(L0, 0, 0, body); add(new THREE.BoxGeometry(0.06, 2.35, 2 * W), wallM, -0.03, 1.175, 0, back);
  add(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshBasicMaterial({color: '#d8eef8', toneMapped: false}), 0.03, 1.6, 0, back, false).rotation.y = Math.PI / 2;
  const sign = add(new THREE.PlaneGeometry(1.2, 0.26), new THREE.MeshBasicMaterial({map: label('NO SMOKING', 512, 112, '#f4efe6', '#c8201c', 54, {r: 8}), toneMapped: false}), 0.03, 2.1, 0.5, back, false); sign.rotation.y = Math.PI / 2;
  // seat rows (two-seat benches on both sides), only behind Suresh's row so nothing blocks the camera in front
  const seatM = mat('#ffffff', 0.85, 0, {map: seatT}), frameM = mat('#9aa0aa', 0.35, 0.7), coverM = mat('#f4efe6', 0.9);
  const bench = (x, zc) => { const b = group(x, 0, zc, body); box(0.5, 0.12, 0.88, seatM, 0, BUS.seat - 0.03, 0, b, 0.04); const bk = box(0.1, 0.62, 0.88, seatM, -0.24, BUS.seat + 0.33, 0, b, 0.04); bk.rotation.z = 0.12;
    box(0.06, 0.16, 0.86, coverM, -0.29, BUS.seat + 0.6, 0, b, 0.02); cyl(0.02, 0.02, 0.9, frameM, -0.33, BUS.seat + 0.7, 0, b, 8).rotation.x = Math.PI / 2; box(0.04, BUS.seat - 0.1, 0.04, frameM, 0.05, (BUS.seat - 0.1) / 2, 0.3, b, 0.01); box(0.04, BUS.seat - 0.1, 0.04, frameM, 0.05, (BUS.seat - 0.1) / 2, -0.3, b, 0.01); return b; };
  U.rows = []; for (let k = 0; k < 8; k++) { const x = -k * BUS.row; U.rows.push([bench(x, -0.72, 'L'), bench(x, 0.8, 'R'), x]); }
  // outside: road under the bus level, scenery on both sides
  const out = group(0, -0.9, 0, g); U.out = out;
  const road = add(new THREE.PlaneGeometry(400, 9), mat('#ffffff', 0.9, 0, {map: roadT}), 0, 0, 0, out, false); road.rotation.x = -Math.PI / 2;
  const grass = add(new THREE.PlaneGeometry(400, 200), mat('#ffffff', 1, 0, {map: grassT}), 0, -0.02, 0, out, false); grass.rotation.x = -Math.PI / 2;
  U.sceneL = scenery(out, -1); U.sceneR = scenery(out, 1);
  // the highway sign that tells him the truth (passes his window in scene 6)
  const sg = group(0, 0, -5.5, out); cyl(0.07, 0.07, 3.0, mat('#9aa0aa', 0.5, 0.6), -1.3, 1.5, 0, sg, 8); cyl(0.07, 0.07, 3.0, mat('#9aa0aa', 0.5, 0.6), 1.3, 1.5, 0, sg, 8);
  const signT = canvasTex(1024, 512, () => {}); U.signT = signT;
  add(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({map: signT, toneMapped: false, side: THREE.DoubleSide}), 0, 2.6, 0.05, sg, false); U.sign = sg; sg.scale.setScalar(0.8); sg.visible = false;
  return g;
}
export function drawSign(t) { const c = t.image.getContext('2d'), w = t.image.width, h = t.image.height; c.fillStyle = '#1e7a46'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 18; c.strokeRect(20, 20, w - 40, h - 40);
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 110px BT2, sans-serif'; c.fillText('YOUR STOP', w / 2 + 85, 170); c.font = '700 120px BT2, sans-serif'; c.fillText('20 KM BACK', w / 2 + 85, 340);
  c.beginPath(); c.moveTo(70, 256); c.lineTo(180, 150); c.lineTo(180, 210); c.lineTo(250, 210); c.lineTo(250, 300); c.lineTo(180, 300); c.lineTo(180, 360); c.closePath(); c.fill(); t.needsUpdate = true; }

/* ---------- SET 2: the road outside, the bus, the speed breaker ---------- */
export const BREAKER_X = 0;
function makeRoad() {
  const g = group(400, 0, 0); const U = g.userData;
  const road = add(new THREE.PlaneGeometry(400, 8), mat('#ffffff', 0.9, 0, {map: roadT}), 0, 0.01, 0, g, false); road.rotation.x = -Math.PI / 2; road.receiveShadow = true;
  const grass = add(new THREE.PlaneGeometry(400, 200), mat('#ffffff', 1, 0, {map: grassT}), 0, 0, 0, g, false); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true;
  U.sceneL = scenery(g, -1, {near: 5.5}); U.sceneR = scenery(g, 1, {near: 6});
  // the speed breaker: a striped hump across the road
  const hump = add(new THREE.CylinderGeometry(0.5, 0.5, 8, 24, 1, false, 0, Math.PI), mat('#ffffff', 0.6, 0, {map: breakerT}), BREAKER_X, -0.32, 0, g); hump.rotation.order = 'ZXY'; hump.rotation.x = Math.PI / 2; hump.rotation.z = Math.PI / 2; U.hump = hump;
  // the bus: red lower body, cream window band, roof, wheels; our own livery
  const bus = group(0, 0, 0, g); U.bus = bus; const BL = 10, BW = 2.5;
  const red = mat('#c8342c', 0.45, 0.1), cream = mat('#f4ecd8', 0.5);
  box(BL, 1.0, BW, red, 0, 0.95, 0, bus, 0.15); box(BL, 0.9, BW, mat('#2a3440', 0.15, 0.3), 0, 1.9, 0, bus, 0.1); box(BL, 0.45, BW, cream, 0, 2.55, 0, bus, 0.2);
  box(BL - 0.2, 0.06, BW + 0.02, cream, 0, 1.42, 0, bus, 0.02);
  for (let k = 0; k < 9; k++) box(0.12, 0.9, BW + 0.04, cream, -BL / 2 + 0.6 + k * 1.1, 1.9, 0, bus, 0.02);
  box(0.06, 0.9, 1.6, mat('#2a3440', 0.1, 0.4), BL / 2 + 0.01, 1.9, 0, bus, 0.02);
  add(new THREE.PlaneGeometry(2.4, 0.4), new THREE.MeshBasicMaterial({map: label('EXPRESS', 512, 96, '#f4ecd8', '#c8201c', 70, {r: 6}), toneMapped: false}), 0, 1.0, BW / 2 + 0.01, bus, false);
  add(new THREE.PlaneGeometry(1.3, 0.3), new THREE.MeshBasicMaterial({map: label('HYD - VJA', 384, 96, '#17101a', '#ffb830', 60, {r: 6}), toneMapped: false}), BL / 2 + 0.05, 2.55, 0, bus, false).rotation.y = Math.PI / 2;
  // faces in the windows (passengers), drawn small
  const paxT = canvasTex(1024, 128, (c) => { for (let i = 0; i < 18; i++) { const x = 30 + i * 56 + rnd() * 10, y = 70 + rnd() * 12; c.fillStyle = '#fdfaf6'; c.beginPath(); c.arc(x, y, 20, 0, TAU2); c.fill(); c.fillStyle = '#1c1418'; c.beginPath(); c.arc(x, y - 6, 20, Math.PI, TAU2); c.fill(); } });
  add(new THREE.PlaneGeometry(BL - 0.6, 0.75), new THREE.MeshBasicMaterial({map: paxT, transparent: true}), 0, 1.88, BW / 2 + 0.005, bus, false);
  U.wheels = [];
  for (const wx of [-3.3, 3.3]) for (const sd of [-1, 1]) { const wg = group(wx, 0.5, sd * (BW / 2 - 0.15), bus); const tyre = add(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 24), mat('#1c1c22', 0.8), 0, 0, 0, wg); tyre.rotation.x = Math.PI / 2; const hub = add(new THREE.CylinderGeometry(0.25, 0.25, 0.37, 12), chrome, 0, 0, 0, wg); hub.rotation.x = Math.PI / 2; U.wheels.push(wg); }
  return g;
}
SETS.bus = {x: 0, g: makeBus()}; SETS.road = {x: 400, g: makeRoad()};
/* ---------- lights shared by all sets ---------- */
export const hemi = new THREE.HemisphereLight('#a0b0d0', '#3a3a40', 1.0); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffd8b0', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.028;
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 70}); scene.add(sun, sun.target);



export const spot = new THREE.SpotLight('#fff2d0', 0, 14, 0.45, 0.5, 1.2); scene.add(spot, spot.target);

/* ---------- glowing particles ---------- */
export function particles(p, n, color, size) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), glowMat(color, 1), n); m.frustumCulled = false; m.count = 0; p.add(m); return m; }
const _o = new THREE.Object3D();
export function setInst(m, list) { m.count = list.length; list.forEach(([x, y, z, s, sy, rx = 0, rz = 0], i) => { _o.position.set(x, y, z); _o.scale.set(s, s * (sy ?? 1), s); _o.rotation.set(rx, 0, rz); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; }
