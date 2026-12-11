// node shot.mjs <name> <scale> <t> "px,py,pz,tx,ty,tz,fov" ["..." ...]    -> checks/<name>.jpg (all cameras tiled) and test/<name>_N.jpg
// a camera spec can also be "t=12.5" to use the story camera at that time (once the story cameras exist)
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
const [name, scaleS, tS, ...cams] = process.argv.slice(2); const scale = Number(scaleS);
execSync(`npx esbuild main.js --bundle --format=iife --define:SCALE=${scale} --outfile=bundle.js --log-level=warning`);
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const br = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await br.newPage({viewport: {width: Math.round(1080 * scale), height: Math.round(1920 * scale)}});
p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); }); p.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('LOG')) console.log(m.text()); });
await p.goto(`file://${process.cwd()}/page.html`, {timeout: 240000}); await p.waitForFunction('window.done', null, {timeout: 240000});
mkdirSync('checks', {recursive: true}); mkdirSync('test', {recursive: true});
if (process.env.ONLY) await p.evaluate((o) => { window.ONLY = o; }, process.env.ONLY);
let n = 0; const t0 = Date.now();
for (const c of cams) { const arr = c.split(',').map(Number); await p.evaluate(([a]) => { window.CAMO = a; }, [arr.length >= 6 ? arr : null]); const u = await p.evaluate((t) => window.frame(t), Number(tS)); writeFileSync(`test/${name}_${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); n++; }
console.log(((Date.now() - t0) / 1000 / n).toFixed(1), 's per frame');
execSync(`ffmpeg -v error -y -i test/${name}_%d.jpg -vf "tile=${Math.min(n, 6)}x${Math.ceil(n / 6)}" -frames:v 1 checks/${name}.jpg`);
await br.close();
