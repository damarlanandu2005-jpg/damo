// The camera film of the station: one continuous 16:9 tour. Everything is a pure function of t, so parts render anywhere.
import {THREE} from '../assets3d/kit.js';
import {buildWorld} from './world.js';
import {CAM, DURATION} from './path.js';
import {optimize} from './optimize.js';
import {coplanar, separate} from './coplanar.js';
import {fontReady} from '../assets3d/fonts.js';

const q = new URLSearchParams(location.search), W = +(q.get('w') ?? 1280), H = Math.round(W * 9 / 16);
const SS = +(q.get('ss') ?? 1.5);
let renderer, world, camera, out, ctx;
function init() {
  renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(Math.round(W * SS), Math.round(H * SS));   // drawn larger and shrunk, so thin bars and edges do not shimmer
  out = document.createElement('canvas'); out.width = W; out.height = H; ctx = out.getContext('2d'); ctx.imageSmoothingQuality = 'high'; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
  world = buildWorld(); camera = new THREE.PerspectiveCamera(45, W / H, +(q.get('near') ?? 0.35), 700); camera.userData.lod = true;
  if (q.get('scan')) window.scan = (t = 35) => { world.update(t, camera, new THREE.Vector3(0, 0, -12)); separate(world.scene); return coplanar(world.scene, 0.006).map(({p, q, ...r}) => r); };
  else { world.update(35, camera, new THREE.Vector3(0, 0, -12)); const fixed = separate(world.scene); window.opt = {...optimize(world, camera), fixed}; } document.body.appendChild(renderer.domElement);
}
const draw = (t, pos, look, fov) => { camera.position.set(...pos); const L = new THREE.Vector3(...look); camera.lookAt(L); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } world.update(t, camera, L); renderer.render(world.scene, camera); ctx.drawImage(renderer.domElement, 0, 0, W, H); return out.toDataURL('image/jpeg', 0.93); };
window.frame = (t) => { const c = CAM(t); return draw(t, c.pos, c.look, c.fov); };
window.view = (pos, look, fov, t) => draw(t, pos, look, fov);
// moments when somebody stands too close to the lens
window.near = (step = 0.25, lim = 3.3) => { const out = [], P = new THREE.Vector3(), Q = new THREE.Vector3(); const people = []; world.scene.traverse((o) => { if (o.userData.live) people.push(o); });
  for (let t = 0; t <= DURATION; t += step) { const c = CAM(t); camera.position.set(...c.pos); camera.lookAt(...c.look); camera.fov = c.fov; camera.updateProjectionMatrix(); world.update(t, camera, new THREE.Vector3(...c.look));
    for (const p of people) { p.getWorldPosition(P); P.y += 1.1; const d = camera.position.distanceTo(P); if (d > lim) continue; Q.copy(P).project(camera); if (Math.abs(Q.x) < 1.2 && Math.abs(Q.y) < 1.2 && Q.z < 1) { let v = p; while (v.parent && v.visible) v = v.parent; if (!v.parent) out.push([+t.toFixed(2), +d.toFixed(2), +P.x.toFixed(1), +(P.y - 1.1).toFixed(1), +P.z.toFixed(1)]); } } }
  return out; };
window.info = () => ({opt: window.opt, duration: DURATION, calls: renderer.info.render.calls, tris: renderer.info.render.triangles});
fontReady.then(() => { init(); window.ready = true; });
