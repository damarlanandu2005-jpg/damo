import '../.work/glue.js';
// Film hook: a film page gets its characters/animals only through LIB (library retrieval), never by importing asset files.
import {THREE} from '../../../assets3d/painted/pkit.js';
import {makeBlender} from '../../../assets3d/painted/blend.js';
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(1280, 540); renderer.shadowMap.enabled = true; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfe3f4'); scene.add(new THREE.HemisphereLight('#ffffff', '#b8a07c', 1.1));
const sun = new THREE.DirectionalLight('#fff4dd', 2.2); sun.position.set(-4, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 6, bottom: -6}); sun.shadow.normalBias = 0.04; scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({color: '#c9b48a'})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const cast = [['mani_person', 1, -5.4, 'idle'], ['monkey_painted', 1, -3.0, 'walk'], ['cow_painted', 1, -0.4, 'walk'], ['elephant_painted', 1, 3.4, 'walk']].map(([id, v, x, act]) => {
  const e = window.LIB.get(id, v), inst = e.create({}); inst.object.position.set(x, 0, 0); inst.object.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(inst.object); return {id, inst, act, card: e.card, frozen: e.frozen};
});
const cam = new THREE.PerspectiveCamera(32, 1280 / 540, 0.1, 100); cam.position.set(-1, 2.4, 12); cam.lookAt(-1, 1.3, 0);
window.pose = (t, k) => { cast.forEach((c) => { const b = makeBlender(c.inst.object, c.inst.setAction); if (c.id === 'mani_person') c.inst.setAction(c.inst.actions?.includes('idle') ? 'idle' : c.inst.actions?.[0], t); else b.ramp('rest', 'walk', 0, 1.2, t); }); renderer.render(scene, cam); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.blendCheck = () => cast.filter((c) => c.id !== 'mani_person').map((c) => { const b = makeBlender(c.inst.object, c.inst.setAction), snap = () => { c.inst.object.updateMatrixWorld(true); const a = []; c.inst.object.traverse((o) => a.push(...o.matrixWorld.elements)); return a; };
  b.apply('rest', 0, 'walk', 0.4, 0); const s0 = snap(); c.inst.setAction('rest', 0); const r = snap(); b.apply('rest', 0, 'walk', 0.4, 1); const s1 = snap(); c.inst.setAction('walk', 0.4); const w = snap();
  const d = (x, y) => Math.max(...x.map((v, i) => Math.abs(v - y[i]))); return {id: c.id, k0_equals_A: d(s0, r) < 1e-5, k1_equals_B: d(s1, w) < 1e-5}; });
window.info = () => cast.map((c) => ({id: c.id, frozen: c.frozen, approved: c.card.visual_approval?.status ?? c.card.approval?.status ?? null}));
window.ready = true;
