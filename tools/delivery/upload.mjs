#!/usr/bin/env node
// Kaggle upload stage. It never uploads on its own authority: it needs (1) an encrypted bundle that passes `bundle.mjs verify`, and (2) the owner's approval recorded in the production file:
//   "kaggle_upload": {"approved_by": "owner", "approved_on": "YYYY-MM-DD"}
// Steps when approved: push the encrypted bundle as a single-commit temporary branch delivery/<id>-<run> -> start .github/workflows/kaggle-upload.yml (secrets live only in GitHub) -> wait -> the workflow decrypts, uploads to the
// private dataset damo-films-<channel>, proves the download is identical and deletes the branch; this tool then checks the branch is gone.
//   node tools/delivery/upload.mjs <id> <run_dir> [--dry-run]       --dry-run prints every command and runs none (the only mode used in tests)
import {readFileSync, existsSync, mkdtempSync, readdirSync, copyFileSync} from 'node:fs'; import {join, resolve, dirname, basename} from 'node:path'; import {fileURLToPath} from 'node:url'; import {execFileSync} from 'node:child_process'; import {tmpdir} from 'node:os';
import {verify} from './bundle.mjs'; import {writeFileSync} from 'node:fs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export function plan(id, runDir, root = ROOT) {
  const E = [], pf = join(root, 'productions', id + '.json'); if (!existsSync(pf)) return {errors: [`no production ${id}`], steps: []};
  const p = JSON.parse(readFileSync(pf, 'utf8')), ap = p.kaggle_upload, bdir = join(root, runDir, 'kaggle_bundle'), run = basename(runDir);
  if (!ap || ap.approved_by !== 'owner' || !/^\d{4}-\d{2}-\d{2}$/.test(ap.approved_on ?? '')) E.push('OWNER APPROVAL missing: the owner has not approved this upload (productions/' + id + '.json needs kaggle_upload {approved_by: "owner", approved_on: "YYYY-MM-DD"})');
  if (!existsSync(join(bdir, 'manifest.json'))) E.push(`no encrypted bundle in ${runDir}/kaggle_bundle (run: node tools/delivery/bundle.mjs make ${id} ${runDir})`); else for (const e of verify(bdir)) E.push('bundle: ' + e);
  if (!['mani', 'stickman'].includes(p.channel)) E.push('production has no valid channel');
  const br = `delivery/${id}-${run}`.replace(/[^A-Za-z0-9/_.-]/g, '-');
  const steps = [`git init + commit ONLY the encrypted files of ${runDir}/kaggle_bundle (single commit, no history)`, `git push --force origin HEAD:refs/heads/${br}`,
    `gh workflow run kaggle-upload.yml --ref ${p.branch ?? 'pipeline'} -f transport_branch=${br} -f channel=${p.channel} -f run_id=${run} -f confirm=UPLOAD`, 'gh run watch <that run> --exit-status', `git ls-remote origin refs/heads/${br}   (must be empty: the workflow deletes the branch)`];
  return {errors: E, steps, branch: br, bundle: bdir, channel: p.channel, run};
}
// after the workflow verified the download: record it in the delivery record (text only, in git)
export function markUploaded(id, channel, run, root = ROOT) {
  const f = join(root, 'deliveries', id + '.json'); if (!existsSync(f)) throw new Error('no delivery record ' + f); const d = JSON.parse(readFileSync(f, 'utf8'));
  d.storage = {...d.storage, kaggle_uploaded: true, kaggle_dataset: `damo-films-${channel.replace(/_/g, '-')}`, kaggle_files_prefix: `${run}__`, kaggle_verified: 'download compared byte for byte by tools/render3d/kaggle_handoff.sh', kaggle_uploaded_on: new Date().toISOString().slice(0, 10)};
  writeFileSync(f, JSON.stringify(d, null, 1) + '\n'); return d;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, runDir, ...fl] = process.argv.slice(2); if (!id || !runDir) { console.error('usage: upload.mjs <id> <run_dir> [--dry-run]'); process.exit(2); }
  const P = plan(id, runDir); if (P.errors.length) { P.errors.forEach((e) => console.error('BLOCKED ' + e)); process.exit(1); }
  if (fl.includes('--dry-run')) { console.log('DRY RUN, nothing executed. Would do:'); P.steps.forEach((s, i) => console.log(` ${i + 1}. ${s}`)); process.exit(0); }
  const sh = (c, a, o = {}) => execFileSync(c, a, {stdio: 'inherit', ...o}), d = mkdtempSync(join(tmpdir(), 'deliv-')), url = execFileSync('git', ['-C', ROOT, 'remote', 'get-url', 'origin'], {encoding: 'utf8'}).trim();
  for (const f of readdirSync(P.bundle)) copyFileSync(join(P.bundle, f), join(d, f));
  sh('git', ['init', '-q', '-b', 'tmp'], {cwd: d}); sh('git', ['add', '-A'], {cwd: d}); sh('git', ['-c', 'user.name=damo-delivery', '-c', 'user.email=noreply@anthropic.com', 'commit', '-q', '-m', `encrypted delivery bundle ${id} ${P.run}`], {cwd: d});
  sh('git', ['push', '--force', url, `HEAD:refs/heads/${P.branch}`], {cwd: d});
  const p = JSON.parse(readFileSync(join(ROOT, 'productions', id + '.json'), 'utf8')); sh('gh', ['workflow', 'run', 'kaggle-upload.yml', '--ref', p.branch ?? 'pipeline', '-f', `transport_branch=${P.branch}`, '-f', `channel=${P.channel}`, '-f', `run_id=${P.run}`, '-f', 'confirm=UPLOAD']);
  const t0 = Date.now(); let rid = ''; while (!rid && Date.now() - t0 < 90000) { await new Promise((r) => setTimeout(r, 5000)); rid = String(JSON.parse(execFileSync('gh', ['run', 'list', '--workflow', 'kaggle-upload.yml', '--limit', '1', '--json', 'databaseId,createdAt'], {encoding: 'utf8'})).find((r) => Date.parse(r.createdAt) >= t0 - 15000)?.databaseId ?? ''); }
  if (!rid) { console.error('could not find the dispatched run; check: gh run list --workflow kaggle-upload.yml'); process.exit(1); }
  sh('gh', ['run', 'watch', rid, '--exit-status']);
  const left = execFileSync('git', ['ls-remote', url, `refs/heads/${P.branch}`], {encoding: 'utf8'}).trim(); if (left) { console.error('the transport branch is still on the remote: delete it with git push origin --delete ' + P.branch); process.exit(1); }
  markUploaded(id, P.channel, P.run); console.log('uploaded, verified and recorded in deliveries/' + id + '.json');
}
