// node render.mjs            -> out/video.mp4 (silent)      node render.mjs 1,5,9  -> stills in out/
import {chromium} from 'playwright';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {spawn, execSync} from 'node:child_process';
mkdirSync('out', {recursive: true});
const f = (n) => readFileSync(`../scale3d/node_modules/@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-${n}-700-normal.woff2`).toString('base64');
execSync('npx esbuild sheet.js --bundle --format=iife --outfile=out/sheet.bundle.js --log-level=warning');
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome'});
const p = await b.newPage(); p.on('pageerror', (e) => { console.log(e.message); process.exit(1); });
await p.setContent('<canvas id="c" width="1080" height="1920"></canvas>');
await p.evaluate(async ([te, la]) => { for (const [d, r] of [[te, 'U+0951-0952,U+0964-0965,U+0C00-0C7F,U+200C-200D,U+25CC'], [la, 'U+0000-00FF,U+2000-206F,U+20AC']]) { const face = new FontFace('BT2', `url(data:font/woff2;base64,${d})`, {weight: '700', unicodeRange: r}); await face.load(); document.fonts.add(face); } }, [f('telugu'), f('latin')]);
await p.addScriptTag({content: readFileSync('out/sheet.bundle.js', 'utf8')});
const shot = async (t) => Buffer.from((await p.evaluate((t) => { window.frame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, t)).split(',')[1], 'base64');

const {DURATION, CUES} = await p.evaluate(() => ({DURATION: window.DURATION, CUES: window.CUES}));
writeFileSync('out/cues.json', JSON.stringify({DURATION, CUES}));
if (process.argv[2]) { for (const [i, t] of process.argv[2].split(',').entries()) writeFileSync(`out/s${i}.jpg`, await shot(+t)); }
else { const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', 'out/video.mp4'], {stdio: ['pipe', 'inherit', 'inherit']});
  for (let n = 0; n < Math.round(DURATION * 24); n++) { if (!ff.stdin.write(await shot(n / 24))) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
await b.close();
