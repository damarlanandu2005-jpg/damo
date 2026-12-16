// Library kit adapter (v1): a cut-away bedroom furnished with approved library objects.
import {create as table} from '../../../objects/dining_table/v1/adapter.js'; import {create as chair} from '../../../objects/chair_wood/v1/adapter.js'; import {create as bed} from '../../../objects/bed_cot/v1/adapter.js';
import {create as cupboard} from '../../../objects/cupboard_wood/v1/adapter.js'; import {create as lantern} from '../../../objects/lantern_kerosene/v1/adapter.js';
import {buildRoom} from '../../../../assets3d/painted/rooms.js';
export const create = (opts = {}) => buildRoom('bedroom_room', {dining_table: table, chair_wood: chair, bed_cot: bed, cupboard_wood: cupboard, lantern_kerosene: lantern}, opts);
