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
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
