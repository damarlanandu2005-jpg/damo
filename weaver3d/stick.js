// The stickman: big round hand-drawn head, bean body with a curved hip, thin black limbs, dot hands. All our own cast.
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
  talkA: F({talk: 0.9}), talkB: F({talk: 0.3}), eatA: F({talk: 0.55, eye: 'happy', up: 0.3}),
  neutral: F({}), flat: F({mouth: 'flat'}), calm: F({eye: 'open', mouth: 'smile'}), smug: F({eye: 'half', brow: -0.3, mouth: 'smirk'}),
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

function hats(c, sp, yaw) {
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
    if (VIEW === 'side') shape(c, sp.brimC ?? '#14213f', () => { c.moveTo(0.2, 0.2); c.lineTo(0.42, 0.13); c.lineTo(0.4, 0.1); c.lineTo(0.18, 0.14); }, 0.022); else if (VIEW !== 'back') shape(c, sp.brimC ?? '#14213f', () => { c.moveTo(-0.27, 0.145); c.quadraticCurveTo(0, 0.2, 0.27, 0.145); c.quadraticCurveTo(0.12 + yaw * 0.2, 0.08, -0.27, 0.145); }, 0.022);
    if (!sp.capC) dot(c, 0, 0.245, 0.03, '#ffd24a');
  } else if (sp.hat === 'wig') {
    for (const [x, y, r] of [[-0.22, 0.18, 0.1], [-0.09, 0.25, 0.115], [0.07, 0.26, 0.115], [0.2, 0.2, 0.105], [-0.3, 0.05, 0.085], [0.3, 0.06, 0.085], [-0.32, -0.08, 0.07], [0.32, -0.07, 0.07]]) { oval(c, x, y, r, r * 0.9, '#efeae0', 0, 0.022); line(c, 'rgba(110,100,120,.6)', 0.012, () => c.arc(x, y, r * 0.5, 0.4, 4.2)); }
  } else if (sp.hat === 'bonnet') {
    shape(c, sp.hatC, () => { c.moveTo(-0.31, -0.02); c.bezierCurveTo(-0.38, 0.38, 0.36, 0.42, 0.32, -0.02); c.lineTo(0.27, 0.07); c.bezierCurveTo(0.2, 0.29, -0.2, 0.29, -0.27, 0.07); }, 0.028);
    line(c, sp.band, 0.026, () => { c.moveTo(-0.28, 0.12); c.bezierCurveTo(-0.18, 0.32, 0.18, 0.32, 0.28, 0.12); });
  } else if (sp.hat === 'chef') {      // tall white catering cap
    for (const [x, y, r] of [[-0.15, 0.4, 0.12], [0.15, 0.4, 0.12], [-0.07, 0.5, 0.13], [0.07, 0.5, 0.13], [0, 0.36, 0.13]]) oval(c, x, y, r, r * 0.92, '#fffdf8', 0, 0.024);
    shape(c, '#fffdf8', () => c.roundRect(-0.215, 0.16, 0.43, 0.17, 0.035), 0.026);
    line(c, 'rgba(120,120,150,.4)', 0.012, () => { c.moveTo(-0.07, 0.34); c.lineTo(-0.075, 0.5); c.moveTo(0.07, 0.34); c.lineTo(0.075, 0.5); });
  } else if (sp.hat === 'bun') {
    oval(c, 0, 0.34, 0.11, 0.095, sp.hair, 0, 0.026);
    if (sp.jasmine) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; oval(c, Math.cos(a) * 0.12, 0.34 + Math.sin(a) * 0.1, 0.03, 0.028, '#fffbe8', 0, 0.01); }
  }
  c.restore();
}

/* ---------- limbs ---------- */
function ik(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3; const ux = dx / d, uy = dy / d; d = clamp(d, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return [[a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend], [a[0] + ux * d, a[1] + uy * d]]; }
const limb = (c, a, j, b, w = 0.042) => line(c, INK, w, () => { c.moveTo(...a); c.quadraticCurveTo(lerp(j[0], (a[0] + b[0]) / 2, -0.12), lerp(j[1], (a[1] + b[1]) / 2, -0.12), b[0], b[1]); });

/* ---------- body: painted bean with a curved hip ---------- */
let VIEW = 'front', TURN = 0;
function bodyPath(c, sp = {}) { const bl = sp.belly ?? 0, w = sp.wd ?? 1, sd = VIEW === 'side'; const u = sd ? 1 : TURN, wl = lerp(w + bl * 0.14, 0.62 * w, u), wr = lerp(w + bl * 0.14, 0.62 * w + bl * 0.3, u), k = lerp(w, 0.62 * w, u);
  c.beginPath(); c.moveTo(-0.115 * k, 0.47); c.bezierCurveTo(-0.19 * k, 0.42, -0.225 * wl, 0.22, -0.22 * wl, 0.08); c.bezierCurveTo(-0.215 * wl, -0.1, 0.205 * wr, -0.11, 0.215 * wr, 0.08); c.bezierCurveTo(0.22 * wr, 0.24, 0.18 * k, 0.42, 0.11 * k, 0.47); c.closePath(); }
function body(c, sp) {
  c.save(); bodyPath(c, sp); c.clip();
  c.fillStyle = sp.c1; c.fillRect(-0.3, -0.2, 0.6, 0.75);
  const k = VIEW === 'front' ? sp.top : (VIEW === 'side' ? 'sideplain' : 'backplain');
  if (k === 'sideplain' || k === 'backplain') {
    if (sp.check) { for (let x = -0.27; x < 0.3; x += 0.09) line(c, sp.check, 0.011, () => { c.moveTo(x, -0.12); c.lineTo(x, 0.5); }); for (let y = -0.1; y < 0.5; y += 0.09) line(c, sp.check, 0.011, () => { c.moveTo(-0.3, y); c.lineTo(0.3, y); }); }
    if (sp.top === 'overalls' || sp.top === 'apron' || sp.top === 'waistcoat') { c.fillStyle = sp.c2; c.fillRect(-0.3, -0.2, 0.6, 0.33); }
    if (sp.top === 'saree') { c.fillStyle = sp.blouse ?? '#d8a22a'; c.fillRect(-0.3, 0.2, 0.6, 0.4); c.fillStyle = sp.c1; c.fillRect(-0.3, -0.2, 0.6, 0.38); line(c, sp.c2, 0.03, () => { c.moveTo(-0.3, 0.0); c.lineTo(0.3, 0.0); }); }
    if (sp.top === 'uniform' || sp.top === 'badge') { c.fillStyle = sp.c2; c.fillRect(-0.3, -0.03, 0.6, 0.07); }
    if (sp.top === 'silk' || sp.top === 'kurta') line(c, sp.c2, 0.03, () => { c.moveTo(-0.3, 0.0); c.lineTo(0.3, 0.0); });
    if (VIEW === 'back') line(c, 'rgba(23,16,26,.35)', 0.012, () => { c.moveTo(0, 0.44); c.lineTo(0, -0.1); });
    if (sp.shawl && VIEW === 'back') { c.fillStyle = sp.shawl; c.fillRect(-0.3, 0.22, 0.6, 0.3); }
  } else if (k === 'overalls') {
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
  } else if (k === 'shirt') {          // collar shirt: placket, buttons, pocket, optional check
    if (sp.check) { for (let x = -0.27; x < 0.3; x += 0.09) line(c, sp.check, 0.011, () => { c.moveTo(x, -0.12); c.lineTo(x, 0.5); }); for (let y = -0.1; y < 0.5; y += 0.09) line(c, sp.check, 0.011, () => { c.moveTo(-0.3, y); c.lineTo(0.3, y); }); }
    line(c, INK, 0.012, () => { c.moveTo(0, 0.42); c.lineTo(0, -0.1); }); for (const y of [0.3, 0.2, 0.1, 0.0]) dot(c, 0.0, y, 0.014, '#fff4e0');
    for (const sd of [-1, 1]) shape(c, sp.c2 ?? '#fff', () => { c.moveTo(0, 0.3); c.lineTo(sd * 0.14, 0.45); c.lineTo(sd * 0.03, 0.45); c.closePath(); }, 0.014);
    shape(c, 'rgba(255,255,255,.2)', () => c.rect(0.07, 0.12, 0.095, 0.1), 0.011);
  } else if (k === 'silk') {           // pattu shirt: gold-border placket and hem, gold chain, shawl over one shoulder
    line(c, sp.c2, 0.075, () => { c.moveTo(0, 0.42); c.lineTo(0, -0.12); }); line(c, INK, 0.008, () => { c.moveTo(-0.037, 0.4); c.lineTo(-0.037, -0.1); c.moveTo(0.037, 0.4); c.lineTo(0.037, -0.1); });
    for (const y of [0.28, 0.17, 0.06]) dot(c, 0.0, y, 0.016, '#fff2c0');
    for (let i = 0; i < 6; i++) line(c, 'rgba(255,225,140,.42)', 0.013, () => { c.moveTo(-0.28 + i * 0.1, 0.4 - (i % 2) * 0.1); c.lineTo(-0.28 + i * 0.1 + 0.05, 0.3 - (i % 2) * 0.1); });
    if (sp.shawl) { shape(c, sp.shawl, () => { c.moveTo(-0.24, 0.45); c.lineTo(-0.09, 0.47); c.lineTo(0.26, -0.04); c.lineTo(0.12, -0.12); c.closePath(); }, 0.014); line(c, sp.c2, 0.014, () => { c.moveTo(-0.215, 0.43); c.lineTo(0.145, -0.1); }); }
    if (sp.chain) line(c, '#ffcb30', 0.016, () => { c.moveTo(-0.13, 0.42); c.quadraticCurveTo(0, 0.2, 0.13, 0.42); });
  } else if (k === 'kurta') {          // long kurta, mandarin collar, three buttons
    line(c, INK, 0.011, () => { c.moveTo(0, 0.4); c.lineTo(0, 0.0); }); shape(c, sp.c2, () => c.rect(-0.1, 0.4, 0.2, 0.06), 0.013); for (const y of [0.3, 0.2, 0.1]) dot(c, 0.0, y, 0.017, sp.c2);
    line(c, 'rgba(255,255,255,.28)', 0.014, () => { c.moveTo(-0.215, 0.1); c.lineTo(-0.2, -0.1); });
  } else if (k === 'saree') {          // blouse, pallu across the chest with a gold edge, pleats below
    c.fillStyle = sp.blouse ?? '#d8a22a'; c.fillRect(-0.3, 0.22, 0.6, 0.35);
    shape(c, sp.c1, () => { c.moveTo(-0.24, 0.5); c.lineTo(-0.05, 0.5); c.lineTo(0.27, -0.12); c.lineTo(0.06, -0.12); c.closePath(); }, 0.016);
    line(c, sp.c2, 0.026, () => { c.moveTo(-0.05, 0.47); c.lineTo(0.255, -0.1); }); for (let i = 0; i < 4; i++) line(c, 'rgba(255,255,255,.3)', 0.008, () => { c.moveTo(-0.15 + i * 0.05, 0.2 - i * 0.07); c.lineTo(-0.1 + i * 0.05, -0.1); });
    line(c, sp.c2, 0.03, () => { c.moveTo(-0.3, -0.04); c.lineTo(0.3, -0.04); });
  } else if (k === 'dress') {
    c.fillStyle = sp.c2; c.fillRect(-0.3, 0.1, 0.6, 0.05); for (let i = 0; i < 14; i++) dot(c, ((i * 0.37) % 0.4) - 0.2, ((i * 0.23) % 0.45) - 0.03, 0.017, '#fff4d8');
  }
  // painted light and shade
  let g = c.createLinearGradient(-0.22, 0.3, 0.22, 0.1); g.addColorStop(0, 'rgba(255,245,215,.28)'); g.addColorStop(0.45, 'rgba(255,245,215,0)'); g.addColorStop(0.7, 'rgba(30,0,50,0)'); g.addColorStop(1, 'rgba(30,0,50,.36)'); c.fillStyle = g; c.fillRect(-0.3, -0.2, 0.6, 0.75);
  g = c.createLinearGradient(0, 0.06, 0, -0.1); g.addColorStop(0, 'rgba(30,0,50,0)'); g.addColorStop(1, 'rgba(30,0,50,.3)'); c.fillStyle = g; c.fillRect(-0.3, -0.2, 0.6, 0.3);
  c.restore();
  bodyPath(c, sp); c.strokeStyle = INK; c.lineWidth = 0.03; c.stroke();
}

/* ---------- the whole person. origin = ground between the feet, y up ---------- */
export const rest = (o = {}) => ({hip: [0, 0.46], lean: 0, tilt: 0, yaw: 0, hA: [0.27, 0.46], hB: [-0.27, 0.46], fA: [0.11, 0.02], fB: [-0.11, 0.02], eA: 1, eB: -1, kA: 1, kB: -1, face: FACE.neutral, ...o});
export function drawStick(c, sp, p) {
  const view = p.view || 'front', side = view === 'side', back = view === 'back'; VIEW = view; const tn = p.turn ?? 0, aw = p.away ?? 0; TURN = tn;
  const hs = sp.hs ?? 1, hip = p.hip, rot = (x, y) => [hip[0] + x * Math.cos(-p.lean) - y * Math.sin(-p.lean), hip[1] + x * Math.sin(-p.lean) + y * Math.cos(-p.lean)];
  const sx = side ? 0.2 : lerp(1 - Math.abs(p.yaw) * 0.42, 0.2, tn), shA = rot(0.14 * sx, 0.36), shB = rot(-0.14 * sx, 0.36), neck = rot(0, 0.47), hd = 0.2 + (hs - 1) * 0.28;
  const head = [neck[0] + Math.sin(p.lean + p.tilt) * hd + (side ? 0.02 : 0), neck[1] + Math.cos(p.lean + p.tilt) * hd];
  const legs = [[rot(0.085 * sx, 0.0), p.fA, p.kA], [rot(-0.085 * sx, 0.0), p.fB, p.kB]];
  for (const [h, f, k] of legs) { const [knee, foot] = ik(h, f, 0.25, 0.25, k); limb(c, h, knee, foot, 0.044); const dir = side ? 1 : (Math.abs(p.yaw) > 0.25 ? Math.sign(p.yaw) : (f === p.fA ? 1 : -1)); const fl = (back || (view === 'front' && !p.yaw)) ? 0.045 : 0.075; line(c, INK, 0.058, () => { c.moveTo(foot[0] - dir * 0.012, foot[1]); c.lineTo(foot[0] + dir * fl, foot[1]); }); }
  if (sp.dhoti) dhoti(c, sp, legs.map(([h, f, k]) => [h, ...ik(h, f, 0.25, 0.25, k)]), rot, sx);
  const armOf = (name, s0, t, e) => { const L = 0.235 * (p.al ?? 1), [el, h] = ik(s0, t, L, L, e); limb(c, s0, el, h, 0.042); return h; };
  const hands = {};
  if (side) hands.B = armOf('B', shB, p.hB, p.eB);      // far arm goes behind the body
  c.save(); c.translate(...hip); c.rotate(-p.lean); body(c, sp); if (sp.towel && (p.towel ?? 'shoulder') === 'shoulder') shoulderTowel(c, sp, sx); c.restore();
  // head
  c.save(); c.translate(...head); c.rotate(-p.tilt - p.lean * 0.5); c.scale(hs, hs);
  const hairC = sp.hair ?? '#17101a';
  if (sp.hat === 'bun') { shape(c, sp.hair, () => c.ellipse(0, 0.02, 0.33, 0.31, 0, 0, TAU), 0.026); hats(c, sp, p.yaw); }
  headPath(c); const g = c.createRadialGradient(-0.08, 0.09, 0.05, 0, 0, 0.34); const sk = sp.skin ?? ['#ffffff', '#fdfaf6', '#dcd3e4']; g.addColorStop(0, sk[0]); g.addColorStop(0.72, sk[1]); g.addColorStop(1, sk[2]); c.fillStyle = g; c.fill();
  c.save(); headPath(c); c.clip();
  if (back) { c.fillStyle = hairC; c.fillRect(-0.4, -0.4, 0.8, 0.8); line(c, 'rgba(255,230,190,.35)', 0.024, () => { c.moveTo(-0.2, 0.17); c.quadraticCurveTo(-0.05, 0.25, 0.1, 0.23); }); line(c, 'rgba(0,0,0,.25)', 0.012, () => { c.moveTo(0, 0.2); c.lineTo(0.01, -0.1); }); }
  else if (sp.hair) { const s = p.yaw * 0.04;
    shape(c, sp.hair, () => { if (sp.hat === 'bun') { c.moveTo(-0.34, 0.0); c.quadraticCurveTo(-0.2, 0.24, 0.02, 0.15); c.quadraticCurveTo(0.2, 0.24, 0.34, 0.0); c.lineTo(0.34, 0.34); c.lineTo(-0.34, 0.34); } else { c.moveTo(-0.34 + s, -0.04); c.lineTo(-0.235 + s, -0.02); c.lineTo(-0.22 + s, 0.1); c.lineTo(-0.08 + s, 0.18); c.quadraticCurveTo(0.08, 0.13, 0.17, 0.2); c.lineTo(0.34, 0.16); c.lineTo(0.34, 0.34); c.lineTo(-0.34, 0.34); } }, 0.016);
    if (!side && tn > 0) { c.fillStyle = sp.hair; c.beginPath(); c.ellipse(-0.27 - (1 - tn) * 0.2, 0.0, 0.2, 0.36, 0, 0, TAU); c.fill(); }
    if (side) { c.fillStyle = sp.hair; c.beginPath(); c.ellipse(-0.27 + aw * 0.2, 0.0, 0.2 + aw * 0.22, 0.36, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-0.4, 0.12); c.lineTo(-0.06, 0.1); c.quadraticCurveTo(0.2, 0.12, 0.33, 0.22); c.lineTo(0.33, 0.4); c.lineTo(-0.4, 0.4); c.fill(); }
    line(c, 'rgba(255,230,190,.45)', 0.024, () => { c.moveTo(-0.2, 0.17); c.quadraticCurveTo(-0.05, 0.25, 0.1, 0.23); }); }
  c.restore();
  headPath(c); c.strokeStyle = INK; c.lineWidth = 0.036; c.stroke();
  const fx = side ? lerp(0.15, 0.33, aw) : lerp(p.yaw * 0.11, 0.15, tn), squash = side ? lerp(0.5, 0.16, aw) : lerp(1, 0.5, tn);
  if (!back) {
    c.save(); if (side && aw > 0) { headPath(c); c.clip(); } c.translate(fx, 0); c.scale(squash, 1); c.translate(-fx, 0);
    c.translate(0, (p.lift ?? 0) * 0.055);                 // chin up / chin down
    if (sp.age) ageLines(c, fx);
    c.save(); c.translate(0, -0.012); drawFace(c, p.face, fx); c.restore();
    if (sp.bindi) dot(c, fx, 0.128, 0.022, '#c8201c');
    if (sp.tilak) { line(c, '#d8332f', 0.022, () => { c.moveTo(fx, 0.12); c.lineTo(fx, 0.2); }); line(c, '#ffd24a', 0.012, () => { c.moveTo(fx - 0.035, 0.145); c.lineTo(fx - 0.035, 0.19); c.moveTo(fx + 0.035, 0.145); c.lineTo(fx + 0.035, 0.19); }); }
    if (sp.glass) { line(c, '#e5b13a', 0.017, () => c.arc(fx + 0.088, 0.0, 0.07, 0, TAU)); line(c, '#e5b13a', 0.008, () => { c.moveTo(fx + 0.15, -0.035); c.quadraticCurveTo(fx + 0.22, -0.2, fx + 0.12, -0.27); }); }
    if (sp.specs) { for (const sd of [-1, 1]) line(c, '#5a3a1a', 0.015, () => c.arc(fx + sd * 0.09, 0.0, 0.068, 0, TAU)); line(c, '#5a3a1a', 0.012, () => { c.moveTo(fx - 0.022, 0.012); c.quadraticCurveTo(fx, 0.035, fx + 0.022, 0.012); }); }
    if (sp.stache) shape(c, sp.stache, () => { const m = -0.068; c.moveTo(fx, m + 0.022); c.bezierCurveTo(fx - 0.05, m + 0.045, fx - 0.1, m - 0.02, fx - 0.15, m + 0.02); c.bezierCurveTo(fx - 0.12, m - 0.055, fx - 0.04, m - 0.045, fx, m - 0.012); c.bezierCurveTo(fx + 0.04, m - 0.045, fx + 0.12, m - 0.055, fx + 0.15, m + 0.02); c.bezierCurveTo(fx + 0.1, m - 0.02, fx + 0.05, m + 0.045, fx, m + 0.022); }, 0.012);
    if (sp.mask) { shape(c, sp.mask, () => { c.moveTo(-0.31, -0.035); c.quadraticCurveTo(fx, 0.0 - 0.075, 0.31, -0.035); c.quadraticCurveTo(0.24, -0.23, fx, -0.36); c.quadraticCurveTo(-0.24, -0.23, -0.31, -0.035); }, 0.026); for (let i = 0; i < 5; i++) dot(c, fx - 0.12 + i * 0.06, -0.17 - (i % 2) * 0.05, 0.012, '#fff0d0'); }
    c.restore();
  }
  if (sp.hat !== 'bun') hats(c, sp, p.yaw);
  if (sp.grey && !back) for (let i = 0; i < 9; i++) line(c, sp.grey, 0.009, () => { const x = -0.2 + i * 0.047; c.moveTo(x, 0.19 + (i % 3) * 0.018); c.quadraticCurveTo(x + 0.02, 0.215 + (i % 3) * 0.018, x + 0.05, 0.205 + (i % 3) * 0.016); });
  if (p.towel === 'turban') turban(c, sp);
  c.restore();
  if (sp.neck && !back) shape(c, sp.neck, () => { const [x, y] = rot(0, 0.42); c.moveTo(x - 0.09, y + 0.02); c.lineTo(x + 0.09, y + 0.02); c.lineTo(x + 0.01, y - 0.12); }, 0.016);
  // arms go over body and head, ending in a dot
  if (!side) hands.B = armOf('B', shB, p.hB, p.eB);
  hands.A = armOf('A', shA, p.hA, p.eA);
  if (p.hold) UNDER[p.hold]?.(c, hands, head, p);
  p.under?.(c, hands, head);
  dot(c, ...hands.B, 0.05); dot(c, ...hands.A, 0.05);
  if (p.towel === 'over') overTowel(c, sp, hands, head);
  if (p.hold) HOLD[p.hold]?.(c, hands, head, p);
  p.over?.(c, hands, head);
  return {hands, head};
}


/* ---------- the farmer's own things ---------- */
function ageLines(c, fx) {
  const k = 'rgba(95,45,30,.62)';
  line(c, k, 0.01, () => { c.moveTo(fx - 0.09, 0.15); c.quadraticCurveTo(fx, 0.166, fx + 0.09, 0.15); });
  line(c, k, 0.009, () => { c.moveTo(fx - 0.06, 0.18); c.quadraticCurveTo(fx, 0.191, fx + 0.06, 0.18); });
  for (const s of [-1, 1]) { line(c, k, 0.009, () => { c.moveTo(fx + s * 0.052, -0.052); c.quadraticCurveTo(fx + s * 0.092, -0.068, fx + s * 0.135, -0.048); });
    line(c, k, 0.01, () => { c.moveTo(fx + s * 0.165, -0.07); c.quadraticCurveTo(fx + s * 0.18, -0.12, fx + s * 0.15, -0.16); }); }
  for (let i = 0; i < 46; i++) { const a = -2.6 + (i % 23) / 22 * 2.06, r = 0.82 + ((i * 7) % 5) * 0.028; dot(c, fx * 0.5 + Math.cos(a) * 0.255 * r, Math.sin(a) * 0.235 * r, 0.0052, 'rgba(80,70,75,.55)'); }
}
function dhoti(c, sp, legs, rot, sx) {
  const stroke = (pts, w, col) => line(c, col, w, () => { c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); });
  const paths = legs.map(([h, knee, foot]) => [h, knee, [lerp(knee[0], foot[0], 0.66), lerp(knee[1], foot[1], 0.66)]]);
  c.save(); c.lineJoin = 'round';
  c.lineCap = 'butt';
  for (const q of paths) stroke(q, 0.178, INK);
  for (const q of paths) stroke(q, 0.132, sp.dhoti);
  for (const [, knee, hem] of paths) {
    const dx = hem[0] - knee[0], dy = hem[1] - knee[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * 0.066, ny = dx / d * 0.066, bx = dx / d, by = dy / d;
    stroke([[hem[0] - bx * 0.028 + nx, hem[1] - by * 0.028 + ny], [hem[0] - bx * 0.028 - nx, hem[1] - by * 0.028 - ny]], 0.024, sp.border);
    stroke([[hem[0] + nx * 1.25, hem[1] + ny * 1.25], [hem[0] - nx * 1.25, hem[1] - ny * 1.25]], 0.02, INK);
    stroke([[knee[0] + nx * 0.25, knee[1] + ny * 0.25], [hem[0] + nx * 0.1 - bx * 0.05, hem[1] + ny * 0.1 - by * 0.05]], 0.011, 'rgba(110,80,50,.4)');
  }
  c.restore();
  const w = 0.17 * (sp.wd ?? 1) * Math.max(0.6, sx);
  shape(c, sp.dhoti, () => { c.moveTo(...rot(-w, 0.07)); c.lineTo(...rot(w, 0.07)); c.lineTo(...rot(w * 0.92, -0.07)); c.quadraticCurveTo(...rot(0, -0.15), ...rot(-w * 0.92, -0.07)); }, 0.024);
}
function shoulderTowel(c, sp, sx) {
  const x = -0.115 * Math.max(0.35, sx);
  const f = () => { c.moveTo(x - 0.075, 0.46); c.quadraticCurveTo(x, 0.52, x + 0.07, 0.45); c.lineTo(x + 0.06, 0.1); c.lineTo(x - 0.07, 0.085); c.closePath(); };
  shape(c, sp.towel, f, 0.022);
  for (const y of [0.15, 0.2]) line(c, sp.stripe, 0.022, () => { c.moveTo(x - 0.062, y - 0.006); c.lineTo(x + 0.058, y + 0.004); });
  for (let i = 0; i < 5; i++) line(c, sp.towel, 0.012, () => { const q = x - 0.055 + i * 0.027; c.moveTo(q, 0.09); c.lineTo(q - 0.004, 0.05); });
}
function overTowel(c, sp, hands, head) {            // both hands hold the towel above the head against the rain
  const [a, b] = hands.A[0] > hands.B[0] ? [hands.B, hands.A] : [hands.A, hands.B];
  const top = Math.max(head[1] + 0.45, a[1] + 0.1, b[1] + 0.1);
  shape(c, sp.towel, () => { c.moveTo(a[0] - 0.05, a[1]); c.bezierCurveTo(a[0] - 0.02, top, b[0] + 0.02, top, b[0] + 0.05, b[1]); c.lineTo(b[0] - 0.02, b[1] - 0.05); c.bezierCurveTo(b[0] - 0.08, top - 0.14, a[0] + 0.08, top - 0.14, a[0] + 0.02, a[1] - 0.05); }, 0.026);
  for (const u of [0.3, 0.7]) line(c, sp.stripe, 0.022, () => { const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) * 0.37 + top * 0.63; c.moveTo(x, y - 0.015); c.lineTo(x, y - 0.085); });
  dot(c, ...a, 0.052); dot(c, ...b, 0.052);
}
function turban(c, sp) {
  shape(c, sp.towel, () => { c.moveTo(-0.31, 0.11); c.bezierCurveTo(-0.37, 0.4, -0.06, 0.45, 0.05, 0.4); c.bezierCurveTo(0.27, 0.42, 0.37, 0.27, 0.31, 0.12); c.quadraticCurveTo(0, 0.25, -0.31, 0.11); }, 0.03);
  for (const [a, b] of [[0.2, 0.3], [0.255, 0.355]]) line(c, sp.stripe, 0.022, () => { c.moveTo(-0.3, a - 0.03); c.quadraticCurveTo(0, b + 0.03, 0.3, a - 0.02); });
  line(c, 'rgba(90,60,40,.4)', 0.012, () => { c.moveTo(-0.24, 0.17); c.quadraticCurveTo(-0.02, 0.34, 0.2, 0.37); });
  shape(c, sp.towel, () => { c.moveTo(0.26, 0.24); c.quadraticCurveTo(0.43, 0.3, 0.45, 0.12); c.lineTo(0.37, 0.1); c.quadraticCurveTo(0.35, 0.2, 0.28, 0.18); }, 0.022);
}
export function drawHoe(c, x0, y0, x1, y1) {        // handle from (x0,y0) to the head at (x1,y1)
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  line(c, INK, 0.058, () => { c.moveTo(x0, y0); c.lineTo(x1, y1); }); line(c, '#9a6a3c', 0.032, () => { c.moveTo(x0, y0); c.lineTo(x1, y1); });
  shape(c, '#6a6e78', () => { c.moveTo(x1 + nx * 0.02, y1 + ny * 0.02); c.lineTo(x1 + nx * 0.2 - dx / d * 0.03, y1 + ny * 0.2 - dy / d * 0.03); c.lineTo(x1 + nx * 0.17 - dx / d * 0.14, y1 + ny * 0.17 - dy / d * 0.14); c.lineTo(x1 - dx / d * 0.07, y1 - dy / d * 0.07); }, 0.02);
}
export function drawStrip(c, x, y, a = 0.4, col = '#a9b45a') {
  const f = () => { c.moveTo(x - Math.cos(a) * 0.2, y - Math.sin(a) * 0.2); c.quadraticCurveTo(x, y + 0.07, x + Math.cos(a) * 0.2, y + Math.sin(a) * 0.2); };
  line(c, INK, 0.036, f); line(c, col, 0.018, f);
}
const UNDER = {
  hoeShoulder: (c, h) => drawHoe(c, h.A[0] + 0.05, h.A[1] - 0.09, h.A[0] - 0.46, h.A[1] + 0.33),
  hoeDrag: (c, h) => drawHoe(c, h.A[0] - 0.02, h.A[1] + 0.04, h.A[0] - 0.55, 0.15),
};
const HOLD = {
  strip: (c, h) => { drawStrip(c, h.A[0] + 0.05, h.A[1] + 0.03, 0.5); dot(c, ...h.A, 0.05); },
  torn: (c, h) => { drawStrip(c, h.A[0], h.A[1] + 0.02, 0.9, '#8a7a48'); drawStrip(c, h.A[0] + 0.04, h.A[1] - 0.04, -0.5, '#9a8a50'); dot(c, ...h.A, 0.05); },
};

/* ---------- our farmer ---------- */
export const RAMAIAH = {skin: ['#eec39a', '#d9a273', '#b27c55'], hair: '#3a3236', grey: '#c9c4c8', stache: '#8f888c', age: true, top: 'shirt', c1: '#7f98a6', c2: '#a9bcc6', wd: 0.9,
  dhoti: '#f4eedc', border: '#b8372c', towel: '#efe3c8', stripe: '#b8372c'};
