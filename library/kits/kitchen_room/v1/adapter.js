// Library kit adapter (v1): a cut-away kitchen furnished with approved library objects (their adapters are imported, so a new version of a member means a new kit version).
import {create as table} from '../../../objects/dining_table/v1/adapter.js'; import {create as chair} from '../../../objects/chair_wood/v1/adapter.js'; import {create as stove} from '../../../objects/stove_gas/v1/adapter.js';
import {create as fridge} from '../../../objects/fridge_old/v1/adapter.js'; import {create as cupboard} from '../../../objects/cupboard_wood/v1/adapter.js'; import {create as lantern} from '../../../objects/lantern_kerosene/v1/adapter.js';
import {buildRoom} from '../../../../assets3d/painted/rooms.js';
export const create = (opts = {}) => buildRoom('kitchen_room', {dining_table: table, chair_wood: chair, stove_gas: stove, fridge_old: fridge, cupboard_wood: cupboard, lantern_kerosene: lantern}, opts);
