// The stickman: big round hand-drawn head, bean body with a curved hip, thin black limbs, dot hands. All our own cast.
import {drawNandu} from '../assets3d/nandu/stickman.js';
export const TAU = Math.PI * 2, INK = '#17101a';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const span = (t, a, b) => ease((t - a) / (b - a));

const path = (c, f) => { c.beginPath(); f(); };
export function shape(c, fill, f, lw = 0.026, ink = INK) { path(c, f); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
export function line(c, color, lw, f) { path(c, f); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
const dot = (c, x, y, r, fill = INK) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
const oval = (c, x, y, rx, ry, fill, rot = 0, lw = 0, ink = INK) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } };

/* ---------- faces ---------- */
const F = (o) => ({eye: 'open', brow: 0, up: 0, mouth: 'smile', talk: 0, tears: 0, sweat: 0, px: 0, py: 0, ...o});
export const FACE = {
  neutral: F({}), flat: F({mouth: 'flat'}), calm: F({eye: 'line', mouth: 'smile'}), smug: F({eye: 'half', brow: -0.3, mouth: 'smirk'}),
  laugh: F({eye: 'happy', up: 0.6, mouth: 'laugh'}), cry: F({eye: 'happy', up: 0.8, mouth: 'laugh', tears: 1}),
  angry: F({brow: 1, mouth: 'frown'}), shout: F({brow: 1, mouth: 'laugh'}), shock: F({eye: 'wide', up: 1, mouth: 'o'}),
  scared: F({eye: 'wide', up: 0.8, brow: -0.9, mouth: 'wail', sweat: 1}), sad: F({brow: -0.8, mouth: 'frown'}),
  sleep: F({eye: 'sleep', mouth: 'small'}), proud: F({eye: 'happy', mouth: 'smirk'}), wink: F({eye: 'wink', mouth: 'smirk'}), sneak: F({eye: 'half', brow: 0.6, mouth: 'smirk'}),
};
export const face = (name, o = {}) => ({...FACE[name], ...o});

function drawFace(c, f, fx) {
  const ex = 0.088, ey = 0.0;
  for (const s of [-1, 1]) {
    const x = fx + s * ex, kind = f.eye === 'wink' ? (s > 0 ? 'happy' : 'open') : f.eye;
    if (kind === 'open') oval(c, x + f.px * 0.015, ey + f.py * 0.015, 0.028, 0.04, INK);
    else if (kind === 'wide') { oval(c, x, ey + 0.005, 0.055, 0.062, '#fff', 0, 0.016); dot(c, x + f.px * 0.022, ey + f.py * 0.022, 0.018); }
    else if (kind === 'half') { oval(c, x + f.px * 0.015, ey - 0.008, 0.028, 0.026, INK); line(c, INK, 0.024, () => { c.moveTo(x - 0.05, ey + 0.016); c.lineTo(x + 0.05, ey + 0.016); }); }
    else if (kind === 'line') line(c, INK, 0.026, () => { c.moveTo(x - 0.045, ey); c.lineTo(x + 0.045, ey); });
    else if (kind === 'sleep') line(c, INK, 0.024, () => c.arc(x, ey + 0.03, 0.048, -2.45, -0.69));
    else line(c, INK, 0.028, () => c.arc(x, ey - 0.028, 0.045, 0.6, 2.54));
    const by = ey + 0.082 + f.up * 0.04, tilt = f.brow * 0.03;
    line(c, INK, 0.033, () => { c.moveTo(x - 0.045 * s, by - tilt); c.lineTo(x + 0.045 * s, by + tilt); });
    if (f.tears) { c.save(); for (let k = 0; k < 2; k++) shape(c, '#7fd0ff', () => { const tx = x + s * (0.075 + k * 0.05), ty = ey - 0.04 - k * 0.05; c.moveTo(tx, ty + 0.045); c.quadraticCurveTo(tx + 0.03, ty - 0.02, tx, ty - 0.025); c.quadraticCurveTo(tx - 0.03, ty - 0.02, tx, ty + 0.045); }, 0.012); c.restore(); }
  }
  const my = -0.108, x = fx;
  let m = f.mouth, open = f.talk;
  if (open > 0.05) { oval(c, x, my, 0.048 + open * 0.012, 0.012 + open * 0.045, '#5a1020', 0, 0.02); if (open > 0.45) oval(c, x, my - open * 0.026, 0.03, 0.014, '#e0606c'); }
  else if (m === 'smile') line(c, INK, 0.022, () => c.arc(x, my + 0.05, 0.062, -2.2, -0.94));
  else if (m === 'flat') line(c, INK, 0.022, () => { c.moveTo(x - 0.04, my); c.lineTo(x + 0.04, my); });
  else if (m === 'small') oval(c, x, my, 0.018, 0.022, '#5a1020', 0, 0.014);
  else if (m === 'smirk') line(c, INK, 0.023, () => { c.moveTo(x - 0.05, my - 0.004); c.quadraticCurveTo(x + 0.01, my - 0.03, x + 0.065, my + 0.022); });
  else if (m === 'frown') line(c, INK, 0.023, () => c.arc(x, my - 0.055, 0.055, 0.93, 2.21));
  else if (m === 'o') oval(c, x, my - 0.012, 0.035, 0.048, '#5a1020', 0, 0.02);
  else { const w = m === 'wail' ? 0.075 : 0.1, h = m === 'wail' ? 0.08 : 0.085;
    shape(c, '#5a1020', () => { if (m === 'wail') c.ellipse(x, my - 0.02, w, h * 0.7, 0, 0, TAU); else { c.moveTo(x - w, my + 0.025); c.quadraticCurveTo(x, my + 0.012, x + w, my + 0.025); c.bezierCurveTo(x + w * 0.75, my - h, x - w * 0.75, my - h, x - w, my + 0.025); } }, 0.022);
    oval(c, x, my - h * 0.5, w * 0.45, 0.018, '#e0606c'); }
  if (f.sweat) for (const [sx, sy] of [[-0.25, 0.1], [0.27, 0.04]]) shape(c, '#8fd8ff', () => { c.moveTo(sx, sy + 0.06); c.quadraticCurveTo(sx + 0.04, sy - 0.03, sx, sy - 0.03); c.quadraticCurveTo(sx - 0.04, sy - 0.03, sx, sy + 0.06); }, 0.013);
}

// head outline: round, a little wider than tall, with a slight hand-drawn wobble
function headPath(c) { const n = 64; c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + 0.014 * Math.sin(a * 3 + 1) + 0.008 * Math.sin(a * 5 + 4); const x = Math.cos(a) * 0.295 * k, y = Math.sin(a) * 0.27 * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }

function hats(c, sp, yaw, back) {
  const o = yaw * 0.03; c.save(); c.translate(o, sp.hat === 'bun' ? 0 : 0.048);
  if (sp.hat === 'beanie') {
    shape(c, '#d9542b', () => { c.moveTo(-0.285, 0.12); c.bezierCurveTo(-0.31, 0.4, -0.05, 0.47, 0.1, 0.39); c.bezierCurveTo(0.24, 0.33, 0.29, 0.22, 0.28, 0.13); c.quadraticCurveTo(0, 0.24, -0.285, 0.12); }, 0.03);
    shape(c, '#f2a83a', () => { c.moveTo(-0.295, 0.095); c.quadraticCurveTo(0, 0.215, 0.292, 0.105); c.lineTo(0.282, 0.172); c.quadraticCurveTo(0, 0.28, -0.29, 0.162); }, 0.026);
    for (let i = -4; i <= 4; i++) line(c, 'rgba(120,50,10,.6)', 0.013, () => { c.moveTo(i * 0.058, 0.158 + (16 - i * i) * 0.0036); c.lineTo(i * 0.058, 0.212 + (16 - i * i) * 0.0034); });
    oval(c, -0.02, 0.45, 0.058, 0.055, '#f2a83a', 0, 0.024); line(c, 'rgba(255,220,180,.75)', 0.022, () => { c.moveTo(-0.22, 0.27); c.quadraticCurveTo(-0.16, 0.36, -0.05, 0.38); });
  } else if (sp.hat === 'top') {
    oval(c, 0, 0.21, 0.31, 0.055, (sp.hatC ?? '#17493c'), -0.06, 0.028);
    shape(c, (sp.hatC ?? '#17493c'), () => { c.moveTo(-0.185, 0.215); c.lineTo(-0.2, 0.56); c.quadraticCurveTo(0, 0.61, 0.19, 0.545); c.lineTo(0.18, 0.2); c.quadraticCurveTo(0, 0.17, -0.185, 0.215); }, 0.03);
    shape(c, sp.band ?? '#e5b13a', () => { c.moveTo(-0.188, 0.235); c.quadraticCurveTo(0, 0.2, 0.181, 0.225); c.lineTo(0.183, 0.3); c.quadraticCurveTo(0, 0.275, -0.191, 0.31); }, 0.018);
    line(c, 'rgba(225,235,255,.4)', 0.026, () => { c.moveTo(-0.14, 0.36); c.lineTo(-0.15, 0.52); });
  } else if (sp.hat === 'brim') {
    oval(c, 0, 0.19, 0.4, 0.065, sp.hatC, -0.05, 0.028);
    shape(c, sp.hatC, () => { c.moveTo(-0.2, 0.2); c.bezierCurveTo(-0.23, 0.43, -0.1, 0.45, 0, 0.38); c.bezierCurveTo(0.1, 0.45, 0.23, 0.43, 0.2, 0.19); c.quadraticCurveTo(0, 0.17, -0.2, 0.2); }, 0.028);
    shape(c, sp.band, () => { c.moveTo(-0.208, 0.215); c.quadraticCurveTo(0, 0.185, 0.206, 0.205); c.lineTo(0.208, 0.268); c.quadraticCurveTo(0, 0.25, -0.213, 0.278); }, 0.016);
  } else if (sp.hat === 'cap') {
    shape(c, sp.capC ?? '#2f55b8', () => { c.moveTo(-0.26, 0.15); c.bezierCurveTo(-0.24, 0.39, 0.24, 0.39, 0.26, 0.15); c.quadraticCurveTo(0, 0.2, -0.26, 0.15); }, 0.028);
    shape(c, sp.brimC ?? '#14213f', () => { c.moveTo(-0.27, 0.145); c.quadraticCurveTo(0, 0.2, 0.27, 0.145); c.quadraticCurveTo(0.12 + yaw * 0.2, 0.08, -0.27, 0.145); }, 0.022);
    if (!sp.capC) dot(c, 0, 0.245, 0.03, '#ffd24a');
  } else if (sp.hat === 'wig') {
    for (const [x, y, r] of [[-0.22, 0.18, 0.1], [-0.09, 0.25, 0.115], [0.07, 0.26, 0.115], [0.2, 0.2, 0.105], [-0.3, 0.05, 0.085], [0.3, 0.06, 0.085], [-0.32, -0.08, 0.07], [0.32, -0.07, 0.07]]) { oval(c, x, y, r, r * 0.9, '#efeae0', 0, 0.022); line(c, 'rgba(110,100,120,.6)', 0.012, () => c.arc(x, y, r * 0.5, 0.4, 4.2)); }
  } else if (sp.hat === 'bonnet') {
    shape(c, sp.hatC, () => { c.moveTo(-0.31, -0.02); c.bezierCurveTo(-0.38, 0.38, 0.36, 0.42, 0.32, -0.02); c.lineTo(0.27, 0.07); c.bezierCurveTo(0.2, 0.29, -0.2, 0.29, -0.27, 0.07); }, 0.028);
    line(c, sp.band, 0.026, () => { c.moveTo(-0.28, 0.12); c.bezierCurveTo(-0.18, 0.32, 0.18, 0.32, 0.28, 0.12); });
  } else if (sp.hat === 'kabuto') {
    c.translate(0, -0.048);
    if (sp.horns === 'wide') for (const d of [-1, 1]) shape(c, '#f2c23c', () => { c.moveTo(d * 0.04, 0.25); c.bezierCurveTo(d * 0.14, 0.34, d * 0.27, 0.42, d * 0.30, 0.62); c.bezierCurveTo(d * 0.18, 0.5, d * 0.09, 0.43, d * 0.015, 0.36); }, 0.022);
    shape(c, sp.helm, () => { c.moveTo(-0.3, 0.15); c.bezierCurveTo(-0.31, 0.46, 0.31, 0.46, 0.3, 0.15); c.quadraticCurveTo(0, 0.23, -0.3, 0.15); }, 0.03);
    for (const k of [-0.17, 0, 0.17]) line(c, 'rgba(255,255,255,.28)', 0.012, () => { c.moveTo(k, 0.2); c.quadraticCurveTo(k * 0.8, 0.31, k * 0.35, 0.372); });
    shape(c, sp.trim, () => { c.moveTo(-0.325, 0.13); c.quadraticCurveTo(0, 0.235, 0.325, 0.13); c.lineTo(0.31, 0.185); c.quadraticCurveTo(0, 0.29, -0.31, 0.185); }, 0.024);
    oval(c, 0, 0.375, 0.04, 0.028, sp.trim, 0, 0.018);
    if (sp.horns === 'moon' && !back) shape(c, '#f2c23c', () => { c.moveTo(-0.17, 0.47); c.bezierCurveTo(-0.16, 0.2, 0.16, 0.2, 0.17, 0.47); c.bezierCurveTo(0.09, 0.33, -0.09, 0.33, -0.17, 0.47); }, 0.022);
  } else if (sp.hat === 'jingasa') {
    c.translate(0, -0.048);
    shape(c, sp.helm, () => { c.moveTo(-0.43, 0.14); c.quadraticCurveTo(-0.12, 0.25, 0, 0.47); c.quadraticCurveTo(0.12, 0.25, 0.43, 0.14); c.quadraticCurveTo(0, 0.23, -0.43, 0.14); }, 0.03);
    line(c, sp.trim, 0.025, () => { c.moveTo(-0.26, 0.215); c.quadraticCurveTo(0, 0.28, 0.26, 0.215); });
    line(c, 'rgba(255,255,255,.35)', 0.018, () => { c.moveTo(-0.27, 0.19); c.quadraticCurveTo(-0.09, 0.27, -0.02, 0.4); });
  } else if (sp.hat === 'helmet') {
    c.translate(0, -0.03);
    oval(c, 0, 0.17, 0.37, 0.05, sp.trim, -0.03, 0.026);
    shape(c, sp.helm, () => { c.moveTo(-0.31, 0.17); c.bezierCurveTo(-0.33, 0.5, 0.33, 0.5, 0.31, 0.17); c.quadraticCurveTo(0, 0.23, -0.31, 0.17); }, 0.03);
    line(c, 'rgba(255,255,255,.35)', 0.02, () => { c.moveTo(-0.2, 0.27); c.quadraticCurveTo(-0.14, 0.4, -0.02, 0.43); });
    shape(c, sp.trim, () => c.rect(-0.325, 0.19, 0.65, 0.045), 0.016);
    dot(c, 0, 0.215, 0.022, '#ffd24a');
  } else if (sp.hat === 'bun') {
    oval(c, 0, 0.34, 0.11, 0.095, sp.hair, 0, 0.026);
  }
  c.restore();
}

/* ---------- limbs ---------- */
function ik(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3; const ux = dx / d, uy = dy / d; d = clamp(d, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return [[a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend], [a[0] + ux * d, a[1] + uy * d]]; }
const limb = (c, a, j, b, w = 0.042) => line(c, INK, w, () => { c.moveTo(...a); c.quadraticCurveTo(lerp(j[0], (a[0] + b[0]) / 2, -0.12), lerp(j[1], (a[1] + b[1]) / 2, -0.12), b[0], b[1]); });

/* ---------- body: painted bean with a curved hip ---------- */
function bodyPath(c) { c.beginPath(); c.moveTo(-0.115, 0.47); c.bezierCurveTo(-0.19, 0.42, -0.225, 0.22, -0.22, 0.08); c.bezierCurveTo(-0.215, -0.1, 0.205, -0.11, 0.215, 0.08); c.bezierCurveTo(0.22, 0.24, 0.18, 0.42, 0.11, 0.47); c.closePath(); }
function body(c, sp, back) {
  c.save(); bodyPath(c); c.clip();
  c.fillStyle = sp.c1; c.fillRect(-0.3, -0.2, 0.6, 0.75);
  const k = sp.top;
  if (k === 'overalls') {
    shape(c, sp.c2, () => { c.moveTo(-0.3, -0.2); c.lineTo(-0.3, 0.13); c.lineTo(-0.12, 0.15); c.lineTo(-0.11, 0.31); c.lineTo(0.12, 0.31); c.lineTo(0.12, 0.15); c.lineTo(0.3, 0.13); c.lineTo(0.3, -0.2); }, 0.016);
    for (const s of [-1, 1]) { line(c, sp.c2, 0.045, () => { c.moveTo(s * 0.105, 0.3); c.lineTo(s * 0.15, 0.5); }); dot(c, s * 0.088, 0.275, 0.019, '#ffd24a'); }
    shape(c, '#c8443a', () => c.rect(0.05, 0.02, 0.095, 0.085), 0.013); line(c, '#ffe9c9', 0.007, () => c.rect(0.062, 0.032, 0.071, 0.061));
    line(c, 'rgba(255,255,255,.55)', 0.007, () => { c.moveTo(-0.08, 0.2); c.lineTo(0.09, 0.2); c.lineTo(0.09, 0.26); c.lineTo(-0.08, 0.26); c.closePath(); });
  } else if (k === 'coat') {
    shape(c, '#f6efe0', () => { c.moveTo(-0.09, 0.52); c.lineTo(0, 0.2); c.lineTo(0.09, 0.52); }, 0.016);
    shape(c, sp.c2, () => { c.moveTo(-0.025, 0.43); c.lineTo(0.025, 0.43); c.lineTo(0.04, 0.27); c.lineTo(0, 0.22); c.lineTo(-0.04, 0.27); }, 0.013);
    line(c, INK, 0.013, () => { c.moveTo(0, 0.2); c.lineTo(0, -0.1); }); for (const y of [0.13, 0.04]) dot(c, 0.035, y, 0.018, '#ffd24a');
    for (const s of [-1, 1]) line(c, INK, 0.012, () => { c.moveTo(s * 0.1, 0.47); c.lineTo(s * 0.045, 0.28); c.lineTo(0, 0.2); });
  } else if (k === 'badge') {
    line(c, INK, 0.013, () => { c.moveTo(0, 0.5); c.lineTo(0, 0.05); });
    c.fillStyle = sp.c2; c.fillRect(-0.3, -0.03, 0.6, 0.08); shape(c, '#ffd24a', () => c.rect(-0.035, -0.018, 0.07, 0.055), 0.012);
    shape(c, '#ffd24a', () => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.026 : 0.062; const x = -0.095 + Math.cos(a) * r, y = 0.28 + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } }, 0.012);
  } else if (k === 'uniform') {
    c.fillStyle = sp.c2; c.fillRect(-0.3, -0.02, 0.6, 0.065); for (const y of [0.35, 0.26, 0.17]) dot(c, 0, y, 0.022, '#ffd24a'); line(c, '#ffd24a', 0.02, () => { c.moveTo(-0.14, 0.47); c.lineTo(0.14, 0.47); });
  } else if (k === 'stripes') {
    c.fillStyle = sp.c2; for (let y = -0.05; y < 0.5; y += 0.11) c.fillRect(-0.3, y, 0.6, 0.05); c.fillStyle = '#2a1c22'; c.fillRect(-0.3, -0.2, 0.6, 0.22);
  } else if (k === 'waistcoat') {
    for (const sd of [-1, 1]) shape(c, sp.c2, () => { c.moveTo(sd * 0.3, -0.2); c.lineTo(sd * 0.3, 0.5); c.lineTo(sd * 0.1, 0.5); c.lineTo(sd * 0.012, 0.2); c.lineTo(sd * 0.012, -0.2); }, 0.016);
    for (const y of [0.15, 0.07, -0.01]) dot(c, 0.045, y, 0.017, '#ffd24a'); line(c, '#e5b13a', 0.01, () => { c.moveTo(0.04, 0.08); c.quadraticCurveTo(0.12, -0.0, 0.18, 0.09); });
    shape(c, '#b83a2e', () => { c.moveTo(-0.07, 0.47); c.lineTo(0.07, 0.47); c.lineTo(0.02, 0.4); c.lineTo(0.045, 0.3); c.lineTo(-0.045, 0.3); c.lineTo(-0.02, 0.4); }, 0.014);
  } else if (k === 'robe') {
    shape(c, sp.c2, () => { c.moveTo(-0.11, 0.52); c.lineTo(-0.03, 0.02); c.lineTo(0.03, 0.02); c.lineTo(0.11, 0.52); }, 0.016);
    shape(c, '#fffaf0', () => { c.moveTo(-0.05, 0.48); c.lineTo(0.05, 0.48); c.lineTo(0.065, 0.28); c.lineTo(0.005, 0.37); c.lineTo(-0.065, 0.28); }, 0.014);
  } else if (k === 'apron') {
    shape(c, sp.c2, () => { c.moveTo(-0.15, 0.3); c.lineTo(0.15, 0.3); c.lineTo(0.2, -0.2); c.lineTo(-0.2, -0.2); }, 0.016); line(c, sp.c2, 0.03, () => { c.moveTo(-0.13, 0.3); c.lineTo(-0.09, 0.5); c.moveTo(0.13, 0.3); c.lineTo(0.09, 0.5); }); line(c, 'rgba(60,20,10,.4)', 0.012, () => { c.moveTo(-0.08, 0.1); c.lineTo(0.08, 0.1); });
  } else if (k === 'chai') {
    // checked lungi tied at the waist, buttoned shirt, red gamcha over one shoulder
    c.fillStyle = sp.c2; c.fillRect(-0.3, -0.2, 0.6, 0.33);
    for (let x = -0.22; x < 0.25; x += 0.085) line(c, 'rgba(255,255,255,.38)', 0.012, () => { c.moveTo(x, -0.2); c.lineTo(x, 0.13); });
    for (let y = -0.055; y < 0.12; y += 0.065) line(c, 'rgba(255,214,90,.55)', 0.012, () => { c.moveTo(-0.3, y); c.lineTo(0.3, y); });
    shape(c, '#e9b83c', () => c.rect(-0.3, 0.115, 0.6, 0.045), 0.015);
    line(c, INK, 0.012, () => { c.moveTo(0.015, 0.16); c.lineTo(0.015, 0.48); }); for (const y of [0.22, 0.31, 0.4]) dot(c, 0.05, y, 0.015, '#8a4a22');
    shape(c, '#d63a30', () => { c.moveTo(-0.165, 0.52); c.lineTo(-0.045, 0.52); c.lineTo(-0.065, 0.17); c.lineTo(-0.185, 0.19); }, 0.018);
    for (const y of [0.23, 0.265]) line(c, '#fff0d8', 0.013, () => { c.moveTo(-0.19, y + 0.004); c.lineTo(-0.064, y - 0.008); });
  } else if (k === 'armor') {
    for (let y = -0.1; y < 0.5; y += 0.082) { line(c, INK, 0.012, () => { c.moveTo(-0.3, y); c.lineTo(0.3, y); }); for (let x = -0.2; x < 0.22; x += 0.067) line(c, sp.c2, 0.017, () => { c.moveTo(x, y + 0.016); c.lineTo(x, y + 0.062); }); }
    c.fillStyle = '#2a1a20'; c.fillRect(-0.3, 0.055, 0.6, 0.06); line(c, sp.trim ?? '#e5b13a', 0.016, () => { c.moveTo(-0.3, 0.085); c.lineTo(0.3, 0.085); });
    for (const x of [-0.07, 0.07]) line(c, INK, 0.016, () => { c.moveTo(x, -0.2); c.lineTo(x, 0.055); });
    if (!back) shape(c, sp.trim ?? '#e5b13a', () => { c.moveTo(-0.12, 0.5); c.lineTo(0, 0.36); c.lineTo(0.12, 0.5); }, 0.018);
    else { for (const d of [-1, 1]) oval(c, d * 0.055, 0.31, 0.055, 0.032, '#d8362c', d * 0.4, 0.012); for (const d of [-1, 1]) line(c, '#d8362c', 0.024, () => { c.moveTo(0, 0.3); c.lineTo(d * 0.045, 0.17); }); oval(c, 0, 0.31, 0.02, 0.02, '#a8201c', 0, 0.01); }
  } else if (k === 'dress') {
    c.fillStyle = sp.c2; c.fillRect(-0.3, 0.1, 0.6, 0.05); for (let i = 0; i < 14; i++) dot(c, ((i * 0.37) % 0.4) - 0.2, ((i * 0.23) % 0.45) - 0.03, 0.017, '#fff4d8');
  }
  // painted light and shade
  let g = c.createLinearGradient(-0.22, 0.3, 0.22, 0.1); g.addColorStop(0, 'rgba(255,245,215,.28)'); g.addColorStop(0.45, 'rgba(255,245,215,0)'); g.addColorStop(0.7, 'rgba(30,0,50,0)'); g.addColorStop(1, 'rgba(30,0,50,.36)'); c.fillStyle = g; c.fillRect(-0.3, -0.2, 0.6, 0.75);
  g = c.createLinearGradient(0, 0.06, 0, -0.1); g.addColorStop(0, 'rgba(30,0,50,0)'); g.addColorStop(1, 'rgba(30,0,50,.3)'); c.fillStyle = g; c.fillRect(-0.3, -0.2, 0.6, 0.3);
  c.restore();
  bodyPath(c); c.strokeStyle = INK; c.lineWidth = 0.03; c.stroke();
}

/* ---------- the whole person. origin = ground between the feet, y up ---------- */
export const rest = (o = {}) => ({hip: [0, 0.46], lean: 0, tilt: 0, yaw: 0, hA: [0.27, 0.46], hB: [-0.27, 0.46], fA: [0.11, 0.02], fB: [-0.11, 0.02], eA: 1, eB: -1, kA: 1, kB: -1, face: FACE.neutral, ...o});
// The Nandu cast now plays every part (see assets3d/nandu); the old stickman drawing is kept below, unused.
export const drawStick = (c, sp, p) => drawNandu(c, sp, p, {hats, cast: CAST});
function drawStickman(c, sp, p) {
  const hip = p.hip, rot = (x, y) => [hip[0] + x * Math.cos(-p.lean) - y * Math.sin(-p.lean), hip[1] + x * Math.sin(-p.lean) + y * Math.cos(-p.lean)];
  const shA = rot(0.14, 0.36), shB = rot(-0.14, 0.36), neck = rot(0, 0.47), head = [neck[0] + Math.sin(p.lean + p.tilt) * 0.2, neck[1] + Math.cos(p.lean + p.tilt) * 0.2];
  const back = !!p.back;
  if (sp.sword) { const [x, y] = rot(-0.12, 0.08); line(c, INK, 0.062, () => { c.moveTo(x + 0.06, y + 0.04); c.quadraticCurveTo(x - 0.16, y - 0.04, x - 0.37, y - 0.17); }); line(c, sp.sword, 0.032, () => { c.moveTo(x + 0.06, y + 0.04); c.quadraticCurveTo(x - 0.16, y - 0.04, x - 0.36, y - 0.164); }); line(c, INK, 0.05, () => { c.moveTo(x + 0.06, y + 0.04); c.lineTo(x + 0.17, y + 0.09); }); line(c, '#e5b13a', 0.024, () => { c.moveTo(x + 0.065, y + 0.042); c.lineTo(x + 0.16, y + 0.086); }); }
  const legs = [[rot(0.085, 0.0), p.fA, p.kA], [rot(-0.085, 0.0), p.fB, p.kB]];
  for (const [h, f, k] of legs) { const [knee, foot] = ik(h, f, 0.25, 0.25, k); limb(c, h, knee, foot, 0.044); const dir = Math.abs(p.yaw) > 0.25 ? Math.sign(p.yaw) : (f === p.fA ? 1 : -1); line(c, INK, 0.058, () => { c.moveTo(foot[0] - dir * 0.012, foot[1]); c.lineTo(foot[0] + dir * 0.075, foot[1]); }); }
  c.save(); c.translate(...hip); c.rotate(-p.lean); body(c, sp, back); c.restore();
  // head
  c.save(); c.translate(...head); c.rotate(-p.tilt - p.lean * 0.5);
  const neckGuard = () => shape(c, sp.helm, () => { c.moveTo(-0.29, 0.17); c.quadraticCurveTo(-0.42, 0.0, -0.41, -0.15); c.lineTo(-0.24, -0.1); c.lineTo(-0.2, 0.1); c.lineTo(0.2, 0.1); c.lineTo(0.24, -0.1); c.lineTo(0.41, -0.15); c.quadraticCurveTo(0.42, 0.0, 0.29, 0.17); }, 0.028);
  if (sp.hat === 'kabuto' && !back) { neckGuard(); for (const d of [-1, 1]) line(c, sp.trim, 0.016, () => { c.moveTo(d * 0.32, 0.01); c.lineTo(d * 0.39, -0.12); }); }
  if (sp.hat === 'bun') { shape(c, sp.hair, () => c.ellipse(0, 0.02, 0.33, 0.31, 0, 0, TAU), 0.026); hats(c, sp, p.yaw); }
  headPath(c); const g = c.createRadialGradient(-0.08, 0.09, 0.05, 0, 0, 0.34); g.addColorStop(0, '#ffffff'); g.addColorStop(0.72, '#fdfaf6'); g.addColorStop(1, '#dcd3e4'); c.fillStyle = g; c.fill();
  c.save(); headPath(c); c.clip();
  if (sp.hair) { const s = p.yaw * 0.04;
    shape(c, sp.hair, () => { if (sp.hat === 'bun') { c.moveTo(-0.34, 0.0); c.quadraticCurveTo(-0.2, 0.24, 0.02, 0.15); c.quadraticCurveTo(0.2, 0.24, 0.34, 0.0); c.lineTo(0.34, 0.34); c.lineTo(-0.34, 0.34); } else { c.moveTo(-0.34 + s, -0.04); c.lineTo(-0.235 + s, -0.02); c.lineTo(-0.22 + s, 0.1); c.lineTo(-0.08 + s, 0.18); c.quadraticCurveTo(0.08, 0.13, 0.17, 0.2); c.lineTo(0.34, 0.16); c.lineTo(0.34, 0.34); c.lineTo(-0.34, 0.34); } }, 0.016);
    line(c, 'rgba(255,230,190,.45)', 0.024, () => { c.moveTo(-0.2, 0.17); c.quadraticCurveTo(-0.05, 0.25, 0.1, 0.23); }); }
  c.restore();
  if (back) { c.save(); headPath(c); c.clip(); c.fillStyle = sp.hair ?? '#241a1c'; c.fillRect(-0.34, -0.34, 0.68, 0.69); for (const d of [-1, 0, 1]) line(c, 'rgba(255,230,190,.22)', 0.016, () => { c.moveTo(d * 0.17, -0.2); c.quadraticCurveTo(d * 0.1, -0.06, d * 0.02, 0.07); }); oval(c, 0, 0.08, 0.075, 0.045, sp.hair ?? '#241a1c', 0, 0.018); line(c, '#d8362c', 0.02, () => { c.moveTo(-0.05, 0.05); c.lineTo(0.05, 0.05); }); c.restore(); }
  headPath(c); c.strokeStyle = INK; c.lineWidth = 0.036; c.stroke();
  if (back) { if (sp.hat === 'kabuto') { shape(c, sp.helm, () => { c.moveTo(-0.3, 0.17); c.quadraticCurveTo(-0.4, 0.02, -0.4, -0.13); c.quadraticCurveTo(0, -0.22, 0.4, -0.13); c.quadraticCurveTo(0.4, 0.02, 0.3, 0.17); }, 0.028); for (const y of [0.08, -0.01, -0.095]) line(c, sp.trim, 0.016, () => { c.moveTo(-0.34, y); c.quadraticCurveTo(0, y - 0.07, 0.34, y); }); } }
  const fx = p.yaw * 0.11;
  const lu = p.up ?? 0;
  if (!back) { c.save(); c.translate(0, -0.012 + lu * 0.045); drawFace(c, p.face, fx); c.restore(); }
  c.translate(0, back ? -lu * 0.075 : lu * 0.03);
  if (back) { hats(c, sp, p.yaw, true); } else {
  if (sp.glass) { line(c, '#e5b13a', 0.017, () => c.arc(fx + 0.088, 0.0, 0.07, 0, TAU)); line(c, '#e5b13a', 0.008, () => { c.moveTo(fx + 0.15, -0.035); c.quadraticCurveTo(fx + 0.22, -0.2, fx + 0.12, -0.27); }); }
  if (sp.specs) { for (const sd of [-1, 1]) line(c, '#5a3a1a', 0.015, () => c.arc(fx + sd * 0.09, 0.0, 0.068, 0, TAU)); line(c, '#5a3a1a', 0.012, () => { c.moveTo(fx - 0.022, 0.012); c.quadraticCurveTo(fx, 0.035, fx + 0.022, 0.012); }); }
  if (sp.stache) shape(c, sp.stache, () => { const m = -0.068; c.moveTo(fx, m + 0.022); c.bezierCurveTo(fx - 0.05, m + 0.045, fx - 0.1, m - 0.02, fx - 0.15, m + 0.02); c.bezierCurveTo(fx - 0.12, m - 0.055, fx - 0.04, m - 0.045, fx, m - 0.012); c.bezierCurveTo(fx + 0.04, m - 0.045, fx + 0.12, m - 0.055, fx + 0.15, m + 0.02); c.bezierCurveTo(fx + 0.1, m - 0.02, fx + 0.05, m + 0.045, fx, m + 0.022); }, 0.012);
  if (sp.mask) { shape(c, sp.mask, () => { c.moveTo(-0.31, -0.035); c.quadraticCurveTo(fx, 0.0 - 0.075, 0.31, -0.035); c.quadraticCurveTo(0.24, -0.23, fx, -0.36); c.quadraticCurveTo(-0.24, -0.23, -0.31, -0.035); }, 0.026); for (let i = 0; i < 5; i++) dot(c, fx - 0.12 + i * 0.06, -0.17 - (i % 2) * 0.05, 0.012, '#fff0d0'); }
  if (sp.hat !== 'bun') hats(c, sp, p.yaw);
  }
  c.restore();
  if (sp.neck) shape(c, sp.neck, () => { const [x, y] = rot(0, 0.42); c.moveTo(x - 0.09, y + 0.02); c.lineTo(x + 0.09, y + 0.02); c.lineTo(x + 0.01, y - 0.12); }, 0.016);
  // arms go over body and head, ending in a dot
  const hands = {};
  for (const [name, s, t, e] of [['B', shB, p.hB, p.eB], ['A', shA, p.hA, p.eA]]) { const [el, h] = ik(s, t, 0.235, 0.235, e); limb(c, s, el, h, 0.042); hands[name] = h; }
  p.under?.(c, hands, head);
  if (sp.sode) for (const [sh, el, d] of [[shA, p.hA, 1], [shB, p.hB, -1]]) { const lift = clamp((el[1] - 0.55) / 0.5); c.save(); c.translate(sh[0] + d * 0.035, sh[1] + 0.02); c.rotate(d * lift * 0.9 + d * 0.12); shape(c, sp.sode, () => c.roundRect(-0.062, -0.15, 0.124, 0.17, 0.025), 0.022); for (const y of [-0.04, -0.095]) line(c, sp.c2, 0.015, () => { c.moveTo(-0.055, y); c.lineTo(0.055, y); }); c.restore(); }
  dot(c, ...hands.B, 0.05); dot(c, ...hands.A, 0.05);
  p.over?.(c, hands, head);
  return {hands, head};
}

/* ---------- the cast: our own costumes, London 1814 ---------- */
export const CAST = {
  commander: {hat: 'kabuto', horns: 'wide', helm: '#7a1822', trim: '#e5b13a', hair: '#8d8794', stache: '#6a6470', top: 'armor', c1: '#201c24', c2: '#b8262c', sode: '#6a141c', sword: '#a8242a'},
  scout: {hat: 'jingasa', helm: '#2c2a34', trim: '#d8a23c', hair: '#2e1d18', top: 'armor', c1: '#2f5a52', c2: '#cfe0b8', sword: '#2a1a14'},
  soldierA: {hat: 'jingasa', helm: '#30262a', trim: '#c8442c', hair: '#1c1414', top: 'armor', c1: '#4a3a5c', c2: '#d8b8d8', sword: '#241c2c'},
  soldierB: {hat: 'jingasa', helm: '#26303c', trim: '#d8a23c', hair: '#3a2418', stache: '#3a2418', top: 'armor', c1: '#6a4430', c2: '#e8c88c', sword: '#241c2c'},
  soldierC: {hat: 'kabuto', helm: '#3a3f4c', trim: '#a8b0c0', hair: '#1c1414', top: 'armor', c1: '#3a3f4c', c2: '#c8503c', sode: '#3a3f4c', sword: '#2a1a14'},
  soldierE: {hat: 'kabuto', horns: 'moon', helm: '#b4502c', trim: '#e8c260', hair: '#1d1416', top: 'armor', c1: '#b4502c', c2: '#f0d9a8', sode: '#b4502c', sword: '#241c2c'},
  soldierF: {hat: 'jingasa', helm: '#3c3026', trim: '#7fa0c8', hair: '#2a1c14', top: 'armor', c1: '#9a7c46', c2: '#f4e4b8'},
  guard1: {hat: 'kabuto', helm: '#30405e', trim: '#c88a3c', hair: '#1c1414', top: 'armor', c1: '#30405e', c2: '#9fb4d8', sode: '#30405e', sword: '#241c2c'},
  guard2: {hat: 'kabuto', helm: '#2c4a4a', trim: '#c8c03c', hair: '#241410', stache: '#241410', top: 'armor', c1: '#2c4a4a', c2: '#a8d8c8', sode: '#2c4a4a', sword: '#241c2c'},
};

