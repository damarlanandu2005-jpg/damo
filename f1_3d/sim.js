// The final lap, simulated once at start-up so every frame can just look it up.
// Cars drive along the circuit; at the crash the cars become real tumbling bodies (gravity, ground contact, friction),
// so the roll-over is physics, not a drawn loop. Parts (wings, wheels) break off and tumble on their own.
import {L, P, nearest, HALF, wallLatAt} from './track.js';
const G = 9.81, DT = 1 / 480, ST = 1 / 48;
export const SIM0 = 22.5, SIM1 = 62, TC = 34.0, SC = 2005;           // sim window, crash time, crash arc length
const clampn = (v, a, b) => Math.max(a, Math.min(b, v));
/* ---- tiny vector / quaternion helpers ---- */
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qrot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const qinv = (q) => [-q[0], -q[1], -q[2], q[3]];
const qyaw = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const qnorm = (q) => { const l = Math.hypot(...q); return q.map((v) => v / l); };

/* ---- a rigid body with sphere contacts against the ground and a soft crash barrier ---- */
const CAR_PTS = [[0.98, 0.34, 1.6, 0.34], [-0.98, 0.34, 1.6, 0.34], [0.98, 0.36, -1.8, 0.36], [-0.98, 0.36, -1.8, 0.36], [0.72, 0.08, 1.0, 0.08], [-0.72, 0.08, 1.0, 0.08], [0.72, 0.08, -2.2, 0.08], [-0.72, 0.08, -2.2, 0.08], [0, 0.2, 2.95, 0.12], [1.0, 0.2, 2.8, 0.12], [-1.0, 0.2, 2.8, 0.12], [0, 0.98, -0.5, 0.14], [0, 0.88, 0.45, 0.12], [0.3, 0.7, -0.2, 0.1], [-0.3, 0.7, -0.2, 0.1], [0.5, 1.15, -2.5, 0.1], [-0.5, 1.15, -2.5, 0.1], [0, 0.9, -1.3, 0.1], [0.55, 0.3, 0.2, 0.2], [-0.55, 0.3, 0.2, 0.2]];
function body(o) {
  const b = {m: o.m, I: o.I, pts: o.pts, p: o.p.slice(), v: o.v.slice(), q: o.q.slice(), wb: o.wb.slice(), mu: o.mu ?? 0.85, tab: [], dig: 0, wallOn: o.wall ?? true, t0: o.t0, guess: null};
  return b;
}
function step(b, dt) {
  const R = (v) => qrot(b.q, v), Ri = (v) => qrot(qinv(b.q), v), k = b.m * 260, c = b.m * 15;
  let F = [0, -G * b.m, 0], tq = [0, 0, 0], touch = 0;
  const nr = nearest(b.p[0], b.p[2], b.guess); b.guess = nr.s; const off = Math.abs(nr.lat) > HALF + 1.2, mu = off ? 1.25 : b.mu;
  for (const [x, y, z, r] of b.pts) {
    const cp = [x, y, z], rp = R(cp), pw = [b.p[0] + rp[0], b.p[1] + rp[1], b.p[2] + rp[2]], d = r - pw[1]; if (d <= 0) continue; touch++;
    const wv = R(cross(b.wb, cp)), vp = [b.v[0] + wv[0], b.v[1] + wv[1], b.v[2] + wv[2]];
    const fn = Math.max(0, k * d - c * vp[1] * (vp[1] < 0 ? 1 : 0.15)), sp = Math.hypot(vp[0], vp[2]), ft = mu * fn / (sp + 0.6);
    const f = [-vp[0] * ft - (off ? b.m * 0.07 * vp[0] : 0), fn, -vp[2] * ft - (off ? b.m * 0.07 * vp[2] : 0)];
    F[0] += f[0]; F[1] += f[1]; F[2] += f[2]; const tw = cross(rp, f), tb = Ri(tw); tq[0] += tb[0]; tq[1] += tb[1]; tq[2] += tb[2];
  }
  if (b.wallOn) { // the outer tyre wall absorbs
    const wl = wallLatAt(Math.sign(nr.c) < 0 ? 1 : -1, nr.s) - 1.5, side = nr.c < 0 ? 1 : -1, over = nr.lat * side - wl;
    if (over > 0 && b.p[1] < 8) { const h = P(nr.s).hd, nx = -Math.cos(h) * side, nz = Math.sin(h) * side, vn = b.v[0] * nx + b.v[2] * nz, fnw = vn < 0 ? Math.min(b.m * 900, b.m * (1500 * Math.min(over, 1.5) + 70 * -vn)) : 0; F[0] += nx * fnw - 0.5 * fnw * (b.v[0] - vn * nx) / (Math.hypot(b.v[0], b.v[2]) + 1); F[2] += nz * fnw - 0.5 * fnw * (b.v[2] - vn * nz) / (Math.hypot(b.v[0], b.v[2]) + 1); }
  }
  b.v[0] += F[0] / b.m * dt; b.v[1] += F[1] / b.m * dt; b.v[2] += F[2] / b.m * dt;
  const I = b.I, w = b.wb, Iw = [I[0] * w[0], I[1] * w[1], I[2] * w[2]], gy = cross(w, Iw);
  b.wb[0] += (tq[0] - gy[0]) / I[0] * dt; b.wb[1] += (tq[1] - gy[1]) / I[1] * dt; b.wb[2] += (tq[2] - gy[2]) / I[2] * dt;
  if (touch) { const dmp = Math.exp(-(b.dmp ?? 0.35) * dt * Math.min(touch, 4)); b.wb[0] *= dmp; b.wb[1] *= dmp; b.wb[2] *= dmp; }
  b.p[0] += b.v[0] * dt; b.p[1] += b.v[1] * dt; b.p[2] += b.v[2] * dt;
  const ww = R(b.wb), dq = qmul([ww[0] * 0.5 * dt, ww[1] * 0.5 * dt, ww[2] * 0.5 * dt, 0], b.q); b.q = qnorm([b.q[0] + dq[0], b.q[1] + dq[1], b.q[2] + dq[2], b.q[3] + dq[3]]);
}

/* ---- the race ---- */
export function runSim(CAR_N = 20, hooks = {}) {
  const out = {tab: [], events: [], deb: [], tFinish: 0, tm: {}}, nSamples = Math.ceil((SIM1 - SIM0) / ST) + 2, RV = 78;
  const GAPP = hooks.gapP ?? 640, sR = (t) => SC + RV * (t - TC);                                    // Rex, driving
  // drivers: i = car index; gap in metres behind Rex; lat = lane
  const drv = []; for (let i = 0; i < CAR_N; i++) { const gap = i === 0 ? 0 : i === 19 ? GAPP : 30 + (i - 1) * 31, lane = i === 19 ? -3 : [2.5, -2.5, 3, -3, 2, -1.5, 3.5, -3, 1.5, -2][i % 10]; drv.push({i, mode: 'drive', s: sR(SIM0) - gap, v: RV, lat: lane, lane, yaw: 0, spin: 0, dist: 0, pitch: 0, bodies: []}); }
  // brake targets for the cars that stop in the jam (cars 6..18)
  const jam = (i) => SC - 60 - (i - 6) * 8.5;
  const bodies = [], parts = [], pend = [];
  const mk = (d, kick) => { // turn a driver into a tumbling body
    d.yaw = kick.yaw ?? d.yaw; const p = P(d.s, d.lat), h = p.hd + d.yaw, c = qyaw(h), vel = [Math.sin(h) * d.v, 0, Math.cos(h) * d.v], lx = [Math.cos(h), 0, -Math.sin(h)];
    const v = [vel[0] + lx[0] * (kick.out ?? 0), kick.vy ?? 0, vel[2] + lx[2] * (kick.out ?? 0)], wl = kick.w ?? [0, 0, 0];
    const b = body({m: 790, I: [2050, 2280, 330], pts: CAR_PTS, p: [p.x, 0, p.z], v, q: c, wb: wl, t0: kick.t}); b.id = d.i; b.rex = d.i === 0; d.mode = 'rigid'; d.body = b; bodies.push(b); return b; };
  const kicks = hooks.kicks ?? [];
  const split = (b, t, what, extra) => { // break a part off a body and let it tumble
    const rp = qrot(b.q, what.c), pw = [b.p[0] + rp[0], b.p[1] + rp[1], b.p[2] + rp[2]], wv = qrot(b.q, cross(b.wb, what.c));
    const pb = body({m: what.m, I: [what.m * what.i, what.m * what.i, what.m * what.i], pts: what.pts, p: pw, v: [b.v[0] + wv[0] + extra[0], b.v[1] + wv[1] + extra[1], b.v[2] + wv[2] + extra[2]], q: qmul(b.q, what.q ?? [0, 0, 0, 1]), wb: [what.w?.[0] ?? 0, what.w?.[1] ?? 0, what.w?.[2] ?? 0].map((v, k) => v), t0: t, mu: 0.7, wall: false}); pb.part = what.name; pb.owner = b.id; pb.wbWorld = true; parts.push(pb); return pb;
  };
  const sample = (k) => {
    const rec = []; for (const d of drv) {
      if (d.mode === 'rigid') { const b = d.body; rec.push([b.p[0], b.p[1], b.p[2], b.q[0], b.q[1], b.q[2], b.q[3], d.dist, 1]); }
      else { const p = P(d.s, d.lat), q = qmul(qyaw(p.hd + d.yaw), [Math.sin(d.pitch / 2), 0, 0, Math.cos(d.pitch / 2)]); rec.push([p.x, 0, p.z, q[0], q[1], q[2], q[3], d.dist, 0]); }
    } out.tab.push(rec);
    out.deb.push(parts.map((b) => [b.p[0], b.p[1], b.p[2], b.q[0], b.q[1], b.q[2], b.q[3]]));
  };
  let t = SIM0, k = 0, nextS = SIM0, pipSlow = false; const sched = hooks.sched ?? [];
  while (t < SIM1) {
    // driving cars
    for (const d of drv) { if (d.mode === 'rigid') continue;
      const i = d.i;
      if (i === 19) { const sc = d.s, v0 = sc < SC - 250 ? 78 : sc < SC - 110 ? 78 + (20 - 78) * (1 - Math.cos(Math.PI * (sc - (SC - 250)) / 140)) / 2 : sc < SC + 10 ? 20 : null;
        if (v0 !== null) d.v = v0; else if (d.s > L + 12) d.v = Math.max(26, d.v - 16 * DT); else d.v = Math.min(84, d.v + 11 * DT); d.lat += ((d.s > SC - 150 && d.s < SC + 40 ? -4.6 : -3) - d.lat) * DT * 0.7;
        for (const [nm, sv] of [['p250', SC - 250], ['p110', SC - 110], ['p0', SC], ['p10', SC + 10], ['fin', L]]) if (!out.tm[nm] && d.s >= sv) out.tm[nm] = t; if (!out.tFinish && d.s >= L) out.tFinish = t; }
      else if (i === 0) d.v = RV;
      else if (i >= 6 && t >= TC + 0.7 + 0.05 * (i - 6) && d.mode !== 'stopped') { // see the smoke, brake to a stop in the jam
        if (d.mode === 'drive') { d.mode = 'brake'; d.sb = d.s; d.vb = d.v; d.stop = jam(i); d.a = Math.min(52, d.vb * d.vb / (2 * Math.max(8, d.stop - d.sb))); d.tb = t; }
        d.v = Math.max(0, d.v - d.a * DT); d.pitch = -Math.min(0.045, d.a * 0.0014); d.lat += ((i % 2 ? 4.2 : 2.4) - d.lat) * DT * 1.2; d.yaw = Math.sin((t - d.tb) * 5 + i) * 0.03 * (d.v / 40); if (d.v <= 0) { d.mode = 'stopped'; d.pitch = 0; d.yaw = (i % 3 - 1) * 0.1; }
      }
      d.s += d.v * DT; d.dist += d.v * DT;
    }
    // scheduled crashes: Rex, then the chain of cars behind
    for (const e of sched) if (!e.done && t >= e.t) { e.done = true; const d = drv[e.i]; mk(d, {...e.kick, t}); const b = d.body;
      for (const pt of e.parts ?? []) pend.push({t: t + pt[0], b, what: pt[1], extra: pt[2]}); }
    for (const e of pend) if (!e.done && t >= e.t) { e.done = true; split(e.b, t, e.what, e.extra); }
    for (const b of bodies) step(b, DT); for (const b of parts) step(b, DT);
    t += DT; if (t >= nextS) { sample(k++); nextS += ST; }
  }
  out.parts = parts.map((b) => ({name: b.part, owner: b.owner, t0: b.t0})); out.drv = drv; out.nSamples = k; out.bodies = bodies;
  return out;
}
export const PARTS = {
  fw: {name: 'fw', m: 12, i: 0.9, c: [0, 0.2, 2.75], pts: [[1, 0.2, 0, 0.1], [-1, 0.2, 0, 0.1], [0, 0.2, 0.3, 0.1], [0, 0.2, -0.3, 0.1]], w: [3, 2, 6]},
  rw: {name: 'rw', m: 14, i: 0.5, c: [0, 0.9, -2.5], pts: [[0.5, 0.2, 0, 0.1], [-0.5, 0.2, 0, 0.1], [0.5, -0.4, 0, 0.1], [-0.5, -0.4, 0, 0.1]], w: [5, 3, -4]},
  wFL: {name: 'wFL', m: 22, i: 0.1, c: [-0.98, 0.34, 1.6], pts: [[0, 0, 0, 0.34]], w: [-30, 0, 0]}, wFR: {name: 'wFR', m: 22, i: 0.1, c: [0.98, 0.34, 1.6], pts: [[0, 0, 0, 0.34]], w: [-30, 0, 0]},
  wRL: {name: 'wRL', m: 26, i: 0.1, c: [-0.98, 0.36, -1.8], pts: [[0, 0, 0, 0.36]], w: [-30, 0, 0]}, wRR: {name: 'wRR', m: 26, i: 0.1, c: [0.98, 0.36, -1.8], pts: [[0, 0, 0, 0.36]], w: [-30, 0, 0]},
};
