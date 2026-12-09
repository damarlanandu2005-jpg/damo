// Places, horses and the chariot for the epic motion test, all built by code (our own designs).
// forest: a forest ashram path at x 0 (hut, trees, the target tree). field: the Kurukshetra plain at x 400.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import teUrl from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-telugu-700-normal.woff2';
import laUrl from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-latin-700-normal.woff2';
export {THREE};
let seed = 91; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y, o = 5) => { let s = 0, a = 0.5; for (let k = 0; k < o; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };
const TAU = Math.PI * 2;
export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#e8dcc0', 0.012);

/* ---------- helpers ---------- */
export const mat = (color, rough = 0.85, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
export const add = (g, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
export const box = (w, h, d, m, x, y, z, p = scene, r = 0.02) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p);
export const cyl = (r1, r2, h, m, x, y, z, p = scene, s = 16) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
export const ball = (r, m, x, y, z, p = scene, d = 1) => add(new THREE.IcosahedronGeometry(r, d), m, x, y, z, p);
export const cap = (r, len, m, p) => { const o = add(new THREE.CapsuleGeometry(r, len, 4, 10), m, 0, -len / 2, 0, p); return o; };
export const group = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
// a thin rod between two points
export function rod(a, b, r, m, p = scene) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const o = add(new THREE.CylinderGeometry(r, r, L, 8), m, 0, 0, 0, p); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o; }

/* ---------- the font ---------- */
export const fontReady = Promise.all([
  new FontFace('BT2', `url(${teUrl})`, {weight: '700', unicodeRange: 'U+0951-0952,U+0964-0965,U+0C00-0C7F,U+1CDA,U+1CF2,U+200C-200D,U+25CC'}).load(),
  new FontFace('BT2', `url(${laUrl})`, {weight: '700', unicodeRange: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}).load(),
]).then((fs) => fs.forEach((f) => document.fonts.add(f)));

/* ---------- painted sky ---------- */
function makeSky(stops, cover) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w) * TAU; let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (y > 0.015) { const dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az), s = 1 / (Math.abs(y) + 0.16);
        const d = fbm(dx * s * 1.4 + 3.1, dz * s * 2.6 + 7.7), cv = clamp((d - 0.5) * 3.2) * clamp((y - 0.015) * 14) * cover;
        const lit = clamp((fbm(dx * s * 1.4 + 2.96, dz * s * 2.6 + 7.56) - d) * 7 + 0.5); col = col.map((v, n) => lerp(v, lerp([225, 215, 205][n], 255, lit), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const SKY = {
  morning: makeSky([[-1, [120, 110, 90]], [0, [250, 236, 214]], [0.15, [190, 214, 236]], [1, [96, 150, 214]]], 0.6),
  battle: makeSky([[-1, [120, 100, 80]], [0, [250, 214, 160]], [0.12, [236, 200, 150]], [0.4, [170, 170, 190]], [1, [110, 120, 160]]], 0.75),
};
const radial = (stops) => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 63); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const dustT = radial([[0, 'rgba(255,255,255,.7)'], [0.5, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']]);

/* ---------- painted ground ---------- */
const grassT = canvasTex(256, 256, (c) => { c.fillStyle = '#86a850'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(60,100,30,.35)' : 'rgba(200,220,120,.3)'; c.fillRect(rnd() * 256, rnd() * 256, 2, 3); } }, [140, 140]);
const pathT = canvasTex(256, 256, (c) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,240,210' : '90,60,30'},.12)`; c.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }, [30, 1]);
const dirtT = canvasTex(512, 512, (c) => { c.fillStyle = '#c8a470'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = rnd() * 512, y = rnd() * 512, r = 20 + rnd() * 60, g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, rnd() < 0.5 ? 'rgba(150,110,60,.35)' : 'rgba(240,215,170,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,240,210' : '80,50,20'},.13)`; c.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  c.strokeStyle = 'rgba(110,80,40,.3)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { c.beginPath(); const y = rnd() * 512; c.moveTo(0, y); c.bezierCurveTo(170, y + 10, 340, y - 10, 512, y); c.stroke(); } }, [60, 30]);
const thatchT = canvasTex(256, 256, (c) => { c.fillStyle = '#c89a50'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { c.strokeStyle = `rgba(${rnd() < 0.5 ? '120,80,30' : '240,210,140'},.5)`; c.lineWidth = 2; const x = rnd() * 256, y = rnd() * 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd() * 6 - 3, y + 30); c.stroke(); } });
const mudT = canvasTex(256, 256, (c) => { c.fillStyle = '#d8b884'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,240,210' : '110,70,30'},.1)`; c.fillRect(rnd() * 256, rnd() * 256, 3, 2); } c.fillStyle = '#b8402c'; for (let x = 0; x < 256; x += 32) { c.beginPath(); c.moveTo(x, 200); c.lineTo(x + 16, 180); c.lineTo(x + 32, 200); c.fill(); } });

export const SETS = {};
const leafCols = ['#5a8a34', '#6a9a3c', '#4a7a2c', '#7aa848'];
export function tree(p, x, z, s = 1, k = 0) {
  const g = group(x, 0, z, p); g.scale.setScalar(s);
  cyl(0.12, 0.2, 2.2, mat('#7a5232', 0.95), 0, 1.1, 0, g);
  rod([0, 1.5, 0], [0.6, 2.3, 0.1], 0.06, mat('#7a5232', 0.95), g); rod([0, 1.7, 0], [-0.5, 2.4, -0.1], 0.05, mat('#7a5232', 0.95), g);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + k, r = i === 0 ? 0 : 0.7; const b = ball(0.75 + rnd() * 0.3, mat(leafCols[(i + k * 3) % 4], 0.9, 0, {flatShading: true}), Math.cos(a) * r, 2.9 + (i ? rnd() * 0.5 - 0.1 : 0.5), Math.sin(a) * r * 0.7, g); b.scale.y = 0.8; }
  return g;
}
/* ================= the forest ashram path (Ramayana test) ================= */
{
  const g = group(0, 0, 0); SETS.forest = {g, x: 0, sky: 'morning'};
  const gr = add(new THREE.PlaneGeometry(300, 300), mat('#ffffff', 1, 0, {map: grassT}), 0, 0, 0, g, false); gr.rotation.x = -Math.PI / 2;
  const pa = add(new THREE.PlaneGeometry(80, 1.8), mat('#ffffff', 1, 0, {map: pathT}), 0, 0.005, 0.2, g, false); pa.rotation.x = -Math.PI / 2;
  // the hut on the left
  const h = group(-4.2, 0, -2.2, g); cyl(1.3, 1.35, 1.6, mat('#ffffff', 0.95, 0, {map: mudT}), 0, 0.8, 0, h, 24); const roof = cyl(0.02, 1.9, 1.5, mat('#ffffff', 0.95, 0, {map: thatchT}), 0, 2.3, 0, h, 24);
  box(0.6, 1.1, 0.1, mat('#5a3a22'), 0.3, 0.55, 1.3, h); cyl(0.05, 0.05, 1.6, mat('#7a5232'), 1.6, 0.8, 1.0, h); cyl(0.05, 0.05, 1.6, mat('#7a5232'), 1.6, 0.8, -0.6, h);
  // trees near and far, bushes, stones
  const T = [[-6.5, -4, 1.1], [-2.0, -5.5, 1.0], [1.5, -7, 1.2], [-0.5, -3.6, 0.8], [6.5, -6, 1.3], [9, -9, 1.4], [-9, -8, 1.3], [12, -12, 1.5], [-13, -14, 1.6], [3.5, -12, 1.4], [-5, -12, 1.4], [15, -6, 1.2], [-6, 4.5, 1.2]];
  T.forEach(([x, z, s], i) => tree(g, x, z, s, i));
  SETS.forest.target = tree(g, 5.2, -0.9, 1.15, 2);            // the target tree beside the path
  for (let i = 0; i < 24; i++) { const x = -12 + rnd() * 26, z = -1.6 - rnd() * 6; ball(0.25 + rnd() * 0.35, mat(leafCols[i % 4], 0.9, 0, {flatShading: true}), x, 0.15, z, g).scale.y = 0.6; }
  for (let i = 0; i < 18; i++) { const x = -10 + rnd() * 22, z = 1.2 + rnd() * 3; ball(0.06 + rnd() * 0.1, mat('#9a8e80', 0.9, 0, {flatShading: true}), x, 0.03, z, g, 0); }
  for (let i = 0; i < 4; i++) { const m = ball(14 + i * 3, mat(['#7aa060', '#8aac70', '#9ab480', '#a8bc90'][i], 1, 0, {flatShading: true}), -30 + i * 22, -6, -50 - i * 12, g); m.scale.y = 0.45; }
  // a small tulasi stand at the hut
  box(0.5, 0.6, 0.5, mat('#e8d8b8'), -2.6, 0.3, -1.2, g, 0.04); ball(0.28, mat('#3a7a2c', 0.9, 0, {flatShading: true}), -2.6, 0.82, -1.2, g);
}
/* ================= the Kurukshetra plain (Mahabharata test) ================= */
{
  const g = group(400, 0, 0); SETS.field = {g, x: 400, sky: 'battle'};
  const gr = add(new THREE.PlaneGeometry(600, 300), mat('#ffffff', 1, 0, {map: dirtT}), 0, 0, 0, g, false); gr.rotation.x = -Math.PI / 2;
  // tufts and stones all along the track so the speed shows
  for (let i = 0; i < 260; i++) { const x = -40 + rnd() * 260, z = -8 + rnd() * 16; if (rnd() < 0.5) { const t = add(new THREE.ConeGeometry(0.12 + rnd() * 0.1, 0.25 + rnd() * 0.2, 5), mat(rnd() < 0.5 ? '#8a9a4a' : '#a89a5a', 0.95, 0, {flatShading: true}), x, 0.12, z, g); } else ball(0.08 + rnd() * 0.14, mat('#a89478', 0.95, 0, {flatShading: true}), x, 0.04, z, g, 0); }
  // the two armies far away: rows of soldiers (spear + shield dots) and flags
  const armyM = mat('#6a5a4a', 0.9), flagCols = ['#c8342c', '#e8a030', '#2a6ab8', '#f0e0b0'];
  for (const zz of [-34, -37, -40]) for (let i = 0; i < 120; i++) { const x = -60 + i * 2.4 + rnd(), s = group(x, 0, zz + rnd(), g); cyl(0.18, 0.22, 1.3, armyM, 0, 0.65, 0, s, 6); ball(0.16, mat('#8a6a50'), 0, 1.45, 0, s, 0); rod([0.25, 0, 0], [0.25, 2.4, 0], 0.03, armyM, s); if (i % 7 === 0) { rod([0, 0, 0], [0, 4.2, 0], 0.05, armyM, s); box(1.0, 0.6, 0.04, mat(flagCols[i % 4]), 0.5, 3.8, 0, s, 0.01); } }
  for (let i = 0; i < 6; i++) { const m = ball(30 + i * 6, mat(['#b8a890', '#c0b098', '#c8b8a0'][i % 3], 1, 0, {flatShading: true}), -60 + i * 55, -14, -95 - (i % 2) * 20, g); m.scale.y = 0.4; }
  for (let i = 0; i < 10; i++) tree(g, -40 + i * 26 + rnd() * 6, -22 - rnd() * 6, 1.4, i);
}

/* ================= a horse, facing +x, origin on the ground under its middle ================= */
export function makeHorse(p, coat = '#f4f0ea', mane = '#d8cdb8') {
  const g = group(0, 0, 0, p), M = mat(coat, 0.65), MM = mat(mane, 0.8), hoofM = mat('#3a3030', 0.6), red = mat('#b02820', 0.6), gold = mat('#e8b83a', 0.35, 0.6), dark = mat('#1a1418', 0.3);
  const body = group(0, 0, 0, g);   // bobs
  const torso = ball(1, M, 0, 1.3, 0, body, 3); torso.scale.set(1.0, 0.38, 0.3);
  ball(0.36, M, 0.66, 1.33, 0, body, 3).scale.set(1, 1, 0.82); ball(0.37, M, -0.7, 1.36, 0, body, 3).scale.set(1, 0.95, 0.85);
  // saddle cloth with a gold edge
  const cl = box(0.7, 0.05, 0.74, red, 0, 1.68, 0, body, 0.02); cl.rotation.z = 0.02; box(0.72, 0.04, 0.76, gold, 0, 1.64, 0, body, 0.02);
  const neck = group(0.8, 1.55, 0, body); const nk = cap(0.17, 0.55, M, neck); neck.rotation.z = 2.2;   // points up and forward
  const headG = group(0, -0.75, 0, neck);
  const head = group(0, 0, 0, headG); head.rotation.z = 0.6 - 2.2;
  const hd = cap(0.13, 0.42, M, head); hd.scale.set(1, 1, 0.85); hd.position.y = -0.3;
  const muz = ball(0.13, M, 0, -0.6, 0, head, 2); muz.scale.set(1.05, 0.9, 0.85);
  for (const s of [-1, 1]) { const e = add(new THREE.ConeGeometry(0.05, 0.18, 6), M, 0.05, 0.06, s * 0.07, head); e.rotation.z = 0.3; ball(0.03, dark, 0.09, -0.12, s * 0.105, head, 1); ball(0.018, dark, 0.08, -0.66, s * 0.07, head, 1); }
  // bridle and plume
  rod([0.1, -0.2, 0.12], [0.1, -0.2, -0.12], 0.02, red, head); rod([0.12, -0.55, 0.12], [0.12, -0.55, -0.12], 0.02, red, head);
  rod([0.12, -0.55, 0.12], [0.1, -0.2, 0.12], 0.018, red, head); rod([0.12, -0.55, -0.12], [0.1, -0.2, -0.12], 0.018, red, head);
  const pl = add(new THREE.ConeGeometry(0.06, 0.3, 6), mat('#e83a2a', 0.7), -0.02, 0.22, 0, head); pl.rotation.z = 0.4;
  // mane along the neck
  const manes = []; for (let i = 0; i < 6; i++) { const m = box(0.06, 0.2, 0.05, MM, 0.15, -0.08 - i * 0.12, 0, neck, 0.02); m.rotation.z = -0.5; manes.push(m); }
  // breast strap with gold bells
  const strap = add(new THREE.TorusGeometry(0.42, 0.035, 6, 20, Math.PI), red, 0.72, 1.36, 0, body); strap.rotation.y = Math.PI / 2; strap.rotation.z = -Math.PI / 2 - 0.2;
  for (let i = 0; i < 3; i++) ball(0.045, gold, 1.0, 1.1 + i * 0.12, (i - 1) * 0.15, body, 1);
  // tail: three pieces that swing
  const tail = group(-1.02, 1.5, 0, body), tails = [tail]; let tp = tail; for (let i = 0; i < 3; i++) { const piece = cap(0.11 - i * 0.02, 0.22, MM, tp); const nx = group(0, -0.32, 0, tp); tails.push(nx); tp = nx; } tail.rotation.z = -0.9;
  // legs: hip groups, knee groups
  const legs = []; for (const [x, y, z, front] of [[0.62, 1.18, 0.18, 1], [0.62, 1.18, -0.18, 1], [-0.68, 1.22, 0.18, 0], [-0.68, 1.22, -0.18, 0]]) {
    const hip = group(x, y, z, body); cap(front ? 0.11 : 0.14, 0.42, M, hip); const knee = group(0, -0.55, 0, hip); cap(0.06, 0.48, M, knee);
    const hoof = cyl(0.075, 0.09, 0.1, hoofM, 0, -0.6, 0, knee, 10); legs.push({hip, knee, front, far: z < 0}); }
  return {g, body, neck, head, tails, manes, legs};
}
// gallop: phase in turns; each leg has its own offset. Returns nothing; poses the horse.
const LEGPH = [0.57, 0.45, 0.12, 0.0];
export function gallop(h, ph, t) {
  const a2 = TAU * ph;
  h.body.position.y = Math.sin(a2 * 2) * 0.05; h.body.rotation.z = Math.sin(a2) * 0.04;
  h.legs.forEach((L, i) => { const a = TAU * (ph + LEGPH[i]), up = 0.6 * Math.sin(a), lift = Math.max(0, Math.sin(a + 1.3)); L.hip.rotation.z = up; L.knee.rotation.z = L.front ? 1.4 * lift : -1.0 * lift; });
  h.neck.rotation.z = 2.2 + Math.sin(a2 + 0.6) * 0.08;
  h.tails.forEach((s, i) => { if (i) s.rotation.z = Math.sin(t * 9 - i) * 0.25; s.rotation.x = Math.sin(t * 6 + i) * 0.15; });
  h.tails[0].rotation.z = -0.55 + Math.sin(a2 * 2) * 0.15;
  h.manes.forEach((m, i) => { m.rotation.z = -0.5 + Math.sin(t * 16 + i) * 0.25; });
}
export function standHorse(h, t) { h.body.position.y = Math.sin(t * 2) * 0.006; h.legs.forEach((L) => { L.hip.rotation.z = 0; L.knee.rotation.z = 0; }); h.neck.rotation.z = 2.2; h.tails.forEach((s, i) => { s.rotation.z = i ? Math.sin(t * 2 - i) * 0.1 : -0.25; }); }

/* ================= the chariot (ratham), facing +x, origin on the ground under the axle ================= */
export function makeChariot(p) {
  const g = group(0, 0, 0, p), wood = mat('#8a5a34', 0.8), red = mat('#a8302a', 0.55), gold = mat('#e8b83a', 0.3, 0.7), cream = mat('#f4e8c8', 0.7);
  const wheels = []; for (const z of [0.78, -0.78]) { const w = group(0, 0.78, z, g); add(new THREE.TorusGeometry(0.74, 0.06, 8, 40), wood, 0, 0, 0, w); add(new THREE.TorusGeometry(0.7, 0.025, 6, 40), gold, 0, 0, 0.05 * Math.sign(z), w);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rod([0, 0, 0], [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0], 0.025, wood, w); }
    const hub = cyl(0.12, 0.12, 0.22, gold, 0, 0, 0, w, 14); hub.rotation.x = Math.PI / 2; wheels.push(w); }
  const ax = cyl(0.05, 0.05, 1.8, wood, 0, 0.78, 0, g, 8); ax.rotation.x = Math.PI / 2;
  // car: floor, side panels, curved front, back posts with a gold rail
  box(1.5, 0.12, 1.3, wood, 0.05, 0.92, 0, g, 0.03);
  for (const z of [0.62, -0.62]) { box(1.5, 0.5, 0.06, red, 0.05, 1.2, z, g, 0.02); box(1.52, 0.06, 0.08, gold, 0.05, 1.46, z, g, 0.02); for (let i = 0; i < 5; i++) ball(0.05, gold, -0.55 + i * 0.3, 1.2, z * 1.06, g, 1); }
  const fr = box(0.08, 0.9, 1.3, red, 0.8, 1.35, 0, g, 0.03); fr.rotation.z = -0.12; const ft = box(0.14, 0.08, 1.36, gold, 0.86, 1.8, 0, g, 0.03);
  for (const z of [0.4, -0.4]) { const k = ball(0.09, gold, 0.87, 1.88, z, g, 1); }
  // flag pole at the back with a waving saffron flag
  cyl(0.04, 0.05, 4.2, wood, -0.65, 3.0, -0.5, g, 8); ball(0.08, gold, -0.65, 5.12, -0.5, g, 1);
  const fg = new THREE.PlaneGeometry(1.2, 0.7, 16, 6); const flag = add(fg, mat('#f08a24', 0.8, 0, {side: THREE.DoubleSide}), -0.65 - 0.6, 4.7, -0.5, g);
  fg.userData.base = fg.attributes.position.array.slice();
  const ftT = canvasTex(256, 160, (c) => { c.fillStyle = '#f08a24'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#e8b83a'; c.fillRect(0, 0, 256, 12); c.fillRect(0, 148, 256, 12); c.beginPath(); c.arc(170, 80, 34, 0, TAU); c.fillStyle = '#fbe8b0'; c.fill(); c.strokeStyle = '#a8302a'; c.lineWidth = 5; c.stroke(); });
  flag.material.map = ftT;
  // the pole and yoke out to the horses
  rod([0.82, 1.0, 0], [2.1, 1.25, 0], 0.06, wood, g); rod([2.1, 1.25, -1.15], [2.1, 1.25, 1.15], 0.06, wood, g);
  return {g, wheels, flag, fg};
}
export function waveFlag(ch, t) { const a = ch.fg.attributes.position, b = ch.fg.userData.base; for (let i = 0; i < a.count; i++) { const x = b[i * 3], u = (0.6 - x) / 1.2; a.array[i * 3 + 2] = Math.sin(t * 9 + u * 6) * 0.14 * u; a.array[i * 3 + 1] = b[i * 3 + 1] + Math.sin(t * 7 + u * 4) * 0.04 * u; } a.needsUpdate = true; ch.fg.computeVertexNormals(); }

/* ================= lights ================= */
export const hemi = new THREE.HemisphereLight('#fff4e0', '#8a7050', 1.3); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#fff0d8', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 90}); scene.add(sun, sun.target);
