#!/usr/bin/env node
// Central production orchestrator. One command per production: it reads productions/<id>.json + the channel config + story + shot plan, resolves the assets
// (library first), picks the engine adapter, generates the stage list and runs it through tools/orchestrate/run.mjs. It replaces no engine.
//   node tools/produce/produce.mjs check <id>              everything that needs no voice and no render: config, channel, story, assets, plan, engine
//   node tools/produce/produce.mjs pipeline <id>           writes pipelines/<id>.json (generated) and lists the stages
//   node tools/produce/produce.mjs run <id> [--from s] [--only s]   check, then run the stages (stops at a blocker such as the owner's voice mp3)
//   node tools/produce/produce.mjs list
// productions/<id>.json: {id, channel: mani|stickman, engine: film3d|python2d|live3d, story, plan, render_project, voice?, lang: te|en, bilingual?, draft?, branch?, story_module? (python2d)}
import {readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
import {compile} from '../story/compile_story.mjs'; import {ENGINES} from '../engines/adapters.mjs'; import {runPipeline} from '../orchestrate/run.mjs'; import {classify} from '../efficiency/review_needed.mjs'; import {loadLook, compatibleWithV1} from '../look/look.mjs'; import {find as findAsset} from '../library/lib.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), rj = (f, root = ROOT) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const PLACEHOLDER = /^TBD/i;

export function assetStatus(id, version, root = ROOT) {   // library first: found? frozen? approved for this exact version?
  const idx = rj('library/index.json', root).assets.filter((a) => a.id === id); if (!idx.length) return {state: 'needs_creation', why: `no asset "${id}" in the library: build it, then run the 3-round checks`};
  const e = version ? idx.find((a) => a.version === version) : idx.sort((a, b) => b.version - a.version)[0]; if (!e) return {state: 'needs_creation', why: `asset ${id} has no version ${version}; versions: ${idx.map((a) => a.version).join(', ')}`};
  const ap = join(root, e.path, '../approvals', `v${e.version}.json`); const approved = existsSync(ap);
  if (!e.frozen) return {state: 'needs_freeze', version: e.version, why: 'not frozen'}; if (e.technical !== 'pass') return {state: 'needs_validation', version: e.version, why: 'technical validation not passed'};
  if (!approved) return {state: 'needs_approval', version: e.version, why: 'no visual approval record: run the 3-round review (tools/checks/review_bundle.mjs) then tools/quality/auto_approve.mjs'};
  if (root === ROOT) {   // the real library: approval file alone is not enough; hash, source drift and the fresh 3-round record are re-verified without any AI
    let c; try { c = classify(findAsset(id, e.version)); } catch (x) { c = {state: 'REVIEW', why: x.message}; }
    if (c.state !== 'REUSE') return {state: 'needs_review', version: e.version, why: 'three-round evidence cannot be reused: ' + c.why + ' (run tools/checks/review_bundle.mjs then tools/quality/auto_approve.mjs)'};
    return {state: 'ready', version: e.version, approval: join(e.path, '../approvals', `v${e.version}.json`), review: 'reused (manifest hash, approval and 3-round record unchanged)'};
  }
  return {state: 'ready', version: e.version, approval: join(e.path, '../approvals', `v${e.version}.json`)};
}
export function check(id, root = ROOT) {
  const E = [], W = [], info = {};
  const pf = `productions/${id}.json`; if (!existsSync(join(root, pf))) return {errors: [`${pf} not found`], warnings: W, info};
  const p = rj(pf, root); info.production = p;
  for (const k of ['id', 'channel', 'engine', 'story', 'lang']) if (!p[k]) E.push(`production needs "${k}"`); if (p.id !== id) E.push(`production id "${p.id}" does not match the file name`);
  const eng = ENGINES[p.engine]; if (!eng) E.push(`unknown engine "${p.engine}" (known: ${Object.keys(ENGINES).join(', ')})`); else E.push(...eng.check(p)), info.engine_status = eng.status;
  let ch = null; const cf = `channels/${p.channel}/channel.json`; if (!existsSync(join(root, cf))) E.push(`channel config ${cf} not found (the owner says "mani" or "stickman" at the start of each video; ask if unsaid)`); else { ch = rj(cf, root); info.channel = ch; }
  let story = null; if (p.story && existsSync(join(root, p.story))) { story = rj(p.story, root); E.push(...compile(story).map((m) => 'story: ' + m)); if (story.bilingual && p.lang !== 'te') W.push('story is bilingual but production lang is not te'); } else if (p.story) E.push(`story file ${p.story} not found`);
  const req = []; let plan = null; if (p.plan && existsSync(join(root, p.plan))) plan = rj(p.plan, root);
  if (story && ch) for (const [key, aid] of Object.entries(story.cast ?? {})) {
    if (/_person$/.test(aid) && ch.library_character && aid !== ch.library_character) E.push(`cast "${key}" uses ${aid}, but channel ${p.channel} uses the character ${ch.library_character} (one scene works for either channel: swap the cast, not the plan)`);
    const used = plan?.assets?.find((a) => a.id === aid); if (plan && !used && p.engine === 'film3d') E.push(`cast "${key}" (${aid}) is not in the plan's assets`);
  }
  for (const a of plan?.assets ?? []) { const s = assetStatus(a.id, a.version, root); req.push({as: a.as, id: a.id, version: a.version, ...s}); if (s.state !== 'ready') E.push(`asset ${a.id}@${a.version}: ${s.state}: ${s.why}`); }
  info.assets = req; p.plan_assets = plan?.assets ?? [];
  if (plan) { const L = loadLook(); info.look = `${L.id} v${L.version} (${compatibleWithV1(L) ? 'base light/shadow/fog/camera identical to v1: earlier scene/shot/camera records stay valid' : 'BASE CHANGED since v1: scene/shot/camera records are stale'}); light ideas used: ${[...new Set((plan.scenes ?? []).map((x) => x.light_idea).filter(Boolean))].join(', ') || 'none'}`; }
  if (ch) { const open = ['watermark_text', 'logo', 'end_card'].filter((k) => PLACEHOLDER.test(ch[k] ?? 'TBD')); if (open.length) W.push(`channel ${p.channel}: owner inputs still open: ${open.join(', ')} (not invented; the video gets no such element)`); if (ch.logo && !PLACEHOLDER.test(ch.logo) && !existsSync(join(root, ch.logo))) E.push(`channel logo file ${ch.logo} is missing`); }
  if (plan && story && plan.story && plan.story !== p.story) E.push(`plan.story (${plan.story}) differs from production.story (${p.story})`);
  info.stages = eng && !E.length ? eng.stages(p).map((s) => s.id) : null; return {errors: E, warnings: W, info};
}
export function generatePipeline(id, root = ROOT) {
  const r = check(id, root); if (r.errors.length) return {...r, pipeline: null};
  const p = r.info.production; const stages = ENGINES[p.engine].stages(p); const cfg = {project: id, generated_by: 'tools/produce/produce.mjs', production: `productions/${id}.json`, ...(p.draft ? {draft: true} : {}), stages};
  mkdirSync(join(root, 'pipelines'), {recursive: true}); writeFileSync(join(root, 'pipelines', id + '.json'), JSON.stringify(cfg, null, 1) + '\n'); return {...r, pipeline: cfg};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, id, ...rest] = process.argv.slice(2), opt = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : null);
  if (cmd === 'list') { for (const f of readdirSync(join(ROOT, 'productions')).filter((x) => x.endsWith('.json'))) { const p = rj('productions/' + f); console.log(`${p.id}  channel=${p.channel}  engine=${p.engine}`); } process.exit(0); }
  if (!['check', 'pipeline', 'run'].includes(cmd) || !id) { console.error('usage: produce.mjs check|pipeline|run <id> [--from stage] [--only stage]  |  list'); process.exit(2); }
  const r = cmd === 'check' ? check(id) : generatePipeline(id);
  r.warnings.forEach((m) => console.log('WARN  ' + m)); r.errors.forEach((m) => console.log('ERROR ' + m));
  if (r.info.engine_status) console.log(`engine ${r.info.production.engine}: ${r.info.engine_status}`);
  if (r.info.look) console.log('look ' + r.info.look);
  for (const a of r.info.assets ?? []) console.log(`asset ${a.id}@${a.version}: ${a.state}${a.review ? ' (' + a.review + ')' : ''}`);
  if (r.errors.length) { console.log(`${r.errors.length} error(s): nothing was run`); process.exit(1); }
  if (cmd === 'check') { console.log('production check OK; stages: ' + r.info.stages.join(' > ')); process.exit(0); }
  r.pipeline.stages.forEach((s, i) => console.log(`${i + 1}. ${s.id}${s.needs ? ' (needs ' + s.needs.join(', ') + ')' : ''}`));
  if (cmd === 'pipeline') process.exit(0);
  const res = runPipeline(r.pipeline, {from: opt('--from'), only: opt('--only')}); console.log('RUN', res.status, `runs/${id}/${res.run_id}/run.json`); if (res.blocker) console.log('BLOCKER: ' + res.blocker); process.exit(res.status === 'passed' ? 0 : 1);
}
