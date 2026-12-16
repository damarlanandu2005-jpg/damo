// Library adapter (v3). By reference: the tea stall itself stays in assets3d/props.js (export teaStall). v2 adds two visible actions driven from here:
// 'kettle_rattle' and 'stall_wobble' (the stall rocks), plus the steam that animates itself. v1 had only steam (blank movement sheet); v2 moved too little to see. The review of an earlier v3 draft showed the bunting swing is invisible (the flags are tiny and hidden under the awning), so that action was dropped, not faked.
import {teaStall} from '../../../../assets3d/props.js';
export function create(opts = {}) {
  const object = teaStall(), near = (o, x, y, z, e = 0.02) => Math.abs(o.position.x - x) < e && Math.abs(o.position.y - y) < e && Math.abs(o.position.z - z) < e;
  const kettle = object.children.find((o) => o.isGroup && near(o, -0.7, 1.02, 0.3));
  if (!kettle) throw new Error('tea_stall: kettle group not found');
  const kBase = kettle.position.clone();
  let action = 'rest';
  const api = {
    object, actions: ['rest', 'kettle_rattle', 'stall_wobble'],
    update(t, camera) {
      object.rotation.x = 0; object.rotation.z = 0;                                           // y (facing) belongs to the scene
      object.traverse((o) => o.userData.update?.(t, camera));                                   // steam
      kettle.position.copy(kBase); kettle.rotation.set(0, 0, 0);
      if (action === 'kettle_rattle') { kettle.rotation.z = 0.3 * Math.sin(t * 38); kettle.position.y = kBase.y + 0.07 * Math.abs(Math.sin(t * 19)); kettle.position.x = kBase.x + 0.04 * Math.sin(t * 31); }
      if (action === 'stall_wobble') { object.rotation.z = 0.05 * Math.sin(t * 6); object.rotation.x = 0.03 * Math.sin(t * 4.3); }   // rocks about the floor point: the base is at y = 0
    },
    setAction(name, t = 0) { if (!api.actions.includes(name)) throw new Error('tea_stall: no action ' + name); action = name; api.update(t); },
    probe: () => ({}),
  };
  return api;
}
