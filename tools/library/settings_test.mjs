import {checkSchema, resolve, extremes} from './settings.mjs'; import {find, approvalStatus, isFrozen, verifyFrozen, readJson, ROOT} from './lib.mjs'; import {join} from 'node:path'; import {readFileSync, writeFileSync, mkdtempSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {spawnSync} from 'node:child_process';
import * as THREE from '../../tools/library/node_modules/three/build/three.module.js'; import {applyLook, dominantColour} from '../../assets3d/painted/settings_look.js'; import {assetStatus} from '../produce/produce.mjs';
let bad = 0; const t = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad = 1; };
const S = {age: {type: 'number', min: 0, max: 1, default: 0}, colour: {type: 'enum', values: ['green', 'cream', 'blue'], default: 'green'}, dented: {type: 'bool', default: false}};
t('a valid schema has no problems', checkSchema(S).length === 0);
t('bad schemas are rejected', [{x: {type: 'string'}}, {x: {type: 'enum', values: ['a'], default: 'a'}}, {x: {type: 'enum', values: ['a', 'b'], default: 'c'}}, {x: {type: 'number', min: 1, max: 0, default: 0}}, {x: {type: 'number', min: 0, max: 1, default: 2}}, {X: {type: 'bool', default: true}}, {x: {type: 'bool'}}].every((s) => checkSchema(s).length > 0));
t('defaults are filled', JSON.stringify(resolve(S, {age: 0.5}).values) === '{"age":0.5,"colour":"green","dented":false}');
t('unknown, out-of-range, wrong-type values are rejected', [{x: 1}, {age: 2}, {age: '0.5'}, {colour: 'pink'}, {dented: 'yes'}, {age: NaN}].every((g) => resolve(S, g).errors.length > 0));
t('an asset that declares no settings accepts none', resolve(undefined, {age: 1}).errors.length === 1 && resolve(undefined, {}).errors.length === 0);
t('extremes cover defaults, min, max and every enum value', extremes(S).map((x) => x.label).join() === 'defaults,all minimum,all maximum,colour=green,colour=cream,colour=blue');
const grp = () => { const g = new THREE.Group(), body = new THREE.MeshBasicMaterial({color: '#5c9a6a'}), trim = new THREE.MeshBasicMaterial({color: '#222222'}); g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), body), new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), trim)); return {g, body, trim}; };
{ const {g, body} = grp(); applyLook(g, {colour: 'cream'}); t('colour setting recolours the dominant paint only, on this instance', g.children[0].material.color.getHexString() === 'e8dcc0' && g.children[1].material.color.getHexString() === '222222' && body.color.getHexString() === '5c9a6a'); }
{ const {g, body} = grp(); applyLook(g, {age: 1}); t('age dulls colours, shared source materials stay untouched', g.children[0].material.color.getHexString() !== '5c9a6a' && body.color.getHexString() === '5c9a6a'); }
{ const {g} = grp(); applyLook(g, {}); t('no settings = same look', g.children[0].material.color.getHexString() === '5c9a6a'); }
const v1 = find('fridge_old', 1), v2 = find('fridge_old', 2), c2 = readJson(join(v2.dir, 'card.json'));
t('fridge_old v2 declares settings and v1 keeps declaring none', checkSchema(c2.settings).length === 0 && readJson(join(v1.dir, 'card.json')).settings === undefined);
t('v2 is frozen but not approved: no settings use in production before the 3 rounds', isFrozen(v2.dir) && verifyFrozen(v2.dir).length === 0 && !approvalStatus(v2).approved && assetStatus('fridge_old', 2).state !== 'ready');
t('v1 stays approved and untouched', approvalStatus(v1).approved && verifyFrozen(v1.dir).length === 0);
{ const plan = JSON.parse(readFileSync(join(ROOT, 'films/stone_road/plan.json'), 'utf8')); plan.assets[0].settings = {age: 1}; const f = join(mkdtempSync(join(tmpdir(), 'st-')), 'plan.json'); writeFileSync(f, JSON.stringify(plan));
  const r = spawnSync('node', ['tools/plan/validate_plan.mjs', f], {cwd: ROOT, encoding: 'utf8'}); t('a plan giving settings to an asset that declares none is an error', r.status !== 0 && /declares no settings/.test(r.stdout + r.stderr)); }
process.exit(bad);
