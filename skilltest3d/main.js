// Skeleton of a film page. Every frame is a PURE FUNCTION OF TIME: window.frame(t) returns a JPEG data URL, so frames can be
// rendered in any order, in parallel (render.mjs <part> <parts>) and re-rendered alone. Nothing here may use Date, Math.random or
// state that depends on earlier frames (use rr() from kit.js for repeatable randomness).
import {THREE, group, add, mat, rr} from './kit.js';
import {FPS, DURATION, S} from './script.js';
import {stickman} from './stickman.js';
const W = 1080, H = 1920;                       // 9:16 vertical; SCALE is injected by render.mjs (0.3 for quick stills, 1 for the film)
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#bfe3ff'); scene.fog = new THREE.Fog('#d6ecd0', 25, 90);
scene.add(new THREE.HemisphereLight('#ffffff', '#7a8a60', 1.5));
const sun = new THREE.DirectionalLight('#fff0d8', 3); sun.position.set(6, 10, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, {left: -10, right: 10, top: 10, bottom: -10}); scene.add(sun);
const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), mat('#6a8f3a', 1)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

// ---- CHARACTERS: build each as a Group that faces +z, stands on y = 0 and has userData.pose({...}) (see references/stages.md) ----
const hero = stickman(); scene.add(hero);
hero.traverse((o) => { if (o.isMesh) o.castShadow = true; });
export const CHARACTERS = {hero};

// ---- WORLD: trees and flowers (repeatable, no randomness) ----
const trunkM = mat('#7a5230', 0.9), leafM = [mat('#4f8a3a', 0.9), mat('#5d9b43', 0.9)];
[[-5, -5, 1.2], [4.5, -6, 1.4], [-9, -9, 1.5], [9, -9, 1.3], [0.5, -12, 1.8], [-3, -8, 1.0]].forEach(([x, z, s], i) => {
  const t = group(x, 0, z, scene); add(new THREE.CylinderGeometry(0.22 * s, 0.3 * s, 2.6 * s, 10), trunkM, 0, 1.3 * s, 0, t);
  for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry((1.3 - k * 0.12) * s, 16, 12), leafM[(i + k) % 2], (rr(i, k) - 0.5) * 1.2 * s, (3.0 + k * 0.35) * s, (rr(i, k + 9) - 0.5) * 1.2 * s, t);
});
const petals = ['#ff7aa8', '#ffd447', '#ffffff', '#ff9a3c'];
for (let i = 0; i < 90; i++) { const x = (rr(i, 1) - 0.5) * 22, z = -3 - rr(i, 2) * 9; add(new THREE.SphereGeometry(0.09, 8, 6), mat(petals[i % 4], 0.7), x, 0.09, z, scene, false); }
// ---- ACTING: position and pose as functions of t (voice: hello 0.5-1.62, my name is Sticky 2.17-3.72, today is very nice 4.21-6.55) ----
const SP = [[0.5, 1.62], [2.17, 3.72], [4.21, 6.55]], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const span = (t, a, b) => ease((t - a) / (b - a)), sinc = (t, a, b, f) => Math.sin((t - a) * f);
const act = (t) => {
  const talking = SP.some(([a, b]) => t >= a && t < b), mouth = talking ? 0.25 + 0.45 * Math.abs(Math.sin(t * 13)) : 0;
  const walkOff = span(t, 6.9, 7.5);                              // turns to +x, then walks away
  const leave = Math.max(0, t - 7.4), x = leave * 1.7;
  hero.position.set(x, 0, 0); hero.rotation.y = walkOff * 1.57 + 0.0;
  const p = {mouthOpen: mouth, smile: talking ? 0 : 1, lid: Math.max(0, Math.sin(t * 2.3 + 1) > 0.985 ? 1 : 0)};
  if (t < 0.5) { Object.assign(p, {smile: 1, headYaw: 0.15}); }
  else if (t < 1.62) { const w = Math.sin((t - 0.5) * 10); Object.assign(p, {smile: 0, armR: {sw: 0, up: 1.75 + w * 0.12, bend: 1.0 + w * 0.5}}); }        // hello: waves
  else if (t < 2.17) { Object.assign(p, {armR: {sw: 0, up: 1.6 * (1 - span(t, 1.62, 2.0)) + 0.1, bend: 0.3}}); }
  else if (t < 3.72) { Object.assign(p, {armR: {sw: -0.9 * span(t, 2.17, 2.5), up: 0.05, el: 1.6 * span(t, 2.17, 2.5)}, headPitch: 0.08, brow: 0}); }     // my name is Sticky: hand to chest
  else if (t < 4.21) { Object.assign(p, {armR: {sw: -0.9 * (1 - span(t, 3.72, 4.1)), up: 0.05, el: 1.6 * (1 - span(t, 3.72, 4.1))}}); }
  else if (t < 6.9) { const u = span(t, 4.21, 4.7), c = t > 5.7 && t < 6.5 ? Math.sin((t - 5.7) / 0.8 * Math.PI) : 0; Object.assign(p, {lid: -0.4 * u, raise: 0.5 * u, armL: {sw: 0, up: 0.1 + 1.9 * u, bend: 0.9 * u}, armR: {sw: 0, up: 0.1 + 1.9 * u, bend: 0.9 * u}, hop: 0.28 * c, crouch: t > 5.45 && t < 5.7 ? 0.8 * span(t, 5.45, 5.7) : 0, smile: t > 5.7 ? 1 : p.smile}); }
  else { Object.assign(p, {smile: 1, walk: (t - 7.4) * 1.5, amp: span(t, 7.2, 7.8), lean: 0.06 * walkOff}); }
  hero.userData.pose(p);
};
// ---- CAMERA ----
const C = (pos, look, fov = 40) => ({pos, look, fov});
const SHOTS = [
  [0, () => C([0, 1.5, 8.6], [0, 1.15, 0], 40)],
  [2.17, () => C([1.7, 1.45, 5.6], [0, 1.25, 0], 34)],
  [4.21, () => C([-1.4, 0.8, 6.8], [0, 1.35, 0], 40)],
  [6.9, () => C([4.5, 1.4, 8.5], [hero.position.x * 0.6 + 0.5, 1.1, 0], 40)],
];
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);
window.frame = (t) => {
  act(t);
  let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s[0]) sh = s;
  const c = sh[1](t); camera.position.set(...c.pos); camera.lookAt(...c.look); camera.fov = c.fov; camera.updateProjectionMatrix();
  renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
// character sheet view: one character alone in a plain studio (used by sheet.mjs / expr.mjs / motion.mjs)
window.sheetView = (who, az, el, d, fov, pose, w = 540, h = 720, tgt = [0, 1.2, 0]) => {
  if (!window.__studio) {
    const s = new THREE.Scene(); s.background = new THREE.Color('#c9d3d8'); s.add(new THREE.HemisphereLight('#ffffff', '#8a8f80', 1.5));
    const dl = new THREE.DirectionalLight('#fff4e0', 2.6); dl.position.set(3, 6, 4); s.add(dl);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(6, 40), mat('#7d9a5a', 1)); fl.rotation.x = -Math.PI / 2; s.add(fl);
    window.__studio = s; for (const k in CHARACTERS) { scene.remove(CHARACTERS[k]); s.add(CHARACTERS[k]); }
  }
  for (const k in CHARACTERS) CHARACTERS[k].visible = k === who;
  const ch = CHARACTERS[who]; ch.position.set(0, 0, 0); ch.rotation.y = 0; ch.userData.pose(pose || {});
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.05, 100);
  cam.position.set(tgt[0] + Math.sin(az) * Math.cos(el) * d, tgt[1] + Math.sin(el) * d, tgt[2] + Math.cos(az) * Math.cos(el) * d); cam.lookAt(...tgt);
  renderer.setSize(w, h, false); renderer.render(window.__studio, cam); return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
window.frame(0);
if (!window.NOUI) { const o = document.createElement('div'); o.textContent = 'ready'; document.body.replaceChildren(o); }
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
