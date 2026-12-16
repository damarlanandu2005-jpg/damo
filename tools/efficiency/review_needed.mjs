// Which asset versions need an AI review? Deterministic: an approved version whose frozen manifest and source files are unchanged is REUSED (no new review).
// Usage: node tools/efficiency/review_needed.mjs [--json]   (exit 0 always; lists REVIEW / REUSE / NOT_FROZEN)
import {allVersions, approvalStatus, isFrozen, verifyFrozen, sourceDrift, readJson} from '../library/lib.mjs'; import {join} from 'node:path'; import {existsSync} from 'node:fs';
export function classify(e) {
  if (!isFrozen(e.dir)) return {state: 'NOT_FROZEN', why: 'validate and freeze first (deterministic), review comes after'};
  const diff = verifyFrozen(e.dir); if (diff.length) return {state: 'REVIEW', why: 'frozen files differ: ' + diff.length};
  const card = readJson(join(e.dir, 'card.json')), drift = sourceDrift(card); if (drift.length) return {state: 'REVIEW', why: 'source drift: ' + drift.length + ' file(s)'};
  const a = approvalStatus(e); return a.approved ? {state: 'REUSE', why: 'approved for this manifest hash'} : {state: 'REVIEW', why: a.reason};
}
if (process.argv[1].endsWith('review_needed.mjs')) {
  const rows = allVersions().map((e) => ({id: e.id, version: e.version, ...classify(e)})), n = (s) => rows.filter((r) => r.state === s).length;
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 1)); else { for (const r of rows.filter((r) => r.state !== 'REUSE')) console.log(r.state, r.id, 'v' + r.version, '-', r.why); console.log(`REUSE ${n('REUSE')}  REVIEW ${n('REVIEW')}  NOT_FROZEN ${n('NOT_FROZEN')}  (reuse = no AI tokens spent)`); }
}
