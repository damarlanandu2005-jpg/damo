// Which asset versions need an AI review? Deterministic: an approved version whose frozen manifest and source files are unchanged is REUSED (no new review).
// Usage: node tools/efficiency/review_needed.mjs [--json]   (exit 0 always; lists REVIEW / REUSE / NOT_FROZEN)
import {allVersions, approvalStatus, isOwnerVisual, isFrozen, verifyFrozen, sourceDrift, readJson} from '../library/lib.mjs'; import {join} from 'node:path'; import {existsSync} from 'node:fs'; import {load, state, assetSubject, recPath} from '../checks/tracker.mjs'; import {assetLookStale} from '../look/look.mjs';
export function classify(e) {
  if (!isFrozen(e.dir)) return {state: 'NOT_FROZEN', why: 'validate and freeze first (deterministic), review comes after'};
  const diff = verifyFrozen(e.dir); if (diff.length) return {state: 'REVIEW', why: 'frozen files differ: ' + diff.length};
  const card = readJson(join(e.dir, 'card.json')), drift = sourceDrift(card); if (drift.length) return {state: 'REVIEW', why: 'source drift: ' + drift.length + ' file(s)'};
  const stale = assetLookStale(card); if (stale.length) return {state: 'REVIEW', why: stale.join('; ') + ' (re-validate, then review the look again)'};   // only assets whose card declares card.look.uses are bound to a look section
  const a = approvalStatus(e); if (!a.approved) return {state: 'REVIEW', why: a.reason};
  if (isOwnerVisual(a.record)) return {state: 'REUSE', why: 'approved by the owner by looking (owner_visual) for this manifest hash; no AI rounds needed'};   // Hyderabad method
  // the three-round evidence must exist and be fresh for exactly these files: an approval alone is not enough
  if (!existsSync(recPath('asset', e.id))) return {state: 'REVIEW', why: 'no three-round check record (checks/records)'};
  let s; try { s = state(load('asset', e.id), assetSubject(e.id, undefined, e.version)); } catch (x) { return {state: 'REVIEW', why: 'check record unreadable: ' + x.message.slice(0, 80)}; }
  if (!s.ok) return {state: 'REVIEW', why: 'three-round record not complete and fresh: ' + s.reasons.join('; ').slice(0, 160)};
  return {state: 'REUSE', why: 'approved for this manifest hash, 3-round record complete and fresh'};
}
if (process.argv[1].endsWith('review_needed.mjs')) {
  const rows = allVersions().map((e) => ({id: e.id, version: e.version, ...classify(e)})), n = (s) => rows.filter((r) => r.state === s).length;
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 1)); else { for (const r of rows.filter((r) => r.state !== 'REUSE')) console.log(r.state, r.id, 'v' + r.version, '-', r.why); console.log(`REUSE ${n('REUSE')}  REVIEW ${n('REVIEW')}  NOT_FROZEN ${n('NOT_FROZEN')}  (reuse = no AI tokens spent)`); }
}
