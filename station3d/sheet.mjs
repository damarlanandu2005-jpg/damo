// node sheet.mjs [asset ...]  -> sheets/<asset>_r<round>.png  (all assets when none named)
import {chromium} from 'playwright';
import {writeFileSync, mkdirSync} from 'node:fs';
import {execSync} from 'node:child_process';
execSync(`npx esbuild main.js --bundle --format=iife --loader:.woff2=dataurl --alias:three=./node_modules/three --outfile=bundle.js --log-level=warning`, {stdio: 'inherit'});
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
mkdirSync('sheets', {recursive: true});
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage(); page.on('pageerror', (e) => { console.error('PAGE', e.message); process.exitCode = 1; });
await page.goto(`file://${process.cwd()}/page.html`); await page.waitForFunction('window.ready', null, {timeout: 60000});
const names = process.argv.slice(2).length ? process.argv.slice(2) : await page.evaluate(() => window.NAMES);
for (const n of names) for (const r of [1, 2, 3]) { const u = await page.evaluate(([n, r]) => window.sheet(n, r), [n, r]); writeFileSync(`sheets/${n}_r${r}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(n, 'round', r); }
if (process.env.CLIP) { mkdirSync('sheets/clip', {recursive: true}); const N = 144; for (let i = 0; i < N; i++) { const u = await page.evaluate(([i, n]) => window.clipFrame(i, n), [i, N]); writeFileSync(`sheets/clip/f${String(i).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  execSync('ffmpeg -v error -y -framerate 24 -i sheets/clip/f%04d.jpg -c:v libx264 -crf 22 -pix_fmt yuv420p -movflags +faststart sheets/sit_down.mp4', {stdio: 'inherit'}); }
await browser.close();
