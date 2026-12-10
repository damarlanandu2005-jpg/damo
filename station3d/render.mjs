// node render.mjs build                    -> bundle only
// node render.mjs times 3 12 40 ...        -> check/t<sec>.jpg stills along the film
// node render.mjs view out.jpg 'x,y,z' 'lx,ly,lz' [fov] [t]
// node render.mjs part I N [fps]           -> frames/f%05d.jpg for part I of N
import {chromium} from 'playwright';
import {writeFileSync, mkdirSync} from 'node:fs';
import {execSync} from 'node:child_process';
execSync(`npx esbuild film.js --bundle --format=iife --loader:.woff2=dataurl --alias:three=./node_modules/three --alias:@fontsource=./node_modules/@fontsource --outfile=film.bundle.js --log-level=warning`, {stdio: 'inherit'});
writeFileSync('film.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="film.bundle.js"></script></body>');
const [mode, ...args] = process.argv.slice(2);
if (mode === 'build') process.exit(0);
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage(); page.on('pageerror', (e) => { console.error('PAGE', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/film.html?w=${process.env.W ?? 1280}`, {timeout: 600000}); await page.waitForFunction('window.ready', null, {timeout: 600000});
const save = (file, url) => writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
const v = (s) => s.split(',').map(Number);
if (mode === 'times') { mkdirSync('check', {recursive: true}); for (const t of args) { const a = Date.now(); save(`check/t${String(t).padStart(3, '0')}.jpg`, await page.evaluate((t) => window.frame(t), +t)); console.log('t', t, ((Date.now() - a) / 1000).toFixed(1) + 's', JSON.stringify(await page.evaluate(() => window.info()))); } }
if (mode === 'view') { const [out, pos, look, fov = 45, t = 0] = args; save(out, await page.evaluate((a) => window.view(...a), [v(pos), v(look), +fov, +t])); }
if (mode === 'views') { for (const spec of args) { const [out, pos, look, fov = 45, t = 0] = spec.split(';'); save(out, await page.evaluate((a) => window.view(...a), [v(pos), v(look), +fov, +t])); console.log(out); } }
if (mode === 'near') { const r = await page.evaluate(() => window.near()); const seen = {}; for (const [t, d, x, y, z] of r) { const k = `${Math.round(x)},${Math.round(z)}`; (seen[k] ??= []).push([t, d]); } for (const [k, v] of Object.entries(seen)) console.log(k, 't', v[0][0], '-', v.at(-1)[0], 'min', Math.min(...v.map((q) => q[1]))); }
if (mode === 'clear') { for (const r of await page.evaluate((a) => window.clear(...a), args.map(Number))) console.log(r.join('  ')); }
if (mode === 'part') {
  const [i, n, fps = 24] = args.map(Number); mkdirSync('frames', {recursive: true});
  const total = Math.round((await page.evaluate(() => window.info())).duration * fps);
  const from = Math.floor(i * total / n), to = Math.floor((i + 1) * total / n);
  for (let f = from; f < to; f++) { save(`frames/f${String(f).padStart(5, '0')}.jpg`, await page.evaluate((t) => window.frame(t), f / fps)); if (f % 20 === 0) console.log(f, '/', to); }
  console.log('done', from, to, total);
}
await browser.close();
