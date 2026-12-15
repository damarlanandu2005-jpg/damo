// node tools/checks/tracker_test.mjs : runs the tracker rules in a temp folder. Nothing is written into the real checks/records.
import {mkdtempSync, writeFileSync, rmSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join} from 'node:path';
import {record, repair, gate} from './tracker.mjs';
let bad = 0; const ok = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) bad++; };
const throws = (n, f) => { try { f(); ok(n, false); } catch (e) { ok(n + ' -> ' + e.message.slice(0, 60), true); } };
const root = mkdtempSync(join(tmpdir(), 'trk-')); const ev = 'ev.txt'; writeFileSync(join(root, ev), 'evidence');   // everything lives in the temp folder
const base = {builder: 'builder-A', reviewer: 'reviewer-B', evidence: [ev], subject: 'h1'};
try {
  throws('round 2 cannot pass before round 1', () => record('asset', 'x', {...base, round: 2, result: 'pass'}, root));
  throws('reviewer = builder refused', () => record('asset', 'x', {...base, reviewer: 'builder-A', round: 1, result: 'pass'}, root));
  throws('pass without evidence refused', () => record('asset', 'x', {...base, evidence: [], round: 1, result: 'pass'}, root));
  throws('HIGH issue with pass refused', () => record('asset', 'x', {...base, round: 1, result: 'pass', issues: ['HIGH: floating feet']}, root));
  record('asset', 'x', {...base, round: 1, result: 'pass'}, root);
  ok('gate fails after only round 1', !gate('asset', 'x', 'h1', root).ok);
  for (let i = 0; i < 3; i++) record('asset', 'x', {...base, round: 2, result: 'fail', issues: ['HIGH: clips floor']}, root);
  throws('4th attempt blocked until a repair is recorded', () => record('asset', 'x', {...base, round: 2, result: 'pass'}, root));
  ok('state says blocked', gate('asset', 'x', 'h1', root).per_round[2] === 'blocked');
  repair('asset', 'x', {round: 2, text: 'lowered hips by 0.02'}, root); record('asset', 'x', {...base, round: 2, result: 'pass'}, root); record('asset', 'x', {...base, round: 3, result: 'pass'}, root);
  ok('gate passes after rounds 1,2,3', gate('asset', 'x', 'h1', root).ok);
  ok('gate fails when the subject hash changed (stale)', !gate('asset', 'x', 'h2', root).ok);
  writeFileSync(join(root, ev), 'changed'); ok('gate fails when evidence file changed', !gate('asset', 'x', 'h1', root).ok);
  writeFileSync(join(root, ev), 'evidence again'); record('asset', 'x', {...base, subject: 'h2', round: 1, result: 'pass'}, root); ok('new subject resets earlier rounds', gate('asset', 'x', 'h2', root).per_round[2] === 'not_run');
  // a new subject cannot be used to dodge the limit: after 3 revisions the asset is blocked
  for (const h of ['h3', 'h4']) record('asset', 'x', {...base, subject: h, round: 1, result: 'fail', issues: ['HIGH: x']}, root);
  throws('4th revision of the same asset is refused', () => record('asset', 'x', {...base, subject: 'h5', round: 1, result: 'fail'}, root));
} finally { rmSync(root, {recursive: true, force: true}); }
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
