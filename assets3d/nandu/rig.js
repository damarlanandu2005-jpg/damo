// The skeleton of the "Mani" cast (second character set). Units: pixels of the owner's sheet art, y DOWN,
// origin = the ground between the feet. An adult stands about 2400 tall.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// bone list: name, parent, rest position. A joint moves its children with it.
export const BONES = [
  ['root', null, [0, 0]], ['hips', 'root', [0, -560]], ['chest', 'hips', [0, -1050]], ['neck', 'chest', [0, -1290]], ['head', 'neck', [0, -1648]],
  ['shoulderL', 'chest', [-305, -1150]], ['elbowL', 'shoulderL', [-362, -938]], ['wristL', 'elbowL', [-430, -722]], ['handL', 'wristL', [-456, -644]],
  ['shoulderR', 'chest', [318, -1140]], ['elbowR', 'shoulderR', [352, -928]], ['wristR', 'elbowR', [392, -712]], ['handR', 'wristR', [406, -630]],
  ['hipL', 'hips', [-122, -560]], ['kneeL', 'hipL', [-122, -320]], ['footL', 'kneeL', [-122, -78]],
  ['hipR', 'hips', [122, -560]], ['kneeR', 'hipR', [122, -320]], ['footR', 'kneeR', [122, -78]],
];
export const LEN = {upper: 224, fore: 226, hand: 82, thigh: 242, shin: 242};
const REST = Object.fromEntries(BONES.map(([n, , p]) => [n, p]));

// two-bone reach: where the middle joint goes so the end lands on the target (bend = which side it kinks)
export function ik(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3; const ux = dx / d, uy = dy / d;
  const stretch = Math.min(1.12, Math.max(1, d / (l1 + l2))); l1 *= stretch; l2 *= stretch;   // a little rubber for big gestures
  d = clamp(d, Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [[a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend], [a[0] + ux * d, a[1] + uy * d]];
}

// pose: everything an action may change. Hands are WRIST targets, feet are ankle targets.
export const rest = (o = {}) => ({
  dx: 0, dy: 0, sit: 0, lean: 0, tilt: 0, nod: 0, yaw: 0, back: false, squash: 0,
  wL: [...REST.wristL], wR: [...REST.wristR], bendL: 1, bendR: -1, gL: 'rest', gR: 'rest',
  fL: [...REST.footL], fR: [...REST.footR], kL: 1, kR: -1,
  face: 'smile', talk: 0, blink: 0, px: 0, py: 0, prop: null, propHand: 'R', crouch: 0, under: null, over: null, ...o,
});

// turn a pose into joint positions
export const isSide = (p) => Math.abs(p.yaw) > 0.85 && !p.back;
export function solve(p0) {
  let p = p0; const side = isSide(p), dir = Math.sign(p.yaw) || 1;
  if (side) {                                                  // the hand that is doing something should be the near one
    const near = dir > 0 ? 'L' : 'R', far = dir > 0 ? 'R' : 'L';
    const busy = (S) => Math.hypot(p['w' + S][0] - REST['wrist' + S][0], p['w' + S][1] - REST['wrist' + S][1]) + (p['g' + S] !== 'rest' ? 300 : 0);
    if (busy(far) > busy(near) + 120) {
      const to = (S, from) => [REST['wrist' + S][0] + p['w' + from][0] - REST['wrist' + from][0], REST['wrist' + S][1] + p['w' + from][1] - REST['wrist' + from][1]];
      p = {...p, ['w' + near]: to(near, far), ['w' + far]: to(far, near), ['g' + near]: p['g' + far], ['g' + far]: p['g' + near], ['bend' + near]: p['bend' + far], ['bend' + far]: p['bend' + near], propHand: p.propHand === far ? near : p.propHand};
    }
  }
  const drop = p.sit * 120;
  const hips = [p.dx, REST.hips[1] + p.dy + drop];
  const spin = (q) => { const x = q[0], y = q[1] - REST.hips[1], c = Math.cos(p.lean), s = Math.sin(p.lean); return [hips[0] + x * c - y * s, hips[1] + x * s + y * c]; };
  const narrow = side ? 0.18 : 1 - 0.22 * Math.abs(p.yaw);
  const J = {root: [p.dx, 0], hips, chest: spin(REST.chest), neck: spin(REST.neck)};
  const a = p.lean + p.tilt;
  J.pose = p;
  J.main = p.gL === 'grip' && p.gR !== 'grip' ? 'handL' : 'handR';       // the hand that holds the thing
  J.head = [J.neck[0] + Math.sin(a) * 358 + p.yaw * 20, J.neck[1] - Math.cos(a) * 358 + p.nod];
  for (const S of ['L', 'R']) {
    const mid = (x) => side ? x * 0.16 - dir * 25 : x;       // side view: the shoulders are over the middle
    const sh = spin([mid(REST['shoulder' + S][0] * (side ? 1 : narrow) + p.yaw * 25), REST['shoulder' + S][1]]);
    // wrist targets are given for a standing, upright body; they travel with the chest
    const t = p['w' + S], rw = REST['wrist' + S], target = [(side ? mid(rw[0]) + (t[0] - rw[0]) * 1.3 : t[0] * (1 - 0.1 * Math.abs(p.yaw))) + p.dx + Math.sin(p.lean) * 420, t[1] + p.dy + drop];
    if (side) {                                                // a raised hand goes out in front of the big head, never over the face
      const high = clamp((sh[1] + 120 - target[1]) / 300), fwd = dir * (target[0] - p.dx);
      if (high > 0) target[0] = p.dx + dir * Math.max(fwd, lerp(fwd, 560, high));
    }
    const [el, wr] = ik(sh, target, LEN.upper, LEN.fore, p['bend' + S]);
    const ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
    Object.assign(J, {['shoulder' + S]: sh, ['elbow' + S]: el, ['wrist' + S]: wr, ['hand' + S]: [wr[0] + Math.cos(ang) * LEN.hand, wr[1] + Math.sin(ang) * LEN.hand]});
    const hip = [hips[0] + REST['hip' + S][0] * narrow, hips[1]];
    const [kn, ft] = ik(hip, [p['f' + S][0] * narrow + p.dx * 0, p['f' + S][1]], LEN.thigh, LEN.shin, (side ? -dir : p['k' + S]) * (0.35 + p.sit + p.crouch));
    Object.assign(J, {['hip' + S]: hip, ['knee' + S]: kn, ['foot' + S]: ft});
  }
  return J;
}

// draw the bones on top of a drawing (for checking the rig)
export function drawBones(c, p) {
  const J = solve(p); c.save(); c.lineCap = 'round';
  for (const [n, par] of BONES) if (par) { c.strokeStyle = '#00d0ff'; c.lineWidth = 16; c.beginPath(); c.moveTo(...J[par]); c.lineTo(...J[n]); c.stroke(); }
  for (const [n] of BONES) { c.fillStyle = '#ffee00'; c.strokeStyle = '#000'; c.lineWidth = 8; c.beginPath(); c.arc(...J[n], 26, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.restore();
}

// where things on a person are, so another person can touch them (same units as the pose)
export function anchors(p) {
  const J = solve(p);
  return {head: J.head, crown: [J.head[0], J.head[1] - 380], cheek: [J.head[0] + 300, J.head[1] + 60], shoulderL: J.shoulderL, shoulderR: J.shoulderR, chest: J.chest, handL: J.handL, handR: J.handR, ground: [p.dx, 0]};
}
// put hand S on a point: gives the pose with the wrist target that brings the palm there
export function reach(p, S, [x, y], gesture = 'open') {
  const J = solve(p), sh = J['shoulder' + S], d = Math.hypot(x - sh[0], y - sh[1]) || 1;
  const w = [x - (x - sh[0]) / d * LEN.hand, y - (y - sh[1]) / d * LEN.hand];
  const t = [(w[0] - p.dx - Math.sin(p.lean) * 420) / (isSide(p) ? 1 : 1 - 0.1 * Math.abs(p.yaw)), w[1] - p.dy - p.sit * 120];
  if (isSide(p)) { const rw = REST['wrist' + S], mid = rw[0] * 0.16 - (Math.sign(p.yaw) || 1) * 25; t[0] = rw[0] + (w[0] - p.dx - Math.sin(p.lean) * 420 - mid) / 1.3; }
  return {...p, ['w' + S]: t, ['g' + S]: gesture};
}
