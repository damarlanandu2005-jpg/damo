import {runSim, SIM0, TC, SC, PARTS} from './sim.js';
import {P, L, nearest, wallLatAt} from './track.js';
const yaw = Number(process.argv[2] ?? 0.2), vy = Number(process.argv[3] ?? 5), roll = Number(process.argv[4] ?? -12);
const sched = [{t: TC, i: 0, kick: {yaw, vy, w: [0.3, 0.2, roll]}, parts: [[0.25, PARTS.fw, [0, 3, 2]], [0.5, PARTS.wFR, [3, 2, 0]], [0.8, PARTS.rw, [0, 4, -3]], [1.0, PARTS.wRL, [-3, 1, 0]]]}];
const r = runSim(20, {sched}); let flips = 0, prevUp = 1, prev = null;
console.log('wall lat at crash', wallLatAt(1, 2040));
for (let k = 0; k < r.tab.length; k++) { const t = SIM0 + k / 48; if (t < TC || t > TC + 9) continue; const a = r.tab[k][0], up = 1 - 2 * (a[3] ** 2 + a[5] ** 2); if (prevUp * up < 0) flips++; prevUp = up;
  const sp = prev ? Math.hypot(a[0] - prev[0], a[2] - prev[2]) * 48 : 0; prev = a; if (k % 12 === 0) console.log((t - TC).toFixed(2), 'x', a[0].toFixed(0), 'z', a[2].toFixed(0), 'y', a[1].toFixed(1), 'up', up.toFixed(2), 'speed', sp.toFixed(0)); }
console.log(r.tm, r.tFinish);console.log('up-sign changes', flips);
