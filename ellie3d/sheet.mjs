// node sheet.mjs who out.jpg  -> front/3-4/side/back/top/close-up of one character alone
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const who = process.argv[2], outf = process.argv[3] || 'sheet.jpg', pose = JSON.parse(process.argv[4] || '{}');
execSync('npx esbuild main.js --bundle --format=iife --define:SCALE=0.3 --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.NOUI=1</script><script src="bundle.js"></script></body>');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 540, height: 720}}); p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done', null, {timeout: 240000});
const D = who === 'ellie' ? 9 : 3.4, V = [['front', 0, 0.1, D], ['3/4', 0.7, 0.2, D], ['side', 1.57, 0.05, D], ['back', 3.14, 0.1, D], ['3/4 back', -2.4, 0.3, D], ['top', 0.3, 1.1, D]];
const face = who === 'ellie' ? [0, 2.0, 0.9] : [0, 1.0, 0.3];
V.push(['face', 0.35, 0.05, who === 'ellie' ? 4.2 : 2.2, face], ['face side', 1.2, 0.05, who === 'ellie' ? 4.2 : 2.2, face]);
let i = 0; for (const [n, az, el, d, t] of V) { const u = await p.evaluate(([w, az, el, d, po, t]) => window.sheetView(w, az, el, d, 36, po, 540, 720, t), [who, az, el, d, pose, t || null]); writeFileSync(`/tmp/sv${i++}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
