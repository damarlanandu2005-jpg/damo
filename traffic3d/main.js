// WHY THIS TOWN REMOVED EVERY TRAFFIC LIGHT. Every frame is a function of time only.
import {THREE, rr, group, sprite, dotT, puffT, canvasTex, makeSky, mat, add, bx, buildTown, buildRoom, buildLot, vehicle, bicycle, setLight, ROAD} from './world.js';
import {FACE, face, drawStick, rest, line, shape, INK, TAU, clamp, lerp, span} from './stick.js';

export const FPS = 24, DURATION = 59.6;
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; document.body.append(out); const oc = out.getContext('2d');
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 900);
const SKYD = makeSky(false), SKYG = makeSky(true); const pm = new THREE.PMREMGenerator(renderer), ENVD = pm.fromEquirectangular(SKYD).texture, ENVG = pm.fromEquirectangular(SKYG).texture;
scene.fog = new THREE.FogExp2('#cfe3f0', 0.0042);
const hemi = new THREE.HemisphereLight('#bcd8f4', '#7a9a62', 1.25), sun = new THREE.DirectionalLight('#fff0d6', 3.0); scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, {left: -34, right: 34, top: 34, bottom: -34, near: 5, far: 200}); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
const town = buildTown(scene), ROOM = -200, LOT = 300, room = buildRoom(scene, ROOM), lot = buildLot(scene, LOT);

/* ---------- time of day: bright day, golden evening ---------- */
const C = (h) => new THREE.Color(h);
const DAY = {sun: C('#fff0d6'), si: 3.0, hs: C('#bcd8f4'), hg: C('#7a9a62'), hi: 1.25, fog: C('#cfe3f0'), fd: 0.0042, pos: [-24, 36, 20], env: 0.55}, GOLD = {sun: C('#ffb060'), si: 3.4, hs: C('#e8b8a8'), hg: C('#8a7a58'), hi: 0.95, fog: C('#f0c8a0'), fd: 0.0052, pos: [34, 14, 14], env: 0.5};
function light(g, focus) { const m = (a, b) => a.clone().lerp(b, g); sun.color.copy(m(DAY.sun, GOLD.sun)); sun.intensity = lerp(DAY.si, GOLD.si, g); hemi.color.copy(m(DAY.hs, GOLD.hs)); hemi.groundColor.copy(m(DAY.hg, GOLD.hg)); hemi.intensity = lerp(DAY.hi, GOLD.hi, g); scene.fog.color.copy(m(DAY.fog, GOLD.fog)); scene.fog.density = lerp(DAY.fd, GOLD.fd, g);
  scene.background = g > 0.5 ? SKYG : SKYD; scene.environment = g > 0.5 ? ENVG : ENVD; scene.environmentIntensity = lerp(DAY.env, GOLD.env, g);
  const p = DAY.pos.map((v, i) => lerp(v, GOLD.pos[i], g)); sun.target.position.set(focus.x, 0, focus.z); sun.position.set(focus.x + p[0], p[1], focus.z + p[2]); sun.target.updateMatrixWorld(); }
const goldAt = (t) => (t < 18.3 ? 0 : t < 29 ? 1 : t < 39.67 ? 0 : 1);

/* ---------- smooth curves through key points (no overshoot) ---------- */
function curve(keys, t) { const n = keys.length; t = clamp(t, keys[0][0], keys[n - 1][0]); let i = 0; while (i < n - 2 && t >= keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0] || 1, u = (t - keys[i][0]) / h, o = [];
  for (let k = 1; k < keys[0].length; k++) { const sl = (j) => (keys[j + 1][k] - keys[j][k]) / ((keys[j + 1][0] - keys[j][0]) || 1), m = (j) => { if (j === 0) return sl(0) * 0.5; if (j === n - 1) return sl(n - 2) * 0.5; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }; const u2 = u * u, u3 = u2 * u; o.push((2 * u3 - 3 * u2 + 1) * keys[i][k] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * keys[i + 1][k] + (u3 - u2) * h * m(i + 1)); } return o; }
const path = (keys) => (t) => (t < keys[0][0] || t > keys[keys.length - 1][0] ? null : curve(keys, t));

/* ================= vehicles: each is a path through time ================= */
const VEH = {}, ST = 1 / 48;
function car(id, kind, color, fn, o = {}) { const g = vehicle(scene, kind, color, o); g.visible = false; const v = {id, g, fn, kind, lights: o.lights ?? [], tab: [], hd0: o.hd0 ?? 0}; VEH[id] = v;
  let lastHd = v.hd0, d = 0, px = null, pz = null; const N = Math.ceil(DURATION / ST) + 2;
  for (let i = 0; i < N; i++) { const t = i * ST, p = fn(t); if (!p) { v.tab.push(null); px = null; continue; } let hd = p[2];
    if (hd === undefined) { const q = fn(t + 0.06), r = fn(t - 0.06) ?? p, qq = q ?? p, dx = qq[0] - r[0], dz = qq[1] - r[1]; if (Math.hypot(dx, dz) > 0.012) lastHd = Math.atan2(dx, dz); hd = lastHd; } else lastHd = hd;
    if (px !== null) d += Math.hypot(p[0] - px, p[1] - pz); px = p[0]; pz = p[1]; v.tab.push([p[0], p[1], hd, p[3] ?? 0, p[4] ?? 0, p[5] ?? 0, d]); }
  return v; }
const lin = (t0, t1, a, b, o = {}) => (t) => (t < t0 || t > t1 ? null : [lerp(a[0], b[0], (t - t0) / (t1 - t0)), lerp(a[1], b[1], (t - t0) / (t1 - t0))]);
const ringC = [1.5, -1], ringR = 7.5;
const ring = (a0, t0 = 44.5, w = 0.85, r = ringR) => (t) => { if (t < t0 || t > DURATION) return null; const a = a0 + w * (t - t0) * (t < 59 ? 1 : 1); return [ringC[0] + Math.cos(a) * r, ringC[1] + Math.sin(a) * r, Math.atan2(-Math.sin(a), Math.cos(a)) * 1 + 0]; };
const ringHd = (fn) => (t) => { const p = fn(t); if (!p) return null; return [p[0], p[1]]; };
// the teal hatchback: hero car of the story
car('teal', 'hatch', '#1fa59a', (t) => { if (t < 8.25) return null;
  if (t < 11.7) return [1.9, lerp(41, 1.6, (t - 8.25) / 3.45)];
  if (t < 14.2) return [1.9, lerp(1.6, -22, (t - 11.7) / 2.5)];
  if (t < 16.6) return null; if (t < 18.3) return [-2.6, -2.2, 0.5];
  if (t < 19) return [-2.6, -2.2, 0.5]; if (t < 29.3 || t > 33.6) return null;
  if (t < 29.7) return [1.9, 34]; return [1.9, lerp(34, 5, ((t - 29.7) / 3) ** 1.5)]; }, {});
car('taxi', 'taxi', '#f2c21a', (t) => { if (t < 10.7) return null; if (t < 11.67) return [lerp(16, 2.4, (t - 10.7) / 0.97), 1.9, -Math.PI / 2];
  if (t < 12.9) { const u = (t - 11.67) / 1.23; return [2.4 - u * 9 - u * u * 3, 1.9 - u * 5, -Math.PI / 2 + u * 2.4, Math.max(0, Math.sin(u * Math.PI) * 4.5), u * Math.PI * 1.1, 0]; }
  if (t < 16.6 && t > 14) return null; if (t >= 16.6 && t < 19) return [2.2, 1.0, 0.9, 0, 0, 0]; return null; }, {});
car('pinkA', 'hatch', '#e0508c', lin(4.9, 5.7, [16, -1.9], [-16, -1.9]));
car('vanW', 'van', '#f4f4f2', lin(3.3, 4.3, [-17, 4.4], [17, 4.4]));
car('truckO', 'truck', '#e8782a', (t) => (t < 1 || t > 3.8 ? null : [-19, -5.6, Math.PI / 2]));
car('c3a', 'hatch', '#7bb04a', lin(0.9, 3.0, [-26, 1.9], [26, 1.9]));
car('c3b', 'estate', '#c0c4cc', lin(1.2, 3.2, [26, -1.9], [-26, -1.9]));
car('c3c', 'mini', '#3d6fb8', lin(1.0, 3.2, [1.9, 40], [1.9, -40]));
car('q1', 'hatch', '#9a52b0', (t) => (t > 13 && t < 19 ? [-1.9, -9, 0] : null)); car('q2', 'van', '#f4f4f2', (t) => (t > 13 && t < 19 ? [-1.9, -14, 0] : null)); car('q3', 'hatch', '#d6342a', (t) => (t > 13 && t < 18.3 ? [-1.9, -19, 0] : null));
car('red', 'hatch', '#d9433f', (t) => { if (t >= 18.7 && t < 21.9) return [3.2, lerp(40, 12, span(t, 18.7, 21.9))];
  if (t >= 22 && t < 23.7) return null;   if (t >= 39.67 && t < 41) return [3.2, lerp(2, -6, (t - 39.67) / 1.33)]; if (t >= 41 && t < 43.3) return [lerp(-10, 3.5, ((t - 41) / 2.3) ** 0.8), 5.4, Math.PI / 2]; if (t >= 43.3 && t < 45.3) return [3.5, 5.4, Math.PI / 2]; return null; }, {lights: [[41, 46, 'head'], [43, 46, 'brake']]});
car('redL', 'hatch', '#d9433f', (t) => { if (t < 33.6 || t > 39.97) return null; const u = (t - 33.6) / 6.07; return [LOT + 5, lerp(10, -9, Math.min(1, u * 1.15))]; }, {lights: [[33.6, 40, 'brake2']]});
car('blueH', 'hatch', '#3d6fb8', (t) => (t >= 21 && t < 22.8 ? [lerp(-14, 7.4, span(t, 21, 22.3)), 13.2, Math.PI / 2] : null));
car('orgTaxi', 'taxi', '#e8782a', (t) => (t >= 22 && t < 29.1 ? [2.5, -1.5, 0.15] : null));
car('yelV', 'van', '#f2c21a', (t) => (t >= 33.6 && t < 40 ? [LOT - 7, -6, 0] : null), {stripe: '#fff'});
car('lotB', 'hatch', '#3d6fb8', (t) => (t >= 33.6 && t < 40 ? [LOT - 15, 0, 0.3] : null)); car('lotG', 'hatch', '#46a05a', (t) => (t >= 33.6 && t < 40 ? [LOT + 14, -4, -0.3] : null)); car('lotW', 'van', '#f4f4f2', (t) => (t >= 33.6 && t < 40 ? [LOT + 16, 10, 3.1] : null));
car('bus', 'bus', '#c4473c', ring(0.4)); car('rMini', 'mini', '#8a96a2', ring(1.7)); car('rBlue', 'hatch', '#3d6fb8', ring(2.9)); car('rWhite', 'van', '#f4f4f2', ring(3.9)); car('rGreen', 'hatch', '#46a05a', ring(4.8)); car('rNavy', 'hatch', '#1f2f58', ring(5.5)); car('rSilver', 'estate', '#c0c4cc', ring(0.0)); car('rOrange', 'hatch', '#e8782a', ring(2.3)); car('rPurple', 'hatch', '#8a52b8', ring(5.1));
car('skipA', 'hatch', '#3d6fb8', lin(45, 45.3, [-14, 9], [14, -6])); car('skipB', 'van', '#f4f4f2', lin(45, 45.3, [14, 4], [-14, -9]));
// bicycles
const BIKE = {}; function bike(id, fn, box = false) { const g = bicycle(scene, box); g.visible = false; const v = car(id + '_b', 'hatch', '#000', fn); scene.remove(v.g); v.g = g; v.bike = true; return v; }
bike('cy1', path([[0, -12, 3.4], [3.8, -12, 3.4]])); bike('cy2', path([[8.0, 4.5, 36], [11.7, 4.6, 6]])); bike('cy3', path([[8.0, 4.5, 40], [11.7, 4.6, 10]])); bike('cy4', path([[8.2, 4.4, 44], [11.7, 4.5, 14]]));
bike('cy5', path([[20.2, 8, 10.5], [21.6, -4, 10.5]])); bike('cy6', path([[23.7, 6.2, 8.4], [25.7, 6.2, 8.4]])); bike('cy7', path([[29.4, 4.5, 30], [32.7, 4.7, 4]])); bike('cy8', path([[29.4, 4.5, 33], [32.7, 4.5, 8]]));
bike('cyA', path([[54.4, 9, 11], [55.5, -6, 11]]), true); bike('cyB', path([[55, 9, 5.5], [56.2, -6, 5.5]]));
for (const k in VEH) if (k.endsWith('_b')) VEH[k].hd0 = 0;

/* ================= people: flat drawn cards, one per person ================= */
const CS = {
  H: {hair: '#d4d4da', specs: true, neck: '#e8742a', top: 'coat', c1: '#243a66', c2: '#e8742a'}, GR: {hat: 'bun', hair: '#a8a8b0', specs: true, top: 'dress', c1: '#7a4fa8', c2: '#e8d8f0'},
  KD: {hair: '#6a4020', top: 'stripes', c1: '#2fa59a', c2: '#f0f0e8'}, MY: {hair: '#b0b0b8', stache: '#a8a8b0', top: 'coat', c1: '#262a36', c2: '#e5b13a', neck: '#e5b13a'},
  CY: {hair: '#f0c83a', top: 'coat', c1: '#f2e020', c2: '#d8d8d0'}, RP: {hair: '#1a1418', top: 'coat', c1: '#2fa59a', c2: '#ffffff'}, CM: {hair: '#2a1c14', top: 'waistcoat', c1: '#5a6070', c2: '#e8e0d0'},
  SH: {hair: '#5a3a22', top: 'coat', c1: '#8a52b8', c2: '#ffffff'}, DR: {hair: '#3a2a1c', top: 'coat', c1: '#7a8aa0', c2: '#ffffff'}, PD: {hair: '#2a2420', top: 'stripes', c1: '#c4473c', c2: '#f0f0e8'},
};
const EXC = [['#7a4fa8', '#3a2418'], ['#2fa59a', '#a8a8b0'], ['#c4473c', '#2a1c14'], ['#e8c53a', '#5a3a22'], ['#46a05a', '#1a1418'], ['#3d6fb8', '#8a5a2a']];
const cost = (id) => CS[id.replace(/\d+$/, '')] ?? (() => { const k = Math.floor(rr(id.length * 7 + id.charCodeAt(id.length - 1), 3) * 6), e = EXC[k]; return {hair: e[1], top: k % 2 ? 'coat' : 'stripes', c1: e[0], c2: '#f0f0e8'}; })();
const CH = {}; const who = (id) => (CH[id] = CH[id] ?? {id, segs: [], bikeId: null});
// seg(id, t0, t1, [x0,z0,(x1,z1)], {pose, face, sign, sc, hd, y, follow, ride})
const seg = (id, t0, t1, a, o = {}) => who(id).segs.push({t0, t1, a, ...o});
const FA = {neutral: FACE.neutral, flat: FACE.flat, calm: FACE.calm, smug: FACE.smug, shock: FACE.shock, angry: FACE.angry, shout: FACE.shout, scared: FACE.scared, grumpy: FACE.sad, relaxed: FACE.proud, grit: face('angry', {eye: 'line', mouth: 'laugh', brow: 1}), idea: FACE.laugh, wave: FACE.proud};
const poster = (g, h, txt, bg = '#f6ecd0', fg = '#c4302a') => { g.save(); g.translate(h[0], h[1]); line(g, INK, 0.05, () => { g.moveTo(0, -0.5); g.lineTo(0, 0.3); }); shape(g, bg, () => g.roundRect(-0.52, 0.3, 1.04, 0.6, 0.04), 0.03); g.save(); g.translate(0, 0.6); g.scale(1, -1); g.fillStyle = fg; g.font = 'bold 0.17px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ws = txt.split(' '); ws.forEach((w, i) => g.fillText(w, 0, (i - (ws.length - 1) / 2) * 0.2)); g.restore(); g.restore(); };
const basket = (g, h) => { g.save(); g.translate(h[0], h[1] - 0.1); shape(g, '#c9a060', () => { g.moveTo(-0.17, 0); g.lineTo(0.17, 0); g.lineTo(0.13, -0.17); g.lineTo(-0.13, -0.17); }, 0.02); line(g, '#e8d090', 0.03, () => { g.moveTo(-0.15, 0.0); g.quadraticCurveTo(0, 0.2, 0.15, 0); }); line(g, '#e8c070', 0.05, () => { g.moveTo(0.06, 0.02); g.lineTo(0.22, 0.2); }); g.restore(); };
const tvcam = (g, h) => { g.save(); g.translate(h[0], h[1]); shape(g, '#2a2d36', () => g.roundRect(-0.2, -0.1, 0.5, 0.26, 0.04), 0.025); shape(g, '#888', () => g.arc(0.36, 0.03, 0.09, 0, TAU), 0.02); g.restore(); };
const POSE = {
  idle: (c) => rest({...c.v, hip: [0, 0.46 + Math.sin(c.t * 2 + c.i) * 0.008], lean: Math.sin(c.t * 1.3 + c.i) * 0.012, hA: [0.27, 0.42], hB: [-0.27, 0.42], face: c.f, under: c.o.basket ? (g, h) => basket(g, h.B) : undefined}),
  walk: (c) => { const s = Math.sin(c.ph), co = Math.cos(c.ph), side = Math.abs(c.v.yaw) > 0.45; return rest({...c.v, lean: side ? 0.05 * Math.sign(c.v.yaw) : s * 0.02, hip: [0, 0.43 + Math.abs(co) * 0.04], fA: side ? [s * 0.19, 0.02 + Math.max(0, co) * 0.09] : [0.11, 0.02 + Math.max(0, co) * 0.16], fB: side ? [-s * 0.19, 0.02 + Math.max(0, -co) * 0.09] : [-0.11, 0.02 + Math.max(0, -co) * 0.16], kA: side ? Math.sign(c.v.yaw) : 1, kB: side ? Math.sign(c.v.yaw) : -1, hA: [0.28, 0.45 + s * 0.08], hB: [-0.28, 0.45 - s * 0.08], face: c.f}); },
  hold: (c) => { const w = Math.sin(c.t * 14 + c.i * 1.9); return rest({...c.v, hip: [0, 0.46], lean: w * 0.02, hA: [0.36, 0.92 + w * 0.08], hB: [-0.28, 0.5], eA: -1, face: c.f, over: c.o.sign ? (g, h) => poster(g, h.A, c.o.sign) : undefined}); },
  up: (c) => { const w = Math.sin(c.t * 9 + c.i); return rest({...c.v, hip: [0, 0.47 + Math.abs(w) * 0.02], hA: [0.42, 1.08 + w * 0.04], hB: [-0.42, 1.08 - w * 0.04], eA: -1, eB: 1, face: c.f}); },
  shrug: (c) => { const k = Math.sin(c.t * 7) * 0.5 + 0.5; return rest({...c.v, hip: [0, 0.46], hA: [0.4, 0.5 + k * 0.1], hB: [-0.4, 0.5 + k * 0.1], eA: -1, eB: 1, tilt: 0.06, face: c.f}); },
  shock: (c) => rest({...c.v, hip: [0, 0.42], lean: -0.05, hA: [0.34, 0.8], hB: [-0.34, 0.78], eA: -1, eB: 1, face: c.f}),
  grit: (c) => { const w = Math.sin(c.t * 22); return rest({...c.v, hip: [0, 0.38], lean: 0.2, fA: [0.3, 0.02], fB: [-0.3, 0.02], hA: [0.34 + w * 0.01, 0.78], hB: [0.14, 0.7], face: c.f}); },
  lean: (c) => rest({...c.v, hip: [0, 0.46], lean: 0.18, hA: [0.55, 0.3], hB: [-0.2, 0.5], face: c.f}),
  wave: (c) => { const w = Math.sin(c.t * 10); return rest({...c.v, hip: [0, 0.46], hA: [0.46 + w * 0.08, 0.96], hB: [-0.27, 0.42], eA: -1, face: c.f, under: c.o.basket ? (g, h) => basket(g, h.B) : undefined}); },
  ride: (c) => { const s = Math.sin(c.ph * 0.8), co = Math.cos(c.ph * 0.8), side = Math.abs(c.v.yaw) > 0.45; return rest({...c.v, hip: [0, 0.46], lean: 0.08, fA: side ? [0.1 + s * 0.1, 0.12 + Math.max(0, co) * 0.12] : [0.14, 0.08 + Math.max(0, co) * 0.2], fB: side ? [-0.1 - s * 0.1, 0.12 + Math.max(0, -co) * 0.12] : [-0.14, 0.08 + Math.max(0, -co) * 0.2], kA: side ? Math.sign(c.v.yaw) : 1, kB: side ? Math.sign(c.v.yaw) : -1, hA: [0.4, 0.5], hB: [-0.4, 0.5], face: c.f}); },
  cam: (c) => rest({...c.v, hip: [0, 0.46], hA: [0.36, 0.7], hB: [-0.05, 0.62], face: c.f, over: (g, h) => tvcam(g, h.B)}),
};
const CW = 2.4, CHT = 2.4, FOOT = 0.12, PPU = 150, NPOOL = 34; const SUNC = new THREE.Color('#fff4e2');
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,20,10,.55)'); g.addColorStop(0.6, 'rgba(10,20,10,.3)'); g.addColorStop(1, 'rgba(10,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const pool = []; for (let i = 0; i < NPOOL; i++) { const cv = document.createElement('canvas'); cv.width = CW * PPU; cv.height = CHT * PPU; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.35, toneMapped: false, fog: false}), root = group(0, 0, 0, scene), card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CHT), m); card.position.y = CHT / 2 - FOOT; root.add(card); card.castShadow = true;
  card.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; scene.add(blob); root.visible = blob.visible = false; pool.push({cv, g, tx, m, root, card, blob}); }
const ctl = {target: new THREE.Vector3()};
function viewOf(x, z, hd) { if (hd == null) return {back: false, yaw: 0}; let a = Math.atan2(camera.position.x - x, camera.position.z - z) - hd; a = Math.atan2(Math.sin(a), Math.cos(a)); const b = Math.abs(a) > 1.95; return {back: b, yaw: b ? 0 : clamp(-a * 0.95, -0.9, 0.9)}; }
const GOLDTINT = new THREE.Color('#ffd9b0');
function drawPerson(slot, id, i, x, y, z, hd, pose, f, o, t, ph, gold) {
  const a = pool[slot], sc = o.sc ?? 1, el = Math.atan2(camera.position.y - y, Math.hypot(camera.position.x - x, camera.position.z - z)), yaw = Math.atan2(camera.position.x - x, camera.position.z - z);
  a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.quaternion.setFromEuler(new THREE.Euler(-el * 0.8, yaw, 0, 'YXZ')); a.root.position.set(x, y, z); a.root.scale.setScalar(sc); a.m.color.copy(SUNC).lerp(GOLDTINT, gold * 0.7);
  const v = viewOf(x, z, hd), g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.cv.width, a.cv.height); g.translate(a.cv.width / 2, a.cv.height - FOOT * PPU); g.scale(PPU, -PPU); g.lineJoin = g.lineCap = 'round';
  drawStick(g, cost(id), POSE[pose]({t, i, ph, v, f: FA[f] ?? f, o})); a.tx.needsUpdate = true; a.blob.visible = y < 0.5; a.blob.position.set(x, y + 0.05, z); a.blob.scale.setScalar(sc);
}
function actors(t, gold) {
  let slot = 0; for (const p of pool) p.root.visible = p.blob.visible = false; let i = 0;
  for (const id in CH) { i++; const c = CH[id]; const s = c.segs.find((s) => t >= s.t0 && t < s.t1); if (!s) continue; if (slot >= NPOOL) break;
    const u = (t - s.t0) / (s.t1 - s.t0), a = s.a; let x = a.length > 2 ? lerp(a[0], a[2], u) : a[0], z = a.length > 2 ? lerp(a[1], a[3], u) : a[1], y = s.y ?? 0;
    if (s.follow) { const tb = VEH[s.follow[0]].tab[Math.round(t / ST)]; if (!tb) continue; const ch = Math.cos(tb[2]), sh = Math.sin(tb[2]); x = tb[0] + ch * s.follow[1] + sh * s.follow[2]; z = tb[1] - sh * s.follow[1] + ch * s.follow[2]; y = s.follow[3] ?? 0; }
    if (s.ride) { const tb = VEH[s.ride + '_b'].tab[Math.round(t / ST)]; if (!tb) continue; x = tb[0]; z = tb[1]; y = 0.28; }
    let hd = s.hd ?? null; const mv = a.length > 2 ? Math.atan2(a[2] - a[0], a[3] - a[1]) : null; if (mv !== null && s.hd === undefined && s.pose !== 'idle') hd = s.pose === 'walkb' ? mv + Math.PI : mv; if (s.ride) hd = VEH[s.ride + '_b'].tab[Math.round(t / ST)][2];
    const pose = s.pose === 'walkb' ? 'walk' : s.pose ?? 'idle', fa = s.face ? (typeof s.face === 'function' ? s.face(t) : s.face) : 'neutral', ph = (s.ride ? VEH[s.ride + '_b'].tab[Math.round(t / ST)][6] * 2.4 : (t * 5.2 + i * 1.3));
    drawPerson(slot++, id, i, x, y + (s.rise ? -2 * (1 - clamp(u * 3)) : 0), z, hd, pose, fa, s, t, ph, gold); }
}

/* ================= cameras: one entry per shot, from a to b ================= */
const K = (px, py, pz, tx, ty, tz, fov = 45) => [px, py, pz, tx, ty, tz, fov];
const mixA = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const behind = (id, back, h, ahead, th = 1.0) => (t) => { const tb = VEH[id].tab[Math.round(t / ST)] ?? VEH[id].tab.find((q) => q); return K(tb[0] - Math.sin(tb[2]) * back, h, tb[1] - Math.cos(tb[2]) * back, tb[0] + Math.sin(tb[2]) * ahead, th, tb[1] + Math.cos(tb[2]) * ahead, 55); };
const SH = [
  [0, 0.6, K(-2, 0.5, 10.5, -5.8, 3.2, 6.2, 62), K(-1, 1.1, 13, -5.6, 2.6, 6.2, 58)], [0.6, 1.0, K(-1, 1.1, 13, -5.6, 2.6, 6.2, 58), K(4, 1.5, 12, 0, 2, 4, 55)],
  [1.0, 2.67, K(16, 15, 17, -1, 0, 1), K(11, 9, 12, -1.5, 1, 2.4)], [2.67, 3.8, K(4.5, 2.2, 9, -1, 1.3, 3, 52), K(4.2, 2.2, 8.6, -1, 1.3, 3, 52)], [3.8, 5.6, K(5, 2.8, 12, 0, 1.4, 2, 48), K(3.6, 2.5, 10.4, 0.6, 1.4, 1.8, 48)],
  [5.6, 7.4, K(ROOM, 1.7, 3.6, ROOM, 1.15, -1.0, 50), K(ROOM, 1.6, 2.7, ROOM, 1.1, -1.0, 50)], [7.4, 8.25, K(ROOM, 1.9, 1.5, ROOM, 1.0, -0.8, 48), K(ROOM, 1.25, -0.2, ROOM, 0.95, -0.7, 100)],
  [8.25, 8.9, behind('teal', 7.2, 2.4, 20, 1.6), behind('teal', 7.2, 2.4, 20, 1.6)], [8.9, 9.7, behind('teal', 7.2, 2.2, 14, 3.2), behind('teal', 7.2, 2.2, 14, 3.2)], [9.7, 10.3, behind('teal', 7.2, 2.2, 14, 1.2), behind('teal', 7.2, 2.2, 14, 0.2)], [10.3, 11.5, behind('teal', 7.2, 2.3, 14, 1.2), behind('teal', 7.2, 2.3, 14, 1.2)],
  [11.5, 12.7, behind('teal', 7.0, 2.2, 8, 1.2), behind('teal', 6.0, 2.2, 8, 1.2)], [12.7, 12.9, K(0, 1, 15, 0, 1.2, 8, 55), K(0, 1, 15, 0, 1.2, 8, 55)],
  [12.9, 14.0, K(0, 0.9, 25, 0, 1.4, 9, 46), K(0, 1.0, 23.5, 0, 1.5, 9, 46)], [14.0, 14.9, K(1.5, 1.0, 16, 0.5, 0.6, 9, 55), K(1.5, 1.4, 15, 0.8, 3.2, 8, 55)], [14.9, 16.6, K(0, 0.9, 13.5, 0, 2.4, 6, 52), K(0, 1.1, 13, 0, 2.8, 6, 52)],
  [16.6, 18.3, K(0, 7, 18, 0, 0, 8, 50), K(0, 62, 4, 0, 0, 0, 42)], [18.3, 20.0, K(0, 62, 4, 0, 0, 0, 42), K(0, 34, 26, 0, 0, 3, 50)],
  [20.0, 22.0, K(0, 1.3, 19.5, 0, 3.2, -30, 50), K(0, 1.5, 17.5, 0, 5.5, -60, 50)], [22.0, 23.7, K(0, 1.5, 17.5, 0, 5.5, -60, 50), K(0, 1.5, 17.5, 0, 5.5, -60, 50)], [23.7, 25.7, K(0, 1.5, 17.5, 0, 8, -70, 50), K(0, 1.5, 18, 0, 3, -30, 46)], [25.7, 28.6, K(0, 1.6, 19, 0, 2.6, -30, 46), K(0, 1.6, 17.6, 0, 2.4, -30, 44)],
  [28.6, 29.33, K(0, 1.5, 12.6, 0, 2.4, -30, 42), K(0, 1.5, 12.6, 0, 2.4, -30, 36)], [29.33, 32.7, behind('teal', 7, 2.0, 16, 2.2), behind('teal', 6.5, 2.0, 16, 2.2)], [32.7, 33.6, K(3, 0.9, 11, -0.5, 1.2, 6, 58), K(2.5, 0.8, 11, -0.5, 1.2, 6, 58)],
  [33.6, 38.6, (t) => { const tb = VEH.redL.tab[Math.round(t / ST)]; return K(tb[0], 6.2 - (t - 33.6) * 0.1, tb[1] + 10.5 - (t - 33.6) * 0.3, tb[0], 1.0, tb[1] - 10, 52); }, null], [38.6, 39.97, (t) => { const tb = VEH.redL.tab[Math.round(t / ST)]; return K(tb[0], 5.7, tb[1] + 9.5, tb[0], 1.0, tb[1] - 10, 52); }, null],
  [39.67, 41.0, (t) => { const tb = VEH.red.tab[Math.round(t / ST)]; return K(tb[0], 5.6, tb[1] + 9.6, tb[0], 1.0, tb[1] - 10, 52); }, null], [41.0, 42.6, (t) => { const tb = VEH.red.tab[Math.round(t / ST)]; return K(tb[0] + 0.8, 1.5, tb[1] + 14, tb[0] + 0.8, 1.1, tb[1], 46); }, null],
  [42.6, 45.0, K(5.4, 1.5, 19.5, 5.0, 1.2, 5.8, 44), K(5.4, 1.5, 18.8, 5.0, 1.2, 5.8, 44)], [45.0, 45.3, K(0, 3, 16, 0, 1.4, 0, 60), K(0, 3, 16, 0, 1.4, 0, 60)],
  [45.3, 48.0, K(-6, 17, 21, 0, 0, 0, 46), K(5, 14, 17, 0, 0, 0, 46)], [48.0, 50.0, K(-13.4, 2.3, 22, -11.8, 2.0, 12.5, 46), K(-12.4, 2.3, 21, -11.6, 2.0, 12.5, 46)],
  [50.0, 52.3, K(0.5, 1.4, 24, 0.5, 1.6, 9, 46), K(0.5, 1.4, 22.5, 0.5, 1.6, 9, 46)], [52.3, 54.0, K(0, 1.6, 24, 0, 1.7, 8, 46), K(0, 1.6, 24, 0, 1.7, 8, 46)], [54.0, 56.7, K(0.5, 1.7, 23, 0.5, 1.5, 6, 46), K(0.5, 1.8, 20, 0.5, 1.4, 3.5, 46)],
  [56.7, 58.3, K(1, 2.6, 21, 1, 1.0, 2, 46), K(1, 15, 24, 1, 0, -1, 48)], [58.3, 59.6, K(1, 15, 24, 1, 0, -1, 48), K(5, 18, 20, 1, 0, -1, 50)],
];
const shake = [[11.67, 0.4, 0.25], [12.05, 0.25, 0.12], [15.0, 0.3, 0.15], [15.33, 0.3, 0.15], [16.0, 0.3, 0.12], [32.6, 0.4, 0.1]];
let camNow = null;
function camAt(t, plaza) { const f = SH.filter((s) => t >= s[0] && t < s[1]); const s = (plaza ? f[f.length - 1] : f[0]) ?? SH[SH.length - 1]; const u = clamp((t - s[0]) / (s[1] - s[0])); let k; if (typeof s[2] === 'function') k = s[2](t); else k = mixA(s[2], s[3], u * u * (3 - 2 * u) * 0.35 + u * 0.65);
  for (const [t0, d, a] of shake) if (t >= t0 && t < t0 + d) { const e = Math.exp(-(t - t0) * 7) * a; k = k.slice(); k[0] += Math.sin(t * 90) * e; k[1] += Math.cos(t * 77) * e; } return k; }
function placeCam(t, plaza, k = window.CAMO ?? camAt(t, plaza)) { camera.position.set(k[0], k[1], k[2]); camera.fov = k[6]; camera.updateProjectionMatrix(); camera.lookAt(k[3], k[4], k[5]); ctl.target.set(k[3], k[4], k[5]); camNow = k; }

/* ================= who is where (x, z; a second pair means walking there) ================= */
const row = (ids, t0, t1, x0, dx, z, o, zz = 0) => ids.forEach((id, k) => seg(id, t0, t1, [x0 + k * dx, z + (k % 2) * zz], typeof o === 'function' ? o(k) : o));
const SG = 'TOO DANGEROUS!', ML = 'MORE LIGHTS!';
seg('H', 0, 0.6, [-5.1, 6.0], {pose: 'grit', face: 'grit'}); seg('H', 0.6, 1.0, [-5.1, 6.0], {pose: 'grit', face: (t) => (t < 0.8 ? 'grit' : 'smug')}); seg('H', 1.0, 2.67, [-1.5, 2.6], {face: 'smug'}); seg('H', 2.67, 3.8, [-1.0, 3.2], {face: (t) => (t < 3.2 ? 'smug' : 'calm')});
seg('H', 3.8, 5.6, [-1, 3.2, 1.4, 0.6], {pose: 'walkb', face: 'calm'}); seg('H', 5.6, 7.4, [ROOM, -1.65], {pose: 'lean', face: 'smug', sc: 1.35, y: 0.45}); seg('H', 14.0, 14.9, [-1, 11], {pose: 'up', face: 'idea', rise: 1}); seg('H', 14.9, 18.3, [0, 9.5], {pose: 'up', face: 'idea'});
seg('H', 18.3, 20.0, [0, 11], {face: 'calm'}); seg('H', 20.0, 23.7, [1.3, 8.7], {face: 'smug'}); seg('H', 25.7, 26.6, [-8, 8, 1.2, 8.4], {pose: 'walk', face: 'neutral'}); seg('H', 26.6, 28.6, [1.2, 8.4], {pose: 'shrug', face: 'smug'});
seg('H', 45.3, 48, [-7.5, 11], {face: 'calm'}); seg('H', 50, 52.3, [4.8, 9.6], {face: 'flat'}); seg('H', 52.3, 53.0, [2.5, 9], {face: 'calm'}); seg('H', 53.0, 54.0, [2.5, 9, 2.5, 7.9], {pose: 'walkb', face: 'calm'}); seg('H', 54, 56.7, [2.5, 7.9, 2.5, 3.6], {pose: 'walkb', face: 'calm'}); seg('H', 56.7, 58.3, [2.5, 3.6, 2.5, 1.8], {pose: 'walkb', face: 'calm'}); seg('H', 58.3, 59.7, [2.5, 1.8], {face: 'calm'});
seg('PD1', 9.7, 11.5, [-6.2, 7.3], {face: 'neutral'});
seg('CY1', 0, 3.8, [0, 0], {pose: 'ride', ride: 'cy1', face: 'neutral'}); seg('CY2', 8.0, 11.7, [0, 0], {pose: 'ride', ride: 'cy2', face: 'scared'}); seg('CY3', 8.0, 11.7, [0, 0], {pose: 'ride', ride: 'cy3', face: 'neutral'}); seg('CY4', 8.2, 11.7, [0, 0], {pose: 'ride', ride: 'cy4', face: 'neutral'});
// S10 protest
row(['GR1', 'GR2', 'KD1', 'MY1', 'CY5', 'CY6'], 12.9, 14.0, -3.4, 1.35, 9.4, (k) => ({pose: 'hold', face: 'angry', sign: ML}), 0.5);
seg('PD2', 12.9, 14.0, [-4.8, 9.6], {pose: 'hold', face: 'shout', sign: ML});
row(['GR3', 'KD2', 'MY2', 'CY7', 'CY8'], 14.9, 16.6, -4.4, 2.0, 3.2, {pose: 'shock', face: 'shock'}, 0.6);
row(['EX1', 'EX2', 'EX3', 'EX4', 'EX5', 'EX6'], 16.6, 18.3, 4.6, 0.8, 1.0, {face: 'angry'}, 2.4);
// S14 tiny citizens in the new plaza
for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r = 7 + (k % 3) * 1.6; seg('EY' + k, 18.3, 20, [Math.cos(a) * r, Math.sin(a) * r + 2, Math.cos(a + 0.5) * r, Math.sin(a + 0.5) * r + 2], {pose: 'walk', face: 'neutral'}); }
// S15-S18 plaza, sunset
seg('GR4', 20, 25.7, [-1.4, 9.5], {face: (t) => (t < 22.8 ? 'grumpy' : 'shock'), basket: true}); seg('KD3', 20, 25.7, [-0.1, 9.1], {face: (t) => (t < 23 ? 'grumpy' : 'flat')}); seg('MY3', 20, 25.7, [-2.8, 9.9], {face: (t) => (t < 22.4 ? 'grumpy' : t < 23.4 ? 'angry' : 'shock')});
seg('GR4', 25.7, 28.6, [-1.5, 10.4], {face: 'grumpy', basket: true}); seg('KD3', 25.7, 28.6, [-0.2, 10.6], {face: 'flat'}); seg('MY3', 25.7, 28.6, [-2.9, 9.6], {face: 'grumpy'});
seg('CY9', 20.2, 21.6, [0, 0], {pose: 'ride', ride: 'cy5', face: 'neutral'}); seg('CY10', 23.7, 25.7, [0, 0], {pose: 'ride', ride: 'cy6', face: (t) => (t < 24.6 ? 'shock' : 'grumpy')}); seg('DR2', 23.7, 25.7, [2.8, 3.1], {sc: 0.9, face: 'flat'});
// S20-S21 flashback
seg('CY11', 29.4, 32.7, [0, 0], {pose: 'ride', ride: 'cy7', face: 'neutral'}); seg('CY12', 29.4, 32.7, [0, 0], {pose: 'ride', ride: 'cy8', face: 'neutral'});
seg('GR5', 32.7, 33.6, [-0.6, 7.2], {pose: 'shock', face: 'shock'}); seg('KD4', 32.7, 33.6, [0.7, 7.5], {face: 'flat'}); seg('CY13', 32.7, 33.6, [-3.4, 7.8], {pose: 'shock', face: 'scared'});
// S22-S23 supermarket lot
seg('SH1', 33.6, 37, [LOT - 9.6, -7.2], {face: 'neutral'}); seg('PD3', 37, 38.9, [LOT - 7.5, -7.8, LOT + 8, -2.5], {pose: 'walk', face: 'neutral'}); seg('PD4', 38, 39.97, [LOT + 13, -3.2], {face: 'neutral'}); seg('SH1', 37, 39.97, [LOT - 9.6, -7.2, LOT - 4, -8.5], {pose: 'walk', face: 'neutral'});
seg('GR6', 39.67, 41, [7.2, -0.2, 0.2, -0.2], {pose: 'walk', face: 'neutral', basket: true});
seg('DR', 41, 45.3, [0, 0], {follow: ['red', -0.52, 0.3, 0.42], sc: 0.6, face: (t) => (t < 42.67 ? 'flat' : 'relaxed')}); who('DR').segs[0].follow = ['red', -0.52, 0.3, 0.42];
seg('GR7', 42.6, 43.8, [11, 6.2, 6.8, 6.2], {pose: 'walk', face: 'neutral', basket: true}); seg('GR7', 43.8, 45.3, [6.8, 6.2], {pose: 'wave', face: 'relaxed', basket: true});
// S27-S33
row(['CY14', 'CY15', 'KD5', 'GR8', 'MY4'], 45.3, 48, -9.4, 1.1, 12.2, {pose: 'hold', face: 'angry', sign: SG}, 0.6);
row(['CY16', 'CY17', 'CY18', 'KD6', 'MY5', 'GR9', 'EX7', 'EX8'], 50, 52.3, -4.2, 1.1, 9.4, (k) => ({pose: k === 3 || k === 4 ? 'hold' : 'hold', face: 'shout', sign: SG}), 0.6);
seg('RP', 52.3, 54, [-1.4, 9.4], {pose: 'shock', face: 'shock'}); seg('CM', 52.3, 58.3, [-2.8, 9.1], {pose: 'cam', face: 'neutral'}); row(['EX9', 'EX10', 'EX11', 'EX12', 'EX13'], 52.3, 56.7, -5.6, 1.0, 7.0, {pose: 'hold', face: 'angry', sign: SG}, 0.5);
seg('RP', 54, 58.3, [-1.4, 9.4], {pose: 'shock', face: 'shock'});
for (let k = 0; k < 14; k++) seg('EZ' + k, 56.7, 59.7, [-10 + (k % 5) * 1.5, 8 + Math.floor(k / 5) * 1.6], {pose: k % 2 ? 'hold' : 'idle', sign: SG, face: 'angry'});
seg('CYA', 54.4, 55.5, [0, 0], {pose: 'ride', ride: 'cyA', face: 'smug'}); seg('CYB', 55, 56.2, [0, 0], {pose: 'ride', ride: 'cyB', face: 'neutral'});
for (let k = 0; k < 6; k++) seg('EW' + k, 18.3, 20, [3 + k * 0.8, 15 + (k % 2) * 0.8], {face: 'neutral'});

/* ================= effects ================= */
const EV = []; const ev = (t, type, x, y, z, s = 1, c = '#ffffff') => EV.push({t, type, x, y, z, s, c});
ev(0.45, 'burst', -6.2, 0.4, 6.2, 1.2, '#8a6a4a'); for (let k = 0; k < 6; k++) ev(0.45 + k * 0.05, 'puff', -6.2 + rr(k, 1) - 0.5, 0.5, 6.2 + rr(k, 2) - 0.5, 0.9, '#b8a888');
for (let k = 0; k < 8; k++) ev(11.67 + k * 0.03, 'puff', 1.9 + (rr(k, 3) - 0.5) * 3, 0.7 + rr(k, 4), 1.7 + (rr(k, 5) - 0.5) * 2, 1.4, '#c4b49a'); for (let k = 0; k < 18; k++) ev(11.67, 'chip', 2 + (rr(k, 6) - 0.5) * 2, 0.8, 1.6 + (rr(k, 7) - 0.5), 1, k % 2 ? '#9ed4ff' : '#444');
for (let t = 11.8; t < 14.2; t += 0.1) { const z = lerp(1.6, -22, clamp((t - 11.7) / 2.5)); ev(t, 'smoke', 1.9, 1.3, z, 0.45, '#d8d8d8'); } for (let t = 16.6; t < 18.3; t += 0.18) { ev(t, 'smoke', -2.6, 1.4, -2.2, 0.9, '#e8e8e8'); }
for (const [x, z] of [[-6.2, 6.2], [6.2, 6.2], [-6.2, -6.2], [6.2, -6.2], [-2, 18], [2, 18]]) { ev(15.0, 'burst', x, 4.4, z, 1.6, '#555'); ev(15.0, 'puff', x, 4.4, z, 2.2, '#d8d0c0'); } for (const [x, y, z] of [[6.3, 3.1, 12], [-6.4, 3.1, 24]]) { ev(15.33, 'burst', x, y, z, 1.3, '#4a7ac8'); ev(15.33, 'puff', x, y, z, 1.8, '#e8e8e8'); }
ev(15.67, 'fw', -3, 9, 4, 1, '#4be06a'); ev(15.67, 'fw', 3, 10, 3, 0.9, '#f2d02a'); ev(15.8, 'fw', 0, 8, 6, 0.9, '#f09a2a'); ev(16.0, 'fw', 0, 11, 2, 1.4, '#ff4a2a'); ev(16.1, 'fw', -6, 9, 0, 1, '#ffd24a'); ev(16.15, 'fw', 5, 9, -2, 1, '#6ad4ff');
for (let k = 0; k < 24; k++) ev(16.33 + k * 0.03, 'spark', (rr(k, 8) - 0.5) * 10, 0.2, (rr(k, 9) - 0.5) * 20, 1, '#fff6c0');
for (let k = 0; k < 14; k++) ev(18.6 + k * 0.08, 'puff', Math.cos(k * 1.1) * (k * 0.8), 0.3, Math.sin(k * 1.1) * (k * 0.8), 2.0, '#d4894a');
const poolS = [...Array(700)].map(() => sprite(dotT, '#ffffff', scene)), puffs = [...Array(220)].map(() => sprite(puffT, '#ffffff', scene));
const ufoT = canvasTex(128, 64, (c) => { c.fillStyle = '#9aa6b4'; c.beginPath(); c.ellipse(64, 38, 56, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#7ac8e8'; c.beginPath(); c.ellipse(64, 28, 22, 18, 0, Math.PI, 0); c.fill(); c.fillStyle = '#ffd24a'; for (const x of [28, 64, 100]) { c.beginPath(); c.arc(x, 40, 4, 0, TAU); c.fill(); } }); const ufo = sprite(ufoT, '#ffffff', scene, {fog: false}); ufo.scale.set(3.2, 1.6, 1);
for (const s of [...poolS, ...puffs]) { s.visible = false; s.renderOrder = 4; }
function fx(t) {
  let ns = 0, np = 0; for (const s of poolS) s.visible = false; for (const s of puffs) s.visible = false;
  const sp = (x, y, z, size, col, op) => { if (ns >= poolS.length) return; const s = poolS[ns++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = op; };
  const pf = (x, y, z, size, col, op) => { if (np >= puffs.length) return; const s = puffs[np++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = op; };
  EV.forEach((e, n) => { const age = t - e.t; if (age < 0) return;
    if (e.type === 'puff') { if (age > 2.2) return; const k = age / 2.2; pf(e.x, e.y + age * 0.9, e.z, (1 + age * 2.2) * e.s, e.c, 0.45 * (1 - k) * (1 - k)); }
    else if (e.type === 'smoke') { if (age > 2.2) return; const k = age / 2.2; pf(e.x + age * 0.2, e.y + age * 1.4, e.z, (0.7 + age * 1.3) * e.s, e.c, 0.6 * (1 - k)); }
    else if (e.type === 'burst' || e.type === 'chip') { if (age > 1.4) return; const k = age / 1.4; for (let d = 0; d < (e.type === 'chip' ? 1 : 14); d++) { const a = rr(n, d) * TAU, v = (2 + rr(n, d + 9) * 4) * e.s, up = 3 + rr(n, d + 20) * 6, y = e.y + up * age - 6 * age * age; if (y < 0.05) continue; sp(e.x + Math.cos(a) * v * age, y, e.z + Math.sin(a) * v * age, 0.22 * e.s, e.c, 1 - k * k); } }
    else if (e.type === 'fw') { if (age > 1.6) return; const k = age / 1.6; for (let d = 0; d < 46; d++) { const a = rr(n, d) * TAU, b = (rr(n, d + 50) - 0.5) * Math.PI, v = (3.5 + rr(n, d + 70) * 2) * e.s; sp(e.x + Math.cos(a) * Math.cos(b) * v * age * 1.2, e.y + Math.sin(b) * v * age * 1.2 - 2 * age * age, e.z + Math.sin(a) * Math.cos(b) * v * age * 1.2, 0.5 * e.s * (1 - k * 0.6), e.c, 1 - k); } }
    else if (e.type === 'spark') { if (age > 0.9) return; const k = age / 0.9; sp(e.x, e.y + age * 3, e.z, 0.4 * (1 - k), e.c, 1 - k); } });
  if ((t >= 19.6 && t < 29) || t >= 39.97) for (const [x, z] of town.fount) for (let d = 0; d < 10; d++) { const ph = (t * 1.6 + d / 10) % 1, a = d * 2.4; sp(x + Math.cos(a) * ph * 0.6, 0.8 + Math.sin(ph * Math.PI) * 1.6, z + Math.sin(a) * ph * 0.6, 0.22, '#e8f6ff', 0.9 * (1 - ph * 0.5)); }
  ufo.visible = t >= 22 && t < 23.7; ufo.position.set(lerp(-10, -3, (t - 22) / 1.7), 47, -70);
}

/* ================= crashes board ================= */
const boardC = document.createElement('canvas'); boardC.width = 512; boardC.height = 340; const boardT = new THREE.CanvasTexture(boardC); boardT.colorSpace = THREE.SRGBColorSpace;
function drawBoard(t) { const c = boardC.getContext('2d'); c.fillStyle = '#f6efde'; c.fillRect(0, 0, 512, 340); c.fillStyle = '#2d5fa8'; c.fillRect(0, 0, 512, 80); c.fillStyle = '#fff'; c.font = 'bold 56px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CRASHES', 256, 42);
  c.fillStyle = '#222'; c.font = 'bold 28px sans-serif'; c.textAlign = 'left'; c.fillText('BEFORE', 14, 130); c.fillText('NOW', 14, 250); const ic = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 40, 16); c.fillRect(x + 8, y - 12, 24, 14); c.fillStyle = '#222'; c.beginPath(); c.arc(x + 9, y + 18, 6, 0, TAU); c.arc(x + 31, y + 18, 6, 0, TAU); c.fill(); };
  for (let i = 0; i < 8; i++) ic(150 + (i % 4) * 85, 105 + Math.floor(i / 4) * 40, '#d6342a'); for (let i = 0; i < 4; i++) if (t > 48.3 + i * 0.22) ic(150 + i * 85, 235, '#2fa55a'); boardT.needsUpdate = true; }
const board = group(-11.5, 0, 12.5, scene); bx(0.15, 2.0, 0.15, mat('#5a4636'), -1.6, 1, 0, board); bx(0.15, 2.0, 0.15, mat('#5a4636'), 1.6, 1, 0, board); add(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshBasicMaterial({map: boardT}), 0, 2.5, 0.1, board, false); bx(3.8, 2.6, 0.12, mat('#5a4636'), 0, 2.5, 0, board);
const thrown = group(0, 0, 0, scene); { const lt = new THREE.Group(); bx(0.5, 1.3, 0.4, mat('#16181c'), 0, 0, 0, lt); bx(0.2, 3.2, 0.2, mat('#6a6e76', 0.5, 0.5), 0, -2.2, 0, lt); thrown.add(lt); }
const rub = group(-6.2, 0, 6.2, scene); for (let k = 0; k < 9; k++) bx(0.25 + rr(k, 1) * 0.3, 0.2, 0.25 + rr(k, 2) * 0.3, mat(k % 3 ? '#8a8a8a' : '#c4473c', 0.9), (rr(k, 3) - 0.5) * 1.6, 0.1 + rr(k, 4) * 0.1, (rr(k, 5) - 0.5) * 1.6, rub);

/* ================= one frame ================= */
const TL = town.lights;
function setup(t, plaza) {
  const cross = (t < 18.5) || (t >= 29 && t < 39.5), pl = (t >= 18.5 && t < 29) || t >= 39.5;
  town.furn.visible = (t < 15.0) || (t >= 29 && t < 39.5); town.lines.visible = (t < 16.33) || (t >= 29 && t < 39.5);
  town.curbs.visible = (t < 17.67) || (t >= 29 && t < 39.5); town.curbs.scale.y = t >= 17.33 && t < 17.67 ? lerp(1, 0.02, (t - 17.33) / 0.34) : 1;
  town.plaza.visible = pl; const p = t >= 18.5 && t < 29 ? Math.max(0.001, span(t, 18.5, 19.7)) : 1; town.plaza.scale.set(p, 1, p); town.grass.scale.set(1, t >= 18.5 && t < 29 ? Math.max(0.01, span(t, 19, 19.5)) : 1, 1); town.boll.scale.setScalar(t >= 18.5 && t < 29 ? Math.max(0.001, span(t, 19.3, 19.8)) : 1);
  TL.forEach((l, i) => { l.visible = !(i === 0 && t >= 0.45 && t < 29); setLight(l, i === 0 && t < 0.33 ? 'r' : i === 0 ? 'y' : (t >= 29.67 && t < 39.5 && i >= 4) ? 'g' : (t >= 29.67 && t < 39.5) ? 'r' : 'r'); });
  const th = t >= 0.45 && t < 16.6 ? (t < 2.67 ? (t - 0.45) / 2.22 : 1) : -1; thrown.visible = th >= 0; if (th >= 0) { thrown.position.set(lerp(-6.2, -10, th), 0.2 + (t < 2.67 ? Math.sin(th * Math.PI) * 5 : 0), lerp(6.2, -3, th)); thrown.rotation.set(th * 9, th * 4, th * 6 * (t < 2.67 ? 1 : 0) + 1.2); if (t >= 2.67) thrown.rotation.set(0.2, 0.7, 1.45); thrown.position.y = Math.max(thrown.position.y, t >= 2.67 ? 0.25 : 0.2); }
  rub.visible = t >= 0.45 && t < 16.6; boardT; board.visible = t >= 45; if (t >= 47.5 && t < 50.5) drawBoard(t); else if (t >= 50.5 && t < 50.55) drawBoard(60);
}
const wheelR = (v) => (v.kind === 'bus' ? 0.5 : v.kind === 'truck' ? 0.42 : v.kind === 'van' ? 0.36 : 0.34);
function vehicles(t, gold) {
  const i = Math.round(t / ST); let n = 0;
  for (const k in VEH) { const v = VEH[k], tb = window.LINEUP && !v.bike ? [600 + (n++) * 6, 0, 0.6, 0, 0, 0, 0] : v.tab[i]; if (!tb) { v.g.visible = false; continue; } v.g.visible = true; v.g.position.set(tb[0], tb[3], tb[1]); v.g.quaternion.setFromEuler(new THREE.Euler(tb[5], tb[2], tb[4], 'YXZ'));
    const ws = v.g.userData.wheels; if (ws) ws.forEach((w) => { w.rotation.x = tb[6] / (v.bike ? 0.36 : wheelR(v)); });
    if (!v.bike) { const hd = v.lights.some(([a, b, m]) => m === 'head' && t >= a && t < b) || gold > 0.5, br = v.lights.some(([a, b, m]) => m.startsWith('brake') && t >= a && t < b); v.g.userData.head.forEach((h) => { h.material.emissiveIntensity = hd ? 1.6 : 0.1; }); v.g.userData.tail.forEach((h) => { h.material.emissiveIntensity = br ? 2.2 : 0.05; }); } }
}
function view(t, plaza, gold) { placeCam(t, plaza); light(gold, {x: ctl.target.x, z: ctl.target.z}); setup(t); vehicles(t, gold); actors(t, gold); fx(t); renderer.render(scene, camera); }
let img = null;
function frame(t) {
  const dis = t >= 39.67 && t < 39.97;
  if (dis) { view(t, false, 0); oc.globalAlpha = 1; oc.drawImage(renderer.domElement, 0, 0); view(t, true, 1); oc.globalAlpha = (t - 39.67) / 0.3; oc.drawImage(renderer.domElement, 0, 0); oc.globalAlpha = 1; }
  else { view(t, t >= 39.97, window.LINEUP ? 0 : goldAt(t)); oc.globalAlpha = 1; oc.drawImage(renderer.domElement, 0, 0); }
  const w = out.width, h = out.height, v = oc.createRadialGradient(w / 2, h * 0.5, h * 0.32, w / 2, h * 0.5, h * 0.74); v.addColorStop(0, 'rgba(10,20,30,0)'); v.addColorStop(1, 'rgba(10,20,30,.2)'); oc.fillStyle = v; oc.fillRect(0, 0, w, h);
  if (t >= 18.3 && t < 20.3) { const a = 0.4 * Math.sin(clamp((t - 18.3) / 2) * Math.PI); oc.fillStyle = `rgba(255,150,60,${a})`; oc.fillRect(0, 0, w, h); }
  if (t >= 58.33) { const a = clamp((t - 58.33) / 0.3), pw = w * 0.42, ph = h * 0.05, px = w * 0.2, py = h * 0.07; oc.globalAlpha = a; oc.fillStyle = '#e02a2a'; oc.beginPath(); oc.roundRect(px, py, pw, ph, ph / 2); oc.fill(); oc.fillStyle = '#fff'; oc.font = `bold ${ph * 0.46}px sans-serif`; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText('Subscribe for more', px + pw / 2 + ph * 0.25, py + ph / 2); oc.globalAlpha = 1; }
  return out.toDataURL('image/jpeg', 0.92);
}
function strip() { const ids = ['H', 'GR1', 'KD1', 'MY1', 'CY5', 'RP', 'CM', 'SH1', 'PD1', 'EX2'], poses = ['idle', 'walk', 'hold', 'up', 'shrug', 'shock', 'grit', 'wave', 'cam', 'ride'], cw = 200, ch = 280; const cv = document.createElement('canvas'); cv.width = ids.length * cw; cv.height = poses.length * ch; const c = cv.getContext('2d'); c.fillStyle = '#9db8d0'; c.fillRect(0, 0, cv.width, cv.height);
  poses.forEach((p, j) => ids.forEach((id, i) => { c.save(); c.translate(i * cw + cw / 2, j * ch + ch - 28); c.scale(140, -140); c.lineJoin = c.lineCap = 'round'; drawStick(c, cost(id), POSE[p]({t: 1, i, ph: 0.8, v: {yaw: 0}, f: id === 'H' ? FACE.smug : FACE.neutral, o: {sign: 'MORE LIGHTS!', basket: id.startsWith('GR')}})); c.restore(); })); return cv.toDataURL('image/jpeg', 0.9); }
window.frame = frame; window.strip = strip; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
