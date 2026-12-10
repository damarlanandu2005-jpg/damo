// node scan.mjs  -> pairs of faces that will flicker, grouped by material pair
import {chromium} from 'playwright';
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files']});
const p = await b.newPage(); p.on('pageerror', (e) => console.error(e.message)); await p.goto(`file://${process.cwd()}/film.html?w=320&scan=1`, {timeout: 600000}); await p.waitForFunction('window.ready', null, {timeout: 600000});
const r = await p.evaluate(() => window.scan()); const g = new Map();
for (const q of r) { const k = `${q.axis} ${q.a} ${q.b}`; const e = g.get(k) ?? {n: 0, area: 0, ex: q}; e.n++; e.area += q.area; if (q.area > e.ex.area) e.ex = q; g.set(k, e); }
const list = [...g.entries()].sort((x, y) => y[1].area - x[1].area); console.log('pairs', r.length, 'kinds', list.length);
for (const [k, e] of list.slice(0, +(process.argv[2] ?? 60))) console.log(k.padEnd(34), 'n', e.n, 'area', e.area.toFixed(1), 'gap', e.ex.gap, 'at', e.ex.pos.join(','), 'a', e.ex.area);
await b.close();
