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
const sstep = (u) => u * u * (3 - 2 * u);
function evalKeys(keys, t) { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1].t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; let u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0; if (a.e) u = sstep(u); if (t < keys[0].t) u = 0;
  return {i, a, p: [a.p[0] + (b.p[0] - a.p[0]) * u, a.p[1] + (b.p[1] - a.p[1]) * u, a.p[2] + (b.p[2] - a.p[2]) * u], moving: b !== a && u > 0 && u < 1 && (b.p[0] !== a.p[0] || b.p[2] !== a.p[2])}; }
function applyMotion(t) { scene.traverse((o) => { const u = o.userData; if (u.puff) { const p = u.puff, f = ((t / p.per + p.ph) % 1 + 1) % 1; o.position.set(p.x + Math.sin(f * 6 + p.ph * 9) * p.sway * f, p.y + f * p.rise, p.z); const sc = p.s0 * (0.6 + f * p.grow); o.scale.set(sc, sc, 1); o.material.opacity = p.op * Math.min(1, f / 0.12) * (1 - f); return; } if (u.tl) { const r = evalKeys(u.tl, t); o.position.set(...r.p); o.visible = r.a.vis !== false; return; }
  if (u.actor) { const A = u.actor, r = evalKeys(A.keys, t); o.position.set(...r.p); const vis = r.a.vis !== false; o.visible = vis; const k = r.a, alt = window.ALT[k.pose], name = alt ? alt[Math.floor((t + A.ph) * alt[2]) % 2 === 0 ? 0 : 1] : k.pose; const want = name + '|' + k._it;
    for (const key in A.V) A.V[key].visible = key === want; A.moving = r.moving; A.dir = [r.moving ? r.a ? 0 : 0 : 0]; const nx = evalKeys(A.keys, t + 0.15).p; A.vx = nx[0] - r.p[0]; A.vz = nx[2] - r.p[2]; return; }
  const m = u.mv; if (!m) return; if (m.base === undefined) m.base = o.position.y;
  if (m.mode === 'wrap') { const L = m.hi - m.lo; o.position[m.ax] = m.lo + ((((m.p0 - m.lo) + m.v * t) % L) + L) % L; }
  else { o.position[m.ax] = m.p0 + m.amp * tri((m.ph || 0) + t * Math.abs(m.v) / m.amp) * Math.sign(m.v); }
  m.dir = m.mode === 'wrap' ? Math.sign(m.v) : Math.sign(m.v) * (tri((m.ph || 0) + t * Math.abs(m.v) / m.amp + 0.02) >= tri((m.ph || 0) + t * Math.abs(m.v) / m.amp) ? 1 : -1);
  if (m.bob) o.position.y = m.base + 0.06 * Math.abs(Math.sin(t * 7 + (m.ph || 0))); }); }
window.EVALKEYS = evalKeys;
function mirrorActors() { const right = new THREE.Vector3(); camera.getWorldDirection(right); right.cross(camera.up); const wp = new THREE.Vector3(), wq = new THREE.Quaternion(), d = new THREE.Vector3();
  scene.traverse((o) => { const A = o.userData.actor; if (!A) return; o.parent.getWorldQuaternion(wq); d.set(A.vx || 0, 0, A.vz || 0).applyQuaternion(wq); const sg = A.moving && d.lengthSq() > 1e-6 ? (d.dot(right) < 0 ? -1 : 1) : (A.sg || 1); A.sg = sg;
    for (const key in A.V) A.V[key].traverse((c) => { if (c.userData.card) c.scale.x = sg; }); }); }
window.shot = (v) => { applyMotion(v.t ?? 0); window.NO_POOL = !!v.noact; if (v.noact) scene.traverse((o) => { if (o.userData.actor || (o.userData.human && !(o.parent && o.parent.userData.actor))) o.visible = false; }); const x = v.x ?? 0; camera.position.set(x + v.cam[0], v.cam[1], v.cam[2]); camera.lookAt(x + v.look[0], v.look[1], v.look[2]); camera.fov = v.fov ?? 40; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); mirrorActors(); if (window.HERO_UPDATE) window.HERO_UPDATE(v.t ?? 0, camera);
  sun.position.set(x + v.look[0] + 14, 22, v.look[2] + 12); sun.target.position.set(x + v.look[0], 0, v.look[2]); sun.target.updateMatrixWorld(); if (v.cut) scene.traverse((o) => { if (o.userData.roof || (v.cut === o.userData.wall)) { o.userData.hid = true; o.visible = false; } });
  { const wp = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion(); scene.traverse((o) => { if (o.userData.card) { o.getWorldPosition(wp); const ry = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z); o.parent.getWorldQuaternion(pq); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); o.quaternion.copy(pq.invert().multiply(q)); } }); }
  renderer.render(scene, camera); scene.traverse((o) => { if (o.userData.hid) { o.visible = true; o.userData.hid = false; } }); return renderer.domElement.toDataURL('image/jpeg', 0.92); };

// ---- camera safety scan: items = [{t, x, cams:[[x,y,z]...], look:[x,y,z]}] -> per cam {hit, wall, card}
window.camScan = (items) => { const out = [], B = new THREE.Box3(), RAY = new THREE.Ray(), V = new THREE.Vector3(), P = new THREE.Vector3(), cards = [];
  for (const it of items) { applyMotion(it.t); scene.updateMatrixWorld(true); const boxes = [], cp = [];
    scene.traverse((o) => { if (!o.isMesh || !o.visible) return; let p = o.parent, vis = true; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const mt = o.material; if (mt && (mt.transparent && (mt.opacity < 0.75 || mt.map) )) { if (o.parent && o.parent.userData.card !== undefined) { o.getWorldPosition(P); cp.push([P.x, P.y, P.z]); } return; } if (mt && mt.depthWrite === false) return;
      B.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const sz = B.getSize(V); if (sz.y < 0.12 && sz.x > 3) return; if (B.max.y < 0.25) return; boxes.push([B.min.x, B.min.y, B.min.z, B.max.x, B.max.y, B.max.z]); });
    const res = [], x = it.x ?? 0, L = it.look;
    for (const c of it.cams) { const cx = x + c[0], cy = c[1], cz = c[2]; let hit = 0, near = 9e9;
      for (const b of boxes) { const m = 0.3; if (cx > b[0] - m && cx < b[3] + m && cy > b[1] - m && cy < b[4] + m && cz > b[2] - m && cz < b[5] + m) { hit = 1; break; } }
      let card = 0; for (const q of cp) { const dx = q[0] - cx, dz = q[2] - cz; if (dx * dx + dz * dz < 0.8 * 0.8 && cy > q[1] - 1.5 && cy < q[1] + 1.8) { card = 1; break; } }
      // wall ahead: ray along look direction
      V.set(x + L[0] - cx, L[1] - cy, L[2] - cz).normalize(); RAY.origin.set(cx, cy, cz); RAY.direction.copy(V); let wall = 9e9; const hp = new THREE.Vector3();
      for (const b of boxes) { if (Math.abs(b[0] + b[3] - 2 * cx) > 2 * 9 + (b[3] - b[0]) || Math.abs(b[2] + b[5] - 2 * cz) > 2 * 9 + (b[5] - b[2])) continue; B.set(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])); if (RAY.intersectBox(B, hp)) wall = Math.min(wall, hp.distanceTo(RAY.origin)); }
      res.push({hit, card, wall: Math.min(wall, 99)}); }
    out.push(res); }
  return out; };
