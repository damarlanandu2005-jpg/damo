// Story, acting and camera. Everything depends only on the time, so any machine can draw any frame.
import {THREE, scene, SKY, MOOD, NEST_AT, SEAT, WELL, wind, hemi, sun, ground, puddles, sprouts, bolt, grassM, tintGrass, rainUpdate, leavesUpdate} from './world.js';
import {add, group, mat, box, cyl, rr} from './kit.js';
import {RAMAIAH, face, lerp, clamp, ease, span} from './stick.js';
import {person} from './person.js';
import * as A from './acting.js';
import {weaver} from './bird.js';
import {nest} from './nest.js';
import {FPS, DURATION, S} from './script.js';
const W = 1080, H = 1920, PI = Math.PI;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
const pm = new THREE.PMREMGenerator(renderer);
const ENV = Object.fromEntries(Object.entries(SKY).map(([k, t]) => [k, pm.fromEquirectangular(t).texture]));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const bump = (t, a, b, f = 0.4) => span(t, a, a + f) * (1 - span(t, b - f, b));
const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return Array.isArray(K[i][1]) ? mix(K[i - 1][1], K[i][1], u) : lerp(K[i - 1][1], K[i][1], u); } return K[K.length - 1][1]; };

/* ================= Ramaiah: where he is and what he does ================= */
const SITX = SEAT.x, SITZ = SEAT.z;
function farmer(t) {
  // -> {x, z, facing, pose(view)}
  if (t < S.sit) { const x = -8.2 + t * 0.62; return {x, z: 1.05, facing: PI / 2, pose: (v) => A.walk(v, (x / 0.62) % 1, 'sad')}; }
  if (t < S.drop) {
    const x = key(t, [[S.sit, -1.5], [9.5, SITX]]), z = key(t, [[S.sit, 1.05], [9.5, SITZ + 0.03]]);
    if (t < 9.4) return {x, z, facing: PI / 2, pose: (v) => A.walk(v, ((x + 8) / 0.62) % 1, 'sad')};
    const facing = key(t, [[9.4, PI / 2], [10.0, 0.45]]);
    if (t < 10.1) return {x, z, facing, pose: (v) => A.stand(v, t, {mood: A.F.defeated, lift: -1, lean: 0.14})};
    const down = span(t, 10.1, 10.9);
    return {x, z, facing, pose: (v) => down < 0.55 ? A.crouch(v, t, down * 1.6, {mood: A.F.defeated}) : A.sit(v, t, {mood: A.F.heavy, head: span(t, 11.0, 11.8)})};
  }
  if (t < S.storm) {
    const head = 1 - span(t, 14.0, 14.5), lift = key(t, [[S.drop, -1], [14.0, -0.6], [14.5, -0.2], [15.4, 1], [17.5, 1], [21, 0.9], [25, 0.9]]);
    const mood = t < 13.7 ? A.F.heavy : t < 14.9 ? A.F.thoughtful : t < 21.2 ? A.F.curious : t < 22.8 ? A.F.worried : t < 23.8 ? A.F.curious : A.F.soft;
    return {x: SITX, z: SITZ + 0.03, facing: 0.45, pose: (v) => { const p = A.sit(v, t, {mood, lift, head}); if (t > 14.35 && t < 19) p.hold = 'strip'; return p; }};
  }
  if (t < S.after) {
    const up = span(t, 25.1, 26.0), x = lerp(SITX, 0.35, up), z = lerp(SITZ, 1.15, up), facing = lerp(0.45, 0.12, up);
    if (t < 26.9) return {x, z, facing, pose: (v) => t < 25.5 ? A.sit(v, t, {mood: A.F.worried, lift: 0.8, head: 0}) : A.stand(v, t, {mood: A.F.worried, lift: 0.9, lean: 0.04})};
    return {x, z, facing, pose: (v) => A.shelter(v, t, t > 29.4 && t < 31.0 ? A.F.startled : A.F.worried)};
  }
  if (t < S.again) {
    const x = key(t, [[S.after, 0.35], [36.0, 0.35], [36.7, 0.72]]), facing = key(t, [[S.after, 0.12], [36.2, 0.55], [40.2, 0.55], [40.75, 0.15]]);
    const down = span(t, 36.5, 37.4);
    if (t < 36.5) return {x, z: 1.15, facing, pose: (v) => A.stand(v, t, {mood: A.F.worried, lift: t < 35 ? 0.6 : -0.6})};
    return {x, z: 1.15, facing, pose: (v) => A.crouch(v, t, down, {mood: t < 38.6 ? A.F.sad : A.F.wet, hold: 'torn', lift: t < 38.6 ? -0.8 : 0.75})};
  }
  if (t < S.dusk) {
    const upU = 1 - span(t, 43.0, 43.9);
    const mood = t < 45.2 ? A.F.sad : t < 48.2 ? A.F.thoughtful : t < 50.6 ? A.F.soft : A.F.inspired;
    return {x: 0.55, z: 1.2, facing: 0.3, pose: (v) => upU > 0.03 ? A.crouch(v, t, upU, {mood, hold: 'torn', lift: 0.7}) : A.stand(v, t, {mood, lift: 0.85, lean: 0.02})};
  }
  const x0 = -0.35, z0 = 1.2;
  if (t < 56.0) return {x: x0, z: z0, facing: key(t, [[S.dusk, 0.2], [55.8, 0.2], [56.0, -0.3]]), pose: (v) => t < 55.5 ? A.tie(v, t, clamp((t - 53.8) / 1.7)) : {...A.crouch(v, t, bump(t, 55.45, 56.15, 0.3), {mood: A.F.inspired}), towel: 'turban'}};
  const dist = Math.max(0, t - 56.2) * 0.8, facing = key(t, [[56.0, -0.3], [56.5, -PI / 2]]);
  return {x: x0 - dist, z: z0, facing, pose: (v) => ({...A.walk(v, (dist / 0.72) % 1, 'firm'), towel: 'turban'})};
}
let NOW = farmer(0);
const man = person(RAMAIAH, (view) => ({pose: NOW.pose(view)}), {ppu: 520}); scene.add(man);

// the hoe, lying where he let it fall
const hoe = group(-0.55, 0.045, 1.25, scene);
{ const h = cyl(0.022, 0.026, 0.95, mat('#8a5c34', 0.8), 0, 0, 0, hoe, 10); h.rotation.z = PI / 2; const bl = box(0.17, 0.025, 0.24, mat('#5c6068', 0.35, 0.8), -0.5, -0.005, 0.07, hoe); bl.rotation.y = 0.1; hoe.rotation.y = -0.3; }

/* ================= nest and bird ================= */
const oldNest = nest({seed: 1}); oldNest.position.copy(NEST_AT); scene.add(oldNest); oldNest.userData.ground(-(NEST_AT.y - 0.03));
const newNest = nest({fresh: true, seed: 9}); newNest.position.copy(NEST_AT); newNest.position.x += 0.005; scene.add(newNest); newNest.userData.ground(-(NEST_AT.y - 0.03));
// finished nests of other birds, further along the same tree
for (const [x, y, z, s, seed] of [[-1.85, 3.35, -0.5, 0.7, 4], [2.35, 3.1, -1.1, 0.75, 6]]) { const n = nest({seed}); n.position.set(x, y, z); n.scale.setScalar(s); scene.add(n); }
const build = (t) => key(t, [[0, 0.1], [S.drop, 0.14], [S.weave, 0.34], [21.4, 0.45], [22.6, 0.43], [S.storm, 0.52]]);
const damage = (t) => key(t, [[27.6, 0], [29.5, 0.12], [30.2, 0.55], [32.4, 0.85], [33.6, 1]]);
const fresh = (t) => t < 45.9 ? 0 : key(t, [[45.9, 0.04], [S.rebuild, 0.2], [52.6, 1]]);

const bird = weaver(); bird.scale.setScalar(1.05); scene.add(bird);
const PERCH = V3(1.03, 2.77, 0.2);                       // on the branch, beside the nest
// clinging to the side of the weave: angle a round the nest (front is PI/2), height y below the branch
const cling = (a, y, r) => V3(NEST_AT.x + Math.cos(a) * r, NEST_AT.y + y, NEST_AT.z + Math.sin(a) * r);
const yawIn = (a) => PI - a, yawTo = (from, to) => Math.atan2(-(to.z - from.z), to.x - from.x);
const edge = (b) => key(b, [[0.1, -0.1], [0.34, -0.27], [0.52, -0.43], [0.7, -0.6], [1, -0.9]]);
const radius = (b) => key(b, [[0.1, 0.03], [0.34, 0.13], [0.52, 0.14], [0.7, 0.065], [1, 0.08]]);
function weaving(t, b, brow = 1, strip = true) {          // beak darts in and out while he sidles round
  const a = 0.85 + Math.sin(t * 1.3) * 0.5, poke = Math.max(0, Math.sin(t * 9.5)), y = edge(b) - 0.03;
  const p = cling(a, y, radius(b) + 0.085 - poke * 0.035);
  return {p, yaw: yawIn(a) + 0.5, o: {lean: -0.15 - poke * 0.25, headPitch: -poke * 0.35, headYaw: Math.sin(t * 4.7) * 0.25, strip, brow, tail: Math.sin(t * 9.5) * 0.15}};
}
const flight = (a, b, u, arc = 0.35) => { const p = a.clone().lerp(b, ease(u)); p.y += Math.sin(u * PI) * arc; return p; };
function birdAt(t) {
  const b = build(t);
  if (t < 21.4) return weaving(t, b);
  if (t < 22.7) {           // slips, drops, flaps back up
    const u = (t - 21.4) / 1.3, w = weaving(21.4, b), low = w.p.clone().add(V3(0.28, -0.42, 0.18));
    const p = u < 0.4 ? w.p.clone().lerp(low, ease(u / 0.4)) : flight(low, weaving(22.7, build(22.7)).p, (u - 0.4) / 0.6, 0.12);
    return {p, yaw: w.yaw - Math.sin(u * PI) * 0.8, o: {flap: t * 34, brow: u > 0.5 ? 1 : -1, lean: -0.3, headPitch: 0.2}};
  }
  if (t < 27.6) return {...weaving(t, b, t < 26 ? 1 : -1, t < 26.5), };
  if (t < 29.9) { const w = weaving(27.6, b, -1, false); w.o.flap = t * 30; w.p.x += Math.sin(t * 17) * 0.025; return w; }
  if (t < 31.4) { const w = weaving(27.6, 0.52, -1, false), u = (t - 29.9) / 1.5; return {p: flight(w.p, PERCH, u, 0.3).add(V3(Math.sin(u * 15) * 0.14 * (1 - u), 0, 0)), yaw: yawTo(w.p, PERCH), o: {flap: t * 34, brow: -1}}; }
  const hunched = {puff: 1, headPitch: -0.55, brow: -1, lean: -0.1};
  if (t < 42.45) return {p: PERCH.clone(), yaw: yawTo(PERCH, V3(2.6, 0, 1.0)), o: {...hunched, shut: t < 34.8 || (t % 2.3) < 0.18, headPitch: t < 34.8 ? -0.3 : -0.6, headYaw: Math.sin(t * 1.4) * 0.2}};
  if (t < 43.7) { const shake = bump(t, 42.7, 43.4, 0.1); return {p: PERCH.clone(), yaw: yawTo(PERCH, V3(2.4, 0, 1.3)) + Math.sin(t * 55) * 0.18 * shake, o: {puff: 1 - span(t, 43.2, 43.6), flap: shake > 0.1 ? t * 40 : null, shut: shake > 0.5, brow: t > 43.35 ? 1 : 0, lean: shake * 0.1}}; }
  const AWAY = V3(3.5, 3.2, 1.2);
  if (t < 44.5) return {p: flight(PERCH, AWAY, (t - 43.7) / 0.8, 0.2), yaw: yawTo(PERCH, AWAY), o: {flap: t * 32, brow: 1}};
  const land = weaving(46.2, 0.08);
  if (t < 46.2) return {p: flight(AWAY, land.p, (t - 44.5) / 1.7, 0.25), yaw: lerp(yawTo(AWAY, land.p), land.yaw, span(t, 45.7, 46.2)), o: {flap: t * 28, strip: true, brow: 1}};
  if (t < 52.6) { const w = weaving(t * (t > S.rebuild ? 1.7 : 1), Math.max(0.08, fresh(t))); return w; }
  // finished: he sits on top and sings, wings fluttering
  const p = V3(NEST_AT.x - 0.02, NEST_AT.y - 0.19, NEST_AT.z + 0.17), up = span(t, 52.6, 53.2), w = weaving(52.6, 1);
  const beat = bump(t % 1.5, 0.15, 1.0, 0.2);
  return {p: flight(w.p, p, up, 0.15), yaw: lerp(w.yaw - PI * 2, yawTo(p, V3(-0.4, 0, 2.4)), up), o: {flap: up < 1 ? t * 30 : beat > 0.5 ? t * 24 : null, sing: beat * Math.abs(Math.sin(t * 16)), headPitch: 0.25 + beat * 0.2, brow: 0}};
}
// the strip that drifts down into his hand
const falling = group(0, 0, 0, scene);
add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.2, -0.03, 0), V3(-0.07, 0.03, 0.01), V3(0.07, 0.015, -0.01), V3(0.2, -0.04, 0)]), 20, 0.011, 6), new THREE.MeshStandardMaterial({color: '#c4d468', emissive: '#546414', roughness: 0.6}), 0, 0, 0, falling);
const FALL = [[12.3, [1.15, 2.25, 0.72]], [12.9, [1.0, 1.8, 1.05]], [13.4, [0.55, 1.35, 0.95]], [13.9, [0.75, 0.95, 1.15]], [14.35, [0.47, 0.44, 1.12]]];

/* ================= camera: one shot after another ================= */
const N = [NEST_AT.x, NEST_AT.y, NEST_AT.z];
const C = (pos, look, fov = 46) => ({pos, look, fov});
const go = (a, b) => (u) => C(mix(a.pos, b.pos, u), mix(a.look, b.look, u), lerp(a.fov, b.fov, u));
const bp = (t) => { const p = birdAt(t).p; return [p.x, p.y, p.z]; };
const SHOTS = [
  [0, (u, t, f) => C([f.x + 1.5 - u * 0.5, 1.25, 7.4 - u], [f.x + 0.5, 1.45, 0.6], 46)],
  [3.2, (u, t, f) => C([f.x + 2.2 - u * 0.2, 1.05, 3.4 - u * 0.35], [f.x + 0.1, 0.95, 1.05], 37)],
  [5.6, (u, t, f) => C([f.x - 3.0 + u * 0.4, 2.0, 2.75], [f.x + 2.6, 1.55, 0.2], 52)],
  [8.0, go(C([0.1, 1.45, 5.6], [0.25, 1.35, 0.4]), C([0.2, 1.2, 4.6], [0.2, 1.05, 0.6]))],
  [10.6, go(C([1.5, 1.15, 3.7], [0.15, 0.82, 0.7], 39), C([1.3, 1.05, 3.2], [0.15, 0.8, 0.7], 39))],
  [12.2, (u, t) => { const q = key(t, FALL); return C([0.9 - u * 0.2, 1.15, 4.6 - u * 0.5], [lerp(q[0], 0.2, 0.6), lerp(q[1], 0.85, 0.5), 0.8], 42); }],
  [14.35, go(C([1.2, 0.9, 3.3], [0.17, 0.8, 0.75], 36), C([1.1, 0.85, 3.0], [0.17, 0.86, 0.75], 36))],
  [15.6, go(C([0.8, 1.25, 4.9], [0.4, 1.05, 0.6], 46), C([0.9, 1.4, 4.7], [0.72, 1.7, 0.5], 46))],
  [17.5, (u) => C([1.95 - u * 0.35, 2.4, 2.35 - u * 0.25], [1.3, 2.27, 0.42], 33)],
  [20.8, go(C([2.7, 2.2, 2.4], [1.45, 2.1, 0.45], 36), C([2.4, 2.25, 2.1], [1.4, 2.17, 0.45], 34))],
  [22.8, go(C([-0.35, 1.15, 5.1], [0.7, 1.55, 0.4], 46), C([-0.15, 1.1, 4.5], [0.72, 1.6, 0.4], 46))],
  [25.0, go(C([0.4, 1.1, 6.6], [0.55, 2.0, 0], 52), C([0.8, 1.0, 5.8], [0.6, 1.9, 0], 52))],
  [27.2, go(C([0.1, 1.25, 4.4], [0.55, 1.35, 0.9], 40), C([0.2, 1.2, 3.8], [0.5, 1.3, 0.9], 40))],
  [29.4, go(C([2.6, 2.15, 3.2], [1.33, 2.1, 0.45], 38), C([2.2, 2.1, 2.7], [1.3, 2.05, 0.45], 38))],
  [32.2, (u) => C([2.5 - u * 0.35, 1.7 - u * 0.35, 3.2 - u * 0.4], [1.25, lerp(0.8, 0.12, ease(u * 1.4)), 0.6], 36)],
  [34.0, go(C([1.7, 1.7, 6.2], [0.65, 1.35, 0.2], 48), C([1.4, 1.5, 5.2], [0.75, 1.2, 0.3], 48))],
  [36.3, go(C([2.4, 1.2, 4.3], [0.8, 0.62, 1.05], 37), C([2.1, 1.05, 3.8], [0.8, 0.6, 1.05], 36))],
  [38.8, go(C([1.55, 2.85, 1.85], [1.12, 2.72, 0.3], 32), C([1.4, 2.88, 1.55], [1.08, 2.82, 0.24], 30))],
  [40.8, go(C([1.9, 0.95, 3.9], [0.74, 0.76, 1.15], 33), C([1.75, 0.9, 3.5], [0.74, 0.78, 1.15], 32))],
  [42.45, go(C([1.45, 2.8, 2.15], [1.07, 2.82, 0.22], 32), C([1.5, 2.75, 2.05], [1.12, 2.82, 0.25], 32))],
  [44.4, (u, t) => { const p = bp(t); return C([1.7, 2.5, 3.7 - u * 1.0], [lerp(p[0], 1.32, ease(u * 1.3 - 0.3)), lerp(p[1], 2.4, ease(u * 1.3 - 0.3)), lerp(p[2], 0.45, u)], 44); }],
  [46.9, go(C([1.5, 1.15, 4.2], [0.55, 1.0, 1.2], 33), C([1.3, 1.12, 3.6], [0.55, 1.08, 1.2], 32))],
  [49.55, (u) => { const a = 0.75 - u * 1.3; return C([N[0] + Math.sin(a) * (2.3 + u * 0.5), 2.35 - u * 0.25, N[2] + Math.cos(a) * (2.3 + u * 0.5)], [1.3, 2.12 - u * 0.05, 0.42], 36); }],
  [53.5, go(C([0.15, 1.15, 4.8], [-0.35, 0.98, 1.2], 36), C([-0.05, 1.1, 4.3], [-0.35, 1.02, 1.2], 36))],
  [56.4, (u) => C([lerp(3.7, 4.8, ease(u)), lerp(2.1, 2.9, ease(u)), 0.85], [lerp(-1.5, -4.0, ease(u)), lerp(1.45, 1.2, ease(u)), 0.9], lerp(46, 50, u))],
];
const shotAt = (t, f) => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; const [t0, fn] = SHOTS[i], t1 = SHOTS[i + 1]?.[0] ?? DURATION; return fn(clamp((t - t0) / (t1 - t0)), t, f); };

/* ================= weather and light ================= */
const col = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), u);
function light(t, look) {
  // dry -> storm over a second and a half; after and dusk change under a white flash
  let a = MOOD.dry, b = MOOD.dry, u = 0;
  if (t >= 24.0 && t < S.after) { b = MOOD.storm; u = span(t, 24.0, 26.0); }
  else if (t >= S.after && t < S.dusk) a = b = MOOD.after;
  else if (t >= S.dusk) a = b = MOOD.dusk;
  const M = u >= 0.5 ? b : a, n = (k) => lerp(a[k], b[k], u);
  const flash = Math.max(0, 1 - Math.abs(t - 29.55) / 0.09) + 0.7 * Math.max(0, 1 - Math.abs(t - 29.82) / 0.1);
  const dim = u > 0 && u < 1 ? 1 - Math.sin(u * PI) * 0.3 : 1;
  scene.background = SKY[M.sky]; scene.environment = ENV[M.sky]; scene.environmentIntensity = 0.4; scene.backgroundIntensity = dim + flash * 1.6;
  scene.fog.color.copy(col(a.fog, b.fog, u)); scene.fog.density = n('fogD');
  hemi.color.copy(col(a.hemiS, b.hemiS, u)); hemi.groundColor.copy(col(a.hemiG, b.hemiG, u)); hemi.intensity = n('hemi') + flash * 2.5;
  sun.color.copy(col(a.sun, b.sun, u)); sun.intensity = n('sunI') + flash * 5;
  const d = mix(a.dir, b.dir, u), cx = clamp(look[0], -6, 3);
  sun.target.position.set(cx, 0.6, 0.3); sun.position.set(cx + d[0] * 18, d[1] * 18, 0.3 + d[2] * 18);
  const tint = col(a.tint, b.tint, u).lerp(new THREE.Color('#ffffff'), 0.15 + clamp(flash));
  man.traverse((o) => { if (o.material?.isMeshBasicMaterial && o.material.map && o.material.colorWrite !== false && o.material.toneMapped === false) o.material.color.copy(tint); });
  const wet = t < 26.2 ? 0 : t < S.after ? span(t, 26.2, 33) : t < S.dusk ? 1 : 0.35;
  ground.material.color.setScalar(1).multiplyScalar(1 - wet * 0.3);
  puddles.visible = t >= 29 && t < S.dusk; puddles.scale.y = 1;
  sprouts.visible = t >= S.dusk;
  bolt.visible = flash > 0.15;
  const gust = bump(t, 24.2, 33.8, 1.4);
  wind.time.value = t; wind.power.value = n('wind') + gust * 0.25 * Math.sin(t * 2.7);
  return {mood: M, gust, flash};
}
let greenNow = -1;

/* ================= draw one frame ================= */
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 400);
const out = document.createElement('canvas'); out.width = Math.round(W * SCALE); out.height = Math.round(H * SCALE); const o = out.getContext('2d');
const FADES = [S.after, S.dusk];
window.frame = (t) => {
  NOW = farmer(t);
  man.position.set(NOW.x, 0, NOW.z); man.userData.facing = NOW.facing;
  hoe.visible = t >= 9.7 && t < 55.8;
  const shot = shotAt(t, NOW), shake = bump(t, 29.5, 30.4, 0.05) * 0.035 * Math.max(0, 1 - (t - 29.5));
  camera.position.set(shot.pos[0] + Math.sin(t * 71) * shake, shot.pos[1] + Math.sin(t * 89) * shake, shot.pos[2]); camera.fov = shot.fov; camera.updateProjectionMatrix(); camera.lookAt(...shot.look); camera.updateMatrixWorld();
  const env = light(t, shot.look);
  const green = env.mood.green; if (green !== greenNow) { greenNow = green; tintGrass(green); }
  man.userData.update(t, camera);
  // nests: the first one is torn down; the new one grows over what is left of it
  const dmg = damage(t), fr = fresh(t), shaking = bump(t, 26, 33.4, 0.8);
  oldNest.userData.noStub = fr > 0.25; oldNest.userData.set(build(Math.min(t, 27.6)), dmg, t, shaking);
  newNest.visible = fr > 0; if (fr > 0) newNest.userData.set(fr, 0, t, 0);
  const B = birdAt(t); bird.position.copy(B.p); bird.rotation.y = B.yaw; bird.userData.pose(B.o);
  falling.visible = t >= 12.3 && t < 14.35; if (falling.visible) { falling.position.set(...key(t, FALL)); falling.rotation.set(Math.sin(t * 5) * 0.6, t * 2.2, Math.sin(t * 7) * 0.5 + 0.2); }
  rainUpdate(t, camera.position, bump(t, 26.0, 34.4, 1.2));
  leavesUpdate(t, env.gust);
  renderer.render(scene, camera);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = 'saturate(1.1) contrast(1.04)'; o.drawImage(renderer.domElement, 0, 0);
  o.globalCompositeOperation = 'screen'; o.globalAlpha = 0.16; o.filter = `blur(${22 * SCALE}px) brightness(0.68) contrast(1.9) saturate(1.3)`; o.drawImage(renderer.domElement, 0, 0);
  o.filter = 'none';
  const warm = t >= S.dusk ? ['#ff9440', 0, 0.45] : t < 24 ? ['#ffd890', 0, 0.28] : null;
  if (warm) { o.globalAlpha = warm[2]; const sg = o.createRadialGradient(0, out.height * 0.12, 0, 0, out.height * 0.12, out.width * 1.2); sg.addColorStop(0, warm[0]); sg.addColorStop(1, '#000'); o.fillStyle = sg; o.fillRect(0, 0, out.width, out.height); }
  o.globalAlpha = 1; o.globalCompositeOperation = 'multiply'; const vg = o.createRadialGradient(out.width / 2, out.height * 0.48, out.height * 0.26, out.width / 2, out.height * 0.5, out.height * 0.7); vg.addColorStop(0, '#fff'); vg.addColorStop(1, '#a890b4'); o.fillStyle = vg; o.fillRect(0, 0, out.width, out.height);
  o.globalCompositeOperation = 'source-over';
  const f = Math.max(0, ...FADES.map((x) => 1 - Math.abs(t - x) / 0.22), 1 - t / 0.01);
  if (f > 0 && t > 1) { o.globalAlpha = f * 0.92; o.fillStyle = '#fff6e6'; o.fillRect(0, 0, out.width, out.height); o.globalAlpha = 1; }
  return out.toDataURL('image/jpeg', 0.92);
};
window.frame(0);
document.body.replaceChildren(out);
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS;
window.done = true;
