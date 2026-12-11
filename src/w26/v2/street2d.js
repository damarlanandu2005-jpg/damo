// the night street (approved sample), drawn into any 1080x1920 context at street-time t (3.4 .. 11.4)
'use strict';
const { createCanvas, loadImage, R, clamp, lerp, sm, rnd, track, INK, text } = require('./lib.js');
const W = 1080, H = 1920, F = 2613, HZ = 800, CZ = 1.6, T0 = 3.4, T1 = 11.4;
const WIDTH = { far: 1500, house: 2500, mid: 2600, ground: 4300 };
// ---- where he is: world X (across) and depth
const KX = [[T0, -1.8], [6.4, -1.8], [10.1, 1.8], [T1, 1.8]];
const KD = [[T0, 9.2], [5.2, 9.2], [5.9, 8.75], [6.6, 7.4], [7.1, 7.0], [9.4, 7.0], [10.0, 7.9], [10.5, 8.8], [11.1, 9.25]];
const pos = t => [track(t, KX), track(t, KD)];
// camera x: follows him, smoothed so it starts and lands softly
const camX = t => { let s = 0, n = 0; for (let d = -0.6; d <= 0.6; d += 0.05) { const w = 1 - Math.abs(d) / 0.7; s += w * track(t + d + 0.1, [[T0, -1.35], [4.6, -1.8], [6.4, -1.75], [10.1, 1.75], [T1, 1.8]]); n += w; } return s / n; };
const zoom = t => track(t, [[T0, 1.0], [4.8, 1.1], [6.4, 1.1], [7.4, 1.0], [9.8, 1.0], [T1, 1.12]]);

// ---- walk cycle locked to distance: the planted foot moves back exactly as fast as the body moves on
const STRIDE = 340, metresPerCycle = 2 * STRIDE * 1.5 / 2400;
const foot = (ph, dirx, sx) => { const u = ((ph % 1) + 1) % 1, stance = u < 0.5, q = stance ? u * 2 : (u - 0.5) * 2;
  const x = stance ? STRIDE * (0.5 - q) : STRIDE * (-0.5 + sm(q)), lift = stance ? 0 : Math.sin(q * Math.PI) * 95;
  return [(dirx * x + sx * 20) / 0.18, -78 - lift]; };
const poseAt = (ph, side, dirx) => {
  const bob = -Math.abs(Math.sin(ph * Math.PI * 2)) * 16, sway = Math.sin(ph * Math.PI * 2);
  const base = { face: 'sleep', gL: 'open', gR: 'open', tilt: 0.08 + sway * 0.03, dy: bob };
  return side
    ? R.P({ ...base, yaw: dirx, lean: dirx * 0.03, fL: foot(ph, dirx, -1), fR: foot(ph + 0.5, dirx, 1), wL: [dirx * 430, -1100 + sway * 25], wR: [dirx * 500, -1160 - sway * 25] })
    : R.P({ ...base, fL: [-122, -78 - Math.max(0, sway) * 80], fR: [122, -78 - Math.max(0, -sway) * 80], wL: [-300, -1010 + sway * 30], wR: [420, -1060 - sway * 30] });
};
const dist = []; { let acc = 0, p = pos(T0); for (let i = 0; i <= Math.ceil((T1 - T0 + 1) * 120); i++) { const q = pos(T0 + i / 120); acc += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; dist.push(acc); } }
function character(t) {
  const [x, d] = pos(t), [x2, d2] = pos(t + 0.05), vx = (x2 - x) / 0.05, vd = (d2 - d) / 0.05;
  const moving = Math.hypot(vx, vd) > 0.05, side = moving && Math.abs(vx) > Math.abs(vd) * 0.8;
  const ph = dist[Math.round((t - T0) * 120)] / metresPerCycle;
  const away = moving && !side && vd > 0;
  const pose = moving ? { ...poseAt(ph, side, Math.sign(vx) || 1), back: away } : R.P({ face: 'sleep', wL: [-300, -1000], wR: [420, -1060], gL: 'open', gR: 'open', tilt: 0.1 + Math.sin(t * 2) * 0.03, dy: Math.sin(t * 2.4) * 8, back: t > 10.5 });
  return { x, d, pose };
}

// ---- drawing
const out = createCanvas(W, H), g = out.getContext('2d');
const scene = createCanvas(W, H), s = scene.getContext('2d');
const lay = createCanvas(W, H), l = lay.getContext('2d');
const L = {};
const sxy = (X, d, Z, cx) => [540 + F * (X - cx) / d, HZ + F * (CZ - Z) / d];
function sky(c, cx, t) {
  const gr = c.createLinearGradient(0, 0, 0, HZ + 120); gr.addColorStop(0, '#16246b'); gr.addColorStop(0.6, '#2f4aa8'); gr.addColorStop(1, '#8a7ec8');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i++) { const x = (rnd(i) * 1500 - cx * 25) % 1500, y = rnd(i + 300) * 620; c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i)); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.4 + rnd(i + 9) * 2.2, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  const mx = 850 - cx * 25, my = 330, h = c.createRadialGradient(mx, my, 40, mx, my, 260); h.addColorStop(0, 'rgba(255,250,215,.55)'); h.addColorStop(1, 'rgba(255,250,215,0)');
  c.fillStyle = h; c.fillRect(mx - 260, my - 260, 520, 520); c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(mx, my, 70, 0, 7); c.fill();
  c.fillStyle = 'rgba(214,198,150,.5)'; for (const [dx, dy, r] of [[-20, -14, 15], [24, 18, 11], [-8, 30, 8]]) { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 7); c.fill(); }
}
const layer = (c, name, depth, cx) => c.drawImage(L[name], 540 - WIDTH[name] / 2 - F * cx / depth, 0, WIDTH[name], H);
function ground(c, cx) { c.save(); c.beginPath(); c.rect(0, 1237, W, H - 1237); c.clip(); c.setTransform(1, 0, -cx / CZ, 1, 540 - WIDTH.ground / 2 + cx * HZ / CZ, 0); c.drawImage(L.ground, 0, 0, WIDTH.ground, H); c.restore(); }
const doorRect = (X, cx) => { const [x0, y0] = sxy(X - 0.46, 8.97, 2.05, cx), [x1, y1] = sxy(X + 0.46, 8.97, 0.04, cx); return [x0, y0, x1 - x0, y1 - y0]; };
function door(c, X, cx, open, colour, hingeLeft, inside) {
  const [x, y, w, h] = doorRect(X, cx);
  const gr = c.createRadialGradient(x + w / 2, y + h * 0.25, 10, x + w / 2, y + h * 0.4, h * 0.8); gr.addColorStop(0, '#ffe3a0'); gr.addColorStop(0.55, '#d98a3c'); gr.addColorStop(1, '#5a2c26');
  c.fillStyle = gr; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(60,20,30,.45)'; c.fillRect(x, y + h * 0.82, w, h * 0.18);
  if (inside) inside();                                 // he stands behind the door leaf
  const lw = w * lerp(1, 0.16, open), x0 = hingeLeft ? x : x + w - lw, inset = open * h * 0.05;
  c.beginPath();
  if (hingeLeft) { c.moveTo(x0, y); c.lineTo(x0 + lw, y + inset); c.lineTo(x0 + lw, y + h - inset); c.lineTo(x0, y + h); }
  else { c.moveTo(x0, y + inset); c.lineTo(x0 + lw, y); c.lineTo(x0 + lw, y + h); c.lineTo(x0, y + h - inset); }
  c.closePath(); c.fillStyle = colour; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  for (const [py, ph] of [[0.07, 0.38], [0.52, 0.4]]) { c.lineWidth = 5; c.strokeStyle = 'rgba(28,12,18,.55)'; c.strokeRect(x0 + lw * 0.14, y + h * py + inset * 0.5, lw * 0.72, h * ph - inset); }
  c.fillStyle = '#ffd75a'; c.beginPath(); c.arc(hingeLeft ? x0 + lw * 0.84 : x0 + lw * 0.16, y + h * 0.52, 9, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 8; c.strokeRect(x, y, w, h);
}
const open1 = t => sm((t - 4.7) / 0.5) * (1 - sm((t - 6.6) / 0.7));
const open2 = t => sm((t - 9.8) / 0.45);

function man(c, ch, cx) {
  const [x, y] = sxy(ch.x, ch.d, 0, cx), k = F * 1.5 / ch.d / 2400;
  if (ch.d < 8.9) { c.save(); c.translate(x, y + 2); c.scale(1, 0.2); const sh = c.createRadialGradient(0, 0, 0, 0, 0, 620 * k); sh.addColorStop(0, 'rgba(20,6,40,.6)'); sh.addColorStop(1, 'rgba(20,6,40,0)'); c.fillStyle = sh; c.beginPath(); c.arc(0, 0, 620 * k, 0, 7); c.fill(); c.restore(); }
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H);
  l.translate(x, y); l.scale(k, k); R.paint(l, R.person('mani'), { ...ch.pose }, 0, { ground: false });
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-atop'; l.fillStyle = ch.d > 8.7 ? 'rgba(255,170,80,.14)' : 'rgba(60,50,150,.12)'; l.fillRect(0, 0, W, H);
  c.save(); if (ch.d > 8.9) { const r = doorRect(ch.x > 0 ? 1.8 : -1.8, cx); c.beginPath(); c.rect(...r); c.clip(); } c.drawImage(lay, 0, 0); c.restore();
}

function drawStreet(g, t) {
  const cx = camX(t), ch = character(t), z = zoom(t);
  sky(s, cx, t); layer(s, 'far', 40, cx); ground(s, cx); layer(s, 'house', 9, cx);
  const within = ch.d > 8.9, here = X => within && (ch.x > 0) === (X > 0) ? () => man(s, ch, cx) : null;
  door(s, -1.8, cx, open1(t), '#a8442c', true, here(-1.8)); door(s, 1.8, cx, open2(t), '#2f6a8a', false, here(1.8));
  if (ch.d > 8.2 && !within) man(s, ch, cx);
  layer(s, 'mid', 8.2, cx);
  if (ch.d <= 8.2) man(s, ch, cx);
  const [x] = sxy(ch.x, ch.d, 0, cx), fy = 1150, fx = clamp(lerp(540, x, 0.6), 540 - 540 * (1 - 1 / z), 540 + 540 * (1 - 1 / z));
  g.setTransform(z, 0, 0, z, fx * (1 - z), fy * (1 - z)); g.drawImage(scene, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  if (ch.d > 8.0 && !(t < 5.0)) { for (let i = 0; i < 3; i++) { const p = (t * 0.55 + i / 3) % 1; const [hx, hy] = sxy(ch.x, ch.d, 1.45, cx); g.globalAlpha = Math.sin(p * Math.PI); text(g, 'Z', (hx + 70 + p * 70) * z + fx * (1 - z), (hy - p * 130) * z + fy * (1 - z), 34 + p * 36, '#cfe4ff', 10); } g.globalAlpha = 1; }
}

async function loadStreet(dir) { for (const n of Object.keys(WIDTH)) L[n] = await loadImage(`${dir}/${n}.png`); }
module.exports = { drawStreet, loadStreet };
