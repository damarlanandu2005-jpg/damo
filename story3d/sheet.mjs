// character check sheet: node sheet.mjs
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
writeFileSync('sheet_in.js', `
import {CAST, FACE, drawStick, drawDog, drawBee, rest} from './stick.js';
const cv = document.createElement('canvas'); cv.width = 1800; cv.height = 1500; document.body.append(cv); const c = cv.getContext('2d');
c.fillStyle = '#d98a4c'; c.fillRect(0, 0, 1800, 1500);
const put = (x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, -s); c.lineJoin = c.lineCap = 'round'; f(); c.restore(); };
const names = Object.keys(CAST), fs = ['calm', 'cry', 'angry', 'smug', 'laugh', 'flat', 'sneak', 'smug', 'neutral', 'shock'];
names.forEach((n, i) => put(190 + (i % 5) * 350, 470 + Math.floor(i / 5) * 500, 270, () => drawStick(c, CAST[n], rest({face: FACE[fs[i]]}))));
Object.keys(FACE).slice(0, 7).forEach((n, i) => put(140 + i * 250, 1450, 210, () => drawStick(c, CAST.hero, rest({face: FACE[n], yaw: i % 2 ? 0.5 : 0, hA: [0.4, 0.9], eA: -1}))));
put(1560, 1180, 260, () => drawDog(c, {mood: 'snarl'})); put(120, 1090, 150, () => drawBee(c, true));
window.done = true;`);
execSync('npx esbuild sheet_in.js --bundle --format=iife --outfile=sheet_b.js --log-level=warning');
writeFileSync('sheet.html', '<!doctype html><body style="margin:0"><script src="sheet_b.js"></script></body>');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome'});
const p = await b.newPage({viewport: {width: 1800, height: 1500}});
p.on('pageerror', (e) => console.log(e.message));
await p.goto(`file://${process.cwd()}/sheet.html`); await p.waitForFunction('window.done');
await p.screenshot({path: 'sheet.png'}); await b.close();
