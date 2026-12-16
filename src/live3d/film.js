// w26 live 3D: the same story and timing as src/w26/v2/film.js, played inside real 3D rooms with a moving camera.
// Coordinates are kept from the old film: X across, d = depth away from the first camera, Z up (metres).
import * as THREE from 'three';
import { buildRoom, MATERIALS, tex, cv, rnd } from './world.js';
const R = window.RIG, W = 1080, H = 1920, FPS = 30, U = 0.000625, INK = '#1c1218';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const track = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; };
const { blob, text } = window.LIB; const oval = window.LIB.oval;

const TL = await (await fetch('timeline.json')).json(), HOLDS = await (await fetch('holds.json')).json(), SETS = await (await fetch('out/sets.json')).json();
const SPEED = 1.2;
const END = Math.ceil(((TL.duration + 0.25) / SPEED + HOLDS.reduce((n, h) => n + h.dur, 0)) * FPS) / FPS;
const clock = T => { let acc = 0; for (const h of HOLDS) { const s = h.t / SPEED + acc; if (T < s) break; if (T < s + h.dur) return { t: h.t, hold: h, k: T - s }; acc += h.dur; } return { t: (T - acc) * SPEED }; };
let MEME = null, NOW = 0;

// ------------------------------------------------------------------ renderer and rooms
const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
ren.setSize(W, H, false); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap;
const cam = new THREE.PerspectiveCamera(46, W / H, 0.1, 120);
const P3 = (X, Z, d) => new THREE.Vector3(X, Z, -d);
const skyTex = night => tex(512, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); if (night) { g.addColorStop(0, '#1b2672'); g.addColorStop(0.62, '#3550ac'); g.addColorStop(1, '#8a7ec8'); } else { g.addColorStop(0, '#7cc0f0'); g.addColorStop(1, '#ffe6c0'); } c.fillStyle = g; c.fillRect(0, 0, w, h); });
const NIGHTSKY = skyTex(true), DAYSKY = skyTex(false);
const mesh = (geo, mat, parent, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const phong = (c, s = 70) => new THREE.MeshPhongMaterial({ color: c, shininess: s, specular: '#777777' });
const bx = (w, h, d, mat, p, x, y, z, cast) => mesh(new THREE.BoxGeometry(w, h, d), mat, p, x, y, z, cast);
const cyl = (r1, r2, h, mat, p, x, y, z) => mesh(new THREE.CylinderGeometry(r1, r2, h, 20), mat, p, x, y, z);
const sph = (r, mat, p, x, y, z) => mesh(new THREE.SphereGeometry(r, 16, 10), mat, p, x, y, z);
const lathe = (pts, mat, p, x, y, z) => mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 24), mat, p, x, y, z);

// light presets: [sky, ground, hemisphere strength, key colour, key strength, [point lights: X, Z, d, colour, strength, reach]]
const LIGHTS = {
  bed: ['#c4ccff', '#8a5a48', 1.25, '#c8d4ff', 1.0, [[0.5, 1.6, 5.4, '#ffb870', 1.6, 4], [-1.5, 1.2, 4.6, '#ff9a60', 0.8, 3]]],
  k_night: ['#c9c4ff', '#8a4a30', 1.2, '#ffe2bc', 1.1, [[-0.7, 2.2, 5.2, '#ffc46a', 1.8, 5]]],
  k_lit: ['#fff4e4', '#a8704c', 1.45, '#fff0d8', 1.5, [[0.0, 2.5, 5.8, '#fff6e0', 2.0, 6]]],
  nbed: ['#d0c8ff', '#8a5a60', 1.3, '#c8d4ff', 1.0, [[0.6, 1.6, 5.6, '#ffb060', 1.4, 4], [-1.2, 1.4, 6.3, '#90b0ff', 1.2, 3]]],
  office: ['#ffffff', '#9098b0', 1.65, '#fff4e8', 1.1, [[0.0, 2.6, 5.2, '#f4f8ff', 1.5, 6]]],
  balc: ['#b0b8ff', '#7a5a70', 1.3, '#c0d0ff', 1.0, [[-1.6, 1.9, 5.7, '#ffbc70', 1.8, 4], [1.6, 1.9, 5.7, '#ffbc70', 1.8, 4]]],
  morn: ['#fff4dc', '#b08060', 1.55, '#ffd8a0', 1.7, []],
};
const FLOOR = { bed: '#c8966a', k_lit: '#b87850', k_night: '#b87850', nbed: '#b88658', office: '#8c98b8', balc: '#9888b0', morn: '#c89470' };
function makeScene(name, set) {
  const scene = new THREE.Scene(), built = buildRoom(SETS[set]); scene.add(built.group);
  scene.background = name === 'office' || name === 'morn' ? DAYSKY : NIGHTSKY;
  mesh(new THREE.PlaneGeometry(14, 14), lam(FLOOR[name]), scene, 0, -0.075, -2, false).rotation.x = -Math.PI / 2;
  const [sky, gnd, hs, kc, ks, pts] = LIGHTS[name];
  const hemi = new THREE.HemisphereLight(sky, gnd, hs), key = new THREE.DirectionalLight(kc, ks);
  key.position.set(-1.8, 3.6, -1.6); key.target.position.set(0, 0.4, -5.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.2, bottom: -2.2, near: 0.5, far: 12 }); key.shadow.bias = -0.002;
  scene.add(hemi, key, key.target);
  for (const [x, z, d, col, k, reach] of pts) { const l = new THREE.PointLight(col, k, reach, 1.2); l.position.copy(P3(x, z, d)); scene.add(l); }
  const stage = new THREE.Group(); scene.add(stage);             // actors and loose things are added here
  return { name, scene, stage, hemi, key, ...built };
}

// ------------------------------------------------------------------ flat characters and the cat as cards
const cards = {};
function card(id, wm, hm, ox, oy, ppu) {
  if (cards[id]) return cards[id];
  const c = cv(Math.round(wm * ppu), Math.round(hm * ppu)), g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const w = wm * U, h = hm * U, geo = new THREE.PlaneGeometry(w, h); geo.translate(w / 2 - ox * U, -h / 2 + oy * U, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false }));
  m.castShadow = true; m.rotation.order = 'YXZ'; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  return (cards[id] = { c, g, t, m, ox: ox * ppu, oy: oy * ppu, ppu });
}
let ST = null;                                        // the room being shown
const heads = {};
const project = v => { const p = v.clone().project(cam); return [(p.x + 1) * W / 2, (1 - p.y) * H / 2]; };
const faceCam = m => { m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z); };
const walkers = [];                                   // for the furniture check
// o: {x, d, z (feet height), pose, lie: -1|1, tint, hold(c, S)}
function man(who, o) {
  if (MEME && who === MEME.h.who) o = { ...o, pose: { ...o.pose, talk: MEME.h.env[Math.min(MEME.h.env.length - 1, Math.round(MEME.k * FPS))], ...(MEME.h.face ? { face: MEME.h.face } : {}) } };
  const k = card(who, 3200, 3100, 1600, 2900, 0.4), { g, c, m } = k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height);
  g.setTransform(k.ppu, 0, 0, k.ppu, k.ox, k.oy);
  const S = R.solve(o.pose); R.paint(g, R.person(who), { ...o.pose }, 0, { ground: false }); if (o.hold) o.hold(g, S);
  if (o.cut !== undefined) g.clearRect(-1600, -(o.cut - (o.z || 0)) / U, 3200, 4000);   // hidden by the bed he is sitting up in
  k.t.needsUpdate = true; m.material.color.set(o.tint || '#ffffff');
  m.position.copy(P3(o.x, o.z || 0, o.d)); faceCam(m); m.rotation.z = o.lie ? -o.lie * Math.PI / 2 : 0;
  ST.stage.add(m); m.updateMatrixWorld(true);
  const head = new THREE.Vector3(S.head[0] * U, -S.head[1] * U, 0).applyMatrix4(m.matrixWorld);
  const [hx, hy] = project(head), [rx, ry] = project(head.clone().add(new THREE.Vector3(330 * U, 0, 0).applyQuaternion(cam.quaternion)));
  heads[who] = { x: hx, y: hy, r: Math.hypot(rx - hx, ry - hy), k };
  if (!o.lie && !(o.pose.sit > 0.5) && !(o.z > 0.05)) walkers.push({ who, x: o.x, d: o.d });
  return S;
}
// rig coordinates of a world point, for a character standing at (x, d)
const rig = (o, X, Z) => [(X - o.x) / U, -(Z - (o.z || 0)) / U];
const rr = (o, X, Z, d) => {                           // same screen-correct mapping the old film used
  const F = 2400, HZ = 700, CZ = 1.5, P = (x, z, dd) => [F * x / dd, HZ + F * (CZ - z) / dd], [u, v] = P(X, Z, d), [x, y] = P(o.x, o.z || 0, o.d), k = 1.5 / o.d; return [(u - x) / k, (v - y) / k]; };
const handTo = (o, pose, hand, X, Z, d, amount = 1) => { const [tx, ty] = rr(o, X, Z, d); return reach(pose, hand, tx, ty, amount); };
const DEF = R.P({});
const oneHand = (o, pose, X, Z, d, amount = 1) => { const near = pose.yaw > 0 ? 'L' : 'R', far = near === 'L' ? 'R' : 'L'; return handTo(o, { ...pose, ['w' + far]: DEF['w' + far], ['g' + far]: 'rest', ['g' + near]: 'grip' }, near, X, Z, d, amount); };
function reach(pose, hand, tx, ty, amount = 1) {
  if (amount <= 0) return pose;
  const w = [...pose['w' + hand]]; let p = { ...pose };
  for (let i = 0; i < 12; i++) { const s = R.solve(p), h = s['hand' + hand]; w[0] = clamp(w[0] + (tx - h[0]) * 0.6, -1800, 1800); w[1] = clamp(w[1] + (ty - h[1]) * 0.6, -2200, 200); p = { ...pose, ['w' + hand]: [...w] }; }
  const o = pose['w' + hand];
  return { ...pose, ['w' + hand]: [lerp(o[0], w[0], amount), lerp(o[1], w[1], amount)] };
}
const STRIDE = 340, CYCLE = 2 * STRIDE * U;
const foot = (ph, dirx, sx) => { const u = ((ph % 1) + 1) % 1, stance = u < 0.5, q = stance ? u * 2 : (u - 0.5) * 2; const x = stance ? STRIDE * (0.5 - q) : STRIDE * (-0.5 + sm(q)), lift = stance ? 0 : Math.sin(q * Math.PI) * 95; return [(dirx * x + sx * 20) / 0.18, -78 - lift]; };
function walkPose(ph, side, dirx, o = {}) {
  const bob = -Math.abs(Math.sin(ph * Math.PI * 2)) * 16, sway = Math.sin(ph * Math.PI * 2);
  const base = { face: 'smile', gL: 'open', gR: 'open', tilt: sway * 0.03, dy: bob, ...o };
  return side ? R.P({ yaw: dirx, lean: dirx * 0.03, fL: foot(ph, dirx, -1), fR: foot(ph + 0.5, dirx, 1), wL: [dirx * 430, -1100 + sway * 25], wR: [dirx * 500, -1160 - sway * 25], ...base })
    : R.P({ fL: [-122, -78 - Math.max(0, sway) * 80], fR: [122, -78 - Math.max(0, -sway) * 80], wL: [-300, -1010 + sway * 30], wR: [420, -1060 - sway * 30], ...base });
}
function path(keys) {                                  // keys: [t, X, depth]
  const cum = [0]; for (let i = 1; i < keys.length; i++) cum.push(cum[i - 1] + Math.hypot(keys[i][1] - keys[i - 1][1], keys[i][2] - keys[i - 1][2]));
  return t => { let i = 1; while (i < keys.length - 1 && t >= keys[i][0]) i++; const a = keys[i - 1], b = keys[i], u = clamp((t - a[0]) / (b[0] - a[0] || 1)), dx = b[1] - a[1], dd = b[2] - a[2];
    const moving = t > a[0] && t < b[0] && Math.hypot(dx, dd) > 0.02;
    return { x: lerp(a[1], b[1], u), d: lerp(a[2], b[2], u), moving, side: Math.abs(dx) > Math.abs(dd) * 0.7, dirx: Math.sign(dx) || 1, away: dd > 0, ph: lerp(cum[i - 1], cum[i], u) / CYCLE }; };
}
const talkAt = (t, lines) => TL.words.some(w => lines.includes(w.line) && t >= w.t0 && t < w.t1) ? 0.25 + 0.7 * Math.abs(Math.sin(t * 17)) : 0;
const asleep = (o = {}) => R.P({ face: 'sleep', ...o });
const breathe = t => Math.sin(t * 2.4) * 8;
function sleepwalk(w, t) {
  const arms = w.side ? { wL: [w.dirx * 440, -1100], wR: [w.dirx * 510, -1160] } : { wL: [-300, -1000], wR: [420, -1060] };
  if (!w.moving) return asleep({ ...arms, wL: [-300, -990], wR: [420, -1050], gL: 'open', gR: 'open', dy: breathe(t), tilt: 0.08 + Math.sin(t * 2) * 0.03 });
  return { ...walkPose(w.ph, w.side, w.dirx, { face: 'sleep', tilt: 0.08 }), ...arms, back: !w.side && w.away };
}
const awake = (w, t, face, o = {}) => w.moving ? { ...walkPose(w.ph, w.side, w.dirx, { face }), back: !w.side && w.away, ...o } : R.P({ face, dy: breathe(t), ...o });

// ------------------------------------------------------------------ camera: keys [t, X, depth, zoom, height]
function camera(t, keys, early = 0.7) {
  let j = 1; while (j < keys.length - 1 && t >= keys[j][0]) j++; const a = keys[j - 1], b = keys[j], u = sm((t - a[0]) / (early * (b[0] - a[0]) || 1));
  const [X, d, z, Z] = [1, 2, 3, 4].map(n => lerp(a[n] ?? 0.55, b[n] ?? 0.55, u));
  const tz = Math.min(z, 2.1), D = Math.max(2.1, 1.12 * d / tz), mpp = d / 2400;
  const yaw = 0.15 * Math.sin(NOW * 0.42) - clamp(X * 0.07, -0.12, 0.12), pitch = 0.12 + 0.035 * Math.sin(NOW * 0.27);
  const aim = P3(X, Z + 120 / tz * mpp, d);
  cam.position.set(aim.x + D * Math.sin(yaw) * Math.cos(pitch), aim.y + D * Math.sin(pitch), aim.z + D * Math.cos(yaw) * Math.cos(pitch));
  cam.lookAt(aim); cam.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ things that move or get moved
const STEEL = phong('#c8d4e0', 90), WOOD = lam('#8a4a1c'), WHITE = lam('#fffbee', { emissive: '#35352c' });
function bowlMesh(food) { const g = new THREE.Group(); lathe([[0, 0], [0.05, 0], [0.095, 0.06], [0.104, 0.072]], STEEL, g, 0, 0, 0); if (food) sph(0.085, food === 'curd' ? WHITE : lam('#fff2cc', { emissive: '#302818' }), g, 0, 0.058, 0).scale.y = 0.45; return g; }
function plateMesh() {
  const g = new THREE.Group(); cyl(0.17, 0.14, 0.016, STEEL, g, 0, 0.008, 0);
  const heap = sph(0.095, WHITE, g, 0, 0.014, 0); heap.scale.y = 0.5; g.userData.heap = [heap];
  for (let i = 0; i < 16; i++) g.userData.heap.push(sph(0.008, lam('#2e8a2a'), g, (rnd(i) - .5) * 0.13, 0.052 + rnd(i + 5) * 0.008, (rnd(i + 9) - .5) * 0.11));
  g.userData.crumbs = Array.from({ length: 9 }, (_, i) => sph(0.007, WHITE, g, (rnd(i) - .5) * 0.2, 0.02, (rnd(i + 5) - .5) * 0.13));
  g.userData.pickle = [0, 1].map(i => bx(0.055, 0.032, 0.04, lam('#c81c10', { emissive: '#3a0800' }), g, 0.07 + i * 0.045, 0.05, 0.02 + i * 0.03));
  return g;
}
function jaadiMesh() { const g = new THREE.Group(); lathe([[0, 0], [0.08, 0], [0.115, 0.045], [0.125, 0.1], [0.11, 0.16]], phong('#efe0bc', 90), g, 0, 0, 0); lathe([[0.11, 0.16], [0.075, 0.21], [0.072, 0.235]], phong('#7a2c0c', 90), g, 0, 0, 0); lathe([[0.092, 0.225], [0.085, 0.27], [0.05, 0.285], [0, 0.285]], lam('#c81414'), g, 0, 0, 0); return g; }

// kitchen set dressing: fridge, table things, fan, window life
function fridge(stage) {
  const k = 0.78, F = new THREE.Group(); F.position.copy(P3(1.34, 0, 6.2)); F.scale.setScalar(k); stage.add(F);
  const shell = phong('#b9c9d6', 60), inner = lam('#eef8ff');
  bx(0.04, 1.62, 0.52, shell, F, -0.34, 0.83, 0); bx(0.04, 1.62, 0.52, shell, F, 0.34, 0.83, 0); bx(0.72, 0.04, 0.52, shell, F, 0, 1.65, 0); bx(0.72, 0.1, 0.52, shell, F, 0, 0.07, 0);
  bx(0.66, 1.52, 0.02, inner, F, 0, 0.88, -0.24, false);
  for (const y of [0.46, 0.8, 1.14]) bx(0.65, 0.018, 0.46, lam('#a8d8f0', { transparent: true, opacity: 0.8 }), F, 0, y, 0, false);
  const bottle = (col, x) => { cyl(0.04, 0.04, 0.17, lam(col), F, x, 1.235, -0.05); cyl(0.017, 0.017, 0.07, lam(col), F, x, 1.35, -0.05); cyl(0.022, 0.022, 0.025, lam('#e03030'), F, x, 1.395, -0.05); };
  bottle('#3ac05a', -0.22); bottle('#ff9a2a', -0.1); bottle('#4aa8ff', 0.02);
  for (let i = 0; i < 9; i++) sph(0.047, lam(['#e83a30', '#ffb020', '#6ac040'][i % 3]), F, -0.24 + (i % 5) * 0.11 + (i > 4 ? 0.05 : 0), 0.17 + (i > 4 ? 0.075 : 0), 0.05);
  const inside = [bowlMesh('curd'), bowlMesh('rice')]; inside[0].position.set(-0.15, 0.81, 0.07); inside[1].position.set(0.16, 0.81, 0.07); F.add(...inside);
  const door = new THREE.Group(); door.position.set(0.36, 0, 0.27); F.add(door);
  bx(0.72, 1.62, 0.07, shell, door, -0.36, 0.84, 0.035); bx(0.7, 0.012, 0.075, lam('#5a6a78'), door, -0.36, 1.2, 0.036);
  bx(0.035, 0.34, 0.04, lam('#6a7886'), door, -0.65, 0.98, 0.09); bx(0.035, 0.18, 0.04, lam('#6a7886'), door, -0.65, 1.38, 0.09);
  for (let i = 0; i < 4; i++) bx(0.06, 0.06, 0.012, lam(['#ff5040', '#ffc020', '#30b060', '#8a50d0'][i]), door, -0.5 + i * 0.11, 1.45 - (i % 2) * 0.09, 0.076);
  bx(0.19, 0.25, 0.008, lam('#fffdf0'), door, -0.3, 0.88, 0.074).rotation.z = 0.06;
  const light = new THREE.PointLight('#cfeaff', 0, 3, 1.3); light.position.copy(P3(1.34, 0.95, 5.85)); stage.add(light);
  const mistMap = tex(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(225,245,255,.9)'); g.addColorStop(1, 'rgba(225,245,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const mist = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistMap, transparent: true, depthWrite: false })); stage.add(s); return s; });
  const jar = jaadiMesh(); jar.position.copy(P3(1.34, 1.31, 6.2)); stage.add(jar);
  return (t, open, bowls, hasJar) => {
    door.rotation.y = open * 1.9; light.intensity = open * 2.4; inner.emissive.set('#9ac4e8').multiplyScalar(open * 0.55);
    inside.forEach(b => b.visible = bowls); jar.visible = hasJar;
    mist.forEach((s, i) => { const ph = (t * 0.7 + i / 10) % 1; s.position.copy(P3(1.2 + rnd(i) * 0.3 - ph * 0.25, 0.34 - ph * 0.3 + (i % 3) * 0.14 * (1 - ph), 5.95 - ph * 0.4)); s.scale.setScalar(0.12 + ph * 0.26); s.material.opacity = open * Math.sin(ph * Math.PI) * 0.5; s.visible = open > 0.02; });
  };
}
// a hinged door in a wall hole, with a lit room behind it
function doorway(S, x0, x1, h, d, colour, hingeLeft = true) {
  const w = x1 - x0, g = new THREE.Group(); g.position.copy(P3(hingeLeft ? x0 : x1, 0, d - 0.03)); S.stage.add(g);
  const dir = hingeLeft ? 1 : -1; bx(w, h, 0.05, lam(colour), g, dir * w / 2, h / 2, 0);
  for (const [y, hh] of [[0.62, 0.7], [1.5, 0.72]]) bx(w * 0.7, hh, 0.02, lam('#8c3320'), g, dir * w / 2, y, 0.032);
  sph(0.03, phong('#ffd75a', 80), g, dir * w * 0.82, 0.98, 0.07);
  return open => { g.rotation.y = -dir * open * 1.75; };
}

const ROOM = {}, EXTRA = {};
function build() {
  for (const [name, set] of [['bed', 'bed'], ['k_night', 'k_lit'], ['k_lit', 'k_lit'], ['nbed', 'nbed'], ['office', 'office'], ['balc', 'balc'], ['morn', 'morn']]) ROOM[name] = makeScene(name, set);
  EXTRA.bedDoor = doorway(ROOM.bed, 0.85, 1.65, 2.05, 6.4, '#a8442c');
  for (const n of ['k_night', 'k_lit']) {
    const S = ROOM[n], e = EXTRA[n] = { fridge: fridge(S.stage), plate: plateMesh(), bowls: [bowlMesh('curd'), bowlMesh('rice')] };
    S.stage.add(e.plate, ...e.bowls);
  }
  EXTRA.officePapers = Array.from({ length: 6 }, (_, i) => bx(0.26, 0.035, 0.2, lam(['#ffe898', '#ff5848', '#38a0e8'][i % 3]), ROOM.office.stage, 0, 0, 0));
  // dust motes and moths: something is always drifting
  for (const n of Object.keys(ROOM)) { const S = ROOM[n]; S.motes = Array.from({ length: 26 }, (_, i) => sph(0.006 + rnd(i) * 0.005, new THREE.MeshBasicMaterial({ color: '#fff2cc', transparent: true, opacity: 0.55 }), S.stage, 0, 0, 0)); }
  const gecko = EXTRA.gecko = new THREE.Group(); const GM = lam('#b9cf8a');
  sph(0.035, GM, gecko, 0, 0, 0).scale.set(0.8, 2, 0.5); sph(0.028, GM, gecko, 0, 0.09, 0).scale.z = 0.5;
  gecko.userData.tail = Array.from({ length: 6 }, (_, i) => sph(0.018 - i * 0.002, GM, gecko, 0, -0.08 - i * 0.028, 0));
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) bx(0.06, 0.012, 0.008, GM, gecko, x * 0.045, y * 0.04, 0).rotation.z = x * y * 0.6;
  const cup = EXTRA.cup = new THREE.Group(); lathe([[0, 0], [0.036, 0], [0.048, 0.115], [0.053, 0.12]], STEEL, cup, 0, -0.06, 0);
  const mouse = EXTRA.mouse = new THREE.Group(); const MM = lam('#8d7f8f'), PINK = lam('#ff9aa8');
  sph(0.05, MM, mouse, 0, 0.045, 0).scale.set(1.5, 0.9, 0.9); sph(0.032, MM, mouse, 0.08, 0.055, 0); for (const z of [-0.025, 0.025]) sph(0.018, PINK, mouse, 0.07, 0.09, z);
  mouse.userData.tail = bx(0.12, 0.007, 0.007, PINK, mouse, -0.13, 0.03, 0);
}
function use(name, t) {
  ST = ROOM[name]; const S = ST; S.stage.children.filter(o => o.userData.card).forEach(o => (o.visible = false));
  for (const id in cards) cards[id].m.removeFromParent();
  if (S.parts.fan) S.parts.fan.rotation.z = t * 7.5;
  for (const m of S.cloths) { const p = m.geometry.attributes.position, a = p.array, base = m.userData.base, [x0, x1, z0, z1] = m.userData.box; for (let i = 0; i < a.length; i += 3) { const hang = (z1 - base[i + 2]) / (z1 - z0); a[i] = base[i] + Math.sin(t * 2.1 + base[i + 2] * 3) * 0.045 * hang; a[i + 1] = base[i + 1] + Math.sin(t * 2.6 + base[i + 2] * 5 + base[i] * 8) * 0.06 * hang; } p.needsUpdate = true; }
  S.motes.forEach((m, i) => m.position.copy(P3(-1.5 + ((rnd(i + 2) * 3 + Math.sin(t * 0.3 + i) * 0.15) % 3), 0.3 + ((rnd(i + 4) * 2 + t * 0.045 * (0.5 + rnd(i))) % 2), 4.4 + rnd(i + 6) * 2 + Math.sin(t * 0.4 + i * 2) * 0.1)));
  return S;
}

// ------------------------------------------------------------------ the cat (a side joke, not part of the script)
const NAP = [1.28, 5.62], OFF = [1.55, 5.66], FAR = [-0.98, 4.58], STEP1 = 44.65, STEP2 = 77.5;
const away = path([[80.3, 1.55, 5.66], [80.7, 1.0, 4.58], [82.4, -0.98, 4.58]]);
const back1 = path([[50.7, 1.55, 5.66], [51.6, 1.28, 5.62]]);
const jump = (t, t0) => { const u = clamp((t - t0) / 0.45); return { x: lerp(NAP[0], OFF[0], sm(u)), d: lerp(NAP[1], OFF[1], u), z: Math.sin(u * Math.PI) * 0.34 }; };
function catAt(t) {
  const nap = { x: NAP[0], d: NAP[1], z: 0, dir: 1, pose: 'sleep' };
  for (const [s, a, b] of [[STEP1, 42.45, 50.7], [STEP2, 75.0, 99.9]]) {
    if (t < a || t >= b) continue;
    if (t < s) return { ...nap, stretch: s };
    if (t < s + 0.45) return { ...jump(t, s), dir: -1, pose: 'shock', stretch: t < s + 0.13 ? s : null };
    const cross = { x: OFF[0], d: OFF[1], z: 0, dir: -1 };
    if (s === STEP1) return { ...cross, pose: t < 46.7 ? 'angry' : 'sit' };
    if (t < 80.3) return { ...cross, pose: t < 79.2 ? 'angry' : 'sit' };
    if (t < 82.4) { const w = away(t); return { x: w.x, d: w.d, z: 0, dir: -1, pose: 'walk' }; }
    return { x: FAR[0], d: FAR[1], z: 0, dir: -1, pose: 'sleep', far: true };
  }
  if (t >= 50.7 && t < 51.6) { const w = back1(t); return { x: w.x, d: w.d, z: 0, dir: -1, pose: 'walk' }; }
  return nap;
}
const shoe = {};
function cat(t, dim) {
  const k = catAt(t), c = card('cat', 3200, 2600, 1600, 1900, 0.34), { g } = c;
  const scale = c.ppu * (0.001 / U) * 1.05;                  // cat units are millimetres
  let tip = null;
  if (k.stretch) { const f = shoe[k.stretch]; tip = [(f[0] - k.x) * 1000 / 1.05 * k.dir, -20]; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.c.width, c.c.height); g.setTransform(scale * k.dir, 0, 0, scale, c.ox, c.oy);
  window.drawCat(g, 'tail', k.pose, t, tip); window.drawCat(g, 'body', k.pose, t, tip); c.t.needsUpdate = true;
  c.m.material.color.set(dim ? '#9a96c8' : '#ffffff'); c.m.position.copy(P3(k.x, k.z, k.d)); faceCam(c.m); ST.stage.add(c.m);
  return k;
}
function catFx(t, g) {
  const k = catAt(t), [u, v] = project(P3(k.x, k.z + 0.12, k.d)), [u2] = project(P3(k.x + 0.4, k.z + 0.12, k.d)), s = Math.abs(u2 - u) / 0.4;
  if (k.pose === 'sleep') for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i / 2) % 1; g.globalAlpha = Math.sin(ph * Math.PI); text(g, 'z', u + k.dir * (0.2 * s) + k.dir * ph * 30, v - 0.12 * s - ph * 70, 30 + ph * 26, '#cfe4ff', 9); g.globalAlpha = 1; }
  for (const st of [STEP1, STEP2]) if (t >= st && t < st + 0.85) {
    const [x, y] = project(P3(shoe[st][0], 0.02, shoe[st][1])), a = (t - st) / 0.85;
    if (a < 0.45) { g.save(); g.strokeStyle = '#fff3a0'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const an = Math.PI * (1.05 + i * 0.18), r = 38 + a * 90; g.beginPath(); g.moveTo(x + Math.cos(an) * r, y - 18 + Math.sin(an) * r * 0.7); g.lineTo(x + Math.cos(an) * (r + 34), y - 18 + Math.sin(an) * (r + 34) * 0.7); g.stroke(); } g.restore(); }
    text(g, 'మ్యావ్!!', clamp(u - 20 + Math.sin(t * 50) * 6, 190, 890), v - 0.46 * s - a * 25, 78, '#ffe23a', 18);
  }
  if (k.pose === 'angry' || k.pose === 'sit') { const mx = u + 40, my = v - 0.4 * s, q = 20 + 4 * Math.sin(t * 14); g.save(); g.lineCap = 'round'; for (const [w, col] of [[17, INK], [8, '#ff3a30']]) { g.strokeStyle = col; g.lineWidth = w; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.beginPath(); g.moveTo(mx + a * q, my + b * 6); g.quadraticCurveTo(mx + a * 6, my + b * 6, mx + a * 6, my + b * q); g.stroke(); } } g.restore(); }
}

// ------------------------------------------------------------------ things drawn on a character's card (rig units)
function bowl2d(c, x, y, m, kind) {
  blob(c, '#c9d3de', 6, q => { q.moveTo(x - 0.12 * m, y - 0.11 * m); q.bezierCurveTo(x - 0.12 * m, y + 0.015 * m, x + 0.12 * m, y + 0.015 * m, x + 0.12 * m, y - 0.11 * m); });
  oval(c, x, y - 0.11 * m, 0.12 * m, 0.032 * m, '#eef3f8', 5); oval(c, x, y - 0.112 * m, 0.095 * m, 0.022 * m, '#fffdf4', 2);
  if (kind === 'rice') blob(c, '#fff6da', 5, q => { q.moveTo(x - 0.095 * m, y - 0.112 * m); q.bezierCurveTo(x - 0.06 * m, y - 0.19 * m, x + 0.06 * m, y - 0.19 * m, x + 0.095 * m, y - 0.112 * m); });
}
const heldBowl = kind => (c, S) => bowl2d(c, (S.handL[0] + S.handR[0]) / 2, (S.handL[1] + S.handR[1]) / 2 + 40, 1600, kind);
function jaadi2d(c, x, y) {
  blob(c, '#efe0bc', 14, q => { q.moveTo(x - 150, y - 40); q.bezierCurveTo(x - 260, y + 40, x - 240, y + 220, x - 120, y + 250); q.lineTo(x + 120, y + 250); q.bezierCurveTo(x + 240, y + 220, x + 260, y + 40, x + 150, y - 40); });
  blob(c, '#7a2c0c', 14, q => q.roundRect(x - 160, y - 110, 320, 90, 30)); blob(c, '#c81414', 14, q => q.ellipse(x, y - 125, 190, 60, 0, 0, 7)); oval(c, x - 90, y + 40, 34, 70, 'rgba(255,255,255,.6)', 0, 0.3);
}
function phoneInHand(c, S) { const [x, y] = S.handR; blob(c, '#1c1e28', 12, q => q.roundRect(x - 80, y - 190, 160, 260, 30)); blob(c, '#7ad8ff', 0, q => q.roundRect(x - 62, y - 168, 124, 200, 14)); }

// ------------------------------------------------------------------ screen-space effects
function sparkle(c, X, Z, d, r, al, dx = 0, dy = 0) { if (r <= 0) return; const [x, y] = project(P3(X, Z, d)); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = al; c.fillStyle = '#fff8d8'; c.translate(x + dx, y + dy); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.16 : r, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); }
function steam(c, X, Z, d, t, s) { const [x, y] = project(P3(X, Z, d)); c.save(); c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const ph = (t * 0.45 + k / 3) % 1; c.strokeStyle = `rgba(245,248,255,${0.34 * Math.sin(ph * Math.PI)})`; c.lineWidth = 11 * s; c.beginPath(); for (let i = 0; i <= 10; i++) { const q = i / 10; c.lineTo(x + (k - 1) * 34 * s + Math.sin(q * 7 + t * 2.4 + k * 2) * 12 * s, y - (ph * 55 + q * 90) * s); } c.stroke(); } c.restore(); }
const zzz = (c, h, t) => { if (!h) return; for (let k = 0; k < 3; k++) { const ph = (t * 0.55 + k / 3) % 1; c.globalAlpha = Math.sin(ph * Math.PI); text(c, 'Z', h.x + h.r * 0.8 + ph * 80, h.y - h.r * 0.7 - ph * 130, 36 + ph * 40, '#cfe4ff', 11); } c.globalAlpha = 1; };
function shock(c, h, t, k) { if (!h) return; c.save(); c.strokeStyle = '#ffe23a'; c.lineWidth = 14; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 6), r0 = h.r * 1.4, r1 = r0 + 20 + 45 * k + 8 * Math.sin(t * 20 + i); c.beginPath(); c.moveTo(h.x + Math.cos(a) * r0, h.y + Math.sin(a) * r0); c.lineTo(h.x + Math.cos(a) * r1, h.y + Math.sin(a) * r1); c.stroke(); } c.restore(); }
function dream(c, u, t, food) {
  if (u <= 0) return; const k = sm(u);
  c.save(); c.translate(660, 560); c.scale(k, k);
  for (const [dx, dy, r] of [[-190, 235, 16], [-140, 190, 28]]) oval(c, dx, dy, r, r, '#fff', 7);
  const puffs = [[-110, 0, 105], [0, -50, 135], [130, -10, 110], [60, 55, 120], [-50, 60, 105]];
  for (const [dx, dy, r] of puffs) oval(c, dx, dy, r + 7, r + 7, INK);
  for (const [dx, dy, r] of puffs) oval(c, dx, dy, r, r, '#fffdf8');
  if (!food) { for (let i = 0; i < 6; i++) blob(c, ['#e8c860', '#d84a3c', '#3a8ac8'][i % 3], 6, q => q.roundRect(-95 + (i % 2) * 12, 60 - i * 32, 180, 28, 6)); text(c, '!!', 130, 20, 84, '#e03020', 0); }
  else bowl2d(c, 0, 70, 950, 'rice');
  c.restore();
}

// =================================================================== scenes
const SIT = { x: -0.08, d: 5.38 }, TABLE = 0.5;
const eating = (t, o, extra = {}) => {
  const c = (t * 0.85) % 1, up = c < 0.45 ? sm(c / 0.45) : c < 0.65 ? 1 : 1 - sm((c - 0.65) / 0.35);
  const [px, py] = rr(o, -0.1, TABLE + 0.04, 4.9);
  let pose = asleep({ sit: 1, gR: 'grip', gL: 'rest', wL: [-330, -900], wR: [250, -880], talk: c > 0.45 && c < 0.65 ? 0.7 : c >= 0.65 ? Math.abs(Math.sin(t * 18)) * 0.25 : 0, nod: up * 12, tilt: Math.sin(t * 1.7) * 0.05, ...extra });
  pose = reach(pose, 'R', lerp(px, 90, up), lerp(py, -1290, up));
  return { pose, hold: c > 0.1 && c < 0.55 ? (cc, S) => oval(cc, S.handR[0] - 5, S.handR[1] - 55, 58, 44, '#fffbee', 12) : null };
};
// things on the dining table: plate, curd bowl, rice bowl
function table(room, o = {}) {
  const e = EXTRA[room], p = e.plate, u = p.userData; p.visible = o.plate !== false; p.position.copy(P3(-0.08, TABLE + 0.002, 4.9));
  u.heap.forEach(m => (m.visible = o.rice !== false)); u.crumbs.forEach(m => (m.visible = o.rice === false)); u.pickle.forEach((m, i) => (m.visible = i < (o.pickle || 0)));
  e.bowls.forEach((b, i) => { b.visible = o.bowls !== false; b.position.copy(P3(i ? 0.3 : -0.4, TABLE, i ? 5.0 : 4.95)); });
}
function kitchen(lit, t, { open = 0, bowls = false, jar = true } = {}) {
  const name = lit ? 'k_lit' : 'k_night'; use(name, t);
  EXTRA[name].fridge(t, open, bowls, jar); table(name, { plate: false, bowls: false });
  const gk = EXTRA.gecko; ST.stage.add(gk); const y = 1.55 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.23)) + Math.floor(t * 0.8 % 3) * 0.03; gk.position.copy(P3(-1.12 + Math.sin(y * 14) * 0.025, y, 6.57)); gk.userData.tail.forEach((s, i) => (s.position.x = Math.sin(t * 6 + i * 0.8) * 0.008 * i));
  return name;
}
// the steel glass the cat knocks over: it falls under gravity, bounces once, rolls and stops
function glass(t, since) {
  const cup = EXTRA.cup; ST.stage.add(cup); const f = t - since;
  if (f < 0) { cup.position.copy(P3(0.66, 0.93, 6.05)); cup.rotation.set(0, 0, 0); return; }
  const T1 = Math.sqrt(2 * 0.874 / 9.8), T2 = 0.3; let y, spin = f * 7, flat = false;
  if (f < T1) y = 0.93 - 4.9 * f * f; else if (f < T1 + T2) { const q = f - T1; y = 0.056 + 4.9 * q * (T2 - q); } else { y = 0.056; flat = true; }
  const slide = Math.min(f, T1) * 0.9, roll = f > T1 ? 0.45 * (1 - Math.exp(-(f - T1) * 2.2)) : 0;
  cup.position.copy(P3(0.66 - roll * 0.9, y, 6.05 - slide * 0.85 - roll * 0.4)); cup.rotation.set(flat ? roll * 9 : spin * 0.5, 0, flat ? Math.PI / 2 : spin);
}

// ---- 0.00 sleepwalks; at 1 AM opens his door and goes out
const nightWalk = path([[0, -0.75, 4.75], [1.7, 0.5, 4.7], [3.2, -0.35, 4.7], [3.9, -0.2, 4.7], [4.35, 0.3, 4.75], [5.0, 1.05, 6.05]]);
const nightOut = path([[5.5, 1.05, 6.05], [5.95, 1.3, 6.7]]);
function opening(t, g) {
  use('bed', t);
  camera(t, [[0, -0.7, 4.75, 2.2, 1.0], [0.75, -0.3, 4.73, 2.1, 1.0], [1.3, 0.2, 4.7, 1.2, 0.65], [1.7, 0.4, 4.7, 1.25, 0.65], [3.15, -0.25, 4.7, 1.2, 0.65], [3.8, 0.9, 6.2, 1.6, 1.7], [4.4, 0.9, 6.2, 1.7, 1.7], [4.85, 0.9, 5.8, 1.35, 0.7], [5.9, 1.1, 6.2, 1.55, 0.75]]);
  const open = sm((t - 5.45) / 0.35), o = { x: 1.05, d: 6.05 }; EXTRA.bedDoor(open);
  if (t < 5.0) { const w = nightWalk(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  else if (t < 5.5) { const slide = sm((t - 5.25) / 0.2), pose = handTo(o, asleep({ yaw: 0.4, gR: 'grip', wL: [-300, -900], wR: [400, -1100] }), 'R', 1.44 - slide * 0.13, 0.9, 6.35, sm((t - 5.0) / 0.22)); man('mani', { ...o, pose }); }
  else { const w = nightOut(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  if (t < 3.3) zzz(g, heads.mani, t);
  if (t > 3.65 && t < 4.55) { g.save(); g.translate(540, 1250); g.scale(1 + 0.04 * Math.sin(t * 9), 1); text(g, '1:00 AM', 0, 0, 120, '#ff5a3c'); g.restore(); }
}
const lying = t => ({ x: 0.0, d: 5.3, z: 0.52, lie: -1, pose: asleep({ dy: 0, talk: 0.1 + 0.1 * Math.sin(t * 2.4), wL: [-330, -760], wR: [330, -760] }) });
// ---- 5.90 out of his door and along the shared balcony; then the fridge and the first bite
const teaser = path([[5.9, -1.6, 5.5], [6.5, -1.2, 5.1], [9.6, 1.2, 5.1], [10.45, 1.6, 6.1]]);
function street(t, g) {
  use('balc', t);
  camera(t, [[5.9, -1.3, 5.3, 1.15, 0.7], [9.6, 1.2, 5.2, 1.15, 0.7], [10.45, 1.4, 5.6, 1.35, 0.75]], 1);
  const w = teaser(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); zzz(g, heads.mani, t);
}
function preview(t, g) {
  const open = sm((t - 10.85) / 0.35), first = t < 11.45;
  const room = kitchen(false, t, { open: first ? open : 0, bowls: first, jar: true });
  camera(t, [[10.45, 0.9, 5.8, 1.3, 0.65], [11.2, 0.95, 5.8, 1.4, 0.65], [11.75, -0.08, 5.38, 1.25, 0.7], [13.3, -0.08, 5.38, 1.5, 0.72], [14.9, -0.08, 5.38, 1.75, 0.78]]);
  cat(t);
  if (first) {
    const o = { x: 0.82, d: 5.75 }; let pose = asleep({ yaw: 1, gR: 'grip', wL: [300, -880], wR: [420, -1000] });
    pose = oneHand(o, pose, open > 0.5 ? 1.02 : 1.14, 0.62, open > 0.5 ? 5.7 : 5.85);
    man('mani', { ...o, pose }); table(room, { bowls: false });
  } else {
    const e = eating(t, SIT); man('mani', { ...SIT, pose: e.pose, hold: e.hold }); table(room); steam(g, -0.08, TABLE + 0.1, 4.9, t, 0.8); zzz(g, heads.mani, t);
  }
}
// ---- 14.90 the owner hears it, comes in, and gets an order
const uncleIn = path([[14.9, -1.35, 6.8], [15.45, -1.25, 6.0], [16.5, -0.95, 5.55]]);
function order(t, g) {
  const room = kitchen(true, t);
  camera(t, [[14.9, -1.1, 6.2, 1.3, 0.8], [16.4, -0.85, 5.6, 1.3, 0.7], [17.0, -0.45, 5.45, 1.05, 0.65], [18.0, -0.45, 5.45, 1.05, 0.65], [18.4, -0.5, 5.4, 1.15, 0.7], [20.6, -0.5, 5.4, 1.2, 0.7], [21.0, -0.9, 5.55, 1.55, 0.8], [22.3, -0.95, 5.55, 1.7, 0.82]]);
  cat(t);
  const w = uncleIn(t), talk = talkAt(t, [5, 6]);
  const un = awake(w, t, 'shock', w.moving ? {} : { wL: [-330, t < 17.5 ? -1420 : -760], wR: [330, t < 17.5 ? -1420 : -760], gL: 'open', gR: 'open', tilt: t > 20.7 ? 0.12 : 0 });
  man('nanna', { x: w.x, d: w.d, pose: t > 20.9 && !w.moving ? R.P({ face: 'shock', wR: [230, -1420], gR: 'point', wL: [-420, -760], tilt: 0.12 }) : un });
  let e = eating(t, SIT);
  if (t > 18.1 && t < 20.7) e = { pose: asleep({ sit: 1, talk, wR: [560, -1320 + Math.sin(t * 6) * 50], gR: t < 19.4 ? 'open' : 'point', wL: [-330, -900], tilt: 0.1 }), hold: null };
  man('mani', { ...SIT, pose: e.pose, hold: e.hold }); table(room);
  if (t > 16.5 && t < 18) shock(g, heads.nanna, t, clamp((t - 16.5) / 0.2));
  if (t > 20.9) text(g, '?!', heads.nanna.x + heads.nanna.r * 1.4, heads.nanna.y - heads.nanna.r * 0.5, 120, '#ffe23a');
}
// ---- 22.20 the office: the real reason
const bossWalk = path([[22.2, 1.9, 6.1], [23.5, 0.72, 5.8]]);
function office(t, g) {
  use('office', t);
  camera(t, [[22.2, -0.1, 6.2, 1.0, 0.8], [23.3, 0.1, 5.8, 1.15, 0.75], [23.9, 0.2, 5.5, 1.25, 0.75], [24.7, 0.0, 5.45, 1.6, 0.75], [25.85, 0.0, 5.45, 1.8, 0.78]]);
  man('amma', { x: 0.95 + Math.sin(t * 0.8) * 0.05, d: 7.35, pose: R.P({ face: 'neutral', yaw: -0.4, wL: [-200, -1000], wR: [200, -1000], gL: 'grip', gR: 'grip', dy: breathe(t) }), hold: (c, S) => blob(c, '#ffe898', 14, q => q.roundRect((S.handL[0] + S.handR[0]) / 2 - 150, S.handL[1] - 190, 300, 220, 20)) });
  man('pushpa', { x: -1.55, d: 7.15, pose: R.P({ face: 'neutral', sit: 1, wL: [-280 + Math.sin(t * 13) * 40, -900], wR: [300 - Math.sin(t * 11) * 40, -900], gL: 'grip', gR: 'grip', nod: Math.sin(t * 2) * 15 }) });
  const w = bossWalk(t), drop = sm((t - 23.5) / 0.35);
  const bp = w.moving ? { ...walkPose(w.ph, true, w.dirx, { face: 'angry' }), wL: [-330, -1000], wR: [-150, -1000] }
    : drop < 1 ? R.P({ face: 'angry', yaw: -0.5, wL: [-420, -1000 + drop * 150], wR: [-180, -1000 + drop * 150] }) : R.P({ face: 'angry', wL: [-420, -760], wR: [420, -760], talk: 0, dy: breathe(t) });
  man('vijay', { x: w.x, d: w.d, pose: bp, hold: t < 23.8 ? (c, S) => { const x = (S.handL[0] + S.handR[0]) / 2, y = (S.handL[1] + S.handR[1]) / 2; for (let i = 0; i < 6; i++) blob(c, ['#ffe898', '#ff5848', '#38a0e8'][i % 3], 12, q => q.roundRect(x - 220 + (i % 2) * 30, y - i * 62, 400, 58, 14)); } : null });
  const mp = t < 24.7 ? R.P({ face: t > 24.3 ? 'tired' : 'neutral', sit: 1, wL: [-300 - Math.sin(t * 13) * 45, -900], wR: [310 + Math.sin(t * 11) * 45, -900], gL: 'grip', gR: 'grip', nod: 10 })
    : R.P({ face: t > 25.2 ? 'sleep' : 'tired', sit: 1, wL: [-260, -1300], gL: 'open', wR: [300, -900], tilt: -0.1 - 0.14 * sm((t - 24.7) / 0.6), nod: 45 * sm((t - 24.7) / 0.6) });
  man('mani', { x: 0.0, d: 5.45, pose: mp });
  // the pile lands on his desk: each file drops under gravity, one after another
  EXTRA.officePapers.forEach((p, i) => { const f = t - (23.62 + i * 0.035), top = 0.5 + i * 0.037; p.visible = f > 0; p.position.copy(P3(0.44 + (i % 2) * 0.02, Math.max(top, top + 0.35 - 4.9 * Math.max(0, f) ** 2), 4.82)); p.rotation.y = (i % 3 - 1) * 0.12; });
  if (t > 24.5 && heads.mani) { const d = (t * 90) % 80, h = heads.mani; blob(g, '#9adcff', 6, q => { const x = h.x + h.r * 0.95, y = h.y - h.r * 0.4 + d; q.moveTo(x, y - 34); q.quadraticCurveTo(x + 26, y + 6, x, y + 18); q.quadraticCurveTo(x - 26, y + 6, x, y - 34); }); }
}
// ---- 25.85 that night in bed: the work turns into curd rice
function habit(t, g) {
  use('bed', t); camera(t, [[25.85, -0.55, 5.35, 1.1, 0.9], [29.2, -0.65, 5.35, 1.35, 0.8]]); EXTRA.bedDoor(0);
  man('mani', lying(t)); zzz(g, heads.mani, t); dream(g, (t - 26.3) / 0.4, t, t > 27.6);
}
// ---- 29.20 gets up at one, eyes shut, to the door, slides the bolt
const upWalk = path([[32.2, -0.25, 4.7], [32.65, 0.7, 4.6], [33.25, 1.05, 6.05]]);
const outWalk = path([[34.4, 1.05, 6.05], [35.0, 1.3, 6.7]]);
const sitUp = u => ({ x: -0.55, d: 5.2, z: 0.08, cut: 0.52, pose: asleep({ dy: lerp(520, 0, sm(u)), tilt: lerp(-0.3, 0.06, sm(u)), wL: [-420, -1000], wR: [420, -1040], gL: 'open', gR: 'open' }) });
function getUp(t, g) {
  use('bed', t);
  camera(t, [[29.2, -0.2, 5.6, 1.45, 1.5], [30.3, -0.3, 5.6, 1.4, 1.4], [30.8, -0.75, 5.3, 1.25, 0.75], [32.0, -0.4, 4.9, 1.15, 0.75], [33.2, 0.9, 5.7, 1.35, 0.75], [34.0, 1.2, 6.35, 1.8, 0.9], [35.0, 1.15, 6.3, 1.65, 0.85]]);
  const o = { x: 1.05, d: 6.05 }; EXTRA.bedDoor(sm((t - 34.15) / 0.4));
  if (t < 31.1) man('mani', lying(t));
  else if (t < 32.2) man('mani', sitUp((t - 31.1) / 0.7));
  else if (t < 33.25) { const w = upWalk(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  else if (t < 34.4) { const slide = sm((t - 33.75) / 0.25), pose = handTo(o, asleep({ yaw: 0.4, gR: 'grip', wL: [-300, -900], wR: [400, -1100] }), 'R', 1.44 - slide * 0.14, 0.9, 6.35, sm((t - 33.3) / 0.3)); man('mani', { ...o, pose }); }
  else { const w = outWalk(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  zzz(g, heads.mani, t);
  if (t > 33.9 && t < 34.5) text(g, 'క్లిక్!', 760, 620, 76, '#ffe23a');
}
// ---- 35.00 across the shared balcony
const balcWalk = path([[35.0, -1.6, 6.7], [35.55, -1.45, 5.1], [37.45, 1.45, 5.1], [37.95, 1.62, 6.7]]);
function balcony(t, g) {
  use('balc', t);
  camera(t, [[35.0, -1.45, 5.5, 1.3, 0.75], [35.6, -1.35, 5.2, 1.15, 0.7], [37.4, 1.35, 5.2, 1.15, 0.7], [37.95, 1.45, 5.6, 1.4, 0.75]], 1);
  const w = balcWalk(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); zzz(g, heads.mani, t);
}
// ---- 37.95 they sleep with the balcony door open; he walks through
const sleeper = (x, d, t) => ({ x, d, z: 0.52, lie: 1, pose: R.P({ face: 'sleep', talk: 0.1 + 0.1 * Math.sin(t * 2.2 + d), wL: [-330, -760], wR: [330, -760] }) });
const thru = path([[39.9, -1.22, 6.75], [40.6, -1.15, 5.9], [41.5, -0.95, 4.6], [42.45, -1.7, 4.4]]);
function couple(t, g) {
  use('nbed', t);
  camera(t, [[37.95, 0.7, 5.45, 1.1, 0.7], [39.2, 0.65, 5.45, 1.0, 0.75], [39.9, -0.9, 6.0, 1.1, 0.8], [41.3, -0.8, 5.2, 1.1, 0.7], [42.45, -1.2, 4.9, 1.1, 0.7]], 1);
  man('pushpa', sleeper(0.45, 5.7, t)); man('nanna', sleeper(0.2, 5.2, t)); const sh = { ...heads.nanna };
  if (t >= 39.9) { const w = thru(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  // night breeze through the open door
  const [x, y] = project(P3(-0.9, 1.2, 6.2)); g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(220,240,255,.65)'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { const ph = (t * 1.1 + i / 4) % 1; g.globalAlpha = Math.sin(ph * Math.PI); const x0 = x + 30 + ph * 230, y0 = y - 80 + i * 50; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 45, y0 - 18, x0 + 95, y0 + 5); g.stroke(); } g.restore();
  zzz(g, sh, t);
}
// ---- 42.45 straight to the kitchen: fridge, curd, rice, table, eat
const inK = path([[42.45, -1.35, 6.85], [43.1, -1.2, 5.95], [44.65, 0.8, 5.75]]);
const toTable = path([[49.55, 0.82, 5.75], [50.35, 0.35, 5.6], [50.7, -0.08, 5.38]]);
function raid(t, g) {
  const open = sm((t - 45.85) / 0.4);
  const room = kitchen(false, t, { open, bowls: t < 47.65, jar: true });
  camera(t, [[42.45, -0.9, 5.9, 1.15, 0.7], [44.4, 0.9, 5.7, 1.25, 0.5], [45.4, 1.0, 5.75, 1.4, 0.55], [47.1, 1.0, 5.75, 1.5, 0.55], [49.5, 0.95, 5.75, 1.45, 0.55], [50.6, 0.5, 5.45, 1.05, 0.55], [52.3, 0.4, 5.45, 1.1, 0.55], [53.0, -0.08, 5.1, 1.7, 0.6], [54.2, -0.08, 5.1, 1.85, 0.6]]);
  const o = { x: 0.82, d: 5.75 };
  if (t < 44.65) { const w = inK(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  else if (t < 49.55) {
    const reachIn = sm((t - 47.2) / 0.45) * (1 - sm((t - 47.95) / 0.45)) + sm((t - 48.65) / 0.3);
    let pose = asleep({ yaw: 1, gR: 'grip', gL: 'rest', wL: [300, -880], wR: [420, -1000] });
    if (t < 46.4) pose = oneHand(o, pose, t < 45.9 ? 1.14 : 1.02, 0.62, t < 45.9 ? 5.85 : 5.68, sm((t - 45.0) / 0.5));
    else pose = handTo(o, handTo(o, pose, 'R', 1.2, 0.72, 6.0, clamp(reachIn)), 'L', 1.12, 0.7, 5.95, clamp(reachIn));
    const have = t > 47.65 && t < 48.65 ? '' : t >= 48.95 ? 'rice' : null;
    if (have !== null) pose = reach(reach(pose, 'R', 520, -900), 'L', 330, -900);
    man('mani', { ...o, pose: have === null ? pose : { ...pose, gR: 'grip', gL: 'grip' }, hold: have === null ? null : heldBowl(have || 'curd') });
  } else if (t < 50.7) {
    const w = toTable(t); const pose = reach(reach({ ...walkPose(w.ph, true, -1, { face: 'sleep' }), gL: 'grip', gR: 'grip' }, 'R', -520, -920), 'L', -330, -920);
    man('mani', { x: w.x, d: w.d, pose, hold: t < 50.45 ? heldBowl('rice') : null });
  } else {
    let e;
    if (t < 51.9) e = { pose: asleep({ sit: 1, wR: [250 + Math.sin(t * 5) * 80, -950], wL: [-330, -900], gR: 'grip', tilt: -0.05 }), hold: null };
    else if (t < 53.0) { const a = t * 9; let pose = asleep({ sit: 1, gR: 'grip', wL: [-330, -900], wR: [250, -880], tilt: 0.08 + Math.sin(t * 2) * 0.03, nod: 25 }); pose = handTo(SIT, pose, 'R', -0.08 + Math.cos(a) * 0.07, TABLE + 0.07 + Math.sin(a) * 0.02, 4.9); e = { pose, hold: null }; }
    else e = eating(t, SIT);
    man('mani', { ...SIT, pose: e.pose, hold: e.hold });
  }
  table(room, { rice: t > 51.6, bowls: t >= 50.5 });
  cat(t); glass(t, STEP1 + 0.3);
  if (t > 52) steam(g, -0.08, TABLE + 0.1, 4.9, t, 0.7);
  catFx(t, g);
}
// ---- 54.20 the clatter wakes the owner; he takes the stick
const stickOut = path([[56.2, -0.35, 4.6], [57.3, -1.6, 4.4]]);
const stickPose = (face, o = {}) => R.P({ face, prop: 'stick', wR: [520, -1650], gR: 'grip', ...o });
function wake(t, g) {
  use('nbed', t);
  camera(t, [[54.2, 0.9, 5.3, 1.15, 0.75], [55.4, 0.6, 5.2, 1.15, 0.8], [56.2, -0.35, 4.8, 1.15, 0.7], [57.3, -1.0, 4.6, 1.15, 0.7]]);
  man('pushpa', sleeper(0.45, 5.7, t));
  if (t < 54.75) man('nanna', sleeper(0.2, 5.2, t));
  else if (t < 55.7) man('nanna', { x: 0.65, d: 5.15, z: 0.08, cut: 0.52, pose: R.P({ face: 'shock', dy: lerp(520, 0, sm((t - 54.75) / 0.35)), wL: [-420, -900], wR: [420, -1350], gR: 'open' }) });
  else { const w = stickOut(t); man('nanna', { x: w.x, d: w.d, pose: w.moving ? { ...walkPose(w.ph, true, -1, { face: 'angry' }), prop: 'stick', wR: [200, -1550], gR: 'grip' } : stickPose('angry') }); }
  if (t < 55.6) for (const [x, y, d, s] of [[800, 560, 54.25, 'టంగ్!'], [260, 470, 54.65, 'ఠంగ్!']]) if (t > d) { g.save(); g.translate(x + Math.sin(t * 40) * 6, y); g.rotate(x > 500 ? 0.14 : -0.14); text(g, s, 0, 0, 96, '#ffe23a'); g.restore(); }
}
// ---- 57.30 the switch, and who it is
const peek = path([[57.3, -1.4, 6.85], [58.05, -1.1, 6.15]]);
const forward = path([[59.5, -1.1, 6.15], [60.4, -0.92, 5.5]]);
const LIGHT = 58.75;
function caught(t, g) {
  const lit = t >= LIGHT, room = kitchen(lit, t, { open: lit ? 0 : 1, bowls: false, jar: true });
  camera(t, [[57.3, -1.1, 6.2, 1.35, 0.8], [58.2, -0.95, 6.3, 1.7, 0.9], [58.7, -0.95, 6.3, 1.8, 0.9], [59.6, -0.55, 5.5, 1.05, 0.65], [61.6, -0.5, 5.45, 1.1, 0.65], [62.3, -0.4, 5.4, 1.2, 0.7], [63.6, -0.4, 5.4, 1.25, 0.7], [64.1, -0.9, 5.5, 1.45, 0.85], [65.4, -0.9, 5.5, 1.55, 0.88], [66.1, -0.45, 5.4, 1.15, 0.7], [67.5, -0.45, 5.4, 1.2, 0.7], [69.1, -0.45, 5.4, 1.25, 0.7]], 1);
  cat(t, !lit);
  const w = t < 59.5 ? peek(t) : forward(t);
  let un;
  if (w.moving) un = { ...walkPose(w.ph, w.side, w.dirx, { face: t < LIGHT ? 'angry' : 'shock' }), prop: 'stick', wR: [420, -1500], gR: 'grip' };
  else if (t < LIGHT + 0.2) un = handTo({ x: w.x, d: w.d }, stickPose('angry', { wL: [-560, -950] }), 'R', -0.8, 0.7, 6.58, sm((t - 58.1) / 0.5));
  else un = t < 63.8 ? stickPose('shock') : stickPose('angry', { wR: [500 + Math.sin(t * 20) * 14, -1760], wL: [-300, -1100], gL: 'fist' });
  if (!w.moving && t < LIGHT + 0.2) un = { ...un, prop: 'stick', propHand: 'L', gL: 'grip', gR: 'point' };
  man('nanna', { x: w.x, d: w.d, pose: un, tint: lit ? null : '#9a96c8' });
  let e = eating(t, SIT);
  if (t > 65.4) e = { pose: asleep({ sit: 1, yaw: lerp(0.3, -0.7, sm((t - 65.4) / 0.9)), wR: [190, -1100], gR: 'grip', wL: [-330, -900] }), hold: null };
  if (t > 67.4) e = { pose: asleep({ sit: 1, yaw: -0.4, tilt: Math.sin(t * 2.6) * 0.16, wR: [260, -900], wL: [-330, -900], talk: 0.2 }), hold: null };
  man('mani', { ...SIT, pose: e.pose, hold: e.hold, tint: lit ? null : '#b4b0d8' }); table(room); glass(t, STEP1 + 0.3);
  if (t >= LIGHT && t < LIGHT + 0.22) { g.fillStyle = `rgba(255,252,230,${0.6 * (1 - (t - LIGHT) / 0.22)})`; g.fillRect(0, 0, W, H); }
  if (t >= LIGHT && t < LIGHT + 0.9) text(g, 'టక్!', 780, 560, 110, '#ffe23a');
  if (t > 59.2 && t < 61) shock(g, heads.nanna, t, clamp((t - 59.2) / 0.2));
  if (t > 67.4) zzz(g, heads.mani, t);
}
// ---- 69.10 "the curd rice is bland, add pickle from the jar"
const toFridge = path([[76.1, -0.92, 5.5], [76.85, 0.3, 5.7], [77.5, 0.78, 5.75]]);
const toPlate = path([[78.25, 0.78, 5.75], [79.05, 0.55, 5.25]]);
function pickle(t, g) {
  const open = sm((t - 76.75) / 0.25) * (1 - sm((t - 77.2) / 0.25));
  const room = kitchen(true, t, { open: 0, bowls: false, jar: t < 77.85 });
  camera(t, [[69.1, -0.45, 5.4, 1.25, 0.7], [70.6, -0.45, 5.4, 1.2, 0.7], [71.1, 0.4, 5.6, 1.1, 0.8], [71.7, 1.3, 6.2, 1.7, 1.3], [72.7, 1.3, 6.2, 1.85, 1.3], [73.1, -0.45, 5.4, 1.2, 0.7], [74.9, -0.45, 5.4, 1.2, 0.7], [75.3, -0.92, 5.5, 1.65, 0.85], [76.14, -0.9, 5.5, 1.6, 0.8], [76.15, 1.2, 6.2, 1.6, 1.2], [76.85, 1.25, 6.2, 1.7, 1.2], [77.35, 1.05, 5.75, 1.35, 0.55], [78.25, 1.1, 5.75, 1.4, 0.6], [79.1, 0.2, 5.15, 1.35, 0.65], [79.5, 0.1, 5.0, 1.85, 0.62], [80.2, 0.1, 5.0, 1.9, 0.62], [80.6, -0.3, 5.2, 1.05, 0.55], [81.8, -0.35, 5.2, 1.0, 0.55]]);
  const talk = talkAt(t, [23, 24]), pieces = t > 79.55 ? 2 : t > 79.3 ? 1 : 0;
  let e = { pose: asleep({ sit: 1, talk, wR: [420, -1150], gR: 'open', wL: [-420, -1150], gL: 'open', tilt: -0.06 }), hold: null };
  if (t > 70.7 && t < 74.9) e = { pose: asleep({ sit: 1, talk, wR: [620, -1620 + Math.sin(t * 6) * 40], gR: 'point', wL: [-330, -900] }), hold: null };
  if (t >= 74.9) e = { pose: asleep({ sit: 1, wR: [250, -880], wL: [-330, -900] }), hold: null };
  if (t > 80.5) e = eating(t, SIT);
  const hands = (po, y) => reach(reach({ ...po, gL: 'grip', gR: 'grip' }, 'R', 190, y), 'L', -150, y);
  let uo = { x: -0.92, d: 5.5 }, up, hold = null;
  if (t < 76.1) up = t < 75.2 ? stickPose('shock', { wR: [480, -900] }) : R.P({ face: 'shock', wL: [-300, -1500], wR: [300, -1500], gL: 'open', gR: 'open', dx: Math.sin(t * 30) * 8 });
  else if (t < 77.5) { const w = toFridge(t); uo = { x: w.x, d: w.d }; up = { ...walkPose(w.ph, true, 1, { face: 'tired' }) }; }
  else if (t < 78.25) { uo = { x: 0.78, d: 5.75 }; const lift = sm((t - 77.5) / 0.35), down = sm((t - 77.9) / 0.3); up = R.P({ face: 'tired', yaw: 0.5, gL: 'grip', gR: 'grip', dy: -120 * lift * (1 - down) });
    up = handTo(uo, handTo(uo, up, 'R', 1.36, lerp(1.4, 0.8, down), 6.05, lift), 'L', 1.18, lerp(1.4, 0.8, down), 6.05, lift); if (t > 77.85) hold = (c, S) => jaadi2d(c, (S.handL[0] + S.handR[0]) / 2, (S.handL[1] + S.handR[1]) / 2 - 80); }
  else if (t < 79.05) { const w = toPlate(t); uo = { x: w.x, d: w.d }; up = hands(walkPose(w.ph, true, -1, { face: 'tired' }), -900); hold = (c, S) => jaadi2d(c, (S.handL[0] + S.handR[0]) / 2, (S.handL[1] + S.handR[1]) / 2 - 90); }
  else if (t < 80.4) { uo = { x: 0.55, d: 5.25 }; const dip = t < 79.4 ? sm((t - 79.05) / 0.2) : 1 - Math.sin(clamp((t - 79.4) / 0.2) * Math.PI) * 0.15;
    up = R.P({ face: 'tired', yaw: -0.4, gL: 'grip', gR: 'grip', wL: [-80, -1000], wR: [-300, -1000] }); up = handTo(uo, up, 'R', 0.06, TABLE + 0.16, 4.9, dip); up = reach(up, 'L', 60, -1000);
    hold = (c, S) => { jaadi2d(c, S.handL[0], S.handL[1] - 40); const [x, y] = S.handR; blob(c, '#d8dee8', 10, q => q.roundRect(x - 190, y - 6, 220, 30, 15)); blob(c, '#d8dee8', 10, q => q.ellipse(x - 210, y + 10, 62, 34, 0, 0, 7)); if (pieces < 2) blob(c, '#c81c10', 9, q => q.roundRect(x - 250, y - 45, 80, 52, 14)); }; }
  else { uo = { x: 0.92, d: 5.3 }; up = R.P({ face: 'tired', wL: [-420, -760], wR: [420, -760], dy: breathe(t) }); }
  if (t >= STEP2 && t < STEP2 + 0.4) up = { ...up, face: 'shock' };
  man('nanna', { ...uo, pose: up, hold });
  man('mani', { ...SIT, pose: e.pose, hold: e.hold }); table(room, { pickle: pieces });
  cat(t); glass(t, STEP1 + 0.3); catFx(t, g);
  if (t > 71.5 && t < 72.9) { sparkle(g, 1.34, 1.5, 6.2, 48 * Math.abs(Math.sin(t * 5)), 0.95, 70, -30); sparkle(g, 1.34, 1.5, 6.2, 30 * Math.abs(Math.sin(t * 4)), 0.8, -80, 40); }
  if (t > 79.3 && t < 80) sparkle(g, 0.02, TABLE + 0.05, 4.9, 60 * (1 - (t - 79.3) / 0.7), 1, 0, -20);
  if (t > 75.2 && t < 76.1) shock(g, heads.nanna, t, clamp((t - 75.2) / 0.2));
}
// ---- 81.80 clean plate, washes his hands, thanks, leaves
const toSink = path([[83.2, -0.08, 5.38], [83.35, 0.75, 5.42], [83.5, 0.95, 5.35], [83.8, 1.42, 4.78]]);
const leave = path([[84.45, 1.42, 4.78], [84.95, 0.7, 5.6], [86.2, 0.55, 5.7], [86.7, 0.3, 5.95]]);
function wash(t, g) {
  const room = kitchen(true, t, { jar: false });
  camera(t, [[81.8, -0.35, 5.2, 1.0, 0.55], [82.8, -0.3, 5.2, 1.05, 0.55], [83.2, 0.2, 5.3, 1.2, 0.65], [83.8, 1.25, 4.85, 1.4, 0.65], [84.4, 1.35, 4.8, 1.5, 0.65], [85.2, 0.2, 5.5, 1.1, 0.7], [86.1, 0.1, 5.5, 1.15, 0.7], [86.6, 0.2, 5.8, 1.25, 0.75]], 1);
  man('nanna', { x: -0.92, d: 5.2, pose: R.P({ face: t > 85.2 ? 'shock' : 'tired', wL: [-420, -760], wR: [420, -760], dy: breathe(t) }) });
  table(room, { rice: false });
  if (t < 83.2) man('mani', { ...SIT, pose: asleep({ sit: 1, wR: [250, -900], wL: [-330, -900], dy: breathe(t), talk: t < 82.6 ? Math.abs(Math.sin(t * 12)) * 0.2 : 0 }) });
  else if (t < 83.8) { const w = toSink(t); man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  else if (t < 84.45) {
    const o = { x: 1.42, d: 4.78 }, rub = Math.sin(t * 17) * 0.025;
    const pose = handTo(o, handTo(o, asleep({ yaw: 1, gL: 'open', gR: 'open', wL: [300, -900], wR: [420, -900], tilt: 0.1 }), 'R', 1.7 + rub, 0.68, 4.75), 'L', 1.68 - rub, 0.65, 4.75);
    man('mani', { ...o, pose });
    // water falls from the tap into the basin
    for (let i = 0; i < 14; i++) { const ph = (t * 2.4 + rnd(i)) % 1, [x, y] = project(P3(1.72 + (rnd(i + 3) - 0.5) * 0.02, 0.74 - 0.14 * ph * ph, 4.75)); oval(g, x + (rnd(i + 3) - 0.5) * 24 * ph, y, 4, 7, 'rgba(190,230,255,.95)', 2); }
  } else {
    const w = leave(t), talk = talkAt(t, [30, 31]);
    let pose = { ...sleepwalk(w, t), talk };
    if (t >= 84.9 && t < 86.2) pose = asleep({ talk, yaw: -0.3, wR: [560, -1500 + Math.sin(t * 10) * 70], gR: t > 85.6 ? 'thumb' : 'open', wL: [-330, -900], dy: breathe(t) });
    man('mani', { x: w.x, d: w.d, pose });
  }
  cat(t); glass(t, STEP1 + 0.3); catFx(t, g);
}
// ---- 86.60 back along the balcony, into bed
const homeWalk = path([[86.5, 1.62, 6.7], [86.95, 1.4, 5.1], [87.95, -1.4, 5.1], [88.35, -1.6, 6.7]]);
function goHome(t, g) {
  if (t < 88.15) {
    use('balc', t); const w = homeWalk(t);
    camera(t, [[86.6, 1.4, 5.4, 1.15, 0.7], [87.9, -1.3, 5.2, 1.15, 0.7], [88.15, -1.4, 5.5, 1.3, 0.75]], 1);
    man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); zzz(g, heads.mani, t);
    // the neighbour's CCTV camera has seen it all
    const [x, y] = project(P3(0.0, 2.2, 6.15)); blob(g, '#2a2a34', 8, q => q.roundRect(x - 55, y - 28, 110, 56, 14)); oval(g, x + 62, y, 24, 24, '#101018', 8); if ((t * 2.2) % 1 < 0.6) oval(g, x - 30, y, 11, 11, '#ff2a20');
  } else {
    use('bed', t); camera(t, [[88.15, -0.6, 5.35, 1.15, 0.85], [89.4, -0.65, 5.35, 1.4, 0.8]]); EXTRA.bedDoor(0); man('mani', lying(t)); zzz(g, heads.mani, t);
  }
}
// ---- 89.40 morning: the CCTV clip
const SOFA = { x: -0.25, d: 5.36, z: 0.09 };
const shotC = cv(W, H), shotG = shotC.getContext('2d');
function cctvShot(t) {                                  // the balcony seen from the camera on the wall
  const keep = { p: cam.position.clone(), q: cam.quaternion.clone() }, st = ST;
  use('balc', t); const w = path([[91.5, -1.3, 5.1], [94.3, 1.3, 5.1]])(t);
  cam.position.copy(P3(w.x * 0.4, 2.3, 1.6)); cam.lookAt(P3(w.x * 0.7, 0.75, 5.4)); cam.updateMatrixWorld(true);
  man('mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); ren.render(ST.scene, cam); shotG.drawImage(ren.domElement, 0, 0);
  cam.position.copy(keep.p); cam.quaternion.copy(keep.q); cam.updateMatrixWorld(true); ST = st; delete heads.mani; walkers.length = 0;
}
function phoneScreen(c, t, tShot) {
  const k = sm(tShot / 0.3);
  c.fillStyle = `rgba(20,10,30,${0.5 * k})`; c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 880); c.scale(0.75 + 0.25 * k, 0.75 + 0.25 * k); c.translate(-540, -880);
  blob(c, '#15161c', 10, q => q.roundRect(130, 300, 820, 1120, 84));
  const sx = 160, sy = 380, sw = 760, sh = 960;
  c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, 24); c.clip();
  c.drawImage(shotC, 140, 330, 800, 1010, sx, sy, sw, sh);
  c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(80,200,150,.55)'; c.fillRect(sx, sy, sw, sh); c.globalCompositeOperation = 'source-over';
  for (let y = sy; y < sy + sh; y += 8) { c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(sx, y, sw, 3); }
  if ((t * 2) % 1 < 0.65) oval(c, sx + 55, sy + 60, 18, 18, '#ff2a20');
  text(c, 'REC  CAM-2', sx + 90, sy + 78, 46, '#fff', 9, 'left');
  text(c, '01:07:' + String(12 + Math.floor(tShot)).padStart(2, '0') + ' AM', sx + sw - 30, sy + sh - 34, 48, '#fff', 9, 'right');
  c.restore(); c.restore();
}
function morning(t, g) {
  if (t >= 91.5 && t < 94.3) cctvShot(t);
  use('morn', t);
  camera(t, [[89.4, -0.2, 5.36, 1.05, 0.8], [91.3, -0.25, 5.36, 1.3, 0.75], [94.3, -0.25, 5.36, 1.4, 0.75], [94.9, -0.25, 5.36, 1.6, 0.8], [95.8, -0.25, 5.36, 1.55, 0.8], [96.2, -0.2, 5.36, 1.2, 0.85], [97.8, -0.25, 5.36, 1.4, 0.8], [99.2, -0.25, 5.36, 1.55, 0.8]]);
  let pose;
  if (t < 94.3) pose = R.P({ face: t < 90.3 ? 'smile' : 'neutral', sit: 1, wR: [230, -1100], gR: 'grip', wL: [-300, -900] });
  else if (t < 95.9) pose = { ...R.O0('facepalm', t), sit: 1, dx: Math.sin(t * 24) * 6 };
  else if (t < 97.8) pose = R.P({ face: 'sad', sit: 1, wL: [-300, -1000], wR: [300, -1000], yaw: -0.5, dy: breathe(t) });
  else pose = R.P({ face: 'wink', sit: 1, wR: [560 + Math.sin(t * 10) * 60, -1520], gR: 'open', wL: [-330, -900] });
  man('mani', { ...SOFA, pose: { ...pose, noChair: true }, hold: t < 94.3 ? phoneInHand : null });
  if (t > 89.7 && t < 91.5) {
    const k = sm((t - 89.7) / 0.25); g.save(); g.translate(790, 520); g.scale(k, k);
    oval(g, 0, 0, 190, 190, '#ffe8c0', 12); g.save(); g.beginPath(); g.arc(0, 0, 178, 0, 7); g.clip(); g.translate(0, 330); g.scale(0.2, 0.2);
    R.paint(g, R.person('nanna'), R.P({ face: 'smug', wR: [300, -1500], gR: 'grip', talk: Math.abs(Math.sin(t * 15)) * 0.6 }), 0, { ground: false }); g.restore();
    oval(g, -150, 140, 48, 48, '#25b04a', 7); text(g, '📞', -150, 158, 48, '#fff', 0); g.restore();
  }
  if (t > 90.9 && t < 91.5) { blob(g, '#ffffff', 7, q => q.roundRect(150, 760, 780, 130, 40)); text(g, '▶ CCTV వీడియో వచ్చింది', 540, 842, 52, INK, 0); }
  if (t >= 91.5 && t < 94.3) phoneScreen(g, t, t - 91.5);
  if (t > 94.5 && t < 95.9 && heads.mani) { const h = heads.mani; g.save(); g.strokeStyle = '#ff5070'; g.lineWidth = 11; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = h.x + s * h.r * 0.62 + i * 22 - 22, y = h.y + h.r * 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y + 34); g.stroke(); } g.restore(); }
  if (t >= 95.9 && t < 97.8) {
    blob(g, '#fffaf0', 8, q => q.roundRect(105, 330, 870, 300, 36)); blob(g, '#d83a2a', 0, q => q.roundRect(105, 330, 870, 84, [36, 36, 0, 0])); text(g, 'వారం రోజులు', 540, 392, 52, '#fff', 0);
    for (let i = 0; i < 7; i++) { const x = 130 + i * 120; blob(g, '#f0e6d8', 5, q => q.roundRect(x, 450, 98, 140, 16)); text(g, String(i + 1), x + 49, 548, 62, '#4a3a40', 0); if (t - 95.9 > 0.12 + i * 0.18) { g.strokeStyle = '#d82a20'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 16, 470); g.lineTo(x + 82, 570); g.moveTo(x + 82, 470); g.lineTo(x + 16, 570); g.stroke(); } }
  }
  if (t >= 97.8) { const k = sm((t - 97.8) / 0.35), press = t > 98.5 && t < 98.7 ? 0.93 : 1; g.save(); g.translate(540, 450); g.scale(k * press, k * press); blob(g, t > 98.6 ? '#5a5a64' : '#e8201a', 9, q => q.roundRect(-350, -85, 700, 170, 85)); text(g, 'సబ్‌స్క్రైబ్', 0, 28, 84, '#ffffff', 0); g.restore(); }
}

for (const [step, x, d, pose] of [[STEP1, 0.82, 5.75, asleep({ yaw: 1 })], [STEP2, 0.78, 5.75, R.P({ yaw: 0.5 })]]) shoe[step] = [x + R.solve(pose).footR[0] * U, d];
const SCENES = [[0, opening], [5.9, street], [10.45, preview], [14.9, order], [22.2, office], [25.85, habit], [29.2, getUp], [35.0, balcony], [37.95, couple], [42.45, raid], [54.2, wake], [57.3, caught], [69.1, pickle], [81.8, wash], [86.6, goHome], [89.4, morning]];

// ---- brand layout: logo top left, white title box, faint watermark, one word at a time
const LOGO = new Image(); LOGO.src = 'logo.png';
const capFont = s => `bold ${s}px "Noto Sans Telugu", "Noto Sans", "Noto Color Emoji"`;
function word(c, s, age) { let size = 92; c.font = capFont(size); while (c.measureText(s).width > 940 && size > 50) { size -= 4; c.font = capFont(size); } const pop = 1 + 0.12 * Math.max(0, 1 - age / 0.12); c.save(); c.translate(540, 1650); c.scale(pop, pop); text(c, s, 0, 0, size, '#ffffff', 24); c.restore(); }
function overlay(c, t, hold, k) {
  c.drawImage(LOGO, 36, 36, 108, 108);
  const title = 'అర్ధరాత్రి వింత అతిథి! 🌙'; c.font = capFont(50); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const tw = c.measureText(title).width + 56;
  blob(c, '#ffffff', 0, q => q.roundRect(540 - tw / 2, 165, tw, 92, 18)); c.fillStyle = '#121212'; c.font = capFont(50); c.fillText(title, 540, 229);
  c.save(); c.globalAlpha = 0.28; c.fillStyle = '#ffffff'; c.font = 'bold 56px "Noto Sans"'; c.textAlign = 'right'; c.fillText('MANI UNTOLD', 1045, 1293); c.restore();
  if (hold) { const ws = hold.text.split(' '), total = ws.reduce((n, w) => n + w.length + 1, 0), span = hold.dur - 0.2; let at = 0, i = 0; while (i < ws.length - 1 && (k - 0.06) / span >= (at + ws[i].length + 1) / total) { at += ws[i].length + 1; i++; } word(c, ws[i], k - 0.06 - at / total * span); return; }
  let i = -1; while (i + 1 < TL.words.length && t >= TL.words[i + 1].t0 - 0.03) i++;
  if (i < 0) return; const w = TL.words[i]; if (t > w.t1 + 0.45) return;
  word(c, w.w, (t - w.t0 + 0.03) / SPEED);
}

const out = document.getElementById('out'), og = out.getContext('2d');
const base = cv(W, H), bg = base.getContext('2d'), fxC = cv(W, H), fx = fxC.getContext('2d');
function frame(T) {
  const { t, hold, k } = clock(T); MEME = hold ? { h: hold, k } : null; NOW = T;
  for (const n in heads) delete heads[n]; walkers.length = 0;
  let i = SCENES.length - 1; while (SCENES[i][0] > t) i--;
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalAlpha = 1; fx.globalCompositeOperation = 'source-over'; fx.clearRect(0, 0, W, H);
  SCENES[i][1](t, fx);
  ren.render(ST.scene, cam);
  bg.drawImage(ren.domElement, 0, 0); bg.drawImage(fxC, 0, 0);
  if (hold) { const head = heads[hold.who] || { x: 540, y: 860 }, s = 1 + 0.28 * sm(k / 0.16) + 0.06 * k / hold.dur; const cx = clamp(head.x, 540 / s, W - 540 / s), cy = clamp(head.y + 200 / s, 960 / s, H - 960 / s); og.drawImage(base, 540 - cx * s, 960 - cy * s, W * s, H * s); }
  else og.drawImage(base, 0, 0);
  overlay(og, t, hold, k);
}
build();
await document.fonts.load(capFont(90), 'అ'); await LOGO.decode();
window.END = END;
window.shot = T => { frame(T); return out.toDataURL('image/jpeg', 0.93); };
// physics check: does anybody who is on their feet stand inside a piece of furniture?
window.check = () => {
  const bad = [], quiet = ren.render.bind(ren); ren.render = () => {};
  for (let f = 0; f < END * FPS; f += 3) {
    frame(f / FPS);
    for (const w of walkers) for (const s of ST.solids) {
      if (s.z1 < 0.2 || s.z0 > 0.7 || (s.x1 - s.x0) > 2.5) continue;
      if (w.x > s.x0 && w.x < s.x1 && w.d > s.d0 && w.d < s.d1) bad.push([+(f / FPS).toFixed(2), +clock(f / FPS).t.toFixed(2), ST.name, w.who, +w.x.toFixed(2), +w.d.toFixed(2), s.c, +s.x0.toFixed(2), +s.x1.toFixed(2), +s.d0.toFixed(2), +s.d1.toFixed(2)]);
    }
  }
  ren.render = quiet; return bad;
};
// describe: the film's own shots and cameras as plain data (used by tools/engines/live3d_plan.mjs to record them in a shot plan; changes nothing in the picture)
window.describe = () => {
  const quiet = ren.render.bind(ren); ren.render = () => {}; const out = [], at = T => { frame(T); const f = new THREE.Vector3(); cam.getWorldDirection(f); const r = v => +v.toFixed(2); return { pos: [r(cam.position.x), r(cam.position.y), r(cam.position.z)], look: [r(cam.position.x + 3 * f.x), r(cam.position.y + 3 * f.y), r(cam.position.z + 3 * f.z)] }; };
  let last = -1, startT = 0; const marks = [];
  for (let f = 0; f <= END * FPS; f++) { const T = f / FPS, { t, hold } = clock(T); if (hold) continue; let i = SCENES.length - 1; while (SCENES[i][0] > t) i--; if (i !== last) { marks.push({ i, T }); last = i; } }
  marks.forEach((m, k) => { const T0 = m.T, T1 = (marks[k + 1]?.T ?? END) - 1 / FPS; const from = at(T0 + 1 / FPS); const actors = walkers.map(w => ({ as: w.who, pos: [+w.x.toFixed(2), 0, +w.d.toFixed(2)] })); out.push({ id: 'sc' + (m.i + 1), start: +T0.toFixed(2), end: +(T1 + 1 / FPS).toFixed(2), camera: { from, to: at(T1) }, actors }); });
  ren.render = quiet; return { fps: FPS, end: END, shots: out, holds: HOLDS.map(h => ({ t: h.t, dur: h.dur, who: h.who })) };
};
window.ready = true;
