// The test scene, written once: it only knows "tea", "bird" and "mani" instances (object, update, setAction). How they were obtained is up to scene_lib.js or scene_direct.js.
import {THREE, mat, add, canvasTex} from '../../assets3d/kit.js';
import {LIGHTS} from './look.js';
const W = 540, H = 960;
export function makeScene(get) {
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping;
  const L = LIGHTS.day; renderer.toneMappingExposure = L.exposure;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(L.bgWorld);
  sc.add(new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));
  const sun = new THREE.DirectionalLight(L.sun[0], L.sun[1]); sun.position.set(...L.sunPos.map((v) => v * 1.5)); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40}); sc.add(sun);
  const back = new THREE.DirectionalLight(L.back[0], L.back[1]); back.position.set(-4, 3, -5); sc.add(back);
  const m = mat('#ffffff', 0.9, 0, {map: canvasTex(256, 256, (c) => { c.fillStyle = '#b9ab98'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#c4b6a2' : '#b9ab98'; c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } }, [60, 60])});
  const floor = add(new THREE.PlaneGeometry(240, 240), m, 0, -0.001, 0, sc, false); floor.rotation.x = -Math.PI / 2;
  const tea = get('tea'), bird = get('bird'), mani = get('mani');
  tea.object.position.set(0.4, 0, -0.6); mani.object.position.set(-1.9, 0, 0.9); bird.object.position.set(1.7, 0, 1.4); bird.object.rotation.y = -0.6;
  sc.add(tea.object, mani.object, bird.object);
  const camera = new THREE.PerspectiveCamera(32, W / H, 0.05, 300);
  const SHOTS = {wide: [[0.8, 2.1, 8.2], [0.2, 1.1, 0]], medium: [[-0.6, 1.5, 4.6], [-0.6, 1.0, 0.4]], bird: [[2.6, 0.5, 2.6], [1.7, 0.1, 1.4]]};
  const animate = (t, cam) => { tea.update(t, cam); mani.setAction('wave', t); mani.update(t, cam); bird.setAction('head_scan', t); };
  const snap = () => { sc.updateMatrixWorld(true); const out = {}; for (const [k, a] of Object.entries({tea, bird, mani})) { let h = 2166136261 >>> 0; a.object.traverse((o) => { for (const v of o.matrixWorld.elements) h = Math.imul(h ^ Math.round(v * 1e6), 16777619) >>> 0; h = Math.imul(h ^ (o.visible ? 1 : 0), 16777619) >>> 0; }); out[k] = h; } return out; };
  return {
    render(shot, t) { const [p, l] = SHOTS[shot]; camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld(); animate(t, camera); renderer.render(sc, camera); return renderer.domElement.toDataURL('image/png'); },
    dump(t) { camera.position.set(...SHOTS.wide[0]); camera.lookAt(...SHOTS.wide[1]); camera.updateMatrixWorld(); animate(t, camera); return snap(); },
    shots: Object.keys(SHOTS),
  };
}
