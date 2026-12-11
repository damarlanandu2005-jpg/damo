// "Suresh's ghost plan: the owner pays the tenant". Story, acting, camera and the Telugu overlays.
// Everything depends only on the time, so any frame can be rendered alone.
import {THREE, scene, SKY, SETS, ROOM, hemi, sun, spot, rr, fontReady, redrawLabels, drawCalendar, drawClock} from './world.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, at, DURATION, SUBS, LINES, CUE} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;
Object.assign(CAST, {
  owner: {hair: '#cfcad4', top: 'kurta', c1: '#efe2c0', c2: '#7a6a4a', stache: '#b8b2bc', specs: true},
});
CAST.ownerNS = {...CAST.owner, specs: false};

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

/* ================= where things are in the room ================= */
const SUX = 0.45, SUZ = -0.25;   // Suresh
const OX = -0.45, OZ = -0.1;       // the owner (once he is in)
const CHX = 0.38, CHZ = 0.02;     // the chair in the happy ending (and the flash-forward)
const DOORIN = [-1.9, -2.75], DOORSTEP = [-1.75, -1.75];

/* ================= cameras ================= */
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip') => SHOTS.push({t0, set, env, keys, how});
const k = (t, p, l, f = 44) => [t, p, l, f];
const RW = (t, f = 46) => k(t, [0.0, 1.45, 6.6], [0.0, 1.22, -0.6], f);            // wide: the room, both of them, the fan
const DW = (t, f = 46) => k(t, [-0.35, 1.45, 7.0], [-0.35, 1.22, -1.1], f);           // wide on the door side
const RM = (t, f = 44) => k(t, [0.0, 1.42, 5.9], [0.0, 1.2, -0.3], f);            // medium two-shot
const SC = (t, f = 42) => k(t, [0.45, 1.4, 5.0], [SUX - 0.05, 1.18, SUZ], f);               // Suresh alone
const OC = (t, f = 44) => k(t, [-0.1, 1.42, 5.6], [-0.1, 1.2, OZ], f);           // the owner
const FUT = (t, f = 44) => k(t, [-0.05, 1.4, 5.6], [-0.05, 1.15, 0.0], f);           // the chair picture (dream and ending)
const HS = (t, f = 50) => k(t, [0.0, 1.7, 10.5], [0.0, 2.3, -3.0], f);           // the owner's bungalow
// 1. the owner bursts in; 2. the flash-forward: owner pays, Suresh in shades
shot(0, 'room', 'room', [DW(0, 48), DW(S(2), 46)], 'fade');
shot(S(2), 'room', 'room', [RM(S(2), 46), RM(CUE.flash, 42)], 'cut');
shot(CUE.flash, 'room', 'gold', [FUT(CUE.flash, 46), FUT(S(4), 42)], 'fade');
// 3. rewind: the miser and his own big house
shot(S(4), 'house', 'day', [HS(S(4), 52), HS(S(5), 48)], 'cut');
// 4. the 1st, 6 AM, the door banging; empty pockets; the suitcase
shot(S(5), 'room', 'dawn', [k(S(5), [0.38, 1.7, 3.6], [0.38, 1.75, -2.2], 40), k(CUE.bang - 0.3, [0.38, 1.7, 3.2], [0.38, 1.75, -2.2], 38)]);
shot(CUE.bang - 0.3, 'room', 'dawn', [k(CUE.bang - 0.3, [-1.2, 1.3, 2.4], [-1.85, 1.1, -2.2], 46), k(S(6), [-1.25, 1.3, 2.1], [-1.85, 1.1, -2.2], 44)], 'cut');
shot(S(6), 'room', 'dawn', [SC(S(6), 44), SC(S(7), 40)]);
shot(S(7), 'room', 'dawn', [k(S(7), [-0.15, 1.5, 4.8], [-0.2, 1.0, -1.0], 46), k(S(8), [-0.1, 1.45, 4.4], [-0.15, 1.0, -1.0], 44)]);
// 5. the idea; the owner comes in; the acting
shot(S(8), 'room', 'room', [SC(S(8), 44), SC(S(9), 38)]);
shot(S(9), 'room', 'room', [DW(S(9), 48), DW(S(10), 46)]);
shot(S(10), 'room', 'room', [RW(S(10), 48), RW(CUE.talk10[1], 46), RM(S(11), 46)]);
// 6. the secret tap, the speaker under the bed, the lights
shot(S(11), 'room', 'room', [RM(S(11), 46), RM(CUE.gajja, 42)]);
shot(CUE.gajja - 0.05, 'room', 'xray', [k(CUE.gajja, [1.6, 0.34, 1.3], [2.0, 0.13, -1.15], 42), k(CUE.strobe[0], [1.7, 0.32, 0.9], [2.0, 0.13, -1.15], 38)], 'cut');
shot(CUE.strobe[0], 'room', 'room', [RW(CUE.strobe[0], 48), RW(S(12), 46)], 'cut');
shot(S(12), 'room', 'room', [OC(S(12), 48), OC(CUE.jump + 0.8, 46), OC(S(13), 44)]);
// 7. the owner's fear; the bomb
shot(S(13), 'room', 'room', [OC(S(13), 46), OC(S(14), 42)]);
shot(S(14), 'room', 'room', [RM(S(14), 46), RM(CUE.lean, 44), RM(S(15), 40)]);
shot(S(15), 'room', 'room', [RM(S(15), 42), RM(CUE.house, 38)]);
shot(CUE.house, 'house', 'day', [HS(CUE.house, 54), HS(CUE.freeze - 0.15, 50)]);
shot(CUE.freeze - 0.15, 'room', 'room', [OC(CUE.freeze - 0.15, 40), OC(S(16), 42)], 'cut');
// 8. the owner begs and pays; shades; the wink
shot(S(16), 'room', 'room', [RM(S(16), 46), RM(S(17), 44)]);
shot(S(17), 'room', 'room', [RM(S(17), 46), RM(S(18), 44)]);
shot(S(18), 'room', 'room', [RM(S(18), 44), RM(S(19), 40)]);
shot(S(19), 'room', 'gold', [FUT(S(19), 46), FUT(DURATION, 42)]);

function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}

/* ================= light ================= */
const ENVS = {
  room: {sky: 'day', fog: ['#3a3438', 0.004], hemi: ['#fff4e6', '#6a5040', 1.25], sun: ['#ffe8c8', 1.6, [-0.5, 1.0, 0.9]], tint: '#fffaf2', ei: 0.55, bulb: 3},
  dawn: {sky: 'day', fog: ['#2a3040', 0.004], hemi: ['#c8d4f0', '#4a4058', 0.95], sun: ['#a8b8e8', 0.9, [-0.5, 1.0, 0.9]], tint: '#e6ebff', ei: 0.4, bulb: 1.2},
  gold: {sky: 'day', fog: ['#3a3020', 0.004], hemi: ['#fff0c8', '#8a6040', 1.45], sun: ['#ffd890', 2.0, [-0.4, 1.0, 0.9]], tint: '#fff6e0', ei: 0.6, bulb: 4},
  xray: {sky: 'day', fog: ['#081020', 0.01], hemi: ['#8aa8e8', '#203050', 1.0], sun: ['#8aa8ff', 0.6, [-0.5, 1.0, 0.9]], tint: '#c8d8ff', ei: 0.3, bulb: 0},
  day: {sky: 'day', fog: ['#dce6f2', 0.007], hemi: ['#ffffff', '#8a7a70', 1.3], sun: ['#fff4e0', 2.1, [0.35, 1.0, 0.6]], tint: '#ffffff', ei: 0.8, bulb: 0},
};
function light(name, setx, look) {
  const e = ENVS[name];
  scene.background = SKY[e.sky]; scene.environment = ENV[e.sky]; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 30);
  spot.intensity = 0; TINT = e.tint; RU.bulbL.intensity = e.bulb; RU.bulbM.color.set(e.bulb > 0 ? '#fff4c0' : '#8a8670'); return e;
}
// the lights going on and off (the fake ghost); true = dark
const dark = (t) => t > CUE.strobe[0] && t < CUE.strobe[1] && (Math.sin(t * 21) + Math.sin(t * 6.3 + 1) > 0.35);

/* ================= story helpers ================= */
const lineOf = (t) => { for (let n = LINES.length; n >= 1; n--) if (t >= S(n)) return n; return 1; };
const inT = (t, r) => t > r[0] && t < r[1];
let SHAKE = 0;
const RU = SETS.room.g.userData, HU = SETS.house.g.userData;
const bump = (t, tc, w = 0.32) => { const u = (t - tc) / w; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
const future = (t) => (t >= CUE.flash && t < S(4)) || t >= S(19);
const bangs = [0, 0.45, 0.9, 1.5].map((d) => CUE.bang + d);
let calKey = '';
function screens(t) {
  const n = lineOf(t), day = n === 5 && t < CUE.calendar ? '31' : '1', tm = n === 5 && t < CUE.calendar ? [5, 59] : n <= 3 ? [9, 15] : [6, 0 + Math.min(40, Math.floor((t - CUE.calendar) / 4))];
  const key = day + tm.join(':'); if (key !== calKey) { calKey = key; drawCalendar(RU.cal, day, day === '31' ? 'JULY' : 'AUG'); drawClock(RU.clock, tm[0], tm[1]); }
}
function doorAngle(t) {
  const shake = bangs.reduce((a, b) => a + (t > b && t < b + 0.25 ? Math.sin((t - b) * 60) * 0.03 * (1 - (t - b) / 0.25) : 0), 0);
  if (t < S(5)) return t < CUE.burst ? 0 : -1.5 * ease((t - CUE.burst) / 0.2) + (t < CUE.burst + 0.6 ? Math.sin((t - CUE.burst) * 18) * 0.08 * (1 - (t - CUE.burst) / 0.6) : 0);
  if (t < CUE.enter) return shake;
  return -1.4 * ease((t - CUE.enter) / 0.4);
}

/* ---------- Suresh ---------- */
// o: pose fields plus extras: shades, idea, moth, pockets, phone, tap, cashFan, sit
function suresh(t, x, z, o = {}) {
  const hip = o.hip ?? [0, 0.46];
  const pose = (o.sit ? SIT : rest)({...(o.sit ? {} : {hip}), lean: o.lean ?? 0, tilt: o.tilt ?? 0, yaw: o.yaw ?? 0, face: o.face ?? FACE.neutral,
    ...(o.hA ? {hA: o.hA, eA: o.eA ?? 1} : {}), ...(o.hB ? {hB: o.hB, eB: o.eB ?? -1} : {}), ...(o.fA ? {fA: o.fA, kA: o.kA ?? 1} : {}), ...(o.fB ? {fB: o.fB, kB: o.kB ?? -1} : {}),
    under: (c, h) => { if (o.pockets > 0) pockets(c, (o.sit ? 0.38 : hip[1]), o.pockets); },
    over: (c, h, head) => {
      if (o.phone) { phone(c, h.A[0] + 0.02, h.A[1] + 0.05, -0.3); tapStar(c, h.A[0] + 0.02, h.A[1] + 0.12, o.tap ?? 0); }
      if (o.cash) cash(c, h.A[0] + 0.02, h.A[1] + 0.05, o.cashA ?? 0.3, 0.9, o.glow ?? 0);
      if (o.shades) shades(c, head, o.shades);
      if (o.idea) idea(c, head[0] + 0.05, head[1] + 0.55, o.idea, t);
      if (o.moth) moth(c, lerp(0.2, 0.55, o.moth) + Math.sin(t * 7) * 0.05, lerp(0.42, 1.5, o.moth) + Math.sin(t * 11) * 0.03, t, 1 - span(o.moth, 0.85, 1));
      if (o.shiver) shiver(c, head, t, '#ffd23a');
      o.over?.(c, h, head);
    }});
  return place('suresh', x, o.y ?? 0, z, (c) => drawStick(c, CAST.suresh, pose), {ppu: 420, tint: o.tint});
}
/* ---------- the owner ---------- */
function owner(t, x, z, pose, o = {}) { return place('owner', x, o.y ?? 0, z, (c) => drawStick(c, o.nospecs ? CAST.ownerNS : CAST.owner, pose), {ppu: 420, s: 1.04, tint: o.tint}); }
const glassesGone = (t) => t > CUE.jump && !(t >= CUE.flash && t < S(4)) && t < S(19);
// the two in the chair picture: Suresh sits in shades fanning himself with cash, the owner bows
function chairPicture(t, ending) {
  RU.chair.visible = true; RU.chair.position.set(CHX, 0, CHZ - 0.22);
  const got = ending || t > CUE.cash, fan = Math.sin(t * 9) * 0.08, wink = ending && t > CUE.wink && t < CUE.wink + 0.9;
  suresh(t, CHX, CHZ, {sit: true, y: 0.07, face: face(wink ? 'wink' : 'smug', {}), shades: wink ? 0 : 1, hA: got ? [0.3, 0.95 + fan] : [0.2, 0.42], eA: -1, hB: [-0.28, 0.6], eB: 1, cash: got, cashA: 0.6 + fan * 2, glow: got ? 0.5 : 0, kA: -1, kB: 1});
  const give = ending ? 0 : span(t, CUE.cash - 0.6, CUE.cash);
  owner(t, -0.55, 0.12, rest({lean: 0.42 + Math.sin(t * 3) * 0.03, yaw: 0.4, hip: [0, 0.45], hA: [lerp(0.38, 0.55, give), lerp(0.55, 0.62, give)], eA: 1, hB: [0.3, 0.5], eB: 1, face: face('calm', {brow: -0.7, sweat: 1, px: 1}),
    over: (c, h) => { if (!ending && t < CUE.cash) cash(c, h.A[0] + 0.03, h.A[1] + 0.04, 0.2, 0.9, 0.8); if (ending) { line(c, '#c8a05a', 0.02, () => { c.moveTo(h.A[0], h.A[1]); c.lineTo(h.A[0] + 0.12, h.A[1] + 0.06); }); shape(c, '#e8c06a', () => c.ellipse(h.A[0] + 0.2, h.A[1] + 0.12, 0.1, 0.13, Math.sin(t * 10) * 0.4, 0, TAU), 0.012); } }}));
}

/* ================= the room ================= */
function roomScene(t, env) {
  const n = lineOf(t), U = RU;
  U.fanHub.rotation.y = t * 7; screens(t); U.door.rotation.y = doorAngle(t); U.chair.visible = false;
  U.spkLed.material.color.set(t > CUE.gajja && t < CUE.strobe[1] + 0.5 && Math.sin(t * 12) > 0 ? '#3affd8' : '#3a8aff');
  if (dark(t)) { hemi.intensity *= 0.12; hemi.color.set('#6a7ad8'); sun.intensity = 0; U.bulbL.intensity = 0; U.bulbM.color.set('#5a5850'); TINT = '#7a88c8'; }
  if (env === 'xray') { spot.color.set('#7affe8'); spot.intensity = 9; spot.position.set(1.7, 0.6, 0.4); spot.target.position.set(...ROOM.spk); }
  if (future(t)) return chairPicture(t, t >= S(19));
  const ts = talk;
  if (n <= 2) {   // the owner bursts in waving the notice
    const w = span(t, CUE.burst + 0.1, 2.3), x = w < 0.5 ? lerp(DOORIN[0], DOORSTEP[0], w * 2) : lerp(DOORSTEP[0], -0.75, w * 2 - 1), z = w < 0.5 ? lerp(DOORIN[1], DOORSTEP[1], w * 2) : lerp(DOORSTEP[1], -0.4, w * 2 - 1);
    const wave = Math.sin(t * 11) * 0.12, push = n === 2 ? span(t, S(2), S(2) + 0.6) : 0;
    if (t > CUE.burst) owner(t, x, z, w < 1 ? walking((t - CUE.burst) * 1.6, {yaw: 0.5, hA: [0.3, 1.1 + wave * 0.3], eA: -1, face: face('angry', {px: 1}), over: (c, h) => notice(c, h.A[0], h.A[1] + 0.12, wave)})
      : rest({yaw: 0.5, lean: push * 0.12, hA: [lerp(0.3, 0.45, push), 1.05 + wave * 0.3], eA: -1, hB: [-0.24, 0.62], eB: 1, face: face('angry', {px: 1, sweat: 0}), over: (c, h) => notice(c, h.A[0], h.A[1] + 0.12, wave)}));
    const seen = span(t, CUE.burst + 0.1, CUE.burst + 0.4);
    suresh(t, SUX, SUZ, {yaw: -0.3, face: seen > 0.5 ? face('scared', {px: -1}) : face('sleep', {mouth: 'smirk'}), hA: seen > 0.5 ? [0.26, 1.02] : [0.2, 0.42], eA: -1, hB: seen > 0.5 ? [-0.26, 1.02] : [-0.2, 0.42], eB: 1, y: seen < 1 ? bump(t, CUE.burst + 0.1, 0.35) * 0.15 : 0, lean: n === 2 ? 0.08 : 0});
  } else if (n === 5) {   // the 1st, 6 AM: the door shakes (we do not see them)
    if (t > CUE.bang - 0.3) SHAKE = bangs.reduce((a, b) => a + (t > b && t < b + 0.2 ? 0.012 : 0), 0);
  } else if (n === 6) {   // empty pockets, a moth flies out
    const pk = span(t, CUE.pockets - 0.2, CUE.pockets + 0.2), mo = clamp((t - CUE.moth) / 1.6);
    suresh(t, SUX, SUZ, {face: face(t > CUE.moth ? 'sad' : 'neutral', {sweat: t > CUE.moth ? 1 : 0, py: -0.6}), hA: [0.26, lerp(0.42, 0.36, pk)], hB: [-0.26, lerp(0.42, 0.36, pk)], pockets: pk, moth: t > CUE.moth ? mo : 0});
  } else if (n === 7) {   // he looks at his suitcase
    suresh(t, SUX - 0.2, SUZ, {yaw: -0.4, face: face('scared', {px: -1, py: -0.4, mouth: 'frown'}), hA: [0.12, 0.98], eA: -1, hB: [-0.14, 0.95], eB: 1, tilt: Math.sin(t * 2) * 0.05, pockets: 1});
  } else if (n === 8) {   // the idea
    const id = span(t, CUE.bulb - 0.1, CUE.bulb + 0.15);
    suresh(t, SUX, SUZ, {face: id > 0.5 ? face('sneak', {px: 1}) : face('sad', {py: -0.6}), hA: id > 0.5 ? [0.18, 0.92] : [0.24, 0.42], eA: id > 0.5 ? -1 : 1, hB: [-0.24, 0.44], idea: pop3(t, CUE.bulb)});
  } else if (n === 9) {   // the owner comes in for the rent; Suresh stares at the empty wall
    const w = span(t, CUE.enter + 0.2, CUE.enter + 2.2), x = w < 0.4 ? lerp(DOORIN[0], DOORSTEP[0], w / 0.4) : lerp(DOORSTEP[0], OX, (w - 0.4) / 0.6), z = w < 0.4 ? lerp(DOORIN[1], DOORSTEP[1], w / 0.4) : lerp(DOORSTEP[1], OZ, (w - 0.4) / 0.6);
    if (t > CUE.enter + 0.2) owner(t, x, z, w < 1 ? walking((t - CUE.enter) * 1.4, {yaw: 0.5, hA: [0.24, 0.7], eA: -1, face: face('angry', {px: 1}), over: (c, h) => book(c, h.A[0], h.A[1] + 0.06, 0.2)})
      : rest({yaw: 0.45, hA: [0.24, 0.7], eA: -1, hB: [0.36, 0.62], eB: 1, face: face('angry', {px: 1}), over: (c, h) => book(c, h.A[0], h.A[1] + 0.06, 0.2)}));
    suresh(t, SUX, SUZ, {yaw: -0.15, face: face('flat', {eye: 'wide', py: 1, px: -0.4}), hA: [0.22, 0.42], hB: [-0.22, 0.42]});
  } else {   // from line 10: in the room together
    const tal = (r) => talk(t, inT(t, r));
    // Suresh: kneels and points at the fan (10-13), stands and leans in (14-15), held by the owner (16-18)
    const tremble = Math.sin(t * 45) * 0.025;
    const KNEEL = {hip: [0, 0.3], fA: [0.22, 0.02], fB: [-0.16, 0.02], kA: 1, kB: -1};
    if (n <= 13) {
      const pt = span(t, CUE.point - 0.2, CUE.point + 0.1), d = dark(t), ph = n === 11 || n === 12;
      suresh(t, SUX, SUZ, {...KNEEL, lean: n <= 11 ? tremble : 0, yaw: -0.2, face: n === 10 ? face('scared', {px: -1, py: 1, talk: tal(CUE.talk10)}) : d ? face('sneak', {}) : n >= 12 ? face('sneak', {px: -1}) : face('scared', {px: -1, py: 1}),
        hB: n === 10 ? [lerp(-0.24, -0.44, pt), lerp(0.42, 1.3, pt)] : [-0.24, 0.42], eB: n === 10 ? 1 : -1, hA: ph ? [0.3, 0.36] : n === 10 ? [0.16, 0.62 + Math.sin(t * 30) * 0.02] : [0.24, 0.42], eA: 1, phone: ph, tap: n === 11 ? bump(t, CUE.tap - 0.05, 0.5) : 0, shiver: n === 10,
        over: (c, h) => { if (n === 10 && pt > 0.5) line(c, INK, 0.03, () => { c.moveTo(h.B[0], h.B[1]); c.lineTo(h.B[0] - 0.05, h.B[1] + 0.09); }); }});
      if (n === 10 && t > CUE.talk10[0] + 2.7) place('ghost', 0.0, 0.98, -0.9, (c) => { c.save(); c.setLineDash([0.06, 0.05]); shape(c, 'rgba(210,225,255,.28)', () => c.ellipse(0, 0.95, 0.62, 0.66, 0, 0, TAU), 0.02, 'rgba(255,255,255,.8)'); c.restore(); ghost(c, t, 1); }, {ppu: 260, s: 0.92, blob: false, tint: '#ffffff'}).m.opacity = clamp((t - CUE.talk10[0] - 2.7) * 3) * (0.93 + 0.07 * Math.sin(t * 9) * Math.sin(t * 2.3));
      // the owner
      const jump = n >= 12 ? bump(t, CUE.jump, 0.6) : 0, jelly = n === 11 && t > CUE.strobe[0] || n === 12 && t > CUE.jump + 0.6;
      const wob = Math.sin(t * 30), gone = glassesGone(t);
      let pose;
      if (n === 10) pose = rest({yaw: 0.3, hA: [0.24, 0.7], eA: -1, hB: [-0.22, 0.48], face: face(t > CUE.talk10[0] + 1 ? 'shock' : 'angry', {px: 1, py: 1}), over: (c, h) => book(c, h.A[0], h.A[1] + 0.06, 0.2)});
      else if (n === 13) pose = rest({yaw: 0.1, lean: Math.sin(t * 3) * 0.05, hA: [0.27, 1.13], eA: -1, hB: [-0.27, 1.13], eB: 1, fA: [0.11 + wob * 0.04, 0.02], fB: [-0.11 - wob * 0.04, 0.02], face: face('scared', {talk: tal(CUE.talk13), mouth: inT(t, CUE.talk13) ? 'laugh' : 'frown'})});
      else if (jump > 0) pose = rest({hip: [0, 0.5], hA: [0.34, 1.3], eA: -1, hB: [-0.34, 1.3], eB: 1, fA: [0.14, 0.16], fB: [-0.14, 0.16], kA: 1, kB: -1, face: face('scared', {eye: 'wide', up: 1})});
      else pose = rest({yaw: n === 11 && t < CUE.gajja ? 0.3 : 0, lean: jelly ? wob * 0.06 : 0, hA: jelly ? [0.3, 0.9] : [0.24, 0.7], eA: -1, hB: jelly ? [-0.3, 0.9] : [-0.22, 0.48], eB: jelly ? 1 : -1, fA: [0.11 + (jelly ? wob * 0.07 : 0), 0.02], fB: [-0.11 + (jelly ? -wob * 0.07 : 0), 0.02], kA: jelly && wob > 0 ? -1 : 1,
        face: face(t > CUE.gajja ? 'scared' : 'neutral', {px: t > CUE.gajja ? 0 : 1, py: t < CUE.gajja ? 1 : 0, sweat: 1}), over: (c, h) => { if (t < CUE.jump) book(c, h.A[0], h.A[1] + 0.06, 0.2); }});
      const fly = clamp((t - CUE.jump) / 1.1);
      owner(t, OX, OZ, {...pose, over: (c, h, head) => { pose.over?.(c, h, head); if (n === 12 && fly > 0 && fly < 1) specsAt(c, head[0] - fly * 0.6, head[1] + 0.1 + Math.sin(fly * Math.PI) * 0.5 - fly * 0.4, fly * 9); if (jelly || n === 13) shiver(c, head, t); }}, {y: jump * 0.9, nospecs: gone});
      if (n === 12 && t > CUE.jump && t < CUE.jump + 0.35) SHAKE = 0.012;
    } else {
      const lean = span(t, CUE.lean - 0.3, CUE.lean + 0.2), grab = span(t, CUE.grab - 0.3, CUE.grab + 0.15), give = span(t, CUE.give - 0.3, CUE.give + 0.1), sh = span(t, CUE.shades - 0.3, CUE.shades + 0.15);
      const sx = n === 14 ? lerp(SUX, 0.25, lean) : n >= 16 ? lerp(0.25, 0.45, grab) : 0.25, frozen = t > CUE.freeze - 0.15 && t < S(16) + 0.3;
      const sF = n === 14 ? face('sneak', {px: -1, brow: 0.7, mouth: 'flat', talk: tal(CUE.talk14)}) : n === 15 ? face('sneak', {px: -1, brow: 0.8, mouth: 'flat', talk: tal(CUE.talk15)}) : n === 16 ? face(t > CUE.grab ? 'shock' : 'sneak', {px: -1}) : face('smug', {px: -1});
      suresh(t, sx, SUZ, {yaw: -0.3, lean: n === 14 || n === 15 ? -0.12 * (n === 15 ? 1 : lean) : 0, face: sF,
        hA: n === 15 && t < CUE.house ? [0.24, 1.0] : n >= 18 && t > CUE.shades - 0.3 && t < CUE.shades + 0.3 ? [0.18, 1.12] : n >= 18 && give > 0.5 ? [0.28, 0.66] : [0.22, 0.44], eA: -1,
        hB: n >= 16 && grab > 0.5 ? [-0.32, 0.6] : [-0.22, 0.44], eB: 1, cash: n === 18 && give > 0.9, cashA: 0.4, glow: 0.4, shades: n === 18 ? sh : 0});
      const oPose = n <= 15 ? rest({yaw: 0.2, hA: [0.27, 1.13], eA: -1, hB: [-0.27, 1.13], eB: 1, lean: frozen ? 0 : Math.sin(t * 3) * 0.04, face: frozen ? face('shock', {eye: 'wide', up: 1}) : face('scared', {px: 1, mouth: 'frown'})})
        : rest({yaw: 0.45, lean: 0.18, hip: [0, 0.4], hA: grab > 0 ? [lerp(0.27, 0.62, grab), lerp(1.13, 0.6, grab)] : [0.27, 1.13], eA: 1, hB: grab > 0 ? [lerp(-0.27, 0.5, grab), lerp(1.13, 0.56, grab)] : [-0.27, 1.13], eB: 1, fA: [0.16, 0.02], fB: [-0.2, 0.02], kA: 1, kB: 1,
          face: face('sad', {px: 1, brow: -1, sweat: 1, mouth: inT(t, n === 16 ? CUE.talk16 : CUE.talk17) ? 'laugh' : 'frown', talk: tal(n === 16 ? CUE.talk16 : CUE.talk17)}), over: (c, h) => { if (n === 18 && give < 0.9) cash(c, h.A[0] + 0.03, h.A[1] + 0.04, 0.2, 0.9, 0.6); }});
      owner(t, n >= 16 ? lerp(OX, -0.6, grab) : OX, OZ, {...oPose, over: (c, h, head) => { oPose.over?.(c, h, head); if (frozen) { c.save(); c.globalAlpha = 0.85; line(c, '#bfe4ff', 0.02, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; c.moveTo(head[0] + Math.cos(a) * 0.38, head[1] + Math.sin(a) * 0.38); c.lineTo(head[0] + Math.cos(a) * 0.5, head[1] + Math.sin(a) * 0.5); } }); c.restore(); } }}, {nospecs: true, tint: frozen ? '#bcd4ff' : undefined});
    }
  }
}
const pop3 = (t, t0) => t < t0 ? 0 : 1 + 0.3 * Math.exp(-(t - t0) * 6) * Math.sin((t - t0) * 20);

/* ================= the owner's bungalow ================= */
function houseScene(t) {
  const n = lineOf(t);
  HU.toLet.visible = HU.sale.visible = n >= 13;
  if (n === 4) {   // the miser counts his coins at his own gate
    const drop = (t * 1.6) % 1;
    owner(t, 0.6, 2.4, rest({yaw: 0.2, hA: [0.12, 0.72], eA: -1, hB: [-0.18, 0.52], eB: 1, face: face('smug', {py: -1}),
      over: (c, h) => { shape(c, '#a8783a', () => c.ellipse(h.B[0], h.B[1] - 0.08, 0.1, 0.12, 0, 0, TAU), 0.014); line(c, '#6a4a1a', 0.014, () => { c.moveTo(h.B[0] - 0.06, h.B[1] + 0.02); c.lineTo(h.B[0] + 0.06, h.B[1] + 0.02); });
        shape(c, '#ffd23a', () => c.ellipse(lerp(h.A[0], h.B[0], drop), lerp(h.A[1] + 0.03, h.B[1] + 0.02, drop), 0.032, 0.032, 0, 0, TAU), 0.01); }}));
  } else {   // the ghost flies to the owner's house
    const u = ease(clamp((t - CUE.house - 0.1) / (CUE.freeze - CUE.house - 0.4)));
    const p = ghostPath(u); place('ghostH', p[0], p[1], p[2], (c) => ghost(c, t, 1), {ppu: 260, s: 1.3, blob: false, tint: '#ffffff'}).m.opacity = 0.85;
  }
}
const ghostPath = (u) => [lerp(-2.0, 0.2, u), lerp(3.0, 0.9, u) + Math.sin(u * 7) * 0.25, lerp(3.0, -1.6, u)];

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
const HEADERS = [[1, ['రెంట్ కట్టలేదు... కానీ ఓనరే ₹5,000 ఇచ్చాడు?!']], [4, ['అసలు మ్యాటర్ ఏంటంటే...']], [8, ['సురేష్ క్రేజీ మాస్టర్ ప్లాన్ ', {i: 'ghost'}]], [11, ['బ్లూటూత్ స్పీకర్ + లైట్ ఆన్-ఆఫ్!']], [13, ['సురేష్ వేసిన అసలు బాంబ్!']], [16, ['ఫ్రీ ఇల్లు + నెలకి ₹5,000 జీతం!']]];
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
function rewind(t) {   // tape-rewind look between the flash-forward and the real story
  const u = 1 - span(t, S(4) + 0.45, S(4) + 0.75); if (t < S(4) - 0.35 || u <= 0) return; const a = t < S(4) ? span(t, S(4) - 0.35, S(4) - 0.1) : u;
  o2.save(); o2.globalAlpha = a; o2.fillStyle = 'rgba(20,24,60,.35)'; o2.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const y = ((t * 2400 + i * 260) % (H + 60)) - 30; o2.fillStyle = 'rgba(255,255,255,.28)'; o2.fillRect(0, y, W, 10 + (i % 3) * 8); }
  o2.translate(CXs, H * 0.45); o2.fillStyle = '#ffffff'; o2.strokeStyle = '#17101a'; o2.lineWidth = 8;
  for (const dx of [-70, 10]) { o2.beginPath(); o2.moveTo(dx + 60, -55); o2.lineTo(dx, 0); o2.lineTo(dx + 60, 55); o2.closePath(); o2.stroke(); o2.fill(); }
  o2.font = font(84); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineWidth = 14; o2.strokeText('REWIND', 0, 120); o2.fillText('REWIND', 0, 120); o2.restore();
}
function deal(t) {   // the owner's offer, ticked one by one
  const rows = [['Rent: ₹0'], ['Current Bill: ₹0'], ['Salary: +₹5,000/mo']], u = pop(t, CUE.deal, 0.3), x0 = CXs - W * 0.36, y0 = H * 0.175, w = W * 0.72, h = 330;
  o2.save(); o2.translate(CXs, y0 + h / 2); o2.scale(u, u); o2.translate(-CXs, -(y0 + h / 2));
  rrect(x0, y0, w, h, 34); o2.fillStyle = 'rgba(255,250,236,.95)'; o2.fill(); o2.lineWidth = 7; o2.strokeStyle = '#2fa85a'; o2.stroke();
  o2.font = font(44); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillStyle = '#17101a'; o2.fillText("OWNER'S OFFER", CXs, y0 + 50);
  rows.forEach((r, i) => { const t0 = CUE.deal + 0.9 + i * 1.3, v = pop(t, t0, 0.25); if (v <= 0) return; const y = y0 + 120 + i * 78; o2.save(); o2.translate(x0 + 60, y); o2.scale(v, v); icon('ok', 0, 0, 56); o2.restore();
    o2.globalAlpha = clamp((t - t0) / 0.15); o2.font = font(50); o2.textAlign = 'left'; o2.fillStyle = i === 2 ? '#1e7a3a' : '#17101a'; o2.fillText(r[0], x0 + 110, y + 4); o2.globalAlpha = 1; });
  o2.restore();
}
function overlays(t) {
  const n = lineOf(t);
  header(t);
  if (n === 1 && t > CUE.burst + 0.4) row(['6 Months Rent: Pending ', {i: 'warn'}], CXs, H * 0.21, 50, {scale: pop(t, CUE.burst + 0.4), bg: 'rgba(200,30,30,.94)', edge: '#ffffff'});
  if (future(t) && n <= 3 && t > CUE.cash) { row(['6 Months Rent = ₹0'], CXs, H * 0.21, 52, {scale: pop(t, CUE.cash), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'}); if (t > CUE.cash + 0.7) row(['Owner Paid Suresh = ₹5,000/mo ', {i: 'cash'}], CXs, H * 0.285, 46, {scale: pop(t, CUE.cash + 0.7), bg: 'rgba(30,150,70,.94)', edge: '#ffffff'}); }
  if (n === 4 && t > at(4, 0.55)) row(['పరమ పిసినారి ', {i: 'cash'}], CXs, H * 0.21, 58, {scale: pop(t, at(4, 0.55)), bg: 'rgba(200,30,30,.94)', edge: '#ffffff'});
  if (n === 5) { if (t > CUE.calendar) row([{i: 'clock'}, ' 1st of Month · 6:00 AM'], CXs, H * 0.21, 50, {scale: pop(t, CUE.calendar), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'}); bangs.forEach((b, i) => burst(t, b, 'ధడ్!', CXs + (i % 2 ? 150 : -60), H * (0.36 + (i % 2) * 0.1), '#e8342c', 100)); }
  if (n === 6 && t > CUE.pockets) row(['Suresh Balance: ₹0 ', {i: 'skull'}], CXs, H * 0.21, 52, {scale: pop(t, CUE.pockets), bg: 'rgba(14,12,28,.88)', edge: '#ff7a6a'});
  if (n === 7) bubble(t, 'రేపు నా సామాన్లు\nరోడ్డు మీదే!', S(7) + 0.5, H * 0.28, {thought: 1, color: '#2a3a8a'});
  if (n === 9 && t > CUE.enter + 1.4) row(['Rent Due: 6 Months ', {i: 'warn'}], CXs, H * 0.21, 50, {scale: pop(t, CUE.enter + 1.4), bg: 'rgba(200,30,30,.94)', edge: '#ffffff'});
  if (n === 10) { bubble(t, 'అమ్మో! ఫ్యాన్ మీద\nతెల్ల చీర ఆవిడ!', CUE.talk10[0] + 0.1, H * 0.25, {tail: 1, until: CUE.talk10[0] + 2.5}); if (t > CUE.talk10[1] - 0.6) meter(t, 'Oscar Acting', CUE.talk10[1] - 0.6, 1.4, 10); }
  if (n === 11 && t > CUE.tap && t < CUE.gajja) row(['Secret Phone Tap ', {i: 'speaker'}], CXs, H * 0.21, 50, {scale: pop(t, CUE.tap), bg: 'rgba(14,12,28,.88)', edge: '#3affd8'});
  if (t > CUE.gajja && t < CUE.strobe[0]) { row([{i: 'speaker'}, ' Hidden Bluetooth Speaker'], CXs, H * 0.21, 48, {scale: pop(t, CUE.gajja + 0.1), bg: 'rgba(14,12,28,.88)', edge: '#3affd8'});
    const [px, py] = project(V([ROOM.spk[0], ROOM.spk[1] + 0.05, ROOM.spk[2]])); o2.save(); for (let i = 0; i < 4; i++) { const u = ((t - CUE.gajja) * 1.2 + i / 4) % 1; o2.globalAlpha = 1 - u; o2.lineWidth = 8; o2.strokeStyle = '#3affd8'; o2.beginPath(); o2.arc(px, py, 40 + u * 260, 0, TAU); o2.stroke(); } o2.restore();
    o2.save(); o2.font = font(70); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.lineWidth = 13; o2.strokeStyle = '#17101a'; for (const [i, d] of [[0, 0.15], [1, 0.6]]) { const u = pop(t, CUE.gajja + d, 0.25); if (u <= 0) continue; o2.save(); o2.translate(CXs + (i ? 90 : -90), H * (0.33 + i * 0.075)); o2.rotate(i ? 0.06 : -0.06); o2.scale(u, u); o2.strokeText('ఘల్... ఘల్...', 0, 0); o2.fillStyle = '#ffffff'; o2.fillText('ఘల్... ఘల్...', 0, 0); o2.restore(); } o2.restore(); }
  if (dark(t)) { o2.fillStyle = 'rgba(10,14,50,.35)'; o2.fillRect(0, 0, W, H); }
  if (n === 12 && t > CUE.jump + 0.2) row(['Heart Rate: 300 BPM ', {i: 'heart'}], CXs, H * 0.21, 50, {scale: pop(t, CUE.jump + 0.2), bg: Math.sin(t * 10) > 0 ? 'rgba(220,30,30,.95)' : 'rgba(150,10,10,.95)', edge: '#ffffff'});
  if (n === 13) { const a = owners(); if (a) { const [px, py] = project(V([OX, 1.25, OZ])); for (const [i, items] of [[0, ['HOUSE VALUE: ₹0 ', {i: 'skull'}]], [1, ['NO TENANTS ', {i: 'no'}]]]) { row(items, clamp(px + (i ? 170 : -170), W * 0.27, W * 0.62), py - 250 + i * 90 + Math.sin(t * 2.5 + i * 2) * 25, 40, {scale: pop(t, S(13) + 0.4 + i * 0.5), rot: Math.sin(t * 3 + i) * 0.08, bg: 'rgba(200,30,30,.94)', edge: '#ffffff'}); } } }
  if (n === 14 && t > CUE.lean) row(['Serious Mode: ON'], CXs, H * 0.21, 50, {scale: pop(t, CUE.lean), bg: 'rgba(14,12,28,.88)', edge: '#ff7a6a'});
  if (n === 15 && t < CUE.house) bubble(t, 'నేను వెళ్తే... దెయ్యం\nమీ ఇంటికే వస్తుంది!', S(15) + 0.4, H * 0.25, {tail: 1});
  if (n === 15 && t > CUE.house && t < CUE.freeze - 0.15) { row([{i: 'ghost'}, ' ', {i: 'arrow'}, ' ఓనర్ ఇల్లు ', {i: 'house'}], CXs, H * 0.21, 52, {scale: pop(t, CUE.house + 0.2), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'});
    const u = ease(clamp((t - CUE.house - 0.1) / (CUE.freeze - CUE.house - 0.4))); o2.save(); o2.fillStyle = '#ffffff'; o2.strokeStyle = '#17101a'; o2.lineWidth = 4; for (let i = 0; i < 18; i++) { const v = i / 17 * u; if (v > u - 0.04) break; const p = ghostPath(v), [x, y] = project(V([400 + p[0], p[1] + 0.6, p[2]])); o2.beginPath(); o2.arc(x, y, 9, 0, TAU); o2.fill(); o2.stroke(); } o2.restore(); }
  if (n === 15 && t > CUE.freeze) row(['Owner.exe Not Responding ', {i: 'warn'}], CXs, H * 0.21, 48, {scale: pop(t, CUE.freeze), bg: 'rgba(40,80,160,.94)', edge: '#ffffff'});
  if (n === 16 && t > CUE.talk16[0]) bubble(t, 'బాబు, నువ్వు అస్సలు\nఇల్లు ఖాళీ చేయకు!', CUE.talk16[0], H * 0.25, {tail: -1});
  if (n === 17 && t > CUE.deal) deal(t);
  if (n === 18 && t > CUE.give) row(['Advance in Hand: ₹5,000 ', {i: 'cash'}], CXs, H * 0.21, 48, {scale: pop(t, CUE.give), bg: 'rgba(30,150,70,.94)', edge: '#ffffff'});
  if (n === 19) { row(['ఇలాంటి ఓనర్ దొరికితే?'], CXs, H * 0.21, 54, {scale: pop(t, S(19) + 0.3), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'}); if (t > CUE.sub) subscribe(t); }
  rewind(t);
  captions(t);
}
const owners = () => actors.owner?.root.visible;
function bubble(t, txt, t0, y, o = {}) {   // a speech bubble (or a thought cloud) above the characters
  const u = pop(t, t0, 0.3) * (o.until ? 1 - span(t, o.until, o.until + 0.25) : 1); if (u <= 0.01) return; const ls = txt.split('\n'), sz = Math.min(...ls.map((l) => fitSize([l], 56, W * 0.74))), nl = ls.length;
  o2.save(); o2.font = font(sz); const w = Math.max(...ls.map((l) => o2.measureText(l).width)) + sz * 1.3, hh = (nl - 1) * sz * 1.15; o2.translate(CXs, y); o2.scale(u, u);
  if (o.thought) { for (const [x, yy, r] of [[w * 0.18, sz * 1.25, sz * 0.32], [w * 0.26, sz * 1.8, sz * 0.2]]) { o2.beginPath(); o2.arc(x, yy, r, 0, TAU); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke(); }
    o2.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a) * w * 0.47, yy = Math.sin(a) * (sz * 0.85 + hh / 2); o2.moveTo(x + sz * 0.45, yy); o2.arc(x, yy, sz * 0.45, 0, TAU); } o2.lineWidth = 12; o2.strokeStyle = '#17101a'; o2.stroke(); o2.fillStyle = '#fffaf0'; o2.fill(); rrect(-w / 2, -sz * 0.9 - hh / 2, w, sz * 1.8 + hh, sz * 0.8); o2.fill(); }
  else { rrect(-w / 2, -sz * 0.95, w, sz * 1.9, sz * 0.6); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke(); const s = o.tail ?? 1;
    o2.beginPath(); o2.moveTo(s * w * 0.12, sz * 0.9); o2.lineTo(s * w * 0.22, sz * 2.0); o2.lineTo(s * w * 0.02, sz * 0.9); o2.fillStyle = '#fffaf0'; o2.fill(); o2.stroke(); o2.fillRect(Math.min(s * w * 0.12, s * w * 0.02) + 4, sz * 0.8, w * 0.1 - 8, 14); }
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
function thumbText() {
  const big = (txt, y, size, fill) => { o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; const sc = Math.min(1, W * 0.86 / o2.measureText(txt).width); o2.save(); o2.translate(CXs, y); o2.scale(sc, sc); o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = '#120c1c'; o2.strokeText(txt, 0, 0); o2.fillStyle = fill; o2.fillText(txt, 0, 0); o2.restore(); };
  big('6 నెలలు రెంట్ కట్టలేదు!', H * 0.11, 120, '#ffffff'); big('ఫ్యాన్ మీద దెయ్యం?!', H * 0.2, 150, '#ffd23a'); big('Suresh Master Plan', H * 0.87, 120, '#ff5a46');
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
  light(sh.env, setX, l);
  if (sh.set === 'room') roomScene(t, sh.env); else houseScene(t);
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
fontReady.then(() => { redrawLabels(); calKey = ''; window.done = true; });
