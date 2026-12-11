// node render.mjs <part> <parts> | node render.mjs frames 0,24 [scale]      every frame depends only on its number
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import os from 'node:os';
const start = Date.now(), test = process.argv[2] === 'frames', scale = test ? Number(process.argv[4] ?? 0.5) : 1;
execSync(`npx esbuild main.js --bundle --format=iife --loader:.woff2=dataurl --define:SCALE=${scale} --outfile=bundle.js --log-level=warning`);
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage({viewport: {width: Math.round(1080 * scale), height: Math.round(1920 * scale)}});
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/page.html`, {timeout: 240000});
await page.waitForFunction('window.done', null, {timeout: 240000});
if (process.env.THUMB) await page.evaluate(() => { window.THUMB = 1; });
if (process.env.VIEW) await page.evaluate((v) => { window.VIEW = JSON.parse(v); }, process.env.VIEW);
const {TOTAL, FPS} = await page.evaluate(() => ({TOTAL: window.TOTAL, FPS: window.FPS}));
const part = Number(process.argv[2] ?? 0), parts = Number(process.argv[3] ?? 1);
// parts take every N-th frame, so slow and fast scenes are shared evenly
const list = test ? process.argv[3].split(',').map((s) => Math.round(Number(s) * FPS)) : [...Array(TOTAL).keys()].filter((n) => n % parts === part);
const loaded = Date.now(), dir = test ? 'test' : 'out/fr';
mkdirSync(dir, {recursive: true});
const times = [];
for (const n of list) { const a = Date.now(); const u = await page.evaluate((t) => window.frame(t), n / FPS); times.push((Date.now() - a) / 1000); writeFileSync(`${dir}/${String(n).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
const info = {part, frames: list.length, total: TOTAL, load_s: (loaded - start) / 1000, frames_s: (Date.now() - loaded) / 1000, cpu: os.cpus()[0].model};
if (!test) writeFileSync(`out/part${part}.json`, JSON.stringify(info) + '\n');
console.log(JSON.stringify(info));
if (test) console.log(list.map((n, i) => `${(n / FPS).toFixed(1)}s:${times[i].toFixed(1)}`).join(' '));
await browser.close();
