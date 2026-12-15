// node shoot.mjs jobs.json  -> renders each job {name, az, el, dist, fov, pose, w, h, tgt} to out/<name>.jpg
import {chromium} from 'playwright-core';
import {execSync} from 'node:child_process';
import {writeFileSync, readFileSync, mkdirSync} from 'node:fs';
const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8')); mkdirSync('out', {recursive: true});
execSync('npx esbuild stage.js --bundle --format=iife --outfile=bundle.js --log-level=warning');
writeFileSync('page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="bundle.js"></script></body>');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--no-sandbox']});
const p = await b.newPage({viewport: {width: 800, height: 800}}); p.on('pageerror', (e) => { console.log('PAGEERROR', e.message); }); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto(`file://${process.cwd()}/page.html`); await p.waitForFunction('window.done', null, {timeout: 120000});
for (const j of jobs) {
  const u = await p.evaluate((j) => window.view(j.az, j.el, j.dist, j.fov || 30, j.pose, j.w, j.h, j.tgt || [0, 1.5, 0.2]), j);
  writeFileSync(`out/${j.name}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
}
await b.close(); console.log('rendered', jobs.length);
