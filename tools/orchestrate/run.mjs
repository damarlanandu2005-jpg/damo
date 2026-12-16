#!/usr/bin/env node
// Orchestrator: runs the EXISTING tools in order, records evidence per stage, retries with a declared repair, stops at a genuine blocker.
//   node tools/orchestrate/run.mjs <pipelines/name.json> [--from <stage>] [--only <stage>] [--list]
// Pipeline file: {"project":"x","stages":[{"id":"plan","cmd":"...","retry":{"max":1,"repair":"cmd run before each retry"},"needs":["file"],"blocker":"text shown when it fails"}]}
// Commands run from the repo root through bash. {project} and {run_dir} are replaced. A stage passes only on exit 0.
// A stage whose "needs" files are missing is a BLOCKER (for example the owner's voice mp3): the run stops, saying what is needed, and can be continued with --from.
// Every attempt is written to runs/<project>/<run-id>/run.json (small text: command, exit code, seconds, last lines of output).
import {recordFailure, resolveOpen} from '../repair/classify.mjs';
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs'; import {spawnSync} from 'node:child_process'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export function runPipeline(cfg, {from = null, only = null, root = ROOT, runId = new Date().toISOString().replace(/[:.]/g, '-'), log = console.log} = {}) {
  // production pipelines must stay strict: refuse a pipeline that switches the tracker check off (unless it is explicitly marked draft: true)
  if (!cfg.draft) for (const st of cfg.stages) if (/--lenient\b/.test(st.cmd)) throw new Error(`stage "${st.id}" uses --lenient: strict tracker enforcement cannot be switched off in a production pipeline`);
  const runDir = join('runs', cfg.project, runId), rec = {project: cfg.project, run_id: runId, started: new Date().toISOString(), stages: [], status: 'running'}; mkdirSync(join(root, runDir), {recursive: true});
  const sub = (c) => c.replaceAll('{project}', cfg.project).replaceAll('{run_dir}', runDir), save = () => writeFileSync(join(root, runDir, 'run.json'), JSON.stringify(rec, null, 1) + '\n');
  const sh = (cmd) => { const t = Date.now(), r = spawnSync('bash', ['-c', sub(cmd)], {cwd: root, encoding: 'utf8', maxBuffer: 64 << 20}); return {exit: r.status ?? 1, seconds: +((Date.now() - t) / 1000).toFixed(1), tail: ((r.stdout ?? '') + (r.stderr ?? '')).trim().split('\n').slice(-12).join('\n')}; };
  let started = !from;
  for (const st of cfg.stages) {
    if (!started) { if (st.id !== from) continue; started = true; } if (only && st.id !== only) continue;
    const missing = (st.needs ?? []).filter((f) => !existsSync(join(root, sub(f))));
    if (missing.length) { rec.stages.push({id: st.id, status: 'blocked', missing}); rec.status = 'blocked'; rec.blocker = `${st.id}: needs ${missing.join(', ')}${st.blocker ? ' (' + st.blocker + ')' : ''}`; log('BLOCKED ' + rec.blocker); save(); return rec; }
    const row = {id: st.id, attempts: [], status: 'failed'}; rec.stages.push(row); const max = 1 + (st.retry?.max ?? 0);
    for (let a = 1; a <= max; a++) {
      if (a > 1 && st.retry?.repair) { const rr = sh(st.retry.repair); row.attempts.push({attempt: a, repair: st.retry.repair, exit: rr.exit, tail: rr.tail}); log(`  ${st.id}: repair (exit ${rr.exit})`); }
      const r = sh(st.cmd); row.attempts.push({attempt: a, cmd: st.cmd, ...r}); log(`${r.exit === 0 ? 'PASS' : 'FAIL'} ${st.id} attempt ${a} (${r.seconds}s)`);
      if (r.exit === 0) { row.status = 'passed'; break; }
    }
    save(); if (row.status !== 'passed') { const last = row.attempts.filter((x) => x.cmd).at(-1); const rep = recordFailure({project: cfg.project, runId, stage: st.id, attempts: row.attempts.filter((x) => x.cmd).length, output: last?.tail ?? '', root}); row.repair = {class: rep.class, id: rep.id}; save(); rec.status = 'failed'; rec.blocker = `${st.id} failed after ${row.attempts.filter((x) => x.cmd).length} attempt(s)${st.blocker ? ': ' + st.blocker : ''}`; log('STOP ' + rec.blocker); save(); return rec; }
  }
  if (!from && !only) resolveOpen({project: cfg.project, runId, root});
  rec.status = 'passed'; rec.finished = new Date().toISOString(); save(); return rec;
}
if (process.argv[1].endsWith('run.mjs')) {
  const a = process.argv.slice(2), f = a.find((x) => x.endsWith('.json')); if (!f) { console.error('usage: run.mjs <pipelines/name.json> [--from stage] [--only stage] [--list]'); process.exit(2); }
  const cfg = JSON.parse(readFileSync(resolve(ROOT, f), 'utf8')), opt = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : null);
  if (a.includes('--list')) { cfg.stages.forEach((s, i) => console.log(`${i + 1}. ${s.id}${s.needs ? ' (needs ' + s.needs.join(', ') + ')' : ''}${s.retry ? ' [retry ' + s.retry.max + ']' : ''}: ${s.cmd}`)); process.exit(0); }
  const r = runPipeline(cfg, {from: opt('--from'), only: opt('--only')}); console.log('RUN', r.status, 'runs/' + r.project + '/' + r.run_id + '/run.json'); process.exit(r.status === 'passed' ? 0 : 1);
}
