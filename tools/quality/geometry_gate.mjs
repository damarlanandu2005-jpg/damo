#!/usr/bin/env node
// Deterministic geometry and text checks from the PLAN and the asset MANIFESTS (no render, no AI), plus a technical-vs-quality split of frame_gate findings.
//   node tools/quality/geometry_gate.mjs <plan.json>                 expected geometry exists
//   node tools/quality/geometry_gate.mjs <plan.json> --captions c.ass   also text fit of the captions (tools/quality/text_fit.py)
//   node tools/quality/geometry_gate.mjs --classify <frame_gate --json file> [--ai-max 6]   technical failures vs quality flags, and the few frames worth an AI look
// TECHNICAL = the picture is wrong in a measurable way (missing or empty geometry, outside the picture, text cut off, one flat colour): goes to repair, never to an AI.
// QUALITY   = a judgement about look (too dark, brightness, shadow weak): only these may be sent to ONE batched AI visual review, and only the worst few frames.
import {readFileSync, existsSync} from 'node:fs'; import {execFileSync} from 'node:child_process'; import {join} from 'node:path';
import {ROOT, retrieve} from '../library/lib.mjs'; import {movementNames} from '../engines/compat.mjs';
export function expectedGeometry(plan, load = (a) => retrieve(a.id, {version: a.version})) {
  const tech = [], notes = []; const cards = {};
  for (const a of plan.assets ?? []) { try { cards[a.as] = load(a).card; } catch (e) { tech.push(`asset ${a.as} (${a.id}@${a.version}) cannot be loaded, so its geometry is missing: ${e.message.slice(0, 100)}`); } }
  for (const [as, c] of Object.entries(cards)) {
    const t = c.validation?.technical; if (!t || t.status !== 'pass' || t.checks_failed) tech.push(`asset ${as}: technical validation record is not a clean pass`);
    const sz = c.meta?.size_m; if (!sz || !sz.max || sz.max.some((v) => !(v > 0))) tech.push(`asset ${as}: card has no positive size, so no geometry is expected to appear`);
  }
  const used = new Set(); for (const sh of plan.shots ?? []) for (const ac of sh.actors ?? []) { used.add(ac.as); if (!cards[ac.as] && !tech.some((m) => m.startsWith('asset ' + ac.as))) tech.push(`shot ${sh.id}: actor "${ac.as}" is not in plan.assets (nothing to draw)`); }
  for (const as of Object.keys(cards)) if (!used.has(as) && cards[as].meta?.kind !== 'environment' && !(plan.scenes ?? []).some((s) => s.environment === plan.assets.find((a) => a.as === as)?.id)) notes.push(`asset ${as} is in the plan but no shot uses it`);
  for (const sc of plan.scenes ?? []) if (sc.environment) { const kit = plan.assets.find((a) => a.id === sc.environment); if (!kit) tech.push(`scene ${sc.id}: environment ${sc.environment} is not in plan.assets (the room would be missing)`);
    else { const L = cards[kit.as]?.meta?.layout; if (L) { for (const d of sc.details ?? []) if (!L.details.some((x) => x.id === d)) tech.push(`scene ${sc.id}: detail "${d}" has no geometry in ${sc.environment}`); } } }
  for (const sh of plan.shots ?? []) for (const ac of sh.actors ?? []) { const a = plan.assets.find((x) => x.as === ac.as); let names; try { names = a && cards[a.as]?.meta?.kind !== 'character' ? movementNames(a.id, ROOT) : null; } catch { names = null; }   // people share the 44 rig actions (checked by compat)
    if (names) for (const x of ac.actions ?? []) if (!names.includes(x.name)) tech.push(`shot ${sh.id}: ${ac.as} action "${x.name}" does not exist in the asset card (the pose would be missing)`); }
  return {technical: tech, notes};
}
export function textFit(assFile) {
  try { const out = execFileSync('python3', [join(ROOT, 'tools/quality/text_fit.py'), assFile, '--json'], {encoding: 'utf8'}); return JSON.parse(out); }
  catch (e) { try { return JSON.parse(e.stdout); } catch { return {fails: [], blocks: ['text_fit.py failed: ' + String(e.message).slice(0, 100)]}; } }
}
const TECH = /outside the picture|nearly one colour|has no detail|no shadow near|not in plan|cannot be loaded|has no positive size/i;
export function classifyFrameFails(fails, {aiMax = 6} = {}) {
  const technical = [], quality = []; for (const f of fails) (TECH.test(f) ? technical : quality).push(f);
  const frames = new Map(); for (const q of quality) { const m = q.match(/^(\S+) frame (\d+)/); if (m) { const k = m[1] + '#' + m[2]; frames.set(k, (frames.get(k) ?? 0) + 1); } }
  const ai_frames = [...frames.entries()].sort((a, b) => b[1] - a[1]).slice(0, aiMax).map(([k]) => k);
  return {technical, quality, ai_frames, note: technical.length ? 'technical failures go to repair first; AI is not asked about frames that are technically broken' : (ai_frames.length ? `ask one batched AI visual review about ${ai_frames.length} frame(s) only` : 'nothing for AI to judge')};
}
if (process.argv[1].endsWith('geometry_gate.mjs')) {
  const a = process.argv.slice(2);
  if (a[0] === '--classify') { const j = JSON.parse(readFileSync(a[1], 'utf8')), n = a.indexOf('--ai-max'); const r = classifyFrameFails(j.fails ?? [], {aiMax: n > 0 ? +a[n + 1] : 6}); console.log(JSON.stringify(r, null, 1)); process.exit(r.technical.length ? 1 : 0); }
  const plan = JSON.parse(readFileSync(a[0], 'utf8')), r = expectedGeometry(plan); let bad = r.technical.length > 0; r.technical.forEach((m) => console.log('TECHNICAL ' + m)); r.notes.forEach((m) => console.log('note ' + m));
  const ci = a.indexOf('--captions'); if (ci > 0) { const t = textFit(a[ci + 1]); t.fails.forEach((m) => console.log('TECHNICAL text: ' + m)); t.blocks.forEach((m) => console.log('BLOCKED text: ' + m)); console.log(`text fit: ${t.lines ?? 0} lines measured`); if (t.fails.length || t.blocks.length) bad = true; }
  console.log(bad ? 'geometry gate FAILED' : 'geometry gate OK'); process.exit(bad ? 1 : 0);
}
