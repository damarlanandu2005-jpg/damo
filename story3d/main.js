// Story, acting, camera. Everything depends only on the time, so any machine can draw any frame.
import {THREE, scene, SKY, X, mat, add, box, cyl, group, wood, canvasTex, glowSprite, lights, bankDoors, barrel, barrelLid, gold, jailDoor, hemi, sun, TIMES} from './world.js';
import {CAST, FACE, face, drawStick, drawDog, drawBee, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {LINES, WORDS, DURATION, L, wordAt} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.15;
const pm = new THREE.PMREMGenerator(renderer);
const ENV = Object.fromEntries(Object.entries(SKY).map(([k, t]) => [k, pm.fromEquirectangular(t).texture]));
const rr = (i, k) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5; return s - Math.floor(s); };

/* ================= actors: drawn cards standing in the 3D world ================= */
const CW = 2.4, CH = 2.4, FOOT = 0.12;
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(30,8,30,.75)'); g.addColorStop(0.6, 'rgba(30,8,30,.4)'); g.addColorStop(1, 'rgba(30,8,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const actors = [];
function actor(ppu, copies = 1) {
  const cv = document.createElement('canvas'); cv.width = CW * ppu; cv.height = CH * ppu; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.04, toneMapped: false, fog: false});
  const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const make = () => { const root = group(); const card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), m); card.position.y = CH / 2 - FOOT; card.castShadow = true; card.customDepthMaterial = depth; root.add(card);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; root.add(blob); root.visible = false; return {root, card, blob}; };
  const a = {cv, g, tx, m, ppu, parts: [...Array(copies)].map(make), draw: null};
  actors.push(a); return a;
}
// place(actor, x, y, z, drawFn): drawFn gets the canvas with origin at the feet, y up
function place(a, x, y, z, fn, o = {}) {
  const p = a.parts[o.copy ?? 0]; p.root.visible = true; p.root.position.set(x, y, z); p.root.scale.setScalar(o.s ?? 1); p.blob.visible = o.blob ?? true;
  if (fn) { const g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.cv.width, a.cv.height); g.translate(a.cv.width / 2, a.cv.height - FOOT * a.ppu); g.scale(a.ppu * (o.flip ? -1 : 1), -a.ppu); g.lineJoin = g.lineCap = 'round'; fn(g); a.tx.needsUpdate = true; }
}
const A = {hero: actor(520), banker: actor(520), sheriff: actor(380), rich: actor(380), woman: actor(340), man: actor(340), kid: actor(300), g0: actor(300, 5), g1: actor(300, 5),
  gang: [0, 1, 2, 3, 4].map(() => actor(340)), dog: actor(380)};
const person = (key, a, x, y, z, pose, o = {}) => place(a, x, y, z, (g) => { if (o.spin) { g.translate(0, 0.7); g.rotate(o.spin); g.translate(0, -0.7); } drawStick(g, CAST[key], pose); }, o);

// walking legs and swinging arms, driven by distance so the feet do not slide
function walking(dist, o = {}) {
  const p = dist / 0.5 * Math.PI, s = Math.sin(p), c = Math.cos(p), run = o.run ?? 0;
  return rest({yaw: 0.7, lean: 0.08 + run * 0.18, hip: [0, 0.45 + Math.abs(c) * 0.035], fA: [s * 0.2, 0.02 + Math.max(0, c) * (0.1 + run * 0.08)], fB: [-s * 0.2, 0.02 + Math.max(0, -c) * (0.1 + run * 0.08)], kA: 1, kB: 1,
    hA: [0.1 - s * 0.25, 0.48 + run * 0.2], hB: [-0.1 + s * 0.25, 0.48 + run * 0.2], eA: 1, eB: 1, face: o.face ?? FACE.neutral});
}
const talking = (who, t) => { const w = WORDS.find((q) => q.quoted && q.who === who && t >= q.start && t < q.end); return w ? 0.25 + 0.75 * Math.abs(Math.sin((t - w.start) * 17)) : 0; };
const say = (f, who, t) => ({...f, talk: talking(who, t)});
const laughing = (key, a, x, y, z, t, i, o = {}) => { const b = Math.abs(Math.sin(t * 11 + i * 2)) * 0.035; person(key, a, x, y + b, z, rest({lean: -0.08 + Math.sin(t * 5.5 + i) * 0.06, tilt: -0.1, hA: i % 2 ? [0.3, 1.0] : [0.12, 0.5], hB: [-0.12, 0.52], eA: i % 2 ? -1 : 1, face: face(o.tears ? 'cry' : 'laugh')}), o); };

/* ---------- small drawn things held in the hand ---------- */
function jar(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(1.25, 1.25); shape(c, '#ffb51e', () => c.roundRect(-0.09, -0.085, 0.18, 0.17, 0.045), 0.022); shape(c, '#c8442c', () => c.rect(0.088, -0.062, 0.035, 0.124), 0.016); shape(c, '#fff0c4', () => c.rect(-0.05, -0.045, 0.09, 0.09), 0.01); line(c, 'rgba(255,255,255,.8)', 0.016, () => { c.moveTo(-0.065, 0.055); c.lineTo(0.04, 0.058); }); c.restore(); }
function watch(c, x, y) { line(c, '#e5b13a', 0.012, () => { c.moveTo(x, y); c.quadraticCurveTo(x - 0.1, y - 0.25, x - 0.28, y - 0.2); }); shape(c, '#ffd24a', () => c.arc(x + 0.02, y + 0.07, 0.095, 0, TAU), 0.022); shape(c, '#fffdf4', () => c.arc(x + 0.02, y + 0.07, 0.067, 0, TAU), 0.01); line(c, INK, 0.014, () => { c.moveTo(x + 0.02, y + 0.12); c.lineTo(x + 0.02, y + 0.07); c.lineTo(x + 0.062, y + 0.072); }); }
function sausage(c, x, y, a = 0.3) { c.save(); c.translate(x, y); c.rotate(a); line(c, INK, 0.095, () => { c.moveTo(-0.1, 0); c.quadraticCurveTo(0, 0.05, 0.11, 0); }); line(c, '#c8503a', 0.062, () => { c.moveTo(-0.1, 0); c.quadraticCurveTo(0, 0.05, 0.11, 0); }); line(c, '#ff9a80', 0.014, () => { c.moveTo(-0.07, 0.02); c.quadraticCurveTo(0, 0.05, 0.07, 0.02); }); c.restore(); }
function sack(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, '#c9a56a', () => { c.moveTo(-0.045, 0.1); c.bezierCurveTo(-0.22, 0.0, -0.16, -0.17, 0, -0.17); c.bezierCurveTo(0.16, -0.17, 0.22, 0.0, 0.045, 0.1); c.lineTo(0.08, 0.17); c.quadraticCurveTo(0, 0.12, -0.08, 0.17); }, 0.024); line(c, '#8a2a22', 0.028, () => { c.moveTo(-0.055, 0.1); c.lineTo(0.055, 0.1); }); shape(c, '#ffcb30', () => c.arc(0, -0.045, 0.055, 0, TAU), 0.014); c.restore(); }
function zzz(c, x, y, t) { c.save(); c.translate(x, y); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1, s = 0.035 + u * 0.06, px = u * 0.28, py = u * 0.42; c.globalAlpha = Math.sin(u * Math.PI); line(c, '#fff', 0.026, () => { c.moveTo(px - s, py + s); c.lineTo(px + s, py + s); c.lineTo(px - s, py - s); c.lineTo(px + s, py - s); }); } c.globalAlpha = 1; c.restore(); }

/* ================= props ================= */
const iron = mat('#4a4258', 0.28, 0.9), brass = mat('#ffc83a', 0.2, 0.95, {emissive: '#5a3400', emissiveIntensity: 0.4});
// the strongbox: origin at its floor centre, keyhole on the front
const chest = group();
const lidH = group(0, 0.46, -0.24, chest);
{ const body = mat('#35506a', 0.35, 0.8);
  box(0.74, 0.05, 0.48, body, 0, 0.025, 0, chest); box(0.74, 0.46, 0.05, body, 0, 0.23, 0.215, chest); box(0.74, 0.46, 0.05, body, 0, 0.23, -0.215, chest); for (const s of [-1, 1]) box(0.05, 0.46, 0.48, body, s * 0.345, 0.23, 0, chest);
  box(0.77, 0.12, 0.51, body, 0, 0.06, 0.24, lidH, 0.04);
  for (const x of [-0.27, 0.27]) { box(0.06, 0.47, 0.012, brass, x, 0.23, 0.246, chest); box(0.062, 0.13, 0.525, brass, x, 0.06, 0.24, lidH); }
  const plate = cyl(0.085, 0.085, 0.02, brass, 0, 0.27, 0.248, chest); plate.rotation.x = Math.PI / 2;
  const hole = cyl(0.026, 0.026, 0.012, mat('#0a0610', 1), 0, 0.29, 0.26, chest, 12); hole.rotation.x = Math.PI / 2; box(0.022, 0.055, 0.012, mat('#0a0610', 1), 0, 0.253, 0.26, chest); }
const stand = group(0, 0.18, -1.78); box(0.9, 0.3, 0.55, wood('#6a3a2a'), 0, 0.15, 0, stand); box(0.98, 0.05, 0.62, wood('#8a4a30'), 0, 0.31, 0, stand);
const drip = [0, 1, 2].map((i) => add(new THREE.SphereGeometry(0.028 - i * 0.004, 10, 8), mat('#ffab12', 0.08, 0.2, {emissive: '#a85a00', emissiveIntensity: 0.6}), 0, 0, 0, chest, false));
const smear = add(new THREE.SphereGeometry(0.05, 12, 10), drip[0].material, 0, 0.235, 0.255, chest, false); smear.scale.set(0.9, 1.4, 0.25);
// the hive inside
const hive = group(0, 0.1, 0, chest);
{ const comb = canvasTex(256, 256, (x) => { x.fillStyle = '#e89a1a'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 12; r++) for (let k = 0; k < 11; k++) { const cx = k * 26 + (r % 2) * 13, cy = r * 23; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(cx + 13 * Math.cos(i * 1.047 + 0.52), cy + 13 * Math.sin(i * 1.047 + 0.52)); x.closePath(); x.fillStyle = (r * 7 + k) % 3 ? '#ffc534' : '#b86a08'; x.fill(); x.strokeStyle = '#7a4206'; x.lineWidth = 3; x.stroke(); } });
  for (const x of [-0.2, 0, 0.2]) box(0.13, 0.3, 0.34, mat('#fff', 0.35, 0, {map: comb, emissive: '#8a5200', emissiveIntensity: 0.35, emissiveMap: comb}), x, 0.17, 0, hive); }
// a lock as big as a pig
const lock = group();
{ box(0.82, 0.66, 0.28, brass, 0, 0, 0, lock, 0.14); const sh = add(new THREE.TorusGeometry(0.25, 0.07, 10, 32, Math.PI), iron, 0, 0.32, 0, lock); const k = cyl(0.075, 0.075, 0.03, mat('#1a1020', 1), 0, 0.03, 0.15, lock); k.rotation.x = Math.PI / 2; box(0.06, 0.17, 0.03, mat('#1a1020', 1), 0, -0.07, 0.15, lock);
  for (const x of [-0.31, 0.31]) for (const y of [-0.23, 0.23]) add(new THREE.SphereGeometry(0.035, 8, 6), iron, x, y, 0.14, lock); }
// dynamite
const tnt = group(); for (const x of [-0.07, 0, 0.07]) cyl(0.035, 0.035, 0.32, mat('#d82c28', 0.6), x, 0, 0, tnt, 10); box(0.24, 0.05, 0.09, mat('#2a1a20'), 0, 0, 0, tnt);
const spark = glowSprite(0, 0, 0, 0.35);
// handcart on the rails
const cart = group(); const seesaw = group(0, 0.92, 0, cart); const cartWheels = [];
{ const deck = wood('#a86a3a'); box(2.3, 0.12, 1.25, deck, 0, 0.46, 0, cart); box(2.38, 0.08, 0.09, iron, 0, 0.4, 0.6, cart); box(2.38, 0.08, 0.09, iron, 0, 0.4, -0.6, cart);
  for (const x of [-0.75, 0.75]) for (const z of [-0.46, 0.46]) { const w = group(x, 0.43, z, cart); const d = cyl(0.21, 0.21, 0.07, mat('#c8442c', 0.35, 0.6), 0, 0, 0, w, 22); d.rotation.x = Math.PI / 2; for (let k = 0; k < 3; k++) box(0.34, 0.04, 0.085, brass, 0, 0, 0, w).rotation.z = k * Math.PI / 3; cartWheels.push(w); }
  box(0.14, 0.46, 0.12, iron, 0, 0.72, -0.32, cart); box(1.35, 0.07, 0.07, iron, 0, 0, -0.32, seesaw); for (const x of [-0.67, 0.67]) cyl(0.03, 0.03, 0.34, wood('#6a3a2a'), x, 0, -0.2, seesaw, 8).rotation.x = Math.PI / 2; }
// leash post
const post = group(); cyl(0.05, 0.06, 0.55, wood('#6a3a2a'), 0, 0.27, 0, post);
// bees
const beeTex = [false, true].map((angry) => canvasTex(160, 160, (x) => { x.translate(80, 84); x.scale(130, -130); drawBee(x, angry); }));
const bees = [...Array(150)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: beeTex[i % 4 ? 1 : 0], transparent: true, alphaTest: 0.1, fog: false})); s.visible = false; scene.add(s); return s; });
function swarm(t, cx, cy, cz, rx, ry, rz, n, size, from = 0) {
  for (let i = from; i < from + n && i < bees.length; i++) { const s = bees[i], a = t * (2.2 + rr(i, 1) * 2.5) + rr(i, 2) * 9, b = t * (3 + rr(i, 3) * 2) + rr(i, 4) * 9;
    s.visible = true; s.position.set(cx + Math.cos(a) * rx * (0.3 + rr(i, 5) * 0.7) + Math.sin(b * 2.3) * 0.05, cy + Math.sin(b) * ry * (0.3 + rr(i, 6) * 0.7), cz + Math.sin(a) * rz * rr(i, 7)); const k = size * (0.7 + rr(i, 8) * 0.6); s.scale.set(Math.cos(a) > 0 ? -k : k, k, 1); s.material.rotation = Math.sin(b) * 0.25; }
}
// smoke, flash and flying bits
const puffT = canvasTex(256, 256, (x) => { for (let i = 0; i < 26; i++) { const a = rr(i, 21) * 6.28, r = rr(i, 22) * 62, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r, s = 30 + rr(i, 23) * 34; const g = x.createRadialGradient(px - s * 0.25, py - s * 0.3, s * 0.1, px, py, s); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(0.6, 'rgba(205,195,220,.55)'); g.addColorStop(1, 'rgba(150,130,170,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } });
const puffs = [...Array(60)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: puffT, transparent: true, depthWrite: false})); s.visible = false; scene.add(s); return s; });
let puffN = 0;
const puff = (x, y, z, size, color, op) => { const s = puffs[puffN++ % puffs.length]; s.visible = true; s.position.set(x, y, z); s.scale.set(size, size, 1); s.material.color.set(color); s.material.opacity = op; };
const dust = (t, x, y, z, n, seed, spread = 1) => { for (let i = 0; i < n; i++) { const u = (t * 2 + rr(i, seed)) % 1; puff(x - u * 0.6 * spread + (rr(i, seed + 1) - 0.5) * 0.5, y + u * 0.35, z + (rr(i, seed + 2) - 0.5) * 0.4, 0.16 + u * 0.4, '#f0b27c', (1 - u) * 0.6); } };
const blast = glowSprite(0, 0, 0, 1);
const bits = [...Array(36)].map((_, i) => add(new THREE.BoxGeometry(0.04 + rr(i, 1) * 0.12, 0.03, 0.05), wood(i % 3 ? '#8a3a2a' : '#ffc83a'), 0, 0, 0, scene, false));
const flame = new THREE.PointLight('#ff9a3a', 0, 9, 1.6); scene.add(flame);

/* ================= the story ================= */
const P = 0.18;                                          // porch height
const T_NIGHT = L(8, 0.9), T_BOOM = wordAt(9, 'blew') + 0.35, T_SNORE = wordAt(9, 'guards') - 0.25, T_DOG = wordAt(9, 'dog') - 0.2;
const T_MORN = L(11), T_FLASH = L(15), T_RIDE = L(16), T_BACK = L(17);
const timeOfDay = (t) => t < T_NIGHT ? 'eve' : t < T_MORN ? 'night' : t >= T_FLASH && t < T_BACK ? 'night' : t >= wordAt(18, 'one') - 0.05 && t < wordAt(18, 'twice') - 0.15 ? 'night' : 'morn';
const guardSpots = [...Array(10)].map((_, i) => { const row = i < 5 ? 0 : 1, k = i % 5; return [(k - 2) * 0.82 + row * 0.4 - 0.2, 0, row ? 0.55 : -0.55]; });

function setChest(x, y, z, o = {}) { chest.visible = true; chest.position.set(x, y, z); lidH.rotation.x = -(o.open ?? 0) * 1.9; chest.rotation.set(0, 0, o.rz ?? 0); hive.visible = !!o.hive; smear.visible = o.smear ?? true; }

function bankScene(t, tod) {
  const afterBlast = t >= T_BOOM && !(t >= T_FLASH && t < T_RIDE);
  const closed = t >= L(5) && t < T_BOOM;
  for (const d of bankDoors) { const open = closed ? span(t, L(5), L(5, 0.55)) : 0; let ang = closed ? (1 - open) * 1.9 : 1.9; if (afterBlast) ang = d.s > 0 ? 2.3 : 1.55; d.hinge.rotation.y = d.s * ang; d.hinge.rotation.z = afterBlast ? d.s * 0.09 : 0; }
  // the giant lock
  const lockAt = wordAt(5, 'lock');
  lock.visible = t >= lockAt - 0.35;
  if (lock.visible) { const u = clamp((t - (lockAt - 0.35)) / 0.35); lock.position.set(0, lerp(3.2, 1.12, u * u), -2.22); lock.rotation.set(0, 0, 0); if (t >= T_BOOM) { const k = t - T_BOOM; lock.position.set(k < 0.8 ? -1.7 * k : -1.36, Math.max(0.3, 1.12 + 3.2 * k - 6 * k * k), -2.22 + Math.min(k, 0.8) * 2.3); lock.rotation.z = Math.min(k, 0.8) * 5.2; } }
  // dynamite with a burning fuse
  const lit = t >= L(9) && t < T_BOOM;
  tnt.visible = lit; spark.visible = lit; if (lit) { tnt.position.set(0.05, 0.95, -2.02); tnt.rotation.z = 0.35; spark.position.set(-0.03, 1.16, -1.98); spark.scale.setScalar(0.3 + Math.abs(Math.sin(t * 37)) * 0.3); }
  const k = t - T_BOOM;
  if (k >= 0 && k < 1.6) { blast.visible = true; blast.position.set(0, 1.1, -1.9); blast.scale.setScalar(1 + Math.min(k, 0.3) * 14); blast.material.opacity = clamp(1 - k * 2.2);
    for (let i = 0; i < 26; i++) { const a = rr(i, 31) * 6.28, v = 0.6 + rr(i, 32) * 1.9, e = 1 - Math.exp(-k * 3.5); puff(Math.cos(a) * v * e, 1 + Math.sin(a) * v * e * 0.7 + k * 0.35, -1.9 + rr(i, 33) * e * 1.2, 0.3 + e * (0.7 + rr(i, 34)), i % 3 ? '#9a8aa8' : '#ffae5a', clamp(1 - k / 1.6) * 0.95); } }
  else blast.visible = false;
  bits.forEach((b, i) => { b.visible = k >= 0 && t < T_FLASH; if (!b.visible) return; const u = Math.min(k, 0.7 + rr(i, 41) * 0.4), vx = (rr(i, 42) - 0.5) * 4, vz = 0.5 + rr(i, 43) * 2.4; b.position.set(vx * u, Math.max(P + 0.02, 1.1 + (rr(i, 44) * 3) * u - 5 * u * u), -2 + vz * u); b.rotation.set(u * 9 * rr(i, 45), u * 7, u * 8 * rr(i, 46)); });
  flame.intensity = lit ? 3 + Math.sin(t * 41) : k >= 0 && k < 0.7 ? 40 * (1 - k / 0.7) : 0; flame.position.set(0, 1.2, -1.2);
}

function act(t) {
  const tod = timeOfDay(t);
  bankScene(t, tod);
  barrelLid.position.set(X.bank + 1.62, 0.87, -1.62); barrelLid.rotation.set(0, 0, 0); gold.visible = false;
  cart.visible = false; post.visible = false; chest.visible = false; stand.visible = true; jailDoor.rotation.y = 0;
  for (const d of drip) d.visible = false;

  /* ---- lines 1 to 4: the strange act and the laughing town ---- */
  if (t < L(5)) {
    setChest(0, P + 0.335, -1.78);
    const pouring = t < L(2, 2.4);
    if (t < L(3)) {
      const wob = Math.sin(t * 3) * 0.008;
      person('hero', A.hero, -0.57, P, -1.46, rest({yaw: 0.65, lean: 0.12, tilt: 0.06, hA: [0.43, 0.7 + wob], hB: [0.3, 0.52], eA: -1, eB: -1, face: face('calm', {eye: t % 3.1 > 2.5 ? 'open' : 'line', px: 1}),
        over: (c, h) => { const [x, y] = h.A; if (!pouring) return jar(c, x, y + 0.05, 0.1); line(c, '#ffab12', 0.026, () => { c.moveTo(x + 0.1, y - 0.02); c.quadraticCurveTo(0.565, y - 0.03, 0.565, 0.58); }); jar(c, x, y + 0.04, -0.55); } }), {blob: true});
      if (pouring) drip.forEach((d, i) => { const u = (t * 1.7 + i / 3) % 1; d.visible = true; d.position.set(0.004, 0.25 - u * u * 0.25, 0.27); d.scale.set(1, 1 + u * 1.6, 1); });
    } else {
      const pat = Math.max(0, Math.sin((t - L(3, 0.3)) * 13)) * (t > L(3, 0.3) && t < L(3, 1.0) ? 0.1 : 0);
      person('hero', A.hero, -0.62, P, -1.5, rest({yaw: t < L(3, 1.0) ? 0.6 : 0, hA: t < L(3, 1.25) ? [0.4, 0.82 + pat] : [0.24, 0.5], eA: t < L(3, 1.25) ? -1 : 1, face: say(face(t < L(3, 1.2) ? 'neutral' : 'calm'), 'hero', t)}));
      if (t > L(3, 0.3) && t < L(3, 1.1)) chest.position.x = Math.sin(t * 70) * 0.006;
    }
    // the town watching and laughing
    const look = t >= L(4);
    if (t < L(2)) laughing('banker', A.banker, 0.95, 0, -0.35, t, 0, {tears: true});
    else if (t < L(3)) person('banker', A.banker, 0.7, 0, -0.45, rest({yaw: -0.5, lean: -0.05 + Math.sin(t * 9) * 0.04, hA: [0.12, 0.5], hB: [-0.5, 0.92], eB: 1, face: say(t < wordAt(2, 'hey') ? face('cry') : face('smug', {tears: 1, mouth: 'laugh'}), 'banker', t)}));
    else if (!look) person('banker', A.banker, 0.95, 0, -0.35, rest({yaw: -0.4, face: FACE.smug}));
    if (!look) { laughing('woman', A.woman, -1.35, 0, -0.1, t, 1); laughing('man', A.man, 1.75, 0, -0.8, t, 2, {flip: true}); laughing('kid', A.kid, -0.9, 0, 0.55, t, 3, {s: 0.72});
      laughing('sheriff', A.sheriff, -1.9, 0, -0.9, t, 4); laughing('rich', A.rich, 2.1, 0, 0.1, t, 5); }
    else { // everyone starts planning
      person('banker', A.banker, 0.9, 0, -0.4, rest({tilt: 0.12, hA: [0.12, 0.86], eA: -1, face: FACE.sneak}));
      person('sheriff', A.sheriff, -1.2, 0, -0.5, rest({hA: [0.36, 1.12], eA: -1, hB: [-0.2, 0.46], face: FACE.angry}));
      person('rich', A.rich, 1.9, 0, 0.2, rest({hA: [0.3, 0.8], eA: -1, face: FACE.smug}));
      person('woman', A.woman, -2.1, 0, 0.1, rest({face: FACE.shock})); person('man', A.man, 2.3, 0, -0.9, rest({face: FACE.sad})); }
  }
  /* ---- line 5: the lock ---- */
  else if (t < L(6)) {
    const lockAt = wordAt(5, 'lock');
    person('banker', A.banker, 0.86, P, -1.55, rest({yaw: -0.4, hA: t < lockAt ? [0.2, 1.25] : [0.34, 0.95], hB: t < lockAt ? [-0.62, 1.15] : [-0.26, 0.48], eA: -1, eB: 1, face: t < lockAt + 0.2 ? FACE.angry : FACE.proud}));
    if (t >= lockAt) dust(t, 0.2, P + 0.1, -2.0, 8, 51, 1.5);
  }
  /* ---- line 6: ten guards ---- */
  else if (t < L(7)) {
    const u = span(t, L(6), L(6, 1.5)), dist = (1 - u) * 2.6;
    guardSpots.forEach(([x, y, z], i) => { const a = i < 5 ? A.g0 : A.g1, copy = i % 5; if (copy === 0) person('guard', a, x - dist, y, z, u < 1 ? walking(u * 2.6) : rest({hA: t > L(6, 1.9) ? [0.2, 1.17] : [0.24, 0.46], eA: -1, face: i < 5 ? FACE.angry : FACE.neutral}), {copy}); else place(a, x - dist, y, z, null, {copy}); });
    person('sheriff', A.sheriff, 1.95, 0, 0.9, rest({yaw: -0.4, hB: [-0.46, 1.05], eB: 1, face: FACE.proud}));
  }
  /* ---- line 7: the dog ---- */
  else if (t < L(8)) {
    const x = X.rich, bark = t > wordAt(7, 'meanest') ? Math.max(0, Math.sin(t * 15)) : 0;
    place(A.dog, x + 0.45, P, -1.5, (c) => drawDog(c, {mood: 'snarl', bob: bark * 0.035, tilt: bark * 0.12, t}), {s: 1.05});
    person('rich', A.rich, x - 0.55, P, -1.65, rest({yaw: 0.3, hA: [0.42, 0.62], hB: [-0.22, 0.82], eB: -1, face: FACE.smug, over: (c, h) => line(c, '#d8332f', 0.022, () => { c.moveTo(...h.A); c.quadraticCurveTo(0.7, 0.2, 0.98, 0.4); }) }));
  }
  /* ---- line 8: asleep at home ---- */
  else if (t < L(9)) {
    const x = X.shack;
    person('hero', A.hero, x - 0.2, 0.17, -1.72, rest({hA: [0.2, 0.5], hB: [-0.2, 0.5], face: face('sleep'), over: () => {} }), {spin: Math.PI / 2 - 0.12, blob: false, s: 0.95});
    place(A.kid, x - 0.55, 1.12, -1.6, (c) => zzz(c, 0, 0.15, t), {blob: false});
  }
  /* ---- line 9: midnight ---- */
  else if (t < L(10)) {
    post.visible = true; post.position.set(2.85, 0, -0.55);
    if (t < T_BOOM + 1.1) {
      const duck = t < T_BOOM - 0.3 ? 0 : span(t, T_BOOM - 0.3, T_BOOM);
      for (let i = 0; i < 3; i++) person(i % 2 ? 'gang2' : 'gang1', A.gang[i], [-1.35, 1.35, -2.05][i] * (1 + duck * 0.15), 0, [-0.5, -0.3, 0.2][i], rest({yaw: i === 1 ? -0.5 : 0.5, hip: [0, 0.4 - duck * 0.08], lean: duck * 0.2 * (i === 1 ? 1 : -1), hA: duck ? [0.2, 1.0] : [0.34, 0.6], hB: duck ? [-0.2, 1.0] : [-0.2, 0.5], eA: -1, eB: 1, face: duck ? FACE.shock : FACE.sneak}), {flip: false});
    }
    guardSpots.slice(0, 8).forEach(([x, y, z], i) => { if (t < T_BOOM + 1.1) return; const a = i % 2 ? A.g1 : A.g0, copy = Math.floor(i / 2); const sx = -(1.0 + i * 0.4), sz = i % 2 ? 0.9 : 0.1;
      if (copy === 0) person('guard', a, sx, -0.2, sz, rest({hip: [0, 0.3], tilt: 0.3 + Math.sin(t * 2.2) * 0.07, lean: (i % 2 ? -1 : 1) * 0.12, fA: [0.4, 0.22], fB: [-0.4, 0.22], hA: [0.18, 0.32], hB: [-0.18, 0.32], face: face('sleep'), over: (c, h, head) => zzz(c, head[0] + 0.22, head[1] + 0.22, t + i) }), {copy}); else place(a, sx, -0.2, sz, null, {copy}); });
    // dog and the sausage
    const eating = t >= T_DOG, bite = span(t, T_DOG + 0.6, T_DOG + 1.2);
    place(A.dog, 2.35, 0, 0.35, (c) => { drawDog(c, {mood: bite > 0.5 ? 'happy' : 'snarl', t, tilt: bite > 0.5 ? Math.sin(t * 11) * 0.07 : 0}); if (bite > 0.5) sausage(c, 0.45, 0.44, -0.1 + Math.sin(t * 11) * 0.12); }, {flip: true, s: 0.95});
    if (eating) { const give = span(t, T_DOG, T_DOG + 0.9); person('gang2', A.gang[3], lerp(1.0, 1.25, give), 0, 0.45, rest({yaw: 0.6, lean: 0.14, hA: [lerp(0.2, 0.55, give), 0.55], eA: -1, face: FACE.sneak, over: (c, h) => { if (bite <= 0.5) sausage(c, h.A[0] + 0.06, h.A[1]); } })); }
  }
  /* ---- line 10: off down the railway ---- */
  else if (t < L(11)) {
    const u = t - L(10), go = Math.max(0, u - 1.7), cx = 0.2 + go * go * 1.15, bounce = u < 1.4 ? Math.abs(Math.sin(u * 10)) * 0.05 : 0;
    cart.visible = true; cart.position.set(cx, 0, 3.2); for (const w of cartWheels) w.rotation.z = -(cx - 0.2) / 0.21;
    seesaw.rotation.z = go > 0 ? Math.sin(u * 8) * 0.35 : 0;
    if (u < 1.5) { const k = span(t, L(10), L(10, 1.5)), z = lerp(-1.4, 2.4, k), y = lerp(P, 0.2, k) + bounce + span(t, L(10, 1.15), L(10, 1.5)) * 0.3;
      for (const s of [0, 1]) person(s ? 'gang2' : 'gang1', A.gang[s], s ? 0.55 : -0.55, y, z, rest({yaw: s ? -0.4 : 0.4, fA: [0.1 + Math.sin(u * 10) * 0.12, 0.02], fB: [-0.1 - Math.sin(u * 10) * 0.12, 0.02], hA: [0.4, 0.6], hB: [-0.4, 0.6], eA: -1, eB: 1, face: FACE.sneak}), {blob: false});
      setChest(0, y + 0.42, z + 0.05); stand.visible = false;
    } else {
      setChest(cx, 0.52, 3.15); const pump = Math.sin(u * 8);
      for (let s = 0; s < 2; s++) { const dir = s ? -1 : 1; person(s ? 'gang2' : 'gang1', A.gang[s], cx + (s ? 0.92 : -0.92), 0.52, 3.0, rest({yaw: 0.5 * dir, lean: (0.12 + pump * dir * 0.14), hip: [0, 0.43 - Math.abs(pump) * 0.03], hA: [0.34, 0.62 - pump * dir * 0.2], hB: [0.2, 0.62 - pump * dir * 0.2], eA: -1, eB: -1, face: FACE.laugh}), {flip: s === 1, blob: false}); }
      person('gang1', A.gang[2], cx + 0.32, 0.52, 2.85, rest({hA: [0.34, 1.05], eA: -1, face: FACE.laugh}), {blob: false, s: 0.92});
    }
    dust(t, cx - 1.0, 0.1, 3.3, go > 0 ? 14 : 0, 61, 3);
    place(A.dog, 2.35, 0, 0.35, (c) => { drawDog(c, {mood: 'happy', t}); sausage(c, 0.45, 0.44); }, {flip: true, s: 0.95});
  }
  /* ---- lines 11 to 13: the morning after ---- */
  else if (t < L(14)) {
    const shake = t < L(12) ? Math.sin(t * 19) * 0.035 : 0;
    if (t < L(13)) {
      const checking = t >= L(12, 0.2);
      person('hero', A.hero, -0.35 + shake, 0.04, -0.25, rest({yaw: checking ? -0.15 : 0.35, lean: checking ? 0 : -0.1, tilt: checking ? 0.08 : -0.1, fA: [0.12, checking ? 0.02 : 0.07], hA: checking ? [0.18, 0.78] : [0.3, 0.6], eA: checking ? -1 : 1, face: say(t >= wordAt(12, 'wait') ? face('calm', {eye: 'open'}) : checking ? face('neutral', {py: -1}) : FACE.flat, 'hero', t), over: (c, h) => { if (checking) watch(c, h.A[0], h.A[1]); } }));
      person('banker', A.banker, 0.43, 0, -0.3, rest({yaw: -0.65, lean: -0.14, hA: [0.1, 0.5], hB: checking ? [-0.3, 0.5] : [-0.55 + shake, 0.82], eB: 1, face: say(checking ? face('angry') : face('shout'), 'banker', t)}));
    } else {
      person('hero', A.hero, -0.55, 0, -0.25, rest({yaw: 0.8, face: face('calm', {eye: 'open', px: 1})}));
      person('banker', A.banker, 0.4, 0, -0.3, rest({yaw: 0.8, hA: [0.3, 1.1], hB: [-0.3, 1.1], eA: -1, eB: 1, face: FACE.shock}));
    }
    person('woman', A.woman, -1.65, 0, -0.9, rest({yaw: t >= L(13) ? 0.8 : 0.3, hA: [0.12, 0.88], eA: -1, face: t >= L(13) ? FACE.shock : face('sad', {tears: 1})}));
    person('sheriff', A.sheriff, 1.6, 0, -1.0, rest({yaw: t >= L(13) ? 0.8 : -0.4, face: t >= L(13) ? FACE.shock : FACE.sad}));
    person('man', A.man, -1.15, P, -1.8, rest({yaw: 0.3, face: face('sad', {tears: 1})}));
  }
  /* ---- line 14: running into jail, with company ---- */
  else if (t < T_FLASH) {
    const x = X.jail, inAt = wordAt(14, 'locked');
    const slam = span(t, inAt + 0.15, inAt + 0.45); jailDoor.rotation.y = -(1 - slam) * 1.8;
    for (let i = 0; i < 5; i++) {
      const start = x + 7 + i * 0.75, goal = x - 0.9 + i * 0.45, speed = 4.4, run = (t - L(14)) * speed, px = Math.max(goal, start - run), inside = px <= goal + 0.01;
      const z = lerp(0.4 + (i % 2) * 0.5, -2.05 - (i % 2) * 0.45, clamp((x + 1.6 - px) / 2.2));
      const k = i % 2 ? 'gang2' : 'gang1';
      if (!inside) { person(k, A.gang[i], px, 0, z, walking(run, {run: 1, face: face('scared')}), {flip: true}); dust(t, px + 0.9, 0.1, z, 3, 70 + i, -1); }
      else { const j = Math.sin(t * 17 + i * 2) * 0.03; person(k, A.gang[i], x - 1.0 + i * 0.5, P - 0.02, -1.95 - (i % 2) * 0.55, rest({lean: j * 2, hA: i % 2 ? [0.3, 1.05] : [0.18, 0.88], hB: i === 0 ? [-0.1, 0.7] : [-0.3, 1.0], eA: -1, eB: 1, face: say(face('scared', i === 2 ? {} : {mouth: 'wail'}), i === 2 ? 'gang' : '', t)})); }
    }
    const reach = span(t, L(14), inAt + 0.8);
    swarm(t, lerp(x + 7.5, x + 0.2, reach), 1.35, lerp(0.7, -0.65, reach), 1.5, 0.85, 0.5, 70, 0.15);
  }
  /* ---- line 15: how he did it (the night before the laughing) ---- */
  else if (t < T_RIDE) {
    const u = t - T_FLASH, swap = wordAt(15, 'filled') - T_FLASH - 0.2;
    const filled = u > swap + 0.9;
    setChest(0, P + 0.335, -1.78, {open: u < swap + 1.9 ? span(t, T_FLASH + 0.2, T_FLASH + 0.8) : 1 - span(t, T_FLASH + swap + 1.9, T_FLASH + swap + 2.4), hive: filled, smear: false});
    const bagU = (u * 0.75) % 1, taking = u > 0.8 && u < swap;
    person('hero', A.hero, -0.72, P, -1.55, rest({yaw: 0.55, lean: 0.1, hA: taking ? [lerp(0.62, 0.22, bagU), 0.9 + Math.sin(bagU * Math.PI) * 0.22] : u < swap + 1.9 ? [0.55, 1.0] : [0.5, 0.88], eA: -1, hB: [0.18, 0.55], face: face(u > swap + 2.0 ? 'wink' : 'sneak'),
      over: (c, h) => { if (taking) sack(c, h.A[0], h.A[1] - 0.1); else if (u >= swap && !filled) jar(c, h.A[0] + 0.05, h.A[1], -0.4); } }));
    place(A.kid, 0.42, P, -1.28, (c) => { const n = Math.min(3, Math.floor(Math.max(0, u - 0.8) * 0.75 + 0.3)); for (let i = 0; i < n; i++) sack(c, -0.18 + i * 0.2, 0.17 + (i === 1 ? 0.04 : 0), 0.9); }, {blob: false});
    if (filled) swarm(t, 0, P + 0.95 - span(t, T_FLASH + swap + 1.2, T_FLASH + swap + 2.1) * 0.42, -1.72, 0.55 - span(t, T_FLASH + swap + 1.2, T_FLASH + swap + 2.1) * 0.35, 0.32, 0.25, u < swap + 2.3 ? 28 : 0, 0.12);
  }
  /* ---- line 16: the honey runs out ---- */
  else if (t < T_BACK) {
    const out = wordAt(16, 'until') + 0.45, u = t - T_RIDE, gone = t >= out, cx = 2 + u * 1.6;
    cart.visible = true; cart.position.set(cx, 0, 3.2); for (const w of cartWheels) w.rotation.z = -cx / 0.21;
    const pump = gone ? 0 : Math.sin(u * 7); seesaw.rotation.z = pump * 0.35;
    const k = t - out, rattle = !gone ? span(t, out - 1.4, out) : 0;
    setChest(cx + Math.sin(t * 61) * 0.02 * rattle, 0.52 + Math.abs(Math.sin(t * 23)) * 0.05 * rattle, 3.2, {open: gone ? span(t, out, out + 0.2) : rattle * 0.07 * Math.abs(Math.sin(t * 19)), hive: true, smear: false});
    for (let s = 0; s < 2; s++) { const dir = s ? -1 : 1; person(s ? 'gang2' : 'gang1', A.gang[s], cx + (s ? 0.92 : -0.92), 0.52 + (gone ? Math.max(0, Math.sin(clamp(k * 2.4) * Math.PI)) * 0.4 : 0), 3.0, rest(gone ? {lean: -dir * 0.2, hA: [0.45, 1.15], hB: [-0.45, 1.1], eA: -1, eB: 1, face: FACE.scared} : {yaw: 0.5 * dir, lean: 0.12 + pump * dir * 0.14, hA: [0.34, 0.62 - pump * dir * 0.2], hB: [0.2, 0.62 - pump * dir * 0.2], eA: -1, eB: -1, face: rattle > 0.5 ? face('flat', {eye: 'wide'}) : FACE.smug}), {flip: !gone && s === 1, blob: false}); }
    if (gone) { const e = 1 - Math.exp(-k * 2.6); swarm(t, cx, 1.0 + e * 0.75, 3.35, 0.15 + e * 1.35, 0.1 + e * 0.85, 0.5 * e, Math.floor(20 + e * 90), 0.22); }
    dust(t, cx - 1.1, 0.1, 3.3, gone ? 4 : 10, 81, 3);
  }
  /* ---- lines 17 and 18: where's our gold ---- */
  else {
    const past = L(18, wordAt(18, 'one') - L(18)), tapAt = wordAt(18, 'tapped'), open = wordAt(18, 'barrel') + 0.1;
    if (t < past) {
      const k = span(t, L(18), tapAt + 0.2), hx = lerp(0.2, 0.98, k);
      const tap = t > tapAt + 0.2 && t < tapAt + 0.9 ? Math.max(0, Math.sin((t - tapAt - 0.2) * 18)) * 0.09 : 0;
      person('hero', A.hero, t < L(18) ? 0.2 : hx, t < L(18) ? 0 : lerp(0, P, k), t < L(18) ? -0.6 : lerp(-0.6, -1.4, k), k > 0 && k < 1 ? walking(k * 1.2) : rest({yaw: t < L(18) ? -0.4 : t > open + 0.9 ? 0 : 0.55, hA: t > tapAt + 0.1 && t < open + 0.9 ? [0.45, 0.76 - tap] : [0.24, 0.46], eA: -1, face: face(t > open + 0.9 ? 'wink' : 'calm')}));
      person('banker', A.banker, t < L(18) ? -0.65 : -0.35, t < L(18) ? 0 : 0, -0.7, rest({yaw: t < L(18) ? 0.5 : 0.7, hA: t < L(18) ? [0.4, 0.95] : t > open ? [0.3, 1.2] : [0.2, 0.5], hB: t < L(18) ? [-0.4, 0.95] : t > open ? [-0.3, 1.2] : [-0.2, 0.5], eA: -1, eB: 1, face: say(t >= open ? FACE.shock : face(t < L(18) ? 'shock' : 'neutral'), 'banker', t)}));
      if (t >= open) { const u = clamp((t - open) / 0.5); barrelLid.position.set(X.bank + 1.62 + u * 0.35, 0.87 + Math.sin(u * Math.PI) * 0.45 - u * 0.6, -1.62 + u * 0.3); barrelLid.rotation.z = -u * 1.9; gold.visible = true; }
      person('woman', A.woman, -1.7, 0, -1.0, rest({face: t > open ? FACE.shock : FACE.neutral}));
    } else if (t < L(18, wordAt(18, 'twice') - L(18) - 0.15)) {
      // memory of that night: the gang strolls right past the barrel
      // they walk past it on the way in, then past it again carrying the box
      const u = t - past, back = u > 1.05, gx = back ? -0.1 + (u - 1.05) * 2.1 : 2.6 - u * 2.4;
      for (let i = 0; i < 2; i++) person(i ? 'gang2' : 'gang1', A.gang[i], gx + i * 0.9, 0, -0.7, walking(u * 2.3, {face: FACE.sneak}), {flip: !back});
      if (back) setChest(gx + 0.45, 0.55 + Math.abs(Math.sin(u * 13)) * 0.04, -0.65); stand.visible = false;
    } else {
      const u = t - L(18, wordAt(18, 'twice') - L(18) - 0.15), day = true;
      barrelLid.position.set(X.bank + 1.97, 0.27, -1.32); barrelLid.rotation.z = -1.9; gold.visible = day;
      person('hero', A.hero, 0.95, P, -1.4, rest({hA: [0.46, 0.95], eA: -1, face: face('wink', {mouth: 'smirk'}), over: (c, h) => { shape(c, '#ffcb30', () => c.arc(h.A[0], h.A[1] + 0.13 + Math.abs(Math.sin(u * 3.4)) * 0.18, 0.075, 0, TAU), 0.022); } }));
      person('banker', A.banker, 0.3, 0, -0.75, rest({yaw: 0.5, tilt: 0.2, lean: -0.12, hA: [0.1, 0.4], hB: [-0.1, 0.4], face: face('shock')}));
    }
  }
}

/* ================= camera: one long moving shot ================= */
const K = [];
const key = (t, pos, look, fov = 46) => K.push({t, pos, look, fov});
// 1: start right on the keyhole, then pull back to find a laughing town
key(0, [-0.12, 1.02, 0.95], [-0.34, 0.93, -1.55], 47);
key(L(1, 1.7), [0.0, 1.08, 1.35], [-0.3, 0.95, -1.55], 46);
key(L(1, 3.4), [0.1, 1.7, 6.4], [0.0, 1.75, -1.3], 55);
key(L(1, 5.35), [0.25, 1.75, 6.7], [0.05, 1.8, -1.3], 55);
// 2: swing to the banker
key(L(2, 0.45), [0.45, 1.2, 2.6], [0.55, 0.92, -0.5], 44);
key(L(2, 4.75), [0.9, 1.1, 1.95], [0.45, 0.95, -0.5], 42);
// 3: back to the hero
key(L(3, 0.35), [0.1, 1.0, 0.75], [-0.3, 0.85, -1.6], 44);
key(L(3, 2.6), [-0.65, 1.15, 1.0], [-0.52, 1.04, -1.5], 42);
// 4: up over the town, then down to the poster
key(L(4, 1.2), [-3.4, 2.6, 8.6], [-0.4, 2.1, -2], 56);
key(L(4, 2.2), [-3.15, 1.6, 2.3], [-3.3, 1.5, -0.45], 40);
key(L(4, 4.2), [-3.2, 1.55, 1.7], [-3.3, 1.53, -0.45], 40);
// 5: the lock lands
key(L(5, 0.5), [-0.4, 1.4, 3.3], [0.26, 1.12, -2], 46);
key(L(5, 3.25), [0.55, 1.25, 2.4], [0.34, 1.1, -2], 44);
// 6: along the guards
key(L(6, 0.45), [-2.9, 1.3, 3.5], [-0.9, 0.8, -0.2], 50);
key(L(6, 2.95), [1.5, 1.5, 4.8], [0.3, 0.85, 0], 52);
// 7: fly across to the rich man's porch
key(L(7, 0.75), [X.rich + 0.9, 1.15, 4.0], [X.rich + 0.0, 1.0, -1.6], 46);
key(L(7, 3.05), [X.rich + 0.6, 0.95, 2.9], [X.rich + 0.02, 0.9, -1.5], 44);
// 8: on to the shack, in through the open front
key(L(8, 0.8), [X.shack + 0.6, 1.6, 2.9], [X.shack - 0.2, 0.95, -2], 48);
key(L(8, 2.75), [X.shack - 0.35, 1.3, 0.35], [X.shack - 0.5, 0.86, -1.9], 42);
// 9: back to the bank at midnight
key(L(9, 0.75), [0.2, 1.5, 3.6], [0, 1.0, -1.8], 50);
key(T_BOOM, [0.1, 1.3, 2.9], [0, 1.05, -2], 48);
key(T_BOOM + 0.35, [0.2, 1.6, 4.6], [0, 1.15, -2], 54);
key(T_SNORE + 0.35, [-3.4, 0.95, 3.0], [-1.9, 0.62, 0.3], 44);
key(T_DOG - 0.3, [-2.3, 0.95, 3.1], [-1.2, 0.65, 0.3], 44);
key(T_DOG + 0.4, [1.5, 0.95, 3.3], [1.75, 0.65, 0.3], 42);
key(L(9, 8.0), [1.7, 0.85, 2.8], [1.95, 0.65, 0.3], 40);
// 10: follow the box to the rails and watch it go
key(L(10, 0.6), [-1.7, 1.7, 6.9], [0.1, 1.0, 0.5], 50);
key(L(10, 1.9), [-2.0, 1.6, 7.4], [0.8, 0.9, 2.8], 50);
key(L(10, 4.35), [3.2, 2.0, 8.6], [8.5, 0.9, 2.8], 50);
// 11 to 13: morning
key(L(11, 0.7), [0.1, 1.7, 6.0], [0.05, 1.6, -0.8], 52);
key(L(11, 4.4), [0.05, 1.1, 3.5], [0.05, 0.98, -0.4], 44);
key(L(12, 0.7), [-0.5, 1.1, 1.7], [-0.3, 0.9, -0.3], 40);
key(L(12, 2.8), [-0.45, 1.15, 1.35], [-0.3, 0.95, -0.3], 38);
key(L(13, 0.8), [-1.9, 1.45, 2.9], [0.6, 1.05, -0.7], 46);
key(L(13, 2.35), [-1.0, 1.5, 3.4], [2.8, 1.05, -0.4], 48);
// 14: whip along the street to the running gang and into jail
key(L(14, 0.55), [X.jail + 2.2, 1.35, 5.0], [X.jail + 3.0, 0.95, 0], 52);
key(wordAt(14, 'locked') + 0.2, [X.jail + 1.0, 1.35, 4.2], [X.jail + 0.1, 1.0, -1.5], 48);
key(wordAt(14, 'begged'), [X.jail + 0.5, 1.2, 2.6], [X.jail - 0.05, 1.05, -2], 44);
key(L(14, 6.1), [X.jail + 0.05, 1.1, 1.65], [X.jail - 0.05, 1.05, -2], 42);
// 15: the memory, looking down into the box
key(L(15, 0.45), [0.4, 1.65, 2.6], [-0.24, 1.05, -1.7], 46);
key(wordAt(15, 'filled'), [0.2, 1.8, 1.8], [-0.28, 1.0, -1.75], 44);
key(L(15, 4.85), [0.05, 1.75, 1.55], [-0.3, 0.98, -1.75], 44);
// 16: ride beside the cart
const ride = (u) => 2 + u * 1.6;
key(L(16, 0.5), [ride(0.5) - 0.6, 1.8, 10.4], [ride(0.5), 1.3, 3.1], 50);
key(wordAt(16, 'until') + 0.2, [ride(wordAt(16, 'until') - T_RIDE) + 0.3, 1.5, 9.0], [ride(wordAt(16, 'until') - T_RIDE + 0.2), 1.15, 3.1], 48);
key(L(16, 4.35), [ride(4.4) - 0.3, 2.0, 10.4], [ride(4.4), 1.5, 3.1], 52);
// 17 and 18
key(L(17, 0.4), [-0.1, 1.2, 3.5], [-0.22, 1.02, -0.7], 44);
key(L(17, 2.3), [-0.15, 1.2, 3.1], [-0.26, 1.04, -0.7], 43);
key(L(18, 1.0), [0.55, 1.35, 2.9], [0.8, 0.9, -1.5], 46);
key(wordAt(18, 'barrel') + 0.7, [1.45, 1.8, 0.15], [1.6, 0.75, -1.62], 42);
key(wordAt(18, 'one') - 0.05, [1.55, 1.85, -0.15], [1.62, 0.78, -1.62], 40);
key(wordAt(18, 'one') + 0.45, [1.4, 1.4, 3.6], [1.45, 0.9, -1.2], 48);
key(wordAt(18, 'twice') - 0.2, [0.8, 1.4, 3.6], [0.95, 0.9, -1.2], 48);
key(wordAt(18, 'twice') + 0.45, [0.75, 1.45, 3.9], [0.8, 1.05, -1.2], 47);
key(DURATION, [0.9, 1.35, 3.1], [0.86, 1.0, -1.4], 46);
K.sort((a, b) => a.t - b.t);
// jumps in story time are hidden under the white fade: the camera jumps there too instead of flying
const JUMPS = [T_MORN, T_FLASH, T_RIDE, T_BACK, wordAt(18, 'one') - 0.05, wordAt(18, 'twice') - 0.15];
for (const j of JUMPS) { const i = K.findIndex((k) => k.t > j), a = K[i - 1], b = K[i]; K.splice(i, 0, {...a, t: j - 0.01}, {...b, t: j}); }
const mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function camAt(t) { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const a = K[i], b = K[i + 1], u = ease((t - a.t) / (b.t - a.t || 1)); return {pos: mix3(a.pos, b.pos, u), look: mix3(a.look, b.look, u), fov: lerp(a.fov, b.fov, u)}; }

/* ================= draw one frame ================= */
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 500);
const out = document.createElement('canvas'); out.width = Math.round(W * SCALE); out.height = Math.round(H * SCALE); const o = out.getContext('2d');
const acc = document.createElement('canvas'); acc.width = out.width; acc.height = out.height; const ac = acc.getContext('2d');
const FADES = [T_FLASH, T_RIDE, T_BACK, wordAt(18, 'one') - 0.05, wordAt(18, 'twice') - 0.15, T_MORN];

function setLight(t, look) {
  const tod = timeOfDay(t), T = TIMES[tod];
  let dim = 1; if (t >= L(8) && t < L(9)) { const u = (t - T_NIGHT) / 0.7; dim = 1 - 0.65 * clamp(1 - Math.abs(u)); }
  scene.background = SKY[T.sky]; scene.environment = ENV[T.sky]; scene.environmentIntensity = tod === 'night' ? 0.5 : 0.4; scene.backgroundIntensity = dim;
  scene.fog.color.set(T.fog); hemi.color.set(T.hemiS); hemi.groundColor.set(T.hemiG); hemi.intensity = T.hemi * dim; sun.color.set(T.sun); sun.intensity = T.sunI * dim;
  sun.target.position.set(look[0], 0, Math.max(look[2], -2)); sun.position.set(look[0] + T.dir[0] * 18, T.dir[1] * 18, Math.max(look[2], -2) + T.dir[2] * 18);
  for (const s of lights) s.material.opacity = T.lamp;
  // the cast keeps its own brightness and takes only a little of the place's colour
  const tint = new THREE.Color('#ffffff').lerp(new THREE.Color(T.tint), 0.85);
  if (flame.intensity > 6) tint.lerp(new THREE.Color('#ffc080'), 0.5);
  for (const a of actors) a.m.color.copy(tint).multiplyScalar(0.4 + 0.6 * dim);
  for (const s of bees) s.material.color.copy(tint);
}

window.frame = (t) => {
  for (const a of actors) for (const p of a.parts) p.root.visible = false;
  for (const s of bees) s.visible = false; for (const s of puffs) s.visible = false; puffN = 0;
  act(t);
  const shot = camAt(t), prev = camAt(Math.max(0, t - 1 / FPS));
  const speed = Math.hypot(...shot.pos.map((v, i) => v - prev.pos[i])) + Math.hypot(...shot.look.map((v, i) => v - prev.look[i]));
  setLight(t, shot.look);
  const k = t - T_BOOM, quake = k >= 0 && k < 0.7 ? (1 - k / 0.7) * 0.09 : 0;
  const lockAt = wordAt(5, 'lock'), thud = t >= lockAt && t < lockAt + 0.3 ? (1 - (t - lockAt) / 0.3) * 0.035 : 0;
  const draw = (tt) => {
    const c = camAt(tt), shake = quake + thud;
    camera.position.set(c.pos[0] + Math.sin(t * 71) * shake, c.pos[1] + Math.sin(t * 89 + 1) * shake, c.pos[2]); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(...c.look);
    for (const a of actors) for (const p of a.parts) if (p.root.visible) p.card.rotation.y = Math.atan2(c.pos[0] - p.root.position.x, c.pos[2] - p.root.position.z) * 0.8;
    renderer.render(scene, camera);
  };
  // quick moves get motion blur instead of a hard cut
  const jumping = JUMPS.some((j) => Math.abs(t - j) < 1.2 / FPS);
  const n = jumping ? 1 : speed > 0.4 ? 8 : speed > 0.2 ? 6 : speed > 0.11 ? 4 : 1;
  ac.globalAlpha = 1; ac.filter = 'none';
  for (let i = 0; i < n; i++) { draw(clamp(t + (n === 1 ? 0 : (i / (n - 1) - 0.5) / FPS * 0.9), 0, DURATION)); ac.globalAlpha = 1 / (i + 1); ac.drawImage(renderer.domElement, 0, 0); }
  const memory = (t >= T_FLASH && t < T_RIDE) || (t >= wordAt(18, 'one') - 0.05 && t < wordAt(18, 'twice') - 0.15);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = memory ? 'sepia(0.4) saturate(1.2) brightness(1.3)' : 'saturate(1.1) contrast(1.04)'; o.drawImage(acc, 0, 0);
  o.globalCompositeOperation = 'screen'; o.globalAlpha = 0.18; o.filter = `blur(${24 * SCALE}px) brightness(0.68) contrast(1.9) saturate(1.3)`; o.drawImage(acc, 0, 0);
  o.filter = 'none';
  const tod = timeOfDay(t);
  if (tod !== 'night') { o.globalAlpha = 0.38; const sg = o.createRadialGradient(tod === 'eve' ? 0 : out.width, out.height * 0.05, 0, tod === 'eve' ? 0 : out.width, out.height * 0.05, out.width * 1.15); sg.addColorStop(0, tod === 'eve' ? '#ffb468' : '#ffe0a8'); sg.addColorStop(1, '#000'); o.fillStyle = sg; o.fillRect(0, 0, out.width, out.height); }
  o.globalAlpha = 1; o.globalCompositeOperation = 'multiply'; const vg = o.createRadialGradient(out.width / 2, out.height * 0.48, out.height * 0.25, out.width / 2, out.height * 0.5, out.height * 0.68); vg.addColorStop(0, '#fff'); vg.addColorStop(1, memory ? '#8a6a52' : tod === 'night' ? '#b4a0cc' : '#a88cba'); o.fillStyle = vg; o.fillRect(0, 0, out.width, out.height);
  o.globalCompositeOperation = 'source-over';
  // soft white fade where the story jumps in time
  const f = Math.max(0, ...FADES.map((x) => 1 - Math.abs(t - x) / 0.2));
  if (f > 0) { o.globalAlpha = f * 0.85; o.fillStyle = '#fff4e0'; o.fillRect(0, 0, out.width, out.height); o.globalAlpha = 1; }
  return out.toDataURL('image/jpeg', 0.92);
};
window.frame(0);
document.body.replaceChildren(out);
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS;
window.TIMES = {words: WORDS, lines: LINES, boom: T_BOOM, snore: T_SNORE, dog: T_DOG, duration: DURATION};
window.done = true;
