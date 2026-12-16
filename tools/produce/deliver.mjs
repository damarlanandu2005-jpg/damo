#!/usr/bin/env node
// Delivery record: after a run passed qc, write deliveries/<id>/delivery.json (text, small): final video hash, plan/story hashes, every asset with its manifest hash and approval record,
// the tracker records used, the run and repair history, the open owner inputs, and the storage rule (no mp4 in git; Kaggle upload is a separate, explicit step).
//   node tools/produce/deliver.mjs <id> <run_dir>
import {readFileSync, writeFileSync, existsSync, mkdirSync, statSync} from 'node:fs'; import {createHash} from 'node:crypto'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
import {check} from './produce.mjs'; import {openEntries} from '../repair/classify.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
export function deliveryRecord(id, runDir, root = ROOT) {
  const r = check(id, root); if (r.errors.length) throw new Error('production check failed: ' + r.errors[0]);
  const p = r.info.production, fin = join(root, runDir, 'final.mp4'), E = []; if (!existsSync(fin)) throw new Error(`no final.mp4 in ${runDir}`);
  const run = JSON.parse(readFileSync(join(root, runDir, 'run.json'), 'utf8')), story = JSON.parse(readFileSync(join(root, p.story), 'utf8'));
  const assets = r.info.assets.map((a) => { const idx = JSON.parse(readFileSync(join(root, 'library/index.json'), 'utf8')).assets.find((x) => x.id === a.id && x.version === a.version); return {id: a.id, version: a.version, manifest_sha256: sha(join(root, idx.path, 'MANIFEST.sha256')), approval: a.approval, tracker_record: `checks/records/asset/${a.id}.json`}; });
  const test = /TEST CONTENT/i.test(story.header ?? '');
  return {schema: 1, id, channel: p.channel, engine: p.engine, run: run.run_id, run_record: `${runDir}/run.json`, run_status: run.status,
    final: {file: `${runDir}/final.mp4`, bytes: statSync(fin).size, sha256: sha(fin), in_git: false}, plan: {file: p.plan, sha256: sha(join(root, p.plan))}, story: {file: p.story, sha256: sha(join(root, p.story))},
    assets, repairs_open: openEntries(id, root).map((e) => e.id), owner_inputs_open: r.warnings.filter((w) => /owner inputs/.test(w)),
    voice: test ? 'synthetic stand-in, test content only, never for upload' : "owner's recording", upload_ready: !test && !openEntries(id, root).length && !r.warnings.some((w) => /owner inputs/.test(w)),
    storage: {git: 'this record, tracker rows, run records (text only)', large_files: 'final video and renders go to the private Kaggle dataset (workflow input), not git', kaggle_uploaded: false},
    note: 'upload_ready is only a record check; the final film still needs the owner\'s own look (separate from asset checks)'};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, runDir] = process.argv.slice(2); if (!id || !runDir) { console.error('usage: deliver.mjs <id> <run_dir>'); process.exit(2); }
  const d = deliveryRecord(id, runDir); mkdirSync(join(ROOT, 'deliveries'), {recursive: true}); writeFileSync(join(ROOT, 'deliveries', id + '.json'), JSON.stringify(d, null, 1) + '\n'); console.log(`delivery record written: deliveries/${id}.json (upload_ready=${d.upload_ready})`);
}
