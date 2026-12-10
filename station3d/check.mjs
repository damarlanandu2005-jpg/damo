// node check.mjs name [name ...] -> sheets/<name>.jpg plus a size / floating-part report
import {chromium} from 'playwright';
import {writeFileSync, mkdirSync} from 'node:fs';
import {execSync} from 'node:child_process';
execSync(`npx esbuild check.js --bundle --format=iife --loader:.woff2=dataurl --alias:three=./node_modules/three --alias:@fontsource=./node_modules/@fontsource --outfile=bundle.js --log-level=warning`, {stdio: 'inherit'});
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
mkdirSync('sheets', {recursive: true});
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage(); page.on('pageerror', (e) => { console.error('PAGE', e.message); process.exitCode = 1; });
await page.goto(`file://${process.cwd()}/page.html`); await page.waitForFunction('window.ready', null, {timeout: 60000});
for (const n of process.argv.slice(2)) { const r = await page.evaluate((n) => window.check(n), n); writeFileSync(`sheets/${n}.jpg`, Buffer.from(r.url.split(',')[1], 'base64')); console.log(n, JSON.stringify(r.report)); }
await browser.close();
