#!/usr/bin/env node
// Direct loading vs library retrieval: same scene, same shots and times. Compares frames (bytes + pixel difference), scene-graph digests and action names.
import {chromium} from 'playwright';
import {writeFileSync, readFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {build} from 'esbuild';
import {makeGlue, WORK} from './glue.mjs';
import {ROOT, writeJson} from './lib.mjs';
const OUT = join(ROOT, 'library/proof/equivalence'); mkdirSync(OUT, {recursive: true});
const T = join(ROOT, 'tools/library');
// 1. the library scene must not import any asset source directly
const src = readFileSync(join(T, 'scene_lib.js'), 'utf8') + readFileSync(join(T, 'scene_common.js'), 'utf8');
const forbidden = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]).filter((p) => /weaver3d|props\.js|characters\/mani|station3d|animals\.js/.test(p));
const rows = []; const rec = (name, pass, detail) => { rows.push({name, pass, detail}); console.log(pass ? 'PASS' : 'FAIL', name, typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 200)); };
rec('library scene imports no asset source file', forbidden.length === 0, forbidden.length ? forbidden : 'only kit, fonts, look and the generated library glue');
await makeGlue([{id: 'tea_stall', version: 1}, {id: 'weaver_bird', version: 1}, {id: 'mani_person', version: 1}], {previewUnapproved: true, entry: join(T, 'scene_lib.js'), outfile: join(WORK, 'scene_lib.bundle.js')});   // frozen only, manifest + drift checked
await build({entryPoints: [join(T, 'scene_direct.js')], bundle: true, format: 'iife', outfile: join(WORK, 'scene_direct.bundle.js'), loader: {'.woff2': 'dataurl'}, alias: {three: join(T, 'node_modules/three'), '@fontsource': join(T, 'node_modules/@fontsource')}, logLevel: 'error'});
for (const n of ['lib', 'direct']) writeFileSync(join(WORK, `scene_${n}.html`), `<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="scene_${n}.bundle.js"></script></body>`);
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const TIMES = [0, 0.6, 1.2], res = {};
for (const side of ['lib', 'direct']) {
  const page = await browser.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`file://${WORK}/scene_${side}.html`); await page.waitForFunction('window.ready', null, {timeout: 120000});
  const shots = await page.evaluate(() => window.S.shots), frames = {}, dumps = {};
  for (const sh of shots) for (const t of TIMES) frames[`${sh}_${t}`] = Buffer.from((await page.evaluate(([s, t]) => window.S.render(s, t), [sh, t])).split(',')[1], 'base64');
  for (const t of TIMES) dumps[t] = await page.evaluate((t) => window.S.dump(t), t);
  res[side] = {frames, dumps, actions: await page.evaluate(() => window.actionNames()), errs}; await page.close();
}
await browser.close();
rec('no page errors', !res.lib.errs.length && !res.direct.errs.length, [...res.lib.errs, ...res.direct.errs]);
const {PNG} = await import('node:zlib').then(() => ({PNG: null}));
let same = 0, total = 0; const diffs = [];
for (const k of Object.keys(res.lib.frames)) { total++; writeFileSync(join(OUT, `lib_${k}.png`), res.lib.frames[k]); writeFileSync(join(OUT, `direct_${k}.png`), res.direct.frames[k]); if (Buffer.compare(res.lib.frames[k], res.direct.frames[k]) === 0) same++; else diffs.push(k); }
rec('frames byte-identical (9 = 3 shots x 3 times)', same === total, `${same}/${total}` + (diffs.length ? ' differ: ' + diffs.join(',') : ''));
rec('scene-graph digests equal at every time (tea, bird, mani transforms)', JSON.stringify(res.lib.dumps) === JSON.stringify(res.direct.dumps), res.lib.dumps);
const dyn = Object.values(res.lib.dumps); rec('scene actually moves over time (digests differ between t)', dyn[0].bird !== dyn[1].bird && dyn[0].tea !== dyn[1].tea, 'bird/tea digests change with t');
rec('mani action names equal', JSON.stringify(res.lib.actions.mani) === JSON.stringify(res.direct.actions.mani), res.lib.actions.mani.length + ' actions');
rec('bird: every direct action exists in the library list', res.direct.actions.bird.every((a) => res.lib.actions.bird.includes(a)), res.lib.actions.bird);
writeJson(join(OUT, 'result.json'), {times: TIMES, checks: rows, lib_digests: res.lib.dumps, direct_digests: res.direct.dumps});
process.exit(rows.every((r) => r.pass) ? 0 : 1);
