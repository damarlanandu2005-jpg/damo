#!/usr/bin/env node
// Three-round review of a shot plan: scene, shot and camera records in the check tracker (kinds scene / shot / camera), bound to the plan content hashes (tools/plan/subjects.mjs).
//   node tools/checks/review_plan.mjs prepare <plan.json> <frames_dir> [--out dir]    packages the preview frames (made by the pipeline "preview" stage, film3d/test) + a reviewer PROMPT.md
//   node tools/checks/review_plan.mjs ingest  <plan.json> <report.json> [--bundle dir] [--builder name]   records rounds 1-3 for scene, shot and camera; evidence images are copied to checks/evidence/plan_<id>/
// The reviewer must be a fresh agent that did not build the plan (the tracker refuses the same name). "uncertain" counts as a failed round. Changing the plan makes the records STALE (new subject hash).
import {readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url'; import {execFileSync} from 'node:child_process';
import {record, ROOT} from './tracker.mjs'; import {planSubjects} from '../plan/subjects.mjs';
const here = dirname(fileURLToPath(import.meta.url)), KINDS = ['scene', 'shot', 'camera'];
export function prepare(planFile, framesDir, out) {
  const plan = JSON.parse(readFileSync(resolve(planFile), 'utf8')), frames = readdirSync(framesDir).filter((f) => /\.(jpg|png)$/.test(f)).sort(); if (!frames.length) throw new Error('no preview frames in ' + framesDir + ' (run the pipeline preview stage first)');
  mkdirSync(out, {recursive: true}); frames.forEach((f, i) => execFileSync('convert', [join(framesDir, f), '-resize', '700x', join(out, `rev_${String(i + 1).padStart(2, '0')}_${f.replace(/[^\w.]/g, '_').replace(/\.png$/, '.jpg')}`)]));
  const desc = `${plan.shots.length} shots, ${plan.shots.at(-1).end} s, actors ${[...new Set(plan.shots.flatMap((s) => s.actors.map((a) => a.as)))].join(', ')}; world light ${plan.world.light}.`, reviewer = `independent-plan-review-${plan.id}`;
  writeFileSync(join(out, 'PROMPT.md'), readFileSync(join(here, 'plan_reviewer_prompt.md'), 'utf8').replace(/{{id}}/g, plan.id).replace('{{description}}', desc).replace(/{{dir}}/g, out).replace('{{files}}', frames.map((f, i) => `rev_${String(i + 1).padStart(2, '0')}_*`).join(', ')).replace('{{reviewer}}', reviewer));
  return out;
}
export function ingest(planFile, reportFile, {bundle = null, builder = 'claude-builder-session', root = ROOT} = {}) {
  const plan = JSON.parse(readFileSync(resolve(planFile), 'utf8')), rep = JSON.parse(readFileSync(resolve(reportFile), 'utf8')), subj = planSubjects(plan);
  const evDir = join(root, 'checks/evidence', 'plan_' + plan.id); mkdirSync(evDir, {recursive: true}); const evid = [];
  if (bundle) for (const f of readdirSync(bundle).filter((x) => x.startsWith('rev_'))) { copyFileSync(join(bundle, f), join(evDir, f)); evid.push(join('checks/evidence', 'plan_' + plan.id, f)); }
  if (!evid.length) throw new Error('no evidence images: pass --bundle <dir from prepare> (a pass needs evidence files)');
  let stopped = false;
  for (const n of [1, 2, 3]) {
    const r = rep['round' + n]; if (!r) throw new Error('report lacks round' + n); if (stopped) break; const pass = r.result === 'pass', issues = [...(r.issues ?? [])]; if (r.result === 'uncertain') issues.push('HIGH: reviewer could not judge this round (uncertain), blocked for safety');
    for (const kind of KINDS) record(kind, plan.id, {round: n, result: pass ? 'pass' : 'fail', builder, reviewer: rep.reviewer, subject: subj[kind], evidence: evid, issues, note: (r.notes ?? '') + (rep.uncertain_items?.length ? ' | doubts: ' + rep.uncertain_items.join('; ') : '') + ' | independent agent of the same model family; judged sampled stills'}, root);
    if (!pass) stopped = true;
  }
  return !stopped;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, plan, a, ...rest] = process.argv.slice(2), g = (k, d) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : d);
  if (cmd === 'prepare') { const plan2 = JSON.parse(readFileSync(resolve(plan), 'utf8')); console.log(prepare(plan, resolve(a), g('--out', `/tmp/review_plan_${plan2.id}`))); }
  else if (cmd === 'ingest') process.exit(ingest(plan, a, {bundle: g('--bundle', null), builder: g('--builder', 'claude-builder-session')}) ? 0 : 1);
  else { console.error('usage: review_plan.mjs prepare <plan> <frames_dir> | ingest <plan> <report.json> --bundle <dir>'); process.exit(2); }
}
