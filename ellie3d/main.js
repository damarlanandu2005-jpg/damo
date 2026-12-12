// Ellie and her shadow. Everything depends only on the time, so any machine can draw any frame.
import {THREE, scene, SKY, MOOD, wind, hemi, sun, ground, tintGrass, leavesUpdate} from './world.js';
import {group, mat, add} from './kit.js';
import {elephant, monkey} from './animals.js';
import {FPS, DURATION, SCREAM, MONKEY} from './script.js';
const W = 1080, H = 1920, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, span = (t, a, b) => clamp((t - a) / (b - a));
const bump = (t, a, b, f = 0.4) => span(t, a, a + f) * (1 - span(t, b - f, b));
const mixA = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return Array.isArray(K[i][1]) ? mixA(K[i - 1][1], K[i][1], u) : lerp(K[i - 1][1], K[i][1], u); } return K[K.length - 1][1]; };
const inR = (t, R) => R.some(([a, b]) => t >= a && t < b);
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, stencil: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
const pm = new THREE.PMREMGenerator(renderer);
const ENV = Object.fromEntries(Object.entries(SKY).map(([k, t]) => [k, pm.fromEquirectangular(t).texture]));
sun.shadow.mapSize.set(3072, 3072); Object.assign(sun.shadow.camera, {left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60}); sun.shadow.bias = -0.0005; sun.shadow.radius = 2;
const ellie = elephant(), mon = monkey(), leaf = add(new THREE.SphereGeometry(0.14, 10, 6), mat('#7cb83c', 0.8), 0, 4, 3, scene); leaf.scale.set(1, 0.08, 0.55);
scene.add(ellie, mon);
// her shadow: a flattened copy that takes the same pose, so it always mirrors her. Each pixel is drawn once (stencil), so overlaps do not darken.
const shade = elephant(), shadeRoot = new THREE.Group(); shadeRoot.add(shade); shadeRoot.matrixAutoUpdate = false; scene.add(shadeRoot);
const shadeM = new THREE.MeshBasicMaterial({color: '#140a1c', transparent: true, opacity: 0.6, depthWrite: false, fog: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
shade.traverse((o) => { if (o.isMesh) { o.material = shadeM; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 5; } });
ellie.traverse((o) => { if (o.isMesh) o.castShadow = false; });
const TREE = [-0.35, -1.05], EVE = 9.13;

/* ================= Ellie ================= */
const FL = -PI / 2, FR = PI / 2;
const trumpet = (t) => inR(t, SCREAM) ? 1 : 0;
function elle(t) {
  const br = Math.sin(t * 2.1) * 0.5 + 0.5, idle = {trunk: 0.1 + br * 0.04, ear: 0.18 + Math.sin(t * 1.3) * 0.08, lid: 0 + (Math.sin(t * 0.9) > 0.985 ? 1 : 0)};
  if (t < 3.5) { const x = lerp(6.4, 3.5, t / 3.5), ph = (6.4 - x) / 2.0; return {x, z: 1.6, f: FL, o: {...idle, walk: ph, amp: 0.55, trunk: 0.12 + 0.06 * Math.sin(ph * 6.28), ear: 0.3 + 0.2 * Math.sin(ph * 6.28), brow: 0.2}}; }
  if (t < 5.9) {                                                // big and strong
    const f = key(t, [[3.5, FL], [4.4, 0.15]]), proud = bump(t, 3.9, 5.5, 0.6), rear = bump(t, 4.4, 5.3, 0.4);
    return {x: 3.5, z: 1.6, f, o: {...idle, trunk: lerp(0.12, 1, proud), ear: lerp(0.2, 1, proud), brow: 0, smile: proud, lid: 0.15 * proud, lean: -0.1 * rear, headPitch: -0.25 * proud, hop: 0.05 * Math.sin(Math.max(0, t - 4.8) * 9) * rear, walk: 0.0, amp: 0, mouthOpen: 0.25 * proud}};
  }
  if (t < EVE) {                                                // the leaf
    const noticed = span(t, 6.3, 6.9), jump = bump(t, 6.95, 7.6, 0.2), after = span(t, 7.6, 8.1), z = lerp(1.6, 0.95, ease(span(t, 6.95, 7.4)));
    const look = [0.3, -0.9 * (1 - span(t, 7.0, 7.4)) + 0.2];
    return {x: 3.5, z, f: 0.05, o: {...idle, lid: 0.05 + after * 0.35, brow: 0.6 * noticed + 0.3 * after, ear: lerp(0.2, 1, Math.max(noticed * 0.5, jump)) * (1 - after * 0.7) + 0.1, trunk: lerp(0.12, 0.85, jump) + 0.1 * noticed * (1 - after), curl: 0.9 * jump, hop: 0.4 * Math.sin(PI * span(t, 6.95, 7.65)), legsUp: Math.sin(PI * span(t, 6.95, 7.65)), mouthOpen: 0.6 * jump, headPitch: 0.35 * after, look, headYaw: 0.4 * Math.sin(Math.max(0, t - 8.1) * 5) * (1 - span(t, 8.1, 8.9)) * after}};
  }
  if (t < 12.6) { const x = lerp(9.4, 5.1, span(t, EVE, 12.6)), ph = (9.4 - x) / 2.0; const glance = ease(span(t, 11.9, 12.5)); return {x, z: 1.7, f: FL, o: {...idle, walk: ph, amp: 0.6, ear: 0.3 + 0.15 * Math.sin(ph * 6.28), headYaw: 1.1 * glance, lid: 0, brow: 0.5 * glance, look: [1 * glance, 0]}}; }
  if (t < 14.86) {                                              // she turns and sees it
    const f = key(t, [[12.6, FL], [13.8, 1.0]]), shock = ease(span(t, 14.2, 14.5)), shake = Math.sin(t * 38) * 0.015 * ease(span(t, 13.6, 14.3));
    return {x: 5.1, z: 1.7, f, o: {...idle, headYaw: 1.1 * (1 - ease(span(t, 12.6, 13.6))), brow: 0.8, ear: 0.5 + 0.5 * shock, trunk: 0.15 + 0.5 * shock, curl: 0.5 * shock, hop: shock > 0.3 && t < 14.7 ? 0.2 * Math.sin(PI * span(t, 14.3, 14.7)) : 0, legsUp: 0.3 * Math.sin(PI * span(t, 14.3, 14.7)), mouthOpen: 0.1 * shock, lean: shake * 3, lid: 0, look: [0.3, 0]}};
  }
  if (t < 17.07) {                                              // she shouts; at the end she spins round
    const spin = ease(span(t, 16.5, 17.07)), f = lerp(1.0, FL, spin);
    const m = inR(t, SCREAM) ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9)) : 0.2;
    return {x: 5.1, z: 1.7, f, o: {...idle, brow: 1, ear: 1, trunk: 0.9, curl: -0.2, lean: -0.14, mouthOpen: m, lid: 0, bounce: 1, hop: 0.06 * Math.abs(Math.sin(t * 10)), legsUp: 0.2 * Math.abs(Math.sin(t * 10)), headPitch: -0.2}};
  }
  if (t < 21.5) {                                               // she runs
    const u = span(t, 17.07, 21.5), e = u < 0.7 ? 0.9 * (u / 0.7) * (u / 0.7) * (0.6 + 0.4 * u / 0.7) : lerp(0.9 * 1, 1, ease((u - 0.7) / 0.3)), x = lerp(5.1, -2.7, ease(Math.min(1, u * 1.04)) * 0.5 + u * 0.5), ph = (5.1 - x) / 1.7, spd = 1 - ease(span(t, 20.2, 21.5));
    return {x, z: 1.7, f: FL, o: {walk: ph, amp: 1.2 * (0.25 + 0.75 * spd), trunk: 0.55 + 0.2 * Math.sin(ph * 12.56), curl: 0.3, ear: 0.7 + 0.3 * Math.sin(ph * 12.56), brow: 0.9, lid: 0, mouthOpen: 0.5 * spd + 0.15, bounce: 1, headPitch: -0.1, hop: Math.abs(Math.sin(ph * 6.28)) * 0.06 * spd, lean: -0.05, tailSwing: 0.6, look: [1, 0.2]}};
  }
  if (t < 24.34) {                                              // panting, looking at the monkey
    const pant = Math.sin(t * 9) * 0.5 + 0.5, f = key(t, [[21.5, FL], [22.2, -0.9]]);
    return {x: -2.7, z: 1.7, f, o: {...idle, brow: 0.6, ear: 0.55 + 0.1 * pant, trunk: 0.06, mouthOpen: 0.3 * pant, lean: 0.03 * pant, bounce: 0, headYaw: 0.5 * ease(span(t, 21.6, 22.3)) - 0.6 * ease(span(t, 23.2, 24.0)), lid: 0.1, look: [1, 0], hop: 0.012 * pant}};
  }
  if (t < 28.08) {                                              // she turns round and finds her shadow
    const f = key(t, [[24.34, -0.9], [25.7, 1.0]]), seen = ease(span(t, 25.7, 26.3)), wave = Math.sin(Math.max(0, t - 26.6) * 4.4) * ease(span(t, 26.5, 27.0));
    return {x: -2.7, z: 1.7, f, o: {...idle, brow: 0.7 * (1 - seen * 1.4), ear: 0.7 - 0.4 * seen, trunk: 0.1 + 0.7 * ease(span(t, 26.5, 27.0)), curl: 0.2 * wave, trunkSide: wave * 0.9, mouthOpen: 0.3 * seen * (t > 27.4 ? 1 : 0), lid: 0, headPitch: 0.1 * seen, look: [1, -0.5], walk: 0, amp: 0}};
  }
  if (t < 34.37) {                                              // listening, then smiling
    const sm = ease(span(t, 32.5, 33.4)), f = key(t, [[28.08, 1.0], [30, 0.6], [33.3, 0.15], [34.37, FL]]);
    return {x: -2.7, z: 1.7, f, o: {...idle, brow: lerp(0.15, 0, sm), smile: sm, ear: lerp(0.3, 0.75, sm), trunk: 0.1 + 0.15 * sm, lid: 0.25 * (1 - sm) + 0.2 * sm, mouthOpen: 0.15 * sm, headPitch: -0.12 * sm, look: [0.2, 0]}};
  }
  const x = lerp(-2.7, -11.2, ease(span(t, 34.37, 41.8)) * 0.35 + span(t, 34.37, 41.8) * 0.65), ph = (-2.7 - x) / 2.0;
  return {x, z: 1.7, f: FL + 0.0, o: {...idle, walk: ph, amp: 0.55, trunk: 0.85 + 0.05 * Math.sin(ph * 6.28), ear: 0.55 + 0.15 * Math.sin(ph * 6.28), headPitch: -0.2, lean: -0.05, lid: 0.2, mouthOpen: 0, smile: 1, brow: 0, tailSwing: 0.2, look: [0.5, 0.2]}};
}

/* ================= the monkey ================= */
function monk(t) {
  if (t < 18.3) return null;
  const climb = span(t, 18.5, 20.25);
  if (t < 20.4) {                                               // slides down the trunk, arms up
    const y = lerp(2.7, 0.0, ease(climb)), ph = climb * 5;
    return {x: TREE[0] + 0.5, y, z: TREE[1] + 0.05, f: FL, o: {armA: [-2.75 + 0.35 * Math.sin(ph * 6.28), 0.1], armB: [-2.75 - 0.35 * Math.sin(ph * 6.28), -0.1], legA: -0.6, legB: -0.45, lean: 0.0, tailCurl: 1, mouthOpen: 0.5 * bump(t, 19.2, 20, 0.2), lid: 0}};
  }
  const lau = Math.sin(t * 26) * 0.5 + 0.5;
  if (t < 20.95) return {x: lerp(TREE[0] + 0.55, -0.3, span(t, 20.4, 20.95)), y: 0, z: lerp(TREE[1] + 0.1, -0.2, span(t, 20.4, 20.95)), f: lerp(FL, 0, span(t, 20.4, 20.8)), o: {armA: [0, 0.3], armB: [0, -0.3], mouthOpen: 0.5 + 0.5 * lau, lid: 0.8, bounce: 0.04 * lau, lean: -0.15, headPitch: -0.25, tailCurl: 1.4, walk: t * 1.2, amp: 0.2}};
  const talking = inR(t, MONKEY), tk = talking ? 0.2 + 0.8 * Math.abs(Math.sin(t * 13)) : 0;
  if (t < 24.34) { const wk = span(t, 20.95, 21.9), x = lerp(-0.3, -1.15, ease(wk)), z = lerp(-0.2, 0.85, ease(wk)); const point = ease(span(t, 22.0, 22.4)) * (1 - ease(span(t, 23.5, 24.0)));
    return {x, y: 0, z, f: key(t, [[20.95, 0], [22, -0.35]]), o: {walk: wk < 1 ? t * 1.6 : 0, amp: wk < 1 ? 0.7 : 0, armA: [0, 0.3 + point * 1.25], armB: [0.1 * (1 - point), -0.25], mouthOpen: tk, lid: 0, headYaw: 0.3 * point, tailCurl: 1.3, lean: 0.03, look: [0.5, 0.2]}}; }
  if (t < 33.25) { const talk2 = tk, emph = bump(t, 29.2, 30.4, 0.3), open = bump(t, 28.4, 31.7, 0.4);
    return {x: -1.15, y: 0, z: 0.85, f: -0.4, o: {armA: [-0.3 * emph, 0.3 + 0.6 * open + 0.4 * emph], armB: [-1.5 * emph, -0.3 - 0.4 * open], mouthOpen: t < 32.1 ? talk2 : 0.1, lid: 0, tailCurl: 1.2 + 0.4 * Math.sin(t * 2), lean: 0.02, headPitch: -0.05 + 0.12 * emph, headYaw: 0.1 * Math.sin(t * 2), bounce: 0.012 * Math.sin(t * 6)}}; }
  const wave = Math.sin(t * 9) * 0.35;
  return {x: -1.15, y: 0, z: 0.85, f: -0.15, o: {armA: [0, 2.7 + wave], armB: [0, -0.3], mouthOpen: 0.35 + 0.2 * Math.abs(Math.sin(t * 7)), lid: 0.5, tailCurl: 1.5, bounce: 0.03 * Math.abs(Math.sin(t * 5)), headPitch: -0.1}};
}

/* ================= camera ================= */
const C = (pos, look, fov = 40) => ({pos, look, fov});
const go = (a, b) => (u) => ({pos: mixA(a.pos, b.pos, ease(u)), look: mixA(a.look, b.look, ease(u)), fov: lerp(a.fov, b.fov, ease(u))});
let NOW = elle(0), MK = null;
const E = () => NOW.x;
const head = () => [NOW.x + Math.sin(NOW.f) * 1.15, 2.2, NOW.z + Math.cos(NOW.f) * 1.15];
const fc = (d, az, el, fov) => () => { const h = head(); return C([h[0] + Math.sin(az) * Math.cos(el) * d, h[1] + Math.sin(el) * d, h[2] + Math.cos(az) * Math.cos(el) * d], h, fov); };
const SHOTS = [
  [0, go(C([2.2, 1.7, 11.5], [4.4, 1.5, 1.2], 46), C([3.4, 1.5, 10.2], [3.8, 1.4, 1.2], 46))],
  [3.4, go(C([4.0, 0.6, 10], [3.5, 2.0, 1.6], 48), C([3.8, 0.7, 9.2], [3.5, 2.1, 1.6], 46))],
  [5.2, go(C([6.0, 2.0, 9.8], [3.4, 2.1, 1.4], 42), C([5.6, 2.1, 9.2], [3.4, 2.1, 1.4], 40))],
  [6.75, fc(7.6, 0.5, 0.05, 34)],
  [7.7, go(C([2.4, 1.5, 9.8], [3.5, 1.5, 1.1], 44), C([2.8, 1.5, 9.4], [3.5, 1.5, 1.1], 44))],
  [EVE, () => C([E() + 0.2, 1.2, 10.5], [E() - 1.2, 1.5, 1.7], 44)],
  [10.24, (u) => C([E() + 3.2 + u * 0.4, 6.8, 12.5], [E() + 3.4, 0, 0.6], 54)],
  [12.0, fc(7.4, -0.55, 0.05, 36)],
  [13.3, () => C([E() + 3.8, 7.5, 12.5], [E() + 3.6, 0, 0.3], 56)],
  [14.25, fc(7.6, 0.6, 0.05, 36)],
  [14.86, (u) => fc(8.0 - u * 1.0, 0.5, 0.1, 34)()],
  [16.78, () => C([E() + 3, 1.8, 10.5], [E() + 0.5, 1.5, 1.7], 48)],
  [17.5, () => C([E() + 2.4, 1.4, 10.5], [E() - 1.8, 1.5, 1.7], 46)],
  [18.94, () => { const y = MK ? MK.y : 1; return C([3.4, clamp(y + 0.8, 1.2, 1.7), -1.5], [0.0, Math.max(0.9, y + 0.4), -1.0], 42); }],
  [20.4, go(C([1.6, 0.7, 2.5], [-0.2, 0.6, -0.4], 38), C([0.8, 0.7, 2.4], [-0.5, 0.6, 0.0], 38))],
  [20.95, go(C([1.5, 1.5, 8.8], [-1.9, 1.4, 1.3], 50), C([1.0, 1.5, 8.4], [-1.9, 1.4, 1.3], 50))],
  [22.0, fc(8.2, 0.7, 0.05, 36)],
  [23.55, fc(8.4, 0.3, 0.05, 38)],
  [24.34, go(C([-6.6, 1.6, 9], [-1.0, 1.2, 1.4], 50), C([-5.8, 1.6, 8.6], [-0.5, 1.1, 1.4], 50))],
  [25.7, go(C([-4.6, 5.6, 8.8], [1.0, 0.0, 0.2], 50), C([-3.6, 5.2, 8.2], [1.6, 0.0, 0.0], 52))],
  [27.1, fc(8.2, 0.6, 0.08, 36)],
  [28.08, go(C([2.6, 1.0, 7.2], [-1.15, 1.0, 0.85], 26), C([2.2, 1.0, 6.6], [-1.15, 1.0, 0.85], 23))],
  [30.4, fc(8.2, 0.4, 0.05, 36)],
  [32.1, go(C([0.5, 1.5, 9.4], [-1.9, 1.3, 1.3], 48), C([0.1, 1.5, 9.0], [-1.9, 1.3, 1.3], 48))],
  [33.25, fc(7.4, 0.55, 0.05, 34)],
  [34.37, () => C([E() + 3.5, 1.0, 9.4], [E() - 0.4, 1.8, 1.7], 46)],
  [37.22, () => C([E() + 7.0, 1.7, 10.8], [E() - 3.2, 1.7, 1.4], 46)],
  [39.6, go(C([-8, 1.5, 10], [-13, 2.2, 1.3], 46), C([-8, 1.4, 9.4], [-14, 2.5, 1.3], 42))],
];
const shotAt = (t) => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; const [t0, fn] = SHOTS[i], t1 = SHOTS[i + 1]?.[0] ?? DURATION; return fn(clamp((t - t0) / (t1 - t0)), t); };

/* ================= light ================= */
const col = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), u);
function light(t, look) {
  const k = ease(span(t, EVE - 0.05, EVE + 0.05)), a = MOOD.day, b = MOOD.dusk, M = k >= 0.5 ? b : a, n = (q) => lerp(a[q], b[q], k);
  scene.background = SKY[M.sky]; scene.environment = ENV[M.sky]; scene.environmentIntensity = 0.4 + 0.2 * (1 - k); scene.backgroundIntensity = 1;
  scene.fog.color.copy(col(a.fog, b.fog, k)); scene.fog.density = n('fogD');
  hemi.color.copy(col(a.hemiS, b.hemiS, k)); hemi.groundColor.copy(col(a.hemiG, b.hemiG, k)); hemi.intensity = n('hemi');
  sun.color.copy(col(a.sun, b.sun, k)); sun.intensity = n('sunI');
  const d = mixA(a.dir, b.dir, k), cx = clamp(NOW.x + 2, -12, 9);
  sun.target.position.set(cx, 0, 1.5); sun.position.set(cx + d[0] * 20, d[1] * 20, 1.5 + d[2] * 20);
  wind.time.value = t; wind.power.value = n('wind');
  return M;
}
let greenNow = -1;

/* ================= draw one frame ================= */
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 400);
const out = document.createElement('canvas'); out.width = Math.round(W * SCALE); out.height = Math.round(H * SCALE); const o = out.getContext('2d');
const FADES = [EVE];
window.frame = (t) => {
  NOW = elle(t); ellie.position.set(NOW.x, 0, NOW.z); ellie.rotation.y = NOW.f; ellie.userData.pose(NOW.o);
  MK = monk(t); mon.visible = !!MK; if (MK) { mon.position.set(MK.x, MK.y, MK.z); mon.rotation.y = MK.f; mon.userData.pose(MK.o); }
  // the falling leaf
  leaf.visible = t > 5.8 && t < 8.6; if (leaf.visible) { const u = t - 5.9; leaf.position.set(3.35 + Math.sin(u * 2.2) * 0.3, Math.max(0.05, 4.4 - 1.8 * u), 3.2 + Math.cos(u * 1.6) * 0.15); leaf.rotation.set(Math.sin(u * 3) * 0.9, u * 2, Math.cos(u * 2.5) * 0.8); }
  const shot = shotAt(t);
  camera.position.set(...shot.pos); camera.fov = shot.fov; camera.updateProjectionMatrix(); camera.lookAt(...shot.look); camera.updateMatrixWorld();
  const M = light(t, shot.look); renderer.toneMappingExposure = t >= EVE ? 1.4 : 1.1; if (M.green !== greenNow) { greenNow = M.green; tintGrass(M.green); }
  shade.userData.pose(NOW.o);
  { const d = new THREE.Vector3().copy(sun.position).sub(sun.target.position).normalize(), q = new THREE.Matrix4().makeRotationY(NOW.f).setPosition(NOW.x, 0, NOW.z);
    const P = new THREE.Matrix4().set(1, -d.x / d.y, 0, 0, 0, 0, 0, 0.03, 0, -d.z / d.y, 1, 0, 0, 0, 0, 1);
    shadeRoot.matrix.multiplyMatrices(P, q); shadeRoot.matrixWorldNeedsUpdate = true; shadeM.opacity = t >= EVE ? 0.62 : 0.4; }
  leavesUpdate(t, 0.3);
  renderer.render(scene, camera);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = 'saturate(1.1) contrast(1.04)'; o.drawImage(renderer.domElement, 0, 0);
  o.globalCompositeOperation = 'screen'; o.globalAlpha = 0.14; o.filter = `blur(${22 * SCALE}px) brightness(0.68) contrast(1.9) saturate(1.3)`; o.drawImage(renderer.domElement, 0, 0);
  o.filter = 'none';
  const warm = t >= EVE ? ['#ff9440', 0.3] : ['#fff0b0', 0.16];
  o.globalAlpha = warm[1]; const sg = o.createRadialGradient(0, out.height * 0.12, 0, 0, out.height * 0.12, out.width * 1.2); sg.addColorStop(0, warm[0]); sg.addColorStop(1, '#000'); o.fillStyle = sg; o.fillRect(0, 0, out.width, out.height);
  o.globalAlpha = 1; o.globalCompositeOperation = 'multiply'; const vg = o.createRadialGradient(out.width / 2, out.height * 0.48, out.height * 0.26, out.width / 2, out.height * 0.5, out.height * 0.7); vg.addColorStop(0, '#fff'); vg.addColorStop(1, '#a890b4'); o.fillStyle = vg; o.fillRect(0, 0, out.width, out.height);
  o.globalCompositeOperation = 'source-over';
  const f = Math.max(0, ...FADES.map((x) => 1 - Math.abs(t - x) / 0.22));
  if (f > 0 && t > 1) { o.globalAlpha = f * 0.92; o.fillStyle = '#fff6e6'; o.fillRect(0, 0, out.width, out.height); o.globalAlpha = 1; }
  return out.toDataURL('image/jpeg', 0.92);
};

// character sheets: one character alone in a plain studio, any angle and pose
window.sheetView = (who, az, el, d, fov, pose, w = 540, h = 720, tgt = null) => {
  if (!window.__studio) {
    const s = new THREE.Scene(); s.background = new THREE.Color('#c9d3d8');
    s.add(new THREE.HemisphereLight('#ffffff', '#8a8f80', 1.5)); const dl = new THREE.DirectionalLight('#fff4e0', 2.6); dl.position.set(3, 6, 4); s.add(dl);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshStandardMaterial({color: '#7d9a5a', roughness: 1})); fl.rotation.x = -PI / 2; s.add(fl);
    window.__studio = s; scene.remove(ellie); scene.remove(mon); s.add(ellie, mon);
  }
  const S = window.__studio; ellie.visible = who === 'ellie'; mon.visible = who === 'monkey';
  const c = who === 'ellie' ? ellie : mon; c.position.set(0, 0, 0); c.rotation.y = 0; c.userData.pose(pose || {});
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.05, 100), T = tgt || (who === 'ellie' ? [0, 1.4, 0] : [0, 0.9, 0]);
  cam.position.set(T[0] + Math.sin(az) * Math.cos(el) * d, T[1] + Math.sin(el) * d, T[2] + Math.cos(az) * Math.cos(el) * d); cam.lookAt(...T);
  renderer.setSize(w, h, false); renderer.render(S, cam); return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
window.frame(0);
if (!window.NOUI) document.body.replaceChildren(out);
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS;
window.dbg = {scene, camera, THREE}; window.done = true;
