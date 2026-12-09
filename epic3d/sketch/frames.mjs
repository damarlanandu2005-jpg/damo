// node frames.mjs out_dir [t1,t2,..]   (no list = all frames)
import {chromium} from 'playwright';
import {writeFileSync, readFileSync, mkdirSync} from 'node:fs';
const dir = process.argv[2] || 'fr'; mkdirSync(dir, {recursive: true});
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome'});
const p = await b.newPage({viewport: {width: 1080, height: 1920}});
p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
writeFileSync('anim.html', readFileSync('/tmp/hd.txt', 'utf8').replace('sketch.js', 'anim.js'));
await p.goto(`file://${process.cwd()}/anim.html`); await p.waitForFunction('window.done');
const {FPS, DUR} = await p.evaluate(() => ({FPS: window.FPS, DUR: window.DUR}));
const list = process.argv[3] ? process.argv[3].split(',').map(Number) : [...Array(FPS * DUR).keys()].map((n) => n / FPS);
let i = 0; for (const t of list) { const d = await p.evaluate((t) => window.frame(t), t); writeFileSync(`${dir}/${process.argv[3] ? t.toFixed(2) : String(i).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); i++; }
await b.close(); console.log('frames', i);
