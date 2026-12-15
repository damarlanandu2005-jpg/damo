// Test scene, DIRECT side: the same three assets loaded straight from their source files with their native calls, no library involved.
import {makeScene} from './scene_common.js';
import {fontReady} from '../../assets3d/fonts.js';
import {THREE} from '../../assets3d/kit.js';
import {teaStall} from '../../assets3d/props.js';
import {weaver} from '../../weaver3d/bird.js';
import '../../characters/mani/rig.js';
const R = globalThis.RIG, TAU = Math.PI * 2;
const tea = () => { const object = teaStall(); return {object, update: (t, c) => object.traverse((o) => o.userData.update?.(t, c)), setAction() {}}; };
const bird = () => { const object = weaver(); const A = {rest: () => ({}), head_scan: (t) => ({headYaw: Math.sin(t * TAU * 0.8) * 0.9, headPitch: 0.1})}; return {object, update() {}, setAction: (n, t) => object.userData.pose(A[n](t))}; };
const mani = () => {   // card glue written out again here on purpose: the point is to compare with what the library adapter does
  const U = 0.00069, CW = 2000, CH = 3200, PAD = 150, PX = 0.6, person = R.person('mani');
  const canvas = document.createElement('canvas'); canvas.width = CW * PX; canvas.height = CH * PX; const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(CW * U, CH * U), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide})); card.position.y = CH * U / 2 - PAD * U;
  const object = new THREE.Group(); object.add(card); let cur = 'walk';
  const paint = (n, t) => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.save(); ctx.translate(CW * PX / 2, (CH - PAD) * PX); ctx.scale(PX, PX); R.paint(ctx, person, R.pose(n, t), t); ctx.restore(); tex.needsUpdate = true; };
  paint('idle', 0);
  object.userData.update = (t, cam) => api.update(t, cam);
  const api = {object, update(t, cam) { if (cam) { const p = new THREE.Vector3(); object.getWorldPosition(p); object.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); object.updateMatrixWorld(true); } paint(cur, t); }, setAction(n, t) { cur = n; paint(n, t); }};
  return api;
};
let S; fontReady.then(() => { S = makeScene((n) => ({tea, bird, mani}[n]())); window.S = S; window.ready = true; });
window.actionNames = () => ({bird: ['rest', 'head_scan'], mani: Object.keys(R.X)});
