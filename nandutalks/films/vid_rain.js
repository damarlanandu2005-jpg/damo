// Film 2, "the runaway umbrella": a rainy evening. The wind takes Mani's umbrella, an auto splashes him, Pushpa shelters him.
import {THREE, stage, act, mix, rest, ease, lerp, clamp, span, hash, V, canvasTex, mat, stepPose, chain, path, puffs} from './film_lib.js';
import {autoRickshaw, bicycle, streetLamp, tree, coconutPalm, planter, postBox, busShelter} from '../../assets3d/street.js';
import {cityBlock, waterTower, mobileTower, birds} from '../../assets3d/backdrop.js';
import {cat, crow} from '../../assets3d/animals.js';
import {teaStall, steam, sack} from '../../assets3d/props.js';

const DUR = 14.5, GUST = 1.2, LAND = 4.2, SPLASH = 6.25, BOLT = 10.3;
const S = stage({dur: DUR, sky: ['#141a3c', '#34457a', '#8a6a92'], cloud: 'rgba(70,74,112,.85)', cloudLit: 'rgba(150,140,180,.9)', fog: ['#4a4e78', 11, 40], hemi: ['#aab8ee', '#584a50', 1.45], sunColor: '#b8c4ff', sunPower: 1.5, sunDir: [3, 7, 6], tint: '#e0dcf0'});
const {scene, put, add, actor} = S;

/* ---------- the two umbrellas ---------- */
function umbrella(R, c1, c2) {
  const g = new THREE.Group(), top = new THREE.Group(); g.add(top);   // origin = the handle in the hand
  const H = 0.17 * R / 0.6;
  for (let i = 0; i < 10; i++) {
    const geo = new THREE.SphereGeometry(R, 6, 8, i * Math.PI / 5, Math.PI / 5, 0, Math.PI / 2); geo.scale(1, H / R * 1.7, 1);
    const m = new THREE.Mesh(geo, mat(i % 2 ? c1 : c2, {side: THREE.DoubleSide, roughness: 0.35})); m.castShadow = true; top.add(m);
    const a = i * Math.PI / 5, tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), mat('#e8c060', {metalness: 0.6})); tip.position.set(-Math.cos(a) * R, 0, Math.sin(a) * R); top.add(tip);
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, R, 4), mat('#c8ccd4', {metalness: 0.6})); rib.position.set(-Math.cos(a) * R / 2, -0.004, Math.sin(a) * R / 2); rib.rotation.set(0, a, Math.PI / 2); top.add(rib);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat('#e8c060', {metalness: 0.6})); knob.position.y = H * 1.7 + 0.015; top.add(knob);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1, 8), mat('#d8dce4', {metalness: 0.7, roughness: 0.3})); g.add(shaft);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 16, Math.PI), mat('#6a3a20')); hook.rotation.z = Math.PI; hook.position.set(0.035, -0.07, 0); g.add(hook);
  g.traverse((o) => { o.userData.air = true; });
  scene.add(g);
  // put the canopy's centre at `to` (relative to the handle) and run the shaft up to it
  const set = (to) => { top.position.copy(to); const tip = to.clone().add(new THREE.Vector3(0, H * 1.7, 0)).applyEuler(new THREE.Euler(0, 0, 0)); const len = tip.length() + 0.05; shaft.scale.y = len; shaft.position.copy(tip).multiplyScalar(0.5).addScaledVector(tip.clone().normalize(), -0.025); shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().normalize()); };
  set(new THREE.Vector3(0, 0.9, 0));
  return {g, top, shaft, hook, set};
}

/* ---------- where people are ---------- */
const maniX = (t) => path(t, [[0, -1.75], [GUST + 0.1, -0.95, 'lin'], [2.0, -0.95], [4.3, 0.22], [20, 0.22]]);
const pushX = (t) => path(t, [[6.9, 2.55], [9.1, 1.02], [20, 1.02]]);
const maniPose = (t) => chain(t, [
  [0, () => { const p = stepPose('walk', maniX(t) + 1.75, 1); return {...p, wL: [-190, -1060], gL: 'fist', bendL: -1, face: 'smile'}; }],
  [GUST + 0.08, (u) => ({...act('jumpshock', u * 1.2), yaw: 0})],
  [2.0, () => stepPose('run', maniX(t) + 0.95, 1, {face: 'shock', gR: 'open', wR: [760, -1250], bendR: 1})],
  [4.35, (u) => ({...act('hips', u), yaw: 0.55, face: u > 0.5 ? 'think' : 'tired'})],
  [SPLASH + 0.05, (u) => ({...act('scared', u), face: u < 0.5 ? 'shock' : 'sad', yaw: 0, squash: Math.max(0, 0.5 - u * 1.4)})],
  [8.6, (u) => ({...act('shy', u), yaw: 0.35})],
  [BOLT + 0.05, (u) => ({...act('scared', u), yaw: 0.55, lean: 0.1})],
  [11.45, (u) => ({...act('laugh', u), yaw: 0.3})],
  [13.0, (u) => ({...act('shy', u), yaw: 0.35, face: 'grin'})],
], 0.18);
const pushpaPose = (t) => chain(t, [
  [0, () => { const p = stepPose('walk', pushX(t) - 2.55, -1); return {...p, wR: [200, -1060], gR: 'fist', bendR: 1, face: 'smile'}; }],
  [9.0, (u) => ({...act('idle', u), yaw: -0.55, wL: [-500, -1000], gL: 'fist', bendL: -1, face: 'smile', tilt: 0.05})],
  [BOLT + 0.2, (u) => ({...act('idle', u), yaw: -0.55, wL: [-500, -1000], gL: 'fist', bendL: -1, face: u > 0.55 ? 'laugh' : 'shock', tilt: u > 0.55 ? -0.08 : 0, dy: u > 0.55 ? -Math.abs(Math.sin(u * 9)) * 26 : 0})],
  [12.6, (u) => ({...act('idle', u), yaw: -0.5, wL: [-500, -1000], gL: 'fist', bendL: -1, face: 'grin', tilt: 0.1})],
], 0.2);

let um, um2, rain, rings, frog, boat, auto, drops, flags, dust = [], lamps = [], leaves = [];
const RAIN = 1500, RINGS = 130;

function build() {
  const wet = canvasTex(512, 512, (c) => { c.fillStyle = '#4e4650'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { c.fillStyle = ['#7a6670', '#6e5e6a', '#84707a', '#695a66'][(x * 7 + y * 3 + 28) % 4]; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 64 + 2, 60, 60); c.fillStyle = 'rgba(190,200,255,.10)'; c.fillRect(x * 64 + (y % 2) * 32 + 6, y * 64 + 6, 52, 10); } }, [30, 30]);
  const flat = (w, d, m, x, y, z) => { const o = add(new THREE.PlaneGeometry(w, d), m, x, y, z); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };
  flat(60, 40, mat('#ffffff', {map: wet, roughness: 0.3, metalness: 0.15}), 0, 0, 0);
  flat(60, 2.6, mat('#2e2c3c', {roughness: 0.18, metalness: 0.35}), 0, 0.008, -3.15);
  for (let i = -14; i < 15; i++) flat(0.55, 0.07, mat('#b8b090', {roughness: 0.3}), i * 1.15, 0.024, -3.15);
  for (const z of [-1.8, -4.5]) for (let i = -30; i < 30; i++) { const k = add(new THREE.BoxGeometry(0.48, 0.09, 0.14), mat(i % 2 ? '#b8b4a8' : '#23232c', {roughness: 0.35}), i * 0.5, 0.045, z); k.castShadow = false; }
  const block = (seed, floors, w, x) => put(cityBlock(seed, floors, w, 4), x, 0, -7.5);
  block(6, 2, 5.6, -8.4); block(3, 1, 5.4, -2.7); block(4, 1, 5.4, 3.05); block(8, 2, 5.6, 8.6);
  put(cityBlock(2, 3, 5, 4), -4.5, 0, -15); put(cityBlock(5, 3, 6, 4), 5.5, 0, -16); put(waterTower(), 0.4, 0, -24, 0, 0.8); put(mobileTower(), 6, 0, -20, 0, 0.7);
  // lit shop windows across the road
  const cols = ['#f0a040', '#e85a50', '#50a8c0', '#e8d060', '#a870c0'];
  for (const [bx, seed] of [[-8.4, 2], [-2.7, 5], [2.9, 1], [8.6, 7]]) {
    add(new THREE.BoxGeometry(4.2, 1.42, 0.04), mat('#ffca70', {emissive: '#ffb050', emissiveIntensity: 0.75}), bx, 0.9, -5.4);
    for (const y of [0.78, 1.18]) { add(new THREE.BoxGeometry(4.2, 0.04, 0.2), mat('#4a2c20'), bx, y, -5.3);
      for (let i = 0; i < 17; i++) { const h = 0.13 + hash(i, seed + y * 10) * 0.18; const o = add(new THREE.BoxGeometry(0.15, h, 0.12), mat(cols[Math.floor(hash(i, seed * 3 + y * 7) * 5)]), bx - 1.92 + i * 0.24, y + 0.02 + h / 2, -5.28); o.castShadow = false; } }
    add(new THREE.BoxGeometry(4.0, 0.62, 0.3), mat(['#2a5a6a', '#6a3a34', '#3a5a34', '#5a3a6a'][seed % 4]), bx, 0.31, -5.05);
  }
  put(coconutPalm(5.0, 3), -3.3, 0, -4.9); put(coconutPalm(4.5, 6), 4.1, 0, -5.0); put(tree(0, 7), 2.9, 0, -1.6, 0, 0.68);
  put(teaStall(), -1.45, 0, -1.25, 0.18, 0.62); put(busShelter(), 4.3, 0, -1.2, -0.25, 0.7); put(postBox(), 1.75, 0, -1.45, 0, 0.8); put(planter(1.8), 0.5, 0, -1.55, 0, 0.8);
  for (const [x, z] of [[-3.0, -1.7], [1.05, -1.65], [3.7, -4.4]]) { put(streetLamp(), x, 0, z, 0, 0.78); }
  for (const [x, y, z, k, c] of [[-1.3, 1.55, -0.4, 5, '#ffb860'], [1.05, 2.9, -1.2, 6, '#ffd080'], [-3.0, 2.9, -1.2, 5, '#ffd080'], [2.6, 1.2, -4.9, 4, '#ffb860']]) { const l = new THREE.PointLight(c, k, 6.5, 1.6); l.position.set(x, y, z); scene.add(l); lamps.push(l); }
  put(cat(), -0.62, 0, -0.95, -1.3, 0.8); put(sack(0.7), -2.4, 0, -0.9); put(crow(), 2.2, 0.62, -1.52, -2.4, 0.9);
  // puddles: dark water holding the sky and the lamps
  const pud = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, 'rgba(150,160,215,.75)'); g.addColorStop(0.7, 'rgba(80,90,150,.7)'); g.addColorStop(1, 'rgba(60,60,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); for (const [x, y] of [[88, 110], [150, 140], [176, 92]]) { const r = c.createRadialGradient(x, y, 1, x, y, 26); r.addColorStop(0, 'rgba(255,205,130,.6)'); r.addColorStop(1, 'rgba(255,205,130,0)'); c.fillStyle = r; c.beginPath(); c.ellipse(x, y, 10, 34, 0, 0, 7); c.fill(); } });
  for (const [x, z, rx, rz] of [[1.5, -0.75, 0.65, 0.34], [-0.9, 1.15, 0.8, 0.42], [-2.4, 0.2, 0.55, 0.3], [2.5, 1.5, 0.7, 0.4], [0.4, -2.35, 1.2, 0.4], [-1.9, -1.55, 0.6, 0.18]]) { const o = flat(2, 2, new THREE.MeshBasicMaterial({map: pud, transparent: true, depthWrite: false}), x, 0.012, z); o.scale.set(rx, rz, 1); }
  // the stream in the gutter, with a paper boat on it
  const stream = flat(30, 0.22, new THREE.MeshStandardMaterial({color: '#6a74b8', roughness: 0.15, metalness: 0.5, transparent: true, opacity: 0.8}), 0, 0.016, -1.63);
  boat = new THREE.Group(); const paper = mat('#f8f6ee', {side: THREE.DoubleSide});
  { const hull = new THREE.Shape(); hull.moveTo(-0.16, 0.07); hull.lineTo(0.16, 0.07); hull.lineTo(0.09, 0); hull.lineTo(-0.09, 0); hull.closePath(); for (const z of [-0.04, 0.04]) add(new THREE.ShapeGeometry(hull), paper, 0, 0, z, boat);
    const sail = new THREE.Shape(); sail.moveTo(-0.07, 0.07); sail.lineTo(0.07, 0.07); sail.lineTo(0, 0.17); sail.closePath(); add(new THREE.ShapeGeometry(sail), paper, 0, 0, 0, boat); }
  boat.traverse((o) => { o.userData.air = true; }); scene.add(boat);
  // frog
  frog = new THREE.Group(); const green = mat('#6ab838', {roughness: 0.35}), pale = mat('#c8e878', {roughness: 0.4});
  const oval = (rx, ry, rz, m, x, y, z) => { const o = add(new THREE.SphereGeometry(1, 16, 12), m, x, y, z, frog); o.scale.set(rx, ry, rz); return o; };
  oval(0.1, 0.07, 0.085, green, 0, 0.07, 0); oval(0.08, 0.045, 0.07, pale, 0.025, 0.055, 0.012);
  for (const s of [-1, 1]) { oval(0.032, 0.032, 0.032, green, 0.05, 0.135, s * 0.045); oval(0.021, 0.021, 0.021, mat('#ffffff'), 0.066, 0.14, s * 0.047); oval(0.011, 0.011, 0.011, mat('#17101a'), 0.084, 0.141, s * 0.049); oval(0.07, 0.028, 0.035, green, -0.045, 0.03, s * 0.085); oval(0.02, 0.045, 0.02, green, 0.065, 0.035, s * 0.06); }
  frog.traverse((o) => { o.userData.air = true; }); scene.add(frog);
  // wind-blown leaves
  leaves = [...Array(46)].map((_, i) => { const o = add(new THREE.CircleGeometry(0.025 + hash(i, 2) * 0.022, 6), mat(['#a8a838', '#d89030', '#7a9a30', '#c86030'][i % 4], {side: THREE.DoubleSide}), 0, 0, 0); o.scale.y = 0.6; o.userData.air = true; o.castShadow = false; return o; });
  // rain and the rings it makes
  rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.005, 0.2, 0.005), new THREE.MeshBasicMaterial({color: '#c8d4ff', transparent: true, opacity: 0.55, depthWrite: false}), RAIN); rain.frustumCulled = false; rain.userData.air = true; scene.add(rain);
  rings = new THREE.InstancedMesh(new THREE.RingGeometry(0.8, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: '#c8d4ff', transparent: true, opacity: 0.4, depthWrite: false}), RINGS); rings.frustumCulled = false; rings.userData.air = true; scene.add(rings);
  drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.01, 6, 5), new THREE.MeshBasicMaterial({color: '#dce6ff', transparent: true, opacity: 0.75, depthWrite: false}), 220); drops.frustumCulled = false; drops.userData.air = true; scene.add(drops);
  um = umbrella(0.52, '#e83a4a', '#f4c030'); um2 = umbrella(0.84, '#2a9a8a', '#f4f0e0');
  auto = put(autoRickshaw(), -9, 0, -2.45, 0, 0.8); S.live.splice(S.live.indexOf(auto), 1); auto.userData.live = true;
  const head = new THREE.SpotLight('#fff0c0', 14, 6, 0.5, 0.6, 1.4); head.position.set(1.0, 0.62, 0); head.target.position.set(4, 0, 0); auto.add(head, head.target);
  dust = [puffs(scene, SPLASH, [0.25, 0.25, 0.1], {n: 12, size: 0.26, color: '#dce6ff', life: 0.5, op: 0.6}), puffs(scene, SPLASH - 0.12, [0.3, 0.12, -2.0], {n: 10, size: 0.35, color: '#dce6ff', life: 0.7}),
    puffs(scene, LAND, [1.5, 0.1, -0.75], {n: 10, size: 0.18, color: '#dce6ff'}), puffs(scene, 3.55, [1.0, 0.08, 0.35], {n: 7, size: 0.14, color: '#dce6ff'}), puffs(scene, 12.95, [0.75, 0.05, 0.8], {n: 6, size: 0.12, color: '#dce6ff'})];
}

// the runaway umbrella's handle and tilt through time
let held = null;
const FLY = [[GUST, null], [1.75, [-0.5, 2.0, -0.2], -0.8], [2.45, [0.3, 1.95, -0.3], -2.4], [3.05, [0.85, 0.95, -0.45], -3.9], [3.55, [1.1, 0.5, -0.6], -5.1], [3.9, [1.35, 0.7, -0.7], -5.9], [LAND, [1.5, 0.17, -0.75], -2 * Math.PI - Math.PI]];
const upturned = new THREE.Vector3(1.5, 0.2, -0.75);
const M = new THREE.Object3D();
function actAll(t, camera) {
  const mani = actor('mani'), pushpa = actor('pushpa');
  if (!held) {   // where the umbrella is in his hand at the moment the gust takes it
    mani.group.position.set(maniX(GUST), 0, 0); mani.update(maniPose(GUST), GUST, camera);
    const rz = -(0.18 + Math.sin(GUST * 40) * 0.06), h = mani.hand('L', -0.05);
    held = {at: h.add(V([0.05, 1.02, -0.06]).applyAxisAngle(V([0, 0, 1]), rz)), rz};
  }
  mani.group.position.set(maniX(t), 0, 0); pushpa.group.position.set(pushX(t), 0, 0); pushpa.group.visible = t > 6.9;
  mani.update(maniPose(t), t, camera); pushpa.update(pushpaPose(t), t, camera);
  // Mani's umbrella: in his hand, then taken by the wind, then upside down in the puddle
  const wind = Math.max(0, Math.sin(span(t, 0.7, 2.6) * Math.PI)) + 0.18;
  um.set(V([0, 1.0, 0]));
  if (t < GUST) { const h = mani.hand('L', -0.05); um.g.position.copy(h); um.g.rotation.set(0, 0, -span(t, 0.7, GUST) * (0.18 + Math.sin(t * 40) * 0.06)); um.set(V([0.05, 1.02, -0.06])); }
  else {
    let i = 0; while (i < FLY.length - 2 && t >= FLY[i + 1][0]) i++;
    const A = FLY[i], B = FLY[i + 1], u = clamp((t - A[0]) / (B[0] - A[0]));
    const pa = A[1] ? V(A[1]) : held.at.clone(), pb = V(B[1]), ra = A[2] ?? held.rz;
    const canopy = pa.clone().lerp(pb, u), ang = lerp(ra, B[2], u);
    um.g.rotation.set(0, 0, ang); um.set(V([0, 0.62, 0]));
    // the keys give the canopy's centre: put the handle where that works out
    um.g.position.copy(canopy).sub(V([0, 0.62, 0]).applyEuler(um.g.rotation));
    if (t >= LAND) { const w = t - LAND, hop = t > 5.0 && t < 5.5 ? Math.sin((t - 5.0) * 14) * 0.06 * (5.5 - t) : 0, hop2 = t > 12.5 && t < 13.2 ? Math.sin((t - 12.5) * 15) * 0.09 * (13.2 - t) : 0;
      um.g.rotation.set(0, 0, Math.PI + Math.sin(w * 7) * 0.2 * Math.exp(-w * 1.6) + 0.14 + hop + hop2); um.g.position.copy(upturned).sub(V([0, 0.62, 0]).applyEuler(um.g.rotation)); }
  }
  // Pushpa's umbrella: carried, then held over them both
  um2.g.visible = t > 6.9;
  { const share = ease(span(t, 8.8, 9.5)), h = pushpa.hand(t < 9.0 ? 'R' : 'L', -0.05), centre = V([lerp(pushX(t) - 0.08, 0.62, share), 1.62, lerp(-0.07, -0.07, share)]);
    um2.g.position.copy(h); um2.g.rotation.set(0, 0, 0); um2.set(centre.sub(h)); }
  // the frog: hops into the upturned umbrella, and out again at the end
  const hop = (a, b, u, hgt) => V(a).lerp(V(b), u).add(V([0, Math.sin(u * Math.PI) * hgt, 0]));
  const seat = [1.48, 0.19, -0.68];
  if (t < 4.6) frog.position.set(0.55, 0, 1.15); else if (t < 5.05) frog.position.copy(hop([0.55, 0, 1.15], seat, span(t, 4.6, 5.05), 0.55));
  else if (t < 12.5) frog.position.set(seat[0], seat[1] + Math.max(0, Math.sin(t * 7)) * 0.012, seat[2]); else if (t < 12.95) frog.position.copy(hop(seat, [0.7, 0, 0.8], span(t, 12.5, 12.95), 0.5)); else if (t < 13.35) frog.position.copy(hop([0.7, 0, 0.8], [0.15, 0, 1.2], span(t, 12.95, 13.35), 0.3)); else frog.position.set(0.15, 0, 1.2);
  frog.rotation.y = t < 5.05 ? -0.35 : t < 12.5 ? 2.6 + Math.sin(t * 1.3) * 0.3 : 3.5; frog.scale.set(1, 1 + Math.sin(t * 9) * 0.04, 1); frog.visible = t > 4.0;
  boat.position.set(-2.6 + t * 0.34, 0.02 + Math.sin(t * 6) * 0.008, -1.62); boat.rotation.z = Math.sin(t * 4.3) * 0.09; boat.rotation.y = Math.sin(t * 1.7) * 0.2;
  leaves.forEach((o, i) => { const v = 1.0 + hash(i, 3) * 1.4, x = ((hash(i, 4) * 9 + t * v + wind * 1.2 * hash(i, 7)) % 9) - 4.5, y = 0.05 + hash(i, 5) * 0.4 + wind * hash(i, 6) * 1.7 * Math.abs(Math.sin(t * 3 + i)); o.position.set(x, y, -1.2 + hash(i, 8) * 2.6); o.rotation.set(t * 6 * hash(i, 9) + i, t * 5 + i, i); });
  // rain, slanting more in the gust, and none of it under an umbrella
  const slant = 0.1 + wind * 0.28, covers = [];
  if (t < GUST + 0.1) { const c = um.g.position.clone().add(um.top.position.clone().applyEuler(um.g.rotation)); covers.push([c, 0.52]); }
  if (t > 6.9) covers.push([um2.g.position.clone().add(um2.top.position), 0.84]);
  for (let i = 0; i < RAIN; i++) {
    const sp = 6.5 + hash(i, 1) * 2.5, H = 5.5, y = H - ((hash(i, 2) * H + t * sp) % H), x = hash(i, 3) * 11 - 5.5 - (H - y) * slant + 0.6, z = -5 + hash(i, 4) * 7.6;
    const under = covers.some(([c, R]) => y < c.y + 0.1 && Math.hypot(x - c.x, z - c.z) < R);
    M.position.set(x, y, z); M.rotation.set(0, 0, -slant); M.scale.setScalar(under ? 0 : 1); M.updateMatrix(); rain.setMatrixAt(i, M.matrix);
  }
  rain.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < RINGS; i++) { const per = 0.45 + hash(i, 1) * 0.3, n = Math.floor((t + hash(i, 2) * per) / per), u = ((t + hash(i, 2) * per) % per) / per; M.position.set(hash(i, n * 3 + 1) * 7 - 3.5, 0.02, -1.5 + hash(i, n * 3 + 2) * 4.2); M.rotation.set(0, 0, 0); const r = 0.008 + u * 0.075 * (1 - u * 0.2); M.scale.set(r, 1, r); if (u > 0.92) M.scale.setScalar(0); M.updateMatrix(); rings.setMatrixAt(i, M.matrix); }
  rings.instanceMatrix.needsUpdate = true;
  // the auto, and the sheet of water it throws over him
  const ax = 0.35 + (t - SPLASH + 0.14) * 3.4; auto.position.set(ax, Math.abs(Math.sin(t * 19)) * 0.012, -2.45); auto.userData.roll(ax / 0.8);
  for (let i = 0; i < 220; i++) {
    let p = null; const a = t - (SPLASH - 0.38) - hash(i, 11) * 0.12;
    if (i < 190 && a > 0) { const T = 0.38, end = [0.22 + (hash(i, 12) - 0.5) * 0.9, 0.35 + hash(i, 13) * 1.1, 0.05 + hash(i, 14) * 0.3], st = [0.35 + (hash(i, 15) - 0.5) * 0.4, 0.05, -2.0], g = 6;
      const q = [0, 1, 2].map((k) => st[k] + (end[k] - st[k]) * a / T); q[1] += 0.5 * g * a * (T - a); if (q[1] > 0 && a < 0.9) p = q; }
    else if (i >= 190 && t > SPLASH + 0.5 && t < 8.4) { const per = 0.55, u = ((t * 1 + hash(i, 16) * per) % per) / per; p = [maniX(t) + (hash(i, 17) - 0.5) * 0.5, 0.2 + hash(i, 18) * 0.55 - u * u * 0.75, 0.07]; if (p[1] < 0.03) p = null; }
    if (p) { M.position.set(...p); M.scale.set(1, 1.5, 1); } else M.scale.setScalar(0); M.rotation.set(0, 0, 0); M.updateMatrix(); drops.setMatrixAt(i, M.matrix);
  }
  drops.instanceMatrix.needsUpdate = true;
  // far lightning: the sky swells bright and fades, never in one frame
  const flash = span(t, BOLT - 0.2, BOLT) * (1 - ease(span(t, BOLT + 0.05, BOLT + 0.75)));
  S.dome.material.color.setScalar(1 + flash * 1.6); S.hemi.intensity = 1.45 + flash * 1.5;
  lamps.forEach((l, i) => { l.intensity = [5, 6, 5, 4][i] * (0.94 + Math.sin(t * 5 + i * 2) * 0.06); });
  dust.forEach((f) => f(t));
}

const CAM = [
  [-1.0, [-1.9, 1.85, 6.4], [-1.55, 1.2, 0], 39], [0, [-1.7, 1.8, 6.1], [-1.3, 1.18, 0], 39], [1.4, [-0.9, 1.65, 6.0], [-0.75, 1.15, 0], 39], [2.7, [-0.15, 1.8, 7.4], [0.1, 1.15, 0], 41],
  [4.3, [0.65, 1.75, 6.6], [0.72, 0.95, 0], 39], [5.7, [0.6, 1.7, 7.0], [0.55, 1.0, 0], 40], [6.7, [0.3, 1.6, 6.3], [0.28, 1.05, 0], 39], [8.2, [0.8, 1.7, 7.1], [0.85, 1.1, 0], 40],
  [9.7, [0.62, 1.5, 6.2], [0.62, 1.12, 0], 38], [11.4, [0.62, 1.48, 5.6], [0.62, 1.1, 0], 38], [12.7, [0.7, 1.55, 6.2], [0.7, 0.98, 0], 38], [14.5, [0.2, 2.5, 9.4], [0.35, 1.3, 0], 41], [15.5, [0.05, 2.7, 10], [0.25, 1.35, 0], 41]];
const events = [
  ...[...Array(4)].map((_, i) => ({t: 0.1 + i * 0.29, type: 'splash', v: 0.35, pan: -0.3})), {t: 0.75, type: 'gust', d: 1.7, pan: -0.3}, {t: GUST, type: 'flap'}, {t: GUST + 0.12, type: 'surprise'},
  ...[...Array(8)].map((_, i) => ({t: 2.05 + i * 0.26, type: 'splash', v: 0.55})), {t: 2.4, type: 'flap'}, {t: 3.55, type: 'thud', v: 1.5}, {t: LAND, type: 'splash', v: 1.2, pan: 0.3},
  {t: 4.62, type: 'frog'}, {t: 5.06, type: 'pop'}, {t: 5.35, type: 'horn'}, {t: SPLASH - 0.05, type: 'splash', v: 2.4}, {t: SPLASH + 0.35, type: 'surprise'},
  ...[...Array(6)].map((_, i) => ({t: 7.15 + i * 0.31, type: 'step'})), {t: 7.4, type: 'bell'}, {t: 9.3, type: 'chime'}, {t: BOLT + 0.12, type: 'thunder'}, {t: BOLT + 0.3, type: 'surprise'}, {t: 11.2, type: 'giggle'}, {t: 11.8, type: 'giggle'}, {t: 12.5, type: 'frog'}, {t: 12.96, type: 'splash', v: 0.5}, {t: 13.35, type: 'splash', v: 0.4}, {t: 13.4, type: 'ding'}];
S.run(CAM, build, actAll, {events});
