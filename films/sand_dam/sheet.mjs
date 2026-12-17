// Asset sheets: each asset alone from four sides (round 1 of the Hyderabad method). node films/sand_dam/sheet.mjs <out_dir> [id,id..]
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const out = resolve(process.argv[2] || '/tmp/sd/sheets'), ids = (process.argv[3] || 'riverbed,pit,section,cloud,flood,hut,cow,pond,person_rangadu,person_lakshmamma,person_ajja').split(',');
process.chdir(new URL('.', import.meta.url).pathname);
execSync('npx esbuild main.js --bundle --format=iife --loader:.ttf=dataurl --alias:three=./node_modules/three --define:SCALE=0.4 --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const {chromium} = await import(pathToFileURL(resolve('node_modules/playwright/index.mjs')).href);
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 432, height: 768}}); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('file://' + process.cwd() + '/page.html'); await p.waitForFunction('window.done');
mkdirSync(out, {recursive: true});
for (const id of ids) { const tiles = []; for (const az of [0, 1.57, 3.14, 4.71]) tiles.push(await p.evaluate(([i, a, t]) => window.alone(i, a, 420, t), [id, az, 12]));
  const html = `<canvas id=c width=840 height=840></canvas>`; const page2 = await b.newPage(); await page2.setContent(html);
  const png = await page2.evaluate(async (t) => { const c = document.getElementById('c').getContext('2d'); for (let i = 0; i < 4; i++) { const im = new Image(); im.src = t[i]; await im.decode(); c.drawImage(im, (i % 2) * 420, Math.floor(i / 2) * 420); } return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, tiles);
  writeFileSync(`${out}/${id}.jpg`, Buffer.from(png.split(',')[1], 'base64')); await page2.close(); console.log(id); }
await b.close();
