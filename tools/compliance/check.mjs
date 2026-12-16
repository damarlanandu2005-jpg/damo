#!/usr/bin/env node
// Blueprint compliance tracker checker. compliance/requirements.json is the source of truth; COMPLIANCE.md is generated.
//   node tools/compliance/check.mjs                 validate the tracker (exit 1 on any problem) and print the percentages
//   node tools/compliance/check.mjs --write         also (re)write compliance/COMPLIANCE.md
//   node tools/compliance/check.mjs --run-evidence  also run every evidence command (fast unit tests) and fail if one fails
// Rules (so a status cannot be claimed without a trace):
//  - every field is present; status is one of Missing / In progress / Implemented / Integrated / Blocked
//  - Missing, In progress and Blocked need "remaining" text; Blocked also needs a dependency
//  - Implemented needs every implementation file to exist, and kind=code needs at least one evidence command, or "remaining" starting with "No unit test" (the status then rests on a past proof run, said plainly)
//  - Integrated additionally needs pipeline=true and orchestrator references: each {file, contains} must exist and contain the text (a tool the orchestrator/adapters/workflow really call)
//  - kind code may not point only at .md files (documentation is not implementation); kinds doc/process/owner_input are never "Integrated" and are left out of the percentages
//  - an Integrated item that still lists remaining work is allowed (honest limits), but the text is shown in the report
import {readFileSync, writeFileSync, existsSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url'; import {spawnSync} from 'node:child_process';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), STATUS = ['Missing', 'In progress', 'Implemented', 'Integrated', 'Blocked'], KINDS = ['code', 'doc', 'process', 'owner_input'];
export function validate(doc, root = ROOT) {
  const E = [], seen = new Set();
  for (const r of doc.requirements) {
    const at = r.id ?? '?'; if (seen.has(r.id)) E.push(`${at}: duplicate id`); seen.add(r.id);
    for (const k of ['id', 'source', 'capability', 'kind', 'pipeline', 'implementation', 'orchestrator', 'status', 'remaining', 'dependency', 'evidence']) if (!(k in r)) E.push(`${at}: missing field ${k}`);
    if (!STATUS.includes(r.status)) E.push(`${at}: status "${r.status}" is not one of ${STATUS.join(', ')}`); if (!KINDS.includes(r.kind)) E.push(`${at}: kind "${r.kind}" unknown`);
    if (['Missing', 'In progress', 'Blocked'].includes(r.status) && !r.remaining?.trim()) E.push(`${at}: ${r.status} needs "remaining" text`); if (r.status === 'Blocked' && !r.dependency?.trim()) E.push(`${at}: Blocked needs a dependency`);
    if (['Implemented', 'Integrated'].includes(r.status)) {
      if (r.kind === 'code' && !r.implementation.length) E.push(`${at}: ${r.status} but no implementation listed`);
      for (const f of r.implementation) if (!existsSync(join(root, f.file))) E.push(`${at}: implementation file ${f.file} does not exist`);
      if (r.kind === 'code' && r.implementation.length && r.implementation.every((f) => /\.md$/.test(f.file))) E.push(`${at}: code requirement implemented only by documentation`);
      if (r.kind === 'code' && !r.evidence.length && !/^No unit test/.test(r.remaining ?? '')) E.push(`${at}: needs an evidence command or "remaining" starting with "No unit test" and the reason`);
    }
    if (r.status === 'Integrated') {
      if (r.kind !== 'code') E.push(`${at}: only code requirements can be Integrated`); if (!r.pipeline) E.push(`${at}: Integrated but pipeline=false`);
      if (!r.orchestrator.length) E.push(`${at}: Integrated needs orchestrator references`);
      for (const o of r.orchestrator) { const p = join(root, o.file); if (!existsSync(p)) E.push(`${at}: orchestrator file ${o.file} missing`); else if (!readFileSync(p, 'utf8').includes(o.contains)) E.push(`${at}: ${o.file} does not contain "${o.contains}" (no real connection)`); }
    }
  }
  return E;
}
export function stats(doc) {
  const code = doc.requirements.filter((r) => r.kind === 'code'), n = (l, s) => l.filter((r) => s.includes(r.status)).length, pipe = code.filter((r) => r.pipeline);
  const by = Object.fromEntries(STATUS.map((s) => [s, doc.requirements.filter((r) => r.status === s).length]));
  return {total: doc.requirements.length, code: code.length, by, implementation_pct: +(100 * n(code, ['Implemented', 'Integrated']) / code.length).toFixed(1), implemented_or_integrated: n(code, ['Implemented', 'Integrated']), pipeline_total: pipe.length, integration_pct: +(100 * n(pipe, ['Integrated']) / pipe.length).toFixed(1), integrated: n(pipe, ['Integrated']), fully_clean: code.filter((r) => ['Implemented', 'Integrated'].includes(r.status) && !r.remaining?.trim()).length};
}
export function markdown(doc) {
  const s = stats(doc), esc = (t) => String(t ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' '), L = [];
  L.push('# Blueprint compliance tracker', '', 'Generated from `compliance/requirements.json` by `node tools/compliance/check.mjs --write`. Do not edit by hand. Status words: **Missing / In progress / Implemented / Integrated / Blocked**. *Integrated* means the orchestrator, an engine adapter or a workflow really calls it (checked by the tool). Implemented and Integrated say the capability exists and its fast tests pass; they do **not** say it is production-verified (see the limits at the end).', '');
  L.push(`**Requirements: ${s.total}** (${s.code} code, ${s.total - s.code} doc/process/owner). Status: ${STATUS.map((k) => `${k} ${s.by[k]}`).join(', ')}.`, '', `**Blueprint implementation (code requirements Implemented or Integrated): ${s.implemented_or_integrated} of ${s.code} = ${s.implementation_pct}%.**`, `**Pipeline integration (pipeline requirements Integrated): ${s.integrated} of ${s.pipeline_total} = ${s.integration_pct}%.**`, `Of the implemented code requirements, ${s.fully_clean} carry no open remark; the others list what is still weak.`, '');
  L.push('| ID | Blueprint source | Required capability | Implementation (files) | Orchestrator connection | Status | Remaining work | Dependency | Evidence |', '|---|---|---|---|---|---|---|---|---|');
  for (const r of doc.requirements) L.push(`| ${r.id} | ${esc(r.source)} | ${esc(r.capability)} | ${esc(r.implementation.map((i) => `\`${i.file}\` (${i.what})`).join('; ') || '-')} | ${esc(r.orchestrator.map((o) => `\`${o.file}\` ~ "${o.contains}"`).join('; ') || '-')} | **${r.status}** | ${esc(r.remaining || '-')} | ${esc(r.dependency || '-')} | ${esc(r.evidence.map((e) => `\`${e}\``).join('; ') || '-')} |`);
  L.push('', '## Limits of this tracker', '- Counts are by requirement, not by effort; one Missing item (environment kits) is larger than many Integrated ones.', '- "Implemented/Integrated" means files exist, the connection is real and fast unit tests pass. It does not mean the whole pipeline has been verified on a new film in this phase (no video tests were run by request), nor that the pictures are good.', '- Reviewers of assets are same-family Claude agents judging sampled stills. Final film quality, Telugu wording and story are the owner\'s judgement.');
  return L.join('\n') + '\n';
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), doc = JSON.parse(readFileSync(join(ROOT, 'compliance/requirements.json'), 'utf8')), E = validate(doc); E.forEach((m) => console.log('ERROR ' + m));
  const s = stats(doc); console.log(JSON.stringify(s)); const md = markdown(doc), mf = join(ROOT, 'compliance/COMPLIANCE.md');
  if (a.includes('--write')) writeFileSync(mf, md); else if (!existsSync(mf) || readFileSync(mf, 'utf8') !== md) { console.log('ERROR compliance/COMPLIANCE.md is out of date: run with --write'); E.push('md'); }
  if (a.includes('--run-evidence')) { const cmds = [...new Set(doc.requirements.flatMap((r) => r.evidence))]; for (const c of cmds) { const r = spawnSync('bash', ['-c', c], {cwd: ROOT, encoding: 'utf8', timeout: 600000}); console.log(`${r.status === 0 ? 'PASS' : 'FAIL'} evidence: ${c}`); if (r.status !== 0) E.push(c); } }
  console.log(E.length ? `${E.length} problem(s)` : 'compliance tracker OK'); process.exit(E.length ? 1 : 0);
}
