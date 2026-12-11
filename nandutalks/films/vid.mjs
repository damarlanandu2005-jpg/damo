// node vid.mjs <name> frames 0.5,2 [scale]   -> test/<name>_<t>.jpg
// node vid.mjs <name> scan                    -> overlap scan
// node vid.mjs <name> film                    -> out/<name>/*.jpg, out/<name>_silent.mp4, out/<name>_events.json
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync, mkdirSync, rmSync} from 'node:fs';
const [name, mode = 'film', list, sc] = process.argv.slice(2), scale = mode === 'frames' ? Number(sc ?? 0.5) : mode === 'scan' ? 0.25 : 1;
mkdirSync('out', {recursive: true}); mkdirSync('test', {recursive: true});
execSync(`npx esbuild vid_${name}.js --bundle --format=iife --loader:.woff2=dataurl --define:SCALE=${scale} --alias:three=../node_modules/three --alias:@fontsource=../node_modules/@fontsource --outfile=out/${name}.js --log-level=warning`);
writeFileSync(`out/${name}.html`, `<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="${name}.js"></script></body>`);
const open = async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const page = await browser.newPage({viewport: {width: Math.round(1080 * scale), height: Math.round(1920 * scale)}});
  page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
  await page.goto(`file://${process.cwd()}/out/${name}.html`, {timeout: 240000});
  await page.waitForFunction('window.done', null, {timeout: 240000});
  return {browser, page, shot: async (t) => Buffer.from((await page.evaluate((t) => window.frame(t), t)).split(',')[1], 'base64')};
};
const start = Date.now();
if (mode === 'film') {
  const dir = `out/${name}`; rmSync(dir, {recursive: true, force: true}); mkdirSync(dir, {recursive: true});
  const parts = 2;
  await Promise.all([...Array(parts).keys()].map(async (part) => {
    const {browser, page, shot} = await open();
    const info = await page.evaluate(() => ({TOTAL: window.TOTAL, FPS: window.FPS, EVENTS: window.EVENTS, DUR: window.DUR}));
    if (!part) writeFileSync(`out/${name}_events.json`, JSON.stringify(info));
    for (let n = part; n < info.TOTAL; n += parts) writeFileSync(`${dir}/${String(n).padStart(4, '0')}.jpg`, await shot(n / info.FPS));
    await browser.close();
  }));
  execSync(`ffmpeg -y -loglevel error -framerate 24 -i ${dir}/%04d.jpg -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -movflags +faststart out/${name}_silent.mp4`);
  console.log(`out/${name}_silent.mp4`);
} else {
  const {browser, page, shot} = await open();
  if (mode === 'scan') { const r = await page.evaluate(() => window.scan()); console.log('pairs', r.length); for (const q of r.slice(0, 20)) console.log(q.axis, q.a, q.b, 'gap', q.gap, 'area', q.area, 'at', q.pos.join(',')); }
  else for (const s of list.split(',')) writeFileSync(`test/${name}_${s}.jpg`, await shot(Number(s)));
  await browser.close();
}
console.log(`${((Date.now() - start) / 1000).toFixed(1)}s`);
