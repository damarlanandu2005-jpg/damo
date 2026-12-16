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
t('sound not in the library is an error', (p) => { p.shots[0].sound = [{name: 'kazoo', at: 0.5}]; }, 'not in library/sounds');
t('library sound is accepted', (p) => { p.shots[0].sound = [{name: 'boing', at: 0.5}]; }, null);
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
if (bad) process.exit(1);

// ---- schema 2 tests (appended)
{
  const {execFileSync} = await import('node:child_process'); const {writeFileSync, readFileSync: rf, mkdtempSync} = await import('node:fs'); const {tmpdir} = await import('node:os'); const {join: j} = await import('node:path');
  const base = JSON.parse(rf(new URL('../../films/stone_road/plan.json', import.meta.url), 'utf8')), dir = mkdtempSync(j(tmpdir(), 'plan2-'));
  const run = (mut, name) => { const p = JSON.parse(JSON.stringify(base)); mut(p); const f = j(dir, name + '.json'); writeFileSync(f, JSON.stringify(p)); try { return {code: 0, out: execFileSync('node', [new URL('./validate_plan.mjs', import.meta.url).pathname, f], {encoding: 'utf8'})}; } catch (e) { return {code: e.status, out: e.stdout}; } };
  const t = (n, ok) => { console.log(ok ? 'PASS' : 'FAIL', n); if (!ok) process.exitCode = 1; };
  t('schema2 story_road plan is accepted', run(() => {}, 'ok').code === 0);
  t('unknown key is rejected by the JSON schema', /unknown key/.test(run((p) => { p.shots[0].colour = 'red'; }, 'k').out));
  t('shot in no scene is an error', /belongs to no scene/.test(run((p) => { p.scenes[1].shots.pop(); }, 's').out));
  t('fade without time_jump is an error', /only for time jumps/.test(run((p) => { p.shots[1].transition = {type: 'fade'}; }, 'f').out));
  t('whoosh sound is an error', /banned/.test(run((p) => { p.shots[0].sound = [{name: 'whoosh_1', at: 0.2}]; }, 'w').out));
  t('voice line missing from the story is an error', /not in the story file/.test(run((p) => { p.shots[0].voice[0].line = 'zz'; }, 'v').out));
  t('wrong speaker for a line is an error', /is spoken by/.test(run((p) => { p.shots[0].voice[0].speaker = 'mani'; }, 'sp').out));
  t('talk without a dialogue line is an error in a story plan', /mouths move only in quoted dialogue/.test(run((p) => { p.shots[0].actors[0].actions = [{at: 0, name: 'talk'}]; }, 't').out));
  t('required scene records missing blocks the plan', /scene records for plan/.test(run((p) => { p.validation.scene_records = true; }, 'r').out));
}
