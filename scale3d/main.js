// "A broken weighing machine that always says 60". Story, acting, camera and the Telugu overlays.
// Everything depends only on the time, so any frame can be rendered alone.
import {THREE, scene, SKY, SETS, hemi, sun, fontReady, redrawLabels} from './world.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, at, DURATION, SUBS, LINES, CUE} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
const pm = new THREE.PMREMGenerator(renderer);
const ENV = Object.fromEntries(Object.entries(SKY).map(([k, t]) => [k, pm.fromEquirectangular(t).texture]));
const camera = new THREE.PerspectiveCamera(44, W / H, 0.1, 600);
const V = (a) => new THREE.Vector3(...a);

/* ================= actors: drawn cards that stand in the world and turn to the camera ================= */
const CW = 2.4, CH = 2.4, FOOT = 0.12;
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,8,20,.7)'); g.addColorStop(0.6, 'rgba(10,8,20,.35)'); g.addColorStop(1, 'rgba(10,8,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const actors = {};
function actor(name, ppu = 400) {
  if (actors[name]) return actors[name];
  const cv = document.createElement('canvas'); cv.width = CW * ppu; cv.height = CH * ppu; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.04, toneMapped: false, fog: false});
  const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const root = new THREE.Group(); scene.add(root); const card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), m); card.position.y = CH / 2 - FOOT; card.castShadow = true; card.customDepthMaterial = depth; root.add(card);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.45), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; root.add(blob); root.visible = false;
  return (actors[name] = {cv, g, tx, m, ppu, root, card, blob});
}
let setX = 0, TINT = '#ffffff';
function place(name, x, y, z, fn, o = {}) {
  const a = actor(name, o.ppu); a.root.visible = true; a.root.position.set(setX + x, y, z); const s = o.s ?? 1; a.root.scale.set(s * (o.sx ?? 1), s * (o.sy ?? 1), s); a.blob.visible = o.blob ?? true;
  a.root.rotation.y = Math.atan2(camera.position.x - setX - x, camera.position.z - z) * 0.9; a.root.updateMatrixWorld(); a.m.color.set(o.tint ?? TINT);
  if (o.key && a.key === o.key) return a;   // a still picture already drawn on this card
  a.key = o.key;
  const g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.cv.width, a.cv.height); g.translate(a.cv.width / 2, a.cv.height - FOOT * a.ppu); g.scale(a.ppu * (o.flip ? -1 : 1), -a.ppu); g.lineJoin = g.lineCap = 'round'; fn(g, a); a.tx.needsUpdate = true;
  return a;
}
const person = (key, x, y, z, pose, o = {}) => place(o.name ?? key, x, y, z, (g) => { o.under?.(g); drawStick(g, CAST[key], pose); }, o);
function walking(dist, o = {}) {
  const p = dist / 0.5 * Math.PI, s = Math.sin(p), c = Math.cos(p);
  return rest({yaw: o.yaw ?? 0.7, lean: o.lean ?? 0.06, hip: [0, 0.45 + Math.abs(c) * 0.035], fA: [s * 0.2, 0.02 + Math.max(0, c) * 0.1], fB: [-s * 0.2, 0.02 + Math.max(0, -c) * 0.1], kA: 1, kB: 1,
    hA: o.hA ?? [0.1 - s * 0.25, 0.48], hB: o.hB ?? [-0.1 + s * 0.25, 0.48], eA: o.eA ?? 1, eB: o.eB ?? 1, face: o.face ?? FACE.neutral, over: o.over});
}
const talk = (t, on) => on ? 0.25 + 0.55 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0;
// sitting on a bus bench, seen from the front
const SIT = (o = {}) => rest({hip: [0, 0.38], fA: [0.17, 0.02], fB: [-0.17, 0.02], kA: -1, kB: 1, hA: [0.13, 0.4], eA: 1, hB: [-0.13, 0.4], eB: -1, ...o});
function note(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#7ac87a', () => c.rect(-0.09, -0.045, 0.18, 0.09), 0.01); c.scale(1, -1); c.fillStyle = '#1e5a2a'; c.font = '700 0.06px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', 0, 0.005); c.restore(); }
function cash(c, x, y, a = 0, s = 1, glow = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  if (glow > 0) { const g = c.createRadialGradient(0, 0, 0.02, 0, 0, 0.32); g.addColorStop(0, `rgba(255,232,120,${0.8 * glow})`); g.addColorStop(1, 'rgba(255,232,120,0)'); c.fillStyle = g; c.fillRect(-0.32, -0.32, 0.64, 0.64); }
  for (let i = 2; i >= 0; i--) shape(c, ['#9ad890', '#8ccc84', '#7ac07a'][i], () => c.rect(-0.13 + i * 0.012, -0.065 + i * 0.012, 0.26, 0.13), 0.01);
  shape(c, '#f4d060', () => c.rect(-0.025, -0.065, 0.05, 0.13), 0.006); c.scale(1, -1); c.fillStyle = '#1e5a2a'; c.font = '700 0.05px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹5000', -0.07, 0.0); c.restore(); }
function shades(c, head, k = 1) { if (k <= 0) return; c.save(); c.translate(head[0], head[1] - 0.012 + (1 - k) * 0.3); c.globalAlpha = clamp(k * 2);
  for (const s of [-1, 1]) shape(c, '#14121c', () => c.roundRect(s * 0.088 - 0.068, -0.045, 0.136, 0.085, 0.03), 0.012);
  line(c, '#14121c', 0.022, () => { c.moveTo(-0.03, 0.012); c.lineTo(0.03, 0.012); c.moveTo(-0.15, 0.02); c.lineTo(-0.3, 0.05); c.moveTo(0.15, 0.02); c.lineTo(0.3, 0.05); });
  line(c, 'rgba(255,255,255,.65)', 0.012, () => { c.moveTo(-0.14, 0.02); c.lineTo(-0.11, -0.025); c.moveTo(0.04, 0.02); c.lineTo(0.07, -0.025); }); c.restore(); }
function idea(c, x, y, k, t) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, r = 0.25 + 0.03 * Math.sin(t * 9); line(c, '#ffb81c', 0.022, () => { c.moveTo(Math.cos(a) * 0.17, 0.03 + Math.sin(a) * 0.17); c.lineTo(Math.cos(a) * r, 0.03 + Math.sin(a) * r); }); }
  shape(c, '#fff27a', () => c.arc(0, 0.04, 0.11, 0, TAU), 0.016); shape(c, '#9a9aa8', () => c.rect(-0.05, -0.13, 0.1, 0.07), 0.012); c.restore(); }
const dot = (c, x, y, r, fill = INK) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
function cashBundle(c, x, y, a = 0, s = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); for (let i = 3; i >= 0; i--) shape(c, '#7ac87a', () => c.rect(-0.12 + i * 0.01, -0.06 - i * 0.012, 0.24, 0.12), 0.01); shape(c, '#e8c060', () => c.rect(-0.03, -0.1, 0.06, 0.15), 0.008); c.restore(); }
/* ================= the cast (our own) ================= */
Object.assign(CAST, {
  suresh: {hair: '#1c1418', top: 'shirt', c1: '#e8742c', c2: '#fff4e0', check: 'rgba(255,255,255,.4)', stache: '#1c1418'},
  keeper: {hair: '#8d8794', top: 'waistcoat', c1: '#e8e0c8', c2: '#5a4a3a', stache: '#8d8794', specs: true, w: 1.15},
  auntyBig: {hat: 'bun', jasmine: true, hair: '#2a1c18', top: 'saree', c1: '#2e8a58', c2: '#ffcb30', blouse: '#c8362c', bindi: true, w: 1.45},
  thin: {hair: '#1c1418', top: 'shirt', c1: '#8a5ab8', c2: '#ffffff', check: 'rgba(0,0,0,.2)', w: 0.62},
  broker: {hair: '#3a3038', top: 'kurta', c1: '#f4efe6', c2: '#2a6a8a', stache: '#3a3038', specs: true, tilak: true},
  groomBig: {hair: '#1c1418', top: 'silk', c1: '#e8c86a', c2: '#a8352c', w: 1.5, tilak: true},
  bride: {hat: 'bun', jasmine: true, hair: '#1c1418', top: 'saree', c1: '#c8201c', c2: '#ffd23a', blouse: '#2a8a4a', bindi: true},
  dad: {hair: '#6a6670', top: 'silk', c1: '#7a1f3a', c2: '#e8b83a', shawl: '#f1e3c4', chain: true, stache: '#4a4650', tilak: true, w: 1.38},
  mom: {hat: 'bun', jasmine: true, hair: '#4a3a3a', top: 'saree', c1: '#7a3a9a', c2: '#ffd878', blouse: '#e8a22a', bindi: true},
  owner: {hat: 'cap', capC: '#17101a', brimC: '#000000', hair: '#1c1418', top: 'shirt', c1: '#2a2a34', c2: '#e8501c', stache: '#1c1418', w: 1.25},
});

const lineOf = (t) => { for (let n = LINES.length; n >= 1; n--) if (t >= S(n)) return n; return 1; };
const inT = (t, r) => t > r[0] && t < r[1];
const bump = (t, tc, w = 0.32) => { const u = (t - tc) / w; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
const tal = (t, r) => talk(t, inT(t, r));
let SHAKE = 0;
const STAND = 0.13;                 // top of the machine's platform

/* ---------- drawn on the cards ---------- */
function laddu(c, x, y, r = 0.065) { dot(c, x, y, r + 0.012); dot(c, x, y, r, '#f0a020'); for (let i = 0; i < 6; i++) dot(c, x + Math.cos(i) * r * 0.55, y + Math.sin(i * 1.7) * r * 0.55, r * 0.14, '#ffd060'); }
function coin(c, x, y, r = 0.05) { dot(c, x, y, r + 0.01); dot(c, x, y, r, '#ffc83a'); }
function hundred(c, x, y, a = 0, txt = '₹100') { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#b8a0e8', () => c.rect(-0.11, -0.055, 0.22, 0.11), 0.012); c.scale(1, -1); c.fillStyle = '#2a1a5a'; c.font = '700 0.07px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 0.005); c.restore(); }
// an elephant seen from the front (our own drawing), standing on the ground at y = 0
function elephant(c, t, mood) {
  const grey = '#9aa4b8', dk = '#7a849a', pink = '#e8a8b0', flap = Math.sin(t * 3) * 0.04;
  for (const x of [-0.42, 0.42]) shape(c, dk, () => c.roundRect(x - 0.14, 0.0, 0.28, 0.6, 0.1), 0.03);
  shape(c, grey, () => c.ellipse(0, 0.74, 0.68, 0.5, 0, 0, TAU), 0.032);
  for (const x of [-0.25, 0.25]) { shape(c, grey, () => c.roundRect(x - 0.15, 0.0, 0.3, 0.55, 0.11), 0.03); for (const k of [-1, 0, 1]) dot(c, x + k * 0.08, 0.045, 0.03, '#f4efe6'); }
  for (const s of [-1, 1]) { shape(c, grey, () => c.ellipse(s * 0.56, 1.28, 0.34, 0.42, s * (0.25 + flap), 0, TAU), 0.032); shape(c, pink, () => c.ellipse(s * 0.6, 1.28, 0.2, 0.28, s * (0.25 + flap), 0, TAU), 0); }
  shape(c, grey, () => c.ellipse(0, 1.3, 0.43, 0.42, 0, 0, TAU), 0.032);
  const sw = Math.sin(t * 2.4) * 0.06;
  line(c, INK, 0.25, () => { c.moveTo(0, 1.2); c.bezierCurveTo(0, 0.85, 0.0, 0.62, 0.22 + sw, 0.6); }); line(c, grey, 0.2, () => { c.moveTo(0, 1.2); c.bezierCurveTo(0, 0.85, 0.0, 0.62, 0.22 + sw, 0.6); });
  for (let i = 0; i < 4; i++) line(c, dk, 0.014, () => { c.moveTo(-0.07, 1.08 - i * 0.1); c.quadraticCurveTo(0, 1.05 - i * 0.1, 0.07, 1.08 - i * 0.1); });
  for (const s of [-1, 1]) shape(c, '#fffaf0', () => { c.moveTo(s * 0.13, 1.08); c.quadraticCurveTo(s * 0.25, 0.85, s * 0.38, 0.9); c.quadraticCurveTo(s * 0.27, 0.95, s * 0.24, 1.12); }, 0.018);
  for (const s of [-1, 1]) { if (mood === 'happy') line(c, INK, 0.035, () => c.arc(s * 0.19, 1.37, 0.065, 0.5, 2.64)); else { dot(c, s * 0.19, 1.4, 0.065, '#ffffff'); dot(c, s * 0.19, 1.395, 0.032); } line(c, INK, 0.028, () => { c.moveTo(s * 0.12, 1.51); c.lineTo(s * 0.27, 1.53); }); oval2(c, s * 0.29, 1.24, 0.06, 0.035, pink); }
  shape(c, '#c8201c', () => { c.moveTo(-0.17, 1.68); c.quadraticCurveTo(0, 1.8, 0.17, 1.68); c.quadraticCurveTo(0, 1.55, -0.17, 1.68); }, 0.02); dot(c, 0, 1.66, 0.035, '#ffd23a');
}
const oval2 = (c, x, y, rx, ry, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); };

/* ---------- people ---------- */
const P = (name, key, x, z, pose, o = {}) => place(name, x, o.y ?? 0, z, (c) => drawStick(c, CAST[key], pose), {ppu: 340, ...o});
const joy = (t, o = {}) => rest({hA: [0.42, 1.05 + 0.05 * Math.sin(t * 12)], eA: -1, hB: [-0.42, 1.05 + 0.05 * Math.sin(t * 12 + 1)], eB: 1, face: face('laugh'), ...o});
// Suresh: dir +1 looks right, -1 left; the rest of the pose is given by the shot
function suresh(t, x, z, o = {}) {
  const dir = o.dir ?? 1, base = o.walk != null ? walking(o.walk, {yaw: 0.6 * dir}) : rest({yaw: (o.yaw ?? 0.45) * dir, lean: o.lean ?? 0});
  const pose = {...base, face: o.face ?? face('calm', {px: dir}), hA: o.hA ?? base.hA, hB: o.hB ?? base.hB, eA: o.eA ?? base.eA, eB: o.eB ?? base.eB,
    over: (c, h, head) => { if (o.cash) for (let i = 0; i < 4; i++) cash(c, h.A[0] + (i - 1.5) * 0.055, h.A[1] + 0.07, -0.6 + i * 0.4 + Math.sin(t * 9) * 0.08, 0.85, 0.4); if (o.bundle) cashBundle(c, h.A[0], h.A[1] + 0.03, 0.2, 1); if (o.shades) shades(c, head, 1); if (o.idea) idea(c, head[0] + 0.05, head[1] + 0.55, o.idea, t); o.over?.(c, h, head); }};
  return P('suresh', 'suresh', x, z, pose, {ppu: 420, y: o.y ?? 0, tint: o.tint, s: 1.02});
}
const onScale = (name, key, t, t0, pose, o = {}) => {   // steps up at t0 from the left side
  const u = clamp((t - t0) / 0.55);
  if (u < 1) return P(name, key, lerp(-1.1, 0.0, u), lerp(0.35, 0.0, u), walking((t - t0) * 1.3, {face: face('calm', {px: 1})}), {y: STAND * clamp((u - 0.7) / 0.3), s: o.s});
  return P(name, key, 0, 0, pose, {y: STAND - bump(t, t0 + 0.55, 0.25) * 0.03, s: o.s});
};
// the needle: swings past the value and settles
const needle = (t, t0, kg) => t < t0 ? 0 : kg * (1 - Math.exp(-(t - t0) * 9) * Math.cos((t - t0) * 17));
const QUEUE = ['manA', 'auntyR', 'manB', 'nani', 'manC', 'auntyB', 'boy', 'auntyG', 'uncle', 'girl', 'greeter', 'auntyP'];
function queue(t, n = 6, o = {}) {
  for (let i = 0; i < n; i++) { const x = 1.12 + (i % 2) * 0.12 + i * 0.1, z = -0.5 - i * 0.62, hop = Math.max(0, Math.sin(t * 2.2 + i * 1.9)) * 0.02;
    P('q' + i, QUEUE[i], x, z, rest({yaw: -0.55, hA: i % 3 === 0 ? [0.08, 0.76] : [0.24, 0.48], eA: i % 3 === 0 ? -1 : 1, face: face(o.mood ?? (i % 4 === 1 ? 'flat' : 'calm'), {px: -1})}), {y: hop, ppu: 280, s: QUEUE[i] === 'boy' || QUEUE[i] === 'girl' ? 0.8 : 0.97}); }
}

/* ================= cameras ================= */
const SHOTS = [];
const shot = (t0, set, keys, how = 'cut') => SHOTS.push({t0, set, keys, how});
const k = (t, p, l, f = 46) => [t, p, l, f];
const c = (t, x, y, d, f = 46) => k(t, [x + 0.12, y + 0.35, d], [x, y - 0.22, -0.3], f);   // looking at (x, y) from distance d
const move = (t0, t1, set, a, b, how) => shot(t0, set, [c(t0, ...a), c(t1, ...b)], how);
// 1-3: the hook at the park gate
move(0, at(1, 0.55), 'park', [0.15, 1.2, 8.2], [0.05, 1.2, 6.6], 'fade');
move(at(1, 0.55), S(2), 'park', [-0.45, 1.15, 5.0], [-0.4, 1.15, 4.4]);
move(S(2), S(3), 'park', [0.15, 1.3, 5.6], [0.25, 1.45, 4.5]);
move(S(3), S(4), 'park', [0.05, 1.25, 6.8], [0.1, 1.25, 5.8], 'whip');
// 4-6: the shop
move(S(4), S(5), 'shop', [0.0, 1.3, 7.4], [0.1, 1.2, 5.8], 'fade');
move(S(5), S(6), 'shop', [0.0, 1.2, 5.6], [-0.1, 1.2, 5.0]);
move(S(6), CUE.q6[0], 'shop', [-0.45, 1.1, 4.4], [-0.55, 1.1, 3.5]);
move(CUE.q6[0], S(7), 'shop', [-0.1, 1.15, 5.2], [0.0, 1.15, 4.8]);
// 7-13: business at the park
move(S(7), at(7, 0.55), 'park', [-0.3, 1.15, 6.8], [-0.35, 1.15, 6.0], 'fade');
move(at(7, 0.55), S(8), 'park', [-0.95, 0.95, 3.9], [-0.95, 0.95, 3.4]);
move(S(8), CUE.see8, 'park', [0.0, 1.15, 6.4], [0.05, 1.15, 5.8]);
move(CUE.see8, at(8, 0.6), 'park', [0.3, 1.55, 4.3], [0.3, 1.55, 3.9]);
move(at(8, 0.6), S(9), 'park', [-0.25, 1.1, 5.0], [-0.2, 1.1, 4.4]);
move(S(9), S(10), 'park', [0.0, 1.15, 6.0], [0.0, 1.1, 4.6], 'whip');
move(S(10), CUE.q10[0], 'park', [0.0, 1.15, 5.8], [0.1, 1.25, 5.0], 'whip');
move(CUE.q10[0], S(11), 'park', [0.0, 1.2, 5.4], [-0.1, 1.2, 6.2]);
move(S(11), CUE.twenty - 0.2, 'park', [0.5, 1.4, 8.0], [0.85, 1.5, 11.0]);
move(CUE.twenty - 0.2, S(12), 'park', [-0.95, 0.95, 3.7], [-0.95, 0.95, 3.4]);
move(S(12), CUE.q12[0], 'park', [0.0, 1.15, 6.8], [0.0, 1.15, 6.4], 'fade');
move(CUE.q12[0], CUE.kg110 - 0.3, 'park', [-0.35, 1.2, 4.8], [-0.4, 1.2, 4.4]);
move(CUE.kg110 - 0.3, S(13), 'park', [0.35, 1.15, 5.6], [0.4, 1.15, 5.2]);
move(S(13), S(14), 'park', [-0.45, 1.1, 5.0], [-0.55, 1.05, 3.8]);
// 14-15: the bride's family sees 60
move(S(14), CUE.sixty14, 'home', [0.0, 1.25, 7.4], [0.05, 1.25, 6.4], 'fade');
move(CUE.sixty14, CUE.fix, 'home', [0.3, 1.6, 4.3], [0.3, 1.6, 4.0]);
move(CUE.fix, S(15), 'home', [0.0, 1.2, 6.2], [0.0, 1.2, 6.6]);
move(S(15), S(16), 'home', [0.0, 1.05, 5.0], [0.0, 1.05, 4.2], 'whip');
// 16-23: the engagement
move(S(16), CUE.crash, 'home', [0.0, 1.3, 7.2], [0.0, 1.05, 5.0], 'fade');
move(CUE.crash, S(17), 'home', [0.0, 0.95, 4.6], [0.0, 1.05, 5.6]);
move(S(17), CUE.grab, 'home', [0.0, 1.15, 6.2], [-0.15, 1.15, 5.4]);
move(CUE.grab, S(18), 'home', [-0.25, 1.1, 4.8], [-0.3, 1.1, 4.4]);
move(S(18), S(19), 'home', [-0.1, 1.15, 4.2], [-0.05, 1.15, 3.4], 'whip');
move(S(19), CUE.q19[0], 'home', [-0.3, 1.1, 4.4], [-0.35, 1.1, 4.2]);
move(CUE.q19[0], S(20), 'home', [0.0, 1.2, 6.2], [0.05, 1.2, 5.6]);
move(S(20), CUE.sixty20, 'home', [0.1, 1.2, 5.8], [0.15, 1.3, 5.0]);
move(CUE.sixty20, S(21), 'home', [0.3, 1.6, 4.2], [0.3, 1.6, 3.9]);
move(S(21), CUE.q21[0], 'home', [0.1, 1.2, 6.0], [0.15, 1.2, 5.6]);
move(CUE.q21[0], S(22), 'home', [0.4, 1.15, 4.8], [0.4, 1.15, 4.4]);
move(S(22), S(23), 'home', [0.0, 1.2, 6.2], [-0.1, 1.2, 5.6]);
move(S(23), S(24), 'home', [-0.4, 1.1, 4.6], [-0.5, 1.1, 3.8], 'whip');
// 24-25: the next machine
move(S(24), CUE.step24 - 0.2, 'shop', [0.0, 1.25, 6.4], [-0.1, 1.2, 5.4], 'fade');
move(CUE.step24 - 0.2, CUE.kg120, 'shop', [0.0, 1.2, 6.0], [0.05, 1.2, 5.6]);
move(CUE.kg120, S(25), 'shop', [0.25, 1.45, 4.6], [0.3, 1.5, 4.2]);
move(S(25), CUE.gymMoney, 'gym', [0.0, 1.4, 8.4], [0.0, 1.3, 7.0], 'fade');
move(CUE.gymMoney, DURATION, 'gym', [-0.2, 1.25, 6.0], [-0.2, 1.25, 6.6]);
function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}

/* ================= light ================= */
const ENVS = {
  day: {hemi: ['#eaf4ff', '#8a7860', 1.5], sun: ['#fff0d0', 2.0, [-0.5, 1.0, 0.7]], tint: '#ffffff', ei: 0.6, fog: ['#cfe0f4', 0.008]},
  shop: {hemi: ['#fff0d8', '#6a5040', 1.45], sun: ['#ffe0b0', 1.4, [0.3, 1.0, 0.8]], tint: '#fff8ee', ei: 0.55, fog: ['#3a3430', 0.004]},
  home: {hemi: ['#fff4e0', '#8a4a30', 1.4], sun: ['#ffe4b8', 1.5, [0.3, 1.0, 0.8]], tint: '#fffaf2', ei: 0.55, fog: ['#4a3020', 0.004]},
  drama: {hemi: ['#ffb0a0', '#401818', 0.9], sun: ['#ff9070', 1.6, [-0.6, 0.8, 0.8]], tint: '#ffd8d0', ei: 0.3, fog: ['#3a1010', 0.02]},
};
function light(name, look) {
  const e = ENVS[name];
  scene.background = SKY.day; scene.environment = ENV.day; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 30);
  TINT = e.tint;
}

/* ================= the park ================= */
const PK = SETS.park.g.userData, SH = SETS.shop.g.userData, HM = SETS.home.g.userData, GY = SETS.gym.g.userData;
function parkScene(t) {
  const n = lineOf(t), sc = PK.scale.userData; let kg = 0;
  PK.board.userData.show(t >= CUE.twenty - 0.2 && n >= 11 || n >= 12 ? 1 : 0);
  PK.board.visible = n !== 7 || t > at(7, 0.3);
  sc.dial.position.y = n === 3 ? 2.3 : 1.92; sc.head.scale.y = 1; sc.head.position.x = n === 3 ? 0.62 : 0.5;
  if (n === 1) {                     // flash-forward: a queue, a 60, a man counting notes
    onScale('on', 'uncle', t, -1, joy(t)); kg = 60;
    suresh(t, -0.95, 0.25, {dir: 1, yaw: 0.15, shades: true, cash: true, face: face('proud'), hA: [0.3, 1.0 + Math.sin(t * 9) * 0.05], eA: -1}); queue(t, 8);
  }
  if (n === 2) {                     // anyone at all: always 60
    const who = ['auntyBig', 'thin', 'boy'], len = (S(3) - S(2)) / 3, i = Math.min(2, Math.floor((t - S(2)) / len)), t0 = S(2) + i * len;
    P('on', who[i], 0, 0, rest({face: face(i === 1 ? 'shock' : 'laugh'), hA: [0.3, 0.7], eA: -1, hB: [-0.3, 0.7], eB: 1}), {y: STAND + bump(t, t0, 0.25) * 0.1, s: who[i] === 'boy' ? 0.75 : 1});
    kg = needle(t, t0 + 0.08, 60); suresh(t, -0.95, 0.25, {dir: 1, face: face('smug', {px: 1})}); queue(t, 5);
  }
  if (n === 3) {                     // even an elephant
    const u = clamp((t - S(3)) / 0.6), t0 = S(3) + 0.6;
    place('ele', lerp(-2.2, 0.0, u), STAND * clamp((u - 0.7) / 0.3) + Math.abs(Math.sin(u * Math.PI * 3)) * 0.07 * (1 - u), 0.02, (g) => elephant(g, t, t > at(3, 0.5) ? 'happy' : 'wow'), {ppu: 330, s: 1.0});
    if (t > t0 && t < t0 + 0.4) SHAKE = 0.03 * (1 - (t - t0) / 0.4);
    kg = needle(t, t0, 60); suresh(t, -1.12, 0.35, {dir: 1, face: face('shock', {px: 1}), hA: [0.4, 0.9], eA: -1, hB: [-0.35, 0.9], eB: 1}); queue(t, 5, {mood: 'shock'});
  }
  if (n === 7) {                     // he sets up shop: puts the board down, calls people
    const u = span(t, S(7), at(7, 0.3));
    if (t <= at(7, 0.3)) place('bd', lerp(-1.9, -1.1, u), 0, -0.4, (g) => { drawStick(g, CAST.suresh, walking(t * 1.4, {hA: [0.12, 0.85], eA: -1, hB: [-0.12, 0.85], face: face('proud')})); shape(g, '#fff4d0', () => g.rect(-0.36, 0.72, 0.72, 0.5), 0.03); line(g, '#a81818', 0.03, () => { g.moveTo(-0.25, 1.07); g.lineTo(0.25, 1.07); g.moveTo(-0.25, 0.95); g.lineTo(0.25, 0.95); g.moveTo(-0.15, 0.83); g.lineTo(0.15, 0.83); }); }, {ppu: 380});
    else suresh(t, 0.1, 0.45, {dir: -1, yaw: 0.35, face: face('laugh', {px: -1}), hA: [-0.45, 0.95], eA: 1, hB: [-0.2, 0.5]});
    if (t > at(7, 0.35)) queue(t, 3);
  }
  if (n === 8) {                     // the aunty
    const pose = t < CUE.see8 ? rest({face: face('flat', {px: 1, brow: -0.5}), hA: [0.1, 0.75], eA: -1}) : t < CUE.give8 ? rest({face: face('cry', {tears: 1}), hA: [0.14, 0.9], eA: -1, hB: [-0.14, 0.9], eB: 1}) : rest({face: face('laugh'), yaw: -0.4, hA: [-0.46, 0.9], eA: 1, hB: [0.2, 0.55], over: (g, h) => hundred(g, h.A[0], h.A[1] + 0.05, 0.2)});
    onScale('on', 'auntyBig', t, CUE.step8 - 0.3, pose); kg = needle(t, CUE.see8 - 0.4, 60);
    const got = t > CUE.give8 + 0.5; suresh(t, -0.95, 0.25, {dir: 1, face: face(got ? 'laugh' : 'calm', {px: 1}), hA: got ? [0.36, 0.85] : [0.24, 0.5], eA: -1, over: got ? (g, h) => hundred(g, h.A[0], h.A[1] + 0.06, -0.2) : null}); queue(t, 5);
  }
  if (n === 9) {                     // the aunty dances
    const sw = Math.sin(t * 9); P('on', 'auntyBig', Math.sin(t * 4.5) * 0.15, 0.55, rest({lean: sw * 0.14, tilt: -sw * 0.1, hA: [0.42, 1.05 + sw * 0.18], eA: -1, hB: [-0.42, 1.05 - sw * 0.18], eB: 1, fA: [0.14, 0.02 + Math.max(0, sw) * 0.12], fB: [-0.14, 0.02 + Math.max(0, -sw) * 0.12], face: face('laugh')}), {y: Math.abs(sw) * 0.06});
    kg = 0; suresh(t, -0.95, 0.0, {dir: 1, face: face('laugh', {px: 1}), hA: [0.1, 0.8 + Math.abs(sw) * 0.05], hB: [-0.05, 0.8], eA: -1}); queue(t, 6, {mood: 'laugh'});
  }
  if (n === 10) {                    // the thin man
    const happy = t > CUE.see8 && t >= CUE.q10[0], give = t > CUE.sweets;
    const pose = !happy ? rest({face: face(t > CUE.thin + 1 ? 'shock' : 'calm', {px: 1}), hA: [0.2, 0.55]}) : !give ? joy(t, {face: face('laugh', {talk: tal(t, CUE.q10)})}) : rest({yaw: 0.35, hA: [0.5, 0.85 + Math.sin(t * 8) * 0.05], eA: -1, hB: [-0.14, 0.7], eB: 1, face: face('laugh'), over: (g, h) => { laddu(g, h.A[0], h.A[1] + 0.07); shape(g, '#e8e8f0', () => g.rect(h.B[0] - 0.14, h.B[1] - 0.03, 0.28, 0.06), 0.014); for (let i = 0; i < 4; i++) laddu(g, h.B[0] - 0.09 + i * 0.06, h.B[1] + 0.06, 0.04); }});
    onScale('on', 'thin', t, CUE.thin - 0.3, pose); kg = needle(t, CUE.thin + 0.5, 60);
    suresh(t, -0.98, 0.25, {dir: 1, face: face('smug', {px: 1})}); queue(t, 6, {mood: give ? 'laugh' : null});
  }
  if (n === 11) {                    // the queue to the road
    onScale('on', 'manB', t, -1, rest({face: face('laugh'), hA: [0.3, 0.9], eA: -1})); kg = needle(t, S(11), 60);
    const raise = t > CUE.twenty - 0.2; suresh(t, raise ? -1.72 : -0.95, 0.25, {dir: raise ? 1 : -1, yaw: 0.2, face: face('sneak', {px: -1}), hA: raise ? [-0.4, 1.05] : [-0.24, 0.5], eA: 1});
    queue(t, 12);
  }
  if (n === 12) {                    // the marriage broker and his 110 kg boy
    const u = clamp((t - S(12)) / Math.max(0.5, CUE.q12[0] - S(12) - 0.2)), x = lerp(2.4, 0.0, u);
    const q = inT(t, CUE.q12), pb = u < 1 ? walking(-(t - S(12)) * 1.4, {yaw: -0.7, face: face('calm', {px: -1})}) : rest({yaw: -0.35, hA: t > CUE.kg110 - 0.3 ? [0.38, 0.9] : [-0.35, 0.85], eA: t > CUE.kg110 - 0.3 ? -1 : 1, face: face('calm', {px: -1, talk: tal(t, CUE.q12)})});
    P('broker', 'broker', x - 0.12, 0.45, pb, {ppu: 420});
    const g = u < 1 ? walking(-(t - S(12)) * 1.2, {yaw: -0.6, face: face('sad')}) : rest({yaw: -0.2, face: face('sad', {px: -1, sweat: 1}), hA: [0.06, 0.55], eA: -1, hB: [-0.06, 0.55], eB: 1});
    P('groom', 'groomBig', x + 0.8, 0.05, g, {s: 1.1, ppu: 420});
    suresh(t, -1.05, 0.1, {dir: 1, face: face(t > CUE.kg110 ? 'shock' : 'calm', {px: 1})}); queue(t, 0);
  }
  if (n === 13) {                    // "five thousand, I will make him 60"
    suresh(t, -0.6, 0.45, {dir: 1, yaw: 0.2, face: face(t < CUE.q13[0] ? 'sneak' : 'smug', {px: 1, talk: tal(t, CUE.q13)}), hA: inT(t, CUE.q13) || t > CUE.q13[0] ? [0.36, 1.02] : [0.2, 0.55], eA: -1, over: t > CUE.q13[0] ? (g, h) => { for (let i = 0; i < 5; i++) line(g, INK, 0.026, () => { g.moveTo(h.A[0], h.A[1]); g.lineTo(h.A[0] + (i - 2) * 0.035, h.A[1] + 0.11); }); } : null});
    P('broker', 'broker', 0.2, 0.1, rest({yaw: -0.5, face: face('shock', {px: -1})}), {ppu: 420}); P('groom', 'groomBig', 0.95, -0.35, rest({yaw: -0.3, face: face('sad', {px: -1})}), {s: 1.1});
  }
  sc.set(kg, kg >= 59 && n !== 9);
}

/* ================= the shop ================= */
function shopScene(t) {
  const n = lineOf(t), later = n >= 24, s1 = SH.scale, s2 = SH.scale2;
  s1.visible = !later; s2.visible = later;
  let kg = 0;
  if (n === 4) {
    const u = clamp((t - S(4)) / 2.4);
    suresh(t, lerp(-2.0, -0.8, u), 0.35, u < 1 ? {walk: (t - S(4)) * 1.3, dir: 1, face: face('calm', {px: 1})} : {dir: 1, face: face(t > at(4, 0.7) ? 'shock' : 'calm', {px: 1}), hA: t > at(4, 0.7) ? [0.4, 0.7] : [0.24, 0.5], eA: -1});
    P('keeper', 'keeper', 1.25, -0.9, SIT({yaw: -0.4, face: face('sleep'), tilt: 0.15}), {ppu: 340});
  }
  if (n === 5) {
    P('keeper', 'keeper', 0.95, 0.35, rest({yaw: -0.45, hA: [-0.4, 0.85 + Math.sin(t * 7) * 0.04], eA: 1, hB: [0.2, 0.5], face: face('flat', {px: -1, talk: tal(t, CUE.q5)})}), {ppu: 420});
    suresh(t, -0.9, 0.3, {dir: 1, face: face('calm', {px: 1})});
  }
  if (n === 6) {
    const q = t >= CUE.q6[0], idk = q ? 0 : clamp((t - S(6) - 0.4) / 0.25);
    suresh(t, -0.65, 0.4, {dir: q ? 1 : 1, yaw: q ? 0.4 : 0.1, idea: idk, face: q ? face('smug', {px: 1, talk: tal(t, CUE.q6)}) : face('shock', {eye: 'wide', mouth: 'smirk'}), hA: q ? [0.36, 0.8 + Math.sin(t * 6) * 0.05] : [0.14, 0.7], eA: -1});
    if (q) P('keeper', 'keeper', 0.95, 0.2, rest({yaw: -0.45, face: face('shock', {px: -1}), hA: [0.2, 0.5]}), {ppu: 420});
    kg = q ? needle(t, CUE.q6[0] + 1.2, 60) : 0;
  }
  if (n === 24) {                    // the second machine shows 120 whoever stands on it
    const got = t > CUE.buy2;
    if (t < CUE.step24 - 0.2) { suresh(t, -0.75, 0.3, {dir: 1, face: face(got ? 'laugh' : 'sneak', {px: 1}), hA: got ? [0.36, 0.8] : [0.24, 0.5], eA: -1}); P('keeper', 'keeper', 1.2, -0.5, rest({yaw: -0.5, face: face('laugh', {px: -1}), hA: [-0.35, 0.8], over: (g, h) => hundred(g, h.A[0], h.A[1] + 0.05, 0.1, '₹50')}), {ppu: 340}); }
    else { onScale('on', 'thin', t, CUE.step24 - 0.2, rest({face: face(t > CUE.kg120 ? 'scared' : 'calm', {px: 1}), hA: t > CUE.kg120 ? [0.2, 1.1] : [0.24, 0.5], eA: 1, hB: t > CUE.kg120 ? [-0.2, 1.1] : [-0.24, 0.5], eB: -1})); suresh(t, -0.95, 0.3, {dir: 1, face: face('smug', {px: 1})}); }
    kg = needle(t, CUE.kg120 - 0.2, 120);
  }
  (later ? s2 : s1).userData.set(kg, kg > 55);
}

/* ================= the bride's house ================= */
function homeScene(t) {
  const n = lineOf(t), sc = HM.scale.userData, engaged = n >= 16 && n <= 17;
  HM.banner.visible = n >= 16;
  HM.chair.visible = n === 16; HM.scale.visible = n !== 16;
  HM.chair.userData.break(span(t, CUE.crash, CUE.crash + 0.5));
  let kg = 0;
  const bride = (x, z, mood, o = {}) => P('bride', 'bride', x, z, rest({yaw: x > 0 ? -0.4 : 0.4, hA: mood === 'laugh' ? [0.14, 0.85] : [0.08, 0.55], eA: -1, hB: [-0.08, 0.55], eB: 1, face: face(mood, {px: x > 0 ? -1 : 1})}), o);
  if (n === 14) {
    const done = t > CUE.sixty14;
    onScale('on', 'groomBig', t, CUE.step14 - 0.6, rest({face: face(done ? 'laugh' : 'sad', {sweat: done ? 0 : 1}), hA: done ? [0.46, 1.0] : [0.1, 0.55], eA: -1, hB: done ? [-0.46, 1.0] : [-0.1, 0.55], eB: 1}), {s: 1.08}); kg = needle(t, CUE.sixty14 - 0.25, 60);
    P('dad', 'dad', -0.55, -1.0, rest({yaw: 0.45, face: face(done ? 'laugh' : 'flat', {px: 1, brow: done ? 0 : 0.5}), hA: [0.2, 0.5]}), {s: 1.04});
    P('mom', 'mom', 0.95, -1.1, rest({yaw: -0.45, face: face(done ? 'laugh' : 'calm', {px: -1}), hA: done ? [0.06, 0.78] : [0.2, 0.5], eA: -1}));
    bride(1.2, 0.15, done ? 'laugh' : 'calm'); suresh(t, -1.0, 0.45, {dir: 1, face: face(done ? 'proud' : 'sneak', {px: 1}), hA: [0.24, 0.62]});
  }
  if (n === 15) {                    // what kind of dieting is this
    P('broker', 'broker', -0.55, 0.25, rest({yaw: 0.45, lean: Math.sin(t * 14) * 0.05, hA: [0.4, 1.05], eA: -1, face: face('shock', {px: 1})}), {ppu: 420});
    P('groom', 'groomBig', 0.5, 0.0, rest({yaw: -0.3, hA: [-0.1, 0.9 + Math.sin(t * 10) * 0.08], eA: 1, face: face('laugh'), over: (g, h, head) => { laddu(g, head[0] - 0.06, head[1] - 0.14, 0.075); laddu(g, h.B[0], h.B[1] + 0.07); }}), {s: 1.08, ppu: 420});
  }
  if (n === 16) {                    // the chair
    const sit = span(t, CUE.sit - 0.2, CUE.sit + 0.5), fall = span(t, CUE.crash, CUE.crash + 0.35);
    const pose = t < CUE.sit - 0.2 ? rest({yaw: 0.15, face: face('laugh'), hA: [0.3, 0.7], eA: -1}) : t < CUE.crash ? SIT({hip: [0, lerp(0.46, 0.46, sit)], face: face('proud'), tilt: 0}) : rest({hip: [0, 0.2], lean: 0.25, fA: [0.5, 0.2], fB: [-0.45, 0.28], hA: [0.55, 0.75], hB: [-0.55, 0.65], eA: -1, eB: 1, face: face('scared')});
    P('groom', 'groomBig', 0, lerp(0.45, 0.03, sit), pose, {s: 1.08, y: t < CUE.crash ? 0.1 * sit : 0.1 * (1 - fall), ppu: 420});
    if (t > CUE.crash && t < CUE.crash + 0.5) SHAKE = 0.06 * (1 - (t - CUE.crash) / 0.5);
    const sh = t > CUE.crash + 0.1;
    P('dad', 'dad', -1.1, -0.5, rest({yaw: 0.5, face: face(sh ? 'shock' : 'laugh', {px: 1}), hA: sh ? [0.35, 1.1] : [0.06, 0.78], eA: -1}), {s: 1.04});
    P('mom', 'mom', 1.15, -0.6, rest({yaw: -0.5, face: face(sh ? 'shock' : 'laugh', {px: -1}), hA: sh ? [0.12, 0.92] : [0.06, 0.78], hB: sh ? [-0.12, 0.92] : [-0.06, 0.78], eA: -1}));
    bride(1.25, 0.2, sh ? 'shock' : 'laugh');
  }
  if (n === 17 || n === 18) {        // the collar
    const g = n === 18 ? 1 : span(t, CUE.grab - 0.4, CUE.grab), shake = Math.sin(t * 22) * 0.025 * g, drama = n === 18;
    P('dad', 'dad', lerp(0.75, 0.12, g), 0.3, rest({yaw: -0.6, lean: drama ? -0.06 : 0, hA: [lerp(0.24, -0.52, g), lerp(0.5, 0.93, g)], eA: lerp(1, 1, g), hB: n === 17 && t > CUE.q17[0] ? [0.36, 1.1] : [0.2, 0.55], face: face(drama ? 'shout' : 'angry', {px: -1, talk: tal(t, CUE.q17)})}), {s: 1.06, ppu: 420});
    suresh(t, -0.55 + shake, 0.3, {dir: 1, yaw: 0.35, y: 0.07 * g, face: face(g > 0.5 ? 'scared' : 'calm', {px: 1}), hA: g > 0.5 ? [0.3, 1.0] : [0.24, 0.5], hB: g > 0.5 ? [-0.32, 1.0] : [-0.24, 0.5], eA: -1, eB: 1});
    P('mom', 'mom', 1.2, -0.7, rest({yaw: -0.5, face: face('angry', {px: -1})})); bride(-1.2, -0.7, 'sad');
  }
  if (n === 19) {                    // "you get on first, sir"
    const q = t >= CUE.q19[0];
    suresh(t, -0.7, 0.35, {dir: 1, yaw: 0.35, face: face('calm', {px: 1, talk: tal(t, CUE.q19)}), hA: q ? [0.45, 0.72] : [0.06, 0.72], eA: q ? 1 : -1, hB: q ? [-0.2, 0.5] : [-0.06, 0.72]});
    P('dad', 'dad', 0.85, 0.25, rest({yaw: -0.55, face: face(t < CUE.q19[1] - 1 ? 'angry' : 'flat', {px: -1, brow: 0.6}), hA: [-0.1, 0.65], eA: -1, hB: [0.1, 0.65]}), {s: 1.06, ppu: 420});
  }
  if (n === 20) {
    const done = t > CUE.sixty20;
    onScale('on', 'dad', t, CUE.step20 - 0.3, rest({face: face(done ? 'shock' : 'angry', {brow: done ? 0 : 0.5}), hA: [0.24, 0.55]}), {s: 1.06}); kg = needle(t, CUE.sixty20 - 0.2, 60);
    suresh(t, -0.95, 0.35, {dir: 1, face: face(done ? 'smug' : 'sneak', {px: 1})}); P('mom', 'mom', 1.2, -0.55, rest({yaw: -0.5, face: face('calm', {px: -1})}));
  }
  if (n === 21) {                    // "see! you call me fat every day"
    const q = inT(t, CUE.q21);
    onScale('on', 'dad', t, -1, rest({yaw: 0.5, hA: [0.48, 1.05 + (q ? Math.sin(t * 11) * 0.04 : 0)], eA: -1, hB: [-0.4, 1.0], eB: 1, face: face('laugh', {px: 1, talk: tal(t, CUE.q21)})}), {s: 1.06}); kg = 60;
    P('mom', 'mom', 1.15, 0.2, rest({yaw: -0.5, face: face(q ? 'flat' : 'calm', {px: -1, brow: 0.6, sweat: q ? 1 : 0}), hA: [0.1, 0.6], eA: -1, hB: [-0.1, 0.6]}), {ppu: 420});
    suresh(t, -1.05, 0.2, {dir: 1, face: face('smug', {px: 1})});
  }
  if (n === 22) {                    // he pays 10,000 and keeps the machine
    const give = span(t, CUE.money - 0.4, CUE.money);
    P('dad', 'dad', 0.35, 0.35, rest({yaw: -0.5, hA: [lerp(-0.15, -0.5, give), lerp(0.7, 0.82, give)], eA: 1, hB: [0.2, 0.5], face: face('laugh', {px: -1}), over: give < 0.9 ? (g, h) => cashBundle(g, h.A[0], h.A[1] + 0.03, -0.2, 1) : null}), {s: 1.06, ppu: 420});
    suresh(t, -0.65, 0.35, {dir: 1, bundle: give >= 0.9, face: face(give >= 0.9 ? 'laugh' : 'shock', {px: 1}), hA: [0.36, 0.82], eA: -1, y: bump(t, CUE.money + 0.2, 0.5) * 0.14});
    P('mom', 'mom', 1.3, -0.5, rest({yaw: -0.5, face: face('flat', {px: -1})})); kg = 0;
  }
  if (n === 23) {
    suresh(t, -0.55, 0.45, {dir: 1, yaw: 0.1, bundle: true, face: face('laugh'), hA: [0.4, 1.05], eA: -1, y: Math.abs(Math.sin(t * 8)) * 0.06});
    onScale('on', 'dad', t, -1, joy(t), {s: 1.06}); kg = 60;
  }
  sc.set(kg, kg > 55);
}

/* ================= the gym ================= */
function gymScene(t) {
  const sc = GY.scale.userData, money = t > CUE.gymMoney - 0.3, n = 25;
  const t0 = S(25) + 1.0, u = (t - t0) % 1.5, i = Math.max(0, Math.floor((t - t0) / 1.5)), who = ['manA', 'auntyR', 'greeter'][i % 3];
  let kg = 0;
  if (!money) {                      // everyone sees 120 and runs into the gym
    if (t < t0) { P('on', 'manA', 0, 0, rest({face: face('proud'), hA: [0.24, 0.5]}), {y: STAND}); kg = needle(t, S(25) + 0.5, 120); }
    else { kg = needle(t, t0 + i * 1.5 + 0.05, 120);
      if (u < 0.55) P('on', who, 0, 0, rest({face: face('scared'), hA: [0.2, 1.1], eA: 1, hB: [-0.2, 1.1], eB: -1}), {y: STAND});
      else P('run', who, lerp(0.0, 0.2, (u - 0.55) / 0.95), lerp(-0.1, -2.0, (u - 0.55) / 0.95), walking(t * 3, {lean: 0.16, face: face('scared', {sweat: 1})}), {y: 0}); }
    suresh(t, -1.05, 0.65, {dir: 1, face: face('smug', {px: 1})});
    P('owner', 'owner', 1.2, -1.2, rest({yaw: -0.4, face: face('laugh', {px: -1}), hA: [-0.3, 0.9 + Math.sin(t * 8) * 0.05], eA: 1}), {s: 1.04});
  } else {
    P('on', 'greeter', 0, 0, rest({face: face('scared', {sweat: 1}), hA: [0.2, 1.1], eA: 1, hB: [-0.2, 1.1], eB: -1}), {y: STAND}); kg = 120;
    const give = span(t, CUE.gymMoney - 0.2, CUE.gymMoney + 0.3);
    P('owner', 'owner', 0.75, 0.55, rest({yaw: -0.5, hA: [lerp(-0.2, -0.46, give), lerp(0.7, 0.84, give)], eA: 1, hB: [0.2, 0.5], face: face('laugh', {px: -1}), over: give < 0.9 ? (g, h) => cashBundle(g, h.A[0], h.A[1] + 0.03, -0.2, 1) : null}), {s: 1.04, ppu: 420});
    suresh(t, -0.5, 0.6, {dir: 1, yaw: 0.25, shades: t > CUE.gymMoney + 0.8, bundle: give >= 0.9, face: face('laugh', {px: 1}), hA: [0.3, 0.86], eA: -1});
  }
  sc.set(kg, kg > 100);
}
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; document.body.append(out);
const o2 = out.getContext('2d');
const CXs = W * 0.445;   // centre of the safe area (the Shorts UI covers a strip on the right)
const font = (s) => `700 ${s}px BT2, sans-serif`;
const backOut = (u) => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
const pop = (t, t0, d = 0.28) => t < t0 ? 0 : backOut((t - t0) / d);
function rrect(x, y, w, h, r) { o2.beginPath(); o2.roundRect(x, y, w, h, r); }
function icon(name, x, y, s) {   // drawn icons (no emoji font on the render machine); centred at x,y; s = height
  const c = o2; c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = c.lineCap = 'round';
  if (name === 'ok' || name === 'no') { c.fillStyle = name === 'ok' ? '#2fc05a' : '#e8342c'; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 15; c.beginPath(); if (name === 'ok') { c.moveTo(-22, 2); c.lineTo(-6, 18); c.lineTo(24, -16); } else { c.moveTo(-18, -18); c.lineTo(18, 18); c.moveTo(18, -18); c.lineTo(-18, 18); } c.stroke(); }
  else if (name === 'clock') { c.fillStyle = '#fff8ec'; c.strokeStyle = '#17101a'; c.lineWidth = 8; c.beginPath(); c.arc(0, 4, 40, 0, TAU); c.fill(); c.stroke(); const a = (window.__t ?? 0) * 6; c.beginPath(); c.moveTo(0, 4); c.lineTo(Math.sin(a) * 28, 4 - Math.cos(a) * 28); c.moveTo(0, 4); c.lineTo(Math.sin(a / 12) * 18, 4 - Math.cos(a / 12) * 18); c.stroke(); c.fillStyle = '#e8342c'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 30, -34, 13, Math.PI, TAU); c.fill(); c.stroke(); } }
  else if (name === 'skull') { c.fillStyle = '#fbf8f2'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, -8, 38, Math.PI * 0.8, Math.PI * 2.2); c.lineTo(24, 34); c.lineTo(-24, 34); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#17101a'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 15, -4, 10, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(0, 8); c.lineTo(-5, 17); c.lineTo(5, 17); c.fill(); for (const xx of [-10, 0, 10]) c.fillRect(xx - 2, 25, 4, 9); }
  else if (name === 'laugh') { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 15, -10, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } c.fillStyle = '#5a1020'; c.beginPath(); c.moveTo(-24, 6); c.quadraticCurveTo(0, 40, 24, 6); c.closePath(); c.fill(); c.fillStyle = '#7fd0ff'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 34, 2, 7, 11, 0, 0, TAU); c.fill(); } }
  else if (name === 'bolt') { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.moveTo(10, -48); c.lineTo(-26, 6); c.lineTo(-2, 6); c.lineTo(-12, 48); c.lineTo(26, -8); c.lineTo(2, -8); c.closePath(); c.fill(); c.stroke(); }
  else if (name === 'arrow') { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.moveTo(-44, -12); c.lineTo(6, -12); c.lineTo(6, -32); c.lineTo(46, 0); c.lineTo(6, 32); c.lineTo(6, 12); c.lineTo(-44, 12); c.closePath(); c.fill(); c.stroke(); }
  else if (name === 'warn') { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, -44); c.lineTo(46, 38); c.lineTo(-46, 38); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#17101a'; c.fillRect(-5, -16, 10, 32); c.beginPath(); c.arc(0, 26, 6, 0, TAU); c.fill(); }
  else if (name === 'trophy') { c.fillStyle = '#ffc83a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.moveTo(-30, -40); c.lineTo(30, -40); c.quadraticCurveTo(30, 10, 0, 14); c.quadraticCurveTo(-30, 10, -30, -40); c.closePath(); c.fill(); c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 32, -24, 14, sd > 0 ? -1.6 : 1.6 - Math.PI * 0.0 + Math.PI * 0.5, sd > 0 ? 1.6 : Math.PI * 1.5 + 0.0); c.stroke(); } c.fillRect(-6, 14, 12, 16); c.beginPath(); c.rect(-22, 30, 44, 12); c.fill(); c.stroke(); }
  else if (name === 'bell') { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.save(); c.rotate(Math.sin((window.__t ?? 0) * 18) * 0.25); c.beginPath(); c.moveTo(-32, 24); c.quadraticCurveTo(-30, -36, 0, -38); c.quadraticCurveTo(30, -36, 32, 24); c.lineTo(40, 32); c.lineTo(-40, 32); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 38, 9, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  else if (name === 'ticket') { c.fillStyle = '#fff4d0'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.rect(-40, -26, 80, 52); c.fill(); c.stroke(); c.strokeStyle = '#c8201c'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-26, -10 + i * 12); c.lineTo(26, -10 + i * 12); c.stroke(); } }
  else ICON2[name]?.(c);
  c.restore();
}
// a row of text and icons on a rounded label; returns its width
function row(items, x, y, size, o = {}) {
  o2.font = font(size); const gap = size * 0.28, iw = size * 1.05;
  const ws = items.map((it) => typeof it === 'string' ? o2.measureText(it).width : iw); const w = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1), pad = size * 0.55;
  const sc = o.scale ?? 1; o2.save(); o2.translate(x, y); o2.scale(sc, sc); if (o.rot) o2.rotate(o.rot);
  if (o.bg !== null) { rrect(-w / 2 - pad, -size * 0.85, w + pad * 2, size * 1.7, size * 0.5); o2.fillStyle = o.bg ?? 'rgba(14,12,28,.78)'; o2.fill(); if (o.edge) { o2.lineWidth = 5; o2.strokeStyle = o.edge; o2.stroke(); } }
  let cx = -w / 2;
  items.forEach((it, i) => { if (typeof it === 'string') { o2.fillStyle = o.color ?? '#ffffff'; o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillText(it, cx, size * 0.06); } else icon(it.i, cx + iw / 2, 0, iw * 0.9); cx += ws[i] + gap; });
  o2.restore(); return w + pad * 2;
}
function fitSize(items, size, maxW) { for (let s = size; s > 20; s -= 2) { o2.font = font(s); const w = items.reduce((a, it) => a + (typeof it === 'string' ? o2.measureText(it).width : s * 1.05), 0) + s * 0.28 * (items.length - 1) + s * 1.1; if (w <= maxW) return s; } return 20; }
const ICON2 = {
  cash: (c) => { c.fillStyle = '#7ac87a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.rect(-46, -28, 92, 56); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fillStyle = '#e8f8d8'; c.fill(); c.stroke(); c.fillStyle = '#1e5a2a'; c.font = '700 26px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹', 0, 2); },
  ghost: (c) => { c.fillStyle = '#fbfbff'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, -10, 34, Math.PI, 0); c.lineTo(34, 40); for (let i = 0; i < 5; i++) c.lineTo(34 - (i + 0.5) * 13.6, i % 2 ? 40 : 28); c.lineTo(-34, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#17101a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 13, -10, 7, 11, 0, 0, TAU); c.fill(); } },
  speaker: (c) => { c.fillStyle = '#2a2c36'; c.strokeStyle = '#17101a'; c.lineWidth = 6; c.beginPath(); c.roundRect(-30, -40, 60, 80, 12); c.fill(); c.stroke(); c.fillStyle = '#6a7080'; for (const [y, r] of [[-16, 11], [14, 16]]) { c.beginPath(); c.arc(0, y, r, 0, TAU); c.fill(); } c.strokeStyle = '#3affd8'; c.lineWidth = 6; for (const r of [44, 56]) { c.beginPath(); c.arc(0, 0, r, -0.5, 0.5); c.stroke(); } },
  house: (c) => { c.fillStyle = '#f4e4c0'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.moveTo(-36, -4); c.lineTo(0, -40); c.lineTo(36, -4); c.lineTo(36, 40); c.lineTo(-36, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c8342c'; c.beginPath(); c.moveTo(-46, -2); c.lineTo(0, -46); c.lineTo(46, -2); c.lineTo(38, 6); c.lineTo(0, -32); c.lineTo(-38, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a5a34'; c.fillRect(-10, 12, 20, 28); },
  bulb: (c) => { c.fillStyle = '#fff27a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, -10, 30, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#9a9aa8'; c.beginPath(); c.rect(-14, 20, 28, 20); c.fill(); c.stroke(); },
  heart: (c) => { const s = 1 + 0.12 * Math.abs(Math.sin((window.__t ?? 0) * 9)); c.scale(s, s); c.fillStyle = '#e8342c'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-60, -2, -30, -52, 0, -20); c.bezierCurveTo(30, -52, 60, -2, 0, 38); c.fill(); c.stroke(); },
};
Object.assign(ICON2, {
  camera: (c) => { c.fillStyle = '#2a2a32'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.roundRect(-46, -26, 92, 62, 12); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-18, -38, 36, 16, 5); c.fill(); c.stroke(); c.fillStyle = '#6a8ad8'; c.beginPath(); c.arc(0, 5, 20, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-6, -1, 6, 0, TAU); c.fill(); },
  card: (c) => { c.fillStyle = '#3a6ab8'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.moveTo(-28, -40); c.lineTo(14, -40); c.lineTo(30, -24); c.lineTo(30, 40); c.lineTo(-28, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd23a'; for (let i = 0; i < 4; i++) c.fillRect(-20 + i * 12, -32, 7, 16); c.fillStyle = '#fff'; c.font = '700 22px BT2, sans-serif'; c.textAlign = 'center'; c.fillText('SD', 0, 18); },
  clap: (c) => { c.fillStyle = '#2a2a32'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.rect(-42, -14, 84, 54); c.fill(); c.stroke(); c.save(); c.translate(-42, -14); c.rotate(-0.35 - 0.2 * Math.abs(Math.sin((window.__t ?? 0) * 6))); c.beginPath(); c.rect(0, -16, 84, 16); c.fillStyle = '#f4f4f4'; c.fill(); c.stroke(); c.fillStyle = '#2a2a32'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(6 + i * 20, -16); c.lineTo(16 + i * 20, -16); c.lineTo(10 + i * 20, 0); c.lineTo(0 + i * 20, 0); c.fill(); } c.restore(); },
  question: (c) => { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#17101a'; c.font = '700 70px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 6); },
});
function burst(t, t0, txt, x, y, col = '#e8342c', size = 120) {   // a comic sound word on a yellow star
  const u = pop(t, t0, 0.2) * (1 - span(t, t0 + 0.5, t0 + 0.7)); if (u <= 0.01) return;
  o2.save(); o2.translate(x, y); o2.scale(u, u); o2.rotate(-0.12);
  o2.font = font(size); const kx = Math.max(1.2, o2.measureText(txt).width * 0.66 / size); o2.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? size * 0.85 : size * 1.4; o2.lineTo(Math.cos(a) * r * kx, Math.sin(a) * r * 0.75); } o2.closePath(); o2.fillStyle = '#ffd23a'; o2.fill(); o2.lineWidth = 9; o2.strokeStyle = '#17101a'; o2.stroke();
  o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.lineWidth = size * 0.16; o2.strokeText(txt, 0, 8); o2.fillStyle = col; o2.fillText(txt, 0, 8); o2.restore();
}
function bubble(t, txt, t0, y, o = {}) {   // a speech bubble (or a thought cloud) above the characters
  const u = pop(t, t0, 0.3) * (o.until ? 1 - span(t, o.until, o.until + 0.25) : 1); if (u <= 0.01) return; const ls = txt.split('\n'), sz = Math.min(...ls.map((l) => fitSize([l], 56, W * 0.74))), nl = ls.length;
  o2.save(); o2.font = font(sz); const w = Math.max(...ls.map((l) => o2.measureText(l).width)) + sz * 1.3, hh = (nl - 1) * sz * 1.15; o2.translate(CXs, y); o2.scale(u, u);
  if (o.thought) { for (const [x, yy, r] of [[w * 0.18, sz * 1.25, sz * 0.32], [w * 0.26, sz * 1.8, sz * 0.2]]) { o2.beginPath(); o2.arc(x, yy, r, 0, TAU); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke(); }
    o2.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a) * w * 0.47, yy = Math.sin(a) * (sz * 0.85 + hh / 2); o2.moveTo(x + sz * 0.45, yy); o2.arc(x, yy, sz * 0.45, 0, TAU); } o2.lineWidth = 12; o2.strokeStyle = '#17101a'; o2.stroke(); o2.fillStyle = '#fffaf0'; o2.fill(); rrect(-w / 2, -sz * 0.9 - hh / 2, w, sz * 1.8 + hh, sz * 0.8); o2.fill(); }
  else { rrect(-w / 2, -sz * 0.95 - hh / 2, w, sz * 1.9 + hh, sz * 0.6); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke(); const s = o.tail ?? 1;
    const ty = sz * 0.9 + hh / 2; o2.beginPath(); o2.moveTo(s * w * 0.12, ty); o2.lineTo(s * w * 0.22, ty + sz * 1.1); o2.lineTo(s * w * 0.02, ty); o2.fillStyle = '#fffaf0'; o2.fill(); o2.stroke(); o2.fillRect(Math.min(s * w * 0.12, s * w * 0.02) + 4, ty - sz * 0.1, w * 0.1 - 8, 14); }
  o2.font = font(sz); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillStyle = o.color ?? '#c8201c'; ls.forEach((l, i) => o2.fillText(l, 0, sz * 0.06 - hh / 2 + i * sz * 1.15)); o2.restore();
}
function meter(t, label, t0, dur, mult = 1) {   // a bar that fills to 100%
  const u = pop(t, t0, 0.35), fillU = ease(clamp((t - t0 - 0.2) / dur)), cw = W * 0.76, x0 = CXs - cw / 2, y0 = H * 0.175;
  o2.save(); o2.translate(CXs, y0 + 80); o2.scale(u, u); o2.translate(-CXs, -(y0 + 80));
  rrect(x0, y0, cw, 160, 30); o2.fillStyle = 'rgba(14,12,28,.86)'; o2.fill(); o2.lineWidth = 5; o2.strokeStyle = '#ffd23a'; o2.stroke();
  o2.font = font(46); o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillStyle = '#ffffff'; o2.fillText(label, x0 + 30, y0 + 48);
  rrect(x0 + 30, y0 + 92, cw - 60, 44, 22); o2.fillStyle = '#2a2838'; o2.fill(); const gr = o2.createLinearGradient(x0, 0, x0 + cw, 0); gr.addColorStop(0, '#2fc05a'); gr.addColorStop(1, '#ffd23a');
  if (fillU > 0.01) { rrect(x0 + 30, y0 + 92, (cw - 60) * fillU, 44, 22); o2.fillStyle = gr; o2.fill(); }
  o2.font = font(34); o2.textAlign = 'center'; o2.fillStyle = '#17101a'; o2.fillText(Math.round(fillU * 100 * mult) + '%', x0 + 30 + (cw - 60) * Math.max(0.1, fillU) - 52, y0 + 116);
  o2.restore();
}
function stamp(t, t0, lines, col, ic) { const u = clamp((t - t0) / 0.18), s = lerp(2.4, 1, ease(u)); o2.save(); o2.globalAlpha = u; o2.translate(CXs, H * (window.__stampY ?? 0.58)); o2.rotate(-0.16); o2.scale(s, s);
  o2.fillStyle = 'rgba(255,250,240,.88)'; rrect(-280, -120, 560, 240, 24); o2.fill(); o2.lineWidth = 14; o2.strokeStyle = col; o2.stroke();
  o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillStyle = col; lines.forEach((l, i) => { o2.font = font(fitSize([l], 92, ic ? 400 : 500)); o2.fillText(l, ic ? 50 : 0, (i - 0.5) * 98 + 8); }); if (ic) icon(ic, -200, 0, 130); o2.restore(); }
function subscribe(t) {
  const u = pop(t, CUE.sub, 0.35), pulse = 1 + 0.05 * Math.sin((t - CUE.sub) * 8);
  o2.save(); o2.translate(CXs, H * 0.685); o2.scale(u * pulse, u * pulse);
  o2.font = font(58); const w = o2.measureText('SUBSCRIBE to Nandu Talks!').width + 170;
  o2.shadowColor = 'rgba(0,0,0,.4)'; o2.shadowBlur = 20; rrect(-w / 2, -62, w, 124, 62); o2.fillStyle = '#e8201c'; o2.fill(); o2.shadowBlur = 0; o2.lineWidth = 6; o2.strokeStyle = '#ffffff'; o2.stroke();
  o2.fillStyle = '#ffffff'; o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillText('SUBSCRIBE to Nandu Talks!', -w / 2 + 120, 4); icon('bell', -w / 2 + 64, 0, 70); o2.restore();
}
// word-by-word Tenglish captions, a few words at a time, above the Shorts bottom bar
function captions(t) {
  const n = lineOf(t), [a, b] = LINES[n - 1]; if (t < a - 0.05 || t > b + 0.35) return;
  const words = SUBS[n - 1].split(' '), chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length >= 4 || cur.join(' ').length > 22) { chunks.push(cur); cur = []; } }
  if (cur.length) { if (cur.length === 1 && chunks.length && chunks[chunks.length - 1].length < 5) chunks[chunks.length - 1].push(...cur); else chunks.push(cur); }
  const total = words.join(' ').length; let acc = 0; const u = clamp((t - a) / (b - a)) * total;
  let ci = 0, wi = 0; outer: for (let i = 0; i < chunks.length; i++) for (let j = 0; j < chunks[i].length; j++) { const L = chunks[i][j].length + 1; if (u < acc + L || (i === chunks.length - 1 && j === chunks[i].length - 1)) { ci = i; wi = j; break outer; } acc += L; }
  const ch = chunks[ci], size = 58; o2.font = font(size); o2.textBaseline = 'middle'; o2.textAlign = 'left';
  const sw = o2.measureText(' ').width, ws = ch.map((w) => o2.measureText(w).width), tw = ws.reduce((x, y) => x + y, 0) + sw * (ch.length - 1);
  const sc = Math.min(1, W * 0.8 / tw); o2.save(); o2.translate(CXs, H * 0.765); o2.scale(sc, sc);
  let x = -tw / 2; ch.forEach((w, j) => { o2.lineWidth = 13; o2.strokeStyle = '#17101a'; o2.lineJoin = 'round'; o2.strokeText(w, x, 0); o2.fillStyle = j === wi ? '#ffd23a' : '#ffffff'; o2.fillText(w, x, 0); x += ws[j] + sw; });
  o2.restore();
}
const HEADERS = [[1, '₹50 మెషిన్... ₹30,000!'], [2, 'ఎవరు ఎక్కినా 60!'], [4, 'అసలు ఏం జరిగింది?'], [7, 'జపాన్ మెషిన్!'], [11, 'బిజినెస్ సూపర్ హిట్!'], [12, 'పెళ్లి బ్రోకర్!'], [14, 'పెళ్లి చూపులు!'], [16, 'ఎంగేజ్‌మెంట్ రోజు...'], [20, 'ఇప్పుడు సార్ వంతు!'], [24, 'కొత్త మెషిన్!'], [25, 'జిమ్ ముందు!']];
function header(t) {
  let h = HEADERS[0]; for (const x of HEADERS) if (t >= S(x[0])) h = x;
  const t0 = S(h[0]) + 0.15, sz = fitSize([h[1]], 62, W * 0.78);
  row([h[1]], CXs, H * 0.125, sz, {scale: pop(t, t0), bg: 'rgba(14,12,28,.82)', edge: '#ffd23a'});
}
const green = 'rgba(30,150,70,.94)', red = 'rgba(200,30,30,.94)', dark = 'rgba(14,12,28,.88)';
const badge = (t, t0, items, bg = dark, size = 54, y = 0.21, edge = '#ffffff') => { if (t >= t0) row(items, CXs, H * y, fitSize(items, size, W * 0.76), {scale: pop(t, t0), bg, edge}); };
function overlays(t) {
  const n = lineOf(t);
  header(t);
  if (n === 1) { badge(t, at(1, 0.55), ['30 రోజుల్లో ₹30,000 ', {i: 'cash'}], green); }
  if (n === 3) burst(t, S(3) + 0.8, '60?!', CXs, H * 0.24, '#e8342c', 120);
  if (n === 4) badge(t, at(4, 0.6), ['పాత మెషిన్: ₹50'], dark);
  if (n === 5) bubble(t, 'అది పాడైపోయింది\nతమ్ముడూ!', CUE.q5[0], H * 0.255, {tail: 1});
  if (n === 6) bubble(t, 'పాడవలేదన్నా...\nజనాలకి నచ్చే\nనిజం చెప్తోంది!', CUE.q6[0], H * 0.25, {tail: -1});
  if (n === 8) { badge(t, S(8) + 0.4, ['ఆంటీ: 90 కేజీలు'], dark); if (t > CUE.give8) badge(t, CUE.give8 + 0.4, ['₹10 కాదు... ₹100! ', {i: 'cash'}], green, 54, 0.285); }
  if (n === 9) { burst(t, S(9) + 0.2, 'హ్హ హ్హ!', CXs - 90, H * 0.25, '#e8342c', 84); burst(t, S(9) + 0.9, 'పండగే!', CXs + 90, H * 0.29, '#2a6ab8', 90); }
  if (n === 10) { badge(t, S(10) + 0.3, ['బక్కోడు: 40 కేజీలు'], dark); if (t < CUE.sweets) bubble(t, 'అమ్మా! నేను\n60 అయ్యాను!', CUE.q10[0], H * 0.285, {tail: 1}); else badge(t, CUE.sweets, ['స్వీట్లు! ', {i: 'laugh'}], green, 54, 0.285); }
  if (n === 11 && t > CUE.twenty) badge(t, CUE.twenty, ['₹10 ', {i: 'arrow'}, ' ₹20'], green, 80, 0.23);
  if (n === 12) { if (t < CUE.kg110 - 0.3) bubble(t, 'అమ్మాయికి 70 కేజీల\nలోపు అబ్బాయే కావాలంట!', CUE.q12[0], H * 0.25, {tail: -1}); else badge(t, CUE.kg110, ['మా వాడు: 110 కేజీలు ', {i: 'warn'}], red, 56, 0.23); }
  if (n === 13) bubble(t, '₹5000 ఇవ్వండి...\n60 చేసి చూపిస్తా!', CUE.q13[0], H * 0.25, {tail: -1});
  if (n === 14 && t > CUE.fix) { window.__stampY = 0.27; stamp(t, CUE.fix, ['సంబంధం', 'ఫిక్స్!'], '#c8201c', 'heart'); }
  if (n === 15) badge(t, S(15) + 0.2, ['ఇదేం డైటింగ్?! ', {i: 'question'}], dark, 60, 0.23, '#ffd23a');
  if (n === 16) burst(t, CUE.crash + 0.05, 'ఢాం!', CXs, H * 0.27, '#e8342c', 150);
  if (n === 17) bubble(t, 'పద! నా ముందే\nచూపించు నీ మెషిన్!', CUE.q17[0], H * 0.24, {tail: 1});
  if (n === 18) { o2.save(); o2.fillStyle = 'rgba(180,0,0,.14)'; o2.fillRect(0, 0, W, H); o2.restore(); burst(t, S(18) + 0.3, 'అయిపోయింది!', CXs, H * 0.25, '#e8342c', 86); }
  if (n === 19) bubble(t, 'ముందు మీరే ఎక్కి\nచూడండి సార్!', CUE.q19[0], H * 0.25, {tail: -1});
  if (n === 20) { badge(t, S(20) + 0.2, ['నాన్న: 95 కేజీలు'], dark); if (t > CUE.sixty20) burst(t, CUE.sixty20, '60!', CXs - 120, H * 0.3, '#2fc05a', 110); }
  if (n === 21) bubble(t, 'చూశావా! నేను లావయ్యానని\nరోజూ అంటావుగా!', CUE.q21[0], H * 0.24, {tail: -1});
  if (n === 22) badge(t, CUE.money, ['₹10,000 ', {i: 'cash'}], green, 76, 0.22, '#ffd23a');
  if (n === 23) badge(t, S(23) + 0.1, ['మోసపోయినోడే కస్టమర్! ', {i: 'laugh'}], red, 56, 0.22);
  if (n === 24 && t > CUE.kg120) burst(t, CUE.kg120, '120?!', CXs - 110, H * 0.27, '#e8342c', 110);
  if (n === 25) { badge(t, S(25) + 0.4, ['120 చూస్తే... జిమ్‌కే! ', {i: 'laugh'}], dark, 52, 0.21); if (t > CUE.gymMoney) badge(t, CUE.gymMoney, ['నెలకి ₹10,000 ', {i: 'cash'}], green, 60, 0.285, '#ffd23a'); }
  if (t > CUE.sub) subscribe(t);
  captions(t);
}
// thumbnail text (THUMB=1 node render.mjs frames <t> 1): the hook only, never the twist
function thumbText() {
  const big = (txt, y, size, fill) => { o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; const sc = Math.min(1, W * 0.86 / o2.measureText(txt).width); o2.save(); o2.translate(CXs, y); o2.scale(sc, sc); o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = '#120c1c'; o2.strokeText(txt, 0, 0); o2.fillStyle = fill; o2.fillText(txt, 0, 0); o2.restore(); };
  big('₹50 మెషిన్!', H * 0.12, 150, '#ffffff'); big('₹30,000 ఎలా?!', H * 0.21, 150, '#ffd23a');
}

/* ================= one frame ================= */
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(10,8,24,0)'); vig.addColorStop(1, 'rgba(10,8,24,.3)');
const WHIP = 0.22;
const SCENES = {park: parkScene, shop: shopScene, home: homeScene, gym: gymScene};
function frame(t) {
  window.__t = t;
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  const sh = SHOTS[i], cm = camAt(sh, t);
  let swing = 0, blur = 0, white = 0;
  const nxt = SHOTS[i + 1];
  if (nxt && nxt.how !== 'cut' && t > nxt.t0 - WHIP) { const u = (t - (nxt.t0 - WHIP)) / WHIP; if (nxt.how === 'whip') { swing = u * u * 0.5; blur = u * u; } else white = ease(u); }
  if (i > 0 && sh.how !== 'cut' && t < sh.t0 + WHIP) { const u = 1 - (t - sh.t0) / WHIP; if (sh.how === 'whip') { swing = -u * u * 0.5; blur = u * u; } else white = ease(u); }
  const set = SETS[sh.set]; setX = set.x;
  for (const s of Object.values(SETS)) s.g.visible = s === set;
  for (const a of Object.values(actors)) a.root.visible = false;
  SHAKE = 0;
  const p = cm.p.clone().add(V([setX, 0, 0])), l = cm.l.clone().add(V([setX, 0, 0]));
  camera.position.copy(p); const dir = l.clone().sub(p); dir.applyAxisAngle(V([0, 1, 0]), -swing); camera.lookAt(p.clone().add(dir)); camera.fov = cm.f; camera.updateProjectionMatrix();
  if (window.VIEW) { const v = window.VIEW; camera.position.set(setX + v[0], v[1], v[2]); camera.lookAt(setX + v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); }
  camera.projectionMatrix.elements[8] -= 0.11; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  light(sh.set === 'park' || sh.set === 'gym' ? 'day' : lineOf(t) === 18 ? 'drama' : sh.set, l);
  SCENES[sh.set](t);
  if (SHAKE > 0) { camera.position.x += Math.sin(t * 90) * SHAKE; camera.position.y += Math.cos(t * 77) * SHAKE; }
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 16; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  if (white > 0) { o2.fillStyle = `rgba(255,255,255,${white})`; o2.fillRect(0, 0, w, h); }
  o2.setTransform(SCALE, 0, 0, SCALE, 0, 0); if (window.THUMB) thumbText(); else overlays(t); o2.setTransform(1, 0, 0, 1, 0, 0);
  if (t > DURATION - 0.5) { o2.fillStyle = `rgba(8,6,16,${span(t, DURATION - 0.5, DURATION - 0.05)})`; o2.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.93);
}
window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.SHOTS = SHOTS;
window.DBG = () => Object.entries(actors).filter(([, a]) => a.root.visible).map(([k, a]) => k + '@' + a.root.position.x.toFixed(1) + ',' + a.root.position.z.toFixed(1)).join(' ');
renderer.domElement.style.display = 'none';
fontReady.then(() => { redrawLabels(); window.done = true; });
