// "WHY THE BIRD IS SAFE": why a bird on a power wire is not shocked but a snake is. Every frame is a function of time only.
// Script timing follows the reference video's sentence pace (no voice yet); retime with warp.json when a voice arrives.
import {THREE, rr, group, sprite, dotT, puffT, canvasTex, mat, add, bx, cyl, makeSky} from './common.js';
import {POSE, costume} from './cast.js';
import {FACE, face, drawStick, TAU, clamp, lerp, span} from './stick.js';

export const FPS = 24, DURATION = 88.7;
const W = 1080, H = 1920, V3 = THREE.Vector3;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; document.body.append(out); const oc = out.getContext('2d');
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 3000);
const SKYD = makeSky(false), SKYG = makeSky(true), NIGHT = new THREE.Color('#0d1530');
const pm = new THREE.PMREMGenerator(renderer), ENV = pm.fromEquirectangular(SKYD).texture;
scene.environment = ENV; scene.environmentIntensity = 0.5; scene.fog = new THREE.FogExp2('#d6e6f0', 0.004);
const hemi = new THREE.HemisphereLight('#c4dcf4', '#7a9a62', 1.2), sun = new THREE.DirectionalLight('#fff0d6', 3.0); scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, {left: -22, right: 22, top: 22, bottom: -22, near: 5, far: 200}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
const ease = (u) => u * u * (3 - 2 * u), V = (x, y, z) => new V3(x, y, z);

/* ================= the world: a village street with a power line ================= */
const WIRE_Y = 8.3, WZ = [-1.2, 0, 1.2];
const world = group(0, 0, 0, scene);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(1400, 600), mat('#78b04a', 1)); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; world.add(g);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1400, 6), mat('#8a7a64', 1)); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 6.5); road.receiveShadow = true; world.add(road);
  const kerb = new THREE.Mesh(new THREE.PlaneGeometry(1400, 0.4), mat('#e8e2d0', 1)); kerb.rotation.x = -Math.PI / 2; kerb.position.set(0, 0.03, 3.4); world.add(kerb); }
const WIN = new THREE.MeshBasicMaterial({color: '#ffd98a'}), HC = ['#e8b08a', '#f2d49a', '#d89a8a', '#b8d0a0', '#f0e0c0', '#c8a0a0', '#e0c080', '#a8c4d4'];
for (let k = 0; k < 30; k++) { const x = -150 + k * 12 + rr(k, 1) * 3, w = 7 + rr(k, 2) * 3, h = 4.2 + rr(k, 3) * 2.6, z = -12 - rr(k, 4) * 3, hg = group(x, 0, z, world);
  bx(w, h, 6.5, mat(HC[k % 8], 0.9), 0, h / 2, 0, hg); bx(w + 0.4, 0.35, 6.9, mat('#8a6a52', 0.9), 0, h + 0.17, 0, hg); bx(w * 0.45, 1.3, 0.25, mat('#6a4a38', 0.9), -w * 0.18, 0.65, 3.3, hg);
  for (let j = 0; j < 2; j++) { const wn = bx(1.2, 1.1, 0.12, WIN, (j ? 1 : -1) * w * 0.3 + (j ? 0 : w * 0.4), h * 0.62, 3.28, hg, false); } }
for (let k = 0; k < 60; k++) { const x = -160 + k * 6 + rr(k, 7) * 5, z = -22 - rr(k, 8) * 18, tg = group(x, 0, z, world); cyl(0.3, 0.4, 3, mat('#6a4a2a', 1), 0, 1.5, 0, tg); const s = add(new THREE.SphereGeometry(2.4 + rr(k, 9) * 1.4, 10, 8), mat(rr(k, 10) > 0.5 ? '#4a9a3a' : '#5aaa44', 1), 0, 4.2, 0, tg); s.scale.y = 1.15; }
{ const hl = add(new THREE.SphereGeometry(120, 20, 12), mat('#7ab070', 1), -40, -70, -180, world, false); hl.scale.set(2.6, 0.7, 1); hl.receiveShadow = false; }
// the power line
const steel = mat('#8a8f98', 0.35, 0.7), ceramic = mat('#eadfc6', 0.4, 0.1), glaze = mat('#7a3c1e', 0.4, 0.1), wireM = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({color: '#c4c8cf', roughness: 0.3, metalness: 0.8, emissive: '#ffb000', emissiveIntensity: 0}));
const poleM = mat('#b8b2a4', 0.9);
const POLES = []; for (let x = -154; x <= 154; x += 14) POLES.push(x);
for (const x of POLES) { const pg = group(x, 0, 0, world); cyl(0.3, 0.38, 9, poleM, 0, 4.5, 0, pg, 12); bx(0.25, 0.25, 3.7, mat('#5a4a3a', 0.8), 0, 7.65, 0, pg);
  for (const z of WZ) { cyl(0.07, 0.07, 0.3, steel, 0, 7.9, z, pg, 6); for (let d = 0; d < 3; d++) cyl(0.22 - d * 0.02, 0.19, 0.11, d % 2 ? glaze : ceramic, 0, 8.0 + d * 0.13, z, pg, 12); } }
const WIRES = WZ.map((z, k) => { const pts = []; for (let i = 0; i < POLES.length - 1; i++) for (let u = 0; u < 1; u += 0.125) pts.push(V(lerp(POLES[i], POLES[i + 1], u), WIRE_Y - 0.55 * 4 * u * (1 - u), z)); pts.push(V(POLES[POLES.length - 1], WIRE_Y, z));
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.07, 6), wireM[k]); m.castShadow = true; world.add(m); return m; });
// a broken wire hanging down (used for the 'never touch' scene)
const DX = -8, dang = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(DX, WIRE_Y, 1.2), V(DX + 0.1, 6.4, 1.6), V(DX + 0.3, 3.6, 2.2), V(DX + 0.55, 1.9, 2.5), V(DX + 0.6, 1.45, 2.6)]), 40, 0.06, 6), wireM[2]); world.add(dang);
const sign = group(DX + 1.8, 0, 3.4, world); bx(0.1, 1.5, 0.1, steel, 0, 0.75, 0, sign); { const sp = bx(1.0, 0.8, 0.08, new THREE.MeshBasicMaterial({color: '#e8262c'}), 0, 1.6, 0, sign); sp.rotation.z = Math.PI / 4; bx(0.55, 0.12, 0.09, new THREE.MeshBasicMaterial({color: '#fff'}), 0, 1.6, 0.01, sign).rotation.z = Math.PI / 4; }
// the tower (400 kV) far to the left, seen at sunset
const TX = -400, tower = group(TX, 0, 0, scene), tm = mat('#4a4f58', 0.6, 0.5);
const rod = (a, b, r, m, p) => { const d = b.clone().sub(a), Lh = d.length(), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, Lh, 6), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); o.castShadow = true; p.add(o); };
{ const bw = 4.2, tw = 0.8, th = 30, cs = [[1, 1], [-1, 1], [1, -1], [-1, -1]], lv = (y) => bw + (tw - bw) * (y / th);
  for (const [a, b] of cs) rod(V(a * bw, 0, b * bw), V(a * tw, th, b * tw), 0.22, tm, tower);
  for (let y = 0; y < th; y += 5) { const w0 = lv(y), w1 = lv(y + 5); for (const [[a, b], [c, d]] of [[cs[0], cs[1]], [cs[1], cs[3]], [cs[3], cs[2]], [cs[2], cs[0]]]) { rod(V(a * w0, y, b * w0), V(c * w1, y + 5, d * w1), 0.09, tm, tower); rod(V(c * w0, y, d * w0), V(a * w1, y + 5, b * w1), 0.09, tm, tower); rod(V(a * w1, y + 5, b * w1), V(c * w1, y + 5, d * w1), 0.1, tm, tower); } }
  for (const y of [20, 25]) { rod(V(0, y, 0), V(0, y, 9), 0.2, tm, tower); rod(V(0, y, 0), V(0, y, -9), 0.2, tm, tower); }
  for (const [y, z] of [[20, 8.5], [20, -8.5], [25, 8.5], [25, -8.5]]) rod(V(0, y, z), V(0, y - 3, z), 0.16, ceramic, tower); }
const TWIRE = [[16.9, 8.5], [16.9, -8.5], [21.9, 8.5], [21.9, -8.5]].map(([y, z]) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(TX - 300, y, z), V(TX + 300, y, z)), 4, 0.14, 6), wireM[0]); scene.add(m); return m; });
{ const st = group(TX + 4, 15.2, 8.5, scene); bx(1.8, 0.2, 1.4, mat('#e8c23a', 0.6), 0, 0, 0, st); bx(0.06, 0.8, 1.4, steel, 0.88, 0.5, 0, st); bx(0.06, 0.8, 1.4, steel, -0.88, 0.5, 0, st); rod(V(TX, 24.2, 8.5), V(TX + 4, 15.6, 8.5), 0.05, steel, scene); }
// a transformer and the village lamps
const lamp = group(30, 0, 4.2, world); cyl(0.07, 0.09, 4.4, steel, 0, 2.2, 0, lamp, 6); const LAMPB = add(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({color: '#fff2c0'}), 0, 4.6, 0, lamp, false);

/* ================= the actors that are not stickmen: bird, peacock, snake ================= */
const BIRDC = '#7a5236', BELLY = '#f0a64a';
function makeBird(big = false) {
  const g = group(0, 0, 0, scene), m1 = mat(big ? '#1f6ec8' : BIRDC, 0.8), m2 = mat(big ? '#e8f0f8' : BELLY, 0.8), beak = mat('#f2c23a', 0.6);
  const body = add(new THREE.SphereGeometry(0.28, 16, 12), m1, 0, 0.34, 0, g); body.scale.set(1.1, 0.95, 1.3);
  const chest = add(new THREE.SphereGeometry(0.22, 14, 10), m2, 0, 0.3, 0.12, g); chest.scale.set(1.0, 1.0, 1.0);
  const head = group(0, 0.66, 0.2, g); add(new THREE.SphereGeometry(0.19, 16, 12), m1, 0, 0, 0, head);
  for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(0.055, 10, 8), mat('#ffffff', 0.4), sx * 0.1, 0.04, 0.13, head, false); add(new THREE.SphereGeometry(0.03, 8, 6), mat('#111', 0.3), sx * 0.105, 0.04, 0.17, head, false); }
  const bk = add(new THREE.ConeGeometry(0.06, 0.2, 8), beak, 0, -0.01, 0.24, head); bk.rotation.x = Math.PI / 2;
  const tail = add(new THREE.BoxGeometry(0.18, 0.04, 0.4), m1, 0, 0.3, -0.45, g); tail.rotation.x = 0.25;
  const wings = [-1, 1].map((sx) => { const wg = group(sx * 0.24, 0.42, 0.0, g); const w = add(new THREE.SphereGeometry(0.2, 12, 8), m1, sx * 0.17, 0, 0, wg); w.scale.set(1.5, 0.22, 0.9); return wg; });
  const legs = [-1, 1].map((sx) => { const lg = group(sx * 0.09, 0.15, 0.02, g); cyl(0.018, 0.018, 0.3, beak, 0, -0.12, 0, lg, 6); add(new THREE.BoxGeometry(0.07, 0.025, 0.14), beak, 0, -0.27, 0.04, lg); return lg; });
  if (big) { g.scale.setScalar(1.7); const fan = group(0, 0.45, -0.3, g); for (let k = 0; k < 9; k++) { const f = add(new THREE.ConeGeometry(0.1, 1.4, 6), mat(['#1fa05a', '#1f8a8a', '#2a6ac8'][k % 3], 0.6), 0, 0.5, -0.2, fan); f.rotation.x = -0.6; f.rotation.z = (k - 4) * 0.28; const eye = add(new THREE.SphereGeometry(0.1, 8, 6), mat('#e8c23a', 0.4), (k - 4) * 0.2, 1.1 - Math.abs(k - 4) * 0.06, -0.6, fan); } const crest = add(new THREE.ConeGeometry(0.05, 0.25, 6), mat('#2a6ac8'), 0, 0.2, 0, head); }
  g.userData = {body, head, wings, legs}; g.visible = false; return g;
}
const BIRD = makeBird(), PEA = makeBird(true);
function setBird(b, x, y, z, yaw, o = {}) { // y = where the feet touch
  const {fly = 0, flap = 0, look = 0, tilt = 0, sc = 1, vis = true} = o; b.visible = vis; b.position.set(x, y, z); b.rotation.set(0, yaw, 0); b.scale.setScalar(sc * (b === PEA ? 1.7 : 1));
  b.userData.wings.forEach((w, k) => { const sx = k ? 1 : -1; w.rotation.z = sx * (fly ? Math.sin(flap * 20) * 0.9 : 0.08 + o.spread * 1.2 || 0.08); });
  b.userData.legs.forEach((l) => { l.rotation.x = fly ? 0.9 : 0; }); b.userData.head.rotation.y = look; b.userData.head.rotation.z = tilt; b.userData.body.position.y = 0.34 + (fly ? 0.1 : Math.sin(flap * 3) * 0.008);
}
// the snake climbs a helix round the pole (x = 0), head first
const SK = {r: 0.15, N: 26, step: 0.17};
const snakeMat = mat('#4a9a3a', 0.6), snakeBelly = mat('#e8d26a', 0.6);
const snakeHead = group(0, 0, 0, scene); { add(new THREE.SphereGeometry(0.23, 12, 10), snakeMat, 0, 0, 0, snakeHead); for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(0.05, 8, 6), mat('#fff', 0.4), sx * 0.09, 0.07, 0.09, snakeHead, false); add(new THREE.SphereGeometry(0.028, 8, 6), mat('#111', 0.3), sx * 0.095, 0.07, 0.125, snakeHead, false); } add(new THREE.BoxGeometry(0.02, 0.01, 0.16), mat('#d8262c', 0.5), 0, -0.04, 0.2, snakeHead, false); }
let snakeMesh = null; snakeHead.visible = false;
const SS = 7.55;                                                    // path length up to the crossarm
const spath = (s, wig) => { // point on the path at distance s from the ground end
  if (s < 0) return V(0.34 - s * 0.9, 0.11, 0.1 + Math.sin(s * 3) * 0.22 * wig);
  const a = s * 1.25, y = 0.35 + s * 1.0, rad = 0.5 + Math.sin(s * 2.2) * 0.02 * wig; if (s <= SS) return V(Math.cos(a) * rad, y, Math.sin(a) * rad);
  const u = s - SS; return V(Math.cos(SS * 1.25) * rad * Math.max(0, 1 - u * 2.2) + 0.0, 0.35 + SS + u * 0.5 + Math.sin(u * 3) * 0.04, Math.sin(SS * 1.25) * rad * Math.max(0, 1 - u * 2.2));
};
function snake(sh, wig, vis = true) {
  if (snakeMesh) { scene.remove(snakeMesh); snakeMesh.geometry.dispose(); snakeMesh = null; } snakeHead.visible = vis; if (!vis) return [];
  const pts = []; for (let k = 0; k < SK.N; k++) pts.push(spath(sh - k * SK.step, wig));
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, SK.r, 8), n = g.attributes.position.count, col = new Float32Array(n * 3); const c1 = new THREE.Color('#4a9a3a'), c2 = new THREE.Color('#2f7a2a');
  for (let i = 0; i < n; i++) { const c = (Math.floor(i / 9) % 6 < 3) ? c1 : c2; col.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  snakeMesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.55})); snakeMesh.castShadow = true; scene.add(snakeMesh);
  snakeHead.position.copy(pts[0]); const d = pts[0].clone().sub(pts[1]).normalize(); snakeHead.quaternion.setFromUnitVectors(new V3(0, 0, 1), d); return pts;
}

/* ================= stickmen ================= */
const FA = {neutral: FACE.neutral, calm: FACE.calm, shock: FACE.shock, scared: FACE.scared, laugh: FACE.laugh, proud: FACE.proud, shout: FACE.shout, sad: FACE.sad, cry: FACE.cry};
const PPL = []; const seg = (id, t0, t1, a, o = {}) => PPL.push({id, t0, t1, a, ...o});
const ST = (x, z) => [x, z];
seg('MAN', 0, 6.7, [14, 5.2], {pose: 'idle', face: 'calm', sc: 1.3}); seg('KID', 0, 6.7, [-12, 5.6], {pose: 'wave', face: 'laugh', sc: 1.1}); seg('WO', 6.7, 21, [-4, 5.4], {pose: 'idle', face: 'neutral', sc: 1.3}); seg('MAN', 6.7, 21, [10, 5.4, -14, 5.4], {pose: 'walk', face: 'calm', sc: 1.3});
seg('MAN', 53.0, 60.9, [DX + 0.15, 2.45, 0], {pose: 'hold', face: (t) => (t < 55 ? 'calm' : 'shock'), sc: 1.3});
seg('LM', 68.6, 79.5, [TX + 4, 8.4, 15.2], {pose: 'up', face: 'calm', sc: 1.0});
seg('WO', 79, 88.7, [-4, 5.4], {pose: 'idle', face: 'shock', sc: 1.3}); seg('MAN', 79, 88.7, [8, 5.4], {pose: (t) => 'shrug', face: 'shock', sc: 1.3});
const CW = 2.4, CHT = 2.4, FOOT = 0.12, PPU = 150, NPOOL = 8; const SUNC = new THREE.Color('#fff4e2');
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,20,10,.55)'); g.addColorStop(0.6, 'rgba(10,20,10,.3)'); g.addColorStop(1, 'rgba(10,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const pool = []; for (let i = 0; i < NPOOL; i++) { const cv = document.createElement('canvas'); cv.width = CW * PPU; cv.height = CHT * PPU; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.35, toneMapped: false, fog: false}), root = group(0, 0, 0, scene), card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CHT), m); card.position.y = CHT / 2 - FOOT; root.add(card);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; scene.add(blob); root.visible = blob.visible = false; pool.push({cv, g, tx, m, root, card, blob}); }
let TINT = new THREE.Color('#fff4e2');
function actors(t) {
  for (const p of pool) p.root.visible = p.blob.visible = false; let slot = 0, i = 0;
  for (const s of PPL) { i++; if (!(t >= s.t0 && t < s.t1) || slot >= NPOOL) continue;
    const u = (t - s.t0) / (s.t1 - s.t0), a = s.a, walking = a.length > 3, x = walking ? lerp(a[0], a[2], u) : a[0], z = walking ? lerp(a[1], a[3], u) : a[1], y = !walking && a.length === 3 ? a[2] : (a.length === 3 ? a[2] : 0);
    const gx = a.length === 3 ? a[0] : x, gz = a.length === 3 ? a[1] : z, gy = a.length === 3 ? a[2] : 0; const X = walking ? x : gx, Z = walking ? z : gz, Y = walking ? 0 : gy;
    const mv = walking ? Math.atan2(a[2] - a[0], a[3] - a[1]) : null;
    const sc = s.sc ?? 1.3, p = pool[slot++], id = s.id, fa0 = typeof s.face === 'function' ? s.face(t) : s.face, fa = typeof fa0 === 'string' ? FA[fa0] ?? FA.neutral : fa0, ps = typeof s.pose === 'function' ? s.pose(t) : s.pose;
    const el = Math.atan2(camera.position.y - Y, Math.hypot(camera.position.x - X, camera.position.z - Z)), yaw = Math.atan2(camera.position.x - X, camera.position.z - Z);
    p.root.visible = true; p.root.quaternion.setFromEuler(new THREE.Euler(-el * 0.8, yaw, 0, 'YXZ')); p.root.position.set(X, Y, Z); p.root.scale.setScalar(sc); p.m.color.copy(TINT);
    let vy = 0; if (mv !== null) { let d = yaw - mv; d = Math.atan2(Math.sin(d), Math.cos(d)); vy = clamp(-d * 0.95, -0.9, 0.9); if (Math.abs(d) > 1.95) vy = 0; }
    const g = p.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.cv.width, p.cv.height); g.translate(p.cv.width / 2, p.cv.height - FOOT * PPU); g.scale(PPU, -PPU); g.lineJoin = g.lineCap = 'round';
    drawStick(g, costume(id, s.spec), POSE[ps]({t, i, ph: t * 5.2 + i * 1.3, v: {yaw: vy}, f: fa, o: s})); p.tx.needsUpdate = true; p.blob.visible = Y < 0.5; p.blob.position.set(X, Y + 0.05, Z); p.blob.scale.setScalar(sc);
  }
}

/* ================= tanks (the water idea) ================= */
const TKX = 60, tanks = group(TKX, 0, 0, scene), glass = new THREE.MeshStandardMaterial({color: '#bfe4f4', transparent: true, opacity: 0.28, roughness: 0.1, depthWrite: false}), waterM = new THREE.MeshStandardMaterial({color: '#3a9ae0', roughness: 0.3});
const TKR = 1.1, TKH = 2.2; const TK = [{x: -1.6, base: 2.6}, {x: 1.8, base: 0.2}].map((c) => { const g = group(c.x, c.base, 0, tanks); const glassM = add(new THREE.CylinderGeometry(TKR, TKR, TKH, 24, 1, true), glass, 0, TKH / 2, 0, g, false); glassM.renderOrder = 3; const water = add(new THREE.CylinderGeometry(TKR * 0.96, TKR * 0.96, 1, 24), waterM.clone(), 0, 0.5, 0, g, false); const lid = add(new THREE.CylinderGeometry(TKR, TKR, 0.1, 24), mat('#5a6270', 0.5, 0.5), 0, -0.05, 0, g);
  if (c.base > 1) { for (const [dx, dz] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) bx(0.12, c.base, 0.12, steel, dx, -c.base / 2, dz, g); bx(2.4, 0.12, 1.4, steel, 0, -c.base + 0.06, 0, g); } else bx(2.6, 0.2, 1.8, mat('#6a5a4a', 0.9), 0, -0.1, 0, g); return {g, water}; });
const pipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.6 + TKR, 2.9, 0), V(0.0, 2.9, 0.1), V(0.1, 0.6, 0.1), V(1.8 - TKR, 0.6, 0)]), 30, 0.09, 8), mat('#6a7482', 0.4, 0.6)); tanks.add(pipe); pipe.position.set(0, 0, 0);
function setTanks(hA, hB, flow, tintYellow) { for (const [k, h] of [[0, hA], [1, hB]]) { const w = TK[k].water; w.scale.y = Math.max(0.01, h * TKH); w.position.y = h * TKH / 2; w.material.color.set(tintYellow ? '#f2c23a' : '#3a9ae0'); w.material.emissive.set(tintYellow ? '#c88a00' : '#000'); w.material.emissiveIntensity = tintYellow ? 0.45 : 0; } }

/* ================= labels, glows and electricity ================= */
const LABS = []; const lab = (t0, t1, text, x, y, z, o = {}) => LABS.push({t0, t1, text, x, y, z, ...o});
const labTex = (text, col, bg) => canvasTex(512, 160, (c, w, h) => { c.fillStyle = bg; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 36); c.fill(); c.lineWidth = 8; c.strokeStyle = col; c.stroke(); c.fillStyle = col; c.font = 'bold 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 84; while (c.measureText(text).width > w - 70) { s -= 4; c.font = `bold ${s}px sans-serif`; } c.fillText(text, w / 2, h / 2 + 4); });
// the labels
lab(0, 0, '', 0, 0, 0);
lab(7.4, 11, '11,000 V', -3.2, 10.2, 1.2, {col: '#ffcf3a', sc: 2.6}); lab(11.4, 12.7, 'BARE WIRE', 6.6, 9.5, 1.2, {col: '#ffffff', sc: 2.6});
lab(14.0, 17.6, 'AIR = INSULATION', 2.6, 9.4, 1.2, {col: '#7fe0ff', sc: 3.2}); lab(17.6, 21.3, 'COOLS WELL · CHEAP', 2.6, 9.4, 1.2, {col: '#ffcf3a', sc: 3.2}); lab(19.0, 21.3, 'INSULATOR', 3.6, 7.5, 1.2, {col: '#ffffff', sc: 2.4});
lab(21.7, 24.4, 'HIGH → LOW = FLOW', TKX, 5.8, 0, {col: '#9fe0ff', sc: 3.6}); lab(24.8, 27.2, 'SAME LEVEL = NO FLOW', TKX, 5.8, 0, {col: '#ffffff', sc: 3.8}); lab(27.6, 30.6, 'VOLTAGE DIFFERENCE → CURRENT', TKX, 5.8, 0, {col: '#ffd84a', sc: 4.4});
lab(31.0, 36, '11,000 V', 0.5, 9.7, 1.2, {col: '#ffcf3a', sc: 1.6}); lab(31.0, 36, '11,000 V', 1.5, 9.7, 1.2, {col: '#ffcf3a', sc: 1.6}); lab(36.0, 40.5, 'DIFFERENCE = 0', 1.0, 10.4, 1.2, {col: '#7aff9a', sc: 3.0});
lab(42.7, 53, '11,000 V', -1.6, 9.0, 0.8, {col: '#ffcf3a', sc: 1.3}); lab(45.3, 53, '0 V', 0.8, 1.0, 0.9, {col: '#7aff9a', sc: 1.4}); lab(48.7, 52.7, 'DIFFERENCE 11,000 V', 3.2, 5.2, 1.2, {col: '#ff6a5a', sc: 3.4});
lab(54.7, 56.6, 'WIRE 11,000 V', DX + 1.8, 3.6, 2.6, {col: '#ffcf3a', sc: 2.6}); lab(57.3, 60.6, 'FEET 0 V → EARTH', DX + 1.0, 0.5, 3.0, {col: '#7aff9a', sc: 2.8});
lab(61, 63.2, 'BIG WINGS', 0.0, 10.3, 1.2, {col: '#ffffff', sc: 2.2}); lab(64.0, 66.4, 'TWO WIRES = DANGER', 0.0, 11.2, 1.2, {col: '#ff6a5a', sc: 3.2}); lab(66.4, 68.6, '6 PEAFOWL LOST', 0, 0, 0, {col: '#ffffff'});
lab(70.0, 74.0, '400 kV LIVE LINE', TX + 4, 29.0, 8.5, {col: '#ffd84a', sc: 5.0}); lab(74.2, 79.3, 'SUIT = SAME VOLTAGE → NO CURRENT', TX + 4, 29.0, 8.5, {col: '#7aff9a', sc: 7.5});
lab(82.7, 86, 'BREAKER TRIP → LIGHTS OUT', 0.0, 9.2, 5, {col: '#ff6a5a', sc: 4.4});
const HUDT = new Set(['BARE WIRE', 'AIR = INSULATION', 'COOLS WELL · CHEAP', 'HIGH → LOW = FLOW', 'SAME LEVEL = NO FLOW', 'VOLTAGE DIFFERENCE → CURRENT', 'DIFFERENCE = 0', 'DIFFERENCE 11,000 V', 'WIRE 11,000 V', 'FEET 0 V → EARTH', 'BIG WINGS', 'TWO WIRES = DANGER', '6 PEAFOWL LOST', '400 kV LIVE LINE', 'SUIT = SAME VOLTAGE → NO CURRENT', 'BREAKER TRIP → LIGHTS OUT']);
const HUD = LABS.filter((l) => HUDT.has(l.text));
const LABS_S = LABS.filter((l) => l.text && !HUDT.has(l.text)).map((l) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: labTex(l.text, l.col ?? '#fff', 'rgba(10,18,36,.82)'), transparent: true, depthTest: false, fog: false, toneMapped: false})); s.renderOrder = 10; s.scale.set(l.sc, l.sc * 160 / 512, 1); s.visible = false; scene.add(s); return {...l, s}; });
const glow = (c) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: dotT, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false})); s.renderOrder = 6; s.visible = false; scene.add(s); return s; };
const GL = [...Array(160)].map(() => glow('#ffe070')), PU = [...Array(260)].map(() => sprite(puffT, '#ffffff', scene)); for (const s of PU) { s.visible = false; s.renderOrder = 5; }
let gi = 0, pi = 0; const gl = (x, y, z, size, col, op = 1) => { if (gi >= GL.length) return; const s = GL[gi++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = op; };
const pf = (x, y, z, size, col, op) => { if (pi >= PU.length) return; const s = PU[pi++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = op; };
const bolt = (a, b, t, k, n = 14, jit = 0.22, size = 0.2) => { for (let i = 0; i <= n; i++) { const u = i / n, e = Math.sin(u * Math.PI); const x = lerp(a.x, b.x, u) + (rr(k + i, Math.floor(t * 24)) - 0.5) * jit * 2 * e, y = lerp(a.y, b.y, u) + (rr(k + i * 3, Math.floor(t * 24) + 5) - 0.5) * jit * 2 * e, z = lerp(a.z, b.z, u) + (rr(k + i * 5, Math.floor(t * 24) + 9) - 0.5) * jit * 2 * e; gl(x, y, z, size * 1.8, '#ffe070', 0.9); gl(x, y, z, size * 0.7, '#ffffff', 1); } };
const flash = (p, t, t0, dur, size = 2.4) => { const u = (t - t0) / dur; if (u < 0 || u > 1) return; gl(p.x, p.y, p.z, size * (0.6 + u), '#fff2a8', 1 - u); gl(p.x, p.y, p.z, size * 0.4, '#ffffff', 1 - u); for (let k = 0; k < 8; k++) { const a = k * 0.785 + rr(k, 3), r = u * 1.6; gl(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.8, p.z, 0.22, '#ffd040', 1 - u); } };
const liveWires = (on) => wireM.forEach((m) => { m.emissiveIntensity = on; });
const pulses = (x0, x1, y, z, t, speed, n, col = '#ffb400') => { for (let k = 0; k < n; k++) { const u = (((t * speed) + k / n) % 1 + 1) % 1; gl(lerp(x0, x1, u), y, z, 0.36, col, 0.95); } };
const stars = (p, t, n = 4) => { for (let k = 0; k < n; k++) { const a = t * 3 + k * TAU / n; gl(p.x + Math.cos(a) * 0.4, p.y + 0.35 + Math.sin(t * 5 + k) * 0.05, p.z + Math.sin(a) * 0.4, 0.18, '#ffd84a', 1); } };

/* ================= cameras ================= */
const K = (px, py, pz, tx, ty, tz, fov) => [px, py, pz, tx, ty, tz, fov];
const mv = (t0, t1, A, B, e = 'io') => (t) => { let u = clamp((t - t0) / (t1 - t0)); if (e === 'io') u = ease(u); else if (e === 'out') u = 1 - (1 - u) * (1 - u); return A.map((a, i) => lerp(a, B[i], u)); };
const SH = [
  [0, 1.33, mv(0, 1.33, [7, 6.2, 17, 1.5, 7.4, 0, 46], [4.5, 7.2, 10, 0.6, 8.2, 0, 42])],
  [1.33, 2.67, mv(1.33, 2.67, [3.2, 8.4, 4.4, 0, 8.0, 0, 38], [2.6, 8.1, 4.6, 0, 7.4, 0, 40])],
  [2.67, 6.67, mv(2.67, 6.67, [0.9, 9.2, 3.6, 1.8, 8.85, 0, 34], [2.7, 9.0, 3.0, 1.8, 8.85, 0, 26])],
  [6.67, 11.33, mv(6.67, 11.33, [-26, 9.5, 18, -6, 8.4, 0, 46], [-8, 10.2, 15, 4, 8.4, 0, 46])],
  [11.33, 12.67, mv(11.33, 12.67, [8.5, 9.1, 3.8, 5.2, 8.35, 0, 30], [7.5, 8.9, 3.4, 5.2, 8.35, 0, 26])],
  [12.67, 18.67, mv(12.67, 18.67, [5.8, 8.4, 4.8, 1.2, 8.0, 0, 36], [4.2, 8.9, 4.2, 1.2, 8.1, 0, 36])],
  [18.67, 21.33, mv(18.67, 21.33, [3.6, 7.0, 5.2, 0, 8.0, 0, 34], [2.0, 8.4, 5.0, 0, 8.0, 0, 34])],
  [21.33, 24.67, mv(21.33, 24.67, [TKX - 2, 3.4, 14, TKX + 0.1, 2.6, 0, 42], [TKX + 2, 3.6, 13, TKX + 0.1, 2.6, 0, 42])],
  [24.67, 27.33, mv(24.67, 27.33, [TKX + 1, 3.2, 13, TKX + 0.1, 2.4, 0, 42], [TKX - 1, 3.2, 13, TKX + 0.1, 2.4, 0, 42])],
  [27.33, 30.67, mv(27.33, 30.67, [TKX - 2, 3.4, 14, TKX + 0.1, 2.6, 0, 44], [TKX + 1.5, 3.6, 13, TKX + 0.1, 2.6, 0, 44])],
  [30.67, 36.0, mv(30.67, 36.0, [0.2, 9.3, 3.6, 1.0, 8.9, 0, 30], [2.2, 9.2, 3.2, 1.0, 8.9, 0, 26])],
  [36.0, 40.67, mv(36.0, 40.67, [6, 8.8, 9, 0.8, 8.6, 0, 44], [-1.5, 8.9, 9, 0.8, 8.6, 0, 44])],
  [40.67, 45.33, mv(40.67, 45.33, [5, 7.0, 8, 0.2, 6.2, 0, 46], [4, 6.0, 9, 0.2, 5.6, 0, 48])],
  [45.33, 49.33, mv(45.33, 49.33, [-5.5, 5.0, 9, 0, 4.8, 0, 52], [-3.5, 5.2, 9.5, 0, 4.8, 0, 52])],
  [49.33, 53.33, mv(49.33, 53.33, [5, 7.0, 7.5, 0, 6.4, 0, 44], [3.5, 7.0, 7, 0, 6.4, 0, 42])],
  [53.33, 57.33, mv(53.33, 57.33, [DX - 3.5, 2.4, 6.4, DX + 0.3, 2.2, 2.4, 40], [DX - 2.6, 2.0, 6.0, DX + 0.3, 1.9, 2.4, 38])],
  [57.33, 60.67, mv(57.33, 60.67, [DX + 3.2, 0.9, 6.6, DX + 0.3, 1.2, 2.4, 38], [DX + 2.0, 1.4, 6.0, DX + 0.3, 1.2, 2.4, 36])],
  [60.67, 63.33, mv(60.67, 63.33, [9, 9.5, 11, -2, 9.8, 0, 54], [5, 9.6, 8.5, 0, 9.3, 0, 44])],
  [63.33, 66.0, mv(63.33, 66.0, [4.2, 10.0, 9, 0, 8.6, 0, 42], [3.0, 9.6, 8, 0, 8.2, 0, 40])],
  [66.0, 68.67, mv(66.0, 68.67, [0, 6.0, 9, 0, 6.5, 0, 52], [0, 7.5, 12, 0, 7.5, 0, 56])],
  [68.67, 72.0, mv(68.67, 72.0, [TX - 6, 3, 30, TX + 1, 18, 4, 50], [TX + 8, 8, 26, TX + 4, 20, 8, 46])],
  [72.0, 79.33, mv(72.0, 79.33, [TX + 9, 15.8, 18, TX + 4, 17.5, 8.5, 34], [TX + 7, 16.8, 13, TX + 4, 17.6, 8.5, 30])],
  [79.33, 82.67, mv(79.33, 82.67, [-8, 4.5, 14, 0, 5.8, 0, 46], [-2.5, 6.0, 9.5, 0.1, 6.8, 0, 42])],
  [82.67, 86.0, mv(82.67, 86.0, [-18, 8, 24, 0, 5, 0, 46], [-30, 12, 40, 10, 5, 0, 52])],
  [86.0, 88.8, mv(86.0, 88.8, [-6, 5, 18, 0, 5, 0, 44], [-3, 5.5, 14, 0, 5.4, 0, 40])],
];
const camAt = (t) => { const s = SH.find((q) => t >= q[0] && t < q[1]) ?? SH[SH.length - 1]; return s[2](t); };

/* ================= one frame ================= */
const BR = {x: 1.8}; // where the bird sits
const wireTop = WIRE_Y + 0.07;
function view(t) {
  gi = 0; pi = 0; for (const s of GL) s.visible = false; for (const s of PU) s.visible = false;
  // light mood: day, sunset (tower), night
  const dusk = t >= 68.6 && t < 79.3, night = t >= 79.3;
  scene.background = night ? NIGHT : dusk ? SKYG : SKYD; scene.fog.color.set(night ? '#0d1530' : dusk ? '#e8b898' : '#d6e6f0'); scene.fog.density = dusk ? 0.003 : 0.004;
  hemi.color.set(night ? '#3a4a8a' : dusk ? '#e8b4a0' : '#c4dcf4'); hemi.intensity = night ? 0.55 : dusk ? 1.0 : 1.2; sun.color.set(night ? '#6a7ac0' : dusk ? '#ffb070' : '#fff0d6'); sun.intensity = night ? 0.8 : dusk ? 2.6 : 3.0;
  const focus = camAt(t), fx = focus[3], fz = focus[5]; sun.position.set(fx - 14, 26, fz + 18); if (dusk) sun.position.set(fx - 30, 14, fz + 8); sun.target.position.set(fx, 0, fz);
  TINT.set(night ? '#7a86c0' : dusk ? '#ffd8b0' : '#fff4e2');
  const out_ = t >= 82.7; WIN.color.set(night && !out_ ? '#ffd98a' : night ? '#1a2030' : '#e8dcb0'); LAMPB.material.color.set(night && !out_ ? '#fff2c0' : '#444c58');
  tanks.visible = t >= 21 && t < 31; dang.visible = t >= 52.5 && t < 61; sign.visible = dang.visible;
  // wires glow while we talk about the live wire
  liveWires(t >= 30.67 && t < 53 ? 0.18 + 0.1 * Math.sin(t * 6) : 0);
  // bird
  let bv = false; const B0 = V(BR.x, wireTop, 0);
  if (t < 1.33) { const u = clamp(t / 1.33); setBird(BIRD, lerp(-9, BR.x, ease(u)), lerp(11.5, wireTop, ease(u)) + Math.sin(u * 12) * 0.25 * (1 - u), lerp(5, 0, u), Math.PI / 2 * 1.0, {fly: u < 0.92, flap: t}); bv = true; }
  else if (t < 6.67) { setBird(BIRD, BR.x, wireTop, 0, 0.9, {flap: t, look: Math.sin(t * 1.3) * 0.4 - (t > 3.2 ? 0.9 : 0), tilt: t > 4.5 && t < 6.2 ? 0.45 : 0}); bv = true; }
  else if (t >= 30.67 && t < 40.67) { setBird(BIRD, 1.0, wireTop, 0, 0.3, {flap: t, look: Math.sin(t) * 0.3}); bv = true; }
  else if (t >= 6.67 && t < 22) { setBird(BIRD, -4.5, wireTop, 0, -0.6, {flap: t, look: Math.sin(t * 0.9) * 0.5}); bv = true; }
  else if (t >= 72) bv = false; if (!bv) BIRD.visible = false;
  // snake: climbs and is zapped (hook), drapes over the wire (explain), shorts the line at night (breaker)
  let pts = [];
  if (t < 3.3) { const sh = t < 1.6 ? lerp(0.5, SS + 0.55, ease(clamp(t / 1.6))) : t < 2.2 ? SS + 0.55 : SS + 0.55 - ease(clamp((t - 2.2) / 0.9)) * (SS + 0.1); pts = snake(Math.max(sh, 0.9), t < 1.6 ? 1 : t < 2.2 ? 3 : 0.6, true); if (t >= 1.6 && t < 2.2) { flash(V(0, WIRE_Y, 0), t, 1.55, 0.6, 2.6); bolt(V(0, WIRE_Y, 0), pts[3] ?? V(0, 7, 0), t, 11, 10, 0.25); } if (t > 2.4) stars(pts[0], t); }
  else if (t >= 40.67 && t < 55) { const sh = SS + 0.55 - (t > 52.7 ? ease(clamp((t - 52.7) / 0.8)) * 3.5 : 0), wg = t > 49.3 && t < 52.7 ? 4 + Math.sin(t * 50) : 0.8; pts = snake(sh, wg, true);
    if (t > 49.3 && t < 52.7) { for (let k = 2; k < pts.length - 2; k += 2) { const p = pts[k]; gl(p.x, p.y, p.z, 0.5 + 0.2 * Math.sin(t * 30 + k), '#ffe070', 0.85); } bolt(V(0, WIRE_Y, 0), pts[pts.length - 3], t, 31, 18, 0.3); if (t < 49.7) flash(V(0, WIRE_Y, 0), t, 49.3, 0.5, 2.2); }
    if (t >= 52.7 && t < 53.6) flash(V(0, 7.5, 0), t, 52.7, 0.7, 3); if (t > 53.2) stars(pts[0], t); }
  else if (t >= 79.33 && t < 86) { const sh = SS + 0.55 - (t > 82.9 ? ease(clamp((t - 82.9) / 1)) * 3.5 : 0); pts = snake(sh, t > 81.6 && t < 82.9 ? 4 : 0.8, true); if (t > 81.6 && t < 82.9) { bolt(V(0, WIRE_Y, 0), pts[pts.length - 3], t, 7, 16, 0.3); flash(V(0, 7.5, 0), t, 82.4, 0.7, 5); } }
  else snake(0, 0, false);
  // bird moments
  if (t >= 30.67 && t < 36) { for (const f of [0.5, 1.5]) gl(f, wireTop + 0.02, 0, 0.5, '#ffcf3a', 0.55 + 0.25 * Math.sin(t * 8)); }
  if (t >= 36.67 && t < 40.67) pulses(-4, 6, wireTop + 0.02, 0, t, 0.9, 7);
  if (t >= 7.3 && t < 11.3) pulses(-14, 14, wireTop, 0, t, 0.35, 8, '#ffd24a');
  if (t >= 14 && t < 21.3) for (let k = 0; k < 14; k++) { const a = t * 0.8 + k * 1.9, u = (t * 0.5 + k * 0.173) % 1; gl(1.0 + Math.cos(a) * 1.9, 8.3 + (rr(k, 2) - 0.5) * 1.6 + u * 0.4, 0.4 + Math.sin(a) * 1.1, 0.2, '#9fe8ff', 0.7); }
  // tanks
  if (tanks.visible) { let hA = 0.9, hB = 0.2, flow = 0, yel = t >= 27.33; if (t < 24.67) { const u = clamp((t - 21.7) / 2.8); hA = lerp(0.9, 0.55, u); hB = lerp(0.2, 0.55, u); flow = u < 1 ? 1 : 0; } else if (t < 27.33) { hA = 0.55; hB = 0.55; } else { const u = clamp((t - 27.7) / 2.8); hA = lerp(0.9, 0.55, u); hB = lerp(0.2, 0.55, u); flow = u < 1 ? 1 : 0; }
    setTanks(hA, hB, flow, yel); if (flow) for (let k = 0; k < 8; k++) { const u = ((t * 1.3 + k / 8) % 1), pt = pipe.geometry.parameters.path.getPoint(u); gl(TKX + pt.x, pt.y, pt.z, 0.22, yel ? '#ffd84a' : '#8ad0ff', 0.95); }
    if (t >= 24.67 && t < 27.33) { gl(TKX + 0.1, 1.8, 0.2, 0.9, '#ff6a5a', 0.0); } }
  // the wire the man touches
  if (dang.visible && t >= 54.7) { const hand = V(DX + 0.6, 1.45, 2.6); gl(hand.x, hand.y, hand.z, 0.6 + 0.2 * Math.sin(t * 40), '#ffe070', 0.9); if (t >= 55.6) { const feet = V(DX + 0.15, 0.05, 2.45); bolt(hand, feet, t, 3, 12, 0.18); for (let k = 0; k < 5; k++) gl(DX + 0.15 + (rr(k, 6) - 0.5) * 1.2, 0.08, 2.5 + (rr(k, 7) - 0.5) * 0.8, 0.3, '#7aff9a', 0.5 + 0.4 * Math.sin(t * 9 + k)); } }
  // the peacock
  if (t >= 60.67 && t < 68.67) { let x = 0, y = wireTop, z = 0.0, o = {}; if (t < 63.33) { const u = clamp((t - 60.67) / 2.4); x = lerp(-10, 0.0, ease(u)); y = lerp(13, wireTop, ease(u)); o = {fly: u < 0.96, flap: t, spread: 0.3}; z = lerp(4, 0.6, u); }
    else if (t < 64.2) { o = {flap: t, spread: 0.9}; z = 0.6; } else if (t < 66) { const u = clamp((t - 64.2) / 1.6); y = wireTop - ease(u) * 6.5; z = 0.6; o = {flap: t, spread: 0.2}; PEA.rotation.z = u * 1.4; } else { y = -50; }
    setBird(PEA, x, y, z, Math.PI / 2, o); if (t >= 64.2 && t < 66) PEA.rotation.z = clamp((t - 64.2) / 0.6) * 1.2; if (t >= 63.33 && t < 64.6) { flash(V(0, WIRE_Y, 0.6), t, 63.33, 0.6, 3.2); bolt(V(0, WIRE_Y, -1.2), V(0, WIRE_Y, 1.2), t, 5, 10, 0.25); } if (t >= 64.2 && t < 66) stars(V(x, y + 1, z), t, 4); }
  else PEA.visible = false;
  if (t >= 66.4 && t < 68.67) for (let k = 0; k < 6; k++) { const u = clamp((t - 66.4 - k * 0.12) / 0.4); if (u > 0) { gl(-2.5 + k * 1.0, 6.4, 3, 1.5 * u, '#4a8ae8', 0.95); gl(-2.5 + k * 1.0, 6.4, 3, 0.5 * u, '#ffffff', 0.9); } }
  // the tower and the lineman: gentle sparks along the live wire
  if (t >= 70 && t < 79.3) { pulses(TX - 20, TX + 28, 16.95, 8.5, t, 0.5, 6, '#ffd24a'); if (t >= 74.2) for (let k = 0; k < 5; k++) gl(TX + 4 + (rr(k, 2) - 0.5) * 1.4, 16.9 + (rr(k, 3)) * 1.6, 8.7, 0.3, '#7aff9a', 0.5 + 0.4 * Math.sin(t * 7 + k)); }
  // blackout puffs of smoke at the end
  if (t >= 82.7 && t < 86) pf(0, 8.4, 0, 1.3, '#cfcfd8', clamp(1 - (t - 82.7) / 3) * 0.7);
  // labels
  for (const L of LABS_S) { const vis = t >= L.t0 && t < L.t1; L.s.visible = vis; if (vis) { const a = clamp(Math.min((t - L.t0) / 0.25, (L.t1 - t) / 0.2)); L.s.material.opacity = a; L.s.position.set(L.x, L.y + (1 - a) * 0.3, L.z); } }
  const k = camAt(t); camera.position.set(k[0], k[1], k[2]); camera.fov = k[6]; camera.updateProjectionMatrix(); camera.lookAt(k[3], k[4], k[5]);
  actors(t); renderer.render(scene, camera);
}
function frame(t) {
  view(t); oc.globalAlpha = 1; oc.drawImage(renderer.domElement, 0, 0);
  const w = out.width, h = out.height, v = oc.createRadialGradient(w / 2, h * 0.5, h * 0.32, w / 2, h * 0.5, h * 0.74); v.addColorStop(0, 'rgba(10,20,30,0)'); v.addColorStop(1, 'rgba(10,20,30,.2)'); oc.fillStyle = v; oc.fillRect(0, 0, w, h);
  for (const L of HUD) { if (!(t >= L.t0 && t < L.t1)) continue; const a = clamp(Math.min((t - L.t0) / 0.25, (L.t1 - t) / 0.2)); let fs = h * 0.034; oc.font = `bold ${fs}px sans-serif`; while (oc.measureText(L.text).width > w * 0.86 && fs > 10) { fs -= 2; oc.font = `bold ${fs}px sans-serif`; } const tw = oc.measureText(L.text).width + fs * 1.4, ph = fs * 1.9, px = (w - tw) / 2, py = h * 0.115 - (1 - a) * fs; oc.globalAlpha = a; oc.fillStyle = 'rgba(10,18,36,.86)'; oc.beginPath(); oc.roundRect(px, py, tw, ph, ph / 2); oc.fill(); oc.lineWidth = fs * 0.12; oc.strokeStyle = L.col ?? '#fff'; oc.stroke(); oc.fillStyle = L.col ?? '#fff'; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText(L.text, w / 2, py + ph / 2 + fs * 0.05); oc.globalAlpha = 1; }
  if (t < 0.4) { oc.fillStyle = `rgba(0,0,0,${1 - t / 0.4})`; oc.fillRect(0, 0, w, h); }
  if (t > 86.2) { const a = clamp((t - 86.2) / 0.6), pw = w * 0.5, ph = h * 0.06, px = w * 0.25, py = h * 0.12; oc.globalAlpha = a; oc.fillStyle = '#e02a2a'; oc.beginPath(); oc.roundRect(px, py, pw, ph, ph / 2); oc.fill(); oc.fillStyle = '#fff'; oc.font = `bold ${ph * 0.46}px sans-serif`; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText('FOLLOW FOR MORE', px + pw / 2, py + ph / 2); oc.globalAlpha = 1; }
  if (t > 88.0) { oc.fillStyle = `rgba(0,0,0,${clamp((t - 88.0) / 0.7)})`; oc.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.92);
}
window.frame = frame; window.FPS = FPS; window.TOTAL = Math.round(DURATION * FPS); window.done = true;
