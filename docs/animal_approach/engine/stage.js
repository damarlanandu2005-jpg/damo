// Reference stage. Change the import below to the animal file (it must export a create function returning {root, head, setPose}).
import {THREE} from './kit.js';
import {createAnimal} from './YOUR_ANIMAL.js';
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9e2d6');
scene.add(new THREE.HemisphereLight('#ffffff', '#9aa0b4', 1.6));
const sun = new THREE.DirectionalLight('#fff3dc', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25}); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({opacity: 0.22})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const E = createAnimal(); scene.add(E.root);
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
window.view = (az, el, dist, fov, pose, w, h, tgt = [0, 1.5, 0.2]) => {
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov; cam.updateProjectionMatrix();
  const {t = 0, action = 'idle', ...o} = pose || {}; E.setPose(t, action, o);
  const [tx, ty, tz] = tgt; cam.position.set(tx + Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(tx, ty, tz);
  sun.position.set(tx + 3.5 * Math.cos(az) + 1.5 * Math.sin(az), 7, tz + 5 * Math.cos(az) - 3.5 * Math.sin(az)); sun.target.position.set(tx, 0, tz); sun.target.updateMatrixWorld();
  renderer.render(scene, cam); return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
window.done = true;
