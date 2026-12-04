// "The wave that wasn't water". Story, acting and camera; everything depends only on the time.
import {THREE, scene, SKY, SETS, street, wall, brew, home, court, hall, office, VAT, mat, add, box, cyl, group, wood, iron, brass, canvasTex, glowSprite, candle, barrel, hemi, sun, lamps, rr} from './world.js';
import {makeWave, makeFlood} from './wave.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, WORDS, DURATION, wordAt} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.12;
const pm = new THREE.PMREMGenerator(renderer);
const ENV = Object.fromEntries(Object.entries(SKY).map(([k, t]) => [k, pm.fromEquirectangular(t).texture]));
const camera = new THREE.PerspectiveCamera(44, W / H, 0.1, 400);

/* ================= actors: drawn cards that stand in the world and turn to the camera ================= */
const CW = 2.4, CH = 2.4, FOOT = 0.12;
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(30,8,30,.75)'); g.addColorStop(0.6, 'rgba(30,8,30,.4)'); g.addColorStop(1, 'rgba(30,8,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const actors = {};
function actor(name, ppu = 400) {
  if (actors[name]) return actors[name];
  const cv = document.createElement('canvas'); cv.width = CW * ppu; cv.height = CH * ppu; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.04, toneMapped: false, fog: false});
  const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const root = group(); const card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), m); card.position.y = CH / 2 - FOOT; card.castShadow = true; card.customDepthMaterial = depth; root.add(card);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.014; root.add(blob); root.visible = false;
  return (actors[name] = {cv, g, tx, m, ppu, root, card, blob});
}
let setX = 0, TINT = '#ffffff';
function place(name, x, y, z, fn, o = {}) {
  const a = actor(name, o.ppu); a.root.visible = true; a.root.position.set(setX + x, y, z); a.root.scale.setScalar(o.s ?? 1); a.blob.visible = o.blob ?? true;
  a.root.rotation.y = Math.atan2(camera.position.x - setX - x, camera.position.z - z) * 0.9; a.m.color.set(o.tint ?? TINT);
  const g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.cv.width, a.cv.height); g.translate(a.cv.width / 2, a.cv.height - FOOT * a.ppu); g.scale(a.ppu * (o.flip ? -1 : 1), -a.ppu); g.lineJoin = g.lineCap = 'round'; fn(g); a.tx.needsUpdate = true;
}
const person = (key, x, y, z, pose, o = {}) => place(o.name ?? key, x, y, z, (g) => drawStick(g, CAST[key], pose), o);
function walking(dist, o = {}) {
  const p = dist / 0.5 * Math.PI, s = Math.sin(p), c = Math.cos(p), run = o.run ?? 0;
  return rest({yaw: 0.7, lean: 0.08 + run * 0.18, hip: [0, 0.45 + Math.abs(c) * 0.035], fA: [s * 0.2, 0.02 + Math.max(0, c) * (0.1 + run * 0.08)], fB: [-s * 0.2, 0.02 + Math.max(0, -c) * (0.1 + run * 0.08)], kA: 1, kB: 1,
    hA: [0.1 - s * 0.25, 0.48 + run * 0.2], hB: [-0.1 + s * 0.25, 0.48 + run * 0.2], eA: 1, eB: 1, face: o.face ?? FACE.neutral});
}
// running toward the camera: feet pump, arms thrown up
function fleeing(t, i, f = 'scared') { const p = t * 13 + i * 2.1, s = Math.sin(p);
  return rest({lean: s * 0.07, hip: [0, 0.44 + Math.abs(Math.cos(p)) * 0.05], fA: [0.13, 0.02 + Math.max(0, s) * 0.2], fB: [-0.13, 0.02 + Math.max(0, -s) * 0.2], hA: [0.42, 0.95 + s * 0.18], hB: [-0.42, 0.95 - s * 0.18], eA: -1, eB: 1, face: face(f)}); }
const talking = (who, line_, t) => { const q = WORDS.filter((w) => w[0] === line_); const from = wordAt(line_, 'its'); const w = q.find((w) => t >= w[2] && t < w[3] && w[2] >= from - 0.01); return w ? 0.25 + 0.75 * Math.abs(Math.sin((t - w[2]) * 17)) : 0; };

/* ---------- hand props ---------- */
function coinsack(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, '#c9a56a', () => { c.moveTo(-0.05, 0.12); c.bezierCurveTo(-0.26, 0.0, -0.2, -0.2, 0, -0.2); c.bezierCurveTo(0.2, -0.2, 0.26, 0.0, 0.05, 0.12); c.lineTo(0.09, 0.2); c.quadraticCurveTo(0, 0.14, -0.09, 0.2); }, 0.026); line(c, '#8a2a22', 0.03, () => { c.moveTo(-0.065, 0.12); c.lineTo(0.065, 0.12); }); shape(c, '#ffcb30', () => c.arc(0, -0.055, 0.07, 0, TAU), 0.016); line(c, '#8a5a10', 0.018, () => { c.moveTo(0.032, -0.018); c.bezierCurveTo(0.012, 0.008, -0.03, -0.002, -0.018, -0.045); c.quadraticCurveTo(-0.008, -0.08, -0.038, -0.1); c.lineTo(0.036, -0.1); c.moveTo(-0.044, -0.055); c.lineTo(0.014, -0.055); }); c.restore(); }
function paper(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#fff4dc', () => c.rect(-0.08, -0.1, 0.16, 0.2), 0.018); for (let i = 0; i < 4; i++) line(c, '#8a7460', 0.01, () => { c.moveTo(-0.05, 0.06 - i * 0.038); c.lineTo(0.05 - (i === 3 ? 0.04 : 0), 0.06 - i * 0.038); }); c.restore(); }
function quill(c, x, y, t) { c.save(); c.translate(x, y); c.rotate(-0.5 + Math.sin(t * 22) * 0.1); line(c, INK, 0.012, () => { c.moveTo(0, -0.06); c.lineTo(0, 0.1); }); shape(c, '#f4f0e6', () => { c.moveTo(0, 0.05); c.bezierCurveTo(-0.09, 0.14, -0.03, 0.27, 0.02, 0.3); c.bezierCurveTo(0.08, 0.2, 0.07, 0.1, 0, 0.05); }, 0.014); c.restore(); }
function gavel(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); line(c, INK, 0.05, () => { c.moveTo(0, 0); c.lineTo(0, 0.24); }); line(c, '#9a5a30', 0.026, () => { c.moveTo(0, 0); c.lineTo(0, 0.24); }); shape(c, '#9a5a30', () => c.roundRect(-0.11, 0.2, 0.22, 0.11, 0.03), 0.026); c.restore(); }
function tankard(c) { shape(c, '#b8844a', () => c.roundRect(-0.2, 0, 0.4, 0.46, 0.05), 0.03); for (const y of [0.07, 0.36]) line(c, '#4c4654', 0.05, () => { c.moveTo(-0.2, y); c.lineTo(0.2, y); }); line(c, INK, 0.085, () => c.arc(0.22, 0.23, 0.13, -1.45, 1.45)); line(c, '#b8844a', 0.04, () => c.arc(0.22, 0.23, 0.13, -1.45, 1.45)); for (const [x, y, r] of [[-0.14, 0.48, 0.09], [0, 0.52, 0.12], [0.14, 0.48, 0.09]]) shape(c, '#fbe9c4', () => c.arc(x, y, r, 0, TAU), 0.022); }
function slate(c, n) { shape(c, '#8a5a34', () => c.roundRect(-0.52, 0.0, 1.04, 0.68, 0.03), 0.028); shape(c, '#26323a', () => c.rect(-0.45, 0.06, 0.9, 0.56), 0.016); for (let i = 0; i < n; i++) line(c, '#f4f4ee', 0.04, () => { c.moveTo(-0.24 + i * 0.22, 0.16); c.lineTo(-0.2 + i * 0.22, 0.5); }); }

/* ================= moving things of the world ================= */
const waveStreet = makeWave(SETS.street.g, {junk: 20}), waveBrew = makeWave(SETS.brew.g, {junk: 14}), waveHome = makeWave(SETS.home.g, {junk: 5});
const floodStreet = makeFlood(SETS.street.g, 7.6, 24), floodBrew = makeFlood(SETS.brew.g, 18, 14), floodHome = makeFlood(SETS.home.g, 9, 7);
// the measuring staff beside the vat
const staff = group(-2.05, 0, -0.3, SETS.brew.g);
{ box(0.09, 5.65, 0.06, wood('#f0d8a8'), 0, 2.82, 0, staff); for (let i = 0; i <= 22; i++) box(i % 5 === 0 || i === 22 ? 0.34 : 0.2, 0.035, 0.07, mat('#3a1c10'), 0.1, 0.45 + i * VAT.h / 22, 0, staff); }
// beer and foam inside the vat, seen when the front is opened
const foamTop = cyl(VAT.r - 0.14, VAT.r - 0.14, 0.2, mat('#f0d29a', 0.8, 0, {emissive: '#6a4a20', emissiveIntensity: 0.4}), 0, VAT.h - 0.27, 0, brew.vat.g, 40);
const glint = glowSprite(0, 0, 0, 1, SETS.brew.g);
const jets = [[-1.1, 1.0], [0.75, 2.1], [-0.2, 3.2], [1.4, 0.7]].map(([x, y]) => ({x, y, drops: [...Array(70)].map(() => add(new THREE.SphereGeometry(0.034, 7, 5), mat('#a8520f', 0.12, 0.2, {emissive: '#4a1c02', emissiveIntensity: 0.8}), 0, 0, 0, SETS.street.g, false))}));
// eight candles for the eight who died
const eight = [...Array(8)].map((_, i) => { const x = (i % 4 - 1.5) * 0.62 + (i > 3 ? 0.18 : -0.1), z = i > 3 ? 1.9 : 0.8; const c = candle(x, 0.02, z, SETS.street.g, 1.8); c.userData.halo.material.opacity = 0.45; c.userData.f.material = mat('#ffb030', 0.5, 0, {emissive: '#ff7a10', emissiveIntensity: 1.3}); c.children[0].material = mat('#d8c4a4', 0.6); return c; });
const flash = glowSprite(0, 0, 0, 1);
const flying = [...Array(46)].map((_, i) => add(new THREE.BoxGeometry(0.09 + rr(i, 301) * 0.2, 0.05, 0.08), wood(['#c08a5a', '#8a5a38', '#d89a62'][i % 3]), 0, 0, 0, scene, false));
const rain = [...Array(34)].map(() => add(new THREE.CylinderGeometry(0.085, 0.085, 0.026, 14), brass, 0, 0, 0, SETS.office.g, false));

/* ================= camera: one path inside each place, fast whip moves between places ================= */
const BOOM = wordAt(10, 'exploded') + 0.02, BURST = wordAt(12, 'smashed') - 0.1, SLIP = wordAt(6, 'iron') - 0.1;
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip') => SHOTS.push({t0, set, env, keys, how});
const k = (t, p, l, f = 44) => [t, p, l, f];
shot(0, 'street', 'day', [k(0, [0.55, 3.0, 9.4], [0, 1.9, -6], 46), k(S(2) - 0.35, [-0.1, 2.0, 7.4], [0, 1.9, -5], 46), k(S(2) + 0.35, [0.5, 1.5, 3.2], [0, 1.9, -5.5], 44), k(S(3), [0.2, 1.7, 2.6], [0, 2.3, -5], 42),
  k(wordAt(3, 'beer') + 0.2, [-1.0, 2.9, 0.9], [-0.1, 2.5, -4.4], 42), k(wordAt(3, 'killed') - 0.1, [0.1, 2.4, 3.4], [0, 2.0, -4], 46), k(S(4), [0, 1.7, 4.2], [0, 1.9, -3], 52)]);
shot(S(4), 'brew', 'brew', [k(S(4), [0.5, 0.9, 6.2], [-0.4, 2.2, -1.2], 50), k(S(5) - 0.5, [-0.2, 3.1, 12.4], [-0.2, 2.9, -1.2], 40), k(S(5) + 0.4, [0, 3.4, 12.2], [0, 2.7, -1.2], 42), k(S(6) - 0.5, [0, 3.0, 10.8], [0, 2.6, -1.2], 42),
  k(S(6) + 0.5, [-1.0, 1.7, 6.2], [-1.25, 1.2, 0], 42), k(SLIP - 0.2, [-1.0, 1.7, 6.0], [-1.2, 1.25, 0], 42), k(SLIP + 0.45, [-0.5, 2.0, 6.8], [-0.55, 1.8, -0.6], 42), k(S(7) - 0.3, [-0.7, 1.9, 6.6], [-0.8, 1.7, -0.4], 42),
  k(S(7) + 0.4, [-1.2, 1.5, 5.4], [-1.35, 1.25, 0.8], 40), k(S(8) - 0.3, [-1.25, 1.5, 5.2], [-1.4, 1.25, 0.8], 40), k(S(8) + 0.4, [-0.75, 1.6, 6.0], [-0.95, 1.1, 0.9], 42), k(S(9) - 0.25, [-0.8, 1.55, 5.7], [-0.95, 1.1, 0.9], 42),
  k(S(9) + 0.35, [1.9, 3.1, 4.4], [2.35, 3.3, -1.35], 36), k(S(10) - 0.15, [2.1, 3.2, 3.6], [2.45, 3.4, -1.35], 36), k(BOOM - 0.1, [0.2, 2.6, 10.2], [0, 2.4, -1.2], 44), k(BOOM + 0.7, [0.3, 2.9, 11.6], [0, 2.1, -1], 48), k(S(11) + 0.3, [-1.6, 2.8, 9.0], [-2.5, 1.9, -2.5], 46), k(S(12), [-0.5, 3.4, 11.4], [-0.8, 1.4, -0.6], 48)]);
shot(S(12), 'street', 'day', [k(S(12), [0.3, 2.0, -5.0], [0, 2.4, -17], 46), k(BURST, [0.2, 1.9, -6.2], [0, 2.3, -17], 46), k(BURST + 1.1, [0.3, 2.9, -1.2], [0, 1.7, -13], 48), k(S(13) - 0.2, [0.8, 3.4, 3.6], [-0.3, 1.5, -8], 48),
  k(S(13) + 0.5, [2.1, 3.9, 5.2], [-1.9, 1.4, -2.6], 46), k(S(14), [2.3, 4.3, 5.8], [-2.0, 1.1, -2.2], 46)]);
shot(S(14), 'home', 'home', [k(S(14), [0.25, 1.75, 5.6], [-0.15, 1.45, -1.4], 42), k(S(15), [0.05, 1.65, 4.5], [-0.1, 1.5, -1.8], 42)]);
shot(S(15), 'street', 'mem', [k(S(15), [-0.5, 3.1, 6.6], [0, 0.45, 0.7], 40), k(wordAt(15, 'all') - 0.2, [0, 2.4, 5.6], [0, 0.4, 1.0], 40), k(S(16), [0.2, 3.6, 7.4], [0, 0.5, -0.4], 44)], 'fade');
shot(S(16), 'court', 'court', [k(S(16), [0.4, 2.1, 7.2], [0, 1.5, -1.0], 42), k(S(17), [0.1, 2.0, 6.2], [0, 1.55, -1.0], 42)], 'fade');
shot(S(17), 'office', 'office', [k(S(17), [0.6, 1.9, 6.4], [0, 1.25, -0.6], 42), k(wordAt(17, 'already'), [0.0, 1.9, 5.6], [-0.1, 1.3, -0.6], 42), k(S(18), [-0.5, 2.3, 6.4], [0, 1.6, -0.6], 44)]);
shot(S(18), 'hall', 'hall', [k(S(18), [-0.5, 2.9, 8.6], [0, 1.7, -2], 46), k(S(19), [0.1, 1.9, 6.2], [0, 1.25, -1], 42)]);
shot(S(19), 'street', 'ruins', [k(S(19), [1.2, 3.6, 8.2], [-0.2, 0.8, -3], 46), k(S(20), [0.1, 1.7, 5.4], [-0.35, 1.0, -0.5], 42)]);
shot(S(20), 'office', 'office', [k(S(20), [-0.1, 1.55, 4.6], [0.05, 1.3, -0.7], 42), k(S(21), [0.5, 2.0, 6.0], [0.1, 1.35, -0.6], 42)]);
shot(S(21), 'street', 'ruins', [k(S(21), [-1.25, 1.5, 5.0], [-1.25, 0.95, 0.2], 40), k(S(22) - 0.2, [-1.0, 1.5, 5.4], [-1.05, 0.95, 0.2], 40), k(S(22) + 0.8, [1.15, 1.7, 5.4], [1.15, 1.05, 0.1], 40), k(wordAt(22, 'back') - 0.1, [0.5, 2.3, 7.4], [0.2, 1.1, -0.6], 44), k(DURATION, [0, 6.2, 11.8], [0, 0.8, -4], 48)]);

const V = (a) => new THREE.Vector3(...a);
function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease((t - a[0]) / (b[0] - a[0]));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}

/* ================= light for each place ================= */
const ENVS = {
  day: {sky: 'day', fog: ['#d8b8a8', 0.016], hemi: ['#b8d0ff', '#a86a50', 1.35], sun: ['#ffdcb0', 3.2, [-0.55, 0.6, 0.62]], tint: '#fff2e4'},
  ruins: {sky: 'grey', fog: ['#b4a4b4', 0.02], hemi: ['#c0c8e8', '#80605c', 1.7], sun: ['#e8d8e0', 1.8, [0.4, 0.55, 0.7]], tint: '#e8e6f2'},
  mem: {sky: 'night', fog: ['#1e2458', 0.02], hemi: ['#8090e8', '#4a3258', 1.25], sun: ['#9ab0ff', 1.2, [0.4, 0.7, 0.5]], tint: '#c8ccf0', lamps: [[-0.8, 0.7, 1.5, 1.8], [0.8, 0.7, 1.5, 1.8], [-2.75, 2.1, 1.4, 6], [2.75, 2.1, -3.2, 6]]},
  brew: {sky: 'day', fog: ['#8a5a40', 0.012], hemi: ['#ffe0c0', '#7a4a38', 1.35], sun: ['#ffe4c0', 2.3, [-0.35, 0.55, 0.76]], tint: '#ffecd8', lamps: [[-4.2, 2.6, -2.5, 9], [4.2, 2.6, -2.5, 9], [-1.75, 1.1, 1.2, 2.2], [0, 6.6, 2.2, 7]]},
  home: {sky: 'night', fog: ['#2a2440', 0.015], hemi: ['#8c9ae0', '#6a4048', 0.95], sun: ['#a8bcff', 0.9, [0.2, 0.5, 0.84]], tint: '#f4dcc8', lamps: [[-0.6, 1.2, -0.75, 7], [1.7, 2.2, 0.5, 1.2]]},
  court: {sky: 'day', fog: ['#4a3a38', 0.012], hemi: ['#e8e8d8', '#5a3a30', 1.15], sun: ['#ffe8c8', 1.9, [-0.45, 0.6, 0.66]], tint: '#fff0e0', lamps: [[-1.5, 1.8, -1.0, 4], [1.5, 1.8, -1.0, 4], [0, 4.2, -1.2, 1.2]]},
  hall: {sky: 'day', fog: ['#c8b8a8', 0.01], hemi: ['#dce8ff', '#8a5a48', 1.5], sun: ['#fff0d8', 2.4, [0.3, 0.65, 0.7]], tint: '#fff6ec', lamps: [[-1.7, 2.1, -3.2, 5], [1.7, 2.1, -3.2, 5]]},
  office: {sky: 'day', fog: ['#5a3440', 0.012], hemi: ['#ffe0cc', '#5a2a30', 0.95], sun: ['#ffd8b0', 1.7, [-0.5, 0.55, 0.67]], tint: '#ffe8d4', lamps: [[1.7, 0.6, -1.4, 9], [0.78, 1.3, -0.5, 3], [-1.7, 1.2, -0.8, 1.5]]},
};
function light(name, setx, look, t) {
  const e = ENVS[name];
  scene.background = SKY[e.sky]; scene.environment = ENV[e.sky]; scene.environmentIntensity = name === 'mem' || name === 'home' ? 0.35 : 0.55;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(setx + look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 22);
  lamps.forEach((l, i) => { const s = e.lamps?.[i]; if (!s) { l.intensity = 0; return; } l.position.set(setx + s[0], s[1], s[2]); l.intensity = s[3] * (1 + Math.sin(t * 17 + i * 2) * 0.06 + Math.sin(t * 29 + i) * 0.04); });
  TINT = e.tint;
}

/* ================= the story ================= */
const burstBits = (t, at, cx, cy, cz, n, speed, floorY = 0.05) => { for (let i = 0; i < n; i++) { const b = flying[i], u = t - at; if (u < 0 || u > 2.4) { b.visible = false; continue; } b.visible = true; const a = rr(i, 311) * TAU, v = (0.5 + rr(i, 312)) * speed;
  b.position.set(setX + cx + Math.cos(a) * v * u, Math.max(floorY, cy + (rr(i, 313) * 5 - 0.5) * u - 5 * u * u), cz + Math.abs(Math.sin(a)) * v * u); b.rotation.set(u * 8 * rr(i, 314), u * 6, u * 9 * rr(i, 315)); } };

function act(t, name) {
  const line_ = (n) => t >= S(n) && t < S(n + 1);
  if (name === 'brew') brewery(t, line_);
  else if (name === 'street') streetStory(t, line_);
  else if (name === 'home') {
    const u = clamp((t - S(14)) / (S(15) - S(14)));
    waveHome.update({front: -4.75, H: lerp(0.8, 2.75, ease(u * 1.25)), t, W: 5.2, spray: 0.35, floating: false});
    floodHome.update({y: span(t, S(14) + 0.5, S(15)) * 0.55, t, z: 0.4});
    home.cups.forEach((c, i) => { const s = u * u * 0.035; c.position.x = (i ? -0.3 : -0.9) + Math.sin(t * 47 + i) * s; c.rotation.z = Math.sin(t * 39 + i) * s * 3; });
    home.chairs[1].rotation.z = -span(t, S(14) + 1.5, S(15)) * 0.35;
    const out = span(t, S(15) - 0.55, S(15) - 0.35); home.candle.userData.f.visible = out < 0.5; home.candle.userData.halo.visible = out < 0.5; lamps[0].intensity *= 1 - out;
  }
  else if (name === 'court') {
    const hit = wordAt(16, 'accident') + 0.15, u = t - hit;
    const a = u < -0.45 ? 0.5 : u < 0 ? lerp(0.5, -1.6, ease((u + 0.45) / 0.45) ** 3) : lerp(-1.6, -1.1, span(u, 0.1, 0.35));
    person('judge', 0.12, 0.72, -1.95, rest({hA: u < -0.45 ? [0.36, 0.86] : [0.36, lerp(0.86, 0.72, span(u, -0.4, 0))], hB: [-0.3, 0.68], eA: -1, eB: 1, face: u > -0.5 ? FACE.flat : FACE.neutral, over: (c, h) => gavel(c, h.A[0], h.A[1], -1.1 + a) }), {blob: false});
    person('boss', 0.85, 0, 0.35, rest({yaw: -0.5, hA: [0.12, 0.62], hB: [-0.12, 0.62], face: u > 0.1 ? FACE.proud : face('neutral', {sweat: 1, px: -1})}));
    person('mother', -0.92, 0, 0.5, rest({yaw: 0.5, tilt: u > 0.1 ? 0.2 : 0, face: u > 0.1 ? face('sad', {tears: 1}) : face('sad')}));
    person('girl', -0.45, 0, 0.9, rest({yaw: 0.5, face: FACE.sad, hB: [-0.4, 0.62], eB: 1}), {s: 0.68});
  }
  else if (name === 'office') officeStory(t, line_);
  else if (name === 'hall') {
    const give = span(t, S(18) + 0.7, wordAt(18, 'money') + 0.1);
    person('mp', -0.62, 0, -0.6, rest({yaw: 0.7, lean: 0.1 * give, hA: [lerp(0.24, 0.55, give), lerp(0.7, 0.66, give)], eA: -1, face: FACE.proud, over: (c, h) => { if (give < 0.97) coinsack(c, h.A[0] + 0.08, h.A[1] - 0.08, 1.15); }}));
    person('boss', 0.62, 0, -0.6, rest({yaw: -0.7, hA: give < 0.97 ? [0.12, 0.6] : [0.14, 0.64], hB: [-lerp(0.2, 0.52, give), 0.66], eB: 1, face: give > 0.97 ? face('laugh') : FACE.smug, over: (c, h) => { if (give >= 0.97) coinsack(c, h.B[0] - 0.06, h.B[1] - 0.08, 1.15); }}));
    for (const [i, x, y, z] of [[0, -2.15, 0.45, -1.6], [1, 2.15, 0.45, -2.4], [2, -2.9, 0.82, -3], [3, 2.9, 0.82, -1.2]]) { const clap = give > 0.97 ? Math.abs(Math.sin(t * 15 + i)) * 0.12 : 0.1; person(i % 2 ? 'mp' : 'mp2', x, y, z, rest({hA: [0.04 + clap, 0.72], hB: [-0.04 - clap, 0.72], face: give > 0.97 ? FACE.laugh : FACE.neutral}), {name: 'bench' + i, ppu: 260, blob: false, s: 0.9}); }
  }
}

function brewery(t, line_) {
  const V1 = brew.vat, k_ = t - BOOM, gone = k_ >= 0;
  const open = t >= S(5) + 0.15 && t < S(6) - 0.15;
  V1.beer.visible = foamTop.visible = open;
  V1.staves.forEach((s, i) => { const a = s.userData.a, front = Math.cos(a) > 0.5;
    s.visible = !(open && front); s.position.set(0, 0, 0); s.rotation.set(0, 0, 0);
    if (gone) { const v = 2.2 + rr(i, 321) * 3.4, u = Math.min(k_, 1.5); s.position.set(Math.sin(a) * v * u, Math.max(-0.3 - rr(i, 322) * 0.1, (rr(i, 323) * 2.4) * u - 3.2 * u * u), Math.cos(a) * v * u * 0.8); s.rotation.set(Math.cos(a) * u * 1.15, 0, -Math.sin(a) * u * 1.15); }
  });
  const slip = span(t, SLIP, SLIP + 0.35), creak = line_(9) ? span(t, S(9) + 0.7, S(10)) : t >= S(10) && !gone ? 1 : 0;
  V1.hoops.forEach((h, i) => { const v = h.userData.v; h.position.set(0, v * VAT.h, 0); h.rotation.set(Math.PI / 2, 0, 0);
    if (i === 1) { h.position.y -= slip * 0.85 - Math.sin(clamp((t - SLIP - 0.35) * 3) * 9) * 0.03 * (1 - clamp((t - SLIP - 0.35) * 1.5)); h.rotation.y = slip * 0.24; h.position.z += slip * 0.12; }
    if (creak && !gone) h.position.x = Math.sin(t * 55 + i * 3) * 0.025 * creak * (i % 2 ? 1 : 0.5);
    if (gone) { const u = Math.min(k_, 1.4), d = i % 2 ? 1 : -1; h.position.set(d * u * (0.5 + i * 0.45), Math.max(-0.35, v * VAT.h + (1.8 - i * 0.2) * u - 4 * u * u), u * (1.2 + i * 0.3)); h.rotation.set(Math.PI / 2 + d * Math.min(u, 0.7) * 0.4, d * u * 0.9, 0); }
  });
  V1.g.position.x = creak && !gone ? Math.sin(t * 61) * 0.018 * creak : 0;
  V1.lid.visible = !gone;
  glint.visible = line_(6) && t > SLIP + 0.2 || line_(7) && t < S(7) + 0.6;
  if (glint.visible) { glint.position.set(-0.85, 1.02, 0.52); glint.scale.setScalar(0.5 + 0.35 * Math.abs(Math.sin(t * 7))); }
  // second tank bursts in line 11
  const b2 = t - (wordAt(11, 'broke') + 0.15);
  brew.vat2.staves.forEach((s, i) => { const a = s.userData.a; s.position.set(0, 0, 0); s.rotation.set(0, 0, 0); if (b2 >= 0) { const u = Math.min(b2, 1.2), v = 2 + rr(i, 331) * 3; s.position.set(Math.sin(a) * v * u, Math.max(-0.6, rr(i, 332) * 3 * u - 4 * u * u), Math.cos(a) * v * u); s.rotation.set(Math.cos(a) * u, 0, -Math.sin(a) * u); } });
  brew.vat2.hoops.forEach((h, i) => { h.visible = b2 < 0; }); brew.vat2.lid.visible = b2 < 0; brew.vat2.beer.visible = false;
  brew.stack.forEach((b) => { const {x, y, z, i} = b.userData; const pop = line_(5) ? span(t, S(5) + 0.1 + i * 0.19, S(5) + 0.35 + i * 0.19) : 1;
    const show = t >= S(6) - 0.15 ? (i < 6 && ![1, 5].includes(i) ? 1 : i > 11 ? 1 : 0) : t >= S(5) ? pop : (i > 11 || i === 3 || i === 2 ? 1 : 0); b.visible = show > 0.02; b.scale.setScalar(0.82 * show * (1 + Math.sin(show * Math.PI) * 0.2)); b.position.set(x, y, z); b.rotation.set(0, i, 0);
    if (gone) { const u = Math.max(0, k_ - 0.15 - rr(i, 341) * 0.5), d = Math.sign(x) || 1; b.position.set(x + d * Math.min(u, 2) * (0.5 + rr(i, 342)), y > 0 ? Math.max(0.1, y - 3 * u * u) : 0.12 * span(k_, 0.5, 2) + Math.sin(t * 4 + i) * 0.06, z + Math.min(u, 2) * (0.6 + rr(i, 343))); b.rotation.set(Math.min(u, 2.5) * 2.4, i, d * span(u, 0, 0.5) * 1.4); } });
  staff.visible = t < S(5); if (staff.visible) staff.scale.y = 0.001 + span(t, wordAt(4, 'twenty') - 0.5, wordAt(4, 'tall') + 0.1);
  brew.hands[1].rotation.z = -(line_(9) ? span(t, S(9) + 0.2, S(10) - 0.1) * TAU * 1.02 : t >= S(10) ? 0 : 0.5);
  brew.hands[0].rotation.z = -(line_(9) ? 3.6 + span(t, S(9) + 0.2, S(10) - 0.1) * 0.52 : t >= S(10) ? 4.12 : 3.6);
  brew.clock.visible = true;
  // the beer
  waveBrew.update({visible: gone, front: lerp(-0.4, 4.4, 1 - Math.exp(-Math.max(0, k_) * 1.0)), H: gone ? lerp(0.5, 3.1, span(k_, 0, 0.45)) * (1 - span(k_, 0.8, 1.8) * 0.82) : 0, t, W: 7.6, spray: gone ? clamp(1.7 - k_ * 0.9) : 0});
  floodBrew.update({y: gone ? span(k_, 0.15, 1.2) * 0.22 + span(t, S(11), S(12)) * 0.28 : 0, t, z: 1.4});
  flash.visible = (k_ >= 0 && k_ < 0.5) || (b2 >= 0 && b2 < 0.4);
  if (flash.visible) { const first = b2 < 0, u = first ? k_ : b2; flash.position.set(setX + (first ? 0 : -2.7), 2.2, first ? 1.0 : -1.2); flash.scale.setScalar(2 + u * 14); flash.material.opacity = clamp(0.85 - u * 2); }
  burstBits(t, b2 >= 0 ? wordAt(11, 'broke') + 0.15 : BOOM, b2 >= 0 ? -2.7 : 0, b2 >= 0 ? 1.8 : 2.2, b2 >= 0 ? -1.8 : -0.2, gone ? 46 : 0, 3.4);

  /* people */
  if (line_(4)) {
    const look = t > wordAt(4, 'wooden');
    person('worker', 0.85, 0, 1.7, rest({yaw: -0.6, tilt: look ? -0.28 : 0, hA: look ? [0.3, 1.18] : [0.24, 0.46], eA: -1, face: look ? face('shock', {py: 1, px: -1}) : FACE.neutral}));
  }
  if (t >= S(5) && t < S(6)) person('worker', 0.35, 0, 3.2, rest({yaw: -0.5, hA: [0.34, 1.0], eA: -1, face: FACE.proud}));
  if (t >= S(6) && t < S(9)) {
    const saw = t >= SLIP + 0.2;
    let pose;
    if (t < S(7)) pose = rest({yaw: saw ? 0.65 : 0.1, tilt: saw ? -0.14 : 0.1, hA: saw ? [0.5, 0.98] : [0.26, 0.7], hB: [0.0, 0.66], eA: -1, eB: -1, face: saw ? face('shock', {px: 1, mouth: 'flat'}) : face('neutral', {py: -1}), over: (c, h) => { paper(c, h.B[0], h.B[1] + 0.04, 0.15); if (!saw) quill(c, h.A[0], h.A[1], t); }});
    else if (t < S(8)) { const shrug = span(t, S(7) + 0.1, S(7) + 0.4); pose = rest({tilt: shrug * 0.16, hA: [lerp(0.24, 0.48, shrug), lerp(0.46, 0.8, shrug)], hB: [-lerp(0.24, 0.48, shrug), lerp(0.46, 0.8, shrug)], eA: 1, eB: -1, face: FACE.calm}); }
    else { const writing = t >= wordAt(8, 'write'); pose = rest({yaw: writing ? 0.1 : -0.7, tilt: writing ? 0.14 : 0, hA: [0.26, 0.68], hB: [0.0, 0.64], eA: -1, eB: -1, face: writing ? face('neutral', {py: -1}) : FACE.neutral, over: (c, h) => { paper(c, h.B[0], h.B[1] + 0.04, 0.15); if (writing) quill(c, h.A[0], h.A[1], t); }}); }
    person('crick', t >= S(8) ? -1.35 : -1.45, 0, 0.9, pose);
  }
  if (line_(7)) place('slate', -1.62, 1.6, 0.35, (c) => slate(c, t >= wordAt(7, 'two') ? (t >= wordAt(7, 'three') ? 3 : 2) : t >= wordAt(7, 'rings') ? 1 : 0), {blob: false});
  if (line_(8)) { const come = span(t, S(8), S(8) + 0.45), talk = talking('boss', 8, t);
    person('boss', lerp(0.9, -0.42, come), 0, 1.05, come < 1 ? walking(come * 1.3) : rest({yaw: -0.55, hA: [0.12, 0.5], hB: [-0.46, 0.78 + Math.sin(t * 8) * 0.07], eB: 1, face: {...face('smug'), talk}}), {flip: come < 1}); }
  if (line_(9)) person('crick', 1.45, 0, 0.4, rest({yaw: 0.2, face: FACE.calm, hB: [0, 0.64], hA: [0.26, 0.68], eA: -1, eB: -1, over: (c, h) => paper(c, h.B[0], h.B[1] + 0.04, 0.15)}), {s: 0.95});
  if (t >= S(10) && t < S(12)) {
    const run = clamp((k_ - 0.05) * 0.9);
    if (!gone) { person('crick', -1.15, 0, 2.3, rest({yaw: 0.7, face: face('shock')})); person('worker', 1.15, 0, 2.0, rest({yaw: -0.7, face: face('shock')})); }
    else if (k_ < 1.7) { person('crick', -0.95 - run * 0.15, 0, 2.6 + run * 3.4, fleeing(t, 0)); person('worker', 0.95 + run * 0.2, 0, 2.2 + run * 3.4, fleeing(t, 1)); }
  }
}

function streetStory(t, line_) {
  const ruins = t >= S(15), mem = t >= S(15) && t < S(16), hit = t >= S(12) && t < S(14);
  street.ruins.visible = ruins;
  wall.g.visible = hit || ruins;
  const kb = t - BURST;
  wall.bricks.forEach((b) => { const {x, y, i, r, k: kk} = b.userData; b.visible = true; b.position.set(x, y, 0); b.rotation.set(0, 0, 0);
    const inHole = Math.hypot((x) / 2.3, (y - 1.4) / 3.0) < 1.05;
    if (ruins && inHole) b.visible = false;
    else if (!ruins && kb > 0 && (inHole || r < 9)) { const u = Math.max(0, kb - rr(i, 351) * (inHole ? 0.12 : 0.6)), v = 3 + rr(i, 352) * 7; b.position.set(x + x * u * (0.4 + rr(i, 353)), Math.max(0.15, y + (rr(i, 354) * 4 - 0.5) * u - 4.5 * u * u), v * Math.min(u, 1.3)); b.rotation.set(u * 5 * rr(i, 355), u * 3 * rr(i, 356), u * 6 * rr(i, 357)); if (kb > 1.7) b.visible = false; }
    else if (!ruins && kb > -0.7 && inHole) b.position.z = Math.sin(t * 50 + i) * 0.05 * span(kb, -0.7, 0) + 0.12 * span(kb, -0.4, 0) * rr(i, 358);
  });
  jets.forEach((j, n) => { const on = span(t, S(12) + 0.15 + n * 0.28, S(12) + 0.4 + n * 0.28); j.drops.forEach((d, i) => { const u = (t * 1.9 + rr(i, 373 + n)) % 1, s_ = u * 0.75; d.visible = hit && !ruins && t < BURST && on > 0; d.position.set(j.x + (rr(i, 371 + n) - 0.5) * (0.1 + u * 0.3) + (j.x > 0 ? 1 : -1) * s_ * 0.5, Math.max(0.05, j.y + s_ * 1.2 - 6.5 * s_ * s_ + (rr(i, 374) - 0.5) * u * 0.25), -16.6 + s_ * 4.2 * on); const k_ = (0.35 + rr(i, 372) * rr(i, 375) * 1.5) * on; d.scale.set(k_, k_ * (1.6 + u * 2), k_); d.rotation.x = -0.5 - u * 1.8; }); });
  // houses give way
  const fall = ruins ? 1 : hit ? span(t, S(13) + 0.7, S(13) + 2.4) : 0;
  for (const h of street.whole) { const down = h.s < 0 && h.i === 2, lean = (h.s < 0 && (h.i === 1 || h.i === 3)) || (h.s > 0 && h.i === 2); h.g.position.set(h.s * 3.55, 0, h.z); h.g.rotation.set(0, -h.s * Math.PI / 2, 0);
    if (down) { h.g.rotation.x = fall * 0.42; h.g.rotation.z = fall * 0.28; h.g.position.y = -fall * 2.4; h.g.position.x += fall * 0.5; }
    else if (lean && fall) { h.g.rotation.z = (h.s < 0 ? -1 : 1) * fall * 0.09; h.g.position.y = -fall * 0.5; } }
  eight.forEach((c, i) => { const at = lerp(S(15) + 0.1, wordAt(15, 'died') + 0.55, i / 7), on = mem && t >= at; c.visible = mem; c.userData.f.visible = c.userData.halo.visible = on; });

  /* the wave */
  const killed = wordAt(3, 'killed');
  if (t < S(4)) {
    const front = t < S(2) ? lerp(-13.5, -6.4, t / S(2)) : t < killed ? lerp(-6.4, -3.9, (t - S(2)) / (killed - S(2))) : lerp(-3.9, 3.3, ease((t - killed) / (S(4) - killed)) ** 1.5);
    waveStreet.update({front, H: t < S(2) ? lerp(2.5, 3.25, t / S(2)) : 3.3, t, spray: 1});
    floodStreet.update({visible: false, y: 0, t});
  } else if (hit) {
    const u = t - BURST;
    const front = line_(13) ? lerp(-6.2, 1.0, span(t, S(13), S(14) - 0.2)) : lerp(-17.6, -6.2, 1 - Math.exp(-Math.max(0, u) * 0.85));
    waveStreet.update({visible: u > 0, front, H: u > 0 ? lerp(0.8, 3.1, span(u, 0, 0.5)) * (line_(13) ? lerp(0.8, 0.45, span(t, S(13), S(13) + 0.7)) : 1) : 0, t, spray: 1});
    floodStreet.update({y: line_(13) ? span(t, S(13), S(14)) * 0.45 : u > 0.5 ? 0.06 : 0, t, z: -12});
    burstBits(t, BURST, 0, 2.0, -16.6, u > 0 && line_(12) ? 40 : 0, 3.2);
    if (line_(13) && t > S(13) + 0.9) burstBits(t, S(13) + 0.9, -3.1, 2.8, -3.7, 40, 2.4);
  } else {
    waveStreet.update({visible: false, front: 0, H: 0, t});
    floodStreet.update({visible: ruins, y: mem ? 0.008 : 0.012, t: t * 0.25, z: -15});
  }

  /* people */
  if (line_(1) || line_(2)) {
    const u = t / S(3);
    person('man', -1.5, 0, lerp(-0.2, 2.9, u), fleeing(t, 0)); person('woman', 1.4, 0, lerp(-1.4, 1.8, u), fleeing(t, 1)); person('boy', 0.15, 0, lerp(-2.2, 1.3, u), fleeing(t, 2), {s: 0.7});
    person('girl', -0.8, 0, lerp(-3.4, 0.1, u), fleeing(t, 3), {s: 0.68}); person('worker', 1.85, 0, lerp(-3.8, -0.8, u), fleeing(t, 4));
  }
  if (line_(3) && t > wordAt(3, 'beer') - 0.1 && t < killed + 0.15) { const u = t - wordAt(3, 'beer') + 0.1;
    place('tankard', -0.2 + Math.sin(u * 2) * 0.12, 2.55 + Math.sin(u * 5) * 0.1 + Math.min(u, 0.25) * 1.2 - 0.3, -2.0, (c) => { c.translate(0, 0.4); c.rotate(Math.sin(u * 3.3) * 0.35 - 0.2); c.translate(0, -0.3); tankard(c); }, {blob: false, s: 1.1, tint: '#ffffff'}); }
  if (t >= S(19) && t < S(20)) {
    const hug = span(t, S(19) + 0.4, S(19) + 1.3);
    person('mother', -0.55, 0, 0.4, rest({tilt: 0.2, lean: 0.06, hip: [0, 0.42], hA: [0.35 * hug + 0.1, 0.66], hB: [-0.16, 0.9], eA: -1, eB: 1, face: face('sad', {tears: 1})}));
    person('girl', 0.02, 0, 0.55, rest({tilt: -0.14, lean: -0.08, face: face('sad', {py: -1}), hB: [-0.34, 0.6], eB: 1}), {s: 0.7});
    person('man', -1.7, 0, -0.6, rest({hip: [0, 0.3], lean: 0.3, tilt: 0.25, fA: [0.3, 0.02], fB: [-0.25, 0.02], hA: [0.34, 0.86], hB: [0.2, 0.82], eA: -1, eB: -1, face: face('sad')}));
    person('woman', 1.5, 0, -2.2, rest({yaw: -0.4, tilt: 0.15, face: face('sad')}));
  }
  if (t >= S(21)) {
    person('mother', -1.45, 0, 0.35, rest({tilt: 0.18, hA: [0.42, 0.62], hB: [-0.14, 0.78], eA: -1, eB: 1, face: face('sad', {tears: 1})}));
    person('girl', -0.92, 0, 0.5, rest({tilt: -0.1, face: face('sad'), hB: [-0.34, 0.6], eB: 1}), {s: 0.7});
    person('man', -2.0, 0, -0.7, rest({yaw: 0.5, tilt: 0.2, face: face('sad')}));
    // across the street, dry and paid
    box_.visible = true;
    const toss = Math.abs(Math.sin(t * 5.5)) * 0.14;
    person('boss', 1.35, 0.22, 0.1, rest({yaw: t > wordAt(22, 'back') - 0.3 ? 0 : -0.15, lean: -0.08, hA: [0.34, 0.78 + toss], hB: [-0.14, 0.52], eA: -1, face: FACE.smug, over: (c, h) => coinsack(c, h.A[0] + 0.05, h.A[1] + 0.08, 1.2)}));
    person('mp', 2.15, 0.22, -0.7, rest({yaw: -0.4, face: FACE.calm}));
  }
}
const box_ = group(1.75, 0, -0.25, SETS.street.g);   // the owner's dry doorstep
box(2.1, 0.22, 1.5, mat('#8e8290', 0.85), 0, 0.11, -0.05, box_, 0.04); box(2.25, 0.07, 1.65, mat('#a89ca4', 0.7), 0, 0.2, -0.05, box_, 0.02); box(1.5, 0.1, 0.4, mat('#8e8290', 0.85), 0, 0.05, 0.92, box_, 0.03);
for (const x of [-0.85, 0.85]) { cyl(0.09, 0.11, 2.2, mat('#d9cbb4', 0.8), x, 1.32, -0.65, box_, 14); box(0.3, 0.12, 0.3, mat('#d9cbb4', 0.8), x, 2.45, -0.65, box_); } box(2.2, 0.22, 0.4, mat('#d9cbb4', 0.8), 0, 2.62, -0.65, box_, 0.03);

function officeStory(t, line_) {
  office.flames.forEach((f, i) => { f.scale.set(1, 0.75 + 0.35 * Math.abs(Math.sin(t * 9 + i * 1.9)), 1); f.position.y = 0.22 + f.scale.y * 0.1; });
  const paid = line_(20);
  office.coins.forEach((c, i) => { c.visible = true; });
  if (!paid) {
    const out = wordAt(17, 'paid');
    rain.forEach((r, i) => { const u = (t - out - i * 0.045) / 0.9; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(lerp(-0.2 + (i % 5) * 0.12, 2.6, u), 0.95 + Math.sin(u * Math.PI) * (1.1 + rr(i, 361) * 0.5) + u * 0.5, -0.2); r.rotation.set(u * 12, 0, u * 5); } });
    office.coins.forEach((c, i) => { c.visible = t < out + i * 0.05; });
    const worried = t >= wordAt(17, 'problem') - 0.2, upset = t >= out + 0.4;
    person('boss', 0.05, 0.4, -0.95, rest({tilt: upset ? 0.16 : 0, hA: upset ? [0.22, 1.14] : [0.34, 0.86], hB: upset ? [-0.22, 1.14] : [-0.34, 0.86], eA: -1, eB: 1, face: upset ? face('scared', {mouth: 'frown'}) : worried ? face('sad', {sweat: 1}) : FACE.neutral}), {blob: false});
    person('crick', -1.08, 0, 0.55, rest({yaw: 0.6, hA: [0.34, 0.82], eA: -1, face: FACE.neutral, over: (c, h) => paper(c, h.A[0] + 0.03, h.A[1] + 0.07, -0.1)}));
  } else {
    rain.forEach((r, i) => { const u = (t - S(20) - i * 0.05) / 0.55; r.visible = u > 0; if (r.visible) { const x = (rr(i, 362) - 0.5) * 1.3; r.position.set(x, Math.max(0.85 + (i % 4) * 0.022, 3.2 - 2.4 * u * u), -0.35 + (rr(i, 363) - 0.5) * 0.35); r.rotation.set(u < 1 ? u * 11 : 0, 0, u < 1 ? u * 7 : 0); } });
    const hug = span(t, S(20) + 1.1, S(20) + 1.6), b = Math.abs(Math.sin(t * 11)) * 0.03 * hug;
    person('boss', 0.05, 0.4 + b, -0.95, rest({lean: -0.1 * hug, tilt: -0.08, hA: [lerp(0.45, 0.2, hug), lerp(1.1, 0.78, hug)], hB: [-lerp(0.45, 0.2, hug), lerp(1.1, 0.78, hug)], eA: -1, eB: 1, face: face('laugh'), over: (c, h) => { if (hug > 0.5) coinsack(c, 0, 0.75, 1.5); }}), {blob: false});
  }
}

/* ================= one frame ================= */
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; document.body.append(out);
const o2 = out.getContext('2d');
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(25,5,30,0)'); vig.addColorStop(1, 'rgba(25,5,30,.42)');
const WHIP = 0.2;

function frame(t) {
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  const sh = SHOTS[i];
  const c = camAt(sh, t);
  // fast camera move into and out of each new place
  let swing = 0, blur = 0, dark = 0;
  const nxt = SHOTS[i + 1];
  if (nxt && t > nxt.t0 - WHIP) { const u = (t - (nxt.t0 - WHIP)) / WHIP; if (nxt.how === 'whip') { swing = u * u * 0.55; blur = u * u; } else dark = ease(u); }
  if (i > 0 && t < sh.t0 + WHIP) { const u = 1 - (t - sh.t0) / WHIP; if (sh.how === 'whip') { swing = -u * u * 0.55; blur = u * u; } else dark = ease(u); }
  const set = SETS[sh.set]; setX = set.x;
  for (const s of Object.values(SETS)) s.g.visible = s === set;
  for (const a of Object.values(actors)) a.root.visible = false;
  for (const f of flying) f.visible = false; flash.visible = false; box_.visible = false;
  // small shake on the blasts
  let shake = 0; for (const [at, amp] of [[BOOM, 0.16], [wordAt(11, 'broke') + 0.15, 0.09], [BURST, 0.13], [wordAt(16, 'accident') + 0.15, 0.035]]) if (t >= at && t < at + 0.8) shake += amp * (1 - (t - at) / 0.8);
  const p = c.p.clone().add(new THREE.Vector3(setX + Math.sin(t * 71) * shake, Math.sin(t * 89) * shake * 0.8, 0)), l = c.l.clone().add(new THREE.Vector3(setX, 0, 0));
  camera.position.copy(p); const dir = l.sub(p); dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), -swing); camera.lookAt(p.clone().add(dir)); camera.fov = c.f; camera.updateProjectionMatrix();
  if (window.VIEW) { const v = window.VIEW; camera.position.set(setX + v[0], v[1], v[2]); camera.lookAt(setX + v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); }
  light(sh.env, setX, c.l, t);
  act(t, sh.set);
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 18; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  // beer swallows the screen at the end of the hook
  const sw = span(t, S(4) - 0.42, S(4) - 0.12) * (t < S(4) ? 1 : 0) || (t >= S(4) && t < S(4) + 0.3 ? 1 - span(t, S(4), S(4) + 0.3) : 0);
  if (sw > 0) { o2.globalAlpha = sw * 0.96; o2.fillStyle = '#2c0f03'; o2.fillRect(0, 0, w, h); o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  if (t >= BOOM && t < BOOM + 0.25) { o2.fillStyle = `rgba(255,226,170,${0.5 * (1 - (t - BOOM) / 0.25)})`; o2.fillRect(0, 0, w, h); }
  if (dark > 0) { o2.fillStyle = `rgba(12,4,16,${dark})`; o2.fillRect(0, 0, w, h); }
  if (t > DURATION - 0.7) { o2.fillStyle = `rgba(12,4,16,${span(t, DURATION - 0.7, DURATION - 0.05)})`; o2.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.93);
}
window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
renderer.domElement.style.display = 'none';
