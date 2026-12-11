// Three-round check studio. window.sheet(name) renders one contact sheet for one asset.
import {THREE, mat, add, box, cyl, group, canvasTex} from '../assets3d/kit.js';
import {ASSETS} from './registry.js';
const W = 960, H = 540;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
function stage(kind) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(kind === 'alone' ? '#dfe5ec' : '#cfe3f5');
  sc.add(new THREE.HemisphereLight('#e4eefc', '#8a7458', 1.25));
  const sun = new THREE.DirectionalLight('#ffe8c0', 2.6); sun.position.set(3.5, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, {left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30}); sc.add(sun);
  const back = new THREE.DirectionalLight('#e4ecff', 0.6); back.position.set(-4, 3, -5); sc.add(back);
  const floorM = kind === 'alone' ? mat('#c9cdd4', 0.95) : mat('#ffffff', 0.9, 0, {map: canvasTex(256, 256, (c) => { c.fillStyle = '#b9ab98'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#c4b6a2' : '#bdaf9b'; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }, [20, 20])});
  const f = add(new THREE.PlaneGeometry(40, 40), floorM, 0, 0, 0, sc, false); f.rotation.x = -Math.PI / 2;
  if (kind === 'world') {   // temporary stand-in platform: wall behind, pillar, yellow edge line. Not a finished station asset.
    const wall = [box(40, 3.2, 0.2, mat('#e9d6ae', 0.95), 0, 1.6, -2.4, sc), box(40, 0.8, 0.24, mat('#9c3f30', 0.9), 0, 0.4, -2.38, sc)]; sc.userData.wall = wall;   // hidden when the camera is behind it
    cyl(0.12, 0.14, 3.2, mat('#2f5d4e', 0.5, 0.4), 1.75, 1.6, -0.7, sc); box(40, 0.012, 0.16, mat('#e8b82c', 0.8), 0, 0.006, 1.7, sc);
  }
  return sc;
}
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
function frame(sc, cam, look, fov, t) { camera.position.set(...cam); camera.lookAt(...look); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sc.userData.wall?.forEach((w) => { w.visible = cam[2] > -2.2; }); sc.traverse((o) => o.userData.update?.(t, camera)); renderer.render(sc, camera); return renderer.domElement; }
// round: 1 alone from several angles, 2 in the world beside a stickman near and far, 3 consecutive moving frames
window.sheet = (name, round) => {
  const A = ASSETS[name], cells = A.rounds[round]();
  const cols = cells.cols, rows = Math.ceil(cells.shots.length / cols), cw = cells.cw ?? 640, ch = cw * H / W;
  const out = document.createElement('canvas'); out.width = cols * cw; out.height = rows * ch; const c = out.getContext('2d');
  let sc = null, key = null;
  cells.shots.forEach((s, i) => { const k = s.stage + '|' + (s.set ?? ''); if (k !== key) { key = k; sc = stage(s.stage); A.build(sc, s.set); }
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch; c.drawImage(frame(sc, s.cam, s.look, s.fov ?? 30, s.t ?? 0), x, y, cw, ch);
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x + 6, y + 6, c.measureText(s.label).width * 1 + 14, 24); c.font = '16px sans-serif'; c.fillStyle = '#fff'; c.fillText(s.label, x + 13, y + 23); c.strokeStyle = '#333'; c.strokeRect(x, y, cw, ch); });
  return out.toDataURL('image/png');
};
// clip: the man sits down while the camera slowly goes round him (for judging motion)
let clipScene = null;
window.clipFrame = (i, n) => { if (!clipScene) { clipScene = stage('world'); ASSETS.bench_person.build(clipScene, 'action'); renderer.setSize(1280, 720); }
  const u = i / (n - 1), t = Math.max(0, Math.min(1, (u - 0.15) / 0.4)), a = (80 - 80 * u) * Math.PI / 180;
  return frame(clipScene, [-0.35 + Math.sin(a) * 4.2, 1.15, 0.1 + Math.cos(a) * 4.2], [-0.35, 0.65, 0.1], 30, t).toDataURL('image/jpeg', 0.92); };
window.NAMES = Object.keys(ASSETS);
window.ready = true;
