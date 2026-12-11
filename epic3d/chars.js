// Sketch-style epic characters (Rama, Arjuna, Krishna), drawn by code onto the cards that stand in the 3D world.
// Side view facing right, hip at (0,0), y down, about 290 units = 1 m. Our own designs.
const PEN = '#2b241f', TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => (u = clamp(u), u * u * (3 - 2 * u));
let c; export const use = (ctx) => { c = ctx; };
let seed = 7; export const reseed = (n) => { seed = n; }; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const rr = (a, b) => a + (b - a) * rnd();
let J = 1; export const setJ = (v) => { J = v; };   // jitter scale (smaller for small things)
function trace(pts, closed, j = 0) {
  j *= J; const p = pts.map(([x, y]) => [x + rr(-j, j), y + rr(-j, j)]); const n = p.length;
  c.beginPath(); c.moveTo(p[0][0], p[0][1]); const N = closed ? n : n - 1;
  for (let i = 0; i < N; i++) { const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n]; const a = closed || i > 0 ? p0 : p1, d = closed || i < n - 2 ? p3 : p2;
    c.bezierCurveTo(p1[0] + (p2[0] - a[0]) / 6, p1[1] + (p2[1] - a[1]) / 6, p2[0] - (d[0] - p1[0]) / 6, p2[1] - (d[1] - p1[1]) / 6, p2[0], p2[1]); }
  if (closed) c.closePath();
}
function wash(pts, col, a = 0.9) { c.save(); for (let k = 0; k < 2; k++) { c.save(); c.translate(rr(-2, 2) * J, rr(-2, 2) * J); trace(pts, true, 3); c.globalAlpha = a * 0.55; c.fillStyle = col; c.fill(); c.restore(); } c.restore(); }
function ink(pts, closed = true, w = 2.4, a = 1) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = PEN;
  c.globalAlpha = 0.85 * a; c.lineWidth = w; trace(pts, closed, 1.2); c.stroke(); c.globalAlpha = 0.3 * a; c.lineWidth = w * 0.6; trace(pts, closed, 2.8); c.stroke(); c.restore(); }
function hatch(pts, ang = 0.9, gap = 7, a = 0.28) { c.save(); trace(pts, true); c.clip(); c.strokeStyle = PEN; c.globalAlpha = a; c.lineWidth = 1.2; const b = bounds(pts);
  for (let x = b[0] - (b[3] - b[1]); x < b[2]; x += gap) { c.beginPath(); c.moveTo(x, b[1]); c.lineTo(x + (b[3] - b[1]) * Math.tan(ang), b[3]); c.stroke(); } c.restore(); }
const bounds = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
const fig = (pts, col, sh, w = 2.2) => { wash(pts, col); if (sh) hatch(pts, sh === true ? 0.9 : sh); ink(pts, true, w); };
const ell = (cx, cy, rx, ry, n = 16) => [...Array(n)].map((_, i) => [cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const dir = (ang) => [Math.sin(ang), Math.cos(ang)];   // angle from straight down, + = forward
// a tapered limb from A to B
function limb(A, B, wa, wb, col, sh = false, w = 2.2) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
  const pts = [[A[0] + nx * wa, A[1] + ny * wa], [B[0] + nx * wb, B[1] + ny * wb], [B[0] + ux * wb * 0.9, B[1] + uy * wb * 0.9], [B[0] - nx * wb, B[1] - ny * wb], [A[0] - nx * wa, A[1] - ny * wa], [A[0] - ux * wa * 0.8, A[1] - uy * wa * 0.8]];
  fig(pts, col, sh, w); return pts;
}
// two-bone IK: elbow/knee from start A to target T, bend side s (+1/-1)
function ik(A, T, L1, L2, s) { let dx = T[0] - A[0], dy = T[1] - A[1], d = Math.hypot(dx, dy); const dd = Math.min(d, L1 + L2 - 0.5); const a = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1)); const base = Math.atan2(dy, dx) + s * a; return [[A[0] + Math.cos(base) * L1, A[1] + Math.sin(base) * L1], d > L1 + L2 ? [A[0] + dx / d * (L1 + L2), A[1] + dy / d * (L1 + L2)] : T]; }
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(clamp(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

/* ======================= a hero, side view, facing right; local units, hip at (0,0) ======================= */
// o: {skin, dhoti, sash, armor, crown:'rama'|'arjuna'|'krishna', namam, stache, garland, lean, legs:{nT,nS,fT,fS} angles, hands:{n:[x,y], f:[x,y]} relative to shoulder,
//     sit, bow:{grip:[x,y] rel shoulder, draw 0..1, tipDown}, arrowOn, headTilt}
export function hero(o, t) {
  const S = o.skin, SF = shade(S, 0.78), lean = o.lean ?? 0.04;
  const up = [Math.sin(lean), -Math.cos(lean)], fw = [Math.cos(lean), Math.sin(lean)];
  const T = (r, u) => [fw[0] * r + up[0] * u, fw[1] * r + up[1] * u];
  const sh = T(-2, 142), neck = T(4, 152), headC = add(T(8, 200), [0, 0]);
  const L = o.legs ?? {nT: 0, nS: 0, fT: 0, fS: 0};
  const legPts = (th, sn) => { const knee = add([0, 0], dir(th), 118), ank = add(knee, dir(sn), 112); return [knee, ank]; };
  const [nK, nA] = legPts(L.nT, L.nS), [fK, fA] = legPts(L.fT, L.fS);
  const handN = add(sh, o.hands?.n ?? [10, 170]), handF = add(sh, o.hands?.f ?? [10, 170]);
  const [eN, hN] = ik(sh, handN, 92, 88, o.bendN ?? -1), [eF, hF] = ik(sh, handF, 92, 88, o.bendF ?? -1);
  const foot = (A, col) => fig([[A[0] - 12, A[1] - 8], [A[0] + 10, A[1] - 10], [A[0] + 40, A[1] + 6], [A[0] + 42, A[1] + 14], [A[0] - 12, A[1] + 14]], col, false, 2);
  // hair behind
  fig([add(headC, [-30, -32]), add(headC, [-52, 10]), add(headC, [-48, 92]), add(headC, [-22, 74]), add(headC, [-8, 30])], '#1e1a1e', false, 2);
  // far arm, far leg (darker)
  if (o.bow && o.bowBehind) bow(o, handF, handN, t);
  limb(sh, eF, 15, 12, SF, true); limb(eF, hF, 12, 9, SF, true); fig(ell(hF[0], hF[1], 12, 13, 10), SF, false, 1.8);
  if (!o.sit) { limb([0, 0], fK, 22, 15, SF, true); limb(fK, fA, 15, 10, SF, true); foot(fA, SF); }
  // dhoti: hull of waist and knees
  const dp = [[-30, -24], [30, -24], [-34, 12], [34, 12], add(nK, [20, 16]), add(nK, [-20, 16]), add(fK, [20, 16]), add(fK, [-20, 16]), add(nK, [6, 26]), add(fK, [6, 26])];
  if (!o.sit) { limb([0, 0], nK, 22, 15, S); }
  const hull = convex(dp); fig(hull, o.dhoti, false, 2.2);
  for (const k of [nK, fK]) ink([[0, 0], [k[0] * 0.6 + 4, k[1] * 0.6], [k[0] + 4, k[1] + 18]], false, 1.1, 0.8);
  if (!o.sit) { limb(nK, nA, 15, 10, S); foot(nA, S); }
  else { limb(nK, nA, 15, 10, S); foot(nA, S); }
  // torso
  const tor = [T(-26, -4), T(26, -4), T(28, 50), T(36, 108), T(24, 145), T(10, 156), T(-12, 156), T(-28, 140), T(-31, 70)];
  fig(tor, S, false, 2.4); hatch([T(-26, -4), T(-8, -4), T(-10, 150), T(-28, 140), T(-31, 70)], 0.9, 7, 0.22);
  if (o.armor) { fig([T(-28, 44), T(30, 44), T(37, 108), T(24, 142), T(-27, 138), T(-31, 70)], o.armor, false, 2.2); for (let i = 0; i < 4; i++) ink([T(-28, 56 + i * 22), T(32, 58 + i * 22)], false, 1.1); }
  if (o.garland) for (let i = 0; i < 7; i++) { const p = T(30 - i * 1.5, 140 - i * 14); c.save(); c.fillStyle = i % 2 ? '#e86a3a' : '#f4f0e0'; c.beginPath(); c.arc(p[0], p[1], 6, 0, TAU); c.fill(); c.restore(); }
  c.save(); trace([T(-20, 150), T(6, 100), T(30, 46)], false); c.strokeStyle = o.sash; c.lineWidth = 9; c.globalAlpha = 0.9; c.stroke(); c.restore();
  fig([T(-30, 4), T(30, 4), T(31, -14), T(-31, -14)], o.sash, false, 1.8);
  // sash tail flowing back
  const fl = Math.sin(t * 7) * 6; fig([T(-26, -6), T(-34, -10), T(-62, -60 + fl), T(-50, -70 + fl), T(-24, -18)], o.sash, false, 1.6);
  // neck and head
  limb(neck, add(headC, [-2, 28]), 15, 14, S);
  head(o, headC, t);
  // near arm on top
  if (o.bow && !o.bowBehind) bow(o, handF, handN, t);
  limb(sh, eN, 15, 12, S); limb(eN, hN, 12, 9, S); fig(ell(hN[0], hN[1], 12, 13, 10), S, false, 1.8);
  fig([add(eN, [-9, -6]), add(eN, [9, -6]), add(eN, [9, 6]), add(eN, [-9, 6])].map((p) => p), '#e0b040', false, 1.2);
  return {hN, hF, sh, headC};
}
function convex(P) { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of p.reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); } return lo.slice(0, -1).concat(hi.slice(0, -1)); }
export function head(o, C, t) {
  const S = o.skin, P = (x, y) => [C[0] + x, C[1] + y];
  fig([P(-36, -4), P(-24, -38), P(8, -44), P(32, -24), P(37, -8), P(47, 8), P(39, 14), P(41, 21), P(35, 33), P(10, 42), P(-18, 32)], S, false, 2.4);
  fig(ell(C[0] - 6, C[1] + 2, 8, 12, 10), S, false, 1.6); c.save(); c.fillStyle = '#e0b040'; c.beginPath(); c.arc(C[0] - 6, C[1] + 18, 4.5, 0, TAU); c.fill(); c.restore();
  // eye, brow, mouth
  const blink = (t % 3.7) < 0.12;
  if (blink) ink([P(17, -4), P(29, -4)], false, 1.8); else { c.save(); c.fillStyle = '#fbf6ec'; trace([P(16, -4), P(23, -9), P(31, -4), P(23, 0)], true); c.fill(); c.restore(); ink([P(16, -4), P(23, -9), P(31, -4)], false, 1.6); c.save(); c.fillStyle = '#1e1a1e'; c.beginPath(); c.arc(C[0] + 26, C[1] - 4.5, 3, 0, TAU); c.fill(); c.restore(); }
  ink([P(14, -15), P(24, -18), P(33, -14)], false, 2);
  ink([P(32, 25), P(38, 24)], false, 1.6);
  if (o.stache) ink([P(30, 17), P(38, 16), P(42, 19)], false, 2.2);
  if (o.namam) { c.save(); c.fillStyle = '#fbf6ec'; c.fillRect(C[0] + 30, C[1] - 34, 3, 20); c.fillStyle = '#d8241c'; c.fillRect(C[0] + 33, C[1] - 34, 2.5, 22); c.restore(); }
  else { c.save(); c.fillStyle = '#d8241c'; c.beginPath(); c.ellipse(C[0] + 33, C[1] - 22, 2.2, 4, 0, 0, TAU); c.fill(); c.restore(); }
  // crown (side view): band, tiers, finial
  const col = o.crown === 'arjuna' ? '#d8a83a' : '#e8b83a', h = o.crown === 'rama' ? 26 : o.crown === 'arjuna' ? 18 : 20;
  fig([P(-34, -30), P(34, -36), P(35, -24), P(-34, -18)], col, false, 1.8);
  for (let i = 0; i < 3; i++) { const y0 = -34 - i * h, w0 = 32 - i * 8; fig([P(-w0, y0 + 4), P(w0, y0), P(w0 - 6, y0 - h), P(-w0 + 6, y0 - h + 3)], col, i === 0, 1.8); c.save(); c.fillStyle = ['#c8241c', '#2a8a4a', '#2a5ac8'][i]; c.beginPath(); c.arc(C[0] + 2, C[1] + y0 - h / 2, 4 - i * 0.6, 0, TAU); c.fill(); c.restore(); }
  fig([P(-5, -34 - 3 * h), P(5, -34 - 3 * h), P(1, -34 - 3 * h - 22)], col, false, 1.6);
  if (o.crown === 'krishna') { const f = [C[0] - 26, C[1] - 70]; c.save(); c.translate(f[0], f[1]); c.rotate(-0.5 + Math.sin(t * 4) * 0.05); fig([[0, 0], [-10, -40], [0, -62], [10, -40]], '#2a8a6a', false, 1.4); fig(ell(0, -44, 6, 9, 10), '#2a4ab8', false, 1.2); c.save(); c.fillStyle = '#e8c040'; c.beginPath(); c.arc(0, -44, 3, 0, TAU); c.fill(); c.restore(); c.restore(); }
}
// the bow: grip in the front hand, string to the drawing hand; o.bow.draw 0..1; o.bow.vib (string shake after release)
export function bow(o, grip, pull, t) {
  const B = o.bow, k = B.draw, Lb = B.len ?? 170, top = add(grip, [-k * 40, -Lb]), bot = add(grip, [-k * 40, Lb]);
  c.save(); c.lineCap = 'round';
  c.beginPath(); c.moveTo(top[0], top[1]); c.quadraticCurveTo(grip[0] + 34, grip[1] - Lb * 0.55, grip[0] + 4, grip[1]); c.quadraticCurveTo(grip[0] + 34, grip[1] + Lb * 0.55, bot[0], bot[1]); c.strokeStyle = B.col; c.lineWidth = 9; c.stroke();
  c.restore();
  ink([top, [grip[0] + 30, grip[1] - Lb * 0.5], [grip[0] + 4, grip[1]], [grip[0] + 30, grip[1] + Lb * 0.5], bot], false, 1.6);
  const sp = k > 0.02 ? pull : [top[0] + Math.sin(t * 90) * (B.vib ?? 0) * 6, grip[1]];
  c.save(); c.strokeStyle = '#efe6d0'; c.lineWidth = 2.2; c.globalAlpha = 0.95; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(sp[0], sp[1]); c.lineTo(bot[0], bot[1]); c.stroke(); c.restore();
  ink([top, sp, bot], false, 0.9, 0.6);
  if (B.arrow) arrow(add(sp, [0, 0]), add(grip, [70, 0]));
}
export function arrow(A, B) { ink([A, B], false, 2.4); const d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
  fig([add(B, u, 14), add(B, n, 5), add(B, n, -5)], '#9a9aa8', false, 1.4);
  for (const s of [1, -1]) fig([add(A, u, 4), add(add(A, u, 22), n, s * 7), add(add(A, u, 30), n, s * 1)], '#c8342c', false, 1.2); }


export const RAMA = {skin: '#5a86c8', dhoti: '#f0c030', sash: '#e8742c', crown: 'rama', namam: true, garland: true};
export const ARJ = {skin: '#e0a878', dhoti: '#f4efe2', sash: '#a8201c', crown: 'arjuna', stache: true, armor: '#b8863a'};
export const KRI = {skin: '#3a6ab8', dhoti: '#f4c020', sash: '#2a8a6a', crown: 'krishna', namam: true};
export const walkLegs = (p, amt = 1) => { const s = Math.sin(p), k = Math.max(0, Math.sin(p + 1.2)), k2 = Math.max(0, Math.sin(p + 1.2 + Math.PI));
  return {nT: 0.42 * s * amt, nS: (0.42 * s - 0.75 * k) * amt, fT: -0.42 * s * amt, fS: (-0.42 * s - 0.75 * k2) * amt}; };
export function legsDrop(L) { const a = 118 * Math.cos(L.nT) + 112 * Math.cos(L.nS), b = 118 * Math.cos(L.fT) + 112 * Math.cos(L.fS); return Math.max(a, b) + 14; }
