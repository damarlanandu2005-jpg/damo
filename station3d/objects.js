// Registry: every object in the station world. Each one is checked on its own three-round sheet.
import {THREE, group} from '../assets3d/kit.js';
import {bench} from '../assets3d/bench.js';
import * as H from '../assets3d/heritage.js';
import * as S from '../assets3d/signs.js';
import {building} from '../assets3d/building.js';
const {dome, minaret, chhatri} = H;
export const OBJECTS = {
  bench: {make: bench},
  dome_main: {make: () => dome(3.2)},
  dome_side: {make: () => dome(1.8, {ribs: 12, drum: 1.3})},
  chhatri: {make: () => chhatri(0.9)},
  minaret: {make: () => minaret(9)},
  window_bay: {make: () => H.windowBay()},
  window_upper: {make: () => H.windowBay({upper: true, H: 3.9})},
  portal: {make: () => H.portal()},
  parapet: {make: () => H.parapet(4.8)},
  clock: {make: () => H.clock(0.9), anim: 17},
  name_board: {make: () => S.nameBoard()},
  building: {make: building, floor: 'road'},
};
