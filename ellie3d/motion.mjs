import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const who = process.argv[2], kind = process.argv[3];
execSync('npx esbuild main.js --bundle --format=iife --define:SCALE=0.3 --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.NOUI=1</script><script src="bundle.js"></script></body>');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 540, height: 720}}); p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done', null, {timeout: 240000});
const mk = (ph) => kind === 'run' ? (who === 'ellie' ? {walk: ph, amp: 1.2, trunk: 0.6, curl: 0.3, ear: 0.9, brow: 0.9, mouthOpen: 0.6, bounce: 1, headPitch: -0.1, hop: Math.abs(Math.sin(ph * 6.28)) * 0.06, lean: -0.05, tailSwing: 0.6} : {walk: ph, amp: 1.2, armA: [0, 0.2], armB: [0, -0.2], lean: 0.2, tailCurl: 0.5})
  : (who === 'ellie' ? {walk: ph, amp: 0.55, trunk: 0.12, ear: 0.3} : {walk: ph, amp: 0.55});
for (let i = 0; i < 8; i++) {
  const t = who === 'ellie' ? [0, 1.4, 0] : [0, 0.8, 0], d = who === 'ellie' ? 10 : 3.6;
  const u = await p.evaluate(([w, d, po, t]) => window.sheetView(w, 1.45, 0.05, d, 32, po, 540, 540, t), [who, d, mk(i / 8), t]);
  writeFileSync(`/tmp/mo${i}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
}
await b.close();
