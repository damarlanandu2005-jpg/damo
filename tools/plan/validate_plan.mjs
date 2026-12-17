#!/usr/bin/env node
// Shot-plan validator. A plan is the one shared language between planning, the scene builder, the camera and the checks (spec: docs/SHOT_PLAN.md).
//   node tools/plan/validate_plan.mjs <plan.json> [--lenient] [--json]     exit 1 on any ERROR
// ERROR = the film would be wrong. WARN = a human should look. A missing, incomplete or stale 3-round record is an ERROR (strict is the default); --lenient makes it a WARN and is only for sketching, pipelines must not use it.
import {readFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {createRequire} from 'node:module';
import {retrieve, ROOT, find as findAsset, approvalStatus, isOwnerVisual} from '../library/lib.mjs'; import {resolve as resolveSettings} from '../library/settings.mjs';
import {load as loadRecord, state as recState, assetSubject} from '../checks/tracker.mjs';
import {findException} from '../checks/exceptions.mjs';
import {check as schemaCheck} from './schema_check.mjs';
import {planSubjects} from './subjects.mjs';
import {engineCompat} from '../engines/compat.mjs';
import {checkEnvironments} from './environment_rules.mjs'; import {checkPlanLook} from '../look/look.mjs';
const THREE = createRequire(join(ROOT, 'tools/library/package.json'))('three');
const num3 = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'number' && Number.isFinite(x));
const SAFE = {left: 0.04, right: 0.88, top: 0.04, bottom: 0.78};   // Shorts app covers the bottom fifth and a strip on the right (blueprint 01_look.md)
export function validatePlan(plan, {lenient = false, root = ROOT, today = new Date().toISOString().slice(0, 10)} = {}) {   // STRICT by default: an asset without a complete, fresh 3-round record is an ERROR. lenient is for sketching only; production pipelines must not use it
  const E = [], W = [], err = (m) => E.push(m), warn = (m) => W.push(m);
  if (![1, 2].includes(plan.schema)) err('schema must be 1 or 2'); for (const k of ['id', 'fps', 'size', 'assets', 'world', 'shots']) if (!(k in plan)) err('missing "' + k + '"'); if (E.length) return {errors: E, warnings: W};
  { const sch = JSON.parse(readFileSync(join(ROOT, 'docs/shot_plan.schema.json'), 'utf8')); for (const m of schemaCheck(sch, plan)) err('schema: ' + m); if (E.length) return {errors: E, warnings: W}; }
  if (!(plan.fps > 0) || !Array.isArray(plan.size) || plan.size.length !== 2) err('fps/size wrong'); const [PW, PH] = plan.size, aspect = PW / PH;
  const assets = {};
  for (const a of plan.assets) {
    if (assets[a.as]) { err(`duplicate asset name "${a.as}"`); continue; }
    let r; try { r = retrieve(a.id, {version: a.version}); } catch (e) { err(`asset ${a.id}@${a.version} not retrievable for production: ${e.message}`); continue; }
    const sr = resolveSettings(r.card.settings, a.settings); for (const m of sr.errors) err(`asset ${a.as} (${a.id}@${a.version}): ${m}`);   // settings must be declared by this exact version and inside its domain
    const card = r.card, size = card.meta.size_m, tech = (() => { try { return JSON.parse(readFileSync(join(r.dir, 'evidence/technical.json'), 'utf8')); } catch { return null; } })();
    const gait = {}; for (const m of tech?.movement ?? []) for (const c of m.checks ?? []) if (c.name === 'gait:speed_measured_mps' && typeof c.value === 'number') gait[m.name] = c.value;
    assets[a.as] = {card, names: new Set(['rest', 'idle', ...(card.movements ?? []).map((m) => m.name)]), radius: 0.4 * Math.max(size.min[0], size.min[2]), height: size.max[1], gait};
    let rec = null; try { rec = loadRecord('asset', a.id, root); } catch {}
    const subj = (() => { try { return assetSubject(a.id, ROOT, a.version); } catch { return null; } })();
    const st = rec?.rounds ? recState(rec, subj) : null;
    const ownerOk = (() => { try { return isOwnerVisual(approvalStatus(findAsset(a.id, a.version)).record); } catch { return false; } })();   // approved by the owner for this exact manifest hash
    if (ownerOk && !(st && st.ok)) { /* owner_visual approval: the owner's own look replaces the AI rounds */ }
    else if (!st || !st.ok) {
      const why = st ? st.reasons.join('; ') : 'no record', ex = findException(a.id, subj, today, root);
      if (ex) warn(`asset ${a.id}@${a.version}: EXCEPTION in use (${why}); approved by ${ex.approved_by} on ${ex.approved_on}, expires ${ex.expires}: ${ex.reason}`);
      else (lenient ? warn : err)(`asset ${a.id}@${a.version}: no complete 3-round check record (${why}); review it (tools/checks/review_bundle.mjs) or ask the owner for a documented exception`);
    }
  }
  let prevEnd = 0; const seenShots = new Set(), total = plan.shots.at(-1)?.end ?? 0;
  if (plan.format === 'long') { if (total > 600) err(`film is ${total}s, even a long film is at most 10 minutes here`); } else if (total > 60) err(`film is ${total}s, a Short is at most 60s`); else if (total > 58) warn(`film is ${total}s, close to the 60s limit`);
  const proj = (cam, p) => { const v = new THREE.Vector3(...p).project(cam); return {x: (v.x + 1) / 2, y: (1 - v.y) / 2, z: v.z}; };
  const STYLE = JSON.parse(readFileSync(join(ROOT, 'library/styles/damo_look.json'), 'utf8'));   // the same lens as the film page
  for (const sh of plan.shots) {
    const at = `shot ${sh.id}`; if (seenShots.has(sh.id)) err(`duplicate shot id ${sh.id}`); seenShots.add(sh.id);
    if (!(sh.end > sh.start)) err(`${at}: end must be after start`); if (Math.abs(sh.start - prevEnd) > 1e-6) err(`${at}: starts at ${sh.start}, previous shot ended at ${prevEnd} (shots must follow each other, no gap or overlap)`); prevEnd = sh.end;
    const dur = sh.end - sh.start; if (dur < 1) warn(`${at}: only ${dur}s (a new picture every 2-3 s is the rule, under 1s is a flash)`); if (dur > 6) warn(`${at}: ${dur}s long; the look rule is a new picture every 2-3 s`);
    const c = sh.camera; if (!c || !num3(c.from?.pos) || !num3(c.from?.look) || !num3(c.to?.pos) || !num3(c.to?.look)) { err(`${at}: camera needs from/to with pos and look as [x,y,z]`); continue; }
    const move = Math.hypot(...c.from.pos.map((v, i) => c.to.pos[i] - v)) + Math.hypot(...c.from.look.map((v, i) => c.to.look[i] - v));
    if (move < 1e-6) warn(`${at}: camera does not move (blueprint: always gently moving)`); const speed = move / dur; if (speed > 6) err(`${at}: camera moves ${speed.toFixed(1)} units/s, too fast`);
    if (Math.min(c.from.pos[1], c.to.pos[1]) < 0.3) err(`${at}: camera below 0.3 m, it would be at the floor`);
    const cam = new THREE.PerspectiveCamera(STYLE.camera.fov, aspect, STYLE.camera.near, STYLE.camera.far), actors = (sh.actors ?? []), names = new Set();
    const at2 = (a, k) => a.move ? a.pos.map((v, i) => v + (a.move.to[i] - v) * k) : a.pos;
    for (const a of actors) {
      const A = assets[a.as]; if (!A) { if (plan.engine === 'python2d' || plan.authoring === 'engine') { names.add(a.as); continue; } err(`${at}: actor "${a.as}" is not in plan.assets`); continue; }   // engine A draws its own 2D characters (production.cast_2d); engine-authored films own their actors if (names.has(a.as)) err(`${at}: actor "${a.as}" listed twice`); names.add(a.as);
      if (!num3(a.pos) || (a.move && !num3(a.move.to))) { err(`${at}: ${a.as} pos/move.to must be [x,y,z]`); continue; } if (Math.abs(a.pos[1]) > 1e-6 || (a.move && Math.abs(a.move.to[1]) > 1e-6)) err(`${at}: ${a.as} must stand on y = 0`);
      if (!a.actions?.length || a.actions[0].at !== 0) err(`${at}: ${a.as} needs actions starting at 0`);
      for (const x of a.actions ?? []) { if (!(x.at >= 0 && x.at < dur)) err(`${at}: ${a.as} action ${x.name} at ${x.at} is outside the shot`); if (!A.names.has(x.name)) warn(`${at}: ${a.as} action "${x.name}" is not in the card's movement list (checked again at render time)`); }
      if (a.move) {   // walking speed must match the gait, else the feet skate
        const d = Math.hypot(a.move.to[0] - a.pos[0], a.move.to[2] - a.pos[2]), v = d / dur, act = a.actions.at(-1).name, g = A.gait[act];
        if (!['walk', 'run'].includes(act)) warn(`${at}: ${a.as} moves ${d.toFixed(1)} m while doing "${act}"`); else if (g && (v < 0.6 * g || v > 1.5 * g)) err(`${at}: ${a.as} ${act} covers ${v.toFixed(2)} m/s but the measured ${act} gait is ${g.toFixed(2)} m/s: feet would skate`);
      }
    }
    for (let i = 0; i < actors.length; i++) for (let j = i + 1; j < actors.length; j++) {   // nobody walks through anybody
      const A = actors[i], B = actors[j], RA = assets[A.as], RB = assets[B.as]; if (!RA || !RB || !num3(A.pos) || !num3(B.pos)) continue; let min = 1e9;
      for (let k = 0; k <= 20; k++) { const p = at2(A, k / 20), q = at2(B, k / 20); min = Math.min(min, Math.hypot(p[0] - q[0], p[2] - q[2])); }
      if (min < RA.radius + RB.radius) err(`${at}: ${A.as} and ${B.as} come within ${min.toFixed(2)} m (bodies need ${(RA.radius + RB.radius).toFixed(2)} m): they would overlap`);
    }
    for (const k of [0, 0.5, 1]) {   // everyone in the shot is in frame and clear of the Shorts app strips
      const e = k * k * (3 - 2 * k); cam.position.set(...c.from.pos.map((v, i) => v + (c.to.pos[i] - v) * e)); cam.lookAt(new THREE.Vector3(...c.from.look.map((v, i) => v + (c.to.look[i] - v) * e))); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      for (const a of actors) { const A = assets[a.as]; if (!A || !num3(a.pos)) continue; const p = at2(a, k), f = proj(cam, p), h = proj(cam, [p[0], A.height, p[2]]), dist = Math.hypot(...cam.position.toArray().map((v, i) => v - [p[0], 0, p[2]][i]));
        if (dist < 1.5) err(`${at}: camera is ${dist.toFixed(1)} m from ${a.as} at t=${k}`);
        if (f.z > 1 || h.x < SAFE.left || h.x > SAFE.right || h.y < SAFE.top || f.y > SAFE.bottom) warn(`${at}: ${a.as} is not fully inside the safe frame at ${Math.round(k * 100)}% of the shot (feet y=${f.y.toFixed(2)}, x=${h.x.toFixed(2)})`); }
    }
  }
  // ---- schema 2: scenes, transitions, voice/dialogue, sound, scene/shot/camera records
  const shotIds = plan.shots.map((x) => x.id);
  if (plan.schema === 2 && !plan.scenes) err('schema 2 needs "scenes"');
  if (plan.scenes) { const seen = new Map(); for (const sc of plan.scenes) for (const id of sc.shots) { if (!shotIds.includes(id)) err(`scene ${sc.id}: unknown shot ${id}`); if (seen.has(id)) err(`shot ${id} is in two scenes (${seen.get(id)} and ${sc.id})`); seen.set(id, sc.id); } for (const id of shotIds) if (!seen.has(id)) err(`shot ${id} belongs to no scene`); }
  let story = null; if (plan.story) { try { story = JSON.parse(readFileSync(join(ROOT, plan.story), 'utf8')); } catch (e) { err(`story file ${plan.story} unreadable: ${e.message}`); } }
  const lineOf = new Map((story?.lines ?? []).map((l) => [l.id, l]));
  for (const sh of plan.shots) {
    const at = `shot ${sh.id}`, tr = sh.transition;
    if (tr?.type === 'fade' && tr.reason !== 'time_jump') err(`${at}: a fade is only for time jumps (blueprint 01_look); set transition.reason "time_jump" or use travel/cut`);
    if (tr?.type === 'travel' && !(Math.hypot(...sh.camera.from.pos.map((v, i) => sh.camera.to.pos[i] - v)) > 0.5)) warn(`${at}: transition "travel" but the camera hardly moves`);
    for (const so of sh.sound ?? []) { if (/whoosh|swoosh/i.test(so.name)) err(`${at}: sound "${so.name}" is banned (no whoosh sounds)`); else if (!existsSync(join(root, 'library/sounds', so.name, 'card.json'))) err(`${at}: sound "${so.name}" is not in library/sounds (see python3 tools/audio/sounds.py list)`); if (!(so.at < sh.end - sh.start)) err(`${at}: sound ${so.name} at ${so.at} is outside the shot`); }
    const speakers = new Set();
    for (const v of sh.voice ?? []) {
      const l = lineOf.get(v.line); if (story && !l) err(`${at}: voice line "${v.line}" is not in the story file`);
      const a = sh.actors.find((x) => x.as === v.speaker), isDia = v.dialogue ?? l?.dialogue ?? false;
      if (l && l.speaker !== v.speaker) err(`${at}: line ${v.line} is spoken by "${l.speaker}" in the story, not "${v.speaker}"`);
      if (isDia) { if (!a) err(`${at}: dialogue line ${v.line} by ${v.speaker}, but ${v.speaker} is not an actor in the shot`); speakers.add(v.speaker); }
    }
    for (const a of sh.actors) for (const x of a.actions) if (x.name === 'talk' && !speakers.has(a.as)) (plan.story || plan.schema === 2 ? err : warn)(`${at}: ${a.as} does "talk" but no quoted-dialogue line by ${a.as} is in this shot (mouths move only in quoted dialogue)`);
  }
  const vr = plan.validation ?? {}, subj = planSubjects(plan);
  for (const kind of ['scene', 'shot', 'camera']) if (vr[kind + '_records']) {
    let rec = null; try { rec = loadRecord(kind, plan.id, root); } catch {} const st = rec?.rounds ? recState(rec, subj[kind]) : null;
    if (!st || !st.ok) (lenient ? warn : err)(`${kind} records for plan ${plan.id}: no complete, fresh 3-round record (${st ? st.reasons.join('; ') : 'none'}); review them (tools/checks/review_plan.mjs) or set validation.${kind}_records false`);
  }
  { const r = checkEnvironments(plan, assets); E.push(...r.errors); W.push(...r.warnings); }
  { const r = checkPlanLook(plan); E.push(...r.errors); W.push(...r.warnings); }   // shared look: valid values, one light idea per environment scene   // environment kits: bounds, solids, camera, scene richness
  return {errors: E, warnings: W};
}
if (resolve(process.argv[1] ?? '') === resolve(new URL(import.meta.url).pathname)) {
  const a = process.argv.slice(2), file = a.find((x) => !x.startsWith('--')); if (!file) { console.error('usage: validate_plan.mjs <plan.json> [--lenient] [--json]'); process.exit(2); }
  const plan0 = JSON.parse(readFileSync(file, 'utf8')), r = validatePlan(plan0, {lenient: a.includes('--lenient')});
  const eng = a.includes('--engine') ? a[a.indexOf('--engine') + 1] : plan0.engine; if (eng) { const prod = a.includes('--production') ? JSON.parse(readFileSync(a[a.indexOf('--production') + 1], 'utf8')) : {}; const c = engineCompat(plan0, eng, prod); r.errors.push(...c.errors); r.warnings.push(...c.warnings); }
  if (a.includes('--json')) console.log(JSON.stringify(r, null, 1)); else { r.errors.forEach((m) => console.log('ERROR', m)); r.warnings.forEach((m) => console.log('WARN ', m)); console.log(r.errors.length ? `${r.errors.length} error(s), ${r.warnings.length} warning(s)` : `OK (${r.warnings.length} warning(s))`); }
  process.exit(r.errors.length ? 1 : 0);
}
