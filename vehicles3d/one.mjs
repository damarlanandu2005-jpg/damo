import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
const views = JSON.parse(readFileSync(process.argv[2]));
const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage({viewport: {width: 1600, height: 900}});
page.on('console', (m) => console.log('LOG', m.text().slice(0, 150)));
await page.goto(`file://${process.cwd()}/page.html`, {timeout: 240000});
await page.waitForFunction('window.done', null, {timeout: 240000});
for (const [n, v] of Object.entries(views)) { const t0 = Date.now(); try { await page.evaluate((v) => window.shot(v), v); console.log(n, 'ok', Date.now() - t0, 'ms', await page.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1)); } catch (e) { console.log(n, 'CRASH'); break; } }
await browser.close();
