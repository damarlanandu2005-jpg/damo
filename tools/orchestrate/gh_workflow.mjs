#!/usr/bin/env node
// Run one of the repo's existing split-render workflows (w26-live: 20 film jobs + join; w26-render: 20 plate jobs + 20 animate jobs + join) and fetch the joined picture.
//   node tools/orchestrate/gh_workflow.mjs <workflow> <ref> <out_dir> --branch <output branch> --file <mp4 name on that branch>
//   e.g. gh_workflow.mjs w26-live pipeline {run_dir}/render --branch w26-live-output --file w26_live.mp4
// These workflows push the joined silent video to an output branch (force-pushed, one video at a time); this tool waits for the run (failed jobs are retried once), then reads the file from that branch into <out_dir>/silent.mp4.
// The workflows run src/ (the engine's own code) on the ref you give: push first. Never run for a full render without the owner's go (it uses 40+ GitHub jobs).
import {execFileSync} from 'node:child_process'; import {mkdirSync, writeFileSync} from 'node:fs'; import {join} from 'node:path';
const [wf, ref, out, ...o] = process.argv.slice(2), arg = (k) => (o.includes(k) ? o[o.indexOf(k) + 1] : null), branch = arg('--branch'), file = arg('--file');
if (!wf || !ref || !out || !branch || !file) { console.error('usage: gh_workflow.mjs <workflow> <ref> <out_dir> --branch <output branch> --file <name.mp4>'); process.exit(2); }
const gh = (...a) => execFileSync('gh', a, {encoding: 'utf8', maxBuffer: 512 << 20}).trim(), sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
const before = Date.now() - 5000; gh('workflow', 'run', wf, '--ref', ref); let id = null;
for (let i = 0; i < 24 && !id; i++) { await sleep(5); const l = JSON.parse(gh('run', 'list', '-w', wf, '-b', ref, '-L', '5', '--json', 'databaseId,createdAt')); id = l.find((r) => new Date(r.createdAt).getTime() >= before)?.databaseId ?? null; }
if (!id) { console.error('could not find the started run'); process.exit(1); } console.log('run', id);
const wait = async () => { for (let i = 0; i < 360; i++) { const s = JSON.parse(gh('run', 'view', String(id), '--json', 'status,conclusion')); if (s.status === 'completed') return s.conclusion; await sleep(30); } throw new Error('timed out waiting for the run'); };
let c = await wait(); console.log('conclusion', c);
if (c !== 'success') { console.log('a job failed: retrying failed jobs once'); gh('run', 'rerun', String(id), '--failed'); await sleep(20); c = await wait(); console.log('conclusion', c); if (c !== 'success') { console.error('render did not succeed'); process.exit(1); } }
mkdirSync(out, {recursive: true});
const raw = execFileSync('gh', ['api', `repos/{owner}/{repo}/contents/${file}?ref=${branch}`, '-H', 'Accept: application/vnd.github.raw'], {maxBuffer: 1 << 30}); writeFileSync(join(out, 'silent.mp4'), raw); console.log('result', join(out, 'silent.mp4'), raw.length, 'bytes');
