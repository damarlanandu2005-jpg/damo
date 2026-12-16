// Library adapter (v1). By reference: the piece is built by assets3d/painted/furniture.js (fridgeOld). This file only gives it the library interface.
import {fridgeOld} from '../../../../assets3d/painted/furniture.js';
export const create = (opts = {}) => fridgeOld(opts);
