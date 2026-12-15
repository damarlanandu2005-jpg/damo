#!/usr/bin/env node
// Automatic visual approval for a library asset version. No person is needed when ALL of these hold; anything missing or unclear BLOCKS (fails safe).
//   node tools/quality/auto_approve.mjs <id> <version> [--commit]       default is a dry run that prints the decision
// Conditions: (1) frozen, manifest identical, no source drift, technical validation passed (retrieve() with only the approval waived);
// (2) the check tracker gate passes for this exact manifest hash: rounds 1,2,3 passed in order, every pass reviewed by someone other than the builder, evidence files unchanged;
// (3) the asset card lists no open HIGH or CRITICAL issue; (4) the reviewer ids on record are not the builder id and not this tool.
// The approval record is the library's own (bound to the manifest hash; a changed asset stops counting), written with by = "auto-gate:<ruleset>" and a note that names the reviewers and the tracker record.
// Limit to know: a reviewer that is another Claude instance can miss motion problems (CLAUDE.md says the same of Gemini). So the owner can always revoke: node tools/library/cli.mjs revoke <id> <ver> "<why>" "<name>".
import {readFileSync, existsSync} from 'node:fs'; import {createHash} from 'node:crypto'; import {join} from 'node:path';
import {retrieve, approve, approvalStatus, find, ROOT} from '../library/lib.mjs';
import {load, state, assetSubject, recPath, RULESET} from '../checks/tracker.mjs';
export function decide({retrievable, retrieveError, alreadyApproved, tracker, subjectNow, openIssues}) {
  const why = [];
  if (alreadyApproved) return {decision: 'skip', reasons: ['already approved for this exact manifest']};
  if (!retrievable) why.push('asset not retrievable: ' + retrieveError);
  if (!tracker) why.push('no check-tracker record'); else { const s = state(tracker, subjectNow); if (!s.ok) why.push(...s.reasons.map((r) => 'tracker: ' + r));
    for (const n of [1, 2, 3]) for (const x of tracker.rounds[n]) if (x.result === 'pass' && /auto-gate/.test(x.reviewer)) why.push(`round ${n}: reviewer id "${x.reviewer}" is this tool, not an independent reviewer`); }
  if (openIssues.length) why.push('open HIGH/CRITICAL issues on the card: ' + openIssues.join('; '));
  return why.length ? {decision: 'blocked', reasons: why} : {decision: 'approve', reasons: []};
}
if (process.argv[1].endsWith('auto_approve.mjs')) {
  const [id, ver, ...o] = process.argv.slice(2); if (!id || !/^\d+$/.test(ver ?? '')) { console.error('usage: auto_approve.mjs <id> <version> [--commit]'); process.exit(2); }
  let retrievable = true, retrieveError = '', alreadyApproved = false, card = null;
  try { const r = retrieve(id, {version: +ver, previewUnapproved: true}); card = r.card; alreadyApproved = r.visual_approved; } catch (e) { retrievable = false; retrieveError = e.message; }
  let tracker = null, subjectNow = null; try { tracker = existsSync(recPath('asset', id)) ? load('asset', id) : null; subjectNow = assetSubject(id); } catch (e) { retrieveError ||= e.message; }
  const openIssues = (card?.issues ?? []).filter((i) => i.status !== 'closed' && /^(HIGH|CRITICAL)/i.test(i.severity ?? i.text ?? '')).map((i) => i.text ?? JSON.stringify(i));
  const d = decide({retrievable, retrieveError, alreadyApproved, tracker, subjectNow, openIssues}); console.log(JSON.stringify({id, version: +ver, ...d}, null, 1));
  if (d.decision === 'approve' && o.includes('--commit')) {
    const reviewers = [...new Set([1, 2, 3].flatMap((n) => tracker.rounds[n].filter((x) => x.result === 'pass').map((x) => x.reviewer)))], rec = createHash('sha256').update(readFileSync(recPath('asset', id))).digest('hex').slice(0, 16);
    console.log('approval written:', approve(id, +ver, {by: 'auto-gate:' + RULESET, note: `all 3 rounds passed for ${subjectNow}; reviewers: ${reviewers.join(', ')}; tracker record sha ${rec}`}));
  } else if (d.decision === 'approve') console.log('dry run: nothing written (add --commit)');
  process.exit(d.decision === 'blocked' ? 1 : 0);
}
