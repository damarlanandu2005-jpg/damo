import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

import {C, SHINE} from './look.js';
import {drawBarber, pose, DURATION, FPS} from './rig2.js';
const W = 1080, H = 1920, INK = C.ink;
const shiny = (color, k, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: SHINE[k][0], metalness: SHINE[k][1], envMapIntensity: SHINE[k][2], ...extra});
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.28;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#3a2430');
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.22;

/* ---------- helpers ---------- */
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const mat = (color, rough = 0.65, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
const chrome = shiny('#dfe8ff', 'metal'), brass = shiny(C.gold, 'gold');
const leather = shiny(C.red, 'leather'), wood = shiny(C.wood, 'wood'), dark = shiny(C.ink, 'paint'), white = shiny(C.cream, 'paint');
const add = (g, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const box = (w, h, d, m, x, y, z, r = 0.015, p) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p);
const cyl = (r1, r2, h, m, x, y, z, p, s = 32) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
const lathe = (pts, m, x, y, z, p) => add(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(...a)), 32), m, x, y, z, p);
const tube = (pts, r, m, p) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), 40, r, 12), m, 0, 0, 0, p);
const plane = (w, h, t, x, y, z, ry = 0, extra = {}) => { const o = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: t, roughness: 0.8, ...extra}), x, y, z); o.rotation.y = ry; o.castShadow = false; return o; };

/* ---------- room ---------- */
const floorT = tex(512, 512, (c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? C.tileDark : C.tileLight; c.fillRect(i * 256, j * 256, 256, 256);
    for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(${(i + j) % 2 ? '255,255,255' : '90,60,40'},${rnd() * 0.12})`; c.beginPath(); c.arc(i * 256 + rnd() * 256, j * 256 + rnd() * 256, rnd() * 5, 0, 7); c.fill(); }
    c.strokeStyle = '#8c7c70'; c.lineWidth = 4; c.strokeRect(i * 256, j * 256, 256, 256); } }, [6, 7]);
const floor = add(new THREE.PlaneGeometry(4.8, 7), shiny('#fff', 'wood', {map: floorT, transparent: true, opacity: 0.8}), 0, 0, 0.6); floor.rotation.x = -Math.PI / 2;
// polished floor: a real reflection under the tiles
const gloss = new Reflector(new THREE.PlaneGeometry(4.8, 7), {textureWidth: 540, textureHeight: 960, color: 0x777777}); gloss.rotation.x = -Math.PI / 2; gloss.position.set(0, -0.003, 0.6); scene.add(gloss);
const wallT = tex(512, 1024, (c, w, h) => { c.fillStyle = C.wall; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { c.fillStyle = C.wallStripe; c.fillRect(x, 0, 30, h); c.fillStyle = C.wallDot; c.fillRect(x + 30, 0, 3, h);
    for (let y = 40; y < h; y += 96) { c.fillStyle = C.wallDot; c.beginPath(); c.moveTo(x + 47, y - 9); c.lineTo(x + 54, y); c.lineTo(x + 47, y + 9); c.lineTo(x + 40, y); c.fill(); } } }, [3, 1]);
const wall = (w, x, z, ry) => { plane(w, 4.2, wallT, x, 2.1, z, ry);
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(w, 0.95, 0.04, wood, 0, 0.475, 0.02, 0.01, g); box(w, 0.07, 0.09, brass, 0, 0.98, 0.04, 0.02, g); box(w, 0.12, 0.07, dark, 0, 0.06, 0.04, 0.01, g);
  for (let i = -w / 2 + 0.28; i < w / 2; i += 0.52) { box(0.38, 0.6, 0.025, shiny(C.woodLight, 'wood'), i, 0.52, 0.045, 0.01, g); box(0.28, 0.5, 0.02, wood, i, 0.52, 0.06, 0.01, g); } };
wall(4.2, 0, -2.0, 0); wall(7, -2.1, 1.4, Math.PI / 2); wall(7, 2.1, 1.4, -Math.PI / 2); wall(4.2, 0, 4.9, Math.PI);
for (let z = -1.6; z < 3; z += 1.1) box(4.2, 0.14, 0.14, wood, 0, 3.75, z);
box(4.2, 0.16, 0.12, wood, 0, 3.3, -1.95);

/* ---------- sign, mirror ---------- */
const sign = tex(1024, 256, (c) => { c.fillStyle = '#2a1420'; c.fillRect(0, 0, 1024, 256); c.strokeStyle = '#f2c14e'; c.lineWidth = 12; c.strokeRect(16, 16, 992, 224);
  c.fillStyle = '#ffe3a1'; c.textAlign = 'center'; c.font = '900 112px Georgia,serif'; c.fillText('BARBER SHOP', 512, 140); c.font = '700 46px Georgia,serif'; c.fillText('HAIRCUT  •  SHAVE  •  SINCE 1932', 512, 208); });
plane(1.7, 0.425, sign, 0, 2.92, -1.9, 0, {emissive: '#fff', emissiveMap: sign, emissiveIntensity: 0.25});
const mirror = new Reflector(new THREE.PlaneGeometry(1.9, 1.32), {textureWidth: 1140, textureHeight: 792, color: 0xc4d8e0, multisample: 4});
mirror.position.set(0, 1.93, -1.945); scene.add(mirror);
for (const [w, h, x, y] of [[2.06, 0.09, 0, 2.63], [2.06, 0.09, 0, 1.23], [0.09, 1.4, -0.985, 1.93], [0.09, 1.4, 0.985, 1.93]]) box(w, h, 0.07, brass, x, y, -1.93, 0.03);
/* ---------- counter and small things ---------- */
const CT = 1.02, CZ = -1.74;
box(2.5, 0.08, 0.46, shiny(C.cream, 'wood'), 0, CT - 0.04, CZ);
box(2.4, 0.9, 0.36, shiny(C.woodDeep, 'wood'), 0, 0.47, CZ - 0.05);
for (const x of [-0.9, -0.3, 0.3, 0.9]) { box(0.52, 0.34, 0.03, wood, x, 0.74, CZ + 0.14); box(0.52, 0.42, 0.03, wood, x, 0.31, CZ + 0.14); box(0.14, 0.025, 0.04, brass, x, 0.74, CZ + 0.17); box(0.025, 0.12, 0.04, brass, x + 0.19, 0.34, CZ + 0.17); }
const glass = (c) => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.08, transparent: true, opacity: 0.86, clearcoat: 1, envMapIntensity: 2});
const label = (t, bg) => mat('#fff', 0.6, 0, {map: tex(512, 128, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 512, 128); c.fillStyle = INK; c.font = '900 52px Georgia'; c.textAlign = 'center'; for (const x of [128, 384]) c.fillText(t, x, 82); })});
const bottle = (x, col, s, name, z = CZ) => { lathe([[0, 0], [0.055, 0], [0.062, 0.02], [0.062, 0.17], [0.025, 0.22], [0.022, 0.27], [0, 0.27]].map(([a, b]) => [a * s, b * s]), glass(col), x, CT, z);
  cyl(0.063 * s, 0.063 * s, 0.075 * s, label(name, '#fbf1d8'), x, CT + 0.09 * s, z); cyl(0.028 * s, 0.028 * s, 0.04 * s, chrome, x, CT + 0.29 * s, z); };
bottle(-1.12, '#2fb36b', 1.15, 'TONIC'); bottle(-0.97, '#f0a020', 0.95, 'OIL', CZ + 0.08); bottle(-0.83, '#3a7bd5', 1.05, 'BAY RUM', CZ - 0.04);
// spray bottle
cyl(0.055, 0.062, 0.2, glass('#d94f8a'), 0.62, CT + 0.1, CZ); cyl(0.022, 0.03, 0.05, dark, 0.62, CT + 0.22, CZ); box(0.1, 0.045, 0.04, dark, 0.645, CT + 0.26, CZ); box(0.018, 0.06, 0.02, dark, 0.665, CT + 0.22, CZ);
// shaving foam can
cyl(0.055, 0.055, 0.24, mat('#2457c5', 0.25, 0.5), 0.78, CT + 0.12, CZ + 0.03); cyl(0.056, 0.056, 0.09, label('FOAM', '#ffffff'), 0.78, CT + 0.12, CZ + 0.03).rotation.y = -Math.PI / 2; cyl(0.03, 0.05, 0.03, chrome, 0.78, CT + 0.255, CZ + 0.03); cyl(0.012, 0.012, 0.035, white, 0.78, CT + 0.285, CZ + 0.03);
// brush in mug
cyl(0.065, 0.055, 0.1, white, 0.95, CT + 0.05, CZ + 0.08); cyl(0.022, 0.028, 0.08, wood, 0.95, CT + 0.13, CZ + 0.08); lathe([[0, 0], [0.025, 0], [0.05, 0.08], [0.025, 0.11], [0, 0.11]], mat('#e9d9bd', 0.9), 0.95, CT + 0.17, CZ + 0.08);
// comb jar
cyl(0.065, 0.065, 0.19, new THREE.MeshPhysicalMaterial({color: '#5fd0e8', transparent: true, opacity: 0.45, roughness: 0.05}), -0.62, CT + 0.095, CZ + 0.03);
for (const [dx, c, r] of [[-0.025, '#1c1c28', 0.18], [0.01, '#c0392b', -0.08], [0.03, '#e8b030', -0.22]]) { const b = box(0.022, 0.32, 0.01, mat(c, 0.3), -0.62 + dx, CT + 0.19, CZ + 0.03); b.rotation.z = r; }
// electric trimmer
const tr = new THREE.Group(); tr.position.set(-0.4, CT + 0.04, CZ + 0.13); tr.rotation.y = -0.5; scene.add(tr);
box(0.22, 0.07, 0.085, mat('#1b2a4a', 0.2, 0.4), 0, 0, 0, 0.03, tr); box(0.045, 0.045, 0.095, chrome, 0.13, 0, 0, 0.008, tr);
for (let i = -4; i <= 4; i++) box(0.035, 0.012, 0.005, chrome, 0.165, 0.012, i * 0.01, 0.001, tr); box(0.05, 0.012, 0.025, mat('#e33', 0.3), -0.02, 0.04, 0, 0.004, tr);
tube([[-0.51, CT + 0.04, CZ + 0.08], [-0.6, CT + 0.012, CZ + 0.2], [-0.8, CT + 0.012, CZ + 0.18], [-0.9, CT + 0.012, CZ + 0.24], [-0.95, CT - 0.3, CZ + 0.27]], 0.008, dark);
// straight razor
const rz = new THREE.Group(); rz.position.set(0.3, CT + 0.015, CZ + 0.16); rz.rotation.y = 0.35; scene.add(rz);
box(0.19, 0.012, 0.05, chrome, 0.07, 0, 0, 0.004, rz); const h = box(0.2, 0.022, 0.035, wood, -0.1, 0.004, 0.02, 0.01, rz); h.rotation.y = 0.2;
// folded towels
for (let i = 0; i < 3; i++) box(0.3, 0.052, 0.24, mat(['#fdfaf2', '#e5533c', '#fdfaf2'][i], 0.95), 1.13, CT + 0.027 + i * 0.053, CZ + 0.02, 0.025);

/* ---------- posters, clock ---------- */
const poster = (title, sub, bg, styles) => tex(512, 720, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 512, 720); c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(18, 18, 476, 684);
  c.fillStyle = INK; c.textAlign = 'center'; c.font = '900 74px Georgia'; c.fillText(title, 256, 110);
  styles.forEach((s, i) => { const x = i % 2 ? 365 : 147, y = i < 2 ? 260 : 475; c.fillStyle = '#fff6e8'; c.beginPath(); c.arc(x, y, 76, 0, 7); c.fill(); c.lineWidth = 9; c.stroke();
    c.fillStyle = INK; c.beginPath(); if (s === 0) { c.ellipse(x, y - 52, 80, 40, -0.15, Math.PI, 7); } else if (s === 1) { for (let k = -3; k <= 3; k++) c.arc(x + k * 20, y - 62 + Math.abs(k) * 7, 21, 0, 7); }
    else if (s === 2) { c.moveTo(x - 20, y - 72); c.lineTo(x, y - 128); c.lineTo(x + 24, y - 70); } else { c.arc(x, y - 6, 80, Math.PI * 1.12, Math.PI * 1.88); } c.fill();
    c.fillStyle = INK; for (const d of [-24, 24]) { c.beginPath(); c.arc(x + d, y - 6, 8, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y + 18, 24, 0.3, 2.8); c.lineWidth = 7; c.stroke(); });
  c.fillStyle = '#b3202c'; c.fillRect(50, 590, 412, 80); c.fillStyle = '#fff'; c.font = '900 46px Georgia'; c.fillText(sub, 256, 646); });
const framed = (w, h, t, x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); box(w + 0.07, h + 0.07, 0.03, dark, 0, 0, 0, 0.01, g); add(new THREE.PlaneGeometry(w, h), mat('#fff', 0.7, 0, {map: t}), 0, 0, 0.018, g); };
framed(0.5, 0.7, poster('STYLES', 'ANY CUT $2', '#f4c95d', [0, 1, 2, 3]), -1.34, 2.18, -1.93);
framed(0.5, 0.7, poster('NEW LOOK', 'WALK IN!', '#f3e5cf', [2, 3, 1, 0]), 1.29, 1.85, -1.93);
const clockT = tex(256, 256, (c) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, 256, 256); c.strokeStyle = INK; c.translate(128, 128); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.lineWidth = 7; c.beginPath(); c.moveTo(0, -112); c.lineTo(0, -92); c.stroke(); }
  c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.lineTo(-48, -30); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(25, -84); c.stroke(); });
add(new THREE.CircleGeometry(0.2, 40), mat('#fff', 0.5, 0, {map: clockT}), 1.29, 2.57, -1.9); add(new THREE.TorusGeometry(0.21, 0.028, 12, 48), brass, 1.29, 2.57, -1.9);

/* ---------- barber pole ---------- */
const poleT = tex(256, 512, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 512); for (let i = -8; i < 12; i++) { c.fillStyle = i % 2 ? '#d6202f' : '#1d4fbf'; c.beginPath(); const y = i * 64; c.moveTo(0, y); c.lineTo(256, y + 128); c.lineTo(256, y + 158); c.lineTo(0, y + 30); c.fill(); } });
const PX = 1.22, PZ = -1.4;
cyl(0.09, 0.09, 0.62, mat('#fff', 0.15, 0, {map: poleT, emissive: '#fff', emissiveMap: poleT, emissiveIntensity: 0.22}), PX, 0.9, PZ);
for (const y of [0.57, 1.23]) cyl(0.11, 0.11, 0.07, chrome, PX, y, PZ); add(new THREE.SphereGeometry(0.075, 24, 16), brass, PX, 1.33, PZ); cyl(0.025, 0.025, 0.55, chrome, PX, 0.27, PZ); cyl(0.14, 0.16, 0.05, chrome, PX, 0.025, PZ);

/* ---------- window with street (left wall) ---------- */
const streetT = tex(512, 640, (c) => { const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#63b3f0'); g.addColorStop(1, '#ffe3bd'); c.fillStyle = g; c.fillRect(0, 0, 512, 640);
  [['#c9584a', 0, 200], ['#e0a94e', 170, 270], ['#5f7fb0', 345, 160]].forEach(([col, x, y]) => { c.fillStyle = col; c.fillRect(x, y, 170, 480 - y); for (let i = 0; i < 3; i++) for (let j = y + 25; j < 400; j += 70) { c.fillStyle = '#fff2c4'; c.fillRect(x + 18 + i * 50, j, 30, 42); } });
  c.fillStyle = '#8a8090'; c.fillRect(0, 480, 512, 160); c.fillStyle = '#f2e6d0'; for (let x = 20; x < 512; x += 110) c.fillRect(x, 560, 60, 12); });
const wx = -2.04, wz = -0.75;
plane(1.15, 1.4, streetT, wx, 2.0, wz, Math.PI / 2, {emissive: '#fff', emissiveMap: streetT, emissiveIntensity: 0.55});
for (const [d, h2, dz, y] of [[1.25, 0.08, 0, 2.72], [1.3, 0.1, 0, 1.28], [0.07, 1.45, -0.6, 2], [0.07, 1.45, 0.6, 2], [0.04, 1.4, 0, 2], [1.2, 0.04, 0, 2.15]]) box(0.1, h2, d, white, wx + 0.02, y, wz + dz);

/* ---------- front of the shop, seen only in the mirror ---------- */
const FZ = 4.86;
plane(1.5, 1.35, streetT, 0.75, 2.05, FZ, Math.PI, {emissive: '#fff', emissiveMap: streetT, emissiveIntensity: 0.7});
for (const [w, h2, x, y] of [[1.62, 0.09, 0.75, 2.76], [1.62, 0.11, 0.75, 1.34], [0.08, 1.45, 0, 2.05], [0.08, 1.45, 1.5, 2.05], [0.05, 1.4, 0.75, 2.05]]) box(w, h2, 0.1, white, x, y, FZ - 0.02);
box(0.95, 2.5, 0.07, mat('#c0392b', 0.4), -1.0, 1.25, FZ); plane(0.65, 1.05, streetT, -1.0, 1.72, FZ - 0.05, Math.PI, {emissive: '#fff', emissiveMap: streetT, emissiveIntensity: 0.6}); box(0.06, 0.06, 0.08, brass, -0.64, 1.1, FZ - 0.06);
framed(0.5, 0.7, poster('SHAVE', 'ONLY $1', '#bfe3d8', [1, 0, 3, 2]), -0.2, 2.7, FZ - 0.05, Math.PI);
box(1.7, 0.12, 0.45, wood, 0.7, 0.5, 4.45); box(1.7, 0.55, 0.08, wood, 0.7, 0.92, 4.7); for (const x of [-0.05, 1.45]) box(0.08, 0.5, 0.4, dark, x, 0.25, 4.45);
for (const [px, col] of [[0.35, '#2f7d4f'], [1.05, '#2457c5']]) { cyl(0.19, 0.22, 0.55, mat(col, 0.6), px, 0.85, 4.45); add(new THREE.SphereGeometry(0.22, 24, 18), white, px, 1.36, 4.45); add(new THREE.SphereGeometry(0.225, 24, 12, 0, 6.3, 0, 1.2), mat('#2c1a18', 0.7), px, 1.37, 4.45);
  for (const dx of [-0.07, 0.07]) add(new THREE.SphereGeometry(0.025, 10, 8), dark, px + dx, 1.38, 4.235); }

/* ---------- barber chair ---------- */
const chair = new THREE.Group(); chair.position.set(0.17, 0, -0.08); chair.rotation.y = -0.06; scene.add(chair);
cyl(0.3, 0.34, 0.07, chrome, 0, 0.035, 0, chair); cyl(0.2, 0.28, 0.06, chrome, 0, 0.1, 0, chair); cyl(0.075, 0.085, 0.36, chrome, 0, 0.3, 0, chair); cyl(0.12, 0.12, 0.05, chrome, 0, 0.46, 0, chair);
box(0.66, 0.15, 0.55, leather, 0, 0.55, 0, 0.07, chair); box(0.68, 0.04, 0.57, chrome, 0, 0.47, 0, 0.02, chair);
box(0.62, 0.78, 0.13, leather, 0, 1.0, -0.27, 0.065, chair); box(0.3, 0.19, 0.13, leather, 0, 1.56, -0.29, 0.07, chair); for (const x of [-0.08, 0.08]) cyl(0.018, 0.018, 0.16, chrome, x, 1.42, -0.29, chair);
for (const x of [-0.39, 0.39]) { box(0.11, 0.07, 0.5, leather, x, 0.84, 0.0, 0.035, chair); box(0.07, 0.05, 0.5, chrome, x, 0.79, 0, 0.02, chair); cyl(0.025, 0.025, 0.25, chrome, x, 0.68, 0.18, chair); cyl(0.025, 0.025, 0.25, chrome, x, 0.68, -0.18, chair); }
for (const x of [-0.2, 0.2]) tube([[x, 0.5, 0.2], [x, 0.4, 0.38], [x * 0.9, 0.17, 0.46]], 0.022, chrome, chair);
box(0.54, 0.045, 0.2, chrome, 0, 0.16, 0.5, 0.015, chair); for (let i = -3; i <= 3; i++) box(0.025, 0.012, 0.16, dark, i * 0.07, 0.187, 0.5, 0.004, chair);
tube([[0.3, 0.3, -0.05], [0.45, 0.36, 0.05], [0.5, 0.5, 0.1]], 0.018, chrome, chair); add(new THREE.SphereGeometry(0.035, 16, 12), dark, 0.5, 0.51, 0.1, chair);

/* ---------- dustbin, stool with newspaper, hair on floor ---------- */
const bin = [0.82, 0.3];
cyl(0.15, 0.125, 0.38, mat('#7f93a8', 0.3, 0.75), bin[0], 0.19, bin[1]); for (const y of [0.05, 0.19, 0.33]) add(new THREE.TorusGeometry(0.128 + y * 0.065, 0.008, 8, 40), chrome, bin[0], y, bin[1]).rotation.x = Math.PI / 2;
add(new THREE.TorusGeometry(0.152, 0.016, 10, 40), chrome, bin[0], 0.385, bin[1]).rotation.x = Math.PI / 2; cyl(0.14, 0.14, 0.01, dark, bin[0], 0.375, bin[1]);
for (let i = 0; i < 6; i++) add(new THREE.DodecahedronGeometry(0.045 + rnd() * 0.02), mat('#f4efe2', 0.9), bin[0] - 0.07 + rnd() * 0.14, 0.39 + rnd() * 0.03, bin[1] - 0.07 + rnd() * 0.14);
const news = tex(512, 640, (c) => { c.fillStyle = '#f1e8d2'; c.fillRect(0, 0, 512, 640); c.fillStyle = INK; c.textAlign = 'center'; c.font = '900 56px Georgia'; c.fillText('DAILY NEWS', 256, 68); c.fillRect(24, 88, 464, 5); c.font = '900 66px Georgia'; c.fillText('BIG HAIRCUT', 256, 170); c.fillText('SHOCKS TOWN', 256, 242);
  c.fillStyle = '#aaa090'; c.fillRect(40, 275, 210, 180); c.fillStyle = '#6d655c'; for (let col = 0; col < 2; col++) for (let y = col ? 285 : 480; y < 610; y += 22) c.fillRect(col ? 270 : 40, y, 150 + rnd() * 60, 7); });
const SX = -0.82, SZ = 0.42;
cyl(0.2, 0.2, 0.05, wood, SX, 0.46, SZ); for (let i = 0; i < 3; i++) { const a = i * 2.1; tube([[SX + Math.cos(a) * 0.1, 0.45, SZ + Math.sin(a) * 0.1], [SX + Math.cos(a) * 0.18, 0.02, SZ + Math.sin(a) * 0.18]], 0.018, dark); }
const np = add(new THREE.PlaneGeometry(0.3, 0.38), mat('#fff', 0.9, 0, {map: news, side: THREE.DoubleSide}), SX, 0.492, SZ); np.rotation.set(-Math.PI / 2, 0, 0.3);
const hairM = mat('#6a3418', 0.7);
for (let i = 0; i < 170; i++) { const a = rnd() * 6.28, r = 0.25 + rnd() * rnd() * 0.65, x = 0.1 + Math.cos(a) * r, z = 0.3 + Math.sin(a) * r * 0.65;
  const t = add(new THREE.TorusGeometry(0.016 + rnd() * 0.025, 0.0045, 5, 10, 1.5 + rnd() * 2), hairM, x, 0.008, z); t.rotation.set(-Math.PI / 2, 0, rnd() * 6.28); }

/* ---------- hanging lamps ---------- */
for (const x of [-0.82, 0.88]) { cyl(0.008, 0.008, 1.1, dark, x, 3.3, -0.9); lathe([[0.03, 0.16], [0.07, 0.14], [0.2, 0.01], [0.22, 0]], mat('#e8502f', 0.25, 0.3, {side: THREE.DoubleSide}), x, 2.64, -0.9);
  add(new THREE.SphereGeometry(0.075, 20, 14), mat('#fff3c4', 0.5, 0, {emissive: '#ffd478', emissiveIntensity: 2.2}), x, 2.66, -0.9).castShadow = false;
  const p = new THREE.PointLight('#ffca7a', 1.5, 4.5, 1.6); p.position.set(x, 2.5, -0.85); scene.add(p); }
for (const x of [-1, 1]) { const p = new THREE.PointLight('#ffe0b0', 3, 5, 1.5); p.position.set(x, 2.7, 3.9); scene.add(p); }

/* ---------- characters: drawn cards (front, and back for the mirror) ---------- */
const PPU = 640;
function card(wU, hU, x, z, draw, back) {
  const make = (fn) => tex(wU * PPU, hU * PPU, (c, w, h) => { c.translate(w / 2, h); c.scale(PPU, -PPU); c.lineJoin = c.lineCap = 'round'; fn(c);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(w * 0.25, 0, w * 0.75, 0);
    g.addColorStop(0, 'rgba(255,170,70,.16)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(45,40,150,.30)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  [[make(draw), 0], [make(back), Math.PI]].forEach(([t, ry]) => {
    const m = new THREE.MeshStandardMaterial({map: t, alphaTest: 0.5, roughness: 0.85, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.14});
    const o = new THREE.Mesh(new THREE.PlaneGeometry(wU, hU), m); o.position.set(x, hU / 2, z); o.rotation.y = ry; o.castShadow = ry === 0;
    o.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide}); scene.add(o); });
}
const OL = 0.022;
const shape = (c, fill, path, lw = OL) => { c.beginPath(); path(); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const line = (c, pts, w = 0.042, col = INK) => { c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]); else pts.slice(1).forEach(p => c.lineTo(...p)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const dot = (c, x, y, r, col = INK) => shape(c, col, () => c.arc(x, y, r, 0, 7), 0);
const head = (c, x, y, r) => { const g = c.createRadialGradient(x - r * 0.35, y + r * 0.35, r * 0.1, x, y, r * 1.15); g.addColorStop(0, '#fffdf8'); g.addColorStop(0.68, '#fbf0e4'); g.addColorStop(1, '#cdb6bd'); shape(c, g, () => c.arc(x, y, r, 0, 7), 0.028); };
const hand = (c, x, y) => shape(c, INK, () => c.arc(x, y, 0.042, 0, 7), 0);

const PXU = 500, BW = 2.4, BH = 2.3, BZ = 0.85;
const bc = document.createElement('canvas'); bc.width = BW * PXU; bc.height = BH * PXU; const g2 = bc.getContext('2d');
const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 8;
const barberMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshStandardMaterial({map: bt, alphaTest: 0.5, roughness: 0.9, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.2}));
barberMesh.castShadow = true; barberMesh.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: bt, alphaTest: 0.5, side: THREE.DoubleSide}); scene.add(barberMesh);
const paintBarber = (t) => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, bc.width, bc.height); g2.translate(bc.width / 2, bc.height - 8); g2.scale(PXU, -PXU); g2.lineJoin = g2.lineCap = 'round'; drawBarber(g2, t); bt.needsUpdate = true; barberMesh.position.set(0, BH / 2 - 8 / PXU, BZ); };
// soft contact shadows
const blob = tex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, 'rgba(15,5,20,.6)'); g.addColorStop(1, 'rgba(15,5,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
const blobs = [];
for (const [x, z, sx, sz] of [[0.2, -0.05, 0.95, 0.8], [bin[0], bin[1], 0.45, 0.45], [SX, SZ, 0.55, 0.55], [0, -1.55, 2.8, 0.6]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false})); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.004, z); scene.add(p); blobs.push(p); }
const foot0 = blobs[0].clone(); foot0.scale.set(0.5, 0.3, 1); scene.add(foot0);

/* ---------- one sun, from the window side ---------- */
scene.add(new THREE.HemisphereLight(C.sky, C.bounce, 1.05));
const sun = new THREE.DirectionalLight(C.sun, 3.1); sun.position.set(-1.9, 3.4, 2.4); sun.target.position.set(0.2, 0.6, -0.6); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3.5, bottom: -2.5, near: 0.5, far: 10}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.015; sun.shadow.radius = 4;
const rim = new THREE.DirectionalLight(C.rim, 1.3); rim.position.set(2, 2.2, 0.5); scene.add(rim);

const camera = new THREE.PerspectiveCamera(54, W / H, 0.1, 30);
camera.position.set(0.22, 1.8, 3.85); camera.lookAt(0.01, 1.34, -0.3);
const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
// camera moves: [time, look x, look y, field of view]; smaller view = closer
const CAM = [[0, 0.0, 1.14, 58], [2.0, 0.0, 1.14, 58], [2.9, 0.0, 1.0, 61], [3.25, 0.0, 1.0, 61], [3.9, 0.44, 0.58, 38], [5.0, 0.44, 0.58, 38], [5.6, 0.02, 0.9, 59], [9.9, 0.02, 0.9, 59], [10.9, -0.1, 1.08, 54], [11.4, -0.1, 1.08, 54], [12.2, -0.18, 1.28, 36], [13, -0.18, 1.3, 33]];
const ez = (u) => u * u * (3 - 2 * u);
window.frame = (t) => {
  paintBarber(t);
  const p = pose(t), lie = Math.min(1, Math.abs(Math.sin(p.spine)));
  foot0.position.set(p.hip[0] + 0.1 * lie, 0.006, BZ); foot0.scale.set(0.5 + lie * 1.2, 0.3, 1);
  let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
  const A = CAM[i], B = CAM[i + 1], k = ez(Math.max(0, Math.min(1, (t - A[0]) / (B[0] - A[0])))), m = (n) => A[n] + (B[n] - A[n]) * k;
  const hit = t - 3.12, shake = hit > 0 && hit < 0.35 ? Math.sin(hit * 70) * 0.035 * (1 - hit / 0.35) : 0;
  camera.position.set(0.1, 1.72, 3.75); camera.lookAt(m(1), m(2) + shake, -0.3 + 1.15 * (58 - m(3)) / 25); camera.fov = m(3); camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = 'saturate(0.9)'; o.drawImage(renderer.domElement, 0, 0);
  o.globalCompositeOperation = 'screen'; o.globalAlpha = 0.18; o.filter = 'blur(22px) brightness(0.7) contrast(1.8) saturate(1.3)'; o.drawImage(renderer.domElement, 0, 0);
  o.filter = 'none'; o.globalAlpha = 1; o.globalCompositeOperation = 'multiply';
  const vg = o.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.66); vg.addColorStop(0, '#fff'); vg.addColorStop(1, '#8d78ac'); o.fillStyle = vg; o.fillRect(0, 0, W, H);
  return out.toDataURL('image/jpeg', 0.92);
};
window.frame(0);
document.body.replaceChildren(out);
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS;
window.done = true;
