// "Lightning: safe in a car, danger under a tree" (Faraday cage). Story, acting, camera and the Telugu overlays.
// Everything depends only on the time, so any frame can be rendered alone.
import {THREE, scene, SKY, SETS, hemi, sun, flash, rr, fontReady, bolt, strike, particles, setInst, along, pathTubes, rainUpdate, splashUpdate, CAR_PATHS, PLANE_PATHS, glowSprite, smokeSet, smokeUpdate, mat, ball} from './world.js';
import {CAST, FACE, face, drawStick, rest, shape, line, INK, TAU, clamp, lerp, span, ease} from './stick.js';
import {S, at, DURATION, SUBS, LINES, CUE} from './script.js';
export const FPS = 24;
const W = 1080, H = 1920;
Object.assign(CAST, {
  ravi: {hair: '#1c1418', top: 'shirt', c1: '#3a9a6a', c2: '#ffffff', stache: '#1c1418'},
  farmer: {hair: '#2a1c18', top: 'kurta', c1: '#e8d8b0', c2: '#8a5a2a', stache: '#2a1c18', hat: 'brim', hatC: '#c8a060', band: '#7a3a1a'},
  kid: {hair: '#1c1418', top: 'shirt', c1: '#f2b23a', c2: '#fff4d0'},
});

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
const pm = new THREE.PMREMGenerator(renderer);
const ENV = Object.fromEntries(Object.entries(SKY).map(([k, t]) => [k, pm.fromEquirectangular(t).texture]));
const camera = new THREE.PerspectiveCamera(44, W / H, 0.1, 600);
const V = (a) => new THREE.Vector3(...a);

/* ================= actors: drawn cards that stand in the world and turn to the camera ================= */
const CW = 2.4, CH = 2.4, FOOT = 0.12;
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,8,20,.75)'); g.addColorStop(0.6, 'rgba(10,8,20,.4)'); g.addColorStop(1, 'rgba(10,8,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const actors = {};
function actor(name, ppu = 400) {
  if (actors[name]) return actors[name];
  const cv = document.createElement('canvas'); cv.width = CW * ppu; cv.height = CH * ppu; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.04, toneMapped: false, fog: false});
  const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const root = new THREE.Group(); scene.add(root); const card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), m); card.position.y = CH / 2 - FOOT; card.castShadow = true; card.customDepthMaterial = depth; root.add(card);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; root.add(blob); root.visible = false;
  return (actors[name] = {cv, g, tx, m, ppu, root, card, blob});
}
let setX = 0, TINT = '#ffffff';
function place(name, x, y, z, fn, o = {}) {
  const a = actor(name, o.ppu); a.root.visible = true; a.root.position.set(setX + x, y, z); a.root.scale.setScalar(o.s ?? 1); a.blob.visible = o.blob ?? true;
  a.root.rotation.y = Math.atan2(camera.position.x - setX - x, camera.position.z - z) * 0.9; a.m.color.set(o.tint ?? TINT);
  const g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.cv.width, a.cv.height); g.translate(a.cv.width / 2, a.cv.height - FOOT * a.ppu); g.scale(a.ppu * (o.flip ? -1 : 1), -a.ppu); g.lineJoin = g.lineCap = 'round'; fn(g); a.tx.needsUpdate = true;
  return a;
}
const person = (key, x, y, z, pose, o = {}) => place(o.name ?? key, x, y, z, (g) => drawStick(g, CAST[key], pose), o);
function walking(dist, o = {}) {
  const p = dist / 0.5 * Math.PI, s = Math.sin(p), c = Math.cos(p);
  return rest({yaw: o.yaw ?? 0.7, lean: o.lean ?? 0.06, hip: [0, 0.45 + Math.abs(c) * 0.035], fA: [s * 0.2, 0.02 + Math.max(0, c) * 0.1], fB: [-s * 0.2, 0.02 + Math.max(0, -c) * 0.1], kA: 1, kB: 1,
    hA: o.hA ?? [0.1 - s * 0.25, 0.48], hB: o.hB ?? [-0.1 + s * 0.25, 0.48], eA: o.eA ?? 1, eB: o.eB ?? 1, face: o.face ?? FACE.neutral, over: o.over});
}
// sparks and a jagged current line drawn on a character's card
function zap(c, t, pts, col = '#fff6a0') { const r = (i) => rr(Math.floor(t * 30) + i, 7) - 0.5; c.save(); c.globalCompositeOperation = 'source-over';
  line(c, 'rgba(255,240,120,.35)', 0.09, () => { c.moveTo(...pts[0]); pts.forEach((p, i) => c.lineTo(p[0] + r(i) * 0.06, p[1])); });
  line(c, col, 0.028, () => { c.moveTo(...pts[0]); pts.forEach((p, i) => c.lineTo(p[0] + r(i) * 0.06, p[1])); });
  for (let i = 0; i < 9; i++) { const a = rr(Math.floor(t * 24), i) * TAU, d = 0.35 + rr(Math.floor(t * 24) + 3, i) * 0.25, y = 0.4 + rr(Math.floor(t * 24) + 5, i) * 0.9; line(c, i % 2 ? '#ffe24a' : '#ffffff', 0.022, () => { c.moveTo(Math.cos(a) * d * 0.7, y); c.lineTo(Math.cos(a) * d, y + Math.sin(a) * 0.12); c.lineTo(Math.cos(a) * d * 1.15, y + Math.sin(a) * 0.04); }); }
  c.restore(); }
function phone(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#1c1c24', () => c.roundRect(-0.045, -0.08, 0.09, 0.16, 0.012), 0.01); shape(c, '#8ad8ff', () => c.rect(-0.035, -0.065, 0.07, 0.125), 0.004); c.restore(); }
const smokeHead = (c, t, k) => { for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; c.globalAlpha = k * 0.5 * Math.sin(u * Math.PI); shape(c, '#8a8494', () => c.arc(Math.sin(u * 6 + i) * 0.08, 1.45 + u * 0.4, 0.05 + u * 0.07, 0, TAU), 0); } c.globalAlpha = 1; };

/* ================= 3D effects ================= */
const F = SETS.field.g.userData, ST = SETS.studio.g.userData, XR = SETS.xray.g.userData, SK = SETS.sky.g.userData;
const CAR = F.car.position, carW = (x, y, z) => V([CAR.x + x, y, CAR.z + z]);
const TREE = F.tree.position;
const fieldG = SETS.field.g, xrG = SETS.xray.g, skyG = SETS.sky.g, stG = SETS.studio.g;
const B = {
  tree1: bolt(fieldG, V([-11, 46, -14]), V([TREE.x + 0.1, 7.2, TREE.z]), 11, {r: 0.09}),
  car1: bolt(fieldG, V([9, 46, -12]), carW(-0.2, 1.7, 0.05), 23, {r: 0.09}),
  sky1: bolt(fieldG, V([-22, 80, -95]), V([2, 0, -80]), 31, {r: 0.45, iters: 8, branches: 8, impact: 16}),
  sky2: bolt(fieldG, V([26, 80, -100]), V([8, 0, -85]), 47, {r: 0.42, iters: 8, branches: 7, impact: 14}),
  tree2: bolt(fieldG, V([-4, 46, -16]), V([TREE.x - 0.1, 7.2, TREE.z]), 57, {r: 0.09}),
  xr: bolt(xrG, V([3, 40, -8]), V([-0.2, 1.7, 0.05]), 61, {r: 0.08, color: '#9ae8ff'}),
};
// field: sparks at a strike point
const sparks = particles(fieldG, 60, '#ffe890', 0.035), sparksX = particles(xrG, 60, '#bff4ff', 0.035);
function sparkBurst(m, o, t, t0, n = 50) { const d = t - t0; if (d < 0 || d > 0.9) { m.count = 0; m.instanceMatrix.needsUpdate = true; return; } const L = []; for (let i = 0; i < n; i++) { const a = rr(i, 1) * TAU, sp = 2 + rr(i, 2) * 3, up = 1.5 + rr(i, 3) * 3; L.push([o.x + Math.cos(a) * sp * d, Math.max(0.02, o.y + up * d - 4.9 * d * d), o.z + Math.sin(a) * sp * d, 1 - d]); } setInst(m, L); }
// current on the see-through car
const flowX = particles(xrG, 260, '#aef2ff', 0.045), tubesX = pathTubes(xrG, CAR_PATHS, '#6fe0ff', 0.03);
const cabinGlow = glowSprite(-0.2, 1.2, 0, 3.2, xrG, '#50ff90', 0), groundRing = [...Array(6)].map((_, i) => glowSprite(...CAR_PATHS[i].at(-1), 0.9, xrG, '#8ae8ff', 0));
// the tree: current creeping down the trunk, the side-flash jump into the man
const trunkPath = [[TREE.x + 0.05, 7.0, TREE.z + 0.1], [TREE.x + 0.15, 5.6, TREE.z + 0.35], [TREE.x + 0.22, 4.2, TREE.z + 0.42], [TREE.x + 0.3, 3.0, TREE.z + 0.48], [TREE.x + 0.36, 2.5, TREE.z + 0.5]];
const flowT = particles(fieldG, 80, '#ffb060', 0.05), tubeT = pathTubes(fieldG, [trunkPath], '#ff9a40', 0.05);
const MAN = [TREE.x + 1.0, 0, TREE.z + 0.75];   // the man right next to the trunk
const sideJump = bolt(fieldG, V([TREE.x + 0.36, 2.5, TREE.z + 0.5]), V([MAN[0] - 0.12, 1.22, MAN[2] + 0.05]), 83, {r: 0.04, iters: 4, rough: 0.25, branches: 1, impact: 1.2});
const groundGlowT = glowSprite(MAN[0], 0.05, MAN[2], 0.1, fieldG, '#ffd070', 0);
// studio rain on the umbrella
const dropM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({color: '#3fb8ff', roughness: 0.1, emissive: '#1a78c8', emissiveIntensity: 0.5}), 420); dropM.frustumCulled = false; stG.add(dropM);
const dropGlow = particles(stG, 420, '#ffe24a', 0.07);
// the plane
const plane = SK.plane, flowP = particles(plane, 220, '#cfe8ff', 0.05), tubesP = pathTubes(plane, PLANE_PATHS, '#8ad0ff', 0.035);
const exitBolt = bolt(plane, V([-6.1, 2.55, 0]), V([-16, -10, -3]), 91, {r: 0.06, branches: 2, impact: 2});
const noseBolt = bolt(plane, V([9, 15, -3]), V([5.2, -0.05, 0]), 77, {r: 0.07, branches: 3, impact: 2.2});
// the car at the end: smoke wisps from the scorch
const roofSmoke = smokeSet(fieldG, CAR.x - 0.25, 1.7, CAR.z + 0.05, 7, '#7a7680');

/* ================= camera ================= */
const SHOTS = [];
const shot = (t0, set, env, keys, how = 'whip') => SHOTS.push({t0, set, env, keys, how});
const k = (t, p, l, f = 44) => [t, p, l, f];
const cx = CAR.x, cz = CAR.z, tx = TREE.x, tz = TREE.z;
// 1. hook: tree is hit, then the car is hit
shot(0, 'field', 'storm', [k(0, [tx + 6.4, 2.6, tz + 15], [tx + 0.6, 4.0, tz], 52), k(at(2, 0.3), [tx + 5.0, 2.2, tz + 11], [tx + 0.8, 3.0, tz], 48), k(S(3) - 0.2, [tx + 4.4, 1.9, tz + 8.6], [tx + 0.8, 2.2, tz + 0.5], 46),
  k(at(3, 0.55), [cx - 3.6, 1.9, cz + 7.6], [cx, 1.2, cz], 44), k(CUE.bolt2 + 0.4, [cx - 2.2, 1.8, cz + 6.6], [cx + 0.1, 1.3, cz], 42), k(S(4) - 0.05, [cx - 1.8, 1.75, cz + 6.2], [cx + 0.1, 1.3, cz], 42)]);
shot(S(4), 'field', 'storm', [k(S(4), [cx + 1.6, 1.5, cz + 3.2], [cx + 0.1, 1.22, cz + 0.4], 36), k(S(5), [cx + 1.2, 1.45, cz + 2.9], [cx + 0.1, 1.2, cz + 0.4], 34)]);
// 2. the tyre, the sky, the tyre again
const TY = [cx + 1.35, 0.36, cz + 0.92], TL = [cx + 1.35, 0.05, cz + 0.92];
shot(S(5), 'field', 'storm', [k(S(5), [TY[0] + 2.2, 1.1, TY[2] + 3.6], TL, 38), k(at(6, 0.5), [TY[0] + 1.6, 0.95, TY[2] + 2.9], TL, 36),
  k(S(7), [TY[0] + 1.6, 0.95, TY[2] + 2.9], TL, 36), k(at(7, 0.35), [TY[0] + 1.6, 0.7, TY[2] + 2.6], [-4, 30, -60], 62), k(at(8, 0.4), [TY[0] + 1.8, 0.8, TY[2] + 2.8], [-2, 26, -60], 64),
  k(at(8, 0.55), [TY[0] + 1.7, 1.0, TY[2] + 3.0], TL, 36), k(S(9), [TY[0] + 1.5, 0.95, TY[2] + 2.7], TL, 35)]);
// 3. the umbrella
shot(S(9), 'studio', 'studio', [k(S(9), [3.4, 2.4, 7.4], [0, 1.25, 0], 40), k(at(10, 0.6), [1.2, 2.2, 6.6], [0, 1.25, 0], 40), k(S(12), [-1.0, 2.5, 6.2], [0, 1.3, 0], 40), k(S(13), [-2.6, 3.0, 6.0], [0, 1.3, 0], 42)]);
// 4. the see-through car
shot(S(13), 'xray', 'xray', [k(S(13), [6.2, 3.0, 6.6], [0, 0.9, 0], 42), k(S(15), [3.4, 2.6, 7.4], [0, 0.95, 0], 42), k(CUE.boltX + 0.3, [2.4, 2.8, 7.8], [0, 1.0, 0], 44), k(S(16), [-1.6, 2.4, 7.4], [0, 0.9, 0], 44), k(S(17), [-2.4, 2.1, 6.4], [0, 1.0, 0], 42)]);
// 5. the tree: side flash
shot(S(17), 'field', 'night', [k(S(17), [tx + 6.0, 2.4, tz + 12.5], [tx + 0.6, 3.0, tz], 48), k(S(19), [tx + 4.6, 2.4, tz + 10.4], [tx + 0.6, 3.6, tz], 50), k(CUE.boltT + 0.3, [tx + 4.6, 2.5, tz + 11.0], [tx + 0.5, 3.8, tz], 52), k(at(19, 0.3), [tx + 4.4, 2.4, tz + 10.0], [tx + 0.6, 3.2, tz], 50), k(at(19, 0.55), [tx + 4.2, 2.2, tz + 8.0], [tx + 0.7, 2.3, tz + 0.3], 46), k(S(21), [tx + 3.9, 2.0, tz + 7.2], [tx + 0.7, 2.1, tz + 0.3], 45)]);
// 6. the rules card over the car in the rain
shot(S(21), 'field', 'storm', [k(S(21), [cx + 4.8, 2.2, cz + 6.2], [cx, 1.0, cz], 44), k(S(24), [cx + 2.4, 2.5, cz + 7.2], [cx, 1.0, cz], 44)]);
// 7. the airliner (camera rides along; see planeAt)
shot(S(24), 'sky', 'sunset', [k(S(24), [4, -4.6, 24], [-0.6, 0.4, 0], 46), k(CUE.boltP - 0.4, [2.4, -3.8, 22], [0.0, 0.8, 0], 48), k(CUE.boltP + 0.8, [1.6, -3.4, 22], [-0.3, 0.9, 0], 50), k(S(26), [1.2, 0.4, 8.6], [0.4, 0.1, 0], 40), k(S(27), [-0.6, 0.5, 6.6], [0.8, 0.1, 0], 38)]);
// 8. after the storm
shot(S(27), 'field', 'clear', [k(S(27), [cx + 3.6, 4.0, cz + 7.4], [cx - 0.3, 1.2, cz + 0.6], 46), k(at(27, 0.55), [cx + 3.4, 3.4, cz + 7.6], [cx - 0.4, 0.9, cz + 1.0], 44), k(at(28, 0.4), [cx + 3.2, 2.6, cz + 8.2], [cx - 0.4, 0.6, cz + 1.2], 44), k(DURATION, [cx + 2.6, 2.8, cz + 9.6], [cx - 0.4, 0.7, cz + 1.2], 46)], 'fade');

function camAt(sh, t) {
  const K = sh.keys; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ease(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
  return {p: V(a[1]).lerp(V(b[1]), u), l: V(a[2]).lerp(V(b[2]), u), f: lerp(a[3], b[3], u)};
}
const planeAt = (t) => { const d = t - S(24); return V([-14 + d * 1.4, -1 + d * 0.15, 0]); };

/* ================= light for each place ================= */
const ENVS = {
  storm: {sky: 'storm', fog: ['#3a3c54', 0.011], hemi: ['#a4b0d0', '#2a2c30', 1.1], sun: ['#ffc8a0', 1.0, [0.5, 0.6, 0.7]], tint: '#e8ecf8', ei: 0.7, rain: 1},
  night: {sky: 'night', fog: ['#161c30', 0.013], hemi: ['#7a8ac0', '#1a1a22', 0.9], sun: ['#a8bcff', 0.75, [0.4, 0.7, 0.6]], tint: '#dce0f2', ei: 0.5, rain: 1},
  clear: {sky: 'clear', fog: ['#6a6a98', 0.006], hemi: ['#b8c0ec', '#4a4048', 1.2], sun: ['#ffb888', 1.7, [0.7, 0.35, 0.6]], tint: '#fff0e8', ei: 0.7, rain: 0},
  studio: {sky: 'studio', fog: ['#e0e4ee', 0.004], hemi: ['#ffffff', '#b0b4c0', 1.4], sun: ['#fff4e8', 2.1, [0.5, 0.9, 0.6]], tint: '#ffffff', ei: 0.7, rain: 0},
  xray: {sky: 'xray', fog: ['#060a16', 0.02], hemi: ['#4a6aa0', '#05060a', 0.7], sun: ['#a0c0ff', 0.6, [0.3, 0.8, 0.5]], tint: '#d6ecff', ei: 0.5, rain: 0},
  sunset: {sky: 'sunset', fog: ['#a07890', 0.003], hemi: ['#e8e4f4', '#5a4a6a', 1.2], sun: ['#ffc898', 1.8, [-0.2, 0.5, 0.9]], tint: '#fff0e4', ei: 0.85, rain: 0},
};
function light(name, setx, look) {
  const e = ENVS[name];
  scene.background = SKY[e.sky]; scene.environment = ENV[e.sky]; scene.environmentIntensity = e.ei;
  scene.fog.color.set(e.fog[0]); scene.fog.density = e.fog[1];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.target.position.set(look.x, 0.8, look.z); sun.position.copy(sun.target.position).addScaledVector(V(e.sun[2]).normalize(), 30);
  TINT = e.tint; return e;
}

/* ================= the story ================= */
const lineOf = (t) => { for (let n = LINES.length; n >= 1; n--) if (t >= S(n)) return n; return 1; };
let FLASH = 0;   // whole-frame flash 0..1 (drawn after render)
function boltAt(b, t, t0, pos, power = 1) { const s = strike(t, t0); b.userData.set(s.u, s.k); if (s.k > 0) { FLASH = Math.max(FLASH, s.k * power * (s.u >= 1 ? 1 : 0.3)); if (pos) { flash.position.copy(pos).add(V([setX, 0, 0])); flash.intensity = Math.max(flash.intensity, s.k * 300 * power); } } return s; }
const seated = (o = {}) => rest({hip: [0, 0.46], hA: [0.16, 0.62], hB: [-0.2, 0.56], eA: -1, eB: 1, ...o});
function passenger(t, o = {}) {   // Ravi in the near front seat, calm
  const look = o.look ?? 0, blink = (t % 3.7) < 0.12;
  person('ravi', CAR.x + 0.18, 0.6, CAR.z + 0.42, seated({yaw: 0.35, tilt: -0.05 + look * 0.1, face: blink ? FACE.sleep : face(o.face ?? 'calm', {py: look > 0.5 ? 1 : -1}), over: (c, h) => phone(c, h.A[0] + 0.02, h.A[1] + 0.08, 0.15)}), {s: 0.62, blob: false, ppu: 360, tint: o.tint});
}
function field(t, env) {
  const n = lineOf(t), car = F.car.userData;
  car.scorch.visible = env === 'clear'; car.door.rotation.y = 0;
  F.tree.visible = true;
  roofSmoke.visible = env === 'clear'; if (env === 'clear') smokeUpdate(roofSmoke, t, 1 - span(t, at(28, 0.5), DURATION), 1.4, 0.45);
  Object.values(B).forEach((b) => { if (b.parent === fieldG) b.userData.set(0, 0); }); sideJump.userData.set(0, 0);
  tubeT.m.opacity = 0; flowT.count = 0; groundGlowT.material.opacity = 0; sparks.count = 0;
  if (n <= 4) {   // the hook
    const s1 = boltAt(B.tree1, t, CUE.bolt1, V([TREE.x, 6, TREE.z])); boltAt(B.car1, t, CUE.bolt2, carW(0, 2.2, 0.6));
    sparkBurst(sparks, V([TREE.x + 0.1, 6.6, TREE.z]), t, CUE.bolt1 + 0.02, 40); if (t > CUE.bolt2) sparkBurst(sparks, carW(-0.2, 1.75, 0.05), t, CUE.bolt2 + 0.02, 50);
    const hit = span(t, CUE.bolt1 + 0.05, CUE.bolt1 + 0.12), red = t > CUE.bolt1 && t < at(2, 0.9) ? 0.5 + 0.5 * Math.sin(t * 40) : 0, down = span(t, at(2, 0.55), at(2, 0.9));
    const pose = t < CUE.bolt1 ? rest({yaw: 0.3, hA: [0.2, 0.62], hB: [-0.16, 0.48], eA: -1, face: face('neutral', {py: 1, px: -0.5})})
      : down < 1 ? rest({lean: -0.1 * hit, hip: [0, 0.46 - down * 0.2], hA: [0.42, 0.62 + hit * 0.25], hB: [-0.42, 0.62 + hit * 0.25], eA: -1, eB: 1, fA: [0.16, 0.02], fB: [-0.16, 0.02], face: face('shock', {sweat: 1}), over: (c) => { if (red > 0) zap(c, t, [[-0.05, 1.3], [0.05, 0.9], [-0.03, 0.5], [0.04, 0.05]]); }})
      : rest({hip: [0, 0.24], fA: [0.32, 0.02], fB: [0.12, 0.02], kA: -1, kB: -1, lean: -0.08, hA: [0.34, 0.2], hB: [-0.3, 0.2], eA: -1, eB: 1, face: face('scared', {eye: 'line', sweat: 1}), over: (c) => smokeHead(c, t, 1)});
    person('farmer', MAN[0], 0, MAN[2], pose, {tint: red > 0 ? (red > 0.5 ? '#ff5a46' : '#ffb0a0') : undefined});
    passenger(t, {look: span(t, CUE.bolt2 + 0.1, CUE.bolt2 + 0.4) * (1 - span(t, at(4, 0.4), at(4, 0.6))), face: t > CUE.bolt2 + 0.3 ? 'calm' : 'calm'});
  } else if (n <= 8) {   // tyre and sky
    boltAt(B.sky1, t, CUE.sky1, null, 0.8); if (t > CUE.sky1 + 0.75) boltAt(B.sky2, t, CUE.sky2, null, 0.7); if (t > CUE.sky2 + 0.75) boltAt(B.sky1, t, CUE.sky3, null, 0.6);
    passenger(t, {});
  } else if (n >= 17 && n <= 20) {   // side flash
    const s = boltAt(B.tree2, t, CUE.boltT, V([TREE.x, 6, TREE.z]));
    sparkBurst(sparks, V([TREE.x, 6.8, TREE.z]), t, CUE.boltT + 0.02, 40);
    const down = clamp((t - CUE.boltT - 0.1) / (CUE.jumpT - CUE.boltT - 0.1)), live = t > CUE.boltT + 0.05 && t < at(20, 0.3);
    tubeT.m.opacity = live ? 0.6 * Math.min(1, down * 3) * (0.8 + 0.2 * Math.sin(t * 50)) : 0; tubeT.ms[0].geometry.setDrawRange(0, Math.ceil(tubeT.ms[0].geometry.index.count * down / 6) * 6);
    if (live) { const L = []; for (let i = 0; i < 70; i++) { const u = ((t * 0.5 + i / 70) % 1) * down; const p = along(trunkPath, u); L.push([p[0] + (rr(i, 3) - 0.5) * 0.08, p[1], p[2] + 0.04, 0.6 + rr(i, 4) * 0.6]); } setInst(flowT, L); }
    const j = strike(t, CUE.jumpT); sideJump.userData.set(j.u, Math.max(j.k, t > CUE.jumpT && t < CUE.jumpT + 1.6 ? 0.55 + 0.35 * Math.sin(t * 37) : 0));
    if (j.k > 0) { FLASH = Math.max(FLASH, j.k * 0.5); flash.position.set(MAN[0], 1.4, MAN[2]); flash.intensity = Math.max(flash.intensity, 140 * j.k); }
    const shocked = t > CUE.jumpT && t < CUE.jumpT + 1.8, red = shocked ? 0.5 + 0.5 * Math.sin(t * 40) : 0, down2 = span(t, CUE.jumpT + 1.8, CUE.jumpT + 2.3);
    groundGlowT.material.opacity = shocked ? 0.8 : 0; groundGlowT.scale.setScalar(1.4 + Math.sin(t * 30) * 0.2);
    const pose = t < CUE.jumpT ? rest({yaw: 0.3, hA: [0.2, 0.62], hB: [-0.16, 0.48], eA: -1, face: t > CUE.boltT ? face('scared', {py: 1, px: -1}) : face('neutral', {py: 1})})
      : down2 < 1 ? rest({lean: -0.08, hip: [0, 0.46 - down2 * 0.22], hA: [0.42, 0.85], hB: [-0.42, 0.85], eA: -1, eB: 1, fA: [0.16, 0.02], fB: [-0.16, 0.02], face: face('shock', {sweat: 1}), over: (c) => { if (shocked) zap(c, t, [[-0.14, 1.22], [-0.1, 0.92], [-0.05, 0.6], [-0.1, 0.3], [-0.1, 0.03]]); }})
      : rest({hip: [0, 0.24], fA: [0.32, 0.02], fB: [0.12, 0.02], kA: -1, kB: -1, lean: -0.08, hA: [0.34, 0.2], hB: [-0.3, 0.2], eA: -1, eB: 1, face: face('scared', {eye: 'line', sweat: 1}), over: (c) => smokeHead(c, t, 1)});
    person('farmer', MAN[0], 0, MAN[2], pose, {tint: red > 0 ? (red > 0.5 ? '#ff5a46' : '#ffb0a0') : undefined});
  } else if (n >= 21 && n <= 23) {
    passenger(t, {});
  } else if (env === 'clear') {   // the driver steps out, calm
    const open = span(t, CUE.door, CUE.door + 0.6) * (1 - span(t, at(28, 0.6), at(28, 0.9)));
    car.door.rotation.y = open * 1.0;
    const out = span(t, CUE.door + 0.4, CUE.door + 1.6), stand = t > CUE.door + 1.6;
    const pt = stand ? [CAR.x - 0.6, CAR.z + 2.2] : [lerp(CAR.x + 0.1, CAR.x - 0.6, out), lerp(CAR.z + 1.4, CAR.z + 2.2, out)];
    if (t < CUE.door + 0.4) passenger(t, {});
    else {
      const point = span(t, at(27, 0.62), at(27, 0.75)) * (1 - span(t, at(28, 0.1), at(28, 0.25))), wave = t > S(29) ? Math.sin(t * 7) : 0;
      const pose = !stand ? walking(out * 1.4, {yaw: 0.5, face: FACE.calm}) : rest({yaw: 0.35, hA: point > 0.1 ? [0.36, 0.62 + point * 0.5] : t > S(29) ? [0.38, 1.05 + wave * 0.08] : [0.3, 0.46], eA: point > 0.1 || t > S(29) ? -1 : 1, hB: [-0.24, 0.44], eB: 1, tilt: point * 0.12, face: point > 0.5 ? face('smug', {py: 1, px: -1}) : t > at(28, 0.1) ? FACE.laugh : FACE.calm});
      person('ravi', pt[0], 0, pt[1], pose, {ppu: 400});
    }
  }
  const e = ENVS[env];
  rainUpdate(t, camera.position.x * 0.5 + (CAR.x - 4) * 0.5, camera.position.z - 9, e.rain);
  splashUpdate(t, camera.position.x - 1, camera.position.z - 4, e.rain, 12);
}
function studio(t) {
  const n = lineOf(t), U = ST;
  const elec = span(t, at(11, 0.1), at(12, 0.15));   // rain turns into "current"
  const dryOn = span(t, at(10, 0.65), at(10, 0.85));
  U.dry.material.opacity = 0.75 * dryOn * (0.85 + 0.15 * Math.sin(t * 4)); U.wet.material.opacity = span(t, S(9), at(10, 0.4));
  dropM.material.color.set(elec > 0.5 ? '#ffd84a' : '#3fb8ff'); dropM.material.emissive.set(elec > 0.5 ? '#ffb000' : '#1a78c8'); dropM.material.emissiveIntensity = 0.5 + elec * 1.5;
  const on = span(t, S(9), S(9) + 0.6), L = [], G = [], rim = U.rimR, h0 = 7.5;
  for (let i = 0; i < 300; i++) {
    const per = 1.3 + rr(i, 1) * 0.6, ph = ((t - S(9) + rr(i, 2) * per * 3) % per) / per, a = rr(i, 3) * TAU, r0 = Math.sqrt(rr(i, 4)) * 3.2;
    if (rr(i, 9) > on) continue;
    const fall = 0.32, fallT = ph / fall;
    let p;
    if (r0 < rim) {
      const yHit = U.canopyY(r0);
      if (ph < fall) p = [Math.sin(a) * r0, lerp(h0, yHit, fallT), Math.cos(a) * r0, 0.8, 2.6];
      else if (ph < 0.75) { const u = (ph - fall) / (0.75 - fall), r = lerp(r0, rim, u * u); p = [Math.sin(a) * r, U.canopyY(r) + 0.03, Math.cos(a) * r, 0.9]; }
      else { const u = (ph - 0.75) / 0.25, r = rim + u * 0.25; p = [Math.sin(a) * r, lerp(U.canopyY(rim), 0.02, u * u), Math.cos(a) * r, 0.8, 1 + u * 1.6]; }
    } else { if (ph > 0.6) continue; p = [Math.sin(a) * r0, lerp(h0, 0.02, Math.min(1, ph / 0.6)), Math.cos(a) * r0, 0.8, 2.6]; }
    L.push(p); if (elec > 0.05 && (r0 < rim) && ph > fall * 0.9 && ph < 0.75) G.push([p[0], p[1], p[2], elec]);
  }
  setInst(dropM, L); setInst(dropGlow, G);
  const look = span(t, at(10, 0.1), at(10, 0.4)) * (1 - span(t, at(10, 0.7), at(10, 0.85)));
  person('kid', -0.15, 0, 0.02, rest({yaw: 0.2, tilt: -look * 0.15, hA: [0.16, 0.78], eA: -1, hB: [-0.24, 0.48], eB: 1, face: look > 0.4 ? face('neutral', {py: 1, up: 0.5}) : dryOn > 0.5 ? FACE.laugh : FACE.calm}), {s: 0.92});
}
function xray(t) {
  const n = lineOf(t), car = XR.car.userData;
  const shell = n === 13 ? 0.5 + 0.5 * Math.sin((t - S(13)) * 6) : n === 14 ? 0.7 : 0.4;
  car.parts.forEach((m, i) => { if (m.userData.edge) m.userData.edge.material.opacity = 0.45 + 0.55 * shell * (0.75 + 0.25 * Math.sin(t * 5 + i)); });
  car.paint.emissiveIntensity = 0.6 + shell * 1.2;
  const s = boltAt(B.xr, t, CUE.boltX, V([-0.2, 3, 0]));
  sparkBurst(sparksX, V([-0.2, 1.7, 0.05]), t, CUE.boltX + 0.02, 40);
  const live = t > CUE.flowX - 0.3, fl = span(t, CUE.flowX - 0.3, CUE.flowX + 0.4);
  tubesX.m.opacity = live ? 0.55 * fl * (0.75 + 0.25 * Math.sin(t * 40)) : 0;
  if (live) { const L = []; for (let i = 0; i < 252; i++) { const pth = CAR_PATHS[i % 6], u = ((t * 0.7 + Math.floor(i / 6) / 42) % 1); if (u > fl * 1.2) continue; const p = along(pth, u); L.push([p[0], p[1], p[2], 0.8 + 0.4 * rr(i, 2)]); } setInst(flowX, L); } else flowX.count = 0;
  groundRing.forEach((g, i) => { g.material.opacity = live ? fl * (0.6 + 0.4 * Math.sin(t * 30 + i)) : 0; g.scale.setScalar(0.9 + 0.3 * Math.sin(t * 20 + i)); });
  const safe = span(t, CUE.safeX - 0.6, CUE.safeX); cabinGlow.material.opacity = 0.55 * safe;
  person('ravi', 0.18, 0.6, 0.42, seated({yaw: 0.35, face: t > CUE.boltX && t < CUE.boltX + 0.7 ? face('neutral', {py: 1}) : FACE.calm, over: (c, h) => phone(c, h.A[0] + 0.02, h.A[1] + 0.08, 0.15)}), {s: 0.62, blob: false, ppu: 360, tint: safe > 0.1 ? '#d8ffe0' : '#d6ecff'});
}
function sky(t) {
  const P = planeAt(t); plane.position.copy(P); plane.rotation.set(0.0, -0.25, 0.2 + Math.sin(t * 0.7) * 0.01);
  SK.clouds.forEach((c, i) => { c.material.opacity = 0.95; });
  plane.userData.beacon.material.opacity = (t % 1.1) < 0.12 ? 1 : 0.15;
  const s = boltAt(noseBolt, t, CUE.boltP, P.clone().add(V([6, 0.5, 2])), 0.9);
  const e = strike(t, CUE.exitP); exitBolt.userData.set(e.u, e.k);
  const fl = span(t, CUE.boltP, CUE.boltP + 0.35), glowSkin = n25(t);
  const live = t > CUE.boltP && t < CUE.boltP + 2.2;
  tubesP.m.opacity = live ? 0.6 * fl * (1 - span(t, CUE.boltP + 1.6, CUE.boltP + 2.2)) : 0.35 * glowSkin;
  if (live) { const L = []; for (let i = 0; i < 200; i++) { const pth = PLANE_PATHS[i % 4], u = ((t - CUE.boltP) * 1.2 + Math.floor(i / 4) / 50) % 1; if (u > fl * 1.1) continue; const p = along(pth, u); L.push([...p, 0.8 + 0.4 * rr(i, 3)]); } setInst(flowP, L); } else flowP.count = 0;
}
const n25 = (t) => span(t, S(25) + 0.3, at(25, 0.4)) * (1 - span(t, at(25, 0.85), S(26) + 0.4));

/* ================= 2D overlays: headers, badges, captions (Baloo Tammudu 2) ================= */
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; document.body.append(out);
const o2 = out.getContext('2d');
const CXs = W * 0.445;   // centre of the safe area (the Shorts UI covers a strip on the right)
const font = (s) => `700 ${s}px BT2, sans-serif`;
const backOut = (u) => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
const pop = (t, t0, d = 0.28) => t < t0 ? 0 : backOut((t - t0) / d);
function rrect(x, y, w, h, r) { o2.beginPath(); o2.roundRect(x, y, w, h, r); }
function icon(name, x, y, s) {   // centred at x,y; s = height
  const c = o2; c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = c.lineCap = 'round';
  if (name === 'ok' || name === 'no') { c.fillStyle = name === 'ok' ? '#2fc05a' : '#e8342c'; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 15; c.beginPath(); if (name === 'ok') { c.moveTo(-22, 2); c.lineTo(-6, 18); c.lineTo(24, -16); } else { c.moveTo(-18, -18); c.lineTo(18, 18); c.moveTo(18, -18); c.lineTo(-18, 18); } c.stroke(); }
  else if (name === 'bolt') { c.fillStyle = '#ffd23a'; c.strokeStyle = '#17101a'; c.lineWidth = 8; c.beginPath(); c.moveTo(12, -50); c.lineTo(-26, 8); c.lineTo(-2, 8); c.lineTo(-14, 50); c.lineTo(28, -12); c.lineTo(4, -12); c.closePath(); c.fill(); c.stroke(); }
  else if (name === 'warn') { c.fillStyle = '#ffc52a'; c.strokeStyle = '#17101a'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, -46); c.lineTo(48, 40); c.lineTo(-48, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#17101a'; c.fillRect(-6, -18, 12, 36); c.beginPath(); c.arc(0, 28, 7, 0, TAU); c.fill(); }
  else if (name === 'tree') { c.fillStyle = '#7a4a2a'; c.fillRect(-9, 0, 18, 46); c.fillStyle = '#3a9a3a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.arc(0, -16, 34, 0, TAU); c.fill(); c.stroke(); }
  else if (name === 'car') { c.fillStyle = '#e8503a'; c.strokeStyle = '#17101a'; c.lineWidth = 7; c.beginPath(); c.roundRect(-52, -6, 104, 30, 10); c.moveTo(-30, -6); c.lineTo(-18, -30); c.lineTo(22, -30); c.lineTo(36, -6); c.fill(); c.stroke(); c.fillStyle = '#9ad8ff'; c.beginPath(); c.moveTo(-22, -9); c.lineTo(-14, -24); c.lineTo(18, -24); c.lineTo(28, -9); c.fill(); c.fillStyle = '#17101a'; for (const sx of [-30, 30]) { c.beginPath(); c.arc(sx, 26, 13, 0, TAU); c.fill(); } }
  c.restore();
}
// a row of text and icons on a rounded label; returns its width
function row(items, x, y, size, o = {}) {
  o2.font = font(size); const gap = size * 0.28, iw = size * 1.05;
  const ws = items.map((it) => typeof it === 'string' ? o2.measureText(it).width : iw); const w = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1), pad = size * 0.55;
  const sc = o.scale ?? 1; o2.save(); o2.translate(x, y); o2.scale(sc, sc);
  if (o.bg !== null) { rrect(-w / 2 - pad, -size * 0.85, w + pad * 2, size * 1.7, size * 0.5); o2.fillStyle = o.bg ?? 'rgba(14,12,28,.78)'; o2.fill(); if (o.edge) { o2.lineWidth = 5; o2.strokeStyle = o.edge; o2.stroke(); } }
  let cx = -w / 2;
  items.forEach((it, i) => { if (typeof it === 'string') { o2.fillStyle = o.color ?? '#ffffff'; o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillText(it, cx, size * 0.06); } else icon(it.i, cx + iw / 2, 0, iw * 0.9); cx += ws[i] + gap; });
  o2.restore(); return w + pad * 2;
}
function fitSize(items, size, maxW) { for (let s = size; s > 20; s -= 2) { o2.font = font(s); const w = items.reduce((a, it) => a + (typeof it === 'string' ? o2.measureText(it).width : s * 1.05), 0) + s * 0.28 * (items.length - 1) + s * 1.1; if (w <= maxW) return s; } return 20; }
const HEADERS = [[1, ['చెట్టు కింద danger, కారులో safe?']], [5, ['రబ్బర్ టైర్లు కాపాడవా?']], [9, ['Current rule: సులభమైన దారి']], [13, ['కారు మెటల్ బాడీ = కరెంట్ కి షార్ట్‌కట్']], [17, ['చెట్టు కింద = Side Flash ప్రమాదం']], [21, ['కారులో ఈ రూల్స్ తప్పనిసరి']], [24, ['విమానాల మీద పిడుగు పడితే?']], [27, ['బయట damage, లోపల safe ', {i: 'ok'}]]];
function header(t) {
  let h = HEADERS[0]; for (const x of HEADERS) if (t >= S(x[0])) h = x;
  const t0 = S(h[0]) + 0.15, sz = fitSize(h[1], 62, W * 0.8);
  row(h[1], CXs, H * 0.125, sz, {scale: pop(t, t0), bg: 'rgba(14,12,28,.82)', edge: '#ffd23a'});
}
const project = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function overlays(t) {
  const n = lineOf(t);
  header(t);
  if (n === 4) row([{i: 'tree'}, 'చెట్టు', {i: 'bolt'}, '  ·  ', {i: 'car'}, 'కారు', {i: 'ok'}], CXs, H * 0.66, 54, {scale: pop(t, S(4) + 0.3)});
  if (n >= 6 && n <= 8) {   // the tyre verdict
    const [x, y] = project(V([setX + TY[0], TY[1], TY[2] + 0.12]));
    const onTyre = t < at(7, 0.3) || t > at(8, 0.55);
    if (onTyre) { o2.save(); o2.translate(x, y); const s = pop(t, CUE.xmark, 0.3); if (t < at(7, 0.3)) { o2.scale(s, s); icon('no', 0, 0, 260); } o2.restore();
      row(['రబ్బర్ టైర్లు ', {i: 'no'}], CXs, H * 0.66, 56, {scale: pop(t, CUE.xmark + 0.25)}); }
  }
  if (n >= 7 && n <= 8 && t > at(7, 0.25) && t < at(8, 0.52)) {   // hero stat
    const s = pop(t, at(7, 0.25), 0.35), y = H * 0.42, cnt = Math.round(300000000 * ease(clamp((t - at(7, 0.25)) / 0.9)));
    o2.save(); o2.translate(CXs, y); o2.scale(s, s); o2.textAlign = 'center'; o2.textBaseline = 'middle';
    o2.font = font(62); o2.lineWidth = 12; o2.strokeStyle = '#17101a'; o2.strokeText('ఒక్క పిడుగులో', 0, -86); o2.fillStyle = '#ffffff'; o2.fillText('ఒక్క పిడుగులో', 0, -86);
    o2.font = font(118); o2.lineWidth = 18; o2.strokeText(cnt.toLocaleString('en-US') + ' V', 0, 30); const gr = o2.createLinearGradient(0, -20, 0, 80); gr.addColorStop(0, '#fff7a0'); gr.addColorStop(1, '#ffb020'); o2.fillStyle = gr; o2.fillText(cnt.toLocaleString('en-US') + ' V', 0, 30);
    o2.restore();
  }
  if (n === 8 && t > at(8, 0.55)) {   // 10 cm of rubber
    const [x1, y1] = project(V([setX + TY[0] + 0.385, 0.36, TY[2] + 0.13])), [x2, y2] = project(V([setX + TY[0] + 0.19, 0.36, TY[2] + 0.13])), u = pop(t, at(8, 0.62));
    const bx = x1, by = y1 - 70; o2.save(); o2.globalAlpha = clamp(u); o2.strokeStyle = '#ffd23a'; o2.lineWidth = 9; o2.beginPath(); o2.moveTo(x1, y1 - 40); o2.lineTo(x1, by); o2.lineTo(x2, by); o2.lineTo(x2, y2 - 40); o2.stroke(); o2.restore();
    row(['10 cm rubber'], Math.min(W * 0.7, (x1 + x2) / 2), by - 50, 46, {scale: u, bg: 'rgba(14,12,28,.85)', color: '#ffd23a'});
  }
  if (n >= 11 && n <= 12) row(['వర్షం = current ', {i: 'bolt'}, ' · ', 'గొడుగు = metal body'], CXs, H * 0.215, fitSize(['వర్షం = current ', {i: 'bolt'}, ' · ', 'గొడుగు = metal body'], 50, W * 0.84), {scale: pop(t, S(11) + 0.2)});
  if (t > CUE.safeX - 0.4 && n <= 16 && n >= 15) row(['లోపల = 0 current ', {i: 'ok'}], CXs, H * 0.64, 58, {scale: pop(t, CUE.safeX - 0.4), bg: 'rgba(20,110,60,.9)', edge: '#8affb0'});
  if (n >= 18 && n <= 19 && t < at(19, 0.8)) { const [x, y] = project(V([setX + TREE.x - 0.4, 3.3, TREE.z + 0.5])); row(['చెట్టు (high resistance)'], clamp(x - 40, 270, W * 0.6), clamp(y, H * 0.22, H * 0.6), 44, {scale: pop(t, S(18) + 0.2), bg: 'rgba(90,50,20,.88)', edge: '#ffb060'}); }
  if (n === 20 || (n === 19 && t > at(19, 0.8))) row(['Side Flash ', {i: 'bolt'}], CXs, H * 0.3, 66, {scale: pop(t, Math.min(S(20), at(19, 0.8))), bg: 'rgba(170,20,20,.92)', edge: '#ffd23a'});
  if (n >= 21 && n <= 23) rulesCard(t);
  if (n >= 24 && n <= 26 && t > at(24, 0.5)) row(['సంవత్సరానికి కనీసం 1 సారి ', {i: 'bolt'}], CXs, H * 0.66, 54, {scale: pop(t, at(24, 0.5))});
  if (n >= 27) statusCard(t);
  captions(t);
}
function rulesCard(t) {
  const u = pop(t, at(22, 0) - 0.35, 0.35), cw = W * 0.8, ch = H * 0.44, x0 = CXs - cw / 2, y0 = H * 0.24;
  o2.save(); o2.translate(CXs, y0 + ch / 2); o2.scale(u, u); o2.translate(-CXs, -(y0 + ch / 2));
  rrect(x0, y0, cw, ch, 36); o2.fillStyle = 'rgba(250,247,240,.96)'; o2.fill(); o2.lineWidth = 8; o2.strokeStyle = '#17101a'; o2.stroke();
  const rows = [[at(22, 0.0), 'Windows Close ', 'ok', drawWindow], [at(22, 0.5), 'Metal ముట్టుకోవద్దు ', 'no', drawHand], [at(23, 0.0), 'Bike / Open Jeep ', 'no', drawBike]];
  rows.forEach(([t0, label, mark, draw], i) => {
    const ry = y0 + ch * (0.18 + i * 0.32), a = pop(t, t0, 0.3); if (a <= 0) return;
    o2.save(); o2.globalAlpha = clamp(a); o2.translate(x0 + cw * 0.19, ry); o2.scale(a * 1.3, a * 1.3); draw(t - t0); o2.restore();
    o2.save(); o2.globalAlpha = clamp(a); o2.font = font(50); o2.textAlign = 'left'; o2.textBaseline = 'middle'; o2.fillStyle = '#17101a'; o2.fillText(label, x0 + cw * 0.38, ry + 4); const lw = o2.measureText(label).width; o2.restore();
    o2.save(); const m = pop(t, t0 + 0.5, 0.3); o2.translate(Math.min(x0 + cw * 0.38 + lw + 34, x0 + cw - 50), ry); o2.scale(m, m); icon(mark, 0, 0, 62); o2.restore();
    if (i < 2) { o2.strokeStyle = 'rgba(23,16,26,.15)'; o2.lineWidth = 3; o2.beginPath(); o2.moveTo(x0 + 40, ry + ch * 0.16); o2.lineTo(x0 + cw - 40, ry + ch * 0.16); o2.stroke(); }
  });
  o2.restore();
}
const ink = (w = 6) => { o2.strokeStyle = '#17101a'; o2.lineWidth = w; o2.lineJoin = o2.lineCap = 'round'; };
function drawWindow(d) {   // a car door whose window glass rises
  const c = o2, up = ease(clamp(d / 1.2)); ink(6);
  c.fillStyle = '#e8503a'; c.beginPath(); c.moveTo(-90, -10); c.lineTo(90, -10); c.lineTo(90, 60); c.lineTo(-90, 60); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-80, -10); c.lineTo(-50, -70); c.lineTo(80, -70); c.lineTo(80, -10); c.closePath(); c.fillStyle = '#d8d0c8'; c.fill(); c.stroke();
  c.save(); c.beginPath(); c.moveTo(-80, -10); c.lineTo(-50, -70); c.lineTo(80, -70); c.lineTo(80, -10); c.clip(); c.fillStyle = 'rgba(120,190,240,.85)'; c.fillRect(-90, -10 - 60 * up, 180, 60); c.restore();
  ink(4); c.beginPath(); c.moveTo(-80, -10 - 60 * up); c.lineTo(80, -10 - 60 * up); c.stroke();
  c.strokeStyle = '#5aa8e8'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { const yy = ((d * 160 + i * 30) % 120) - 110; c.beginPath(); c.moveTo(-70 + i * 28, yy); c.lineTo(-76 + i * 28, yy + 16); c.stroke(); }
  c.fillStyle = '#17101a'; c.fillRect(30, 10, 34, 8);
}
function drawHand(d) {   // a door frame; a hand comes close and pulls away
  const c = o2, away = ease(clamp((d - 0.3) / 0.6)); ink(6);
  c.fillStyle = '#b8bcc6'; c.beginPath(); c.roundRect(-30, -75, 30, 150, 8); c.fill(); c.stroke();
  for (let i = 0; i < 3; i++) { c.fillStyle = '#8a8e98'; c.fillRect(-24, -55 + i * 45, 18, 6); }
  const hx = 40 + away * 70; ink(9); c.beginPath(); c.moveTo(140, 50); c.quadraticCurveTo(hx + 40, 30, hx, 0); c.stroke(); c.fillStyle = '#17101a'; c.beginPath(); c.arc(hx, 0, 14, 0, TAU); c.fill();
  if (away > 0.2) { c.strokeStyle = '#e8342c'; c.lineWidth = 5; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(hx - 26, k * 18); c.lineTo(hx - 46, k * 26); c.stroke(); } }
}
function drawBike(d) {   // a rider on an open bike under a bolt
  const c = o2; ink(6);
  for (const sx of [-55, 55]) { c.beginPath(); c.arc(sx, 40, 28, 0, TAU); c.stroke(); }
  c.fillStyle = '#2a5bd0'; c.beginPath(); c.moveTo(-55, 40); c.lineTo(-20, 0); c.lineTo(30, 0); c.lineTo(55, 40); c.lineTo(30, 10); c.lineTo(-10, 10); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(30, 0); c.lineTo(44, -24); c.stroke();
  c.fillStyle = '#fbf8f2'; c.beginPath(); c.arc(0, -62, 22, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -40); c.lineTo(-4, -2); c.moveTo(-2, -28); c.lineTo(40, -22); c.stroke();
  if ((d % 0.6) < 0.3) { c.save(); c.translate(-60, -96); c.scale(0.55, 0.55); icon('bolt', 0, 0, 100); c.restore(); }
}
function statusCard(t) {
  const u = pop(t, CUE.card1, 0.35); if (u <= 0) return;
  const cw = W * 0.8, ch = 300, x0 = CXs - cw / 2, y0 = H * 0.185;
  o2.save(); o2.translate(CXs, y0 + ch / 2); o2.scale(u, u); o2.translate(-CXs, -(y0 + ch / 2));
  rrect(x0, y0, cw, ch, 32); o2.fillStyle = 'rgba(14,12,28,.86)'; o2.fill(); o2.lineWidth = 6; o2.strokeStyle = '#ffd23a'; o2.stroke();
  o2.font = font(48); o2.textBaseline = 'middle'; o2.textAlign = 'left';
  const st = (y, label, ic, txt, col) => { o2.font = font(46); o2.textAlign = 'left'; o2.fillStyle = '#ffffff'; o2.fillText(label, x0 + 36, y); o2.textAlign = 'right'; o2.fillStyle = col; o2.fillText(txt, x0 + cw - 36, y + 3); const tw = o2.measureText(txt).width; icon(ic, x0 + cw - 36 - tw - 34, y, 50); };
  st(y0 + 82, 'Paint & Electronics:', 'warn', 'Damage', '#ffc52a');
  const v = pop(t, CUE.card2, 0.3); if (v > 0) { o2.save(); o2.globalAlpha = clamp(v); st(y0 + 212, 'Passenger Inside:', 'ok', '100% Safe', '#6aff9a'); o2.restore(); }
  o2.restore();
  if (t > CUE.cta) row(['Follow for more'], CXs, H * 0.685, 54, {scale: pop(t, CUE.cta + 0.2), bg: '#e8342c', edge: '#ffffff'});
}
// word-by-word Tenglish captions, a few words at a time, above the Shorts bottom bar
function captions(t) {
  const n = lineOf(t), [a, b] = LINES[n - 1]; if (t < a - 0.05 || t > b + 0.35) return;
  const words = SUBS[n - 1].split(' '), chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length >= 4 || cur.join(' ').length > 22) { chunks.push(cur); cur = []; } }
  if (cur.length) { if (cur.length === 1 && chunks.length && chunks[chunks.length - 1].length < 5) chunks[chunks.length - 1].push(...cur); else chunks.push(cur); }
  const total = words.join(' ').length; let acc = 0; const u = clamp((t - a) / (b - a)) * total;
  let ci = 0, wi = 0; outer: for (let i = 0; i < chunks.length; i++) for (let j = 0; j < chunks[i].length; j++) { const L = chunks[i][j].length + 1; if (u < acc + L || (i === chunks.length - 1 && j === chunks[i].length - 1)) { ci = i; wi = j; break outer; } acc += L; }
  const ch = chunks[ci], size = 58; o2.font = font(size); o2.textBaseline = 'middle'; o2.textAlign = 'left';
  const sw = o2.measureText(' ').width, ws = ch.map((w) => o2.measureText(w).width), tw = ws.reduce((x, y) => x + y, 0) + sw * (ch.length - 1);
  const sc = Math.min(1, W * 0.8 / tw); o2.save(); o2.translate(CXs, H * 0.765); o2.scale(sc, sc);
  let x = -tw / 2; ch.forEach((w, j) => { o2.lineWidth = 13; o2.strokeStyle = '#17101a'; o2.lineJoin = 'round'; o2.strokeText(w, x, 0); o2.fillStyle = j === wi ? '#ffd23a' : '#ffffff'; o2.fillText(w, x, 0); x += ws[j] + sw; });
  o2.restore();
}

// thumbnail text (THUMB=1 node render.mjs frames <t> 1): the hook question only, no answer
function thumbText() {
  const big = (txt, y, size, fill) => { o2.font = font(size); o2.textAlign = 'center'; o2.textBaseline = 'middle'; const sc = Math.min(1, W * 0.86 / o2.measureText(txt).width); o2.save(); o2.translate(CXs, y); o2.scale(sc, sc); o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = '#120c1c'; o2.strokeText(txt, 0, 0); o2.fillStyle = fill; o2.fillText(txt, 0, 0); o2.restore(); };
  big('పిడుగు పడితే', H * 0.12, 150, '#ffffff'); big('కారులో SAFE?', H * 0.215, 170, '#ffd23a');
  big('చెట్టు కింద?', H * 0.8, 150, '#ff5a46');
}
/* ================= one frame ================= */
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(10,8,24,0)'); vig.addColorStop(1, 'rgba(10,8,24,.36)');
const WHIP = 0.22;
function frame(t) {
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  const sh = SHOTS[i];
  let c = camAt(sh, t);
  if (sh.set === 'sky') { const P = planeAt(t); c = {p: c.p.clone().add(P), l: c.l.clone().add(P), f: c.f}; }
  let swing = 0, blur = 0, white = 0;
  const nxt = SHOTS[i + 1];
  if (nxt && t > nxt.t0 - WHIP) { const u = (t - (nxt.t0 - WHIP)) / WHIP; if (nxt.how === 'whip') { swing = u * u * 0.5; blur = u * u; } else white = ease(u); }
  if (i > 0 && t < sh.t0 + WHIP) { const u = 1 - (t - sh.t0) / WHIP; if (sh.how === 'whip') { swing = -u * u * 0.5; blur = u * u; } else white = ease(u); }
  const set = SETS[sh.set]; setX = set.x;
  for (const s of Object.values(SETS)) s.g.visible = s === set;
  for (const a of Object.values(actors)) a.root.visible = false;
  FLASH = 0; flash.intensity = 0;
  const p = c.p.clone().add(V([setX, 0, 0])), l = c.l.clone().add(V([setX, 0, 0]));
  camera.position.copy(p); const dir = l.clone().sub(p); dir.applyAxisAngle(V([0, 1, 0]), -swing); camera.lookAt(p.clone().add(dir)); camera.fov = c.f; camera.updateProjectionMatrix();
  if (window.VIEW) { const v = window.VIEW; camera.position.set(setX + v[0], v[1], v[2]); camera.lookAt(setX + v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); }
  // slide the picture a little left so the subject sits clear of the Shorts right strip
  camera.projectionMatrix.elements[8] += 0.11; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  const e = light(sh.env, setX, l);
  rainUpdate(t, 0, 0, 0); splashUpdate(t, 0, 0, 0);
  if (sh.set === 'field') field(t, sh.env); else if (sh.set === 'studio') studio(t); else if (sh.set === 'xray') xray(t); else sky(t);
  hemi.intensity *= 1 + FLASH * 1.6; scene.environmentIntensity *= 1 + FLASH;
  if (sh.set === 'field' || sh.set === 'xray') sun.target.position.copy(l), sun.position.copy(l).addScaledVector(V(e.sun[2]).normalize(), 30);
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalAlpha = 1; o2.drawImage(renderer.domElement, 0, 0);
  if (blur > 0.02) { const reach = blur * w * 0.22, N = 16; for (let n = 1; n < N; n++) { o2.globalAlpha = 1 / (n + 1); o2.drawImage(renderer.domElement, (n / (N - 1) - 0.5) * reach, 0); } o2.globalAlpha = 1; }
  o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  if (FLASH > 0.02) { o2.fillStyle = `rgba(225,235,255,${0.32 * FLASH})`; o2.fillRect(0, 0, w, h); }
  const n = lineOf(t); if (n >= 21 && n <= 23) { o2.fillStyle = `rgba(8,8,20,${0.55 * span(t, S(21), S(21) + 0.4)})`; o2.fillRect(0, 0, w, h); }
  if (white > 0) { o2.fillStyle = `rgba(255,255,255,${white})`; o2.fillRect(0, 0, w, h); }
  o2.setTransform(SCALE, 0, 0, SCALE, 0, 0); if (window.THUMB) thumbText(); else overlays(t); o2.setTransform(1, 0, 0, 1, 0, 0);
  if (t > DURATION - 0.6) { o2.fillStyle = `rgba(8,6,16,${span(t, DURATION - 0.6, DURATION - 0.05)})`; o2.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.93);
}
window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.SHOTS = SHOTS;
window.DBG = () => Object.entries(actors).filter(([, a]) => a.root.visible).map(([k, a]) => k + '@' + a.root.position.x.toFixed(1) + ',' + a.root.position.z.toFixed(1)).join(' ');
renderer.domElement.style.display = 'none';
fontReady.then(() => { window.done = true; });
