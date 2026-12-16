#!/usr/bin/env node
// CLI-level tests for approve/revoke, run through the real cli.mjs as a child process, on a THROW-AWAY COPY of the repo parts it needs.
import {mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync, mkdirSync, existsSync, symlinkSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync, execSync} from 'node:child_process';
import {ROOT, writeJson} from './lib.mjs';
const T = mkdtempSync(join(tmpdir(), 'libcli-')), TL = join(T, 'tools/library'); mkdirSync(TL, {recursive: true});
cpSync(join(ROOT, 'library'), join(T, 'library'), {recursive: true});
for (const f of ['cli.mjs', 'lib.mjs', 'settings.mjs', 'assets.mjs', 'package-lock.json', 'package.json']) cpSync(join(ROOT, 'tools/library', f), join(TL, f));
symlinkSync(join(ROOT, 'tools/library/node_modules'), join(TL, 'node_modules'));
mkdirSync(join(T, 'assets3d/painted'), {recursive: true}); cpSync(join(ROOT, 'assets3d/painted/room_layouts.js'), join(T, 'assets3d/painted/room_layouts.js'));   // assets.mjs imports the room layouts
for (const p of ['objects/tea_stall', 'animals/weaver_bird', 'characters/mani_person']) rmSync(join(T, 'library', p, 'approvals'), {recursive: true, force: true});
for (const v of ['v2', 'v3']) rmSync(join(T, 'library/objects/tea_stall', v), {recursive: true, force: true});   // the test makes its own v2 from v1   // the temp copy starts un-approved
execSync('git init -q', {cwd: T});
const card = JSON.parse(readFileSync(join(ROOT, 'library/objects/tea_stall/v1/card.json'), 'utf8'));
for (const f of [...card.source.files, ...card.dependencies.files]) { mkdirSync(dirname(join(T, f.path)), {recursive: true}); cpSync(join(ROOT, f.path), join(T, f.path)); }
const cli = (...a) => { const r = spawnSync('node', [join(TL, 'cli.mjs'), ...a], {cwd: TL, encoding: 'utf8'}); return {code: r.status, out: r.stdout, err: r.stderr}; };
const rows = []; const rec = (n, p, d = '') => { rows.push({name: n, pass: !!p, detail: String(d).slice(0, 160)}); console.log(p ? 'PASS' : 'FAIL', n, String(d).slice(0, 160)); };
const snapReal = () => JSON.stringify(['objects/tea_stall', 'animals/weaver_bird', 'characters/mani_person'].map((p) => { const f = join(ROOT, 'library', p, 'approvals/v1.json'); return existsSync(f) ? readFileSync(f, 'utf8') : null; })), realBefore = snapReal();
const rj = (p) => JSON.parse(readFileSync(p, 'utf8')), ap = join(T, 'library/objects/tea_stall/approvals/v1.json');
const NOTE = 'Looked at all 3 lights; "awning" is fine, ok?', NAME = 'Anandu D.';   // spaces, quotes and punctuation on purpose
// missing / wrong arguments
for (const [label, args] of [['no id/ver/note/name', ['approve']], ['no note and name', ['approve', 'tea_stall', '1']], ['no name', ['approve', 'tea_stall', '1', 'a note']], ['too many args', ['approve', 'tea_stall', '1', 'note', 'name', 'extra']], ['non-numeric version', ['approve', 'tea_stall', 'x', 'n', 'm']], ['revoke no name', ['revoke', 'tea_stall', '1', 'a note']]]) {
  const r = cli(...args); rec(`rejected clearly: ${label}`, r.code !== 0 && /missing argument|too many|version must be|usage:/.test(r.err) && !existsSync(ap), `exit ${r.code}: ${r.err.trim().split('\n')[0]}`);
}
const rr = cli('revoke', 'tea_stall', '1', 'n', 'm'); rec('revoke with no approval on record is rejected', rr.code === 1 && /no approval record/.test(rr.err), rr.err.trim());
const ra = cli('approve', 'tea_stall', '99', 'n', 'm'); rec('approve of an unknown version fails with the library message', ra.code === 1 && /no version 99|unknown/.test(ra.err), ra.err.trim());
// approve: exact fields
const r1 = cli('approve', 'tea_stall', '1', NOTE, NAME); const a = existsSync(ap) ? rj(ap) : {};
rec('approve exits 0', r1.code === 0, r1.err || r1.out.trim());
rec('approved_by is exactly the name given', a.approved_by === NAME, a.approved_by);
rec('note is exactly the note given', a.note === NOTE, a.note);
rec('record has status approved, id, version and the manifest hash', a.status === 'approved' && a.id === 'tea_stall' && a.version === 1 && /^[0-9a-f]{64}$/.test(a.manifest_sha256 || ''));
const mani = readFileSync(join(T, 'library/objects/tea_stall/v1/MANIFEST.sha256'), 'utf8');
rec('frozen files still verify against their manifests after approving', cli('verify').out.includes('tea_stall v1: identical to its manifest'));
// revoke: exact fields
const r2 = cli('revoke', 'tea_stall', '1', 'Awning too deep, redo', 'Second Reviewer'); const v = rj(ap);
rec('revoke exits 0', r2.code === 0, r2.err);
rec('revoked_by is exactly the name given', v.revoked_by === 'Second Reviewer', v.revoked_by);
rec('revocation note is exactly the note given', v.note === 'Awning too deep, redo', v.note);
rec('status is revoked and the old approver field is gone', v.status === 'revoked' && v.approved_by === undefined);
// protections still intact through the CLI path
cli('approve', 'tea_stall', '1', 'again', 'Name');
const adapter = join(T, 'library/objects/tea_stall/v1/adapter.js'); execSync(`chmod 644 ${adapter}`); writeFileSync(adapter, readFileSync(adapter, 'utf8') + '\n//x\n');
const vv = cli('verify'); rec('tampering after approval is still detected by verify', /changed or missing: adapter.js/.test(vv.out + vv.err), (vv.out + vv.err).trim().split('\n')[0]);
rec('index shows the tampered approved asset as pending_review, not approved', (() => { cli('index'); return rj(join(T, 'library/index.json')).assets.find((x) => x.id === 'tea_stall').visual === 'pending_review'; })());
const d = cli('new-version', 'tea_stall', '1'); cli('approve', 'tea_stall', '2', 'n', 'm');
rec('a draft v2 cannot be approved through the CLI', /not frozen/.test(cli('approve', 'tea_stall', '2', 'n', 'm').err));
// real library untouched
rec('REAL library: approval records exactly as before this test', snapReal() === realBefore);
try { execSync(`chmod -R u+w ${T}`); } catch {} rmSync(T, {recursive: true, force: true});
writeJson(join(ROOT, 'library/proof/cli_approval.json'), {checks: rows});
process.exit(rows.every((r) => r.pass) ? 0 : 1);
