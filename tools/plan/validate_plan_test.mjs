// node tools/plan/validate_plan_test.mjs : each broken plan must produce its error; the good plan must have none.
import {readFileSync} from 'node:fs'; import {validatePlan} from './validate_plan.mjs';
const good = () => JSON.parse(readFileSync(new URL('../../films/pipe_demo/plan.json', import.meta.url), 'utf8')); let bad = 0;
const t = (name, mut, expect) => { const p = good(); mut(p); const r = validatePlan(p), hit = expect === null ? !r.errors.length : r.errors.some((e) => e.includes(expect)); console.log(hit ? 'PASS' : 'FAIL', name, hit ? '' : JSON.stringify(r.errors).slice(0, 200)); if (!hit) bad++; };
t('good plan has no errors', () => {}, null);
t('unapproved/unknown asset refused', (p) => { p.assets[1].id = 'no_such_animal'; }, 'not retrievable');
t('gap between shots', (p) => { p.shots[1].start = 3.5; }, 'previous shot ended');
t('film over 60 s', (p) => { p.shots[1].end = 61; }, 'at most 60s');
t('actor not in assets', (p) => { p.shots[0].actors[0].as = 'ghost'; }, 'not in plan.assets');
t('actor off the floor', (p) => { p.shots[0].actors[0].pos = [0, 1, 0]; }, 'y = 0');
t('feet would skate', (p) => { p.shots[1].actors[0].move.to = [3, 0, -0.4]; }, 'skate');
t('bodies overlap', (p) => { p.shots[0].actors[0].pos = [0, 0, 0.2]; }, 'overlap');
t('camera too fast', (p) => { p.shots[0].camera.to.pos = [80, 1.6, 11]; }, 'too fast');
t('camera too close to an actor', (p) => { p.shots[0].camera = {from: {pos: [0, 0.8, 0.7], look: [0, 1, 0]}, to: {pos: [0.1, 0.8, 0.7], look: [0, 1, 0]}}; }, 'camera is');
t('action outside the shot', (p) => { p.shots[0].actors[0].actions.push({at: 9, name: 'wave'}); }, 'outside the shot');
console.log(bad ? bad + ' FAILED' : 'all passed'); 
// strict tracker enforcement (records looked up in an empty temp root, so no asset has any)
{ const {mkdtempSync, mkdirSync, writeFileSync} = await import('node:fs'), {tmpdir} = await import('node:os'), {join} = await import('node:path'), {assetSubject} = await import('../checks/tracker.mjs');
  const empty = mkdtempSync(join(tmpdir(), 'strict-')), p = good(), chk = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) bad++; };
  const strict = validatePlan(p, {root: empty}); chk('strict (default): assets without records are ERRORS', strict.errors.filter((e) => e.includes('no complete 3-round check record')).length === p.assets.length);
  const len = validatePlan(p, {root: empty, lenient: true}); chk('lenient: the same assets only WARN', !len.errors.length && len.warnings.some((w) => w.includes('no complete 3-round check record')));
  const a = p.assets[0], today = new Date().toISOString().slice(0, 10), exp = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), subj = assetSubject(a.id, undefined, a.version);
  const ex = (o) => { mkdirSync(join(empty, 'checks'), {recursive: true}); writeFileSync(join(empty, 'checks/exceptions.json'), JSON.stringify([{asset: a.id, subject: subj, reason: 'test', approved_by: 'Owner Name', approved_on: today, expires: exp, ...o}])); return validatePlan(p, {root: empty}); };
  let r = ex({}); chk('a valid owner exception turns that asset into a loud WARNING', !r.errors.some((e) => e.includes(`asset ${a.id}@`)) && r.warnings.some((w) => w.includes('EXCEPTION in use')));
  r = ex({approved_by: 'claude-session'}); chk('an exception "approved" by an agent is ignored', r.errors.some((e) => e.includes(`asset ${a.id}@`)));
  r = ex({expires: '2020-01-01', approved_on: '2019-12-25'}); chk('an expired exception is ignored', r.errors.some((e) => e.includes(`asset ${a.id}@`)));
  r = ex({subject: 'x@1:deadbeef'}); chk('an exception for a different manifest hash is ignored (a changed asset loses it)', r.errors.some((e) => e.includes(`asset ${a.id}@`)));
  r = ex({approved_on: '2026-01-01', expires: '2026-12-31'}); chk('an exception longer than 30 days is ignored', r.errors.some((e) => e.includes(`asset ${a.id}@`)));
}
process.exit(bad ? 1 : 0);
