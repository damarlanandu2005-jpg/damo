// the house cat: a flat outlined 2D character like the people. Local units are millimetres,
// origin = floor under the middle of its body, +x = the way its head points.
'use strict';
const { INK, blob, oval, lerp, sm, clamp } = require('./lib.js');
const FUR = '#f39a34', DARK = '#c8671c', BELLY = '#ffe3b8', SHADE = 'rgba(120,40,40,.22)', OUT = 9;
const stroke = (c, col, w, f) => { c.beginPath(); f(c); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
function limb(c, col, w, f) { stroke(c, INK, w + OUT * 2, f); stroke(c, col, w, f); }

function tail(c, base, ctrl1, ctrl2, tip, w) {
  const f = q => { q.moveTo(...base); q.bezierCurveTo(...ctrl1, ...ctrl2, ...tip); };
  limb(c, FUR, w, f);
  for (const u of [0.45, 0.68, 0.9]) {                    // stripes along the tail
    const at = u => [0, 1].map(i => (1 - u) ** 3 * base[i] + 3 * (1 - u) ** 2 * u * ctrl1[i] + 3 * (1 - u) * u * u * ctrl2[i] + u ** 3 * tip[i]);
    stroke(c, DARK, w * 0.92, q => { q.moveTo(...at(u - 0.02)); q.lineTo(...at(u + 0.02)); });
  }
}
// face looks out at us; mood: sleep | shock | angry | grumpy
function head(c, x, y, mood, t) {
  c.save(); c.translate(x, y);
  const flat = mood === 'angry';                          // ears pinned back when cross
  for (const s of [-1, 1]) {
    const tipx = s * (flat ? 150 : 92), tipy = flat ? -78 : -150;
    blob(c, FUR, OUT, q => { q.moveTo(s * 22, -82); q.lineTo(tipx, tipy); q.lineTo(s * 108, -20); });
    blob(c, '#ff9aa0', 0, q => { q.moveTo(s * 46, -78); q.lineTo(tipx * 0.9, tipy * 0.86); q.lineTo(s * 90, -48); });
  }
  if (mood === 'shock') for (let i = 0; i < 14; i++) { const a = -Math.PI + i * Math.PI / 13 * 2.0; blob(c, FUR, 6, q => { q.moveTo(Math.cos(a - 0.14) * 108, Math.sin(a - 0.14) * 92); q.lineTo(Math.cos(a) * 148, Math.sin(a) * 128); q.lineTo(Math.cos(a + 0.14) * 108, Math.sin(a + 0.14) * 92); }); }
  oval(c, 0, 0, 122, 104, FUR, OUT);
  oval(c, 0, 44, 70, 46, BELLY);
  for (const s of [-30, 0, 30]) stroke(c, DARK, 15, q => { q.moveTo(s, -96); q.lineTo(s * 0.8, -64); });
  if (mood === 'sleep') for (const s of [-1, 1]) stroke(c, INK, 11, q => { q.moveTo(s * 70, -8); q.quadraticCurveTo(s * 46, 16, s * 22, -8); });
  else if (mood === 'shock') for (const s of [-1, 1]) { oval(c, s * 48, -16, 42, 50, '#ffffff', 8); oval(c, s * 46, -14, 11, 13, INK); }
  else {
    for (const s of [-1, 1]) {
      oval(c, s * 47, -6, 33, 25, '#ffe23a', 7); oval(c, s * 44, -4, 8, 20, INK);
      blob(c, FUR, 0, q => { q.moveTo(s * 5, -6); q.lineTo(s * 92, -42); q.lineTo(s * 92, -52); q.lineTo(s * 5, -34); });
      stroke(c, INK, 15, q => { q.moveTo(s * 12, -8); q.lineTo(s * 88, -42); });
    }
  }
  blob(c, '#e8566a', 5, q => { q.moveTo(-17, 22); q.lineTo(17, 22); q.lineTo(0, 40); });
  if (mood === 'shock') { oval(c, 0, 72, 27, 33, '#5a1020', 7); oval(c, 0, 86, 14, 10, '#ff7a8a'); }
  else if (mood === 'angry') {
    blob(c, '#5a1020', 7, q => { q.moveTo(-46, 54); q.quadraticCurveTo(0, 38, 46, 54); q.quadraticCurveTo(30, 100, 0, 100); q.quadraticCurveTo(-30, 100, -46, 54); });
    for (const s of [-1, 1]) blob(c, '#ffffff', 3, q => { q.moveTo(s * 34, 52); q.lineTo(s * 14, 49); q.lineTo(s * 22, 74); });
  } else if (mood === 'grumpy') stroke(c, INK, 8, q => { q.moveTo(-34, 70); q.quadraticCurveTo(0, 46, 34, 70); });
  else stroke(c, INK, 7, q => { q.moveTo(-28, 50); q.quadraticCurveTo(-14, 64, 0, 44); q.quadraticCurveTo(14, 64, 28, 50); });
  for (const s of [-1, 1]) for (const k of [0, 1]) stroke(c, 'rgba(60,30,20,.8)', 5, q => { q.moveTo(s * 62, 40 + k * 18); q.lineTo(s * 170, 26 + k * 38); });
  c.restore();
}
const stripes = (c, x, y) => { for (const s of [-90, -10, 70]) stroke(c, DARK, 24, q => { q.moveTo(x + s, y); q.quadraticCurveTo(x + s + 12, y + 30, x + s + 4, y + 62); }); };

// part: 'tail' (drawn first, so a shoe can stand on it) or 'body'
// pose: sleep | shock | angry | walk | sit. tip: stretched-out tail end in local units, or null
function drawCat(c, part, pose, t, tip) {
  if (pose === 'sleep') {
    const br = Math.sin(t * 2.4) * 5;
    if (part === 'tail') { if (tip) tail(c, [-170, -60], [-260, -10], [tip[0] + 130, tip[1] + 14], tip, 58); return; }
    oval(c, -20, -100 - br / 2, 215, 102 + br, FUR, OUT); oval(c, -20, -62, 150, 48, SHADE); stripes(c, -40, -196 - br);
    if (!tip) tail(c, [-200, -70], [-250, 25], [-20, 12], [120, -18], 56);
    head(c, 168, -92 + br / 3, 'sleep', t);
    for (const x of [120, 215]) oval(c, x, -14, 42, 22, BELLY, 7);
    return;
  }
  if (part === 'tail') {
    if (tip) tail(c, [-170, -190], [-290, -170], [tip[0] + 60, tip[1] - 90], tip, 62);
    else if (pose === 'sit') tail(c, [-100, -40], [-300, -10], [-290, -150], [-210, -190], 56);
    else tail(c, [-165, -200], [-330, -240], [-230, -420], [-250 + Math.sin(t * 9) * 25, -470], pose === 'walk' ? 52 : 82);
    return;
  }
  if (pose === 'sit') {
    blob(c, FUR, OUT, q => { q.moveTo(-130, 0); q.bezierCurveTo(-170, -170, -40, -290, 60, -290); q.bezierCurveTo(150, -260, 130, -90, 120, 0); });
    stripes(c, -40, -230);
    for (const x of [40, 105]) { limb(c, FUR, 48, q => { q.moveTo(x, -150); q.lineTo(x, -22); }); oval(c, x + 8, -14, 34, 19, BELLY, 6); }
    head(c, 55, -300, 'angry', t); return;
  }
  const walk = pose === 'walk', arch = pose === 'angry' ? 95 : pose === 'shock' ? 135 : 0, ph = t * 13;
  const legs = [[-120, 0], [-70, Math.PI], [80, Math.PI * 0.5], [130, Math.PI * 1.5]];
  for (const [x, o] of legs) {
    const sw = walk ? Math.sin(ph + o) * 48 : pose === 'shock' ? (x < 0 ? -55 : 55) : 0;
    const lift = walk ? Math.max(0, Math.cos(ph + o)) * 34 : 0;
    limb(c, FUR, 46, q => { q.moveTo(x, -150); q.lineTo(x + sw, -20 - lift); });
    oval(c, x + sw + 8, -14 - lift, 32, 18, BELLY, 6);
  }
  blob(c, FUR, OUT, q => { q.moveTo(-180, -190); q.bezierCurveTo(-150, -250 - arch * 1.6, 100, -260 - arch, 155, -200); q.bezierCurveTo(190, -110, 100, -95, 0, -110 - arch * 0.7); q.bezierCurveTo(-100, -100 - arch * 0.6, -200, -90, -180, -190); });
  stripes(c, -25, -222 - arch);
  if (arch) for (let i = 0; i < 6; i++) { const u = i / 5, x = lerp(-130, 90, u), y = -240 - arch * 1.12 * Math.sin(Math.PI * (0.2 + u * 0.62)); blob(c, FUR, 6, q => { q.moveTo(x - 26, y + 24); q.lineTo(x - 4, y - 34); q.lineTo(x + 24, y + 22); }); }
  head(c, 175, -225, pose === 'walk' ? 'grumpy' : pose, t);
}
module.exports = { drawCat };
