// Pure data (no three.js): where things stand in each room kit. Used by the kit builders (rooms.js), by the library card (tools/library/assets.mjs) and by the plan validator
// (actors must stand inside the room, not inside furniture, on or near a slot). Metres, x across, z depth (+z toward the camera), floor y=0. Rooms are cut-away: back wall z=-2.2, side walls x=+-2.8, open to the camera at z=+2.2.
export const LAYOUTS = {
  kitchen_room: {
    bounds: {x: [-2.8, 2.8], z: [-2.2, 2.2]}, camera_front_z: 2.2, wall_height: 2.7,
    members: [
      {id: 'stove_gas', version: 1, pos: [-2.2, 0, -1.85], size: [0.64, 0.52]}, {id: 'fridge_old', version: 1, pos: [-1.5, 0, -1.85], size: [0.68, 0.66]}, {id: 'cupboard_wood', version: 1, pos: [1.9, 0, -1.95], size: [1.0, 0.45]},
      {id: 'dining_table', version: 1, pos: [0.2, 0, 0.2], size: [1.3, 0.8]}, {id: 'chair_wood', version: 1, pos: [-0.75, 0, 0.2], yaw: 1.57, size: [0.45, 0.45]}, {id: 'chair_wood', version: 1, pos: [1.15, 0, 0.2], yaw: -1.57, size: [0.45, 0.45]},
      {id: 'lantern_kerosene', version: 1, pos: [-0.15, 0.75, 0.38], size: [0, 0]}],
    slots: {by_stove: [-2.1, 0, -1.2], by_fridge: [-1.5, 0, -1.2], table_left: [-1.35, 0, 0.2], table_right: [1.75, 0, 0.2], table_front: [0.2, 0, 1.0], at_cupboard: [1.9, 0, -1.3], door: [2.3, 0, 1.0], centre: [0.2, 0, 1.4]},
    details: [{id: 'stove_burn', moving: true}, {id: 'lantern_flicker', moving: true}, {id: 'curtain_sway', moving: true}, {id: 'wall_calendar'}, {id: 'hanging_pots'}, {id: 'floor_mat'}, {id: 'window_light'}, {id: 'shelf_jars'}],
  },
  bedroom_room: {
    bounds: {x: [-2.6, 2.6], z: [-2.2, 2.2]}, camera_front_z: 2.2, wall_height: 2.7,
    members: [{id: 'bed_cot', version: 1, pos: [-1.3, 0, -1.1], size: [0.95, 1.95]}, {id: 'cupboard_wood', version: 1, pos: [1.7, 0, -1.95], size: [1.0, 0.45]}, {id: 'dining_table', version: 1, pos: [0.5, 0, -1.75], size: [1.3, 0.8], scale: 0.62}, {id: 'chair_wood', version: 1, pos: [0.5, 0, -1.0], yaw: 3.14, size: [0.45, 0.45]}, {id: 'lantern_kerosene', version: 1, pos: [0.8, 0.465, -1.78], size: [0, 0]}],
    slots: {by_bed: [-0.35, 0, -1.1], foot_of_bed: [-1.3, 0, 0.2], at_desk: [0.5, 0, -0.45], at_cupboard: [1.7, 0, -1.2], door: [2.2, 0, 1.0], centre: [0.4, 0, 1.2]},
    details: [{id: 'lantern_flicker', moving: true}, {id: 'curtain_sway', moving: true}, {id: 'wall_picture'}, {id: 'floor_rug'}, {id: 'window_light'}, {id: 'clock_on_wall'}],
  },
};
export const solidsOf = (kit) => LAYOUTS[kit].members.filter((m) => m.size[0] > 0).map((m) => { const s = m.scale ?? 1, [w, d] = m.size, [sw, sd] = (m.yaw && Math.abs(Math.sin(m.yaw)) > 0.7) ? [d * s, w * s] : [w * s, d * s]; return {id: m.id, x: [+(m.pos[0] - sw / 2).toFixed(2), +(m.pos[0] + sw / 2).toFixed(2)], z: [+(m.pos[2] - sd / 2).toFixed(2), +(m.pos[2] + sd / 2).toFixed(2)]}; });
