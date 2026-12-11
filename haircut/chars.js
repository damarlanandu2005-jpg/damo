// One skeleton, one face system, many people. Metres, feet at y = 0, faces screen-right (mirror the canvas to face left).
import {C} from './look.js';
// Characters: private copy of the older 5-person code in ./legacy_char (to be replaced by characters/mani, the 18-person rig).
import {rest, reach, drawMani, wear} from './legacy_char/index.js';
export const INK = C.ink, TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const span = (t, a, b) => ease((t - a) / (b - a));
const add = (p, a, d) => [p[0] + Math.sin(a) * d, p[1] + Math.cos(a) * d];
const THIGH = 0.38, SHIN = 0.38, TORSO = 0.46, UPPER = 0.24, FORE = 0.23;
export const R = 0.25;

/* ---------- face ---------- */
const BASE = {by: 0, ba: 0, bs: 0, lid: 0, es: 1, px: 0, py: 0, hap: 0, sq: 0, wink: 0, mc: 0.35, mo: 0, mw: 1, wav: 0, blush: 0, sweat: 0};
const face = (o) => ({...BASE, ...o});
export const FACES = {
  neutral: face({}), happy: face({by: 0.35, hap: 1, mc: 1, mo: 0.45, mw: 1.1}), smile: face({by: 0.25, mc: 0.9, mw: 1.1}),
  surprised: face({by: 1, es: 1.35, mc: 0.2, mo: 0.8, mw: 0.65}), impressed: face({by: 0.9, es: 1.1, mc: 0.8, mo: 0.15, mw: 0.9}),
  shy: face({by: 0.3, ba: -0.7, px: -0.4, py: -0.7, mc: 0.7, mw: 0.85, blush: 1}), proud: face({by: 0.5, hap: 1, mc: 1, mw: 1.15}),
  calm: face({lid: 1, mc: 0.55}), bored: face({lid: 0.45, mc: -0.15, mw: 0.8}), busy: face({by: -0.2, ba: 0.4, mc: 0, mw: 0.75}),
  read: face({lid: 0.25, py: -0.5, mc: 0}),
};
export const mix = (a, b, k) => { if (typeof a === 'number') return lerp(a, b, k); if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], k)); if (typeof a !== 'object') return k < 0.5 ? a : b; const o = {}; for (const n in a) o[n] = mix(a[n], b[n] ?? a[n], k); return o; };
export const talk = (f, t, on) => on ? {...f, mo: 0.15 + 0.55 * Math.abs(Math.sin(t * 13)) * Math.abs(Math.sin(t * 4.3 + 1)), mw: 0.9} : f;

/* ---------- the cast ---------- */
const HL_A = [[0, 0.62], [0.7, 0.6], [1.05, 0.42], [1.25, -0.04], [1.42, 0.17], [1.75, 0.16], [2.1, -0.28], [2.6, -0.5], [3.15, -0.56]];
const HL_B = [[0, 0.66], [0.8, 0.55], [1.1, 0.35], [1.3, 0.0], [1.45, 0.2], [1.8, 0.1], [2.2, -0.35], [3.15, -0.45]];
export const CAST = {
  barber: {hair: [58, 30, 24], line: HL_A, stache: '#3a1d18', top: 'vest', apron: true, legs: ['#7468a8', '#3d3260'], shoe: '#3b1c16'},
  hero: {hair: [38, 27, 24], line: HL_B, style: 'hero', top: 'sweater', c1: '#f2a516', c2: '#1f3b8f', legs: ['#5f86c8', '#31497c'], shoe: '#d3141f'},
  suit: {hair: [60, 56, 66], line: HL_A, top: 'suit', c1: '#27356e', c2: '#d3141f', glasses: true, legs: ['#4a5694', '#2a3060'], shoe: '#17121c'},
  chill: {hair: [24, 20, 30], line: HL_B, style: 'spiky', top: 'hoodie', c1: '#7b3fb5', c2: '#35e0b0', phones: true, legs: ['#7d8798', '#4a5264'], shoe: '#f2f2f2'},
  reader: {hair: [190, 188, 196], line: HL_A, bald: true, stache: '#d9d6de', glasses: true, top: 'cardigan', c1: '#9a4a2c', c2: '#f4dcae', legs: ['#6d6258', '#463e38'], shoe: '#2a1a12'},
};

/* ---------- basic strokes ---------- */
export const shape = (c, fill, path, lw = 0.018) => { c.beginPath(); path(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
export const stroke = (c, col, w, path) => { c.beginPath(); path(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function solve(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-4;
  const dd = clamp(d, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4), ux = dx / d, uy = dy / d;
  const x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return {mid: [a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend], end: [a[0] + ux * dd, a[1] + uy * dd]};
}
function limb(c, a, m, b, w, col, edge) {
  const cx = 2 * m[0] - (a[0] + b[0]) / 2, cy = 2 * m[1] - (a[1] + b[1]) / 2;
  const q = (ox) => () => { c.moveTo(a[0] + ox, a[1]); c.quadraticCurveTo(cx * 0.8 + (a[0] + b[0]) * 0.1 + ox, cy * 0.8 + (a[1] + b[1]) * 0.1, b[0] + ox, b[1]); };
  stroke(c, INK, w, q(0)); if (col) stroke(c, col, w * 0.55, q(0)); stroke(c, edge, w * 0.18, q(-w * 0.2));
}
function shoe(c, p, tilt, col) {
  c.save(); c.translate(p[0], p[1] - 0.033); c.rotate(tilt);
  shape(c, col, () => { c.moveTo(-0.055, 0); c.quadraticCurveTo(-0.07, 0.085, 0.01, 0.075); c.quadraticCurveTo(0.05, 0.045, 0.1, 0.048); c.quadraticCurveTo(0.15, 0.03, 0.13, 0); c.closePath(); });
  stroke(c, 'rgba(255,225,190,.7)', 0.01, () => { c.moveTo(0.06, 0.033); c.quadraticCurveTo(0.1, 0.037, 0.12, 0.018); }); c.restore();
}
export function hand(c, p, ang, skin = '#cd8a6d') {
  c.save(); c.translate(p[0], p[1]); c.rotate(ang);
  shape(c, skin, () => { c.moveTo(-0.025, -0.032); c.bezierCurveTo(0.04, -0.055, 0.095, -0.03, 0.09, 0.004); c.bezierCurveTo(0.09, 0.045, 0.03, 0.052, -0.025, 0.032); c.closePath(); }, 0.014);
  shape(c, skin, () => c.ellipse(0.022, 0.042, 0.032, 0.017, 0.5, 0, TAU), 0.012);
  for (const f of [-0.014, 0.01]) stroke(c, INK, 0.007, () => { c.moveTo(0.052, f); c.lineTo(0.085, f); });
  c.restore();
}
export function comb(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); stroke(c, INK, 0.036, () => { c.moveTo(-0.08, 0); c.lineTo(0.07, 0); }); stroke(c, '#2f6cf0', 0.02, () => { c.moveTo(-0.08, 0); c.lineTo(0.07, 0); }); for (let i = 0; i < 9; i++) stroke(c, '#2f6cf0', 0.007, () => { c.moveTo(-0.07 + i * 0.016, -0.008); c.lineTo(-0.07 + i * 0.016, -0.045); }); c.restore(); }
export function scissors(c, x, y, ang, open) {
  c.save(); c.translate(x, y); c.rotate(ang);
  for (const s of [-1, 1]) { c.save(); c.rotate(s * open); shape(c, '#e8f0fa', () => { c.moveTo(0, -0.016); c.lineTo(0.18, 0.002); c.lineTo(0, 0.018); }, 0.01); stroke(c, INK, 0.028, () => c.ellipse(-0.058, s * 0.03, 0.034, 0.026, 0, 0, TAU)); stroke(c, '#f2a516', 0.014, () => c.ellipse(-0.058, s * 0.03, 0.034, 0.026, 0, 0, TAU)); c.restore(); }
  c.restore();
}
export function suitcase(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a); stroke(c, INK, 0.036, () => c.arc(0, -0.04, 0.05, 0, Math.PI));
  shape(c, '#a4561f', () => c.roundRect(-0.17, -0.3, 0.34, 0.24, 0.03), 0.022); shape(c, '#7c3d16', () => c.rect(-0.17, -0.16, 0.34, 0.035), 0.008);
  for (const dx of [-0.09, 0.09]) shape(c, C.gold, () => c.rect(dx - 0.018, -0.17, 0.036, 0.055), 0.008);
  stroke(c, 'rgba(255,210,150,.6)', 0.014, () => { c.moveTo(-0.14, -0.09); c.lineTo(0.1, -0.09); }); c.restore();
}

/* ---------- head ---------- */
const headC = document.createElement('canvas'); headC.width = headC.height = 340; const hx = headC.getContext('2d');
const hairline = (HL, a) => { let i = 0; while (i < HL.length - 2 && a > HL[i + 1][0]) i++; const [p, u] = HL[i], [q, v] = HL[i + 1]; return lerp(u, v, ease((a - p) / (q - p))); };
function paintHead(sp, yaw) {
  const N = 340, img = hx.createImageData(N, N), d = img.data, sy = Math.sin(yaw), cy = Math.cos(yaw);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const px = (i + 0.5) / N * 2 - 1, py = 1 - (j + 0.5) / N * 2, r2 = px * px + py * py; if (r2 > 1) continue;
    const pz = Math.sqrt(1 - r2), x = px * cy - pz * sy, z = px * sy + pz * cy, sa = Math.atan2(x, z), aa = Math.abs(sa);
    const line = hairline(sp.line, aa) - 0.1 * Math.exp(-(((sa + 0.45) / 0.4) ** 2));
    let col, hair = py > line;
    if (sp.bald) hair = hair && (py < 0.42 && aa > 1.0);
    if (hair) { const sheen = Math.max(0, 1 - Math.abs(py - 0.72 - 0.05 * Math.sin(sa * 9)) / 0.07) * 0.65; col = [lerp(sp.hair[0], 255, sheen * 0.4), lerp(sp.hair[1], 200, sheen * 0.4), lerp(sp.hair[2], 160, sheen * 0.4)]; }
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
const rgb = (a, k = 1) => `rgb(${a[0] * k | 0},${a[1] * k | 0},${a[2] * k | 0})`;
// o.shag: 1 = long messy hair over the eyes, 0 = freshly cut
export function drawHead(c, sp, yaw, f, o = {}) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), shag = o.shag ?? 0, front = cy > -0.2, hairC = rgb(sp.hair);
  const ear = (s) => { const a = s * 1.6 + yaw; if (Math.abs(Math.sin(a)) < 0.45) return; shape(c, '#f3dccd', () => c.ellipse(R * Math.sin(a), -0.03, 0.035, 0.052, 0, 0, TAU), 0.016); };
  for (const s of [-1, 1]) if (Math.cos(s * 1.6 + yaw) <= 0) ear(s);
  if (shag > 0.02) shape(c, hairC, () => {             // long locks hanging behind the head
    c.moveTo(-R * 0.9, 0.1);
    for (const [x, y] of [[-1.28, -0.2], [-1.06, -0.14], [-1.1, -0.72], [-0.72, -0.42]]) c.lineTo(x * R, lerp(0.1, y * R, shag));
    c.lineTo(0, 0); c.lineTo(R * 0.72, lerp(0.1, -0.42 * R, shag));
    for (const [x, y] of [[1.1, -0.72], [1.06, -0.14], [1.26, -0.2]]) c.lineTo(x * R, lerp(0.1, y * R, shag));
    c.lineTo(R * 0.9, 0.1); }, 0.022);
  paintHead(sp, yaw); c.save(); c.scale(1, -1); c.drawImage(headC, -R, -R, 2 * R, 2 * R); c.restore();
  stroke(c, INK, 0.028, () => c.arc(0, 0, R, 0, TAU));
  for (const s of [-1, 1]) if (Math.cos(s * 1.6 + yaw) > 0) ear(s);
  const lid = Math.max(f.lid, o.blink ?? 0);
  for (const s of [-1, 1]) {
    if (f.blush > 0.02) on(c, yaw, s * 0.62, -0.2, () => { c.beginPath(); c.ellipse(0, 0, 0.055, 0.033, 0, 0, TAU); c.fillStyle = `rgba(240,70,85,${0.6 * f.blush})`; c.fill(); });
    on(c, yaw, s * 0.34, 0.07, () => {
      const winked = s > 0 && f.wink > 0.5;
      if (f.hap > 0.5 || winked) return stroke(c, INK, 0.021, () => c.arc(0, -0.014, 0.034, 0.45, 2.69));
      if (lid > 0.85) return stroke(c, INK, 0.018, () => c.arc(0, 0.014, 0.034, 3.7, 5.72));
      const rx = 0.037 * f.es, ry = 0.044 * f.es;
      c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip();
      const px = f.px * rx * 0.45, py = f.py * ry * 0.4;
      shape(c, INK, () => c.arc(px, py, 0.022 * (f.es > 1.15 ? 0.75 : 1), 0, TAU), 0); shape(c, '#fff', () => c.arc(px + 0.007, py + 0.009, 0.007, 0, TAU), 0);
      if (lid > 0.03) { const ly = ry - lid * 2 * ry; c.fillStyle = '#efd6c8'; c.fillRect(-rx, ly, 2 * rx, ry * 2); stroke(c, INK, 0.014, () => { c.moveTo(-rx, ly); c.lineTo(rx, ly); }); }
      c.restore(); stroke(c, INK, 0.013, () => c.ellipse(0, 0, rx, ry, 0, 0, TAU));
    });
    on(c, yaw, s * 0.34, 0.39 + f.by * 0.11 + (s > 0 ? f.bs * 0.1 : 0), () => stroke(c, sp.bald ? '#8d8a96' : INK, 0.027, () => { const t = f.ba * 0.026; c.moveTo(-0.048, -s * t - s * 0.004); c.quadraticCurveTo(0, 0.022, 0.048, s * t + s * 0.004); }));
    if (sp.glasses) on(c, yaw, s * 0.34, 0.07, () => { stroke(c, INK, 0.015, () => c.ellipse(0, 0, 0.062, 0.06, 0, 0, TAU)); stroke(c, 'rgba(255,255,255,.8)', 0.008, () => c.arc(0, 0, 0.045, 1.9, 2.8)); });
  }
  if (sp.glasses) on(c, yaw, 0, 0.09, () => stroke(c, INK, 0.012, () => { c.moveTo(-0.025, 0); c.quadraticCurveTo(0, 0.015, 0.025, 0); }));
  on(c, yaw, 0, sp.stache ? -0.5 : -0.42, () => {
    const w = 0.055 * f.mw, cyy = f.mc * 0.028, mid = -0.012 - f.mc * 0.024, open = f.mo * 0.085;
    const top = () => { c.moveTo(-w, cyy - 0.012); c.bezierCurveTo(-w * 0.4, mid - 0.012, w * 0.4, mid - 0.012, w, cyy - 0.012); };
    if (f.mo < 0.08) return stroke(c, INK, 0.017, top);
    c.save(); const path = () => { top(); c.bezierCurveTo(w * 0.7, mid - open - 0.02, -w * 0.7, mid - open - 0.02, -w, cyy - 0.012); };
    c.beginPath(); path(); c.fillStyle = '#6e1826'; c.fill(); c.clip(); shape(c, '#e4606c', () => c.ellipse(0, mid - open, w * 0.6, open * 0.45, 0, 0, TAU), 0); c.restore();
    c.beginPath(); path(); c.lineWidth = 0.015; c.strokeStyle = INK; c.stroke();
  });
  if (sp.stache) on(c, yaw, 0, -0.25, () => shape(c, sp.stache, () => { const l = f.mc * 0.012; c.moveTo(0, 0.02); c.bezierCurveTo(-0.05, 0.05, -0.08, -0.03, -0.135, 0.015 + l); c.bezierCurveTo(-0.11, -0.065 + l, -0.03, -0.05, 0, -0.016); c.bezierCurveTo(0.03, -0.05, 0.11, -0.065 + l, 0.135, 0.015 + l); c.bezierCurveTo(0.08, -0.03, 0.05, 0.05, 0, 0.02); }, 0.01));
  on(c, yaw, 0, -0.09, () => stroke(c, INK, 0.014, () => { c.moveTo(0.004 * sy, 0.018); c.quadraticCurveTo(0.03 * Math.sign(sy || 1), -0.012, 0, -0.016); }));
  // hair that stands out of the circle
  const off = sy * 0.06;
  if (sp.style === 'hero') {
    if (shag > 0.02) {
      const drop = (y) => lerp(R * 0.62, y, shag);
      shape(c, hairC, () => {                                 // mop on top, bangs over the eyes
        c.moveTo(-R * 1.04, 0.02);
        c.bezierCurveTo(-R * 1.3, R * 0.8, -R * 0.7, R * (1.1 + 0.35 * shag), -R * 0.25, R * (1.05 + 0.2 * shag));
        c.quadraticCurveTo(0, R * (1.1 + 0.45 * shag), R * 0.35, R * (1.02 + 0.18 * shag));
        c.bezierCurveTo(R * 0.8, R * (1.1 + 0.3 * shag), R * 1.3, R * 0.7, R * 1.04, 0.02);
        if (front) { c.lineTo(R * 0.74 + off, R * 0.45); for (const [x, y] of [[0.55, 0.02], [0.38, 0.34], [0.14, -0.05], [-0.04, 0.3], [-0.28, 0.0], [-0.42, 0.34], [-0.66, 0.06], [-0.76, 0.42]]) c.lineTo(x * R + off, drop(y * R)); }
        else { for (const [x, y] of [[0.7, -0.5], [0.4, -0.25], [0.1, -0.65], [-0.25, -0.3], [-0.6, -0.55]]) c.lineTo(x * R, drop(y * R)); }
        c.closePath(); }, 0.024);
      for (const x of [-0.5, -0.1, 0.32]) stroke(c, 'rgba(255,190,110,.6)', 0.012, () => { c.moveTo(x * R + off, R * 1.0); c.quadraticCurveTo(x * R + 0.05 + off, R * 0.7, x * R + 0.02 + off, drop(R * 0.35)); });
    }
    if (shag < 0.35) {                                         // neat swept quiff, mirrored when he faces left
      c.save(); c.globalAlpha = clamp((0.35 - shag) / 0.2); c.translate(off, 0); c.scale(sy >= 0 ? 1 : -1, 1);
      shape(c, hairC, () => { c.moveTo(-0.2, 0.14); c.bezierCurveTo(-0.22, 0.3, -0.05, 0.34, 0.08, 0.33); c.bezierCurveTo(0.2, 0.37, 0.27, 0.3, 0.24, 0.25); c.bezierCurveTo(0.27, 0.21, 0.23, 0.15, 0.19, 0.13); c.bezierCurveTo(0.06, 0.2, -0.08, 0.16, -0.2, 0.14); }, 0.022);
      stroke(c, 'rgba(255,205,130,.85)', 0.016, () => { c.moveTo(-0.12, 0.23); c.quadraticCurveTo(0, 0.32, 0.17, 0.29); });
      c.restore();
    }
  }
  if (sp.style === 'spiky') shape(c, hairC, () => { c.moveTo(-R * 0.92, R * 0.38); for (const [x, y] of [[-1.15, 0.85], [-0.62, 0.82], [-0.55, 1.35], [-0.15, 0.95], [0.12, 1.42], [0.36, 0.96], [0.78, 1.2], [0.7, 0.72], [1.1, 0.62], [0.9, 0.4]]) c.lineTo(x * R, y * R); c.quadraticCurveTo(0, R * 0.92, -R * 0.92, R * 0.38); }, 0.022);
  if (sp.phones) { stroke(c, INK, 0.07, () => c.arc(0, 0, R + 0.025, 0.35, Math.PI - 0.35)); stroke(c, '#35e0b0', 0.036, () => c.arc(0, 0, R + 0.025, 0.35, Math.PI - 0.35));
    for (const s of [-1, 1]) { const a = s * 1.6 + yaw; if (Math.cos(a) > -0.35) shape(c, '#35e0b0', () => c.ellipse(R * Math.sin(a) * 1.04, 0, 0.055, 0.09, 0, 0, TAU), 0.022); } }
}

/* ---------- body ---------- */
// pose: hip, spine, head, roll, yaw, fA/fB, hA/hB, tA/tB, kA/kB, eA/eB, f
export const stand = (x = 0, o = {}) => ({hip: [x, 0.778], spine: 0, head: 0, roll: 0, yaw: 0.45, fA: [x + 0.08, 0.035], fB: [x - 0.08, 0.035], tA: 0, tB: 0,
  hA: [x + 0.22, 0.77], hB: [x - 0.25, 0.76], kA: 1, kB: 1, eA: 1, eB: -1, f: FACES.neutral, ...o});
const STEP = 0.24;
function foot(x, i) {
  let u = (x / (4 * STEP) * 2 + i * 0.5) % 1; if (u < 0) u += 1;
  if (u < 0.5) return {dx: STEP / 2 - 2 * STEP * u, y: 0, down: true};
  const v = (u - 0.5) * 2; return {dx: -STEP / 2 + STEP * ease(v), y: Math.sin(Math.PI * v) * 0.085, down: false};
}
// walking: x is distance along the walking direction, w = 0 standing .. 1 walking
export function walk(x, w = 1, o = {}) {
  const ph = x / (2 * STEP) * TAU, a = foot(x, 0), b = foot(x, 1), sw = Math.cos(ph) * 0.12 * w, hy = 0.778 - 0.018 * (1 + Math.cos(ph * 2)) * w;
  return stand(x, {hip: [x, hy], spine: 0.05 * w, head: 0.03 * Math.sin(ph * 2) * w, roll: 0.05 * Math.sin(ph) * w, yaw: 0.85,
    fA: [x + lerp(0.08, a.dx, w), 0.035 + a.y * w], fB: [x + lerp(-0.08, b.dx, w), 0.035 + b.y * w], tA: a.down ? 0 : -0.25 * w, tB: b.down ? 0 : -0.25 * w,
    hA: [x + 0.2 - sw * 1.3, hy + 0.0 + Math.abs(sw) * 0.4], hB: [x - 0.24 + sw * 1.3, hy - 0.01 + Math.abs(sw) * 0.4], ...o});
}

// opt: {back, seated, cape, shag, blink, noNear} ; returns {head, handA, handB, near()}
function drawPersonOld(c, sp, p, opt = {}) {
  const s = p.spine, hip = p.hip, back = opt.back, neck = add(hip, s, TORSO + 0.03);
  const sh = (i) => { const b = add(hip, s, TORSO - 0.05); return [b[0] + (i ? -0.13 : 0.13), b[1]]; };
  const leg = (i) => {
    if (opt.seated) { const a = [hip[0] + (i ? -0.1 : 0.1), hip[1] - 0.05], e = i ? p.fB : p.fA, m = [(a[0] + e[0]) / 2 + (i ? -0.02 : 0.02), (a[1] + e[1]) / 2]; limb(c, a, m, e, 0.07, null, sp.legs[i ? 0 : 1]); shoe(c, e, 0, sp.shoe); return; }
    const a = [hip[0] + (i ? -0.07 : 0.07), hip[1]], r = solve(a, i ? p.fB : p.fA, THIGH, SHIN, i ? p.kB : p.kA); limb(c, a, r.mid, r.end, 0.066, null, sp.legs[i ? 0 : 1]); shoe(c, r.end, i ? p.tB : p.tA, sp.shoe);
  };
  const sleeve = sp.top === 'vest' ? null : sp.c1;
  const armPos = (i) => solve(sh(i), i ? p.hB : p.hA, UPPER, FORE, i ? p.eB : p.eA);
  const arm = (i) => { const r = armPos(i); limb(c, sh(i), r.mid, r.end, sleeve ? 0.072 : 0.048, sleeve, 'rgba(190,170,240,.6)'); hand(c, r.end, Math.atan2(r.end[1] - r.mid[1], r.end[0] - r.mid[0])); return r; };

  const farR = armPos(0); if (!opt.cape && !opt.hideFar) arm(0);
  leg(0); leg(1);
  c.save(); c.translate(hip[0], hip[1]); c.rotate(-s);
  const body = () => { c.moveTo(-0.13, 0.5); c.bezierCurveTo(-0.23, 0.47, -0.24, 0.18, -0.2, -0.03); c.quadraticCurveTo(0, -0.1, 0.2, -0.03); c.bezierCurveTo(0.25, 0.18, 0.23, 0.47, 0.13, 0.5); c.quadraticCurveTo(0, 0.55, -0.13, 0.5); };
  const base = {vest: '#f7ead2', suit: sp.c1, hoodie: sp.c1, sweater: sp.c1, cardigan: sp.c1}[sp.top];
  shape(c, base, body, 0); c.save(); c.beginPath(); body(); c.clip();
  if (sp.top === 'vest') {
    for (const k of back ? [] : [-1, 1]) { shape(c, C.vest, () => { c.moveTo(k * 0.12, 0.56); c.lineTo(k * 0.02, 0.24); c.lineTo(k * 0.012, -0.12); c.lineTo(k * 0.3, -0.12); c.lineTo(k * 0.3, 0.56); }, 0.012); }
    if (back) { c.fillStyle = C.vest; c.fillRect(-0.3, -0.2, 0.6, 0.66); }
    else { for (const h of [0.2, 0.12]) shape(c, C.gold, () => c.arc(0.045, h, 0.013, 0, TAU), 0.007); shape(c, '#0b5a4a', () => c.rect(0.07, 0.2, 0.1, 0.03), 0.009); stroke(c, C.gold, 0.012, () => { c.moveTo(0.05, 0.16); c.quadraticCurveTo(0.11, 0.08, 0.16, 0.17); }); }
  } else if (sp.top === 'suit') {
    if (!back) { shape(c, '#fff6e4', () => { c.moveTo(-0.08, 0.56); c.lineTo(0, 0.2); c.lineTo(0.08, 0.56); }, 0.012); shape(c, sp.c2, () => { c.moveTo(-0.022, 0.46); c.lineTo(0.022, 0.46); c.lineTo(0.035, 0.27); c.lineTo(0, 0.22); c.lineTo(-0.035, 0.27); c.closePath(); }, 0.01);
      for (const k of [-1, 1]) stroke(c, INK, 0.014, () => { c.moveTo(k * 0.09, 0.52); c.lineTo(k * 0.13, 0.4); c.lineTo(0, 0.18); }); shape(c, C.gold, () => c.arc(0, 0.1, 0.015, 0, TAU), 0.008); shape(c, '#fff6e4', () => c.rect(0.08, 0.28, 0.07, 0.025), 0.007); }
  } else if (sp.top === 'sweater') {
    for (const [y, h, col] of [[0.24, 0.085, sp.c2], [0.2, 0.022, '#fff3da'], [-0.1, 0.1, sp.c2]]) { c.fillStyle = col; c.fillRect(-0.3, y, 0.6, h); stroke(c, INK, 0.009, () => { c.moveTo(-0.3, y + h); c.lineTo(0.3, y + h); }); }
  } else if (sp.top === 'hoodie') {
    if (!back) { shape(c, '#5c2a8c', () => c.roundRect(-0.13, 0.02, 0.26, 0.15, 0.05), 0.014); for (const k of [-1, 1]) stroke(c, sp.c2, 0.016, () => { c.moveTo(k * 0.04, 0.47); c.lineTo(k * 0.05, 0.27); }); }
    else shape(c, '#5c2a8c', () => c.ellipse(0, 0.4, 0.13, 0.12, 0, 0, TAU), 0.016);
  } else if (sp.top === 'cardigan') {
    if (!back) { shape(c, sp.c2, () => { c.moveTo(-0.09, 0.56); c.lineTo(0, 0.12); c.lineTo(0.09, 0.56); }, 0.014); for (const y of [0.1, 0.03, -0.04]) shape(c, C.gold, () => c.arc(0.022, y, 0.014, 0, TAU), 0.008); }
  }
  const g = c.createLinearGradient(-0.23, 0, 0.23, 0); g.addColorStop(0, 'rgba(255,190,90,.30)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.62, 'rgba(40,20,90,0)'); g.addColorStop(0.66, 'rgba(40,20,90,.28)'); g.addColorStop(0.93, 'rgba(40,20,90,.36)'); g.addColorStop(1, 'rgba(120,180,255,.75)'); c.fillStyle = g; c.fillRect(-0.3, -0.2, 0.6, 0.8);
  c.restore(); shape(c, null, body, 0.026);
  if (!back && (sp.top === 'vest' || sp.top === 'suit')) for (const k of [-1, 1]) shape(c, '#fff6e4', () => { c.moveTo(0, 0.47); c.lineTo(k * 0.11, 0.54); c.lineTo(k * 0.085, 0.44); c.closePath(); }, 0.012);
  if (!back && sp.top === 'vest') { for (const k of [-1, 1]) shape(c, C.red, () => { c.moveTo(0, 0.44); c.quadraticCurveTo(k * 0.05, 0.5, k * 0.095, 0.485); c.lineTo(k * 0.09, 0.395); c.quadraticCurveTo(k * 0.05, 0.4, 0, 0.44); }, 0.012); shape(c, '#8e0d18', () => c.arc(0, 0.44, 0.022, 0, TAU), 0.01); }
  if (sp.apron) {
    shape(c, '#8d4223', () => { c.moveTo(-0.19, 0.05); c.lineTo(0.19, 0.05); c.quadraticCurveTo(0.215, -0.08, 0.215, -0.23); c.quadraticCurveTo(0, -0.265, -0.215, -0.23); c.quadraticCurveTo(-0.215, -0.08, -0.19, 0.05); }, 0.022);
    stroke(c, INK, 0.044, () => { c.moveTo(-0.195, 0.05); c.quadraticCurveTo(0, 0.025, 0.195, 0.05); }); stroke(c, '#d8872f', 0.024, () => { c.moveTo(-0.195, 0.05); c.quadraticCurveTo(0, 0.025, 0.195, 0.05); });
    if (!back) { for (const [px, col] of [[0.005, '#e8f0fa'], [0.045, '#2b2b3c'], [0.085, '#f2a516']]) { stroke(c, INK, 0.028, () => { c.moveTo(px, -0.08); c.lineTo(px + 0.01, -0.01); }); stroke(c, col, 0.014, () => { c.moveTo(px, -0.08); c.lineTo(px + 0.01, -0.01); }); } shape(c, '#5d2616', () => c.roundRect(-0.035, -0.165, 0.17, 0.1, 0.02), 0.012); }
  }
  c.restore();
  if (opt.cape) {                                             // hair-cutting cape
    const top = neck[1] + 0.01, bot = hip[1] - 0.16, x = hip[0];
    const cp = () => { c.moveTo(x - 0.09, top); c.bezierCurveTo(x - 0.22, top - 0.05, x - 0.25, top - 0.3, x - 0.32, bot); c.quadraticCurveTo(x - 0.16, bot - 0.05, x, bot); c.quadraticCurveTo(x + 0.16, bot + 0.05, x + 0.32, bot); c.bezierCurveTo(x + 0.25, top - 0.3, x + 0.22, top - 0.05, x + 0.09, top); c.closePath(); };
    shape(c, '#eef2ff', cp, 0); c.save(); c.beginPath(); cp(); c.clip(); for (let i = -5; i <= 5; i++) stroke(c, '#d3141f', 0.022, () => { c.moveTo(x + i * 0.025, top); c.lineTo(x + i * 0.085, bot - 0.1); });
    const g2 = c.createLinearGradient(x - 0.32, 0, x + 0.32, 0); g2.addColorStop(0, 'rgba(255,190,90,.25)'); g2.addColorStop(0.55, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(50,40,130,.4)'); c.fillStyle = g2; c.fillRect(x - 0.4, bot - 0.1, 0.8, 1); c.restore(); shape(c, null, cp, 0.026);
  }
  let nearR = armPos(1);
  const near = () => { arm(1); };
  const hc = add(neck, p.head, R - 0.07);
  if (!opt.cape && !opt.noNear && !back) near();
  c.save(); c.translate(hc[0], hc[1]); c.rotate(-p.roll); drawHead(c, sp, back ? Math.PI + (p.yaw - 0) * 0.2 : p.yaw, p.f, opt); c.restore();
  if (back && !opt.cape && !opt.noNear) near();
  return {head: hc, handA: farR.end, handB: nearR.end, near, drawFar: () => arm(0)};
}

/* ---------- the Nandu people in this film ---------- */
const K = 0.00085;                                     // metres per unit: their shoulders and head match the old poses
const hex = (a) => '#' + a.map((v) => v.toString(16).padStart(2, '0')).join('');
const PART = new Map([
  [CAST.hero, {who: 'mani', o: {top: 'tee', c1: '#f2a516', c2: '#1f3b8f', pattern: 'stripes', leg: '#5f86c8', shoe: '#d3141f', cuff: '#1f3b8f'}}],
  [CAST.barber, {who: 'nanna', o: {top: 'apron', c1: '#f7ead2', c2: '#8d4223', leg: '#7468a8', shoe: '#3b1c16', cuff: '#e8d9bc'}}],
  [CAST.suit, {who: 'vijay', o: {top: 'suit', c1: '#27356e', c2: '#d3141f', leg: '#4a5694', shoe: '#17121c', cuff: '#c8cde0'}, glass: 'square'}],
  [CAST.chill, {who: 'pushpa', o: {top: 'hoodie', c1: '#7b3fb5', c2: '#35e0b0', leg: '#7d8798', shoe: '#f2f2f2', cuff: '#35e0b0'}, glass: null}],
  [CAST.reader, {who: 'amma', o: {top: 'saree', bottom: 'saree', c1: '#9a4a2c', c2: '#f4dcae', sleeve: '#9a4a2c', cuff: '#fff0d6', zari: '#9a4a2c'}}],
]);
function faceOf(f) {
  const eyes = f.wink > 0.5 ? 'wink' : f.hap > 0.5 ? 'happy' : f.lid > 0.85 ? 'shut' : f.lid > 0.3 ? 'half' : f.es > 1.15 ? 'wide' : 'open';
  let mouth = f.mc > 0.55 ? 'smile' : f.mc < -0.1 ? 'frown' : f.mc > 0.2 ? 'smile' : 'flat', talk = 0;
  if (f.mo > 0.6 && f.mc < 0.4) mouth = 'o'; else if (f.mo > 0.35 && f.mc > 0.8) mouth = 'laugh'; else if (f.mo > 0.08) talk = Math.min(1, f.mo * 1.4);
  return {face: {eyes, mouth, brow: f.ba, up: f.by * 50, px: f.px, py: -f.py, sweat: f.sweat > 0.5 ? 1 : 0, blush: f.blush > 0.4 ? 1 : 0}, talk};
}
// the long uncut mop, in the same shapes as before (head units: R = 0.25, y up)
function mop(c, yaw, shag, back) {
  const hairC = '#241915', sy = Math.sin(yaw), off = sy * 0.06, drop = (y) => lerp(R * 0.62, y, shag), front = !back;
  c.save(); c.scale(1490, -1490); c.lineJoin = c.lineCap = 'round';
  shape(c, hairC, () => {
    c.moveTo(-R * 1.1, 0.02);
    c.bezierCurveTo(-R * 1.35, R * 0.9, -R * 0.7, R * (1.3 + 0.35 * shag), -R * 0.25, R * (1.35 + 0.2 * shag));
    c.quadraticCurveTo(0, R * (1.4 + 0.45 * shag), R * 0.35, R * (1.32 + 0.18 * shag));
    c.bezierCurveTo(R * 0.8, R * (1.3 + 0.3 * shag), R * 1.35, R * 0.8, R * 1.1, 0.02);
    if (front) { c.lineTo(R * 0.84 + off, R * 0.45); for (const [x, y] of [[0.65, 0.12], [0.46, 0.5], [0.2, 0.26], [-0.04, 0.55], [-0.3, 0.28], [-0.46, 0.55], [-0.7, 0.14], [-0.86, 0.45]]) c.lineTo(x * R + off, drop(y * R)); }
    else for (const [x, y] of [[0.7, -0.6], [0.4, -0.35], [0.1, -0.75], [-0.25, -0.4], [-0.6, -0.65]]) c.lineTo(x * R, drop(y * R));
    c.closePath(); }, 0.022);
  for (const x of [-0.5, -0.1, 0.32]) stroke(c, 'rgba(255,190,110,.35)', 0.012, () => { c.moveTo(x * R + off, R * 1.25); c.quadraticCurveTo(x * R + 0.05 + off, R * 0.95, x * R + 0.02 + off, drop(R * 0.6)); });
  c.restore();
}
function locks(c, shag) {
  c.save(); c.scale(1490, -1490); c.lineJoin = 'round';
  shape(c, '#241915', () => { c.moveTo(-R * 1.05, 0.1); for (const [x, y] of [[-1.5, -0.4], [-1.22, -0.34], [-1.25, -1.0], [-0.8, -0.62]]) c.lineTo(x * R, lerp(0.1, y * R, shag)); c.lineTo(0, 0); c.lineTo(R * 0.8, lerp(0.1, -0.62 * R, shag)); for (const [x, y] of [[1.25, -1.0], [1.22, -0.34], [1.5, -0.4]]) c.lineTo(x * R, lerp(0.1, y * R, shag)); c.lineTo(R * 1.05, 0.1); }, 0.022);
  c.restore();
}
function cape(c, neckY, hipY, x) {
  const top = neckY, bot = hipY - 0.2;
  const cp = () => { c.moveTo(x - 0.12, top); c.bezierCurveTo(x - 0.3, top - 0.05, x - 0.32, top - 0.3, x - 0.4, bot); c.quadraticCurveTo(x - 0.2, bot - 0.05, x, bot); c.quadraticCurveTo(x + 0.2, bot + 0.05, x + 0.4, bot); c.bezierCurveTo(x + 0.32, top - 0.3, x + 0.3, top - 0.05, x + 0.12, top); c.closePath(); };
  shape(c, '#eef2ff', cp, 0); c.save(); c.beginPath(); cp(); c.clip(); for (let i = -5; i <= 5; i++) stroke(c, '#d3141f', 0.026, () => { c.moveTo(x + i * 0.03, top); c.lineTo(x + i * 0.105, bot - 0.1); });
  c.restore(); shape(c, null, cp, 0.022);
}
export function drawPerson(c, sp, p, opt = {}) {
  const part = PART.get(sp) ?? PART.get(CAST.hero), shag = opt.shag ?? 0, back = !!opt.back;
  const person = {...wear(part.who), outfit: {...part.o, ...(shag > 0.35 ? {hat: 'story'} : {})}, ...(part.glass !== undefined ? {glass: part.glass} : {}), height: 1};
  const hip = p.hip, yaw = Math.max(-0.8, Math.min(0.8, p.yaw / 1.15));
  const dy = (0.778 - hip[1]) / K * 0.6 - 90;
  let r = rest({dx: hip[0] / K, dy, crouch: clamp(dy / 320, 0, 1), lean: p.spine * 0.55, tilt: (p.head + p.roll) * 0.6, yaw, back, blink: opt.blink ?? 0, ...faceOf(p.f)});
  const narrow = 1 - 0.22 * Math.abs(yaw);
  for (const [S, f] of [['R', p.fA], ['L', p.fB]]) r['f' + S] = [(f[0] - hip[0] * 0.2) / K / narrow, -78 - (f[1] - 0.035) / K];
  for (const [S, h, e, d] of [['R', p.hA, p.eA, 1], ['L', p.hB, p.eB, -1]]) {
    const dx = h[0] - hip[0] - d * 0.23, up = h[1] - 0.77;
    r['bend' + S] = -(e ?? d);
    if (Math.hypot(dx, up) > 0.14) r = reach(r, S, [h[0] / K, -h[1] / K], h[1] > 1.2 ? 'open' : 'rest');
    else r['w' + S] = [r['w' + S][0] + dx / K, r['w' + S][1] - up / K];
  }
  const neckY = 1290 * K - dy * K;
  r.behindHead = shag > 0.02 && !back ? (g) => locks(g, shag) : null;
  r.onHead = shag > 0.02 ? (g) => mop(g, p.yaw, shag, back) : null;
  r.over = opt.cape ? (g) => { g.save(); g.scale(1 / K, -1 / K); cape(g, neckY - 0.02, hip[1], hip[0]); g.restore(); } : null;
  const draw = (extra) => { c.save(); c.scale(K, -K); const J = drawMani(c, person, {...r, ...extra}, 0, {ground: false}); c.restore(); return J; };
  const J = draw(opt.hideFar ? {skipArm: 'R'} : {});
  const m = (v) => [v[0] * K, -v[1] * K];
  return {head: m(J.head), handA: m(J.handR), handB: m(J.handL), near: () => {}, drawFar: () => { if (opt.hideFar) draw({onlyArm: 'R'}); return {end: m(J.handR)}; }};
}
