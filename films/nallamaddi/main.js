// "Nallamaddi": the water tree. Story time -> picture. Line times come from timing.json / words.json (the voice).
import {THREE, clamp, lerp, ease, span, rr, V, canvas, tex, mat, flat, add, group, cyl, box, ball, limb, softDot, textTex} from './kit.js';
import {textures, skyDome, crown, waterTree, forest, ground, ridges, hut, clayPot, bottle, sprite, board} from './world.js';
import {actor, R, U, billhook, headcloth} from './actors.js';
import {create as monkeyCreate} from '../../library/animals/monkey_painted/v1/adapter.js';
import timing from './timing.json';
import FONT from './node_modules/@expo-google-fonts/noto-sans-telugu/800ExtraBold/NotoSansTelugu_800ExtraBold.ttf';

const W = 1080, H = 1920, FPS = 24, PI = Math.PI, DUR = Math.ceil((timing.duration + 0.9) * FPS) / FPS, L = timing.lines.map((x) => x[0]);
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * SCALE, H * SCALE);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#f0d9a8', 14, 62);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 320);
const hemi = new THREE.HemisphereLight('#fff1d0', '#8a5030', 1.3); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0c8', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004; Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 10, bottom: -6, near: 1, far: 40}); scene.add(sun, sun.target);
const out = canvas(W * SCALE, H * SCALE), oc = out.getContext('2d');

const LOOK = {
  dry: {sky: 'sDry', fog: ['#d9dccb', 15, 62], hemi: ['#cfe4ff', '#8a6648', 1.3], sun: ['#ffe4a6', 2.7], tint: null},
  vista: {sky: 'sVista', fog: ['#cfe2e6', 40, 150], hemi: ['#eaf6ff', '#5a6a30', 1.35], sun: ['#fff0c8', 2.3], tint: null},
  rain: {sky: 'sRain', fog: ['#8da0ac', 12, 55], hemi: ['#cfe0ee', '#3c4a2c', 1.5], sun: ['#bcd0e8', 1.2], tint: 'rgba(40,70,120,.14)'},
  office: {sky: 'sVista', fog: ['#d8e2c8', 18, 60], hemi: ['#fff6e0', '#6a5a30', 1.35], sun: ['#ffefc8', 2.2], tint: null},
  city: {sky: 'sCity', fog: ['#c2bcb4', 8, 42], hemi: ['#e8e6e2', '#55504c', 1.5], sun: ['#fff4e0', 1.7], tint: 'rgba(90,90,100,.10)'},
  dusk: {sky: 'sDusk', fog: ['#c8735a', 14, 62], hemi: ['#ffd0a0', '#4a2c44', 1.15], sun: ['#ffab5c', 2.4], tint: 'rgba(255,120,40,.12)'},
};

let T, SKIES, SET = {}, A = {}, P = {};
function build() {
  T = textures();
  SKIES = {sDry: skyDome([[0, '#3f86cc'], [0.32, '#7ab8e4'], [0.46, '#e9ecd6'], [0.55, '#d8c49a'], [1, '#a88a64']], '255,238,170'),
    sVista: skyDome([[0, '#2f78c8'], [0.3, '#72b4e8'], [0.47, '#e2f2f4'], [1, '#b8d0c0']], '255,246,200'),
    sRain: skyDome([[0, '#2a3348'], [0.3, '#4c5a74'], [0.47, '#94a6b6'], [1, '#5a6a60']]),
    sCity: skyDome([[0, '#8d99a6'], [0.4, '#c4bfb6'], [0.5, '#d6c9b4'], [1, '#888080']], '255,230,190'),
    sDusk: skyDome([[0, '#3a3478'], [0.25, '#8a5890'], [0.4, '#f08a5c'], [0.47, '#ffc070'], [1, '#804040']], '255,190,110')};
  for (const k in SKIES) { SKIES[k].visible = false; scene.add(SKIES[k]); }
  for (const [k, x] of [['F', 0], ['G', 300], ['S', 600], ['O', 900], ['C', 1200]]) { SET[k] = group(scene, x, 0, 0); SET[k].userData.x = x; }
  buildForest(); buildGhats(); buildSection(); buildOffice(); buildCity();
}

/* ================= forest ================= */
const CUT = {y: 0.96, a: 0.72};
function buildForest() {
  const g = SET.F;
  ground(g, T, 'dry'); forest(g, T, {seed: 3}); ridges(g, ['#7d7f72', '#99a096', '#b6c0bc'], {z: -40, h: 8});
  P.hero = waterTree(g, T, {leaves: 520});
  P.plain = group(g, -5.2, 0, -1.4); P.plainTree = waterTree(P.plain, T, {seed: 4, ridge: false, R0: 0.4, H: 5.4, leaves: 300});
  waterTree(group(g, 4.6, 0, -4.5), T, {seed: 7, R0: 0.42, H: 6.8, leaves: 300}); waterTree(group(g, -2.6, 0, -7), T, {seed: 9, R0: 0.4, H: 6, leaves: 240});
  // the gash in the bark
  const gash = (tree, parent) => { const gg = group(parent); const at = tree.surface(CUT.y, CUT.a, 0.012); gg.position.copy(at); gg.rotation.y = CUT.a; gg.rotation.z = -0.5;
    const d = add(gg, new THREE.CircleGeometry(1, 24), flat('#1c0d06'), 0, 0, 0.004, false); d.scale.set(0.17, 0.045, 1); const lip = add(gg, new THREE.RingGeometry(0.82, 1.18, 28), flat('#e8b476'), 0, 0, 0.006, false); lip.scale.set(0.18, 0.055, 1); return gg; };
  P.gash = gash(P.hero, g); P.gash2 = gash(P.plainTree, P.plain);
  P.chips = []; for (let i = 0; i < 16; i++) { const c = box(g, 0.05, 0.02, 0.035, mat(i % 2 ? '#e0a868' : '#8a6040'), 0, 0, 0); P.chips.push(c); }
  P.stream = makeStream(g); P.puddle = add(g, new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({color: '#58b4e0', transparent: true, opacity: 0.8, roughness: 0.12, depthWrite: false}), 0, 0.02, 0, false); P.puddle.rotation.x = -PI / 2;
  A.man = actor(g, 'kanna'); A.woman = actor(g, 'ellamma'); A.child = actor(g, 'pilla');
  P.huts = group(g); hut(P.huts, -2.7, -4.4, 0.35, 1.05); hut(P.huts, 1.7, -7.2, -0.2, 1.1); hut(P.huts, 4.0, -3.2, -0.5, 0.9);
  for (let i = 0; i < 5; i++) clayPot(P.huts, -1.7 + i * 0.22, 0, -2.6 - (i % 2) * 0.25, 0.8);
  P.fire = group(P.huts, -1.9, 0, -0.6); for (let i = 0; i < 5; i++) limb(P.fire, V(Math.cos(i * 1.26) * 0.25, 0.03, Math.sin(i * 1.26) * 0.25), V(0, 0.14, 0), 0.035, 0.02, mat('#5a3418')); P.flame = sprite(P.fire, T.glow, 0, 0.2, 0, 0.45, 0.9);
  P.pot = clayPot(g, 0.86, 0, 0.98, 1.0);
  P.monkey = monkeyCreate(); P.monkey.object.traverse((n) => { if (n.isMesh) n.castShadow = true; }); g.add(P.monkey.object);
  limb(g, V(-0.2, 3.0, 0.2), V(-1.55, 3.15, 0.75), 0.13, 0.07, P.hero.barkM);
  P.tap = group(g); const at = P.hero.surface(1.35, 0.55, 0); P.tap.position.copy(at); P.tap.rotation.y = 0.55;
  const brass = mat('#e0a82e', {metalness: 0.55, roughness: 0.3, emissive: '#5a3a05'}); const p1 = cyl(P.tap, 0.055, 0.055, 0.24, brass, 0, 0, 0.1); p1.rotation.x = PI / 2; cyl(P.tap, 0.045, 0.055, 0.14, brass, 0, -0.07, 0.21); cyl(P.tap, 0.015, 0.015, 0.11, brass, 0, 0.08, 0.17); box(P.tap, 0.17, 0.035, 0.035, mat('#c83a2a'), 0, 0.14, 0.17);
  P.ting = sprite(P.tap, T.glow, 0, 0.08, 0.3, 0.3, 0.5, THREE.AdditiveBlending);
  // glowing marks over the cracks and the ridge
  const line = (a, y0, y1, color) => { const pts = []; for (let i = 0; i <= 24; i++) { const y = lerp(y0, y1, i / 24); pts.push(P.hero.surface(y, a + Math.sin(y * 7) * 0.02, 0.03)); } const m = add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.026, 8), flat(color, {transparent: true, toneMapped: false, depthWrite: false}), 0, 0, 0, false); return m; };
  P.cracks = [line(0.5, 1.0, 2.6, '#ffe45a'), line(0.78, 0.8, 2.2, '#ffe45a'), line(-0.34, 1.2, 2.8, '#ffe45a')];
  P.ridge = [line(-0.15, 1.1, 2.9, '#66e6ff'), line(0.25, 1.1, 2.9, '#66e6ff')];
  P.lab1 = board(g, 'లోతైన చీలికలు', 0.22, 2.55, 0.95, 1.35, {h: 220, size: 130, bg: '#ffe45a', color: '#3a2008'});
  P.lab2 = board(g, 'ఉబ్బిన బెరడు', 0.0, 1.22, 1.1, 1.25, {h: 220, size: 130, bg: '#7fe9ff', color: '#062a3a'});
  P.name = board(g, 'నల్లమద్ది', 0.05, 2.35, 1.25, 1.9, {size: 180});
  // sun heat, dust, birds, butterflies, falling leaves
  P.motes = []; for (let i = 0; i < 46; i++) P.motes.push(sprite(g, T.dust, 0, 0, 0, 0.05, 0.6));
  P.fall = []; const lg = new THREE.PlaneGeometry(0.13, 0.08); for (let i = 0; i < 60; i++) P.fall.push(add(g, lg, mat(['#d9a02e', '#b4641c', '#d8b84a'][i % 3], {side: THREE.DoubleSide}), 0, 0, 0, false));
  P.birds = []; for (let i = 0; i < 5; i++) { const b = group(g); const wing = mat('#3a2a2a', {side: THREE.DoubleSide}); b.userData.w = [-1, 1].map((s) => { const p = group(b); const w = add(p, new THREE.PlaneGeometry(0.32, 0.1), wing, s * 0.16, 0, 0, false); return [p, s]; }); P.birds.push(b); }
  P.bottles = []; for (let i = 0; i < 6; i++) P.bottles.push(bottle(g, -0.1 + i * 0.2, 0.42, 1.32, 0.9));
  P.plank = box(g, 1.34, 0.07, 0.34, mat('#8a5a2e'), 0.4, 0.385, 1.32); P.legs = [box(g, 0.09, 0.36, 0.28, mat('#6a4220'), -0.16, 0.18, 1.32), box(g, 0.09, 0.36, 0.28, mat('#6a4220'), 0.96, 0.18, 1.32)];
  P.nums = []; for (let i = 0; i < 6; i++) P.nums.push(board(g, String(i + 1), -0.1 + i * 0.2, 1.03, 1.34, 0.17, {w: 256, h: 256, size: 170, bg: i >= 3 ? '#1f7fd0' : '#7a4a22'}));
  P.litres = board(g, '4 – 6 లీటర్లు', 0.4, 1.5, 1.3, 1.1, {size: 150, bg: '#1f7fd0', color: '#ffffff', border: '#ffffff'});
  P.veins = group(g); for (const [x, z, h] of [[0, 0, 5], [-5.2, -1.4, 4.4], [4.6, -4.5, 5.4], [-2.6, -7, 4.8]]) for (let k = 0; k < 9; k++) sprite(P.veins, T.blue, x, 0.3 + k * h / 9, z + 0.62, 0.34, 0.9, THREE.AdditiveBlending).userData.k = k;
}
function makeStream(g) {
  const grp = group(g), water = new THREE.MeshStandardMaterial({color: '#aee6ff', emissive: '#3b9fd0', emissiveIntensity: 0.55, roughness: 0.08, transparent: true, opacity: 0.88});
  const drops = []; for (let i = 0; i < 90; i++) drops.push(add(grp, new THREE.SphereGeometry(1, 8, 6), water, 0, 0, 0, false));
  let tube = null; const splash = add(grp, new THREE.RingGeometry(0.8, 1, 32), flat('#ffffff', {transparent: true, depthWrite: false}), 0, 0, 0, false); splash.rotation.x = -PI / 2;
  return {grp, set(t, from, to, u, strength = 1) { grp.visible = u > 0; if (!grp.visible) return; const dir = V(Math.sin(CUT.a), 0, Math.cos(CUT.a)); const mid = from.clone().addScaledVector(dir, from.distanceTo(to) * 0.55); mid.y = from.y + 0.05;
    const c = new THREE.QuadraticBezierCurve3(from, mid, to); const pts = []; for (let i = 0; i <= 20; i++) { const s = Math.min(i / 20, u); const p = c.getPoint(s); p.x += Math.sin(t * 23 + i * 1.3) * 0.006; p.z += Math.cos(t * 19 + i) * 0.006; pts.push(p); }
    if (tube) { grp.remove(tube); tube.geometry.dispose(); } tube = add(grp, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03 * strength, 10), water, 0, 0, 0, false);
    drops.forEach((d, i) => { const s = (t * 1.7 + rr(i, 51)) % 1, main = i < 55; const p = c.getPoint(Math.min(s, u)); if (main) { p.x += (rr(i, 52) - 0.5) * 0.09 * (0.3 + s); p.y += (rr(i, 53) - 0.5) * 0.09; p.z += (rr(i, 54) - 0.5) * 0.09 * (0.3 + s); d.scale.setScalar((0.008 + rr(i, 55) * 0.016) * strength); }
      else { const k = (t * 2.2 + rr(i, 56)) % 1, a = rr(i, 57) * 6.28; p.copy(to).add(V(Math.cos(a) * k * 0.3, Math.sin(k * PI) * 0.18 * rr(i, 58), Math.sin(a) * k * 0.3)); d.scale.setScalar(0.016 * (1 - k) * strength); } d.position.copy(p); d.visible = u > 0.95 || main; });
    splash.visible = u > 0.95; const k = (t * 2.4) % 1; splash.position.copy(to).y += 0.02; splash.scale.setScalar(0.05 + k * 0.22); splash.material.opacity = 0.8 * (1 - k);
  }};
}

/* ================= river hills ================= */
function buildGhats() {
  const g = SET.G; ground(g, T, 'wet', 260);
  const hillM = [mat('#4f7a2c', {flatShading: true}), mat('#628c34', {flatShading: true}), mat('#3f6a30', {flatShading: true})];
  const blobG = new THREE.IcosahedronGeometry(1, 0), n = 2600, trees = new THREE.InstancedMesh(blobG, mat('#ffffff', {flatShading: true}), n), o = new THREE.Object3D(), col = new THREE.Color(); let k = 0;
  const hills = [[-13, -8, 11, 9], [13, -14, 12, 11], [-10, -28, 13, 14], [12, -34, 14, 13], [-2, -52, 18, 16], [-26, -40, 16, 15], [27, -40, 17, 14], [-22, 6, 12, 7], [23, 4, 12, 8]];
  hills.forEach(([x, z, r, h], i) => { const geo = new THREE.ConeGeometry(r, h, 30, 10); const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const px = p.getX(j), py = p.getY(j), pz = p.getZ(j), f = 1 + Math.sin(px * 0.7 + i) * 0.1 + Math.sin(pz * 0.9) * 0.1; p.setXYZ(j, px * f, py, pz * f); } geo.computeVertexNormals(); add(g, geo, hillM[i % 3], x, h / 2 - 0.4, z, false);
    for (let j = 0; j < 290 && k < n; j++) { const u = rr(j, i + 61), a = rr(j, i + 62) * 6.28, rad = r * (1 - u) * 1.02, s = 0.28 + rr(j, i + 63) * 0.42; o.position.set(x + Math.cos(a) * rad, u * h - 0.3 + s * 0.4, z + Math.sin(a) * rad); o.scale.set(s, s * 1.15, s); o.rotation.set(0, a, 0); o.updateMatrix(); trees.setMatrixAt(k, o.matrix); trees.setColorAt(k, col.set(['#3f7a26', '#5c9433', '#7ba33a', '#9c8c34', '#356a2a'][j % 5])); k++; } });
  trees.count = k; g.add(trees);
  const rx = (z) => Math.sin(z * 0.085) * 4.2; const geo = new THREE.PlaneGeometry(9, 130, 6, 130); const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const z = -(p.getY(j)) - 25, x = p.getX(j) + rx(z); p.setXYZ(j, x, 0.05, z); } geo.computeVertexNormals();
  add(g, geo, new THREE.MeshStandardMaterial({color: '#3fa0c4', roughness: 0.15, metalness: 0.2, emissive: '#0d4860', side: THREE.DoubleSide}), 0, 0, 0, false);
  P.glint = []; for (let i = 0; i < 110; i++) { const m = add(g, new THREE.PlaneGeometry(0.5, 0.05), flat('#e8fbff', {transparent: true, opacity: 0.7}), 0, 0.09, 0, false); m.rotation.x = -PI / 2; P.glint.push(m); }
  P.rx = rx;
  P.boat = group(g); const hullM = mat('#8a4a22'); const hull = box(P.boat, 1.3, 0.45, 3.2, hullM, 0, 0.3, 0); const nose = add(P.boat, new THREE.ConeGeometry(0.66, 1.1, 4), hullM, 0, 0.3, -2.1); nose.rotation.x = -PI / 2; nose.rotation.y = PI / 4; nose.scale.set(1, 1, 0.45);
  for (const x of [-0.5, 0.5]) for (const z of [-0.6, 0.9]) cyl(P.boat, 0.04, 0.04, 1.1, mat('#e8dcc0'), x, 1.0, z, 6); box(P.boat, 1.35, 0.12, 2.0, mat('#c84a30'), 0, 1.6, 0.15);
  for (let i = 0; i < 4; i++) { ball(P.boat, 0.17, mat(['#e8b030', '#d04060', '#3a78c8', '#f0f0f0'][i]), (i % 2 ? 0.3 : -0.3), 0.75, -0.7 + i * 0.45); ball(P.boat, 0.12, mat('#a86a48'), (i % 2 ? 0.3 : -0.3), 1.0, -0.7 + i * 0.45); }
  P.g1 = board(g, 'తూర్పు కనుమలు', 0, 16.0, -20, 14, {size: 150, bg: '#7a4a22'});
  P.g2 = board(g, 'పాపికొండలు', 0.3, 7.0, -10, 4.6, {size: 170});
  P.g3 = board(g, 'మారేడుమిల్లి', 0.0, 8.4, -10, 4.8, {size: 170, bg: '#2f6a3a', border: '#12300c'});
  P.gbirds = []; for (let i = 0; i < 9; i++) P.gbirds.push(sprite(g, softDot('255,255,255', 1), 0, 0, 0, 0.35, 0.95));
}

/* ================= soil cutaway ================= */
function buildSection() {
  const g = SET.S;
  P.sGroundMat = new THREE.MeshBasicMaterial({toneMapped: false, fog: false, map: tex(1024, 512, (c, w, h) => { const cols = ['#7a4a26', '#8a5830', '#6a3c22', '#56301c']; cols.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, i * 120); for (let x = 0; x <= w; x += 40) c.lineTo(x, i * 120 + Math.sin(x * 0.012 + i * 2) * 14); c.lineTo(w, h); c.lineTo(0, h); c.fill(); });
    for (let i = 0; i < 260; i++) { c.fillStyle = ['#a8886a', '#5a3a24', '#c2a070'][i % 3]; c.beginPath(); c.ellipse(rr(i, 71) * w, 40 + rr(i, 72) * h, 4 + rr(i, 73) * 15, 3 + rr(i, 74) * 8, 0, 0, 7); c.fill(); } })});
  add(g, new THREE.PlaneGeometry(16, 8), P.sGroundMat, 0, -4, 0, false);
  P.grassStrip = box(g, 16, 0.16, 0.5, mat('#5f9a2c'), 0, 0.0, -0.15);
  for (let i = 0; i < 110; i++) { const b = add(g, new THREE.ConeGeometry(0.04, 0.3 + rr(i, 75) * 0.2, 4), P.grassStrip.material, -6 + i * 0.11, 0.2, rr(i, 76) * 0.1 - 0.1, false); b.rotation.z = (rr(i, 77) - 0.5) * 0.6; }
  const rootM = new THREE.MeshBasicMaterial({color: '#d9ab78', toneMapped: false, fog: false});
  P.paths = [[[0, -0.1], [-0.5, -0.8], [-1.5, -1.3], [-2.3, -2.2], [-2.7, -3.0]], [[0, -0.1], [-0.2, -1.1], [-0.7, -2.0], [-0.8, -3.2]], [[0, -0.1], [0.15, -1.3], [0.05, -2.4], [0.3, -3.4]], [[0, -0.1], [0.6, -0.9], [1.0, -1.9], [1.6, -2.9]], [[0, -0.1], [0.8, -0.6], [1.8, -0.95], [2.8, -1.9]]]
    .map((pts) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0.08))));
  P.paths.forEach((c, i) => { for (let s = 0; s < 10; s++) limb(g, c.getPoint(s / 10), c.getPoint((s + 1) / 10), 0.17 * (1 - s / 11), 0.17 * (1 - (s + 1) / 11), rootM); const p = c.getPoint(0.55), side = i < 2 ? -1 : 1; limb(g, p, p.clone().add(V(side * 0.55, -0.45, 0)), 0.05, 0.012, rootM); });
  P.inner = canvas(512, 1400); P.innerT = new THREE.CanvasTexture(P.inner); P.innerT.colorSpace = THREE.SRGBColorSpace;
  add(g, new THREE.PlaneGeometry(1.5, 4.1), new THREE.MeshBasicMaterial({map: P.innerT, transparent: true, toneMapped: false, fog: false}), 0, 1.98, 0.14, false);
  const barkM = new THREE.MeshBasicMaterial({map: T.bark, color: '#d8c8bc', toneMapped: false, fog: false});
  const tips = []; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, y = 3.6 + i * 0.2, end = V(s * (1.0 + (i % 3) * 0.55), y + 0.9 + (i % 3) * 0.35, (i % 3) * 0.2 - 0.2); limb(g, V(s * 0.3, y, 0), end, 0.2, 0.05, barkM); tips.push([end, 0.85]); }
  limb(g, V(0, 3.9, 0), V(0.1, 5.8, 0), 0.34, 0.07, barkM); tips.push([V(0.1, 5.8, 0), 1.0]);
  P.sCrown = crown(g, T.leafGreen, tips, 620, 0.66, 81);
  const rm = flat('#cfe6ff', {transparent: true, opacity: 0.6}); P.rain = []; for (let i = 0; i < 420; i++) P.rain.push(add(g, new THREE.BoxGeometry(0.012, 0.34, 0.012), rm, 0, 0, 0, false));
  P.seep = []; for (let i = 0; i < 70; i++) P.seep.push(sprite(g, T.blue, 0, 0, 0.3, 0.2, 1));
  P.cloud = group(g); for (let i = 0; i < 16; i++) ball(P.cloud, 0.5 + rr(i, 82) * 0.4, flat('#7d8898', {fog: false}), -3.4 + i * 0.46, 8.0 + rr(i, 83) * 0.5, -1);
  P.hot = sprite(g, softDot('255,200,90', 1), 2.0, 7.4, -1.5, 3.4, 1);
  P.sl1 = board(g, 'వర్షాకాలం', -1.9, 1.5, 0.8, 2.3, {size: 160, bg: '#1f5f9a', color: '#fff'});
  P.sl2 = board(g, 'వేసవి', 1.6, 2.3, 0.8, 1.5, {size: 170, bg: '#c8641c', color: '#fff'});
}
function drawInner(t, level, warm) {
  const c = P.inner.getContext('2d'), w = 512, h = 1400; c.clearRect(0, 0, w, h);
  const shape = () => { c.beginPath(); c.moveTo(20, h); c.bezierCurveTo(110, h - 160, 80, 500, 100, 0); c.lineTo(412, 0); c.bezierCurveTo(432, 500, 402, h - 160, 492, h); c.closePath(); };
  shape(); c.fillStyle = '#5d4636'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#2b1a10'; c.stroke(); c.save(); shape(); c.clip();
  c.fillStyle = '#e8c496'; c.beginPath(); c.roundRect(130, -20, 252, h + 40, 60); c.fill();
  c.strokeStyle = 'rgba(150,95,50,.5)'; c.lineWidth = 4; for (let i = 0; i < 11; i++) { const x = 146 + i * 22; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 10, 400, x - 12, 900, x + 4, h); c.stroke(); }
  const top = h - 90 - level * (h - 330);
  c.save(); c.beginPath(); c.roundRect(168, 150, 176, h - 200, 88); c.fillStyle = '#c99c6a'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#8a5a30'; c.stroke(); c.clip();
  const gr = c.createLinearGradient(0, top, 0, h); gr.addColorStop(0, '#8fe4ff'); gr.addColorStop(1, '#1676c4'); c.fillStyle = gr; c.beginPath(); c.moveTo(160, h); for (let x = 160; x <= 352; x += 8) c.lineTo(x, top + Math.sin(x * 0.06 + t * 4) * 9); c.lineTo(352, h); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 26; i++) { const y = h - ((t * (60 + rr(i, 91) * 90) + rr(i, 92) * h) % Math.max(60, h - top - 20)); c.beginPath(); c.arc(185 + rr(i, 93) * 140, y, 4 + rr(i, 94) * 8, 0, 7); c.fill(); }
  c.restore(); c.restore(); P.innerT.needsUpdate = true;
}

/* ================= forest office corner ================= */
function buildOffice() {
  const g = SET.O; ground(g, T, 'wet'); forest(g, T, {green: true, seed: 12, n: 70, clear: 6}); ridges(g, ['#6f9460', '#8cab80', '#adc4a8'], {z: -38, h: 7, seed: 5});
  const wall = group(g, -0.2, 0, -3.3); box(wall, 4.6, 2.7, 0.2, mat('#e2cfa0'), 0, 1.35, 0); box(wall, 4.6, 0.55, 0.22, mat('#2f6a3a'), 0, 0.27, 0.01);
  const roof = add(wall, new THREE.ConeGeometry(3.6, 1.3, 4), mat('#9a4a30', {flatShading: true}), 0, 3.3, -0.2); roof.rotation.y = PI / 4; roof.scale.set(1, 1, 0.45);
  for (const x of [-1.5, 1.5]) { box(wall, 0.8, 0.95, 0.06, mat('#5a3418'), x, 1.55, 0.11); box(wall, 0.66, 0.81, 0.04, mat('#9ad0e8'), x, 1.55, 0.14); box(wall, 0.05, 0.81, 0.02, mat('#5a3418'), x, 1.55, 0.17); }
  board(wall, 'ఆంధ్రప్రదేశ్ అటవీ శాఖ', 0, 2.42, 0.35, 3.3, {h: 230, size: 120, bg: '#2f6a3a', color: '#fff8d8', border: '#e8c060'});
  P.table = group(g, 0.25, 0, 0.55); box(P.table, 1.5, 0.08, 0.8, mat('#8a5a2e'), 0, 0.62, 0); for (const x of [-0.65, 0.65]) for (const z of [-0.3, 0.3]) box(P.table, 0.08, 0.6, 0.08, mat('#6a4220'), x, 0.3, z);
  for (let i = 0; i < 3; i++) box(P.table, 0.3, 0.07, 0.22, mat(['#a8342a', '#2f5a8a', '#c89a2a'][i]), -0.54, 0.7 + i * 0.07, -0.18);
  const page = tex(1024, 700, (c, w, h) => { c.fillStyle = '#fbf2da'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8b890'; c.lineWidth = 3; for (let y = 90; y < h; y += 52) { c.beginPath(); c.moveTo(30, y); c.lineTo(w - 30, y); c.stroke(); } c.fillStyle = '#6a5030'; c.fillRect(w / 2 - 4, 0, 8, h);
    c.fillStyle = '#7a4a22'; c.fillRect(205, 300, 60, 290); c.fillStyle = '#4f8a2a'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(235 + (rr(i, 95) - 0.5) * 300, 250 + (rr(i, 96) - 0.5) * 220, 44, 0, 7); c.fill(); } c.fillStyle = '#3aa0e0'; c.beginPath(); c.moveTo(235, 380); c.quadraticCurveTo(290, 455, 235, 480); c.quadraticCurveTo(180, 455, 235, 380); c.fill();
    c.fillStyle = '#2a1a10'; c.textAlign = 'center'; c.font = '800 74px Telu'; c.fillText('నల్లమద్ది', 770, 170); c.font = '700 54px Telu'; c.fillText('Indian Laurel', 770, 260); c.font = 'italic 700 40px serif'; c.fillText('Terminalia elliptica', 770, 325);
    c.font = '700 50px Telu'; c.fillText('కాండంలో నీటి నిల్వ', 770, 440); c.strokeStyle = '#b82a20'; c.lineWidth = 10; c.save(); c.translate(770, 565); c.rotate(-0.12); c.strokeRect(-150, -52, 300, 104); c.fillStyle = '#b82a20'; c.fillText('నమోదు ✓', 0, 18); c.restore(); });
  P.book = add(g, new THREE.PlaneGeometry(0.82, 0.56), new THREE.MeshBasicMaterial({map: page, toneMapped: false}), 0.42, 0.675, 0.62, true); P.book.rotation.x = -PI / 2;
  P.bigPage = add(g, new THREE.PlaneGeometry(1.5, 1.025), new THREE.MeshBasicMaterial({map: page, toneMapped: false, fog: false}), 0.25, 1.25, 1.3, false);
  A.officer = actor(g, 'officer');
  waterTree(group(g, -2.4, 0, -1.0), T, {seed: 15, leaf: 'leafGreen', H: 5, R0: 0.34, leaves: 260});
}

/* ================= city ================= */
function buildCity() {
  const g = SET.C;
  const road = add(g, new THREE.PlaneGeometry(70, 70), mat('#77736f'), 0, 0, 0, false); road.rotation.x = -PI / 2;
  const win = (base) => tex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let y = 20; y < h - 20; y += 46) for (let x = 18; x < w - 30; x += 46) { c.fillStyle = rr(x, y) > 0.75 ? '#e8d9a0' : '#56636e'; c.fillRect(x, y, 30, 30); } });
  const Ts = ['#9a9690', '#b0aaa0', '#888a8e', '#a89c92'].map((b) => new THREE.MeshStandardMaterial({map: win(b), roughness: 0.9}));
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2) % 8, h = 4 + rr(i, 101) * 9; const x = i < 34 ? side * (3.4 + Math.floor(i / 16) * 2.8 + rr(i, 102)) : (rr(i, 103) - 0.5) * 16; const z = i < 34 ? -row * 3.6 + 1 : -27 - rr(i, 104) * 6; box(g, 2.2, h, 2.4, Ts[i % 4], x, h / 2, z); box(g, 0.6, 0.5, 0.6, mat('#666'), x, h + 0.25, z); }
  for (let i = 0; i < 9; i++) box(g, 0.16, 0.02, 1.1, flat('#e8e0c0'), -0.9, 0.012, 2 - i * 2.6);
  P.cars = []; for (let i = 0; i < 6; i++) { const c = group(g); const col = ['#c83a2a', '#e8c030', '#3a6ab0', '#e8e8e8', '#3a8a50', '#e8c030'][i]; box(c, 0.95, 0.5, 1.7, mat(col, {roughness: 0.35, metalness: 0.3}), 0, 0.48, 0); box(c, 0.85, 0.38, 0.9, mat('#b8d4e0', {roughness: 0.2}), 0, 0.9, -0.1); for (const x of [-0.46, 0.46]) for (const z of [-0.55, 0.55]) { const w = cyl(c, 0.2, 0.2, 0.14, mat('#1c1c1c'), x, 0.2, z, 14); w.rotation.z = PI / 2; } P.cars.push(c); }
  for (const x of [-2.4, 2.5]) { cyl(g, 0.05, 0.07, 3.6, mat('#444'), x, 1.8, -2.5, 8); for (let k = 0; k < 3; k++) { const a = V(x, 3.4 - k * 0.14, -2.5), b = V(-x, 3.2 - k * 0.14, -6); limb(g, a, b, 0.008, 0.008, flat('#222'), 4); } }
  A.city = actor(g, 'mani'); A.p2 = actor(g, 'sharma'); A.p3 = actor(g, 'pushpa');
  
  P.smog = []; for (let i = 0; i < 26; i++) P.smog.push(sprite(g, T.smoke, 0, 0, 0, 0.9, 0.16));
}

/* ================= story ================= */
const water = () => P.hero.surface(CUT.y, CUT.a, 0.01);
// shots: [start, set, look, camFrom, atFrom, camTo, atTo, fov]
const SH = [
  [0, 'F', 'dry', [3.0, 4.6, 11.5], [0.9, 2.3, 0], [2.3, 2.5, 7.6], [1.2, 1.6, 0.2]],
  [2.3, 'F', 'dry', [2.5, 1.35, 5.4], [2.3, 1.15, 0.5], [2.1, 1.3, 4.4], [2.0, 1.15, 0.5]],
  [L[1], 'F', 'dry', [2.3, 1.7, 7.2], [0.9, 1.45, 0], [1.7, 1.55, 5.6], [0.8, 1.3, 0]],
  [5.12, 'F', 'dry', [1.8, 1.45, 5.0], [1.05, 1.35, 0.4], [1.5, 1.45, 4.4], [0.95, 1.3, 0.4]],
  [6.83, 'F', 'dry', [0.7, 1.7, 5.4], [0.85, 1.25, 0.4], [1.0, 1.45, 4.4], [0.75, 1.15, 0.4]],
  [L[2], 'F', 'dry', [1.6, 1.4, 4.5], [0.85, 1.12, 0.45], [1.45, 1.22, 3.8], [0.82, 1.05, 0.45]],
  [10.25, 'F', 'dry', [2.3, 1.75, 5.9], [0.7, 1.15, 0.3], [1.9, 1.6, 5.2], [0.75, 1.05, 0.3]],
  [11.5, 'F', 'dry', [0.1, 1.45, 4.1], [0.85, 0.95, 0.4], [0.35, 1.3, 3.5], [0.9, 0.95, 0.4]],
  [L[3], 'F', 'dry', [1.3, 1.9, 5.6], [0.5, 1.55, 0.2], [0.9, 3.4, 10.5], [0.2, 2.4, 0]],
  [L[4], 'G', 'vista', [3, 19, 30], [0, 8, -20], [1, 14, 22], [0, 7, -20]],
  [15.95, 'G', 'vista', [3.5, 4.2, 9], [0.5, 2.8, -10], [1.5, 3.4, 3.5], [0, 3.0, -12]],
  [16.62, 'G', 'vista', [-5, 6.5, 10], [1, 5.2, -12], [-2, 6.0, 5], [2, 5.0, -14]],
  [18.2, 'F', 'dry', [0.6, 0.7, 6.4], [0, 3.0, 0], [0.2, 1.7, 7.4], [0, 2.55, 0]],
  [L[5], 'F', 'dry', [1.0, 2.5, 8.2], [0.2, 1.2, -0.3], [0.6, 2.0, 6.4], [0.35, 1.15, 0]],
  [23.6, 'F', 'dry', [2.2, 1.7, 4.6], [0.55, 1.1, 0.4], [1.7, 1.55, 3.9], [0.55, 1.1, 0.4]],
  [L[6], 'F', 'dry', [-2.6, 1.9, 6.4], [-4.4, 1.5, -1.1], [-3.4, 1.6, 4.6], [-4.5, 1.25, -1.0]],
  [27.53, 'F', 'dry', [-3.3, 1.55, 3.9], [-4.4, 1.1, -0.8], [-3.5, 1.45, 3.2], [-4.4, 1.08, -0.8]],
  [L[7], 'F', 'dry', [0.6, 1.3, 5.0], [0.1, 1.6, 0], [1.0, 1.9, 4.3], [0.15, 1.75, 0]],
  [31.95, 'F', 'dry', [-1.6, 1.9, 4.6], [0, 1.65, 0], [-0.8, 1.7, 4.1], [0, 1.6, 0]],
  [L[8], 'F', 'dry', [2.4, 1.7, 5.6], [0.6, 1.35, 0.2], [1.9, 1.6, 4.8], [0.6, 1.3, 0.2]],
  [36.1, 'F', 'dry', [-0.1, 1.5, 6.2], [0.6, 1.1, 0.5], [0.3, 1.4, 5.4], [0.65, 1.05, 0.5]],
  [L[9], 'S', 'rain', [0, 3.0, 15.4], [0, 2.3, 0], [0, 2.5, 14], [0, 2.0, 0]],
  [39.6, 'S', 'rain', [-1.0, -0.6, 8.2], [0, -0.9, 0], [0.3, -0.9, 7.2], [0, -0.8, 0]],
  [41.35, 'S', 'rain', [0.4, 1.2, 8.4], [0, 1.4, 0], [0, 2.3, 7.2], [0, 2.2, 0]],
  [L[10], 'S', 'dry', [0.4, 4.0, 14.5], [0, 3.0, 0], [0, 3.6, 13], [0, 2.8, 0]],
  [46.4, 'S', 'dry', [0.9, 2.0, 7.8], [0, 1.8, 0], [0.2, 1.8, 6.4], [0, 1.7, 0]],
  [L[11], 'O', 'office', [1.2, 2.2, 8.6], [0, 1.45, -1], [0.7, 1.8, 6.4], [0, 1.35, -0.6]],
  [51.3, 'O', 'office', [0.35, 1.7, 5.2], [0.25, 1.45, 1.0], [0.28, 1.58, 4.5], [0.25, 1.42, 1.0]],
  [53.4, 'O', 'office', [-1.5, 2.0, 6.0], [-0.2, 1.35, 0], [-0.9, 1.85, 5.4], [-0.15, 1.3, 0]],
  [L[12], 'F', 'dry', [1.6, 1.9, 6.2], [0.45, 0.9, 0.8], [1.1, 1.7, 5.4], [0.45, 0.85, 0.9]],
  [56.55, 'F', 'dry', [0.0, 1.55, 5.2], [0.4, 0.85, 1.2], [0.5, 1.5, 4.8], [0.42, 0.85, 1.2]],
  [59.0, 'F', 'dry', [2.6, 2.1, 6.2], [0.45, 1.2, 0.6], [2.1, 1.9, 5.8], [0.45, 1.2, 0.6]],
  [L[13], 'C', 'city', [1.1, 2.8, 7.4], [0.1, 1.6, -1], [0.5, 1.7, 4.9], [0.15, 1.25, 0.2]],
  [63.0, 'C', 'city', [0.15, 1.3, 3.8], [0.05, 1.05, 0.5], [0.05, 1.22, 3.1], [0.08, 1.0, 0.5]],
  [64.55, 'C', 'city', [-1.5, 1.2, 4.6], [0.1, 1.05, 0.5], [-1.1, 1.35, 5.2], [0.1, 1.1, 0.3]],
  [L[14], 'F', 'dusk', [-0.2, 1.5, 6.6], [0.38, 1.15, 0.5], [0.1, 1.7, 7.4], [0.38, 1.25, 0.4]],
  [68.25, 'F', 'dusk', [0.8, 2.6, 8.5], [0, 1.9, -0.5], [0.3, 6.4, 17.5], [-0.3, 2.6, -2]],
];

function acting(t, camera) {
  const tint = LOOK[cur[2]].tint, lk = {tint}; for (const a of Object.values(A)) { a.g.visible = false; }
  const hat = {over: headcloth}, k = (v) => ({...lk, ...v});
  const inF = cur[1] === 'F';
  if (inF) {
    if (t < L[1]) { const x = lerp(2.9, 2.0, span(t, 0, 1.9)); const walking = t < 1.9; A.man.set(t, k({action: walking ? 'walk' : 'idle', x, z: 0.55, pose: walking ? {yaw: -1, face: 'tired'} : {yaw: 0, face: 'tired', tilt: 0.1, wL: [-190, -1780], gL: 'open', bendL: -1}, over: (e, s) => { headcloth(e, s); sweat(e, s, t); }})); }
    else if (t < 5.12) { const x = lerp(2.15, 1.02, span(t, L[1], 5.0)); A.man.set(t, k({action: 'walk', x, z: 0.55, pose: {yaw: -1, face: 'think', gR: 'grip', gL: 'grip', propHand: 'L'}, over: billhook(-35)})); }
    else if (t < L[2]) { const up = span(t, 5.3, 6.4), hit = span(t, 7.42, 7.56), back = span(t, 7.95, 8.4);
      if (t < 7.47) A.man.set(t, k({action: 'idle', x: 1.08, z: 0.55, pose: {yaw: -0.25, face: up > 0.7 ? 'angry' : 'think', lean: 0.05 * up, wR: [lerp(470, 660, up), lerp(-900, -1620, up)], gR: 'grip', bendR: 1, propHand: 'R', wL: [-520, -950], gL: 'open'}, over: billhook(lerp(-20, 35, up))}));
      else A.man.set(t, k({action: 'idle', x: 1.02, z: 0.55, pose: {yaw: -1, face: 'angry', lean: -0.12, wL: [-640, -1120], gL: 'grip', bendL: 1, propHand: 'L', dx: -60 * hit * (1 - back)}, over: billhook(-100)})); }
    else if (t < L[3]) { if (t < 9.25) A.man.set(t, k({action: 'idle', x: 1.02, z: 0.55, pose: {yaw: -1, face: 'think', wL: [-560, -1000], gL: 'grip', propHand: 'L'}, over: billhook(-95)}));
      else if (t < 11.45) A.man.set(t, k({action: 'jumpshock', x: lerp(1.02, 1.3, span(t, 9.25, 9.7)), z: 0.65, pose: {dy: t < 9.9 ? -220 * Math.sin((t - 9.25) / 0.65 * PI) : 0, yaw: -0.4, face: 'shock'}, over: headcloth}));
      else A.man.set(t, k({action: 'idle', x: 1.12, z: 0.62, pose: {yaw: -1, face: 'laugh', lean: -0.16, crouch: 0.35, dy: 60, wL: [-600, -900], wR: [-430, -860], gL: 'open', gR: 'open'}, over: headcloth})); }
    else if (t < L[4]) A.man.set(t, k({action: t > 13.35 ? 'thumbsup' : 'idle', x: 1.25, z: 0.7, pose: {face: t > 13.35 ? 'grin' : 'wink'}, over: headcloth}));
    else if (t >= 18.2 && t < L[5]) A.man.set(t, k({action: 'point', x: 1.45, z: 1.0, pose: {yaw: -1, wL: [-700, -1500], gL: 'point', face: 'grin'}, over: headcloth}));
    else if (t < L[6] && t >= L[5]) { A.man.set(t, k({action: 'idle', x: 1.65, z: 0.55, pose: {yaw: -0.3, face: 'grin'}, over: billhook(-20), ...{}}));
      if (t < 23.6) { A.woman.set(t, k({action: 'idle', x: 1.12, z: 1.02, pose: {yaw: -1, face: 'smile', crouch: 0.9, dy: 150, lean: -0.1, wL: [-520, -520], wR: [-380, -500]}})); A.child.set(t, k({action: 'cheer', x: -1.15, z: 1.3, pose: {face: 'laugh'}})); }
      else A.child.set(t, k({action: 'drink', x: 1.05, z: 1.1, pose: {face: 'grin', prop: null, wR: [130, -1180], gR: 'grip'}, over: (e, s) => cup(e, s)})); }
    else if (t < L[7] && t >= L[6]) { const x = lerp(-2.9, -4.12, span(t, L[6], 26.4)), hit = span(t, 26.75, 26.9); const bx = -5.2 + x + 5.2;
      if (t < 26.4) A.man.set(t, k({action: 'walk', x, z: -0.9, pose: {yaw: -1, face: 'grin', gL: 'grip', propHand: 'L'}, over: billhook(-30)}));
      else if (t < 27.5) A.man.set(t, k({action: 'idle', x, z: -0.9, pose: {yaw: -1, face: 'think', wL: [lerp(-60, -620, hit), lerp(-1850, -1120, hit)], gL: 'grip', propHand: 'L'}, over: billhook(lerp(35, -100, hit))}));
      else A.man.set(t, k({action: t > 28.7 ? 'shrug' : 'think', x: -3.98, z: -0.45, pose: {face: t > 28.7 ? 'sad' : 'think'}, over: headcloth})); }
    else if (t >= L[8] && t < L[9]) { if (t < 36.1) A.man.set(t, k({action: 'idle', x: 1.15, z: 0.6, pose: t < 35.3 ? {yaw: -1, wL: [-650, -1150 + Math.abs(Math.sin(t * 9)) * 60], gL: 'fist', face: 'think'} : {yaw: -1, wL: [-700, -1350], gL: 'point', face: 'grin'}, over: headcloth}));
      else { A.man.set(t, k({action: 'thumbsup', x: 1.25, z: 0.6, pose: {face: 'grin'}, over: headcloth})); A.child.set(t, k({action: t > 37 ? 'thumbsup' : 'point', x: 0.0, z: 1.25, pose: t > 37 ? {face: 'laugh'} : {yaw: 0.8, face: 'think'}})); } }
    else if (t >= L[12] && t < L[13]) { if (t < 56.55 || t >= 59) A.man.set(t, k({action: 'idle', x: 1.55, z: 0.75, pose: {yaw: -0.5, face: 'grin', wL: [-560, -900], gL: 'open'}, over: headcloth})); A.child.set(t, k({action: t > 59 ? 'cheer' : 'idle', x: -0.85, z: 1.1, pose: {face: 'laugh', yaw: t > 59 ? 0 : 0.7}})); }
    else if (t >= L[14]) { A.man.set(t, k({action: 'idle', x: 1.1, z: 0.65, pose: t < 68.2 ? {yaw: -0.7, face: 'smile', wL: [-640, -1180], gL: 'open'} : {yaw: 0, face: 'smile'}, over: headcloth})); A.woman.set(t, k({action: 'idle', x: -0.35, z: 1.15, pose: {face: 'smile', yaw: 0.5}})); A.child.set(t, k({action: 'drink', x: 0.45, z: 1.35, pose: {face: 'sleep', prop: null, wR: [130, -1180], gR: 'grip'}, over: (e, s) => cup(e, s)})); }
  }
  if (cur[1] === 'O') A.officer.set(t, k({action: t > 53.4 ? 'thumbsup' : 'read', x: t > 53.4 ? -0.75 : -0.72, z: 0.35, pose: t > 53.4 ? {face: 'grin'} : {yaw: 0.6, face: 'think', prop: null, wL: [-60, -980], wR: [520, -960]}}));
  if (cur[1] === 'C') { const panic = t >= 63.0 && t < 64.55; A.city.set(t, k({action: 'idle', x: t < 63 ? lerp(0.9, 0.05, span(t, L[13], 63)) : 0.05, z: 0.5, pose: {face: t < 63 ? 'tired' : panic ? 'shock' : 'sad', yaw: t < 63 ? -0.8 : 0, wR: panic ? [300, -1180] : [520, -900], gR: 'grip', ...(t >= 64.55 ? {crouch: 0.3, dy: 50, tilt: 0.14} : {wL: [-190, -1760], gL: 'open', bendL: -1})}, over: (e, s) => { emptyBottle(e, s, panic ? 2.7 + Math.sin(t * 17) * 0.25 : 0.1); sweat(e, s, t); }}));
    A.p2.set(t, k({action: 'walk', x: -2.6 + (t - L[13]) * 0.45, z: -2.2, pose: {yaw: 1, face: 'tired'}})); A.p3.set(t, k({action: 'walk', x: 2.8 - (t - L[13]) * 0.4, z: -3.4, pose: {yaw: -1, face: 'sad'}})); }
}
function sweat(e, s, t) { e.save(); e.translate(...s.head); for (const [x, ph] of [[-330, 0], [345, 0.5]]) { const u = (t * 0.9 + ph) % 1; e.globalAlpha = 1 - u * 0.6; e.fillStyle = '#7fd0ff'; e.strokeStyle = '#1a4a70'; e.lineWidth = 12; const y = -130 + u * 300; e.beginPath(); e.moveTo(x, y - 75); e.quadraticCurveTo(x + 52, y + 10, x, y + 26); e.quadraticCurveTo(x - 52, y + 10, x, y - 75); e.fill(); e.stroke(); } e.restore(); }
function emptyBottle(e, s, ang) { const h = s['hand' + (s.pose.propHand || 'R')]; e.save(); e.translate(...h); e.rotate(ang); e.lineWidth = 16; e.strokeStyle = '#245a78'; e.fillStyle = 'rgba(210,240,255,.78)'; e.beginPath(); e.roundRect(-92, -250, 184, 430, 55); e.fill(); e.stroke(); e.beginPath(); e.roundRect(-44, -330, 88, 90, 14); e.fill(); e.stroke(); e.fillStyle = '#1f7fd0'; e.fillRect(-52, -368, 104, 48); e.strokeRect(-52, -368, 104, 48); e.fillStyle = '#3a9ae0'; e.fillRect(-84, -70, 168, 90); e.strokeStyle = '#fff'; e.lineWidth = 18; e.beginPath(); e.moveTo(-50, -200); e.lineTo(-50, 130); e.stroke(); e.restore(); }
function cup(e, s) { const h = s['hand' + (s.pose.propHand || 'R')]; e.save(); e.translate(...h); e.fillStyle = '#6a9a30'; e.strokeStyle = '#26380f'; e.lineWidth = 14; e.beginPath(); e.moveTo(-120, -80); e.lineTo(120, -80); e.quadraticCurveTo(80, 90, 0, 90); e.quadraticCurveTo(-80, 90, -120, -80); e.fill(); e.stroke(); e.fillStyle = '#9fe0ff'; e.beginPath(); e.ellipse(0, -80, 112, 26, 0, 0, 7); e.fill(); e.stroke(); e.restore(); }

function forestTime(t) {
  const flowing = (t >= 9.12 && t < L[4]) || (t >= 18.2 && t < L[6]) || (t >= L[8] && t < L[9]) || (t >= L[12] && t < L[13]) || t >= L[14];
  const bottles = t >= L[12] && t < L[13]; P.gash.visible = t >= 7.52;
  const from = water(); let to = V(from.x + 0.42, 0.02, from.z + 0.46), u = t < 10 ? span(t, 9.12, 9.6) : 1, str = t < 11 ? 1.5 : 1;
  const bt = clamp((t - L[12] - 0.15) / 3.6, 0, 0.999) * 6, bi = Math.floor(bt);
  if (bottles) { to = V(-0.1 + bi * 0.2, 0.82, 1.32); str = t < 58.6 ? 0.8 : 0; }
  else if ((t >= L[5] && t < 23.6)) to = V(0.86, 0.4, 0.98);
  P.stream.set(t, from, to, flowing && str > 0 ? u : 0, str);
  P.bottles.forEach((b, i) => { b.g.visible = bottles; b.fill(clamp(bt - i)); }); P.plank.visible = bottles; P.legs.forEach((m) => (m.visible = bottles));
  P.nums.forEach((n, i) => { n.visible = bottles && bt >= i + 0.6 && t < 59.0; n.scale.setScalar(1 + 0.4 * Math.max(0, 1 - (bt - i - 0.6) * 3)); });
  P.litres.visible = bottles && t >= 56.6; P.litres.scale.setScalar(ease((t - 56.6) / 0.35) * (1 + 0.04 * Math.sin(t * 5)));
  P.pot.visible = t >= L[5] && t < 23.6;
  P.puddle.visible = t >= 9.6 && t < L[4] || (t >= 36.1 && t < L[9]) || t >= L[14]; P.puddle.position.set(from.x + 0.42, 0.02, from.z + 0.46); P.puddle.scale.setScalar(0.08 + 0.5 * span(t, 9.6, 12.5));
  P.chips.forEach((c, i) => { const u = (t - 7.52); c.visible = u > 0 && u < 0.8; if (c.visible) { c.position.set(from.x + (rr(i, 111) * 0.9) * u, from.y + (rr(i, 112) * 2.2 - 0.4) * u - 3.5 * u * u, from.z + (0.2 + rr(i, 113)) * u); c.rotation.set(u * 9 + i, u * 7, i); } });
  P.gash2.visible = t >= 26.88;
  P.huts.visible = (t >= L[5] && t < L[6]) || t >= L[14];
  P.flame.scale.set(0.34 + 0.06 * Math.sin(t * 17), 0.5 + 0.1 * Math.sin(t * 13), 1);
  P.tap.visible = t >= 23.65 && t < L[6]; P.tap.scale.setScalar(ease((t - 23.65) / 0.25) * (1 + 0.3 * Math.max(0, 1 - (t - 23.9) * 2)) * 1.9); P.ting.material.opacity = Math.max(0, 1 - (t - 23.8) * 1.1);
  const inMark = t >= L[7] && t < L[8];
  P.cracks.forEach((m, i) => { m.visible = inMark && t >= 30.5 + i * 0.25 && t < 32.0; if (m.visible) { m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * span(t, 30.5 + i * 0.25, 31.4 + i * 0.25) / 6) * 6); m.material.opacity = 0.75 + 0.25 * Math.sin(t * 9); } });
  P.ridge.forEach((m) => { m.visible = inMark && t >= 32.05; if (m.visible) { m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * span(t, 32.05, 33.0) / 6) * 6); } });
  P.lab1.visible = inMark && t >= 30.9 && t < 32.0; P.lab2.visible = inMark && t >= 32.5; P.lab1.scale.setScalar(ease((t - 30.9) / 0.3)); P.lab2.scale.setScalar(ease((t - 32.5) / 0.3));
  P.name.visible = t >= 18.29 && t < L[5]; P.name.scale.setScalar(ease((t - 18.29) / 0.4) * (1 + 0.02 * Math.sin(t * 3)));
  // monkey: watches from the branch, jumps when the water comes, eats and waves later
  const mk = P.monkey.object; mk.position.set(-0.98, 3.16, 0.62); mk.rotation.y = -PI / 2 + 0.35; mk.scale.setScalar(1.05);
  const act = t < 9.2 ? 'idle' : t < 11.4 ? 'jump' : t < L[4] ? 'laugh' : t < L[6] ? 'eat' : t < L[9] ? 'think' : t < L[14] ? 'eat' : 'wave'; P.monkey.setAction(act, t, {blink: true});
  P.motes.forEach((m, i) => { m.position.set((rr(i, 121) - 0.5) * 8 + Math.sin(t * 0.4 + i) * 0.3, (rr(i, 122) * 4 + t * 0.07) % 4, (rr(i, 123) - 0.5) * 6 + 1); m.visible = cur[2] === 'dry' || cur[2] === 'dusk'; });
  P.fall.forEach((m, i) => { const u = (t * (0.09 + rr(i, 124) * 0.08) + rr(i, 125)) % 1; const cx = (i % 3 === 0 ? -5.2 : 0); m.visible = i < 22 || (t >= L[1] && t < L[8]); m.position.set(cx + (rr(i, 126) - 0.5) * 6 + Math.sin(t * 2 + i) * 0.25, 5 * (1 - u), (rr(i, 127) - 0.5) * 4 + 0.6); m.rotation.set(t * 2 + i, i, t * 1.3); });
  P.birds.forEach((b, i) => { b.position.set(((t * (0.9 + i * 0.07) + i * 1.1) % 16) - 8, 5.6 + Math.sin(t + i) * 0.3 + i * 0.35, -5 - i); b.userData.w.forEach(([p, s]) => (p.rotation.z = s * Math.sin(t * 11 + i) * 0.6)); });
  P.veins.visible = t >= 68.2; P.veins.children.forEach((s) => { const u = (t * 1.2 - s.userData.k / 9) % 1; s.material.opacity = span(t, 68.2, 69.4) * (0.3 + 0.7 * Math.max(0, Math.sin(u * PI * 2))); });
}
function ghatsTime(t) {
  P.boat.position.set(P.rx(-8) + Math.sin(t * 0.4) * 0.3, 0.03 + Math.sin(t * 2) * 0.03, -8 - (t - L[4]) * 0.6 + 2); P.boat.rotation.y = Math.sin(t * 0.5) * 0.08 + 0.15;
  P.glint.forEach((m, i) => { const z = 8 - ((rr(i, 131) * 60 + t * 1.3) % 60); m.position.set(P.rx(z) + (rr(i, 132) - 0.5) * 7.5, 0.09, z); m.material.opacity = 0.7; m.scale.x = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i)); });
  P.g1.visible = t < 15.95; P.g2.visible = t >= 16.0 && t < 16.62; P.g3.visible = t >= 16.62; P.g1.scale.setScalar(ease((t - L[4]) / 0.4)); P.g2.scale.setScalar(ease((t - 16.03) / 0.25)); P.g3.scale.setScalar(ease((t - 16.62) / 0.3));
  P.gbirds.forEach((s, i) => { s.position.set(-9 + ((t * 2.3 + i * 0.7) % 20), 9 + Math.sin(t * 3 + i * 2) * 0.3 + (i % 3) * 0.5, -12 - (i % 4)); s.scale.set(0.5, 0.14, 1); });
}
function sectionTime(t) {
  const summer = t >= L[10];
  const level = t < L[10] ? 0.06 + 0.9 * span(t, 39.8, 43.9) : 0.96;
  drawInner(t, level, summer);
  P.grassStrip.material.color.set(summer ? '#c89a44' : '#5f9a2c'); P.cloud.visible = !summer; P.hot.visible = summer; P.hot.scale.setScalar(3.4 + 0.3 * Math.sin(t * 3));
  P.sl1.visible = !summer && t < 39.6; P.sl2.visible = summer && t < 46.4;
  P.rain.forEach((m, i) => { m.visible = !summer; m.position.set((rr(i, 141) - 0.5) * 9, 8 - ((t * 9 + rr(i, 142) * 8) % 8), (rr(i, 143) - 0.3) * 1.2); });
  P.seep.forEach((s, i) => { const c = P.paths[i % 5]; const u = (t * 0.45 + rr(i, 144)) % 1; if (i < 50) { s.position.copy(c.getPoint(1 - u)); s.position.z = 0.32; s.scale.setScalar(0.22); s.visible = !summer && t > 39.0; }
    else { const k = (t * 0.7 + rr(i, 145)) % 1; const x = (rr(i, 146) - 0.5) * 5.5; s.position.set(x * (1 - k * 0.3), -0.1 - k * (1 + rr(i, 147) * 1.8), 0.32); s.scale.setScalar(0.13); s.visible = !summer; } });
  const o = new THREE.Object3D(); P.sCrown.list.forEach((l, i) => { const d = summer ? clamp((t - (L[10] + 0.35 + rr(i, 148) * 1.5)) / 1.3) : 0; const keep = i % 17 === 0; const u = keep ? 0 : d;
    o.position.set(l.p.x + Math.sin(u * 7 + i) * 0.35 * Math.sin(u * PI), lerp(l.p.y, 0.08 + rr(i, 149) * 0.14, u * u), lerp(l.p.z, 0.2 + rr(i, 150) * 0.3, u)); o.rotation.set(lerp(l.rot[0], -1.3, u), l.rot[1], l.rot[2] + u * 5); o.scale.setScalar(l.s * (1 - 0.6 * u)); o.updateMatrix(); P.sCrown.mesh.setMatrixAt(i, o.matrix); });
  P.sCrown.mesh.instanceMatrix.needsUpdate = true;
  const c = summer ? new THREE.Color('#ffffff').lerp(new THREE.Color('#ffb04a'), span(t, L[10], L[10] + 1)) : new THREE.Color('#ffffff'); P.sCrown.mesh.material.color.copy(c); P.sCrown.mesh.material.emissive.copy(c);
}
function officeTime(t) { P.bigPage.visible = t >= 51.3 && t < 53.4; P.bigPage.scale.setScalar(ease((t - 51.3) / 0.3)); }
function cityTime(t) {
  P.cars.forEach((c, i) => { const dir = i % 2 ? 1 : -1; const z = ((t * (2.2 + i * 0.2) * dir + i * 6) % 30 + 30) % 30 - 22; c.position.set(i % 2 ? -2.1 : 2.15, 0, z); if (c.position.z > -1.2) c.position.x = i % 2 ? -2.6 : 2.7; });
  const x = t < 63 ? lerp(0.9, 0.05, span(t, L[13], 63)) : 0.05; const panic = t >= 63.0 && t < 64.55;
  P.smog.forEach((s, i) => s.position.set((rr(i, 151) - 0.5) * 9 + Math.sin(t * 0.3 + i) * 0.5, 0.3 + rr(i, 152) * 4, -3 - rr(i, 153) * 9));
}

let cur = SH[0];
function frame(t) {
  let i = SH.length - 1; while (i > 0 && t < SH[i][0]) i--; cur = SH[i];
  const [t0, set, look, p0, a0, p1, a1, fov = 45] = cur, t1 = i + 1 < SH.length ? SH[i + 1][0] : DUR;
  const u = (() => { const x = clamp((t - t0) / (t1 - t0)); return x * 0.45 + ease(x) * 0.55; })();
  for (const k in SET) SET[k].visible = k === set;
  const Lk = LOOK[look]; for (const k in SKIES) SKIES[k].visible = k === Lk.sky; const ox = SET[set].userData.x;
  scene.fog.color.set(Lk.fog[0]); scene.fog.near = Lk.fog[1]; scene.fog.far = Lk.fog[2];
  hemi.color.set(Lk.hemi[0]); hemi.groundColor.set(Lk.hemi[1]); hemi.intensity = Lk.hemi[2]; sun.color.set(Lk.sun[0]); sun.intensity = Lk.sun[1];
  if (set === 'S') { scene.fog.near = 40; scene.fog.far = 120; }
  const cp = p0.map((v, k) => lerp(v, p1[k], u)), at = a0.map((v, k) => lerp(v, a1[k], u));
  camera.position.set(cp[0] + ox + Math.sin(t * 0.9) * 0.03, cp[1] + Math.sin(t * 1.3) * 0.015, cp[2]); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(at[0] + ox, at[1], at[2]);
  if (t >= 7.52 && t < 7.8) camera.position.x += Math.sin(t * 90) * 0.035 * (7.8 - t) / 0.28;
  sun.position.set(ox - 5 + at[0], 11, 8 + at[2]); sun.target.position.set(ox + at[0], 0, at[2] - 1);
  for (const k in SKIES) SKIES[k].position.set(ox, 0, 0);
  SET.F.updateMatrixWorld(); acting(t, camera);
  if (set === 'F') forestTime(t); else if (set === 'G') ghatsTime(t); else if (set === 'S') sectionTime(t); else if (set === 'O') officeTime(t); else cityTime(t);
  for (const a of Object.values(A)) if (a.g.visible) a.face(camera);
  renderer.render(scene, camera);
  oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1; oc.drawImage(renderer.domElement, 0, 0);
  const w = out.width, h = out.height;
  if (look === 'dry' || look === 'dusk') { const g = oc.createRadialGradient(w * 0.2, -h * 0.02, 0, w * 0.2, -h * 0.02, h * 0.62); g.addColorStop(0, look === 'dry' ? 'rgba(255,224,130,.34)' : 'rgba(255,150,80,.3)'); g.addColorStop(1, 'rgba(255,200,100,0)'); oc.globalCompositeOperation = 'screen'; oc.fillStyle = g; oc.fillRect(0, 0, w, h); oc.globalCompositeOperation = 'source-over'; }
  const v = oc.createRadialGradient(w / 2, h * 0.47, h * 0.3, w / 2, h * 0.47, h * 0.68); v.addColorStop(0, 'rgba(30,10,0,0)'); v.addColorStop(1, 'rgba(30,10,0,.34)'); oc.fillStyle = v; oc.fillRect(0, 0, w, h);
  for (const c of [L[9], L[10], L[13], L[14]]) { const d = Math.abs(t - c); if (d < 0.28) { oc.globalAlpha = (1 - d / 0.28) * 0.92; oc.fillStyle = '#fffaf0'; oc.fillRect(0, 0, w, h); oc.globalAlpha = 1; } }
  return out.toDataURL('image/jpeg', 0.94);
}

window.FPS = FPS; window.TOTAL = Math.round(DUR * FPS); window.frame = frame; window.shots = SH.map((s) => s[0]);
(async () => { const f = new FontFace('Telu', `url(${FONT})`, {weight: '100 900'}); await f.load(); document.fonts.add(f); build(); window.done = true; })();
