// The shared look (library/styles/damo_look.json): load, check its values, hash its sections, and say what evidence a change makes stale.
// Sections: base = light + shadow + fog + camera (the same for every film); places (light ideas); surfaces (metal, glass).
// Approval of an ASSET (3 rounds, manifest hash) is separate from the look: a scene/shot/camera record is bound to the look sections it actually uses, an asset only if its card declares card.look.uses.
import {readFileSync} from 'node:fs'; import {createHash} from 'node:crypto'; import {join} from 'node:path'; import {ROOT} from '../library/lib.mjs';
const sha = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex'), read = (f) => JSON.parse(readFileSync(join(ROOT, 'library/styles', f), 'utf8'));
export const loadLook = (version = null) => version === 1 ? read('damo_look.v1.json') : read('damo_look.json');
export const SECTION_NAMES = ['light', 'shadow', 'fog', 'camera', 'places', 'surfaces'];
export function baseOf(look, world = 'day') { return {light: look.light?.[world] ?? null, shadow: look.shadow, fog: look.fog}; }   // what lighting evidence of a film depends on
export const cameraOf = (look) => ({camera: look.camera, fog: look.fog});
export const sectionHash = (look, name) => sha(look[name] ?? null);
export function checkLook(look) {   // deterministic validation of every value against look.bounds
  const E = [], B = look.bounds, num = (v, [lo, hi], what) => { if (!(typeof v === 'number' && v >= lo && v <= hi)) E.push(`${what} = ${JSON.stringify(v)} is outside ${lo}..${hi}`); };
  if (!B) return ['look has no bounds section']; for (const k of ['light', 'shadow', 'fog', 'camera', 'places', 'surfaces']) if (!look[k]) E.push('missing section ' + k);
  for (const [n, p] of Object.entries(look.places ?? {})) { if (!/^[a-z_]+$/.test(n)) E.push(`place "${n}": bad name`); if (p.type !== 'point') E.push(`place ${n}: only point lights are supported`); if (!/^#[0-9a-f]{6}$/i.test(p.color ?? '')) E.push(`place ${n}: colour must be #rrggbb`);
    num(p.intensity, B.place.intensity, `place ${n}.intensity`); num(p.distance, B.place.distance, `place ${n}.distance`); num(p.decay, B.place.decay, `place ${n}.decay`); num(p.height, B.place.height, `place ${n}.height`); num(p.flicker?.amp, B.place.flicker_amp, `place ${n}.flicker.amp`); num(p.flicker?.speed, B.place.flicker_speed, `place ${n}.flicker.speed`); }
  const S = look.surfaces ?? {}; num(S.env_intensity, B.surface.env_intensity, 'surfaces.env_intensity');
  for (const k of ['metal', 'glass']) { const s = S[k]; if (!s) { E.push('surfaces.' + k + ' missing'); continue; } num(s.metalness, B.surface.metalness, k + '.metalness'); num(s.roughness, B.surface.roughness, k + '.roughness'); num(s.opacity, B.surface.opacity, k + '.opacity'); }
  if (look.surfaces?.metal && look.surfaces.metal.opacity !== 1) E.push('metal must be opaque'); if (look.surfaces?.glass && !(look.surfaces.glass.opacity < 1)) E.push('glass must be see-through');
  return E;
}
export const compatibleWithV1 = (look, v1 = loadLook(1)) => ['light', 'shadow', 'fog', 'camera'].every((k) => sectionHash(look, k) === sectionHash(v1, k));
// What a plan's scene / shot / camera records depend on. Returns {} while the base look equals the frozen v1 base (so records made under v1 stay valid),
// otherwise the hashes that bind the record to the look it was reviewed under. Places / surfaces are added only when the plan really uses them.
export function lookDeps(plan, kind, {look = loadLook(), cardOf = null} = {}) {
  const v1 = loadLook(1), out = {};
  if (kind === 'camera') { if (sha(cameraOf(look)) !== sha(cameraOf(v1))) out.look_camera = sha(cameraOf(look)); return out; }
  const w = plan.world?.light ?? 'day'; if (sha(baseOf(look, w)) !== sha(baseOf(v1, w))) out.look_base = sha(baseOf(look, w));
  const ideas = [...new Set((plan.scenes ?? []).map((s) => s.light_idea).filter(Boolean))].sort(); if (ideas.length) out.look_places = sha(ideas.map((i) => [i, look.places?.[i] ?? null]));
  if (cardOf && (plan.assets ?? []).some((a) => (cardOf(a)?.look?.uses ?? []).includes('surfaces'))) out.look_surfaces = sectionHash(look, 'surfaces');
  return out;
}
export function assetLookStale(card, look = loadLook()) {   // [] = still valid. An asset is bound only to the sections its card declares (card.look = {uses: ['surfaces'], sha: {surfaces: <hash>}}).
  const u = card.look?.uses ?? []; return u.filter((s) => card.look?.sha?.[s] !== sectionHash(look, s)).map((s) => `shared look section "${s}" changed since this asset was validated`);
}
// Plan rules for the look: one light idea per environment scene, from the shared list; the look file itself must be valid.
export function checkPlanLook(plan, {look = loadLook()} = {}) {
  const E = [], W = [], strict = plan.authoring !== 'engine' && (plan.engine ?? 'film3d') === 'film3d'; checkLook(look).forEach((m) => E.push('shared look: ' + m));
  for (const sc of plan.scenes ?? []) {
    if (sc.light_idea !== undefined && !(typeof sc.light_idea === 'string' && look.places?.[sc.light_idea])) E.push(`scene ${sc.id}: light_idea "${sc.light_idea}" is not in the shared look (has: ${Object.keys(look.places ?? {}).join(', ')}); one idea per scene`);
    if (sc.environment && sc.light_idea === undefined) (strict ? E : W).push(`scene ${sc.id}: no light_idea (one clear light idea per place: ${Object.keys(look.places ?? {}).join(', ')})`);
    if (sc.light_at !== undefined && !(Array.isArray(sc.light_at) && sc.light_at.length === 3 && sc.light_at.every(Number.isFinite) && sc.light_at[1] >= look.bounds.place.height[0] && sc.light_at[1] <= look.bounds.place.height[1])) E.push(`scene ${sc.id}: light_at must be [x, y, z] with y between ${look.bounds.place.height.join(' and ')} m`);
    if (sc.light_at !== undefined && sc.light_idea === undefined) E.push(`scene ${sc.id}: light_at without light_idea`);
  }
  return {errors: E, warnings: W};
}
