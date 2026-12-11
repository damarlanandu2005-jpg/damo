import {chromium} from 'playwright';
import {writeFileSync, readFileSync} from 'node:fs';
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome'});
const p = await b.newPage({viewport: {width: 1080, height: 1920}});
p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
writeFileSync('page.html', readFileSync('/tmp/hd.txt', 'utf8'));
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done');
await p.locator('canvas').screenshot({path: process.argv[2] || 'sheet.png'}); await b.close();
