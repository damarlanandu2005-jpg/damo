// "A camera with no memory card earns 1 lakh". Story, acting, camera and the Telugu overlays.
// Everything depends only on the time, so any frame can be rendered alone.
import {THREE, scene, SKY, SETS, STUDIO, WED, hemi, sun, spot, flashL, rr, fontReady, redrawLabels, drawScreen} from './world.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, at, DURATION, SUBS, LINES, CUE, CLICKS} from './script.js';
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
// where a world point appears on a card (card units), so a drawn hand can reach something
function cardPt(name, x, y, z, P) {
  const ry = Math.atan2(camera.position.x - setX - x, camera.position.z - z) * 0.9, n = V([Math.sin(ry), 0, Math.cos(ry)]), R = V([setX + x, y, z]);
  const d = V(P).add(V([setX, 0, 0])).sub(camera.position).normalize(), k = R.clone().sub(camera.position).dot(n) / d.dot(n), X = camera.position.clone().addScaledVector(d, k).sub(R);
  return [X.x * Math.cos(ry) - X.z * Math.sin(ry), X.y];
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
function zzz(c, t, x, y, k = 1, big = 1) { c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 0.012; for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1, s = (0.07 + u * 0.07) * big; c.save(); c.translate(x + u * 0.25 + Math.sin(u * 6) * 0.03, y + u * 0.45 * big); c.scale(1, -1); c.font = `700 ${s}px BT2, sans-serif`; c.globalAlpha = k * Math.sin(u * Math.PI); c.strokeText('Z', 0, 0); c.fillText('Z', 0, 0); c.restore(); } c.restore(); }
function star(c, r, col) { shape(c, col, () => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, rr2 = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } }, 0.01); }
function phone(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#1c1c24', () => c.roundRect(-0.05, -0.09, 0.1, 0.18, 0.014), 0.01); shape(c, '#8ad8ff', () => c.rect(-0.04, -0.075, 0.08, 0.145), 0.004); c.restore(); }
function note(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#7ac87a', () => c.rect(-0.09, -0.045, 0.18, 0.09), 0.01); c.scale(1, -1); c.fillStyle = '#1e5a2a'; c.font = '700 0.06px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', 0, 0.005); c.restore(); }
function ticket(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#fff4d0', () => c.rect(-0.035, -0.06, 0.07, 0.12), 0.008); line(c, '#c8201c', 0.008, () => { for (let i = 0; i < 3; i++) { c.moveTo(-0.022, 0.03 - i * 0.03); c.lineTo(0.022, 0.03 - i * 0.03); } }); c.restore(); }
function cloud(c, x, y, rx, ry) { const P = () => { c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.moveTo(x + Math.cos(a) * rx * 0.75 + rx * 0.32, y + Math.sin(a) * ry * 0.7); c.arc(x + Math.cos(a) * rx * 0.75, y + Math.sin(a) * ry * 0.7, rx * 0.32, 0, TAU); } c.moveTo(x + rx * 0.8, y); c.ellipse(x, y, rx * 0.8, ry * 0.72, 0, 0, TAU); };
  P(); c.strokeStyle = INK; c.lineWidth = 0.05; c.stroke(); P(); c.fillStyle = '#ffffff'; c.fill(); }
// the back of a head (someone walking away from us)
function backHead(c, head, sp) { c.save(); c.translate(...head); shape(c, sp.hair, () => c.ellipse(0, 0, 0.3, 0.275, 0, 0, TAU), 0.034); if (sp.hat === 'bun') { shape(c, sp.hair, () => c.arc(0, -0.05, 0.13, 0, TAU), 0.02); if (sp.jasmine) for (let i = 0; i < 7; i++) { const a = Math.PI * 0.15 + i / 6 * Math.PI * 0.7; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(Math.cos(a) * 0.15, -0.05 - Math.sin(a) * 0.15, 0.032, 0, TAU); c.fill(); } } c.restore(); }


/* ================= props drawn on the cards ================= */
// the ghost (our own design): a white saree that floats, long black hair over the face, one red eye peeking
function ghost(c, t, a = 1) {
  c.save(); c.globalAlpha = a; const fl = Math.sin(t * 2.2) * 0.04; c.translate(0, 0.25 + fl);
  shape(c, 'rgba(250,250,255,.94)', () => { c.moveTo(-0.14, 1.0); c.quadraticCurveTo(-0.32, 0.6, -0.36, 0.1); for (let i = 0; i <= 6; i++) c.lineTo(-0.36 + i * 0.12, 0.05 + Math.sin(t * 5 + i * 1.3) * 0.04 + (i % 2 ? -0.07 : 0)); c.quadraticCurveTo(0.32, 0.6, 0.14, 1.0); }, 0.022, '#8a90a8');
  line(c, 'rgba(190,196,220,.95)', 0.035, () => { c.moveTo(0.14, 0.98); c.quadraticCurveTo(-0.05, 0.7, -0.3, 0.35); });
  for (const s of [-1, 1]) line(c, '#8a90a8', 0.032, () => { c.moveTo(s * 0.15, 0.9); c.quadraticCurveTo(s * 0.35, 0.85 + Math.sin(t * 3 + s) * 0.05, s * 0.5, 0.95 + Math.sin(t * 3 + s) * 0.08); });
  shape(c, '#f4f4fa', () => c.ellipse(0, 1.18, 0.2, 0.22, 0, 0, TAU), 0.022, '#8a90a8');
  for (const sd of [-1, 1]) shape(c, '#14121c', () => { const g = sd < 0 ? -0.03 : 0.06; c.moveTo(g, 1.42); c.quadraticCurveTo(sd * 0.26, 1.44, sd * 0.24, 1.18); c.lineTo(sd * 0.27, 0.62 + Math.sin(t * 2 + sd) * 0.03); for (let i = 0; i <= 3; i++) c.lineTo(sd * (0.27 - i * 0.07), 0.6 + (i % 2) * 0.07); c.quadraticCurveTo(g + sd * 0.02, 0.9, g, 1.42); }, 0.012);
  c.fillStyle = '#e8342c'; c.beginPath(); c.arc(0.015, 1.15, 0.022, 0, TAU); c.fill();
  c.restore();
}
function notice(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#fffaf0', () => c.rect(-0.13, -0.17, 0.26, 0.34), 0.012); c.scale(1, -1); c.fillStyle = '#d8201c'; c.font = '700 0.08px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GET', 0, -0.08); c.fillText('OUT!', 0, 0.01); c.fillStyle = '#9a968c'; c.fillRect(-0.09, 0.08, 0.18, 0.012); c.fillRect(-0.09, 0.115, 0.13, 0.012); c.restore(); }
function cash(c, x, y, a = 0, s = 1, glow = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  if (glow > 0) { const g = c.createRadialGradient(0, 0, 0.02, 0, 0, 0.32); g.addColorStop(0, `rgba(255,232,120,${0.8 * glow})`); g.addColorStop(1, 'rgba(255,232,120,0)'); c.fillStyle = g; c.fillRect(-0.32, -0.32, 0.64, 0.64); }
  for (let i = 2; i >= 0; i--) shape(c, ['#9ad890', '#8ccc84', '#7ac07a'][i], () => c.rect(-0.13 + i * 0.012, -0.065 + i * 0.012, 0.26, 0.13), 0.01);
  shape(c, '#f4d060', () => c.rect(-0.025, -0.065, 0.05, 0.13), 0.006); c.scale(1, -1); c.fillStyle = '#1e5a2a'; c.font = '700 0.05px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹5000', -0.07, 0.0); c.restore(); }
function book(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#8a3a2a', () => c.rect(-0.07, -0.09, 0.14, 0.18), 0.01); shape(c, '#fff8e8', () => c.rect(-0.055, -0.075, 0.11, 0.15), 0.004); line(c, '#9a968c', 0.008, () => { for (let i = 0; i < 4; i++) { c.moveTo(-0.04, 0.04 - i * 0.03); c.lineTo(0.04, 0.04 - i * 0.03); } }); c.restore(); }
function shades(c, head, k = 1) { if (k <= 0) return; c.save(); c.translate(head[0], head[1] - 0.012 + (1 - k) * 0.3); c.globalAlpha = clamp(k * 2);
  for (const s of [-1, 1]) shape(c, '#14121c', () => c.roundRect(s * 0.088 - 0.068, -0.045, 0.136, 0.085, 0.03), 0.012);
  line(c, '#14121c', 0.022, () => { c.moveTo(-0.03, 0.012); c.lineTo(0.03, 0.012); c.moveTo(-0.15, 0.02); c.lineTo(-0.3, 0.05); c.moveTo(0.15, 0.02); c.lineTo(0.3, 0.05); });
  line(c, 'rgba(255,255,255,.65)', 0.012, () => { c.moveTo(-0.14, 0.02); c.lineTo(-0.11, -0.025); c.moveTo(0.04, 0.02); c.lineTo(0.07, -0.025); }); c.restore(); }
function idea(c, x, y, k, t) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, r = 0.25 + 0.03 * Math.sin(t * 9); line(c, '#ffb81c', 0.022, () => { c.moveTo(Math.cos(a) * 0.17, 0.03 + Math.sin(a) * 0.17); c.lineTo(Math.cos(a) * r, 0.03 + Math.sin(a) * r); }); }
  shape(c, '#fff27a', () => c.arc(0, 0.04, 0.11, 0, TAU), 0.016); shape(c, '#9a9aa8', () => c.rect(-0.05, -0.13, 0.1, 0.07), 0.012); c.restore(); }
function moth(c, x, y, t, a = 1) { c.save(); c.globalAlpha = a; c.translate(x, y); const f = Math.abs(Math.sin(t * 22)); for (const s of [-1, 1]) shape(c, '#c8bcae', () => c.ellipse(s * 0.05, 0.01, 0.05, 0.012 + 0.03 * f, s * 0.4, 0, TAU), 0.007); shape(c, '#7a6e60', () => c.ellipse(0, 0, 0.018, 0.04, 0, 0, TAU), 0.006); c.restore(); }
function pockets(c, hip, k) { for (const s of [-1, 1]) shape(c, '#f4efe6', () => { c.moveTo(s * 0.09, hip + 0.02); c.lineTo(s * 0.2, hip + 0.02); c.lineTo(s * (0.2 + 0.03 * k), hip - 0.13 * k); c.lineTo(s * (0.1 + 0.02 * k), hip - 0.12 * k); }, 0.012); }
function specsAt(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); for (const sd of [-1, 1]) line(c, '#5a3a1a', 0.016, () => c.arc(sd * 0.09, 0, 0.068, 0, TAU)); line(c, '#5a3a1a', 0.013, () => { c.moveTo(-0.022, 0.012); c.quadraticCurveTo(0, 0.035, 0.022, 0.012); }); c.restore(); }
function shiver(c, head, t, col = '#8ad8ff') { line(c, col, 0.02, () => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = head[0] + s * (0.4 + i * 0.08), y = head[1] - 0.1 + i * 0.12; c.moveTo(x, y); c.lineTo(x + s * 0.04, y + 0.04 * Math.sin(t * 40 + i)); c.lineTo(x, y + 0.08); } }); }
function tapStar(c, x, y, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(c, '#ffd23a', 0.02, () => { c.moveTo(Math.cos(a) * 0.07, Math.sin(a) * 0.07); c.lineTo(Math.cos(a) * 0.14, Math.sin(a) * 0.14); }); } c.restore(); }
/* ================= the cast (our own) ================= */
Object.assign(CAST, {
  photo: {hat: 'cap', capC: '#2a2a30', brimC: '#111116', hair: '#1c1418', top: 'shirt', c1: '#3a8ac8', c2: '#ffffff', check: 'rgba(255,255,255,.3)', stache: '#1c1418'},
  groom: {hair: '#1c1418', top: 'kurta', c1: '#f4ecd0', c2: '#c8a040', tilak: true, stache: '#1c1418'},
  bride: {hat: 'bun', jasmine: true, hair: '#1c1418', top: 'saree', c1: '#c8201c', c2: '#ffd23a', blouse: '#2a8a4a', bindi: true},
  director: {hat: 'brim', hatC: '#2a2a30', band: '#c8201c', hair: '#3a3038', top: 'waistcoat', c1: '#f4efe6', c2: '#2a2a34', stache: '#3a3038'},
  kid: {hair: '#1c1418', top: 'shirt', c1: '#e8b83a', c2: '#fff4d0'},
});
const SU = SETS.studio.g.userData, WU = SETS.wedding.g.userData;
const lineOf = (t) => { for (let n = LINES.length; n >= 1; n--) if (t >= S(n)) return n; return 1; };
const inT = (t, r) => t > r[0] && t < r[1];
const bump = (t, tc, w = 0.32) => { const u = (t - tc) / w; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
const pop3 = (t, t0) => t < t0 ? 0 : 1 + 0.3 * Math.exp(-(t - t0) * 6) * Math.sin((t - t0) * 20);
let SHAKE = 0;
/* ---------- every camera click (flash) ---------- */
const flashAmt = (t) => CLICKS.reduce((m, c) => Math.max(m, t >= c && t < c + 0.35 ? Math.exp(-(t - c) * 14) : 0), 0);
const lastClick = (t) => CLICKS.filter((c) => c <= t).length;
const future = (t) => (t >= CUE.lakh - 0.35 && t < S(4)) || t >= S(24);

/* ---------- props drawn on the cards ---------- */
function dslr(c, x, y, dir, s = 1, fl = 0) {   // a DSLR seen from the side, lens pointing in dir (+1 right, -1 left)
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  shape(c, '#22222a', () => c.roundRect(0.08, -0.06, 0.12, 0.12, 0.02), 0.014);
  line(c, '#c8201c', 0.014, () => { c.moveTo(0.15, -0.06); c.lineTo(0.15, 0.06); });
  shape(c, '#1c1c22', () => c.roundRect(-0.14, -0.09, 0.24, 0.17, 0.035), 0.018);
  shape(c, '#1c1c22', () => c.roundRect(-0.06, 0.06, 0.09, 0.06, 0.015), 0.014);
  dot(c, -0.1, 0.1, 0.018, '#c8c8d0'); line(c, 'rgba(255,255,255,.35)', 0.012, () => { c.moveTo(-0.11, 0.04); c.lineTo(0.0, 0.04); });
  if (fl > 0.02) { c.globalAlpha = fl; star(c, 0.22 * (0.6 + fl), '#fffbe0'); c.globalAlpha = 1; }
  c.restore();
}
const dot = (c, x, y, r, fill = INK) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
function garlandOn(c, head, k = 1) { const cols = ['#f08a24', '#f4d040', '#fff4e0']; for (let i = 0; i < 15; i++) { const a = Math.PI * (0.08 + 0.84 * i / 14); dot(c, head[0] + Math.cos(a) * 0.17 * k, head[1] - 0.24 - Math.sin(a) * 0.38, 0.032, cols[i % 3]); } }
function cashBundle(c, x, y, a = 0, s = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); for (let i = 3; i >= 0; i--) shape(c, '#7ac87a', () => c.rect(-0.12 + i * 0.01, -0.06 - i * 0.012, 0.24, 0.12), 0.01); shape(c, '#e8c060', () => c.rect(-0.03, -0.1, 0.06, 0.15), 0.008); c.restore(); }
function stick2(c, h, a) { line(c, '#8a5a34', 0.03, () => { c.moveTo(h[0], h[1]); c.lineTo(h[0] + Math.cos(a) * 0.55, h[1] + Math.sin(a) * 0.55); }); }
function flyPhotos(c, x, y, t, t0) { if (t < t0) return; for (let i = 0; i < 6; i++) { const u = ((t - t0) * 0.55 + i / 6) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(x + Math.sin(u * 5 + i * 2) * 0.25 + (i - 2.5) * 0.06, y + u * 1.0); c.rotate(Math.sin(u * 4 + i) * 0.6); shape(c, '#ffffff', () => c.rect(-0.06, -0.075, 0.12, 0.15), 0.01); shape(c, ['#8ac8e8', '#f4c8d8', '#a8d890'][i % 3], () => c.rect(-0.045, -0.045, 0.09, 0.09), 0); c.restore(); } }

/* ---------- the photographer ---------- */
// o: dir (+1 faces right), shoot 0..1 (camera up to the eye), talk, face, thumbs, heart, idea, cash, shades, fly, hip, lean, walk
function photog(t, x, z, o = {}) {
  const dir = o.dir ?? 1, sh = o.shoot ?? 0, fl = flashAmt(t) * (o.flash ?? 1);
  const base = o.walk != null ? walking(o.walk, {yaw: 0.6 * dir}) : rest({yaw: (o.yaw ?? 0.55) * dir, lean: o.lean ?? 0, hip: o.hip ?? [0, 0.46]});
  const camAt = sh > 0.5;
  let hA = o.hA, hB = o.hB;
  if (!hA) hA = camAt ? [0.2 * dir, 1.08] : o.thumbs ? [0.3 * dir, 0.98] : o.heart ? [0.05, 0.72] : o.cash ? [0.3, 1.0 + Math.sin(t * 9) * 0.06] : [0.24 * dir, lerp(0.5, 1.0, sh)];
  if (!hB) hB = camAt ? [0.0, 1.0] : [lerp(-0.22, 0.0, sh) * dir, lerp(0.46, 0.95, sh)];
  const pose = {...base, hA, eA: o.eA ?? (camAt ? -1 : 1) * (dir > 0 ? 1 : -1), hB, eB: o.eB ?? 1, face: o.face ?? face('neutral', {px: dir}),
    over: (c, h, head) => {
      if (!camAt) { line(c, '#3a3a40', 0.012, () => { c.moveTo(head[0] - 0.12, head[1] - 0.22); c.lineTo(lerp(h.A[0], h.B[0], 0.5), lerp(h.A[1], h.B[1], 0.5) + 0.04); c.lineTo(head[0] + 0.12, head[1] - 0.22); }); dslr(c, lerp(h.A[0], h.B[0], 0.5), lerp(h.A[1], h.B[1], 0.5), dir, 0.85, 0); }
      else dslr(c, head[0] + dir * 0.17, head[1] - 0.03, dir, 1.0, fl);
      if (o.thumbs) { line(c, INK, 0.035, () => { c.moveTo(h.A[0], h.A[1]); c.lineTo(h.A[0], h.A[1] + 0.09); }); }
      if (o.idea) idea(c, head[0] + 0.05, head[1] + 0.55, o.idea, t);
      if (o.cash) for (let i = 0; i < 3; i++) cash(c, h.A[0] + (i - 1) * 0.05, h.A[1] + 0.06, -0.5 + i * 0.4 + Math.sin(t * 9) * 0.1, 0.8, 0.5);
      if (o.bundle) cashBundle(c, h.A[0], h.A[1] + 0.03, 0.2, 1);
      if (o.shades) shades(c, head, o.shades);
      if (o.fly) flyPhotos(c, head[0] + dir * 0.25, head[1] + 0.1, t, o.fly);
      if (o.sweat) shiver(c, head, t);
    }};
  return place('photo', x, o.y ?? 0, z, (c) => drawStick(c, CAST.photo, pose), {ppu: 420, tint: o.tint});
}
const groomBride = (t, gp, bp, o = {}) => {
  place('groom', WED.groom[0], WED.stageY, WED.groom[1], (c) => drawStick(c, CAST.groom, {...gp, over: (c, h, head) => { gp.over?.(c, h, head); garlandOn(c, head); }}), {ppu: 420, s: 1.04, tint: o.tint});
  place('bride', WED.bride[0], WED.stageY, WED.bride[1], (c) => drawStick(c, CAST.bride, {...bp, over: (c, h, head) => { bp.over?.(c, h, head); garlandOn(c, head, 0.9); }}), {ppu: 420, s: 0.98, tint: o.tint});
};
// the couple's poses while he directs them (k = which pose)
function couplePose(k, f = {}) {
  const P = [
    [rest({yaw: 0.0, hA: [0.24, 0.46], hB: [-0.24, 0.46]}), rest({yaw: 0.0, hA: [0.24, 0.46], hB: [-0.24, 0.46]})],
    [rest({yaw: -0.3, hA: [0.12, 0.8], eA: -1, hB: [-0.4, 1.12], eB: 1}), rest({yaw: 0.3, hA: [0.12, 0.8], eA: -1, hB: [-0.12, 0.8], eB: 1})],
    [rest({yaw: -0.2, hA: [0.06, 0.82], eA: -1, hB: [-0.06, 0.82], eB: 1}), rest({yaw: 0.2, hA: [0.06, 0.82], eA: -1, hB: [-0.06, 0.82], eB: 1})],
    [rest({yaw: 0.0, lean: -0.06, hA: [0.3, 1.0], eA: -1, hB: [-0.28, 0.48]}), rest({yaw: 0.5, tilt: 0.1, hA: [0.34, 0.62], eA: -1, hB: [-0.2, 0.5]})],
    [rest({yaw: -0.45, hA: [-0.15, 0.95], eA: -1, hB: [-0.3, 0.6]}), rest({yaw: 0.45, hA: [0.15, 0.95], eA: -1, hB: [0.3, 0.6]})],
  ][k % 5];
  return [{...P[0], face: f.g ?? face('calm')}, {...P[1], face: f.b ?? face('calm')}];
}
const GUESTS = ['auntyR', 'manA', 'auntyG', 'nani', 'manB', 'auntyB', 'boy', 'uncle'];
const GSEAT = [0, 1, 2, 4, 11, 13, 14, 16];
function guests(t, mood, o = {}) {
  GUESTS.forEach((g, i) => { const [x, z] = WU.chairs[GSEAT[i]], laugh = mood === 'laugh', clap = mood === 'clap';
    const hand = laugh ? [0.26, 0.55 + 0.05 * Math.sin(t * 14 + i)] : clap ? [0.06, 0.78] : [0.13, 0.4], hb = laugh ? [-0.26, 0.55 + 0.05 * Math.sin(t * 13 + i)] : clap ? [-0.06 + 0.07 * Math.abs(Math.sin(t * 12 + i)), 0.78] : [-0.13, 0.4];
    const key = laugh || clap ? null : mood + i;
    place('g' + i, x, 0.05, z, (c) => drawStick(c, CAST[g], SIT({yaw: (x > 0 ? -0.45 : 0.45), lean: laugh ? Math.sin(t * 12 + i) * 0.06 : 0, hA: hand, eA: laugh ? -1 : 1, hB: hb, eB: 1, face: laugh ? face('laugh') : mood === 'shock' ? face('shock') : face('calm', {px: x > 0 ? -1 : 1})})), {ppu: 300, s: g === 'boy' ? 0.8 : 1, key, tint: o.tint}); });
}
function director(t, x, z, pose, o = {}) { return place('director', x, o.y ?? 0, z, (c) => drawStick(c, CAST.director, {...pose, over: (c, h, head) => { pose.over?.(c, h, head); if ((o.shades ?? 1) > 0) shades(c, head, o.shades ?? 1); }}), {ppu: 420, s: 1.05, tint: o.tint}); }

/* ================= cameras ================= */
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip') => SHOTS.push({t0, set, env, keys, how});
const k = (t, p, l, f = 44) => [t, p, l, f];
const C3 = STUDIO.cam;
const STW = (t, f = 46) => k(t, [0.3, 1.5, 6.2], [0.1, 1.1, -0.8], f);                 // the studio, wide
const STM = (t, f = 46) => k(t, [0.55, 1.4, 4.4], [0.45, 1.05, -0.6], f);               // the studio, medium (him and the kid)
const PHS = (t, f = 40) => k(t, [-0.05, 1.35, 3.6], [-0.25, 1.1, 0.0], f);            // him alone in the studio
const WW = (t, f = 50) => k(t, [0.2, 2.0, 8.6], [0.0, 1.35, -1.8], f);               // the wedding, wide from the aisle
const WM = (t, f = 46) => k(t, [1.3, 1.75, 3.6], [0.7, 1.15, -1.5], f);               // him and the couple
const PW = (t, f = 46) => k(t, [1.05, 1.7, 3.4], [1.45, 1.15, -0.9], f);             // him at the stage side
const CP = (t, f = 42) => k(t, [0.3, 1.75, 1.8], [0.0, 1.4, -2.4], f);             // the couple
const DR = (t, f = 46) => k(t, [1.15, 1.7, 3.6], [1.95, 1.15, -0.65], f);               // him and the director
// 1-3: the camera on the counter, the empty slot, the flash-forward
shot(0, 'studio', 'dark', [k(0, [C3[0] + 0.55, 1.25, C3[2] + 1.1], C3, 34), k(S(2), [C3[0] + 0.35, 1.15, C3[2] + 0.7], C3, 30)], 'fade');
shot(S(2), 'studio', 'dark', [k(S(2), [C3[0] + 0.85, 1.22, C3[2] + 0.1], [C3[0], C3[1], C3[2]], 34), k(S(3), [C3[0] + 0.7, 1.18, C3[2] + 0.06], [C3[0], C3[1], C3[2]], 31)], 'cut');
shot(S(3), 'studio', 'dark', [k(S(3), [C3[0] + 0.5, 1.2, C3[2] + 0.6], C3, 30), k(CUE.lakh - 0.35, [C3[0] + 0.5, 1.2, C3[2] + 0.5], C3, 28)], 'cut');
shot(CUE.lakh - 0.35, 'studio', 'gold', [PHS(CUE.lakh - 0.35, 44), PHS(S(4), 40)], 'fade');
// 4-7: who he is; clicking with no card; where do they go?
shot(S(4), 'studio', 'studio', [STW(S(4), 48), STW(S(5), 46)]);
shot(S(5), 'studio', 'studio', [STM(S(5), 44), STM(S(6), 42)]);
shot(S(6), 'studio', 'studio', [PHS(S(6), 42), PHS(S(7), 38)]);
shot(S(7), 'studio', 'studio', [PHS(S(7), 44), k(S(8), [-0.05, 1.6, 3.8], [-0.2, 1.5, 0.0], 44)]);
// 8-15: the wedding
shot(S(8), 'wedding', 'hall', [WW(S(8), 52), WW(S(9), 46)], 'fade');
shot(S(9), 'wedding', 'hall', [WM(S(9), 46), WM(S(10), 42)]);
shot(S(10), 'wedding', 'hall', [PW(S(10), 40), PW(at(10, 0.6), 38)], 'cut'); shot(at(10, 0.6), 'wedding', 'hall', [CP(at(10, 0.6), 36), CP(S(11), 34)], 'cut');
shot(S(11), 'wedding', 'hall', [PW(S(11), 40), PW(at(11, 0.55), 38)], 'cut'); shot(at(11, 0.55), 'wedding', 'hall', [CP(at(11, 0.55), 36), CP(S(12), 34)], 'cut');
shot(S(12), 'wedding', 'hall', [WM(S(12), 42), WM(S(13), 40)], 'cut');
shot(S(13), 'wedding', 'hall', [PW(S(13), 40), PW(S(14), 36)]);
shot(S(14), 'wedding', 'hall', [WW(S(14), 48), k(S(15), [0.4, 1.8, 6.8], [0.3, 1.3, -1.6], 46)]);
shot(S(15), 'wedding', 'hall', [WM(S(15), 44), WM(CUE.dream, 40)]);
shot(CUE.dream, 'wedding', 'dream', [k(CUE.dream, [1.0, 1.7, 3.9], [1.2, 1.15, -1.2], 50), k(S(16), [1.0, 1.7, 3.6], [1.2, 1.15, -1.2], 48)], 'fade');
// 16-24: the stranger, the joke, the reveal, the money
shot(S(16), 'wedding', 'hall', [WW(S(16), 48), k(CUE.ask, [1.0, 1.6, 4.4], [1.6, 1.15, -0.6], 46), DR(S(17), 42)], 'fade');
shot(S(17), 'wedding', 'hall', [PW(S(17), 42), PW(S(18), 36)]);
shot(S(18), 'wedding', 'hall', [DR(S(18), 42), DR(S(19), 40)], 'cut');
shot(S(19), 'wedding', 'hall', [PW(S(19), 40), PW(S(20), 36)]);
shot(S(20), 'wedding', 'hall', [DR(S(20), 42), DR(S(21), 38)]);
shot(S(21), 'wedding', 'hall', [WW(S(21), 50), WW(CUE.reveal, 46)]); shot(CUE.reveal, 'wedding', 'hall', [k(CUE.reveal, [1.1, 1.7, 3.6], [2.1, 1.25, -0.6], 44), k(S(22), [1.15, 1.68, 3.3], [2.1, 1.25, -0.6], 42)], 'cut');
shot(S(22), 'wedding', 'hall', [DR(S(22), 42), DR(S(23), 38)]);
shot(S(23), 'wedding', 'hall', [DR(S(23), 40), DR(S(24), 36)]);
shot(S(24), 'studio', 'gold', [PHS(S(24), 44), PHS(DURATION, 38)], 'fade');
function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}
/* ================= light ================= */
const ENVS = {
  dark: {fog: ['#1a1418', 0.02], hemi: ['#c8b8a8', '#2a2020', 0.35], sun: ['#fff0d8', 0.4, [-0.5, 1.0, 0.9]], tint: '#ffffff', ei: 0.25, bulb: 0, spot: 14},
  studio: {fog: ['#3a3430', 0.004], hemi: ['#fff4e6', '#6a5040', 1.3], sun: ['#ffe8c8', 1.4, [-0.5, 1.0, 0.9]], tint: '#fffaf2', ei: 0.55, bulb: 3, spot: 0},
  gold: {fog: ['#3a3020', 0.004], hemi: ['#fff0c8', '#8a6040', 1.45], sun: ['#ffd890', 2.0, [-0.4, 1.0, 0.9]], tint: '#fff6e0', ei: 0.6, bulb: 4, spot: 0},
  hall: {fog: ['#4a3020', 0.006], hemi: ['#fff0d8', '#8a4a30', 1.35], sun: ['#ffe0b0', 1.7, [0.3, 1.0, 0.8]], tint: '#fff8ee', ei: 0.6, bulb: 0, spot: 0},
  dream: {fog: ['#1a1030', 0.02], hemi: ['#a88ae8', '#302050', 0.9], sun: ['#c8a0ff', 0.9, [0.3, 1.0, 0.8]], tint: '#d8c8ff', ei: 0.3, bulb: 0, spot: 0},
};
let TINT0 = '#ffffff';
function light(name, look) {
  const e = ENVS[name];
  scene.background = SKY.day; scene.environment = ENV.day; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 30);
  spot.intensity = e.spot; spot.position.set(STUDIO.cam[0] + 0.6, 2.6, STUDIO.cam[2] + 0.8); spot.target.position.set(...STUDIO.cam); spot.angle = 0.35;
  TINT = e.tint; TINT0 = e.tint; SU.bulbL.intensity = e.bulb; return e;
}

/* ================= the studio ================= */
const PX = -0.3, PZ = 0.1;      // where he stands in the studio
function studioScene(t, env) {
  const n = lineOf(t), cam = SU.cam.userData;
  const slot = n >= 2 && n <= 3 ? span(t, CUE.slot - 0.2, CUE.slot + 0.3) : 0; cam.door.rotation.y = -1.9 * slot; cam.slotGlow.material.opacity = slot * (0.5 + 0.4 * Math.sin(t * 8));
  drawScreen(cam.scr, n <= 3 && n >= 2 ? (Math.sin(t * 7) > -0.3 ? 'NO CARD' : '') : '');
  SU.cam.visible = n <= 3 || n >= 4 && n <= 7 ? n <= 3 : false;
  if (future(t)) {   // the flash-forward and the end: shades, fanning a fat stack of cash
    const end = t >= S(24), wink = end && t > CUE.wink && t < CUE.wink + 0.9;
    photog(t, PX + 0.3, PZ, {dir: -1, yaw: 0.15, cash: true, shades: wink ? 0 : 1, face: face(wink ? 'wink' : 'proud', {}), hB: [-0.24, 0.5], flash: 0});
    return;
  }
  if (n === 4) photog(t, PX, PZ, {dir: 1, yaw: 0.25, face: face('proud', {}), hA: [0.24, 0.62], hB: [-0.3, 0.62], eB: -1});
  if (n >= 5) {   // the kid on the stool; he clicks
    place('kid', 1.2, 0.5, -0.9, (c) => drawStick(c, CAST.kid, SIT({yaw: -0.4, face: face(n === 7 ? 'flat' : 'laugh', {px: -1}), hA: [0.2, 0.9 + 0.05 * Math.sin(t * 6)], eA: -1})), {ppu: 300, s: 0.78});
    const sh = n === 5 ? span(t, S(5) + 0.4, S(5) + 0.9) : n === 6 ? 1 - span(t, CUE.noCard6 - 0.4, CUE.noCard6) : 0;
    const fT = n === 6 && t > CUE.noCard6 ? face('shock', {px: -1, py: -1}) : n === 7 ? face('flat', {brow: -0.6, px: 1, py: 1, sweat: 1}) : face('calm', {px: 1});
    photog(t, PX, PZ, {dir: 1, shoot: sh, face: fT, fly: n === 7 ? CUE.fly7 : 0, hA: n === 7 ? [0.36, 1.0 + Math.sin(t * 2) * 0.02] : undefined, hB: n === 7 ? [-0.36, 1.0] : undefined, eA: n === 7 ? -1 : undefined});
  }
}

/* ================= the wedding ================= */
const PHX = 1.55, PHZ = -0.85;   // where he works, at the stage side
const DX = 2.35, DZ = -0.45;     // where the stranger stops
function weddingScene(t, env) {
  const n = lineOf(t), tint = env === 'dream' ? '#d8c8ff' : undefined, dream = env === 'dream';
  WU.flame.material.opacity = 0.8 + 0.2 * Math.sin(t * 17);
  const tal = (r) => talk(t, inT(t, r));
  // guests
  guests(t, n >= 21 && n <= 21 && t < CUE.reveal + 0.6 ? 'laugh' : n === 14 ? 'clap' : n >= 16 && n <= 18 ? 'shock' : 'calm', {tint});
  // the couple
  let cp;
  if (n === 9) cp = couplePose(Math.floor((t - S(9)) / 1.3));
  else if (n === 10) cp = couplePose(2, {g: t > at(10, 0.6) ? face('laugh', {}) : face('flat', {})});
  else if (n === 11) { cp = couplePose(2, {g: face('calm'), b: face('calm', {px: t > at(11, 0.55) ? 1 : -1})}); cp[1].yaw = t > at(11, 0.55) ? 0.7 : -0.4; }
  else if (n >= 12 && n <= 14) cp = couplePose(n === 14 ? Math.floor((t - S(14)) / 0.9) + 1 : 3, {g: face('laugh'), b: face('laugh')});
  else if (dream) { cp = [rest({yaw: 0.6, hA: [0.45, 1.0], eA: -1, hB: [-0.24, 0.6], face: face('angry', {px: 1, mouth: 'frown'}), lean: Math.sin(t * 10) * 0.04}), rest({yaw: 0.5, hA: [0.24, 0.7], eA: -1, hB: [-0.2, 0.7], face: face('angry', {px: 1})})]; }
  else if (n >= 16 && n <= 18) cp = couplePose(0, {g: face('flat', {px: 1}), b: face('flat', {px: 1})});
  else if (n === 21 && t < CUE.reveal + 0.6) cp = couplePose(0, {g: face('laugh'), b: face('laugh')});
  else cp = couplePose(0, {g: face('calm', {px: 1}), b: face('calm', {px: 1})});
  groomBride(t, cp[0], cp[1], {tint});
  if (dream) place('uncleD', PHX + 0.75, 0, PHZ + 0.4, (c) => drawStick(c, CAST.uncle, rest({yaw: -0.5, hA: [-0.3, 1.15], eA: 1, hB: [0.2, 0.6], face: face('angry', {px: -1}), over: (c, h) => stick2(c, h.A, 1.9 + Math.sin(t * 9) * 0.4)})), {ppu: 420, s: 1.02, tint});
  // the photographer
  if (n === 8) {   // walks in down the aisle, then to the stage side
    const u = clamp((t - CUE.walk8) / (LINES[7][1] - CUE.walk8 + 0.3)), x = u < 0.7 ? 0.25 : lerp(0.25, PHX, (u - 0.7) / 0.3), z = u < 0.7 ? lerp(6.0, 0.2, u / 0.7) : lerp(0.2, PHZ, (u - 0.7) / 0.3);
    photog(t, x, z, {walk: (t - CUE.walk8) * 1.4, dir: u < 0.7 ? -1 : 1, face: face('proud', {})}); return;
  }
  const ph = {dir: -1, yaw: 0.6};
  if (n === 9 || n === 14 || n === 13 || (n === 15 && !dream)) { const c0 = n === 9 ? S(9) + 0.5 : S(n) + 0.2; Object.assign(ph, {shoot: span(t, c0 - 0.3, c0), face: face(n === 13 ? 'calm' : 'proud', {px: -1})}); }
  if (n === 10) Object.assign(ph, {face: face('laugh', {px: -1, talk: tal(CUE.talk10)}), hA: [-0.32, 1.12], eA: 1, shoot: t > CUE.talk10[1] - 0.2 ? 1 : 0});
  if (n === 11) Object.assign(ph, {face: face('calm', {px: -1, talk: tal(CUE.talk11)}), hA: [-0.4, 0.9], eA: 1, shoot: t > CUE.talk11[1] - 0.2 ? 1 : 0});
  if (n === 12) Object.assign(ph, {face: face('laugh', {px: -1, talk: tal(CUE.talk12)}), thumbs: true, hA: [-0.32, 0.98], eA: 1, shoot: 0, y: bump(t, S(12) + 0.2, 0.5) * 0.12});
  if (dream) Object.assign(ph, {face: face('scared', {px: 1, sweat: 1}), sweat: true, dir: 1, lean: Math.sin(t * 30) * 0.03});
  if (n >= 16 && n <= 18) Object.assign(ph, {dir: 1, yaw: 0.5, face: n === 16 ? face('shock', {px: 1}) : face('smug', {px: 1}), lean: n === 17 ? -0.06 : 0, hA: n === 17 ? [0.3, 0.9] : undefined, eA: n === 17 ? -1 : undefined});
  if (n === 19) Object.assign(ph, {dir: 1, face: face('sneak', {px: 1}), idea: pop3(t, CUE.idea)});
  if (n === 20) Object.assign(ph, {dir: 1, face: face('laugh', {px: 1, talk: tal(CUE.talk20)}), heart: t > at(20, 0.5), hA: t > at(20, 0.5) ? [0.04, 0.74] : [0.32, 1.0], eA: -1});
  if (n === 21) Object.assign(ph, {dir: 1, face: t < CUE.reveal + 0.6 ? face('laugh', {}) : face('shock', {px: 1})});
  if (n === 22) Object.assign(ph, {dir: 1, face: face('shock', {px: 1, eye: 'wide'})});
  if (n === 23) { const g = span(t, CUE.give - 0.2, CUE.give + 0.3); Object.assign(ph, {dir: 1, face: face(g > 0.5 ? 'laugh' : 'shock', {px: 1}), bundle: g > 0.5, hA: g > 0.5 ? [0.3, 0.95] : [0.32, 0.7], eA: -1, y: g > 0.5 ? bump(t, CUE.give + 0.3, 0.5) * 0.15 : 0}); }
  photog(t, PHX, PHZ, {...ph, tint});
  // the stranger: walks in, asks, laughs, takes off the shades, offers the job and the money
  if (n >= 16) {
    const u = n === 16 ? clamp((t - CUE.enter) / (CUE.ask - CUE.enter)) : 1, dx = u < 0.6 ? 0.0 : lerp(0.0, DX, (u - 0.6) / 0.4), dz = u < 0.6 ? lerp(6.5, 0.4, u / 0.6) : lerp(0.4, DZ, (u - 0.6) / 0.4);
    const off = n === 21 ? span(t, CUE.reveal, CUE.reveal + 0.5) : n > 21 ? 1 : 0, give = n === 23 ? span(t, CUE.give - 0.3, CUE.give + 0.2) : 0;
    let pose;
    if (u < 1) pose = walking((t - CUE.enter) * 1.3, {yaw: u < 0.6 ? 0 : -0.7, face: face('flat', {px: -1})});
    else if (n <= 18) pose = rest({yaw: -0.5, hA: [-0.36, 0.95], eA: 1, hB: [0.22, 0.46], face: face(n === 18 ? 'smug' : 'flat', {px: -1, brow: 0.5})});
    else if (n <= 20) pose = rest({yaw: -0.5, hA: [0.16, 0.8], eA: -1, hB: [-0.16, 0.8], face: face(n === 20 ? 'shock' : 'flat', {px: -1})});
    else if (n === 21) pose = rest({yaw: -0.4, lean: t < CUE.reveal ? Math.sin(t * 12) * 0.05 : 0, hA: off > 0 && off < 1 ? [0.06, 1.2] : [0.3, 0.6], eA: -1, hB: [-0.3, 0.6], face: face(t < CUE.reveal ? 'laugh' : 'smug', {px: -1})});
    else if (n === 22) pose = rest({yaw: -0.5, hA: [-0.42, 1.05], eA: 1, hB: [0.2, 0.5], face: face('proud', {px: -1, talk: tal(CUE.talk22)})});
    else pose = rest({yaw: -0.5, hA: [lerp(-0.2, -0.45, give), lerp(0.7, 0.85, give)], eA: 1, hB: [0.2, 0.5], face: face('laugh', {px: -1}), over: (c, h) => { if (give < 0.95) cashBundle(c, h.A[0], h.A[1] + 0.03, -0.2, 1); }});
    director(t, dx, u < 0.6 ? dz : dz, pose, {shades: 1 - off, tint});
  }
}

/* ================= 2D overlays: headers, badges, captions (Baloo Tammudu 2) ================= */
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
const HEADERS = [[1, ['మెమరీ కార్డు లేని కెమెరా?! ', {i: 'camera'}]], [4, ['మనోడు ఒక ఫోటోగ్రాఫర్ ', {i: 'camera'}]], [8, ['పెళ్లి ఫోటోగ్రఫీ!']], [13, ['ఫోటోలు సేవ్ అవుతున్నాయా?']], [16, ['"ఫోటోలు చూపించండి!"']], [19, ['మనోడి తెలివి ', {i: 'bulb'}]], [21, ['అసలు ట్విస్ట్!']], [24, ['మెమరీ కార్డు లేదు... కానీ ', {i: 'cash'}]]];

function header(t) {
  let h = HEADERS[0]; for (const x of HEADERS) if (t >= S(x[0])) h = x;
  const t0 = S(h[0]) + 0.15, sz = fitSize(h[1], 62, W * 0.8);
  row(h[1], CXs, H * 0.125, sz, {scale: pop(t, t0), bg: 'rgba(14,12,28,.82)', edge: '#ffd23a'});
}
const project = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function burst(t, t0, txt, x, y, col = '#e8342c', size = 120) {   // a comic sound word on a yellow star
  const u = pop(t, t0, 0.2) * (1 - span(t, t0 + 0.5, t0 + 0.7)); if (u <= 0.01) return;
  o2.save(); o2.translate(x, y); o2.scale(u, u); o2.rotate(-0.12);
  o2.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? size * 0.85 : size * 1.4; o2.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.75); } o2.closePath(); o2.fillStyle = '#ffd23a'; o2.fill(); o2.lineWidth = 9; o2.strokeStyle = '#17101a'; o2.stroke();
  o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.lineWidth = size * 0.16; o2.strokeText(txt, 0, 8); o2.fillStyle = col; o2.fillText(txt, 0, 8); o2.restore();
}
// the back of the DSLR, big, with NO CARD blinking and the empty slot (an inset over the picture)
function camBack(t, t0, txt = 'NO CARD', t1 = 1e9) {
  const u = pop(t, t0, 0.3) * (1 - span(t, t1, t1 + 0.25)); if (u <= 0.01) return; const x = CXs, y = H * 0.33;
  o2.save(); o2.translate(x, y); o2.scale(u, u); o2.rotate(-0.04);
  o2.shadowColor = 'rgba(0,0,0,.45)'; o2.shadowBlur = 30; rrect(-300, -170, 600, 340, 60); o2.fillStyle = '#22222a'; o2.fill(); o2.shadowBlur = 0; o2.lineWidth = 9; o2.strokeStyle = '#0c0c10'; o2.stroke();
  rrect(-120, -215, 200, 60, 16); o2.fillStyle = '#22222a'; o2.fill(); o2.stroke();
  rrect(-240, -120, 320, 220, 20); o2.fillStyle = '#0a0c12'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#3a3a44'; o2.stroke();
  if (Math.sin(t * 7) > -0.3) { o2.font = font(fitSize([txt], 78, 300)); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillStyle = '#ff3a2a'; o2.fillText(txt, -80, -6); }
  for (const [bx, by] of [[170, -90], [170, -10], [170, 70]]) { o2.beginPath(); o2.arc(bx, by, 22, 0, TAU); o2.fillStyle = '#3a3a44'; o2.fill(); }
  // the open card door on the right with an empty slot and a red cross
  rrect(255, -60, 70, 120, 10); o2.fillStyle = '#050507'; o2.fill(); o2.strokeStyle = '#e8342c'; o2.lineWidth = 12; o2.beginPath(); o2.moveTo(268, -40); o2.lineTo(312, 40); o2.moveTo(312, -40); o2.lineTo(268, 40); o2.stroke();
  o2.restore();
}
function overlays(t) {
  const n = lineOf(t);
  header(t);
  if (n === 2 && t > CUE.slot + 0.2) row(['Memory Card: ', {i: 'no'}], CXs, H * 0.21, 56, {scale: pop(t, CUE.slot + 0.2), bg: 'rgba(200,30,30,.94)', edge: '#ffffff'});
  if (n === 3 && t > CUE.lakh) { row(['₹1,00,000 ', {i: 'cash'}], CXs, H * 0.21, 72, {scale: pop(t, CUE.lakh), bg: 'rgba(30,150,70,.94)', edge: '#ffd23a'}); row(['ఎలా?! ', {i: 'question'}], CXs, H * 0.295, 50, {scale: pop(t, CUE.lakh + 0.6), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'}); }
  if (n === 5 && t > CUE.click5[0]) row(['Click! Click! ', {i: 'camera'}], CXs, H * 0.21, 50, {scale: pop(t, CUE.click5[0]), bg: 'rgba(14,12,28,.85)', edge: '#ffd23a'});
  if (n === 6) camBack(t, CUE.noCard6 - 0.2);
  if (n === 7 && t > at(7, 0.45)) row(['Photos Saved In: ', {i: 'question'}, {i: 'question'}], CXs, H * 0.21, 50, {scale: pop(t, at(7, 0.45)), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'});
  if (n === 10) bubble(t, 'అన్నా... కొంచెం నవ్వండి!', CUE.talk10[0], H * 0.25, {tail: 1, until: at(10, 0.6)});
  if (n === 11) bubble(t, 'మేడమ్... కొంచెం\nఇటు చూడండి!', CUE.talk11[0], H * 0.29, {tail: 1, until: at(11, 0.55)});
  if (n === 12) bubble(t, 'సూపర్! అదిరిపోయింది!', CUE.talk12[0], H * 0.25, {tail: 1});
  if (n === 13 || n === 14) { const c = 120 + lastClick(t) * 23; row([{i: 'camera'}, ` Clicked: ${c}`], CXs, H * 0.21, 48, {scale: pop(t, CUE.counter), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'}); row([{i: 'card'}, ' Saved: 0'], CXs, H * 0.285, 48, {scale: pop(t, CUE.counter + 0.6), bg: 'rgba(200,30,30,.94)', edge: '#ffffff'}); }
  if (n === 13 && t > at(13, 0.55)) camBack(t, at(13, 0.55));
  if (n === 14 && t > at(14, 0.55)) meter(t, 'Couple Happiness', at(14, 0.55), 1.0, 1);
  if (n === 15 && t > CUE.dream) { o2.save(); o2.fillStyle = 'rgba(60,30,120,.18)'; o2.fillRect(0, 0, W, H); o2.restore(); row(['ఊహించుకోండి... ', {i: 'warn'}], CXs, H * 0.21, 52, {scale: pop(t, CUE.dream + 0.2), bg: 'rgba(90,40,160,.94)', edge: '#ffffff'}); }
  if (n === 17 && t > CUE.stand) row(['భయం: 0% ', {i: 'ok'}], CXs, H * 0.21, 54, {scale: pop(t, CUE.stand), bg: 'rgba(30,150,70,.94)', edge: '#ffffff'});
  if (n === 18) camBack(t, CUE.noCard18 - 0.4, 'PHOTOS: 0');
  if (n === 20) bubble(t, 'ఫోటోలు కెమెరాలో కాదు...\nమీ గుండెల్లో సేవ్ అవుతాయి!', CUE.talk20[0] + 0.1, H * 0.29, {tail: 1});
  if (n === 21 && t < CUE.reveal + 0.3) { burst(t, CUE.laugh + 0.2, 'హ్హ హ్హ హ్హ!', CXs - 100, H * 0.3, '#e8342c', 84); burst(t, CUE.laugh + 0.9, 'హ్హ హ్హ!', CXs + 120, H * 0.4, '#e8342c', 84); burst(t, CUE.laugh + 1.6, 'హ్హ హ్హ హ్హ!', CXs - 60, H * 0.34, '#e8342c', 84); }
  if (n === 21 && t > CUE.reveal + 0.4) { window.__stampY = 0.3; stamp(t, CUE.reveal + 0.4, ['FILM', 'DIRECTOR'], '#c8201c', 'clap'); }
  if (n === 22) bubble(t, 'నా సినిమాకి పోజ్\nడైరెక్టర్‌గా రా!', CUE.talk22[0] + 0.2, H * 0.29, {tail: 1});
  if (n === 23 && t > CUE.give) row(['Advance: ₹1,00,000 ', {i: 'cash'}], CXs, H * 0.21, 52, {scale: pop(t, CUE.give), bg: 'rgba(30,150,70,.94)', edge: '#ffd23a'});
  if (n === 24) { row([{i: 'card'}, ' Memory: 0 GB'], CXs, H * 0.21, 48, {scale: pop(t, S(24) + 0.6), bg: 'rgba(200,30,30,.94)', edge: '#ffffff'}); row([{i: 'cash'}, ' Bank: ₹1,00,000'], CXs, H * 0.285, 48, {scale: pop(t, at(24, 0.45)), bg: 'rgba(30,150,70,.94)', edge: '#ffd23a'}); }
  const fl = flashAmt(t); if (fl > 0.02) { o2.fillStyle = `rgba(255,255,250,${fl * 0.45})`; o2.fillRect(0, 0, W, H); }
  captions(t);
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
  o2.font = font(58); const w = o2.measureText('SUBSCRIBE to Nandutalks!').width + 170;
  o2.shadowColor = 'rgba(0,0,0,.4)'; o2.shadowBlur = 20; rrect(-w / 2, -62, w, 124, 62); o2.fillStyle = '#e8201c'; o2.fill(); o2.shadowBlur = 0; o2.lineWidth = 6; o2.strokeStyle = '#ffffff'; o2.stroke();
  o2.fillStyle = '#ffffff'; o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillText('SUBSCRIBE to Nandutalks!', -w / 2 + 120, 4); icon('bell', -w / 2 + 64, 0, 70); o2.restore();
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
// thumbnail text (THUMB=1 node render.mjs frames <t> 1): the hook only, never who pays whom
// thumbnail text (THUMB=1 node render.mjs frames <t> 1): the hook only, never the twist
function thumbText() {
  const big = (txt, y, size, fill) => { o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; const sc = Math.min(1, W * 0.86 / o2.measureText(txt).width); o2.save(); o2.translate(CXs, y); o2.scale(sc, sc); o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = '#120c1c'; o2.strokeText(txt, 0, 0); o2.fillStyle = fill; o2.fillText(txt, 0, 0); o2.restore(); };
  big('మెమరీ కార్డు లేదు!', H * 0.11, 130, '#ffffff'); big('అయినా ₹1 లక్ష?!', H * 0.2, 150, '#ffd23a'); big('NO CARD Photographer', H * 0.87, 100, '#ff5a46');
}

/* ================= one frame ================= */
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(10,8,24,0)'); vig.addColorStop(1, 'rgba(10,8,24,.32)');
const WHIP = 0.22;
function frame(t) {
  window.__t = t;
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  const sh = SHOTS[i];
  const c = camAt(sh, t);
  let swing = 0, blur = 0, white = 0;
  const nxt = SHOTS[i + 1];
  if (nxt && nxt.how !== 'cut' && t > nxt.t0 - WHIP) { const u = (t - (nxt.t0 - WHIP)) / WHIP; if (nxt.how === 'whip') { swing = u * u * 0.5; blur = u * u; } else white = ease(u); }
  if (i > 0 && sh.how !== 'cut' && t < sh.t0 + WHIP) { const u = 1 - (t - sh.t0) / WHIP; if (sh.how === 'whip') { swing = -u * u * 0.5; blur = u * u; } else white = ease(u); }
  const set = SETS[sh.set]; setX = set.x;
  for (const s of Object.values(SETS)) s.g.visible = s === set;
  for (const a of Object.values(actors)) a.root.visible = false;
  SHAKE = 0;
  const p = c.p.clone().add(V([setX, 0, 0])), l = c.l.clone().add(V([setX, 0, 0]));
  camera.position.copy(p); const dir = l.clone().sub(p); dir.applyAxisAngle(V([0, 1, 0]), -swing); camera.lookAt(p.clone().add(dir)); camera.fov = c.f; camera.updateProjectionMatrix();
  if (window.VIEW) { const v = window.VIEW; camera.position.set(setX + v[0], v[1], v[2]); camera.lookAt(setX + v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); }
  camera.projectionMatrix.elements[8] -= 0.11; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  light(sh.env, l);
  if (sh.set === 'studio') studioScene(t, sh.env); else weddingScene(t, sh.env);
  { const fl = flashAmt(t), pa = actors.photo; flashL.intensity = pa?.root.visible ? fl * 25 : 0; if (pa) flashL.position.set(pa.root.position.x, 1.3, pa.root.position.z + 0.3); }
  if (SHAKE > 0) { camera.position.x += Math.sin(t * 90) * SHAKE; camera.position.y += Math.cos(t * 77) * SHAKE; }
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 16; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  if (white > 0) { o2.fillStyle = `rgba(255,255,255,${white})`; o2.fillRect(0, 0, w, h); }
  o2.setTransform(SCALE, 0, 0, SCALE, 0, 0); if (window.THUMB) thumbText(); else overlays(t); o2.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 0.35) { o2.fillStyle = `rgba(8,6,16,${1 - t / 0.35})`; o2.fillRect(0, 0, w, h); }
  if (t > DURATION - 0.6) { o2.fillStyle = `rgba(8,6,16,${span(t, DURATION - 0.6, DURATION - 0.05)})`; o2.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.93);
}
window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.SHOTS = SHOTS;
window.DBG = () => Object.entries(actors).filter(([, a]) => a.root.visible).map(([k, a]) => k + '@' + a.root.position.x.toFixed(1) + ',' + a.root.position.z.toFixed(1)).join(' ');
renderer.domElement.style.display = 'none';
fontReady.then(() => { redrawLabels(); window.done = true; });
