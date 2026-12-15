#!/usr/bin/env node
// Version safety tests, run on a THROW-AWAY COPY of the library (os temp dir). Nothing in the real library/ is touched.
import {mkdtempSync, cpSync, writeFileSync, readFileSync, appendFileSync, rmSync, mkdirSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {execSync} from 'node:child_process';
import {ROOT, writeJson as realWriteJson} from './lib.mjs';
const T = mkdtempSync(join(tmpdir(), 'libtest-')); mkdirSync(join(T, 'tools/library'), {recursive: true});
cpSync(join(ROOT, 'library'), join(T, 'library'), {recursive: true}); cpSync(join(ROOT, 'tools/library/lib.mjs'), join(T, 'tools/library/lib.mjs'));
execSync('git init -q', {cwd: T});   // lib.mjs asks git only for sources; none are used here
// make the temp copy's sources exist so drift checks have something to compare: copy the files the cards point at
const L = await import(join(T, 'tools/library/lib.mjs') + '?t=' + Date.now());
const rows = []; const rec = (n, p, d = '') => { rows.push({name: n, pass: !!p, detail: d}); console.log(p ? 'PASS' : 'FAIL', n, d); };
const throws = (f) => { try { f(); return null; } catch (e) { return e.message; } };
const v1 = join(T, 'library/objects/tea_stall/v1'), snap = () => L.manifestLines(v1).join('\n');
const before = snap(), realBefore = readFileSync(join(ROOT, 'library/objects/tea_stall/v1/MANIFEST.sha256'), 'utf8');
rec('v1 verifies against its manifest', L.verifyFrozen(v1).length === 0);
// 1. creating v2
const n = L.newVersion('tea_stall', 1), v2 = n.dir;
rec('new-version creates v2 as a draft next to v1', n.version === 2 && existsSync(join(v2, 'card.json')) && !L.isFrozen(v2), v2.replace(T, '<tmp>'));
rec('v1 untouched after creating v2', snap() === before && L.verifyFrozen(v1).length === 0);
// 2. editing v2 (adapter + card)
appendFileSync(join(v2, 'adapter.js'), '\n// v2 change for test\n'); const c2 = JSON.parse(readFileSync(join(v2, 'card.json'), 'utf8')); c2.meta.note = 'v2 only'; realWriteJson(join(v2, 'card.json'), c2);
rec('editing v2 leaves v1 identical', snap() === before && L.verifyFrozen(v1).length === 0);
// 3. v2 cannot be frozen without a technical pass
const e1 = throws(() => L.freeze('tea_stall', 2)); rec('freezing v2 without technical pass is refused', /technical validation has not passed/.test(e1 || ''), e1);
// (test-only) simulate a pass in the temp copy, then freeze
c2.validation.technical = {status: 'pass', note: 'SIMULATED for this immutability test only, in a temp copy'}; realWriteJson(join(v2, 'card.json'), c2);
L.freeze('tea_stall', 2); rec('v2 frozen with its own manifest, v1 manifest unchanged', L.verifyFrozen(v2).length === 0 && snap() === before);
// 4. retrieval with versions
const r1 = L.retrieve('tea_stall', {version: 1, allowDrift: true, previewUnapproved: true}), r2 = L.retrieve('tea_stall', {version: 2, allowDrift: true, previewUnapproved: true});
rec('retrieve v1 and v2 give different adapters', r1.version === 1 && r2.version === 2 && readFileSync(r1.adapter, 'utf8') !== readFileSync(r2.adapter, 'utf8'));
// 5. tamper detection
const isRoot = process.getuid?.() === 0;
const w = throws(() => appendFileSync(join(v1, 'adapter.js'), '// x'));
rec('writing into frozen v1 is refused by file permissions' + (isRoot ? ' (running as root: permissions do not apply, manifest check below is the guard)' : ''), isRoot ? true : !!w, w || 'allowed (root)');
try { execSync(`chmod 644 ${join(v1, 'adapter.js')}`); } catch {} appendFileSync(join(v1, 'adapter.js'), '\n// tamper\n');
const bad = L.verifyFrozen(v1); rec('tampered v1 is detected by the manifest', bad.length > 0, bad.join('; '));
const e2 = throws(() => L.retrieve('tea_stall', {version: 1, allowDrift: true, previewUnapproved: true})); rec('tampered v1 is refused at retrieval', /no longer matches its manifest/.test(e2 || ''), e2);
rec('v2 still retrievable while v1 is tampered', !!L.retrieve('tea_stall', {version: 2, allowDrift: true, previewUnapproved: true}).adapter);
writeFileSync(join(v1, 'extra.txt'), 'x'); rec('a file added into v1 is detected', L.verifyFrozen(v1).some((x) => x.startsWith('added')), L.verifyFrozen(v1).join('; '));
// 6. draft refused
const e3 = throws(() => L.retrieve('tea_stall', {version: 3})); rec('missing version refused', !!e3, e3);
const d = L.newVersion('tea_stall', 2); rec('a draft (v3) is not retrievable', /draft/.test(throws(() => L.retrieve('tea_stall', {version: d.version})) || ''));
// 7. source drift (card points at files in the temp tree, which do not exist => drift reported)
const card = JSON.parse(readFileSync(join(T, 'library/objects/tea_stall/v2/card.json'), 'utf8')); const drift = L.sourceDrift(card);
rec('source drift is reported when registered source files differ or are missing', drift.length > 0, drift.slice(0, 2).join('; '));
// 7b. drift on a faithful copy of the sources: unchanged => none; one byte appended => reported
{ const cd = JSON.parse(readFileSync(join(ROOT, 'library/objects/tea_stall/v1/card.json'), 'utf8'));
  for (const f of [...cd.source.files, ...cd.dependencies.files]) { mkdirSync(dirname(join(T, f.path)), {recursive: true}); cpSync(join(ROOT, f.path), join(T, f.path)); }
  rec('no drift when source copies equal the registered hashes', L.sourceDrift(cd).length === 0);
  appendFileSync(join(T, cd.source.files[0].path), '\n'); const dd = L.sourceDrift(cd); rec('one changed source byte is reported as drift', dd.length === 1 && /changed/.test(dd[0]), dd.join('; ')); }
// real library check: v1 in the repo is unchanged by all of the above
rec('REAL library v1 manifest unchanged and verified', readFileSync(join(ROOT, 'library/objects/tea_stall/v1/MANIFEST.sha256'), 'utf8') === realBefore && L.verifyFrozen(join(ROOT, 'library/objects/tea_stall/v1')).length === 0);
rec('REAL library has no v2', !existsSync(join(ROOT, 'library/objects/tea_stall/v2')));
chmodAll(T); rmSync(T, {recursive: true, force: true});
function chmodAll(p) { try { execSync(`chmod -R u+w ${p}`); } catch {} }
mkdirSync(join(ROOT, 'library/proof'), {recursive: true}); realWriteJson(join(ROOT, 'library/proof/immutability.json'), {checks: rows});
process.exit(rows.every((r) => r.pass) ? 0 : 1);
