// Registry: every object in the station world. Each one is checked on its own three-round sheet.
import {THREE, group} from '../assets3d/kit.js';
import {bench} from '../assets3d/bench.js';
import * as H from '../assets3d/heritage.js';
import * as S from '../assets3d/signs.js';
import {building} from '../assets3d/building.js';
import * as T from '../assets3d/trackside.js';
import * as TR from '../assets3d/train.js';
import * as P from '../assets3d/props.js';
import * as HL from '../assets3d/hall.js';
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
  hall_floor: {make: () => HL.hallFloor(8, 6), floor: 'hall', detail: [20, 30, 0.45]},
  pillar: {make: () => HL.pillar(), floor: 'hall', detail: [30, 8, 0.4, [0, 6.6, 0]]},
  ticket_counter: {make: HL.ticketCounter, floor: 'hall'},
  queue_rails: {make: () => HL.queueRails(), floor: 'hall'},
  departure_board: {make: HL.departureBoard, floor: 'hall', anim: 0.5},
  security_frame: {make: HL.securityFrame, floor: 'hall', anim: 3},
  bag_scanner: {make: HL.bagScanner, floor: 'hall', anim: 1.1},
  waiting_chairs: {make: () => HL.waitingChairs(), floor: 'hall'},
  cloak_room: {make: HL.cloakRoom, floor: 'hall'},
  ceiling_fan: {make: () => HL.ceilingFan(2.6), floor: 'hall', anim: 0.05, detail: [30, -20, 0.8]},
  chandelier: {make: () => HL.chandelier(3.4), floor: 'hall', anim: 0.5, detail: [30, -10, 0.7]},
  poster_city: {make: () => HL.posterStand(0), floor: 'hall'},
  poster_lake: {make: () => HL.posterStand(1), floor: 'hall'},
  poster_fort: {make: () => HL.posterStand(2), floor: 'hall'},
  enquiry_kiosk: {make: HL.enquiryKiosk, floor: 'hall'},
  ticket_machine: {make: HL.ticketMachine, floor: 'hall', anim: 1.3},
  potted_palm: {make: HL.pottedPalm, floor: 'hall', anim: 1.2},
};
