// Library adapter (v2). By reference: the boulder is built by assets3d/painted/boulder_v2.js. Actions: rest, roll (rolls along +x without slipping, about 0.9 m/s).
import {createBoulder} from '../../../../assets3d/painted/boulder_v2.js';
export function create(opts = {}) {
  const B = createBoulder({radius: opts.radius ?? 0.45}), object = B.root, actions = ['rest', 'roll']; let current = 'rest', t0 = 0;
  const api = {object, actions, probe: () => ({radius: B.radius, speed_mps: 0.9}),
    setAction(name, t) { if (!actions.includes(name)) throw new Error('boulder_painted: no action ' + name); current = name; B.setPose(t, name); },
    update(t) { B.setPose(t, current); }};
  B.setPose(0, 'rest'); return api;
}
