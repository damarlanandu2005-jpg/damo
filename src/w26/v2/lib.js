// shared drawing: text, shapes, walk poses, paths
'use strict';
const { createCanvas, loadImage, GlobalFonts } = require('../js/node_modules/@napi-rs/canvas');
require('../js/mani_rig.js');
const R = globalThis.RIG;
for (const f of ['/usr/share/fonts/truetype/noto/NotoSansTelugu-Bold.ttf', '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf']) if (!GlobalFonts.registerFromPath(f)) throw new Error('missing font ' + f);
const W = 1080, H = 1920, FPS = 30, F = 2400, HZ = 700, CZ = 1.5, INK = '#1c1218', U = 0.000625;   // U: metres per rig unit
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const rnd = i => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };
const track = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; };

function blob(c, fill, lw, path_) { c.beginPath(); path_(c); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } }
const oval = (c, x, y, rx, ry, fill, lw = 0, rot = 0) => blob(c, fill, lw, q => q.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, 7));
function text(c, s, x, y, size, fill, lw = size * 0.22, align = 'center') {
  c.font = `bold ${size}px "Noto Sans Telugu", "Noto Sans"`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}

// ---- walking: the planted foot moves back exactly as fast as the body moves on
const STRIDE = 340, CYCLE = 2 * STRIDE * U;
const foot = (ph, dirx, sx) => { const u = ((ph % 1) + 1) % 1, stance = u < 0.5, q = stance ? u * 2 : (u - 0.5) * 2;
  const x = stance ? STRIDE * (0.5 - q) : STRIDE * (-0.5 + sm(q)), lift = stance ? 0 : Math.sin(q * Math.PI) * 95;
  return [(dirx * x + sx * 20) / 0.18, -78 - lift]; };
function walkPose(ph, side, dirx, o = {}) {
  const bob = -Math.abs(Math.sin(ph * Math.PI * 2)) * 16, sway = Math.sin(ph * Math.PI * 2);
  const base = { face: 'smile', gL: 'open', gR: 'open', tilt: sway * 0.03, dy: bob, ...o };
  return side
    ? R.P({ yaw: dirx, lean: dirx * 0.03, fL: foot(ph, dirx, -1), fR: foot(ph + 0.5, dirx, 1), wL: [dirx * 430, -1100 + sway * 25], wR: [dirx * 500, -1160 - sway * 25], ...base })
    : R.P({ fL: [-122, -78 - Math.max(0, sway) * 80], fR: [122, -78 - Math.max(0, -sway) * 80], wL: [-300, -1010 + sway * 30], wR: [420, -1060 - sway * 30], ...base });
}
// keys: [t, x, depth]. Returns where the walker is, whether moving and which way.
function path(keys) {
  const cum = [0]; for (let i = 1; i < keys.length; i++) cum.push(cum[i - 1] + Math.hypot(keys[i][1] - keys[i - 1][1], keys[i][2] - keys[i - 1][2]));
  return t => {
    let i = 1; while (i < keys.length - 1 && t >= keys[i][0]) i++;
    const a = keys[i - 1], b = keys[i], u = clamp((t - a[0]) / (b[0] - a[0] || 1)), dx = b[1] - a[1], dd = b[2] - a[2];
    const moving = t > a[0] && t < b[0] && Math.hypot(dx, dd) > 0.02;
    return { x: lerp(a[1], b[1], u), d: lerp(a[2], b[2], u), moving, side: Math.abs(dx) > Math.abs(dd) * 0.7, dirx: Math.sign(dx) || 1, away: dd > 0, ph: lerp(cum[i - 1], cum[i], u) / CYCLE };
  };
}
// move a hand of a pose so that it lands on rig point (tx, ty)
function reach(pose, hand, tx, ty, amount = 1) {
  if (amount <= 0) return pose;
  const w = [...pose['w' + hand]];
  let p = { ...pose };
  for (let i = 0; i < 12; i++) {
    const s = R.solve(p), h = s['hand' + hand];
    w[0] = clamp(w[0] + (tx - h[0]) * 0.6, -1800, 1800); w[1] = clamp(w[1] + (ty - h[1]) * 0.6, -2200, 200);
    p = { ...pose, ['w' + hand]: [...w] };
  }
  const o = pose['w' + hand];
  return { ...pose, ['w' + hand]: [lerp(o[0], w[0], amount), lerp(o[1], w[1], amount)] };
}
module.exports = { createCanvas, loadImage, R, W, H, FPS, F, HZ, CZ, U, INK, clamp, lerp, sm, rnd, track, blob, oval, text, walkPose, path, reach };
