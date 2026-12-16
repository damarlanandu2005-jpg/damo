import {classify} from './review_needed.mjs'; import {summary} from './usage.mjs'; import {allVersions} from '../library/lib.mjs';
let bad = 0; const t = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad = 1; };
const v = allVersions(), c = v.map(classify);
t('every approved current asset is reused, not re-reviewed', c.filter((x) => x.state === 'REUSE').length >= 20);
t('an unfrozen version needs freezing, not an AI review', classify({dir: '/nonexistent', id: 'x', version: 1}).state === 'NOT_FROZEN');
const s = summary([{phase: 'p1', stage: 'a', k_tokens: 10, agent: true}, {phase: 'p1', stage: 'b', k_tokens: 5}, {phase: 'p2', stage: 'a', k_tokens: 1}]);
t('summary adds up', s.total_k === 16 && s.agent_k === 10 && s.by_phase[0][0] === 'p1' && s.by_stage.find((x) => x[0] === 'a')[1] === 11);
import {cpSync, mkdtempSync, writeFileSync, chmodSync, readdirSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join} from 'node:path'; import {execSync} from 'node:child_process'; import {LIB} from '../library/lib.mjs';
const tmp = () => { const d = mkdtempSync(join(tmpdir(), 'eff-')); cpSync(join(LIB, 'animals/cow_painted'), join(d, 'cow_painted'), {recursive: true}); execSync(`chmod -R u+w ${d}`); return d; };
{ const d = tmp(), e = {id: 'cow_painted', version: 1, dir: join(d, 'cow_painted/v1')}; t('copy of an approved asset (same files) is REUSE', classify(e).state === 'REUSE');
  const f = join(e.dir, readdirSync(e.dir).find((x) => x.endsWith('.js'))); writeFileSync(f, '// changed\n' + (await import('node:fs')).readFileSync(f, 'utf8')); t('changed frozen file cannot bypass review', classify(e).state === 'REVIEW'); }
{ const d = tmp(), e = {id: 'zz_no_record', version: 1, dir: join(d, 'cow_painted/v1')}; t('missing three-round record cannot bypass review', classify(e).state === 'REVIEW' && /record/.test(classify(e).why)); }
{ const d = tmp(), e = {id: 'cow_painted', version: 1, dir: join(d, 'cow_painted/v1')}; const ap = join(d, 'cow_painted/approvals/v1.json'), a = JSON.parse((await import('node:fs')).readFileSync(ap, 'utf8')); a.manifest_sha256 = 'x'.repeat(64); writeFileSync(ap, JSON.stringify(a)); t('stale approval (other manifest hash) cannot bypass review', classify(e).state === 'REVIEW'); }
{ const d = tmp(), e = {id: 'cow_painted', version: 1, dir: join(d, 'cow_painted/v1')}; execSync(`rm ${join(d, 'cow_painted/approvals/v1.json')}`); t('unapproved version needs review', classify(e).state === 'REVIEW'); }
import {trace} from './trace_deps.mjs'; const tr = trace();
t('trace reaches the orchestrator, adapters and shot-plan validator', ['tools/produce/produce.mjs', 'tools/engines/adapters.mjs', 'tools/plan/validate_plan.mjs'].every((f) => tr.has(f)));
t('trace follows a python import (engine.py pulls in its modules)', tr.size > 80);
{ const r = JSON.parse((await import('node:fs')).readFileSync(new URL('../../production/REQUIRED.json', import.meta.url), 'utf8')); t('manifest lists runtime seeds and says it is a lower bound', Object.keys(r.seeds).length > 50 && /LOWER BOUND/.test(r.uncertainty) && Array.isArray(r.unresolved_dynamic));
  t('library adapters, cards and the cat source are in the layer', ['library/animals/cat_painted/v1/adapter.js', 'library/animals/cat_painted/v1/card.json', 'assets3d/painted/cat.js'].every((f) => r.files.includes(f))); t('the render workflow and channel config are in the layer', r.files.includes('.github/workflows/render-project.yml') && r.files.some((f) => f.startsWith('channels/'))); }
process.exit(bad);
