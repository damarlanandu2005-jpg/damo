// Library adapter (v1). By reference: the piece is built by assets3d/painted/furniture.js (cupboardWood). This file only gives it the library interface.
import {cupboardWood} from '../../../../assets3d/painted/furniture.js';
export const create = (opts = {}) => cupboardWood(opts);
