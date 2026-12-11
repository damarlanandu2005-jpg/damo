import {chromium} from '../node_modules/playwright/index.mjs';
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome'}); const p = await b.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 2});
p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.goto('file://' + process.cwd() + '/out/index.html'); await p.waitForTimeout(1500);
await p.screenshot({path: 'out/s1.png'}); await p.locator('#stage').scrollIntoViewIfNeeded(); await p.getByRole('button', {name: 'Dance'}).click(); await p.getByRole('button', {name: 'Pushpa'}).click(); await p.waitForTimeout(800);
await p.screenshot({path: 'out/s2.png'}); await p.getByRole('button', {name: 'Sit'}).click(); await p.getByRole('button', {name: 'Amma'}).click(); await p.waitForTimeout(500); await p.screenshot({path: 'out/s3.png'});
console.log(await p.evaluate(() => document.body.scrollWidth)); await b.close();
