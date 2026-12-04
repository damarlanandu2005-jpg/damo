// redraw only the closing frames into the GitHub frames' place
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
execSync('npx esbuild main.js --bundle --format=iife --define:SCALE=1 --outfile=bundle.js --log-level=warning');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: 1080, height: 1920}});
await p.goto(`file://${process.cwd()}/page.html`, {timeout: 240000}); await p.waitForFunction('window.done', null, {timeout: 240000});
const {from, total} = await p.evaluate(() => ({from: Math.ceil((window.TIMES.words.at(-1).start - 0.15) * 24), total: window.TOTAL}));
mkdirSync('tailf', {recursive: true});
for (let n = from; n < total; n++) { const u = await p.evaluate((t) => window.frame(t), n / 24); writeFileSync(`tailf/${String(n).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
console.log(from, total); await b.close();
