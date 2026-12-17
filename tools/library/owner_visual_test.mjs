// Owner-visual approval (Hyderabad method): the owner looked at the sheets; hash-bound; needs no AI rounds. Temp copies only, the real library is never written.
import {cpSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join} from 'node:path'; import {execSync} from 'node:child_process';
import {LIB, approve, isOwnerVisual} from './lib.mjs'; import {classify} from '../efficiency/review_needed.mjs';
let bad = 0; const t = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad = 1; }, throws = (f) => { try { f(); return false; } catch { return true; } };
const mk = (patch) => { const d = mkdtempSync(join(tmpdir(), 'ov-')); cpSync(join(LIB, 'animals/cow_painted'), join(d, 'cow_painted'), {recursive: true}); execSync(`chmod -R u+w ${d}`);
  const ap = join(d, 'cow_painted/approvals/v1.json'), a = JSON.parse(readFileSync(ap, 'utf8')); Object.assign(a, patch); writeFileSync(ap, JSON.stringify(a)); return {id: 'zz_no_record', version: 1, dir: join(d, 'cow_painted/v1')}; };   // zz_no_record: no 3-round record exists
t('owner_visual approval by a person is REUSE without 3-round records', classify(mk({basis: 'owner_visual', approved_by: 'Owner Name'})).state === 'REUSE');
t('an approval without the owner_visual basis still needs the 3-round record', classify(mk({approved_by: 'Owner Name'})).state === 'REVIEW');
t('an agent name cannot carry owner_visual', classify(mk({basis: 'owner_visual', approved_by: 'auto-gate:checks-1'})).state === 'REVIEW');
t('a changed file or other hash voids the owner approval', classify(mk({basis: 'owner_visual', approved_by: 'Owner Name', manifest_sha256: 'x'.repeat(64)})).state === 'REVIEW');
t('a revoked approval does not count', classify(mk({basis: 'owner_visual', approved_by: 'Owner Name', status: 'revoked'})).state === 'REVIEW');
t('isOwnerVisual needs basis and a person', isOwnerVisual({basis: 'owner_visual', approved_by: 'Owner'}) && !isOwnerVisual({approved_by: 'Owner'}) && !isOwnerVisual({basis: 'owner_visual', approved_by: 'claude'}) && !isOwnerVisual(null));
t('approve() refuses an agent as owner_visual approver', throws(() => approve('cow_painted', 1, {by: 'claude', note: 'x', basis: 'owner_visual'})));
t('approve() refuses an unknown basis', throws(() => approve('cow_painted', 1, {by: 'Owner', note: 'x', basis: 'whatever'})));
process.exit(bad);
