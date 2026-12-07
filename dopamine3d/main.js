// "2 AM CEO, 8 AM corpse: the dopamine scam". Story, acting, camera and the Telugu overlays.
// Everything depends only on the time, so any frame can be rendered alone.
import {THREE, scene, SKY, SETS, BED, DESK, BOULDER, hemi, sun, lamp, glowL, fill, spot, rr, fontReady, redrawLabels, particles, setInst, glowSprite, drawTime} from './world.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, at, DURATION, SUBS, LINES, CUE} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;
Object.assign(CAST, {
  hero: {hair: '#1c1418', top: 'shirt', c1: '#4a62c8', c2: '#ffffff', check: 'rgba(255,255,255,.18)'},
  ceo: {top: 'coat', c1: '#22243a', c2: '#c8201c'},
  pj: {top: 'stripes', c1: '#8ab8e8', c2: '#5a88c8'},
  chill: {top: 'shirt', c1: '#ff8a4a', c2: '#fff4d0', check: 'rgba(255,255,255,.3)'},
  gold: {hair: '#1c1418', top: 'shirt', c1: '#ffc83a', c2: '#ffffff'},
});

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
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,8,20,.75)'); g.addColorStop(0.6, 'rgba(10,8,20,.4)'); g.addColorStop(1, 'rgba(10,8,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const actors = {};
function actor(name, ppu = 400) {
  if (actors[name]) return actors[name];
  const cv = document.createElement('canvas'); cv.width = CW * ppu; cv.height = CH * ppu; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.04, toneMapped: false, fog: false});
  const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const root = new THREE.Group(); scene.add(root); const card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), m); card.position.y = CH / 2 - FOOT; card.castShadow = true; card.customDepthMaterial = depth; root.add(card);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; root.add(blob); root.visible = false;
  return (actors[name] = {cv, g, tx, m, ppu, root, card, blob});
}
let setX = 0, TINT = '#ffffff';
function place(name, x, y, z, fn, o = {}) {
  const a = actor(name, o.ppu); a.root.visible = true; a.root.position.set(setX + x, y, z); a.root.scale.set(o.s ?? 1, (o.s ?? 1) * (o.sy ?? 1), o.s ?? 1); a.blob.visible = o.blob ?? true;
  a.root.rotation.y = Math.atan2(camera.position.x - setX - x, camera.position.z - z) * 0.9; a.root.updateMatrixWorld(); a.m.color.set(o.tint ?? TINT); a.flip = o.flip;
  const g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.cv.width, a.cv.height); g.translate(a.cv.width / 2, a.cv.height - FOOT * a.ppu); g.scale(a.ppu * (o.flip ? -1 : 1), -a.ppu); g.lineJoin = g.lineCap = 'round'; fn(g, a); a.tx.needsUpdate = true;
  return a;
}
// where a world point appears on a card (card units), so a drawn hand can reach a 3D button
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
function phone(c, x, y, a = 0, lit = 1) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#1c1c24', () => c.roundRect(-0.05, -0.09, 0.1, 0.18, 0.014), 0.01); shape(c, lit ? '#8ad8ff' : '#2a3440', () => c.rect(-0.04, -0.075, 0.08, 0.145), 0.004); c.restore(); }
// flames behind a character (drawn first on the card)
function aura(c, t, k, cx = 0, cy = 0.55, w = 0.55, h = 1.0) {
  if (k <= 0.01) return; c.save(); c.globalAlpha = clamp(k);
  const gl = c.createRadialGradient(cx, cy, 0.05, cx, cy, w * 1.6); gl.addColorStop(0, 'rgba(255,200,80,.85)'); gl.addColorStop(0.5, 'rgba(255,110,30,.45)'); gl.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = gl; c.beginPath(); c.arc(cx, cy, w * 1.6, 0, TAU); c.fill();
  for (const [col, sc] of [['#ff4a1a', 1], ['#ff9a2a', 0.78], ['#ffe06a', 0.52]]) {
    c.fillStyle = col; c.beginPath();
    const N = 11; for (let i = 0; i <= N; i++) { const a = Math.PI * (i / N), x = cx + Math.cos(a) * w * sc, yb = cy - 0.35 * sc; const tip = cy + h * sc * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + t * 9))) * Math.sin(a) ** 0.6; c.lineTo(x, yb); c.lineTo(lerp(x, cx, 0.1), tip); }
    c.lineTo(cx - w * sc, cy - 0.45 * sc); c.lineTo(cx + w * sc, cy - 0.45 * sc); c.fill();
  }
  c.restore();
}
function glowEyes(c, head, yaw, k) { if (k <= 0) return; const fx = yaw * 0.11; for (const s of [-1, 1]) { const x = head[0] + fx + s * 0.088, y = head[1] - 0.012; const g = c.createRadialGradient(x, y, 0.005, x, y, 0.09); g.addColorStop(0, `rgba(255,255,220,${k})`); g.addColorStop(0.4, `rgba(255,200,40,${0.8 * k})`); g.addColorStop(1, 'rgba(255,120,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 0.09, 0, TAU); c.fill(); } }
function messyHair(c, head) { c.save(); c.translate(...head); for (let i = 0; i < 13; i++) { const a = 0.35 + i / 12 * 2.45, r = 0.26; line(c, '#1c1418', 0.03, () => { c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.quadraticCurveTo(Math.cos(a + 0.3) * (r + 0.12), Math.sin(a + 0.3) * (r + 0.1), Math.cos(a - 0.15) * (r + 0.17 + (i % 3) * 0.03), Math.sin(a - 0.15) * (r + 0.15 + (i % 2) * 0.04)); }); } c.restore(); }
function clownNose(c, head, yaw, s) { if (s <= 0) return; const x = head[0] + yaw * 0.11, y = head[1] - 0.06; c.save(); c.translate(x, y); c.scale(s, s); const g = c.createRadialGradient(-0.015, 0.015, 0.005, 0, 0, 0.05); g.addColorStop(0, '#ff9a9a'); g.addColorStop(1, '#e01818'); shape(c, g, () => c.arc(0, 0, 0.05, 0, TAU), 0.012); c.restore(); }
function zzz(c, t, x, y, k = 1) { c.save(); c.globalAlpha = k; c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 0.012; for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1, s = 0.07 + u * 0.07; c.save(); c.translate(x + u * 0.25 + Math.sin(u * 6) * 0.03, y + u * 0.45); c.scale(1, -1); c.font = `700 ${s}px BT2, sans-serif`; c.globalAlpha = k * Math.sin(u * Math.PI); c.strokeText('Z', 0, 0); c.fillText('Z', 0, 0); c.restore(); } c.restore(); }

/* ---------- the brain character: our own design, a pink brain for a head on a stick body ---------- */
function brainHead(c, head, o) {
  c.save(); c.translate(head[0], head[1] + 0.06); const s = o.big ?? 1.25; c.scale(s, s);
  const blobP = () => { c.beginPath(); const n = 90; for (let i = 0; i <= n; i++) { const a = i / n * TAU, b = 1 + 0.06 * Math.sin(a * 9) ** 2 + 0.02 * Math.sin(a * 5); const x = Math.cos(a) * 0.3 * b, y = Math.sin(a) * 0.235 * b + (Math.sin(a) < 0 ? Math.sin(a) * 0.02 : 0); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
  blobP(); const g = c.createRadialGradient(-0.08, 0.1, 0.02, 0, 0, 0.36); g.addColorStop(0, '#ffc8d6'); g.addColorStop(0.7, '#f48aa8'); g.addColorStop(1, '#d0607e'); c.fillStyle = g; c.fill();
  c.save(); blobP(); c.clip(); c.strokeStyle = 'rgba(160,40,80,.55)'; c.lineWidth = 0.016;
  for (const [x0, y0, k] of [[-0.2, 0.12, 1], [-0.05, 0.17, -1], [0.12, 0.13, 1], [-0.24, -0.02, -1], [0.22, 0.0, 1], [-0.12, 0.04, 1], [0.06, 0.05, -1]]) { c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + 0.04, y0 + 0.05 * k, x0 + 0.08, y0 - 0.04 * k, x0 + 0.12, y0 + 0.02 * k); c.stroke(); }
  c.beginPath(); c.moveTo(0, 0.25); c.quadraticCurveTo(0.02, 0.17, -0.005, 0.1); c.stroke(); c.restore();
  blobP(); c.strokeStyle = INK; c.lineWidth = 0.028; c.stroke();
  // face on the front lobe
  const fx = (o.yaw ?? 0) * 0.08, ey = -0.04;
  if (o.shades) { shape(c, '#121018', () => { for (const sd of [-1, 1]) { c.moveTo(fx + sd * 0.025, ey + 0.035); c.lineTo(fx + sd * 0.14, ey + 0.04); c.quadraticCurveTo(fx + sd * 0.14, ey - 0.05, fx + sd * 0.08, ey - 0.045); c.quadraticCurveTo(fx + sd * 0.03, ey - 0.04, fx + sd * 0.025, ey + 0.035); } }, 0.012);
    line(c, '#121018', 0.02, () => { c.moveTo(fx - 0.03, ey + 0.03); c.lineTo(fx + 0.03, ey + 0.03); c.moveTo(fx - 0.14, ey + 0.035); c.lineTo(fx - 0.24, ey + 0.05); c.moveTo(fx + 0.14, ey + 0.035); c.lineTo(fx + 0.24, ey + 0.05); });
    line(c, 'rgba(255,255,255,.7)', 0.012, () => { c.moveTo(fx - 0.12, ey + 0.015); c.lineTo(fx - 0.08, ey - 0.02); c.moveTo(fx + 0.06, ey + 0.015); c.lineTo(fx + 0.1, ey - 0.02); }); }
  else for (const sd of [-1, 1]) { const x = fx + sd * 0.075; if (o.eyes === 'sleep') line(c, INK, 0.018, () => c.arc(x, ey + 0.02, 0.035, -2.45, -0.69)); else if (o.eyes === 'dizzy') { line(c, INK, 0.014, () => { for (let k = 0; k < 2; k++) { c.moveTo(x - 0.03, ey - 0.03 + k * 0.06); c.lineTo(x + 0.03, ey + 0.03 - k * 0.06); } }); } else if (o.eyes === 'happy') line(c, INK, 0.02, () => c.arc(x, ey - 0.02, 0.035, 0.6, 2.54)); else { c.fillStyle = INK; c.beginPath(); c.ellipse(x, ey, 0.022, 0.032, 0, 0, TAU); c.fill(); } }
  const my = -0.12, m = o.mouth ?? 'smile';
  if (m === 'smirk') line(c, INK, 0.018, () => { c.moveTo(fx - 0.05, my); c.quadraticCurveTo(fx + 0.01, my - 0.025, fx + 0.06, my + 0.02); });
  else if (m === 'o') { c.fillStyle = '#5a1020'; c.beginPath(); c.ellipse(fx, my, 0.025, 0.035, 0, 0, TAU); c.fill(); }
  else if (m === 'wave') line(c, INK, 0.016, () => { c.moveTo(fx - 0.05, my); for (let i = 1; i <= 4; i++) c.lineTo(fx - 0.05 + i * 0.025, my + (i % 2 ? 0.015 : -0.01)); });
  else if (m === 'grin') { shape(c, '#ffffff', () => { c.moveTo(fx - 0.07, my + 0.02); c.quadraticCurveTo(fx, my - 0.07, fx + 0.07, my + 0.02); }, 0.014); }
  else line(c, INK, 0.018, () => c.arc(fx, my + 0.04, 0.05, -2.2, -0.94));
  if (o.blush) for (const sd of [-1, 1]) { c.fillStyle = 'rgba(255,80,110,.45)'; c.beginPath(); c.ellipse(fx + sd * 0.15, ey - 0.06, 0.035, 0.02, 0, 0, TAU); c.fill(); }
  c.restore();
}
const brain = (key, x, y, z, pose, o = {}) => place(o.name ?? key, x, y, z, (g) => { o.under?.(g); const r = drawStick(g, CAST[key], {...pose, face: FACE.flat}); brainHead(g, r.head, {yaw: pose.yaw, ...o.b}); o.over?.(g, r); }, o);

/* ================= cameras ================= */
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip') => SHOTS.push({t0, set, env, keys, how});
const k = (t, p, l, f = 44) => [t, p, l, f];
const bx = BED.x, bz = BED.z;
// 1. 2 AM: dead-eyed scrolling, then the mass BGM and the sit-up
shot(0, 'room', 'night', [k(0, [0.6, 2.6, 5.6], [bx + 0.2, 0.7, bz], 46), k(S(2), [-0.4, 2.0, 3.9], [bx + 0.1, 0.75, bz], 42)], 'fade');
shot(S(2), 'room', 'night', [k(S(2), [-1.6, 1.7, 2.9], [bx - 0.3, 0.8, bz], 46), k(CUE.bgm1, [-1.8, 1.6, 2.7], [bx - 0.3, 0.85, bz], 46), k(CUE.bgm1 + 0.5, [-1.9, 1.1, 2.6], [bx - 0.05, 1.05, bz], 50), k(S(3), [-1.95, 1.05, 2.5], [bx - 0.05, 1.05, bz], 50)]);
shot(S(3), 'room', 'night', [k(S(3), [-1.7, 1.15, 2.2], [bx - 0.05, 1.15, bz], 50), k(S(4), [-1.9, 1.1, 1.9], [bx - 0.05, 1.15, bz], 48)]);
// 2. the 2 AM masterplan on the hologram
shot(S(4), 'stage', 'stageN', [k(S(4), [-0.9, 1.9, 9.0], [-1.3, 1.6, -0.6], 46), k(S(6), [-1.0, 1.9, 8.2], [-1.3, 1.65, -0.6], 46), k(at(6, 0.45), [-0.6, 1.9, 7.6], [-1.2, 1.4, -0.6], 48), k(S(7), [-0.6, 1.9, 7.8], [-1.2, 1.4, -0.6], 48)]);
// 3. 5 AM: the alarm, the hand, the snooze, the fast-forward
const NX = bx - 0.6 + 0.05, NZ = -2.25;
shot(S(7), 'room', 'dawn', [k(S(7), [0.4, 2.2, 4.4], [bx + 0.2, 0.7, bz - 0.4], 44), k(CUE.alarm, [-0.4, 1.8, 3.4], [bx + 0.1, 0.7, bz - 0.5], 42), k(S(8), [-0.8, 1.7, 3.0], [bx + 0.05, 0.75, bz - 0.5], 42)]);
shot(S(8), 'room', 'dawn', [k(S(8), [-1.1, 2.0, 2.9], [bx - 0.2, 0.8, bz - 0.7], 44), k(CUE.snooze + 0.3, [-1.4, 1.85, 2.4], [bx - 0.3, 0.8, bz - 0.8], 44), k(CUE.ff, [-1.4, 1.85, 2.4], [bx - 0.3, 0.8, bz - 0.8], 44), k(S(10), [-0.6, 2.4, 4.0], [bx + 0.1, 0.7, bz - 0.4], 44)]);
// 4. the scam: night brain throws the work at morning brain
shot(S(10), 'stage', 'stage', [k(S(10), [0.4, 2.2, 9.6], [0.35, 1.25, 0], 58), k(CUE.lift, [0.35, 2.1, 9.1], [0.3, 1.35, 0], 58), k(CUE.land + 0.6, [0.45, 2.3, 9.6], [0.4, 1.3, 0], 58), k(S(13), [0.5, 2.2, 9.2], [0.45, 1.25, 0], 58)]);
// 5. the beach: a free movie, free coins, a dusty dumbbell
shot(S(13), 'beach', 'beach', [k(S(13), [1.8, 2.2, 6.4], [0.0, 1.0, 0], 44), k(S(14), [1.4, 2.0, 5.6], [0.0, 1.4, 0], 44), k(S(15), [1.2, 2.2, 6.2], [0.0, 1.5, 0], 44), k(S(16), [1.6, 2.4, 6.8], [0.2, 1.2, 0], 46), k(CUE.web + 0.2, [3.4, 1.4, 4.0], [3.0, 0.4, 1.0], 40), k(S(17), [3.6, 1.1, 3.4], [3.2, 0.3, 1.0], 38)]);
// 6. 9:15 AM: guilt, the clown nose, the loop
shot(S(17), 'room', 'day', [k(S(17), [-0.6, 1.6, 3.4], [bx + 0.15, 0.9, bz + 0.3], 44), k(S(18), [-1.1, 1.4, 2.6], [bx + 0.15, 0.95, bz + 0.3], 42), k(S(19), [-1.3, 1.35, 2.3], [bx + 0.15, 0.95, bz + 0.3], 40)]);
shot(S(19), 'room', 'night', [k(S(19), [-1.0, 1.3, 3.0], [bx + 0.15, 1.3, bz + 0.3], 46), k(S(20), [-1.2, 1.25, 2.7], [bx + 0.15, 1.3, bz + 0.3], 46)]);
// 7. the fix: fake motivation, the phone ten feet away
shot(S(20), 'room', 'night', [k(S(20), [-0.7, 1.4, 3.6], [bx + 0.15, 0.95, bz + 0.3], 46), k(S(21), [-0.9, 1.3, 3.2], [bx + 0.15, 0.95, bz + 0.3], 46)]);
shot(S(21), 'room', 'dawn', [k(S(21), [-1.0, 4.6, 8.0], [-1.1, 0.4, -1.1], 66), k(S(23), [-0.9, 4.3, 7.4], [-1.0, 0.4, -1.1], 66)]);
// 8. caught: he turns and points at you
shot(S(23), 'room', 'night', [k(S(23), [-0.5, 1.5, 3.6], [bx + 0.15, 0.95, bz + 0.3], 44), k(CUE.point, [-1.2, 1.25, 2.5], [bx + 0.15, 1.05, bz + 0.3], 42), k(DURATION, [-1.3, 1.2, 2.2], [bx + 0.15, 1.05, bz + 0.3], 42)]);

function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}

/* ================= light for each place ================= */
const ENVS = {
  night: {sky: 'night', fog: ['#0c1024', 0.03], hemi: ['#5a6aa8', '#1a1420', 0.55], sun: ['#7a90e0', 0.45, [0.3, 0.8, 0.9]], tint: '#cfd4f0', ei: 0.35, lamp: 6, win: 'night'},
  dawn: {sky: 'dawn', fog: ['#e8d8d0', 0.012], hemi: ['#ffe8d8', '#6a5048', 1.2], sun: ['#ffd8b0', 1.6, [0.4, 0.7, 0.9]], tint: '#fff4ea', ei: 0.7, lamp: 0, win: 'dawn'},
  day: {sky: 'day', fog: ['#e8eef8', 0.008], hemi: ['#ffffff', '#7a6a60', 1.35], sun: ['#fff4e0', 2.0, [0.4, 0.8, 0.8]], tint: '#ffffff', ei: 0.8, lamp: 0, win: 'day'},
  stageN: {sky: 'stage', fog: ['#0c1024', 0.012], hemi: ['#6a7ac8', '#14121c', 0.8], sun: ['#a8b8ff', 0.9, [0.4, 0.9, 0.6]], tint: '#e4e8ff', ei: 0.45, lamp: 0},
  stage: {sky: 'stage', fog: ['#2a2838', 0.006], hemi: ['#ffffff', '#3a3448', 1.1], sun: ['#fff4e0', 1.6, [0.0, 0.9, 0.7]], tint: '#ffffff', ei: 0.6, lamp: 0},
  beach: {sky: 'day', fog: ['#cfe8f8', 0.008], hemi: ['#ffffff', '#c8a878', 1.3], sun: ['#fff0d8', 2.4, [0.5, 0.9, 0.6]], tint: '#ffffff', ei: 0.9, lamp: 0},
};
const RM = SETS.room.g.userData, ST = SETS.stage.g.userData, BE = SETS.beach.g.userData;
function windowView(kind, t) {   // the sky seen through the bedroom window
  const {c, g, t: tx} = RM.winS; const w = c.width, h = c.height; let gr = g.createLinearGradient(0, 0, 0, h);
  if (kind === 'night') { gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a3460'); } else if (kind === 'dawn') { gr.addColorStop(0, '#8ab4e8'); gr.addColorStop(0.7, '#ffd0a0'); gr.addColorStop(1, '#ffb080'); } else { gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#c8e8ff'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind === 'night') { for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,230,${0.3 + rr(i, 2) * 0.6})`; g.fillRect(rr(i, 1) * w, rr(i, 3) * h * 0.7, 2.5, 2.5); } g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(w * 0.72, h * 0.25, 40, 0, TAU); g.fill(); g.fillStyle = '#0a1030'; g.beginPath(); g.arc(w * 0.75, h * 0.23, 36, 0, TAU); g.fill(); }
  else { g.fillStyle = kind === 'dawn' ? '#fff0c0' : '#ffffff'; g.beginPath(); g.arc(w * 0.3, h * (kind === 'dawn' ? 0.62 : 0.25), 50, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y] of [[0.6, 0.3], [0.75, 0.35], [0.68, 0.24]]) { g.beginPath(); g.arc(w * x, h * y, 45, 0, TAU); g.fill(); } }
  g.fillStyle = kind === 'night' ? '#141a30' : '#5a7a6a'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 8; i++) g.lineTo(i * w / 8, h * (0.78 + rr(i, 5) * 0.1)); g.lineTo(w, h); g.fill();
  if (kind === 'night') for (let i = 0; i < 9; i++) if (rr(i, 7) > 0.6) { g.fillStyle = '#ffd880'; g.fillRect(rr(i, 8) * w, h * 0.9, 8, 10); }
  tx.needsUpdate = true;
}
let lastWin = '';
function light(name, setx, look) {
  const e = ENVS[name];
  scene.background = SKY[e.sky]; scene.environment = ENV[e.sky]; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 30);
  lamp.intensity = e.lamp; lamp.position.set(setx + bx - 0.78, 1.0, -2.2); RM.shade.material.emissiveIntensity = e.lamp ? 1.4 : 0;
  if (e.win && e.win !== lastWin) { windowView(e.win); lastWin = e.win; }
  TINT = e.tint; return e;
}

/* ================= story helpers ================= */
const lineOf = (t) => { for (let n = LINES.length; n >= 1; n--) if (t >= S(n)) return n; return 1; };
let SHAKE = 0;
const clockText = (t) => { const n = lineOf(t);
  if (n <= 3) return t < at(1, 0.55) ? '2:13' : '2:14';
  if (n >= 7 && n <= 9) { const f = span(t, CUE.ff, S(10) - 0.3); if (f <= 0) return '5:00'; const m = Math.round(lerp(300, 525, f)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
  if (n >= 17 && n <= 18) return '9:15'; if (n === 19) return t < S(19) + 0.8 ? '9:15' : '2:00'; if (n === 20) return '2:00'; if (n >= 21 && n <= 22) return '5:00';
  return t < CUE.freeze ? '12:47' : '??:??'; };
function analogFace(t, hh, mm, ring) {
  const {c, g, t: tx} = RM.alarm.userData.screen, w = c.width; g.fillStyle = '#fff8ec'; g.fillRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2);
  g.strokeStyle = '#17101a'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(Math.sin(a) * 96, -Math.cos(a) * 96); g.lineTo(Math.sin(a) * 112, -Math.cos(a) * 112); g.stroke(); }
  const ha = (hh % 12 + mm / 60) / 12 * TAU, ma = mm / 60 * TAU; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * 60, -Math.cos(ha) * 60); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * 92, -Math.cos(ma) * 92); g.stroke();
  g.fillStyle = '#d8342c'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.restore(); tx.needsUpdate = true;
}
// the hero in bed: lying (k=0) .. sitting up (k=1); head toward the headboard on the left
function inBed(t, o = {}) {
  const sit = o.sit ?? 0, x = bx + 0.05, z = bz + 0.15;
  place('hero', x, BED.top - 0.02, z, (c, a) => {
    if (o.aura) aura(c, t, o.aura, sit < 0.5 ? -0.4 : -0.05, sit < 0.5 ? 0.35 : 0.5, 0.5, 0.95);
    if (sit < 0.5) {   // lying, drawn on its side
      c.save(); c.translate(0.36, 0.28); c.rotate(Math.PI / 2);
      const r = drawStick(c, CAST.hero, rest({hip: [0, 0.46], yaw: 0, tilt: o.tilt ?? 0, hA: o.hA ?? [0.18, 0.86], eA: -1, hB: o.hB ?? [-0.14, 0.74], eB: 1, face: o.face ?? FACE.neutral, over: (cc, hh, head) => { if (o.phone) phone(cc, hh.A[0] + 0.02, hh.A[1] + 0.07, 0.3, 1); o.over?.(cc, hh, head); }}));
      c.restore();
      if (o.blanket !== 0) blanket(c, t, o.blanket ?? 1, o.lump);
    } else {
      blanket(c, t, 0.35);
      drawStick(c, CAST.hero, rest({hip: [-0.1, 0.06], yaw: 0.55, fA: [0.25, 0.04], fB: [0.18, 0.03], kA: 1, kB: 1, lean: o.lean ?? 0, tilt: o.tilt ?? 0, hA: o.hA ?? [0.05, 0.95], eA: -1, hB: o.hB ?? [-0.4, 0.38], eB: 1, face: o.face ?? FACE.neutral,
        over: (cc, hh, head) => { if (o.phone) phone(cc, hh.A[0] + 0.03, hh.A[1] + 0.06, 0.2, 1); if (o.eyes) glowEyes(cc, head, 0.55, o.eyes); o.over?.(cc, hh, head); }}));
    }
  }, {blob: false, ppu: 420, s: o.s ?? 1});
}
function blanket(c, t, cover, lump = 0) {   // cover 1 = up to the chin, 0.35 = bunched at the feet; lump 1 = buried completely
  const x0 = lerp(0.55, -0.42, clamp(cover)) - lump * 0.5, x1 = 0.74, br = 0.015 * Math.sin(t * 1.3), top = 0.36 + br;
  const P = () => { c.beginPath(); c.moveTo(x0 - 0.04, 0.0);
    if (lump) { c.bezierCurveTo(x0 - 0.08, 0.3, x0 + 0.05, 0.62, x0 + 0.3, 0.6); c.bezierCurveTo(x0 + 0.48, 0.58, x0 + 0.5, top + 0.05, x0 + 0.7, top); }
    else { c.bezierCurveTo(x0 - 0.06, top * 0.7, x0 + 0.05, top + 0.05, x0 + 0.25, top); }
    c.bezierCurveTo(x1 - 0.5, top - 0.04, x1 - 0.2, top * 0.75, x1 - 0.05, top * 0.5); c.quadraticCurveTo(x1 + 0.03, top * 0.25, x1 + 0.02, 0.0); c.closePath(); };
  c.save(); P(); c.fillStyle = '#3a6ab8'; c.fill(); c.clip(); c.globalAlpha = 0.3; line(c, '#ffffff', 0.025, () => { for (let i = 0; i < 9; i++) { const x = lerp(x0 - 0.1, x1, i / 8); c.moveTo(x, -0.02); c.lineTo(x - 0.08, 0.7); } }); c.restore();
  c.save(); P(); c.strokeStyle = INK; c.lineWidth = 0.022; c.stroke(); c.restore();
  if (!lump) line(c, '#e8eef8', 0.05, () => { c.moveTo(x0 - 0.02, 0.04); c.bezierCurveTo(x0 - 0.05, top * 0.6, x0 + 0.03, top, x0 + 0.2, top + 0.01); });
}
// the brains, the bubble, the future self
function nightBrain(t, x, z, pose, o = {}) { brain('ceo', x, 0, z, pose, {name: 'nb', b: {shades: 1, mouth: o.mouth ?? 'smirk', ...o.b}, ...o}); }
function lyingBrain(t, x, y, z, o = {}) {   // morning brain asleep on the sofa, or flattened under the boulder
  place('mb', x, y, z, (c) => {
    c.save(); c.translate(o.flat ? 0 : 0.55, 0.14); c.scale(1, o.flat ? 0.35 : 1); c.rotate(Math.PI / 2); c.translate(0, -0.18);
    const r = drawStick(c, CAST.pj, rest({yaw: 0, hA: [0.12, 0.35], eA: 1, hB: [-0.15, 0.4], eB: -1, face: FACE.flat})); brainHead(c, r.head, {eyes: o.flat ? 'dizzy' : 'sleep', mouth: o.flat ? 'wave' : 'o'});
    c.restore(); if (!o.flat) zzz(c, t, -0.6, 0.45); else for (let i = 0; i < 5; i++) { const a = t * 3 + i / 5 * TAU; c.save(); c.translate(Math.cos(a) * 0.35 - 0.05, 0.55 + Math.sin(a) * 0.08); star(c, 0.05, '#ffd23a'); c.restore(); }
  }, {blob: false, s: o.s ?? 1});
}
function star(c, r, col) { shape(c, col, () => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, rr2 = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } }, 0.01); }

/* ================= the places ================= */
const sparks = particles(SETS.stage.g, 80, '#ffe890', 0.03), dust = particles(SETS.stage.g, 40, '#d8c8b0', 0.09);
const rings = [...Array(4)].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 40), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0, toneMapped: false, depthWrite: false})); SETS.room.g.add(m); return m; });
const auraGlow = glowSprite(0, 0, 0, 2.5, SETS.room.g, '#ff8a2a', 0);
function soundRings(t, pos, on, r0 = 0.15, r1 = 0.7, per = 0.6) { rings.forEach((m, i) => { const u = ((t / per) + i / rings.length) % 1; m.visible = on > 0; m.position.set(...pos); m.lookAt(camera.position.x - setX, camera.position.y, camera.position.z); m.scale.setScalar(lerp(r0, r1, u)); m.material.opacity = on * (1 - u) * 0.9; }); }
function room(t, env) {
  const n = lineOf(t), U = RM;
  drawTime(U.dclock, clockText(t)); U.alarm.visible = n >= 7 && n <= 9; U.dclockG.visible = !U.alarm.visible; rings.forEach((m) => { m.visible = false; }); auraGlow.material.opacity = 0; glowL.intensity = 0; fill.intensity = 0; spot.intensity = 0;
  U.phone.position.y = DESK.top + 0.04; U.phone.rotation.set(0, 0, 0); U.phoneScreen.material.color.set('#203040');
  const fire = (k, x = bx + 0.05, y = 1.2, z = bz + 0.05) => { auraGlow.position.set(x, y, z - 0.2); auraGlow.scale.setScalar(2.6 + Math.sin(t * 9) * 0.2); auraGlow.material.opacity = 0.75 * k; glowL.position.set(setX + x, y + 0.4, z + 0.6); glowL.intensity = 9 * k; };
  const phoneLight = (k) => { fill.position.set(setX + bx - 0.2, 1.05, bz + 0.7); fill.intensity = 1.6 * k; };
  if (n <= 3) {   // 1. 2 AM
    const bgm = span(t, CUE.bgm1, CUE.bgm1 + 0.25), sit = span(t, CUE.sitUp + 0.15, CUE.sitUp + 0.55);
    phoneLight(1 - sit * 0.6); if (bgm > 0) { fire(bgm); spot.position.set(setX + bx + 0.1, 3.6, bz + 0.6); spot.target.position.set(setX + bx + 0.1, 0.5, bz); spot.intensity = 30 * bgm; SHAKE = t < CUE.bgm1 + 0.4 ? 0.02 : 0; }
    const scroll = Math.sin(t * 2.2) > 0.6 ? 0.02 : 0;
    if (sit < 0.5) inBed(t, {sit: 0, phone: 1, hA: [0.2, 0.9 + scroll], face: bgm > 0 ? face('shock', {}) : face('neutral', {eye: 'half', mouth: 'flat', py: 1}), blanket: 1 - sit, aura: bgm});
    else inBed(t, {sit: 1, aura: bgm, eyes: bgm, hA: n === 3 ? [0.22 + Math.sin(t * 6) * 0.03, 1.0] : [0.15, 0.95], hB: [-0.38, 0.45], lean: n === 3 ? -0.05 : 0, face: face('shout', {brow: 1, talk: talk(t, n === 3 && t < LINES[2][1])})});
  } else if (n <= 9) {   // 3. 5 AM
    const ringOn = t > CUE.alarm && t < CUE.snooze ? 1 : 0, shake = ringOn ? Math.sin(t * 70) : 0, A = U.alarm.userData;
    U.alarm.rotation.z = shake * 0.05; U.alarm.position.y = 0.6 + Math.abs(shake) * 0.015; A.hammer.rotation.z = shake * 0.8;
    const press = span(t, CUE.snooze - 0.05, CUE.snooze + 0.05) * (1 - span(t, CUE.snooze + 0.25, CUE.snooze + 0.4)); A.button.position.y = 0.76 - press * 0.03;
    const ff = span(t, CUE.ff, S(10) - 0.3), mm = 300 + 225 * ff; analogFace(t, Math.floor(mm / 60), mm % 60, ringOn);
    soundRings(t, [NX, 1.0, NZ + 0.15], ringOn, 0.2, 0.75, 0.45);
    if (ff > 0) { hemi.intensity *= 1 + ff * 0.3; sun.intensity *= 1 + ff * 0.5; }
    // the hand: out from under the blanket, to the button, back in
    const reach = span(t, S(8) + 0.4, CUE.snooze) * (1 - span(t, CUE.snooze + 0.35, CUE.snooze + 1.1));
    const tgt = cardPt('hero', bx + 0.05, BED.top - 0.02, bz + 0.15, [NX, 0.6 + 0.76 * 0.55 + 0.03, NZ + 0.05 + 0.08 * 0.55]);
    inBed(t, {sit: 0, blanket: 1, lump: 1, face: FACE.sleep, hA: [0.1, 0.3], hB: [-0.1, 0.3], over: undefined});
    const a = actors.hero; if (reach > 0.01) { const c = a.g, sx = -0.62, sy = 0.5, wob = Math.sin(t * 7) * 0.02 * (1 - reach);
      const hx = lerp(sx, tgt[0], reach), hy = lerp(sy, tgt[1], reach) + Math.sin(reach * Math.PI) * 0.12 + wob, ex = lerp(sx, hx, 0.5) - 0.05, ey = Math.max(sy, hy) + 0.06;
      line(c, INK, 0.042, () => { c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx, hy); }); line(c, '#4a62c8', 0.09, () => { c.moveTo(sx, sy); c.lineTo(lerp(sx, ex, 0.45), lerp(sy, ey, 0.45)); }); c.beginPath(); c.arc(hx, hy, 0.05, 0, TAU); c.fillStyle = INK; c.fill();
      shape(c, '#3a6ab8', () => c.ellipse(sx, sy - 0.01, 0.07, 0.05, 0, 0, TAU), 0.02); a.tx.needsUpdate = true; }
    if (t > CUE.snooze + 1.1) { const c = a.g; zzz(c, t, -0.3, 0.35, 1); a.tx.needsUpdate = true; }
  } else if (n <= 19) {   // 6. 9:15 AM guilt, then the loop back to 2 AM
    const loop = n === 19 ? span(t, S(19) + 0.6, S(19) + 1.1) : 0;
    if (n === 19 && loop > 0.5) { fire(1); inBed(t, {sit: 1, aura: 1, eyes: 1, hA: [0.15, 0.95], face: face('shout', {brow: 1})}); }
    else { const pull = n === 17 ? 0.5 + 0.5 * Math.sin(t * 9) : 0, cons = n >= 18 ? span(t, S(18), S(18) + 0.4) : 0, nose = span(t, CUE.nose, CUE.nose + 0.25);
      const hA = n === 17 ? [0.2 + pull * 0.04, 0.98 + pull * 0.03] : [0.32, 0.62 + Math.sin(t * 3) * 0.03], hB = n === 17 ? [-0.22 - pull * 0.04, 0.98 + pull * 0.03] : [-0.3, 0.42];
      inBed(t, {sit: 1, hA, hB, tilt: n === 17 ? Math.sin(t * 4) * 0.05 : 0, face: n === 17 ? face('cry', {talk: talk(t, t < LINES[16][1]), tears: 1}) : face(cons > 0.5 ? 'laugh' : 'sad', {talk: talk(t, t < at(18, 0.42))}),
        over: (c, h, head) => { messyHair(c, head); clownNose(c, head, 0.55, nose); if (n === 18) phone(c, h.A[0] + 0.03, h.A[1] + 0.06, 0.2, 1); }}); }
  } else if (n === 20) {   // 7a. the fake motivation
    const fk = span(t, CUE.fake, CUE.fake + 0.35); fire(1 - fk);
    inBed(t, {sit: 1, aura: 1 - fk, eyes: 1 - fk, hA: fk > 0.5 ? [0.3, 0.5] : [0.15, 0.95], face: fk > 0.5 ? face('shock', {}) : face('shout', {brow: 1}), over: (c, h, head) => { if (fk > 0) { c.save(); c.globalAlpha = fk; for (let i = 0; i < 4; i++) { const u = ((t - CUE.fake) * 0.6 + i / 4) % 1; c.fillStyle = 'rgba(120,116,130,.5)'; c.beginPath(); c.arc(head[0] - 0.3 + i * 0.2 + Math.sin(u * 5) * 0.05, 0.4 + u * 0.9, 0.08 + u * 0.08, 0, TAU); c.fill(); } c.restore(); } }});
  } else if (n <= 22) {   // 7b. ten feet: ring, walk, awake
    const ring = t > CUE.ring && t < CUE.off ? 1 : 0, vib = ring ? Math.sin(t * 80) : 0;
    U.phone.position.y = DESK.top + 0.04 + Math.abs(vib) * 0.01; U.phone.rotation.y = vib * 0.15; U.phoneScreen.material.color.set(ring ? '#8affb0' : t > CUE.off ? '#203040' : '#5a7a9a');
    soundRings(t, [DESK.x - 0.1, DESK.top + 0.2, DESK.z + 0.15], ring, 0.1, 0.55, 0.35);
    const getUp = CUE.ring + 0.6, start = getUp + 0.5, walkEnd = CUE.off - 0.2;
    if (t < getUp) inBed(t, {sit: 0, blanket: 1, face: ring ? face('angry', {eye: 'line'}) : FACE.sleep, over: (c, h, head) => { if (!ring) zzz(c, t, head[0] + 0.1, head[1] + 0.2); }});
    else {
      const w = span(t, start, walkEnd), p0 = [bx + 1.35, bz + 0.85], p1 = [DESK.x - 0.55, DESK.z + 0.85], x = lerp(p0[0], p1[0], w), z = lerp(p0[1], p1[1], w), awake = span(t, CUE.off + 0.1, CUE.off + 0.5);
      const reachP = span(t, walkEnd - 0.1, CUE.off);
      const pose = t < start ? rest({yaw: 0.5, lean: 0.1, hA: [0.25, 0.4], hB: [-0.2, 0.42], face: face('angry', {eye: 'line'}), over: (c, h, head) => messyHair(c, head)})
        : w < 1 ? walking((t - start) * 1.2, {yaw: 0.6, lean: 0.12, face: face('angry', {eye: 'half'}), over: (c, h, head) => messyHair(c, head)})
        : rest({yaw: 0.6, hA: awake > 0 ? [0.36, 1.0] : [0.32 + reachP * 0.12, 0.6 - reachP * 0.1], eA: -1, hB: awake > 0 ? [-0.36, 1.0] : [-0.2, 0.45], eB: 1, face: awake > 0.3 ? face('shock', {eye: 'wide', py: 0.3}) : face('angry', {eye: 'half'}), over: (c, h, head) => { messyHair(c, head); if (awake > 0) { c.save(); c.globalAlpha = awake; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(c, '#ffd23a', 0.025, () => { c.moveTo(head[0] + Math.cos(a) * 0.38, head[1] + Math.sin(a) * 0.36); c.lineTo(head[0] + Math.cos(a) * 0.5, head[1] + Math.sin(a) * 0.48); }); } c.restore(); } }});
      person('hero', x, 0, z, pose, {name: 'heroW', ppu: 360});
      inBed(t, {sit: 0, blanket: 1, s: 0.001});   // empty bed: the card is hidden by its tiny scale
      if (awake > 0) { const c = actors.heroW.g; c.save(); c.globalAlpha = 1 - awake; zzz(c, t * 3, -0.1, 1.3, 1); c.restore(); }
    }
  } else {   // 8. caught at midnight
    const fr = t > CUE.freeze, turn = span(t, CUE.freeze + 0.2, CUE.freeze + 0.9), pt = span(t, CUE.point - 0.2, CUE.point + 0.2), laugh = t > CUE.caught;
    phoneLight(1);
    inBed(t, {sit: 1, hA: pt > 0 ? [lerp(0.15, 0.36, pt), lerp(0.85, 0.42, pt)] : [0.15, fr ? 0.85 : 0.85 + Math.sin(t * 2.2) * 0.01], hB: [-0.38, 0.42], tilt: laugh ? Math.sin(t * 8) * 0.04 : 0,
      face: laugh ? face('laugh', {}) : turn > 0.5 ? face('sneak', {px: -0.6}) : face('neutral', {eye: 'half', mouth: 'flat', py: -1}),
      over: (c, h, head) => { if (pt <= 0) phone(c, h.A[0] + 0.03, h.A[1] + 0.06, 0.2, 1); else { c.save(); c.translate(...h.A); c.scale(1 + pt * 1.4, 1 + pt * 1.4); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 0.055, 0, TAU); c.fill(); for (const a of [-1.3, -0.6, 0.1, 0.8]) line(c, '#ffd23a', 0.014, () => { c.moveTo(Math.cos(a) * 0.08, Math.sin(a) * 0.08); c.lineTo(Math.cos(a) * 0.13, Math.sin(a) * 0.13); }); c.restore(); phone(c, h.B[0], h.B[1] + 0.05, -0.4, 1); } }});
  }
}
function stage(t, env) {
  const n = lineOf(t), U = ST;
  U.boulder.visible = false; U.promises.forEach((m) => { m.visible = false; }); sparks.count = 0; dust.count = 0; U.holoM.visible = n <= 6; U.beam.visible = n <= 6; U.ped.forEach((m) => { m.visible = n <= 6; });
  if (n <= 6) {   // 2. the masterplan
    holo(t); const tickAt = [CUE.tick1, CUE.tick2, CUE.tick3, CUE.tick4];
    const L = []; tickAt.forEach((t0, i) => { const d = t - t0; if (d < 0 || d > 0.7) return; for (let j = 0; j < 14; j++) { const a = rr(j, i) * TAU, r = d * (0.6 + rr(j, i + 3) * 0.6); L.push([-0.4 + Math.cos(a) * r, 2.85 - i * 0.48 + Math.sin(a) * r * 0.7, -1.1, 1 - d / 0.7]); } }); setInst(sparks, L);
    const tickPose = tickAt.some((t0) => t > t0 - 0.25 && t < t0 + 0.15), point = n <= 5;
    nightBrain(t, -2.35, 0.8, rest({yaw: 0.5, hA: point ? (tickPose ? [0.46, 1.0] : [0.4, 0.85]) : [0.3, 0.5], eA: -1, hB: [-0.2, 0.42], eB: 1}), {b: {mouth: n <= 5 ? 'grin' : 'smirk'}, over: (c, r) => { if (point) { c.save(); c.translate(...r.hands.A); c.rotate(0.6); shape(c, '#ffd23a', () => c.rect(-0.012, 0, 0.024, 0.16), 0.01); c.restore(); } }});
    // the hero flexes slowly behind the board
    const fl = 0.5 + 0.5 * Math.sin(t * 1.6);
    if (n <= 5) person('hero', -0.35, 0, -2.3, rest({yaw: 0.1, hA: [0.34, 0.62 + fl * 0.12], eA: -1, hB: [-0.34, 0.62 + fl * 0.12], eB: 1, face: face('proud', {}), over: (c, h) => { for (const hh of [h.A, h.B]) shape(c, '#ffffff', () => c.ellipse(hh[0] * 0.75, hh[1] - 0.08, 0.06 + fl * 0.015, 0.05, 0, 0, TAU), 0.014); }}), {s: 0.8, name: 'heroFlex'});
    // the future self bows
    if (n === 6) { const bow = span(t, CUE.bow - 0.3, CUE.bow + 0.3), app = span(t, S(6) + 0.3, S(6) + 0.8);
      if (app > 0) person('gold', -0.35, 0, 0.9, rest({yaw: -0.4, lean: bow * 0.45, hA: [0.04, 0.72], hB: [-0.04, 0.72], eA: -1, eB: 1, face: face('happy' in FACE ? 'calm' : 'calm', {eye: 'happy'}), over: (c, h, head) => { c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#fff2a0'; c.lineWidth = 0.02; c.beginPath(); c.arc(head[0], head[1] + 0.33, 0.14, 0, TAU); c.stroke(); c.restore(); }}), {name: 'future', s: 0.95 * app, tint: '#fff6dc'}); }
  } else {   // 4. the scam
    const lift = span(t, CUE.lift, CUE.lift + 0.5), u = clamp((t - CUE.toss) / (CUE.land - CUE.toss)), landed = t >= CUE.land;
    const A = [-1.6, 2.0, 0.4], B = [1.85, 1.0, -0.3];
    let bp = A; if (t < CUE.toss) bp = [A[0] + 0.05, lerp(1.0, 2.0, lift), A[2]]; else if (!landed) bp = [lerp(A[0], B[0], u), lerp(A[1], B[1], u) + Math.sin(u * Math.PI) * 1.5, lerp(A[2], B[2], u)]; else bp = B;
    U.boulder.visible = n >= 11; U.boulder.position.set(...bp); U.boulder.rotation.set(0, 0, landed ? -2.2 : -u * 2.2); U.tag.rotation.z = landed ? 2.2 : u * 2.2;
    const d = t - CUE.land; if (d > 0 && d < 0.8) { const L = []; for (let j = 0; j < 30; j++) { const a = rr(j, 4) * TAU, r = d * (1 + rr(j, 5) * 1.5); L.push([B[0] + Math.cos(a) * r, 0.1 + Math.sin(d * 4) * 0.2 * rr(j, 6), B[2] + Math.sin(a) * r * 0.6, 1 - d / 0.8]); } setInst(dust, L); }
    SHAKE = d > 0 && d < 0.35 ? 0.06 * (1 - d / 0.35) : 0;
    const carry = n >= 11 && t < CUE.toss + 0.15, throwP = span(t, CUE.toss - 0.1, CUE.toss + 0.15);
    // promises from someone else's pocket
    if (n === 12) { U.promises.forEach((m, i) => { const t0 = CUE.promises + i * 0.35, v = clamp((t - t0) / 0.8); if (t < t0) return; m.visible = true; const tx = B[0] - 0.6 + rr(i, 1) * 1.2, ty = 1.5 + i * 0.07, tz = B[2] + rr(i, 2) * 0.5; m.position.set(lerp(-1.3, tx, v), lerp(1.2, ty, v) + Math.sin(v * Math.PI) * 1.4, lerp(0.5, tz, v)); m.rotation.set(v < 1 ? t * 5 + i : -1.2 + rr(i, 3) * 0.4, rr(i, 4), v < 1 ? t * 3 : rr(i, 5)); }); }
    const toss12 = n === 12 && t > CUE.promises ? Math.sin((t - CUE.promises) * TAU / 0.35) : 0;
    nightBrain(t, -1.6, 0.4, carry ? rest({yaw: 0.4, hA: [0.2, lerp(0.5, 1.15, lift)], hB: [-0.2, lerp(0.5, 1.15, lift)], eA: -1, eB: 1, fA: [0.18, 0.02], fB: [-0.18, 0.02], kA: 1, kB: -1})
      : n === 10 ? rest({yaw: 0.4, hA: [0.08, 0.62], hB: [-0.06, 0.55], eA: -1, eB: 1}) : n === 11 ? rest({yaw: 0.4, lean: -0.1 + throwP * 0.2, hA: [0.45, 0.95], hB: [0.3, 0.9], eA: -1, eB: -1})
      : rest({yaw: 0.4, hA: [0.42, 0.75 + toss12 * 0.12], eA: -1, hB: [-0.15, 0.4], eB: 1, over: undefined}), {b: {mouth: carry ? 'grin' : 'smirk'}, over: (c, r) => { if (n === 12) { c.save(); c.translate(r.hands.B[0], r.hands.B[1]); shape(c, '#7a4a2a', () => c.roundRect(-0.08, -0.06, 0.16, 0.1, 0.02), 0.012); line(c, '#ffd23a', 0.01, () => { c.moveTo(-0.06, 0.0); c.lineTo(0.06, 0.0); }); c.restore(); } }});
    lyingBrain(t, 1.95, 0.5, 0.8, {flat: landed});
  }
}
function holo(t) {   // the glowing 2 AM checklist
  const {c, g, t: tx} = ST.holo, w = c.width; g.clearRect(0, 0, w, w); const fl = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7);
  g.globalAlpha = fl; g.fillStyle = 'rgba(40,160,255,.22)'; g.beginPath(); g.roundRect(20, 20, w - 40, w - 40, 40); g.fill(); g.lineWidth = 10; g.strokeStyle = '#5ad8ff'; g.stroke();
  g.strokeStyle = 'rgba(120,220,255,.15)'; g.lineWidth = 2; for (let y = 40; y < w; y += 14) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); }
  g.fillStyle = '#d8f6ff'; g.font = '700 84px BT2, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('రేపటి PLAN', w / 2, 120);
  const rows = [['alarm', '5:00 AM Wake up', CUE.tick1], ['dumbbell', 'Gym: ఇనుము వంచేయాలి', CUE.tick2], ['oil', 'No Oil Food', CUE.tick3], ['book', '10 Hours Focus', CUE.tick4]];
  rows.forEach(([ic, txt, t0], i) => { const y = 280 + i * 190, a = clamp((t - (t0 - 0.6)) / 0.4); if (a <= 0) return; g.save(); g.globalAlpha = fl * a; g.translate(0, (1 - a) * 30);
    hIcon(g, ic, 140, y, 110); g.fillStyle = '#ffffff'; g.font = '700 54px BT2, sans-serif'; g.textAlign = 'left'; g.fillText(txt, 215, y + 6);
    const tk = clamp((t - t0) / 0.25); g.strokeStyle = '#ffd23a'; g.lineWidth = 8; g.strokeRect(w - 140, y - 40, 80, 80); if (tk > 0) { g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(w - 128, y); g.lineTo(w - 128 + 26 * Math.min(1, tk * 2), y + 26 * Math.min(1, tk * 2)); if (tk > 0.5) g.lineTo(w - 102 + 50 * (tk - 0.5) * 2, y + 26 - 60 * (tk - 0.5) * 2); g.stroke(); } g.restore(); });
  g.globalAlpha = 1; tx.needsUpdate = true;
}
function hIcon(g, ic, x, y, s) {   // cyan line icons for the hologram
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.strokeStyle = '#8ae8ff'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round';
  if (ic === 'alarm') { g.beginPath(); g.arc(0, 4, 36, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0, 4); g.lineTo(0, -18); g.moveTo(0, 4); g.lineTo(16, 12); g.stroke(); for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 30, -32, 14, Math.PI, TAU); g.stroke(); } }
  else if (ic === 'dumbbell') { g.beginPath(); g.moveTo(-40, 0); g.lineTo(40, 0); g.stroke(); for (const sd of [-1, 1]) g.strokeRect(sd * 30 - 8, -22, 16, 44); }
  else if (ic === 'oil') { g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(28, 4, 0, 34); g.quadraticCurveTo(-28, 4, 0, -36); g.stroke(); g.strokeStyle = '#ff6a6a'; g.beginPath(); g.moveTo(-36, -36); g.lineTo(36, 36); g.stroke(); }
  else { g.strokeRect(-34, -26, 68, 52); g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 26); g.moveTo(-24, -12); g.lineTo(-8, -12); g.moveTo(-24, 2); g.lineTo(-8, 2); g.stroke(); }
  g.restore();
}
function beach(t) {
  const n = lineOf(t), U = BE;
  U.foam.position.z = -6.1 + Math.sin(t * 0.9) * 0.25; U.foam.material.opacity = 0.5 + 0.3 * Math.sin(t * 0.9 + 1);
  const sip = n === 13 && (t % 3) < 1.0;
  const bub = n >= 14 ? span(t, S(14) + 0.2, S(14) + 0.6) * (1 - span(t, CUE.coins + 0.1, CUE.coins + 0.4)) : 0, happy = n >= 14 && n <= 15;
  // the brain lounging (drawn reclined on the chair)
  place('chillB', 0.1, 0.36, 0.05, (c) => {
    c.save(); c.translate(-0.1, 0.0); c.rotate(0.95);
    const r = drawStick(c, CAST.chill, rest({hip: [0.0, 0.08], yaw: 0, fA: [0.5, 0.05], fB: [0.46, 0.0], kA: -1, kB: -1, hA: sip ? [0.05, 0.55] : [0.25, 0.6], eA: -1, hB: [-0.24, 0.55], eB: 1, face: FACE.flat}));
    c.restore();
  }, {blob: false});
  // simpler and readable: draw the brain upright-ish leaning back, as a separate pass
  const a = actors.chillB; { const c = a.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, a.cv.width, a.cv.height); c.translate(a.cv.width / 2, a.cv.height - FOOT * a.ppu); c.scale(a.ppu, -a.ppu); c.lineJoin = c.lineCap = 'round';
    c.save(); c.translate(-0.15, 0.02); c.rotate(-0.75);
    const r = drawStick(c, CAST.chill, rest({hip: [0, 0.06], yaw: 0.3, fA: [0.48, 0.18], fB: [0.42, 0.12], kA: 1, kB: 1, hA: sip ? [0.02, 0.62] : [0.36, 0.42], eA: -1, hB: [-0.3, 0.75], eB: 1, face: FACE.flat}));
    brainHead(c, r.head, {shades: !happy, eyes: happy ? 'happy' : undefined, mouth: happy ? 'grin' : sip ? 'o' : 'smile', blush: n === 15, yaw: 0.3});
    if (!sip) { c.save(); c.translate(...r.hands.A); shape(c, 'rgba(255,170,60,.9)', () => c.rect(-0.04, -0.02, 0.08, 0.13), 0.01); line(c, '#ff4a6a', 0.012, () => { c.moveTo(0.01, 0.1); c.lineTo(-0.03, 0.2); }); c.restore(); }
    else { c.save(); c.translate(r.head[0] - 0.02, r.head[1] - 0.2); shape(c, 'rgba(255,170,60,.9)', () => c.rect(-0.04, -0.13, 0.08, 0.13), 0.01); line(c, '#ff4a6a', 0.012, () => { c.moveTo(0.0, 0.0); c.lineTo(0.0, 0.06); }); c.restore(); }
    c.restore(); a.tx.needsUpdate = true; }
  // the thought bubble: a dream movie of a six-pack and stacks of cash
  if (bub > 0) place('bubble', -0.4, 1.25, 0.2, (c) => {
    c.save(); c.translate(0.2, 0.75); c.scale(bub, bub);
    for (const [x, y, r] of [[-0.45, -0.6, 0.05], [-0.38, -0.47, 0.08]]) shape(c, '#ffffff', () => c.arc(x, y, r, 0, TAU), 0.02);
    shape(c, '#ffffff', () => { for (let i = 0; i <= 14; i++) { const a2 = i / 14 * TAU; c.lineTo(Math.cos(a2) * 0.62 * (1 + 0.08 * Math.sin(a2 * 7) ** 2), Math.sin(a2) * 0.4 * (1 + 0.08 * Math.sin(a2 * 7) ** 2)); } }, 0.025);
    // six-pack hero, flexing
    c.save(); c.translate(-0.22, -0.32); c.scale(0.62, 0.62);
    drawStick(c, {...CAST.hero, top: 'shirt', c1: '#f0c8a0', c2: '#f0c8a0', check: null}, rest({hA: [0.36, 0.72], hB: [-0.36, 0.72], eA: -1, eB: 1, face: face('proud', {}), under: (cc) => { for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) shape(cc, '#e0a878', () => cc.roundRect(sd * 0.065 - 0.05, 0.1 + i * 0.09, 0.1, 0.075, 0.02), 0.01); }}));
    c.restore();
    // cash stacks
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) { c.save(); c.translate(0.12 + j * 0.13 + i * 0.065, -0.2 + i * 0.07); shape(c, '#5ab85a', () => c.rect(-0.06, 0, 0.12, 0.06), 0.012); line(c, '#e8f8d0', 0.01, () => { c.moveTo(-0.06, 0.03); c.lineTo(0.06, 0.03); }); c.restore(); }
    c.fillStyle = '#2a8a3a'; c.font = '700 0.1px BT2, sans-serif'; c.save(); c.translate(0.28, 0.15); c.scale(1, -1); c.textAlign = 'center'; c.fillText('6 నెలల్లో', 0, 0); c.restore();
    c.restore();
  }, {blob: false, ppu: 380, s: 1.1});
  // coins
  const C = U.coins; C.count = 0;
  if (n >= 15) { const L = []; for (let i = 0; i < 46; i++) { const t0 = CUE.coins + i * 0.07, d = t - t0; if (d < 0) continue; const x = -0.2 + (rr(i, 1) - 0.5) * 1.0, z = 0.05 + (rr(i, 2) - 0.5) * 0.6, y0 = 3.2, yEnd = 0.45 + rr(i, 3) * 0.15 + Math.floor(i / 12) * 0.03;
    const y = Math.max(yEnd, y0 - 6 * d * d); L.push([x, y, z, 1, 1, y > yEnd ? d * 6 + i : 0.2 * (rr(i, 4) - 0.5), y > yEnd ? d * 4 : 0.3 * (rr(i, 5) - 0.5)]); } setInst(C, L); }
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
  else if (name === 'fire') { c.strokeStyle = '#17101a'; c.lineWidth = 7; for (const [col, k] of [['#ff4a1a', 1], ['#ffc83a', 0.55]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 46 * k); c.bezierCurveTo(-40 * k, 40 * k, -40 * k, -10 * k, -12 * k, -46 * k); c.quadraticCurveTo(-6 * k, -16 * k, 6 * k, -12 * k); c.quadraticCurveTo(10 * k, -34 * k, 22 * k, -40 * k); c.bezierCurveTo(44 * k, -8 * k, 40 * k, 40 * k, 0, 46 * k); c.fill(); if (k === 1) c.stroke(); } }
  else if (name === 'clock') { c.fillStyle = '#fff8ec'; c.strokeStyle = '#17101a'; c.lineWidth = 8; c.beginPath(); c.arc(0, 4, 40, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -20); c.moveTo(0, 4); c.lineTo(16, 14); c.stroke(); c.fillStyle = '#e8342c'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 30, -34, 13, Math.PI, TAU); c.fill(); c.stroke(); } }
  else if (name === 'skull') { c.fillStyle = '#fbf8f2'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, -8, 38, Math.PI * 0.8, Math.PI * 2.2); c.lineTo(24, 34); c.lineTo(-24, 34); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#17101a'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 15, -4, 10, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(0, 8); c.lineTo(-5, 17); c.lineTo(5, 17); c.fill(); for (const xx of [-10, 0, 10]) c.fillRect(xx - 2, 25, 4, 9); }
  else if (name === 'clown') { c.fillStyle = '#fbf8f2'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e8342c'; c.beginPath(); c.arc(0, 4, 12, 0, TAU); c.fill(); c.fillStyle = '#ff8a2a'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 38, -20, 16, 0, TAU); c.fill(); } c.fillStyle = '#17101a'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 14, -12, 5, 0, TAU); c.fill(); } c.strokeStyle = '#e8342c'; c.lineWidth = 7; c.beginPath(); c.arc(0, 14, 16, 0.3, Math.PI - 0.3); c.stroke(); }
  else if (name === 'laugh') { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 15, -10, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } c.fillStyle = '#5a1020'; c.beginPath(); c.moveTo(-24, 6); c.quadraticCurveTo(0, 40, 24, 6); c.closePath(); c.fill(); c.fillStyle = '#7fd0ff'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 34, 2, 7, 11, 0, 0, TAU); c.fill(); } }
  else if (name === 'brain') { c.fillStyle = '#f48aa8'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 44, 34, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(140,30,70,.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 30); c.moveTo(-30, -8); c.quadraticCurveTo(-18, -22, -8, -8); c.moveTo(10, 6); c.quadraticCurveTo(22, -10, 32, 6); c.stroke(); }
  else if (name === 'coin') { c.fillStyle = '#ffc83a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#c88a10'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.stroke(); }
  else if (name === 'web') { c.strokeStyle = '#ffffff'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i / 8 * TAU) * 44, Math.sin(i / 8 * TAU) * 44); c.stroke(); } for (const r of [14, 26, 38]) { c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(Math.cos(i / 8 * TAU) * r, Math.sin(i / 8 * TAU) * r); c.stroke(); } }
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
const HEADERS = [[1, ['రాత్రి 2 గంటల CEO మోడ్ ', {i: 'fire'}]], [4, ['2 AM Masterplan']], [7, ['పొద్దున్న 5 గంటల సీన్ ', {i: 'clock'}]], [10, ['Night Brain చేసే స్కామ్! ', {i: 'brain'}]], [13, ['జీరో కష్టం, ఫుల్ Dopamine']], [17, ['సేమ్ స్క్రిప్ట్, డైలీ రిపీట్']], [20, ['దీనికి సింపుల్ మందు ', {i: 'ok'}]], [23, ['నిజం చెప్పు... టైమ్ ఎంత?']]];
function header(t) {
  let h = HEADERS[0]; for (const x of HEADERS) if (t >= S(x[0])) h = x;
  const t0 = S(h[0]) + 0.15, sz = fitSize(h[1], 62, W * 0.8);
  row(h[1], CXs, H * 0.125, sz, {scale: pop(t, t0), bg: 'rgba(14,12,28,.82)', edge: '#ffd23a'});
}
const project = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function overlays(t) {
  const n = lineOf(t);
  header(t);
  if (n <= 3) row([{i: 'clock'}, clockText(t) + ' AM'], CXs, H * 0.21, 54, {scale: pop(t, 0.4), bg: 'rgba(14,12,28,.85)', color: '#ff7a6a'});
  if (n === 3) bubble(t, 'రేపటినుంచి నా రేంజ్ చూపిస్తా!', S(3) + 0.1, H * 0.3, {fire: 1});
  if (n >= 7 && n <= 9) { const ff = t > CUE.ff; row([{i: ff ? 'clock' : 'clock'}, clockText(t) + ' AM'], CXs, H * 0.21, 54, {scale: pop(t, S(7) + 0.4), bg: ff ? 'rgba(200,120,20,.92)' : 'rgba(14,12,28,.85)', color: '#ffffff'});
    if (t > CUE.snooze) { const cnt = 1 + Math.min(6, Math.floor(span(t, CUE.ff, S(10) - 0.5) * 6.99)), bl = Math.sin(t * 12) > 0; row(['SNOOZE x' + cnt + ' ', {i: 'skull'}], CXs, H * 0.64, 60, {scale: pop(t, CUE.snooze + 0.05), bg: bl ? 'rgba(210,30,30,.95)' : 'rgba(150,10,10,.95)', edge: '#ffffff'}); } }
  if (n >= 10 && n <= 12) { const [lx] = project(V([setX - 1.6, 2.6, 0.4])), [rx] = project(V([setX + 1.95, 2.6, 0.3]));
    row(['Night Brain = CEO'], clamp(lx, W * 0.26, W * 0.4), H * 0.235, 46, {scale: pop(t, S(10) + 0.5), bg: 'rgba(20,28,72,.92)', edge: '#8ab0ff'});
    row(['Morning Brain = Bill కట్టేవాడు'], clamp(rx, W * 0.5, W * 0.55), H * 0.305, 46, {scale: pop(t, S(10) + 1.2), bg: 'rgba(210,150,20,.95)', edge: '#ffffff', color: '#1a1020'}); }
  if (n >= 15 && n <= 16 && t < CUE.web + 0.2) { meter(t); for (let i = 0; i < 4; i++) { const t0 = CUE.coins + 0.3 + i * 0.55, d = t - t0; if (d < 0 || d > 1.3) continue; row(['DOPAMINE +100'], CXs + (i % 2 ? 150 : -150), H * (0.42 - d * 0.06 + (i % 2) * 0.05), 50, {scale: pop(t, t0) * (1 - span(t, t0 + 1.0, t0 + 1.3)), bg: 'rgba(30,150,70,.92)', edge: '#ffd23a'}); } }
  if (n === 16 && t > CUE.web + 0.2) row(['Actual Work = 0% ', {i: 'web'}], CXs, H * 0.3, 54, {scale: pop(t, CUE.web + 0.3), bg: 'rgba(40,38,48,.92)', edge: '#c8c4d0'});
  if (n >= 17 && n <= 18) row([{i: 'clock'}, '9:15 AM'], CXs, H * 0.21, 52, {scale: pop(t, S(17) + 0.3), bg: 'rgba(200,120,20,.92)'});
  if (n === 18 && t > CUE.nose) row(['రేపటినుంచి పక్కా! ', {i: 'clown'}], CXs, H * 0.64, 58, {scale: pop(t, CUE.nose + 0.1), bg: 'rgba(14,12,28,.88)', edge: '#ff8a2a'});
  if (n === 19) wheel(t);
  if (n >= 20 && n <= 22) rulesCard(t);
  if (n === 20 && t > CUE.fake) stamp(t);
  if (n >= 21 && n <= 22 && t > CUE.arrow) tenFeet(t);
  if (n >= 23) { if (t > at(23, 0.35)) row([{i: 'clock'}, '??:?? AM'], CXs, H * 0.21, 60, {scale: pop(t, at(23, 0.35)), bg: 'rgba(14,12,28,.9)', edge: '#ff7a6a', color: Math.sin(t * 8) > 0 ? '#ff7a6a' : '#ffd23a'});
    if (t > at(23, 0.72)) row(['ఇప్పుడు రాత్రి కదా? ', {i: 'laugh'}], CXs, H * 0.3, 58, {scale: pop(t, at(23, 0.72)), bg: 'rgba(255,250,240,.96)', edge: '#17101a', color: '#17101a'});
    if (t > CUE.cta) row(['Comment time & Follow!'], CXs, H * 0.685, 56, {scale: pop(t, CUE.cta + 0.2), bg: '#e8342c', edge: '#ffffff'}); }
  captions(t);
}
function bubble(t, txt, t0, y, o = {}) {   // a speech bubble from the character
  const u = pop(t, t0, 0.3); if (u <= 0) return; const items = [txt, ...(o.fire ? [{i: 'fire'}] : [])], sz = fitSize(items, 56, W * 0.78);
  o2.save(); o2.translate(CXs, y); o2.scale(u, u); o2.font = font(sz); const w = row(items, 0, 0, sz, {bg: null}) ;
  o2.restore(); o2.save(); o2.translate(CXs, y); o2.scale(u, u);
  rrect(-w / 2, -sz * 0.95, w, sz * 1.9, sz * 0.6); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke();
  o2.beginPath(); o2.moveTo(-w * 0.15, sz * 0.9); o2.lineTo(-w * 0.22, sz * 2.0); o2.lineTo(-w * 0.02, sz * 0.9); o2.fillStyle = '#fffaf0'; o2.fill(); o2.stroke(); o2.fillRect(-w * 0.15 + 4, sz * 0.8, w * 0.13 - 8, 14);
  row(items, 0, 0, sz, {bg: null, color: '#c8201c'}); o2.restore();
}
function meter(t) {   // Planning = 100% free dopamine
  const u = pop(t, CUE.coins + 0.1, 0.35), fillU = ease(clamp((t - CUE.coins - 0.3) / 1.6)), cw = W * 0.78, x0 = CXs - cw / 2, y0 = H * 0.2;
  o2.save(); o2.translate(CXs, y0 + 80); o2.scale(u, u); o2.translate(-CXs, -(y0 + 80));
  rrect(x0, y0, cw, 170, 30); o2.fillStyle = 'rgba(14,12,28,.86)'; o2.fill(); o2.lineWidth = 5; o2.strokeStyle = '#ffd23a'; o2.stroke();
  o2.font = font(44); o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillStyle = '#ffffff'; o2.fillText('Planning = 100% Free Dopamine', x0 + 30, y0 + 50); icon('ok', x0 + cw - 50, y0 + 50, 52);
  rrect(x0 + 30, y0 + 100, cw - 60, 44, 22); o2.fillStyle = '#2a2838'; o2.fill(); const gr = o2.createLinearGradient(x0, 0, x0 + cw, 0); gr.addColorStop(0, '#2fc05a'); gr.addColorStop(1, '#ffd23a');
  if (fillU > 0.01) { rrect(x0 + 30, y0 + 100, (cw - 60) * fillU, 44, 22); o2.fillStyle = gr; o2.fill(); }
  o2.font = font(34); o2.textAlign = 'center'; o2.fillStyle = '#17101a'; o2.fillText(Math.round(fillU * 100) + '%', x0 + 30 + (cw - 60) * Math.max(0.08, fillU) - 50, y0 + 124);
  o2.restore();
}
function wheel(t) {   // the loop: 2 AM fire -> 5 AM snooze -> 9 AM guilt -> tomorrow for sure -> back to 2 AM
  const u = pop(t, S(19) + 0.05, 0.35), R = 170, cx = CXs, cy = H * 0.265;
  const spin = -TAU * 1.25 * ease(clamp((t - S(19) - 0.2) / 1.6));
  const segs = [['2 AM Fire', 'fire', '#ff6a2a'], ['5 AM Snooze', 'skull', '#6a5ad0'], ['9 AM Guilt', 'laugh', '#2a8ad0'], ['రేపటినుంచి పక్కా', 'clown', '#2fa05a']];
  o2.save(); o2.translate(cx, cy); o2.scale(u, u);
  o2.beginPath(); o2.arc(0, 0, R + 14, 0, TAU); o2.fillStyle = '#17101a'; o2.fill();
  o2.save(); o2.rotate(spin);
  segs.forEach(([txt, ic, col], i) => { const a0 = -Math.PI / 2 + (i - 0.5) * TAU / 4; o2.beginPath(); o2.moveTo(0, 0); o2.arc(0, 0, R, a0, a0 + TAU / 4); o2.closePath(); o2.fillStyle = col; o2.fill(); o2.strokeStyle = '#fffaf0'; o2.lineWidth = 6; o2.stroke();
    o2.save(); o2.rotate(a0 + TAU / 8 + Math.PI / 2); o2.translate(0, -R * 0.62); icon(ic, 0, -42, 64); o2.font = font(txt.length > 12 ? 30 : 36); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillStyle = '#ffffff'; o2.lineWidth = 6; o2.strokeStyle = 'rgba(14,12,28,.6)'; o2.strokeText(txt, 0, 18); o2.fillText(txt, 0, 18); o2.restore(); });
  o2.restore();
  o2.beginPath(); o2.arc(0, 0, 46, 0, TAU); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke();
  o2.strokeStyle = '#17101a'; o2.lineWidth = 9; o2.beginPath(); o2.arc(0, 0, 24, 0.3, TAU - 0.6); o2.stroke(); o2.beginPath(); o2.moveTo(24 * Math.cos(-0.6) + 10, 24 * Math.sin(-0.6) - 4); o2.lineTo(24 * Math.cos(-0.6), 24 * Math.sin(-0.6)); o2.lineTo(24 * Math.cos(-0.6) - 2, 24 * Math.sin(-0.6) - 14); o2.stroke();
  o2.fillStyle = '#ffd23a'; o2.strokeStyle = '#17101a'; o2.lineWidth = 6; o2.beginPath(); o2.moveTo(-24, -R - 30); o2.lineTo(24, -R - 30); o2.lineTo(0, -R + 10); o2.closePath(); o2.fill(); o2.stroke();
  o2.restore();
}
function rulesCard(t) {
  const u = pop(t, S(20) + 0.2, 0.35), cw = W * 0.86, ch = 300, x0 = CXs - cw / 2, y0 = H * 0.175;
  o2.save(); o2.translate(CXs, y0 + ch / 2); o2.scale(u, u); o2.translate(-CXs, -(y0 + ch / 2));
  rrect(x0, y0, cw, ch, 32); o2.fillStyle = 'rgba(250,247,240,.96)'; o2.fill(); o2.lineWidth = 7; o2.strokeStyle = '#17101a'; o2.stroke();
  const rows = [[S(20) + 0.4, ['12 AM తర్వాత Motivation = Fake'], 'no', CUE.fake], [S(21) + 0.3, ['ఫోన్ బెడ్ కి 10 అడుగుల దూరంలో పెట్టు'], 'ok', CUE.arrow + 0.6]];
  rows.forEach(([t0, txt, mark, tm], i) => { const ry = y0 + 82 + i * 140, a = pop(t, t0, 0.3); if (a <= 0) return;
    o2.save(); o2.globalAlpha = clamp(a); o2.font = font(fitSize(txt, 48, cw - 110)); o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillStyle = '#17101a'; o2.fillText(txt[0], x0 + 28, ry + 4); o2.restore();
    const m = pop(t, tm, 0.3); if (m > 0) { o2.save(); o2.translate(x0 + cw - 48, ry); o2.scale(m, m); icon(mark, 0, 0, 62); o2.restore(); }
    if (i === 0) { o2.strokeStyle = 'rgba(23,16,26,.15)'; o2.lineWidth = 3; o2.beginPath(); o2.moveTo(x0 + 30, ry + 70); o2.lineTo(x0 + cw - 30, ry + 70); o2.stroke(); } });
  o2.restore();
}
function stamp(t) { const u = clamp((t - CUE.fake) / 0.18), s = lerp(2.4, 1, ease(u)); o2.save(); o2.globalAlpha = u; o2.translate(CXs, H * 0.56); o2.rotate(-0.2); o2.scale(s, s); o2.lineWidth = 14; o2.strokeStyle = '#e8342c'; rrect(-210, -80, 420, 160, 20); o2.stroke(); o2.font = font(130); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillStyle = '#e8342c'; o2.fillText('FAKE', 0, 12); o2.restore(); }
function tenFeet(t) {   // the distance from the bed to the phone, measured on the floor
  const u = ease(clamp((t - CUE.arrow) / 0.6)), [x1, y1] = project(V([setX + bx + 1.2, 0.05, bz + 0.85])), [x2, y2] = project(V([setX + DESK.x - 0.25, 0.05, DESK.z + 0.85]));
  const xe = lerp(x1, x2, u), ye = lerp(y1, y2, u), ang = Math.atan2(y2 - y1, x2 - x1);
  o2.save(); o2.strokeStyle = '#ffd23a'; o2.lineWidth = 12; o2.lineCap = 'round'; o2.setLineDash([28, 18]); o2.beginPath(); o2.moveTo(x1, y1); o2.lineTo(xe, ye); o2.stroke(); o2.setLineDash([]);
  for (const [x, y, a] of [[x1, y1, ang + Math.PI], [xe, ye, ang]]) { o2.save(); o2.translate(x, y); o2.rotate(a); o2.fillStyle = '#ffd23a'; o2.strokeStyle = '#17101a'; o2.lineWidth = 5; o2.beginPath(); o2.moveTo(30, 0); o2.lineTo(-14, -24); o2.lineTo(-14, 24); o2.closePath(); o2.fill(); o2.stroke(); o2.restore(); }
  o2.restore();
  if (u > 0.6) row(['10 Feet'], (x1 + x2) / 2, (y1 + y2) / 2 - 70, 56, {scale: pop(t, CUE.arrow + 0.4), bg: 'rgba(14,12,28,.9)', edge: '#ffd23a', color: '#ffd23a', rot: ang * 0.5});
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
// thumbnail text (THUMB=1 node render.mjs frames <t> 1): the hook only
function thumbText() {
  const big = (txt, y, size, fill) => { o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; const sc = Math.min(1, W * 0.86 / o2.measureText(txt).width); o2.save(); o2.translate(CXs, y); o2.scale(sc, sc); o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = '#120c1c'; o2.strokeText(txt, 0, 0); o2.fillStyle = fill; o2.fillText(txt, 0, 0); o2.restore(); };
  big('రాత్రి 2 గంటలకి', H * 0.11, 140, '#ffffff'); big('CEO!', H * 0.2, 200, '#ffd23a'); big('పొద్దున్న 8 కి?', H * 0.8, 150, '#ff5a46');
}
/* ================= one frame ================= */
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(10,8,24,0)'); vig.addColorStop(1, 'rgba(10,8,24,.36)');
const WHIP = 0.22;
function frame(t) {
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  const sh = SHOTS[i];
  const c = camAt(sh, t);
  let swing = 0, blur = 0, white = 0;
  const nxt = SHOTS[i + 1];
  if (nxt && t > nxt.t0 - WHIP) { const u = (t - (nxt.t0 - WHIP)) / WHIP; if (nxt.how === 'whip') { swing = u * u * 0.5; blur = u * u; } else white = ease(u); }
  if (i > 0 && t < sh.t0 + WHIP) { const u = 1 - (t - sh.t0) / WHIP; if (sh.how === 'whip') { swing = -u * u * 0.5; blur = u * u; } else white = ease(u); }
  const set = SETS[sh.set]; setX = set.x;
  for (const s of Object.values(SETS)) s.g.visible = s === set;
  for (const a of Object.values(actors)) a.root.visible = false;
  SHAKE = 0;
  const p = c.p.clone().add(V([setX, 0, 0])), l = c.l.clone().add(V([setX, 0, 0]));
  camera.position.copy(p); const dir = l.clone().sub(p); dir.applyAxisAngle(V([0, 1, 0]), -swing); camera.lookAt(p.clone().add(dir)); camera.fov = c.f; camera.updateProjectionMatrix();
  if (window.VIEW) { const v = window.VIEW; camera.position.set(setX + v[0], v[1], v[2]); camera.lookAt(setX + v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); }
  camera.projectionMatrix.elements[8] += 0.11; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  const e = light(sh.env, setX, l);
  if (sh.set === 'room') room(t, sh.env); else if (sh.set === 'stage') stage(t, sh.env); else beach(t);
  if (SHAKE > 0) { camera.position.x += Math.sin(t * 90) * SHAKE; camera.position.y += Math.cos(t * 77) * SHAKE; }
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 16; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  const n = lineOf(t); if (n >= 20 && n <= 22) { o2.fillStyle = `rgba(8,8,20,${0.25 * span(t, S(20), S(20) + 0.4)})`; o2.fillRect(0, 0, w, h * 0.4); }
  if (n === 19) { o2.fillStyle = 'rgba(8,8,20,.35)'; o2.fillRect(0, 0, w, h); }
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
