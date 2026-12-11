// node check.mjs sheets | node check.mjs stills 1,5.2 [scale] name | node check.mjs motion 18.3 name [step]
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync, rmSync} from 'node:fs';
const [mode, a, b, c] = process.argv.slice(2);
const scale = mode === 'strip' ? 0.2 : mode === 'stills' ? Number(b ?? 0.3) : mode === 'motion' ? 0.22 : 0.4;
execSync(`npx esbuild main.js --bundle --format=iife --define:SCALE=${scale} --outfile=bundle.js --log-level=warning`);
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const br = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await br.newPage({viewport: {width: 1080, height: 1920}});
p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/page.html`, {timeout: 240000}); await p.waitForFunction('window.done', null, {timeout: 240000});
mkdirSync('checks', {recursive: true}); rmSync('test', {recursive: true, force: true}); mkdirSync('test');
const save = (f, u) => writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
if (mode === 'strip') { save('checks/r1_actors.jpg', await p.evaluate(() => window.strip())); } else {
  const times = mode === 'stills' ? a.split(',').map(Number) : [...Array(8)].map((_, i) => Number(a) + i * Number(c ?? 1) / 24);
  const t0 = Date.now();
  for (const [i, t] of times.entries()) save(`test/${String(i).padStart(2, '0')}.jpg`, await p.evaluate((t) => window.frame(t), t));
  const name = mode === 'stills' ? c : b, cols = mode === 'stills' ? Math.min(6, times.length) : 8;
  execSync(`ffmpeg -v error -y -i test/%02d.jpg -vf "tile=${cols}x${Math.ceil(times.length / cols)}" -frames:v 1 checks/${name}.jpg`);
  console.log((Date.now() - t0) / 1000 / times.length, 's per frame');
}
await br.close();
