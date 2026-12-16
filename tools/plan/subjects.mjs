// Subject hashes for scene / shot / camera records in the check tracker (kinds scene, shot, camera). A record is bound to the hash, so editing the plan makes it STALE.
import {createHash} from 'node:crypto';
const sha = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');
export const planSubjects = (plan) => ({
  scene: 'scene:' + sha({assets: plan.assets, world: plan.world, scenes: plan.scenes ?? null, shots: plan.shots.map((s) => ({id: s.id, start: s.start, end: s.end, transition: s.transition ?? null}))}),
  shot: 'shot:' + sha(plan.shots.map((s) => ({id: s.id, start: s.start, end: s.end, actors: s.actors, voice: s.voice ?? null, sound: s.sound ?? null}))),
  camera: 'camera:' + sha(plan.shots.map((s) => ({id: s.id, start: s.start, end: s.end, camera: s.camera}))),
});
