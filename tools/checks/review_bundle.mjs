#!/usr/bin/env node
// Migration / review helper for library assets. Two steps, so a reviewer (a separate agent with no access to the repo) can judge an asset and the verdict lands in the tracker with all its rules.
//   node tools/checks/review_bundle.mjs prepare <asset_id> [--out dir]    -> writes <dir>/rev_*.jpg (resized evidence copies) + <dir>/PROMPT.md (the reviewer instruction, reviewer name filled in)
//   node tools/checks/review_bundle.mjs ingest  <asset_id> <report.json> [--builder name]   -> records rounds 1,2,3 from the reviewer's JSON through tracker.mjs (a fail or "uncertain" stops there and blocks the asset)
// --only N records just round N (a re-review of one round after better evidence was added). Ingest rules: reviewer name is taken from the report and must differ from the builder; the evidence stored is the asset's own evidence/ files (hash-bound to the frozen manifest);
// "uncertain" counts as a FAIL (safe blocking). The record is bound to the asset's newest frozen manifest hash, so any change to the asset makes it stale.
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url'; import {execFileSync} from 'node:child_process';
import {record, assetSubject, ROOT} from './tracker.mjs';
import {readdirSync} from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), CATS = ['animals', 'characters', 'objects', 'kits', 'materials', 'effects', 'styles', 'sounds'];
function locate(id) { for (const c of CATS) { const d = join(ROOT, 'library', c, id); if (!existsSync(d)) continue; let v = 0; for (let i = 1; i < 50; i++) if (existsSync(join(d, 'v' + i, 'MANIFEST.sha256'))) v = i; if (!v) throw new Error(id + ' has no frozen version'); return {cat: c, version: v, dir: join(d, 'v' + v)}; } throw new Error('asset not found: ' + id); }
// extra round-3 evidence: any *_follow_strip.jpg in the asset's evidence/ or in checks/evidence/<id>/ (supplementary evidence can be added without touching a frozen version)
const extras = (a, id) => [[join(a.dir, 'evidence'), join('library', a.cat, id, 'v' + a.version, 'evidence')], [join(ROOT, 'checks/evidence', id), join('checks/evidence', id)]].flatMap(([abs, rel]) => (existsSync(abs) ? readdirSync(abs).filter((f) => /(_follow_strip|_actions_sheet)\.jpg$/.test(f)).map((f) => ({abs: join(abs, f), rel: join(rel, f), name: f})) : []));
const [cmd, id, ...rest] = process.argv.slice(2);
if (!cmd || !id) { console.error('usage: review_bundle.mjs prepare|ingest <asset_id> ...'); process.exit(2); }
const a = locate(id), card = JSON.parse(readFileSync(join(a.dir, 'card.json'), 'utf8')), ev = join(a.dir, 'evidence');
if (cmd === 'prepare') {
  const out = rest.includes('--out') ? rest[rest.indexOf('--out') + 1] : `/tmp/review_${id}_v${a.version}`, reviewer = `independent-review-${id}-v${a.version}`; mkdirSync(out, {recursive: true});
  for (const f of ['sheet_day', 'sheet_night', 'sheet_warm', 'movement_day']) if (existsSync(join(ev, f + '.jpg'))) execFileSync('convert', [join(ev, f + '.jpg'), '-resize', '1600x', join(out, 'rev_' + f + '.jpg')]);
  const ex = extras(a, id); for (const e of ex) execFileSync('convert', [e.abs, '-resize', '1600x', join(out, 'rev_' + e.name)]);
  const extra = ex.map((e) => /_actions_sheet\.jpg$/.test(e.name) ? `- rev_${e.name}: extra ROUND 3 evidence: one ROW per action (the action name is written at the left), 5 frames over time (0, 0.25, 0.5, 0.8, 1.2 s). Judge EVERY action in this sheet: does the pose read as that action, do limbs and props move as expected, are feet or the seat grounded, anything detached, cut off or hidden? List each weak action by name in the issues.` : `- rev_${e.name}: extra ROUND 3 evidence: 12 consecutive frames (1/12 s apart) of one action with a camera that follows the asset; each label shows the time and the lowest point (minY, metres, 0 = on the floor). Use it to judge sliding, floating, popping, detached parts.`).join('\n') + (ex.length ? '\n' : '');
  const desc = (card.description ?? card.summary ?? card.name ?? '') + (card.movement ? ` Its movement list: ${JSON.stringify(card.movement).slice(0, 300)}.` : '');
  writeFileSync(join(out, 'PROMPT.md'), readFileSync(join(here, 'reviewer_prompt.md'), 'utf8').replace(/{{id}}/g, id).replace('{{kind}}', card.category ?? a.cat).replace('{{description}}', desc).replace(/{{dir}}/g, out).replace('{{extra}}', extra).replace('{{reviewer}}', reviewer));
  console.log(out); process.exit(0);
}
if (cmd === 'ingest') {
  const only = rest.includes('--only') ? +rest[rest.indexOf('--only') + 1] : 0, rep = JSON.parse(readFileSync(resolve(rest[0]), 'utf8')), builder = rest.includes('--builder') ? rest[rest.indexOf('--builder') + 1] : 'claude-builder-session';
  const rel = (f) => join('library', a.cat, id, 'v' + a.version, 'evidence', f), have = (fs) => fs.filter((f) => existsSync(join(ROOT, rel(f)))).map(rel);
  const evid = {1: have(['sheet_day.jpg', 'sheet_night.jpg', 'sheet_warm.jpg']), 2: have(['sheet_day.jpg', 'sheet_night.jpg', 'sheet_warm.jpg']), 3: [...have(['movement_day.jpg']), ...extras(a, id).map((e) => e.rel)]};
  const subject = assetSubject(id); let stopped = false;
  for (const n of [1, 2, 3]) {
    if (only && n !== only) continue; const r = rep['round' + n]; if (!r) throw new Error('report lacks round' + n); if (stopped) break;
    const pass = r.result === 'pass', issues = [...(r.issues ?? [])]; if (r.result === 'uncertain') issues.push('HIGH: reviewer could not judge this round (uncertain), blocked for safety');
    record('asset', id, {round: n, result: pass ? 'pass' : 'fail', builder, reviewer: rep.reviewer, subject, evidence: evid[n], issues, note: (r.notes ?? '') + (rep.uncertain_items?.length ? ' | doubts: ' + rep.uncertain_items.join('; ') : '') + ' | independent agent of the same model family'});
    console.log(`round ${n}: ${pass ? 'pass' : 'FAIL'}`); if (!pass) stopped = true;
  }
  process.exit(stopped ? 1 : 0);
}
console.error('unknown command ' + cmd); process.exit(2);
