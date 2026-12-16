// node tools/plan/environment_test.mjs : environment rules (bounds, furniture, camera, richness) on the real kit cards. Calls checkEnvironments directly, so it needs no approval records.
import {readFileSync} from 'node:fs'; import {checkEnvironments} from './environment_rules.mjs';
const card = (k) => JSON.parse(readFileSync(new URL(`../../library/kits/${k}/v1/card.json`, import.meta.url), 'utf8'));
const person = {meta: {kind: 'character'}};
const base = () => ({assets: [{as: 'mani', id: 'mani_person', version: 2}, {as: 'kit', id: 'kitchen_room', version: 1}], scenes: [{id: 'sc1', environment: 'kitchen_room', shots: ['s1'], details: ['stove_burn', 'lantern_flicker', 'wall_calendar'], jokes: ['a hen walks past the window']}],
  shots: [{id: 's1', start: 0, end: 3, camera: {from: {pos: [0, 1.5, 5.5], look: [0, 1, 0]}, to: {pos: [0.2, 1.5, 5.5], look: [0, 1, 0]}}, actors: [{as: 'mani', pos: [-1.5, 0, -0.8], actions: [{at: 0, name: 'talk'}]}]}]});
const run = (p) => checkEnvironments(p, {mani: {card: person}, kit: {card: card('kitchen_room')}}); let bad = 0;
const t = (name, mut, expect) => { const p = base(); mut(p); const r = run(p), all = [...r.errors, ...r.warnings], hit = expect === null ? !r.errors.length : r.errors.some((e) => e.includes(expect)); console.log(hit ? 'PASS' : 'FAIL', name, hit ? '' : JSON.stringify(all)); if (!hit) bad++; };
t('a furnished, moving scene is clean', () => {}, null);
t('actor outside the room floor', (p) => { p.shots[0].actors[0].pos = [4.5, 0, 0]; }, 'outside the kitchen_room floor');
t('actor inside the table', (p) => { p.shots[0].actors[0].pos = [0.2, 0, 0.2]; }, 'inside furniture dining_table');
t('actor walks into the fridge', (p) => { p.shots[0].actors[0].move = {to: [-1.5, 0, -1.85]}; }, 'inside furniture');
t('camera inside the walls', (p) => { p.shots[0].camera.from.pos = [0, 1.5, 0.5]; }, 'inside the room walls');
t('unknown detail id', (p) => { p.scenes[0].details.push('chandelier'); }, 'not in kitchen_room');
t('too few details', (p) => { p.scenes[0].details = ['stove_burn']; }, 'only 1 environment details');
t('no joke', (p) => { p.scenes[0].jokes = []; }, 'no background joke');
t('nothing moves', (p) => { p.scenes[0].details = ['wall_calendar', 'hanging_pots', 'floor_mat']; p.shots[0].actors[0].actions = [{at: 0, name: 'rest'}]; }, 'only 0 moving');
t('one moving thing is not enough', (p) => { p.scenes[0].details = ['stove_burn', 'wall_calendar', 'floor_mat']; p.shots[0].actors[0].actions = [{at: 0, name: 'rest'}]; }, 'only 1 moving');
{ const p = base(); p.authoring = 'engine'; p.scenes[0].jokes = []; const r = run(p); const ok = !r.errors.length && r.warnings.some((w) => w.includes('no background joke')); console.log(ok ? 'PASS' : 'FAIL', 'engine-authored plans only get warnings for richness'); if (!ok) bad++; }
{ const p = base(); p.scenes[0].jokes = ['a', 'b', 'c']; const r = run(p); const ok = r.warnings.some((w) => w.includes('3 jokes')); console.log(ok ? 'PASS' : 'FAIL', 'more than two jokes warns'); if (!ok) bad++; }
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
