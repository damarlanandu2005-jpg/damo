// ---- near-camera people become live-drawn: the nearest humans/actors each frame are drawn by drawStick() from the motion library (front / three-quarter / side / back by camera angle).
const POOL_N = 28, POOL = [], TARGETS = [];
let POOL_READY = false;
const _pp = new THREE.Vector3(), _q = new THREE.Quaternion(), _f = new THREE.Vector3(), _c = new THREE.Vector3(), _vq = new THREE.Vector3();
function poolInit() {
  POOL_READY = true;
  scene.traverse((o) => { if ((o.userData.human && !(o.parent && o.parent.userData.actor)) || o.userData.actor) { if (o.userData.human?.pose === 'lie') return; TARGETS.push(o); } });
  for (let i = 0; i < POOL_N; i++) { const H = hero(scene, {kind: 'man', id: i, pos: () => [0, 0, 0], pose: () => rest({}), ppu: 200}); HEROES.pop(); H.g.visible = false; H.pool = true; POOL.push(H); }
}
const effVis = (o) => { for (let p = o.parent; p; p = p.parent) if (!p.visible) return false; return o.userData._tw ? true : o.visible; };
function actorOdo(A, r) { if (!A.cum) { A.cum = [0]; for (let i = 1; i < A.keys.length; i++) A.cum[i] = A.cum[i - 1] + Math.hypot(A.keys[i].p[0] - A.keys[i - 1].p[0], A.keys[i].p[2] - A.keys[i - 1].p[2]); } const a = A.keys[r.i]; return A.cum[r.i] + Math.hypot(r.p[0] - a.p[0], r.p[2] - a.p[2]); }
function poolPose(T, H, view, t, moving, odo) {
  const hu = T.userData.human, A = T.userData.actor, kind = H.kindName, k = MOT.BODY[kind === 'kid' ? 'kid' : kind === 'woman' ? 'woman' : 'man'];
  const cur = A ? A.keys[A.ci].pose : hu.pose, item = A ? A.keys[A.ci]._it : hu.item, ph = (H.id % 7) * 0.31;
  let P;
  if ((cur === 'walk' || cur === 'run') && moving) { const cyc = cur === 'run' ? 1.7 : 0.95; P = (cur === 'run' ? MOT.run : MOT.walk)(view, odo / cyc + ph, k); }
  else if (cur === 'sit') P = MOT.sit(view, t + ph, k, {seatHip: (hu ? hu.seatY : (A.seatY ?? 0.45)) / H.s});
  else if (cur === 'talk' || cur === 'point' || cur === 'pour') P = MOT.talk(view, t + ph, k);
  else if (cur === 'eat') P = MOT.eat(view, ((t * 0.6 + ph) % 1 + 1) % 1, k);
  else if (cur === 'wave' || cur === 'cheer') P = MOT.wave(view, t + ph, k);
  else P = MOT.idle(view, t + ph, k);
  if (P.face && P.face.eye === 'open') { const bt = ((t * 0.31 + ph) % 1 + 1) % 1; P.face = {...P.face, px: P.face.px || Math.sin(t * 0.7 + ph * 5) * 0.7, py: P.face.py || Math.sin(t * 0.43 + ph) * 0.3}; if (bt < 0.04) P.face.eye = 'line'; }
  if (cur !== 'walk' && cur !== 'run') P.tilt = (P.tilt || 0) + Math.sin(t * 0.9 + ph * 3) * 0.025;
  if (item && item !== 'none' && view !== 'back') P.over = itemOver(item, kind);
  return P;
}
window.POOL_UPDATE = (t, cam) => {
  if (!POOL_READY) poolInit();
  if (window.NO_POOL) { for (const H of POOL) H.g.visible = false; return; }
  const cand = [];
  for (const T of TARGETS) { if (!effVis(T)) { if (T.userData._tw) { T.userData._tw = false; } continue; } T.getWorldPosition(_pp); const d = Math.hypot(_pp.x - cam.position.x, _pp.z - cam.position.z); if (d < 16 && Math.abs(_pp.y - cam.position.y) < 12) cand.push([d, T]); }
  cand.sort((a, b) => a[0] - b[0]);
  const used = new Set();
  for (let i = 0; i < POOL.length; i++) { const H = POOL[i], c = cand[i]; if (!c) { H.g.visible = false; continue; } used.add(c[1]); }
  for (const T of TARGETS) if (T.userData._tw && !used.has(T)) { T.userData._tw = false; if (!T.userData.actor) T.visible = true; }
  for (let i = 0; i < POOL.length; i++) { const H = POOL[i], c = cand[i]; if (!c) continue; const [d, T] = c, hu = T.userData.human, A = T.userData.actor;
    const src = hu ?? A, kind = src.kind ?? 'man', id = src.id ?? 0;
    T.getWorldPosition(_pp); T.parent.getWorldQuaternion(_q);
    let moving = false, odo = 0, vx = 0, vz = 0;
    if (A) { const r = window.EVALKEYS(A.keys, t); A.ci = r.i; moving = !!A.moving; vx = A.vx || 0; vz = A.vz || 0; odo = actorOdo(A, r); }
    else if (T.userData.mv) { const m = T.userData.mv; moving = (hu.pose === 'walk' || hu.pose === 'run'); const dir = m.dir ?? 1; if (m.ax === 'x') vx = dir; else vz = dir; odo = Math.abs(m.v ?? 1.3) * t * (m.mode === 'wrap' ? 1 : 1); }
    if (A && A.cur0 === undefined) A.cur0 = 1;
    _vq.set(vx, 0, vz).applyQuaternion(_q); const spd = Math.hypot(_vq.x, _vq.z);
    H.kindName = kind === 'kid' ? 'kid' : (kind === 'woman' ? 'woman' : 'man'); H.id = id;
    const list = SH[kind] ?? SH.man; H.spec = list[id % list.length]; H.s = hu ? hu.s : (kind === 'kid' ? 0.78 : 1.12) * (A.scale ?? 1);
    H.g.position.copy(_pp); H.g.visible = true; H.g.updateWorldMatrix(true, false); H.feet.copy(_pp);
    const ry = Math.atan2(cam.position.x - _pp.x, cam.position.z - _pp.z); H.right.set(Math.cos(ry), 0, -Math.sin(ry)); H.dist = d;
    _c.set(cam.position.x - _pp.x, 0, cam.position.z - _pp.z).normalize();
    if (moving && spd > 1e-4) _f.set(_vq.x, 0, _vq.z).normalize(); else { const off = (((id * 0.7) % 1) - 0.5) * 1.3; _f.set(_c.x * Math.cos(off) - _c.z * Math.sin(off), 0, _c.x * Math.sin(off) + _c.z * Math.cos(off)); }
    const cosT = _f.dot(_c), view = cosT > 0.86 ? 'front' : cosT > 0.42 ? 'three' : cosT > -0.38 ? 'side' : 'back';
    H.sg = (_f.dot(H.right) >= 0) ? 1 : -1; if (view === 'front' && Math.abs(_f.dot(H.right)) < 0.12) H.sg = 1;
    const P = poolPose(T, H, view, t, moving && spd > 1e-4 || (hu && moving), odo); 
    const need = d < 6 ? 1 : d < 11 ? 0.8 : 0.62, pp = Math.round(210 * need); if (H.cv.width !== Math.round(H.w * pp)) { H.cv.width = H.cv.height = Math.round(H.w * pp); }
    H.card.scale.set(H.s, H.s, 1); H.card.position.y = (H.w / 2 - 0.12) * H.s; H.card.scale.x = H.s * H.sg;
    const cc = H.c, u = H.cv.width / H.w; cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, H.cv.width, H.cv.height); cc.translate(H.cv.width / 2, H.cv.height - 0.12 * u); cc.scale(u, -u); cc.lineJoin = cc.lineCap = 'round';
    drawStick(cc, H.spec, P); H.tx.needsUpdate = true;
    T.userData._tw = true; if (A) { for (const key in A.V) A.V[key].visible = false; } else T.visible = false;
  }
};
