// Library adapter (v1). By reference: the animal itself stays in assets3d/zebu_cow.js (export zebuCow). This file only gives it the library interface.
// The animal has one idle loop driven by time (object.userData.update(t)); there is no walking gait and no named actions beyond 'rest' (= t 0).
import {zebuCow} from '../../../../assets3d/zebu_cow.js';
export function create(opts = {}) {
  const object = zebuCow();
  const run = (t) => object.userData.update(t);
  return {
    object, actions: ['rest'],
    update(t, camera) { run(t); },
    setAction(name, t) { if (name !== 'rest') throw new Error('cow_zebu: no action ' + name + ' (idle loop only; use update(t))'); run(0); },
    probe: () => ({}),
  };
}
