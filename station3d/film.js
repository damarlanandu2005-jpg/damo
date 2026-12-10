// The camera film of the station: one continuous 16:9 tour. Everything is a pure function of t, so parts render anywhere.
import {THREE} from '../assets3d/kit.js';
import {buildWorld} from './world.js';
import {CAM, DURATION} from './path.js';
import CAPTIONS from './captions.json';
import {optimize} from './optimize.js';
import {coplanar, separate} from './coplanar.js';
import {fontReady} from '../assets3d/fonts.js';

const q = new URLSearchParams(location.search), W = +(q.get('w') ?? 1080), H = Math.round(W * 16 / 9);   // vertical, for Shorts
const SS = +(q.get('ss') ?? 1.25);
// small captions: at most four words at a time, timed by their length inside each clause of the voice
const CAPS = []; for (const c of CAPTIONS.clauses) { const words = c.text.replace(/["]/g, '').split(' '), groups = []; for (let i = 0; i < words.length; i += 4) groups.push(words.slice(i, i + 4).join(' ')); if (groups.length > 1 && !groups.at(-1).includes(' ')) groups.push(groups.splice(-2).join(' '));
  const total = groups.reduce((n, g) => n + g.length, 0); let at = c.start; for (const g of groups) { const end = at + (c.end - c.start) * g.length / total; CAPS.push({text: g, start: at, end}); at = end; } }
function caption(t) { let i = CAPS.findIndex((c, k) => t >= c.start && t < (CAPS[k + 1] && CAPS[k + 1].start - c.end < 0.6 ? CAPS[k + 1].start : c.end + 0.35)); if (i < 0) return;
  const text = CAPS[i].text, y = H * 0.74; let px = W * 0.046; ctx.font = `700 ${px}px BT2`; const tw = ctx.measureText(text).width; if (tw > W * 0.84) { px *= W * 0.84 / tw; ctx.font = `700 ${px}px BT2`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.26; ctx.strokeStyle = 'rgba(20,12,24,.92)'; ctx.strokeText(text, W / 2, y); ctx.fillStyle = '#ffffff'; ctx.fillText(text, W / 2, y); }
let renderer, world, camera, out, ctx;
function init() {
  renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(Math.round(W * SS), Math.round(H * SS));   // drawn larger and shrunk, so thin bars and edges do not shimmer
  out = document.createElement('canvas'); out.width = W; out.height = H; ctx = out.getContext('2d'); ctx.imageSmoothingQuality = 'high'; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
  world = buildWorld(); camera = new THREE.PerspectiveCamera(45, W / H, +(q.get('near') ?? 0.35), 700); camera.userData.lod = true;
  if (q.get('scan')) window.scan = (t = 35) => { world.update(t, camera, new THREE.Vector3(0, 0, -12)); separate(world.scene); return coplanar(world.scene, 0.006).map(({p, q, ...r}) => r); };
  else { world.update(35, camera, new THREE.Vector3(0, 0, -12)); const fixed = separate(world.scene); window.opt = {...optimize(world, camera), fixed}; } document.body.appendChild(renderer.domElement);
}
const draw = (t, pos, look, fov) => { camera.position.set(...pos); const L = new THREE.Vector3(...look); camera.lookAt(L); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } world.update(t, camera, L); renderer.render(world.scene, camera); ctx.drawImage(renderer.domElement, 0, 0, W, H); if (q.get('captions') !== '0') caption(t); return out.toDataURL('image/jpeg', 0.93); };
window.frame = (t) => { const c = CAM(t); return draw(t, c.pos, c.look, c.fov); };
window.view = (pos, look, fov, t) => draw(t, pos, look, fov);
// moments when somebody stands too close to the lens
window.near = (step = 0.25, lim = 3.3) => { const out = [], P = new THREE.Vector3(), Q = new THREE.Vector3(); const people = []; world.scene.traverse((o) => { if (o.userData.live) people.push(o); });
  for (let t = 0; t <= DURATION; t += step) { const c = CAM(t); camera.position.set(...c.pos); camera.lookAt(...c.look); camera.fov = c.fov; camera.updateProjectionMatrix(); world.update(t, camera, new THREE.Vector3(...c.look));
    for (const p of people) { p.getWorldPosition(P); P.y += 1.1; const d = camera.position.distanceTo(P); if (d > lim) continue; Q.copy(P).project(camera); if (Math.abs(Q.x) < 1.2 && Math.abs(Q.y) < 1.2 && Q.z < 1) { let v = p; while (v.parent && v.visible) v = v.parent; if (!v.parent) out.push([+t.toFixed(2), +d.toFixed(2), +P.x.toFixed(1), +(P.y - 1.1).toFixed(1), +P.z.toFixed(1)]); } } }
  return out; };
// moments when something solid (not a person) is closer to the lens than `lim` metres
window.clear = (step = 0.25, lim = 1.4) => { const out = [], P = new THREE.Vector3(), Q = new THREE.Vector3(), tri = new THREE.Triangle(), box = new THREE.Box3(), M = new THREE.Matrix4(), IM = new THREE.Matrix4(), C = new THREE.Vector3();
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible || p.userData.live === 'skip' || p.userData.air) return false; return o.layers.mask === 1; };
  const nearTris = (g, mw, P) => { box.copy(g.boundingBox).applyMatrix4(mw); if (box.distanceToPoint(P) > lim) return 1e9; const a = g.attributes.position, ix = g.index; let best = 1e9; const inv = M.copy(mw).invert(); C.copy(P).applyMatrix4(inv); const sc = mw.getMaxScaleOnAxis();
    for (let i = 0, n = ix ? ix.count : a.count; i < n; i += 3) { tri.setFromAttributeAndIndices(a, ix ? ix.getX(i) : i, ix ? ix.getX(i + 1) : i + 1, ix ? ix.getX(i + 2) : i + 2); const d = tri.closestPointToPoint(C, Q).distanceTo(C) * sc; if (d < best) best = d; } return best; };
  for (let t = 0; t <= DURATION; t += step) { const c = CAM(t); camera.position.set(...c.pos); camera.lookAt(...c.look); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); world.update(t, camera, new THREE.Vector3(...c.look)); world.scene.updateMatrixWorld(); P.set(...c.pos); let best = 1e9, what = '';
    world.scene.traverse((o) => { if (!o.isMesh || !shown(o) || o.material.transparent) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); let d = 1e9;
      if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); box.copy(o.boundingBox).applyMatrix4(o.matrixWorld); if (box.distanceToPoint(P) > lim) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, IM); IM.premultiply(o.matrixWorld); const e = nearTris(g, IM, P); if (e < d) d = e; } }
      else d = nearTris(g, o.matrixWorld, P);
      if (d < best) { best = d; what = o.material.color?.getHexString() + (o.isInstancedMesh ? ' inst' : ''); } });
    // people: nobody's head or chest within 2 m of the lens
    world.scene.traverse((o) => { if (!o.userData.live || !o.userData.update) return; let v = o; while (v.parent && v.visible) v = v.parent; if (v.parent) return; o.getWorldPosition(Q); Q.y += Math.max(0.4, Math.min(1.5, P.y - Q.y)); const d = Q.distanceTo(P); if (d > 2.2) return; const S = Q.clone().project(camera); if (d > 1.0 && !(Math.abs(S.x) < 1.05 && Math.abs(S.y) < 1.05 && S.z < 1)) return; out.push([+t.toFixed(2), +d.toFixed(2), 'person', c.pos.map((v) => +v.toFixed(1)).join(), 'at ' + [Q.x, Q.y, Q.z].map((v) => +v.toFixed(1)).join()]); });
    if (best < lim) out.push([+t.toFixed(2), +best.toFixed(2), what, c.pos.map((v) => +v.toFixed(1)).join()]); }
  return out; };
window.info = () => ({opt: window.opt, duration: DURATION, calls: renderer.info.render.calls, tris: renderer.info.render.triangles});
fontReady.then(() => { init(); window.ready = true; });
