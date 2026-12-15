#!/usr/bin/env node
// Check tracker: records the three mandatory rounds (1 alone, 2 in scene, 3 moving) for every asset, scene, shot and camera move.
// A record belongs to one exact subject (asset manifest hash, or a hash of the scene/shot/camera plan). If the subject changes, the record is STALE and the gate fails.
//   node tools/checks/tracker.mjs record <kind> <id> --round 1|2|3 --result pass|fail --builder <who> --reviewer <who> --evidence a.jpg,b.json --subject <sha256|asset> [--issue "HIGH: text"] [--note text]
//   node tools/checks/tracker.mjs repair <kind> <id> --round N --text "what was changed"
//   node tools/checks/tracker.mjs status <kind> <id>       print state
//   node tools/checks/tracker.mjs gate <kind> <id>         exit 0 only if rounds 1,2,3 passed in order, independently reviewed, evidence present, subject unchanged
// kinds: asset scene shot camera. Rules: a round cannot pass before the previous one; the reviewer must differ from the builder; a pass needs evidence files that exist
// (their sha256 is stored); a round that fails 3 times is BLOCKED and needs a repair note before one more attempt; a HIGH or CRITICAL issue cannot be recorded with a pass.
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const RULESET = 'checks-1';
export const KINDS = ['asset', 'scene', 'shot', 'camera'], ROUND_NAMES = {1: 'alone', 2: 'in_scene', 3: 'moving'}, MAX_ATTEMPTS = 3;
const sha = (b) => createHash('sha256').update(b).digest('hex');
export const recPath = (kind, id, root = ROOT) => join(root, 'checks/records', kind, id + '.json');
export function assetSubject(id, root = ROOT, version = null) {   // version given: that exact frozen version; else the newest   // manifest hash of the newest frozen version of a library asset
  const find = (cat) => join(root, 'library', cat, id); for (const cat of ['animals', 'characters', 'objects', 'kits', 'materials', 'effects', 'styles', 'sounds']) {
    const d = find(cat); if (!existsSync(d)) continue; const vs = []; for (let v = 1; v < 50; v++) if (existsSync(join(d, 'v' + v, 'MANIFEST.sha256'))) vs.push(v); if (!vs.length) throw new Error(id + ' has no frozen version');
    const v = version ?? Math.max(...vs); if (!vs.includes(+v)) throw new Error(`${id} v${v} is not frozen`); return `${id}@${v}:` + sha(readFileSync(join(d, 'v' + v, 'MANIFEST.sha256')));
  } throw new Error('asset not found in library: ' + id);
}
export const load = (kind, id, root = ROOT) => { const p = recPath(kind, id, root); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {schema: 1, ruleset: RULESET, kind, id, subject: null, rounds: {1: [], 2: [], 3: []}, repairs: []}; };
const save = (r, root = ROOT) => { const p = recPath(r.kind, r.id, root); mkdirSync(dirname(p), {recursive: true}); writeFileSync(p, JSON.stringify(r, null, 1) + '\n'); };
export function state(r, subjectNow = null, root = ROOT) {   // returns {ok, reasons[], per_round}
  const reasons = [], per = {};
  for (const n of [1, 2, 3]) { const a = r.rounds[n], last = a[a.length - 1]; per[n] = !a.length ? 'not_run' : last.result === 'pass' ? 'pass' : a.filter((x) => x.result === 'fail').length >= MAX_ATTEMPTS && !r.repairs.some((p) => p.round === n && p.after_attempt >= a.length) ? 'blocked' : 'fail'; }
  for (const n of [1, 2, 3]) if (per[n] !== 'pass') reasons.push(`round ${n} (${ROUND_NAMES[n]}): ${per[n]}`);
  if (subjectNow && r.subject !== subjectNow) reasons.push(`STALE: subject changed (${r.subject} -> ${subjectNow})`);
  for (const n of [1, 2, 3]) for (const x of r.rounds[n]) if (x.result === 'pass') { if (x.builder === x.reviewer) reasons.push(`round ${n}: reviewer is the builder`); for (const e of x.evidence) if (!existsSync(join(root, e.path)) || sha(readFileSync(join(root, e.path))) !== e.sha256) reasons.push(`round ${n}: evidence missing or changed: ${e.path}`); }
  for (let n = 2; n <= 3; n++) if (per[n] === 'pass' && per[n - 1] !== 'pass') reasons.push(`round ${n} passed before round ${n - 1}`);
  return {ok: !reasons.length, reasons, per_round: per};
}
export function record(kind, id, o, root = ROOT) {
  if (!KINDS.includes(kind)) throw new Error('kind must be one of ' + KINDS); const n = +o.round; if (![1, 2, 3].includes(n)) throw new Error('round must be 1, 2 or 3');
  if (!['pass', 'fail'].includes(o.result)) throw new Error('result must be pass or fail'); if (!o.builder || !o.reviewer) throw new Error('builder and reviewer are required');
  const r = load(kind, id, root); let subject = o.subject; if (subject === 'asset') subject = assetSubject(id, root); if (!subject) throw new Error('subject hash required');
  if (r.subject && r.subject !== subject && (r.history?.length ?? 0) >= MAX_ATTEMPTS) throw new Error(`${kind} ${id} has already been revised ${MAX_ATTEMPTS} times after failed checks: blocked, the owner decides (a new subject does not reset this)`);
  if (r.subject && r.subject !== subject) { r.rounds = {1: [], 2: [], 3: []}; r.repairs = []; r.history = [...(r.history ?? []), {superseded_subject: r.subject, date: new Date().toISOString()}]; }   // new subject: earlier rounds no longer count
  r.subject = subject;
  if (n > 1 && r.rounds[n - 1].at(-1)?.result !== 'pass') throw new Error(`round ${n - 1} has not passed yet`);
  const a = r.rounds[n], fails = a.filter((x) => x.result === 'fail').length;
  if (a.at(-1)?.result === 'pass') throw new Error(`round ${n} already passed for this subject; change the subject to run it again`);
  if (fails >= MAX_ATTEMPTS && !r.repairs.some((p) => p.round === n && p.after_attempt >= a.length)) throw new Error(`round ${n} is BLOCKED after ${MAX_ATTEMPTS} failed attempts: record a repair first`);
  const issues = (o.issues ?? []).map((t) => ({severity: (/^(CRITICAL|HIGH|MEDIUM|LOW)\b/.exec(t) ?? [, 'MEDIUM'])[1], text: t}));
  if (o.result === 'pass' && issues.some((i) => ['HIGH', 'CRITICAL'].includes(i.severity))) throw new Error('a HIGH or CRITICAL issue cannot be recorded with a pass');
  const evidence = (o.evidence ?? []).map((p) => { const f = join(root, p); if (!existsSync(f)) throw new Error('evidence file missing: ' + p); return {path: p, sha256: sha(readFileSync(f))}; });
  if (o.result === 'pass' && !evidence.length) throw new Error('a pass needs at least one evidence file');
  if (o.result === 'pass' && o.builder === o.reviewer) throw new Error('the reviewer must not be the builder');
  a.push({attempt: a.length + 1, round: n, name: ROUND_NAMES[n], result: o.result, builder: o.builder, reviewer: o.reviewer, evidence, issues, note: o.note ?? '', ruleset: RULESET, date: new Date().toISOString()});
  save(r, root); return r;
}
export function repair(kind, id, o, root = ROOT) { const r = load(kind, id, root), n = +o.round; r.repairs.push({round: n, after_attempt: r.rounds[n].length, text: o.text, date: new Date().toISOString()}); save(r, root); return r; }
export function gate(kind, id, subjectNow = null, root = ROOT) { return state(load(kind, id, root), subjectNow, root); }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, kind, id, ...rest] = process.argv.slice(2), o = {issues: []};
  for (let i = 0; i < rest.length; i += 2) { const k = rest[i].replace(/^--/, ''), v = rest[i + 1]; if (k === 'issue') o.issues.push(v); else if (k === 'evidence') o.evidence = v.split(','); else o[k] = v; }
  try {
    if (cmd === 'record') { const r = record(kind, id, o); console.log('recorded', kind, id, 'round', o.round, o.result, JSON.stringify(state(r, null, ROOT).per_round)); }
    else if (cmd === 'repair') { repair(kind, id, o); console.log('repair recorded'); }
    else if (cmd === 'status' || cmd === 'gate') { const sNow = o.subject === 'asset' ? assetSubject(id) : o.subject ?? null, s = gate(kind, id, sNow); console.log(JSON.stringify(s, null, 1)); if (cmd === 'gate' && !s.ok) process.exit(1); }
    else { console.error('usage: record|repair|status|gate <kind> <id> ...'); process.exit(2); }
  } catch (e) { console.error('REFUSED: ' + e.message); process.exit(1); }
}
