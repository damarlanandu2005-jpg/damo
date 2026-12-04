// Barber with a full 2D skeleton and a controllable face. Metres, feet on y = 0, +x = screen right.
// Everything is a function of time only, so any frame can be rendered on any machine.
import {C} from './look.js';
const INK = C.ink, TAU = Math.PI * 2, SKIN = '#fbeadb';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const add = (p, a, d) => [p[0] + Math.sin(a) * d, p[1] + Math.cos(a) * d];   // a: angle from straight up, + = to the right

/* ---------- bone lengths ---------- */
const THIGH = 0.38, SHIN = 0.38, TORSO = 0.46, UPPER = 0.24, FORE = 0.23, R = 0.25;

/* ---------- face controls ---------- */
// by: brow height, ba: brow angle (+ angry, - worried), bs: one brow raised, lid: eyelids closed 0..1,
// es: eye size, px/py: pupils, hap: happy ^^ eyes, sq: squeezed >< eyes, wink,
// mc: mouth curve (+ smile), mo: mouth open, mw: mouth width, wav: wobbly mouth, blush, sweat
const BASE = {by: 0, ba: 0, bs: 0, lid: 0, es: 1, px: 0, py: 0, hap: 0, sq: 0, wink: 0, mc: 0.35, mo: 0, mw: 1, wav: 0, blush: 0, sweat: 0};
const face = (o) => ({...BASE, ...o});
export const FACES = {
  neutral: face({}),
  happy: face({by: 0.35, hap: 1, mc: 1, mo: 0.45, mw: 1.1}),
  surprised: face({by: 1, es: 1.4, mc: 0, mo: 1, mw: 0.62}),
  pain: face({by: -0.2, ba: -0.8, sq: 1, mc: -0.7, mo: 0.35, mw: 1.15, wav: 1}),
  embarrassed: face({by: 0.35, ba: -0.7, px: -0.9, py: -0.2, mc: -0.1, mw: 0.8, wav: 0.7, blush: 1, sweat: 0.6}),
  determined: face({by: -0.35, ba: 1, lid: 0.18, mc: 0.55, mo: 0.15, mw: 1.1}),
  strain: face({by: -0.4, ba: 0.9, sq: 1, mc: -0.35, mo: 0.4, mw: 1.2, sweat: 1, blush: 0.6}),
  tired: face({by: -0.1, ba: -0.5, lid: 0.55, py: -0.4, mc: -0.35, mo: 0.55, mw: 0.8, sweat: 1, blush: 0.5}),
  proud: face({by: 0.5, hap: 1, mc: 1, mo: 0, mw: 1.15}),
  wink: face({by: 0.35, bs: 0.7, wink: 1, mc: 1, mo: 0.35, mw: 1.1}),
  angry: face({by: -0.5, ba: 1.2, lid: 0.12, mc: -0.8, mo: 0.2}),
  sad: face({by: 0.15, ba: -1, lid: 0.3, py: -0.5, mc: -1, mw: 0.8}),
};
const mix = (a, b, k) => { if (typeof a === 'number') return lerp(a, b, k); if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], k)); const o = {}; for (const n in a) o[n] = mix(a[n], b[n], k); return o; };

/* ---------- two-bone solver: bend = +1 or -1 picks which way the middle joint points ---------- */
function solve(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-4;
  const dd = clamp(d, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4), ux = dx / d, uy = dy / d;
  const x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return {mid: [a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend], end: [a[0] + ux * dd, a[1] + uy * dd]};
}

/* ---------- walk: distance drives the feet, so a planted foot cannot slide ---------- */
const STEP = 0.24, XA = -0.62, XB = -0.2, WALK = 2.0;
export const walkX = (t) => lerp(XA, XB, ease(t / WALK * 0.96));
export function foot(x, i) {
  let u = ((x - XA) / (4 * STEP) * 2 + i * 0.5) % 1; if (u < 0) u += 1;
  if (u < 0.5) return {dx: STEP / 2 - 2 * STEP * u, y: 0, down: true};
  const v = (u - 0.5) * 2; return {dx: -STEP / 2 + STEP * ease(v), y: Math.sin(Math.PI * v) * 0.085, down: false};
}

/* ---------- poses ---------- */
// hip, spine (angle), head (angle neck->head), roll (face tilt), yaw (face turn), fA/fB ankles (far/near), tA/tB shoe tilt,
// hA/hB hands (far/near), kA/kB knee side, eA/eB elbow side, f face
const stand = (x, o = {}) => ({hip: [x, 0.778], spine: 0, head: 0, roll: 0, yaw: 0.45, fA: [x + 0.08, 0.035], fB: [x - 0.08, 0.035], tA: 0, tB: 0,
  hA: [x + 0.34, 1.07], hB: [x - 0.31, 0.83], kA: 1, kB: 1, eA: -1, eB: -1, f: FACES.neutral, ...o});
function walking(t) {
  const x = walkX(t), v = (walkX(t + 0.04) - walkX(t - 0.04)) / 0.08, w = clamp(Math.abs(v) / 0.25), ph = (x - XA) / (2 * STEP) * TAU;
  const a = foot(x, 0), b = foot(x, 1), sw = Math.cos(ph) * 0.1 * w;
  const hy = 0.778 - 0.016 * (1 + Math.cos(ph * 2)) * w;
  return stand(x, {hip: [x, hy], spine: 0.06 * w, head: 0.03 * Math.sin(ph * 2) * w, roll: 0.05 * Math.sin(ph) * w,
    fA: [x + 0.08 * (1 - w) + a.dx, 0.035 + a.y], fB: [x - 0.08 * (1 - w) + b.dx, 0.035 + b.y], tA: a.down ? 0 : -0.25, tB: b.down ? 0 : -0.25,
    hA: [x + 0.34 - sw * 0.5, hy + 0.29], hB: [x - 0.31 + sw, hy + 0.05 + Math.abs(sw) * 0.3],
    f: mix(FACES.neutral, FACES.happy, ease((t - 0.5) / 0.4))});
}

// push-up: toes stay at FEET, hands stay at HANDS, body is one straight line; k: 0 = arms straight, 1 = chest low
const FEET = [-0.74, 0.085], LEG = 0.755, HANDS = 0.45;
function pushup(k, f) {
  const sy = lerp(0.49, 0.245, k), e = Math.asin((sy - FEET[1]) / (LEG + TORSO - 0.04)), spine = Math.PI / 2 - e;
  const hip = add(FEET, spine, LEG);
  return {hip, spine, head: lerp(0.55, 0.56, k), roll: lerp(-0.05, -0.12, k), yaw: 0.2, fA: [FEET[0] + 0.05, FEET[1]], fB: [FEET[0] - 0.03, FEET[1]], tA: -1.35, tB: -1.35,
    hA: [HANDS + 0.1, 0.035], hB: [HANDS - 0.06, 0.035], kA: 1, kB: 1, eA: -1, eB: -1, f};
}

const flat = {hip: [-0.02, 0.17], spine: 1.5, head: 1.25, roll: -0.3, yaw: 0.15, fA: [-0.73, 0.2], fB: [-0.77, 0.09], tA: -1.0, tB: -1.35,
  hA: [0.78, 0.04], hB: [0.2, 0.04], kA: 1, kB: 1, eA: 1, eB: -1, f: FACES.pain};
const trip = stand(-0.14, {hip: [-0.14, 0.8], spine: 0.3, head: 0.1, roll: -0.15, yaw: 0.2, fA: [-0.12, 0.06], fB: [-0.46, 0.17], tB: -0.7,
  hA: [0.28, 1.45], hB: [-0.52, 1.42], eA: -1, eB: 1, f: FACES.surprised});
const dive = {hip: [-0.1, 0.55], spine: 1.0, head: 0.75, roll: -0.25, yaw: 0.2, fA: [-0.62, 0.48], fB: [-0.72, 0.27], tA: -0.9, tB: -1.2,
  hA: [0.74, 0.62], hB: [0.5, 0.4], kA: 1, kB: 1, eA: 1, eB: 1, f: FACES.surprised};
const squat = stand(-0.2, {hip: [-0.34, 0.45], spine: 0.55, head: 0.25, yaw: 0.35, fA: [-0.12, 0.035], fB: [-0.42, 0.035], hA: [0.12, 0.42], hB: [-0.36, 0.3], f: FACES.tired});
const kneel = {...pushup(0, FACES.tired), hip: [-0.3, 0.34], spine: 1.17, head: 0.55, fA: [-0.55, 0.07], fB: [-0.66, 0.07], hA: [0.17, 0.035], hB: [0.01, 0.035]};
const proud = stand(-0.2, {yaw: 0.05, hA: [0.14, 0.9], hB: [-0.4, 0.88], eA: 1, eB: -1, f: FACES.proud});
const flex = stand(-0.2, {yaw: 0, roll: 0.1, hA: [0.2, 1.38], hB: [-0.44, 0.82], eA: -1, eB: -1, f: FACES.wink});

// keyframes: [time, pose, how to arrive]
const KEYS = [
  [WALK, walking(WALK)],
  [2.35, trip], [2.62, trip], [2.92, dive, 'in'], [3.14, flat, 'in'],
  [4.0, flat], [4.45, {...pushup(0.9, FACES.embarrassed), yaw: -0.1}], [5.0, {...pushup(0.9, FACES.embarrassed), yaw: -0.1}],
  [5.35, pushup(0.9, FACES.determined)], [5.85, pushup(0, FACES.determined)],
  // three push-ups
  [6.35, pushup(1, FACES.strain)], [6.85, pushup(0, FACES.determined)], [7.4, pushup(1, FACES.strain)], [7.95, pushup(0, FACES.strain)],
  [8.65, pushup(1, FACES.strain)], [9.5, pushup(0, FACES.tired)],
  [9.95, kneel], [10.45, squat], [10.95, stand(-0.2, {f: FACES.tired, hA: [0.12, 0.9], hB: [-0.5, 0.72]})],
  [11.45, proud], [12.1, proud], [12.5, flex], [13.0, flex],
];
export const DURATION = 13, FPS = 24;

export function pose(t) {
  if (t < WALK) return walking(t);
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [ta, a] = KEYS[i], [tb, b, how] = KEYS[i + 1], u = clamp((t - ta) / (tb - ta)), k = how === 'in' ? u * u : ease(u);
  const p = mix(a, b, k); p.f = mix(a.f, b.f, ease(u * 1.8));      // the face changes a little before the body
  for (const n of ['kA', 'kB', 'eA', 'eB']) p[n] = k < 0.5 ? a[n] : b[n];
  if (t > 3.14 && t < 3.6) { const q = (t - 3.14) / 0.46; p.hip = [p.hip[0], p.hip[1] + Math.abs(Math.sin(q * TAU)) * 0.05 * (1 - q)]; }   // bounce on landing
  if (t > 7.4 && t < 8.65) p.hip = [p.hip[0] + Math.sin(t * 55) * 0.004, p.hip[1]];                                           // arms trembling
  if (t > 12.5) p.hA = [p.hA[0], p.hA[1] + Math.sin(t * 9) * 0.015];
  return p;
}

/* ---------- drawing helpers ---------- */
const shape = (c, fill, path, lw = 0.018) => { c.beginPath(); path(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const stroke = (c, col, w, path) => { c.beginPath(); path(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function limb(c, a, m, b, w, edge) {
  const cx = 2 * m[0] - (a[0] + b[0]) / 2, cy = 2 * m[1] - (a[1] + b[1]) / 2;
  const q = (ox) => () => { c.moveTo(a[0] + ox, a[1]); c.quadraticCurveTo(cx * 0.8 + (a[0] + b[0]) * 0.1 + ox, cy * 0.8 + (a[1] + b[1]) * 0.1, b[0] + ox, b[1]); };
  stroke(c, INK, w, q(0)); stroke(c, edge, w * 0.2, q(-w * 0.2));
}
function shoe(c, p, tilt) {
  c.save(); c.translate(p[0], p[1] - 0.033); c.rotate(tilt);
  shape(c, '#3b1c16', () => { c.moveTo(-0.055, 0); c.quadraticCurveTo(-0.07, 0.085, 0.01, 0.075); c.quadraticCurveTo(0.05, 0.045, 0.1, 0.048); c.quadraticCurveTo(0.15, 0.03, 0.13, 0); c.closePath(); });
  stroke(c, 'rgba(255,200,150,.65)', 0.01, () => { c.moveTo(0.06, 0.033); c.quadraticCurveTo(0.1, 0.037, 0.12, 0.018); }); c.restore();
}
function hand(c, p, elbow) {
  const onFloor = p[1] < 0.075; c.save(); c.translate(p[0], p[1]);
  c.rotate(onFloor ? 0 : Math.atan2(p[1] - elbow[1], p[0] - elbow[0]));
  if (onFloor) c.translate(0.005, -0.008);
  shape(c, SKIN, () => { c.moveTo(-0.025, -0.032); c.bezierCurveTo(0.04, -0.055, 0.095, -0.03, 0.09, 0.004); c.bezierCurveTo(0.09, 0.045, 0.03, 0.052, -0.025, 0.032); c.closePath(); }, 0.014);
  shape(c, SKIN, () => c.ellipse(0.022, 0.042, 0.032, 0.017, 0.5, 0, TAU), 0.012);
  for (const f of [-0.014, 0.01]) stroke(c, INK, 0.007, () => { c.moveTo(0.052, f); c.lineTo(0.085, f); });
  c.restore();
}
function comb(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); stroke(c, INK, 0.036, () => { c.moveTo(-0.08, 0); c.lineTo(0.07, 0); }); stroke(c, '#2f6cf0', 0.02, () => { c.moveTo(-0.08, 0); c.lineTo(0.07, 0); }); for (let i = 0; i < 9; i++) stroke(c, '#2f6cf0', 0.007, () => { c.moveTo(-0.07 + i * 0.016, -0.008); c.lineTo(-0.07 + i * 0.016, -0.045); }); c.restore(); }
function scissors(c, x, y, ang, open) {
  c.save(); c.translate(x, y); c.rotate(ang);
  for (const s of [-1, 1]) { c.save(); c.rotate(s * open); shape(c, '#e8f0fa', () => { c.moveTo(0, -0.014); c.lineTo(0.17, 0.002); c.lineTo(0, 0.016); }, 0.009); stroke(c, '#8f9db4', 0.017, () => c.ellipse(-0.058, s * 0.028, 0.034, 0.026, 0, 0, TAU)); c.restore(); }
  c.restore();
}
// tools fly out of the hands at the trip and then stay on the floor
const THROW = 2.38;
function thrown(t, from, vx, vy, floor) {
  const g = 6, d = t - THROW, tl = (vy + Math.sqrt(vy * vy + 2 * g * (from[1] - floor))) / g, u = Math.min(d, tl);
  return {x: from[0] + vx * u, y: Math.max(floor, from[1] + vy * u - g * u * u / 2), a: d < tl ? d * 11 : 0.12};
}

/* ---------- head: hair on a sphere, face from controls ---------- */
const headC = document.createElement('canvas'); headC.width = headC.height = 340; const hx = headC.getContext('2d');
const HL = [[0, 0.62], [0.7, 0.6], [1.05, 0.42], [1.25, -0.04], [1.42, 0.17], [1.75, 0.16], [2.1, -0.28], [2.6, -0.5], [3.15, -0.56]];
const hairline = (a) => { let i = 0; while (i < HL.length - 2 && a > HL[i + 1][0]) i++; const [p, u] = HL[i], [q, v] = HL[i + 1]; return lerp(u, v, ease((a - p) / (q - p))); };
function paintHead(yaw) {
  const N = 340, img = hx.createImageData(N, N), d = img.data, sy = Math.sin(yaw), cy = Math.cos(yaw);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const px = (i + 0.5) / N * 2 - 1, py = 1 - (j + 0.5) / N * 2, r2 = px * px + py * py; if (r2 > 1) continue;
    const pz = Math.sqrt(1 - r2), x = px * cy - pz * sy, z = px * sy + pz * cy, sa = Math.atan2(x, z);
    const line = hairline(Math.abs(sa)) - 0.12 * Math.exp(-(((sa + 0.45) / 0.4) ** 2));
    let col;
    if (py > line) { const sheen = Math.max(0, 1 - Math.abs(py - 0.72 - 0.05 * Math.sin(sa * 9)) / 0.07); col = [58 + sheen * 80, 30 + sheen * 48, 24 + sheen * 30]; }
    else col = [252, 238, 224];
    const light = clamp(-px * 0.45 + py * 0.55 + pz * 0.7), sh = light < 0.36 ? 0.84 : light < 0.46 ? lerp(0.84, 1, (light - 0.36) * 10) : 1;
    const rim = Math.max(0, px * 0.9 - pz) * 0.9, k = (j * N + i) * 4;
    d[k] = col[0] * sh + rim * 40; d[k + 1] = col[1] * sh * (sh < 1 ? 0.95 : 1) + rim * 80; d[k + 2] = col[2] * sh + rim * 170;
    d[k + 3] = clamp((1 - Math.sqrt(r2)) * N / 2) * 255;
  }
  hx.putImageData(img, 0, 0);
}
function on(c, yaw, az, el, draw) {
  yaw -= 0.4 * Math.sin(yaw) * Math.max(0, Math.cos(yaw / 2));
  const a = az + yaw, w = Math.cos(a) * Math.cos(el); if (w <= 0.08) return;
  c.save(); c.translate(R * Math.sin(a) * Math.cos(el), R * Math.sin(el)); c.scale(Math.max(Math.cos(a), 0.2), 1); draw(c); c.restore();
}
export function drawHead(c, yaw, f, blink = 0) {
  const sy = Math.sin(yaw);
  const ear = () => (side) => { const a = side * 1.6 + yaw; if (Math.abs(Math.sin(a)) < 0.45) return; shape(c, '#f3dccd', () => c.ellipse(R * Math.sin(a), -0.03, 0.035, 0.052, 0, 0, TAU), 0.016); };
  for (const s of [-1, 1]) if (Math.cos(s * 1.6 + yaw) <= 0) ear()(s);
  paintHead(yaw); c.save(); c.scale(1, -1); c.drawImage(headC, -R, -R, 2 * R, 2 * R); c.restore();
  stroke(c, INK, 0.028, () => c.arc(0, 0, R, 0, TAU));
  for (const s of [-1, 1]) if (Math.cos(s * 1.6 + yaw) > 0) ear()(s);
  const lid = Math.max(f.lid, blink);
  for (const s of [-1, 1]) {
    if (f.blush > 0.02) on(c, yaw, s * 0.62, -0.22, () => { c.beginPath(); c.ellipse(0, 0, 0.05, 0.03, 0, 0, TAU); c.fillStyle = `rgba(240,80,90,${0.5 * f.blush})`; c.fill(); });
    on(c, yaw, s * 0.34, 0.07, () => {
      const winked = s > 0 && f.wink > 0.5;
      if (f.sq > 0.5) return stroke(c, INK, 0.02, () => { c.moveTo(s * 0.035, 0.03); c.lineTo(-s * 0.025, 0); c.lineTo(s * 0.035, -0.03); });
      if (f.hap > 0.5 || winked) return stroke(c, INK, 0.021, () => c.arc(0, -0.014, 0.034, 0.45, 2.69));
      if (lid > 0.85) return stroke(c, INK, 0.018, () => c.arc(0, 0.014, 0.034, 3.7, 5.72));
      const rx = 0.037 * f.es, ry = 0.044 * f.es;
      c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip();
      const px = f.px * rx * 0.45, py = f.py * ry * 0.4, pr = 0.022 * (f.es > 1.15 ? 0.75 : 1);
      shape(c, INK, () => c.arc(px, py, pr, 0, TAU), 0); shape(c, '#fff', () => c.arc(px + 0.007, py + 0.009, 0.007, 0, TAU), 0);
      if (lid > 0.03) { const ly = ry - lid * 2 * ry; c.fillStyle = '#efd6c8'; c.fillRect(-rx, ly, 2 * rx, ry * 2); stroke(c, INK, 0.014, () => { c.moveTo(-rx, ly); c.lineTo(rx, ly); }); }
      c.restore(); stroke(c, INK, 0.013, () => c.ellipse(0, 0, rx, ry, 0, 0, TAU));
    });
    on(c, yaw, s * 0.34, 0.39 + f.by * 0.11 + (s > 0 ? f.bs * 0.1 : 0), () => stroke(c, INK, 0.027, () => { const t = f.ba * 0.026; c.moveTo(-0.048, -s * t - s * 0.004); c.quadraticCurveTo(0, 0.022, 0.048, s * t + s * 0.004); }));
  }
  on(c, yaw, 0, -0.5, () => {
    const w = 0.055 * f.mw, cy = f.mc * 0.026, mid = -0.012 - f.mc * 0.022, open = f.mo * 0.085, wob = f.wav * 0.012;
    const top = () => { c.moveTo(-w, cy - 0.012); c.bezierCurveTo(-w * 0.4, mid - 0.012 + wob, w * 0.4, mid - 0.012 - wob, w, cy - 0.012); };
    if (f.mo < 0.08) return stroke(c, INK, 0.017, top);
    c.save(); const path = () => { top(); c.bezierCurveTo(w * 0.7, mid - open - 0.02, -w * 0.7, mid - open - 0.02, -w, cy - 0.012); };
    c.beginPath(); path(); c.fillStyle = '#6e1826'; c.fill(); c.clip();
    shape(c, '#e4606c', () => c.ellipse(0, mid - open, w * 0.6, open * 0.45, 0, 0, TAU), 0); c.restore();
    c.beginPath(); path(); c.lineWidth = 0.015; c.strokeStyle = INK; c.stroke();
  });
  on(c, yaw, 0, -0.25, () => shape(c, '#3a1d18', () => { const l = f.mc * 0.012; c.moveTo(0, 0.02); c.bezierCurveTo(-0.05, 0.05, -0.08, -0.03, -0.135, 0.015 + l); c.bezierCurveTo(-0.11, -0.065 + l, -0.03, -0.05, 0, -0.016); c.bezierCurveTo(0.03, -0.05, 0.11, -0.065 + l, 0.135, 0.015 + l); c.bezierCurveTo(0.08, -0.03, 0.05, 0.05, 0, 0.02); }, 0.01));
  on(c, yaw, 0, -0.09, () => stroke(c, INK, 0.014, () => { c.moveTo(0.004 * sy, 0.018); c.quadraticCurveTo(0.03 * Math.sign(sy || 1), -0.012, 0, -0.016); }));
  if (f.sweat > 0.05) for (const [x, y, s] of [[-0.2, 0.12, 1], [0.23, 0.05, 0.75]]) { const k = s * f.sweat; shape(c, '#9fdcff', () => { c.moveTo(x, y + 0.06 * k); c.bezierCurveTo(x + 0.045 * k, y, x + 0.035 * k, y - 0.035 * k, x, y - 0.035 * k); c.bezierCurveTo(x - 0.035 * k, y - 0.035 * k, x - 0.045 * k, y, x, y + 0.06 * k); }, 0.009); }
}

/* ---------- body drawn from the joints ---------- */
export function drawPose(c, p, t = 0, tools = true) {
  const lie = clamp(Math.abs(Math.sin(p.spine))), hip = p.hip, s = p.spine;
  const up = [Math.sin(s), Math.cos(s)], neck = add(hip, s, TORSO + 0.03);
  const sh = (i) => { const b = add(hip, s, TORSO - 0.04); return [b[0] + (i ? -1 : 1) * 0.13 * (1 - lie), b[1] + (i ? -0.02 : 0.02) * lie]; };
  const hj = (i) => [hip[0] + (i ? -0.07 : 0.07) * (1 - lie * 0.8), hip[1]];
  const leg = (i) => { const a = hj(i), r = solve(a, i ? p.fB : p.fA, THIGH, SHIN, i ? p.kB : p.kA); limb(c, a, r.mid, r.end, 0.064, i ? '#7468a8' : '#3d3260'); shoe(c, r.end, i ? p.tB : p.tA); };
  const arm = (i) => { const a = sh(i), r = solve(a, i ? p.hB : p.hA, UPPER, FORE, i ? p.eB : p.eA); limb(c, a, r.mid, r.end, 0.047, i ? '#7468a8' : '#3d3260'); hand(c, r.end, r.mid); return r; };
  const inHand = tools && t < THROW;

  const far = arm(0); if (inHand) scissors(c, far.end[0] + 0.07, far.end[1] + 0.025, 0.75, 0.1 + 0.2 * Math.abs(Math.sin(t * 7)));
  leg(0); leg(1);

  // torso in its own frame: x across the chest, y along the spine
  c.save(); c.translate(hip[0], hip[1]); c.rotate(-s); c.scale(1 - 0.2 * lie, 1);
  const body = () => { c.moveTo(-0.13, 0.5); c.bezierCurveTo(-0.23, 0.47, -0.24, 0.18, -0.2, -0.03); c.quadraticCurveTo(0, -0.1, 0.2, -0.03); c.bezierCurveTo(0.25, 0.18, 0.23, 0.47, 0.13, 0.5); c.quadraticCurveTo(0, 0.55, -0.13, 0.5); };
  shape(c, '#f7ead2', body, 0); c.save(); c.beginPath(); body(); c.clip();
  for (const k of [-1, 1]) { shape(c, C.vest, () => { c.moveTo(k * 0.12, 0.56); c.lineTo(k * 0.02, 0.24); c.lineTo(k * 0.012, -0.12); c.lineTo(k * 0.3, -0.12); c.lineTo(k * 0.3, 0.56); }, 0.012);
    shape(c, '#0b5a4a', () => { c.moveTo(k * 0.12, 0.55); c.lineTo(k * 0.024, 0.25); c.lineTo(k * 0.1, 0.34); c.lineTo(k * 0.085, 0.38); c.lineTo(k * 0.15, 0.42); }, 0.01);
    for (let i = 0; i < 5; i++) stroke(c, 'rgba(255,224,150,.22)', 0.006, () => { c.moveTo(k * (0.05 + i * 0.035), 0.2); c.quadraticCurveTo(k * (0.06 + i * 0.042), 0.06, k * (0.05 + i * 0.038), -0.1); }); }
  for (const h of [0.2, 0.12]) shape(c, C.gold, () => c.arc(0.045, h, 0.013, 0, TAU), 0.007);
  stroke(c, C.gold, 0.012, () => { c.moveTo(0.05, 0.16); c.quadraticCurveTo(0.11, 0.08, 0.16, 0.17); });
  const g = c.createLinearGradient(-0.23, 0, 0.23, 0); g.addColorStop(0, 'rgba(255,190,90,.30)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.62, 'rgba(40,20,90,0)'); g.addColorStop(0.66, 'rgba(40,20,90,.30)'); g.addColorStop(0.93, 'rgba(40,20,90,.38)'); g.addColorStop(1, 'rgba(120,180,255,.75)'); c.fillStyle = g; c.fillRect(-0.3, -0.2, 0.6, 0.8);
  c.restore(); shape(c, null, body, 0.026);
  for (const k of [-1, 1]) shape(c, '#fff6e4', () => { c.moveTo(0, 0.47); c.lineTo(k * 0.11, 0.54); c.lineTo(k * 0.085, 0.44); c.closePath(); }, 0.012);
  for (const k of [-1, 1]) shape(c, C.red, () => { c.moveTo(0, 0.44); c.quadraticCurveTo(k * 0.05, 0.5, k * 0.095, 0.485); c.lineTo(k * 0.09, 0.395); c.quadraticCurveTo(k * 0.05, 0.4, 0, 0.44); }, 0.012);
  shape(c, '#8e0d18', () => c.arc(0, 0.44, 0.022, 0, TAU), 0.01);
  c.restore();

  // apron: tied at the waist, hangs partly along the legs and partly with gravity, never through the floor
  const side = [Math.cos(s), -Math.sin(s)], wd = 0.195 * (1 - 0.35 * lie);
  const W = (k) => [hip[0] + up[0] * 0.05 + side[0] * wd * k, hip[1] + up[1] * 0.05 + side[1] * wd * k];
  let dx = -up[0] * 0.75, dy = -up[1] * 0.75 - 0.25; const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
  const E = (k, len) => { const w = W(k * 1.12); return [w[0] + dx * len, Math.max(0.012, w[1] + dy * len)]; };
  const [a, b, c2, d2, m] = [W(-1), W(1), E(1, 0.28), E(-1, 0.28), E(0, 0.315)];
  const apron = () => { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(c2[0], c2[1]); c.quadraticCurveTo(m[0], m[1], d2[0], d2[1]); c.closePath(); };
  const ag = c.createLinearGradient(a[0], a[1], b[0], b[1]); ag.addColorStop(0, '#b8602e'); ag.addColorStop(0.5, '#8d4223'); ag.addColorStop(0.68, '#682c1a'); ag.addColorStop(1, '#5a2a30'); shape(c, ag, apron, 0.022);
  stroke(c, INK, 0.044, () => { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); stroke(c, '#d8872f', 0.024, () => { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); });
  if (lie < 0.7) { c.save(); c.translate(hip[0], hip[1]); c.rotate(-s);
    for (const [px, col] of [[0.005, '#e8f0fa'], [0.045, '#2b2b3c'], [0.085, '#f2a516']]) { stroke(c, INK, 0.028, () => { c.moveTo(px, -0.08); c.lineTo(px + 0.01, -0.01); }); stroke(c, col, 0.014, () => { c.moveTo(px, -0.08); c.lineTo(px + 0.01, -0.01); }); }
    shape(c, '#5d2616', () => c.roundRect(-0.035, -0.165, 0.17, 0.1, 0.02), 0.012); c.restore(); }

  const near = () => { const r = arm(1); if (inHand) comb(c, r.end[0] - 0.01, r.end[1] - 0.075, 0.5); };
  if (lie < 0.5) near();
  // head sits on the end of the neck and never goes through the floor
  const hc = add(neck, p.head, R - 0.07); hc[1] = Math.max(R + 0.012, hc[1]);
  const blink = [1.3, 4.7, 9.7, 11.9].some((b0) => t > b0 && t < b0 + 0.1) ? 1 : 0;
  c.save(); c.translate(hc[0], hc[1]); c.rotate(-p.roll); drawHead(c, p.yaw, p.f, blink); c.restore();
  if (lie >= 0.5) near();
  return hc;
}

export function drawBarber(c, t) {
  if (t >= THROW) {      // tools on their own paths
    const a = thrown(t, [0.2, 1.4], 0.75, 1.6, 0.03), b = thrown(t, [-0.5, 1.35], -0.5, 1.9, 0.05);
    scissors(c, Math.min(a.x, 0.9), a.y, a.a, 0.3); comb(c, Math.max(b.x, -0.92), b.y, b.a);
  }
  const p = pose(t), hc = drawPose(c, p, t);
  // impact puffs, dizzy stars and surprise marks, all from the clock
  const hit = t - 3.12;
  if (hit > 0 && hit < 0.55) for (let i = 0; i < 9; i++) { const k = hit / 0.55, x = -0.45 + i * 0.14, r = (0.03 + (i % 3) * 0.015) * (1 + k * 1.6) * (1 - k * 0.5); c.globalAlpha = (1 - k) * 0.85; shape(c, '#efe2cf', () => c.arc(x + (i - 4) * k * 0.06, 0.04 + r + k * 0.1 * ((i % 2) + 0.4), r, 0, TAU), 0.008); c.globalAlpha = 1; }
  if (t > 3.2 && t < 4.1) for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4, x = hc[0] + Math.cos(a) * 0.27, y = hc[1] + 0.3 + Math.sin(a) * 0.07;
    shape(c, '#ffd23c', () => { for (let j = 0; j < 10; j++) { const an = j * Math.PI / 5 + t * 3, r = j % 2 ? 0.02 : 0.048; c[j ? 'lineTo' : 'moveTo'](x + Math.cos(an) * r, y + Math.sin(an) * r); } c.closePath(); }, 0.01); }
  if (t > 2.1 && t < 2.65) for (const a of [-0.55, 0, 0.55]) { const q = add(hc, a, 0.32), r = add(hc, a, 0.43); stroke(c, INK, 0.04, () => { c.moveTo(...q); c.lineTo(...r); }); stroke(c, '#ffd23c', 0.018, () => { c.moveTo(...q); c.lineTo(...r); }); }
}
