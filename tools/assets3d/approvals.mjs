#!/usr/bin/env node
// Owner-look approval for reusable 3D assets that are plain code in assets3d/ (the Hyderabad method: the owner looks, nothing else is needed).
// An "asset" = a file under assets3d/ that a film really imports (found with esbuild's import graph, so nothing is guessed). Its hash covers the file AND everything
// it imports (outside node_modules), so any relevant change makes the approval CHANGED and the owner looks again. Unchanged approved assets are never shown again.
//   node tools/assets3d/approvals.mjs check <project> [--strict]      list NEW / CHANGED / APPROVED assets the film uses (what the owner still has to look at); --strict exits 1 if any is not APPROVED
//   node tools/assets3d/approvals.mjs approve <project> <assets3d/file.js ...|--all> --by "<owner>" --note "<text>"   the owner's decision; an agent or tool name is refused
//   node tools/assets3d/approvals.mjs revoke <assets3d/file.js> --by "<owner>" --note "<text>"
// Records: assets3d/APPROVED.json (committed). This does not replace the library path (owner_visual in the library, CK-22); it is the same rule for code assets.
import {readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync} from 'node:fs'; import {resolve, dirname, join, relative} from 'node:path'; import {tmpdir} from 'node:os'; import {createHash} from 'node:crypto'; import {execFileSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), AGENT = /claude|agent|bot|auto|gate/i, REG = 'assets3d/APPROVED.json', sha = (b) => createHash('sha256').update(b).digest('hex');
const sh = (f) => sha(readFileSync(f));
// -> {name: {hash, files[]}} for every assets3d/ file in the film's import graph
export function assetsOf({cwd, entry, flags = [], repo = REPO}) {
  const tmp = mkdtempSync(join(tmpdir(), 'a3d-')), meta = join(tmp, 'meta.json');
  try { execFileSync(join(cwd, 'node_modules/.bin/esbuild'), [entry, '--bundle', ...flags, '--define:SCALE=1', `--metafile=${meta}`, `--outfile=${join(tmp, 'o.js')}`, '--log-level=error'], {cwd, stdio: ['ignore', 'ignore', 'inherit']}); } catch { throw new Error('esbuild could not bundle the film (npm ci in the film folder first)'); }
  const inputs = JSON.parse(readFileSync(meta, 'utf8')).inputs; rmSync(tmp, {recursive: true, force: true});
  const rel = (k) => relative(repo, resolve(cwd, k)), ok = (k) => !rel(k).split('/').includes('node_modules'), out = {};
  for (const k of Object.keys(inputs)) { const name = rel(k); if (!name.startsWith('assets3d/') || name === REG) continue;
    const seen = new Set(), walk = (x) => { if (seen.has(x) || !inputs[x] || !ok(x)) return; seen.add(x); for (const i of inputs[x].imports) walk(i.path); }; walk(k);
    const files = [...seen].map(rel).sort(); out[name] = {files, hash: sha(files.map((f) => f + ':' + sh(join(repo, f))).join('\n'))}; }
  return out;
}
export const load = (repo = REPO) => (existsSync(join(repo, REG)) ? JSON.parse(readFileSync(join(repo, REG), 'utf8')) : {schema: 1, assets: {}});
export function states(found, reg) { return Object.fromEntries(Object.entries(found).map(([n, a]) => { const r = reg.assets[n]; return [n, !r || r.status === 'revoked' ? 'NEW' : r.hash === a.hash ? 'APPROVED' : 'CHANGED']; })); }
export function approve(found, names, {by, note, repo = REPO, today = new Date().toISOString().slice(0, 10)}) {
  if (!by || !note) throw new Error('--by and --note are required'); if (AGENT.test(by)) throw new Error('an approval must be given by the owner (a person), not an agent or tool');
  const reg = load(repo); for (const n of names) { if (!found[n]) throw new Error(n + ' is not an assets3d file this film uses'); reg.assets[n] = {status: 'approved', basis: 'owner_visual', hash: found[n].hash, approved_by: by, date: today, note}; }
  writeFileSync(join(repo, REG), JSON.stringify(reg, null, 1) + '\n'); return names.length;
}
export function revoke(name, {by, note, repo = REPO}) { if (!by || !note) throw new Error('--by and --note are required'); const reg = load(repo); if (!reg.assets[name]) throw new Error(name + ' has no approval'); reg.assets[name] = {...reg.assets[name], status: 'revoked', revoked_by: by, note}; writeFileSync(join(repo, REG), JSON.stringify(reg, null, 1) + '\n'); }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, proj, ...r] = process.argv.slice(2), g = (k) => (r.includes(k) ? r[r.indexOf(k) + 1] : undefined);
  try {
    if (cmd === 'revoke') { revoke(proj, {by: g('--by'), note: g('--note')}); console.log('revoked', proj); process.exit(0); }
    const {loadConfig} = await import('../render3d/config.mjs'), C = loadConfig(proj), found = assetsOf({cwd: resolve(REPO, C.folder), entry: C.entry, flags: C.esbuild_flags}), st = states(found, load());
    if (cmd === 'approve') { const names = r.includes('--all') ? Object.keys(found) : r.filter((x) => x.startsWith('assets3d/')); console.log('approved', approve(found, names, {by: g('--by'), note: g('--note')}), 'asset(s)'); }
    else { for (const [n, s] of Object.entries(st).filter(([, s]) => s !== 'APPROVED')) console.log(s, n); const c = (s) => Object.values(st).filter((x) => x === s).length; console.log(`APPROVED ${c('APPROVED')}  CHANGED ${c('CHANGED')}  NEW ${c('NEW')}  (only NEW and CHANGED need the owner's look)`); if (r.includes('--strict') && (c('CHANGED') || c('NEW'))) process.exit(1); }
  } catch (e) { console.error('ERROR ' + e.message); process.exit(1); }
}
