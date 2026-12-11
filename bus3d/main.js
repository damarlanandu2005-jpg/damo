// "Fake sleep for the window seat". Story, acting, camera and the Telugu overlays.
// Everything depends only on the time, so any frame can be rendered alone.
import {THREE, scene, SKY, SETS, BUS, hemi, sun, spot, rr, fontReady, redrawLabels, moveScenery, drawSign, roadT} from './world.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, at, DURATION, SUBS, LINES, CUE} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;
Object.assign(CAST, {
  conductor: {hair: '#2a1c18', top: 'shirt', c1: '#b8965a', c2: '#e8d8b0', stache: '#2a1c18'},
  paxA: {hair: '#1c1418', top: 'shirt', c1: '#e86a3a', c2: '#fff0e0'},
  paxB: {hair: '#3a2a22', top: 'shirt', c1: '#6a5ac8', c2: '#ffffff', check: 'rgba(255,255,255,.25)'},
  paxC: {hair: '#1c1418', top: 'kurta', c1: '#f4efe6', c2: '#8a8070'},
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

/* ================= where things are in the bus ================= */
const SX = 0.3, SZ = -0.92;           // Suresh, window seat
const NX = 0.27, NZ = -0.38;          // the man reading the paper, aisle seat
const AX = 0.85, AZ = 0.16;            // where the aunty stands
const KX = 0.62, KZ = -0.24;           // where the conductor stands
const RX = 1.0, RZ = 0.06;            // Suresh standing in the return bus

/* ================= the bus speed and the distance it has gone ================= */
function speed(t) {
  if (t < CUE.brake) return 7; if (t < CUE.brake + 0.7) return lerp(7, 0, (t - CUE.brake) / 0.7); if (t < CUE.stop + 0.4) return 0; if (t < CUE.stop + 1.8) return lerp(0, 7, (t - CUE.stop - 0.4) / 1.4);
  if (t >= S(13) && t < S(14)) return 10; if (t >= S(14) && t < S(15)) return 6; return 7;
}
const DIST = [0]; for (let i = 1; i <= Math.ceil(DURATION * 48) + 2; i++) DIST.push(DIST[i - 1] + speed((i - 0.5) / 48) / 48);
const dist = (t) => { const f = clamp(t, 0, DURATION) * 48, i = Math.floor(f); return lerp(DIST[i], DIST[i + 1] ?? DIST[i], f - i); };

/* ================= cameras ================= */
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip') => SHOTS.push({t0, set, env, keys, how});
const k = (t, p, l, f = 44) => [t, p, l, f];
const Wd = (t, f = 46) => k(t, [5.4, 1.75, -0.3], [0.2, 0.86, -0.42], f);          // wide: the whole bus width
const Md = (t, f = 44) => k(t, [4.2, 1.6, -0.72], [0.32, 0.92, -0.7], f);         // medium: Suresh, neighbour, aunty
const Cl = (t, f = 42) => k(t, [3.7, 1.48, -0.98], [SX, 0.98, SZ - 0.1], f);      // close: Suresh at the window
// 1. the bus on the road, then Suresh in his window seat
shot(0, 'road', 'day', [k(0, [15, 2.4, 4.8], [-1, 1.2, 0], 56), k(2.5, [13.5, 2.1, 4.6], [-1, 1.3, 0], 54)], 'fade');
shot(2.5, 'bus', 'day', [Md(2.5, 46), Md(S(2), 42)]);
// 2. the brake, the aunty with the big bag
shot(S(2), 'bus', 'day', [Wd(S(2), 48), Wd(CUE.stop, 46), Md(S(3), 46)]);
// 3. the snap into fake sleep, the freeze
shot(S(3), 'bus', 'day', [Md(S(3), 46), Md(CUE.snap - 0.1, 44), Cl(CUE.snap + 0.25, 44), Cl(S(4), 42)]);
shot(S(4), 'bus', 'day', [Md(S(4), 46), Md(S(5), 44)]);
// 4. the speed breaker, outside then inside
shot(S(5), 'road', 'day', [k(S(5), [17, 1.1, 4.5], [2, 0.9, -0.3], 46), k(CUE.bump, [16, 1.1, 4.8], [2, 1.0, -0.3], 48), k(CUE.cutIn, [15.5, 1.2, 5.2], [1.5, 1.2, -0.3], 50)]);
shot(CUE.cutIn, 'bus', 'day', [Cl(CUE.cutIn, 44), Cl(CUE.tang, 42), Cl(S(6), 42)], 'cut');
shot(S(6), 'bus', 'day', [Cl(S(6), 42), Cl(S(7), 40)]);
shot(S(7), 'bus', 'day', [Md(S(7), 44), Md(S(8), 44)]);
// 5. the conductor, one eye, the money, the aunty gives up
shot(S(8), 'bus', 'day', [Wd(S(8), 48), Md(S(9), 46)]);
shot(S(9), 'bus', 'day', [Cl(S(9), 44), Cl(S(10), 42)]);
shot(S(10), 'bus', 'day', [Cl(S(10), 46), Cl(S(11), 44)]);
shot(S(11), 'bus', 'day', [Wd(S(11), 46), Wd(CUE.walk, 46), Wd(S(12), 50)]);
// 6. the victory dance, real sleep, the wake-up, the sign
shot(S(12), 'bus', 'day', [Md(S(12), 46), Md(S(13), 44)]);
shot(S(13), 'bus', 'eve', [Md(S(13), 46), Cl(S(14), 44)]);
shot(S(14), 'bus', 'eve', [Cl(S(14), 44), Cl(at(14, 0.3), 42)]);
shot(at(14, 0.33), 'bus', 'eve', [k(at(14, 0.33), [0.3, 1.35, 0.2], [0.25, 1.5, -6], 54), k(at(14, 0.7), [0.3, 1.35, 0.1], [0.22, 1.5, -6], 52)], 'cut');
shot(at(14, 0.7), 'bus', 'eve', [Md(at(14, 0.7), 44), Md(S(15), 42)]);
// 7. the return bus: one hour standing, then he looks at you
shot(S(15), 'bus', 'day2', [k(S(15), [5.0, 1.7, 0.05], [0.7, 1.0, 0.05], 48), k(S(16), [4.6, 1.62, 0.05], [0.8, 1.0, 0.05], 46)]);
shot(S(16), 'bus', 'day2', [k(S(16), [5.2, 1.7, 0.05], [RX - 0.1, 1.0, RZ], 46), k(CUE.point, [5.0, 1.65, 0.05], [RX - 0.1, 1.0, RZ], 44), k(DURATION, [4.9, 1.62, 0.06], [RX - 0.1, 1.0, RZ], 44)]);

function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}

/* ================= light ================= */
const ENVS = {
  day: {sky: 'day', fog: ['#dce6f2', 0.007], hemi: ['#ffffff', '#8a7a70', 1.3], sun: ['#fff4e0', 2.1, [0.35, 1.0, 0.45]], tint: '#ffffff', ei: 0.8},
  day2: {sky: 'day', fog: ['#e8e4dc', 0.009], hemi: ['#fff8ee', '#8a7060', 1.25], sun: ['#fff0d0', 2.3, [0.2, 1.0, 0.5]], tint: '#fffaf2', ei: 0.75},
  eve: {sky: 'day', fog: ['#f0d4b0', 0.01], hemi: ['#ffe4c8', '#7a5a48', 1.05], sun: ['#ffb070', 2.4, [-0.3, 0.55, -0.8]], tint: '#fff0de', ei: 0.6},
};
function light(name, setx, look) {
  const e = ENVS[name];
  scene.background = SKY[e.sky]; scene.environment = ENV[e.sky]; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 30);
  spot.intensity = 0; TINT = e.tint; return e;
}

/* ================= story helpers ================= */
const lineOf = (t) => { for (let n = LINES.length; n >= 1; n--) if (t >= S(n)) return n; return 1; };
let SHAKE = 0;
const BU = SETS.bus.g.userData, RD = SETS.road.g.userData;
const bob = (t, i = 0) => speed(t) > 0.5 ? 0.006 * Math.sin(t * 19 + i * 1.7) + 0.004 * Math.sin(t * 7.3 + i) : 0;
// the two bumps: the bus goes up at the breaker (outside), and the TANG inside
const bump = (t, tc, w = 0.32) => { const u = (t - tc) / w; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
const settle = (t, tc) => t > tc ? Math.exp(-(t - tc) * 3.2) * Math.sin((t - tc) * 13) : 0;
const HUMP_V = 5, REAR_T = CUE.bump + 6.6 / HUMP_V;

// the background passengers: still pictures, so each card is drawn only once
const PAX1 = ['manA', 'auntyG', 'paxA', 'nani', 'uncle', 'paxB', 'auntyB', 'boy', 'manC', 'auntyP', 'paxC', 'girl', 'host', 'greeter', 'manA', 'auntyG', 'paxB', 'nani', 'paxA', 'uncle', 'auntyB', 'manC', 'paxC', 'boy'];
const SEATZ = [-0.95, -0.5, 0.58, 1.02];
function passengers(t, ret) {
  for (let r = 1; r <= 6; r++) SEATZ.forEach((z, j) => { const i = (r - 1) * 4 + j, key = PAX1[(i + (ret ? 7 : 0)) % PAX1.length], v = (i * 7 + (ret ? 3 : 0)) % 5;
    if (!ret && rr(i, 9) < 0.12) return;   // a few empty seats far back... the bus is still full rush near the front
    const wS = j === 0 || j === 3 ? (j === 0 ? 1 : -1) : 0;
    const pose = v === 0 ? SIT({face: FACE.neutral}) : v === 1 ? SIT({tilt: 0.25 * (wS || 1), face: FACE.sleep}) : v === 2 ? SIT({hA: [0.08, 0.68], hB: [-0.08, 0.66], eA: -1, eB: 1, face: face('neutral', {eye: 'half', py: -1}), over: (c, h) => phone(c, h.A[0] - 0.04, h.A[1] + 0.06)})
      : v === 3 ? SIT({yaw: 0.35 * (wS || 1), face: face('neutral', {px: wS || 1})}) : SIT({face: ret ? face('sad', {eye: 'half'}) : FACE.calm});
    const x = -r * BUS.row + 0.3 + (j % 2) * 0.02, a = person(key, x, bob(t, i), z, pose, {name: 'p' + i, ppu: 200, key: (ret ? 'r' : 'a') + key + v, blob: false});
  });
}
// the standing crowd in the return bus, each holding a strap
const CROWD = [['paxB', 0.25, -0.02], ['auntyG', -0.35, 0.16], ['manA', -0.95, 0.0], ['paxA', -1.55, 0.15], ['uncle', -2.15, -0.02], ['auntyB', -2.75, 0.14], ['manC', -3.4, 0.0], ['paxC', -4.0, 0.14], ['nani', -4.6, 0.0]];
const strap = (c, h) => { line(c, '#3a3a44', 0.035, () => { c.moveTo(h[0], h[1] + 0.06); c.lineTo(h[0] + 0.02, 2.2); }); line(c, '#f4efe6', 0.022, () => c.arc(h[0], h[1] + 0.02, 0.06, 0, TAU)); };
function crowd(t) {
  CROWD.forEach(([key, x, z], i) => { const up = i % 2 ? 1 : -1, sway = Math.sin(t * 1.3 + i) * 0.03;
    person(key, x, bob(t, i + 40), z, rest({lean: sway, hA: up > 0 ? [0.33, 1.36] : [0.2, 0.45], eA: up > 0 ? -1 : 1, hB: up < 0 ? [-0.33, 1.36] : [-0.2, 0.45], eB: up < 0 ? 1 : -1, face: face(i % 3 ? 'sad' : 'flat', {eye: 'half', sweat: i % 2}), over: (c, h) => strap(c, up > 0 ? h.A : h.B)}), {name: 'cr' + i, ppu: 220, blob: false});
  });
  // the two who squeeze him from both sides
  for (const [nm, key, z, sd] of [['sqL', 'manC', RZ - 0.36, 1], ['sqR', 'auntyP', RZ + 0.36, -1]]) { const push = 0.08 + 0.04 * Math.sin(t * 2.1 + sd);
    person(key, RX - 0.08, bob(t, sd + 60), z, rest({lean: push * sd, hA: sd > 0 ? [0.33, 1.36] : [0.24, 0.5], eA: -1, hB: sd < 0 ? [-0.33, 1.36] : [-0.24, 0.5], eB: 1, face: face('angry', {eye: 'half'}), over: (c, h) => strap(c, sd > 0 ? h.A : h.B)}), {name: nm, ppu: 260}); }
}

/* ---------- Suresh in the window seat ---------- */
// o: pose fields plus extras: breeze, stars, lump, oneEye, zzz, snore, dance, drip, flash, pay, tilt
function suresh(t, o = {}) {
  const tilt = o.tilt ?? 0;
  const pose = SIT({tilt, yaw: o.yaw ?? 0, hA: o.hA ?? [0.13, 0.4], hB: o.hB ?? [-0.13, 0.4], eA: o.eA ?? 1, eB: o.eB ?? -1, face: o.face ?? FACE.neutral, lean: o.lean ?? 0,
    over: (c, h, head) => {
      const hx = head[0], hy = head[1];
      if (o.breeze) { c.save(); c.globalAlpha = 0.85; for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1, y = hy + 0.25 - i * 0.14, x = lerp(1.05, hx + 0.32, u); line(c, '#ffffff', 0.022, () => { c.moveTo(x, y); c.quadraticCurveTo(x + 0.14, y + 0.05, x + 0.28, y); }); } c.restore(); }
      if (o.oneEye > 0) { c.save(); c.translate(hx, hy); c.rotate(-tilt); c.translate(0, -0.012); const ex = -0.088, k = o.oneEye;   // his left eye (toward the conductor) opens halfway
        shape(c, '#fdfaf6', () => c.ellipse(ex, 0.005, 0.06, 0.045, 0, 0, TAU), 0); c.save(); c.beginPath(); c.rect(ex - 0.07, -0.06, 0.14, 0.06 + 0.02 * k); c.clip();
        shape(c, '#ffffff', () => c.ellipse(ex, 0.0, 0.05, 0.045, 0, 0, TAU), 0.014); c.fillStyle = INK; c.beginPath(); c.arc(ex - 0.022, -0.01, 0.02, 0, TAU); c.fill(); c.restore();
        line(c, INK, 0.026, () => { c.moveTo(ex - 0.055, -0.04 + 0.05 * k); c.lineTo(ex + 0.055, -0.04 + 0.05 * k); }); c.restore(); }
      if (o.lump > 0) { c.save(); c.translate(hx + 0.2, hy + 0.2); c.scale(o.lump, o.lump); shape(c, '#ff9a9a', () => c.ellipse(0, 0, 0.08, 0.07, 0.5, 0, TAU), 0.018); line(c, 'rgba(255,255,255,.7)', 0.012, () => c.arc(-0.02, 0.02, 0.035, 1.7, 2.6)); c.restore(); }
      if (o.flash > 0) { c.save(); c.globalAlpha = o.flash; c.translate(hx + 0.3, hy + 0.06); star(c, 0.22, '#ffe23a'); c.rotate(0.3); star(c, 0.12, '#ffffff'); c.restore(); }
      if (o.stars > 0) for (let i = 0; i < 3; i++) { const a = t * 4 + i / 3 * TAU; c.save(); c.globalAlpha = o.stars; c.translate(hx + Math.cos(a) * 0.36, hy + 0.32 + Math.sin(a) * 0.07); star(c, 0.05, '#ffd23a'); c.restore(); }
      if (o.drip > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; c.save(); c.globalAlpha = o.drip * (1 - u); shape(c, '#7fd0ff', () => c.ellipse(hx + (i % 2 ? 0.17 : -0.12), hy - 0.06 - u * 0.4, 0.016, 0.026, 0, 0, TAU), 0.006); c.restore(); }
      if (o.zzz > 0) zzz(c, t, hx - 0.25, hy + 0.25, o.zzz, o.bigZ ?? 1);
      if (o.snore > 0) { const r = 0.03 + 0.07 * (0.5 + 0.5 * Math.sin(t * 2.4)); c.save(); c.globalAlpha = o.snore * 0.85; shape(c, 'rgba(160,220,255,.6)', () => c.arc(hx - 0.06 - r * 0.7, hy - 0.06, r, 0, TAU), 0.01); c.restore();
        line(c, '#9ad8ff', 0.014, () => { c.moveTo(hx + 0.03, hy - 0.13); c.quadraticCurveTo(hx + 0.05, hy - 0.2, hx + 0.04, hy - 0.26 - 0.02 * Math.sin(t * 2)); }); }
      if (o.dance > 0) { c.save(); c.globalAlpha = clamp(o.dance * 1.5); const cx = hx - 0.42, cy = hy + 0.62; cloud(c, cx, cy, 0.46, 0.36); c.fillStyle = '#ffffff';
        for (const [x, y, r] of [[hx - 0.12, hy + 0.3, 0.035], [hx - 0.2, hy + 0.38, 0.05]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.012; c.stroke(); }
        c.save(); c.beginPath(); c.ellipse(cx, cy, 0.4, 0.3, 0, 0, TAU); c.clip();
        for (let i = 0; i < 14; i++) { const u = (t * 0.7 + rr(i, 1)) % 1; c.fillStyle = ['#ff4a6a', '#ffd23a', '#2fc05a', '#3a8ae8'][i % 4]; c.save(); c.translate(cx - 0.35 + rr(i, 2) * 0.7, cy + 0.3 - u * 0.6); c.rotate(t * 5 + i); c.fillRect(-0.012, -0.02, 0.024, 0.04); c.restore(); }
        c.translate(cx, cy - 0.24); c.scale(0.34, 0.34); const b = Math.sin(t * 11), up = b > 0;
        drawStick(c, CAST.suresh, rest({hip: [0, 0.5 + Math.abs(b) * 0.06], lean: b * 0.15, hA: up ? [0.32, 1.25] : [0.4, 0.65], eA: -1, hB: up ? [-0.4, 0.65] : [-0.32, 1.25], eB: 1, fA: [0.18, 0.02 + (up ? 0.12 : 0)], fB: [-0.18, 0.02 + (up ? 0 : 0.12)], face: face('laugh', {})}));
        c.restore(); c.restore(); }
      o.over?.(c, h, head);
    }});
  return place('suresh', SX, bob(t, 99) + (o.up ?? 0), SZ, (c) => drawStick(c, CAST.suresh, pose), {ppu: 420, tint: o.tint});
}
// the neighbour reading the newspaper
function neighbour(t, o = {}) {
  person('manB', NX, bob(t, 98) + (o.up ?? 0), NZ, SIT({hA: [0.2, 0.72], eA: -1, hB: [-0.2, 0.72], eB: 1, face: face('neutral', {eye: 'half', py: -0.8, px: o.px ?? 0}),
    over: (c, h) => { c.save(); c.translate(0, 0.66); c.rotate(Math.sin(t * 0.7) * 0.02); shape(c, '#f2efe6', () => c.rect(-0.27, -0.2, 0.54, 0.3), 0.014); line(c, '#9a968c', 0.012, () => { for (let i = 0; i < 6; i++) { c.moveTo(-0.23, 0.04 - i * 0.04); c.lineTo(i % 3 === 2 ? -0.03 : 0.0, 0.04 - i * 0.04); c.moveTo(0.04, 0.04 - i * 0.04); c.lineTo(0.23, 0.04 - i * 0.04); } }); shape(c, '#c8c4ba', () => c.rect(0.04, -0.17, 0.18, 0.1), 0); c.restore(); }}), {ppu: 300, name: 'nb'});
}
// the aunty and her very big bag
function bag(c, h) { c.save(); c.translate(h[0], h[1]); line(c, '#8a5a2a', 0.022, () => { c.moveTo(-0.06, 0); c.lineTo(-0.1, -0.12); c.moveTo(0.06, 0); c.lineTo(0.1, -0.12); });
  shape(c, '#e8a83a', () => c.roundRect(-0.22, -0.55, 0.44, 0.44, 0.06), 0.022); c.save(); c.beginPath(); c.roundRect(-0.22, -0.55, 0.44, 0.44, 0.06); c.clip(); line(c, 'rgba(160,60,20,.55)', 0.02, () => { for (let i = 0; i < 6; i++) { c.moveTo(-0.22 + i * 0.09, -0.55); c.lineTo(-0.22 + i * 0.09, -0.11); c.moveTo(-0.22, -0.5 + i * 0.08); c.lineTo(0.22, -0.5 + i * 0.08); } }); c.restore();
  shape(c, '#3a8a4a', () => c.ellipse(0.05, -0.1, 0.09, 0.05, 0, 0, TAU), 0.012); c.restore(); }
function aunty(t, x, z, pose, o = {}) { return person('auntyR', x, bob(t, 97), z, pose, {name: 'aunty', ppu: 320, s: 1.18, ...o}); }
function conductor(t, x, z, pose) { return person('conductor', x, bob(t, 96), z, pose, {name: 'cond', ppu: 320, s: 1.08}); }
function machine(c, h) { line(c, '#3a2a1a', 0.02, () => { c.moveTo(h[0] - 0.02, h[1] + 0.02); c.lineTo(-0.12, 0.85); }); shape(c, '#3a3a44', () => c.roundRect(h[0] - 0.07, h[1] - 0.12, 0.14, 0.18, 0.02), 0.012); shape(c, '#8ad8ff', () => c.rect(h[0] - 0.045, h[1] - 0.02, 0.09, 0.05), 0.005); }

/* ================= the bus inside ================= */
function busScene(t, env) {
  const n = lineOf(t), U = BU, d = dist(t);
  moveScenery(U.sceneL, d); moveScenery(U.sceneR, d); roadT.offset.x = d / 33.3;
  U.sign.visible = n === 14; if (n === 14) U.sign.position.x = 0.2 - (t - CUE.sign) * 2.2;
  // the whole bus rocks; at the TANG it jumps
  const jump = bump(t, CUE.tang - 0.45, 0.45) * 0.07 + settle(t, CUE.tang) * 0.025;
  U.body.position.y = bob(t, 0) * 0.5 + jump; U.out.position.y = -0.9;
  const ret = n >= 15;
  U.straps.forEach((s) => { s.visible = s.position.x < 2; s.rotation.x = Math.sin(t * 1.7 + s.position.x) * 0.12 + (t > CUE.brake && t < CUE.brake + 1.2 ? Math.sin((t - CUE.brake) * 9) * 0.5 * (1 - (t - CUE.brake) / 1.2) : 0); });
  if (t > CUE.brake && t < CUE.brake + 0.5) SHAKE = 0.012 * (1 - (t - CUE.brake) / 0.5);
  passengers(t, ret);
  if (ret) { crowd(t); return returnBus(t, n); }
  if (n <= 12) neighbour(t, {up: jump, px: n >= 8 && n <= 10 ? -1 : 0});

  if (n === 1) suresh(t, {face: face('proud', {}), hA: [0.2, 1.02], eA: -1, hB: [-0.22, 1.0], eB: 1, breeze: 1, tilt: 0.05});
  else if (n === 2) {   // the brake, the aunty comes in
    const arrive = span(t, CUE.aunty - 1.3, CUE.stop - 0.2), seen = span(t, CUE.stop - 0.3, CUE.stop), x = lerp(-2.6, AX, arrive), z = lerp(0.02, AZ, arrive);
    const jolt = t > CUE.brake && t < CUE.brake + 0.6 ? Math.sin((t - CUE.brake) / 0.6 * Math.PI) : 0;
    suresh(t, {face: seen > 0.5 ? face('shock', {px: -1, sweat: 1}) : face('proud', {}), hA: seen > 0.5 ? [0.24, 0.5] : [0.2, 1.02], eA: seen > 0.5 ? 1 : -1, hB: seen > 0.5 ? [-0.24, 0.5] : [-0.22, 1.0], eB: seen > 0.5 ? -1 : 1, lean: -jolt * 0.12, tint: seen > 0 ? '#dcdce6' : undefined});
    if (t > CUE.aunty - 1.3) aunty(t, x, z, arrive < 1 ? walking((t - CUE.aunty) * 1.1, {yaw: -0.2, hB: [-0.3, 0.6], face: face('neutral', {px: 0.6}), over: (c, h) => bag(c, h.B)}) : rest({yaw: 0.35, hB: [-0.3, 0.6], hA: [0.24, 0.48], face: face('smug', {px: 1}), over: (c, h) => bag(c, h.B)}));
  } else if (n <= 4) {   // the snap, then the freeze
    const sn = span(t, CUE.snap, CUE.snap + 0.12), tense = n === 4 ? 0.5 + 0.5 * Math.sin(t * 3) : 0;
    suresh(t, {tilt: sn * 0.32, face: sn > 0.5 ? face('sleep', {eye: 'line', brow: 0.6, mouth: 'flat', sweat: n === 4 && t > CUE.freeze ? 1 : 0}) : face('shock', {px: -1, sweat: 1}), hA: sn > 0.5 ? [0.16, 0.38] : [0.24, 0.5], hB: sn > 0.5 ? [-0.16, 0.38] : [-0.24, 0.5], eB: -1, tint: '#dcdce6',
      zzz: sn > 0.5 ? 0.5 : 0, over: (c, h, head) => { if (n === 4 && t > CUE.freeze) { c.save(); c.globalAlpha = 0.8; line(c, '#8ad8ff', 0.02, () => { for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6; c.moveTo(head[0] - 0.36 * Math.cos(a), head[1] + 0.32 * Math.sin(a)); c.lineTo(head[0] - 0.45 * Math.cos(a), head[1] + 0.4 * Math.sin(a)); } }); c.restore(); } }});
    aunty(t, AX, AZ, rest({yaw: 0.35, hB: [-0.3, 0.6], hA: n === 4 ? [0.05, 0.62] : [0.24, 0.48], eA: -1, face: n === 4 ? face('angry', {px: 1, eye: 'half'}) : face('neutral', {px: 1, mouth: 'flat'}), tilt: n === 4 ? -0.08 + Math.sin(t * 2) * 0.04 : 0, over: (c, h) => bag(c, h.B)}));
  } else if (n <= 7) {   // the TANG, tears, the thought
    const hit = bump(t, CUE.tang - 0.06, 0.25), after = span(t, CUE.tang, CUE.tang + 0.3), shake = t > CUE.tang && t < CUE.tang + 0.5 ? Math.sin(t * 60) * 0.04 : 0;
    const grip = n >= 6 ? Math.sin(t * 31) * 0.012 : 0, rise = bump(t, CUE.tang - 0.45, 0.45) * 0.05;
    suresh(t, {tilt: 0.32 + hit * 0.14 + shake, up: rise, face: t < CUE.tang ? face('sleep', {eye: 'line', brow: 0.6, mouth: 'flat'}) : face('sad', {eye: 'line', brow: -0.9, mouth: 'frown', tears: n >= 6 ? 1 : 0}),
      hA: n >= 6 ? [0.29 + grip, 0.36] : [0.16, 0.38], hB: n >= 6 ? [-0.29 - grip, 0.36] : [-0.16, 0.38], eB: -1, flash: t > CUE.tang - 0.05 && t < CUE.tang + 0.35 ? 1 - span(t, CUE.tang + 0.1, CUE.tang + 0.35) : 0,
      stars: t > CUE.tang + 0.1 ? 1 - span(t, S(6) + 2, S(6) + 3) : 0, lump: after, drip: n >= 6 ? 1 : 0, tint: '#dcdce6'});
    aunty(t, AX, AZ, rest({yaw: 0.35, hB: [-0.3, 0.6], hA: [0.05, 0.62], eA: -1, face: t > CUE.tang && t < CUE.tang + 1.2 ? face('shock', {px: 1, eye: 'wide'}) : face('angry', {px: 1, eye: 'half'}), over: (c, h) => bag(c, h.B)}), {up: rise});
  } else if (n <= 10) {   // the conductor, one eye, the fifty rupees
    const walkIn = span(t, S(8) - 0.2, at(8, 0.42)), x = lerp(-2.4, KX, walkIn), z = lerp(0.0, KZ, walkIn), saying = t > at(8, 0.52) && t < at(8, 0.95);
    const tap = t > CUE.tap - 0.3 && t < at(9, 0.5) ? 1 : 0, eye = n === 9 ? span(t, CUE.eye - 0.1, CUE.eye + 0.2) : n === 10 ? 1 - span(t, CUE.shut - 0.1, CUE.shut + 0.1) : 0;
    const give = n === 10 ? span(t, CUE.pay - 0.35, CUE.pay) * (1 - span(t, CUE.shut - 0.2, CUE.shut + 0.2)) : 0, gotTicket = t > CUE.pay + 0.7;
    const sp = suresh(t, {tilt: 0.3, lump: 1, face: face('sleep', {eye: 'line', brow: 0.5, mouth: 'flat', sweat: tap}), oneEye: eye, hA: [0.16, 0.38], hB: give > 0 ? [lerp(-0.16, -0.4, give), lerp(0.38, 0.72, give)] : [-0.16, 0.38], eB: give > 0.3 ? 1 : -1,
      over: (c, h) => { if (give > 0.2) { if (!gotTicket) note(c, h.B[0] - 0.05, h.B[1] + 0.03, 0.4); else ticket(c, h.B[0] - 0.03, h.B[1] + 0.04, 0.3); } }});
    const tgt = cardPt('cond', x, 0, z, [SX, 0.76, SZ + 0.16]), tgt2 = cardPt('cond', x, 0, z, [SX, 0.72, SZ + 0.32]);
    const reach = tap ? [tgt[0] / 1.08, tgt[1] / 1.08 + Math.abs(Math.sin(t * 9)) * 0.04] : give > 0.6 ? [tgt2[0] / 1.08, tgt2[1] / 1.08] : [0.24, 0.5];
    conductor(t, x, z, walkIn < 1 ? walking((t - S(8)) * 1.2, {yaw: 0.2, face: face('neutral', {}), over: (c, h) => machine(c, h.B)}) : rest({yaw: 0.4, lean: tap || give > 0.6 ? 0.18 : 0, hA: reach, eA: -1, hB: [-0.22, 0.5], face: face(saying ? 'shout' : n >= 9 ? 'smug' : 'neutral', {talk: talk(t, saying), px: 1}), over: (c, h) => { machine(c, h.B); if (give > 0.6 && t > CUE.pay && !gotTicket) note(c, h.A[0], h.A[1] + 0.03, -0.3); }}));
    aunty(t, AX, AZ, rest({yaw: 0.35, hB: [-0.3, 0.6], hA: [0.05, 0.62], eA: -1, face: face('neutral', {px: 1, eye: n === 10 ? 'wide' : 'half', mouth: 'flat'}), over: (c, h) => bag(c, h.B)}));
  } else if (n === 11) {   // the aunty speaks, then gives up and goes
    const saying = t > at(11, 0.24) && t < CUE.talkEnd, w = span(t, CUE.walk, S(12) + 1.2), x = lerp(AX, -3.0, w);
    suresh(t, {tilt: 0.3, lump: 1, face: face('sleep', {eye: 'line', brow: 0.5, mouth: 'flat'})});
    if (t < CUE.walk) aunty(t, AX, AZ, rest({yaw: 0.45, hB: [-0.3, 0.6], hA: [0.12, 0.78], eA: -1, tilt: -0.12, face: face('sad', {px: 1, talk: talk(t, saying)}), over: (c, h) => bag(c, h.B)}));
    else { const p = walking((t - CUE.walk) * 1.1, {yaw: 0, hB: [-0.3, 0.6], face: FACE.flat, over: (c, h, head) => { backHead(c, head, CAST.auntyR); bag(c, h.B); }}); aunty(t, x, lerp(AZ, 0.04, w), p); }
  } else if (n === 12) {   // victory dance, in his head only
    suresh(t, {tilt: 0.3, lump: 1, face: face('proud', {eye: 'line', mouth: 'smirk'}), dance: span(t, CUE.dance, CUE.dance + 0.3), hA: [0.17, 0.4 + Math.abs(Math.sin(t * 6)) * 0.03], hB: [-0.17, 0.4 + Math.abs(Math.cos(t * 6)) * 0.03]});
    if (t < S(12) + 1.5) { const w = span(t, CUE.walk, S(12) + 1.2), x = lerp(AX, -3.0, w); aunty(t, x, lerp(AZ, 0.04, w), walking((t - CUE.walk) * 1.1, {yaw: 0, hB: [-0.3, 0.6], face: FACE.flat, over: (c, h, head) => { backHead(c, head, CAST.auntyR); bag(c, h.B); }})); }
  } else if (n === 13) {   // fake sleep becomes real sleep
    const deep = span(t, CUE.dream - 0.6, CUE.dream + 0.4);
    suresh(t, {tilt: 0.3 + deep * 0.12, lump: 1 - deep * 0.6, face: deep > 0.5 ? face('sleep', {mouth: 'o'}) : face('sleep', {eye: 'line', brow: 0.3, mouth: 'smirk'}), zzz: deep, bigZ: 1.5, snore: deep, hA: [0.18, 0.37], hB: [-0.18, 0.37]});
  } else if (t >= at(14, 0.33) && t < at(14, 0.7)) {   // 14b. his eyes: the sign through the window (he is not in the picture)
  } else {   // 14. awake! where are we?
    const wk = span(t, CUE.wake - 0.05, CUE.wake + 0.12), panic = t > at(14, 0.7);
    suresh(t, {tilt: lerp(0.42, -0.05, wk), up: wk > 0 && wk < 1 ? 0.04 : 0, face: wk < 0.5 ? face('sleep', {mouth: 'o'}) : panic ? face('scared', {px: 1}) : face('shock', {px: 1, sweat: 1}), hA: panic ? [0.24, 1.08] : wk > 0.5 ? [0.3, 0.62] : [0.18, 0.37], eA: panic ? -1 : 1, hB: panic ? [-0.24, 1.08] : wk > 0.5 ? [-0.3, 0.62] : [-0.18, 0.37], eB: panic ? 1 : -1, yaw: !panic && wk > 0.5 ? 0.35 : 0, zzz: 1 - wk});
    if (wk > 0 && wk < 1) SHAKE = 0.01;
  }
}
function returnBus(t, n) {
  const pt = span(t, CUE.point - 0.25, CUE.point + 0.15), turn = span(t, S(16), S(16) + 0.4), wave = n === 17 && t > CUE.bell;
  const tired = face('sad', {eye: 'half', sweat: 1, mouth: 'frown'});
  const fc = n === 15 ? tired : turn > 0.5 ? face(wave ? 'laugh' : 'sneak', {px: 0}) : tired;
  person('suresh', RX, bob(t, 99), RZ, rest({lean: n === 15 ? Math.sin(t * 1.6) * 0.05 : 0, yaw: n === 15 ? 0.15 : 0, hA: pt > 0 ? [lerp(0.2, 0.34, pt), lerp(0.48, 0.66, pt)] : [0.2, 0.46], eA: pt > 0 ? -1 : 1, hB: [-0.33, 1.36], eB: 1, face: fc,
    over: (c, h, head) => { strap(c, h.B); if (n === 15) { c.save(); c.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; shape(c, '#8fd8ff', () => c.ellipse(head[0] + (i - 1) * 0.2, head[1] + 0.15 - u * 0.5, 0.018, 0.028, 0, 0, TAU), 0.006); } c.restore(); }
      if (pt > 0) { c.save(); c.translate(...h.A); c.scale(1 + pt * 0.45, 1 + pt * 0.45); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 0.055, 0, TAU); c.fill(); for (const a of [-0.9, -0.2, 0.5, 1.2]) line(c, '#ffd23a', 0.014, () => { c.moveTo(Math.cos(a) * 0.08, Math.sin(a) * 0.08); c.lineTo(Math.cos(a) * 0.13, Math.sin(a) * 0.13); }); c.restore(); } }}),
  {name: 'sureshS', ppu: 380, sx: n === 15 ? 0.9 : 1});
}

/* ================= the road outside ================= */
function road(t) {
  const U = RD, d = dist(t), n = lineOf(t);
  moveScenery(U.sceneL, d); moveScenery(U.sceneR, d); roadT.offset.x = d / 33.3;
  U.hump.position.x = n >= 5 ? 3.3 - (t - CUE.bump) * HUMP_V : -200;
  const fl = n >= 5 ? bump(t, CUE.bump - 0.08, 0.3) * 0.2 : 0, rl = n >= 5 ? bump(t, REAR_T - 0.08, 0.3) * 0.2 : 0, sp = n >= 5 ? settle(t, CUE.bump + 0.2) * 0.05 + settle(t, REAR_T + 0.2) * 0.05 : 0;
  U.bus.position.y = (fl + rl) * 0.5 + sp + bob(t, 3) * 0.6; U.bus.rotation.z = (fl - rl) / 6.6 * 1.6;
  U.wheels.forEach((w, i) => { w.rotation.z = -d / 0.5; });
  if (n >= 5 && t > CUE.bump - 0.05 && t < REAR_T + 0.6) SHAKE = 0.02 * (bump(t, CUE.bump - 0.05, 0.5) + bump(t, REAR_T - 0.05, 0.5));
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
const HEADERS = [[1, ['బస్సులో Window Seat vs ఆంటీ']], [3, ['0.5 సెకన్లలో దొంగ నిద్ర ', {i: 'bolt'}]], [5, ['స్పీడ్ బ్రేకర్ టార్చర్!']], [8, ['కండక్టర్ టెస్ట్ ', {i: 'ticket'}]], [12, ['Mission Window Seat ', {i: 'ok'}]], [13, ['దొంగ నిద్ర ', {i: 'arrow'}, ' నిజం నిద్ర']], [14, ['కర్మ రిటర్న్ గిఫ్ట్!']], [16, ['నువ్వు కూడా ఇలా చేశావా?']]];
function header(t) {
  let h = HEADERS[0]; for (const x of HEADERS) if (t >= S(x[0])) h = x;
  const t0 = S(h[0]) + 0.15, sz = fitSize(h[1], 62, W * 0.8);
  row(h[1], CXs, H * 0.125, sz, {scale: pop(t, t0), bg: 'rgba(14,12,28,.82)', edge: '#ffd23a'});
}
const project = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function overlays(t) {
  const n = lineOf(t);
  header(t);
  if (n === 1 && t > 2.9) row(['Window Seat = Rare ', {i: 'ok'}], CXs, H * 0.21, 52, {scale: pop(t, 3.0), bg: 'rgba(30,150,70,.92)', edge: '#ffffff'});
  if (n === 2 && t > CUE.stop) { const bl = Math.sin(t * 14) > 0; row([{i: 'warn'}, ' THREAT DETECTED'], CXs, H * 0.21, 56, {scale: pop(t, CUE.stop), bg: bl ? 'rgba(220,30,30,.95)' : 'rgba(140,10,10,.95)', edge: '#ffffff'}); }
  if (n === 3 && t > CUE.snap) { row(['FAKE SLEEP MODE: ON'], CXs, H * 0.21, 54, {scale: pop(t, CUE.snap + 0.05), bg: 'rgba(30,150,70,.94)', edge: '#ffffff'}); if (t > CUE.snap + 0.6) row(['Activated in 0.5 sec ', {i: 'bolt'}], CXs, H * 0.285, 46, {scale: pop(t, CUE.snap + 0.6), bg: 'rgba(14,12,28,.85)', color: '#ffd23a'}); }
  if (n === 4) meter(t, 'Deep Coma Acting', S(4) + 0.3, 1.8);
  if (n === 5 && t > CUE.tang - 0.05) { tang(t); }
  if (n === 6) { if (t < S(6) + 2.2) tangHP(t, 1 - span(t, S(6) + 1.8, S(6) + 2.2)); if (t > S(6) + 2.3) row(['కళ్లు తెరిస్తే = సీటు గోవిందా ', {i: 'no'}], CXs, H * 0.21, 50, {scale: pop(t, S(6) + 2.3), bg: 'rgba(14,12,28,.88)', edge: '#ff7a6a'}); }
  if (n === 7) bubble(t, 'తల పగిలినా పర్లేదు,\nWindow Seat ముఖ్యం!', S(7) + 0.4, H * 0.27, {thought: 1, color: '#2a3a8a'});
  if (n === 8 && t > at(8, 0.5)) bubble(t, 'టికెట్! టికెట్!', at(8, 0.5), H * 0.27, {tail: -1});
  if (n === 9 && t > CUE.eye) row(['One-Eye Mode: ON'], CXs, H * 0.21, 54, {scale: pop(t, CUE.eye), bg: 'rgba(14,12,28,.88)', edge: '#8ad8ff'});
  if (n === 10) { row(['One-Eye Payment Skill: 100%'], CXs, H * 0.21, 48, {scale: pop(t, CUE.pay), bg: 'rgba(30,150,70,.94)', edge: '#ffffff'}); if (t > CUE.oscar) stamp(t, CUE.oscar, ['OSCAR LEVEL', 'ACTING'], '#e8a81c', 'trophy'); }
  if (n === 11 && t > at(11, 0.22)) bubble(t, 'పాపం, రాత్రంతా\nపని చేసినట్టున్నాడు', at(11, 0.22), H * 0.27, {tail: -1, until: CUE.talkEnd + 0.6});
  if (n === 12 && t > CUE.dance + 0.3) row(['Seat Saved! ', {i: 'trophy'}], CXs, H * 0.64, 54, {scale: pop(t, CUE.dance + 0.3), bg: 'rgba(30,150,70,.94)', edge: '#ffd23a'});
  if (n === 13 && t > CUE.dream) row(['Fake Sleep ', {i: 'arrow'}, ' Real Sleep'], CXs, H * 0.21, 52, {scale: pop(t, CUE.dream), bg: 'rgba(40,30,90,.92)', edge: '#c8b8ff'});
  if (n === 14 && t > CUE.sign + 0.8) row(['Stop Missed: 20 KM ', {i: 'skull'}], CXs, H * 0.21, 54, {scale: pop(t, CUE.sign + 0.8), bg: Math.sin(t * 10) > 0 ? 'rgba(220,30,30,.95)' : 'rgba(150,10,10,.95)', edge: '#ffffff'});
  if (n === 15) { row([{i: 'clock'}, ' 1 Hr Standing'], CXs, H * 0.21, 54, {scale: pop(t, S(15) + 0.4), bg: 'rgba(14,12,28,.88)', edge: '#ffd23a'}); if (t > at(15, 0.45)) { window.__stampY = 0.62; stamp(t, at(15, 0.45), ['INSTANT', 'KARMA'], '#e8342c'); window.__stampY = undefined; } }
  if (n === 17 && t > CUE.sub) subscribe(t);
  captions(t);
}
function bubble(t, txt, t0, y, o = {}) {   // a speech bubble (or a thought cloud) above the characters
  const u = pop(t, t0, 0.3) * (o.until ? 1 - span(t, o.until, o.until + 0.25) : 1); if (u <= 0.01) return; const ls = txt.split('\n'), sz = Math.min(...ls.map((l) => fitSize([l], 56, W * 0.74))), nl = ls.length;
  o2.save(); o2.font = font(sz); const w = Math.max(...ls.map((l) => o2.measureText(l).width)) + sz * 1.3, hh = (nl - 1) * sz * 1.15; o2.translate(CXs, y); o2.scale(u, u);
  if (o.thought) { for (const [x, yy, r] of [[w * 0.18, sz * 1.25, sz * 0.32], [w * 0.26, sz * 1.8, sz * 0.2]]) { o2.beginPath(); o2.arc(x, yy, r, 0, TAU); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke(); }
    o2.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a) * w * 0.47, yy = Math.sin(a) * (sz * 0.85 + hh / 2); o2.moveTo(x + sz * 0.45, yy); o2.arc(x, yy, sz * 0.45, 0, TAU); } o2.lineWidth = 12; o2.strokeStyle = '#17101a'; o2.stroke(); o2.fillStyle = '#fffaf0'; o2.fill(); rrect(-w / 2, -sz * 0.9 - hh / 2, w, sz * 1.8 + hh, sz * 0.8); o2.fill(); }
  else { rrect(-w / 2, -sz * 0.95, w, sz * 1.9, sz * 0.6); o2.fillStyle = '#fffaf0'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#17101a'; o2.stroke(); const s = o.tail ?? 1;
    o2.beginPath(); o2.moveTo(s * w * 0.12, sz * 0.9); o2.lineTo(s * w * 0.22, sz * 2.0); o2.lineTo(s * w * 0.02, sz * 0.9); o2.fillStyle = '#fffaf0'; o2.fill(); o2.stroke(); o2.fillRect(Math.min(s * w * 0.12, s * w * 0.02) + 4, sz * 0.8, w * 0.1 - 8, 14); }
  o2.font = font(sz); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillStyle = o.color ?? '#c8201c'; ls.forEach((l, i) => o2.fillText(l, 0, sz * 0.06 - hh / 2 + i * sz * 1.15)); o2.restore();
}
function meter(t, label, t0, dur) {   // a bar that fills to 100%
  const u = pop(t, t0, 0.35), fillU = ease(clamp((t - t0 - 0.2) / dur)), cw = W * 0.76, x0 = CXs - cw / 2, y0 = H * 0.175;
  o2.save(); o2.translate(CXs, y0 + 80); o2.scale(u, u); o2.translate(-CXs, -(y0 + 80));
  rrect(x0, y0, cw, 160, 30); o2.fillStyle = 'rgba(14,12,28,.86)'; o2.fill(); o2.lineWidth = 5; o2.strokeStyle = '#ffd23a'; o2.stroke();
  o2.font = font(46); o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillStyle = '#ffffff'; o2.fillText(label, x0 + 30, y0 + 48);
  rrect(x0 + 30, y0 + 92, cw - 60, 44, 22); o2.fillStyle = '#2a2838'; o2.fill(); const gr = o2.createLinearGradient(x0, 0, x0 + cw, 0); gr.addColorStop(0, '#2fc05a'); gr.addColorStop(1, '#ffd23a');
  if (fillU > 0.01) { rrect(x0 + 30, y0 + 92, (cw - 60) * fillU, 44, 22); o2.fillStyle = gr; o2.fill(); }
  o2.font = font(34); o2.textAlign = 'center'; o2.fillStyle = '#17101a'; o2.fillText(Math.round(fillU * 100) + '%', x0 + 30 + (cw - 60) * Math.max(0.1, fillU) - 52, y0 + 116);
  o2.restore();
}
function tang(t) {   // the TANG burst near his head, by the window
  const u = pop(t, CUE.tang - 0.05, 0.22), x = CXs + 100, y = H * 0.36;
  o2.save(); o2.translate(x, y); o2.scale(u, u); o2.rotate(-0.12);
  o2.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 120 : 210; o2.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8); } o2.closePath(); o2.fillStyle = '#ffd23a'; o2.fill(); o2.lineWidth = 10; o2.strokeStyle = '#17101a'; o2.stroke();
  o2.font = font(140); o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.lineWidth = 22; o2.strokeStyle = '#17101a'; o2.strokeText('TANG!', 0, 10); o2.fillStyle = '#e8342c'; o2.fillText('TANG!', 0, 10); o2.restore();
  if (t > CUE.tang + 0.4) tangHP(t, 1);
}
function tangHP(t, k) { row(['Head Damage: -50 HP'], CXs, H * 0.21, 52, {scale: pop(t, CUE.tang + 0.4) * k, bg: 'rgba(220,30,30,.95)', edge: '#ffffff'}); }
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
// thumbnail text (THUMB=1 node render.mjs frames <t> 1): the hook only, never the missed stop
function thumbText() {
  const big = (txt, y, size, fill) => { o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; const sc = Math.min(1, W * 0.86 / o2.measureText(txt).width); o2.save(); o2.translate(CXs, y); o2.scale(sc, sc); o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = '#120c1c'; o2.strokeText(txt, 0, 0); o2.fillStyle = fill; o2.fillText(txt, 0, 0); o2.restore(); };
  big('Window Seat కోసం', H * 0.11, 130, '#ffffff'); big('దొంగ నిద్ర!', H * 0.2, 190, '#ffd23a'); big('ఆంటీ vs Suresh', H * 0.8, 140, '#ff5a46');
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
  if (sh.set === 'bus') busScene(t, sh.env); else road(t);
  if (sh.set === 'bus') camera.position.y += bob(t, 5) * 0.6;
  if (SHAKE > 0) { camera.position.x += Math.sin(t * 90) * SHAKE; camera.position.y += Math.cos(t * 77) * SHAKE; }
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 16; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  if (t > CUE.tang - 0.04 && t < CUE.tang + 0.1) { o2.fillStyle = 'rgba(255,255,255,.55)'; o2.fillRect(0, 0, w, h); }
  if (white > 0) { o2.fillStyle = `rgba(255,255,255,${white})`; o2.fillRect(0, 0, w, h); }
  o2.setTransform(SCALE, 0, 0, SCALE, 0, 0); if (window.THUMB) thumbText(); else overlays(t); o2.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 0.35) { o2.fillStyle = `rgba(8,6,16,${1 - t / 0.35})`; o2.fillRect(0, 0, w, h); }
  if (t > DURATION - 0.6) { o2.fillStyle = `rgba(8,6,16,${span(t, DURATION - 0.6, DURATION - 0.05)})`; o2.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.93);
}
window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.SHOTS = SHOTS;
window.DBG = () => Object.entries(actors).filter(([, a]) => a.root.visible).map(([k, a]) => k + '@' + a.root.position.x.toFixed(1) + ',' + a.root.position.z.toFixed(1)).join(' ');
renderer.domElement.style.display = 'none';
fontReady.then(() => { redrawLabels(); drawSign(BU.signT); window.done = true; });
