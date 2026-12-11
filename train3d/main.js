// "Suresh's Sankranti train-ticket tricks". Story, acting, camera and the Telugu overlays.
// Everything depends only on the time, so any frame can be rendered alone.
import {THREE, scene, SKY, SETS, PF, hemi, sun, spot, rr, fontReady, redrawLabels} from './world.js';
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
  tt: {hat: 'cap', capC: '#1c1c24', brimC: '#0c0c10', hair: '#1c1418', top: 'coat', c1: '#1c1c24', c2: '#c8201c', stache: '#1c1418'},
  friend: {hair: '#1c1418', top: 'shirt', c1: '#e8742c', c2: '#ffffff', check: 'rgba(0,0,0,.18)'},
  conductor: {hat: 'cap', capC: '#b8a070', brimC: '#6a5a38', hair: '#2a1c18', top: 'uniform', c1: '#b8a070', c2: '#6a5a38', stache: '#2a1c18'},
  coolie: {hat: 'cap', capC: '#c8342c', brimC: '#7a1c1c', hair: '#2a1c18', top: 'shirt', c1: '#c8342c', c2: '#ffd23a'},
});
const lineOf = (t) => { for (let n = LINES.length; n >= 1; n--) if (t >= S(n)) return n; return 1; };
const inT = (t, r) => t > r[0] && t < r[1];
const bump = (t, tc, w = 0.32) => { const u = (t - tc) / w; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
const pop3 = (t, t0) => t < t0 ? 0 : 1 + 0.3 * Math.exp(-(t - t0) * 6) * Math.sin((t - t0) * 20);
const dot = (c, x, y, r, fill = INK) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };

/* ---------- props drawn on the cards ---------- */
function eticket(c, x, y, a = 0, cancelled = 0) {   // a phone with a glowing yellow e-ticket (red cross when cancelled)
  c.save(); c.translate(x, y); c.rotate(a);
  const g = c.createRadialGradient(0, 0, 0.03, 0, 0, 0.3); g.addColorStop(0, 'rgba(255,230,90,.65)'); g.addColorStop(1, 'rgba(255,230,90,0)'); c.fillStyle = g; c.fillRect(-0.3, -0.3, 0.6, 0.6);
  shape(c, '#1c1c24', () => c.roundRect(-0.075, -0.13, 0.15, 0.26, 0.02), 0.012); shape(c, cancelled ? '#ffd8d0' : '#ffe86a', () => c.rect(-0.063, -0.11, 0.126, 0.22), 0.004);
  line(c, '#3a3a44', 0.008, () => { for (let i = 0; i < 4; i++) { c.moveTo(-0.045, 0.07 - i * 0.045); c.lineTo(0.045, 0.07 - i * 0.045); } });
  if (cancelled) line(c, '#e8201c', 0.022, () => { c.moveTo(-0.05, -0.08); c.lineTo(0.05, 0.08); c.moveTo(0.05, -0.08); c.lineTo(-0.05, 0.08); });
  c.restore();
}
function whistle(c, x, y, t, on) {
  c.save(); c.translate(x, y); shape(c, '#c8201c', () => c.ellipse(0, 0, 0.045, 0.03, 0, 0, TAU), 0.01); shape(c, '#c8201c', () => c.rect(-0.07, -0.015, 0.06, 0.03), 0.008);
  if (on) for (let i = 0; i < 3; i++) { const u = (t * 6 + i / 3) % 1; line(c, `rgba(255,255,255,${1 - u})`, 0.016, () => { c.arc(0.02, 0.01, 0.08 + u * 0.28, -0.6, 0.6); }); }
  c.restore();
}
function paper(c, x, y, a, col = '#fff4d0') { c.save(); c.translate(x, y); c.rotate(a); shape(c, col, () => c.rect(-0.07, -0.09, 0.14, 0.18), 0.01); line(c, '#9a968c', 0.008, () => { for (let i = 0; i < 4; i++) { c.moveTo(-0.045, 0.05 - i * 0.04); c.lineTo(0.045, 0.05 - i * 0.04); } }); c.restore(); }
function ticket35(c, x, y, a = 0, s = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); shape(c, '#fff4d0', () => c.roundRect(-0.14, -0.08, 0.28, 0.16, 0.012), 0.012); c.scale(1, -1); c.fillStyle = '#c8201c'; c.font = '700 0.085px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹3,500', 0, 0.004); c.restore(); }
function peanutBag(c, x, y) { c.save(); c.translate(x, y); shape(c, '#e8b860', () => { c.moveTo(-0.07, -0.09); c.lineTo(0.07, -0.09); c.lineTo(0.05, 0.1); c.lineTo(-0.05, 0.1); }, 0.01); shape(c, '#c8342c', () => c.rect(-0.04, -0.03, 0.08, 0.05), 0.006); c.restore(); }
function nut(c, x, y) { c.save(); c.translate(x, y); shape(c, '#d8a860', () => c.ellipse(0, 0, 0.024, 0.017, 0.5, 0, TAU), 0.007); c.restore(); }
function stripe(c, x, y, w, col) { c.fillStyle = col; c.fillRect(x - w / 2, y, w, 0.03); }

/* ---------- actors ---------- */
const who = (key, name, t, x, z, pose, o = {}) => person(key, x, o.y ?? 0, z, pose, {name, ppu: o.ppu ?? 420, s: o.s ?? 1, tint: o.tint, key: o.key});
const suresh = (t, x, z, pose, o = {}) => who('suresh', 'suresh', t, x, z, pose, o);
const CROWD = [['auntyR', -3.8, 3.1, 0.35], ['manA', 3.9, 2.9, -0.3], ['boy', -6.2, 2.5, 0.4], ['manB', 6.4, 3.8, -0.4], ['girl', -1.4, 4.6, 0.2], ['coolie', 5.4, 1.5, -0.55], ['nani', -7.6, 3.6, 0.3]];
function crowd(t) { CROWD.forEach(([k, x, z, yaw], i) => who(k, 'c' + i, t, x, z, rest({yaw, lean: 0, face: face('calm', {px: yaw > 0 ? 1 : -1}), hA: [0.14, 0.42], hB: [-0.14, 0.42]}), {ppu: 300, s: 0.92, key: 'c' + i})); }

/* ================= cameras ================= */
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip', keys2) => SHOTS.push({t0, set, env, keys, how, keys2});
const k = (t, p, l, f = 44) => [t, p, l, f];
// the platform
const PW = (t, f = 48) => k(t, [0.2, 1.7, 7.4], [0.7, 1.45, -1.0], f);                   // wide
const PM = (t, f = 50) => k(t, [0.6, 1.7, 6.8], [0.6, 1.3, -0.4], f);                 // Suresh and the TT
const PT = (t, f = 48) => k(t, [1.1, 1.7, 6.2], [1.1, 1.3, -1.0], f);                  // the TT in the doorway
const PS = (t, f = 42) => k(t, [-0.3, 1.5, 4.6], [0.2, 1.1, 0.8], f);                    // Suresh alone
// the booking-app world: (x of the zone, zoom)
const IW = (t, x, f = 54) => k(t, [x, 1.9, 5.6], [x, 2.0, -1.0], f + 6);
const IM = (t, x, f = 44) => k(t, [x + 0.3, 1.8, 4.6], [x + 0.3, 1.95, -1.2], f + 4);
const IS = (t, x, f = 40) => k(t, [x - 0.2, 1.4, 2.7], [x + 0.3, 1.25, -1.0], f);
// 1-3: the TT throws him off
shot(0, 'platform', 'platform', [PW(0, 50), PM(CUE.whistle - 0.2, 44)], 'fade');
shot(S(2), 'platform', 'platform', [PT(S(2), 42), PT(at(2, 0.55), 38)], 'cut');
shot(at(2, 0.55), 'platform', 'platform', [PM(at(2, 0.55), 44), PM(S(3), 42)], 'cut');
shot(S(3), 'platform', 'platform', [PT(S(3), 40), PT(CUE.kick - 0.15, 38)], 'cut');
shot(CUE.kick - 0.15, 'platform', 'platform', [PW(CUE.kick - 0.15, 46), PW(S(4), 52)], 'cut');
// 4-5: the rush problem; the bulb
shot(S(4), 'info', 'info', [IW(S(4), 0, 54), IW(S(5), 0, 50)], 'whip');
shot(S(5), 'info', 'info', [IS(S(5), 0, 40), IS(CUE.bulb + 1.5, 0, 36)], 'cut');
// 6-8: trick 1 (specials + Charlapalli)
shot(S(6), 'info', 'info', [IW(S(6), 5.75, 50), IW(CUE.card + 1, 5.75, 46)], 'whip');
shot(CUE.card + 1, 'info', 'info', [IM(CUE.card + 1, 5.7, 44), IM(S(7), 5.7, 42)], 'cut');
shot(S(7), 'info', 'info', [IW(S(7), 5.75, 46), IW(S(8), 5.75, 44)], 'cut');
shot(S(8), 'info', 'info', [IW(S(8), 9.95, 50), IM(CUE.charl, 9.9, 44)], 'whip');
// 9-11: trick 2 (Aadhaar Tatkal + Vikalp)
shot(S(9), 'info', 'info', [IW(S(9), 13.75, 50), IM(S(10), 13.7, 44)], 'whip');
shot(S(10), 'info', 'info', [IM(S(10), 13.7, 50), IM(S(11), 13.7, 50)], 'cut');
shot(S(11), 'info', 'info', [IM(S(11), 13.7, 50), IS(S(12), 13.75, 48)], 'cut');
// 12-13: trick 3 (the first chart)
shot(S(12), 'info', 'info', [IW(S(12), 18.35, 50), IM(CUE.chartStamp, 18.3, 44)], 'whip');
shot(S(13), 'info', 'info', [IS(S(13), 17.6, 40), IS(S(14), 17.6, 36)], 'cut');
// 14-15: the split-screen payoff
shot(S(14), 'split', 'train', [k(S(14), [0.3, 1.5, 3.3], [0.1, 1.3, -1.0], 50), k(S(15), [0.3, 1.5, 2.9], [0.1, 1.3, -1.0], 44)], 'fade',
  [k(S(14), [0.0, 1.5, 3.8], [0.0, 1.3, -0.8], 52), k(S(15), [0.0, 1.4, 3.0], [0.0, 1.3, -0.5], 44), k(DURATION, [0.0, 1.4, 2.7], [0.0, 1.3, -0.5], 40)]);

function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}
/* ================= light ================= */
const ENVS = {
  platform: {fog: ['#cfd8e4', 0.006], hemi: ['#ffffff', '#8a8a80', 1.25], sun: ['#fff4e0', 1.9, [-0.4, 1.0, 0.9]], tint: '#fffaf0', ei: 0.6},
  info: {fog: ['#2a2a7a', 0.003], hemi: ['#e0e0ff', '#5a5aaa', 1.6], sun: ['#f0e8ff', 1.0, [0.0, 1.0, 1.0]], tint: '#f6f2ff', ei: 0.5},
  train: {fog: ['#e8e0d0', 0.002], hemi: ['#fff8ec', '#8a7a60', 1.6], sun: ['#fff0d0', 1.1, [-0.3, 1.0, 0.8]], tint: '#fffaf0', ei: 0.5},
  bus: {fog: ['#d8d0c0', 0.003], hemi: ['#fff4e0', '#6a5a50', 1.45], sun: ['#ffe8c8', 1.0, [-0.2, 1.0, 0.9]], tint: '#fff6ea', ei: 0.5},
};
function light(name, look) {
  const e = ENVS[name];
  scene.background = SKY.day; scene.environment = ENV.day; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 30);
  spot.intensity = 0; TINT = e.tint; return e;
}

/* ================= the platform (lines 1-3) ================= */
const TTX = PF.doorX + 0.15, TTZ = -1.15;      // the TT stands in the coach doorway
function platformScene(t, env) {
  const n = lineOf(t), tal = (r) => talk(t, inT(t, r));
  crowd(t);
  const kick = span(t, CUE.kick, CUE.kick + 0.75), kicking = n === 3 && t > CUE.kick - 0.25 && t < CUE.kick + 0.25;
  // the TT: arms crossed, then the whistle, then he lectures and points, then the kick
  let tp;
  const blow = n === 1 && t > CUE.whistle && t < CUE.whistle + 1.0;
  if (n === 1) tp = rest({yaw: -0.4, hA: blow ? [-0.12, 0.98] : [-0.2, 0.62], eA: 1, hB: [0.2, 0.62], eB: 1, face: blow ? face('angry', {px: -1}) : face('flat', {px: -1, brow: 0.6}),
    over: (c, h, head) => { if (blow) whistle(c, head[0] - 0.13, head[1] - 0.2, t, true); else whistle(c, h.A[0], h.A[1], t, false); }});
  else if (n === 2) tp = rest({yaw: -0.45, hA: [-0.4, 0.92], eA: 1, hB: [0.2, 0.55], face: face('shout', {px: -1, brow: 0.7, talk: tal(CUE.talk2a) || tal(CUE.talk2b)}), lean: 0.03 * Math.sin(t * 7)});
  else tp = rest({yaw: -0.45, hA: [-0.45, 1.0], eA: 1, hB: [0.2, 0.55], fA: kicking ? [-0.5, 0.3] : [0.0, 0.02], face: face(kick > 0 ? 'smug' : 'shout', {px: -1, brow: 0.7, talk: kick > 0 ? 0 : tal(CUE.talk3)}), lean: kicking ? 0.12 : 0});
  who('tt', 'tt', t, TTX, TTZ, tp, {s: 1.04});
  // Suresh: walks up with the glowing e-ticket, gets stopped, thrown back
  const lim = CUE.whistle - 0.5;
  if (n === 1 && t < lim) {
    const u = clamp((t - 0.45) / (lim - 0.45)), x = lerp(-3.4, 0.35, ease(u));
    suresh(t, x, 1.0, walking((x + 3.4) * 1.6, {yaw: 0.75, face: face('proud', {px: 1}), hA: [0.28, 0.96], over: (c, h) => eticket(c, h.A[0] + 0.02, h.A[1] + 0.08, 0.1, 0)}));
  } else if (n <= 2 || (n === 3 && t < CUE.kick)) {
    const sh = n === 1 ? bump(t, CUE.whistle, 0.4) * 0.12 : 0, can = n === 1 ? (t > CUE.stamp ? 1 : 0) : 1;
    suresh(t, 0.35, 1.0, rest({yaw: 0.45, hA: [0.3, 0.86], eA: 1, hB: [-0.2, 0.46], lean: n === 3 ? -0.05 : 0, face: n === 1 ? face(t > CUE.whistle ? 'shock' : 'proud', {px: 1}) : n === 2 ? face('scared', {px: 1}) : face('scared', {px: 1, eye: 'wide'}),
      over: (c, h) => eticket(c, h.A[0] + 0.03, h.A[1] + 0.08, 0.1, can)}), {y: sh});
  } else {
    const x = lerp(0.35, -2.1, ease(kick)), y = Math.sin(clamp(kick) * Math.PI) * 0.8, lan = kick >= 1;
    suresh(t, x, 1.0 + 0.6 * kick, rest({yaw: 0.3, hA: lan ? [0.3, 0.5] : [0.34, 1.15], eA: 1, hB: lan ? [-0.3, 0.5] : [-0.34, 1.15], eB: 1, lean: lan ? 0.05 : -0.1, face: lan ? face('sad', {px: -1}) : face('shock', {px: 1}),
      over: (c, h) => { if (lan) eticket(c, h.A[0] + 0.02, h.A[1] + 0.07, 0.1, 1); }}), {y});
  }
}

/* ================= the booking-app world (lines 4-13) ================= */
const pan = (S, fn) => { const {c, g, t} = S; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); fn(g, c.width, c.height); t.needsUpdate = true; };
function drawPanels(t) {
  const P = SETS.info.g.userData.pan;
  pan(P.regret.S, (g, w, h) => panRegret(g, w, h, t)); pan(P.bus.S, (g, w, h) => panBus(g, w, h, t)); pan(P.map.S, (g, w, h) => panMap(g, w, h, t));
  pan(P.search.S, (g, w, h) => panSearch(g, w, h, t)); pan(P.phone.S, (g, w, h) => panPhone(g, w, h, t)); pan(P.chart.S, (g, w, h) => panChart(g, w, h, t));
}
const F = (g, s) => { g.font = `700 ${s}px BT2, sans-serif`; };
const rr2 = (g, x, y, w, h, r, fill, stroke, lw = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
const txt = (g, s, x, y, size, col = '#fff', al = 'center') => { F(g, size); g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
const crossX = (g, x, y, r, col = '#e8342c', lw = 14) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); };
const tickMk = (g, x, y, r, col = '#2fc05a', lw = 16) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * 0.3, y + r * 0.7); g.lineTo(x + r, y - r * 0.7); g.stroke(); };
const dot2 = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
function panRegret(g, w, h, t) {
  g.fillStyle = '#0f2a5a'; g.fillRect(0, 0, w, h); rr2(g, 0, 0, w, 110, 0, '#1a4aa0'); txt(g, 'IRCTC', 40, 56, 64, '#fff', 'left'); txt(g, 'Regular Trains = FULL', w / 2, 150, 40, '#ffd23a');
  const rows = [['HYD → VSKP', 'WL/200'], ['HYD → KKD', 'WL/187'], ['SC → TPTY', 'WL/164'], ['HYD → VJA', 'WL/142'], ['SC → NRSP', 'WL/121']];
  rows.forEach(([a, b], i) => { const y = 200 + i * 98, lit = t > CUE.regret + i * 0.28; rr2(g, 24, y, w - 48, 82, 16, lit ? '#6a1020' : '#1c3a7a', lit ? '#ff5a46' : '#3a5aa0', 4); txt(g, a, 44, y + 41, 36, '#fff', 'left'); txt(g, b, w - 190, y + 41, 38, lit ? '#ff7a66' : '#a8c8ff'); if (lit) { rr2(g, w - 120, y + 16, 90, 50, 12, '#e8201c'); txt(g, 'FULL', w - 75, y + 42, 28, '#fff'); } });
  if (t > CUE.regret + 1.5) { const u = clamp((t - CUE.regret - 1.5) / 0.2); g.save(); g.translate(w / 2, h * 0.62); g.rotate(-0.25); g.scale(1 + (1 - u) * 1.4, 1 + (1 - u) * 1.4); g.globalAlpha = u; rr2(g, -190, -64, 380, 128, 18, 'rgba(14,12,28,.55)', '#ff3a2a', 12); txt(g, 'REGRET', 0, 6, 100, '#ff3a2a'); g.restore(); }
}
function panBus(g, w, h, t) {
  g.fillStyle = '#3a1a08'; g.fillRect(0, 0, w, h); rr2(g, 0, 0, w, 110, 0, '#e8742c'); txt(g, 'PRIVATE BUS', 40, 56, 60, '#fff', 'left'); txt(g, 'Sky-High Fares', w / 2, 150, 42, '#ffd23a');
  rr2(g, 40, 200, w - 80, 240, 24, '#fff4d0', '#e8742c', 8); txt(g, 'HYD → VIZAG', w / 2, 262, 42, '#3a1a08'); txt(g, '₹3,500', w / 2, 350, 110, '#c8201c');
  const wy = 560; rr2(g, 90, wy, w - 180, 150, 28, '#8a5a34', '#3a1a08', 8); rr2(g, w - 220, wy + 40, 100, 70, 14, '#6a3a1e', '#3a1a08', 5); dot2(g, w - 170, wy + 75, 9, '#ffd23a');
  const sad = clamp((t - CUE.drain) / 0.4); for (const sx of [-1, 1]) { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2 - 20 + sx * 60, wy + 50, 18, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); if (sad > 0) { g.fillStyle = '#6ac8ff'; g.beginPath(); g.ellipse(w / 2 - 20 + sx * 60, wy + 80 + ((t * 3) % 1) * 30, 8, 14, 0, 0, TAU); g.fill(); } }
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2 - 20, wy + 125, 30, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  if (t > CUE.drain) for (let i = 0; i < 6; i++) { const u = ((t - CUE.drain) * 0.7 + i / 6) % 1, x = w / 2 + (i - 2.5) * 40 + Math.sin(u * 6 + i) * 20, y = wy - u * 220; g.globalAlpha = 1 - u; dot2(g, x, y, 22, '#ffd23a'); txt(g, '₹', x, y + 2, 24, '#8a5a00'); g.globalAlpha = 1; }
}
// the map: Telangana + coastal Andhra, stylised
const NODES = {SC: [0.28, 0.5, 'Secunderabad'], CH: [0.34, 0.6, 'Charlapalli'], NR: [0.66, 0.78, 'Narsapur'], KK: [0.79, 0.64, 'Kakinada'], VZ: [0.82, 0.3, 'Visakhapatnam'], VK: [0.14, 0.68, 'Vikarabad']};
function panMap(g, w, h, t) {
  g.fillStyle = '#10245a'; g.fillRect(0, 0, w, h); rr2(g, 0, 0, w, 90, 0, '#1a4aa0'); txt(g, 'SOUTH CENTRAL RAILWAY', w / 2, 46, 46, '#fff');
  const mx = 20, my = 200, mw = w - 40, mh = h - 240; g.save(); g.beginPath(); g.roundRect(mx, my, mw, mh, 24); g.clip(); g.fillStyle = '#2a7ac8'; g.fillRect(mx, my, mw, mh); g.fillStyle = '#7ab868'; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + mw * 0.62, my); g.bezierCurveTo(mx + mw * 0.7, my + mh * 0.25, mx + mw * 0.98, my + mh * 0.35, mx + mw * 0.86, my + mh * 0.5); g.bezierCurveTo(mx + mw * 0.78, my + mh * 0.65, mx + mw * 0.9, my + mh * 0.82, mx + mw * 0.7, my + mh); g.lineTo(mx, my + mh); g.fill(); g.restore(); rr2(g, mx, my, mw, mh, 24, null, '#ffd23a', 6);
  const P = (id) => [mx + NODES[id][0] * mw, my + (1 - NODES[id][1]) * mh];
  const routes = [['NR', 'CH', CUE.corr[0], '#ffd23a'], ['KK', 'VK', CUE.corr[1], '#ff7ac8'], ['CH', 'VZ', CUE.corr[2], '#6affc8']];
  routes.forEach(([a, b, t0, col]) => { const u = clamp((t - t0) / 0.9); if (u <= 0) return; const [x1, y1] = P(a), [x2, y2] = P(b), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - 30, bz = (s) => [(1 - s) * (1 - s) * x1 + 2 * (1 - s) * s * cx + s * s * x2, (1 - s) * (1 - s) * y1 + 2 * (1 - s) * s * cy + s * s * y2];
    g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = 12; g.shadowColor = col; g.shadowBlur = 26; g.beginPath(); for (let i = 0; i <= 24; i++) { const [px, py] = bz(i / 24 * u); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.shadowBlur = 0; const [tx, ty] = bz(u); rr2(g, tx - 20, ty - 14, 40, 28, 8, '#fff', col, 4); });
  for (const id of Object.keys(NODES)) { const [x, y] = P(id), r = id === 'CH' ? 14 : 10; dot2(g, x, y, r, id === 'CH' ? '#ffd23a' : '#fff'); g.lineWidth = 5; g.strokeStyle = '#17101a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); txt(g, NODES[id][2], x + (id === 'VK' ? 12 : 0), y + (id === 'SC' ? 30 : -26), 26, '#17101a'); }
  const u = clamp((t - CUE.card) / 0.18), sh = ease(clamp((t - CUE.dates + 0.4) / 0.5));
  if (u > 0) { g.save(); g.globalAlpha = Math.min(1, u * 1.5); const cy = lerp(h * 0.42, 138, sh), s = lerp(1.0, 0.56, sh) * lerp(1.6, 1, u); g.translate(w / 2, cy); g.scale(s, s); rr2(g, -340, -150, 680, 300, 26, '#fffaf0', '#c8201c', 12); txt(g, 'SCR UPDATE', 0, -100, 44, '#1a4aa0'); txt(g, '34', -190, 0, 150, '#c8201c'); txt(g, 'SANKRANTHI', 100, -22, 66, '#17101a'); txt(g, 'SPECIAL TRAINS', 100, 44, 58, '#17101a'); txt(g, 'Dec 13, 2026 – Feb 1, 2027', 0, 108, 40, '#c8201c'); g.restore(); }
}
function panSearch(g, w, h, t) {
  g.fillStyle = '#10244a'; g.fillRect(0, 0, w, h); rr2(g, 0, 0, w, 90, 0, '#2fc05a'); txt(g, 'IRCTC SEARCH', w / 2, 46, 48, '#fff');
  const bar = (y, name, resT, ok) => { rr2(g, 30, y, w - 60, 84, 42, '#fff', '#17101a', 5); txt(g, name, 74, y + 42, 36, '#17101a', 'left'); dot2(g, w - 74, y + 42, 18, '#1a4aa0');
    if (t > resT) { const u = clamp((t - resT) / 0.25); g.save(); g.translate(w / 2, y + 190); g.scale(u, u); g.globalAlpha = u;
      if (!ok) { rr2(g, -w / 2 + 30, -80, w - 60, 160, 22, '#4a1018', '#ff3a2a', 6); crossX(g, -w / 2 + 110, 0, 30, '#ff3a2a', 16); txt(g, 'No Room', 40, 0, 74, '#ff5a46'); }
      else { rr2(g, -w / 2 + 30, -80, w - 60, 160, 22, '#0f3a22', '#2fc05a', 6); tickMk(g, -w / 2 + 112, 0, 34); txt(g, 'Check Specials', 54, -20, 52, '#6affa0'); txt(g, '+ more trains', 54, 38, 36, '#bfffd8'); }
      g.restore(); } };
  bar(130, 'Secunderabad (SC)', CUE.nroom, false); bar(h * 0.55, 'Charlapalli (CHZ)', CUE.charl, true);
}
function panPhone(g, w, h, t) {
  g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h); rr2(g, 0, 0, w, 130, 0, '#1a4aa0'); txt(g, 'IRCTC', 36, 78, 60, '#fff', 'left'); dot2(g, w - 60, 78, 24, '#ffd23a');
  const st = t < S(10) ? 1 : t < S(11) ? 2 : 3;
  if (st === 1) {
    txt(g, 'My Profile', w / 2, 190, 44, '#17101a'); const u = clamp((t - CUE.shield) / 0.35), s = ease(u) + 0.001;
    g.save(); g.translate(w / 2, 450); g.scale(s, s); g.beginPath(); g.moveTo(0, -190); g.lineTo(150, -140); g.lineTo(150, 20); g.quadraticCurveTo(140, 140, 0, 200); g.quadraticCurveTo(-140, 140, -150, 20); g.lineTo(-150, -140); g.closePath(); g.fillStyle = '#2fc05a'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#17101a'; g.stroke(); tickMk(g, 0, 0, 70, '#fff', 26); g.restore();
    txt(g, 'Aadhaar Linked', w / 2, 700, 50, '#17101a'); if (t > CUE.july) { const u2 = clamp((t - CUE.july) / 0.25); g.save(); g.translate(w / 2, 800); g.scale(u2, u2); rr2(g, -210, -42, 420, 84, 42, '#e8342c'); txt(g, 'Mandatory · July 2025', 0, 4, 38, '#fff'); g.restore(); }
  } else if (st === 2) {
    txt(g, 'Tatkal Booking', w / 2, 190, 44, '#17101a');
    const clk = (y, label, hr, t0, col) => { const u = clamp((t - t0) / 0.3); g.save(); g.translate(w / 2, y); g.scale(u, u); rr2(g, -210, -110, 420, 220, 24, '#fff', col, 8); dot2(g, -110, 0, 78, '#fff8ec'); g.lineWidth = 8; g.strokeStyle = '#17101a'; g.beginPath(); g.arc(-110, 0, 78, 0, TAU); g.stroke(); const a = hr / 12 * TAU; g.lineWidth = 9; g.beginPath(); g.moveTo(-110, 0); g.lineTo(-110 + Math.sin(a) * 44, -Math.cos(a) * 44); g.stroke(); g.beginPath(); g.moveTo(-110, 0); g.lineTo(-110, -62); g.stroke(); txt(g, hr + ':00 AM', 70, -34, 52, '#17101a'); txt(g, label, 70, 28, 34, col); g.restore(); };
    clk(380, 'AC Tatkal', 10, CUE.acClock, '#1a4aa0'); clk(640, 'Sleeper Tatkal', 11, CUE.slClock, '#c8201c');
    if (t > CUE.barrier) { const u = clamp((t - CUE.barrier) / 0.3); g.save(); g.translate(w / 2, 850); g.scale(u, u); rr2(g, -230, -70, 460, 140, 24, '#e8201c', '#fff', 6); crossX(g, -170, 0, 26, '#fff', 12); txt(g, 'Agents blocked', 40, -18, 44, '#fff'); txt(g, 'first 30 mins', 40, 30, 40, '#ffd8d0'); g.restore(); }
  } else {
    txt(g, 'Book Ticket', w / 2, 190, 44, '#17101a'); rr2(g, 30, 250, w - 60, 100, 18, '#fff', '#c8ccd8', 4); txt(g, 'HYD → VIZAG', 60, 300, 38, '#17101a', 'left');
    const tk = clamp((t - CUE.tick) / 0.25); rr2(g, 30, 390, w - 60, 130, 20, '#e8f4ff', '#1a4aa0', 6); rr2(g, 56, 424, 62, 62, 12, '#fff', '#17101a', 6); if (tk > 0) tickMk(g, 87, 456, 22 * tk, '#2fc05a', 14); txt(g, 'VIKALP', 140, 438, 48, '#1a4aa0', 'left'); txt(g, 'up to 7 alternate trains', 140, 488, 30, '#4a5a7a', 'left');
    for (let i = 0; i < 7; i++) { const u = clamp((t - CUE.alts - i * 0.22) / 0.2); if (u <= 0) continue; const y = 560 + i * 48; g.save(); g.globalAlpha = u; rr2(g, 70 + (1 - u) * 60, y, w - 140, 40, 10, i === 2 ? '#d8ffe4' : '#fff', i === 2 ? '#2fc05a' : '#c8ccd8', 3); txt(g, 'Train ' + (i + 1), 100 + (1 - u) * 60, y + 21, 26, '#17101a', 'left'); txt(g, i === 2 ? 'Berth free' : 'WL', w - 100, y + 21, 24, i === 2 ? '#1e8a42' : '#8a8a9a', 'right'); g.restore(); }
  }
}
function panChart(g, w, h, t) {
  g.fillStyle = '#0f2a3a'; g.fillRect(0, 0, w, h); rr2(g, 0, 0, w, 96, 0, '#2fc05a'); txt(g, 'RESERVATION CHART', w / 2, 50, 50, '#fff');
  const u = ease(clamp((t - CUE.chartSpin) / 3.6)), hr = 12 - 8 * u, cx = w / 2, cy = 330, r = 190;
  dot2(g, cx, cy, r, '#fff8ec'); g.lineWidth = 12; g.strokeStyle = '#17101a'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(cx + Math.sin(a) * (r - 26), cy - Math.cos(a) * (r - 26)); g.lineTo(cx + Math.sin(a) * (r - 8), cy - Math.cos(a) * (r - 8)); g.stroke(); }
  const ah = hr / 12 * TAU, am = (hr % 1) * TAU; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ah) * 100, cy - Math.cos(ah) * 100); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(am) * 150, cy - Math.cos(am) * 150); g.stroke(); dot2(g, cx, cy, 14, '#c8201c');
  if (t > CUE.chartSpin - 0.2) { g.save(); g.translate(cx, cy + r + 54); rr2(g, -230, -34, 460, 68, 34, '#1a4aa0'); txt(g, '- ' + Math.round(8 * u) + ' HOURS', 0, 3, 44, '#ffd23a'); g.restore(); }
  txt(g, 'BEFORE DEPARTURE', cx, cy + r + 110, 34, '#a8c8ff');
  if (t > CUE.chartStamp) { const s = clamp((t - CUE.chartStamp) / 0.2); g.save(); g.translate(w / 2, 760); g.rotate(-0.08); g.scale(lerp(2.2, 1, s), lerp(2.2, 1, s)); g.globalAlpha = s; rr2(g, -300, -70, 600, 140, 22, 'rgba(255,255,255,.92)', '#1e9a4a', 12); tickMk(g, -230, 0, 34, '#1e9a4a', 18); txt(g, 'FIRST CHART READY', 30, 4, 54, '#1e9a4a'); g.restore(); }
  if (t > CUE.pnr) { const s = clamp((t - CUE.pnr) / 0.25); g.save(); g.translate(w / 2, 900); g.scale(s, s); rr2(g, -300, -52, 600, 104, 20, '#fff', '#1a4aa0', 8); txt(g, 'PNR STATUS', -150, -14, 34, '#4a5a7a'); txt(g, 'CNF', 190, 0, 66, '#1e9a4a'); txt(g, 'S5 · 32 · WINDOW', -50, 28, 30, '#17101a'); g.restore(); }
}
const ZX = {4: 0, 5: 0, 6: 6, 7: 6, 8: 10.2, 9: 14, 10: 14, 11: 14, 12: 18.6, 13: 18.6};
function infoScene(t, env) {
  const n = lineOf(t); drawPanels(t);
  const sx = n <= 5 ? 0 : n <= 7 ? 4.4 : n === 8 ? 8.7 : n <= 11 ? 12.6 : 17.0, z = -1.0;
  let pose;
  if (n === 4) pose = rest({yaw: 0.1, hA: [0.12, 1.0], eA: 1, hB: [-0.24, 0.46], lean: Math.sin(t * 3) * 0.03, face: face('flat', {brow: -0.5, py: -1})});
  else if (n === 5) { const b = pop3(t, CUE.bulb), sg = clamp((t - CUE.bulb - 1.3) / 0.3); pose = rest({yaw: 0.1, hA: [0.3, 0.6], hB: [-0.3, 0.6], face: t < CUE.bulb ? face('flat', {brow: -0.5, py: -1}) : face('sneak', {}), over: (c, h, head) => { if (t > CUE.bulb) idea(c, head[0] + 0.05, head[1] + 0.55, b * (1 - span(t, CUE.bulb + 1.6, CUE.bulb + 1.9)), t); shades(c, head, sg); }}); }
  else if (n === 6) pose = rest({yaw: 0.5, hA: [0.45, 1.05], eA: 1, hB: [-0.2, 0.5], face: t < CUE.card ? face('proud', {px: 1}) : face('shock', {px: 1}), over: (c, h, head) => shades(c, head, 1)});
  else if (n === 7) pose = rest({yaw: 0.5, hA: [0.5, 1.1 + 0.04 * Math.sin(t * 4)], eA: 1, hB: [-0.2, 0.5], face: face('proud', {px: 1}), over: (c, h, head) => shades(c, head, 1)});
  else if (n === 8) pose = rest({yaw: 0.5, hA: [0.5, 1.0], eA: 1, hB: [-0.2, 0.5], face: t < CUE.charl ? face('sad', {px: 1}) : face('laugh', {px: 1}), over: (c, h, head) => shades(c, head, 1)});
  else if (n <= 11) pose = rest({yaw: 0.45, hA: [0.5, n === 11 ? 1.1 : 0.9], eA: 1, hB: [-0.2, 0.5], face: face('proud', {px: 1}), over: (c, h, head) => { shades(c, head, 1); if (n === 11) tapStar(c, h.A[0] + 0.12, h.A[1] + 0.05, bump(t, CUE.tick - 0.1, 0.4)); if (n === 9) tapStar(c, h.A[0] + 0.12, h.A[1] + 0.05, bump(t, CUE.shield - 0.1, 0.4)); }});
  else if (n === 12) pose = rest({yaw: 0.4, hA: [0.5, 1.0], eA: 1, hB: [-0.2, 0.5], face: face('calm', {px: 1}), over: (c, h, head) => shades(c, head, 1)});
  else pose = rest({yaw: 0.2, hA: [0.28, 0.95], eA: 1, hB: [-0.2, 0.5], face: face('proud', {px: 1}), over: (c, h, head) => { shades(c, head, 1); phone(c, h.A[0] + 0.02, h.A[1] + 0.08, 0.1); }});
  suresh(t, sx, z, pose);
}

/* ================= the payoff: train window seat (top) and the packed bus (bottom) ================= */
function splitScene(which, t) {
  const n = lineOf(t);
  if (which === 'top') {
    const U = SETS.train.g.userData; U.scenery.offset.x = (t * 0.16) % 1; U.fan.rotation.y = t * 12;
    const cyc = (t * 0.95) % 1, toss = bump(cyc, 0.35, 0.4);
    suresh(t, 0.15, -0.45, SIT({yaw: 0.1, hA: [lerp(0.28, 0.06, toss), lerp(0.52, 0.98, toss)], eA: 1, hB: [-0.3, 0.55], eB: 1, face: face(toss > 0.5 ? 'proud' : 'laugh', {px: 0, talk: toss > 0.4 ? 0.5 : 0}), lean: 0.02 * Math.sin(t * 2),
      over: (c, h, head) => { shades(c, head, 1); peanutBag(c, h.B[0], h.B[1] + 0.08); if (cyc > 0.05 && cyc < 0.45) { const u = (cyc - 0.05) / 0.4; nut(c, lerp(h.B[0], head[0], u), lerp(h.B[1] + 0.1, head[1] - 0.12, u) + Math.sin(u * Math.PI) * 0.35); } }}), {y: 0.12});
  } else {
    const U = SETS.bus.g.userData; U.scenery.offset.x = (t * 0.1) % 1;
    const fight = t > CUE.seatFight - 0.8 ? 1 : 0.35, sw = Math.sin(t * 9) * fight, sw2 = Math.sin(t * 9 + 2.4) * fight;
    const pass = [['manA', -1.9, -0.55, 0.4], ['auntyG', 1.9, -0.55, -0.4], ['nani', -1.9, 0.75, 0.4], ['uncle', 1.9, 0.8, -0.4]];
    pass.forEach(([kk, x, z, yaw], i) => who(kk, 'bp' + i, t, x, z, SIT({yaw, lean: Math.sin(t * 5 + i) * 0.04, face: face(i % 2 ? 'flat' : 'sad', {px: -Math.sign(x)}), hA: [0.13, 0.4], hB: [-0.13, 0.4]}), {y: 0.1, ppu: 300, s: 0.95}));
    who('boy', 'bp4', t, -1.15, 1.3, rest({yaw: 0.3, face: face('scared', {px: 1}), hA: [0.2, 0.8], eA: -1, hB: [-0.2, 0.6]}), {ppu: 300, s: 0.9});
    const tk = 0.15 * sw;
    who('friend', 'friend', t, -0.5 + 0.06 * sw, 0.5, rest({yaw: 0.45, lean: 0.07 * sw, hA: [0.34 + tk, 0.82], eA: 1, hB: [-0.28, 0.6], face: face('shout', {px: 1, brow: 0.9, talk: 0.5 + 0.4 * Math.abs(sw), sweat: 1}),
      over: (c, h) => { ticket35(c, h.A[0] + 0.08, h.A[1] + 0.05, 0.3 * sw, 1.0); }}), {s: 1.02});
    who('conductor', 'cond', t, 0.55 + 0.06 * sw2, 0.45, rest({yaw: -0.45, lean: -0.07 * sw, hA: [-0.34 + tk, 0.84], eA: 1, hB: [0.28, 0.62], face: face('angry', {px: -1, talk: 0.4 + 0.4 * Math.abs(sw2)})}), {s: 1.02});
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
const HEADERS = [[1, ['WL E-Ticket తో ఎక్కితే TT దించేశాడు! ', {i: 'warn'}]], [4, ['ట్రైన్లు FULL · బస్సులు జేబు ఖాళీ! ']], [6, ['ట్రిక్ #1: 34 Special Trains + చర్లపల్లి ', {i: 'ticket'}]], [9, ['ట్రిక్ #2: Aadhaar Tatkal + VIKALP ', {i: 'bolt'}]], [12, ['ట్రిక్ #3: ముందే First Chart! ', {i: 'clock'}]], [14, ['విండో సీట్ vs బస్సు కుస్తీ ', {i: 'laugh'}]]];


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
  const n = lineOf(t), Y1 = H * 0.21, Y2 = H * 0.285;
  header(t);
  const R = (items, y, size, t0, bg, edge = '#ffffff') => row(items, CXs, y, fitSize(items, size, W * 0.82), {scale: pop(t, t0), bg, edge});
  const GREEN = 'rgba(30,150,70,.94)', RED = 'rgba(200,30,30,.94)', DARK = 'rgba(14,12,28,.88)', BLUE = 'rgba(26,74,160,.95)';
  if (n === 1 && t < CUE.whistle) R(['WL-42 E-TICKET ', {i: 'ticket'}], Y1, 52, 0.7, 'rgba(240,200,40,.96)', '#17101a');
  if (n === 1 && t > CUE.stamp) { window.__stampY = 0.5; stamp(t, CUE.stamp, ['AUTO-CANCELLED', 'AFTER CHART'], '#c8201c', 'no'); }
  if (n === 2) { bubble(t, 'ఇది నీ బాబాయి బండీ కాదు!', CUE.talk2a[0], H * 0.29, {tail: 1, until: CUE.talk2a[1]}); if (t > CUE.talk2b[0]) bubble(t, 'చార్ట్ అయ్యాక WL E-టికెట్\nఆటోమేటిక్ గా క్యాన్సిల్!', CUE.talk2b[0] + 0.05, H * 0.29, {tail: 1}); if (t > CUE.alert) R([{i: 'warn'}, ' WL E-Ticket = Auto-Cancelled!'], Y1 - 10, 44, CUE.alert, RED); }
  if (n === 3) { bubble(t, 'రిజర్వ్‌డ్ కోచ్ లో అడుగు\nపెట్టడానికి కూడా వీల్లేదు!', CUE.talk3[0] + 0.05, H * 0.29, {tail: 1, until: CUE.kick - 0.25}); burst(t, CUE.kick, 'అబ్బా!', CXs - 60, H * 0.4, '#e8342c', 96); }
  if (n === 4 && t > CUE.regret + 1.5) R([{i: 'no'}, ' Trains = FULL  ·  Buses = ₹₹₹'], Y1, 46, CUE.regret + 1.5, DARK, '#ffd23a');
  if (n === 5 && t > CUE.bulb + 0.2) R(['స్మార్ట్ మోడ్ ON ', {i: 'bolt'}], Y1, 56, CUE.bulb + 0.2, DARK, '#ffd23a');
  if (n === 6 && t > CUE.n34) R([{i: 'ticket'}, ' 34 Specials: Dec 13 – Feb 1'], H * 0.67, 46, CUE.n34, BLUE, '#ffd23a');
  if (n === 7 && t > CUE.corr[0]) R([{i: 'ok'}, ' 3 Routes Running'], H * 0.67, 52, CUE.corr[0], GREEN, '#ffd23a');
  if (n === 8) { if (t > CUE.nroom) R([{i: 'no'}, ' Only Secunderabad'], H * 0.6, 52, CUE.nroom, RED); if (t > CUE.charl) R([{i: 'ok'}, ' Also check CHARLAPALLI!'], H * 0.67, 48, CUE.charl, GREEN, '#ffd23a'); }
  if (n === 9) { if (t > CUE.shield) R([{i: 'ok'}, ' Aadhaar Linked'], Y1, 54, CUE.shield, GREEN, '#ffd23a'); }
  if (n === 10 && t > CUE.barrier) R(['Agents blocked: first 30 mins ', {i: 'no'}], Y1, 46, CUE.barrier, RED);
  if (n === 11 && t > CUE.tick) R([{i: 'ok'}, ' VIKALP = 7 alternate trains'], Y1, 46, CUE.tick, GREEN, '#ffd23a');
  if (n === 12 && t > CUE.chartSpin) R(['కనీసం 8 గంటల ముందే చార్ట్ ', {i: 'clock'}], Y1, 46, CUE.chartSpin, BLUE, '#ffd23a');
  if (n === 13) R(['ముందే PNR చెక్ చేయండి ', {i: 'ok'}], Y1, 52, CUE.pnr, GREEN, '#ffd23a');
  if (n >= 14) {
    o2.fillStyle = '#ffffff'; o2.fillRect(0, H / 2 - 5, W, 10);
    R(['Suresh: Confirmed Window Seat ', {i: 'ok'}], H * 0.455, 40, S(14) + 0.5, GREEN);
    R(['Friend: ₹3,500 Bus Seat Fight ', {i: 'no'}], H * 0.545, 40, S(14) + 1.2, RED);
    if (n === 15) { burst(t, CUE.tickets, '₹3,500!', CXs - 80, H * 0.62, '#e8342c', 84); burst(t, CUE.seatFight, 'హేయ్!', CXs + 120, H * 0.7, '#e8342c', 76); }
  }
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

// thumbnail text (THUMB=1 node render.mjs frames <t> 1)
function thumbText() {
  const big = (txt, y, size, fill) => { o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; const sc = Math.min(1, W * 0.86 / o2.measureText(txt).width); o2.save(); o2.translate(CXs, y); o2.scale(sc, sc); o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = '#120c1c'; o2.strokeText(txt, 0, 0); o2.fillStyle = fill; o2.fillText(txt, 0, 0); o2.restore(); };
  big('సంక్రాంతి టికెట్లు', H * 0.11, 120, '#ffffff'); big('REGRET?!', H * 0.2, 170, '#ff4a3a'); big('3 ట్రిక్స్ = కన్ఫర్మ్ సీట్', H * 0.87, 100, '#ffd23a');
}

/* ================= one frame ================= */
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(10,8,24,0)'); vig.addColorStop(1, 'rgba(10,8,24,.28)');
const WHIP = 0.22;
function aim(c, setX_, swing) {
  const p = c.p.clone().add(V([setX_, 0, 0])), l = c.l.clone().add(V([setX_, 0, 0]));
  camera.position.copy(p); const dir = l.clone().sub(p); dir.applyAxisAngle(V([0, 1, 0]), -swing); camera.lookAt(p.clone().add(dir)); camera.fov = c.f; camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] -= 0.11; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); return l;
}
function frame(t) {
  window.__t = t;
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  const sh = SHOTS[i];
  let swing = 0, blur = 0, white = 0;
  const nxt = SHOTS[i + 1];
  if (nxt && nxt.how !== 'cut' && t > nxt.t0 - WHIP) { const u = (t - (nxt.t0 - WHIP)) / WHIP; if (nxt.how === 'whip') { swing = u * u * 0.5; blur = u * u; } else white = ease(u); }
  if (i > 0 && sh.how !== 'cut' && t < sh.t0 + WHIP) { const u = 1 - (t - sh.t0) / WHIP; if (sh.how === 'whip') { swing = -u * u * 0.5; blur = u * u; } else white = ease(u); }
  const set = SETS[sh.set];
  const hideAll = () => { for (const a of Object.values(actors)) a.root.visible = false; };
  if (sh.set === 'split') {
    renderer.autoClear = false; renderer.setScissorTest(true);
    renderer.setViewport(0, 0, out.width, out.height); renderer.setScissor(0, 0, out.width, out.height); renderer.clear();
    const half = Math.floor(out.height / 2);
    for (const [which, name, keys] of [['top', 'train', sh.keys], ['bot', 'bus', sh.keys2]]) {
      for (const s of Object.values(SETS)) s.g.visible = s === SETS[name]; hideAll(); setX = SETS[name].x;
      renderer.setViewport(0, which === 'top' ? out.height - half : 0, out.width, half); renderer.setScissor(0, which === 'top' ? out.height - half : 0, out.width, half);
      camera.aspect = W / (H / 2); const l = aim(camAt({keys}, t), setX, swing); light(name, l);
      splitScene(which === 'top' ? 'top' : 'bot', t); renderer.render(scene, camera);
    }
    renderer.setScissorTest(false); renderer.setViewport(0, 0, out.width, out.height); camera.aspect = W / H; camera.updateProjectionMatrix(); renderer.autoClear = true;
  } else {
    setX = set.x; for (const s of Object.values(SETS)) s.g.visible = s === set; hideAll();
    const l = aim(camAt(sh, t), setX, swing);
    if (window.VIEW) { const v = window.VIEW; camera.position.set(setX + v[0], v[1], v[2]); camera.lookAt(setX + v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); camera.projectionMatrix.elements[8] -= 0.11; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
    light(sh.env, l);
    if (sh.set === 'platform') platformScene(t, sh.env); else infoScene(t, sh.env);
    renderer.render(scene, camera);
  }
  const w = out.width, h = out.height;
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 16; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  if (white > 0) { o2.fillStyle = `rgba(255,255,255,${white})`; o2.fillRect(0, 0, w, h); }
  o2.setTransform(SCALE, 0, 0, SCALE, 0, 0); if (window.THUMB) thumbText(); else overlays(t); o2.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 0.12) { o2.fillStyle = `rgba(8,6,16,${1 - t / 0.12})`; o2.fillRect(0, 0, w, h); }   // no fade at the end: the Short loops straight back to line 1
  return out.toDataURL('image/jpeg', 0.93);
}
window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.SHOTS = SHOTS;
window.DBG = () => Object.entries(actors).filter(([, a]) => a.root.visible).map(([k, a]) => k + '@' + a.root.position.x.toFixed(1) + ',' + a.root.position.z.toFixed(1)).join(' ');
renderer.domElement.style.display = 'none';
fontReady.then(() => { redrawLabels(); window.done = true; });
