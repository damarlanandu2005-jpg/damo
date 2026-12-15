// node tools/quality/auto_approve_test.mjs : the decision rules, on synthetic inputs (nothing is written anywhere)
import {mkdtempSync, writeFileSync, rmSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join} from 'node:path';
import {decide} from './auto_approve.mjs'; import {ROOT} from '../checks/tracker.mjs';
let bad = 0; const ok = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) bad++; };
const rel = 'checks/_auto_test_ev.txt'; writeFileSync(join(ROOT, rel), 'e'); const sha = (await import('node:crypto')).createHash('sha256').update('e').digest('hex');
const pass = (n, reviewer = 'reviewer-B') => ({attempt: 1, round: n, result: 'pass', builder: 'builder-A', reviewer, evidence: [{path: rel, sha256: sha}], issues: []});
const full = () => ({schema: 1, kind: 'asset', id: 'x', subject: 'S1', rounds: {1: [pass(1)], 2: [pass(2)], 3: [pass(3)]}, repairs: []});
const base = {retrievable: true, retrieveError: '', alreadyApproved: false, tracker: full(), subjectNow: 'S1', openIssues: []};
try {
  ok('all conditions met -> approve', decide(base).decision === 'approve');
  ok('already approved -> skip', decide({...base, alreadyApproved: true}).decision === 'skip');
  ok('not retrievable -> blocked', decide({...base, retrievable: false, retrieveError: 'draft'}).decision === 'blocked');
  ok('no tracker record -> blocked', decide({...base, tracker: null}).decision === 'blocked');
  const t = full(); t.rounds[3] = []; ok('round 3 missing -> blocked', decide({...base, tracker: t}).decision === 'blocked');
  ok('asset changed since the checks (stale) -> blocked', decide({...base, subjectNow: 'S2'}).decision === 'blocked');
  const s = full(); s.rounds[2][0].reviewer = 'builder-A'; ok('reviewer is the builder -> blocked', decide({...base, tracker: s}).decision === 'blocked');
  const a = full(); a.rounds[1][0].reviewer = 'auto-gate:checks-1'; ok('reviewer is the tool itself -> blocked', decide({...base, tracker: a}).decision === 'blocked');
  ok('open HIGH issue on the card -> blocked', decide({...base, openIssues: ['HIGH: clipping']}).decision === 'blocked');
} finally { rmSync(join(ROOT, rel), {force: true}); }
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
