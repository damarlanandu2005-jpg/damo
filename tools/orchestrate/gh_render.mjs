#!/usr/bin/env node
// Start the shared GitHub render for a project, wait for it, retry infrastructure failures once, download the result.
//   node tools/orchestrate/gh_render.mjs <project> <ref> <out_dir> [--limit N --parts N]      exit 0 only if the run is green and the silent mp4 is in <out_dir>
// A failure of the film's own checks (an assemble check that printed FAIL, e.g. flicker) is NOT retried: it is a real defect and is printed.
// A failed render part (runner crash, timeout) is retried once with "gh run rerun --failed".
import {execFileSync} from 'node:child_process'; import {mkdirSync, readdirSync} from 'node:fs';
const [project, ref, out, ...o] = process.argv.slice(2); if (!project || !ref || !out) { console.error('usage: gh_render.mjs <project> <ref> <out_dir> [--limit N] [--parts N]'); process.exit(2); }
const gh = (...a) => execFileSync('gh', a, {encoding: 'utf8', maxBuffer: 256 << 20}).trim(), sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
const arg = (k) => (o.includes(k) ? o[o.indexOf(k) + 1] : null), limit = arg('--limit'), parts = arg('--parts');
const before = new Date(Date.now() - 5000).toISOString(), fields = ['workflow', 'run', 'render-project', '--ref', ref, '-f', 'project=' + project]; if (limit) fields.push('-f', 'limit=' + limit); if (parts) fields.push('-f', 'parts=' + parts);
gh(...fields); let id = null;
for (let i = 0; i < 20 && !id; i++) { await sleep(5); const l = JSON.parse(gh('run', 'list', '-w', 'render-project', '-b', ref, '-L', '5', '--json', 'databaseId,createdAt')); id = l.find((r) => r.createdAt >= before)?.databaseId ?? null; }
if (!id) { console.error('could not find the started run'); process.exit(1); } console.log('run', id);
const wait = async () => { for (let i = 0; i < 240; i++) { const s = JSON.parse(gh('run', 'view', String(id), '--json', 'status,conclusion')); if (s.status === 'completed') return s.conclusion; await sleep(30); } return 'timed_out_waiting'; };
let c = await wait(); console.log('conclusion', c);
if (c !== 'success') {
  const jobs = JSON.parse(gh('run', 'view', String(id), '--json', 'jobs')).jobs, renderFailed = jobs.some((j) => j.name.startsWith('render') && j.conclusion === 'failure'), assembleFailed = jobs.some((j) => j.name === 'assemble' && j.conclusion === 'failure');
  if (assembleFailed && !renderFailed) { const log = gh('run', 'view', String(id), '--log'); console.log(log.split('\n').filter((l) => /\bFAIL\b|flagged|frame \d+ /.test(l)).slice(0, 12).map((l) => l.replace(/^.*Z /, '')).join('\n')); console.error('film check failed: a real defect, not retried'); process.exit(1); }
  if (renderFailed) { console.log('a render part failed: retrying failed jobs once'); gh('run', 'rerun', String(id), '--failed'); await sleep(20); c = await wait(); console.log('conclusion after retry', c); }
  if (c !== 'success') { console.error('render did not succeed'); process.exit(1); }
}
mkdirSync(out, {recursive: true}); gh('run', 'download', String(id), '-n', `result-${project}-${id}`, '-D', out); const f = readdirSync(out).filter((x) => x.endsWith('.mp4'));
if (!f.length) { console.error('no mp4 in the result'); process.exit(1); } console.log('result', out + '/' + f[0]);
