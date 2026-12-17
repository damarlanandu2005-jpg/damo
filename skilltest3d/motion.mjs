// Motion cycle from the side, 8 phases:  node motion.mjs <name> '<poseJSON with "walk": PHASE>'   e.g.  '{"amp":0.55}'  (the script sets walk = i/8)
// then python3 motion.py out.jpg.  Needs the character's pose({walk, amp, ...}) to take a 0..1 cycle phase.
import {chromium} from 'playwright'; import {execSync} from 'node:child_process'; import {writeFileSync} from 'node:fs';
const who = process.argv[2], base = JSON.parse(process.argv[3] || '{"amp":0.55}'), D = Number(process.env.DIST || 8), HEAD = Number(process.env.HEAD || 1.2);
execSync('npx esbuild main.js --bundle --format=iife --define:SCALE=0.3 --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.NOUI=1</script><script src="bundle.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 540, height: 540}}); p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done', null, {timeout: 240000});
for (let i = 0; i < 8; i++) { const u = await p.evaluate(([w, d, po, t]) => window.sheetView(w, 1.45, 0.05, d, 32, po, 540, 540, t), [who, D, {...base, walk: i / 8}, [0, HEAD, 0]]); writeFileSync(`/tmp/mo${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
