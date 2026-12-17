// Expression / action stills for one character: edit POSES to the character's pose parameters.  node expr.mjs <name>  then  python3 expr.py out.jpg name1 name2 ... (6 names)
import {chromium} from 'playwright'; import {execSync} from 'node:child_process'; import {writeFileSync} from 'node:fs';
const who = process.argv[2], D = Number(process.env.DIST || 3), HEAD = Number(process.env.HEAD || 1.6);
const POSES = JSON.parse(process.env.POSES || '[{},{},{},{},{},{}]');   // six pose objects, e.g. POSES='[{"mouthOpen":1},{"lid":1}]'
execSync('npx esbuild main.js --bundle --format=iife --define:SCALE=0.3 --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.NOUI=1</script><script src="bundle.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 540, height: 720}}); p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done', null, {timeout: 240000});
let i = 0; for (const po of POSES) { const u = await p.evaluate(([w, d, po, t]) => window.sheetView(w, 0.45, 0.08, d, 34, po, 540, 720, t), [who, D, po, [0, HEAD, 0.3]]); writeFileSync(`/tmp/ex${i++}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
