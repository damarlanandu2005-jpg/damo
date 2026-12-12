import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const who = process.argv[2];
const P = who === 'ellie' ? [
  ['calm', {}], ['fear', {brow: 1, ear: 1, mouthOpen: 0.25, trunk: 0.3, look: [1, 0.3]}], ['scream', {brow: 1, ear: 1, trunk: 0.9, curl: -0.2, mouthOpen: 1, headPitch: -0.2}],
  ['shame', {brow: 0.6, ear: 0.15, trunk: 0.0, lid: 0.15, headPitch: 0.3}], ['proud', {brow: 0.0, smile: 1, lid: 0.25, ear: 0.9, trunk: 0.85, headPitch: -0.15}], ['blink', {lid: 1}]] : [
  ['calm', {}], ['laugh', {mouthOpen: 0.9, lid: 0.7, headPitch: -0.25}], ['point/talk', {mouthOpen: 0.5, armA: [-1.5, 0.3]}],
  ['smile', {smileOn: 1, lid: 0.1}], ['wave', {armA: [0, 2.7], mouthOpen: 0.4}], ['blink', {lid: 1}]];
execSync('npx esbuild main.js --bundle --format=iife --define:SCALE=0.3 --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.NOUI=1</script><script src="bundle.js"></script></body>');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 540, height: 720}}); p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done', null, {timeout: 240000});
let i = 0;
for (const [n, po] of P) {
  const t = who === 'ellie' ? [0, 2.3, 0.9] : [0, 1.15, 0.2], d = who === 'ellie' ? 6.4 : 2.4;
  const u = await p.evaluate(([w, d, po, t]) => window.sheetView(w, 0.45, 0.08, d, 34, po, 540, 720, t), [who, d, po, t]);
  writeFileSync(`/tmp/ex${i++}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
}
await b.close();
