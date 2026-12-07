// "Free biryani": a gate-crasher at a barasala function. Story, acting and camera; everything depends only on the time.
import {THREE, scene, SKY, SETS, gate, hall, box, cyl, ball, group, mat, glowSprite, canvasTex, lamps, hemi, sun, rr, fontReady, steamUpdate, plate as plate3d, cup as cup3d} from './world.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, at, talk, DURATION} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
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
const person = (key, x, y, z, pose, o = {}) => place(o.name ?? key + (o.id ?? ''), x, y, z, (g) => drawStick(g, CAST[key], pose), o);
function walking(dist, o = {}) {
  const p = dist / 0.5 * Math.PI, s = Math.sin(p), c = Math.cos(p), run = o.run ?? 0;
  return rest({yaw: 0.7, lean: (o.lean ?? 0.08) + run * 0.18, hip: [0, 0.45 + Math.abs(c) * 0.035], fA: [s * 0.2, 0.02 + Math.max(0, c) * (0.1 + run * 0.08)], fB: [-s * 0.2, 0.02 + Math.max(0, -c) * (0.1 + run * 0.08)], kA: 1, kB: 1,
    hA: o.hA ?? [0.1 - s * 0.25, 0.48 + run * 0.2], hB: o.hB ?? [-0.1 + s * 0.25, 0.48 + run * 0.2], eA: o.eA ?? 1, eB: o.eB ?? 1, face: o.face ?? FACE.neutral, over: o.over, under: o.under});
}
const mouth = (name, n, t) => ({...face(name), talk: talk(n, t)});

/* ---------- things held in a hand (drawn on the character's card; anything that rests on a table is a real 3D object) ---------- */
function plateHeld(c, x, y, o = {}) { c.save(); c.translate(x, y); c.rotate(o.tilt ?? 0); c.scale(o.s ?? 1, o.s ?? 1);
  shape(c, '#fbf6ec', () => c.ellipse(0, 0, 0.27, 0.06, 0, 0, TAU), 0.02);
  if (o.rice !== 0) { const h = (o.rice ?? 1) * 0.15; shape(c, '#f2cf7a', () => { c.moveTo(-0.2, 0.02); c.bezierCurveTo(-0.2, h * 1.5, 0.2, h * 1.5, 0.2, 0.02); c.closePath(); }, 0.018);
    for (let i = 0; i < 7; i++) { const a = i * 0.9; shape(c, i % 2 ? '#f08a1a' : '#fff4dc', () => c.arc(-0.12 + (i % 4) * 0.08, 0.03 + (i % 3) * h * 0.3, 0.014, 0, TAU), 0.004); }
    for (let i = 0; i < 3; i++) shape(c, '#7a3a1a', () => c.roundRect(-0.14 + i * 0.1, h * 0.55 + (i % 2) * 0.03, 0.085, 0.06, 0.02), 0.012);
    shape(c, '#d8e84a', () => c.arc(0.22, 0.03, 0.03, 0, TAU), 0.008); }
  c.restore(); }
function spoonHeld(c, x, y, a = 0.3, full = true) { c.save(); c.translate(x, y); c.rotate(a); line(c, INK, 0.04, () => { c.moveTo(0, 0); c.lineTo(0, 0.2); }); line(c, '#d6dae2', 0.022, () => { c.moveTo(0, 0); c.lineTo(0, 0.2); }); shape(c, '#d6dae2', () => c.ellipse(0, 0.23, 0.045, 0.06, 0, 0, TAU), 0.012); if (full) shape(c, '#f2cf7a', () => c.ellipse(0, 0.27, 0.04, 0.03, 0, 0, TAU), 0.008); c.restore(); }
function medal(c, y = 0.58) { for (const s of [-1, 1]) line(c, '#c8264a', 0.035, () => { c.moveTo(s * 0.12, 0.9); c.lineTo(0, y + 0.08); }); shape(c, '#ffcb30', () => c.arc(0, y, 0.085, 0, TAU), 0.02); shape(c, '#ffe27a', () => c.arc(0, y, 0.05, 0, TAU), 0.01); line(c, '#b88a10', 0.014, () => { c.moveTo(0, y - 0.035); c.lineTo(0, y + 0.035); c.moveTo(-0.035, y); c.lineTo(0.035, y); }); }
function giftBag(c, x, y, col = '#e8a22a', s = 1) { c.save(); c.translate(x, y); c.scale(s, s); line(c, INK, 0.05, () => { c.moveTo(-0.06, 0.2); c.quadraticCurveTo(0, 0.34, 0.06, 0.2); }); shape(c, col, () => c.roundRect(-0.14, -0.16, 0.28, 0.36, 0.03), 0.022); shape(c, '#fff4d0', () => c.roundRect(-0.07, -0.08, 0.14, 0.14, 0.02), 0.01); c.restore(); }
function tiffin(c, x, y) { c.save(); c.translate(x, y); for (let i = 0; i < 3; i++) shape(c, '#cfd3da', () => c.roundRect(-0.12, i * 0.09, 0.24, 0.085, 0.02), 0.014); line(c, INK, 0.02, () => { c.moveTo(-0.1, -0.01); c.lineTo(-0.1, 0.3); c.moveTo(0.1, -0.01); c.lineTo(0.1, 0.3); }); line(c, INK, 0.03, () => { c.moveTo(-0.1, 0.3); c.quadraticCurveTo(0, 0.4, 0.1, 0.3); }); c.restore(); }
function phone(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#1c1c24', () => c.roundRect(-0.045, -0.08, 0.09, 0.16, 0.012), 0.01); shape(c, '#8ad8ff', () => c.rect(-0.035, -0.065, 0.07, 0.125), 0.004); c.restore(); }
function cupHeld(c, x, y, col) { c.save(); c.translate(x, y); shape(c, '#fbf6ec', () => { c.moveTo(-0.07, 0.1); c.lineTo(-0.05, 0); c.lineTo(0.05, 0); c.lineTo(0.07, 0.1); c.closePath(); }, 0.014); shape(c, col, () => c.arc(0, 0.11, 0.075, 0, TAU), 0.014); c.restore(); }
function ladle(c, x, y, a = 0.3) { c.save(); c.translate(x, y); c.rotate(a); line(c, INK, 0.04, () => { c.moveTo(0, 0); c.lineTo(0, 0.34); }); line(c, '#cfd3da', 0.022, () => { c.moveTo(0, 0); c.lineTo(0, 0.34); }); shape(c, '#cfd3da', () => c.ellipse(0, 0.36, 0.07, 0.05, 0, 0, TAU), 0.012); c.restore(); }
const exclaim = (c, x, y, s = 1, col = '#ffd24a') => { c.save(); c.translate(x, y); c.scale(s, s); shape(c, col, () => { c.moveTo(-0.025, 0.12); c.lineTo(0.025, 0.12); c.lineTo(0.015, -0.04); c.lineTo(-0.015, -0.04); c.closePath(); c.moveTo(0.022, -0.075); c.arc(0, -0.075, 0.022, 0, TAU); }, 0.012); c.restore(); };

/* ================= 3D things that move in the world ================= */
const SPOT = new THREE.Vector3(5.8, 0, -0.6);
const plates3 = [...Array(5)].map(() => { const p = plate3d(SETS.hall.g, 0, -9, 0, true, 1); return p; }), cups3 = [...Array(4)].map((_, i) => cup3d(SETS.hall.g, 0, -9, 0, ['#f8a8c0', '#fff4e0', '#f8a03a', '#7a4a2a'][i], 1.15));
const servePlate = plate3d(SETS.hall.g, 0, -9, 0, true, 1.05);
const tiffin3 = group(0, -9, 0, SETS.hall.g); for (let i = 0; i < 3; i++) cyl(0.13, 0.13, 0.08, mat('#cfd3da', 0.2, 0.9), 0, 0.05 + i * 0.085, 0, tiffin3, 18);
const petal = [...Array(46)].map((_, i) => ball(0.032, mat(i % 2 ? '#ffb02a' : '#d8264a', 0.8), 0, -9, 0, SETS.hall.g, false));
const dropsT = [...Array(10)].map(() => ball(0.03, mat('#9ae0ff', 0.2, 0.1, {transparent: true, opacity: 0.85}), 0, -9, 0, SETS.hall.g, false));

/* ================= camera ================= */
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip') => SHOTS.push({t0, set, env, keys, how});
const k = (t, p, l, f = 44) => [t, p, l, f];
// A. the hook: the gold-medal podium at dusk
shot(0, 'gate', 'dusk', [k(0, [2.6, 1.6, 6.8], [5.9, 2.1, -0.6], 50), k(at(1, 0.45), [4.2, 2.0, 5.6], [5.8, 2.4, -0.6], 44), k(at(1, 0.7), [5.0, 2.5, 3.8], [5.8, 2.7, -0.6], 38), k(S(2) - 0.15, [5.5, 2.7, 2.6], [5.8, 2.7, -0.6], 33)]);
// B. he strolls to the hall, past the board and the gate table
shot(S(2), 'gate', 'dusk', [k(S(2), [9.0, 2.0, 7.6], [5.0, 1.8, -1.0], 50), k(at(2, 0.5), [4.4, 2.2, 7.6], [2.6, 1.9, -2.4], 48), k(at(2, 0.78), [1.8, 2.6, 7.4], [0.6, 2.4, -4.2], 50), k(S(3) - 0.15, [0.8, 3.0, 6.8], [0.4, 2.4, -6.5], 54)]);
// C. into the hall, across to the starters counter
shot(S(3), 'hall', 'hallA', [k(S(3), [3.0, 2.6, 10.2], [-1.0, 1.6, 2.0], 52), k(at(3, 0.4), [-3.0, 2.5, 9.0], [-6.0, 1.6, 0.0], 50), k(at(3, 0.66), [-5.4, 2.2, 3.6], [-8.6, 1.6, -3.8], 42), k(S(4) - 0.1, [-6.0, 2.0, 3.2], [-8.6, 1.6, -3.8], 38)]);
// D. everybody buys it
shot(S(4), 'hall', 'hallC', [k(S(4), [-4.4, 2.4, 8.8], [-2.6, 1.5, 0.4], 42), k(at(4, 0.42), [1.6, 2.4, 8.2], [2.2, 1.5, 0.2], 42), k(at(4, 0.8), [6.4, 2.4, 8.0], [8.2, 1.5, 1.0], 42), k(S(5) - 0.1, [6.4, 2.4, 7.6], [8.2, 1.5, 1.0], 44)]);
// E. the buffet
shot(S(5), 'hall', 'hallB', [k(S(5), [3.2, 3.0, 3.6], [6.8, 1.4, -4.8], 48), k(at(5, 0.5), [3.8, 2.7, 2.6], [5.8, 1.4, -3.8], 42), k(S(6) - 0.1, [4.0, 2.3, 1.8], [5.2, 1.5, -3.2], 38)]);
// F. the spoon, the hand on the shoulder
shot(S(6), 'hall', 'hallB', [k(S(6), [5.4, 1.6, 2.6], [5.3, 1.4, -2.6], 36), k(at(6, 0.6), [5.4, 1.6, 2.4], [5.3, 1.4, -2.6], 34), k(at(6, 0.66), [5.4, 1.6, 2.0], [5.3, 1.4, -2.6], 30), k(S(7) - 0.1, [5.4, 1.6, 2.0], [5.3, 1.4, -2.6], 30)]);
// G. the serious uncle
shot(S(7), 'hall', 'hallB', [k(S(7), [5.4, 1.6, 2.0], [5.3, 1.4, -2.6], 30), k(at(7, 0.5), [6.8, 1.7, 3.2], [5.5, 1.45, -2.6], 40), k(S(8) - 0.1, [6.6, 1.7, 2.8], [5.6, 1.5, -2.6], 38)]);
shot(S(8), 'hall', 'hallB', [k(S(8), [6.9, 1.7, 2.4], [5.7, 1.55, -2.5], 38), k(S(9) - 0.1, [6.6, 1.7, 1.9], [5.7, 1.55, -2.5], 34)]);
shot(S(9), 'hall', 'hallB', [k(S(9), [4.0, 1.6, 2.2], [5.0, 1.4, -2.6], 38), k(at(9, 0.5), [4.2, 1.6, 1.8], [5.0, 1.4, -2.6], 34), k(S(10) - 0.1, [4.3, 1.6, 1.8], [5.0, 1.4, -2.6], 35)]);
shot(S(10), 'hall', 'hallB', [k(S(10), [6.9, 1.7, 2.4], [5.7, 1.55, -2.5], 38), k(at(10, 0.46), [6.6, 1.7, 2.0], [5.7, 1.55, -2.5], 34)]);
shot(at(10, 0.46), 'gate', 'dusk', [k(at(10, 0.46), [-3.0, 2.3, 8.2], [-5.4, 2.2, 1.8], 46), k(at(10, 0.82), [-4.6, 2.3, 6.8], [-5.4, 2.25, 1.8], 40)]);
shot(at(10, 0.82), 'hall', 'hallB', [k(at(10, 0.82), [6.6, 1.7, 2.0], [5.7, 1.55, -2.5], 34), k(S(11) - 0.1, [6.4, 1.7, 1.8], [5.7, 1.55, -2.5], 31)]);
// K. he wants to run
shot(S(11), 'hall', 'hallB', [k(S(11), [4.2, 1.8, 1.4], [5.0, 1.6, -2.6], 36), k(at(11, 0.4), [4.3, 1.75, 1.0], [5.0, 1.6, -2.6], 30)]);
shot(at(11, 0.42), 'hall', 'hallB', [k(at(11, 0.42), [5.0, 1.75, -2.0], [1.4, 2.7, 11.0], 40), k(at(11, 0.74), [5.0, 1.75, -2.0], [0.8, 3.1, 11.0], 30)]);
shot(at(11, 0.74), 'hall', 'hallB', [k(at(11, 0.74), [5.8, 0.55, -0.2], [5.0, 0.8, -2.6], 42), k(S(12) - 0.1, [5.6, 0.7, -0.4], [5.0, 0.95, -2.6], 38)]);
// L. aside, towards the pillar
shot(S(12), 'hall', 'hallB', [k(S(12), [3.0, 1.9, 3.4], [6.0, 1.5, -2.4], 46), k(at(12, 0.6), [7.4, 1.8, 3.4], [9.6, 1.45, -1.8], 42), k(S(13) - 0.1, [8.2, 1.6, 2.8], [10.6, 1.4, -1.8], 40)]);
shot(S(13), 'hall', 'hallB', [k(S(13), [8.0, 1.4, 3.2], [10.7, 1.2, -1.8], 42), k(at(13, 0.42), [8.6, 1.4, 2.9], [10.7, 1.2, -1.8], 40)]);
shot(at(13, 0.45), 'hall', 'hallB', [k(at(13, 0.45), [1.5, 2.8, 7.6], [9.5, 1.3, -1.8], 52), k(S(14) - 0.1, [3.5, 2.6, 7.0], [10.0, 1.3, -1.8], 48)]);
shot(S(14), 'hall', 'hallB', [k(S(14), [8.5, 1.35, 3.2], [10.8, 1.2, -1.8], 42), k(at(14, 0.5), [9.0, 1.3, 3.0], [10.8, 1.2, -1.8], 40)]);
shot(at(14, 0.58), 'hall', 'hallB', [k(at(14, 0.58), [7.6, 2.0, 3.4], [10.5, 1.3, -1.8], 46), k(S(15) - 0.1, [8.2, 1.8, 3.0], [10.5, 1.3, -1.8], 42)]);
// O. the table
shot(S(15), 'hall', 'hallC', [k(S(15), [1.2, 2.6, 6.6], [3.2, 1.2, 0.4], 46), k(at(15, 0.5), [2.9, 2.2, 5.8], [3.4, 1.15, 0.2], 46), k(S(16) - 0.1, [3.2, 2.1, 5.6], [3.5, 1.2, 0.0], 46)]);
// P. the gate at night
shot(S(16), 'gate', 'night', [k(S(16), [3.6, 2.4, 12.0], [0.4, 2.7, -3.4], 54), k(at(16, 0.36), [0.9, 1.8, 4.2], [-1.9, 1.9, -3.5], 44), k(at(16, 0.62), [0.0, 2.0, 3.6], [-1.6, 1.8, -3.0], 46), k(at(16, 0.84), [2.4, 2.6, 7.6], [3.2, 1.8, -1.6], 54), k(DURATION, [1.8, 6.6, 16.0], [1.8, 2.4, -3.0], 54)], 'fade');

const V = (a) => new THREE.Vector3(...a);
function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}

/* ================= light for each place ================= */
const ENVS = {
  dusk: {sky: 'dusk', fog: ['#8a5a78', 0.007], hemi: ['#ffc0a0', '#6a4a5a', 1.05], sun: ['#ffa868', 1.7, [0.55, 0.32, 0.75]], tint: '#ffe8d8', ei: 0.5, lamps: [[5.8, 3.4, 2.0, 7], [0, 3.8, -3.5, 7], [-5.4, 3.6, 4.2, 4], [-7.4, 3.2, 5.6, 3], [7.4, 3.2, 5.6, 3]]},
  night: {sky: 'night', fog: ['#1a1838', 0.009], hemi: ['#7f94e0', '#3a2a48', 0.9], sun: ['#9ab0ff', 0.7, [0.3, 0.7, 0.6]], tint: '#ece6f6', ei: 0.35, lamps: [[-3.2, 2.6, -1.2, 7], [0, 3.6, -3.5, 8], [3.6, 2.6, -1.6, 5], [-7.4, 3.2, 5.6, 4], [7.4, 3.2, 5.6, 4], [1.5, 2.6, 4.0, 3]]},
  hallA: {sky: 'hall', fog: ['#dccaa4', 0.0045], hemi: ['#fff4e0', '#c8a078', 1.5], sun: ['#fff0d0', 1.9, [-0.3, 0.85, 0.45]], tint: '#fff6ea', ei: 0.6, lamps: [[-8.4, 4.2, -1.5, 6], [-4, 4.8, 3, 4], [0, 4.6, 6, 3], [5, 4.6, 2, 3]]},
  hallB: {sky: 'hall', fog: ['#d8b890', 0.005], hemi: ['#ffe4c4', '#c08a60', 1.4], sun: ['#ffd8a8', 1.7, [0.3, 0.85, 0.5]], tint: '#fff0dc', ei: 0.55, lamps: [[7.0, 3.6, -2.2, 8], [4.5, 2.6, 0.5, 4], [9.5, 3.0, -1.5, 4], [2.0, 4.8, 3.0, 3]]},
  hallC: {sky: 'hall', fog: ['#dcc29a', 0.005], hemi: ['#ffeccc', '#c89868', 1.5], sun: ['#ffe2b0', 1.8, [-0.2, 0.85, 0.5]], tint: '#fff2e0', ei: 0.55, lamps: [[3.0, 3.4, 2.6, 7], [-3.0, 3.6, 2.8, 5], [0, 4.8, 7, 3], [8.5, 3.6, 3.5, 4]]},
};
function light(name, setx, look, t) {
  const e = ENVS[name];
  scene.background = SKY[e.sky]; scene.environment = ENV[e.sky]; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(setx + look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 24);
  lamps.forEach((l, i) => { const s = e.lamps?.[i]; if (!s) { l.intensity = 0; return; } l.position.set(setx + s[0], s[1], s[2]); l.intensity = s[3] * (1 + Math.sin(t * 17 + i * 2) * 0.04); });
  TINT = e.tint;
}

/* ================= the story ================= */
const lineOf = (t) => { for (let n = 16; n >= 1; n--) if (t >= S(n)) return n; return 1; };
const sit = (extra = {}) => rest({hip: [0, 0.44], ...extra});   // seated guests stand behind a table that hides the legs

function hookAndGate(t, night) {
  const g = gate;
  const hook = t < S(2);
  g.podium.visible = hook || t >= at(10, 0.46) && t < at(10, 0.82) ? true : !night;
  g.beam1.visible = g['beam-1'].visible = !night; g.confetti.forEach((c, i) => { const u = ((t * 0.55 + rr(i, 61)) % 1), on = hook && t > 0.2; c.visible = on; c.position.set(5.8 + (rr(i, 62) - 0.5) * 6.5 + Math.sin(u * 9 + i) * 0.35, 6.4 - u * 6.2, -0.6 + (rr(i, 63) - 0.5) * 4.5 + Math.cos(u * 7 + i) * 0.3); c.rotation.set(u * 14 + i, u * 9, u * 11); });
  g.bags.forEach((b, i) => { b.visible = !(night && t >= at(16, 0.5) && i < 5 && t >= at(16, 0.48) + 0.14 * i + 0.1); });
  if (hook) {
    const bob = Math.sin(t * 6) * 0.015, cheer = span(t, at(1, 0.55), at(1, 0.68));
    person('suresh', 5.8, 1.14, -0.6, rest({lean: -0.05, hA: [0.34, 1.12 + cheer * 0.1 + bob], hB: [-0.4, 0.98 + cheer * 0.2 + Math.sin(t * 9) * 0.04], eA: -1, eB: 1, face: cheer > 0.5 ? face('laugh', {up: 1}) : FACE.proud, under: (c) => medal(c), over: (c, h) => plateHeld(c, h.A[0], h.A[1] + 0.08, {s: 1.1})}), {blob: false});
    // a few people cheering at the foot of the podium, because it is a very serious sport
    person('boy', 3.3, 0, 2.6, rest({hA: [0.3, 0.9 + Math.abs(Math.sin(t * 7)) * 0.2], hB: [-0.3, 0.9 + Math.abs(Math.sin(t * 7 + 1)) * 0.2], eA: -1, eB: 1, face: FACE.laugh}), {s: 0.68});
    person('girl', 8.0, 0, 2.4, rest({hA: [0.3, 0.86 + Math.abs(Math.sin(t * 8)) * 0.2], hB: [-0.3, 0.86 + Math.abs(Math.sin(t * 8 + 2)) * 0.2], eA: -1, eB: 1, face: FACE.laugh}), {s: 0.64});
    person('manB', 8.7, 0, 0.2, rest({yaw: -0.4, hA: [0.12, 0.62], hB: [-0.12, 0.62 + Math.abs(Math.sin(t * 6)) * 0.1], eA: -1, eB: 1, face: FACE.proud}));
    person('greeter', 2.8, 0, -1.0, rest({yaw: 0.3, tilt: 0.1, hA: [0.2, 0.64], eA: -1, face: face('neutral', {py: -1}), over: (c, h) => phone(c, h.A[0] + 0.02, h.A[1] + 0.08, 0.1)}), {name: 'greet1'});
  }
  // B: the stroll
  const stroll = t >= S(2) && t < S(3);
  if (stroll) {
    const u = (t - S(2)) / (S(3) - S(2)), pu = ease(clamp(u / 0.78)), x = lerp(6.4, 0.5, pu), zz = lerp(1.6, -1.6, pu), into = span(t, at(2, 0.74), S(3) - 0.2), d = (6.4 - x);
    const collar = span(t, at(2, 0.3), at(2, 0.4)) * (1 - span(t, at(2, 0.5), at(2, 0.6)));
    const walk = walking(d * 1.15, {hA: collar > 0.1 ? [0.18, 0.92] : undefined, eA: -1, hB: [-0.16, 0.5], lean: -0.02, face: FACE.smug});
    person('suresh', x, into * 0.5, lerp(zz, -4.8, into), {...walk, hip: [0, 0.46]}, {flip: true});
    // the gate table: the greeter is on his phone and sees only a confident shirt
    const nod = span(t, at(2, 0.5), at(2, 0.56)) * (1 - span(t, at(2, 0.62), at(2, 0.7)));
    person('greeter', 3.6, 0, -3.95, rest({yaw: -0.3, tilt: 0.06 - nod * 0.2, hA: [0.2, 0.7], eA: -1, hB: [-0.16, 0.5], face: nod > 0.3 ? FACE.calm : face('neutral', {py: -1}), over: (c, h) => phone(c, h.A[0] + 0.02, h.A[1] + 0.08, 0.1)}), {name: 'greet1'});
    person('server', -3.2, 0, -4.0, rest({yaw: 0.3, hA: [0.3, 0.74 + Math.sin(t * 3) * 0.04], eA: -1, face: FACE.calm}), {name: 'host0'});
    person('auntyG', -2.0, 0, 0.6, walking(t * 0.5, {face: FACE.calm, hB: [-0.2, 0.7], eB: 1}), {s: 1});
    person('manC', 8.8, 0, 2.2, rest({yaw: -0.5, hA: [0.12, 0.62], eA: -1, face: FACE.calm}), {name: 'idleC'});
  }
}

function hallStory(t) {
  const n = lineOf(t), h = hall;
  h.fans.forEach((b, i) => { b.rotation.y = t * (6 + i * 0.1); });
  h.steam.forEach((s, i) => steamUpdate(s, t + i * 0.37, i === 0 ? 1.5 : 1.0, 0.3, i === 0 ? 0.8 : 0.5, 0.5));
  [servePlate, tiffin3, ...plates3, ...cups3, ...petal, ...dropsT].forEach((o) => { o.visible = false; });
  // background crowd, always in the hall
  const at_ = (key, x, z, o = {}) => person(key, x, 0, z, sit({hA: [0.3, 0.72 + Math.sin(t * 4 + x) * 0.04], eA: -1, hB: [-0.2, 0.7], eB: 1, face: o.face ?? FACE.smug, yaw: o.yaw ?? 0, tilt: o.tilt ?? 0, ...(o.pose ?? {})}), {id: o.id ?? '', ppu: 260, s: o.s ?? 1});
  const eat = (t, i) => { const m = (Math.sin(t * 2.6 + i * 1.7) + 1) / 2; return [0.12 + m * 0.02, 0.5 + m * 0.5]; };
  const eating = (key, x, z, i, o = {}) => person(key, x, 0, z, sit({hA: eat(t, i), eA: -1, hB: [-0.3, 0.55], eB: 1, face: o.face ?? FACE.calm, yaw: o.yaw ?? 0, over: (c, hnd) => spoonHeld(c, hnd.A[0], hnd.A[1] - 0.02, 0.4, false)}), {ppu: 260, id: 'e' + i, s: o.s ?? 1});
  // L4: the guests decide he is family
  const buy = n === 4 ? span(t, S(4), S(4) + 0.5) : 0, tilt = (i) => buy * (0.12 + Math.sin(t * 5 + i) * 0.03);
  const T = h.tables;
  eating('auntyR', -3.3, 0.3, 1, {yaw: 0.3}); eating('manB', -1.9, 0.2, 2, {yaw: -0.3}); eating('boy', -2.6, 0.45, 3, {s: 0.7});
  person('nani', -0.9, 0, 0.4, sit({tilt: n === 4 ? 0.12 : 0, hA: n === 4 && t > at(4, 0.55) ? [0.3, 0.82] : [0.24, 0.62], hB: [-0.24, 0.6], eA: -1, eB: 1, face: n === 4 && t > at(4, 0.4) ? FACE.laugh : FACE.calm, yaw: -0.2}), {ppu: 260, id: 'n'});
  const huddle = n >= 12 && n <= 14;   // keep the pillar corner clear for the aside
  const tbl = n === 15;   // the table shot needs its own space
  if (!tbl) eating('auntyB', 3.4, -0.35, 4, {yaw: -0.3}); if (!huddle) { eating('manC', 7.4, 0.4, 5, {yaw: 0.2}); eating('auntyP', 9.0, 0.5, 6, {yaw: -0.2}); }
  if (!huddle) person('girl', 9.7, 0, 1.2, sit({hA: [0.3, 0.62], eA: -1, face: FACE.calm}), {ppu: 260, s: 0.64, id: 'g'});
  eating('manA', -8.7, 1.7, 7, {yaw: 0.3}); eating('auntyG', -7.6, 1.6, 8, {yaw: -0.3});
  eating('auntyP', -4.2, 3.5, 9, {id: 'b', yaw: 0.2}); eating('manB', -2.6, 3.4, 10, {id: 'b', yaw: -0.3});
  if (!tbl) { eating('auntyR', 3.0, 3.3, 11, {id: 'b'}); eating('manA', 4.5, 3.2, 12, {id: 'b', yaw: 0.2}); }
  // L4 whisperers near the camera
  if (n === 4) { const w = (i, x, z, key, side) => person(key, x, 0, z, sit({yaw: side * 0.4, tilt: side * (0.1 + 0.05 * Math.sin(t * 7 + i)), hA: [0.2 * side + 0.2, 0.78], hB: [-0.16, 0.56], eA: -1, eB: 1, face: i % 2 ? FACE.smug : FACE.laugh}), {id: 'w' + i, ppu: 300}); w(1, -5.7, 5.3, 'auntyR', 1); w(2, -4.6, 5.4, 'auntyB', -1); w(3, 1.4, 5.8, 'manC', 1); w(4, 2.6, 5.9, 'auntyP', -1); }
  else { eating('auntyR', -5.7, 5.3, 13, {id: 'w'}); eating('auntyB', -4.6, 5.4, 14, {id: 'w'}); if (!tbl) eating('manC', 1.4, 5.8, 15, {id: 'w'}); }
  // the ice-cream man
  person('server', -11.2, 0, 2.7, rest({yaw: 0.5, hA: [0.3, 0.9 + Math.sin(t * 3) * 0.06], eA: -1, face: FACE.calm, over: (c, hnd) => cupHeld(c, hnd.A[0], hnd.A[1] + 0.04, '#f8a8c0')}), {id: 'ice', ppu: 260});
  person('boy', -9.7, 0, 3.6, rest({yaw: 0.7, hA: [0.3, 0.7], eA: -1, face: FACE.laugh}), {id: 'ic', ppu: 260, s: 0.7});
  // caterer at the starters, servers at the buffet
  const scold = n === 3 && t >= at(3, 0.7);
  const cat = n < 3 ? FACE.calm : n === 3 ? (t < at(3, 0.7) ? FACE.calm : face('scared', {sweat: 1})) : n === 4 && t < at(4, 0.5) ? face('scared', {sweat: 1}) : FACE.calm;
  person('caterer', -7.6, 0, -5.3, rest({yaw: -0.2, lean: scold ? 0.1 : 0, tilt: scold ? -0.1 : 0, hA: scold ? [0.4, 0.9] : [0.28, 0.7], hB: [-0.28, 0.7], eA: -1, eB: 1, face: cat, over: (c, hnd) => { if (!scold) ladle(c, hnd.A[0], hnd.A[1], 0.2); }}), {ppu: 340});
  person('server', 4.0, 0, -5.4, rest({hA: [0.3, 0.7 + Math.sin(t * 2.5) * 0.06], hB: [-0.3, 0.68], eA: -1, eB: 1, face: FACE.calm}), {id: 'bf1', ppu: 300});
  const ladling = n === 5;
  person('server', 7.0, 0, -5.6, rest({yaw: -0.2, hA: ladling ? [0.3 + Math.sin(t * 4) * 0.06, 0.8 + Math.sin(t * 4) * 0.12] : [0.3, 0.7], hB: [-0.3, 0.68], eA: -1, eB: 1, face: FACE.calm, over: (c, hnd) => ladle(c, hnd.A[0], hnd.A[1] - 0.02, 0.4)}), {id: 'bf2', ppu: 340});
  person('server', 9.8, 0, -5.4, rest({hA: [0.3, 0.7], hB: [-0.3, 0.68], eA: -1, eB: 1, face: FACE.calm}), {id: 'bf3', ppu: 300});
  // a queue at the buffet, waiting with empty plates
  (huddle ? [] : [['manA', 11.2, -3.4], ['auntyP', 9.7, -3.1]]).forEach(([key, x, z], i) => person(key, x, 0, z, rest({yaw: -0.5, hA: [0.26, 0.66], eA: -1, face: FACE.calm, over: (c, hnd) => plateHeld(c, hnd.A[0] + 0.03, hnd.A[1] + 0.05, {rice: 0, s: 0.9})}), {id: 'q' + i, ppu: 260}));

  /* ----- the stars ----- */
  const SX = 5.0, SZ = -2.6;   // Suresh at the buffet
  if (n === 3) {
    const u = clamp((t - S(3)) / (at(3, 0.66) - S(3))), x = lerp(1.2, -9.7, ease(u)), z = lerp(3.4, -2.4, ease(u)), d = (1.2 - x) + (3.4 - z) * 0.4;
    if (t < at(3, 0.66)) person('suresh', x, 0, z, walking(d * 0.8, {face: FACE.smug, lean: -0.03, hA: [0.18, 0.9], eA: -1, hB: [-0.2, 0.5]}), {flip: true});
    else { const q = talk(3, t); person('suresh', -9.7, 0, -2.4, rest({yaw: 0.55, lean: 0.07, hA: [0.34, 0.5], hB: [-0.3, 0.52], eA: -1, eB: 1, face: {...face('angry', {px: 1}), talk: q}})); }
  }
  if (n === 4 && t > S(4)) person('suresh', -9.7, 0, -2.4, rest({yaw: 0.55, hA: [0.34, 0.5], hB: [-0.3, 0.52], eA: -1, eB: 1, face: FACE.proud}));
  if (n === 5) {
    const u = (t - S(5)) / (S(6) - S(5)), load = clamp(u * 2.2), lift = span(t, at(5, 0.6), at(5, 0.78)), bump = Math.sin(clamp(u * 2.2) * 9) * 0.02;
    servePlate.visible = lift < 0.99; servePlate.position.set(SX + 0.5, 0.88, -4.0 + 0.6); servePlate.scale.setScalar(1.05);
    person('suresh', SX, 0, SZ, rest({yaw: 0.5, hA: lift > 0.1 ? [0.28, lerp(0.5, 0.74, lift)] : [0.34, 0.74], eA: -1, hB: [-0.3, 0.55], eB: 1, face: lift > 0.1 ? FACE.proud : face('smug', {py: 1}), over: (c, hnd) => { if (lift > 0.05) plateHeld(c, hnd.A[0], hnd.A[1] + 0.04, {rice: 0.4 + lift * 0.7, s: 1.1}); }}));
    // a second plate is filled for fun: three rice mounds appear on the counter
    plates3.slice(0, 2).forEach((p, i) => { p.visible = true; p.position.set(8.2 + i * 0.5, 0.9, -4.8); });
  }
  const tapT = at(6, 0.62);
  if (n === 6) {
    const bite = span(t, at(6, 0.2), at(6, 0.58)), tap = t >= tapT, hit = span(t, tapT, tapT + 0.14), sink = span(t, tapT + 0.05, tapT + 0.4);
    const mouthPos = [0.04, 0.99];
    person('suresh', SX, 0, SZ, rest({yaw: 0.2, lean: tap ? -0.04 * (1 - sink) + 0.03 : 0, hip: [0, 0.46 - hit * 0.04 + sink * 0.0], tilt: tap ? -0.05 : 0, hA: tap ? [0.28 - sink * 0.06, 0.74 + (1 - hit) * 0.22] : [lerp(0.3, 0.1, bite), lerp(0.62, 0.98, bite)], eA: -1, hB: [-0.3, 0.55], eB: 1,
      face: tap ? face('shock', {sweat: sink > 0.4 ? 1 : 0, px: -1}) : bite > 0.6 ? face('wink', {up: 0.4}) : FACE.sneak,
      over: (c, hnd) => { plateHeld(c, -0.3, 0.56, {rice: 1, s: 1.1, tilt: -0.04}); spoonHeld(c, hnd.A[0], hnd.A[1] - 0.04, tap ? 0.9 : 0.1, true); if (sink > 0.5) exclaim(c, 0.5, 1.15, 1.2, '#ff4a4a'); }}), {name: 'suresh'});
    // the uncle's hand: only his arm and silk sleeve enter from the side
    const come = span(t, tapT - 0.45, tapT);
    person('uncle', SX + 0.7 + (1 - come) * 0.5, 0, SZ + 0.12, rest({yaw: -0.4, lean: 0.03, hB: [-0.5 + (1 - come) * 0.3, 0.9 - (1 - come) * 0.1 + hit * -0.04], eB: 1, hA: [0.28, 0.5], eA: -1, face: FACE.flat}), {name: 'uncle'});
  }
  const turn = span(t, at(7, 0.12), at(7, 0.55));
  if (n === 7) {
    person('suresh', SX, 0, SZ, rest({yaw: lerp(0.2, -0.65, turn), tilt: 0.05, hA: [0.28, 0.72], eA: -1, hB: [-0.3, 0.55], eB: 1, face: face('scared', {sweat: 1, px: -1}), over: (c, hnd) => { plateHeld(c, -0.3, 0.56, {rice: 1, s: 1.1}); spoonHeld(c, hnd.A[0], hnd.A[1] - 0.04, 0.8, true); }}), {name: 'suresh'});
    person('uncle', SX + 0.7, 0, SZ + 0.12, rest({yaw: -0.5, hB: [-0.5, 0.9], eB: 1, hA: [0.34, 0.56], eA: -1, face: turn > 0.4 ? face('angry', {brow: 0.4}) : FACE.flat}), {name: 'uncle'});
  }
  if (n === 8) {
    const ask = talk(8, t);
    person('suresh', SX, 0, SZ, rest({yaw: -0.5, tilt: 0.04, hA: [0.28, 0.72], eA: -1, hB: [-0.3, 0.55], eB: 1, face: face('scared', {sweat: 1, px: -1}), over: (c, hnd) => { plateHeld(c, -0.3, 0.56, {rice: 1, s: 1.1}); spoonHeld(c, hnd.A[0], hnd.A[1] - 0.04, 0.8, true); }}), {name: 'suresh'});
    person('uncle', SX + 0.75, 0, SZ + 0.12, rest({yaw: -0.5, lean: 0.07 + Math.sin(t * 5) * 0.01, hB: [-0.46, 0.9], eB: 1, hA: [0.34, 0.5 + Math.sin(t * 6) * 0.02], eA: -1, face: {...face('angry', {brow: 0.3}), talk: ask}}), {name: 'uncle'});
  }
  if (n === 9) {
    const gulp = span(t, S(9) + 0.2, at(9, 0.42)), say = talk(9, t);
    person('suresh', SX, 0, SZ, rest({yaw: -0.45, tilt: 0.04 * Math.sin(t * 20) * gulp, hA: [0.28, 0.72], eA: -1, hB: [-0.3, 0.55], eB: 1, face: say > 0 ? {...face('neutral', {sweat: 1, up: 0.5}), talk: say} : face('scared', {sweat: 1, px: -1}), over: (c, hnd) => { plateHeld(c, -0.3 + Math.sin(t * 45) * 0.012 * (1 - say), 0.56, {rice: 1, s: 1.1}); spoonHeld(c, hnd.A[0], hnd.A[1] - 0.04, 0.8, true); }}), {name: 'suresh'});
    person('uncle', SX + 0.75, 0, SZ + 0.12, rest({yaw: -0.5, lean: 0.04, hB: [-0.46, 0.9], eB: 1, hA: [0.34, 0.5], eA: -1, face: say > 0 ? face('flat', {brow: 0.6}) : FACE.flat}), {name: 'uncle'});
  }
  if (n === 10) {
    const sp = talk(10, t), point = span(t, at(10, 0.42), at(10, 0.5));
    person('suresh', SX, 0, SZ, rest({yaw: -0.4, hA: [0.28, 0.72], eA: -1, hB: [-0.3, 0.55], eB: 1, face: face('scared', {sweat: 1, px: -1}), over: (c, hnd) => { plateHeld(c, -0.3, 0.56, {rice: 1, s: 1.1}); spoonHeld(c, hnd.A[0], hnd.A[1] - 0.04, 0.8, true); }}), {name: 'suresh'});
    person('uncle', SX + 0.75, 0, SZ + 0.12, rest({yaw: -0.5, lean: 0.05, hB: [-0.3 - point * 0.15, 0.62 + point * 0.4], eB: 1, hA: [0.34, 0.5], eA: -1, face: {...face('smug', {brow: 0.7, eye: 'half', mouth: 'frown'}), talk: sp}}), {name: 'uncle'});
  }
  if (n === 11) {
    const set = span(t, S(11) + 0.4, at(11, 0.38)), shake = Math.sin(t * 38) * 0.01, ready = span(t, at(11, 0.72), at(11, 0.9));
    plates3[0].visible = set > 0.4 || t > at(11, 0.4); plates3[0].position.set(6.0, 0.9, -4.55);
    person('suresh', SX, 0, SZ, rest({yaw: -0.2 + ready * 0.4, lean: ready * 0.22, hip: [0, 0.46 - ready * 0.06], fA: [0.12 + ready * 0.1, 0.02], fB: [-0.12 - ready * 0.2, 0.02 + ready * 0.06], hA: [0.28, 0.72 - set * 0.2], eA: -1, hB: [-0.3, 0.55], eB: 1, face: face('scared', {sweat: 1, px: ready > 0.1 ? 1 : -0.4}), over: (c, hnd) => { if (set < 0.4) plateHeld(c, -0.3 + shake, 0.56, {rice: 1, s: 1.1}); }}), {name: 'suresh'});
    person('uncle', SX + 0.75, 0, SZ + 0.12, rest({yaw: -0.5, hB: [-0.46, 0.9], eB: 1, hA: [0.34, 0.5], eA: -1, face: face('flat', {brow: 0.6})}), {name: 'uncle'});
    dropsT.forEach((d, i) => { const u = ((t * 1.6 + i / 10) % 1); d.visible = true; d.position.set(SX + (rr(i, 71) - 0.5) * 0.8, 1.9 - u * 0.5, SZ + 0.2 + (rr(i, 72) - 0.5) * 0.3); d.scale.setScalar(0.6 + 0.6 * (1 - u)); });
  }
  const walkU = clamp((t - S(12)) / (at(12, 0.62) - S(12)));
  if (n === 12) {
    const x = lerp(SX, 10.4, ease(walkU)), d = (x - SX) * 1.3, z = lerp(SZ, -1.8, ease(walkU));
    plates3[0].visible = true; plates3[0].position.set(6.0, 0.9, -4.55);
    const smile = t > S(12) + 0.2;
    person('suresh', x, 0, z, walking(d, {yaw: 0.6, lean: -0.06, face: face('shock', {sweat: 1}), hA: [0.3, 0.55], hB: [-0.16, 0.5], eA: 1}), {name: 'suresh'});
    person('uncle', x + 0.62, 0, z + 0.05, walking(d * 1.0 + 0.2, {yaw: 0.6, face: smile ? FACE.laugh : FACE.flat, hA: [0.1, 0.5], hB: [-0.52, 0.88], eB: 1, lean: 0.04}), {name: 'uncle'});
  }
  if (n >= 13 && n <= 14) {
    const w = n === 13 ? talk(13, t) : 0, w2 = n === 14 ? talk(14, t) : 0, reveal = n === 14 ? span(t, at(14, 0.42), at(14, 0.55)) : 0;
    const ph = n === 13 ? clamp((t - S(13)) / (S(14) - S(13))) : 1;
    const sf = n === 13 ? (ph < 0.4 ? face('scared', {sweat: 1}) : ph < 0.7 ? face('shock', {up: 1}) : FACE.laugh) : (reveal > 0.5 ? FACE.laugh : FACE.laugh);
    person('suresh', 10.4, 0, -1.8, rest({yaw: -0.5, tilt: n === 13 ? 0.1 * (1 - ph) : 0.04, hA: n === 14 ? [0.3, 0.7 + Math.abs(Math.sin(t * 8)) * 0.12] : [0.3, 0.55], eA: -1, hB: [-0.2, 0.52], eB: 1, face: sf}), {name: 'suresh'});
    person('uncle', 11.1, 0, -1.8, rest({yaw: -0.5, lean: n === 13 ? 0.12 : 0.04, hB: n === 13 ? [-0.42, 0.98] : [-0.4, 0.7], eB: 1, hA: n === 14 ? [0.3 - reveal * 0.15, 0.56 + reveal * 0.18] : [0.34, 0.52], eA: -1, face: {...face('sneak'), talk: w || w2}, over: (c, hnd) => { if (n === 14 && reveal > 0.05) tiffin(c, 0.14 + (1 - reveal) * 0.1, 0.5 - (1 - reveal) * 0.0); }}), {name: 'uncle'});
  }
  if (n === 15) {
    const u = (t - S(15)) / (S(16) - S(15)), e = (i) => [0.12 + (Math.sin(t * 2.8 + i) + 1) * 0.01, 0.5 + (Math.sin(t * 2.8 + i) + 1) * 0.28];
    const T2 = T[1]; const tx = 2.8, tz = 0.6;
    // plates and ice creams really stand on the table
    plates3[0].visible = plates3[1].visible = true; plates3[0].position.set(2.4, 0.84, 0.72); plates3[1].position.set(3.9, 0.84, 0.72);
    plates3[2].visible = plates3[3].visible = u > 0.25; plates3[2].position.set(3.15, 0.84, 0.95); plates3[3].position.set(3.15, 0.84, 0.35);
    cups3.forEach((cp, i) => { cp.visible = u > 0.42 + i * 0.13 && i < 3; cp.position.set(2.55 + i * 0.5, 0.84, 1.15 - (i % 2) * 0.2); });
    person('suresh', 2.5, 0, -0.45, sit({yaw: 0.25, hA: e(0), eA: -1, hB: [-0.3, 0.56], eB: 1, face: FACE.laugh, over: (c, hnd) => spoonHeld(c, hnd.A[0], hnd.A[1] - 0.02, 0.4, u < 0.5)}), {name: 'suresh'});
    person('uncle', 3.9, 0, -0.45, sit({yaw: -0.25, hA: e(2), eA: -1, hB: [-0.3, 0.56], eB: 1, face: FACE.laugh, over: (c, hnd) => spoonHeld(c, hnd.A[0], hnd.A[1] - 0.02, 0.4, u < 0.5)}), {name: 'uncle'});
  }
}

function gateNight(t) {
  const g = gate; const u = (t - S(16)) / (DURATION - S(16));
  g.podium.visible = false; g.beam1.visible = g['beam-1'].visible = false; g.confetti.forEach((c) => { c.visible = false; });
  g.bags.forEach((b, i) => { b.visible = !(t >= at(16, 0.5) + 0.12 * i && i < 6); });
  const arrive = span(t, S(16), at(16, 0.2)), shake = span(t, at(16, 0.21), at(16, 0.4)), take = span(t, at(16, 0.46), at(16, 0.7)), away = span(t, at(16, 0.7), DURATION - 0.6);
  const sx = lerp(2.6, -1.6, arrive) + away * 11, ux = sx + 1.15, z = -1.6 - take * 0.0;
  const sp = talk(16, t);
  const bags = (c, hnd, n, side) => { for (let i = 0; i < n; i++) giftBag(c, hnd[0] + side * (0.06 + i * 0.1), hnd[1] - 0.18 - i * 0.02, ['#e8a22a', '#c8362c', '#3a8a6a', '#d8508a'][(i + (side > 0 ? 0 : 2)) % 4], 0.9); };
  const nb = take > 0.6 ? 3 : take > 0.3 ? 2 : take > 0.05 ? 1 : 0;
  const stepS = away > 0 ? walking((sx) * 1.1, {face: FACE.proud, hA: [0.3, 0.46], hB: [-0.3, 0.46], eB: -1, over: (c, hnd) => bags(c, hnd.A, 3, 1)}) : rest({yaw: arrive < 1 ? 0.6 : -0.3, hA: shake > 0.05 && shake < 0.95 ? [0.42, 0.66 + Math.sin(t * 14) * 0.03] : [0.3, 0.5], eA: -1, hB: [-0.3, 0.5], eB: 1, face: sp > 0 ? {...face('laugh'), talk: sp} : FACE.proud, over: (c, hnd) => { if (nb) bags(c, hnd.B, nb, -1); }});
  const stepU = away > 0 ? walking((ux) * 1.1 + 0.3, {face: FACE.laugh, hA: [0.3, 0.46], hB: [-0.3, 0.46], over: (c, hnd) => bags(c, hnd.A, 3, 1)}) : rest({yaw: arrive < 1 ? 0.6 : -0.3, hA: [0.3, 0.5], eA: -1, hB: [-0.3, 0.5], eB: 1, face: FACE.laugh, over: (c, hnd) => { if (nb) bags(c, hnd.A, nb, 1); }});
  person('suresh', sx, 0, z, arrive < 1 ? walking((2.6 - sx) * 1.1, {face: FACE.proud, hB: [-0.3, 0.5], eB: 1}) : stepS, {name: 'suresh', flip: arrive < 1 || away > 0 ? arrive < 1 : false});
  person('uncle', ux, 0, z + 0.04, arrive < 1 ? walking((2.6 - sx) * 1.1 + 0.3, {face: FACE.laugh}) : stepU, {name: 'uncle', flip: arrive < 1});
  // the host is thrilled at first, then confused by the empty gift table
  const puzzled = span(t, at(16, 0.82), at(16, 0.95));
  person('host', -3.2, 0, -4.15, rest({yaw: 0.3, hA: [0.34, 0.78 + Math.sin(t * 3) * 0.03 + take * 0.12], hB: shake > 0.05 && shake < 0.95 ? [-0.4, 0.66] : [-0.3, 0.5], eA: -1, eB: 1, tilt: puzzled * 0.16, face: puzzled > 0.3 ? face('scared', {mouth: 'o', px: 1}) : FACE.laugh}), {name: 'host'});
  person('greeter', 3.6, 0, -3.95, rest({yaw: -0.3, hA: [0.3, 0.6], eA: -1, face: FACE.calm}), {name: 'greet1'});
  person('auntyP', 5.4, 0, -2.8, rest({yaw: -0.3, hA: [0.3, 0.6], eA: -1, face: FACE.calm}), {name: 'late1', s: 0.95});
}

function act(t, name, env) {
  if (name === 'gate') { if (env === 'night') gateNight(t); else hookAndGate(t, false); }
  else hallStory(t);
}

/* ================= one frame ================= */
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; document.body.append(out);
const o2 = out.getContext('2d');
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(25,5,30,0)'); vig.addColorStop(1, 'rgba(25,5,30,.34)');
const WHIP = 0.2;
const shakeAt = [[at(6, 0.62), 0.07], [at(5, 0.6), 0.0]];

function frame(t) {
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  const sh = SHOTS[i];
  const c = camAt(sh, t);
  let swing = 0, blur = 0, dark = 0;
  const nxt = SHOTS[i + 1];
  if (nxt && t > nxt.t0 - WHIP) { const u = (t - (nxt.t0 - WHIP)) / WHIP; if (nxt.how === 'whip') { swing = u * u * 0.5; blur = u * u; } else dark = ease(u); }
  if (i > 0 && t < sh.t0 + WHIP) { const u = 1 - (t - sh.t0) / WHIP; if (sh.how === 'whip') { swing = -u * u * 0.5; blur = u * u; } else dark = ease(u); }
  const set = SETS[sh.set]; setX = set.x;
  for (const s of Object.values(SETS)) s.g.visible = s === set;
  for (const a of Object.values(actors)) a.root.visible = false;
  let shake = 0; for (const [a0, amp] of shakeAt) if (t >= a0 && t < a0 + 0.6) shake += amp * (1 - (t - a0) / 0.6);
  const p = c.p.clone().add(new THREE.Vector3(setX + Math.sin(t * 71) * shake, Math.sin(t * 89) * shake * 0.8, 0)), l = c.l.clone().add(new THREE.Vector3(setX, 0, 0));
  camera.position.copy(p); const dir = l.sub(p); dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), -swing); camera.lookAt(p.clone().add(dir)); camera.fov = c.f; camera.updateProjectionMatrix();
  if (window.VIEW) { const v = window.VIEW; camera.position.set(setX + v[0], v[1], v[2]); camera.lookAt(setX + v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); }
  light(sh.env, setX, c.l, t);
  act(t, sh.set, sh.env);
  // keep the Suresh + uncle pair clear of the Shorts right strip: slide the picture (lens shift) so their midpoint sits a little left of centre
  { let n = 1; while (n < 16 && t >= S(n + 1)) n++;
    const A = actors.suresh, B = actors.uncle, insert = n === 10 && t > at(10, 0.44) && t < at(10, 0.84), door = n === 11;
    if (!window.VIEW && (set === SETS.hall || (set === SETS.gate && n === 16)) && A && B && A.root.visible && B.root.visible && !insert && !door) {
      camera.updateMatrixWorld(true);
      const dx = Math.abs(B.root.position.x - A.root.position.x), wgt = 0.5 * Math.max(0, Math.min(1, 1 - (dx - 0.9) / 0.7));   // while the uncle is still walking in, stay on Suresh
      const v = new THREE.Vector3(A.root.position.x + (B.root.position.x - A.root.position.x) * wgt, 1.5, A.root.position.z + (B.root.position.z - A.root.position.z) * wgt).project(camera);
      if (Math.abs(v.x) < 1.4 && v.z < 1) { const d = Math.max(-0.7, Math.min(0.7, -0.14 - v.x)); camera.projectionMatrix.elements[8] -= d; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
    } }
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 18; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  if (dark > 0) { o2.fillStyle = `rgba(12,4,16,${dark})`; o2.fillRect(0, 0, w, h); }
  if (t > DURATION - 0.8) { o2.fillStyle = `rgba(12,4,16,${span(t, DURATION - 0.8, DURATION - 0.05)})`; o2.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.93);
}
window.DBG = () => Object.entries(actors).filter(([, a]) => a.root.visible).map(([k, a]) => k + '@' + a.root.position.x.toFixed(1) + ',' + a.root.position.z.toFixed(1)).join(' '); window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.SHOTS = SHOTS;
renderer.domElement.style.display = 'none';
fontReady.then(() => { window.done = true; });
