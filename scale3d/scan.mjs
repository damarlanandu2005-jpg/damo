// node scan.mjs  -> pairs of faces closer than 15 mm (they would flicker)
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, readFileSync} from 'node:fs';
writeFileSync('scan_entry.js', "import './main.js';\nimport {SETS} from './world.js';\nimport {coplanar} from './coplanar.js';\nwindow.scan = () => Object.entries(SETS).flatMap(([name, s]) => { for (const o of Object.values(SETS)) o.g.visible = o === s; if (s.g.userData.scale2) s.g.userData.scale2.visible = false; return coplanar(s.g, 0.015).map((q) => ({set: name, axis: q.axis, gap: q.gap, area: q.area, pos: q.pos, a: q.a, b: q.b})); });\n");
execSync('npx esbuild scan_entry.js --bundle --format=iife --loader:.woff2=dataurl --define:SCALE=0.3 --outfile=scan_bundle.js --log-level=warning');
writeFileSync('scan.html', '<!doctype html><meta charset="utf-8"><body><script src="scan_bundle.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files']});
const p = await b.newPage(); p.on('pageerror', (e) => console.error(e.message)); await p.goto(`file://${process.cwd()}/scan.html`); await p.waitForFunction('window.done');
const r = await p.evaluate(() => window.scan()); console.log('pairs', r.length); for (const q of r.slice(0, 30)) console.log(JSON.stringify(q));
await b.close();
