// Three rounds for one object on one sheet. Row 1 alone, row 2 in the station beside a stickman, row 3 moving.
import {THREE, mat, add, box, group, canvasTex} from '../assets3d/kit.js';
import {person} from '../assets3d/person.js';
import {rest, face} from '../assets3d/stick.js';
import {OBJECTS} from './objects.js';
import {fontReady} from '../assets3d/fonts.js';
const W = 640, H = 360;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const MAN = {hair: '#17101a', top: 'shirt', c1: '#3a6ab0', c2: '#ffffff', check: 'rgba(255,255,255,.3)'};
const idle = () => ({pose: rest({face: face('neutral')})});
const FLOORS = {platform: ['#b9ab98', '#c4b6a2'], road: ['#55545a', '#5a595f'], hall: ['#d8cdb8', '#a89678'], track: ['#7a6a58', '#807060']};
function stage(kind, floor, size, floorY = 0) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(kind === 'alone' ? '#dfe5ec' : '#cfe3f5');
  sc.add(new THREE.HemisphereLight('#e4eefc', '#8a7458', 1.25));
  const k = Math.max(1, size / 4), sun = new THREE.DirectionalLight('#ffe8c0', 2.6); sun.position.set(3.5 * k, 6 * k, 4 * k); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, {left: -6 * k, right: 6 * k, top: 6 * k, bottom: -6 * k, near: 1, far: 30 * k}); sc.add(sun);
  const back = new THREE.DirectionalLight('#e4ecff', 0.6); back.position.set(-4, 3, -5); sc.add(back);
  const [c1, c2] = FLOORS[floor];
  const m = kind === 'alone' ? mat('#c9cdd4', 0.95) : mat('#ffffff', 0.9, 0, {map: canvasTex(256, 256, (c) => { c.fillStyle = c1; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? c2 : c1; c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } }, [60, 60])});
  const f = add(new THREE.PlaneGeometry(240, 240), m, 0, floorY - 0.001, 0, sc, false); f.rotation.x = -Math.PI / 2;
  return sc;
}
const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 600);
// parts that touch neither the floor nor anything that does are floating
function floating(root) {
  root.updateMatrixWorld(true); const bs = [];
  root.traverse((o) => { if (o.isMesh && o.visible && !o.userData.air) { const b = new THREE.Box3().setFromObject(o).expandByScalar(0.012); bs.push({b, ok: b.min.y <= (root.userData.floorY ?? 0) + 0.02 || !!o.userData.mounted, o}); } });
  let more = true; while (more) { more = false; for (const a of bs) if (!a.ok && bs.some((c) => c.ok && c.b.intersectsBox(a.b))) { a.ok = true; more = true; } }
  return bs.filter((a) => !a.ok).map((a) => a.b.getCenter(new THREE.Vector3()).toArray().map((v) => +v.toFixed(2)));
}
window.check = (name, opt = {}) => {
  const D = OBJECTS[name]; const probe = D.make(), bb = D.box ? new THREE.Box3(new THREE.Vector3(...D.box[0]), new THREE.Vector3(...D.box[1])) : new THREE.Box3().setFromObject(probe), size = bb.getSize(new THREE.Vector3()), mid = bb.getCenter(new THREE.Vector3());
  const tn = Math.tan(15 * Math.PI / 180), R = D.r ?? size.length() / 2, dist = Math.max(size.y / 2 / tn, Math.max(size.x, size.z) / 2 / (tn * 16 / 9), 0.6 / tn) * 1.3 + Math.max(size.x, size.z) / 2;
  const report = {size: size.toArray().map((v) => +v.toFixed(2)), minY: +bb.min.y.toFixed(3), floating: floating(probe).slice(0, 8)};
  const out = document.createElement('canvas'); const cw = 400, ch = 225; out.width = cw * 4; out.height = ch * 3; const c = out.getContext('2d');
  const shot = (sc, i, label, az, el, dm, t = 0, look = mid) => {
    const a = az * Math.PI / 180, e = el * Math.PI / 180, d = dist * dm;
    camera.position.set(look.x + Math.sin(a) * Math.cos(e) * d, Math.max(0.25, look.y + Math.sin(e) * d), look.z + Math.cos(a) * Math.cos(e) * d); camera.lookAt(look); camera.updateMatrixWorld();
    sc.traverse((o) => o.userData.update?.(t, camera));  renderer.render(sc, camera);
    const x = (i % 4) * cw, y = Math.floor(i / 4) * ch; c.drawImage(renderer.domElement, x, y, cw, ch); c.font = '13px sans-serif'; c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(x + 3, y + 3, c.measureText(label).width + 8, 17); c.fillStyle = '#fff'; c.fillText(label, x + 7, y + 16); c.strokeStyle = '#222'; c.strokeRect(x, y, cw, ch);
  };
  const floor = D.floor ?? 'platform', S = R * 2;
  let sc = stage('alone', floor, S, D.floorAt); sc.add(D.make());
  [['front', 0, 8], ['three-quarter', 40, 18], ['side', 90, 6], ['back', 180, 12]].forEach(([l, az, el], i) => shot(sc, i, '1 ' + l, az, el, 1));
  sc = stage('world', floor, S + 4, D.floorAt); sc.add(D.make());
  const man = person(MAN, idle, {facing: 0}); man.position.set(bb.min.x - 0.65, D.manY ?? D.floorAt ?? 0, Math.min(bb.max.z, mid.z + 0.3)); sc.add(man);
  const mid2 = mid.clone(); mid2.x -= 0.45; if (mid2.y < 0.8) mid2.y = 0.8;
  shot(sc, 4, '2 beside man', 18, 12, 1.15, 0, mid2); shot(sc, 5, '2 far', -30, 14, 3, 0, mid2); shot(sc, 6, '2 low eye', 30, -4, 1.1, 0, mid2); shot(sc, 7, '2 close detail', D.detail?.[0] ?? 25, D.detail?.[1] ?? 14, D.detail?.[2] ?? 0.55, 0, D.detail?.[3] ? new THREE.Vector3(...D.detail[3]) : mid);
  if (D.anim) [0, 1, 2, 3].forEach((k) => shot(sc, 8 + k, '3 time ' + (k * D.anim).toFixed(2), D.az3 ?? 30, 14, 1.15, k * D.anim, mid2));
  else [-70, -45, 55, 130].forEach((az, k) => shot(sc, 8 + k, '3 moving ' + az, az, 16, 1.2, 0, mid2));
  return {url: out.toDataURL('image/jpeg', 0.86), report};
};
fontReady.then(() => { window.ready = true; });
// one large frame from any camera: window.view(name, cam, look, fov)
window.view = (name, cam, look, fov = 30, t = 0) => { const D = OBJECTS[name], sc = stage('world', D.floor ?? 'platform', 40); sc.add(D.make()); renderer.setSize(1280, 720); camera.position.set(...cam); camera.lookAt(...look); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sc.traverse((o) => o.userData.update?.(t, camera)); renderer.render(sc, camera); const u = renderer.domElement.toDataURL('image/jpeg', 0.88); renderer.setSize(W, H); camera.fov = 30; camera.updateProjectionMatrix(); return u; };
