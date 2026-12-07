import {runSim, SIM0, TC, SC, PARTS} from './sim.js';
import {nearest} from './track.js';
import fs from 'fs';
const src = fs.readFileSync('main.js','utf8'); const m = src.match(/const SCHED = (\[[\s\S]*?\n\s*\]);/);
const PARTSX = PARTS; const SCHED = eval('(' + m[1] + ')');
const r = runSim(20, {sched: SCHED});
for (let k = 0; k < r.tab.length; k++) { const t = SIM0 + k / 48; if (t < TC || t > TC + 8 || k % 24) continue;
  console.log(t.toFixed(1), [0,1,2,3,4].map(i => { const a = r.tab[k][i], n = nearest(a[0], a[2], SC); return `${n.s}/${n.lat.toFixed(0)}/y${a[1].toFixed(1)}`; }).join('  ')); }
