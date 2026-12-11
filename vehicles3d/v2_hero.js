// ---- hero characters: drawn live every frame from a pose function of time (like story3d/bus3d), billboarded, hands IK to world targets.
const HEROES = []; window.HEROES = HEROES;
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
function hero(parent, o) {   // o: {kind,id,scale,ppu,pos:(t)=>[x,y,z], pose:(t,H)=>P, props?:(t,H)=>void, vis?:(t)=>bool}
  const k = o.kind ?? 'man', list = SH[k] ?? SH.man, spec = o.spec ?? list[(o.id ?? 0) % list.length], s = (k === 'kid' ? 0.78 : 1.12) * (o.scale ?? 1), ppu = o.ppu ?? 300, w = 2.4;
  const g = group(0, 0, 0, parent), piv = group(0, 0, 0, g); piv.userData.card = true;
  const cv = document.createElement('canvas'); cv.width = cv.height = w * ppu; const c = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const mt = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false, color: '#f0eef4'});
  const card = add(new THREE.PlaneGeometry(w, w), mt, 0, (w / 2 - 0.12) * s, 0, piv, false); card.scale.setScalar(s);
  const bl = add(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({map: blobT2, transparent: true, depthWrite: false}), 0, 0.015, 0, g, false); bl.rotation.x = -Math.PI / 2;
  const H = {g, piv, card, c, cv, tx, spec, s, ppu, w, sg: 1, o, feet: new THREE.Vector3(), right: new THREE.Vector3(1, 0, 0), hip: 0.46, hand: [[0.27, 0.46], [-0.27, 0.46]]};
  // card-space point for a world point (clamped to arm reach from the shoulder); hand index 0 = +x side
  H.reach = (W, which) => { const px = _v.copy(W).sub(H.feet); const x = px.dot(H.right) / (H.s * H.sg), y = px.y / H.s, sx = (which === 0 ? 0.14 : -0.14), sy = H.hip + 0.36; let dx = x - sx, dy = y - sy; const d = Math.hypot(dx, dy), R = 0.62; if (d > R) { dx *= R / d; dy *= R / d; } return [sx + dx, sy + dy]; };
  H.world = (xy, out = new THREE.Vector3()) => out.copy(H.feet).addScaledVector(H.right, xy[0] * H.s * H.sg).setY(H.feet.y + xy[1] * H.s);   // card point -> world
  H.sideOf = (W) => (_v.copy(W).sub(H.feet).dot(H.right) * H.sg >= 0 ? 0 : 1);
  g.userData.hero = H; HEROES.push(H); return H;
}
window.HERO_UPDATE = (t, cam) => {
  for (const H of HEROES) { const o = H.o, p = o.pos(t); H.g.position.set(p[0], p[1], p[2]); if (o.vis) H.g.visible = !!o.vis(t); }
  for (const H of HEROES) { if (!H.g.visible) continue; H.g.updateWorldMatrix(true, false); H.g.getWorldPosition(H.feet); const ry = Math.atan2(cam.position.x - H.feet.x, cam.position.z - H.feet.z); H.right.set(Math.cos(ry), 0, -Math.sin(ry)); H.dist = cam.position.distanceTo(H.feet); }
  for (const H of HEROES) { if (!H.g.visible || H.dist > 45) continue; const o = H.o, dist = H.dist;
    const need = dist < 6 ? 1 : dist < 14 ? 0.75 : 0.5, pp = Math.round(H.ppu * need); if (H.cv.width !== Math.round(H.w * pp)) { H.cv.width = H.cv.height = Math.round(H.w * pp); }
    const P = o.pose(t, H); H.card.scale.x = H.s * H.sg; H.hip = P.hip ? P.hip[1] : 0.46; H.hand = [P.hA, P.hB];
    const c = H.c, u = H.cv.width / H.w; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, H.cv.width, H.cv.height); c.translate(H.cv.width / 2, H.cv.height - 0.12 * u); c.scale(u, -u); c.lineJoin = c.lineCap = 'round';
    drawStick(c, H.spec, P); H.tx.needsUpdate = true; if (o.props) o.props(t, H); }
  window.POOL_UPDATE?.(t, cam);
};
// ---- pose library (pure functions of time); return rest({...}) for drawStick
const sin = Math.sin, cos = Math.cos;
function idleP(H, t, o = {}) { const b = sin(t * 2.2 + (H.o.id ?? 0)) * 0.012; return rest({hip: [0, 0.46 + b], hA: [0.27, 0.46 + b], hB: [-0.27, 0.46 + b], face: face('neutral'), ...o}); }
function walkP(dist, o = {}) { const p = dist / 0.5 * Math.PI, s = sin(p), c = cos(p);
  return rest({yaw: o.yaw ?? 0.7, lean: o.lean ?? 0.06, hip: [0, 0.45 + Math.abs(c) * 0.035], fA: [s * 0.2, 0.02 + Math.max(0, c) * 0.1], fB: [-s * 0.2, 0.02 + Math.max(0, -c) * 0.1], kA: 1, kB: 1, hA: o.hA ?? [0.1 - s * 0.25, 0.48], hB: o.hB ?? [-0.1 + s * 0.25, 0.48], face: o.face ?? face('neutral'), over: o.over}); }
function runP(dist, o = {}) { const p = dist / 0.9 * Math.PI, s = sin(p), c = cos(p);
  return rest({yaw: o.yaw ?? 0.8, lean: 0.2, tilt: 0.05, hip: [0, 0.5 + Math.abs(c) * 0.06], fA: [s * 0.4, 0.03 + Math.max(0, c) * 0.22], fB: [-s * 0.4, 0.03 + Math.max(0, -c) * 0.22], kA: 1, kB: 1, hA: [0.05 - s * 0.4, 0.58 + c * 0.1], hB: [-0.05 + s * 0.4, 0.58 - c * 0.1], face: face('laugh'), over: o.over}); }
const talkFace = (t, ph = 0, name = 'neutral') => face(name, {talk: sin(t * 13 + ph) > 0.1 ? 0.35 + 0.5 * Math.abs(sin(t * 7.7 + ph)) : 0});
function gesture(t, ph = 0) { const a = sin(t * 2.3 + ph); return [-0.38 + a * 0.06, 0.72 + sin(t * 3.1 + ph) * 0.12]; }
