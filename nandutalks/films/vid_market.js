// Film 1, "the mango bag": Mani's bag tears in a busy market, a dog runs off with a mango, Pushpa gets it back.
import {THREE, stage, act, mix, rest, ease, lerp, clamp, span, hash, V, canvasTex, mat, stepPose, chain, path, simulate, mango, puffs} from './film_lib.js';
import {autoRickshaw, bicycle, scooter, fruitCart, coconutCart, flowerStall, streetLamp, tree, coconutPalm, planter, postBox} from '../../assets3d/street.js';
import {cityBlock, waterTower, mobileTower, birds, kite} from '../../assets3d/backdrop.js';
import {cow, dog, pigeons, crow, cat} from '../../assets3d/animals.js';
import {suitcase, sack, bins} from '../../assets3d/props.js';

const DUR = 14.5, BURST = 1.5, GRAB = 4.35, DROP = 6.3, PICK = 7.35, GIVE = 10.0, HIT = 12.1;
const S = stage({dur: DUR, sky: ['#2f74d0', '#8cc4f4', '#e4f2fc'], fog: ['#dcecf8', 18, 55]});
const {scene, put, add, actor} = S;

/* ---------- where people are ---------- */
const maniX = (t) => path(t, [[0, -2.0], [BURST + 0.1, -0.78, 'lin'], [4.55, -0.78], [6.45, 0.42], [20, 0.42]]);
const PX_ = 1.5;   // Pushpa
const maniPose = (t) => chain(t, [
  [0, () => { const p = stepPose('walk', maniX(t) + 2.0, 1); return {...p, wL: [-430 + Math.sin(t * 6) * 25, -730], gL: 'fist', face: t > 1.2 ? 'neutral' : 'smile'}; }],
  [BURST, (u) => ({...act('jumpshock', u * 1.1), yaw: 0})],
  [2.55, (u) => ({...act('facepalm', u), yaw: 0})],
  [3.75, (u) => ({...act('point', u, {yaw: 0.55}), talk: 0})],
  [4.55, () => stepPose('run', maniX(t) + 0.78, 1, {face: 'shock'})],
  [6.45, (u) => ({...act('idle', u), yaw: 0.55, lean: 0.07, dy: Math.sin(t * 9) * 14, face: 'tired', wL: [-380, -720], wR: [380, -720]})],
  [7.9, (u) => ({...act('shy', u), yaw: 0.3})],
  [9.55, (u) => ({...act('idle', u), yaw: 0.55, face: 'grin', wR: [lerp(432, 590, ease(u * 3)), lerp(-740, -980, ease(u * 3))], gR: 'open'})],
  [10.45, (u) => ({...act('thumbsup', u), yaw: 0})],
  [HIT, (u) => ({...act('jumpshock', 0.2 + u * 0.8), yaw: 0, squash: Math.max(0, 0.9 - u * 2.2)})],
  [12.95, (u) => ({...act('laugh', u), yaw: 0})],
], 0.18);
const pushpaPose = (t) => chain(t, [
  [0, (u) => ({...act('idle', u), yaw: -0.35, face: 'smile', wR: [150, -900 + Math.sin(t * 2) * 20], wL: [-150, -880], bendL: 1, bendR: -1})],
  [BURST + 0.25, (u) => ({...act('idle', u), yaw: -0.55, face: 'shock', wL: [-90, -1180], wR: [90, -1180], gL: 'open', gR: 'open', bendL: 1, bendR: -1})],
  [2.9, (u) => ({...act('laugh', u), yaw: -0.5})],
  [4.7, (u) => ({...act('idle', u), yaw: -0.55, face: 'grin'})],
  [6.6, (u) => ({...act('bow', Math.min(u, 0.75 - Math.max(0, u - 0.75)) * 0.75), yaw: -0.55, face: 'smile', wL: [lerp(-432, -520, ease(u * 2)), lerp(-740, -420, ease(u * 2))], gL: 'open'})],
  [7.75, (u) => ({...act('idle', u), yaw: -0.55, face: 'grin', tilt: 0.06, wL: [lerp(-520, -590, ease(u * 2)), lerp(-520, -990, ease(u * 2))], gL: 'open'})],
  [10.15, (u) => ({...act('laugh', u), yaw: -0.4})],
  [HIT + 0.15, (u) => ({...act('laugh', u * 1.2), yaw: -0.5, lean: -0.1})],
], 0.2);

/* ---------- the mangoes ---------- */
const spill = [...Array(10)].map((_, i) => {
  const m = mango(0.068 + hash(i, 4) * 0.014, i); scene.add(m);
  const vel = i === 0 ? [0.85, 0.7, 0.55] : [hash(i, 1) * 1.7 - 0.85, 0.15 + hash(i, 2) * 1.3, 0.1 + hash(i, 3) * 0.75];
  const sim = simulate({t0: BURST + (i % 5) * 0.05, dur: DUR, pos: [-0.74 + (hash(i, 5) - 0.5) * 0.14, 0.4 + hash(i, 6) * 0.2, 0.14 + hash(i, 7) * 0.08], vel, r: 0.062, zMin: 0.12, zMax: 1.05, roll: 0.55});
  return {m, sim};
});
const m0 = spill[0], rest0 = m0.sim.at(GRAB);
const drop0 = simulate({t0: DROP, dur: 2, pos: [1.2, 0.34, 0.5], vel: [0.35, 0.3, -0.1], r: 0.062});
const treeFall = {x: 0.47, y: 2.5, z: 0.07, t0: HIT - Math.sqrt(2 * (2.5 - 1.43) / 6)};
const bonk = simulate({t0: HIT, dur: 3, pos: [treeFall.x, 1.43, 0.12], vel: [-0.65, 1.5, 0.55], r: 0.07, zMax: 1});
const falling = mango(0.082, 21); scene.add(falling);

/* ---------- the dog ---------- */
const DS = 0.82, mouthX = 0.55 * DS;
const dogX = (t) => path(t, [[3.2, -2.9], [GRAB - 0.05, rest0[0] - mouthX], [GRAB + 0.2, rest0[0] - mouthX], [DROP - 0.1, 0.74, 'lin'], [7.5, 0.74], [9.4, -0.62], [20, -0.62]]);
let rex, bag, torn, pg, auto, cycle, flags = [], dust = [];

function makeBag() {
  const g = new THREE.Group(), cloth = mat('#2f7a68', {roughness: 1}), dark = mat('#1e4e44', {roughness: 1});
  const body = add(new THREE.BoxGeometry(0.25, 0.23, 0.13, 6, 6, 2), cloth, 0, -0.2, 0, g), p = body.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.23 + 0.5, x = p.getX(i), z = p.getZ(i); p.setXYZ(i, x * (1.12 - 0.28 * y), p.getY(i), z * (1.15 - 0.5 * y) + (1 - y) * Math.sign(z) * 0.012 * Math.cos(x * 12)); }
  body.geometry.computeVertexNormals();
  for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.062, 0.009, 6, 20, Math.PI), dark, 0, -0.09, s * 0.036, g);
  const tx = canvasTex(256, 96, (c) => { c.fillStyle = '#f6e6b8'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#9a3a22'; c.font = '700 58px BT2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('పండ్లు', 128, 50); });
  const lab = add(new THREE.PlaneGeometry(0.17, 0.064), mat('#ffffff', {map: tx}), 0, -0.21, 0.092, g); lab.rotation.x = -0.12;
  for (const [x, y, z, i] of [[-0.055, -0.08, 0.01, 1], [0.045, -0.072, 0.02, 2], [0.0, -0.045, -0.015, 3]]) { const m = mango(0.054, i); m.position.set(x, y, z); g.add(m); }
  g.traverse((o) => { o.userData.air = true; }); scene.add(g); return g;
}
function makeTorn() {
  const g = new THREE.Group(), jute = mat('#2f7a68', {side: THREE.DoubleSide, roughness: 1});
  const shape = new THREE.Shape(); shape.moveTo(-0.09, 0); shape.lineTo(0.09, 0); shape.lineTo(0.13, -0.22); shape.lineTo(0.07, -0.17); shape.lineTo(0.035, -0.28); shape.lineTo(-0.01, -0.16); shape.lineTo(-0.065, -0.25); shape.lineTo(-0.12, -0.19); shape.closePath();
  for (const z of [-0.02, 0.025]) add(new THREE.ShapeGeometry(shape), jute, 0, -0.06, z, g);
  add(new THREE.TorusGeometry(0.07, 0.01, 6, 20, Math.PI), mat('#7a5a30'), 0, -0.065, 0, g);
  g.traverse((o) => { o.userData.air = true; }); scene.add(g); return g;
}

function build() {
  const paving = canvasTex(512, 512, (c) => { c.fillStyle = '#b8906a'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { c.fillStyle = ['#dcb98f', '#d2ad83', '#e3c29a', '#cfa57c'][(x * 7 + y * 3 + 28) % 4]; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 64 + 2, 60, 60); } for (let i = 0; i < 2500; i++) { c.fillStyle = 'rgba(90,60,40,' + hash(i, 3) * 0.25 + ')'; c.fillRect(hash(i, 1) * 512, hash(i, 2) * 512, 2, 2); } }, [30, 30]);
  const flat = (w, d, m, x, y, z) => { const o = add(new THREE.PlaneGeometry(w, d), m, x, y, z); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };
  flat(60, 40, mat('#ffffff', {map: paving}), 0, 0, 0);
  const asphalt = canvasTex(512, 512, (c) => { c.fillStyle = '#5a5662'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 7000; i++) { c.fillStyle = ['#6e6976', '#4a4652', '#807a86'][i % 3]; c.fillRect(hash(i, 5) * 512, hash(i, 6) * 512, 2, 2); } }, [20, 1]);
  flat(60, 2.6, mat('#ffffff', {map: asphalt}), 0, 0.006, -3.15);
  for (let i = -14; i < 15; i++) flat(0.55, 0.07, mat('#f3e6b8'), i * 1.15, 0.022, -3.15);
  for (const z of [-1.8, -4.5]) for (let i = -30; i < 30; i++) { const k = add(new THREE.BoxGeometry(0.48, 0.09, 0.14), mat(i % 2 ? '#f4f0e0' : '#2c2c34'), i * 0.5, 0.045, z); k.castShadow = false; }
  // shops across the road, and the city behind them
  const block = (seed, floors, w, x) => put(cityBlock(seed, floors, w, 4), x, 0, -7.5);
  block(2, 2, 5.6, -8.4); block(5, 1, 5.4, -2.7); block(1, 1, 5.4, 2.9); block(7, 2, 5.6, 8.6);
  put(cityBlock(4, 3, 5, 4), -4.5, 0, -15); put(cityBlock(6, 3, 6, 4), 5.5, 0, -16); put(waterTower(), 0.6, 0, -24, 0, 0.8); put(mobileTower(), -6, 0, -20, 0, 0.7);
  put(coconutPalm(5.2, 2), -3.4, 0, -4.9); put(coconutPalm(4.6, 5), 4.3, 0, -5.0);
  put(birds(11, 2.6, 4.6), 0.5, 0, -9); put(kite('#e83a5a', '#f4c030', 4.1), 1.6, 0, -6.5, 0, 0.8); put(kite('#2a8ad0', '#f4f0e4', 4.9, 2), -2.2, 0, -8, 0, 0.7);
  // our side of the road
  put(tree(0, 4), 0.55, 0, -1.55, 0, 0.7);
  for (let i = 0; i < 16; i++) { const m = mango(0.06, i + 30); const a = i * 2.4; m.position.set(0.55 + Math.cos(a) * (0.2 + hash(i, 8) * 0.55), 1.95 + hash(i, 9) * 0.6, -1.55 + 0.5 + Math.sin(a) * 0.25 + hash(i, 10) * 0.2); scene.add(m); }
  put(flowerStall(), 2.45, 0, -1.05, -0.2, 0.7); put(fruitCart(), -2.45, 0, -1.0, 0.25, 0.75); put(coconutCart(), 4.4, 0, -0.9, -0.4, 0.75);
  put(streetLamp(), -1.15, 0, -1.65, 0, 0.8); put(postBox(), 1.28, 0, -1.4, 0, 0.8); put(planter(1.8), -4.3, 0, -1.2);
  put(sack(0.8), -1.75, 0, -0.75); put(sack(0.65), -1.45, 0, -0.95, 0.6); put(cow(), -0.85, 0, -1.55, 0.15, 0.62); put(cat(), 2.05, 0, -0.35, -1.9, 0.8);
  const cr = put(crow(), 3.2, 1.75, -1.0, 2.4, 0.9);
  // bunting between the poles, moving in the wind
  const cols = ['#e8403a', '#f4c030', '#2a9a6a', '#2a7ad0', '#e870a0'];
  for (const [y, z, x0, x1] of [[2.85, -1.9, -4.5, 4.5], [3.35, -4.4, -6, 6]]) {
    const line = new THREE.CatmullRomCurve3([...Array(9)].map((_, i) => V([lerp(x0, x1, i / 8), y - Math.sin((i % 4) / 4 * Math.PI) * 0.22, z])));
    const tube = add(new THREE.TubeGeometry(line, 90, 0.006, 5), mat('#3a3038'), 0, 0, 0); tube.userData.air = true; tube.castShadow = false;
    for (let i = 0; i < 44; i++) { const p = line.getPoint((i + 0.5) / 44), g = new THREE.Group(); g.position.copy(p); scene.add(g);
      const tri = new THREE.Shape(); tri.moveTo(-0.075, 0); tri.lineTo(0.075, 0); tri.lineTo(0, -0.19); tri.closePath(); const f = add(new THREE.ShapeGeometry(tri), mat(cols[i % 5], {side: THREE.DoubleSide}), 0, 0, 0, g); f.userData.air = true; f.castShadow = false; flags.push(g); }
  }
  // inside the shops: lit shelves full of goods, a counter, so the fronts are not black holes
  for (const [bx, seed] of [[-8.4, 2], [-2.7, 5], [2.9, 1], [8.6, 7]]) {
    add(new THREE.BoxGeometry(4.2, 1.42, 0.04), mat('#c89a62'), bx, 0.9, -5.4);
    for (const y of [0.78, 1.18, 1.58]) { add(new THREE.BoxGeometry(4.2, 0.04, 0.22), mat('#7a4a28'), bx, y, -5.3);
      for (let i = 0; i < 19; i++) { const h = 0.14 + hash(i, seed + y * 10) * 0.18; const o = add(new THREE.BoxGeometry(0.15, h, 0.14), mat(cols[Math.floor(hash(i, seed * 3 + y * 7) * 5)]), bx - 1.98 + i * 0.22, y + 0.02 + h / 2, -5.28); o.castShadow = false; } }
    add(new THREE.BoxGeometry(4.0, 0.62, 0.3), mat(['#3a7a8a', '#a8503c', '#5a7a3a', '#8a5a9a'][seed % 4]), bx, 0.31, -5.05);
    for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 14), mat(['#e8c070', '#c86838', '#d8e0e8'][i % 3], {roughness: 0.3}), bx - 1.7 + i * 0.42, 0.71, -5.05);
  }
  // small litter on the ground: leaves and petals
  for (let i = 0; i < 90; i++) { const o = add(new THREE.CircleGeometry(0.018 + hash(i, 12) * 0.02, 6), mat(['#8a9a30', '#e8a030', '#c8402c', '#d8c060'][i % 4], {side: THREE.DoubleSide}), (hash(i, 13) - 0.5) * 8, 0.004 + (i % 5) * 0.0005, -1.5 + hash(i, 14) * 4); o.rotation.x = -Math.PI / 2; o.rotation.z = hash(i, 15) * 6; o.scale.y = 0.6; o.castShadow = false; o.userData.air = true; }
  // close to the camera: a crate of vegetables, flower pots and a drain cover, so the front of the street is not bare
  const crate = (x, z, col, n, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const w = mat('#9a6a38');
    for (const y of [0.05, 0.13]) for (const [dx, dz, sx, sz] of [[0, 0.17, 0.5, 0.025], [0, -0.17, 0.5, 0.025], [0.24, 0, 0.025, 0.34], [-0.24, 0, 0.025, 0.34]]) add(new THREE.BoxGeometry(sx, 0.055, sz), w, dx, y, dz, g);
    for (let i = 0; i < n; i++) add(new THREE.SphereGeometry(0.065, 12, 10), mat(col, {roughness: 0.55}), (hash(i, x) - 0.5) * 0.36, 0.17 + hash(i, 2) * 0.05, (hash(i, 3) - 0.5) * 0.22, g); };
  crate(-2.35, 1.25, '#d83a2c', 16, 0.35); crate(2.35, 1.35, '#7a3a8a', 14, -0.4); crate(2.75, 0.75, '#5a9a30', 14, 0.2);
  const pot = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); add(new THREE.CylinderGeometry(0.13, 0.09, 0.2, 18), mat('#b8603a'), 0, 0.1, 0, g); add(new THREE.TorusGeometry(0.13, 0.018, 8, 24), mat('#c8704a'), 0, 0.2, 0, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.02 + hash(i, 7) * 0.12; const l = add(new THREE.SphereGeometry(0.05, 8, 6), mat(i % 6 === 0 ? '#e8407a' : i % 2 ? '#3a8a30' : '#52a03a'), Math.cos(a) * r, 0.23 + hash(i, 9) * 0.14, Math.sin(a) * r, g); l.scale.set(1, 0.5, 0.7); l.rotation.set(hash(i, 1), a, hash(i, 2)); } };
  pot(-1.55, 1.45, 0.9); pot(1.95, 1.05, 1); pot(-2.9, 0.7, 1.1);
  const lid = add(new THREE.CircleGeometry(0.28, 32), mat('#6a625a', {metalness: 0.4}), 0.55, 0.016, 1.75); lid.rotation.x = -Math.PI / 2; for (let i = 1; i < 4; i++) { const r = add(new THREE.TorusGeometry(0.07 * i, 0.006, 6, 32), mat('#4a443e', {metalness: 0.4}), 0.55, 0.022, 1.75); r.rotation.x = Math.PI / 2; }
  auto = put(autoRickshaw(), -9, 0, -2.75, 0, 0.8); cycle = put(bicycle('#2a6a8a'), 9, 0, -3.8, Math.PI, 0.9);
  for (const o of [auto, cycle]) { S.live.splice(S.live.indexOf(o), 1); o.userData.live = true; }
  rex = put(dog(), -3, 0, 0.5, 0, DS);
  bag = makeBag(); torn = makeTorn();
  pg = put(pigeons(6, 0.42), 0.42, 0, 0.6); pg.userData.home = pg.children.slice(26).map((b) => b.position.clone());
  dust = [puffs(scene, BURST, [-0.74, 0.1, 0.25], {n: 10, size: 0.22}), puffs(scene, 2.05, [0.42, 0.1, 0.6], {n: 9, size: 0.2}), puffs(scene, 4.55, [-0.9, 0.05, 0.1]), puffs(scene, 4.95, [-0.55, 0.05, 0.1], {n: 6, size: 0.14}),
    puffs(scene, 5.45, [-0.2, 0.05, 0.1], {n: 6, size: 0.14}), puffs(scene, 6.4, [0.35, 0.05, 0.1]), puffs(scene, GRAB, [rest0[0], 0.06, rest0[2]], {n: 6, size: 0.14}), puffs(scene, HIT, [treeFall.x, 1.46, 0.15], {n: 9, size: 0.16, color: '#fff0a0', spread: 0.35}),
    puffs(scene, HIT + 0.75, [0.1, 0.06, 0.55], {n: 6, size: 0.13})];
}

function actAll(t, camera) {
  const mani = actor('mani'), pushpa = actor('pushpa');
  mani.group.position.set(maniX(t), 0, 0); pushpa.group.position.set(PX_, 0, 0);
  mani.update(maniPose(t), t, camera); pushpa.update(pushpaPose(t), t, camera);
  // the bag, then the torn bag
  const hm = mani.hand('L', 0.09);
  bag.visible = t < BURST; bag.position.copy(hm); bag.rotation.z = Math.sin(t * 6.2 * (0.77 / 0.55)) * 0.09 + (t > BURST - 0.25 ? Math.sin(t * 60) * 0.06 : 0); bag.scale.setScalar(1 + span(t, BURST - 0.35, BURST) * 0.12);
  torn.visible = t >= BURST; const fall = span(t, 3.0, 3.35);
  if (t < 3.0) { torn.position.copy(hm); torn.rotation.set(0, 0, Math.sin(t * 13) * 0.25 * Math.exp(-(t - BURST) * 1.5)); }
  else { torn.position.set(lerp(hm.x, -1.12, fall), lerp(hm.y, 0.1, fall * fall), 0.2); torn.rotation.set(-fall * 1.35, 0, fall * 0.4); }
  // mangoes
  spill.forEach(({m, sim}, i) => { const s = sim.at(t); m.visible = t >= BURST + (i % 5) * 0.05; m.position.set(s[0], s[1], s[2]); m.rotation.set(s[3], i, s[4]); });
  if (t >= GRAB && t < DROP) { m0.m.position.set(rex.position.x + mouthX + 0.01, 0.34 + Math.abs(Math.sin(t * 13)) * 0.035, rex.position.z + 0.02); m0.m.rotation.set(0, 0, 0.2); }
  else if (t >= DROP && t < PICK) { const s = drop0.at(t); m0.m.position.set(s[0], s[1], s[2]); m0.m.rotation.set(s[3], 0, s[4]); }
  else if (t >= PICK) {
    const hp = pushpa.hand('L', 0.07), from = V([drop0.end[0], drop0.end[1], drop0.end[2]]), hr = mani.hand('R', 0.08);
    hp.y += 0.07; hr.y += 0.07;
    if (t < GIVE) m0.m.position.lerpVectors(from, hp, ease(span(t, PICK, PICK + 0.18)));
    else m0.m.position.lerpVectors(hp, hr, ease(span(t, GIVE, GIVE + 0.25)));
    m0.m.rotation.set(0, 0, 0.15);
  }
  // the mango from the tree
  falling.visible = t >= treeFall.t0;
  if (t < HIT) { const u = Math.max(0, t - treeFall.t0); falling.position.set(treeFall.x, treeFall.y - 3 * u * u, treeFall.z + 0.05); falling.rotation.set(0, 0, u * 4); }
  else { const s = bonk.at(t); falling.position.set(s[0], s[1], s[2]); falling.rotation.set(s[3], 0, s[4]); }
  // the dog: legs swing while it runs
  const x = dogX(t), v = Math.abs(dogX(t + 0.03) - dogX(t - 0.03)) / 0.06, run = clamp(v / 1.2);
  rex.position.set(x, Math.abs(Math.sin(t * 13)) * 0.06 * run, 0.5 - ease(span(t, 7.4, 8.0)) * 0.95);   // then it trots off behind them to find another mango
  rex.rotation.y = Math.PI * (ease(span(t, 7.4, 7.9)) - ease(span(t, 9.4, 10.0)));
  for (let i = 0; i < 4; i++) rex.children[i].rotation.z = Math.sin(t * 13 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.75 * run;
  rex.visible = t > 3.2;
  // pigeons take off when the mangoes reach them
  pg.children.slice(26).forEach((b, i) => { const u = t - 2.02 - i * 0.07; if (u <= 0) return; const h = pg.userData.home[i], dirx = i % 3 === 0 ? -1 : 1, {wings, trunk, neck} = b.userData.parts;
    b.position.set(h.x + dirx * (0.5 + hash(i, 20) * 0.6) * u, h.y + u * 1.1 + u * u * 0.55, h.z - u * (0.25 + hash(i, 21) * 0.7)); b.rotation.y = dirx > 0 ? 0.25 : Math.PI - 0.25; trunk.rotation.z = 0.35; neck.rotation.z = 0; wings.forEach((w, k) => w.rotation.x = (k ? -1 : 1) * Math.sin(t * 38 + i) * 1.2); });
  flags.forEach((g, i) => { g.rotation.x = Math.sin(t * 4.2 + i * 0.6) * 0.38 + 0.12; g.rotation.z = Math.sin(t * 3.1 + i * 0.4) * 0.12; });
  const ax = -7.5 + (t - 1.8) * 2.9; auto.position.x = ax; auto.position.y = Math.abs(Math.sin(t * 19)) * 0.012; auto.userData.roll(ax / 0.8);
  const cx = 6.5 - (t - 6.2) * 1.5; cycle.position.x = cx; cycle.userData.roll((6.5 - cx) / 0.9);
  dust.forEach((f) => f(t));
}

// camera: time, position, look-at, fov
const CAM = [
  [-1.0, [-2.0, 2.05, 6.6], [-1.55, 1.19, 0], 38], [0, [-1.8, 2.00, 6.3], [-1.35, 1.17, 0], 38], [1.5, [-0.8, 1.75, 5.7], [-0.62, 0.99, 0], 38], [2.6, [-0.35, 1.80, 6.3], [-0.35, 1.07, 0], 39],
  [3.9, [-0.25, 2.15, 7.9], [-0.25, 1.22, 0], 40], [5.3, [0.45, 2.00, 7.2], [0.35, 1.09, 0], 39], [7.0, [1.15, 1.75, 6.3], [0.98, 1.03, 0], 38], [9.0, [0.85, 1.65, 5.7], [0.96, 1.13, 0], 37],
  [11.2, [0.7, 1.75, 6.4], [0.8, 1.32, 0], 39], [12.6, [0.55, 1.70, 5.9], [0.78, 1.23, 0], 38], [14.5, [0.15, 2.80, 9.6], [0.4, 1.42, 0], 41], [15.5, [0.0, 3.00, 10.2], [0.3, 1.47, 0], 41]];
const events = [
  ...[...Array(5)].map((_, i) => ({t: 0.12 + i * 0.29, type: 'step'})), {t: BURST - 0.12, type: 'rip'},
  ...spill.flatMap(({sim}) => sim.hits.slice(0, 3).map(([t, v]) => ({t, type: 'thud', v}))), ...bonk.hits.slice(0, 3).map(([t, v]) => ({t, type: 'thud', v})),
  {t: BURST + 0.02, type: 'surprise'}, {t: 2.02, type: 'wings'}, {t: 2.3, type: 'horn'}, {t: 3.45, type: 'bark'}, {t: 3.7, type: 'bark'},
  ...[...Array(7)].map((_, i) => ({t: 4.6 + i * 0.26, type: 'run'})), {t: GRAB, type: 'pop'}, {t: DROP + 0.05, type: 'bark'}, {t: 6.7, type: 'pant'}, {t: 7.1, type: 'pant'},
  {t: PICK, type: 'pop'}, {t: 7.9, type: 'chime'}, {t: 8.4, type: 'bell'}, {t: GIVE, type: 'pop'}, {t: 10.5, type: 'ding'}, {t: treeFall.t0, type: 'whistle', d: HIT - treeFall.t0}, {t: HIT, type: 'bonk'}, {t: HIT + 0.5, type: 'giggle'}, {t: 13.2, type: 'giggle'}];
S.run(CAM, build, actAll, {events, shake: (t) => (t > BURST && t < BURST + 0.25 ? 0.012 * (1 - (t - BURST) / 0.25) : t > HIT && t < HIT + 0.25 ? 0.018 * (1 - (t - HIT) / 0.25) : 0)});
