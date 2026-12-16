// Library adapter (v2). By reference: the fridge is built by assets3d/painted/furniture.js (fridgeOld), untouched. v2 only adds SETTINGS (card.settings): colour (palette) and age (dulls the paint),
// applied to this instance with cloned materials (assets3d/painted/settings_look.js). Same shape, same actions, same size as v1. The plan sets them: {"as":"fr","id":"fridge_old","version":2,"settings":{"colour":"cream","age":0.6}}.
import {fridgeOld} from '../../../../assets3d/painted/furniture.js';
import {applyLook} from '../../../../assets3d/painted/settings_look.js';
export function create(opts = {}) {
  const inst = fridgeOld({}); applyLook(inst.object, {colour: opts.colour === 'green' ? null : opts.colour ?? null, age: opts.age ?? 0});
  return inst;
}
