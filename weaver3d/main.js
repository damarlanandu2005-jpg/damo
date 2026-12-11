// Story, acting and camera. Everything depends only on the time, so any machine can draw any frame.
import {THREE, scene, SKY, MOOD, NEST_AT, SEAT, WELL, wind, hemi, sun, ground, puddles, sprouts, bolt, grassM, tintGrass, rainUpdate, leavesUpdate} from './world.js';
import {add, group, mat, box, cyl, rr} from './kit.js';
import {RAMAIAH, face, lerp, clamp, ease, span} from './stick.js';
import {person} from './person.js';
import * as A from './acting.js';
import {weaver} from './bird.js';
import {nest} from './nest.js';
import {FPS, DURATION, S, SPEECH} from './script.js';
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
const talk = (t) => { for (const [a, b] of SPEECH) if (t >= a && t < b) { const n = Math.max(1, Math.round((b - a) / 0.17)); return 0.15 + 0.6 * Math.abs(Math.sin(PI * n * (t - a) / (b - a))); } return 0; };
function farmer(t) {
  const f = acting(t), open = talk(t);
  if (!open) return f;
  return {...f, pose: (v) => { const p = f.pose(v); return {...p, face: {...p.face, talk: open}}; }};
}
function acting(t) {
  // -> {x, z, facing, pose(view)}
  if (t < 2.9) { const x = SITX - (2.9 - t) * 0.62; return {x, z: 1.05, facing: PI / 2, pose: (v) => A.walk(v, ((x + 9) / 0.62) % 1, 'sad')}; }
  if (t < S.storm) {                                   // gives up, sits; then notices the bird
    const facing = key(t, [[2.9, PI / 2], [3.35, 0.45]]), down = span(t, 3.4, 4.2);
    const head = span(t, 4.4, 5.0) * (1 - span(t, 6.0, 6.35));
    const mood = t < 6.35 ? A.F.heavy : t < 6.7 ? A.F.thoughtful : t < 7.9 ? A.F.curious : A.F.worried;
    const lift = key(t, [[4.4, -1], [6.1, -0.8], [6.9, 1], [8.2, 0.9]]);
    return {x: SITX, z: SITZ + 0.03, facing, pose: (v) => t < 3.35 ? A.stand(v, t, {mood: A.F.defeated, lift: -1, lean: 0.14}) : down < 0.55 ? A.crouch(v, t, down * 1.6, {mood: A.F.defeated}) : A.sit(v, t, {mood, lift, head})};
  }
  if (t < S.see) {                                     // the wind: he gets up
    const up = span(t, 9.3, 10.2), x = lerp(SITX, 0.35, up), z = lerp(SITZ, 1.15, up), facing = lerp(0.45, 0.12, up);
    return {x, z, facing, pose: (v) => t < 9.7 ? A.sit(v, t, {mood: A.F.worried, lift: 0.9, head: 0}) : A.stand(v, t, {mood: t > 10.55 && t < 11.5 ? A.F.startled : A.F.worried, lift: 0.9, lean: 0.04})};
  }
  if (t < S.brave) {                                   // picks up a torn strand and speaks to the bird
    const down = span(t, 12.4, 13.1);
    const mood = t < 13.4 ? A.F.worried : A.F.sad;
    const lift = key(t, [[12.2, -0.4], [13.8, -0.8], [14.45, 0.75], [17.4, 0.75], [17.9, -0.4]]);
    return {x: 0.72, z: 1.15, facing: 0.3, pose: (v) => A.crouch(v, t, down, {mood, hold: 'torn', lift})};
  }
  if (t < S.watch) {                                   // watches it start again, and again
    const upU = 1 - span(t, 18.4, 19.2);
    const mood = t < 20.8 ? A.F.sad : t < 22.9 ? A.F.thoughtful : t < S.gust2 ? A.F.soft : t < S.again ? A.F.worried : A.F.soft;
    return {x: 0.55, z: 1.2, facing: 0.3, pose: (v) => upU > 0.03 ? A.crouch(v, t, upU, {mood, hold: 'torn', lift: 0.7}) : A.stand(v, t, {mood, lift: 0.85, lean: 0.02})};
  }
  if (t < S.why) {                                     // sits again, silent, then says what he has understood
    const mood = t < 33.0 ? A.F.thoughtful : t < S.quote ? A.F.inspired : t < 37.3 ? A.F.thoughtful : t < S.still ? A.F.soft : A.F.inspired;
    return {x: SITX, z: SITZ + 0.03, facing: 0.45, pose: (v) => A.sit(v, t, {mood, lift: key(t, [[29.4, 0.3], [32.5, 0.9]]), head: 0})};
  }
  if (t < S.remember) return {x: 0.55, z: 1.2, facing: 0.3, pose: (v) => A.stand(v, t, {mood: t < 44.2 ? A.F.thoughtful : A.F.inspired, lift: 0.6, lean: 0.02})};
  const x0 = -0.35, z0 = 1.2;
  if (t < S.rise) return {x: x0, z: z0, facing: 0.2, pose: (v) => A.tie(v, t, clamp((t - 46.2) / 2.6))};
  if (t < S.because) {                                 // takes up his hoe again
    const facing = key(t, [[56.0, 0.2], [56.35, -0.3]]), u = bump(t, 49.65, 50.5, 0.4);
    return {x: x0, z: z0, facing, pose: (v) => u > 0.05 ? {...A.crouch(v, t, u, {mood: A.F.inspired}), towel: 'turban'} : t < 50.1 ? A.stand(v, t, {mood: A.F.inspired, towel: 'turban', lift: 0.3}) : A.stand(v, t, {mood: A.F.inspired, towel: 'turban', lift: 0.45, lean: 0.02, hold: 'hoeShoulder', hA: v === 'side' ? [0.2, 0.66] : [0.3, 0.66]})};
  }
  const dist = Math.max(0, t - 56.6) * 0.8, facing = key(t, [[56.4, -0.3], [56.9, -PI / 2]]);
  return {x: x0 - dist, z: z0, facing, pose: (v) => ({...A.walk(v, (dist / 0.72) % 1, 'firm'), towel: 'turban'})};
}
let NOW = farmer(0);
const man = person(RAMAIAH, (view) => ({pose: NOW.pose(view)}), {ppu: 520}); scene.add(man);

// the hoe, lying where he let it fall
const hoe = group(-0.55, 0.045, 1.25, scene);
{ const h = cyl(0.022, 0.026, 0.95, mat('#8a5c34', 0.8), 0, 0, 0, hoe, 10); h.rotation.z = PI / 2; const bl = box(0.17, 0.025, 0.24, mat('#5c6068', 0.35, 0.8), -0.5, -0.005, 0.07, hoe); bl.rotation.y = 0.1; hoe.rotation.y = -0.3; }

/* ================= nest and bird ================= */
// three weaves on one branch: the first nest, the one he starts after the wind, and the one he finishes
const mkNest = (o, dx) => { const n = nest(o); n.position.copy(NEST_AT); n.position.x += dx; scene.add(n); n.userData.ground(-(NEST_AT.y - 0.03)); return n; };
const oldNest = mkNest({seed: 1}, 0), midNest = mkNest({fresh: true, seed: 9}, 0.005), newNest = mkNest({fresh: true, seed: 12}, -0.004);
// finished nests of other birds, further along the same tree
for (const [x, y, z, s, seed] of [[-1.85, 3.35, -0.5, 0.7, 4], [2.35, 3.1, -1.1, 0.75, 6]]) { const n = nest({seed}); n.position.set(x, y, z); n.scale.setScalar(s); scene.add(n); }
const build = (t) => key(t, [[0, 0.34], [S.storm, 0.52]]);
const damage = (t) => key(t, [[9.2, 0], [10.0, 0.15], [10.6, 0.55], [11.6, 0.85], [12.2, 1]]);
const midBuild = (t) => t < S.weave ? 0 : key(t, [[S.weave, 0.04], [S.gust2, 0.55]]);
const midDamage = (t) => key(t, [[25.5, 0], [26.2, 0.45], [27.0, 0.85], [27.7, 1]]);
const fresh = (t) => t < 28.5 ? 0 : key(t, [[28.5, 0.04], [29.5, 0.2], [34.1, 0.42], [39.5, 0.66], [42.3, 1]]);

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
const hunched = {puff: 1, headPitch: -0.55, brow: -1, lean: -0.1};
const struggle = (t, at, b, strip) => { const w = weaving(at, b, -1, strip); w.o.flap = t * 30; w.p.x += Math.sin(t * 17) * 0.03; return w; };
const toPerch = (t, from, u) => ({p: flight(from, PERCH, u, 0.3).add(V3(Math.sin(u * 15) * 0.14 * (1 - u), 0, 0)), yaw: yawTo(from, PERCH), o: {flap: t * 34, brow: -1}});
const AWAY = V3(3.5, 3.2, 1.2);
function birdAt(t) {
  if (t < S.storm) return weaving(t, build(t));
  if (t < 9.8) return struggle(t, S.storm, 0.52, false);
  if (t < 11.0) return toPerch(t, weaving(S.storm, 0.52).p, (t - 9.8) / 1.2);
  if (t < S.brave) return {p: PERCH.clone(), yaw: yawTo(PERCH, V3(2.6, 0, 1.0)), o: {...hunched, shut: t < 12.2 || (t % 2.3) < 0.18, headPitch: t < 12.2 ? -0.3 : -0.55, headYaw: Math.sin(t * 1.4) * 0.2}};
  if (t < S.gather) { const shake = bump(t, 18.4, 19.1, 0.1); return {p: PERCH.clone(), yaw: yawTo(PERCH, V3(2.4, 0, 1.3)) + Math.sin(t * 55) * 0.18 * shake, o: {puff: 1 - span(t, 18.9, 19.3), flap: shake > 0.1 ? t * 40 : null, shut: shake > 0.5, brow: t > 19.05 ? 1 : 0, lean: shake * 0.1}}; }
  if (t < 20.6) return {p: flight(PERCH, AWAY, t - S.gather, 0.2), yaw: yawTo(PERCH, AWAY), o: {flap: t * 32, brow: 1}};
  if (t < S.weave) { const land = weaving(S.weave, 0.04); return {p: flight(AWAY, land.p, (t - 20.6) / 2.2, 0.25), yaw: lerp(yawTo(AWAY, land.p), land.yaw, span(t, 22.3, 22.8)), o: {flap: t * 28, strip: true, brow: 1}}; }
  if (t < S.gust2 + 0.4) return weaving(t, Math.max(0.08, midBuild(t)));
  if (t < 26.4) return struggle(t, S.gust2 + 0.4, 0.55, false);
  if (t < 27.3) return toPerch(t, weaving(S.gust2 + 0.4, 0.55).p, (t - 26.4) / 0.9);
  if (t < S.again) return {p: PERCH.clone(), yaw: yawTo(PERCH, V3(2.4, 0, 1.3)), o: {brow: 1, headPitch: 0.1, headYaw: Math.sin(t * 6) * 0.15}};
  if (t < 28.5) { const land = weaving(28.5, 0.08); return {p: flight(PERCH, land.p, (t - S.again) / 0.6, 0.3), yaw: land.yaw, o: {flap: t * 32, strip: true, brow: 1}}; }
  if (t < 42.3) return weaving(t * 1.7, Math.max(0.08, fresh(t)));
  // finished: he sits on top and sings; at "fall, get up" he drops, climbs back and tries again
  const top = V3(NEST_AT.x - 0.02, NEST_AT.y - 0.19, NEST_AT.z + 0.17), w = weaving(42.3 * 1.7, 1), up = span(t, 42.3, 43.0);
  const fall = span(t, 53.7, 54.1) * (1 - span(t, 54.35, 55.05));
  const beat = bump(t % 1.5, 0.15, 1.0, 0.2);
  const p = flight(w.p, top, up, 0.15).add(V3(0.22 * fall, -0.55 * fall, 0.25 * fall));
  const flap = up < 1 || (t > 53.7 && t < 55.4) ? t * 32 : beat > 0.5 ? t * 24 : null;
  return {p, yaw: lerp(w.yaw - PI * 2, yawTo(top, V3(-0.4, 0, 2.4)), up), o: {flap, sing: fall > 0.05 ? 0 : beat * Math.abs(Math.sin(t * 16)), headPitch: 0.25 + beat * 0.2 - fall * 0.6, brow: t > 53.7 && t < 55.6 ? 1 : 0}};
}
/* ================= camera: one shot after another ================= */
const N = [NEST_AT.x, NEST_AT.y, NEST_AT.z];
const C = (pos, look, fov = 46) => ({pos, look, fov});
const go = (a, b) => (u) => C(mix(a.pos, b.pos, u), mix(a.look, b.look, u), lerp(a.fov, b.fov, u));
const bp = (t) => { const p = birdAt(t).p; return [p.x, p.y, p.z]; };
const wideNest = go(C([-0.35, 1.15, 5.1], [0.7, 1.55, 0.4], 46), C([-0.15, 1.1, 4.5], [0.72, 1.6, 0.4], 46));
const wideTree = go(C([0.4, 1.1, 6.6], [0.55, 2.0, 0], 52), C([0.8, 1.0, 5.8], [0.6, 1.9, 0], 52));
const weaveClose = (u) => C([1.95 - u * 0.35, 2.4, 2.35 - u * 0.25], [1.3, 2.27, 0.42], 33);
const weaveSide = go(C([2.7, 2.2, 2.4], [1.45, 2.1, 0.45], 36), C([2.4, 2.25, 2.1], [1.4, 2.17, 0.45], 34));
const tornClose = go(C([2.6, 2.15, 3.2], [1.33, 2.1, 0.45], 38), C([2.2, 2.1, 2.7], [1.3, 2.05, 0.45], 38));
const perchClose = go(C([1.55, 2.85, 1.85], [1.12, 2.72, 0.3], 32), C([1.4, 2.88, 1.55], [1.08, 2.82, 0.24], 30));
const seatMid = go(C([1.5, 1.15, 3.7], [0.15, 0.82, 0.7], 39), C([1.3, 1.05, 3.2], [0.15, 0.85, 0.7], 39));
const seatClose = go(C([1.2, 0.9, 3.3], [0.17, 0.8, 0.75], 36), C([1.1, 0.85, 3.0], [0.17, 0.9, 0.75], 36));
const orbit = (u) => { const a = 0.75 - u * 1.3; return C([N[0] + Math.sin(a) * (2.3 + u * 0.5), 2.35 - u * 0.25, N[2] + Math.cos(a) * (2.3 + u * 0.5)], [1.3, 2.12 - u * 0.05, 0.42], 36); };
const SHOTS = [
  [0, (u, t, f) => C([f.x + 1.5 - u * 0.5, 1.25, 7.0 - u], [f.x + 0.5, 1.4, 0.6], 46)],
  [1.5, (u, t, f) => C([f.x + 2.2 - u * 0.2, 1.05, 3.4 - u * 0.35], [f.x + 0.1, 0.95, 1.05], 37)],
  [3.15, go(C([0.1, 1.45, 5.6], [0.25, 1.35, 0.4]), C([0.2, 1.25, 4.7], [0.25, 1.15, 0.6]))],
  [4.45, weaveClose],
  [6.3, seatClose],
  [7.4, wideNest],
  [S.storm, wideTree],
  [9.6, tornClose],
  [11.4, (u) => C([2.5 - u * 0.35, 1.7 - u * 0.35, 3.2 - u * 0.4], [1.25, lerp(0.8, 0.12, ease(u * 1.4)), 0.6], 36)],
  [S.see, go(C([2.4, 1.2, 4.3], [0.8, 0.62, 1.05], 37), C([2.1, 1.05, 3.8], [0.8, 0.6, 1.05], 36))],
  [S.say, go(C([1.9, 0.95, 3.9], [0.74, 0.76, 1.15], 33), C([1.75, 0.9, 3.5], [0.74, 0.78, 1.15], 32))],
  [S.said, perchClose],
  [S.brave, go(C([1.45, 2.8, 2.15], [1.07, 2.82, 0.22], 32), C([1.5, 2.75, 2.05], [1.12, 2.82, 0.25], 32))],
  [S.gather, (u, t) => { const p = bp(t); return C([1.7, 2.5, 3.7 - u * 1.0], [lerp(p[0], 1.32, ease(u * 3 - 2)), lerp(p[1], 2.4, ease(u * 3 - 2)), lerp(p[2], 0.45, ease(u * 3 - 2))], 44); }],
  [S.weave, orbit],
  [S.gust2, go(C([1.7, 1.7, 6.2], [0.65, 1.4, 0.2], 48), C([1.4, 1.5, 5.2], [0.75, 1.6, 0.3], 48))],
  [26.3, tornClose],
  [S.again, weaveSide],
  [S.watch, wideNest],
  [31.6, seatMid],
  [S.quote, weaveClose],
  [36.0, seatClose],
  [S.still, orbit],
  [S.why, go(C([1.5, 1.15, 4.2], [0.55, 1.0, 1.2], 33), C([1.3, 1.12, 3.6], [0.55, 1.08, 1.2], 32))],
  [S.remember, go(C([0.15, 1.15, 4.8], [-0.35, 0.98, 1.2], 36), C([-0.05, 1.1, 4.3], [-0.35, 1.02, 1.2], 36))],
  [S.rise, go(C([-0.9, 1.0, 4.4], [-0.35, 0.9, 1.2], 36), C([-0.75, 1.05, 3.8], [-0.35, 1.05, 1.2], 36))],
  [S.bird, go(C([2.45, 2.2, 3.1], [1.38, 2.0, 0.45], 36), C([2.2, 2.2, 2.7], [1.36, 2.05, 0.45], 36))],
  [S.because, (u) => C([lerp(3.7, 4.8, ease(u)), lerp(2.1, 2.9, ease(u)), 0.85], [lerp(-1.5, -4.0, ease(u)), lerp(1.45, 1.2, ease(u)), 0.9], lerp(46, 50, u))],
];
const shotAt = (t, f) => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; const [t0, fn] = SHOTS[i], t1 = SHOTS[i + 1]?.[0] ?? DURATION; return fn(clamp((t - t0) / (t1 - t0)), t, f); };

/* ================= weather and light ================= */
const col = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), u);
function light(t, look) {
  // dry -> storm as the wind rises; a second, shorter blow later. Changes of day happen under a white flash
  let a = MOOD.dry, b = MOOD.dry, u = 0;
  if (t >= 7.9 && t < S.see) { b = MOOD.storm; u = span(t, 7.9, 8.7); }
  else if (t >= S.see && t < S.remember) { a = MOOD.after; b = MOOD.storm; u = span(t, 25.0, 25.8) * (1 - span(t, 27.4, 28.0)); }
  else if (t >= S.remember) a = b = MOOD.dusk;
  const M = u >= 0.5 ? b : a, n = (k) => lerp(a[k], b[k], u);
  const flash = Math.max(0, 1 - Math.abs(t - 10.6) / 0.09) + 0.7 * Math.max(0, 1 - Math.abs(t - 10.87) / 0.1);
  const dim = u > 0 && u < 1 ? 1 - Math.sin(u * PI) * 0.3 : 1;
  scene.background = SKY[M.sky]; scene.environment = ENV[M.sky]; scene.environmentIntensity = 0.4; scene.backgroundIntensity = dim + flash * 1.6;
  scene.fog.color.copy(col(a.fog, b.fog, u)); scene.fog.density = n('fogD');
  hemi.color.copy(col(a.hemiS, b.hemiS, u)); hemi.groundColor.copy(col(a.hemiG, b.hemiG, u)); hemi.intensity = n('hemi') + flash * 2.5;
  sun.color.copy(col(a.sun, b.sun, u)); sun.intensity = n('sunI') + flash * 5;
  const d = mix(a.dir, b.dir, u), cx = clamp(look[0], -6, 3);
  sun.target.position.set(cx, 0.6, 0.3); sun.position.set(cx + d[0] * 18, d[1] * 18, 0.3 + d[2] * 18);
  const tint = col(a.tint, b.tint, u).lerp(new THREE.Color('#ffffff'), 0.15 + clamp(flash));
  man.traverse((o) => { if (o.material?.isMeshBasicMaterial && o.material.map && o.material.colorWrite !== false && o.material.toneMapped === false) o.material.color.copy(tint); });
  const wet = t < 8.8 ? 0 : t < S.remember ? span(t, 8.8, 12) : 0.35;
  ground.material.color.setScalar(1).multiplyScalar(1 - wet * 0.3);
  puddles.visible = t >= S.see && t < S.remember; puddles.scale.y = 1;
  sprouts.visible = t >= S.remember;
  bolt.visible = flash > 0.15;
  const gust = bump(t, 8.0, 12.4, 0.8) + 0.8 * bump(t, 25.0, 28.0, 0.6);
  wind.time.value = t; wind.power.value = n('wind') + gust * 0.25 * Math.sin(t * 2.7);
  return {mood: M, gust, flash};
}
let greenNow = -1;

/* ================= draw one frame ================= */
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 400);
const out = document.createElement('canvas'); out.width = Math.round(W * SCALE); out.height = Math.round(H * SCALE); const o = out.getContext('2d');
const FADES = [S.see, S.remember];
window.frame = (t) => {
  NOW = farmer(t);
  man.position.set(NOW.x, 0, NOW.z); man.userData.facing = NOW.facing;
  hoe.visible = t >= 3.05 && t < 50.1;
  const shot = shotAt(t, NOW), shake = bump(t, 10.55, 11.45, 0.05) * 0.035 * Math.max(0, 1 - (t - 10.55));
  camera.position.set(shot.pos[0] + Math.sin(t * 71) * shake, shot.pos[1] + Math.sin(t * 89) * shake, shot.pos[2]); camera.fov = shot.fov; camera.updateProjectionMatrix(); camera.lookAt(...shot.look); camera.updateMatrixWorld();
  const env = light(t, shot.look);
  const green = env.mood.green; if (green !== greenNow) { greenNow = green; tintGrass(green); }
  man.userData.update(t, camera);
  // nests: the first is torn down by the wind, the second by the next one, the third is finished
  const dmg = damage(t), mb = midBuild(t), fr = fresh(t);
  oldNest.userData.noStub = mb > 0.2; oldNest.userData.set(build(Math.min(t, S.storm)), dmg, t, bump(t, 8.2, 12.2, 0.6));
  midNest.visible = mb > 0; if (mb > 0) { midNest.userData.noStub = fr > 0.2; midNest.userData.set(mb, midDamage(t), t, bump(t, 25.1, 27.7, 0.4)); }
  newNest.visible = fr > 0; if (fr > 0) newNest.userData.set(fr, 0, t, 0);
  const B = birdAt(t); bird.position.copy(B.p); bird.rotation.y = B.yaw; bird.userData.pose(B.o);
  rainUpdate(t, camera.position, bump(t, 8.6, 12.5, 0.8) + 0.5 * bump(t, 25.4, 27.8, 0.6));
  leavesUpdate(t, env.gust);
  renderer.render(scene, camera);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = 'saturate(1.1) contrast(1.04)'; o.drawImage(renderer.domElement, 0, 0);
  o.globalCompositeOperation = 'screen'; o.globalAlpha = 0.16; o.filter = `blur(${22 * SCALE}px) brightness(0.68) contrast(1.9) saturate(1.3)`; o.drawImage(renderer.domElement, 0, 0);
  o.filter = 'none';
  const warm = t >= S.remember ? ['#ff9440', 0, 0.45] : t < 7.9 ? ['#ffd890', 0, 0.28] : null;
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
