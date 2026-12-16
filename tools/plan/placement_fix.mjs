#!/usr/bin/env node
// Placement follow-up (blueprint: scene construction, placement, collision/grounding). Detects the placement errors of tools/plan/environment_rules.mjs
// (actor outside the room floor, actor inside furniture, camera inside the cut-away walls) and corrects them with BOUNDED, LOGGED, DETERMINISTIC moves.
//   node tools/plan/placement_fix.mjs <plan.json> [--apply] [--out fixed.json] [--log fix_log.json]
// Rules: at most 3 passes; an actor moves at most 1.2 m, a camera at most 2.5 m, per target; only pos / move.to / camera pos change (never actions, timing, assets).
// Every change is logged with its rule, from, to and distance; the log carries the sha256 of the input and the output plan (same input -> same output).
// A fix is accepted only if it does not add a new validator error elsewhere (bodies overlap, feet skating, ...). Anything not fixed within the bounds is reported as UNRESOLVED and exit code 1: nothing is silently accepted.
import {readFileSync, writeFileSync} from 'node:fs'; import {createHash} from 'node:crypto'; import {join} from 'node:path';
import {ROOT, retrieve} from '../library/lib.mjs'; import {checkEnvironments, inBox, inSolid} from './environment_rules.mjs'; import {validatePlan} from './validate_plan.mjs';
export const LIMITS = {passes: 3, actor_m: 1.2, camera_m: 2.5, margin: 0.3};
const PLACEMENT = /is outside the .* floor|is inside furniture|inside the room walls/;
const sha = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');
const norm = (m) => m.replace(/[-\d.]+/g, '#').replace(/\[[^\]]*\]/g, '[]');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
function nearestFreeSpot(p, L) {   // closest x,z inside the bounds margin that is outside every solid, on a 5 cm grid search around p (deterministic order)
  const m = LIMITS.margin, x0 = L.bounds.x[0] + m, x1 = L.bounds.x[1] - m, z0 = L.bounds.z[0] + m, z1 = L.bounds.z[1] - m, ok = (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && !L.solids.some((s) => inSolid([x, 0, z], s, 0.12 + 0.03));
  let best = null; for (let r = 0; r <= LIMITS.actor_m + 1e-9; r += 0.05) { for (let a = 0; a < 72; a++) { const x = p[0] + r * Math.cos(a * Math.PI / 36), z = p[2] + r * Math.sin(a * Math.PI / 36); if (ok(x, z)) { const c = [+x.toFixed(3), p[1], +z.toFixed(3)]; if (!best || dist(c, p) < dist(best, p) - 1e-9) best = c; } } if (best) break; }
  return best;
}
export function fixPlacement(plan, {loadCard = (a) => retrieve(a.id, {version: a.version}).card, validate = (p) => validatePlan(p, {lenient: true}).errors} = {}) {
  const input_sha256 = sha(plan), P = structuredClone(plan), changes = [], cards = {}; for (const a of P.assets ?? []) { try { cards[a.as] = {card: loadCard(a)}; } catch { cards[a.as] = {card: {meta: {}}}; } }
  const placementErrors = (p) => checkEnvironments(p, cards).errors.filter((e) => PLACEMENT.test(e)), before = placementErrors(P);
  if (!before.length) return {ok: true, changed: false, input_sha256, output_sha256: input_sha256, passes: 0, changes, unresolved: [], plan: P};
  const baseline = new Set(validate(plan).filter((e) => !PLACEMENT.test(e)).map(norm));
  for (let pass = 1; pass <= LIMITS.passes && placementErrors(P).length; pass++) {
    for (const sc of P.scenes ?? []) { const kit = sc.environment && P.assets.find((a) => a.id === sc.environment), L = kit && cards[kit.as]?.card.meta?.layout; if (!L) continue;
      for (const id of sc.shots ?? []) { const sh = P.shots.find((s) => s.id === id); if (!sh) continue;
        for (const ac of sh.actors ?? []) { const asset = P.assets.find((a) => a.as === ac.as); if (cards[ac.as]?.card.meta?.kind !== 'character' || asset?.id === sc.environment) continue;
          for (const [label, get, set] of [['pos', () => ac.pos, (v) => { ac.pos = v; }], ...(ac.move ? [['move.to', () => ac.move.to, (v) => { ac.move.to = v; }]] : [])]) { const p = get(); if (inBox(p, L.bounds, 0.25) && !L.solids.some((s) => inSolid(p, s))) continue;
            const to = nearestFreeSpot(p, L); const rule = !inBox(p, L.bounds, 0.25) ? 'actor outside the floor: moved to the nearest free spot inside the room' : 'actor inside furniture: moved to the nearest free spot outside it';
            if (!to) { changes.push({pass, shot: id, target: `${ac.as}.${label}`, rule, from: p, to: null, result: 'no free spot within ' + LIMITS.actor_m + ' m'}); continue; }
            set(to); changes.push({pass, shot: id, target: `${ac.as}.${label}`, rule, from: p, to, distance_m: +dist(p, to).toFixed(3)}); } }
        const c = sh.camera; for (const k of ['from', 'to']) { const cp = c?.[k]?.pos; if (!cp) continue;
          if (inBox([cp[0], 0, cp[2]], L.bounds, -0.05) && cp[2] < L.camera_front_z && cp[1] < 2.7) { const nz = +(L.camera_front_z + 0.15).toFixed(3), d = Math.abs(nz - cp[2]);
            if (d > LIMITS.camera_m) { changes.push({pass, shot: id, target: `camera.${k}`, rule: 'camera inside the walls', from: cp, to: null, result: `needs ${d.toFixed(2)} m, limit ${LIMITS.camera_m} m`}); continue; }
            c[k].pos = [cp[0], cp[1], nz]; changes.push({pass, shot: id, target: `camera.${k}`, rule: 'camera inside the walls: moved to the open side, look-at unchanged', from: cp, to: c[k].pos, distance_m: +d.toFixed(3)}); } } } }
  }
  const unresolved = placementErrors(P); let regress = validate(P).filter((e) => !PLACEMENT.test(e)).map(norm).filter((e) => !baseline.has(e));
  if (regress.length) unresolved.push(...regress.map((e) => 'the correction would add a new problem elsewhere: ' + e));
  const ok = !unresolved.length, out = ok ? P : plan;   // a correction that leaves the plan broken is not applied
  return {ok, changed: ok, input_sha256, output_sha256: sha(out), passes: Math.max(0, ...changes.map((c) => c.pass)), limits: LIMITS, changes, unresolved, plan: out};
}
if (process.argv[1].endsWith('placement_fix.mjs')) {
  const a = process.argv.slice(2), file = a[0], arg = (n) => { const i = a.indexOf(n); return i > 0 ? a[i + 1] : null; };
  if (!file) { console.error('usage: placement_fix.mjs <plan.json> [--apply] [--out fixed.json] [--log fix_log.json]'); process.exit(2); }
  const plan = JSON.parse(readFileSync(file, 'utf8')), r = fixPlacement(plan), {plan: fixed, ...log} = r;
  if (arg('--log')) writeFileSync(arg('--log'), JSON.stringify({plan: file, ...log}, null, 1) + '\n');
  for (const c of r.changes) console.log(`pass ${c.pass} ${c.shot} ${c.target}: ${c.rule}${c.to ? ` ${JSON.stringify(c.from.map((v) => +v.toFixed(2)))} -> ${JSON.stringify(c.to.map((v) => +v.toFixed(2)))} (${c.distance_m} m)` : ' -> ' + c.result}`);
  r.unresolved.forEach((m) => console.log('UNRESOLVED ' + m));
  if (r.changed) { const dest = a.includes('--apply') ? file : arg('--out'); if (dest) { writeFileSync(dest, JSON.stringify(fixed, null, 2) + '\n'); console.log('wrote ' + dest); } else console.log('(dry run: use --apply or --out to write)'); }
  console.log(r.ok ? (r.changes.length ? `placement fixed in ${r.passes} pass(es), ${r.changes.length} change(s)` : 'placement ok, nothing to fix') : `placement NOT fixed: ${r.unresolved.length} unresolved`); process.exit(r.ok ? 0 : 1);
}
