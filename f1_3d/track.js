// The circuit: one closed loop. Everything else (cars, stands, cameras) is placed by arc length s and sideways offset lat.
// Heading hd: a car with local +z forward and rotation.y = hd drives along (sin hd, cos hd).
// lat > 0 is the car's local +x side = the OUTSIDE of every main corner.
import {clamp, lerp} from './stick.js';
const CP = [[-350, 0], [-150, 0], [100, 0], [320, 0], [430, 30], [490, 120], [470, 230], [390, 300], [290, 310], [220, 260], [190, 190], [130, 150], [60, 170], [0, 240], [-80, 330], [-220, 380], [-360, 380], [-460, 320], [-500, 220], [-490, 110], [-430, 35]];
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return [0, 1].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)); };
const raw = []; const n = CP.length; for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) raw.push(cr(CP[(i + n - 1) % n], CP[i], CP[(i + 1) % n], CP[(i + 2) % n], k / 60));
// resample every 1 m
const acc = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; acc.push(acc[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
export const L = Math.floor(acc[acc.length - 1]); const X = [], Z = [];
{ let j = 0; for (let s = 0; s < L; s++) { while (acc[j + 1] < s) j++; const u = (s - acc[j]) / (acc[j + 1] - acc[j]), a = raw[j], b = raw[(j + 1) % raw.length]; X.push(lerp(a[0], b[0], u)); Z.push(lerp(a[1], b[1], u)); } }
{ let b = 0, bd = 1e9; for (let i = 0; i < L; i++) { const d = Math.abs(X[i]) + Math.abs(Z[i]) * 5; if (d < bd) { bd = d; b = i; } } X.push(...X.splice(0, b)); Z.push(...Z.splice(0, b)); }   // s = 0 is the start line (x = 0)
const wrap = (i) => ((i % L) + L) % L;
const HD = X.map((_, i) => { const a = wrap(i - 2), b = wrap(i + 2); return Math.atan2(X[b] - X[a], Z[b] - Z[a]); });
// smooth the heading a little, make it continuous
const HDs = HD.map((h, i) => { let sx = 0, sz = 0; for (let k = -6; k <= 6; k++) { const q = HD[wrap(i + k)]; sx += Math.sin(q); sz += Math.cos(q); } return Math.atan2(sx, sz); });
const CURV = HDs.map((h, i) => { let d = HDs[wrap(i + 4)] - HDs[wrap(i - 4)]; d = Math.atan2(Math.sin(d), Math.cos(d)); return d / 8; });
export const W = 14, HALF = 7;
export function P(s, lat = 0) {
  s = ((s % L) + L) % L; const i = Math.floor(s), j = (i + 1) % L, u = s - i;
  const x = lerp(X[i], X[j], u), z = lerp(Z[i], Z[j], u); let d = HDs[j] - HDs[i]; d = Math.atan2(Math.sin(d), Math.cos(d)); const hd = HDs[i] + d * u, c = lerp(CURV[i], CURV[j], u);
  return {x: x + Math.cos(hd) * lat, z: z + -Math.sin(hd) * lat, cx: x, cz: z, hd, c, y: 0};
}
// nearest arc length to a world point, searching near a guess (fast)
export function nearest(x, z, guess = null) {
  let best = 1e18, bi = 0; const lo = guess === null ? 0 : guess - 60, hi = guess === null ? L : guess + 60, st = guess === null ? 4 : 1;
  for (let k = lo; k < hi; k += st) { const i = wrap(Math.round(k)), d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < best) { best = d; bi = i; } }
  const hd = HDs[bi], dx = x - X[bi], dz = z - Z[bi]; return {s: bi, lat: dx * Math.cos(hd) - dz * Math.sin(hd), along: dx * Math.sin(hd) + dz * Math.cos(hd), c: CURV[bi]};
}
export const curvAt = (s) => CURV[wrap(Math.round(s))];
export const outSign = (s) => (curvAt(s) < 0 ? 1 : -1);
export const bendy = (s) => Math.abs(curvAt(s)) > 0.0032;

export const mainSpan = [-230, 150];
const smooth = (f, r) => (s) => { let a = 0; for (let k = -r; k <= r; k += r / 4) a += f(s + k); return a / 9; };
export const bendF = smooth((s) => clamp((Math.abs(curvAt(s)) - 0.0022) / 0.002), 40);
const inMain = (s) => { s = ((s % L) + L) % L; return s > L - 420 || s < 230; };
export const wallLat = (side) => (s) => { const o = (outSign(s) === side) ? 1 : 0, b = bendF(s), mainN = inMain(s); return side < 0 && mainN ? 12.2 : 15.5 + 9.5 * b * o; };


export const wallLatAt = (side, s) => wallLat(side)(s);
