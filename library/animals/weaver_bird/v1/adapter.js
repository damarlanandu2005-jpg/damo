// Library adapter (v1). By reference: the bird itself stays in weaver3d/bird.js (export weaver, pose options in g.userData.pose).
// The action table below only names parameter sets that weaver3d/main.js already uses (flap = t * 28..34 rad/s, brow, puff, strip ...).
import {weaver} from '../../../../weaver3d/bird.js';
const TAU = Math.PI * 2;
const ACTIONS = {
  rest: () => ({}),
  flap: (t) => ({flap: t * 30}),                                                  // film: 28 to 34 rad/s, about 5 wing beats a second
  head_scan: (t) => ({headYaw: Math.sin(t * TAU * 0.8) * 0.9, headPitch: 0.1}),
  sing: (t) => ({sing: (Math.sin(t * TAU * 3) + 1) / 2, headPitch: -0.2}),
  blink: (t) => ({shut: (t % 1.2) < 0.12}),
  puff: (t) => ({puff: Math.max(0, Math.sin(t * Math.PI))}),
  tail_bob: (t) => ({tail: Math.sin(t * TAU * 2) * 0.35}),
  carry_strip: () => ({strip: true, headPitch: 0.15}),
  alive: (t) => ({headYaw: Math.sin(t * 2.1) * 0.5, tail: Math.sin(t * 5) * 0.2, shut: (t % 2.4) < 0.1, puff: 0.1}),   // perched, looking about: used for the "moving" round
};
export function create(opts = {}) {
  const object = weaver(), pose = object.userData.pose, trunk = object.children[0];
  const wings = trunk.children.filter((c) => Math.abs(c.position.z) > 0.05);        // the two wing pivots sit at z = +-0.058
  const apply = (name, t) => pose(ACTIONS[name](t));
  object.userData.update = (t) => apply('alive', t);
  return {
    object, actions: Object.keys(ACTIONS),
    update(t, camera) { object.userData.update(t); },
    setAction(name, t) { if (!ACTIONS[name]) throw new Error('weaver_bird: no action ' + name); apply(name, t); },
    probe: () => ({wingL: wings.find((w) => w.position.z < 0), wingR: wings.find((w) => w.position.z > 0)}),
  };
}
