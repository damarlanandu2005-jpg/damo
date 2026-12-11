import {chromium} from 'playwright';
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: 324, height: 576}});
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done');
for (const t of process.argv.slice(2).map(Number)) { await p.evaluate((t) => window.frame(t), t); console.log(t, (await p.evaluate(() => window.DBG())).split(" ").filter(s=>/suresh|uncle/.test(s)).join(" ")); }
await b.close();
