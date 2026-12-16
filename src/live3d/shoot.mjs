// node shoot.mjs --still t,t OUTDIR | --range A B out.mp4 | --check | --describe out.json
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const DIR = path.dirname(new URL(import.meta.url).pathname);
const LIB = `const c01=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));window.LIB={clamp:c01,INK:'#1c1218',lerp:(a,b,u)=>a+(b-a)*u,sm:u=>{u=c01(u);return u*u*(3-2*u);},
blob(c,f,lw,p){c.beginPath();p(c);c.closePath();c.fillStyle=f;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle='#1c1218';c.lineJoin='round';c.stroke();}},
oval(c,x,y,rx,ry,f,lw=0,rot=0){window.LIB.blob(c,f,lw,q=>q.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,7));},
text(c,s,x,y,size,fill,lw=size*0.22,align='center'){c.font='bold '+size+'px "Noto Sans Telugu", "Noto Sans"';c.textAlign=align;c.textBaseline='alphabetic';c.lineJoin='round';if(lw){c.lineWidth=lw;c.strokeStyle='#1c1218';c.strokeText(s,x,y);}c.fillStyle=fill;c.fillText(s,x,y);}};`;
const HTML = `<!doctype html><meta charset="utf-8"><canvas id="out" width="1080" height="1920"></canvas>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>
<script src="mani_rig.js"></script><script>${LIB}</script><script src="cat.js"></script><script type="module" src="film.js"></script>`;
const exe = ['/usr/bin/google-chrome', process.env.CHROME].find(p => p && fs.existsSync(p));
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
let failed = false;
page.on('console', m => { if (m.type() === 'error') console.error('page:', m.text()); });
page.on('pageerror', e => { failed = true; console.error('pageerror:', e.stack || e.message); });
await page.route('http://film.test/**', r => {
  const p = new URL(r.request().url()).pathname;
  if (p === '/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
  const f = path.join(DIR, p);
  if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
  const type = p.endsWith('js') ? 'text/javascript' : p.endsWith('json') ? 'application/json' : 'image/png';
  r.fulfill({ contentType: type + (type === 'image/png' ? '' : '; charset=utf-8'), body: fs.readFileSync(f) });
});
await page.goto('http://film.test/');
for (let i = 0; !(await page.evaluate('window.ready === true')); i++) { if (failed || i > 600) process.exit(1); await new Promise(r => setTimeout(r, 200)); }
const shot = async t => Buffer.from((await page.evaluate(t => window.shot(t), t)).split(',')[1], 'base64');
const [mode, a, b, c] = process.argv.slice(2), t0 = Date.now();
if (mode === '--check') console.log(JSON.stringify(await page.evaluate(() => window.check())));
else if (mode === '--describe') { fs.writeFileSync(a, JSON.stringify(await page.evaluate(() => window.describe()), null, 1)); console.log('described ->', a); }
else if (mode === '--still') { fs.mkdirSync(b, { recursive: true }); for (const t of a.split(',')) fs.writeFileSync(`${b}/s_${t}.jpg`, await shot(+t)); console.log('ms per frame', (Date.now() - t0) / a.split(',').length); }
else {
  const end = await page.evaluate('window.END'), f0 = Math.round(+a * 30), f1 = Math.round(Math.min(+b, end) * 30);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-g', '60', c], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) { if (!ff.stdin.write(await shot(f / 30))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((res, rej) => ff.on('close', x => (x ? rej(new Error('ffmpeg ' + x)) : res())));
  console.log('rendered', a, b, (Date.now() - t0) / 1000, 's');
}
if (failed) process.exit(1);
await browser.close();
