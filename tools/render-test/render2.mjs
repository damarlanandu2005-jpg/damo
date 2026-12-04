// node render2.mjs <part> <parts>  or  node render2.mjs frames 0,24,48   (every frame depends only on its number)
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import os from 'node:os';
const start = Date.now();
execSync('npx esbuild walk2.js --bundle --format=iife --outfile=walk_bundle.js --log-level=warning');
writeFileSync('walk.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="walk_bundle.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage({viewport: {width: 1080, height: 1920}});
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/walk.html`, {timeout: 240000});
await page.waitForFunction('window.done', null, {timeout: 240000});
const {TOTAL, FPS} = await page.evaluate(() => ({TOTAL: window.TOTAL, FPS: window.FPS}));
const part = Number(process.argv[2] ?? 0), parts = Number(process.argv[3] ?? 1);
const list = process.argv[2] === 'frames' ? process.argv[3].split(',').map(Number) : [...Array(TOTAL).keys()].slice(Math.floor(TOTAL * part / parts), Math.floor(TOTAL * (part + 1) / parts));
const loaded = Date.now(), dir = process.argv[2] === 'frames' ? 'test' : 'out/wf';
mkdirSync(dir, {recursive: true});
for (const n of list) { const u = await page.evaluate((t) => window.frame(t), n / FPS); writeFileSync(`${dir}/${String(n).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
const info = {part, from: list[0], to: list.at(-1) + 1, total: TOTAL, load_s: (loaded - start) / 1000, frames_s: (Date.now() - loaded) / 1000, cpu: os.cpus()[0].model};
if (process.argv[2] !== 'frames') writeFileSync(`out/part${part}.json`, JSON.stringify(info) + '\n');
console.log(JSON.stringify(info));
await browser.close();
