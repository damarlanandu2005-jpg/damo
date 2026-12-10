// Registry: every object in the station world. Each one is checked on its own three-round sheet.
import {THREE, group} from '../assets3d/kit.js';
import {bench} from '../assets3d/bench.js';
import * as H from '../assets3d/heritage.js';
import * as S from '../assets3d/signs.js';
import {building} from '../assets3d/building.js';
import * as T from '../assets3d/trackside.js';
import * as TR from '../assets3d/train.js';
import * as P from '../assets3d/props.js';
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
  track: {make: () => T.track(8), floor: 'track'},
  platform: {make: () => T.platform(8, 6, {both: true}), floorAt: T.BED, floor: 'track'},
  canopy: {make: () => T.canopy(8, {sign: ['PLATFORM 1', 'ప్లాట్‌ఫారం']}), anim: 0.11, detail: [35, -5, 0.6]},
  signal: {make: T.signal, anim: 3, floor: 'track'},
  ohe_mast: {make: () => T.oheMast(10), floor: 'track'},
  buffer_stop: {make: T.bufferStop, floor: 'track'},
  footbridge: {make: () => T.footbridge(14), floor: 'platform'},
  coach: {make: () => TR.coach(), floorAt: T.RAIL_TOP, floor: 'track', detail: [8, 4, 0.34, [-3, 1.3, 1.5]]},
  engine: {make: () => TR.engine(), floorAt: T.RAIL_TOP, floor: 'track', detail: [55, 10, 0.5, [5, 1.4, 0]]},
  tea_stall: {make: P.teaStall, anim: 0.6},
  tiffin_stall: {make: P.tiffinStall, anim: 0.6},
  book_stall: {make: P.bookStall},
  water_taps: {make: P.waterTaps, anim: 0.07},
  weighing_machine: {make: P.weighingMachine, anim: 0.45},
  luggage_trolley: {make: P.luggageTrolley},
  parcels: {make: P.parcels},
  bins: {make: P.bins},
  cooler: {make: P.cooler},
  fire_buckets: {make: P.fireBuckets},
  station_board: {make: P.stationBoard},
};
