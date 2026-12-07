// character check sheet (round 1: alone): node sheet.mjs  ->  sheet.png, sheet_faces.png
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
writeFileSync('sheet_in.js', `
import {CAST, FACE, face, drawStick, rest} from './stick.js';
const names = Object.keys(CAST);
const cv = document.createElement('canvas'); cv.width = 2000; cv.height = 1400; document.body.append(cv); const c = cv.getContext('2d');
c.fillStyle = '#e9c88a'; c.fillRect(0, 0, 2000, 1400);
const put = (x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, -s); c.lineJoin = c.lineCap = 'round'; f(); c.restore(); };
names.forEach((n, i) => { const x = 170 + (i % 6) * 330, y = 420 + Math.floor(i / 6) * 470; put(x, y, 250, () => drawStick(c, CAST[n], rest({yaw: i % 2 ? 0.5 : 0, face: FACE[['smug','laugh','calm','neutral','shock','flat'][i % 6]], hA: i % 3 === 0 ? [0.4, 0.9] : [0.27, 0.46], eA: i % 3 === 0 ? -1 : 1}))); c.fillStyle = '#222'; c.font = '26px sans-serif'; c.fillText(n, x - 50, y + 40); });
window.done = true;`);
execSync('npx esbuild sheet_in.js --bundle --format=iife --outfile=sheet_b.js --log-level=warning');
writeFileSync('sheet.html', '<!doctype html><body style="margin:0"><script src="sheet_b.js"></script></body>');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome'});
const p = await b.newPage({viewport: {width: 2000, height: 1400}});
p.on('pageerror', (e) => console.log(e.message));
await p.goto(`file://${process.cwd()}/sheet.html`); await p.waitForFunction('window.done');
await p.screenshot({path: 'sheet.png'}); await b.close();
