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
const goldAt = (t) => (t < 18.3 ? 0 : t < 19.2 ? (t - 18.3) / 0.9 : t < 29 ? 1 : t < 39.7 ? 0 : 1);
const ease = (u, k) => (k === 'lin' ? u : k === 'in' ? u * u : k === 'out' ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u));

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
const FA = {neutral: FACE.neutral, flat: FACE.flat, calm: FACE.calm, smug: FACE.smug, shock: FACE.shock, angry: FACE.angry, shout: FACE.shout, scared: FACE.scared, grumpy: FACE.sad, relaxed: FACE.proud, grit: face('angry', {eye: 'line', mouth: 'laugh', brow: 1}), idea: FACE.laugh, wave: FACE.proud, proud: FACE.proud, laugh: FACE.laugh};
const poster = (g, h, txt, bg = '#f6ecd0', fg = '#c4302a') => { g.save(); g.translate(h[0], h[1]); line(g, INK, 0.05, () => { g.moveTo(0, -0.5); g.lineTo(0, 0.3); }); shape(g, bg, () => g.roundRect(-0.52, 0.3, 1.04, 0.6, 0.04), 0.03); g.save(); g.translate(0, 0.6); g.scale(1, -1); g.fillStyle = fg; g.font = 'bold 0.17px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ws = txt.split(' '); ws.forEach((w, i) => g.fillText(w, 0, (i - (ws.length - 1) / 2) * 0.2)); g.restore(); g.restore(); };
const basket = (g, h) => { g.save(); g.translate(h[0], h[1] - 0.1); shape(g, '#c9a060', () => { g.moveTo(-0.17, 0); g.lineTo(0.17, 0); g.lineTo(0.13, -0.17); g.lineTo(-0.13, -0.17); }, 0.02); line(g, '#e8d090', 0.03, () => { g.moveTo(-0.15, 0.0); g.quadraticCurveTo(0, 0.2, 0.15, 0); }); line(g, '#e8c070', 0.05, () => { g.moveTo(0.06, 0.02); g.lineTo(0.22, 0.2); }); g.restore(); };
const tvcam = (g, h) => { g.save(); g.translate(h[0], h[1]); shape(g, '#2a2d36', () => g.roundRect(-0.2, -0.1, 0.5, 0.26, 0.04), 0.025); shape(g, '#888', () => g.arc(0.36, 0.03, 0.09, 0, TAU), 0.02); g.restore(); };
const cart = (g, h) => { g.save(); g.translate(h[0] + 0.12, h[1] - 0.18); shape(g, '#c9ced6', () => { g.moveTo(0, 0.08); g.lineTo(0.62, 0.08); g.lineTo(0.5, -0.36); g.lineTo(0.1, -0.36); }, 0.02); line(g, '#6a6e76', 0.035, () => { g.moveTo(0, 0.08); g.lineTo(-0.02, 0.26); g.lineTo(-0.12, 0.26); }); for (const x of [0.16, 0.46]) shape(g, '#222', () => g.arc(x, -0.43, 0.055, 0, TAU), 0.01); g.restore(); };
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
  cart: (c) => ({...POSE.walk(c), over: (g, h) => cart(g, h.A)}), cartidle: (c) => ({...POSE.idle(c), over: (g, h) => cart(g, h.A)}),
  cam: (c) => rest({...c.v, hip: [0, 0.46], hA: [0.36, 0.7], hB: [-0.05, 0.62], face: c.f, over: (g, h) => tvcam(g, h.B)}),
};
const SCL = {H: 1.43, GR: 1.29, KD: 0.86, MY: 1.36, CY: 1.36, RP: 1.36, CM: 1.36, SH: 1.29, DR: 0.7, PD: 1.3, EX: 1.3, EY: 1.0};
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
  const a = pool[slot], sc = o.sc ?? SCL[id.replace(/\d+$/, '')] ?? 1.3, el = Math.atan2(camera.position.y - y, Math.hypot(camera.position.x - x, camera.position.z - z)), yaw = Math.atan2(camera.position.x - x, camera.position.z - z);
  a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.quaternion.setFromEuler(new THREE.Euler(-el * 0.8, yaw, 0, 'YXZ')); a.root.position.set(x, y, z); a.root.scale.setScalar(sc); a.m.color.copy(SUNC).lerp(GOLDTINT, gold * 0.7); a.m.opacity = o.fade ? 1 - span(t, o.fade[0], o.fade[1]) : 1;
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
    drawPerson(slot++, id, i, x, y + (s.rise ? -2.2 * (1 - clamp((t - s.t0) / s.rise)) : 0), z, hd, pose, fa, s, t, ph, gold); }
}


/* ================= cameras: one entry per shot, from a to b ================= */
const K = (px, py, pz, tx, ty, tz, fov = 45) => [px, py, pz, tx, ty, tz, fov];
const mixA = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const CHASE = (id, back, up, look, fov, th = 1.1) => (t) => { const v = VEH[typeof id === 'function' ? id(t) : id], tb = v.tab[Math.round(t / ST)] ?? v.tab.find((q) => q); return K(tb[0] - Math.sin(tb[2]) * back, up, tb[1] - Math.cos(tb[2]) * back, tb[0] + Math.sin(tb[2]) * look, th, tb[1] + Math.cos(tb[2]) * look, fov); };
const TRACK = (id, a, b, fov, th = 1.0) => (t) => { const v = VEH[id], tb = v.tab[Math.round(t / ST)] ?? v.tab.find((q) => q), u = clamp((t - a.t0) / (a.t1 - a.t0)); return K(lerp(a.x0, a.x1, u), a.y, a.z, tb[0], th, tb[1], fov); };
const heroCam = (t0, t1, p0, p1, fov, th, ease2 = 'lin') => (t) => { const u = ease(clamp((t - t0) / (t1 - t0)), ease2), h = posOf('H', t); return K(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u), h[0], th(u), h[1], fov); };
const RS = (name) => name;
// look events: [[time, target|null], ...] null = the plain look-ahead; smooth between keys
const LK = {
  s7: [[8.7, null], [9.2, [0, 6, -16]], [9.8, [8, 2, -14]], [10.3, [0, 0, 18]], [11.0, null]],
  s18: [[30.0, null], [30.9, [0, 6, -16]], [31.4, null]],
};
const SH = [
  [0, 1.0, K(-4.5, 1.0, -3.0, -7, 2.0, -7, 55), K(-4.5, 1.6, -1.5, -7, 2.0, -7, 55), 'out'],
  [1.0, 2.7, K(14, 11, 18, 0, 0, 0, 50), K(9, 7, 12, -2, 1, -1, 50), 'io'],
  [2.7, 3.8, K(3, 1.2, 6, -2, 1.6, 0, 45), K(2.2, 1.2, 4.8, -2, 1.6, 0, 45), 'lin'],
  [3.8, 5.6, K(4, 1.4, 7, 0, 1.5, 0, 42), K(3.2, 1.4, 5.8, 0, 1.5, 0, 42), 'lin'],
  [5.6, 7.4, K(ROOM, 1.7, 3.6, ROOM, 1.15, -1.0, 50), K(ROOM, 1.6, 2.7, ROOM, 1.1, -1.0, 50), 'io'],
  [7.4, 8.3, K(ROOM, 1.9, 1.5, ROOM, 1.0, -0.8, 48), K(ROOM, 1.25, -0.2, ROOM, 0.95, -0.7, 100), 'in'],
  [8.3, 11.5, CHASE('teal', 5.5, 2.2, 6, 60), null, 'lin', LK.s7],
  [11.5, 12.7, CHASE('teal', 5.5, 2.2, 6, 60), null, 'lin'],
  [12.7, 14.0, K(0, 0.9, 14, 0, 1.5, 6, 55), K(0, 1.0, 11.5, 0, 1.5, 6, 55), 'lin'],
  [14.0, 14.9, K(2, 1.0, 10, 0, 0.5, 7, 55), K(2, 1.0, 10, -1, 6, -6, 55), 'io'],
  [14.9, 16.6, K(-1, 1.2, -1, -1, 2, -7, 50), K(-1, 1.3, -2.5, -1, 2, -7, 50), 'lin'],
  [16.6, 18.3, K(-1, 3, -1, 0, 0, -6, 50), K(0, 38, 0, 0, 0, -1, 50), 'io'],
  [18.3, 20.0, K(0, 38, 0, 0, 0, -4, 50), K(0, 30, 6, 0, 0, -4, 50), 'lin'],
  [20.0, 22.0, K(10, 1.2, 20, -2, 2.5, -8, 50), K(6, 1.4, 16, -2, 2.5, -8, 50), 'io'],
  [22.0, 23.7, K(7, 1.3, 15, -1, 1.6, 9, 45), K(6, 1.3, 14, -1, 1.6, 9, 45), 'lin'],
  [23.7, 24.2, K(0, 1.6, 22, -1, 1.6, 9, 50), K(0, 1.6, 22, 0, 6, -24, 50), 'io'],
  [24.2, 25.7, K(0, 1.5, 14, 0, 1.6, 5, 42), K(0, 1.5, 14, 0, 1.6, 5, 42), 'lin'],
  [25.7, 29.0, K(0, 1.5, 14, 0, 1.6, 5, 42), K(0, 1.5, 11.5, 0, 1.6, 5, 42), 'lin'],
  [29.0, 32.7, CHASE('teal', 5.5, 2.2, 6, 60), null, 'lin', LK.s18],
  [32.7, 33.7, K(0, 1.2, 10, 0, 1.5, 5, 45), K(0, 1.2, 10, 0, 1.5, 5, 45), 'lin'],
  [33.7, 40.0, CHASE('redL', 6, 4.5, 6, 55), null, 'lin'],
  [39.7, 41.0, CHASE('redP', 6, 4.5, 6, 55), null, 'lin'],
  [41.0, 42.6, TRACK('redP', {t0: 41, t1: 42.6, x0: -4, x1: 14, y: 1.1, z: 12}, null, 40), null, 'lin'],
  [42.6, 45.0, K(0, 1.3, 12, 0, 1.3, 6, 40), K(0, 1.3, 12, 0, 1.3, 6, 40), 'lin'],
  [45.0, 45.7, K(0, 1.5, 12, 0, 1.5, 6, 45), K(12, 1.5, 12, 12, 1.5, 6, 45), 'io'],
  [45.7, 48.0, K(-16, 12, 16, 0, 0, 0, 55), K(-8, 8, 12, 0, 0, 0, 55), 'io'],
  [48.0, 49.3, K(4, 1.6, 15, -2, 1.7, 10, 42), K(2, 1.6, 14, -2, 1.7, 10, 42), 'lin'],
  [49.3, 52.0, K(1, 1.0, 15, -2, 1.8, 9, 42), K(0, 1.2, 12.5, -2, 1.8, 9, 42), 'lin'],
  [52.0, 54.0, K(0, 1.5, 13.5, 0, 1.6, 7, 42), K(0, 1.5, 13.5, 0, 1.6, 7, 42), 'lin'],
  [54.0, 56.7, heroCam(54, 56.7, [0, 1.5, 13], [1, 1.5, 11.5], 42, () => 1.7), null, 'lin'],
  [56.7, 58.4, heroCam(56.7, 58.4, [0, 2, 14], [0, 14, 22], 50, (u) => lerp(1.6, 0.8, u), 'io'), null, 'lin'],
  [58.4, 59.7, K(6, 30, 16, 7, 0, 2, 50), K(2, 32, 12, 7, 0, 2, 50), 'lin'],
];
const WHIP = [[0.7, 1.0, 1.35], [28.7, 29.0, 1.35], [39.7, 40.0, 1.35], [44.7, 45.0, 1.2]];
const shake = [[11.6, 0.45, 0.3], [11.95, 0.3, 0.15], [15.0, 0.3, 0.15], [15.3, 0.3, 0.15], [16.0, 0.3, 0.1]];
const BLUR = [[0.7, 1.0, 10, 0.06], [1.0, 2.7, 3, 0.025], [3.8, 5.6, 3, 0.02], [23.7, 24.2, 10, 0.06], [28.7, 29.0, 10, 0.06], [32.85, 33.45, 4, 0.04], [39.7, 40.0, 8, 0.06], [44.7, 45.0, 8, 0.06], [45.0, 45.7, 8, 0.05]];
const sm = (u) => u * u * (3 - 2 * u);
function lookMix(t, base, keys) { if (!keys || t < keys[0][0] || t >= keys[keys.length - 1][0]) return base; let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++; const [ta, a] = keys[i], [tb, b] = keys[i + 1], u = sm(clamp((t - ta) / (tb - ta))), A = a ?? base, B = b ?? base; return A.map((v, j) => lerp(v, B[j], u)); }
let camNow = null;
function camAt(t, plaza) {
  const f = SH.filter((s) => t >= s[0] && t < s[1]); const s = (plaza ? f[f.length - 1] : f[0]) ?? SH[SH.length - 1]; const u = clamp((t - s[0]) / (s[1] - s[0])); let k;
  if (typeof s[2] === 'function') { k = s[2](t); if (s[5]) { const l = lookMix(t, k.slice(3, 6), s[5]); k = k.slice(); k[3] = l[0]; k[4] = l[1]; k[5] = l[2]; } } else k = mixA(s[2], s[3], ease(u, s[4]));
  for (const [t0, d, a] of shake) if (t >= t0 && t < t0 + d) { const e = Math.exp(-(t - t0) * 7) * a; k = k.slice(); k[0] += Math.sin(t * 90) * e; k[1] += Math.cos(t * 77) * e; }
  for (const [t0, t1, amt] of WHIP) if (t >= t0 && t < t1) { const u2 = (t - t0) / (t1 - t0), th = -amt * u2 * u2, dx = k[3] - k[0], dz = k[5] - k[2]; k = k.slice(); k[3] = k[0] + dx * Math.cos(th) + dz * Math.sin(th); k[5] = k[2] - dx * Math.sin(th) + dz * Math.cos(th); }
  return k; }
function placeCam(t, plaza, k = window.CAMO ?? camAt(t, plaza)) { camera.position.set(k[0], k[1], k[2]); camera.fov = k[6]; camera.updateProjectionMatrix(); camera.lookAt(k[3], k[4], k[5]); ctl.target.set(k[3], k[4], k[5]); camNow = k; }


/* ================= who is where (x, z; a second pair means walking there) ================= */
const row = (ids, t0, t1, x0, dx, z, o, zz = 0) => ids.forEach((id, k) => seg(id, t0, t1, [x0 + k * dx, z + (k % 2) * zz], typeof o === 'function' ? o(k) : o));
const SG = 'TOO DANGEROUS!', ML = 'MORE LIGHTS!';
const alt = (k) => (t) => ((Math.floor(t / 0.4) + k) % 2 ? 'shout' : 'angry');
const talk = (name, a, b) => (t) => face(name, {talk: t >= a && t < b ? 0.45 + 0.45 * Math.sin(t * 17) : 0});
const posOf = (id, t) => { const c = CH[id], s = c.segs.find((q) => t >= q.t0 && t < q.t1) ?? c.segs[c.segs.length - 1], u = clamp((t - s.t0) / (s.t1 - s.t0)), a = s.a; return a.length > 2 ? [lerp(a[0], a[2], u), lerp(a[1], a[3], u)] : [a[0], a[1]]; };
const LOTX = 300;
// HERO
seg('H', 0, 1.0, [-6.6, -6.4], {face: 'angry'}); seg('H', 1.0, 2.7, [-2, 0], {face: 'smug'}); seg('H', 2.7, 3.8, [-2, 0], {face: (t) => (t < 3.2 ? 'smug' : 'calm')}); seg('H', 3.8, 5.6, [-2, 0, 2.5, -1.5], {pose: 'walkb', face: 'calm'});
seg('H', 5.6, 7.4, [ROOM, -1.65], {pose: 'lean', face: 'proud', sc: 1.35, y: 0.45}); seg('H', 7.4, 8.0, [ROOM, -1.65], {pose: 'lean', face: 'neutral', sc: 1.35, y: 0.45, fade: [7.4, 8.0]});
seg('H', 14.3, 18.3, [-1, -6], {pose: 'up', face: 'laugh', y: 1.0, rise: 0.5});
seg('H', 20, 22, [2.5, 9], {face: 'calm'}); seg('H', 22, 23.7, [1.5, 9], {face: 'smug'});
seg('H', 25.7, 26.7, [-9, 9, -0.5, 6.5], {pose: 'walk', face: 'neutral'}); seg('H', 26.7, 27.4, [-0.5, 6.5], {pose: 'shrug', face: talk('smug', 26.8, 28.8)}); seg('H', 27.4, 29.0, [-0.5, 6.5], {face: talk('smug', 26.8, 28.8)});
seg('H', 45.7, 48, [-5, 12], {face: 'calm'}); seg('H', 49.3, 52, [1.8, 9], {face: 'flat'}); seg('H', 52, 52.3, [0, 8], {face: 'flat'}); seg('H', 52.3, 53.0, [0, 8], {face: 'calm'}); seg('H', 53.0, 54.0, [0, 8, 2.2, 6], {pose: 'walkb', face: 'calm'});
seg('H', 54, 56.7, [2.2, 6, 5.0, 4.5], {pose: 'walkb', face: 'calm'}); seg('H', 56.7, 58.4, [5.0, 4.5, 7.0, 3.0], {pose: 'walkb', face: 'calm'}); seg('H', 58.4, 59.7, [7.0, 3.0], {face: 'calm'});
// the old light-pole crowd (protest A): standing line at z=6
const PA = ['GR1', 'KD1', 'MY1', 'CY5', 'CY6', 'GR2', 'KD2'];
row(PA, 12.7, 14.0, -3, 1.0, 6, (k) => ({pose: 'hold', face: alt(k), sign: ML}), 0.45);
row(PA, 14.9, 16.6, -3, 1.0, 6, {pose: 'shock', face: 'shock'}, 0.45);
row(PA, 16.6, 18.3, -3, 1.0, 6, {pose: 'hold', face: 'angry', sign: ML}, 0.45);
// cyclists
seg('CY1', 1.0, 2.7, [0, 0], {pose: 'ride', ride: 'cyP', face: 'neutral'});
seg('CY2', 8.3, 11.5, [0, 0], {pose: 'ride', ride: 'cyA', face: 'scared'}); seg('CY3', 8.3, 11.5, [0, 0], {pose: 'ride', ride: 'cyB', face: 'neutral'}); seg('CY4', 8.3, 11.5, [0, 0], {pose: 'ride', ride: 'cyC', face: 'neutral'});
// plaza citizens
for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r = 10.5 + (k % 3) * 1.6; seg('EY' + k, 18.3, 20, [Math.cos(a) * r, Math.sin(a) * r - 4, Math.cos(a + 0.5) * r, Math.sin(a + 0.5) * r - 4], {pose: 'walk', face: 'neutral'}); }
seg('GR4', 20, 21.5, [-9.7, 10.3, -4, 9], {pose: 'walk', face: 'flat', basket: true}); seg('MY3', 20, 21.5, [-9, 10, -3, 9], {pose: 'walk', face: 'flat'}); seg('KD3', 20, 21.5, [-8.4, 9.7, -2.3, 9], {pose: 'walk', face: 'flat'});
seg('GR4', 21.5, 22.6, [-4, 9], {face: 'flat', basket: true}); seg('MY3', 21.5, 22.4, [-3, 9], {face: 'flat'}); seg('KD3', 21.5, 23.0, [-2.3, 9], {face: 'flat'});
seg('GR4', 22.6, 23.7, [-4, 9], {face: 'angry', basket: true}); seg('MY3', 22.4, 23.7, [-3, 9], {face: talk('shout', 22.4, 23.7)}); seg('KD3', 23.0, 23.7, [-2.3, 9], {face: 'scared'});
seg('CY7', 20, 22, [0, 0], {pose: 'ride', ride: 'cyD', face: 'smug'});
seg('GR4', 23.7, 29, [-1.2, 6], {face: 'flat', basket: true}); seg('KD3', 23.7, 29, [-2.2, 6], {face: 'flat'}); seg('MY3', 23.7, 29, [-3.5, 4], {face: 'flat'});
seg('CY7', 23.7, 29, [0, 0], {pose: 'ride', ride: 'cyQ', face: (t) => (t < 24.8 ? 'shock' : 'flat')});
// restored crossing, green light
seg('CY8', 29.4, 32.5, [0, 0], {pose: 'ride', ride: 'cyE', face: 'neutral'}); seg('CY9', 29.4, 32.5, [0, 0], {pose: 'ride', ride: 'cyF', face: 'neutral'});
seg('GR5', 32.7, 33.7, [-2, 5], {pose: 'shock', face: 'shock'}); seg('KD4', 32.7, 33.7, [-0.6, 5], {face: 'flat'}); seg('CY14', 32.7, 33.7, [3.5, 5], {face: 'scared'});
// supermarket lot
seg('SH1', 37.2, 39.0, [LOTX + 4, 1.5, LOTX - 1, 1.5], {pose: 'cart', face: 'neutral'}); seg('SH1', 39.0, 39.7, [LOTX - 1, 1.5], {pose: 'cartidle', face: 'neutral'});
seg('GR6', 40.0, 41.0, [3, 8, -1, 8], {pose: 'walk', face: 'neutral', basket: true});
seg('DR', 41, 45.0, [0, 0], {follow: ['redP', -1.0, 0.3, 0.55], sc: 0.7, face: (t) => (t < 42.3 ? 'scared' : t < 44.6 ? 'calm' : 'proud')});
seg('GR7', 43.6, 44.5, [4, 8, 0.4, 8], {pose: 'walk', face: 'neutral', basket: true}); seg('GR7', 44.5, 45.0, [0.4, 8], {pose: 'wave', face: 'proud', basket: true});
// angry crowd, protest B
const PB = ['CY11', 'CY12', 'CY13', 'KD5', 'GR8', 'MY5', 'GR9', 'KD6'];
row(PB, 45.7, 48.0, -11, 5 / 7, 12, (k) => ({pose: 'hold', face: 'shout', sign: SG}), 0.5);
row(PB, 49.3, 52.0, -5, 4 / 7, 9, (k) => ({pose: 'hold', face: alt(k), sign: SG}), 0.5);
row(PB, 52.0, 59.7, -9, 5 / 7, 7, (k) => ({pose: 'hold', face: 'angry', sign: SG}), 0.5);
seg('RP', 52, 54, [-2.5, 8], {pose: 'shock', face: 'shock'}); seg('CM', 52, 59.7, [-3.6, 8], {pose: 'cam', face: 'neutral'});
seg('CY10', 54.8, 56.0, [0, 0], {pose: 'ride', ride: 'cyG', face: 'smug'});

/* ================= vehicles: paths through time ================= */
const C0 = [0, -4];
const mv = (t0, t1, a, b, e = 'lin', hd) => (t) => { if (t < t0 || t > t1) return null; const u = ease(clamp((t - t0) / (t1 - t0)), e), p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; if (hd !== undefined) p.push(hd); return p; };
const stay = (t0, t1, x, z, hd = 0, y = 0, roll = 0) => (t) => (t < t0 || t > t1 ? null : [x, z, hd, y, roll, 0]);
const seq = (...fs) => (t) => { for (const f of fs) { const p = f(t); if (p) return p; } return null; };
const belt = (fn, rmin = 8) => (t) => { const p = fn(t); if (!p) return p; const dx = p[0] - C0[0], dz = p[1] - C0[1], r = Math.hypot(dx, dz); return r < rmin ? [C0[0] + dx * rmin / r, C0[1] + dz * rmin / r, ...p.slice(2)] : p; };
const HP = (t) => posOf('H', t);
const PI = Math.PI;
// the teal hatchback
car('teal', 'hatch', '#1fa59a', seq(mv(8.3, 11.5, [0, 38], [0, 8], 'lin', PI), (t) => (t > 11.5 && t <= 12.7 ? [0, lerp(8, -6, (t - 11.5) / 1.2), PI + (t > 11.6 ? 0.35 * Math.exp(-(t - 11.6) * 5) : 0)] : null), mv(12.7, 14, [0, -6], [0, -20], 'lin', PI),
  stay(16.6, 18.3, 0, -2, PI), stay(29, 29.8, 0, 14, PI), mv(29.8, 32.7, [0, 14], [0, -4], 'in', PI), mv(32.9, 33.4, [-10, 7.5], [10, 7.5], 'lin', PI / 2)));
// the yellow taxi that flips
const taxiSlide = (t) => { if (t < 11.6 || t > 12.5) return null; const u = (t - 11.6) / 0.9, e = 1 - (1 - u) ** 2, f = Math.min(1, u / 0.85), s = f * f * (3 - 2 * f); return [lerp(1.5, -6, e), lerp(8.5, 3, e), -PI / 2 + 0.9 * s, 2.6 * Math.sin(PI * f), (2 * PI + 0.35) * s, 0]; };
car('taxi', 'taxi', '#f2c21a', seq(mv(10.6, 11.6, [25, 8.5], [1.5, 8.5], 'lin', -PI / 2), taxiSlide, stay(12.5, 18.3, -6, 3, -PI / 2 + 0.9, 0.25, 0.35)));
car('taxi2', 'taxi', '#f2c21a', seq(belt(mv(23, 23.7, [-8, 2], [8, 2])), stay(23.7, 25.7, 0, 2, PI / 2)));
car('pinkM', 'hatch', '#e0508c', seq(mv(1.2, 2.6, [20, -3], [-20, -3]), mv(4.8, 5.5, [20, -3], [-20, -3]), belt(mv(54.3, 55.8, [-12, 1], [12, 1]), 8.0)), {lights: [[4.8, 5.6, 'head']]});
car('vanM', 'van', '#f4f4f2', seq(mv(1.0, 2.4, [-20, 3], [20, 3]), mv(3.9, 4.6, [-20, 3], [20, 3]), mv(45, 45.7, [14, 8], [-14, 8]), belt(mv(52, 53.6, [-12, 3], [12, 3]), 8.0)));
car('truck', 'truck', '#e8782a', (t) => (t <= 5.6 || (t >= 8.3 && t <= 18.3) || (t >= 29 && t <= 33.7) ? [-12, -12, 0, 0, 0, 0] : null));
[['#3d6fb8', 'hatch'], ['#46a05a', 'hatch'], ['#c0c4cc', 'estate'], ['#f4f4f2', 'van'], ['#1f2f58', 'hatch'], ['#9a52b0', 'hatch']].forEach(([c, k], i) => { const z0 = -20 - i * 5.4; car('q' + i, k, c, (t) => (t < 16.6 || t > 20 ? null : [-2.5, z0 + (t > 19 ? 1.6 * (t - 19) ** 2 : 0), 0, 0, 0, 0])); });
car('redP', 'hatch', '#d9433f', seq(mv(18.6, 20, [3, 24], [3, 13], 'lin', PI), mv(20, 22, [3, 13], [3, 8], 'lin', PI), stay(39.7, 40.0, -6, 12, PI / 2), mv(40, 41, [-6, 12], [4, 10], 'lin'), mv(41, 42.6, [-10, 6], [8, 6], 'lin', PI / 2), mv(42.6, 43.7, [-10, 6], [0, 6], 'out', PI / 2), stay(43.7, 45.0, 0, 6, PI / 2)), {lights: [[43.2, 46, 'head'], [42.6, 45, 'brake']]});
car('blue', 'hatch', '#3d6fb8', seq(belt(mv(21, 22.7, [12, 3], [-30, 3])), mv(45, 45.7, [-14, 5], [14, 5]), belt(mv(50.2, 51.8, [12, 3.5], [-12, 3.5]), 8.0)));
car('greyM', 'mini', '#8a96a2', seq(belt(mv(49.5, 51, [-12, 3], [12, 3]), 8.0), belt(mv(53, 54, [12, 2.5], [-12, 2.5]), 8.0)));
const ringFn = (a0, v, r, avoid = true, last = 59.7) => { const at = (t, rad) => { const a = a0 + (v / r) * (t - 45.7); return [C0[0] + rad * Math.sin(a), C0[1] - rad * Math.cos(a)]; };
  return (t) => { if (t >= 45.7 && t <= 49.3) return at(t, r); if (!(t >= 56.7 && t <= last)) return null; const p = at(t, r), h = HP(t), d = Math.hypot(p[0] - h[0], p[1] - h[1]); return at(t, r + (avoid ? 2.5 * clamp((8 - d) / 4, 0, 1) : 0)); }; };
car('bus', 'bus', '#c4473c', (t) => (t >= 45.7 && t <= 49.3 ? (() => { const a = 0.4 + (5 / 11) * (t - 45.7); return [C0[0] + 11 * Math.sin(a), C0[1] - 11 * Math.cos(a)]; })() : null));
car('rG', 'hatch', '#46a05a', ringFn(0.3, 4.5, 12.5)); car('rN', 'hatch', '#1f2f58', ringFn(1.5, 5.5, 14)); car('rS', 'estate', '#c0c4cc', ringFn(2.6, 5, 12.5)); car('rW', 'van', '#f4f4f2', ringFn(3.7, 4.2, 14)); car('rB', 'hatch', '#3d6fb8', ringFn(4.8, 6, 12.5)); car('rP', 'hatch', '#9a52b0', ringFn(5.7, 6, 14, true, 49.3));
// supermarket lot
const LC = ['#3d6fb8', '#46a05a', '#c0c4cc', '#9a52b0', '#1f2f58', '#d6342a', '#8a96a2'];
[[-10, 12], [-10, 7], [-10, 2], [-10, -3], [-10, -8], [-10, -13], [10.5, 12], [10.5, 7], [10.5, -4], [10.5, -9], [10.5, -14]].forEach(([x, z], i) => car('lot' + i, i % 5 === 3 ? 'van' : 'hatch', LC[i % 7], (t) => (t >= 33.6 && t <= 40 ? [LOTX + x, z, x < 0 ? PI / 2 : -PI / 2, 0, 0, 0] : null)));
car('lotVan', 'van', '#f2c21a', (t) => (t >= 33.6 && t <= 40 ? [LOTX + 8.8, 1.4, -PI / 2, 0, 0, 0] : null), {stripe: '#ffffff'});
car('redL', 'hatch', '#d9433f', seq(mv(33.7, 36.3, [LOTX, 22], [LOTX, 8], 'lin', PI), mv(36.3, 38.2, [LOTX, 8], [LOTX, 4], 'out', PI), stay(38.2, 40, LOTX, 4, PI)), {lights: [[37.6, 40.1, 'brake']]});
// bicycles
const BIKE = {}; function bike(id, fn, box = false) { const g = bicycle(scene, box); g.visible = false; const v = car(id + '_b', 'hatch', '#000', fn); scene.remove(v.g); v.g = g; v.bike = true; return v; }
bike('cyP', stay(1.0, 2.7, -11, -9, 0.6)); bike('cyA', mv(8.3, 11.5, [6, 30], [6, 0], 'lin', PI)); bike('cyB', mv(8.3, 11.5, [6, 27.5], [6, -2.5], 'lin', PI)); bike('cyC', mv(8.3, 11.5, [6, 25], [6, -5], 'lin', PI));
bike('cyD', mv(20, 22, [14, 10], [-12, 8])); bike('cyQ', stay(23.7, 25.7, 3, 6, 1.1)); bike('cyE', mv(29.4, 32.5, [6, 18], [6, 2], 'lin', PI)); bike('cyF', mv(29.4, 32.5, [6, 20.5], [6, 4.5], 'lin', PI)); bike('cyG', mv(54.8, 56.0, [10, 8.5], [-10, 8.5]), true);

/* ================= effects ================= */
const EV = []; const ev = (t, type, x, y, z, s = 1, c = '#ffffff') => EV.push({t, type, x, y, z, s, c});
const dust = (t0, d, x, y, z, s, n, c = '#b8a888') => { for (let k = 0; k < n; k++) ev(t0 + (k / n) * d, 'puff', x + (rr(k, 1 + t0) - 0.5) * 1.6 * s, y, z + (rr(k, 2 + t0) - 0.5) * 1.6 * s, 0.7 * s, c); };
const trail = (id, t0, t1, step, dy, s, c, dx = 0, dz = 0) => { for (let t = t0; t < t1; t += step) { const tb = VEH[id].tab[Math.round(t / ST)]; if (tb) ev(t, 'smoke', tb[0] + dx, dy, tb[1] + dz, s, c); } };
// S01 pole torn out, S02 lands
ev(0.4, 'burst', -7, 0.4, -7, 1.3, '#8a6a4a'); dust(0.4, 0.6, -7, 0.4, -7, 1.3, 7); ev(2.0, 'burst', 4, 0.3, -6, 0.8, '#8a6a4a'); dust(2.0, 0.5, 4, 0.3, -6, 0.7, 4);
// S08 crash
dust(11.6, 1.2, 1, 0.5, 8.5, 1.6, 10, '#c4b49a'); for (let k = 0; k < 20; k++) ev(11.6, 'chip', 1 + (rr(k, 6) - 0.5) * 2, 0.8, 8.5 + (rr(k, 7) - 0.5), 1, k % 2 ? '#9ed4ff' : '#444');
trail('taxi', 11.7, 13.2, 0.1, 1.2, 0.5, '#cfcfcf'); trail('teal', 11.7, 14.0, 0.1, 1.2, 0.45, '#d8d8d8'); for (let t = 16.6; t < 18.3; t += 0.15) ev(t, 'smoke', 0, 1.3, -2, 0.5, '#e0e0e0');
dust(12.7, 0.8, 0, 0.5, 8, 0.9, 5, '#c8bca6');
// S11 the signs and lights burst, fireworks, smoke, confetti
for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7], [-6.2, -16], [6.2, -16]]) { ev(15.0, 'burst', x, 4.4, z, 1.6, '#555'); ev(15.0, 'puff', x, 4.4, z, 2.2, '#d8d0c0'); }
for (const [x, y, z] of [[-1, 3, -7], [8, 3, -14]]) { ev(15.3, 'burst', x, y, z, 1.3, '#4a7ac8'); ev(15.3, 'puff', x, y, z, 1.8, '#e8e8e8'); }
ev(15.4, 'fw', -1, 6, -8, 1, '#4be06a'); ev(15.65, 'fw', 1.5, 6.5, -7, 0.95, '#f2d02a'); ev(15.9, 'fw', -3, 6, -7, 1.0, '#f09a2a'); ev(16.1, 'fw', 0, 7.5, -8, 1.1, '#ff6a3a');
for (let t = 15.3; t < 16.6; t += 0.12) ev(t, 'smoke', -1 + (rr(t * 9, 3) - 0.5) * 2, 3, -7, 0.9, '#d8d4cc');
const CF = ['#f2d02a', '#e0508c', '#4be06a', '#ff7a2a', '#6ad4ff'];
for (let k = 0; k < 34; k++) ev(15.6 + k * 0.03, 'conf', -1 + (rr(k, 11) - 0.5) * 2.4, 4.2, -6 + (rr(k, 12) - 0.5) * 1.5, 1, CF[k % 5]);
// S12 curbs sink; S13 plaza spreads
for (const [x, z] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) dust(17.3, 0.7, x, 0.3, z, 1.0, 3, '#b8b0a0');
for (let k = 0; k < 10; k++) ev(18.5 + k * 0.07, 'puff', Math.cos(k * 1.1) * (k * 1.4), 0.3, -4 + Math.sin(k * 1.1) * (k * 1.4), 2.0, '#d4894a');
const poolS = [...Array(700)].map(() => sprite(dotT, '#ffffff', scene)), puffs = [...Array(220)].map(() => sprite(puffT, '#ffffff', scene));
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
    else if (e.type === 'conf') { if (age > 2.4) return; const k = age / 2.4; for (let d = 0; d < 6; d++) { const a = rr(n, d + 3) * TAU, v = 1 + rr(n, d + 30) * 2.5, y = e.y + (2.2 + rr(n, d + 40) * 2) * age - 2.4 * age * age; if (y < 0.05) continue; sp(e.x + Math.cos(a) * v * age + Math.sin(age * 6 + d) * 0.2, y, e.z + Math.sin(a) * v * age, 0.2, e.c, 1 - k * k); } } });
  const plazaOn = (t >= 19.6 && t < 29) || t >= 40; if (plazaOn) for (const [x, z] of town.fount) for (let d = 0; d < 10; d++) { const ph = (t * 1.6 + d / 10) % 1, a = d * 2.4; sp(x + Math.cos(a) * ph * 0.6, 0.8 + Math.sin(ph * Math.PI) * 1.6, z + Math.sin(a) * ph * 0.6, 0.22, '#e8f6ff', 0.9 * (1 - ph * 0.5)); }
}

/* ================= crashes board ================= */
const boardC = document.createElement('canvas'); boardC.width = 512; boardC.height = 340; const boardT = new THREE.CanvasTexture(boardC); boardT.colorSpace = THREE.SRGBColorSpace;
function drawBoard(t) { const c = boardC.getContext('2d'); c.fillStyle = '#f6efde'; c.fillRect(0, 0, 512, 340); c.fillStyle = '#2d5fa8'; c.fillRect(0, 0, 512, 80); c.fillStyle = '#fff'; c.font = 'bold 56px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CRASHES', 256, 42);
  c.fillStyle = '#222'; c.font = 'bold 28px sans-serif'; c.textAlign = 'left'; c.fillText('BEFORE', 14, 130); c.fillText('NOW', 14, 250); const ic = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 40, 16); c.fillRect(x + 8, y - 12, 24, 14); c.fillStyle = '#222'; c.beginPath(); c.arc(x + 9, y + 18, 6, 0, TAU); c.arc(x + 31, y + 18, 6, 0, TAU); c.fill(); };
  for (let i = 0; i < 8; i++) ic(150 + (i % 4) * 85, 105 + Math.floor(i / 4) * 40, '#d6342a'); for (let i = 0; i < 4; i++) if (t >= 48.3 + i * 0.3) ic(150 + i * 85, 235, '#2fa55a'); boardT.needsUpdate = true; }
const board = group(-2, 0, 10, scene); bx(0.15, 2.0, 0.15, mat('#5a4636'), -0.9, 1.0, 0, board); bx(0.15, 2.0, 0.15, mat('#5a4636'), 0.9, 1.0, 0, board); add(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({map: boardT}), 0, 2.0, 0.08, board, false); bx(2.6, 1.8, 0.1, mat('#5a4636'), 0, 2.0, 0, board);
const thrown = group(0, 0, 0, scene); { const lt = new THREE.Group(); bx(0.5, 1.3, 0.4, mat('#16181c'), 0, 0, 0, lt); bx(0.2, 3.2, 0.2, mat('#6a6e76', 0.5, 0.5), 0, -2.2, 0, lt); thrown.add(lt); }
const rubA = group(-7, 0, -7, scene), rubB = group(-5, 0, 1.5, scene);
for (const [g, cols] of [[rubA, ['#8a8a8a', '#c4473c']], [rubB, ['#8a8a8a', '#2b5fa8', '#f2c21a', '#c4473c']]]) for (let k = 0; k < 10; k++) bx(0.25 + rr(k, 1) * 0.3, 0.2, 0.25 + rr(k, 2) * 0.3, mat(cols[k % cols.length], 0.9), (rr(k, 3) - 0.5) * 1.6, 0.1 + rr(k, 4) * 0.1, (rr(k, 5) - 0.5) * 1.6, g);

/* ================= one frame ================= */
const TL = town.lights;
const fadeG = (g, a) => g.traverse((o) => { if (o.material) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { m.transparent = a < 1; m.opacity = a; } });
function setup(t) {
  const crossA = t < 5.6 || (t >= 8.3 && t < 18.4) || (t >= 29 && t < 33.7), pl = (t >= 18.4 && t < 29) || t >= 39.7, fa = t >= 16 && t < 16.6 ? 1 - (t - 16) / 0.6 : 1;
  town.furn.visible = (t < 15.0) || (t >= 29 && t < 33.7); town.sp2.visible = t >= 14.0 && t < 15.3; town.plat.visible = t >= 14.0 && t < 18.4;
  town.lines.visible = t < 16.6 || (t >= 29 && t < 33.7); town.arrow22.visible = (t >= 10 && t < 16.6) || (t >= 29 && t < 33.7); fadeG(town.lines, fa); town.arrow22.material.opacity = fa;
  town.curbs.visible = t < 18.0 || (t >= 29 && t < 33.7); town.curbs.scale.y = t >= 17.3 && t < 18.0 ? Math.max(0.02, 1 - span(t, 17.3, 18.0)) : 1;
  town.plaza.visible = pl; const p = t >= 18.4 && t < 29 ? Math.max(0.001, span(t, 18.4, 19.2)) : 1; town.plaza.scale.set(p, 1, p);
  const sp = t >= 18.4 && t < 29; town.ring.visible = !sp || t >= 18.6; town.ring.scale.setScalar(sp ? Math.max(0.01, span(t, 18.6, 18.9)) : 1);
  town.grass.scale.set(1, sp ? Math.max(0.01, span(t, 19.0, 19.6)) : 1, 1);
  town.bolls.forEach((b, i) => { const s = sp ? span(t, 19.3 + i * 0.02, 19.42 + i * 0.02) : 1; b.visible = s > 0.01; b.scale.setScalar(Math.max(0.01, s)); });
  const green = t >= 29.6 && t < 33.7, early = t < 5.6;
  TL.forEach((l, i) => { l.visible = i === 0 ? !(t >= 0.4 && t < 5.6) : true; setLight(l, i === 0 && t < 0.3 ? 'r' : i === 0 && t < 5.6 ? 'y' : green || (early && i > 0) ? 'g' : 'r'); });
  const th = t >= 0.4 && t < 5.6 ? clamp((t - 0.4) / 1.6) : -1; thrown.visible = th >= 0;
  if (th >= 0) { const air = t < 2.0; thrown.position.set(lerp(-7, 4, th), air ? lerp(2.2, 0.3, th) + Math.sin(th * Math.PI) * 5 : 0.3, lerp(-7, -6, th)); if (air) thrown.rotation.set(th * 9, th * 4, th * 6 + 1.2); else thrown.rotation.set(0.2, 0.7, 1.45); }
  rubA.visible = t >= 0.4 && t < 5.6; rubB.visible = t >= 2.7 && t < 5.6;
  board.visible = t >= 47.9 && t < 49.4; if (board.visible) drawBoard(t);
}
const VS = {bus: 1.16, van: 1.2, truck: 1.11};
const wheelR = (v) => (v.kind === 'bus' ? 0.5 : v.kind === 'truck' ? 0.42 : v.kind === 'van' ? 0.36 : 0.34);
function vehicles(t, gold) {
  const i = Math.round(t / ST); let n = 0;
  for (const k in VEH) { const v = VEH[k], tb = window.LINEUP && !v.bike ? [600 + (n++) * 6, 0, 0.6, 0, 0, 0, 0] : v.tab[i]; if (!tb) { v.g.visible = false; continue; } v.g.visible = true; v.g.position.set(tb[0], tb[3], tb[1]); v.g.quaternion.setFromEuler(new THREE.Euler(tb[5], tb[2], tb[4], 'YXZ')); v.g.scale.setScalar(v.bike ? 1.2 : VS[v.kind] ?? 1.13);
    const ws = v.g.userData.wheels; if (ws) ws.forEach((w) => { w.rotation.x = tb[6] / (v.bike ? 0.36 : wheelR(v)) / (v.bike ? 1.2 : 1.13); });
    if (!v.bike) { const hd = v.lights.some(([a, b, m]) => m === 'head' && t >= a && t < b) || gold > 0.5, br = v.lights.some(([a, b, m]) => m.startsWith('brake') && t >= a && t < b); v.g.userData.head.forEach((h) => { h.material.emissiveIntensity = hd ? 1.6 : 0.1; }); v.g.userData.tail.forEach((h) => { h.material.emissiveIntensity = br ? 2.2 : 0.05; }); } }
}
function view(t, plaza, gold) { placeCam(t, plaza); light(gold, {x: ctl.target.x, z: ctl.target.z}); setup(t); vehicles(t, gold); actors(t, gold); fx(t); renderer.render(scene, camera); }
function once(t) { const dis = t >= 39.7 && t < 40.0;
  if (dis) { view(t, false, 0); oc.globalAlpha = 1; oc.drawImage(renderer.domElement, 0, 0); view(t, true, 1); oc.globalAlpha = (t - 39.7) / 0.3; oc.drawImage(renderer.domElement, 0, 0); oc.globalAlpha = 1; }
  else view(t, t >= 40.0, window.LINEUP ? 0 : goldAt(t)); return dis; }
function frame(t) {
  const bl = BLUR.find(([a, b]) => t >= a && t < b);
  if (bl && !window.NOBLUR) { const [, , n, sh] = bl, tmp = document.createElement('canvas'); tmp.width = out.width; tmp.height = out.height; const tc = tmp.getContext('2d');
    for (let j = 0; j < n; j++) { const tt = Math.max(0, t - sh * j / (n - 1)); const dis = tt >= 39.7 && tt < 40.0; if (dis) { once(tt); tc.globalAlpha = 1 / (j + 1); tc.drawImage(out, 0, 0); } else { view(tt, tt >= 40.0, window.LINEUP ? 0 : goldAt(tt)); tc.globalAlpha = 1 / (j + 1); tc.drawImage(renderer.domElement, 0, 0); } }
    oc.globalAlpha = 1; oc.drawImage(tmp, 0, 0); }
  else { const dis = once(t); if (!dis) { oc.globalAlpha = 1; oc.drawImage(renderer.domElement, 0, 0); } }
  const w = out.width, h = out.height, v = oc.createRadialGradient(w / 2, h * 0.5, h * 0.32, w / 2, h * 0.5, h * 0.74); v.addColorStop(0, 'rgba(10,20,30,0)'); v.addColorStop(1, 'rgba(10,20,30,.2)'); oc.fillStyle = v; oc.fillRect(0, 0, w, h);
  if (t >= 18.3 && t < 20.3) { const a = 0.4 * Math.sin(clamp((t - 18.3) / 2) * Math.PI); oc.fillStyle = `rgba(255,150,60,${a})`; oc.fillRect(0, 0, w, h); }
  if (t >= 58.33) { const a = clamp((t - 58.33) / 0.3), pw = w * 0.42, ph = h * 0.05, px = w * 0.2, py = h * 0.07; oc.globalAlpha = a; oc.fillStyle = '#e02a2a'; oc.beginPath(); oc.roundRect(px, py, pw, ph, ph / 2); oc.fill(); oc.fillStyle = '#fff'; oc.font = `bold ${ph * 0.46}px sans-serif`; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText('Subscribe for more', px + pw / 2 + ph * 0.25, py + ph / 2); oc.globalAlpha = 1; }
  return out.toDataURL('image/jpeg', 0.92);
}

function strip() { const ids = ['H', 'GR1', 'KD1', 'MY1', 'CY5', 'RP', 'CM', 'SH1', 'PD1', 'EX2'], poses = ['idle', 'walk', 'hold', 'up', 'shrug', 'shock', 'grit', 'wave', 'cam', 'ride'], cw = 200, ch = 280; const cv = document.createElement('canvas'); cv.width = ids.length * cw; cv.height = poses.length * ch; const c = cv.getContext('2d'); c.fillStyle = '#9db8d0'; c.fillRect(0, 0, cv.width, cv.height);
  poses.forEach((p, j) => ids.forEach((id, i) => { c.save(); c.translate(i * cw + cw / 2, j * ch + ch - 28); c.scale(140, -140); c.lineJoin = c.lineCap = 'round'; drawStick(c, cost(id), POSE[p]({t: 1, i, ph: 0.8, v: {yaw: 0}, f: id === 'H' ? FACE.smug : FACE.neutral, o: {sign: 'MORE LIGHTS!', basket: id.startsWith('GR')}})); c.restore(); })); return cv.toDataURL('image/jpeg', 0.9); }
window.frame = frame; window.strip = strip; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;