// A stickman standing in the 3D world: drawn live on a flat card that turns to the camera.
// The view (front, three-quarter, side, back) follows the angle between the camera and where the person faces.
import {THREE, add, group, canvasTex} from './kit.js';
import {drawStick, rest, face} from './stick.js';
const PPU = 330, W = 2.4, SUN_AZ = Math.atan2(3.5, 4);
const blob = () => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(20,10,30,.55)'); g.addColorStop(1, 'rgba(20,10,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
// poseFn(view, t) -> {pose, depth}: depth = how far forward of the root the card stands
export function person(spec, poseFn, {facing = 0, push = true, ppu: P0 = PPU, shadow = true, size = spec.size ?? 1} = {}) {
  const S = 1.12 * size;
  const g = group(), cv = document.createElement('canvas'); g.userData.live = true; cv.width = cv.height = Math.round(W * P0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, toneMapped: false, color: '#f4f1f6'});
  const piv = group(0, 0, 0, g), card = add(new THREE.PlaneGeometry(W, W), m, 0, (W / 2 - 0.12) * S, 0, piv); card.scale.setScalar(S); card.receiveShadow = false;
  card.castShadow = false;
  const ghost = add(new THREE.PlaneGeometry(W, W), new THREE.MeshBasicMaterial({map: tex, alphaTest: 0.35, colorWrite: false, depthWrite: false, side: THREE.DoubleSide}), 0, (W / 2 - 0.12) * S, 0, g); ghost.scale.setScalar(S); ghost.receiveShadow = false;
  ghost.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.35, side: THREE.DoubleSide});
  const sh = add(new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshBasicMaterial({map: blob(), transparent: true, depthWrite: false}), 0, 0.012, 0, g, false); sh.rotation.x = -Math.PI / 2; sh.receiveShadow = false;
  const P = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(); if (!shadow) { ghost.visible = false; sh.visible = false; } card.userData.air = true; ghost.userData.air = true; sh.userData.air = true;
  let last = '', res = P0;
  const ball_ = new THREE.Sphere(), frustum = new THREE.Frustum(), PV = new THREE.Matrix4();
  g.userData.update = (t, camera) => {
    g.updateWorldMatrix(true, false); g.getWorldPosition(P);
    // people riding in something that is turned (a bus, a metro car) turn with it
    g.getWorldQuaternion(Q); V.set(0, 0, 1).applyQuaternion(Q); const yaw0 = Math.atan2(V.x, V.z);
    if (camera.userData.lod) {
      ball_.center.set(P.x, P.y + 0.9, P.z); ball_.radius = 1.8; frustum.setFromProjectionMatrix(PV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const d = camera.position.distanceTo(ball_.center); if (!frustum.intersectsSphere(ball_) && d > 14 && last) return;
      const want = Math.min(P0, d < 8 ? 330 : d < 18 ? 220 : d < 40 ? 130 : 80);
      if (want !== res) { res = want; cv.width = cv.height = Math.round(W * res); tex.dispose(); last = ''; }
    }
    const camA = Math.atan2(camera.position.x - P.x, camera.position.z - P.z); const fl = g.userData.facing ?? facing, fc = fl + yaw0; let rel = camA - fc; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const a = Math.abs(rel) * 180 / Math.PI, view = a < 78 ? 'front' : a < 128 ? 'side' : 'back';
    // on the card, "forward" is drawn towards +x; flip when the camera sees the person's forward pointing left
    const flip = view !== 'back' && rel > 0 ? -1 : 1;
    let r;
    if (view === 'front') {   // turn smoothly: face and body turn up to 55 degrees, then morph into the side drawing
      const yaw = 0.75 * Math.min(1, a / 55), turn = ease((a - 45) / 33), q = ease(a / 45);
      const f0 = poseFn('front', t), f1 = poseFn('three', t); r = mixR(f0, f1, q); r.pose.yaw = yaw;
      if (turn > 0) { const s = poseFn('side', t); r = mixR(r, s, turn); r.pose.view = 'front'; r.pose.yaw = yaw * (1 - turn); r.pose.turn = turn; }
    } else { r = poseFn(view, t); if (view === 'side') r.pose.away = ease((a - 95) / 33); }
    const {pose, depth = 0, feet = depth} = r;
    const key = JSON.stringify(pose); if (key !== last) { last = key;
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.translate(cv.width / 2, cv.height - 0.12 * res); c.scale(res, -res); c.lineJoin = c.lineCap = 'round';
    drawStick(c, spec, pose); tex.needsUpdate = true; }
    sh.position.set(Math.sin(fl) * feet, 0.012, Math.cos(fl) * feet);
    ghost.position.set(Math.sin(fl) * depth, ghost.position.y, Math.cos(fl) * depth); ghost.rotation.y = SUN_AZ - yaw0; ghost.scale.x = S * flip;
    // card position: at the person's depth, turned to the camera
    const wx = P.x + Math.sin(fc) * depth, wz = P.z + Math.cos(fc) * depth;
    piv.position.set(Math.sin(fl) * depth, 0, Math.cos(fl) * depth); piv.rotation.set(0, Math.atan2(camera.position.x - wx, camera.position.z - wz) - yaw0, 0); piv.scale.set(1, 1, 1); card.scale.set(S * flip, S, S);
    // Seen from the front or side, a seat edge must not slice the flat body: slide the card towards the lens and shrink it
    // by the same ratio, so it covers the same pixels but wins the depth test. Seen from behind, the backrest should hide it.
    if (view !== 'back' && push) { V.set(wx, P.y, wz); const d = camera.position.distanceTo(V), k = 1 - Math.min(0.3, d * 0.5) / d; const ox = (wx - camera.position.x) * k + camera.position.x - P.x, oz = (wz - camera.position.z) * k + camera.position.z - P.z; piv.position.set(ox * Math.cos(yaw0) - oz * Math.sin(yaw0), (P.y - camera.position.y) * k + camera.position.y - P.y, ox * Math.sin(yaw0) + oz * Math.cos(yaw0)); piv.scale.setScalar(k); }
  };
  return g;
}

// blend two poses: every number (and pair of numbers) moves gradually; the rest switches half way
function mixR(A, B, u) { const m = (x, y) => typeof x === 'number' ? x + (y - x) * u : Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : u < 0.5 ? x : y; const P = {}; for (const k of Object.keys({...A.pose, ...B.pose})) P[k] = k === 'face' || k.startsWith('e') || k.startsWith('k') || k === 'view' ? (u < 0.5 ? A.pose[k] : B.pose[k]) : m(A.pose[k] ?? B.pose[k], B.pose[k] ?? A.pose[k]); return {pose: P, depth: m(A.depth ?? 0, B.depth ?? 0), feet: m(A.feet ?? A.depth ?? 0, B.feet ?? B.depth ?? 0)}; }
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
// Standing in front of a seat, then sitting down on it. The feet stay planted; the hips travel back and down.
// down(t) is 0 standing .. 1 seated. `reach` = distance from the seat spot to the feet. `hipY` is in card units.
export function sitDown(down, {reach = 0.3, hipY = 0.34, mood = 'calm'} = {}) {
  const S = 1.12;
  return (view, t) => {
    const u = ease(down(t)), br = Math.sin(t * 2.2) * 0.007, hf = mix(reach, 0, u), hy = mix(0.46, hipY, u) + br, lean = 0.04 + Math.sin(u * Math.PI) * 0.42;
    const f = reach / S, back = hf / S, v = view === 'three' ? 'front' : view;
    const o = {view: v, yaw: view === 'three' ? 0.75 : 0, face: face(mood), eA: 1};
    let pose;
    if (v === 'side') pose = rest({...o, lean, hip: [back, hy], fA: [f + 0.03, 0.02], fB: [f - 0.03, 0.02], kA: 1, kB: 1, eB: 1, hA: [mix(back + 0.04, back + 0.21, u), mix(0.45, hipY + 0.07, u)], hB: [mix(back + 0.08, back + 0.19, u), mix(0.45, hipY + 0.09, u)]});
    else if (view === 'three') pose = rest({...o, al: mix(1, 0.82, u), lean: lean * 0.5, hip: [back * 0.65, hy], fA: [f * 0.65 + 0.13, 0.03], fB: [f * 0.65 - 0.09, 0.02], kA: 1, kB: 1, eB: 1, hA: [mix(0.27, 0.27, u), mix(0.45, hipY + 0.05, u)], hB: [mix(-0.27, -0.08, u), mix(0.45, hipY + 0.06, u)]});
    else pose = rest({...o, hip: [0, hy], fA: [mix(0.11, 0.2, u), 0.02], fB: [mix(-0.11, -0.2, u), 0.02], kA: 1, kB: -1, eB: -1, al: mix(1, 0.76, u), hA: [mix(0.27, 0.11, u), mix(0.45, hipY + 0.02, u)], hB: [mix(-0.27, -0.11, u), mix(0.45, hipY + 0.02, u)]});
    return {pose, depth: view === 'front' || view === 'back' ? reach : 0, feet: reach};
  };
}
