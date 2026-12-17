// "Sand dam": the water hidden under the sand. Story time -> picture. Line times come from timing.json (estimated now, the owner's voice later).
import {THREE, clamp, lerp, ease, span, rr, canvas, tex, textTex, softDot} from './kit.js';
import {mat, add, box, cyl, ball, group, canvasTex} from '../../assets3d/kit.js';
import {riverbed, damSection, rainCloud, flood, hills, hut, pond, bedHeight, PIT, SEC} from '../../assets3d/sand_dam.js';
import {cow} from '../../assets3d/animals.js';
import {actor, spade, basket, pot, headcloth} from '../../assets3d/mani_actor.js';
import timing from './timing.json';
import FONT from './node_modules/@expo-google-fonts/noto-sans-telugu/800ExtraBold/NotoSansTelugu_800ExtraBold.ttf';
const W = 1080, H = 1920, FPS = 24, PI = Math.PI, DUR = Math.ceil((timing.duration + 0.9) * FPS) / FPS, L = timing.lines.map((x) => x[0]);
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * SCALE, H * SCALE);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 500);
const hemi = new THREE.HemisphereLight('#fff1d0', '#8a5030', 1.3); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0c8', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004; Object.assign(sun.shadow.camera, {left: -14, right: 14, top: 14, bottom: -10, near: 1, far: 70}); scene.add(sun, sun.target);
const out = canvas(W * SCALE, H * SCALE), oc = out.getContext('2d');
const LOOK = {
  dry: {sky: 'sDry', fog: ['#e6dcc0', 30, 150], hemi: ['#d8e8ff', '#9a7650', 1.35], sun: ['#ffe6a8', 2.8], tint: null, glare: 1},
  rain: {sky: 'sRain', fog: ['#8d9eac', 14, 70], hemi: ['#cfe0ee', '#4a4a38', 1.5], sun: ['#bcd0e8', 1.2], tint: 'rgba(40,70,120,.12)'},
  sec: {sky: 'sSec', fog: ['#cfe0ea', 40, 160], hemi: ['#f4f8ff', '#8a7048', 1.55], sun: ['#fff2d0', 2.0], tint: null},
  secrain: {sky: 'sRain', fog: ['#8d9eac', 40, 160], hemi: ['#dfe9f4', '#6a5a40', 1.5], sun: ['#cfdcec', 1.3], tint: 'rgba(40,70,120,.10)'},
  vista: {sky: 'sVista', fog: ['#d6e6e0', 40, 190], hemi: ['#eaf6ff', '#7a6a40', 1.4], sun: ['#fff0c8', 2.4], tint: null},
  dusk: {sky: 'sDusk', fog: ['#e8a878', 30, 150], hemi: ['#ffd8a8', '#6a3c40', 1.2], sun: ['#ffb060', 2.5], tint: 'rgba(255,140,60,.10)'},
};
function skyDome(stops, sunCol) {
  const t = tex(64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); for (const [u, col] of stops) g.addColorStop(u, col); c.fillStyle = g; c.fillRect(0, 0, 64, 512); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 24), new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, fog: false, toneMapped: false}));
  if (sunCol) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: softDot(sunCol, 1), fog: false, depthWrite: false, toneMapped: false})); s.position.set(-22, 52, -105); s.scale.setScalar(40); m.add(s); const d = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.MeshBasicMaterial({color: '#fffbe4', fog: false, toneMapped: false})); d.position.set(-22, 52, -104); d.lookAt(0, 0, 0); m.add(d); }
  return m;
}
let SKIES, SET = {}, A = {}, R_, S_, CL, FL, POND, COW, BOARD, RAYS, PIT_API, SBG;
const SC = {R: 0, S: 600};
function build() {
  SKIES = {sDry: skyDome([[0, '#4a90d0'], [0.32, '#9ccaec'], [0.46, '#f2eed8'], [0.55, '#dcc89c'], [1, '#a88a64']], '255,240,180'),
    sVista: skyDome([[0, '#2f78c8'], [0.3, '#72b4e8'], [0.47, '#e2f2f4'], [1, '#b8d0c0']], '255,246,200'),
    sRain: skyDome([[0, '#2a3348'], [0.3, '#4c5a74'], [0.47, '#94a6b6'], [1, '#5a6a60']]),
    sSec: skyDome([[0, '#5a9ad8'], [0.35, '#a8d0f0'], [0.5, '#e8f0f0'], [1, '#c8b890']], '255,244,190'),
    sDusk: skyDome([[0, '#3a3478'], [0.25, '#8a5890'], [0.4, '#f08a5c'], [0.47, '#ffc070'], [1, '#804040']], '255,190,110')};
  for (const k in SKIES) { SKIES[k].visible = false; scene.add(SKIES[k]); }
  for (const k of ['R', 'S']) { SET[k] = group(0, 0, 0, scene); SET[k].position.x = SC[k]; }
  R_ = riverbed(SET.R); hills(SET.R); PIT_API = R_;
  hut(SET.R, -9, -25, 1.3, 0.3); hut(SET.R, -3, -27, 1.15, -0.2); hut(SET.R, 4, -26, 1.25, 0.1); hut(SET.R, 11, -28, 1.1, -0.3);
  CL = rainCloud(SET.R); CL.g.position.set(2, 11, -6); CL.g.scale.setScalar(1.6);
  FL = flood(SET.R, {len: 70, wid: 11}); FL.mesh.position.z = 0;
  POND = pond(SET.R, -16, -15, 4.2);
  COW = cow(); COW.position.set(5.6, bedHeight(5.6, -2.2), -2.2); COW.rotation.y = 2.4; COW.scale.setScalar(1.05); SET.R.add(COW);
  // section scene
  S_ = damSection(SET.S); S_.g.position.y = 0;
  CL.sec = rainCloud(SET.S); CL.sec.g.position.set(-0.4, 4.4, 0); CL.sec.g.scale.setScalar(0.6);
  const bgT = canvasTex(8, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#00000000'); g.addColorStop(0.49, '#00000000'); g.addColorStop(0.5, '#a88a5a'); g.addColorStop(1, '#5a4228'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  SBG = add(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({map: bgT, fog: false, toneMapped: false, transparent: true}), 0, 0, -6, SET.S, false); SBG.position.y = 0;
  const top = add(new THREE.PlaneGeometry(90, 14), mat('#d9b878', 1), 0, 0.0, -6.3, SET.S, false); top.rotation.x = -PI / 2; top.position.set(0, -0.02, -7 + 0);
  RAYS = group(0, 0, 0, SET.S); const rt = canvasTex(32, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,170,0)'); g.addColorStop(1, 'rgba(255,240,170,.85)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  for (let i = 0; i < 7; i++) { const r = add(new THREE.PlaneGeometry(0.35, 6), new THREE.MeshBasicMaterial({map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), -3.2 + i * 1.05, 3.0, 2.0, RAYS, false); r.rotation.z = 0.0; }
  BOARD = add(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({map: textTex('సబ్-సర్ఫేస్ శాండ్ డ్యామ్స్', {w: 1400, h: 350, size: 150, bg: '#7a4a22'}), transparent: true, toneMapped: false, fog: false}), 0, 3.8, 1.8, SET.S, false);
  for (const n of ['rangadu', 'lakshmamma', 'ajja']) { A[n] = actor(SET.R, n); A[n].g.visible = false; A[n + '_s'] = actor(SET.S, n); A[n + '_s'].g.visible = false; }
}
// ---- shots: [t0, set, look, camFrom, camTo, atFrom, atTo, dissolveSeconds]
const SH = [
  [0, 'R', 'dry', [-14, 3.4, 16], [-9, 2.6, 12], [2, 1.4, 0], [1, 0.9, 0.3], 0],
  [L[1], 'R', 'dry', [4.2, 1.9, 7.2], [2.9, 1.5, 4.0], [0.9, 0.9, 0.4], [0.7, 0.9, 0.4], 0],
  [L[2], 'R', 'dry', [5.0, 0.5, 3.8], [4.2, 0.9, 3.4], [-3, 6.5, -20], [-3.5, 8, -20], 0],
  [L[2] + 2.5, 'R', 'dry', [3.3, 1.5, 2.7], [2.9, 1.5, 2.3], [1.5, 1.2, 0.8], [1.5, 1.2, 0.8], 0],
  [L[3], 'R', 'dry', [1.9, 2.7, 2.7], [0.9, 2.9, 1.7], [0, -0.3, 0.2], [0, -0.5, 0.2], 0],
  [L[4], 'R', 'dry', [1.5, 1.1, 2.2], [0.8, 0.7, 1.5], [0, -0.3, 0.2], [0, -0.4, 0.2], 0],
  [L[5], 'R', 'vista', [1.5, 1.5, 3.2], [-18, 9, 24], [0, 0.4, 0], [0, 2.2, -10], 0],
  [L[6], 'R', 'rain', [-12, 2.6, 9], [-4, 1.7, 6.5], [4, 0.6, 0], [5, 0.5, 0], 0.6],
  [L[6] + 3.3, 'R', 'dry', [-4, 1.7, 6.5], [-3, 1.6, 6.2], [5, 0.5, 0], [5, 0.4, 0], 0],
  [L[7], 'S', 'sec', [0, -0.4, 12.5], [0.4, -0.6, 11], [0, -1.2, 0], [0.3, -1.2, 0], 0.6],
  [L[8], 'S', 'secrain', [0, 1.0, 12.5], [-0.3, 0.3, 11], [0, 0.9, 0], [-0.4, -0.7, 0], 0],
  [L[9], 'R', 'dry', [-6, 5, 12], [-3, 4, 9], [3, 0, 0], [3, 0, 0], 0.6],
  [L[10], 'S', 'sec', [-1, 1.2, 12], [0, -0.4, 10.5], [0, 0.2, 0], [-0.4, -1.1, 0], 0.6],
  [L[11], 'S', 'sec', [-1.0, -0.8, 7.2], [-1.8, -1.2, 6.2], [-2.0, -1.3, 1.6], [-2.4, -1.3, 1.6], 0],
  [L[12], 'S', 'sec', [0, 1.4, 12.5], [0.3, 1.6, 11.5], [0, 1.9, 0], [0, 2.0, 0], 0.5],
  [L[13], 'R', 'vista', [-11, 2.0, 5], [-6, 2.3, 8], [-16, 0.8, -14], [-3, 0.2, 0], 0.6],
  [L[14], 'R', 'dusk', [1.2, 1.6, 8.5], [-5, 6.5, 19], [0.2, 0.9, 0], [-3, 1.0, -6], 0.6],
];
const shotAt = (t) => { let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++; return i; };
const rig = (i, t) => { const s = SH[i], nx = SH[i + 1] ? SH[i + 1][0] : DUR, u = ease(clamp((t - s[0]) / (nx - s[0] + (SH[i + 1] ? SH[i + 1][8] || 0 : 0)))); return {p: [0, 1, 2].map((k) => lerp(s[3][k], s[4][k], u)), a: [0, 1, 2].map((k) => lerp(s[5][k], s[6][k], u))}; };
// ---- world state: pure functions of t
const dig = (t) => span(t, 3.4, L[3] + 2.4), seep = (t) => span(t, L[4] + 0.2, L[4] + 3.4);
function acting(t) {
  const set = cur[1], R = set === 'R';
  for (const k in A) A[k].g.visible = false;
  const tint = LOOK[cur[2]].tint, k = (v) => ({tint, ...v});
  if (R) {
    if (t < L[5] + 1.0 || (t >= L[6] + 6 && t < L[7]) || (t >= L[9] && t < L[10])) {
      if (t >= L[9] && t < L[10]) return;
      const walk = t < 2.5, x = walk ? lerp(7, 1.45, span(t, 0.1, 2.4)) : 1.4, cyc = (t - 2.5) / 1.5, up = 0.5 + 0.5 * Math.sin(cyc * 2 * PI), digging = t >= 3.6 && t < L[4] - 0.2, tired = t > L[2] && t < L[3];
      if (walk) A.rangadu.set(t, k({action: 'walk', x, z: 0.9, pose: {yaw: -1, face: 'tired', gR: 'grip', propHand: 'R'}, over: spade(-20)}));
      else if (digging) A.rangadu.set(t, k({action: 'idle', x, z: 0.95, pose: {yaw: -0.4, face: tired ? 'tired' : 'think', lean: 0.06 * (1 - up), gR: 'grip', bendR: 1, propHand: 'R', wR: [lerp(430, 640, up), lerp(-880, -1560, up)], wL: [-520, -950], gL: 'open', dy: -30 * up}, over: spade(lerp(-30, 40, up))}));
      else if (t >= L[4] - 0.2 && t < L[5]) A.rangadu.set(t, k({action: 'idle', x, z: 0.95, pose: {yaw: -0.5, face: 'grin', lean: -0.1, wL: [-560, -900], gL: 'open', propHand: 'R', gR: 'grip', wR: [380, -1000]}, over: spade(-8)}));
      else A.rangadu.set(t, k({action: t > L[5] + 0.4 ? 'wave' : 'idle', x: 1.5, z: 0.95, pose: {yaw: -1, face: 'grin'}, over: headcloth}));
    }
    if (t >= L[14]) { A.lakshmamma.set(t, k({action: 'idle', x: 1.5, z: 0.9, pose: {yaw: -0.8, face: 'smile', propHand: 'R', gR: 'grip', wR: [320, -900]}, over: (e, s) => { pot(1)(e, s); }})); A.ajja.set(t, k({action: 'idle', x: -1.6, z: 1.0, pose: {yaw: 0.8, face: 'grin'}})); A.rangadu.set(t, k({action: 'thumbsup', x: 2.9, z: 1.1, pose: {face: 'grin'}, over: headcloth})); }
  } else if (t >= L[12] && t < L[13]) {
    A.rangadu_s.set(t, k({action: 'idle', x: -1.5, z: 0.8, pose: {yaw: 0.6, face: 'grin', gR: 'grip', propHand: 'R', wR: [380, -900]}, over: spade(-8)})); A.ajja_s.set(t, k({action: 'idle', x: 0.7, z: 0.8, pose: {yaw: -0.6, face: 'grin', gL: 'point', wL: [-700, -1400]}}));
  }
}
let cur = SH[0];
function world(t) {
  PIT_API.setDig(dig(t)); PIT_API.setWater(seep(t), t); const r6 = t - L[6];
  const fl = t >= L[6] && t < L[6] + 5.3 ? Math.min(span(t, L[6] + 0.3, L[6] + 1.6), 1 - span(t, L[6] + 2.8, L[6] + 4.9)) : 0; FL.update(fl, t, 0.12);
  const rainA = t >= L[6] && t < L[6] + 3.3 ? span(t, L[6], L[6] + 0.8) * (1 - span(t, L[6] + 2.4, L[6] + 3.3)) : 0; CL.update(rainA, t, 8);
  COW.userData.update(t); COW.visible = t >= L[14];
  POND.update(t, camera);
  // section
  const b = L[7] - 0.0, wallH = t < L[7] + 0.4 ? 0 : span(t, L[7] + 0.7, L[7] + 3.6), sandH = t < L[7] + 0.1 ? 0 : t < L[8] ? span(t, L[7] + 4.4, L[7] + 7.2) : 1, sandStart = t >= L[7] ? sandH : 1;
  const inDry = t < L[7] ? 1 : 0;
  const rain = t >= L[8] && t < L[9] ? span(t, L[8] + 0.2, L[8] + 1.6) : 0, floodH = t >= L[8] && t < L[8] + 4.6 ? Math.min(span(t, L[8] + 0.8, L[8] + 1.6), 1 - span(t, L[8] + 3.4, L[8] + 4.6)) : 0;
  const waterH = t < L[8] ? 0 : t < L[10] ? span(t, L[8] + 1.8, L[9] - 0.2) * 0.85 : lerp(0.85, 1, span(t, L[10], L[11])), rainSec = t >= L[8] && t < L[8] + 4.6 ? rain : 0;
  S_.set({sandH: t < L[7] ? 1 : (t < L[7] + 0.4 ? 0.0001 : sandH), wallH: t < L[7] ? 1 : wallH, waterH, rain: rainSec, floodH, t});
  CL.sec.update(rainSec > 0.01 ? rainSec : 0, t, 3.5);
  RAYS.visible = false;
  BOARD.visible = t >= L[12] && t < L[13]; if (BOARD.visible) { BOARD.position.y = 3.8 + 0.05 * Math.sin(t * 2); BOARD.scale.setScalar(0.4 + 0.6 * span(t, L[12] + 0.2, L[12] + 0.9)); }
}
const col = new THREE.Color(), pm = new THREE.Matrix4(), lerpN = lerp;
function draw(t, forceShot = -1) {
  const i = forceShot >= 0 ? forceShot : shotAt(t); cur = SH[i];
  const c = rig(i, forceShot >= 0 ? Math.max(t, SH[i + 1] ? SH[i + 1][0] - 0.001 : t) : t), set = cur[1];
  const prev = i && forceShot < 0 && cur[8] && t < cur[0] + cur[8] ? SH[i - 1] : null, u = prev ? ease((t - cur[0]) / cur[8]) : 1, Lb = LOOK[cur[2]], La = prev ? LOOK[prev[2]] : Lb;
  for (const k in SET) SET[k].visible = k === set;
  for (const k in SKIES) SKIES[k].visible = k === Lb.sky;
  const mix = (target, a, b) => target.set(a).lerp(col.set(b), u);
  mix(scene.fog.color = scene.fog?.color || new THREE.Color(), La.fog[0], Lb.fog[0]);
  scene.fog.near = lerp(La.fog[1], Lb.fog[1], u); scene.fog.far = lerp(La.fog[2], Lb.fog[2], u);
  mix(hemi.color, La.hemi[0], Lb.hemi[0]); mix(hemi.groundColor, La.hemi[1], Lb.hemi[1]); hemi.intensity = lerp(La.hemi[2], Lb.hemi[2], u); mix(sun.color, La.sun[0], Lb.sun[0]); sun.intensity = lerp(La.sun[1], Lb.sun[1], u);
  const ox = SC[set]; camera.position.set(c.p[0] + ox + Math.sin(t * 0.9) * 0.02, c.p[1] + Math.sin(t * 1.3) * 0.01, c.p[2]); camera.fov = 45; camera.updateProjectionMatrix(); camera.lookAt(c.a[0] + ox, c.a[1], c.a[2]);
  if (window.PEEK) { camera.position.set(window.PEEK.cp[0] + ox, window.PEEK.cp[1], window.PEEK.cp[2]); camera.lookAt(window.PEEK.at[0] + ox, window.PEEK.at[1], window.PEEK.at[2]); }
  camera.updateMatrixWorld();
  sun.position.set(ox - 7 + c.a[0], 12, 9 + c.a[2]); sun.target.position.set(ox + c.a[0], 0, c.a[2] - 1);
  for (const k in SKIES) SKIES[k].position.set(camera.position.x, 0, camera.position.z);
  world(t); acting(t);
  for (const k in A) if (A[k].g.visible) A[k].face(camera);
  renderer.render(scene, camera);
}
function frame(t) {
  const i = shotAt(t), s = SH[i], dis = s[8], mixing = dis && i && t < s[0] + dis;
  oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1;
  if (mixing) { draw(t, i - 1); oc.drawImage(renderer.domElement, 0, 0); draw(t); oc.globalAlpha = ease((t - s[0]) / dis); oc.drawImage(renderer.domElement, 0, 0); oc.globalAlpha = 1; }
  else { draw(t); oc.drawImage(renderer.domElement, 0, 0); }
  const look = cur[2], w = out.width, h = out.height;
  if (LOOK[look].glare) { const g = oc.createRadialGradient(w * 0.2, -h * 0.02, 0, w * 0.2, -h * 0.02, h * 0.62); g.addColorStop(0, 'rgba(255,224,130,.26)'); g.addColorStop(1, 'rgba(255,200,100,0)'); oc.fillStyle = g; oc.fillRect(0, 0, w, h); }
  const v = oc.createRadialGradient(w / 2, h * 0.47, h * 0.3, w / 2, h * 0.47, h * 0.68); v.addColorStop(0, 'rgba(30,10,0,0)'); v.addColorStop(1, 'rgba(30,10,0,.28)'); oc.fillStyle = v; oc.fillRect(0, 0, w, h);
  return out.toDataURL('image/jpeg', 0.94);
}
// ---- validation hooks: asset sheets. window.alone(id, azimuth, size) draws one asset by itself on a plain ground
const alone = new THREE.Scene(), aloneCam = new THREE.PerspectiveCamera(30, 1, 0.1, 600);
function subjects(id) { return {riverbed: [R_.g], pit: [R_.g], section: [S_.g], cloud: [CL.g], flood: [FL.mesh], hut: [SET.R.children.find((c) => c.isGroup && c.children.length > 3 && c.children[1]?.geometry?.type === 'ConeGeometry')], cow: [COW], pond: [POND.g], person_rangadu: [A.rangadu.g], person_lakshmamma: [A.lakshmamma.g], person_ajja: [A.ajja.g]}[id]; }
window.alone = (id, az, size = 420, t = 12, opt = {}) => {
  frame(t); alone.clear(); alone.background = new THREE.Color('#dfe8f2'); alone.add(new THREE.HemisphereLight('#ffffff', '#b8a07c', 1.2)); const sl = new THREE.DirectionalLight('#fff4dd', 2.2); sl.position.set(-4, 8, 6); alone.add(sl);
  if (id === 'section') { S_.set({sandH: opt.sand ?? 1, wallH: opt.wall ?? 1, waterH: opt.water ?? 0.85, rain: opt.rain ?? 0.8, floodH: opt.flood ?? 0, t}); CL.sec.update(opt.rain ?? 0.8, t, 3.5); }
  if (id === 'flood') FL.update(1, t, 0.1);
  if (id.startsWith('person_')) { const a = A[id.slice(7)]; a.set(t, {action: 'idle', pose: {face: 'smile'}, over: id === 'person_rangadu' ? spade(-8) : undefined}); }
  const g = new THREE.Group(), src = subjects(id); if (id === 'section') src.push(CL.sec.g);
  for (const o of src) { o.updateWorldMatrix(true, false); const c = o.clone(true); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.visible = true; c.traverse((n) => { n.visible = true; n.frustumCulled = false; }); g.add(c); }
  g.updateMatrixWorld(true); let b = new THREE.Box3().setFromObject(g); const ctr = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); alone.add(g);
  if (id === 'riverbed') { ctr.set(0, 0.5, 0); s.set(14, 3, 14); } if (id === 'section') { ctr.set(SC.S, -0.9, 0); s.set(7, 6, 3); } if (id === 'flood') { ctr.set(0, 0.3, 0); s.set(16, 2, 8); } if (id === 'pit') { ctr.set(PIT.x, -0.3, PIT.z); s.set(2.4, 1.6, 2.4); }
  const d = Math.max(s.x, s.y, s.z) * 2.0 + 0.4; aloneCam.position.set(ctr.x + Math.sin(az) * d, ctr.y + d * (id === 'pit' ? 0.55 : 0.28), ctr.z + Math.cos(az) * d); aloneCam.lookAt(ctr); aloneCam.updateProjectionMatrix();
  if (id.startsWith('person_')) g.traverse((n) => { if (n.geometry?.type === 'PlaneGeometry' && n.material.alphaTest > 0.2) n.lookAt(aloneCam.position.x, n.getWorldPosition(new THREE.Vector3()).y, aloneCam.position.z); });
  renderer.setSize(size, size); renderer.render(alone, aloneCam); const url = renderer.domElement.toDataURL('image/jpeg', 0.9); renderer.setSize(W * SCALE, H * SCALE); return url;
};
window.peek = (t, cp, at) => { window.PEEK = {cp, at}; const u = frame(t); window.PEEK = null; return u; };
window.FPS = FPS; window.TOTAL = Math.round(DUR * FPS); window.frame = frame; window.shots = SH.map((s) => s[0]);
scene.fog = new THREE.Fog('#e6dcc0', 30, 150);
(async () => { const f = new FontFace('Telu', `url(${FONT})`, {weight: '100 900'}); await f.load(); document.fonts.add(f); build(); window.done = true; })();
