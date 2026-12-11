// "THE LAST ONE STILL GOING": an F1 race story. Every frame is a function of time only (so any frame can be rendered alone).
import {THREE, rr, group, sprite, dotT, puffT, canvasTex, mat, add, bx, cyl, makeSky} from './common.js';
import {buildWorld} from './world.js';
import {buildCar, CARS} from './car.js';
import {L, P, nearest} from './track.js';
import {uCrowd} from './crowd.js';
import {runSim, PARTS, SIM0, SIM1, TC, SC} from './sim.js';
import {POSE, costume} from './cast.js';
import {FACE, face, drawStick, INK, TAU, clamp, lerp, span} from './stick.js';

export const FPS = 24, DURATION = 64;
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; document.body.append(out); const oc = out.getContext('2d');
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 6000);
const SKY = makeSky(false); const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromEquirectangular(SKY).texture;
scene.background = SKY; scene.environment = ENV; scene.environmentIntensity = 0.55; scene.fog = new THREE.FogExp2('#cfe3f0', 0.00065);
const hemi = new THREE.HemisphereLight('#bcd8f4', '#7a9a62', 1.2), sun = new THREE.DirectionalLight('#fff0d6', 3.0); scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 5, far: 400}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
const WORLD = buildWorld(scene);
const Hh = (s, lat, h = 0) => { const p = P(s, lat); return [p.x, h, p.z]; };
const at = (s, lat, y = 0) => { const p = P(s, lat); return [p.x, p.z, y]; };

/* ================= the final lap, simulated once ================= */
const SCHED = [
  {t: TC, i: 0, kick: {yaw: 0.08, vy: 3.2, w: [0.3, 0.2, -17]}, parts: [[0.25, PARTS.fw, [0, 3, 2]], [0.5, PARTS.wFR, [3, 2, 0]], [0.8, PARTS.rw, [0, 4, -3]], [1.0, PARTS.wRL, [-3, 1, 0]]]},
  {t: TC + 0.45, i: 1, kick: {yaw: -0.12, vy: 1.5, w: [0.5, -0.3, 8]}, parts: [[0.2, PARTS.wFL, [-2, 2, 0]], [0.4, PARTS.fw, [0, 2, 3]]]},
  {t: TC + 0.85, i: 2, kick: {yaw: 0.35, vy: 1.5, w: [0, 7, 2]}, parts: [[0.3, PARTS.rw, [2, 3, 0]]]},
  {t: TC + 1.25, i: 3, kick: {yaw: -0.05, vy: 1.0, w: [-4, 0.4, 2]}, parts: [[0.3, PARTS.wRR, [2, 3, 0]]]},
  {t: TC + 1.7, i: 4, kick: {yaw: 0.5, vy: 2.0, w: [0.4, 5, -9]}, parts: [[0.3, PARTS.fw, [0, 1, 2]]]},
];
const SIMR = runSim(20, {sched: SCHED}); const TF = SIMR.tFinish;
const lastS = SIMR.tab[SIMR.tab.length - 1]; const endPos = (i) => lastS[i];

/* ================= the cars ================= */
const CAR = CARS.map((c) => { const g = buildCar(c); g.visible = false; scene.add(g); return {spec: c, g}; });
const REX = 0, PIP = 19;
const gridS = (i) => -8 - Math.floor(i / 2) * 8 - (i % 2 ? 4 : 0), gridLat = (i) => (i % 2 ? 3.5 : -3.5);
const partSrc = (i, name) => { const p = CAR[i].g.userData.parts; return {fw: p.fw, rw: p.rw, wFL: p.whl[0], wFR: p.whl[1], wRL: p.whl[2], wRR: p.whl[3]}[name]; };
const DEB = SIMR.parts.map((pt) => { const src = partSrc(pt.owner, pt.name), def = PARTS[pt.name], w = new THREE.Group(), cl = src.clone(true); cl.position.set(src.position.x - def.c[0], src.position.y - def.c[1], src.position.z - def.c[2]); cl.rotation.set(0, 0, 0); w.add(cl); w.visible = false; scene.add(w); return {w, src, t0: pt.t0, owner: pt.owner}; });
const Vq = new THREE.Quaternion(), Vq2 = new THREE.Quaternion();
const lapD = (i, t) => { const u = Math.max(0, t - 11.6), a = 16 - 0.18 * i, vm = 85 - 0.35 * i, ta = vm / a; return u < ta ? a * u * u / 2 : a * ta * ta / 2 + vm * (u - ta); };
const lapLat = (i, t) => { const base = gridLat(i), k = clamp((t - 11.6) / 3), w = Math.sin((t - 11.6) * 0.55 + i * 1.7) * 3.2 + Math.sin((t - 11.6) * 1.3 + i * 0.9) * 1.1; return clamp(lerp(base, w, k), -5.3, 5.3); };
function placeCars(t) {
  for (const d of DEB) d.w.visible = false;
  for (let i = 0; i < 20; i++) { const c = CAR[i], g = c.g; g.visible = true; let wr = 0; const ud = g.userData;
    if (t < 11.6) { const p = P(gridS(i), gridLat(i)); g.position.set(p.x, 0, p.z); g.quaternion.setFromEuler(new THREE.Euler(0, p.hd, 0)); if (t > 8.6) g.position.y = Math.sin(t * 90 + i) * 0.004; }
    else if (t < SIM0) { const s = gridS(i) + lapD(i, t), lat = lapLat(i, t), l2 = lapLat(i, t + 0.1), p = P(s, lat), yaw = -Math.atan2(l2 - lat, lapD(i, t + 0.1) - lapD(i, t) + 0.01); g.position.set(p.x, 0, p.z); g.quaternion.setFromEuler(new THREE.Euler(0, p.hd + yaw, 0)); wr = lapD(i, t); }
    else { const f = clamp((t - SIM0) * 48, 0, SIMR.tab.length - 1.001), k = Math.floor(f), u = f - k, a = SIMR.tab[k][i], b = SIMR.tab[k + 1][i]; g.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)); Vq.set(a[3], a[4], a[5], a[6]); Vq2.set(b[3], b[4], b[5], b[6]); Vq.slerp(Vq2, u); g.quaternion.copy(Vq); wr = lerp(a[7], b[7], u); }
    ud.wheels.forEach((w, n) => { w.rotation.x = wr / ud.R[n]; });
    ud.helmet.visible = !window.NOHELM; ud.parts.fw.visible = ud.parts.rw.visible = true; ud.parts.whl.forEach((w) => { w.visible = true; });
  }
  if (t >= SIM0) { const f = clamp((t - SIM0) * 48, 0, SIMR.tab.length - 1.001), k = Math.floor(f), u = f - k;
    DEB.forEach((d, j) => { if (t < d.t0) return; const a = SIMR.deb[k][j], b = SIMR.deb[k + 1][j] ?? a; if (!a) return; d.src.visible = false; d.w.visible = true; d.w.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)); Vq.set(a[3], a[4], a[5], a[6]); Vq2.set(b[3], b[4], b[5], b[6]); Vq.slerp(Vq2, u); d.w.quaternion.copy(Vq); }); }
}
const cp = (i) => CAR[i].g.position;
const hdOf = (i) => { const n = nearest(cp(i).x, cp(i).z); return P(n.s).hd; };
const fwd = (i) => new THREE.Vector3(0, 0, 1).applyQuaternion(CAR[i].g.quaternion);

/* ================= cameras: one function per shot ================= */
const K = (px, py, pz, tx, ty, tz, fov = 45) => [px, py, pz, tx, ty, tz, fov];
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const ease = (u, k) => (k === 'lin' ? u : k === 'in' ? u * u : k === 'out' ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u));
const move = (t0, t1, a, b, e = 'io') => (t) => mix(a, b, ease(clamp((t - t0) / (t1 - t0)), e));
const carCam = (i, lp, lt, fov) => (t) => { const g = CAR[i].g; g.updateMatrixWorld(true); const a = g.localToWorld(new THREE.Vector3(...lp)), b = g.localToWorld(new THREE.Vector3(...lt)); const sh = t > 11.6 ? 0.012 : 0.003; return K(a.x + Math.sin(t * 61) * sh, a.y + Math.cos(t * 53) * sh, a.z + Math.sin(t * 47) * sh, b.x, b.y, b.z, fov); };
const chase = (i, back, up, look, fov, side = 0) => (t) => { const p = cp(i), h = hdOf(i), f = [Math.sin(h), Math.cos(h)], r = [Math.cos(h), -Math.sin(h)]; return K(p.x - f[0] * back + r[0] * side, p.y + up, p.z - f[1] * back + r[1] * side, p.x + f[0] * look, p.y + 0.8, p.z + f[1] * look, fov); };
const watch = (pos, i, fov, dy = 0.6, lead = 0) => (t) => { const p = cp(i), f = fwd(i); return K(...pos, p.x + f.x * lead, p.y + dy, p.z + f.z * lead, fov); };
const E = (i) => endPos(i);
const SH = [
  [0, 2.3, move(0, 2.3, [...Hh(-40, 14, 7), ...Hh(-40, 38, 7), 52], [...Hh(-40, 17, 17), ...Hh(-40, 38, 8), 52], 'out')],
  [2.3, 3.8, move(2.3, 3.8, [...Hh(-30, 17, 17), ...Hh(-20, 0, 3), 55], [...Hh(-98, 3, 3.4), ...Hh(-20, 1, 2.2), 56], 'out')],
  [3.8, 5.6, (t) => { const s = lerp(-92, -14, ease((t - 3.8) / 1.8, 'lin')); return K(...Hh(s, 10, 1.3), ...Hh(s + 16, -0.5, 0.7), 46); }],
  [5.6, 6.8, move(5.6, 6.8, [...Hh(-0.5, -5.6, 0.75), ...Hh(-8.5, -3.2, 0.5), 38], [...Hh(-2.8, -5.0, 0.7), ...Hh(-8.2, -3.4, 0.55), 36], 'lin')],
  [6.8, 8.2, carCam(REX, [0.55, 1.0, 1.25], [0, 0.86, 0.05], 33)],
  [8.2, 9.3, carCam(PIP, [-0.55, 1.0, 1.25], [0, 0.86, 0.05], 33)],
  [9.3, 10.0, move(9.3, 10.0, [...Hh(-90, -3.5, 1.5), ...Hh(-84, -14.5, 1.75), 34], [...Hh(-89, -4, 1.5), ...Hh(-84, -14.5, 1.75), 31], 'lin')],
  [10.0, 11.6, move(10.0, 11.6, [...Hh(-14, -3.5, 0.9), ...Hh(0, -1, 5.0), 58], [...Hh(-13, -3.5, 0.9), ...Hh(0, -1, 6.4), 58], 'lin')],
  [11.6, 13.4, watch(Hh(20, 11, 1.5), REX, 44, 0.5)],
  [13.4, 15.2, chase(3, 9, 2.3, 20, 60)],
  [15.2, 17.2, (t) => { const p = cp(2), h = hdOf(2); return K(p.x - Math.sin(h) * 22, 38, p.z - Math.cos(h) * 22, p.x + Math.sin(h) * 20, 0, p.z + Math.cos(h) * 20, 48); }],
  [17.2, 19.0, carCam(REX, [0, 1.25, -1.0], [0, 0.7, 12], 58)],
  [19.0, 21.0, chase(0, 14, 5, 25, 52)],
  [21.0, 22.8, move(21.0, 22.8, [...Hh(-2, -7, 2.0), ...Hh(-12, -14.6, 2.1), 36], [...Hh(-4, -7, 2.0), ...Hh(-12, -14.6, 2.15), 30], 'lin')],
  [22.8, 26.0, chase(2, 9, 2.4, 20, 58)],
  [26.0, 28.6, (t) => { const p = cp(8), h = hdOf(8); return K(p.x - Math.sin(h) * 30, 55, p.z - Math.cos(h) * 30, p.x + Math.sin(h) * 40, 0, p.z + Math.cos(h) * 40, 46); }],
  [28.6, 30.8, carCam(PIP, [0.6, 1.0, 1.5], [0, 0.86, 0.05], 34)],
  [30.8, 32.2, chase(PIP, -9, 1.6, -10, 52, 3)],
  [32.2, 34.0, carCam(REX, [0, 1.25, -1.0], [0, 0.7, 12], 58)],
  [34.0, 36.2, watch(Hh(SC - 14, -14, 3.4), REX, 36, 1.2)],
  [36.2, 38.0, move(36.2, 38.0, [...Hh(SC - 60, -26, 12), ...Hh(SC - 5, 12, 1.5), 44], [...Hh(SC - 55, -27, 12), ...Hh(SC + 5, 12, 1.5), 42], "lin")],
  [38.0, 39.5, move(38.0, 39.5, [...Hh(SC - 150, 6, 20), ...Hh(SC - 30, 4, 0.5), 40], [...Hh(SC - 140, 7, 18), ...Hh(SC - 25, 4, 0.5), 38], 'lin')],
  [39.5, 41.5, (t) => { const a = cp(0), b = cp(1), m = [(a.x + b.x) / 2, (a.z + b.z) / 2], n = nearest(m[0], m[1], SC + 90); return K(...Hh(n.s - 20, n.lat - 24, 4.5), m[0], 0.8, m[1], 46); }],
  [41.5, 43.0, move(41.5, 43.0, [...Hh(SC + 10, 33, 7.5), ...Hh(SC + 10, 41, 6.4), 40], [...Hh(SC + 14, 33, 7.5), ...Hh(SC + 14, 41, 6.4), 36], 'lin')],
  [43.0, 44.6, watch(Hh(SC - 18, -7, 1.3), PIP, 24, 0.6)],
  [44.6, 46.2, carCam(PIP, [0.6, 1.0, 1.5], [0, 0.86, 0.05], 34)],
  [46.2, 48.4, watch(Hh(SC - 6, -13, 1.1), PIP, 38, 0.7)],
  [48.4, 51.0, chase(PIP, 6.5, 1.9, 14, 56)],
  [51.0, 53.2, chase(PIP, 11, 3.2, 22, 56, 3)],
  [53.2, 55.0, watch(Hh(L - 160, -9.5, 1.4), PIP, 34, 0.6)],
  [55.0, 57.3, (t) => { const p = cp(PIP); return K(...Hh(24, -2.0, 1.1), p.x, 0.8, p.z, 38); }],
  [57.3, 58.6, carCam(PIP, [0.6, 1.0, 1.5], [0, 0.86, 0.05], 34)],
  [58.6, 60.2, move(58.6, 60.2, [...Hh(-20, 12, 6), ...Hh(-20, 36, 6), 52], [...Hh(-18, 13, 7.5), ...Hh(-18, 36, 7.5), 48], 'lin')],
  [60.2, 62.0, move(60.2, 62.0, [...Hh(-14, -6, 1.6), ...Hh(-4, -14.5, 1.9), 38], [...Hh(-12, -7, 1.7), ...Hh(-4, -14.5, 2.0), 34], 'lin')],
  [62.0, 64.1, move(62.0, 64.1, [...Hh(-40, 12, 8), ...Hh(-40, 36, 6), 52], [...Hh(-62, 70, 90), ...Hh(-40, 40, 0), 42], 'io')],
];
const camAt = (t) => { const s = SH.find((q) => t >= q[0] && t < q[1]) ?? SH[SH.length - 1]; return s[2](t); };
window.SHOTS = SH.map((s) => s[0]);

/* ================= people ================= */
const FA = {neutral: FACE.neutral, flat: FACE.flat, calm: FACE.calm, smug: FACE.smug, shock: FACE.shock, angry: FACE.angry, shout: FACE.shout, scared: FACE.scared, sad: FACE.sad, proud: FACE.proud, laugh: FACE.laugh, cry: FACE.cry, wink: FACE.wink, grit: face('angry', {eye: 'half', mouth: 'flat', brow: 0.8})};
const talk = (name, a, b) => (t) => face(name, {talk: t >= a && t < b ? 0.45 + 0.45 * Math.sin(t * 17) : 0});
const PPL = []; const seg = (id, t0, t1, a, o = {}) => PPL.push({id, t0, t1, a, ...o});
[1, 2, 3, 4, 5, 6, 7, 8, 9, 18].forEach((ci, k) => { const s = gridS(ci) - 4.6, lat = gridLat(ci) + (ci % 2 ? 2.6 : -2.6); seg('CR' + ci, 0, 11.6, at(s, lat), {pose: k % 3 === 0 ? 'clap' : 'idle', face: k % 2 ? 'calm' : 'neutral', spec: CARS[ci], sc: 1.28}); });
for (const [k, s, lat] of [[1, 6, 9.8], [2, 2, -9.6], [3, -22, 9.8], [4, -50, -9.6]]) seg('PH' + k, 0, 11.6, at(s, lat), {pose: 'cam', face: 'neutral'});
seg('GP', 0, 8.8, at(-84, -14.6), {pose: 'idle', face: 'calm'}); seg('GP', 8.8, 11.6, at(-84, -14.6), {pose: 'thumbs', face: 'proud'}); seg('GP', 11.6, 20.9, at(-12, -14.6), {pose: 'up', face: 'laugh'}); seg('GP', 20.9, 23.5, at(-12, -14.6), {pose: 'board', face: 'calm', sign: 'LAST LAP'});
seg('REX', 6.6, 8.2, [0, 0, 0], {onCar: [REX, 0, 0.34, 0.0], pose: 'drive', face: 'smug', sc: 0.46}); seg('REX', 10.0, 11.6, [0, 0, 0], {onCar: [REX, 0, 0.34, 0.0], pose: 'drive', face: 'grit', sc: 0.46});
seg('PIP', 8.0, 9.3, [0, 0, 0], {onCar: [PIP, 0, 0.34, 0.0], pose: 'drive', face: (t) => (t < 8.8 ? 'scared' : 'calm'), sc: 0.44});
seg('PIP', 28.6, 30.8, [0, 0, 0], {onCar: [PIP, 0, 0.34, 0.0], pose: 'drive', face: 'calm', sc: 0.44}); seg('PIP', 44.6, 46.2, [0, 0, 0], {onCar: [PIP, 0, 0.34, 0.0], pose: 'drive', face: (t) => (t < 45.4 ? 'scared' : 'grit'), sc: 0.44}); seg('PIP', 57.3, 58.6, [0, 0, 0], {onCar: [PIP, 0, 0.34, 0.0], pose: 'drive', face: 'cry', sc: 0.44});
const BOOTH = at(-40, 24.6, 19.35);
seg('C1', 19, 21, [BOOTH[0], BOOTH[1] - 1.6, BOOTH[2]], {pose: 'comm', face: talk('shout', 19.2, 20.4), sc: 1.0, tower: 1}); seg('C2', 19, 21, [BOOTH[0], BOOTH[1] + 1.6, BOOTH[2]], {pose: 'comm', face: talk('shout', 19.9, 20.9), sc: 1.0, tower: 1});
const wreck = (i, d = 3) => { const e = endPos(i); return [e[0] + d, e[2] + d]; };
const POST = (k) => at(SC + k * 22, 28, 0);
for (let k = 0; k < 6; k++) { const w = wreck(k < 3 ? 0 : 1 + (k % 3), 4 + k), p = POST(k - 2); seg('MA' + k, 36.4, 38.6 + k * 0.1, [p[0], p[1], w[0], w[1]], {pose: 'run', ext: true, face: 'shock', sc: 1.3}); seg('MA' + k, 38.6 + k * 0.1, 50, [w[0], w[1]], {pose: 'walk', ext: true, face: 'neutral', sc: 1.3}); }
for (let k = 0; k < 4; k++) { const p = at(SC - 55 + k * 22, 12.5, 0); seg('MB' + k, 36.0, 52, [p[0], p[1]], {pose: 'flagY', face: 'neutral', sc: 1.3}); }
[[0, 40.2, 'shrug'], [1, 40.6, 'thumbs'], [2, 41.0, 'wave'], [3, 41.3, 'head'], [4, 41.5, 'shrug']].forEach(([i, t0, pose], k) => { const e = endPos(i); seg('DR' + i, t0, 50, [e[0] + 2.6 + k * 0.2, e[2] + 2.0], {pose, face: pose === 'thumbs' ? 'proud' : 'shock', spec: CARS[i], sc: 1.28}); });
for (let i = 6; i < 11; i++) { const e = endPos(i); seg('DR' + i, 41 + (i - 6) * 0.6, 52, [e[0] + 2.4, e[2] + 1.0], {pose: i % 2 ? 'head' : 'shock', face: 'shock', spec: CARS[i], sc: 1.28}); }
seg('MA9', 50, 64.2, at(0, -9.8, 0.0), {pose: 'flagC', face: 'laugh', sc: 1.3});
for (let k = 0; k < 8; k++) seg('CR' + (10 + k), 56.5, 64.2, at(-6 + k * 3, -14.2), {pose: k % 2 ? 'jump' : 'up', face: 'laugh', spec: CARS[k], sc: 1.28});
seg('GP', 58.6, 64.2, at(-4, -14.6), {pose: 'jump', face: 'cry', sc: 1.3}); seg('REX', 59.8, 64.2, at(-9.5, -15.4), {pose: 'clap', face: 'proud', sc: 1.28});
const CW = 2.4, CHT = 2.4, FOOT = 0.12, PPU = 150, NPOOL = 44; const SUNC = new THREE.Color('#fff4e2');
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,20,10,.55)'); g.addColorStop(0.6, 'rgba(10,20,10,.3)'); g.addColorStop(1, 'rgba(10,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const pool = []; for (let i = 0; i < NPOOL; i++) { const cv = document.createElement('canvas'); cv.width = CW * PPU; cv.height = CHT * PPU; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.35, toneMapped: false, fog: false}), root = group(0, 0, 0, scene), card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CHT), m); card.position.y = CHT / 2 - FOOT; root.add(card); card.castShadow = true;
  card.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; scene.add(blob); root.visible = blob.visible = false; pool.push({cv, g, tx, m, root, card, blob}); }
function actors(t) {
  for (const p of pool) p.root.visible = p.blob.visible = false; let slot = 0, i = 0;
  for (const s of PPL) { i++; if (!(t >= s.t0 && t < s.t1) || slot >= NPOOL) continue;
    const u = (t - s.t0) / (s.t1 - s.t0), a = s.a, walking = a.length > 3; let x = walking ? lerp(a[0], a[2], u) : a[0], z = walking ? lerp(a[1], a[3], u) : a[1], y = !walking && a.length === 3 ? a[2] : 0;
    if (s.onCar) { const [ci, lx, ly, lz] = s.onCar, v = CAR[ci].g.localToWorld(new THREE.Vector3(lx, ly, lz)); x = v.x; y = v.y; z = v.z; CAR[ci].g.userData.helmet.visible = false; }
    const mv = walking ? Math.atan2(a[2] - a[0], a[3] - a[1]) : null;
    const sc = s.sc ?? 1.3, p = pool[slot++], id = s.id, fa0 = typeof s.face === 'function' ? s.face(t) : s.face, fa = typeof fa0 === 'string' ? FA[fa0] ?? FA.neutral : fa0;
    const el = Math.atan2(camera.position.y - y, Math.hypot(camera.position.x - x, camera.position.z - z)), yaw = Math.atan2(camera.position.x - x, camera.position.z - z);
    p.root.visible = true; p.root.quaternion.setFromEuler(new THREE.Euler(-el * 0.8, yaw, 0, 'YXZ')); p.root.position.set(x, y, z); p.root.scale.setScalar(sc); p.m.color.copy(SUNC);
    let vy = 0; if (mv !== null) { let d = yaw - mv; d = Math.atan2(Math.sin(d), Math.cos(d)); vy = clamp(-d * 0.95, -0.9, 0.9); if (Math.abs(d) > 1.95) vy = 0; }
    const g = p.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.cv.width, p.cv.height); g.translate(p.cv.width / 2, p.cv.height - FOOT * PPU); g.scale(PPU, -PPU); g.lineJoin = g.lineCap = 'round';
    drawStick(g, costume(id, s.spec), POSE[s.pose]({t, i, ph: t * 5.2 + i * 1.3, v: {yaw: vy}, f: fa, o: s})); p.tx.needsUpdate = true; p.blob.visible = y < 0.5 && !s.onCar; p.blob.position.set(x, y + 0.05, z); p.blob.scale.setScalar(sc);
  }
}

/* ================= effects ================= */
const EV = []; const ev = (t, type, x, y, z, s = 1, c = '#ffffff') => EV.push({t, type, x, y, z, s, c});
const poolS = [...Array(900)].map(() => sprite(dotT, '#ffffff', scene)), puffs = [...Array(260)].map(() => sprite(puffT, '#ffffff', scene));
for (const s of [...poolS, ...puffs]) { s.visible = false; s.renderOrder = 4; }
for (let t = 0.2; t < 11.5; t += 0.35) { const k = Math.floor(t * 3), cols = ['#ff4a4a', '#4aa0ff', '#ffd23a', '#7aff7a']; const p = P(-100 + (k * 37 % 200), 31 + (k % 3) * 6); ev(t, 'flare', p.x + (rr(k, 1) - 0.5) * 4, 14 + (k % 4) * 0.4, p.z + (rr(k, 2) - 0.5) * 6, 0.9, cols[k % 4]); }
for (let t = 57.3; t < 64; t += 0.045) { const k = Math.floor(t * 20), p = P(-90 + rr(k, 4) * 160, 20 + rr(k, 5) * 12), CF = ['#f2d02a', '#e0508c', '#4be06a', '#ff7a2a', '#6ad4ff', '#ffffff']; ev(t, 'conf', p.cx, 16 + rr(k, 6) * 8, p.cz, 1.4, CF[k % 6]); }
{ const bodyTrail = (i, tA, tB, step) => { for (let t = tA; t < tB; t += step) { const f = Math.round((t - SIM0) * 48); const a = SIMR.tab[f]?.[i], b = SIMR.tab[f + 1]?.[i]; if (!a || !b) continue; const sp = Math.hypot(b[0] - a[0], b[2] - a[2]) * 48; if (sp < 4) continue; const n = nearest(a[0], a[2]); const off = Math.abs(n.lat) > 8.3;
      ev(t, off ? 'puff' : 'smoke', a[0], 0.3 + a[1] * 0.3, a[2], off ? 1.2 : 0.7, off ? '#c9b48a' : '#e8e8e8'); if (a[1] < 1.2) ev(t, 'spark', a[0], 0.2, a[2], 1, '#ffd070'); } };
  [0, 1, 2, 3, 4].forEach((i) => bodyTrail(i, TC + 0.1 * i, TC + 7, 0.07));
  for (let i = 6; i < 19; i++) { const t0 = TC + 0.7 + 0.05 * (i - 6); for (let t = t0; t < t0 + 2.6; t += 0.07) { const f = Math.round((t - SIM0) * 48), a = SIMR.tab[f]?.[i]; if (a) ev(t, 'smoke', a[0], 0.3, a[2], 0.9, '#f2f2f2'); } }
  for (let t = TC + 1; t < TC + 14; t += 0.2) { const e = endPos(0); ev(t, 'smoke', e[0] + (rr(t * 9, 1) - 0.5) * 2, 0.6, e[2] + (rr(t * 9, 2) - 0.5) * 2, 1.1, '#d8d8d8'); const e1 = endPos(2); ev(t + 0.05, 'smoke', e1[0], 0.6, e1[2], 0.8, '#cfcfcf'); }
}
function fx(t) {
  let ns = 0, np = 0; for (const s of poolS) s.visible = false; for (const s of puffs) s.visible = false;
  const sp = (x, y, z, size, col, op) => { if (ns >= poolS.length) return; const s = poolS[ns++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = op; };
  const pf = (x, y, z, size, col, op) => { if (np >= puffs.length) return; const s = puffs[np++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = op; };
  EV.forEach((e, n) => { const age = t - e.t; if (age < 0 || age > 3.2) return;
    if (e.type === 'puff') { if (age > 2.2) return; const k = age / 2.2; pf(e.x, e.y + age * 0.9, e.z, (1 + age * 2.2) * e.s, e.c, 0.5 * (1 - k) * (1 - k)); }
    else if (e.type === 'smoke') { if (age > 2.6) return; const k = age / 2.6; pf(e.x + age * 0.3, e.y + age * 1.2, e.z, (0.8 + age * 1.5) * e.s, e.c, 0.55 * (1 - k)); }
    else if (e.type === 'flare') { const k = age / 3.2; pf(e.x, e.y + age * 2.4, e.z, (2.5 + age * 4) * e.s, e.c, 0.55 * (1 - k)); }
    else if (e.type === 'spark') { if (age > 0.5) return; const k = age / 0.5; for (let d = 0; d < 4; d++) { const a = rr(n, d) * TAU, v = 3 + rr(n, d + 9) * 6; sp(e.x + Math.cos(a) * v * age, e.y + (3 + rr(n, d + 20) * 4) * age - 9 * age * age, e.z + Math.sin(a) * v * age, 0.16, e.c, 1 - k); } }
    else if (e.type === 'conf') { const k = age / 3.2; for (let d = 0; d < 3; d++) { const a = rr(n, d + 3) * TAU, v = 1 + rr(n, d + 30) * 3, y = e.y + (2 + rr(n, d + 40) * 2) * age - 3.0 * age * age; if (y < 0.05) continue; sp(e.x + Math.cos(a) * v * age + Math.sin(age * 6 + d) * 0.3, y, e.z + Math.sin(a) * v * age, 0.3, e.c, 1 - k * k); } } });
}

/* ================= the frame ================= */
const tower = group(0, 0, 0, scene);
{ const base = P(-40, 24.6), g = group(base.x, 0, base.z, tower); g.rotation.y = base.hd; const steel = mat('#8a8f98', 0.5, 0.6);
  for (const [x, z] of [[-3.8, -3], [3.8, -3], [-3.8, 3], [3.8, 3]]) bx(0.3, 19.2, 0.3, steel, x, 9.6, z, g); bx(10, 0.3, 8, mat('#6a6f78', 0.6), 0, 19.2, 0, g);
  bx(9.5, 3.4, 0.2, mat('#1f2f4a', 0.7), 0, 20.9, -3.0, g); bx(0.2, 3.4, 5.8, mat('#1f2f4a', 0.7), -4.7, 20.9, 0, g); bx(0.2, 3.4, 5.8, mat('#1f2f4a', 0.7), 4.7, 20.9, 0, g); bx(10.2, 0.3, 6.6, mat('#e8ecf4', 0.5), 0, 22.7, 0, g);
  bx(9, 0.9, 1.0, mat('#2a2d36', 0.5), 0, 19.9, 1.6, g); bx(10.0, 0.5, 0.1, mat('#d8262c', 0.5), 0, 23.1, 3.2, g, false); }
const crowdMode = (t) => ({main: t < 34.4 ? 0 : t < 36 ? 1 : t < 48 ? 2 : t < 52 ? 3 : 0, corner: t < 34.2 ? 0 : t < 48 ? 1 : t < 52 ? 2 : 0});
function light(f) { sun.target.position.set(f.x, 0, f.z); sun.position.set(f.x - 40, 70, f.z + 30); sun.target.updateMatrixWorld(); }
function view(t) {
  uCrowd.time.value = t; const only = window.ONLY; WORLD.root.visible = !only; WORLD.blimp.visible = !only; tower.visible = !only; scene.background = only ? new THREE.Color('#a9bccd') : SKY;
  const cm = crowdMode(t); WORLD.crowds.forEach((c) => { c.material.uniforms.uMode.value = c.name.startsWith('corner') ? cm.corner : cm.main; }); WORLD.blimp.position.set(240 - t * 3, 150, -520 + t * 2);
  WORLD.lights.forEach((ls, j) => ls.forEach((b) => { const on = t >= 9.2 + j * 0.4 && t < 11.6; b.material.emissiveIntensity = on ? 1.6 : 0; b.material.color.set(on ? '#ff2020' : '#3a0808'); }));
  if (only && only.startsWith('car')) { CAR.forEach((c) => { c.g.visible = false; }); const c = CAR[Number(only.slice(3))]; c.g.visible = true; c.g.position.set(0, 0, 0); c.g.quaternion.identity(); DEB.forEach((d) => { d.w.visible = false; }); }
  else if (only === 'cars') { CAR.forEach((c, i) => { c.g.visible = true; c.g.position.set((i % 5) * 4 - 8, 0, Math.floor(i / 5) * 8 - 12); c.g.quaternion.setFromEuler(new THREE.Euler(0, 0.5, 0)); }); DEB.forEach((d) => { d.w.visible = false; }); }
  else placeCars(t);
  const k = window.CAMO ?? camAt(t); camera.position.set(k[0], k[1], k[2]); camera.fov = k[6]; camera.updateProjectionMatrix(); camera.lookAt(k[3], k[4], k[5]);
  light({x: k[3], z: k[5]}); actors(only ? -1 : t); fx(t); renderer.render(scene, camera);
}
import WARP from './warp.json';
const warp = (v) => { for (const [v0, v1, s0, k] of WARP.rows) if (v < v1) return s0 + (Math.max(v, v0) - v0) * k; const r = WARP.rows[WARP.rows.length - 1]; return r[2] + (v - r[0]) * r[3]; };
const BLUR = [[12.0, 22.0, 6, 0.03], [22.8, 34.0, 6, 0.03], [34.0, 41.5, 6, 0.03], [48.4, 57.3, 6, 0.03]];
function frame(t) {
  const bl = !window.NOBLUR && !window.CAMO && BLUR.find(([a, b]) => t >= a && t < b);
  if (bl) { const [, , n, sh] = bl, tmp = document.createElement('canvas'); tmp.width = out.width; tmp.height = out.height; const tc = tmp.getContext('2d'); const s0 = (SH.find((q) => t >= q[0] && t < q[1]) ?? [0])[0]; for (let j = 0; j < n; j++) { view(Math.max(s0, t - sh * j / (n - 1))); tc.globalAlpha = 1 / (j + 1); tc.drawImage(renderer.domElement, 0, 0); } oc.globalAlpha = 1; oc.drawImage(tmp, 0, 0); }
  else { view(t); oc.globalAlpha = 1; oc.drawImage(renderer.domElement, 0, 0); }
  const w = out.width, h = out.height, v = oc.createRadialGradient(w / 2, h * 0.5, h * 0.32, w / 2, h * 0.5, h * 0.74); v.addColorStop(0, 'rgba(10,20,30,0)'); v.addColorStop(1, 'rgba(10,20,30,.2)'); oc.fillStyle = v; oc.fillRect(0, 0, w, h);
  const fa = 0; if (fa > 0) { oc.fillStyle = `rgba(255,255,255,${fa})`; oc.fillRect(0, 0, w, h); }
  if (t < 0.5) { oc.fillStyle = `rgba(0,0,0,${1 - t / 0.5})`; oc.fillRect(0, 0, w, h); }
  if (t > 62.6) { const a = clamp((t - 62.6) / 0.6), pw = w * 0.42, ph = h * 0.05, px = w * 0.2, py = h * 0.07; oc.globalAlpha = a; oc.fillStyle = '#e02a2a'; oc.beginPath(); oc.roundRect(px, py, pw, ph, ph / 2); oc.fill(); oc.fillStyle = '#fff'; oc.font = `bold ${ph * 0.46}px sans-serif`; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText('Subscribe for more', px + pw / 2, py + ph / 2); oc.globalAlpha = 1; }
  return out.toDataURL('image/jpeg', 0.92);
}
window.frame = (v) => frame(warp(v)); window.FPS = FPS; window.TOTAL = Math.round(WARP.duration * FPS); window.WORLD = WORLD; window.P = P; window.nearest = nearest; window.L = L; window.THREE = THREE; window.CAR = CAR; window.SIMR = SIMR; window.endPos = endPos; window.TF = TF;
window.done = true; console.log('LOG tFinish', TF.toFixed(2), 'tm', JSON.stringify(SIMR.tm));
window.DBG = () => CAR.slice(0, 5).map((c) => [c.g.position.x, c.g.position.y, c.g.position.z, c.g.visible]);
