// Shared renderer for the per-video three.js folders (same behaviour as their own render.mjs, settings read from projects/<name>.json).
//   node tools/render3d/render.mjs <project> plan                        print the resolved config + matrix (used by the workflow)
//   node tools/render3d/render.mjs <project> frames <t1,t2,..> [scale]   test stills at those seconds -> <frame_dir_test>/NNNN.jpg
//   node tools/render3d/render.mjs <project> part <i> <n> [--limit N]    every n-th frame of part i -> <frame_dir_full>/NNNN.jpg + out/part<i>.json
// Run `npm ci` in the project folder first. Needs Chrome (CHROME env or /usr/bin/google-chrome).
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import os from 'node:os';
import {loadConfig, ROOT} from './config.mjs';

const [name, mode, ...rest] = process.argv.slice(2);
if (!name || !['plan', 'frames', 'part'].includes(mode)) { console.error('usage: render.mjs <project> plan | frames <t1,t2> [scale] | part <i> <n> [--limit N]'); process.exit(2); }
let C;
try { C = loadConfig(name); } catch (e) { console.error('CONFIG ERROR', e.message); process.exit(2); }
if (mode === 'plan') {
  console.log(JSON.stringify({...C, matrix: [...Array(C.parts).keys()]}));
  process.exit(0);
}
process.chdir(resolve(ROOT, C.folder));
const start = Date.now(), test = mode === 'frames';
const scale = test ? Number(rest[1] ?? 0.5) : 1;
execSync(`npx esbuild ${C.entry} ${C.esbuild_flags.join(' ')} --define:${C.scale_define}=${scale} --outfile=bundle.js --log-level=warning`);
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const {chromium} = await import(pathToFileURL(resolve(ROOT, C.folder, 'node_modules/playwright/index.mjs')).href);   // the project's own playwright
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: C.chrome_args});
const page = await browser.newPage({viewport: {width: Math.round(C.width * scale), height: Math.round(C.height * scale)}});
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/page.html`, {timeout: 240000});
await page.waitForFunction('window.done', null, {timeout: 240000});
if (C.env_hooks.includes('THUMB') && process.env.THUMB) await page.evaluate(() => { window.THUMB = 1; });
if (C.env_hooks.includes('VIEW') && process.env.VIEW) await page.evaluate((v) => { window.VIEW = JSON.parse(v); }, process.env.VIEW);
const {TOTAL, FPS} = await page.evaluate(() => ({TOTAL: window.TOTAL, FPS: window.FPS}));
if (FPS !== C.fps) { console.log(`CONFIG MISMATCH: page FPS ${FPS}, config fps ${C.fps}`); process.exit(3); }
let list, part = 0, parts = 1;
if (test) list = rest[0].split(',').map((s) => Math.round(Number(s) * FPS));
else {
  part = Number(rest[0]); parts = Number(rest[1]);
  const li = rest.indexOf('--limit'), limit = li >= 0 ? Number(rest[li + 1]) : TOTAL;
  list = [...Array(Math.min(TOTAL, limit)).keys()].filter((n) => n % parts === part);   // every N-th frame, so slow and fast scenes are shared evenly
}
const loaded = Date.now(), dir = test ? C.frame_dir_test : C.frame_dir_full;
mkdirSync(dir, {recursive: true});
const times = [];
for (const n of list) { const a = Date.now(); const u = await page.evaluate((t) => window.frame(t), n / FPS); times.push((Date.now() - a) / 1000); writeFileSync(`${dir}/${String(n).padStart(C.frame_digits, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
const info = {part, frames: list.length, total: TOTAL, fps: FPS, load_s: (loaded - start) / 1000, frames_s: (Date.now() - loaded) / 1000, cpu: os.cpus()[0].model};
if (!test) { mkdirSync('out', {recursive: true}); writeFileSync(`out/part${part}.json`, JSON.stringify(info) + '\n'); }
console.log(JSON.stringify(info));
if (test) console.log(list.map((n, i) => `${(n / FPS).toFixed(1)}s:${times[i].toFixed(1)}`).join(' '));
await browser.close();
