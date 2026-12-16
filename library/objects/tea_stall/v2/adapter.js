// Library adapter (v2). By reference: the tea stall itself stays in assets3d/props.js (export teaStall). v2 adds two visible actions driven from here:
// 'kettle_rattle' (kettle shakes and its lid hops) and 'bunting_sway' (the paper flags swing), plus the steam that animates itself. v1 had only steam, which gives a blank movement sheet.
import {teaStall} from '../../../../assets3d/props.js';
export function create(opts = {}) {
  const object = teaStall(), near = (o, x, y, z, e = 0.02) => Math.abs(o.position.x - x) < e && Math.abs(o.position.y - y) < e && Math.abs(o.position.z - z) < e;
  const kettle = object.children.find((o) => o.isGroup && near(o, -0.7, 1.02, 0.3)), flags = object.children.filter((o) => o.isMesh && Math.abs(o.position.y - 2.14) < 0.02 && Math.abs(o.position.z - 0.66) < 0.02);
  if (!kettle || flags.length !== 7) throw new Error(`tea_stall: kettle ${!!kettle}, flags ${flags.length} (expected 7)`);
  const kBase = kettle.position.clone(), fBase = flags.map((f) => f.position.clone());
  let action = 'rest';
  const api = {
    object, actions: ['rest', 'kettle_rattle', 'bunting_sway'],
    update(t, camera) {
      object.traverse((o) => o.userData.update?.(t, camera));                                   // steam
      kettle.position.copy(kBase); kettle.rotation.set(0, 0, 0); flags.forEach((f, i) => { f.position.copy(fBase[i]); f.rotation.set(0, 0, 0); });
      if (action === 'kettle_rattle') { kettle.rotation.z = 0.07 * Math.sin(t * 38); kettle.position.y = kBase.y + 0.012 * Math.abs(Math.sin(t * 19)); kettle.position.x = kBase.x + 0.01 * Math.sin(t * 31); }
      if (action === 'bunting_sway') flags.forEach((f, i) => { const a = 0.5 * Math.sin(t * 5 + i * 0.7); f.rotation.z = a; f.position.y = fBase[i].y + 0.11 - 0.11 * Math.cos(a); f.position.x = fBase[i].x - 0.11 * Math.sin(a); });   // swing about the top edge
    },
    setAction(name, t = 0) { if (!api.actions.includes(name)) throw new Error('tea_stall: no action ' + name); action = name; api.update(t); },
    probe: () => ({}),
  };
  return api;
}
