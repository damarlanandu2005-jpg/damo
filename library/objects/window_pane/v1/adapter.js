// Library adapter (v1). By reference: assets3d/painted/window_pane.js. Parts are tagged metal / glass; the shared look gives them their shine (assets3d/painted/surfaces.js, applied by the film page and by validation).
import {windowPane} from '../../../../assets3d/painted/window_pane.js';
export const create = (opts = {}) => windowPane(opts);
