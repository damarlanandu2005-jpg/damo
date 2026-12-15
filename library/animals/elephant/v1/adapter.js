// Library adapter (v1). By reference: the animal itself stays in assets3d/elephant.js (export elephant). This file only gives it the library interface.
// The animal has one idle loop driven by time (object.userData.update(t)); there is no walking gait and no named actions beyond 'rest' (= t 0).
import {elephant} from '../../../../assets3d/elephant.js';
export function create(opts = {}) {
  const object = elephant();
  const run = (t) => object.userData.update(t);
  return {
    object, actions: ['rest'],
    update(t, camera) { run(t); },
    setAction(name, t) { if (name !== 'rest') throw new Error('elephant: no action ' + name + ' (idle loop only; use update(t))'); run(0); },
    probe: () => ({}),
  };
}
