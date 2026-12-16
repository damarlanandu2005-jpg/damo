// Engine compatibility of a shot plan: can THIS engine do what the plan asks? (The plan format is common; engines differ in what they can draw.)
//   engineCompat(plan, engineId, production?) -> {errors, warnings}
// film3d: any of the 44 shared action names; assets from the library; scene.environment must be a library environment (when the library has any).
// python2d: only the actions and places in src/plan2d_map.json; every shot must start on a voice line; actors need a cast_2d mapping in the production.
// live3d / video3d: the film's own code owns shots and cameras (authoring "engine"); the plan only records them.
import {readFileSync, existsSync, readdirSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const ACTIONS44 = 'idle walk run wave talk namaste point cheer clap jumpshock scared angry cry laugh think shrug facepalm hips folded beg shy dance thumbsup sit sleep bow drink phone scroll read money offer aarti carry umbrella oldwalk throwball back pickup give hold holdboth crouch bendover'.split(' ');
export function environments(root = ROOT) { const d = join(root, 'library/kits'); return existsSync(d) ? readdirSync(d).filter((x) => existsSync(join(d, x, 'v1'))) : []; }
// the actions a library asset offers: the movement names on its newest card, plus rest and idle (every adapter has them). null when the asset is not in the library (then the plan validator already refuses it)
export function movementNames(id, root = ROOT) {
  for (const cat of readdirSync(join(root, 'library'), {withFileTypes: true}).filter((d) => d.isDirectory())) { const d = join(root, 'library', cat.name, id); if (!existsSync(d)) continue;
    const vs = readdirSync(d).filter((x) => /^v\d+$/.test(x) && existsSync(join(d, x, 'card.json'))).sort((a, b) => +b.slice(1) - +a.slice(1)); if (!vs.length) return null;
    const ap = (v) => existsSync(join(d, 'approvals', v + '.json')), v = vs.find(ap) ?? vs[0];   // newest approved version, else newest
    return ['rest', 'idle', ...(JSON.parse(readFileSync(join(d, v, 'card.json'), 'utf8')).movements ?? []).map((m) => m.name)]; }
  return null;
}
const nonPersonActs = (plan, idOf) => plan.shots.flatMap((s) => s.actors.filter((a) => !/_person$/.test(idOf[a.as] ?? a.as)).flatMap((a) => a.actions.map((x) => ({shot: s.id, as: a.as, name: x.name}))));
export function engineCompat(plan, engine, prod = {}, root = ROOT) {
  const E = [], W = [], idOf = Object.fromEntries((plan.assets ?? []).map((a) => [a.as, a.id])), person = (as) => engine !== 'film3d' || /_person$/.test(idOf[as] ?? as), acts = (p) => p.shots.flatMap((s) => s.actors.filter((a) => person(a.as)).flatMap((a) => a.actions.map((x) => ({shot: s.id, as: a.as, name: x.name}))));   // people use the 44 shared names; animals and objects use their own movement lists (checked against their library cards)
  if (plan.engine && plan.engine !== engine) E.push(`plan is written for engine "${plan.engine}", production uses "${engine}"`);
  if (engine === 'film3d') {
    for (const a of acts(plan)) if (!ACTIONS44.includes(a.name)) E.push(`film3d: shot ${a.shot} ${a.as}: unknown action "${a.name}" (the 44 shared names)`);
    for (const a of nonPersonActs(plan, idOf)) { const names = movementNames(idOf[a.as] ?? a.as, root); if (names && !names.includes(a.name)) E.push(`film3d: shot ${a.shot} ${a.as} (${idOf[a.as] ?? a.as}): unknown action "${a.name}" (its library card lists: ${names.join(', ')})`); }   // animals and objects: the species or object has its own action list
    const envs = environments(root); for (const sc of plan.scenes ?? []) if (sc.environment && envs.includes(sc.environment) && !(plan.assets ?? []).some((a) => a.id === sc.environment)) E.push(`film3d: scene ${sc.id}: environment "${sc.environment}" must also be listed in plan.assets (so it is retrieved, approved and put in the glue)`); for (const sc of plan.scenes ?? []) if (sc.environment && !envs.includes(sc.environment)) E.push(`film3d: scene ${sc.id}: environment "${sc.environment}" is not a library kit (${envs.join(', ') || 'none built'})`);
  } else if (engine === 'python2d') {
    const M = JSON.parse(readFileSync(join(root, 'src/plan2d_map.json'), 'utf8'));
    for (const a of acts(plan)) if (!(a.name in M.actions)) E.push(`python2d: shot ${a.shot} ${a.as}: action "${a.name}" is not supported by engine A (supported: ${Object.keys(M.actions).join(', ')})`);
    for (const sc of plan.scenes ?? []) { if (!sc.environment) E.push(`python2d: scene ${sc.id} needs "environment" (one of ${Object.keys(M.places).join(', ')})`); else if (!(sc.environment in M.places)) E.push(`python2d: scene ${sc.id}: place "${sc.environment}" is not an engine A scene`); if (sc.mode && !M.modes.includes(sc.mode)) E.push(`python2d: scene ${sc.id}: mode "${sc.mode}" unknown (${M.modes.join(', ')})`); }
    if (!plan.scenes) E.push('python2d needs plan.scenes with environment');
    for (const s of plan.shots) { if (!(s.voice ?? []).length) E.push(`python2d: shot ${s.id} must start on a voice line (engine A times shots by line and word, not seconds)`); for (const a of s.actors) if (!prod.cast_2d?.[a.as]) E.push(`python2d: actor "${a.as}" has no engine A character: add it to production.cast_2d`); if (s.actors.some((a) => a.pos[1] > 0.01)) W.push(`python2d: shot ${s.id}: height is ignored (2D)`); }
    if (plan.shots.some((s) => s.sound?.length)) W.push('python2d: plan sound cues go to the shared mixer, not to engine A\'s mix_gen');
  } else if (engine === 'live3d' || engine === 'video3d') {
    if (plan.authoring !== 'engine') E.push(`${engine}: shots and cameras live in the film's own code; set plan.authoring to "engine" (the plan records them, it does not drive them)`);
  } else E.push(`unknown engine ${engine}`);
  return {errors: E, warnings: W};
}
