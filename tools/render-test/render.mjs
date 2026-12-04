// Render one slice of the film: node render.mjs <part> <parts>. Every frame depends only on its number.
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import os from 'node:os';
const TOTAL = 144, FPS = 24, part = Number(process.argv[2] ?? 0), parts = Number(process.argv[3] ?? 1);
const from = Math.floor(TOTAL * part / parts), to = Math.floor(TOTAL * (part + 1) / parts);
const start = Date.now();
execSync('npx esbuild walk.js --bundle --format=iife --outfile=walk_bundle.js --log-level=warning');
writeFileSync('walk.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="walk_bundle.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage({viewport: {width: 1080, height: 1920}});
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/walk.html`);
await page.waitForFunction('window.done', null, {timeout: 200000});
const loaded = Date.now();
mkdirSync('out/wf', {recursive: true});
for (let n = from; n < to; n++) { const u = await page.evaluate((t) => window.frame(t), n / FPS); writeFileSync(`out/wf/${String(n).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
const info = {part, from, to, load_s: (loaded - start) / 1000, frames_s: (Date.now() - loaded) / 1000, cores: os.cpus().length, cpu: os.cpus()[0].model, chrome: browser.version()};
writeFileSync(`out/part${part}.json`, JSON.stringify(info));
console.log(JSON.stringify(info));
await browser.close();
