// Subject hashes for scene / shot / camera records in the check tracker (kinds scene, shot, camera). A record is bound to the hash, so editing the plan makes it STALE.
// The shared look is part of the subject only where it matters (tools/look/look.mjs lookDeps): while the base look equals the frozen v1 nothing is added, so records made under v1 stay valid;
// a changed light/shadow/fog/camera, a used light idea that changed, or changed surfaces used by an asset makes the records STALE.
import {createHash} from 'node:crypto'; import {join} from 'node:path'; import {find, readJson} from '../library/lib.mjs'; import {lookDeps} from '../look/look.mjs';
const sha = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');
const cardOf = (a) => { try { return readJson(join(find(a.id, a.version).dir, 'card.json')); } catch { return null; } };
const withLook = (v, d) => Object.keys(d).length ? {v, look: d} : v;   // no look dependency -> exactly the old hash (records made before the look versions stay valid)
export const planSubjects = (plan, opts = {}) => { const L = (kind) => lookDeps(plan, kind, {cardOf, ...opts}); return {
  scene: 'scene:' + sha(withLook({assets: plan.assets, world: plan.world, scenes: plan.scenes ?? null, shots: plan.shots.map((s) => ({id: s.id, start: s.start, end: s.end, transition: s.transition ?? null}))}, L('scene'))),
  shot: 'shot:' + sha(withLook(plan.shots.map((s) => ({id: s.id, start: s.start, end: s.end, actors: s.actors, voice: s.voice ?? null, sound: s.sound ?? null})), L('shot'))),
  camera: 'camera:' + sha(withLook(plan.shots.map((s) => ({id: s.id, start: s.start, end: s.end, camera: s.camera})), L('camera'))),
}; };
