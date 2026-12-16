// Traces which repo files the production pipeline needs, starting from the orchestrator and engine adapters. Static only: imports plus quoted repo paths in strings.
// Writes production/REQUIRED.json (and prints counts). Nothing is moved or deleted: the "production layer" is a list, inside the existing repo.
import {readFileSync, existsSync, writeFileSync, statSync, readdirSync} from 'node:fs'; import {resolve, dirname, join, relative} from 'node:path'; import {fileURLToPath} from 'node:url'; import {execSync} from 'node:child_process';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const ENTRIES = ['tools/produce/produce.mjs', 'tools/produce/deliver.mjs', 'tools/engines/adapters.mjs', 'tools/orchestrate/run.mjs', 'tools/orchestrate/gh_render.mjs', 'tools/orchestrate/record.mjs', 'tools/plan/validate_plan.mjs', 'tools/story/compile_story.mjs', 'tools/library/validate.mjs', 'tools/delivery/upload.mjs', 'tools/brand/brand.mjs', 'tools/audio/mix_plan.py', 'tools/qc/qc_gate.py', 'tools/repair/classify.mjs'];
const tracked = new Set(execSync('git ls-files', {cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8}).split('\n').filter(Boolean));
const isCode = (f) => /\.(mjs|js|py|sh)$/.test(f);
export function refs(file) {
  const src = readFileSync(join(ROOT, file), 'utf8'), out = new Set(), dir = dirname(file);
  for (const m of src.matchAll(/(?:from|import|require\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) { const p = join(dir, m[1]); for (const c of [p, p + '.js', p + '.mjs', p + '/index.js']) if (tracked.has(c)) { out.add(c); break; } }
  if (file.endsWith('.py')) for (const m of src.matchAll(/^\s*(?:from|import)\s+([A-Za-z_][A-Za-z0-9_]*)/gm)) for (const c of [join(dir, m[1] + '.py'), 'src/' + m[1] + '.py']) if (tracked.has(c)) { out.add(c); break; }
  for (const m of src.matchAll(/(?:^|[^A-Za-z0-9_.\/-])((?:tools|src|library|channels|docs|assets3d|characters|films|film3d|brand|kits|\.github)\/[A-Za-z0-9_.\/-]*[A-Za-z0-9_]\.[a-z0-9]+)/g)) if (tracked.has(m[1])) out.add(m[1]);
  return out;
}
// Runtime-loaded things, seeded explicitly (declared, not guessed): library cards list their source files; productions name story/plan/project;
// channels carry config and branding; the render workflows are named by the adapters. Each seed says WHY it is included.
export function seeds() {
  const why = {}, add = (f, w) => { if (tracked.has(f)) { why[f] ??= w; } };
  for (const f of tracked) {
    if (/^library\/[^/]+\/[^/]+\/v\d+\/card\.json$/.test(f)) { add(f, 'library card'); add(dirname(f) + '/adapter.js', 'library adapter');
      try { const c = JSON.parse(readFileSync(join(ROOT, f), 'utf8')); for (const x of c.source?.files ?? []) add(x.path, 'source file named in ' + f); } catch {} }
    if (/^productions\/[^/]+\.json$/.test(f)) { add(f, 'production'); try { const p = JSON.parse(readFileSync(join(ROOT, f), 'utf8')); for (const k of ['story', 'plan', 'story_module']) if (p[k]) add(p[k], k + ' of ' + f); for (const t of tracked) if (p.render_project && (t.startsWith(p.render_project + '/') || t.startsWith('films/' + p.render_project + '/')) && !/\.(mp3|mp4|wav|png|jpg)$/.test(t)) add(t, 'render project of ' + f); } catch {} }
    if (/^channels\/[^/]+\/[^/]+\.(json|js|mjs)$/.test(f)) add(f, 'channel config');
    if (/^(library\/(index|categories)\.json|docs\/shot_plan\.schema\.json|compliance\/requirements\.json|library\/styles\/.*\.json)$/.test(f)) add(f, 'shared config');
    if (/^\.github\/workflows\/(render-project|kaggle-upload|shared-copy-check)\.yml$/.test(f)) add(f, '20-part render / delivery / guard workflow');
  }
  return why;
}
export const DYNAMIC = /import\(\s*[^'"\s)]|require\(\s*[^'"\s)]|readdirSync\(|\$\{[^}]*\}[^'"`\n]*\.(?:m?js|json|py)/;
export function trace(entries = ENTRIES, extra = Object.keys(seeds())) {
  const seen = new Set(), q = [...entries, ...extra].filter((e) => tracked.has(e));
  while (q.length) { const f = q.pop(); if (seen.has(f)) continue; seen.add(f); if (isCode(f) || /\.(json|ya?ml)$/.test(f) && !/^library\/.*\/card\.json$/.test(f)) for (const r of refs(f)) if (!seen.has(r)) q.push(r); }
  return seen;
}
if (process.argv[1].endsWith('trace_deps.mjs')) {
  const need = trace(), all = [...tracked], area = (f) => f.split('/')[0], count = (list) => list.reduce((a, f) => (a[area(f)] = (a[area(f)] ?? 0) + 1, a), {});
  const legacyOnly = all.filter((f) => !need.has(f) && /^(src|assets3d|characters|content|review|docs)\//.test(f)).length;
  const dyn = [...need].filter((f) => isCode(f) && DYNAMIC.test(readFileSync(join(ROOT, f), 'utf8')));
  const rec = {note: 'Trace of files the production pipeline reaches: entry points, imports, python imports, repo paths inside strings and command strings, plus declared runtime seeds (library cards and their source files, productions, channels, shared config, render workflows). A list only: nothing is moved or deleted.', uncertainty: 'LOWER BOUND. Files in this list are needed; files not in it may still be loaded at run time by a computed path. unresolved_dynamic lists the reached code files that build paths or imports at run time, so a human can check them if one of those loads fails. Not traced: shell steps inside .github workflows beyond named paths, and anything loaded from outside the repo.', entries: ENTRIES, seeds: seeds(), unresolved_dynamic: dyn, files_by_area: count([...need]), count: need.size, tracked_total: all.length, files: [...need].sort()};
  writeFileSync(join(ROOT, 'production/REQUIRED.json'), JSON.stringify(rec, null, 1) + '\n');
  console.log('unresolved dynamic loaders:', dyn.length); console.log('required', need.size, 'of', all.length, 'tracked;', JSON.stringify(rec.files_by_area)); console.log('legacy files not reached (src, assets3d, characters, content, review, docs):', legacyOnly);
}
