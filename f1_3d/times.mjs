// node times.mjs <name> <scale> <t1,t2,...> [cols]   story frames at those times -> checks/<name>.jpg   (env NOBLUR=1 to skip blur)
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
const [name, scaleS, ts, colsS] = process.argv.slice(2); const scale = Number(scaleS), times = ts.split(',').map(Number);
execSync(`npx esbuild main.js --bundle --format=iife --define:SCALE=${scale} --outfile=bundle.js --log-level=warning`);
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const br = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await br.newPage({viewport: {width: Math.round(1080 * scale), height: Math.round(1920 * scale)}});
p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); }); p.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('LOG')) console.log(m.text()); });
await p.goto(`file://${process.cwd()}/page.html`, {timeout: 240000}); await p.waitForFunction('window.done', null, {timeout: 240000});
if (process.env.NOBLUR) await p.evaluate(() => { window.NOBLUR = true; });
mkdirSync('checks', {recursive: true}); mkdirSync('test', {recursive: true}); const t0 = Date.now();
for (const [n, t] of times.entries()) { const u = await p.evaluate((t) => window.frame(t), t); writeFileSync(`test/${name}_${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
console.log(((Date.now() - t0) / 1000 / times.length).toFixed(1), 's per frame');
const cols = Number(colsS ?? Math.min(6, times.length)); execSync(`ffmpeg -v error -y -i test/${name}_%d.jpg -vf "tile=${cols}x${Math.ceil(times.length / cols)}" -frames:v 1 checks/${name}.jpg`);
await br.close();
