// Character set 2: 2D puppet people (skin tone, glossy eyes, jointed arms and legs) on the SAME skeleton as stick.js.
// Same API (drawStick, rest, face, FACE, CAST), so a stickman video switches to puppets by changing one import.
// Origin = ground between the feet, y up. Pose: hip, lean, tilt, yaw, hands hA/hB, feet fA/fB, elbow/knee bends, face.
export const TAU = Math.PI * 2, INK = '#1c1014';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const span = (t, a, b) => ease((t - a) / (b - a));
const path = (c, f) => { c.beginPath(); f(); };
export function shape(c, fill, f, lw = 0.024, ink = INK) { path(c, f); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
export function line(c, color, lw, f) { path(c, f); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
const dot = (c, x, y, r, fill = INK) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
const oval = (c, x, y, rx, ry, fill, lw = 0, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } };
// filled shape with a soft shadow on the lower right (cel shading)
function solid(c, fill, f, lw = 0.024, shade = 'rgba(80,10,30,.2)') {
  path(c, f); c.closePath(); c.fillStyle = fill; c.fill(); c.save(); path(c, f); c.clip(); c.beginPath(); c.rect(-3, -3, 6, 6); c.translate(-0.045, 0.035); f(); c.closePath(); c.fillStyle = shade; c.fill('evenodd'); c.restore(); path(c, f); c.closePath(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
}

/* ---------- expressions ---------- */
const F = (o) => ({eye: 'open', brow: 0, up: 0, mouth: 'smile', talk: 0, tears: 0, sweat: 0, blush: 0, vein: 0, px: 0, py: 0, ...o});
export const FACE = {
  neutral: F({}), flat: F({mouth: 'flat'}), calm: F({}), smug: F({eye: 'half', brow: -0.3, mouth: 'smirk'}),
  laugh: F({eye: 'happy', up: 0.6, mouth: 'laugh'}), cry: F({eye: 'happy', up: 0.8, mouth: 'wail', brow: -1, tears: 1}),
  angry: F({brow: 1, mouth: 'frown', vein: 1}), shout: F({brow: 1, mouth: 'laugh', vein: 1}), shock: F({eye: 'wide', up: 1, mouth: 'o'}),
  scared: F({eye: 'wide', up: 0.8, brow: -0.9, mouth: 'wail', sweat: 1}), sad: F({brow: -0.8, mouth: 'frown'}),
  sleep: F({eye: 'sleep', mouth: 'small'}), proud: F({eye: 'happy', mouth: 'smirk'}), wink: F({eye: 'wink', mouth: 'smirk'}), sneak: F({eye: 'half', brow: 0.6, mouth: 'smirk'}),
  love: F({eye: 'heart', mouth: 'laugh', blush: 1}), shy: F({eye: 'happy', mouth: 'small', blush: 1, brow: -0.4}), dizzy: F({eye: 'spiral', mouth: 'wail'}),
  tongue: F({eye: 'wink', mouth: 'tongue'}), grit: F({brow: 0.8, mouth: 'grit', sweat: 1}), pout: F({eye: 'half', brow: 0.5, mouth: 'pout'}),
  think: F({px: 0.8, py: 0.9, brow: 0.3, up: 0.4, mouth: 'flat'}), money: F({eye: 'money', mouth: 'laugh'}), tired: F({eye: 'half', brow: -0.6, mouth: 'frown', sweat: 1}),
};
export const face = (name, o = {}) => ({...FACE[name], ...o});

function heart(c, x, y, r) { solid(c, '#ee3a58', () => { c.moveTo(x, y - r); c.bezierCurveTo(x - r * 1.7, y + r * 0.1, x - r * 0.8, y + r * 1.4, x, y + r * 0.45); c.bezierCurveTo(x + r * 0.8, y + r * 1.4, x + r * 1.7, y + r * 0.1, x, y - r); }, 0.012); }
function drawFace(c, f, fx, sp) {
  const ex = 0.102, ey = -0.005, lash = sp.hat === 'bun';
  for (const s of [-1, 1]) {
    const x = fx + s * ex, kind = f.eye === 'wink' ? (s > 0 ? 'happy' : 'open') : f.eye;
    if (kind === 'open' || kind === 'wide' || kind === 'half') {
      const wide = kind === 'wide', rx = wide ? 0.066 : 0.054, ry = wide ? 0.076 : 0.062;
      oval(c, x, ey, rx, ry, '#fff', 0.017); c.save(); c.beginPath(); c.ellipse(x, ey, rx - 0.006, ry - 0.006, 0, 0, TAU); c.clip();
      const px = x + f.px * 0.018 - s * 0.004, py = ey + f.py * 0.018 - 0.006, r = wide ? 0.028 : 0.037;
      oval(c, px, py, r, r * 1.08, '#6b4426', 0.008); dot(c, px, py, r * 0.58, '#140a08'); dot(c, px + 0.012, py + 0.015, 0.012, '#fff'); dot(c, px - 0.012, py - 0.016, 0.006, '#fff');
      if (kind === 'half') { c.fillStyle = sp.skin; c.fillRect(x - 0.08, ey + 0.008, 0.16, 0.09); line(c, INK, 0.018, () => { c.moveTo(x - 0.07, ey + 0.008); c.lineTo(x + 0.07, ey + 0.008); }); }
      c.restore();
      if (lash) for (let i = 0; i < 3; i++) line(c, INK, 0.012, () => { c.moveTo(x + s * (0.042 + i * 0.006), ey + 0.045 - i * 0.018); c.lineTo(x + s * (0.07 + i * 0.006), ey + 0.062 - i * 0.02); });
    }
    else if (kind === 'line') line(c, INK, 0.022, () => { c.moveTo(x - 0.05, ey); c.lineTo(x + 0.05, ey); });
    else if (kind === 'sleep') line(c, INK, 0.022, () => c.arc(x, ey + 0.035, 0.052, -2.45, -0.69));
    else if (kind === 'heart') heart(c, x, ey, 0.05);
    else if (kind === 'money') { oval(c, x, ey, 0.058, 0.064, '#fff', 0.017); c.save(); c.translate(x, ey); c.scale(1, -1); c.fillStyle = '#1c8a3a'; c.font = '700 0.1px BT2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹', 0, 0.008); c.restore(); }
    else if (kind === 'spiral') { oval(c, x, ey, 0.06, 0.064, '#fff', 0.015); line(c, INK, 0.011, () => { for (let a = 0; a < 14; a += 0.25) c.lineTo(x + Math.cos(a * s) * a * 0.0038, ey + Math.sin(a * s) * a * 0.0038); }); }
    else line(c, INK, 0.026, () => c.arc(x, ey - 0.03, 0.05, 0.6, 2.54));
    const by = ey + 0.098 + f.up * 0.035, tl = f.brow * 0.027;
    line(c, sp.brow ?? '#24120c', 0.027, () => { c.moveTo(x - 0.052 * s, by - tl); c.quadraticCurveTo(x, by + 0.018, x + 0.052 * s, by + tl); });
    oval(c, fx + s * 0.175, -0.085, 0.045 + f.blush * 0.012, 0.028 + f.blush * 0.008, `rgba(225,60,80,${0.26 + f.blush * 0.4})`);
    if (f.tears) for (let k = 0; k < 2; k++) solid(c, '#8fd8ff', () => { const tx = x + s * (0.055 + k * 0.05), ty = ey - 0.09 - k * 0.055; c.moveTo(tx, ty + 0.045); c.quadraticCurveTo(tx + 0.034, ty - 0.02, tx, ty - 0.026); c.quadraticCurveTo(tx - 0.034, ty - 0.02, tx, ty + 0.045); }, 0.01);
  }
  // nose
  oval(c, fx + f.px * 0.006, -0.085, 0.034, 0.028, sp.nose, 0.012); for (const s of [-1, 1]) dot(c, fx + s * 0.012, -0.093, 0.005, '#6a2a1c');
  const my = -0.162, x = fx, m = f.mouth, red = '#5e121c';
  const open = (g, ty) => { path(c, g); c.closePath(); c.fillStyle = red; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(x - 0.12, ty, 0.24, 0.05); oval(c, x, ty - 0.085, 0.055, 0.032, '#ee6a78'); c.restore(); path(c, g); c.closePath(); c.strokeStyle = INK; c.lineWidth = 0.017; c.stroke(); };
  if (f.talk > 0.05) open(() => c.ellipse(x, my - f.talk * 0.012, 0.045 + f.talk * 0.012, 0.014 + f.talk * 0.042, 0, 0, TAU), my + 0.004);
  else if (m === 'smile') line(c, INK, 0.02, () => c.arc(x, my + 0.055, 0.065, -2.2, -0.94));
  else if (m === 'flat') line(c, INK, 0.02, () => { c.moveTo(x - 0.04, my); c.lineTo(x + 0.04, my); });
  else if (m === 'small') oval(c, x, my, 0.017, 0.02, red, 0.012);
  else if (m === 'smirk') line(c, INK, 0.021, () => { c.moveTo(x - 0.052, my - 0.004); c.quadraticCurveTo(x + 0.01, my - 0.03, x + 0.065, my + 0.022); });
  else if (m === 'frown') line(c, INK, 0.021, () => c.arc(x, my - 0.05, 0.055, 0.93, 2.21));
  else if (m === 'pout') { line(c, INK, 0.02, () => c.arc(x, my - 0.028, 0.03, 0.7, 2.44)); oval(c, x, my - 0.022, 0.022, 0.012, '#c4505c'); }
  else if (m === 'o') open(() => c.ellipse(x, my - 0.015, 0.04, 0.052, 0, 0, TAU), my + 0.012);
  else if (m === 'wail') open(() => { c.moveTo(x - 0.075, my - 0.05); c.bezierCurveTo(x - 0.07, my + 0.05, x + 0.07, my + 0.05, x + 0.075, my - 0.05); c.quadraticCurveTo(x, my - 0.025, x - 0.075, my - 0.05); }, my + 0.002);
  else if (m === 'grit') { solid(c, '#fff', () => c.roundRect(x - 0.075, my - 0.035, 0.15, 0.058, 0.022), 0.015); line(c, INK, 0.008, () => { c.moveTo(x - 0.07, my - 0.006); c.lineTo(x + 0.07, my - 0.006); for (const d of [-0.037, 0, 0.037]) { c.moveTo(x + d, my - 0.033); c.lineTo(x + d, my + 0.02); } }); }
  else if (m === 'tongue') { open(() => { c.moveTo(x - 0.07, my + 0.015); c.quadraticCurveTo(x, my + 0.005, x + 0.07, my + 0.015); c.quadraticCurveTo(x, my - 0.075, x - 0.07, my + 0.015); }, my + 0.002); solid(c, '#ee6a78', () => c.ellipse(x + 0.015, my - 0.05, 0.032, 0.042, 0, 0, TAU), 0.012); }
  else open(() => { c.moveTo(x - 0.095, my + 0.025); c.quadraticCurveTo(x, my + 0.01, x + 0.095, my + 0.025); c.bezierCurveTo(x + 0.07, my - 0.095, x - 0.07, my - 0.095, x - 0.095, my + 0.025); }, my - 0.002);
  if (f.sweat) for (const [sx, sy] of [[-0.27, 0.12], [0.29, 0.05]]) solid(c, '#8fd8ff', () => { c.moveTo(sx, sy + 0.06); c.quadraticCurveTo(sx + 0.04, sy - 0.03, sx, sy - 0.03); c.quadraticCurveTo(sx - 0.04, sy - 0.03, sx, sy + 0.06); }, 0.012);
  if (f.vein) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) line(c, '#d8222c', 0.014, () => { c.moveTo(0.2 + a * 0.012, 0.17 + b * 0.045); c.quadraticCurveTo(0.2 + a * 0.012, 0.17 + b * 0.012, 0.2 + a * 0.045, 0.17 + b * 0.012); });
}

const headPath = (c) => { c.beginPath(); c.moveTo(0, 0.285); c.bezierCurveTo(0.19, 0.285, 0.285, 0.165, 0.285, 0.01); c.bezierCurveTo(0.285, -0.17, 0.17, -0.265, 0, -0.265); c.bezierCurveTo(-0.17, -0.265, -0.285, -0.17, -0.285, 0.01); c.bezierCurveTo(-0.285, 0.165, -0.19, 0.285, 0, 0.285); c.closePath(); };
function hairFront(c, sp, yaw) {
  if (!sp.hair) return; const s = yaw * 0.025, H = (f) => solid(c, sp.hair, f, 0.022, 'rgba(0,0,0,.3)');
  if (sp.hat === 'bun') H(() => { c.moveTo(-0.29, -0.02); c.bezierCurveTo(-0.36, 0.42, 0.36, 0.42, 0.29, -0.02); c.bezierCurveTo(0.25, 0.15, 0.08, 0.17, s, 0.235); c.bezierCurveTo(-0.08, 0.17, -0.25, 0.15, -0.29, -0.02); });
  else if (sp.old) for (const d of [-1, 1]) H(() => { c.moveTo(d * 0.282, -0.04); c.bezierCurveTo(d * 0.35, 0.05, d * 0.33, 0.19, d * 0.23, 0.22); c.bezierCurveTo(d * 0.2, 0.17, d * 0.25, 0.12, d * 0.22, 0.09); c.bezierCurveTo(d * 0.27, 0.06, d * 0.25, 0, d * 0.282, -0.04); });
  else { H(() => { c.moveTo(-0.29 + s, 0.03); c.bezierCurveTo(-0.34, 0.27, -0.18, 0.37, 0, 0.365); c.bezierCurveTo(0.21, 0.37, 0.35, 0.24, 0.29, 0.0); c.bezierCurveTo(0.26, 0.08, 0.24, 0.13, 0.2, 0.15); c.bezierCurveTo(0.12, 0.11, 0.02, 0.12, -0.02 + s, 0.175); c.bezierCurveTo(-0.05, 0.12, -0.11, 0.08, -0.19 + s, 0.07); c.bezierCurveTo(-0.17, 0.1, -0.17, 0.12, -0.17, 0.14); c.bezierCurveTo(-0.23, 0.12, -0.26, 0.08, -0.29 + s, 0.03); });
    for (const [x, y] of [[-0.15, 0.25], [-0.06, 0.28], [0.04, 0.29], [0.16, 0.27]]) line(c, 'rgba(180,120,80,.65)', 0.011, () => { c.moveTo(x + 0.04, y + 0.018); c.quadraticCurveTo(x, y, x - 0.025, y - 0.05); }); }
}
function hats(c, sp) {
  if (sp.hat === 'cap') { solid(c, sp.capC ?? '#2f55b8', () => { c.moveTo(-0.29, 0.19); c.bezierCurveTo(-0.28, 0.47, 0.28, 0.47, 0.29, 0.19); }); solid(c, sp.brimC ?? '#14213f', () => c.roundRect(-0.33, 0.165, 0.45, 0.058, 0.029)); }
  else if (sp.hat === 'chef') { for (const [x, y] of [[-0.14, 0.44], [0.14, 0.44], [0, 0.5]]) solid(c, '#fffdf8', () => c.arc(x, y, 0.13, 0, TAU)); solid(c, '#fffdf8', () => c.roundRect(-0.2, 0.2, 0.4, 0.17, 0.03)); }
}

/* ---------- limbs: two jointed pieces ---------- */
function ik(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3; const ux = dx / d, uy = dy / d; d = clamp(d, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return [[a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend], [a[0] + ux * d, a[1] + uy * d]]; }
function capsule(c, a, b, w, col) { line(c, INK, w + 0.04, () => { c.moveTo(...a); c.lineTo(...b); }); line(c, col, w, () => { c.moveTo(...a); c.lineTo(...b); }); line(c, 'rgba(255,255,255,.22)', w * 0.22, () => { c.moveTo(a[0] - w * 0.18, a[1]); c.lineTo(b[0] - w * 0.18, b[1]); }); }
const joint = (c, p, r, col) => { oval(c, p[0], p[1], r, r, col, 0.018); dot(c, p[0], p[1], r * 0.26, 'rgba(0,0,0,.35)'); };
function hand(c, h, el, sp) {
  const a = Math.atan2(h[1] - el[1], h[0] - el[0]);
  for (let i = -1; i <= 2; i++) oval(c, h[0] + Math.cos(a + i * 0.45 - 0.2) * 0.05, h[1] + Math.sin(a + i * 0.45 - 0.2) * 0.05, 0.019, 0.019, sp.skin, 0.014);
  solid(c, sp.skin, () => c.arc(h[0], h[1], 0.052, 0, TAU), 0.019);
  oval(c, h[0] + Math.cos(a + 1.9) * 0.042, h[1] + Math.sin(a + 1.9) * 0.042, 0.022, 0.032, sp.skin, 0.016, a);
}

/* ---------- body and clothes ---------- */
const torso = (c) => { c.moveTo(-0.12, 0.49); c.bezierCurveTo(-0.205, 0.46, -0.215, 0.22, -0.2, -0.03); c.quadraticCurveTo(0, -0.085, 0.2, -0.03); c.bezierCurveTo(0.215, 0.22, 0.205, 0.46, 0.12, 0.49); };
function clothes(c, sp) {
  const k = sp.top, gold = '#f2c94c';
  solid(c, k === 'saree' ? (sp.blouse ?? '#d8a22a') : sp.c1, () => torso(c));
  c.save(); path(c, () => torso(c)); c.clip();
  if (sp.check) for (let i = -3; i <= 4; i++) { line(c, sp.check, 0.014, () => { c.moveTo(i * 0.075, -0.1); c.lineTo(i * 0.075, 0.5); }); line(c, sp.check, 0.014, () => { c.moveTo(-0.3, i * 0.09 + 0.1); c.lineTo(0.3, i * 0.09 + 0.1); }); }
  if (k === 'saree') { solid(c, sp.c1, () => { c.moveTo(-0.21, 0.47); c.lineTo(-0.05, 0.5); c.lineTo(0.27, 0.05); c.lineTo(0.2, -0.1); c.lineTo(0.06, -0.08); }, 0.016); line(c, sp.c2, 0.024, () => { c.moveTo(-0.07, 0.47); c.lineTo(0.22, 0.04); }); }
  else if (k === 'apron') solid(c, sp.c2, () => { c.rect(-0.13, -0.12, 0.26, 0.44); }, 0.016);
  else if (k === 'silk') { line(c, sp.c2, 0.06, () => { c.moveTo(0, 0.45); c.lineTo(0, -0.1); }); if (sp.shawl) solid(c, sp.shawl, () => { c.moveTo(-0.23, 0.47); c.lineTo(-0.1, 0.5); c.lineTo(0.24, -0.02); c.lineTo(0.13, -0.1); }, 0.016); if (sp.chain) line(c, gold, 0.018, () => { c.moveTo(-0.11, 0.45); c.quadraticCurveTo(0, 0.22, 0.11, 0.45); }); }
  else { line(c, INK, 0.011, () => { c.moveTo(0, 0.4); c.lineTo(0, k === 'kurta' ? 0.05 : -0.06); }); for (const y of [0.3, 0.2, 0.1]) dot(c, 0.028, y, 0.016, k === 'kurta' ? sp.c2 : 'rgba(0,0,0,.35)'); }
  c.restore(); path(c, () => torso(c)); c.strokeStyle = INK; c.lineWidth = 0.026; c.stroke();
  if (k === 'shirt') for (const d of [-1, 1]) solid(c, sp.c2 ?? '#fff', () => { c.moveTo(0, 0.4); c.lineTo(d * 0.13, 0.5); c.lineTo(d * 0.085, 0.37); }, 0.015);
  else if (k === 'kurta' || k === 'silk') solid(c, sp.c2, () => c.roundRect(-0.085, 0.43, 0.17, 0.05, 0.02), 0.014);
}

/* ---------- the whole person ---------- */
export const rest = (o = {}) => ({hip: [0, 0.46], lean: 0, tilt: 0, yaw: 0, hA: [0.29, 0.44], hB: [-0.29, 0.44], fA: [0.11, 0.04], fB: [-0.11, 0.04], eA: 1, eB: -1, kA: 1, kB: -1, face: FACE.neutral, ...o});
export function drawStick(c, sp0, p) {
  const sp = {skin: '#e3a176', nose: '#d48a62', pants: '#34415c', shoe: '#3a2018', ...sp0};
  const hip = p.hip, rot = (x, y) => [hip[0] + x * Math.cos(-p.lean) - y * Math.sin(-p.lean), hip[1] + x * Math.sin(-p.lean) + y * Math.cos(-p.lean)];
  const shA = rot(0.17, 0.4), shB = rot(-0.17, 0.4), neck = rot(0, 0.47), head = [neck[0] + Math.sin(p.lean + p.tilt) * 0.2, neck[1] + Math.cos(p.lean + p.tilt) * 0.2];
  const skirt = sp.top === 'saree' || sp.top === 'dress' || sp.dhoti, sitting = hip[1] < 0.42;
  for (const [s, f, k, key] of [[1, p.fA, p.kA, 'A'], [-1, p.fB, p.kB, 'B']]) {
    const h = rot(s * 0.09, 0.0), L = clamp(Math.hypot(f[0] - h[0], f[1] - h[1]) / 2 + 0.004, 0.215, 0.25);
    // seated, seen from the front: thighs come forward, shins hang straight
    const [knee, foot] = sitting ? [[lerp(h[0], f[0], 0.85), h[1] - 0.05], f] : ik(h, f, L, L, k);
    if (!skirt || sitting) { const col = sp.top === 'saree' ? sp.c1 : sp.pants; capsule(c, h, knee, 0.095, col); capsule(c, knee, foot, 0.082, col); joint(c, knee, 0.046, col); }
    const dir = Math.abs(p.yaw) > 0.25 ? Math.sign(p.yaw) : (key === 'A' ? 1 : -1);
    solid(c, sp.top === 'saree' ? '#f2b021' : sp.shoe, () => c.ellipse(foot[0] + dir * 0.025, foot[1] - 0.008, 0.085, 0.043, 0, 0, TAU), 0.02);
  }
  if (skirt && !sitting) { const col = sp.dhoti ? '#fbf6ea' : sp.c1, hem = sp.top === 'dress' ? 0.19 : 0.06, mx = (p.fA[0] + p.fB[0]) / 2, half = sp.top === 'dress' ? 0.27 : Math.max(0.22, Math.abs(p.fA[0] - p.fB[0]) / 2 + 0.1);
    solid(c, col, () => { c.moveTo(hip[0] - 0.19, hip[1] + 0.04); c.lineTo(hip[0] + 0.19, hip[1] + 0.04); c.quadraticCurveTo(hip[0] + 0.22, hip[1] - 0.2, mx + half, hem); c.quadraticCurveTo(mx, hem - 0.05, mx - half, hem); c.quadraticCurveTo(hip[0] - 0.22, hip[1] - 0.2, hip[0] - 0.19, hip[1] + 0.04); });
    for (let i = -2; i <= 2; i++) line(c, 'rgba(0,0,0,.18)', 0.012, () => { c.moveTo(hip[0] + i * 0.05, hip[1] - 0.03); c.lineTo(mx + i * 0.09, hem + 0.02); });
    line(c, sp.c2 ?? '#f2c94c', 0.028, () => { c.moveTo(mx - half + 0.01, hem + 0.015); c.quadraticCurveTo(mx, hem - 0.025, mx + half - 0.01, hem + 0.015); }); }
  c.save(); c.translate(...hip); c.rotate(-p.lean); clothes(c, sp); c.restore();
  // head
  c.save(); c.translate(...head); c.rotate(-p.tilt - p.lean * 0.5);
  if (sp.hat === 'bun') { solid(c, sp.hair, () => c.ellipse(0, 0.355, 0.12, 0.095, 0, 0, TAU), 0.022, 'rgba(0,0,0,.3)'); solid(c, sp.hair, () => c.ellipse(0, 0.02, 0.315, 0.3, 0, 0, TAU), 0.022, 'rgba(0,0,0,.3)'); }
  for (const d of [-1, 1]) { solid(c, sp.skin, () => c.ellipse(d * 0.29, -0.02, 0.052, 0.07, 0, 0, TAU), 0.02); line(c, 'rgba(120,40,20,.5)', 0.012, () => c.arc(d * 0.29, -0.02, 0.026, d > 0 ? -1.3 : 1.84, d > 0 ? 1.3 : 4.44)); if (sp.hat === 'bun') { oval(c, d * 0.3, -0.1, 0.028, 0.03, '#f2c94c', 0.012); solid(c, '#f2c94c', () => { c.moveTo(d * 0.3 - 0.032, -0.14); c.lineTo(d * 0.3 + 0.032, -0.14); c.lineTo(d * 0.3, -0.2); }, 0.01); } }
  solid(c, sp.skin, () => { c.moveTo(0, 0.285); c.bezierCurveTo(0.19, 0.285, 0.285, 0.165, 0.285, 0.01); c.bezierCurveTo(0.285, -0.17, 0.17, -0.265, 0, -0.265); c.bezierCurveTo(-0.17, -0.265, -0.285, -0.17, -0.285, 0.01); c.bezierCurveTo(-0.285, 0.165, -0.19, 0.285, 0, 0.285); }, 0.028, 'rgba(150,40,30,.2)');
  oval(c, -0.15, 0.1, 0.045, 0.022, 'rgba(255,255,255,.35)', 0, 0.6);
  hairFront(c, sp, p.yaw);
  const fx = p.yaw * 0.095;
  drawFace(c, p.face, fx, sp);
  if (sp.bindi) oval(c, fx, 0.128, 0.02, 0.022, '#d8222c', 0.006);
  if (sp.jasmine) for (let i = -4; i <= 4; i++) oval(c, i * 0.045, 0.325 - i * i * 0.006, 0.022, 0.022, '#fff', 0.008);
  if (sp.tilak) line(c, '#d8222c', 0.022, () => { c.moveTo(fx, 0.12); c.lineTo(fx, 0.19); });
  if (sp.specs) { for (const d of [-1, 1]) line(c, '#8a5a1c', 0.016, () => c.arc(fx + d * 0.102, -0.005, 0.077, 0, TAU)); line(c, '#8a5a1c', 0.012, () => { c.moveTo(fx - 0.026, 0.01); c.quadraticCurveTo(fx, 0.032, fx + 0.026, 0.01); }); }
  if (sp.stache) solid(c, sp.stache, () => { const m = -0.125; c.moveTo(fx, m + 0.018); c.bezierCurveTo(fx - 0.05, m + 0.042, fx - 0.11, m, fx - 0.14, m - 0.04); c.bezierCurveTo(fx - 0.09, m - 0.018, fx - 0.04, m - 0.036, fx, m - 0.012); c.bezierCurveTo(fx + 0.04, m - 0.036, fx + 0.09, m - 0.018, fx + 0.14, m - 0.04); c.bezierCurveTo(fx + 0.11, m, fx + 0.05, m + 0.042, fx, m + 0.018); }, 0.012);
  if (sp.mask) { solid(c, sp.mask, () => { c.moveTo(-0.29, -0.05); c.quadraticCurveTo(fx, -0.075, 0.29, -0.05); c.quadraticCurveTo(0.23, -0.24, fx, -0.3); c.quadraticCurveTo(-0.23, -0.24, -0.29, -0.05); }); }
  hats(c, sp);
  c.restore();
  // arms go over body and head
  const hands = {}, elbows = {};
  for (const [name, s, t, e] of [['B', shB, p.hB, p.eB], ['A', shA, p.hA, p.eA]]) { const [el, h] = ik(s, t, 0.235, 0.235, e); const col = sp.top === 'saree' ? sp.blouse : sp.c1; capsule(c, s, el, 0.08, col); capsule(c, el, h, 0.068, col); joint(c, s, 0.047, col); joint(c, el, 0.04, col); hands[name] = h; elbows[name] = el; }
  p.under?.(c, hands, head);
  for (const n of ['B', 'A']) hand(c, hands[n], elbows[n], sp);
  p.over?.(c, hands, head);
  return {hands, head};
}

/* ---------- actions: name -> (time in seconds, options) -> pose. Mix any action with any face. ---------- */
const sn = Math.sin, ab = Math.abs;
const walk = (t, o = {}) => { const p = t * 6.6, s = sn(p), k = Math.cos(p); return {yaw: 0.6, lean: 0.05, hip: [0, 0.455 + ab(k) * 0.03], fA: [s * 0.2, 0.04 + Math.max(0, k) * 0.1], fB: [-s * 0.2, 0.04 + Math.max(0, -k) * 0.1], kA: 1, kB: 1, hA: [0.12 - s * 0.24, 0.48], hB: [-0.12 + s * 0.24, 0.48], eA: 1, eB: 1, ...o}; };
export const ACTIONS = {
  idle: (t) => ({hip: [0, 0.46 + sn(t * 2.4) * 0.006], tilt: sn(t * 1.3) * 0.03}),
  walk: (t) => walk(t),
  run: (t) => { const p = t * 11, s = sn(p), k = Math.cos(p); return walk(t, {lean: 0.24, hip: [0, 0.46 + ab(k) * 0.07], fA: [s * 0.3, 0.05 + Math.max(0, k) * 0.2], fB: [-s * 0.3, 0.05 + Math.max(0, -k) * 0.2], hA: [0.24 - s * 0.3, 0.62 + s * 0.1], hB: [-0.1 + s * 0.3, 0.62 - s * 0.1], face: FACE.scared}); },
  wave: (t) => ({hA: [0.43 + sn(t * 9) * 0.07, 1.04], eA: -1, tilt: 0.07, face: FACE.laugh}),
  point: (t) => ({hA: [0.58, 0.88 + sn(t * 4) * 0.01], eA: 1, lean: 0.05, yaw: 0.5, face: face('sneak', {px: 1})}),
  namaste: (t) => ({hA: [0.035, 0.7], hB: [-0.035, 0.7], eA: -1, eB: 1, tilt: 0.08 + sn(t * 2) * 0.03, face: FACE.proud}),
  clap: (t) => { const d = 0.04 + ab(sn(t * 10)) * 0.12; return {hA: [d, 0.74], hB: [-d, 0.74], eA: -1, eB: 1, face: FACE.laugh}; },
  laugh: (t) => ({hip: [0, 0.455 + ab(sn(t * 11)) * 0.018], lean: -0.1, tilt: sn(t * 11) * 0.05, hA: [0.12, 0.55], hB: [-0.12, 0.55], eA: 1, eB: -1, face: FACE.laugh}),
  cry: (t) => ({hip: [0, 0.455 + sn(t * 8) * 0.008], hA: [0.17 + sn(t * 8) * 0.02, 0.98], hB: [-0.17 - sn(t * 8) * 0.02, 0.98], eA: 1, eB: -1, tilt: -0.08, face: FACE.cry}),
  angry: (t) => ({hip: [sn(t * 40) * 0.007, 0.45], lean: 0.08, hA: [0.3, 0.46 + ab(sn(t * 7)) * 0.1], hB: [-0.3, 0.46 + ab(sn(t * 7 + 1.5)) * 0.1], fA: [0.17, 0.04], fB: [-0.17, 0.04], face: FACE.angry}),
  shock: (t) => { const j = Math.max(0, sn(clamp((t % 1.6) / 0.5) * Math.PI)) * 0.16; return {hip: [0, 0.46 + j], hA: [0.42, 1.0], hB: [-0.42, 1.0], eA: -1, eB: 1, fA: [0.2, 0.04 + j], fB: [-0.2, 0.04 + j], face: FACE.shock}; },
  scared: (t) => ({hip: [sn(t * 34) * 0.012, 0.43], hA: [0.1, 0.82], hB: [-0.1, 0.8], eA: -1, eB: 1, kA: 1, kB: -1, fA: [0.08, 0.04], fB: [-0.08, 0.04], face: FACE.scared}),
  facepalm: (t) => ({hA: [0.05, 1.15], eA: -1, tilt: -0.14 + sn(t * 1.5) * 0.03, lean: 0.05, face: face('tired', {eye: 'line'})}),
  think: (t) => ({hA: [0.09, 0.9], eA: -1, hB: [0.05, 0.62], eB: 1, tilt: 0.12 + sn(t * 1.2) * 0.02, face: FACE.think}),
  shrug: (t) => { const u = ab(sn(t * 2.5)) * 0.08; return {hA: [0.42, 0.74 + u], hB: [-0.42, 0.74 + u], eA: 1, eB: -1, tilt: 0.13, face: face('flat', {up: 1})}; },
  thumbsup: (t) => ({hA: [0.3, 0.82 + sn(t * 6) * 0.025], eA: 1, face: FACE.wink}),
  victory: (t) => ({hip: [0, 0.46 + ab(sn(t * 7)) * 0.07], hA: [0.34, 1.34], hB: [-0.34, 1.34], eA: -1, eB: 1, face: FACE.laugh}),
  dance: (t) => { const s = sn(t * 6); return {hip: [s * 0.07, 0.43 + ab(s) * 0.03], lean: s * 0.13, hA: s > 0 ? [0.36, 1.2] : [0.42, 0.62], hB: s > 0 ? [-0.42, 0.62] : [-0.36, 1.2], eA: -1, eB: 1, fA: [0.18, 0.04 + Math.max(0, s) * 0.12], fB: [-0.18, 0.04 + Math.max(0, -s) * 0.12], face: FACE.laugh}; },
  phone: (t) => ({hA: [0.09, 0.72], hB: [-0.07, 0.7], eA: -1, eB: 1, tilt: -0.07, face: face('neutral', {py: -1, eye: 'half'}), over: (c, h) => { const x = (h.A[0] + h.B[0]) / 2, y = h.A[1] + 0.04; solid(c, '#26262e', () => c.roundRect(x - 0.06, y - 0.09, 0.12, 0.19, 0.018), 0.012); oval(c, x, y + 0.005, 0.016, 0.016, '#8ad8ff'); }}),
  give: (t) => ({hA: [0.42 + sn(t * 3) * 0.08, 0.7], eA: 1, lean: 0.08, yaw: 0.5, face: face('neutral', {px: 1}), over: (c, h) => { solid(c, '#7ac87a', () => c.rect(h.A[0] - 0.02, h.A[1] - 0.02, 0.19, 0.095), 0.012); oval(c, h.A[0] + 0.075, h.A[1] + 0.028, 0.027, 0.027, '#e8f4d8', 0.008); }}),
  sit: (t) => ({hip: [0, 0.36 + sn(t * 2) * 0.004], fA: [0.18, 0.04], fB: [-0.18, 0.04], kA: -1, kB: 1, hA: [0.13, 0.38], hB: [-0.13, 0.38]}),
  sleep: (t) => ({hip: [0, 0.36 + sn(t * 1.7) * 0.01], fA: [0.18, 0.04], fB: [-0.18, 0.04], kA: -1, kB: 1, hA: [0.12, 0.37], hB: [-0.12, 0.37], tilt: 0.28 + sn(t * 1.7) * 0.05, face: face('sleep', {mouth: 'o'})}),
  hold: (t) => ({hA: [0.33, 1.34], eA: -1, lean: sn(t * 2.2) * 0.07, face: FACE.tired}),
};
export const act = (name, t, o = {}) => rest({...ACTIONS[name](t), ...o});

/* ---------- cast (same keys as the stickman cast, so existing videos work) ---------- */
const BL = '#24150f', skin = (s, n) => ({skin: s, nose: n}), A = skin('#e8ab80', '#da9268'), B = skin('#cf8d62', '#bf7a52'), C = skin('#b9784f', '#a86840');
export const CAST = {
  suresh: {...A, hair: BL, top: 'shirt', c1: '#1f9a93', c2: '#e8fff8', check: 'rgba(255,255,255,.3)', pants: '#2e3a5c'},
  uncle: {...C, old: true, hair: '#d9d6d2', brow: '#c8c4c0', top: 'silk', c1: '#7a1f3a', c2: '#e8b83a', shawl: '#f1e3c4', chain: true, stache: '#e4e1dc', tilak: true, dhoti: true},
  caterer: {...B, hat: 'chef', hair: BL, top: 'apron', c1: '#f4efe6', c2: '#c8362c', stache: BL},
  server: {...B, hat: 'cap', capC: '#f4efe6', brimC: '#cfc8b8', hair: BL, top: 'shirt', c1: '#f4efe6', c2: '#d8d0bc'},
  host: {...A, hair: BL, top: 'kurta', c1: '#e9d8a0', c2: '#a8352c', stache: BL, tilak: true, dhoti: true},
  auntyR: {...A, hat: 'bun', jasmine: true, hair: BL, top: 'saree', c1: '#c8362c', c2: '#ffcb30', blouse: '#2f7a4a', bindi: true},
  auntyG: {...B, hat: 'bun', jasmine: true, hair: BL, top: 'saree', c1: '#2e8a58', c2: '#ffcb30', blouse: '#c8362c', bindi: true},
  auntyB: {...C, hat: 'bun', jasmine: true, hair: '#3a2a26', top: 'saree', c1: '#3a58b8', c2: '#f0d8a0', blouse: '#e8a22a', bindi: true},
  auntyP: {...A, hat: 'bun', jasmine: true, hair: BL, top: 'saree', c1: '#b8368a', c2: '#ffe08a', blouse: '#f4efe6', bindi: true},
  nani: {...B, hat: 'bun', hair: '#d8d4dc', brow: '#8a8488', top: 'saree', c1: '#f2eee6', c2: '#a8352c', blouse: '#f2eee6', bindi: true, specs: true},
  manA: {...C, hair: BL, top: 'kurta', c1: '#e8a85a', c2: '#7a3a1a', stache: BL},
  manB: {...B, old: true, hair: '#8a858c', top: 'shirt', c1: '#d8d4c0', c2: '#ffffff', specs: true},
  manC: {...A, hat: 'cap', capC: '#8a3a3a', brimC: '#4a1c1c', hair: BL, top: 'shirt', c1: '#3a8a6a', c2: '#e8f0e8'},
  boy: {...A, hair: BL, top: 'shirt', c1: '#6b45b8', c2: '#ffe08a'},
  girl: {...A, hat: 'bun', hair: BL, top: 'dress', c1: '#f06a2b', c2: '#fff0d8', bindi: true},
  greeter: {...B, hair: BL, top: 'shirt', c1: '#c8d4e8', c2: '#ffffff', stache: BL, specs: true},
};
