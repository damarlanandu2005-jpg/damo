// node render.mjs views.json prefix   (resumes: skips existing frames; relaunches the browser if the tab crashes)
import {chromium} from 'playwright';
import {writeFileSync, mkdirSync, readFileSync, existsSync} from 'node:fs';
const views = JSON.parse(readFileSync(process.argv[2])), pre = process.argv[3];
mkdirSync('shots', {recursive: true});
const todo = () => Object.entries(views).filter(([n]) => !existsSync(`shots/${pre}_${n}.jpg`));
for (let attempt = 0; attempt < 40 && todo().length; attempt++) {
  const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
  try {
    const page = await browser.newPage({viewport: {width: 1600, height: 900}});
    await page.goto(`file://${process.cwd()}/page.html`, {timeout: 240000});
    await page.waitForFunction('window.done', null, {timeout: 240000});
    for (const [name, v] of todo()) { const u = await page.evaluate((v) => window.shot(v), v); writeFileSync(`shots/${pre}_${name}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  } catch (e) { console.log('crash, retry', attempt, String(e.message).slice(0, 60)); }
  await browser.close().catch(() => {});
}
console.log('done', Object.keys(views).length, 'left', todo().length);
