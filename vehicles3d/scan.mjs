// node scan.mjs in.json out.json   (items file -> results)
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, readFileSync} from 'node:fs';
execSync('npx esbuild main.js --bundle --format=iife --loader:.woff2=dataurl --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage({viewport: {width: 800, height: 450}});
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/page.html`, {timeout: 240000});
await page.waitForFunction('window.done', null, {timeout: 240000});
const items = JSON.parse(readFileSync(process.argv[2]));
const out = [];
for (let i = 0; i < items.length; i += 10) out.push(...await page.evaluate((a) => window.camScan(a), items.slice(i, i + 10)));
writeFileSync(process.argv[3], JSON.stringify(out)); await browser.close(); console.log('scanned', items.length);
