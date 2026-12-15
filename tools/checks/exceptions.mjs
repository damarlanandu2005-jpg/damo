#!/usr/bin/env node
// Documented exceptions: lets a production plan use an asset that has no complete 3-round record, ONLY with a written owner approval.
// File checks/exceptions.json (committed, so every exception is visible in review): [{asset, subject, reason, approved_by, approved_on, expires}]
// An exception is valid only if: subject = the asset's exact frozen manifest hash (so a changed asset loses it), approved_by names a person (not an agent), expires is today or later and at most 30 days after approved_on.
//   node tools/checks/exceptions.mjs add <asset_id> <version> --reason "..." --approved-by "<owner name>" [--days 14]
//   node tools/checks/exceptions.mjs list
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs'; import {join, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
import {ROOT, assetSubject} from './tracker.mjs';
const file = (root) => join(root, 'checks/exceptions.json'), AGENT = /claude|agent|bot|auto|gate/i;
export const loadExceptions = (root = ROOT) => (existsSync(file(root)) ? JSON.parse(readFileSync(file(root), 'utf8')) : []);
export function findException(asset, subject, today, root = ROOT) {
  if (!subject) return null;
  return loadExceptions(root).find((e) => e.asset === asset && e.subject === subject && e.approved_by && !AGENT.test(e.approved_by) && e.reason && e.expires >= today && (Date.parse(e.expires) - Date.parse(e.approved_on)) / 864e5 <= 30) ?? null;
}
export function addException(asset, version, {reason, approvedBy, days = 14, root = ROOT, today = new Date().toISOString().slice(0, 10)}) {
  if (!reason || !approvedBy) throw new Error('--reason and --approved-by are required'); if (AGENT.test(approvedBy)) throw new Error('approved_by must be the owner (a person), not an agent or tool'); if (days > 30) throw new Error('an exception lasts at most 30 days');
  const list = loadExceptions(root), e = {asset, subject: assetSubject(asset, root, version), reason, approved_by: approvedBy, approved_on: today, expires: new Date(Date.parse(today) + days * 864e5).toISOString().slice(0, 10)};
  mkdirSync(dirname(file(root)), {recursive: true}); writeFileSync(file(root), JSON.stringify([...list, e], null, 1) + '\n'); return e;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, id, ver, ...r] = process.argv.slice(2), g = (k) => (r.includes(k) ? r[r.indexOf(k) + 1] : undefined);
  try { if (cmd === 'add') console.log(addException(id, +ver, {reason: g('--reason'), approvedBy: g('--approved-by'), days: +(g('--days') ?? 14)})); else console.log(JSON.stringify(loadExceptions(), null, 1)); } catch (e) { console.error('ERROR ' + e.message); process.exit(1); }
}
