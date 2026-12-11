// node shot.mjs <entry.js> <out.png> : bundle a page script, run it headless, save the canvas it returns in window.png
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
const [entry, out] = process.argv.slice(2);
mkdirSync('out', {recursive: true});
execSync(`npx esbuild ${entry} --bundle --format=iife --loader:.woff2=dataurl --loader:.woff=dataurl --alias:three=./node_modules/three --alias:@fontsource=./node_modules/@fontsource --outfile=out/page.js --log-level=warning`);
writeFileSync('out/page.html', '<!doctype html><meta charset="utf-8"><body><link rel="stylesheet" href="page.css"><script src="page.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const page = await browser.newPage();
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/out/page.html`);
await page.waitForFunction('window.png', null, {timeout: 120000});
writeFileSync(out, Buffer.from((await page.evaluate(() => window.png)).split(',')[1], 'base64'));
await browser.close();
