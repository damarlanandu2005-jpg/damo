// 2D barber on a skeleton. Units are metres; feet at y=0; faces screen-right.
import {C} from './look.js';
const INK = C.ink, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const S = 0.24, THIGH = 0.38, SHIN = 0.38, R = 0.25;
export const X0 = -0.53, DIST = 4 * S;          // two full walk cycles each way

export const bodyX = (t) => t < 1.8 ? X0 + DIST * ease((t - 0.1) / 1.6) : X0 + DIST * (1 - ease((t - 2.1) / 1.6));
// yaw of the head: 0 = to camera, + = screen-right
const keys = [[0, 0.55], [1.5, 0.55], [1.9, 0.05], [2.2, 0.6], [3.7, 0.55], [4.2, -0.85], [4.6, -0.85], [5.2, 0.95], [5.7, 0]];
const key = (t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, va] = keys[i], [b, vb] = keys[i + 1]; return lerp(va, vb, ease((t - a) / (b - a))); };

// foot position relative to the body, driven by distance travelled, so a planted foot cannot slide
export function foot(x, i) {
  let u = ((x - X0) / (4 * S) * 2 + i * 0.5) % 1; if (u < 0) u += 1;
  if (u < 0.5) return {dx: S / 2 - 2 * S * u, y: 0, down: true};
  const v = (u - 0.5) * 2; return {dx: -S / 2 + S * ease(v), y: Math.sin(Math.PI * v) * 0.085, down: false};
}
// two-bone solver: returns the knee
function knee(hx, hy, fx, fy) {
  const dx = fx - hx, dy = fy - hy, d = Math.min(Math.hypot(dx, dy), THIGH + SHIN - 1e-4), a = Math.atan2(dy, dx);
  const b = Math.acos(clamp((THIGH ** 2 + d * d - SHIN ** 2) / (2 * THIGH * d), -1, 1));
  return [hx + THIGH * Math.cos(a + b), hy + THIGH * Math.sin(a + b)];
}
const shape = (c, fill, path, lw = 0.018) => { c.beginPath(); path(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const stroke = (c, col, w, path) => { c.beginPath(); path(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
// a smooth limb through three joints, with a thin light edge
function limb(c, a, m, b, w = 0.044, edge = 'rgba(150,130,200,.55)') {
  const cx = 2 * m[0] - (a[0] + b[0]) / 2, cy = 2 * m[1] - (a[1] + b[1]) / 2;
  const q = (ox) => () => { c.moveTo(a[0] + ox, a[1]); c.quadraticCurveTo(cx * 0.8 + (a[0] + b[0]) * 0.1 + ox, cy * 0.8 + (a[1] + b[1]) * 0.1, b[0] + ox, b[1]); };
  stroke(c, INK, w, q(0)); stroke(c, edge, w * 0.2, q(-w * 0.22));
}
function shoe(c, x, y, tilt) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  shape(c, '#3b1c16', () => { c.moveTo(-0.055, 0); c.quadraticCurveTo(-0.07, 0.085, 0.01, 0.075); c.quadraticCurveTo(0.05, 0.045, 0.1, 0.048); c.quadraticCurveTo(0.15, 0.03, 0.13, 0); c.closePath(); });
  stroke(c, 'rgba(255,200,150,.65)', 0.01, () => { c.moveTo(0.06, 0.033); c.quadraticCurveTo(0.1, 0.037, 0.12, 0.018); }); c.restore();
}
// mitten hand with thumb and finger lines
function hand(c, x, y, ang) {
  c.save(); c.translate(x, y); c.rotate(ang);
  shape(c, '#fbeadb', () => { c.moveTo(-0.02, -0.035); c.bezierCurveTo(0.04, -0.06, 0.09, -0.035, 0.085, 0.005); c.bezierCurveTo(0.09, 0.05, 0.03, 0.055, -0.02, 0.035); c.closePath(); }, 0.014);
  shape(c, '#fbeadb', () => c.ellipse(0.025, 0.045, 0.035, 0.018, 0.5, 0, TAU), 0.012);
  for (const f of [-0.015, 0.01]) stroke(c, INK, 0.007, () => { c.moveTo(0.05, f); c.lineTo(0.082, f); });
  c.restore();
}
function scissors(c, x, y, ang, open) {
  c.save(); c.translate(x, y); c.rotate(ang);
  for (const s of [-1, 1]) { c.save(); c.rotate(s * open); shape(c, '#e8f0fa', () => { c.moveTo(0, -0.014); c.lineTo(0.17, 0.002); c.lineTo(0, 0.016); }, 0.009); stroke(c, '#8f9db4', 0.017, () => c.ellipse(-0.058, s * 0.028, 0.034, 0.026, 0, 0, TAU)); c.restore(); }
  shape(c, INK, () => c.arc(0, 0, 0.01, 0, TAU), 0); c.restore();
}

// head: hair and features live on a sphere, so any turn angle (even the back) is correct
const headC = document.createElement('canvas'); headC.width = headC.height = 340; const hx = headC.getContext('2d');
const HL = [[0, 0.62], [0.7, 0.6], [1.05, 0.42], [1.25, -0.04], [1.42, 0.17], [1.75, 0.16], [2.1, -0.28], [2.6, -0.5], [3.15, -0.56]];
function hairline(a) { let i = 0; while (i < HL.length - 2 && a > HL[i + 1][0]) i++; const [p, u] = HL[i], [q, v] = HL[i + 1]; return lerp(u, v, ease((a - p) / (q - p))); }
function paintHead(yaw) {
  const N = 340, img = hx.createImageData(N, N), d = img.data, sy = Math.sin(yaw), cy = Math.cos(yaw);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const px = (i + 0.5) / N * 2 - 1, py = 1 - (j + 0.5) / N * 2, r2 = px * px + py * py; if (r2 > 1) continue;
    const pz = Math.sqrt(1 - r2), x = px * cy - pz * sy, z = px * sy + pz * cy, az = Math.abs(Math.atan2(x, z));
    // hairline height for each direction round the head (smooth curve through these points)
    const sa = Math.atan2(x, z), line = hairline(az) - 0.12 * Math.exp(-(((sa + 0.45) / 0.4) ** 2));
    let col;
    if (py > line) { const sheen = Math.max(0, 1 - Math.abs(py - 0.72 - 0.05 * Math.sin(Math.atan2(x, z) * 9)) / 0.07); col = [58 + sheen * 80, 30 + sheen * 48, 24 + sheen * 30]; }
    else col = [252, 238, 224];
    const light = clamp((-px * 0.45 + py * 0.55 + pz * 0.7), 0, 1), sh = light < 0.36 ? 0.84 : light < 0.46 ? lerp(0.84, 1, (light - 0.36) * 10) : 1;
    const rim = Math.max(0, px * 0.9 - pz) * 0.9, k = (j * N + i) * 4;
    d[k] = col[0] * sh + rim * 40; d[k + 1] = col[1] * sh * (sh < 1 ? 0.95 : 1) + rim * 80; d[k + 2] = col[2] * sh + rim * 170;
    d[k + 3] = clamp((1 - Math.sqrt(r2)) * N / 2, 0, 1) * 255;
  }
  hx.putImageData(img, 0, 0);
}
// draw something stuck on the sphere at (azimuth, elevation)
function on(c, yaw, az, el, draw) {
  yaw -= 0.4 * Math.sin(yaw) * Math.max(0, Math.cos(yaw / 2));   // keeps one eye and the moustache visible in side view
  const a = az + yaw, w = Math.cos(a) * Math.cos(el); if (w <= 0.08) return;
  c.save(); c.translate(R * Math.sin(a) * Math.cos(el), R * Math.sin(el)); c.scale(Math.max(Math.cos(a), 0.2), 1); draw(c); c.restore();
}
export function drawHead(c, yaw, t) {
  const sy = Math.sin(yaw);
  const ear = (side) => { const a = side * 1.6 + yaw; if (Math.abs(Math.sin(a)) < 0.45) return; shape(c, '#f3dccd', () => c.ellipse(R * Math.sin(a), -0.03, 0.035, 0.052, 0, 0, TAU), 0.016); };
  for (const s of [-1, 1]) if (Math.cos(s * 1.6 + yaw) <= 0) ear(s);
  paintHead(yaw); c.save(); c.scale(1, -1); c.drawImage(headC, -R, -R, 2 * R, 2 * R); c.restore();
  stroke(c, INK, 0.028, () => c.arc(0, 0, R, 0, TAU));
  for (const s of [-1, 1]) if (Math.cos(s * 1.6 + yaw) > 0) ear(s);
  const side = clamp((Math.abs(sy) - 0.7) / 0.3, 0, 1);      // nose sticks out of the outline in side view
  if (side > 0 && Math.cos(yaw) > -0.25) { const k = Math.sign(sy), ex = k * R; c.beginPath(); c.moveTo(ex - k * 0.006, -0.012); c.quadraticCurveTo(ex + k * 0.075 * side, -0.07, ex - k * 0.012, -0.1); c.fillStyle = '#f3dccd'; c.fill(); stroke(c, INK, 0.022, () => { c.moveTo(ex - k * 0.006, -0.012); c.quadraticCurveTo(ex + k * 0.075 * side, -0.07, ex - k * 0.012, -0.1); }); }
  const blink = (t > 1.95 && t < 2.05) || (t > 4.45 && t < 4.55) || (t > 5.75 && t < 5.85), smile = ease((t - 5.4) / 0.4);
  for (const s of [-1, 1]) {
    on(c, yaw, s * 0.32, 0.07, () => { if (blink || smile > 0.6) stroke(c, INK, 0.018, () => c.arc(0, smile > 0.6 ? -0.012 : 0.012, 0.028, smile > 0.6 ? 0.5 : 3.7, smile > 0.6 ? 2.64 : 5.7)); else { shape(c, INK, () => c.ellipse(0, 0, 0.022, 0.03, 0, 0, TAU), 0); shape(c, '#fff', () => c.arc(0.007, 0.011, 0.007, 0, TAU), 0); } });
    on(c, yaw, s * 0.33, 0.35, () => stroke(c, INK, 0.026, () => { c.moveTo(-0.045, -s * 0.006); c.quadraticCurveTo(0, 0.028 + smile * 0.012, 0.045, s * 0.006); }));
  }
  on(c, yaw, 0, -0.5, () => { if (smile > 0.3) shape(c, '#7a1f2c', () => { c.moveTo(-0.045, -0.01); c.quadraticCurveTo(0, -0.085, 0.045, -0.01); c.closePath(); }, 0.012); else stroke(c, INK, 0.016, () => { c.moveTo(-0.035, -0.015); c.quadraticCurveTo(0, -0.035, 0.035, -0.012); }); });
  on(c, yaw, 0, -0.26, () => shape(c, '#3a1d18', () => { c.moveTo(0, 0.02); c.bezierCurveTo(-0.05, 0.05, -0.08, -0.03, -0.135, 0.015); c.bezierCurveTo(-0.11, -0.065, -0.03, -0.05, 0, -0.018); c.bezierCurveTo(0.03, -0.05, 0.11, -0.065, 0.135, 0.015); c.bezierCurveTo(0.08, -0.03, 0.05, 0.05, 0, 0.02); }, 0.01));
  on(c, yaw, 0, -0.1, () => stroke(c, INK, 0.014, () => { c.moveTo(0.004 * sy, 0.018); c.quadraticCurveTo(0.03 * Math.sign(sy || 1), -0.012, 0, -0.016); }));
}

export function drawBarber(c, t) {
  const x = bodyX(t), v = (bodyX(t + 0.04) - bodyX(t - 0.04)) / 0.08, walk = clamp(Math.abs(v) / 0.5, 0, 1);
  const f = [foot(x, 0), foot(x, 1)], phase = (x - X0) / (2 * S) * TAU;
  const hipY = 0.778 - 0.016 * (1 + Math.cos(phase * 2)) * walk + 0.004 * Math.sin(t * 3);
  const lean = -clamp(v, -1, 1) * 0.055, yaw = key(t);
  const shoulder = [-lean * 0.45, hipY + 0.43], neck = [-lean * 0.5, hipY + 0.5];
  const arm = (side) => {                      // side: 0 far, 1 near
    const swing = Math.cos((x - X0) / (2 * S) * TAU + side * Math.PI) * 0.12 * walk;
    const a = [shoulder[0] + (side ? -0.13 : 0.13), shoulder[1] - 0.02];
    if (side) { const h = [a[0] - 0.15 + swing, hipY + 0.07 + Math.abs(swing) * 0.25]; limb(c, a, [a[0] - 0.17 + swing * 0.3, hipY + 0.25], h); hand(c, h[0], h[1] - 0.01, -1.75 + swing * 2);
      c.save(); c.translate(h[0] - 0.01, h[1] - 0.075); c.rotate(0.5); stroke(c, INK, 0.036, () => { c.moveTo(-0.08, 0); c.lineTo(0.07, 0); }); stroke(c, '#2f6cf0', 0.02, () => { c.moveTo(-0.08, 0); c.lineTo(0.07, 0); }); for (let i = 0; i < 9; i++) stroke(c, '#2f6cf0', 0.007, () => { c.moveTo(-0.07 + i * 0.016, -0.008); c.lineTo(-0.07 + i * 0.016, -0.045); }); c.restore();
    } else { const h = [a[0] + 0.19 - swing * 0.5, hipY + 0.3 + Math.sin(t * 2) * 0.01]; limb(c, a, [a[0] + 0.14, hipY + 0.17], h); scissors(c, h[0] + 0.07, h[1] + 0.025, 0.75, 0.1 + 0.2 * Math.abs(Math.sin(t * 7))); hand(c, h[0], h[1], 0.5); }
  };
  const leg = (i) => { const hip = [i ? -0.07 : 0.07, hipY], base = i ? -0.07 : 0.07, ft = [base + f[i].dx, f[i].y + 0.035];
    const k = knee(hip[0], hip[1], ft[0], ft[1]); limb(c, hip, k, ft, 0.064, i ? '#7468a8' : '#3d3260'); shoe(c, ft[0], f[i].y + 0.002, f[i].down ? 0 : -0.25 * Math.sign(v)); };

  arm(0); leg(0); leg(1);
  // torso: a spine-bent shape with layered costume
  c.save(); c.translate(0, hipY); c.transform(1, 0, -lean, 1, 0, 0); c.translate(0, -hipY);
  const y = (h) => hipY + h, flap = clamp(v, -1, 1) * 0.035 + Math.sin(t * 9) * 0.008 * walk;
  const body = () => { c.moveTo(-0.13, y(0.5)); c.bezierCurveTo(-0.23, y(0.47), -0.24, y(0.18), -0.2, y(-0.03)); c.quadraticCurveTo(0, y(-0.1), 0.2, y(-0.03)); c.bezierCurveTo(0.25, y(0.18), 0.23, y(0.47), 0.13, y(0.5)); c.quadraticCurveTo(0, y(0.55), -0.13, y(0.5)); };
  shape(c, '#f7ead2', body, 0);
  c.save(); c.beginPath(); body(); c.clip();
  for (const s of [-1, 1]) { shape(c, C.vest, () => { c.moveTo(s * 0.12, y(0.56)); c.lineTo(s * 0.02, y(0.24)); c.lineTo(s * 0.012, y(-0.12)); c.lineTo(s * 0.3, y(-0.12)); c.lineTo(s * 0.3, y(0.56)); }, 0.012);
    shape(c, '#0b5a4a', () => { c.moveTo(s * 0.12, y(0.55)); c.lineTo(s * 0.024, y(0.25)); c.lineTo(s * 0.1, y(0.34)); c.lineTo(s * 0.085, y(0.38)); c.lineTo(s * 0.15, y(0.42)); }, 0.01);
    for (let i = 0; i < 5; i++) stroke(c, 'rgba(255,224,150,.22)', 0.006, () => { c.moveTo(s * (0.05 + i * 0.035), y(0.2)); c.quadraticCurveTo(s * (0.06 + i * 0.042), y(0.06), s * (0.05 + i * 0.038), y(-0.1)); }); }
  for (const h of [0.2, 0.12]) shape(c, C.gold, () => c.arc(0.045, y(h), 0.013, 0, TAU), 0.007);
  stroke(c, C.gold, 0.012, () => { c.moveTo(0.05, y(0.16)); c.quadraticCurveTo(0.11, y(0.08), 0.16, y(0.17)); });
  // form shading: warm key from the left, cool shade and rim on the right
  const g = c.createLinearGradient(-0.23, 0, 0.23, 0); g.addColorStop(0, 'rgba(255,190,90,.30)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.62, 'rgba(40,20,90,0)'); g.addColorStop(0.66, 'rgba(40,20,90,.30)'); g.addColorStop(0.93, 'rgba(40,20,90,.38)'); g.addColorStop(1, 'rgba(120,180,255,.75)'); c.fillStyle = g; c.fillRect(-0.3, y(-0.2), 0.6, 0.8);
  c.restore(); shape(c, null, body, 0.026);
  const apron = () => { c.moveTo(-0.19, y(0.05)); c.lineTo(0.19, y(0.05)); c.quadraticCurveTo(0.215 - flap * 0.3, y(-0.08), 0.215 - flap, y(-0.23)); c.quadraticCurveTo(0 - flap, y(-0.265), -0.215 - flap, y(-0.23)); c.quadraticCurveTo(-0.215 - flap * 0.3, y(-0.08), -0.19, y(0.05)); };
  const ag = c.createLinearGradient(-0.22, 0, 0.22, 0); ag.addColorStop(0, '#b8602e'); ag.addColorStop(0.5, '#8d4223'); ag.addColorStop(0.68, '#682c1a'); ag.addColorStop(1, '#5a2a30'); shape(c, ag, apron, 0.022);
  stroke(c, '#e0a050', 0.007, () => { c.moveTo(-0.19 - flap, y(-0.205)); c.quadraticCurveTo(-flap, y(-0.235), 0.19 - flap, y(-0.205)); });
  stroke(c, INK, 0.044, () => { c.moveTo(-0.195, y(0.05)); c.quadraticCurveTo(0, y(0.025), 0.195, y(0.05)); });
  stroke(c, '#d8872f', 0.024, () => { c.moveTo(-0.195, y(0.05)); c.quadraticCurveTo(0, y(0.025), 0.195, y(0.05)); });
  for (const [dx, col] of [[0.005, '#e8f0fa'], [0.045, '#2b2b3c'], [0.085, '#f2a516']]) { stroke(c, INK, 0.028, () => { c.moveTo(dx - flap * 0.5, y(-0.08)); c.lineTo(dx + 0.01 - flap * 0.5, y(-0.01)); }); stroke(c, col, 0.014, () => { c.moveTo(dx - flap * 0.5, y(-0.08)); c.lineTo(dx + 0.01 - flap * 0.5, y(-0.01)); }); }
  shape(c, '#5d2616', () => c.roundRect(-0.035 - flap * 0.6, y(-0.165), 0.17, 0.1, 0.02), 0.012);
  for (const s of [-1, 1]) shape(c, '#fff6e4', () => { c.moveTo(0, y(0.47)); c.lineTo(s * 0.11, y(0.54)); c.lineTo(s * 0.085, y(0.44)); c.closePath(); }, 0.012);
  for (const s of [-1, 1]) shape(c, C.red, () => { c.moveTo(0, y(0.44)); c.quadraticCurveTo(s * 0.05, y(0.5) , s * 0.095, y(0.485) - flap * 0.4 * s); c.lineTo(s * 0.09, y(0.395) - flap * 0.4 * s); c.quadraticCurveTo(s * 0.05, y(0.4), 0, y(0.44)); }, 0.012);
  shape(c, '#8e0d18', () => c.arc(0, y(0.44), 0.022, 0, TAU), 0.01);
  c.restore();
  arm(1);
  c.save(); c.translate(neck[0] + Math.sin(yaw) * 0.015, neck[1] + R - 0.045); c.rotate(-lean * 0.4 + 0.03 * Math.sin(phase * 2) * walk); drawHead(c, yaw, t); c.restore();
}
