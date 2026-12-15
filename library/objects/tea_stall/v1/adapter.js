// Library adapter (v1). By reference: the tea stall itself stays in assets3d/props.js (export teaStall). This file only gives it the library interface.
import {teaStall} from '../../../../assets3d/props.js';
export function create(opts = {}) {
  const object = teaStall();
  return {
    object,
    update(t, camera) { object.traverse((o) => o.userData.update?.(t, camera)); },   // steam etc. animate themselves from time
    actions: [], setAction() {}, probe: () => ({}),
  };
}
