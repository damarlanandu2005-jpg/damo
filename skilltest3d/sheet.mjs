// Character sheet: one character alone, 8 views.   node sheet.mjs <name> [poseJSON]   then   python3 sheet.py out.jpg
// Needs window.sheetView in main.js. Views: front, 3/4, side, back, 3/4 back, top, face, face side. Writes /tmp/sv0..7.jpg
import {chromium} from 'playwright'; import {execSync} from 'node:child_process'; import {writeFileSync} from 'node:fs';
const who = process.argv[2], pose = JSON.parse(process.argv[3] || '{}'), D = Number(process.env.DIST || 6), H = Number(process.env.HEAD || 1.6);
execSync('npx esbuild main.js --bundle --format=iife --define:SCALE=0.3 --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.NOUI=1</script><script src="bundle.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 540, height: 720}}); p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done', null, {timeout: 240000});
const V = [[0, 0.1, D], [0.7, 0.2, D], [1.57, 0.05, D], [3.14, 0.1, D], [-2.4, 0.3, D], [0.3, 1.1, D], [0.35, 0.05, D / 2.2, [0, H, 0.3]], [1.2, 0.05, D / 2.2, [0, H, 0.3]]];
let i = 0; for (const [az, el, d, t] of V) { const u = await p.evaluate(([w, az, el, d, po, t, hh]) => window.sheetView(w, az, el, d, 36, po, 540, 720, t || [0, hh * 0.75, 0]), [who, az, el, d, pose, t || null, H]); writeFileSync(`/tmp/sv${i++}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
