// Motion test in the sketch style: Rama walks and shoots; Arjuna's chariot with four horses, Krishna driving.
// Everything is drawn by code (our own designs). frame(t) draws one frame; lines "boil" at 12 per second like hand drawing.
const W = 1080, H = 1920, FPS = 24, DUR = 16;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
const c = cv.getContext('2d');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const rr = (a, b) => a + (b - a) * rnd();
const PEN = '#2b241f', TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => (u = clamp(u), u * u * (3 - 2 * u)), span = (t, a, b) => ease((t - a) / (b - a));
let J = 1;   // jitter scale (smaller for small things)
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
function hero(o, t) {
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
function head(o, C, t) {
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
function bow(o, grip, pull, t) {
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
function arrow(A, B) { ink([A, B], false, 2.4); const d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
  fig([add(B, u, 14), add(B, n, 5), add(B, n, -5)], '#9a9aa8', false, 1.4);
  for (const s of [1, -1]) fig([add(A, u, 4), add(add(A, u, 22), n, s * 7), add(add(A, u, 30), n, s * 1)], '#c8342c', false, 1.2); }

/* ======================= horse, side view, facing right; origin at body centre ======================= */
function horse(t, ph, col = '#f4f0e8', dark = 1) {
  const C = shade(col, dark), CF = shade(col, dark * 0.82), lead = (p) => ph + p;
  const bob = Math.sin(TAU * ph * 2) * 6, pitch = Math.sin(TAU * ph) * 0.04;
  c.save(); c.translate(0, bob); c.rotate(pitch);
  const leg = (hip, off, front, far) => { const a = TAU * lead(off), up = 0.55 * Math.sin(a), lift = Math.max(0, Math.sin(a + 1.3));
    const lo = front ? up - 1.3 * lift : up + 0.9 * lift; const K = add(hip, dir(up), 70), F = add(K, dir(lo), 78);
    const cl = far ? CF : C; limb(hip, K, 22, 11, cl, far); limb(K, F, 10, 7, cl, far); fig([add(F, [-8, -2]), add(F, [9, -3]), add(F, [10, 10]), add(F, [-9, 10])], '#3a3030', false, 1.4); };
  leg([-100, 4], 0.0, false, true); leg([95, 14], 0.45, true, true);
  // tail
  const tw = Math.sin(TAU * ph * 2) * 10; fig([[-128, -34], [-160, -30 + tw * 0.3], [-205, 10 + tw], [-196, 22 + tw], [-150, -6], [-128, -18]], shade('#d8d0c0', dark), false, 1.6);
  for (let i = 0; i < 4; i++) ink([[-135, -28 + i * 3], [-170, -20 + i * 6 + tw * 0.5], [-198, 8 + i * 4 + tw]], false, 1, 0.6);
  // body
  const body = [[122, -12], [112, 30], [40, 50], [-60, 46], [-112, 30], [-138, -8], [-112, -46], [-20, -50], [70, -60], [126, -32]];
  fig(body, C, false, 2.4); hatch([[112, 30], [40, 50], [-60, 46], [-112, 30], [-100, 18], [40, 34]], 0.8, 7, 0.25);
  // neck and head
  const hb = Math.sin(TAU * ph + 0.6) * 6;
  fig([[70, -58], [104, -128 + hb], [132, -150 + hb], [150, -128 + hb], [130, -40], [126, -30]], C, false, 2.4);
  fig([[118, -152 + hb], [150, -154 + hb], [196, -112 + hb], [214, -92 + hb], [208, -80 + hb], [194, -76 + hb], [150, -100 + hb], [130, -120 + hb]], C, false, 2.4);
  fig([[122, -150 + hb], [118, -176 + hb], [132, -154 + hb]], C, false, 1.6);
  c.save(); c.fillStyle = '#1e1a1e'; c.beginPath(); c.arc(152, -130 + hb, 3.5, 0, TAU); c.fill(); c.restore(); ink([[200, -90 + hb], [204, -86 + hb]], false, 2);
  // mane flowing back
  for (let i = 0; i < 7; i++) { const b = [lerp(76, 124, i / 6), lerp(-60, -148, i / 6) + hb * i / 6], w = Math.sin(t * 14 + i) * 5; c.save(); c.strokeStyle = shade('#c8c0b0', dark); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo(b[0] - 14, b[1] - 6 + w, b[0] - 26, b[1] + 6 + w); c.stroke(); c.restore(); ink([b, [b[0] - 26, b[1] + 6 + w]], false, 1, 0.6); }
  // harness
  c.save(); c.strokeStyle = '#a8201c'; c.lineWidth = 6; c.beginPath(); c.moveTo(128, -40); c.quadraticCurveTo(110, -10, 116, 18); c.stroke(); c.beginPath(); c.moveTo(150, -100 + hb); c.lineTo(200, -84 + hb); c.stroke(); c.restore();
  for (let i = 0; i < 4; i++) { c.save(); c.fillStyle = '#e0b040'; c.beginPath(); c.arc(126 - i * 3, -36 + i * 16, 3.5, 0, TAU); c.fill(); c.restore(); }
  leg([-100, 4], 0.12, false, false); leg([95, 14], 0.57, true, false);
  c.restore();
  return [204, -86 + hb + bob];   // mouth (for the reins)
}

/* ======================= chariot, side view; origin at the wheel centre ======================= */
function chariot(t, dist, flagT) {
  // flag pole and flag
  ink([[-88, -24], [-88, -460]], false, 3); c.save(); c.strokeStyle = '#8a5a34'; c.lineWidth = 6; c.beginPath(); c.moveTo(-88, -24); c.lineTo(-88, -460); c.stroke(); c.restore();
  const fp = []; for (let i = 0; i <= 8; i++) { const x = -88 - i * 16, w = Math.sin(flagT * 9 - i * 0.8) * (4 + i * 2); fp.push([x, -455 + w + i * 3]); }
  const fb = []; for (let i = 8; i >= 0; i--) { const x = -88 - i * 16, w = Math.sin(flagT * 9 - i * 0.8) * (4 + i * 2); fb.push([x, -395 + w - i * 3]); }
  fig(fp.concat(fb), '#f08a24', false, 2);
  const mc = [-150, -425 + Math.sin(flagT * 9 - 3.5) * 10]; fig(ell(mc[0], mc[1], 13, 13, 10), '#f4e0b0', false, 1.4);   // a small round emblem on the flag
  // car body
  fig([[-100, -22], [92, -22], [104, -70], [98, -120], [72, -150], [60, -120], [70, -80], [-96, -80]], '#a83a2a', false, 2.4);
  hatch([[-100, -22], [92, -22], [96, -60], [-98, -60]], 0.8, 8, 0.2);
  for (let i = 0; i < 6; i++) { c.save(); c.fillStyle = '#e8b83a'; c.beginPath(); c.arc(-80 + i * 30, -50, 7, 0, TAU); c.fill(); c.restore(); ink(ell(-80 + i * 30, -50, 7, 7, 8), true, 1); }
  fig([[-104, -26], [98, -26], [98, -16], [-104, -16]], '#e8b83a', false, 1.8);
  fig([[-100, -86], [-92, -86], [-92, -24], [-100, -24]], '#e8b83a', false, 1.4);
  // pole to the horses
  c.save(); c.strokeStyle = '#7a4a24'; c.lineWidth = 9; c.beginPath(); c.moveTo(90, -40); c.lineTo(360, -150); c.stroke(); c.restore(); ink([[90, -44], [360, -154]], false, 1.4); ink([[90, -36], [360, -146]], false, 1.4);
  // wheel
  const a = dist / 90; fig(ell(0, 0, 92, 92, 28), '#c8a060', false, 2.4);
  c.save(); trace(ell(0, 0, 76, 76, 28), true, 1); c.fillStyle = '#f2ead8'; c.globalAlpha = 0.55; c.fill(); c.restore(); ink(ell(0, 0, 76, 76, 28), true, 1.8);
  for (let i = 0; i < 12; i++) { const s = a + i / 12 * TAU; c.save(); c.strokeStyle = '#8a5a34'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(s) * 76, Math.sin(s) * 76); c.stroke(); c.restore(); ink([[0, 0], [Math.cos(s) * 76, Math.sin(s) * 76]], false, 1, 0.7); }
  fig(ell(0, 0, 16, 16, 10), '#e8b83a', false, 1.8);
}

/* ======================= backgrounds ======================= */
let PAPER;
function makePaper() { const p = document.createElement('canvas'); p.width = W; p.height = H; const g = p.getContext('2d'); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,100,70' : '255,255,255'},${0.02 + Math.random() * 0.06})`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  const r = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1250); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(90,60,20,.25)'); g.fillStyle = r; g.fillRect(0, 0, W, H); return p; }
const GROUND = 1380;
function tree(x, y, s, col = '#5a8a3a', t = 0) { c.save(); c.translate(x, y); c.scale(s, s); fig([[-14, 0], [14, 0], [10, -160], [-10, -160]], '#7a5034', true, 2);
  for (const [dx, dy, r] of [[0, -230, 80], [-60, -190, 60], [60, -190, 62], [-30, -280, 55], [35, -285, 52]]) fig(ell(dx + Math.sin(t * 1.5 + dx) * 2, dy, r, r * 0.85, 14), col, false, 2);
  c.restore(); }
function forest(t) {
  c.save(); c.globalAlpha = 0.5; ink([[0, 1050], [200, 990], [420, 1040], [640, 960], [860, 1020], [1080, 980]], false, 1.6); c.restore();
  for (const [x, s, col] of [[120, 0.9, '#7aa04a'], [330, 0.7, '#8ab05a'], [770, 0.8, '#7aa04a']]) { c.save(); c.globalAlpha = 0.6; tree(x, 1150, s, col, t); c.restore(); }
  // path
  wash([[0, GROUND - 30], [1080, GROUND - 40], [1080, GROUND + 140], [0, GROUND + 150]], '#d8c49a'); ink([[0, GROUND - 30], [540, GROUND - 38], [1080, GROUND - 40]], false, 1.6, 0.7); ink([[0, GROUND + 150], [540, GROUND + 140], [1080, GROUND + 140]], false, 1.6, 0.7);
  for (let i = 0; i < 18; i++) { const x = (i * 67) % 1080, y = GROUND + 160 + (i * 37) % 160; ink([[x, y], [x + 6, y - 18], [x + 12, y]], false, 1.2, 0.7); }
  // a hut at the left
  c.save(); c.translate(70, GROUND - 40); fig([[0, 0], [150, 0], [150, -110], [0, -110]], '#d8b07a', true, 2); fig([[-20, -100], [75, -190], [170, -100]], '#b8904a', false, 2.2); fig([[55, 0], [95, 0], [95, -70], [55, -70]], '#5a3a22', false, 1.8); c.restore();
}
function field(t, scroll) {
  // sun, far hills, distant armies (spears and flags), ground with tufts and stones scrolling past
  fig(ell(820, 560, 70, 70, 20), '#f4c060', false, 1.6);
  c.save(); c.globalAlpha = 0.55; const off1 = -(scroll * 0.15) % 600;
  for (let k = -1; k < 3; k++) ink([[off1 + k * 600, 1040], [off1 + k * 600 + 150, 990], [off1 + k * 600 + 300, 1030], [off1 + k * 600 + 450, 980], [off1 + k * 600 + 600, 1040]], false, 1.6);
  const off2 = -(scroll * 0.35) % 90; for (let i = -1; i < 14; i++) { const x = off2 + i * 90; ink([[x, 1100], [x, 1052]], false, 1.2); ink([[x, 1054], [x + 16, 1060], [x, 1066]], false, 1.1); ink(ell(x + 4, 1102, 6, 6, 8), true, 1); }
  c.restore();
  wash([[0, 1110], [1080, 1110], [1080, H], [0, H]], '#d8c49a', 0.7); ink([[0, 1110], [1080, 1110]], false, 1.4, 0.6);
  const off3 = -(scroll) % 160; for (let i = -1; i < 9; i++) { const x = off3 + i * 160; ink([[x, GROUND + 40], [x + 8, GROUND + 20], [x + 16, GROUND + 40]], false, 1.3, 0.7); ink([[x + 70, GROUND + 180], [x + 80, GROUND + 156], [x + 90, GROUND + 180]], false, 1.3, 0.7); fig(ell(x + 120, GROUND + 100, 14, 7, 8), '#a89878', false, 1.2); }
}
function dust(x, y, t, n = 6) { for (let i = 0; i < n; i++) { const u = ((t * 2.2 + i / n) % 1), r = 14 + u * 40; c.save(); c.globalAlpha = (1 - u) * 0.45; wash(ell(x - u * 260, y - u * 50 - i * 3, r, r * 0.8, 12), '#c8b48a', 0.8); c.restore(); } }
function label(txt, y, size, col = PEN, a = 1) { c.save(); c.globalAlpha = a; c.font = `700 ${size}px BT2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.18; c.strokeStyle = '#f2ead8'; c.strokeText(txt, W / 2, y); c.fillStyle = col; c.fillText(txt, W / 2, y); c.restore(); }

function sky(t) { // drifting clouds and a few birds so the top is alive
  for (const [x0, y, r] of [[200, 560, 70], [760, 470, 90], [1300, 640, 60]]) { const x = ((x0 - t * 22) % 1500 + 1500) % 1500 - 200; c.save(); c.globalAlpha = 0.7; fig([[x - r * 1.6, y + 10], [x - r, y - r * 0.5], [x - r * 0.2, y - r * 0.8], [x + r * 0.8, y - r * 0.5], [x + r * 1.6, y + 10]], '#fbf7ee', false, 1.6); c.restore(); }
  for (let i = 0; i < 4; i++) { const x = ((140 + i * 90 + t * 60) % 1300) - 100, y = 760 + i * 28 + Math.sin(t + i) * 10, f = Math.sin(t * 9 + i * 1.7) * 12; ink([[x - 22, y - f], [x - 8, y - 4], [x, y + 2], [x + 8, y - 4], [x + 22, y - f]], false, 2); }
}
/* ======================= the two shots ======================= */
const RAMA = {skin: '#5a86c8', dhoti: '#f0c030', sash: '#e8742c', crown: 'rama', namam: true, garland: true};
const ARJ = {skin: '#e0a878', dhoti: '#f4efe2', sash: '#a8201c', crown: 'arjuna', stache: true, armor: '#b8863a'};
const KRI = {skin: '#3a6ab8', dhoti: '#f4c020', sash: '#2a8a6a', crown: 'krishna', namam: true};
const walkLegs = (p, amt = 1) => { const s = Math.sin(p), k = Math.max(0, Math.sin(p + 1.2)), k2 = Math.max(0, Math.sin(p + 1.2 + Math.PI));
  return {nT: 0.42 * s * amt, nS: (0.42 * s - 0.75 * k) * amt, fT: -0.42 * s * amt, fS: (-0.42 * s - 0.75 * k2) * amt}; };
function legsDrop(L) { const a = 118 * Math.cos(L.nT) + 112 * Math.cos(L.nS), b = 118 * Math.cos(L.fT) + 112 * Math.cos(L.fS); return Math.max(a, b) + 14; }
function shot1(t) {
  forest(t);
  // the target tree on the right; the arrow sticks in it after the hit
  tree(990, GROUND - 20, 1.35, '#6a9a44', t);
  const SC = 0.95, walkEnd = 3.0, x = lerp(170, 400, clamp(t / walkEnd)), p = t * 5.2, w = t < walkEnd ? 1 - span(t, walkEnd - 0.4, walkEnd) : 0;
  const L = walkLegs(p, w), drop = legsDrop(L);
  const raise = span(t, 3.3, 4.1), draw = span(t, 4.3, 5.4) * (t < 6.0 ? 1 : 0), rel = t >= 6.0, vib = rel ? Math.max(0, 1 - (t - 6.0) / 0.6) : 0;
  const swing = Math.sin(p) * 60 * w;
  const gripHand = [lerp(20 + swing * -0.3, 178, raise), lerp(165, -12, raise)], drawHand = rel ? [lerp(20, 40, span(t, 6.0, 6.3)), lerp(-20, 40, span(t, 6.0, 6.6))] : [lerp(lerp(10 - swing, 70, raise), 12, draw), lerp(lerp(165, 10, raise), -22, draw)];
  c.save(); c.translate(x, GROUND + 30 - drop * SC); c.scale(SC, SC); J = 1 / SC * 0.7;
  c.save(); c.fillStyle = 'rgba(60,40,20,.18)'; c.beginPath(); c.ellipse(10, drop, 90, 14, 0, 0, TAU); c.fill(); c.restore();
  const bowO = {grip: gripHand, draw: raise < 1 ? 0 : draw, col: '#9a6a34', arrow: !rel && raise > 0.9, vib, len: 175};
  hero({...RAMA, lean: 0.05 * w + (raise > 0 ? -0.04 : 0), legs: t < walkEnd ? L : {nT: 0.12 * raise, nS: 0.12 * raise, fT: -0.22 * raise, fS: -0.22 * raise}, hands: {f: gripHand, n: drawHand}, bow: raise > 0 || t < walkEnd ? bowO : null, bowBehind: false, bendF: 1, bendN: 1}, t);
  c.restore(); J = 1;
  // the flying arrow, then stuck in the tree
  if (rel) { const u = clamp((t - 6.0) / 0.28), sx = x + 176 * SC, sy = GROUND + 30 - drop * SC - 154 * SC, ex = 972, ax = lerp(sx, ex, u);
    c.save(); J = 0.8; arrow([ax - 110, sy + u * 10], [ax, sy + u * 10]); c.restore(); J = 1;
    if (u < 1) { c.save(); c.globalAlpha = 0.5; ink([[ax - 260, sy + u * 10], [ax - 120, sy + u * 10]], false, 1, 0.6); c.restore(); }
    if (u >= 1) { const sh = Math.sin((t - 6.28) * 40) * Math.max(0, 1 - (t - 6.28) / 0.5) * 6; for (let i = 0; i < 3; i++) ink([[ex + 10 + i * 8, sy - 20 + i * 14], [ex + 30 + i * 12, sy - 30 + i * 20]], false, 1.4, Math.max(0, 1 - (t - 6.28))); }
  }
  sky(t); label('Motion Test 1: రాముడి నడక + బాణం', 300, 58);
}
function shot2(t0) {
  const t = t0 - 7, speed = 520, scroll = Math.max(0, t - 1.6) * speed;
  field(t, scroll);
  const enter = 1 - span(t, 0, 2.2), cx = 290 - enter * 1000, ph = t * 2.3, base = GROUND;
  dust(cx, base + 60, t, 7); dust(cx + 520, base + 70, t + 0.3, 5);
  const S2 = 1.04; c.save(); c.translate(cx, base - 60); c.scale(S2, S2); J = 0.9;
  // far horses (two pairs), the pole, then the chariot, near horses on top
  const hx = 420, hy = -40;
  for (const [dx, dy, d, off] of [[96, -42, 0.78, 0.08], [64, -28, 0.85, 0.18]]) { c.save(); c.translate(hx + dx, hy + dy); c.scale(0.95, 0.95); horse(t, ph + off, '#f4f0e8', d); c.restore(); }
  chariot(t, scroll + (1 - enter) * 0 + t * 300, t);
  // Krishna driving (seated at the front), Arjuna standing behind
  const reinsTo = [];
  c.save(); c.translate(52, -112); c.scale(0.5, 0.5); J = 1.8;
  const kHands = {n: [120, 40], f: [110, 46]};
  const kp = hero({...KRI, sit: true, lean: 0.25, legs: {nT: 1.4, nS: 0.2, fT: 1.35, fS: 0.15}, hands: kHands, bendN: 1, bendF: 1}, t);
  c.restore();
  const draw = span(t, 3.8, 5.0) * (t < 5.6 ? 1 : 0), raise = span(t, 3.0, 3.7), rel = t >= 5.6, vib = rel ? Math.max(0, 1 - (t - 5.6) / 0.6) : 0;
  c.save(); c.translate(-30, -26 - 280 * 0.55 + Math.sin(TAU * ph * 2) * 4); c.scale(0.55, 0.55); J = 1.6;
  const grip = [lerp(60, 178, raise), lerp(120, -16, raise)], dh = rel ? [20, 30] : [lerp(lerp(40, 70, raise), 12, draw), lerp(lerp(150, 10, raise), -24, draw)];
  hero({...ARJ, lean: -0.05, legs: {nT: 0.25, nS: 0.25, fT: -0.25, fS: -0.25}, hands: {f: grip, n: dh}, bow: {grip, draw: raise < 1 ? 0 : draw, col: '#5a3a1e', arrow: !rel && raise > 0.9, vib, len: 200}, bendF: 1, bendN: 1}, t);
  c.restore(); J = 0.9;
  for (const [dx, dy, d, off] of [[32, -14, 0.93, 0.3], [0, 0, 1, 0.4]]) { c.save(); c.translate(hx + dx, hy + dy); const m = horse(t, ph + off, '#f4f0e8', d); c.restore(); reinsTo.push([hx + dx + m[0], hy + dy + m[1]]); }
  // reins from Krishna's hands to the mouths
  const kh = [52 + 0.5 * kp.hN[0], -112 + 0.5 * kp.hN[1]]; for (const r of reinsTo) { c.save(); c.strokeStyle = '#5a3a1e'; c.lineWidth = 2; c.beginPath(); c.moveTo(kh[0], kh[1]); c.quadraticCurveTo((kh[0] + r[0]) / 2, (kh[1] + r[1]) / 2 + 20, r[0], r[1]); c.stroke(); c.restore(); }
  c.restore(); J = 1;
  // arrows fired
  if (rel) for (let i = 0; i < 3; i++) { const u = clamp((t - 5.6 - i * 0.12) / 0.5); if (u <= 0 || u >= 1) continue; const sx = cx + (-30 + 0.55 * 260) * S2, sy = base - 60 + (-26 - 280 * 0.55 - 0.55 * 158) * S2, ax = lerp(sx, 1200, u), ay = sy - i * 20 - u * 60; J = 0.8; arrow([ax - 100, ay + 8], [ax, ay]); J = 1; }
  sky(t0); label('Motion Test 2: అర్జునుడి రథం + గుర్రాలు', 300, 58);
}
window.frame = (t) => {
  seed = 1000 + Math.floor(t * 12) * 7919;   // lines re-drawn 12 times a second (hand-drawn "boil")
  c.drawImage(PAPER, 0, 0);
  if (t < 7) shot1(t); else shot2(t);
  // a soft fade between shots
  const f = Math.max(0, 1 - Math.abs(t - 7) / 0.3); if (f > 0) { c.fillStyle = `rgba(242,234,216,${f})`; c.fillRect(0, 0, W, H); }
  if (t < 0.3) { c.fillStyle = `rgba(242,234,216,${1 - t / 0.3})`; c.fillRect(0, 0, W, H); }
  return cv.toDataURL('image/jpeg', 0.92);
};
window.FPS = FPS; window.DUR = DUR;
Promise.all([document.fonts.load('700 40px BT2', 'తెలుగు'), document.fonts.load('700 40px BT2', 'Aa')]).then(() => { PAPER = makePaper(); window.done = true; });
