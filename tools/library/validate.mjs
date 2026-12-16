#!/usr/bin/env node
// node validate.mjs <id> <version> : renders the evidence for a DRAFT version, runs the technical checks, writes them into its card.
// Technical validation says only "the numbers and renders behave". Visual quality stays "pending_review" until a person approves it.
import {chromium} from 'playwright';
import {writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, relative} from 'node:path';
import {makeGlue, WORK} from './glue.mjs'; import {checkSchema, extremes} from './settings.mjs'; import {loadLook, checkLook, sectionHash} from '../look/look.mjs';
import {find, isFrozen, readJson, writeJson, ROOT, git, cardFieldProblems} from './lib.mjs';
const [id, ver] = process.argv.slice(2); const e = find(id, +ver);
if (isFrozen(e.dir)) throw new Error(`${id} v${ver} is frozen; validation writes into the version, so create a new version instead`);
const out = join(WORK, 'validate.bundle.js');
await makeGlue([{id, version: +ver}], {allowDraft: true, entry: join(ROOT, 'tools/library/validate_page.js'), outfile: out});
writeFileSync(join(WORK, 'validate.html'), '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="validate.bundle.js"></script></body>');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage(); const errors = []; page.on('pageerror', (er) => errors.push(er.message));
await page.goto(`file://${WORK}/validate.html`); await page.waitForFunction('window.ready', null, {timeout: 120000});
const card = readJson(join(e.dir, 'card.json')), ev = join(e.dir, 'evidence'); mkdirSync(ev, {recursive: true});
const sha = (b) => createHash('sha256').update(b).digest('hex'), jpg = (u) => Buffer.from(u.split(',')[1], 'base64');
const checks = []; const chk = (name, pass, value) => { checks.push({name, pass: !!pass, value}); console.log(pass ? 'PASS' : 'FAIL', name, JSON.stringify(value).slice(0, 160)); };
const files = {}, reports = {};
for (const light of ['day', 'night', 'warm']) {
  const r = await page.evaluate(([i, v, l]) => window.sheet(i, v, l), [id, +ver, light]); const b = jpg(r.url); writeFileSync(join(ev, `sheet_${light}.jpg`), b); files[`sheet_${light}`] = `evidence/sheet_${light}.jpg`; reports[light] = r.report;
  if (light === 'day') { const r2 = await page.evaluate(([i, v]) => window.sheet(i, v, 'day'), [id, +ver]); chk('deterministic_render', sha(jpg(r2.url)) === sha(b), sha(b).slice(0, 12)); }
}
if (card.settings !== undefined) {   // declared settings: the schema is valid and EVERY extreme builds, keeps its size range and the floor
  chk('settings_schema_valid', checkSchema(card.settings).length === 0, checkSchema(card.settings));
  const bad = [], sz = card.meta.size_m; for (const x of extremes(card.settings)) { const r = await page.evaluate(([i, v, o]) => window.settingsBuild(i, v, o), [id, +ver, x.opts]);
    if (!r.ok) bad.push(`${x.label}: ${r.error}`); else { if (r.nan || !r.meshes) bad.push(`${x.label}: ${r.meshes} meshes, ${r.nan} bad colours`); if (!r.size.every((v, i) => v >= sz.min[i] - 1e-9 && v <= sz.max[i] + 1e-9)) bad.push(`${x.label}: size ${r.size.map((v) => +v.toFixed(2))} outside the card range`); if (card.meta.floor_contact === 'mesh' && Math.abs(r.minY) > 0.02) bad.push(`${x.label}: off the floor (minY ${r.minY.toFixed(3)})`); } }
  chk('settings_every_extreme_builds_in_range', bad.length === 0, bad.length ? bad : extremes(card.settings).map((x) => x.label)); }
if (card.look?.uses?.length) {   // the asset depends on shared look sections: the look itself is valid, the tags work, and the sections it was validated against are recorded in the card
  chk('shared_look_valid', checkLook(loadLook()).length === 0, checkLook(loadLook()));
  if (card.look.uses.includes('surfaces')) { const r = await page.evaluate(([i, v]) => window.surfaceReport(i, v), [id, +ver]); chk('surfaces_tagged_and_applied', r.tagged > 0 && r.changed === r.tagged && r.bad.length === 0 && r.kinds.every((k) => ['metal', 'glass'].includes(k)), r); }
  card.look.sha = Object.fromEntries(card.look.uses.map((s) => [s, sectionHash(loadLook(), s)])); }
chk('card_fields_present', cardFieldProblems(card).length === 0, cardFieldProblems(card));
chk('builds_and_renders_without_error', errors.length === 0, errors.slice(0, 3));
const day = reports.day, sz = card.meta.size_m;
chk('size_in_expected_range_m', day.size.every((v, i) => v >= sz.min[i] - 1e-9 && v <= sz.max[i] + 1e-9), {size: day.size, allowed: sz});
if (card.meta.floor_contact === 'mesh') chk('floor_contact_minY', Math.abs(day.minY) <= 0.02, day.minY);
chk('no_floating_parts', day.floating.length === 0, day.floating);
chk('no_blank_cells_all_lights', Object.values(reports).every((r) => r.cell_stddev.every((s) => s > 2)), Object.fromEntries(Object.entries(reports).map(([k, r]) => [k, Math.min(...r.cell_stddev)])));
if (card.meta.kind === 'character') { const f = await page.evaluate(([i, v]) => window.figure(i, v), [id, +ver]); chk('figure_height_m', f.height_m >= card.meta.height_m.min && f.height_m <= card.meta.height_m.max, f); chk('feet_on_floor', Math.abs(f.feet_row_delta_px) <= 25, f.feet_row_delta_px); }
const mv = await page.evaluate(([i, v]) => window.movement(i, v, 'day'), [id, +ver]); writeFileSync(join(ev, 'movement_day.jpg'), jpg(mv.url)); files.movement_day = 'evidence/movement_day.jpg';
chk('movement_cells_not_blank', mv.min_cell_stddev > 2, mv.min_cell_stddev);
for (const r of mv.results) for (const c of r.checks) chk(`movement:${r.name}:${c.name}`, c.pass, c.value);
chk('page_errors_during_movement', errors.length === 0, errors.slice(0, 3));
await browser.close();
const failed = checks.filter((c) => !c.pass);
const tech = {status: failed.length ? 'fail' : 'pass', checks_total: checks.length, checks_failed: failed.length, run: {date: new Date().toISOString(), repo_commit: git('rev-parse HEAD'), chrome_args: 'swiftshader (as the film renderers)', three: card.dependencies.npm.three}, checks};
writeJson(join(ev, 'technical.json'), {reports, movement: mv.results, ...tech});
card.validation.technical = {status: tech.status, checks_total: tech.checks_total, checks_failed: tech.checks_failed, run: tech.run, details: 'evidence/technical.json'};
card.evidence = files; card.issues = failed.map((c) => ({found: tech.run.date.slice(0, 10), check: c.name, value: c.value, status: 'open'}));
// visual quality is NOT decided here
card.validation.visual = card.validation.visual ?? {status: 'pending_review', approved: false, notes: []};
writeJson(join(e.dir, 'card.json'), card); console.log(`${id} v${ver}: technical ${tech.status} (${checks.length - failed.length}/${checks.length})`); process.exit(failed.length ? 1 : 0);
