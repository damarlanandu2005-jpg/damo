// Library core: cards, retrieval, hashes, freezing, versions. Node only, no rendering. Nothing here touches film folders.
import {readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, chmodSync, copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execSync} from 'node:child_process';
import {resolve, relative, join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const LIB = join(ROOT, 'library');
export const sha256 = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
export const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
export const writeJson = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
export const git = (a) => execSync(`git ${a}`, {cwd: ROOT, encoding: 'utf8'}).trim();
const CATS = {character: 'characters', animal: 'animals', object: 'objects'};
export const dirOf = (cat, id, ver) => join(LIB, CATS[cat], id, `v${ver}`);
export function allVersions() {   // every {id, category, version, dir} that exists on disk
  const out = [];
  for (const [cat, folder] of Object.entries(CATS)) { const base = join(LIB, folder); if (!existsSync(base)) continue;
    for (const id of readdirSync(base)) { const d = join(base, id); if (!statSync(d).isDirectory()) continue;
      for (const v of readdirSync(d)) { const m = /^v(\d+)$/.exec(v); if (m) out.push({id, category: cat, version: +m[1], dir: join(d, v)}); } } }
  return out.sort((a, b) => a.id.localeCompare(b.id) || a.version - b.version);
}
export const find = (id, version) => { const l = allVersions().filter((x) => x.id === id); if (!l.length) throw new Error(`library: unknown asset "${id}"`); const v = version ?? Math.max(...l.map((x) => x.version)); const e = l.find((x) => x.version === v); if (!e) throw new Error(`library: ${id} has no version ${v}`); return e; };
export const isFrozen = (dir) => existsSync(join(dir, 'MANIFEST.sha256'));
// every file below dir except MANIFEST itself, as "sha256  relative/path" lines, sorted
export function manifestLines(dir) {
  const files = []; const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n !== 'MANIFEST.sha256') files.push(p); } }; walk(dir);
  return files.map((p) => `${sha256(p)}  ${relative(dir, p)}`).sort((a, b) => a.split('  ')[1].localeCompare(b.split('  ')[1]));
}
export function verifyFrozen(dir) {   // [] = identical to the day it was frozen; otherwise the list of differences
  const want = readFileSync(join(dir, 'MANIFEST.sha256'), 'utf8').trim().split('\n'), have = manifestLines(dir), bad = [];
  for (const l of want) if (!have.includes(l)) bad.push('changed or missing: ' + l.split('  ')[1]);
  for (const l of have) if (!want.includes(l) && !want.some((w) => w.split('  ')[1] === l.split('  ')[1])) bad.push('added: ' + l.split('  ')[1]);
  return bad;
}
export function freeze(id, version) {
  const e = find(id, version); if (isFrozen(e.dir)) throw new Error(`${id} v${version} is already frozen`);
  const card = readJson(join(e.dir, 'card.json')); if (card.validation?.technical?.status !== 'pass') throw new Error(`${id} v${version}: technical validation has not passed; not freezing`);
  writeFileSync(join(e.dir, 'MANIFEST.sha256'), manifestLines(e.dir).join('\n') + '\n');
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else chmodSync(p, 0o444); } }; walk(e.dir);
  return e;
}
// source drift: files the card points at must still be the ones that were registered
export function sourceDrift(card) {
  const bad = []; for (const f of [...card.source.files, ...card.dependencies.files]) { const p = join(ROOT, f.path); if (!existsSync(p)) bad.push(`missing ${f.path}`); else if (sha256(p) !== f.sha256) bad.push(`changed ${f.path}`); }
  return bad;
}
export function retrieve(id, {version, allowDrift = false} = {}) {
  const e = find(id, version), card = readJson(join(e.dir, 'card.json'));
  if (!isFrozen(e.dir)) throw new Error(`${id} v${e.version} is a draft (not frozen): not retrievable`);
  const bad = verifyFrozen(e.dir); if (bad.length) throw new Error(`${id} v${e.version} no longer matches its manifest: ${bad.join('; ')}`);
  const drift = sourceDrift(card); if (drift.length && !allowDrift) throw new Error(`${id} v${e.version}: source changed since registration (${drift.join('; ')}); make a new version`);
  return {card, dir: e.dir, adapter: join(e.dir, card.adapter), version: e.version, drift};
}
export function newVersion(id, from) {
  const src = find(id, from), all = allVersions().filter((x) => x.id === id), next = Math.max(...all.map((x) => x.version)) + 1, dest = join(dirname(src.dir), `v${next}`);
  if (existsSync(dest)) throw new Error(`${dest} exists`);   // never writes into an existing version
  mkdirSync(dest, {recursive: true}); copyFileSync(join(src.dir, 'adapter.js'), join(dest, 'adapter.js'));
  const c = readJson(join(src.dir, 'card.json'));
  Object.assign(c, {version: next, parent: from, validation: {technical: {status: 'not_run'}, visual: {status: 'pending_review', approved: false, notes: []}}, evidence: {}, issues: [], repair_history: [{date: new Date().toISOString().slice(0, 10), version: next, entry: `draft created from v${from}; v${from} untouched`}]});
  writeJson(join(dest, 'card.json'), c); return {dir: dest, version: next};
}
export function writeIndex() {
  const rows = allVersions().map((e) => { const c = readJson(join(e.dir, 'card.json')); return {id: e.id, category: e.category, version: e.version, parent: c.parent, frozen: isFrozen(e.dir), technical: c.validation?.technical?.status, visual: c.validation?.visual?.status, path: relative(ROOT, e.dir)}; });
  writeJson(join(LIB, 'index.json'), {schema: 1, note: 'generated by tools/library/cli.mjs index', assets: rows}); return rows;
}
