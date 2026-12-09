import {THREE, scene, SKY, sun, fontReady, redrawLabels} from './world.js';
const W = 1600, H = 900;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
const pm = new THREE.PMREMGenerator(renderer);
scene.background = SKY.day; scene.environment = pm.fromEquirectangular(SKY.day).texture; scene.fog = new THREE.Fog('#c9d6e6', 70, 260);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 600);
document.body.appendChild(renderer.domElement);
fontReady.then(() => { redrawLabels(); window.done = true; });
// v = {x: set offset, cam, look, fov}  (cam and look relative to the set)
const tri = (u) => { u = ((u % 4) + 4) % 4; return u < 1 ? u : u < 3 ? 2 - u : u - 4; };
function applyMotion(t) { scene.traverse((o) => { const m = o.userData.mv; if (!m) return; if (m.base === undefined) m.base = o.position.y; let d;
  if (m.mode === 'wrap') { const L = m.hi - m.lo; o.position[m.ax] = m.lo + ((((m.p0 - m.lo) + m.v * t) % L) + L) % L; }
  else { o.position[m.ax] = m.p0 + m.amp * tri((m.ph || 0) + t * Math.abs(m.v) / m.amp) * Math.sign(m.v); }
  if (m.bob) o.position.y = m.base + 0.06 * Math.abs(Math.sin(t * 7 + (m.ph || 0))); }); }
window.shot = (v) => { applyMotion(v.t ?? 0); const x = v.x ?? 0; camera.position.set(x + v.cam[0], v.cam[1], v.cam[2]); camera.lookAt(x + v.look[0], v.look[1], v.look[2]); camera.fov = v.fov ?? 40; camera.updateProjectionMatrix();
  sun.position.set(x + v.look[0] + 14, 22, v.look[2] + 12); sun.target.position.set(x + v.look[0], 0, v.look[2]); sun.target.updateMatrixWorld(); if (v.cut) scene.traverse((o) => { if (o.userData.roof || (v.cut === o.userData.wall)) { o.userData.hid = true; o.visible = false; } });
  { const wp = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion(); scene.traverse((o) => { if (o.userData.card) { o.getWorldPosition(wp); const ry = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z); o.parent.getWorldQuaternion(pq); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); o.quaternion.copy(pq.invert().multiply(q)); } }); }
  renderer.render(scene, camera); scene.traverse((o) => { if (o.userData.hid) { o.visible = true; o.userData.hid = false; } }); return renderer.domElement.toDataURL('image/jpeg', 0.92); };
