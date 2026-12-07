// Places for the lightning video, built by code. Each place is its own set, far apart on x.
// field: storm road with the lone tree and the parked car. studio: the umbrella. xray: the see-through car. sky: the airliner.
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
export const SKY = {
  // heavy storm at dusk: bruised violet-grey clouds, a thin orange line low on the horizon
  storm: makeSky([[-1, [30, 30, 40]], [0, [214, 130, 92]], [0.04, [120, 104, 128]], [0.2, [70, 74, 104]], [0.6, [40, 44, 70]], [1, [24, 26, 44]]], [34, 36, 54], [120, 118, 150], 1.0, {th: 0.36}),
  night: makeSky([[-1, [8, 10, 20]], [0, [52, 58, 92]], [0.12, [28, 34, 62]], [0.5, [14, 18, 38]], [1, [8, 10, 26]]], [18, 22, 40], [70, 78, 120], 0.95, {th: 0.36}),
  clear: makeSky([[-1, [30, 34, 60]], [0, [255, 170, 110]], [0.06, [236, 142, 120]], [0.2, [96, 104, 170]], [0.55, [34, 60, 140]], [1, [16, 30, 90]]], [70, 70, 120], [250, 170, 150], 0.45, {stars: 120, th: 0.5}),
  sunset: makeSky([[-1, [60, 40, 60]], [-0.1, [170, 90, 80]], [0, [255, 176, 96]], [0.1, [246, 128, 96]], [0.3, [130, 92, 140]], [0.7, [50, 56, 110]], [1, [28, 34, 80]]], [70, 60, 96], [255, 190, 140], 0.75, {th: 0.42, low: -0.3}),
  studio: makeSky([[-1, [170, 178, 196]], [0, [214, 222, 236]], [0.5, [236, 240, 248]], [1, [246, 248, 252]]], [0, 0, 0], [0, 0, 0], 0),
  xray: makeSky([[-1, [6, 8, 16]], [0, [22, 30, 54]], [0.3, [10, 14, 30]], [1, [4, 6, 14]]], [0, 0, 0], [0, 0, 0], 0),
};

/* ---------- soft sprites ---------- */
const radial = (stops) => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 63); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const glowT = radial([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]);
export const glowSprite = (x, y, z, s, p = scene, color = '#ffffff', op = 1) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: op, toneMapped: false})); o.position.set(x, y, z); o.scale.setScalar(s); p.add(o); return o; };
const smokeT = radial([[0, 'rgba(255,255,255,.65)'], [0.5, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']]);
export function smokeSet(p, x, y, z, n = 8, color = '#9a96a0') { const g = group(x, y, z, p); g.userData.puffs = [...Array(n)].map(() => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: smokeT, color, transparent: true, depthWrite: false, opacity: 0})); g.add(o); return o; }); return g; }
export function smokeUpdate(g, t, on = 1, rise = 1.2, size = 0.5) { g.userData.puffs.forEach((o, i) => { const u = ((t * 0.35 + i / g.userData.puffs.length) % 1); o.position.set(Math.sin(u * 5 + i * 2.1) * 0.2 * u + u * 0.3, u * rise, Math.cos(u * 4 + i) * 0.1); o.scale.setScalar(size * (0.4 + u * 1.5)); o.material.opacity = 0.45 * on * Math.sin(u * Math.PI) ** 1.3; }); }
// cloud puffs: lit on top, dark below
const cloudT = canvasTex(256, 256, (x) => { for (let i = 0; i < 26; i++) { const cx = 128 + (rnd() - 0.5) * 120, cy = 140 + (rnd() - 0.5) * 70, r = 30 + rnd() * 46; const g = x.createRadialGradient(cx, cy - r * 0.35, 2, cx, cy, r); g.addColorStop(0, 'rgba(255,250,245,.95)'); g.addColorStop(0.55, 'rgba(200,196,214,.7)'); g.addColorStop(1, 'rgba(120,116,140,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); } });
export const cloudSprite = (p, x, y, z, s, color) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: cloudT, color, transparent: true, depthWrite: false, fog: true})); o.position.set(x, y, z); o.scale.set(s, s * 0.62, 1); p.add(o); return o; };

/* ---------- painted surfaces ---------- */
const asphaltT = canvasTex(512, 512, (c) => { c.fillStyle = '#34343c'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.2)'; c.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2); } for (let i = 0; i < 14; i++) { c.strokeStyle = 'rgba(10,10,14,.35)'; c.lineWidth = 1 + rnd() * 2; c.beginPath(); let x = rnd() * 512, y = rnd() * 512; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } }, [6, 1]);
const grassT = canvasTex(512, 512, (c) => { c.fillStyle = '#3c5a2a'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const g = 60 + rnd() * 70; c.strokeStyle = `rgba(${g * 0.6},${g + 30},${g * 0.35},.55)`; c.lineWidth = 1 + rnd(); const x = rnd() * 512, y = rnd() * 512; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 4, y - 4 - rnd() * 8); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(60,40,24,.25)'; c.beginPath(); c.ellipse(rnd() * 512, rnd() * 512, 10 + rnd() * 30, 6 + rnd() * 14, rnd() * 3, 0, Math.PI * 2); c.fill(); } }, [14, 14]);
const mudT = canvasTex(256, 256, (c) => { c.fillStyle = '#6a5038'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,230,190,.08)' : 'rgba(30,18,10,.2)'; c.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 2); } }, [8, 1]);
const barkT = canvasTex(128, 256, (c) => { c.fillStyle = '#5a4030'; c.fillRect(0, 0, 128, 256); for (let i = 0; i < 70; i++) { c.strokeStyle = rnd() < 0.6 ? 'rgba(30,18,12,.5)' : 'rgba(150,120,90,.3)'; c.lineWidth = 1 + rnd() * 3; const x = rnd() * 128; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + rnd() * 10 - 5, 90, x + rnd() * 10 - 5, 170, x + rnd() * 6 - 3, 256); c.stroke(); } }, [2, 2]);
const gridT = canvasTex(512, 512, (c) => { c.fillStyle = '#0a1020'; c.fillRect(0, 0, 512, 512); c.strokeStyle = 'rgba(90,170,255,.22)'; c.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } }, [12, 12]);
export const steel = mat('#c4cad4', 0.28, 0.95), iron = mat('#4c4654', 0.4, 0.7), rubber = mat('#16161a', 0.75), chrome = mat('#e8ecf2', 0.12, 1.0);
const warmBulb = (e = 1.6) => mat('#ffe0a0', 0.4, 0, {emissive: '#ffb347', emissiveIntensity: e});

const sheenT = canvasTex(256, 256, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(255,255,255,1)'; for (const [x, w] of [[60, 34], [120, 12]]) { c.save(); c.translate(x, 0); c.rotate(0.5); c.fillStyle = 'rgba(200,225,255,1)'; c.fillRect(0, -60, w, 400); c.restore(); } c.globalCompositeOperation = 'multiply'; c.fillStyle = '#c8d0dc'; c.fillRect(0, 0, 256, 256); });
/* ---------- the sedan (our own design): length along x, front at +x, the camera side is +z ---------- */
export const CARC = '#d0402e';
export function sedan(p, x, z, o = {}) {
  const xr = !!o.xray, g = group(x, 0, z, p);
  const paint = xr ? new THREE.MeshStandardMaterial({color: '#6fd8ff', roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.16, depthWrite: false, emissive: '#1a6a9a', emissiveIntensity: 0.6, side: THREE.DoubleSide}) : mat(CARC, 0.22, 0.35, {envMapIntensity: 1.2});
  const glassM = xr ? new THREE.MeshStandardMaterial({color: '#9ae8ff', roughness: 0.1, transparent: true, opacity: 0.08, depthWrite: false}) : mat('#3e5878', 0.03, 0.55, {transparent: true, opacity: 0.55, envMapIntensity: 2.6, depthWrite: false, side: THREE.DoubleSide, map: sheenT});
  const blk = mat('#18181c', 0.6), parts = [];
  const P = (o2) => { parts.push(o2); return o2; };
  // lower body, hood and boot slope, cabin
  P(box(4.3, 0.62, 1.82, paint, 0, 0.66, 0, g, 0.2));
  const hood = P(box(1.3, 0.2, 1.74, paint, 1.45, 0.98, 0, g, 0.1)); hood.rotation.z = -0.08;
  const boot = P(box(0.95, 0.2, 1.74, paint, -1.65, 0.98, 0, g, 0.08)); boot.rotation.z = 0.05;
  // the closed cabin (greenhouse): solid roof, pillars flush with the glass, tinted glass with a sheen on every side
  // profile in x,y: windscreen (1.05,1.0)->(0.45,1.6), roof to (-0.8,1.6), rear window down to (-1.3,1.0)
  const ZW = 0.8;
  const pane = (pts, z, m, parent = g, dx = 0, dz = 0) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x - dx, y) : sh.moveTo(x - dx, y)); const ge = new THREE.ExtrudeGeometry(sh, {depth: 0.02, bevelEnabled: false}); ge.translate(0, 0, -0.01); return add(ge, m, 0, 0, z - dz, parent, false); };
  const slab = (x1, y1, x2, y2, w, d, m, z = 0) => { const len = Math.hypot(x2 - x1, y2 - y1), b = box(w, len, d, m, (x1 + x2) / 2, (y1 + y2) / 2, z, g, Math.min(0.03, w / 2.2)); b.rotation.z = -Math.atan2(x2 - x1, y2 - y1); return b; };
  slab(1.05, 1.0, 0.45, 1.6, 0.025, 1.58, glassM);                  // windscreen
  slab(-1.3, 1.0, -0.8, 1.6, 0.025, 1.58, glassM);                  // rear window
  const rearSide = [[-0.26, 1.04], [-0.26, 1.56], [-0.78, 1.56], [-1.24, 1.04]], frontSide = [[0.99, 1.04], [0.47, 1.56], [-0.14, 1.56], [-0.14, 1.04]];
  pane(rearSide, ZW, glassM); pane(rearSide, -ZW, glassM); pane(frontSide, -ZW, glassM);
  if (xr) pane(frontSide, ZW, glassM);                                // (the near front window rides on the door otherwise)
  P(box(1.42, 0.09, 1.7, paint, -0.17, 1.645, 0, g, 0.04));          // roof panel
  for (const s2 of [-1, 1]) {
    P(slab(1.07, 0.98, 0.45, 1.62, 0.11, 0.1, paint, s2 * ZW));      // A pillars
    P(slab(-1.32, 0.98, -0.8, 1.62, 0.16, 0.1, paint, s2 * ZW));     // C pillars
    P(box(0.13, 0.6, 0.1, paint, -0.2, 1.3, s2 * ZW, g, 0.03));      // B pillars
    P(box(1.32, 0.06, 0.1, paint, -0.17, 1.585, s2 * ZW, g, 0.025)); // rail above the side windows
    box(2.3, 0.035, 0.04, chrome, -0.15, 1.0, s2 * 0.905, g, 0.015, false);   // chrome belt line
  }
  // details: lights, grille, bumpers, mirrors, handles, door seams, antenna
  for (const s of [-1, 1]) {
    box(0.06, 0.14, 0.42, mat('#fff8e0', 0.2, 0, {emissive: '#fff0c0', emissiveIntensity: xr ? 0.2 : 0.9}), 2.15, 0.8, s * 0.6, g, 0.03);
    box(0.06, 0.14, 0.4, mat('#c8201c', 0.3, 0, {emissive: '#a01010', emissiveIntensity: xr ? 0.2 : 0.8}), -2.15, 0.82, s * 0.6, g, 0.03);
    const m = box(0.18, 0.12, 0.14, paint, 0.85, 1.12, s * 0.98, g, 0.04);
    box(0.24, 0.05, 0.05, chrome, 0.2, 0.86, s * 0.915, g, 0.02); box(0.24, 0.05, 0.05, chrome, -0.85, 0.86, s * 0.915, g, 0.02);
  }
  box(0.08, 0.2, 0.9, blk, 2.17, 0.62, 0, g, 0.03); box(0.12, 0.16, 1.84, xr ? paint : blk, 2.12, 0.4, 0, g, 0.06); box(0.12, 0.16, 1.84, xr ? paint : blk, -2.12, 0.42, 0, g, 0.06);
  if (!xr) for (const xx of [0.95, -0.25, -1.3]) box(0.012, 0.5, 0.012, blk, xx, 0.72, 0.915, g, 0.004, false);
  const ant = cyl(0.008, 0.012, 0.5, chrome, -0.7, 1.9, -0.4, g, 6); ant.rotation.z = 0.25; P(ant);
  // wheels: tyre, rim, hub nuts
  const wheels = [];
  for (const [wx, wz] of [[1.35, 0.84], [-1.35, 0.84], [1.35, -0.84], [-1.35, -0.84]]) {
    const w = group(wx, 0.36, wz, g); w.rotation.x = Math.PI / 2;
    const tyre = add(new THREE.TorusGeometry(0.27, 0.11, 12, 28), xr ? mat('#33363c', 0.8, 0, {transparent: true, opacity: 0.55}) : mat('#3a3a42', 0.6), 0, 0, 0, w); tyre.rotation.x = Math.PI / 2;
    cyl(0.19, 0.19, 0.2, xr ? mat('#7a8a9a', 0.3, 0.6, {transparent: true, opacity: 0.4}) : mat('#e8ecf2', 0.45, 0.25), 0, 0, 0, w, 24); if (!xr) cyl(0.07, 0.07, 0.24, mat('#9aa0aa', 0.3, 0.7), 0, 0, 0, w, 12);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; cyl(0.022, 0.022, 0.23, chrome, Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1, w, 6); }
    wheels.push(w);
    if (!xr) { const arch = add(new THREE.TorusGeometry(0.47, 0.035, 6, 16, Math.PI), blk, wx, 0.38, wz > 0 ? 0.92 : -0.92, g); }
  }
  // seats and dashboard (seen through the glass)
  const seatM = mat('#3a3440', 0.8, 0, xr ? {transparent: true, opacity: 0.5} : {});
  for (const sx of [0.15, -0.85]) for (const s of [-1, 1]) { box(0.5, 0.14, 0.5, seatM, sx, 0.8, s * 0.42, g, 0.05); const b = box(0.12, 0.62, 0.5, seatM, sx - 0.28, 1.1, s * 0.42, g, 0.05); b.rotation.z = 0.12; }
  box(0.4, 0.3, 1.6, mat('#26222a', 0.7), 0.95, 1.0, 0, g, 0.06);
  const wheelRing = add(new THREE.TorusGeometry(0.14, 0.02, 6, 16), mat('#1a1a1e', 0.5), 0.62, 1.12, 0.42, g); wheelRing.rotation.y = Math.PI / 2; wheelRing.rotation.x = 0.4;
  // the near front door is its own piece so it can open (hinge at its front edge)
  const door = group(0.95, 0, 0.92, g);
  if (!xr) { box(1.15, 0.6, 0.06, paint, -0.58, 0.68, 0.0, door, 0.03); pane(frontSide, ZW, glassM, door, 0.95, 0.92); box(1.12, 0.05, 0.06, paint, -0.56, 1.58, -0.12, door, 0.02); box(0.24, 0.05, 0.05, chrome, -0.75, 0.86, 0.04, door, 0.02); }
  // xray edges
  if (xr) parts.forEach((m) => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 25), new THREE.LineBasicMaterial({color: '#7fe6ff', transparent: true, opacity: 0.55, toneMapped: false, fog: false})); m.add(e); m.userData.edge = e; });
  // scorch mark on the roof (only shown at the end)
  const scorchT = canvasTex(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 4, 128, 128, 120); gr.addColorStop(0, 'rgba(20,12,8,1)'); gr.addColorStop(0.35, 'rgba(50,26,14,.85)'); gr.addColorStop(0.7, 'rgba(90,50,30,.35)'); gr.addColorStop(1, 'rgba(90,50,30,0)'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(20,12,8,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 128); let a = rnd() * 6.28, r = 0, x = 128, y = 128; while (r < 100) { r += 12; a += (rnd() - 0.5) * 0.8; x = 128 + Math.cos(a) * r; y = 128 + Math.sin(a) * r; c.lineTo(x, y); } c.stroke(); } });
  const scorch = add(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshStandardMaterial({map: scorchT, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2}), -0.2, 1.665, 0.05, g, false); scorch.rotation.x = -Math.PI / 2; scorch.visible = false;
  g.userData = {wheels, door, paint, parts, scorch};
  return g;
}
// where the current runs on the sedan, in car coordinates: roof -> pillars -> sills -> jumps past the tyres -> ground
export const CAR_PATHS = (() => {
  const top = [-0.2, 1.68, 0.05];
  const P = [];
  for (const s of [-1, 1]) {
    P.push([top, [0.4, 1.66, s * 0.78], [1.0, 1.06, s * 0.86], [1.7, 0.9, s * 0.9], [1.62, 0.5, s * 0.93], [1.85, 0.12, s * 1.06], [2.0, 0.0, s * 1.15]]);
    P.push([top, [-0.75, 1.66, s * 0.78], [-1.25, 1.06, s * 0.86], [-1.85, 0.9, s * 0.9], [-1.62, 0.48, s * 0.93], [-1.88, 0.12, s * 1.06], [-2.05, 0.0, s * 1.15]]);
    P.push([top, [-0.2, 1.66, s * 0.8], [-0.2, 1.02, s * 0.88], [0.4, 0.42, s * 0.93], [1.0, 0.5, s * 0.95], [1.12, 0.1, s * 1.1], [1.2, 0.0, s * 1.2]]);
  }
  return P;
})();

/* ---------- the lone tree: tapered trunk, real branches, clumped leaves ---------- */
export function bigTree(p, x, z, s = 1) {
  const g = group(x, 0, z, p); g.scale.setScalar(s);
  const bark = mat('#6a4a34', 0.9, 0, {map: barkT});
  const trunk = cyl(0.32, 0.55, 4.2, bark, 0, 2.1, 0, g, 12);
  // root flare
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + 0.3, r = cyl(0.08, 0.2, 0.9, bark, Math.cos(a) * 0.45, 0.25, Math.sin(a) * 0.45, g, 7); r.rotation.set(Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0); }
  const tips = [];
  for (const [a, tilt, len, y0] of [[0.3, 0.7, 2.6, 3.6], [2.4, 0.75, 2.4, 3.8], [4.2, 0.65, 2.5, 3.5], [1.4, 0.35, 2.2, 4.0], [5.4, 0.5, 2.0, 4.1]]) {
    const b = group(0, y0, 0, g); b.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    cyl(0.1, 0.26, len, bark, 0, len / 2, 0, b, 8); const tip = new THREE.Vector3(0, len, 0); b.updateMatrix(); tips.push(tip.applyMatrix4(b.matrix));
  }
  const leafM = [mat('#2c5a24', 0.85, 0, {flatShading: true}), mat('#3a7030', 0.85, 0, {flatShading: true}), mat('#24481e', 0.85, 0, {flatShading: true}), mat('#4a8236', 0.85, 0, {flatShading: true})];
  const leaves = [];
  tips.forEach((tp, k) => { for (let i = 0; i < 6; i++) { const r = 0.9 + rr(k * 7 + i, 3) * 0.7; const m = add(new THREE.IcosahedronGeometry(r, 1), leafM[(k + i) % 4], tp.x + (rr(k * 7 + i, 4) - 0.5) * 1.8, tp.y + (rr(k * 7 + i, 5) - 0.3) * 1.2, tp.z + (rr(k * 7 + i, 6) - 0.5) * 1.8, g); m.scale.y = 0.75; leaves.push(m); } });
  for (let i = 0; i < 6; i++) { const m = add(new THREE.IcosahedronGeometry(1.3, 1), leafM[i % 4], (rr(i, 8) - 0.5) * 2.2, 6.0 + rr(i, 9) * 0.8, (rr(i, 10) - 0.5) * 2.2, g); m.scale.y = 0.7; leaves.push(m); }
  g.userData = {leaves, trunk, top: new THREE.Vector3(0, 7.0, 0)};
  return g;
}
const smallTree = (p, x, z, s) => { const g = group(x, 0, z, p); g.scale.setScalar(s); cyl(0.12, 0.2, 1.8, mat('#4a3a2a', 0.9), 0, 0.9, 0, g, 6); for (const [dx, dy, r] of [[0, 2.4, 1.0], [-0.5, 2.0, 0.7], [0.55, 2.1, 0.75]]) { const m = add(new THREE.IcosahedronGeometry(r, 1), mat('#2a4a26', 0.9, 0, {flatShading: true}), dx, dy, 0, g); m.scale.y = 0.85; } };
const house = (p, x, z, rot, wall, roofC) => { const g = group(x, 0, z, p); g.rotation.y = rot; box(3.2, 2.4, 2.6, mat(wall, 0.9), 0, 1.2, 0, g, 0.04); const r = add(new THREE.ConeGeometry(2.5, 1.3, 4), mat(roofC, 0.8), 0, 3.05, 0, g); r.rotation.y = Math.PI / 4; r.scale.set(1.0, 1, 0.85);
  for (const sx of [-0.8, 0.8]) { box(0.6, 0.6, 0.06, warmBulb(1.4), sx, 1.4, 1.31, g, 0.02, false); glowSprite(sx, 1.4, 1.45, 1.3, g, '#ffb860', 0.5); } box(0.7, 1.3, 0.06, mat('#5a3420', 0.7), 0, 0.65, 1.31, g, 0.02); return g; };
const pole = (p, x, z) => { cyl(0.07, 0.1, 7, mat('#7a7068', 0.8), x, 3.5, z, p, 8); box(1.4, 0.08, 0.08, mat('#5a5048', 0.8), x, 6.6, z, p, 0.02); for (const sx of [-0.55, 0.55]) cyl(0.035, 0.035, 0.12, mat('#e8e0d0', 0.4), x + sx, 6.7, z, p, 8); };

/* ---------- SET 1: the storm road ---------- */
export const SETS = {};
function makeField() {
  const X = 0, g = group(X, 0, 0); SETS.field = {g, x: X};
  const grass = add(new THREE.PlaneGeometry(260, 260), mat('#4a6a34', 0.75, 0, {map: grassT}), 0, 0, 0, g, false); grass.rotation.x = -Math.PI / 2;
  const road = add(new THREE.PlaneGeometry(120, 6.2), mat('#40404a', 0.22, 0.05, {map: asphaltT, envMapIntensity: 1.3}), 0, 0.012, 1.0, g, false); road.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const sh = add(new THREE.PlaneGeometry(120, 1.2), mat('#6a5038', 0.5, 0, {map: mudT}), 0, 0.008, 1.0 + s * 3.7, g, false); sh.rotation.x = -Math.PI / 2; }
  for (let i = -30; i < 30; i++) { const d = add(new THREE.PlaneGeometry(1.6, 0.14), mat('#e8e2d0', 0.4), i * 3.4, 0.016, 1.0, g, false); d.rotation.x = -Math.PI / 2; }
  // puddles that mirror the sky
  const pud = mat('#202838', 0.03, 0.2, {envMapIntensity: 2.0});
  for (const [px, pz, sx, sz] of [[2.2, 2.6, 1.6, 0.7], [6.8, -0.4, 1.1, 0.5], [-2.0, 0.2, 2.0, 0.8], [-6.0, -1.6, 1.4, 0.6], [9.0, 2.4, 1.6, 0.6], [-9.5, 2.9, 1.2, 0.5]]) { const m = add(new THREE.CircleGeometry(1, 28), pud, px, 0.02, pz, g, false); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); }
  const car = sedan(g, 4.6, 1.3);
  const tree = bigTree(g, -7.0, -3.2, 1.05);
  // the field behind: fence, poles, far trees, a few houses with lit windows, hills
  for (let i = 0; i < 26; i++) { const x = -26 + i * 2.1; cyl(0.05, 0.06, 1.1, mat('#6a5644', 0.9), x, 0.55, -1.4 + (i > 12 && i < 15 ? 99 : 0), g, 6); }
  for (const y of [0.4, 0.85]) { const w = add(new THREE.CylinderGeometry(0.012, 0.012, 54, 4), mat('#3a3a40', 0.6, 0.5), 0, y, -1.4, g, false); w.rotation.z = Math.PI / 2; }
  for (let i = 0; i < 6; i++) pole(g, -24 + i * 10, -6);
  for (let i = 0; i < 18; i++) smallTree(g, -40 + i * 5 + rr(i, 1) * 3, -22 - rr(i, 2) * 14, 1.2 + rr(i, 3) * 1.4);
  house(g, 12, -16, -0.3, '#d8c8a0', '#8a3a2a'); house(g, 19, -24, -0.2, '#c8d0d8', '#5a3a2a'); house(g, -22, -18, 0.3, '#e0b890', '#7a2a2a');
  for (let i = 0; i < 7; i++) { const h = add(new THREE.SphereGeometry(30, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2a3a30', 1), -90 + i * 32, -6, -95 - rr(i, 4) * 30, g, false); h.scale.set(1.2, 0.32 + rr(i, 5) * 0.2, 0.6); }
  // the person-height marker positions
  g.userData = {car, tree};
}
/* ---------- SET 2: the umbrella studio ---------- */
function makeStudio() {
  const X = 400, g = group(X, 0, 0); SETS.studio = {g, x: X};
  const floor = add(new THREE.PlaneGeometry(60, 60), mat('#d8dce6', 0.5), 0, 0, 0, g, false); floor.rotation.x = -Math.PI / 2;
  const back = add(new THREE.CylinderGeometry(14, 14, 20, 48, 1, true, Math.PI * 0.75, Math.PI * 0.5), mat('#e4e8f0', 0.9, 0, {side: THREE.BackSide}), 0, 10, 6, g, false);
  // the umbrella: 8 painted panels, ribs with tips, a shaft and a hooked handle
  const U = group(0, 0, 0, g), R = 1.45, H = 2.55;
  const cols = ['#d83a3a', '#f4efe6'];
  for (let i = 0; i < 8; i++) { const m = add(new THREE.SphereGeometry(R, 6, 10, i * Math.PI / 4, Math.PI / 4, 0, 1.15), mat(cols[i % 2], 0.55, 0, {side: THREE.DoubleSide, flatShading: true}), 0, H - R, 0, U); m.scale.y = 0.55; m.castShadow = true; }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rx = Math.sin(a), rz = Math.cos(a), rimR = R * Math.sin(1.15), rimY = H - R + R * Math.cos(1.15) * 0.55; ball(0.035, mat('#2a2a30', 0.4, 0.5), rx * rimR, rimY - 0.02, rz * rimR, U); }
  const topY = H - 0.45 * R; cyl(0.022, 0.022, topY + 0.37, mat('#2a2a30', 0.35, 0.6), 0, (topY + 0.37) / 2 - 0.25, 0, U, 8);
  ball(0.045, mat('#2a2a30', 0.35, 0.6), 0, topY + 0.12, 0, U);
  const hook = add(new THREE.TorusGeometry(0.1, 0.03, 8, 16, Math.PI), mat('#7a3a1a', 0.5), 0.1, -0.25, 0, U); hook.rotation.z = Math.PI;
  U.position.set(0.0, 0.37, 0);
  // the green dry zone under it
  const dryT = canvasTex(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(110,240,140,.85)'); gr.addColorStop(0.75, 'rgba(80,220,120,.5)'); gr.addColorStop(1, 'rgba(80,220,120,0)'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); });
  const dry = add(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshBasicMaterial({map: dryT, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, fog: false}), 0, 0.02, 0, g, false); dry.rotation.x = -Math.PI / 2;
  // wet patches on the floor outside the umbrella
  const wetT = canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { const gr = c.createRadialGradient(0, 0, 1, 0, 0, 30); const x = rnd() * 256, y = rnd() * 256; c.save(); c.translate(x, y); gr.addColorStop(0, 'rgba(70,120,190,.5)'); gr.addColorStop(1, 'rgba(70,120,190,0)'); c.fillStyle = gr; c.fillRect(-30, -30, 60, 60); c.restore(); } });
  const wet = add(new THREE.RingGeometry(1.6, 7, 48), new THREE.MeshStandardMaterial({map: wetT, transparent: true, depthWrite: false, roughness: 0.1, opacity: 0}), 0, 0.012, 0, g, false); wet.rotation.x = -Math.PI / 2;
  g.userData = {umbrella: U, R, H, rimR: R * Math.sin(1.15), dry, wet, canopyY: (r) => 0.37 + H - R + Math.sqrt(Math.max(0, R * R - r * r)) * 0.55};
}
/* ---------- SET 3: the see-through car ---------- */
function makeXray() {
  const X = 800, g = group(X, 0, 0); SETS.xray = {g, x: X};
  const floor = add(new THREE.PlaneGeometry(80, 80), mat('#0c1222', 0.35, 0.2, {map: gridT, emissive: '#ffffff', emissiveMap: gridT, emissiveIntensity: 0.35}), 0, 0, 0, g, false); floor.rotation.x = -Math.PI / 2;
  const car = sedan(g, 0, 0, {xray: true});
  const ground = glowSprite(0, 0.05, 0, 0.1, g, '#7fe6ff', 0);
  g.userData = {car, ground};
}
/* ---------- SET 4: the stormy sunset sky ---------- */
export function airliner(p) {
  const g = group(0, 0, 0, p), white = mat('#eef3fb', 0.35, 0.1, {envMapIntensity: 0.9}), blue = mat('#2a5bd0', 0.35, 0.2), grey = mat('#b8bcc6', 0.35, 0.6);
  const body = add(new THREE.CapsuleGeometry(0.62, 7.6, 8, 20), white, 0, 0, 0, g); body.rotation.z = Math.PI / 2;
  const nose = add(new THREE.SphereGeometry(0.62, 20, 12), white, 4.4, -0.05, 0, g); nose.scale.set(1.3, 0.92, 1);
  const tailc = add(new THREE.ConeGeometry(0.62, 2.2, 20), white, -5.0, 0.15, 0, g); tailc.rotation.z = Math.PI / 2;
  // livery stripe and window strip with passengers
  const winT = canvasTex(1024, 64, (c) => { c.clearRect(0, 0, 1024, 64); for (let i = 0; i < 38; i++) { const x = 30 + i * 25.5; c.fillStyle = '#ffe2a0'; c.beginPath(); c.roundRect(x, 18, 15, 26, 6); c.fill(); if (i % 3 !== 1) { c.fillStyle = '#fbf8f2'; c.strokeStyle = '#17101a'; c.lineWidth = 2; c.beginPath(); c.arc(x + 7.5, 34, 5.5, 0, 6.28); c.fill(); c.stroke(); } } });
  for (const s of [-1, 1]) {
    const st = add(new THREE.PlaneGeometry(7.6, 0.16), blue, 0, -0.22, s * 0.6, g, false); st.rotation.y = s < 0 ? Math.PI : 0;
    const w = add(new THREE.PlaneGeometry(7.4, 0.46), new THREE.MeshStandardMaterial({map: winT, transparent: true, emissive: '#ffffff', emissiveMap: winT, emissiveIntensity: 0.8, roughness: 0.3}), 0.2, 0.12, s * 0.615, g, false); w.rotation.y = s < 0 ? Math.PI : 0;
  }
  for (const s of [-1, 1]) { const cw = box(0.4, 0.14, 0.3, mat('#1c2840', 0.05, 0.6), 4.85, 0.22, s * 0.32, g, 0.04); cw.rotation.y = s * 0.5; }
  // wings, swept back, with engines
  const wingS = new THREE.Shape(); wingS.moveTo(0, 0); wingS.lineTo(-1.6, 5.2); wingS.lineTo(-2.4, 5.2); wingS.lineTo(-2.2, 0); wingS.lineTo(0, 0);
  for (const s of [-1, 1]) {
    const wg = new THREE.ExtrudeGeometry(wingS, {depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2});
    const wing = add(wg, white, 1.2, -0.35, 0, g); wing.rotation.x = s * Math.PI / 2; if (s < 0) wing.scale.z = -1;
    const winglet = box(0.5, 0.6, 0.06, blue, -0.95, -0.05, s * 5.25, g, 0.02); winglet.rotation.z = -0.4;
    const eng = cyl(0.36, 0.3, 1.3, grey, 0.75, -0.75, s * 1.9, g, 20); eng.rotation.z = Math.PI / 2;
    const inlet = add(new THREE.TorusGeometry(0.34, 0.05, 8, 20), chrome, 1.42, -0.75, s * 1.9, g); inlet.rotation.y = Math.PI / 2;
    const ib = add(new THREE.CircleGeometry(0.32, 20), mat('#22242a', 0.6), 1.4, -0.75, s * 1.9, g, false); ib.rotation.y = Math.PI / 2;
    box(0.5, 0.25, 0.12, grey, 0.5, -0.5, s * 1.9, g, 0.03);
    const hs = new THREE.Shape(); hs.moveTo(0, 0); hs.lineTo(-0.7, 1.7); hs.lineTo(-1.2, 1.7); hs.lineTo(-1.2, 0); hs.lineTo(0, 0);
    const h = add(new THREE.ExtrudeGeometry(hs, {depth: 0.07, bevelEnabled: false}), white, -4.6, 0.35, 0, g); h.rotation.x = s * Math.PI / 2; if (s < 0) h.scale.z = -1;
  }
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(-1.3, 2.2); fin.lineTo(-2.0, 2.2); fin.lineTo(-1.8, 0); fin.lineTo(0, 0);
  const fg = new THREE.ExtrudeGeometry(fin, {depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1}); fg.translate(0, 0, -0.05);
  add(fg, blue, -4.1, 0.45, 0, g);
  const beacon = ball(0.06, mat('#ff3030', 0.3, 0, {emissive: '#ff2020', emissiveIntensity: 2}), 0, 0.66, 0, g); const bg = glowSprite(0, 0.7, 0, 0.6, g, '#ff4040', 0.8);
  const navL = glowSprite(-1.2, -0.3, 5.3, 0.6, g, '#40ff60', 0.9), navR = glowSprite(-1.2, -0.3, -5.3, 0.6, g, '#ff4040', 0.9);
  g.userData = {beacon: bg, nose: new THREE.Vector3(5.2, -0.05, 0), tail: new THREE.Vector3(-6.1, 2.55, 0)};
  return g;
}
// where the current runs on the plane skin (plane coordinates): nose -> along the top and both sides -> fin tip, plus wing tips
export const PLANE_PATHS = [
  [[5.2, -0.05, 0], [4.2, 0.55, 0], [1.0, 0.63, 0], [-2.0, 0.63, 0], [-4.2, 0.55, 0], [-5.4, 1.4, 0], [-6.1, 2.55, 0]],
  [[5.2, -0.05, 0], [4.0, 0.0, 0.6], [1.0, 0.1, 0.63], [-2.5, 0.1, 0.63], [-4.5, 0.3, 0.45], [-5.6, 1.6, 0.06], [-6.1, 2.55, 0]],
  [[5.2, -0.05, 0], [4.0, 0.0, -0.6], [1.0, 0.1, -0.63], [-2.5, 0.1, -0.63], [-4.5, 0.3, -0.45], [-5.6, 1.6, -0.06], [-6.1, 2.55, 0]],
  [[5.2, -0.05, 0], [4.0, -0.4, 0.45], [1.2, -0.45, 0.6], [0.3, -0.35, 2.5], [-0.6, -0.3, 4.4], [-1.2, -0.3, 5.3]],
];
function makeSkySet() {
  const X = 1200, g = group(X, 0, 0); SETS.sky = {g, x: X};
  const plane = airliner(g);
  const clouds = [];
  for (let i = 0; i < 70; i++) { const x = -60 + rr(i, 1) * 160, y = -22 + rr(i, 2) * 40, z = -60 + rr(i, 3) * 50; if (Math.abs(z) < 8 && Math.abs(y) < 6) continue; const s = 14 + rr(i, 4) * 22; clouds.push(cloudSprite(g, x, y, z, s, y > 4 ? '#f4d8d0' : '#b8a8c0')); }
  for (let i = 0; i < 26; i++) clouds.push(cloudSprite(g, -40 + rr(i, 6) * 120, -10 - rr(i, 7) * 8, 6 + rr(i, 8) * 16, 10 + rr(i, 9) * 10, '#9a90b0'));
  g.userData = {plane, clouds};
}
makeField(); makeStudio(); makeXray(); makeSkySet();

/* ---------- lights shared by all sets ---------- */
export const hemi = new THREE.HemisphereLight('#a0b0d0', '#3a3a40', 1.0); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffd8b0', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.028;
Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70}); scene.add(sun, sun.target);
export const flash = new THREE.PointLight('#cfe0ff', 0, 60, 1.4); scene.add(flash);
export const lamps = [...Array(3)].map(() => { const l = new THREE.PointLight('#ffb060', 0, 14, 1.6); scene.add(l); return l; });

/* ---------- lightning: a jagged glowing path that grows from the cloud ---------- */
const rngOf = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function jag(a, b, rand, iters, rough) {
  let pts = [a.clone(), b.clone()], disp = a.distanceTo(b) * rough;
  for (let it = 0; it < iters; it++) { const np = [pts[0]]; for (let i = 1; i < pts.length; i++) { const m = pts[i - 1].clone().lerp(pts[i], 0.5); m.x += (rand() - 0.5) * disp * 2; m.z += (rand() - 0.5) * disp * 2; m.y += (rand() - 0.5) * disp * 0.4; np.push(m, pts[i]); } pts = np; disp *= 0.55; }
  return pts;
}
const tubeOf = (pts, r, m) => { const cp = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) cp.add(new THREE.LineCurve3(pts[i - 1], pts[i])); return new THREE.Mesh(new THREE.TubeGeometry(cp, (pts.length - 1) * 2, r, 6, false), m); };
export function bolt(p, a, b, sd, o = {}) {
  const g = group(0, 0, 0, p), rand = rngOf(sd), r = o.r ?? 0.07;
  const core = new THREE.MeshBasicMaterial({color: '#f6f9ff', transparent: true, toneMapped: false, fog: false}), halo = glowMat(o.color ?? '#7fa8ff', 0.3), halo2 = glowMat(o.color ?? '#7fa8ff', 0.12);
  const pts = jag(a, b, rand, o.iters ?? 7, o.rough ?? 0.1), parts = [];
  const mk = (ps, k) => { for (const [rad, m] of [[r * k, core], [r * k * 3.5, halo], [r * k * 9, halo2]]) { const t = tubeOf(ps, rad, m); g.add(t); parts.push(t); } };
  mk(pts, 1);
  for (let i = 0; i < (o.branches ?? 5); i++) { const k = Math.floor(pts.length * (0.12 + rand() * 0.55)), s0 = pts[k], len = a.distanceTo(b) * (0.12 + rand() * 0.22), dir = new THREE.Vector3((rand() - 0.5) * 1.6, -0.7 - rand() * 0.6, (rand() - 0.5) * 1.2).normalize(); mk(jag(s0, s0.clone().addScaledVector(dir, len), rand, 5, 0.16), 0.45); }
  const glows = [glowSprite(b.x, b.y + 0.2, b.z, o.impact ?? 3, g, '#bcd4ff', 0), glowSprite(a.x, a.y, a.z, (o.impact ?? 3) * 4, g, '#9ab8ff', 0)];
  g.visible = false;
  // u: 0..1 growth of the leader; k: brightness 0..1
  g.userData.set = (u, k) => { g.visible = k > 0.01; parts.forEach((t) => { const n = t.geometry.index.count; t.geometry.setDrawRange(0, Math.ceil(n * u / 6) * 6); }); core.opacity = Math.min(1, k * 1.2); halo.opacity = 0.32 * k; halo2.opacity = 0.14 * k; glows[0].material.opacity = u > 0.98 ? k : 0; glows[1].material.opacity = 0.5 * k; };
  g.userData.end = b; g.userData.pts = pts;
  return g;
}
// brightness of a strike at time t that hits at t0: fast leader, a bright return stroke, two flickers, then gone
export function strike(t, t0) { const d = t - t0; if (d < -0.12 || d > 0.75) return {u: 0, k: 0}; if (d < 0) return {u: (d + 0.12) / 0.12, k: 0.55}; const fl = d < 0.12 ? 1 : d < 0.2 ? 0.35 : d < 0.3 ? 0.95 : d < 0.38 ? 0.3 : d < 0.48 ? 0.75 : Math.max(0, 0.6 * (1 - (d - 0.48) / 0.27)); return {u: 1, k: fl}; }

/* ---------- glowing particles: sparks and current ---------- */
export function particles(p, n, color, size) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), glowMat(color, 1), n); m.frustumCulled = false; m.count = 0; p.add(m); return m; }
const _o = new THREE.Object3D();
export function setInst(m, list) { m.count = list.length; list.forEach(([x, y, z, s, sy], i) => { _o.position.set(x, y, z); _o.scale.set(s, s * (sy ?? 1), s); _o.rotation.set(0, 0, 0); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; }
// a point at fraction u along a polyline
export function along(pts, u) { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); L.push(d); tot += d; } let r = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const f = clamp(r / L[i]); return [0, 1, 2].map((k) => lerp(pts[i][k], pts[i + 1][k], f)); } r -= L[i]; } return pts[pts.length - 1]; }
export function pathTubes(p, paths, color, r = 0.035) { const m = glowMat(color, 0); const ms = paths.map((ps) => { const t = tubeOf(ps.map((q) => new THREE.Vector3(...q)), r, m); p.add(t); return t; }); return {m, ms}; }

/* ---------- rain: thin streaks in a box that follows the camera target ---------- */
export const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.55, 0.012), new THREE.MeshBasicMaterial({color: '#c8d8f0', transparent: true, opacity: 0.32, depthWrite: false, fog: true}), 2600);
rain.frustumCulled = false; scene.add(rain);
export function rainUpdate(t, cx, cz, on, slant = 0.12) {
  rain.visible = on > 0; if (!on) return; rain.material.opacity = 0.32 * on;
  for (let i = 0; i < rain.count; i++) { const x = cx + (rr(i, 1) - 0.5) * 30, z = cz + (rr(i, 2) - 0.5) * 30, h = 14, y = h - ((t * 11 + rr(i, 3) * h) % h); _o.position.set(x + y * slant, y, z); _o.rotation.set(0, 0, slant); _o.scale.set(1, 0.7 + rr(i, 4) * 0.6, 1); _o.updateMatrix(); rain.setMatrixAt(i, _o.matrix); }
  rain.instanceMatrix.needsUpdate = true;
}
// splashes: tiny soft droplets jumping off the ground, each at its own moment
export const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({color: '#dbe6f6', transparent: true, opacity: 0.6, depthWrite: false}), 900);
splash.frustumCulled = false; scene.add(splash);
export function splashUpdate(t, cx, cz, on, w = 10, y0 = 0.03) {
  splash.visible = on > 0; if (!on) return; let k = 0;
  for (let i = 0; i < 300; i++) { const per = 0.5 + rr(i, 5) * 0.4, ph = ((t + rr(i, 6) * per) % per) / per; if (ph > 0.35) continue; const u = ph / 0.35, x = cx + (rr(i, 7) - 0.5) * w, z = cz + (rr(i, 8) - 0.5) * w * 0.8;
    for (let j = 0; j < 3; j++) { const a = rr(i, 9 + j) * 6.28, s = 0.08 + rr(i, 12 + j) * 0.08; _o.position.set(x + Math.cos(a) * s * u, y0 + Math.sin(u * Math.PI) * (0.05 + rr(i, 15 + j) * 0.06), z + Math.sin(a) * s * u); _o.scale.setScalar(1 - u * 0.6); _o.updateMatrix(); splash.setMatrixAt(k++, _o.matrix); } }
  splash.count = k; splash.instanceMatrix.needsUpdate = true;
}
