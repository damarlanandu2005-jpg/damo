// node lab.mjs name [arg] out.png
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
execSync('npx esbuild lab.js --bundle --format=iife --loader:.woff2=dataurl --outfile=lab_bundle.js --log-level=warning');
writeFileSync('lab.html', '<!doctype html><meta charset="utf-8"><body><script src="lab_bundle.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox']});
const page = await browser.newPage();
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await page.goto(`file://${process.cwd()}/lab.html`); await page.waitForFunction('window.ready');
const [name, arg, out] = process.argv.length > 4 ? process.argv.slice(2) : [process.argv[2], '', process.argv[3]];
const u = await page.evaluate(([n, a]) => window.sheet(n, a), [name, arg]);
writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await browser.close(); console.log('ok', out);
