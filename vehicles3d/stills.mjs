// node stills.mjs views.json outprefix
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync, readFileSync} from 'node:fs';
execSync('npx esbuild main.js --bundle --format=iife --loader:.woff2=dataurl --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage({viewport: {width: 1600, height: 900}});
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/page.html`, {timeout: 240000});
await page.waitForFunction('window.done', null, {timeout: 240000});
const views = JSON.parse(readFileSync(process.argv[2]));
mkdirSync('shots', {recursive: true});
for (const [name, v] of Object.entries(views)) { const u = await page.evaluate((v) => window.shot(v), v); writeFileSync(`shots/${process.argv[3]}_${name}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
await browser.close(); console.log('done', Object.keys(views).length);
