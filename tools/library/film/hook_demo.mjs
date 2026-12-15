#!/usr/bin/env node
// node tools/library/film/hook_demo.mjs <out_dir>: builds the glue for the approved Mani person + the three DRAFT animals, renders stills at t = 0.2 / 1.0 / 2.0 s,
// and checks that the easing blend returns exactly the start and end poses. Drafts load only because allowDraft is set here; a real film must use frozen, approved versions.
import {chromium} from 'playwright'; import {writeFileSync, mkdirSync} from 'node:fs'; import {join} from 'node:path';
import {makeGlue, WORK} from '../glue.mjs'; import {ROOT} from '../lib.mjs';
const out = process.argv[2] || '/tmp/hook'; mkdirSync(out, {recursive: true});
await makeGlue([{id: 'mani_person', version: 1}, {id: 'monkey_painted', version: 1}, {id: 'cow_painted', version: 1}, {id: 'elephant_painted', version: 1}], {allowDraft: true, previewUnapproved: true, entry: join(ROOT, 'tools/library/film/hook_page.js'), outfile: join(WORK, 'hook.bundle.js')});
writeFileSync(join(WORK, 'hook.html'), '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="hook.bundle.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => console.log('console', m.text().slice(0, 200))); await p.goto(`file://${WORK}/hook.html`); await p.waitForFunction('window.ready', null, {timeout: 20000}).catch((e) => { console.log('ERRS', JSON.stringify(errs)); throw e; });
console.log('retrieved', JSON.stringify(await p.evaluate(() => window.info()))); console.log('blend', JSON.stringify(await p.evaluate(() => window.blendCheck())));
for (const t of [0.2, 1.0, 2.0]) { const u = await p.evaluate((t) => window.pose(t), t); writeFileSync(join(out, `hook_t${t}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
console.log('page errors', JSON.stringify(errs)); await b.close();
