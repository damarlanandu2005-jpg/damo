// Shared film page for every 3D film: driven entirely by the film's plan.json (shot plan, @plan) and its library_glue.js (approved library versions only, @glue). One copy for all films; each film's project config sets the two aliases.
import * as THREE from 'three';
import plan from '@plan';
import styleJson from '../library/styles/damo_look.json';
import {get} from '@glue';
const [W, H] = plan.size, FPS = plan.fps, S = typeof SCALE === 'undefined' ? 1 : SCALE;   // SCALE is defined by the shared renderer (0.5 for test frames)
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * S, H * S); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(plan.world.sky); scene.fog = new THREE.Fog(plan.world.sky, styleJson.fog.near, styleJson.fog.far);
const STYLE = styleJson, LIGHT = STYLE.light[plan.world.light];   // light, shadow, fog and lens come from library/styles/damo_look.json (one shared look)
scene.add(new THREE.HemisphereLight(...LIGHT.hemi)); const sun = new THREE.DirectionalLight(LIGHT.sun[0], LIGHT.sun[1]); sun.position.set(...LIGHT.sun[2]); sun.castShadow = true; sun.shadow.mapSize.set(styleJson.shadow.map, styleJson.shadow.map); sun.shadow.normalBias = styleJson.shadow.normalBias;
Object.assign(sun.shadow.camera, styleJson.shadow.box); scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({color: plan.world.floor})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const inst = {}; for (const a of plan.assets) { const o = get(a.id, a.version)({...(a.settings ?? {})}); o.object.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); o.object.visible = false; scene.add(o.object); o.assetId = a.id; o.asName = a.as; inst[a.as] = o; }
// environment kits: a plan.assets entry whose id is a library kit; the scene's `environment` names it, `details` lists which of its ambient details are on in that scene
const kitOf = (envId) => Object.values(inst).find((o) => o.assetId === envId);
const sceneOfShot = (id) => (plan.scenes ?? []).find((sc) => (sc.shots ?? []).includes(id));
const cam = new THREE.PerspectiveCamera(styleJson.camera.fov, W / H, styleJson.camera.near, styleJson.camera.far), V = (a) => new THREE.Vector3(...a), ease = (k) => k * k * (3 - 2 * k), lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const TOTAL = Math.round(plan.shots[plan.shots.length - 1].end * FPS);
window.TOTAL = TOTAL; window.FPS = FPS;
window.frame = (t) => {
  const sh = plan.shots.find((s) => t >= s.start && t < s.end) ?? plan.shots[plan.shots.length - 1], k = Math.min(1, Math.max(0, (t - sh.start) / (sh.end - sh.start))), e = ease(k);
  const c = sh.camera; cam.position.copy(V(lerp(c.from.pos, c.to.pos, e))); cam.lookAt(V(lerp(c.from.look, c.to.look, e))); cam.updateMatrixWorld(true);
  const used = new Set(), sc = sceneOfShot(sh.id), kit = sc?.environment ? kitOf(sc.environment) : null;
  if (kit) { kit.object.visible = true; used.add(kit.asName); kit.setDetails?.(sc.details ?? []); kit.update(t - sh.start, cam); }
  floor.position.y = kit ? -0.03 : 0;   // the kit has its own floor; the wide ground stays as the world outside the cut-away room
  for (const ac of sh.actors) {
    const o = inst[ac.as]; used.add(ac.as); o.object.visible = true;
    const p = ac.move ? lerp(ac.pos, ac.move.to, k) : ac.pos; o.object.position.set(...p);
    if (ac.move) { const dx = ac.move.to[0] - ac.pos[0], dz = ac.move.to[2] - ac.pos[2]; if (ac.as !== 'mani') o.object.rotation.y = Math.atan2(-dz, dx) * 1 + (ac.yaw ?? 0); } else if (ac.as !== 'mani') o.object.rotation.y = ac.yaw ?? 0;
    let act = ac.actions[0]; for (const x of ac.actions) if (t - sh.start >= x.at) act = x;
    o.setAction(act.name, t - sh.start - act.at); if (o.update) o.update(t - sh.start - act.at, cam);
  }
  for (const n of Object.keys(inst)) if (!used.has(n)) inst[n].object.visible = false;
  scene.updateMatrixWorld(true); renderer.render(scene, cam); return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
window.frame(0); window.done = true;
