// One place seen in four moods: a red-earth path from a dry field to a neem tree beside an old well. Metres, y up.
// The camera usually looks towards -z; the field and the setting sun are towards -x.
import * as THREE from 'three';
import {mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
export {THREE};
export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#d8c8a0', 0.015);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y, o = 5) => { let s = 0, a = 0.5; for (let k = 0; k < o; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };

/* ---------- painted skies ---------- */
function makeSky({stops, dark, lit, cover, sun}) {
  const w = 1536, h = 768, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w - 0.5) * Math.PI * 2, dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az); let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (sun) { const d = Math.acos(clamp(dx * sun.dir[0] + y * sun.dir[1] + dz * sun.dir[2], -1, 1)), halo = Math.exp(-d * 3.2) * sun.halo, disc = clamp((sun.r - d) / 0.008); col = col.map((v, n) => lerp(lerp(v, sun.col[n], clamp(halo)), 255 - n * 6, disc)); }
      if (y > 0.01 && cover) { const s = 1 / (y + 0.17), d = fbm(dx * s * 1.5 + 3.1, dz * s * 2.6 + 7.7), cv = clamp((d - 0.52 + (cover - 0.5) * 0.25) * 4) * clamp((y - 0.01) * 12) * Math.min(1, cover * 1.6);
        const li = clamp((fbm(dx * s * 1.5 + 2.96, dz * s * 2.6 + 7.56) - d) * 7 + 0.5); col = col.map((v, n) => lerp(v, lerp(dark[n], lit[n], li), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
export const SKY = {
  dry: makeSky({stops: [[-1, [170, 140, 100]], [0, [240, 222, 180]], [0.15, [214, 224, 224]], [0.5, [132, 178, 218]], [1, [86, 140, 200]]], dark: [214, 206, 190], lit: [255, 250, 232], cover: 0.45, sun: {dir: norm([-0.4, 0.5, -0.75]), r: 0.035, halo: 0.7, col: [255, 238, 190]}}),
  storm: makeSky({stops: [[-1, [40, 44, 58]], [0, [112, 122, 140]], [0.2, [66, 76, 98]], [0.6, [38, 46, 66]], [1, [24, 30, 46]]], dark: [34, 40, 56], lit: [124, 134, 156], cover: 1.1}),
  after: makeSky({stops: [[-1, [130, 130, 110]], [0, [236, 238, 222]], [0.1, [188, 222, 240]], [0.4, [104, 176, 232]], [1, [44, 110, 196]]], dark: [186, 198, 218], lit: [255, 255, 255], cover: 0.55}),
  dusk: makeSky({stops: [[-1, [90, 50, 50]], [0, [255, 170, 80]], [0.09, [252, 138, 96]], [0.24, [190, 110, 148]], [0.55, [94, 84, 156]], [1, [48, 50, 112]]], dark: [150, 74, 120], lit: [255, 196, 130], cover: 0.6, sun: {dir: norm([-1, 0.12, 0.05]), r: 0.055, halo: 1.1, col: [255, 214, 110]}}),
};

/* ---------- wind: anything planted bends with it ---------- */
export const wind = {time: {value: 0}, power: {value: 0.2}};
const windy = (m, amt, byHeight) => { m.onBeforeCompile = (s) => { s.uniforms.uTime = wind.time; s.uniforms.uWind = wind.power;
  s.vertexShader = 'uniform float uTime; uniform float uWind;\n' + s.vertexShader.replace('#include <project_vertex>', `
    vec4 wp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
    wp = instanceMatrix * wp;
    #endif
    wp = modelMatrix * wp;
    float h = ${byHeight ? 'clamp(position.y * 3.0, 0.0, 1.0)' : '1.0'};
    float g = sin(uTime * 2.1 + wp.x * 0.9 + wp.z * 0.7) + 0.5 * sin(uTime * 5.3 + wp.x * 3.1 + wp.y * 2.0);
    wp.x += (g * 0.45 + uWind * 1.1) * uWind * ${amt} * h;
    wp.z += cos(uTime * 3.7 + wp.x * 2.0) * uWind * ${amt} * 0.35 * h;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;`); };
  return m; };

/* ---------- ground: red earth, the path, the cracked field ---------- */
const GS = 64;                                         // metres covered by the ground painting
const groundTex = canvasTex(2048, 2048, (c, W) => {
  const P = (x, z) => [(x / GS + 0.5) * W, (z / GS + 0.5) * W];
  c.fillStyle = '#b06a3c'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 26000; i++) { c.fillStyle = ['rgba(90,36,20,.22)', 'rgba(250,196,130,.24)', 'rgba(140,70,40,.2)', 'rgba(100,90,40,.18)'][i % 4]; c.beginPath(); c.arc(rr(i, 1) * W, rr(i, 2) * W, 1 + rr(i, 3) * rr(i, 4) * 9, 0, 7); c.fill(); }
  // path
  c.lineCap = c.lineJoin = 'round';
  for (const [wd, col] of [[2.1, 'rgba(214,150,92,.35)'], [1.6, 'rgba(220,158,98,.55)'], [1.0, 'rgba(232,174,112,.55)']]) { c.strokeStyle = col; c.lineWidth = wd / GS * W; c.beginPath(); for (let x = -32; x <= 1.2; x += 0.5) { const [px, py] = P(x, 1.05 + Math.sin(x * 0.45) * 0.25 * clamp((-x - 1) / 4)); x === -32 ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); }
  { const [px, py] = P(0.3, 0.7); const g = c.createRadialGradient(px, py, 10, px, py, 3 / GS * W); g.addColorStop(0, 'rgba(220,160,100,.7)'); g.addColorStop(1, 'rgba(220,160,100,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); }
});
export const ground = add(new THREE.PlaneGeometry(GS, GS), mat('#ffffff', 1, 0, {map: groundTex}), 0, 0, 0, scene, false); ground.rotation.x = -Math.PI / 2;
const crackTex = canvasTex(1024, 1024, (c, w) => {
  c.fillStyle = '#9c6a46'; c.fillRect(0, 0, w, w);
  for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? 'rgba(60,30,16,.2)' : 'rgba(235,190,140,.2)'; c.fillRect(rr(i, 5) * w, rr(i, 6) * w, 3, 3); }
  const N = 11, pt = (i, j) => [((i + 0.15 + rr(((i + N) % N) * 31 + ((j + N) % N), 7) * 0.7) / N) * w, ((j + 0.15 + rr(((i + N) % N) * 17 + ((j + N) % N), 8) * 0.7) / N) * w];
  c.strokeStyle = '#3c1e10'; c.lineCap = 'round';
  const crack = (a, b, k) => { c.lineWidth = 3 + rr(k, 9) * 5; c.beginPath(); c.moveTo(...a); c.lineTo((a[0] + b[0]) / 2 + (rr(k, 10) - 0.5) * 30, (a[1] + b[1]) / 2 + (rr(k, 11) - 0.5) * 30); c.lineTo(...b); c.stroke(); };
  for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) { crack(pt(i, j), pt(i + 1, j), i * 13 + j); crack(pt(i, j), pt(i, j + 1), i + j * 29); if ((i + j) % 3 === 0) crack(pt(i, j), pt(i + 1, j + 1), i * j + 5); }
}, [5, 5]);
const fieldM = mat('#ffffff', 1, 0, {map: crackTex});
for (const [x, z, w, d] of [[-12, -4.2, 15, 8], [-12, 6.6, 15, 8.4]]) { const f = add(new THREE.PlaneGeometry(w, d), fieldM, x, 0.006, z, scene, false); f.rotation.x = -Math.PI / 2; }
for (const z of [-0.1, 2.3, -8.3, 10.9]) box(15, 0.09, 0.22, mat('#9a5c34', 1), -12, 0.02, z, scene, 0.04);   // field bunds

/* ---------- grass tufts, sprouts, stones, fallen leaves ---------- */
const bladeGeo = (n, h, wd, spread, seed) => { const pos = [], col = []; for (let b = 0; b < n; b++) { const a = rr(b, seed) * 6.28, d = rr(b, seed + 1) * spread, x = Math.cos(a) * d, z = Math.sin(a) * d, H = h * (0.5 + rr(b, seed + 2) * 0.7), lx = (rr(b, seed + 3) - 0.5) * H * 0.9, lz = (rr(b, seed + 4) - 0.5) * H * 0.9, yaw = rr(b, seed + 5) * 6.28, ux = Math.cos(yaw) * wd, uz = Math.sin(yaw) * wd;
  const m = [x + lx * 0.3, H * 0.6, z + lz * 0.3], tip = [x + lx, H, z + lz];
  pos.push(x - ux, 0, z - uz, x + ux, 0, z + uz, m[0] + ux * 0.6, m[1], m[2] + uz * 0.6, x - ux, 0, z - uz, m[0] + ux * 0.6, m[1], m[2] + uz * 0.6, m[0] - ux * 0.6, m[1], m[2] - uz * 0.6, m[0] - ux * 0.6, m[1], m[2] - uz * 0.6, m[0] + ux * 0.6, m[1], m[2] + uz * 0.6, ...tip);
  for (const s of [0.45, 0.45, 0.85, 0.45, 0.85, 0.85, 0.85, 0.85, 1.25]) col.push(s, s, s); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0); return g; };
const dummy = new THREE.Object3D(), C3 = new THREE.Color();
function scatter(geo, m, n, place, colors, parent = scene) { const im = new THREE.InstancedMesh(geo, m, n); im.receiveShadow = true; im.frustumCulled = false;
  for (let i = 0; i < n; i++) { const [x, y, z, s, ry = rr(i, 41) * 6.28, rx = 0] = place(i); dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); if (colors) im.setColorAt(i, C3.set(colors[Math.floor(rr(i, 43) * colors.length)])); }
  parent.add(im); return im; }
const blocked = (x, z) => (x < 1.6 && Math.abs(z - 1.05) < 0.95 + (x > -1 ? 0.5 : 0)) || (x < -4.5 && x > -19.5 && z > -8.3 && z < 10.8) || Math.hypot(x - 2.15, z + 0.55) < 0.8;
const spot = (i, k, rx, rz, cx = 0, cz = 0) => { for (let t = 0; t < 20; t++) { const x = cx + (rr(i * 20 + t, k) - 0.5) * rx, z = cz + (rr(i * 20 + t, k + 1) - 0.5) * rz; if (!blocked(x, z)) return [x, z]; } return [30, 30]; };
export const grassM = windy(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, color: '#ffffff'}), 0.09, true);
const grass = [
  scatter(bladeGeo(16, 0.3, 0.009, 0.12, 3), grassM, 900, (i) => { const [x, z] = spot(i, 51, 16, 14, 0, 0); return [x, 0, z, 0.6 + rr(i, 53) * 0.7]; }, ['#ffffff']),
  scatter(bladeGeo(10, 0.5, 0.016, 0.2, 9), grassM, 1500, (i) => { const [x, z] = spot(i, 61, 60, 34, 0, -9); return [x, 0, z, 0.7 + rr(i, 63) * 0.9]; }, ['#ffffff']),
];
export const GRASS = {dry: ['#c9a84e', '#b09440', '#ddc068', '#8f9040'], green: ['#6aa832', '#4f9028', '#8ac23c', '#74b438']};
export function tintGrass(u) { for (const im of grass) { for (let i = 0; i < im.count; i++) { const k = Math.floor(rr(i, 43) * 4); C3.set(GRASS.dry[k]).lerp(new THREE.Color(GRASS.green[k]), u); im.setColorAt(i, C3); } im.instanceColor.needsUpdate = true; } }
// young green shoots in the field, only at the end
export const sprouts = scatter(bladeGeo(5, 0.16, 0.012, 0.03, 21), windy(new THREE.MeshStandardMaterial({color: '#7ed040', emissive: '#244800', vertexColors: true, side: THREE.DoubleSide}), 0.05, true), 1100, (i) => { const row = i % 20, k = Math.floor(i / 20); return [-4.8 - k * 0.26, 0.01, (row < 10 ? -0.55 - row * 0.65 : 2.75 + (row - 10) * 0.6) + (rr(i, 3) - 0.5) * 0.08, 0.8 + rr(i, 4) * 0.5]; });
const pebble = new THREE.IcosahedronGeometry(1, 0);
scatter(pebble, mat('#ffffff', 0.95, 0, {flatShading: true}), 900, (i) => { const [x, z] = [(rr(i, 71) - 0.62) * 20, (rr(i, 72) - 0.4) * 10]; const s = 0.012 + rr(i, 73) * rr(i, 74) * 0.05; return [x, s * 0.35, z, s]; }, ['#a07058', '#c09878', '#7a5848', '#d0b098']);
scatter(pebble, mat('#8a7464', 0.95, 0, {flatShading: true}), 40, (i) => { const [x, z] = spot(i, 81, 30, 20, 0, -3); const s = 0.07 + rr(i, 82) * 0.2; return [x, s * 0.35, z, s]; });
const leafLitter = new THREE.CircleGeometry(1, 6); leafLitter.scale(1, 0.4, 1); leafLitter.rotateX(-Math.PI / 2);
scatter(leafLitter, mat('#ffffff', 0.9, 0, {side: THREE.DoubleSide}), 500, (i) => { const a = rr(i, 91) * 6.28, d = Math.sqrt(rr(i, 92)) * 3.2; return [Math.cos(a) * d + 0.4, 0.012 + rr(i, 93) * 0.006, Math.sin(a) * d * 0.7, 0.035 + rr(i, 94) * 0.03]; }, ['#c89a3a', '#a8742a', '#8a8a34', '#d8b448']);

/* ---------- neem leaves: a painted sprig on cards, thousands of them ---------- */
const sprig = canvasTex(256, 256, (c) => {
  c.strokeStyle = '#5a6a24'; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 250); c.quadraticCurveTo(122, 130, 128, 12); c.stroke();
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const y = 224 - i * 27 + (s > 0 ? 10 : 0), a = -0.55 - i * 0.04; c.save(); c.translate(126, y); c.scale(s, 1); c.rotate(a); c.fillStyle = (i + (s > 0 ? 1 : 0)) % 3 ? '#e8f0d8' : '#ffffff'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(42, -21, 100 - i * 5, -4); c.quadraticCurveTo(48, 15, 0, 0); c.fill(); c.strokeStyle = 'rgba(60,80,20,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(2, 0); c.lineTo(88 - i * 5, -4); c.stroke(); c.restore(); }
});
export const leafM = windy(new THREE.MeshStandardMaterial({map: sprig, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75, emissive: '#223c08', emissiveIntensity: 0.55}), 0.14, false);
const farLeafM = windy(new THREE.MeshStandardMaterial({map: sprig, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9, color: '#8aa860'}), 0.1, false);
const card = new THREE.PlaneGeometry(1, 1);
const LEAVES = ['#4e8a24', '#6aa62c', '#3c741e', '#82b834', '#5a9628'];
function foliage(clumps, per, size, m = leafM, seed = 5) {
  const n = clumps.length * per;
  return scatter(card, m, n, (i) => { const [cx, cy, cz, r] = clumps[Math.floor(i / per)], a = rr(i, seed) * 6.28, e = Math.acos(rr(i, seed + 1) * 2 - 1), d = Math.cbrt(rr(i, seed + 2)) * r;
    return [cx + Math.cos(a) * Math.sin(e) * d, cy + Math.cos(e) * d * 0.65, cz + Math.sin(a) * Math.sin(e) * d, size * (0.7 + rr(i, seed + 3) * 0.7), (rr(i, seed + 4) - 0.5) * 2.4, (rr(i, seed + 5) - 0.7) * 1.6]; }, LEAVES);
}

/* ---------- the neem tree ---------- */
const barkTex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#6e503a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { c.strokeStyle = i % 3 ? 'rgba(36,20,12,.5)' : 'rgba(200,170,130,.35)'; c.lineWidth = 1 + rr(i, 2) * 4; const x = rr(i, 3) * w, y = rr(i, 4) * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rr(i, 5) - 0.5) * 16, y + 20, x + (rr(i, 6) - 0.5) * 10, y + 24 + rr(i, 7) * 50); c.stroke(); } }, [2, 1]);
const barkM = mat('#ffffff', 0.95, 0, {map: barkTex});
function limb(pts, r0, r1, parent = scene, seg = 30) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), g = new THREE.TubeGeometry(curve, seg, 1, 12), p = g.attributes.position;
  for (let i = 0; i <= seg; i++) { const q = curve.getPointAt(i / seg), r = lerp(r0, r1, i / seg); for (let j = 0; j <= 12; j++) { const k = i * 13 + j, rough = 1 + (noise(j * 1.7, i * 0.6) - 0.5) * 0.25; p.setXYZ(k, q.x + (p.getX(k) - q.x) * r * rough, q.y + (p.getY(k) - q.y) * r * rough, q.z + (p.getZ(k) - q.z) * r * rough); } }
  g.computeVertexNormals(); return add(g, barkM, 0, 0, 0, parent);
}
const TX = -0.35, TZ = -1.05;
limb([[TX, -0.1, TZ], [TX + 0.06, 0.9, TZ], [TX - 0.05, 1.9, TZ + 0.02], [TX + 0.05, 2.7, TZ]], 0.36, 0.24);
for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + 0.4; limb([[TX + Math.cos(a) * 0.12, 0.5, TZ + Math.sin(a) * 0.12], [TX + Math.cos(a) * 0.4, 0.12, TZ + Math.sin(a) * 0.4], [TX + Math.cos(a) * 0.9, -0.04, TZ + Math.sin(a) * 0.85]], 0.15, 0.03, scene, 12); }
const BR = [[[TX, 2.45, TZ], [-1.1, 3.4, -1.2], [-2.1, 3.9, -0.9]], [[TX, 2.6, TZ], [-0.5, 3.8, -1.7], [-0.9, 4.8, -2.0]], [[TX, 2.6, TZ], [0.4, 3.7, -1.5], [1.1, 4.6, -1.8]], [[TX, 2.4, TZ], [0.8, 3.15, -1.2], [2.3, 3.5, -1.4]], [[TX, 2.7, TZ], [0.0, 3.9, -0.8], [0.1, 4.7, -0.4]]];
for (const b of BR) limb(b, 0.17, 0.045);
export const NEST_AT = V3(1.32, 2.56, 0.42);
// the low branch that carries the nest, drooping out over the front
limb([[TX + 0.1, 2.2, TZ + 0.1], [0.3, 2.9, -0.5], [0.95, 2.82, 0.12], [NEST_AT.x, NEST_AT.y + 0.015, NEST_AT.z], [1.55, 2.4, 0.55]], 0.13, 0.014, scene, 44);
limb([[0.55, 2.88, -0.28], [1.2, 3.05, -0.25], [1.95, 2.95, -0.1]], 0.05, 0.012, scene, 20);
const crown = [...BR.map((b) => [...b[2], 0.95]), ...BR.map((b) => [...b[1], 0.65]), [-1.5, 3.6, -1.6, 0.85], [0.3, 4.2, -1.4, 1.1], [1.7, 3.9, -1.0, 0.8], [-0.4, 4.6, -1.2, 1.0], [-2.4, 3.4, -1.3, 0.6], [2.5, 3.2, -1.3, 0.6], [0.9, 3.45, -0.7, 0.55], [-0.7, 3.4, -0.4, 0.55]];
foliage(crown, 190, 0.36);
foliage([[1.98, 2.98, -0.1, 0.3], [0.5, 3.12, -0.15, 0.34], [-1.7, 3.2, -0.2, 0.4], [1.55, 3.15, -0.35, 0.36]], 80, 0.28, leafM, 31);
foliage([[1.62, 2.38, 0.55, 0.09], [1.0, 2.9, 0.05, 0.14]], 14, 0.22, leafM, 77);

/* ---------- the old well ---------- */
export const WELL = V3(2.15, 0, -0.55);
{ const stones = ['#9a8c78', '#857866', '#ab9e88', '#776a5a'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { const a = (i + (r % 2) * 0.5) / 15 * 6.28, b = box(0.26, 0.115, 0.16, mat(stones[(i * 3 + r) % 4], 0.95), WELL.x + Math.cos(a) * 0.6, 0.06 + r * 0.118, WELL.z + Math.sin(a) * 0.6, scene, 0.03); b.rotation.y = -a + Math.PI / 2; }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, b = box(0.33, 0.075, 0.24, mat(stones[i % 4], 0.9), WELL.x + Math.cos(a) * 0.61, 0.51, WELL.z + Math.sin(a) * 0.61, scene, 0.025); b.rotation.y = -a + Math.PI / 2; }
  const w = add(new THREE.CircleGeometry(0.54, 32), mat('#1c3a40', 0.08, 0.4), WELL.x, 0.36, WELL.z, scene, false); w.rotation.x = -Math.PI / 2; }
// the root-stone he sits on
export const SEAT = V3(0.15, 0, 0.72);
{ const g = new THREE.DodecahedronGeometry(0.3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.9 + noise(p.getX(i) * 9, p.getZ(i) * 9 + p.getY(i) * 5) * 0.2; p.setXYZ(i, p.getX(i) * k * 1.15, p.getY(i) * k * 0.55, p.getZ(i) * k * 0.8); } g.computeVertexNormals(); add(g, mat('#8c7866', 0.95, 0, {flatShading: true}), SEAT.x, 0.1, SEAT.z - 0.14, scene); }

/* ---------- far away: trees, palmyras, hills ---------- */
{ const clumps = []; for (let i = 0; i < 46; i++) { const x = (rr(i, 101) - 0.5) * 70, z = -9 - rr(i, 102) * 20; if (x < -4 && x > -22 && z > -11) continue; clumps.push([x, 1.7 + rr(i, 103), z, 1.1 + rr(i, 104) * 0.9]); cyl(0.09, 0.15, 1.8, barkM, x, 0.9, z, scene, 7); }
  for (const [x, z] of [[7, -5], [10, -2], [8.5, 4], [-3.5, -6.5], [4.6, -7.4], [-24, 4], [-25, -3], [12, -8]]) { clumps.push([x, 2.1, z, 1.3], [x + 0.7, 1.7, z + 0.2, 0.9]); cyl(0.12, 0.2, 2, barkM, x, 1, z, scene, 8); }
  foliage(clumps, 90, 0.7, farLeafM, 111); }
const frond = new THREE.CircleGeometry(1, 12, -0.85, 1.7); { const p = frond.attributes.position; for (let i = 1; i < p.count; i++) if (i % 2 === 0) p.setXY(i, p.getX(i) * 0.55, p.getY(i) * 0.55); frond.computeVertexNormals(); }
const palmM = mat('#4c7430', 0.8, 0, {side: THREE.DoubleSide});
for (const [x, z, h] of [[-16, -9, 6], [-13.8, -9.6, 5], [-21, -1, 6.5], [-23, 7, 5.5], [-9, -10, 6.8], [6, -10, 5.8], [8, -11, 4.8], [-28, 2, 7], [-19, 12, 5.5], [15, -6, 6]]) {
  limb([[x, 0, z], [x + 0.15, h * 0.5, z], [x + 0.05, h, z]], 0.2, 0.13, scene, 10);
  for (let k = 0; k < 14; k++) { const g = group(x + 0.05, h, z); scene.add(g); g.rotation.y = k * 2.4; g.rotation.z = -0.5 + rr(k, h) * 1.3; add(frond, palmM, 0.1, 0, 0, g, false).rotation.x = (rr(k, x) - 0.5) * 0.8; } }
for (const [dist, hgt, col, seed] of [[62, 9, '#7c8a78', 2], [80, 15, '#93a0a6', 7]]) { const g = new THREE.CylinderGeometry(dist, dist, hgt, 160, 8, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), v = (p.getY(i) + hgt / 2) / hgt, west = Math.abs(a) > 2.85 ? 0.35 : 1; p.setY(i, v * hgt * (0.35 + fbm(a * 5 + seed, seed) * 0.95) * west - 0.5); } add(g, new THREE.MeshLambertMaterial({color: col, side: THREE.BackSide}), 0, 0, 0, scene, false); }

/* ---------- puddles, rain, splashes, lightning, falling bits ---------- */
export const puddles = group(0, 0, 0, scene);
const puddleM = new THREE.MeshBasicMaterial({color: '#a9bfd0', transparent: true, opacity: 0.42, depthWrite: false});
for (const [x, z, rx, rz] of [[-0.9, 1.5, 0.6, 0.28], [1.6, 1.35, 0.42, 0.22], [-3.4, 0.9, 0.7, 0.3], [0.4, 2.3, 0.45, 0.2], [-6, 1.2, 0.8, 0.35], [2.9, 0.5, 0.3, 0.2]]) { const m = add(new THREE.CircleGeometry(1, 30), puddleM, x, 0.009, z, puddles, false); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); }
const _o = new THREE.Object3D();
const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.007, 0.34, 0.007), new THREE.MeshBasicMaterial({color: '#d6e2f4', transparent: true, opacity: 0.42, depthWrite: false}), 3200); rain.frustumCulled = false; scene.add(rain);
const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 6, 4), new THREE.MeshBasicMaterial({color: '#e4eefa', transparent: true, opacity: 0.6, depthWrite: false}), 900); splash.frustumCulled = false; scene.add(splash);
export function rainUpdate(t, cam, on) {
  rain.visible = splash.visible = on > 0.01; if (!rain.visible) return; rain.material.opacity = 0.42 * on;
  for (let i = 0; i < rain.count; i++) { const h = 8, x = 0.5 + (rr(i, 1) - 0.5) * 15, z = -0.5 + (rr(i, 2) - 0.5) * 13, y = h - ((t * 9.5 + rr(i, 3) * h) % h); _o.position.set(x - y * 0.2 + 0.8, y, z); _o.rotation.set(0, 0, -0.2); const near = Math.hypot(_o.position.x - cam.x, z - cam.z) < 1.1; _o.scale.setScalar(near ? 0.001 : 0.7 + rr(i, 4) * 0.6); _o.updateMatrix(); rain.setMatrixAt(i, _o.matrix); }
  let k = 0; for (let i = 0; i < 300; i++) { const per = 0.45 + rr(i, 5) * 0.4, ph = ((t + rr(i, 6) * per) % per) / per; if (ph > 0.36) continue; const u = ph / 0.36, x = 0.4 + (rr(i, 7) - 0.5) * 8, z = 0.5 + (rr(i, 8) - 0.5) * 6;
    for (let j = 0; j < 3; j++) { const a = rr(i, 9 + j) * 6.28, s = 0.06 + rr(i, 12 + j) * 0.08; _o.position.set(x + Math.cos(a) * s * u, 0.02 + Math.sin(u * Math.PI) * (0.04 + rr(i, 15 + j) * 0.06), z + Math.sin(a) * s * u); _o.rotation.set(0, 0, 0); _o.scale.setScalar(1 - u * 0.6); _o.updateMatrix(); splash.setMatrixAt(k++, _o.matrix); } }
  splash.count = k; rain.instanceMatrix.needsUpdate = splash.instanceMatrix.needsUpdate = true;
}
// leaves torn off by the wind, or drifting down on a calm day
const flyM = mat('#ffffff', 0.8, 0, {side: THREE.DoubleSide});
const flyer = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 6).scale(1, 0.42, 1), flyM, 160); flyer.frustumCulled = false; scene.add(flyer);
for (let i = 0; i < 160; i++) flyer.setColorAt(i, C3.set(['#8ab030', '#c8b040', '#6a9428', '#b88a30'][i % 4]));
export function leavesUpdate(t, gust) {
  const n = Math.round(14 + gust * 146); flyer.count = n;
  for (let i = 0; i < n; i++) { const speed = 0.12 + gust * 3.4, x = ((rr(i, 201) * 12 + t * speed * (0.6 + rr(i, 202))) % 12) - 5.5, y = 3.4 - ((rr(i, 203) * 3.4 + t * (0.22 + rr(i, 204) * 0.2 + gust * 0.4)) % 3.4), z = (rr(i, 205) - 0.55) * 5;
    _o.position.set(x + Math.sin(t * 2 + i) * 0.15, y, z); _o.rotation.set(t * (1 + rr(i, 206) * 3 + gust * 5) + i, i, Math.sin(t * 2.3 + i)); _o.scale.setScalar(0.03 + rr(i, 207) * 0.022); _o.updateMatrix(); flyer.setMatrixAt(i, _o.matrix); }
  flyer.instanceMatrix.needsUpdate = true;
}
export const bolt = group(0, 0, 0, scene);
{ const m = new THREE.MeshBasicMaterial({color: '#f4f6ff', fog: false, toneMapped: false}); const seg = (a, b, r) => { const d = b.clone().sub(a), o = add(new THREE.CylinderGeometry(r * 0.6, r, d.length(), 5), m, 0, 0, 0, bolt, false); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };
  let p = V3(-6, 16, -24); for (let i = 0; i < 11; i++) { const q = V3(p.x + (rr(i, 31) - 0.45) * 2.4, p.y - 1.4, p.z); seg(p, q, 0.07); if (i % 3 === 1) seg(q, V3(q.x + (rr(i, 32) - 0.5) * 4, q.y - 2.2, q.z), 0.03); p = q; } }
bolt.visible = false;

/* ---------- light ---------- */
export const hemi = new THREE.HemisphereLight('#fff', '#806040', 1.3); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#fff0d0', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 50}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; scene.add(sun, sun.target);
export const MOOD = {
  dry: {sky: 'dry', fog: '#e4d4a8', fogD: 0.016, hemiS: '#fff2d4', hemiG: '#a8683c', hemi: 1.5, sun: '#fff0cc', sunI: 3.1, dir: [-0.35, 0.72, 0.6], tint: '#fff6e4', green: 0, wind: 0.22},
  storm: {sky: 'storm', fog: '#59647c', fogD: 0.03, hemiS: '#a4b8e0', hemiG: '#4a4048', hemi: 1.5, sun: '#b4c8f0', sunI: 1.2, dir: [0.25, 0.7, 0.65], tint: '#b4bed8', green: 0.35, wind: 1},
  after: {sky: 'after', fog: '#cfe2dc', fogD: 0.014, hemiS: '#cfe8ff', hemiG: '#7a6038', hemi: 1.55, sun: '#fff4dc', sunI: 3.0, dir: [0.4, 0.65, 0.65], tint: '#f8fbff', green: 0.85, wind: 0.16},
  dusk: {sky: 'dusk', fog: '#f0945c', fogD: 0.014, hemiS: '#b49cdc', hemiG: '#a8542c', hemi: 1.55, sun: '#ff9c48', sunI: 3.6, dir: [-0.82, 0.34, 0.45], tint: '#ffd6ae', green: 1, wind: 0.2},
};
