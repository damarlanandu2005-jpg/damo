#!/usr/bin/env node
// node cli.mjs register <id> | validate <id> <ver> | freeze <id> <ver> | new-version <id> <from> | index | verify | repair <id> <ver> "text"
import {writeFileSync, readFileSync, mkdirSync, existsSync} from 'node:fs';
import {join, relative} from 'node:path';
import {build} from 'esbuild';
import {ASSETS} from './assets.mjs';
import {approve, revokeApproval, approvalStatus, ROOT, find, dirOf, isFrozen, verifyFrozen, freeze, newVersion, writeIndex, allVersions, readJson, writeJson, sha256, git} from './lib.mjs';
const [cmd, id, ver, text] = process.argv.slice(2);
const pkg = readJson(join(ROOT, 'tools/library/package-lock.json')).packages;
if (cmd === 'register') {
  const A = ASSETS[id]; if (!A) throw new Error('unknown asset ' + id);
  const dir = dirOf(A.category, id, 1); if (!existsSync(join(dir, 'adapter.js'))) throw new Error('write the adapter first: ' + dir);
  if (existsSync(join(dir, 'card.json'))) throw new Error('card.json exists; registration does not overwrite');
  const r = await build({entryPoints: [join(dir, 'adapter.js')], bundle: true, write: false, metafile: true, format: 'iife', loader: {'.woff2': 'dataurl'}, alias: {three: join(ROOT, 'tools/library/node_modules/three')}, logLevel: 'error'});
  const inputs = Object.keys(r.metafile.inputs).filter((p) => !p.includes('node_modules') && !p.includes('library/')).sort();
  const srcPaths = A.sources.map((s) => s.path), head = git('rev-parse HEAD');
  const file = (p) => ({path: p, sha256: sha256(join(ROOT, p)), last_commit: git(`log -1 --format=%h -- ${p}`)});
  const card = {
    schema: 1, id, category: A.category, name: A.name, version: 1, parent: null, adapter: 'adapter.js',
    registered: {mode: 'by_reference', date: new Date().toISOString().slice(0, 10), repo_commit: head, branch: git('rev-parse --abbrev-ref HEAD')},
    source: {files: A.sources.map((s) => ({...file(s.path), export: s.export}))},
    dependencies: {files: inputs.filter((p) => !srcPaths.includes(p)).map(file), npm: {three: pkg['node_modules/three'].version}},
    meta: A.meta, movements: A.movements, rules: A.rules,
    validation: {technical: {status: 'not_run'}, visual: {status: 'pending_review', approved: false, notes: []}},
    evidence: {}, issues: [], repair_history: [], used_in: A.used_in, tags: A.tags,
  };
  writeJson(join(dir, 'card.json'), card); console.log('registered', id, 'v1: sources', card.source.files.length, 'dependencies', card.dependencies.files.length, 'commit', head.slice(0, 7));
} else if (cmd === 'freeze') { const e = freeze(id, +ver); console.log('frozen', id, 'v' + ver, '(files read-only, MANIFEST.sha256 written)'); writeIndex();
} else if (cmd === 'new-version') { const n = newVersion(id, +ver); console.log('created draft', relative(ROOT, n.dir), 'from v' + ver);
} else if (cmd === 'approve' || cmd === 'revoke') {   // node cli.mjs approve|revoke <id> <ver> "<note>" "<name>"
  const [, , , , , note, name, extra] = process.argv, usage = `usage: node cli.mjs ${cmd} <id> <ver> "<note>" "<name>"`;
  if (!id || !ver || !note || !name) { console.error(`${cmd}: missing argument(s). ${usage}`); process.exit(2); }
  if (extra !== undefined) { console.error(`${cmd}: too many arguments (quote the note and the name). ${usage}`); process.exit(2); }
  if (!/^\d+$/.test(ver)) { console.error(`${cmd}: version must be a number, got "${ver}". ${usage}`); process.exit(2); }
  try { console.log(cmd === 'approve' ? 'approval recorded:' : 'revocation recorded:', (cmd === 'approve' ? approve : revokeApproval)(id, +ver, {by: name, note})); } catch (e) { console.error(`${cmd}: ${e.message}`); process.exit(1); }
} else if (cmd === 'rehash') {   // DRAFTS ONLY: after you edit a source file you are still building, refresh the hashes the card holds for it
  const e = find(id, +ver); if (isFrozen(e.dir)) throw new Error('frozen versions are never rehashed; make a new version'); const p = join(e.dir, 'card.json'), c = readJson(p);
  for (const f of [...c.source.files, ...c.dependencies.files]) { f.sha256 = sha256(join(ROOT, f.path)); f.last_commit = git(`log -1 --format=%h -- ${f.path}`) || 'uncommitted'; } writeJson(p, c); console.log('rehashed draft', id, 'v' + ver);
} else if (cmd === 'index') { console.table(writeIndex());
} else if (cmd === 'verify') { let bad = 0; for (const e of allVersions()) { if (!isFrozen(e.dir)) { console.log(`${e.id} v${e.version}: draft`); continue; } const d = verifyFrozen(e.dir); console.log(`${e.id} v${e.version}: ${d.length ? 'CHANGED ' + d.join('; ') : 'identical to its manifest'}`); bad += d.length; } process.exit(bad ? 1 : 0);
} else if (cmd === 'repair') { const e = find(id, +ver); if (isFrozen(e.dir)) throw new Error('frozen: add a new version instead'); const p = join(e.dir, 'card.json'), c = readJson(p); c.repair_history.push({date: new Date().toISOString().slice(0, 10), version: +ver, entry: text}); writeJson(p, c);
} else if (cmd === 'note') { const e = find(id, +ver); if (isFrozen(e.dir)) throw new Error('frozen'); const p = join(e.dir, 'card.json'), c = readJson(p); c.validation.visual.notes.push({date: new Date().toISOString().slice(0, 10), by: 'claude (observation only, not an approval)', note: text}); writeJson(p, c);
} else { console.error('usage: see header'); process.exit(2); }
