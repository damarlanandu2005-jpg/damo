// Library core: cards, retrieval, hashes, freezing, versions. Node only, no rendering. Nothing here touches film folders.
import {readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, chmodSync, copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execSync} from 'node:child_process';
import {resolve, relative, join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkSchema} from './settings.mjs';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const LIB = join(ROOT, 'library');
export const sha256 = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
export const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
export const writeJson = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
export const git = (a) => execSync(`git ${a}`, {cwd: ROOT, encoding: 'utf8'}).trim();
const CATS = {character: 'characters', animal: 'animals', object: 'objects', kit: 'kits', material: 'materials'};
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
// Visual approval is a SEPARATE record, stored next to the version folder (library/<cat>/<id>/approvals/v<N>.json), so a frozen version never changes
// when it is approved. The record is bound to the version's manifest hash: if the frozen files ever differ, the approval no longer counts.
export const manifestHash = (dir) => createHash('sha256').update(readFileSync(join(dir, 'MANIFEST.sha256'))).digest('hex');
export const approvalPath = (e) => join(dirname(e.dir), 'approvals', `v${e.version}.json`);
export function approvalStatus(e) {   // {approved, reason}
  const p = approvalPath(e); if (!existsSync(p)) return {approved: false, reason: 'no visual approval recorded'};
  const a = readJson(p); if (a.status !== 'approved') return {approved: false, reason: `visual status is "${a.status}"`};
  if (!isFrozen(e.dir)) return {approved: false, reason: 'version is not frozen'};
  if (verifyFrozen(e.dir).length) return {approved: false, reason: 'approval was given for different files (frozen files no longer match the manifest)'};
  if (a.manifest_sha256 !== manifestHash(e.dir)) return {approved: false, reason: 'approval was given for different files (manifest hash differs)'};
  return {approved: true, reason: 'approved by ' + a.approved_by + ' on ' + a.date, record: a};
}
export const OWNER_VISUAL = 'owner_visual', AGENT_NAME = /claude|agent|bot|auto|gate/i;
export const isOwnerVisual = (a) => !!a && a.basis === OWNER_VISUAL && !!a.approved_by && !AGENT_NAME.test(a.approved_by);   // owner looked at the sheets (Hyderabad method); hash-bound through approvalStatus
export function approve(id, version, {by, note, basis}) {   // a person's decision; refuses unless the version is frozen and technically passed
  const e = find(id, version); if (!isFrozen(e.dir)) throw new Error(`${id} v${version} is not frozen: cannot approve`);
  if (!by || !note) throw new Error('approval needs a name and a note'); if (basis && basis !== OWNER_VISUAL) throw new Error('unknown approval basis ' + basis); if (basis === OWNER_VISUAL && AGENT_NAME.test(by)) throw new Error('an owner_visual approval must be given by the owner (a person), not an agent or tool');
  const card = readJson(join(e.dir, 'card.json')); if (card.validation?.technical?.status !== 'pass') throw new Error(`${id} v${version}: technical validation has not passed`);
  const p = approvalPath(e); mkdirSync(dirname(p), {recursive: true}); writeJson(p, {schema: 1, id, version: e.version, status: 'approved', approved_by: by, ...(basis ? {basis} : {}), date: new Date().toISOString().slice(0, 10), note, manifest_sha256: manifestHash(e.dir)}); return p;
}
export function revokeApproval(id, version, {by, note}) { const e = find(id, version), p = approvalPath(e); if (!existsSync(p)) throw new Error(`${id} v${version} has no approval record to revoke`); if (!by || !note) throw new Error('revocation needs a name and a note'); writeJson(p, {schema: 1, id, version: e.version, status: 'revoked', revoked_by: by, date: new Date().toISOString().slice(0, 10), note}); return p; }
// Production retrieval needs ALL of: frozen, manifest identical, no source drift, technical pass, explicit visual approval.
// previewUnapproved:true (proof scenes / previews only, never a default) waives ONLY the visual-approval condition; the other four still apply.
export function retrieve(id, {version, allowDrift = false, previewUnapproved = false} = {}) {
  const e = find(id, version), card = readJson(join(e.dir, 'card.json'));
  if (!isFrozen(e.dir)) throw new Error(`${id} v${e.version} is a draft (not frozen): not retrievable`);
  const bad = verifyFrozen(e.dir); if (bad.length) throw new Error(`${id} v${e.version} no longer matches its manifest: ${bad.join('; ')}`);
  const drift = sourceDrift(card); if (drift.length && !allowDrift) throw new Error(`${id} v${e.version}: source changed since registration (${drift.join('; ')}); make a new version`);
  if (card.validation?.technical?.status !== 'pass') throw new Error(`${id} v${e.version}: technical validation has not passed`);
  const ap = approvalStatus(e);
  if (!ap.approved && !previewUnapproved) throw new Error(`${id} v${e.version}: not visually approved (${ap.reason}); production retrieval refused. Preview only: pass {previewUnapproved:true}`);
  return {card, dir: e.dir, adapter: join(e.dir, card.adapter), version: e.version, drift, visual_approved: ap.approved, preview_only: !ap.approved};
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
  const rows = allVersions().map((e) => { const c = readJson(join(e.dir, 'card.json')); return {id: e.id, category: e.category, version: e.version, parent: c.parent, frozen: isFrozen(e.dir), technical: c.validation?.technical?.status, visual: isFrozen(e.dir) ? (approvalStatus(e).approved ? 'approved' : 'pending_review') : 'pending_review', path: relative(ROOT, e.dir)}; });
  writeJson(join(LIB, 'index.json'), {schema: 1, note: 'generated by tools/library/cli.mjs index', assets: rows}); return rows;
}

// Card fields every approved asset must carry (blueprint 03_library: name, settings, looks_checked, rules, checks, used_in, tags). Returns a list of problems, empty when fine.
export function cardFieldProblems(card) {
  const P = card.settings === undefined ? [] : checkSchema(card.settings).map((x) => 'settings: ' + x), nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
  if (!nonEmpty(card.name)) P.push('name is empty'); if (!Array.isArray(card.tags) || card.tags.length === 0 || !card.tags.every(nonEmpty)) P.push('tags must be a non-empty list of words');
  if (!Array.isArray(card.used_in)) P.push('used_in must be a list (the films that use the asset)');
  for (const k of ['material', 'light', 'physics', 'sound']) if (!nonEmpty(card.rules?.[k])) P.push(`rules.${k} is empty (material, light reaction, physics, sound name)`);
  if (!card.meta?.check && !card.validation) P.push('no checks recorded'); if (!Array.isArray(card.movements)) P.push('movements must be a list');
  if (!card.meta?.floor_contact && card.meta?.kind !== 'material' && card.category !== 'material' && card.category !== 'kit' && card.category !== 'style') P.push('meta.floor_contact is missing');
  return P;
}
