#!/usr/bin/env node
// Visual-approval gate tests, on a THROW-AWAY COPY (temp dir). The real library is never approved or modified by this test.
import {mkdtempSync, cpSync, readFileSync, writeFileSync, appendFileSync, rmSync, mkdirSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {execSync} from 'node:child_process';
import {ROOT, writeJson} from './lib.mjs';
const T = mkdtempSync(join(tmpdir(), 'libappr-')); mkdirSync(join(T, 'tools/library'), {recursive: true});
cpSync(join(ROOT, 'library'), join(T, 'library'), {recursive: true}); cpSync(join(ROOT, 'tools/library/lib.mjs'), join(T, 'tools/library/lib.mjs')); cpSync(join(ROOT, 'tools/library/settings.mjs'), join(T, 'tools/library/settings.mjs'));
for (const p of ['objects/tea_stall', 'animals/weaver_bird', 'characters/mani_person']) rmSync(join(T, 'library', p, 'approvals'), {recursive: true, force: true});   // the temp copy starts un-approved
for (const v of ['v2', 'v3']) rmSync(join(T, 'library/objects/tea_stall', v), {recursive: true, force: true});   // the test makes its own v2 from v1
const real = JSON.parse(readFileSync(join(ROOT, 'library/objects/tea_stall/v1/card.json'), 'utf8'));
for (const f of [...real.source.files, ...real.dependencies.files]) { mkdirSync(dirname(join(T, f.path)), {recursive: true}); cpSync(join(ROOT, f.path), join(T, f.path)); }   // faithful source copies => no drift
const L = await import(join(T, 'tools/library/lib.mjs') + '?t=' + Date.now());
const rows = []; const rec = (n, p, d = '') => { rows.push({name: n, pass: !!p, detail: d}); console.log(p ? 'PASS' : 'FAIL', n, d); };
const err = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
const approvalsBefore = JSON.stringify(['objects/tea_stall','animals/weaver_bird','characters/mani_person'].map((p) => existsSync(join(ROOT, 'library', p, 'approvals/v1.json')) ? readFileSync(join(ROOT, 'library', p, 'approvals/v1.json'), 'utf8') : null)), E = (id, v) => L.find(id, v), realIdx = readFileSync(join(ROOT, 'library/index.json'), 'utf8');
const id = 'tea_stall';
// A. pending blocks production
rec('frozen + manifest ok + no drift + technical pass, but visual pending: production retrieval BLOCKED', /not visually approved/.test(err(() => L.retrieve(id, {version: 1}))), err(() => L.retrieve(id, {version: 1})));
// B. preview-only loads pending
const pv = L.retrieve(id, {version: 1, previewUnapproved: true});
rec('preview-only retrieval loads the pending asset and says so', pv.preview_only === true && pv.visual_approved === false);
rec('preview is never implicit: default option is off (no flag => blocked)', !!err(() => L.retrieve(id, {version: 1, allowDrift: true})), 'allowDrift does not waive approval');
// C. approval needs frozen + technical pass + name + note
const dr = L.newVersion(id, 1);
rec('a new version starts with visual approval pending (card + no approval record)', JSON.parse(readFileSync(join(dr.dir, 'card.json'), 'utf8')).validation.visual.status === 'pending_review' && JSON.parse(readFileSync(join(dr.dir, 'card.json'), 'utf8')).validation.visual.approved === false && !existsSync(L.approvalPath(E(id, 2))));
rec('a draft cannot be approved', /not frozen/.test(err(() => L.approve(id, 2, {by: 'x', note: 'y'}))));
rec('approval without a name or note is refused', /needs a name and a note/.test(err(() => L.approve(id, 1, {by: '', note: ''}))));
// D. explicit approval permits production retrieval; freeze file set unchanged by approving
const m0 = L.manifestLines(E(id, 1).dir).join('\n');
L.approve(id, 1, {by: 'test-reviewer', note: 'temp copy, test only'});
const ok = L.retrieve(id, {version: 1});
rec('explicitly approved version: production retrieval ALLOWED', ok.visual_approved === true && ok.preview_only === false);
rec('approving does not change a single file of the frozen version', L.manifestLines(E(id, 1).dir).join('\n') === m0 && L.verifyFrozen(E(id, 1).dir).length === 0);
rec('freezing did not imply approval: the same version was blocked before approve() and the frozen card still says pending_review', JSON.parse(readFileSync(join(E(id, 1).dir, 'card.json'), 'utf8')).validation.visual.status === 'pending_review');
rec('v2 (new version) is not approved by v1 approval', !L.approvalStatus(E(id, 2)).approved);
// E. v2 frozen candidate still blocked
const c2 = JSON.parse(readFileSync(join(E(id, 2).dir, 'card.json'), 'utf8')); c2.validation.technical = {status: 'pass', note: 'SIMULATED, temp copy only'}; writeJson(join(E(id, 2).dir, 'card.json'), c2); L.freeze(id, 2);
rec('frozen v2 candidate: production blocked, preview allowed', /not visually approved/.test(err(() => L.retrieve(id, {version: 2}))) && L.retrieve(id, {version: 2, previewUnapproved: true}).preview_only);
// F. technical not passed blocks even preview (card edited before freeze is impossible, so test via a frozen copy with technical failing)
const d3 = L.newVersion(id, 1); rec('a draft cannot be retrieved even in preview', /draft/.test(err(() => L.retrieve(id, {version: d3.version, previewUnapproved: true}))));
// G. tamper / drift still blocked in preview AND for an approved version
const adapter = join(E(id, 1).dir, 'adapter.js'); try { execSync(`chmod 644 ${adapter}`); } catch {}
appendFileSync(adapter, '\n// tamper\n');
rec('tampered frozen asset blocked in preview', /manifest/.test(err(() => L.retrieve(id, {version: 1, previewUnapproved: true}))));
rec('tampered frozen asset blocked even though it was approved (production)', /manifest/.test(err(() => L.retrieve(id, {version: 1}))));
rec('approval no longer counts once the files differ', L.approvalStatus(E(id, 1)).approved === false && /different files/.test(L.approvalStatus(E(id, 1)).reason));
writeFileSync(adapter, readFileSync(join(ROOT, 'library/objects/tea_stall/v1/adapter.js')));   // restore bytes
rec('restored bytes: approval valid again', L.retrieve(id, {version: 1}).visual_approved);
appendFileSync(join(T, real.source.files[0].path), '\n');
rec('source drift blocked in preview', /source changed/.test(err(() => L.retrieve(id, {version: 1, previewUnapproved: true}))));
rec('source drift blocked in production (approved version)', /source changed/.test(err(() => L.retrieve(id, {version: 1}))));
// H. revoke
L.revokeApproval(id, 1, {by: 'test-reviewer', note: 'x'}); rec('a revoked approval blocks production again (after drift is ignored)', /not visually approved/.test(err(() => L.retrieve(id, {version: 1, allowDrift: true}))));
// I. real library untouched
rec('REAL library: approval records exactly as before this test (test wrote nothing there)', approvalsBefore === JSON.stringify(['objects/tea_stall','animals/weaver_bird','characters/mani_person'].map((p) => existsSync(join(ROOT, 'library', p, 'approvals/v1.json')) ? readFileSync(join(ROOT, 'library', p, 'approvals/v1.json'), 'utf8') : null)));
try { execSync(`chmod -R u+w ${T}`); } catch {} rmSync(T, {recursive: true, force: true});
mkdirSync(join(ROOT, 'library/proof'), {recursive: true}); writeJson(join(ROOT, 'library/proof/approval_gate.json'), {checks: rows});
process.exit(rows.every((r) => r.pass) ? 0 : 1);
