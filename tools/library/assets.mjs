// What each proof asset declares about itself (written into its card at registration). Source files are referenced, never copied.
export const ASSETS = {
  tea_stall: {
    category: 'object', name: 'Tea stall (chai stall with kettle, glasses, jars, shelves)', used_in: ['station3d'], tags: ['station', 'stall', 'india', 'tea', 'steam'],
    sources: [{path: 'assets3d/props.js', export: 'teaStall'}],
    meta: {kind: 'object', units: 'metres, stands on y=0, faces +z', size_m: {min: [1.8, 2.0, 0.8], max: [3.2, 3.2, 2.6]}, floor_contact: 'mesh', check: {anim: 0.6}},   // same inputs as station3d/objects.js: {make: P.teaStall, anim: 0.6}
    movements: [{name: 'steam', kind: 'time', times: [0, 0.3, 0.6, 0.9, 1.2, 1.5], min_changed_nodes: 1}],
    rules: {material: 'painted wood shell, steel kettle, glass', light: 'lit by sun and sky like every station prop', physics: 'static; steam rises and fades', sound: 'kettle simmer (not part of this asset)'},
  },
  weaver_bird: {
    category: 'animal', name: 'Baya weaver (small 3D bird)', used_in: ['weaver3d'], tags: ['bird', 'weaver', 'baya', 'yellow', 'perch', 'flight'],
    sources: [{path: 'weaver3d/bird.js', export: 'weaver'}],
    meta: {kind: 'animal', species: 'Ploceus philippinus (baya weaver)', units: 'metres, nose to +x, feet at y=0', size_m: {min: [0.15, 0.1, 0.1], max: [0.45, 0.25, 0.3]}, floor_contact: 'mesh',
      check: {anim: 0.45, viewScale: 0.2, sceneViewScale: 0.55, sceneLook: 'object'}},
    // species movement: wings, head, beak, tail, body puff and eyelids. No walking gait: this bird is shown perched or flying, never walking.
    movements: [
      {name: 'flap', kind: 'pose', times: [0, 0.035, 0.07, 0.105, 0.14, 0.175], min_changed_nodes: 2, min_displacement_m: 0.03, periodic: 0.20944, mirror: ['wingL', 'wingR'], note: 'film uses flap = t*28..34 rad/s'},
      {name: 'head_scan', kind: 'pose', times: [0, 0.3, 0.6, 0.9, 1.2, 1.5], min_changed_nodes: 1, min_displacement_m: 0.01, periodic: 1.25},
      {name: 'sing', kind: 'pose', times: [0, 0.1, 0.2, 0.3, 0.4, 0.5], min_changed_nodes: 1, min_displacement_m: 0.003, periodic: 0.3333},
      {name: 'blink', kind: 'pose', times: [0, 0.05, 0.1, 0.2, 0.6, 1.2], min_changed_nodes: 2, min_displacement_m: 0.0},
      {name: 'puff', kind: 'pose', times: [0, 0.2, 0.4, 0.6, 0.8, 1.0], min_changed_nodes: 1, min_displacement_m: 0.002},
      {name: 'tail_bob', kind: 'pose', times: [0, 0.1, 0.2, 0.3, 0.4, 0.5], min_changed_nodes: 1, min_displacement_m: 0.002, periodic: 0.5},
      {name: 'carry_strip', kind: 'pose', times: [0, 0.5], min_changed_nodes: 1, min_displacement_m: 0.0},
    ],
    rules: {material: 'painted canvas textures on spheres (yellow cap and breast, dark mask, streaked back)', light: 'standard lit materials, emissive 0.22', physics: 'flight and perch are driven by the film, not by the asset', sound: 'chirps (not part of this asset)'},
  },
  mani_person: {
    category: 'character', name: 'Mani (family member, Mani rig person "mani")', used_in: ['live3d (sleepwalker)', 'characters/mani sheets'], tags: ['mani', 'person', 'family', '2d-on-card'],
    sources: [{path: 'characters/mani/rig.js', export: 'globalThis.RIG (R.person, R.pose, R.paint)'}],
    meta: {kind: 'character', rig: 'Mani rig, flat 2D drawing on a camera-facing card', units: 'metres, 2000 rig units = 1.75 m, feet on y=0', size_m: {min: [0.5, 1.5, 0.0], max: [1.6, 2.4, 0.1]}, floor_contact: 'feet_row', height_m: {min: 1.5, max: 1.9}, check: {anim: 0.6}},
    movements: [
      {name: 'walk', kind: 'canvas', times: [0, 0.15, 0.3, 0.45, 0.6, 0.75], min_diff_fraction: 0.004, standing: true},
      {name: 'talk', kind: 'canvas', times: [0, 0.15, 0.3, 0.45, 0.6, 0.75], min_diff_fraction: 0.0005, standing: true},
      {name: 'wave', kind: 'canvas', times: [0, 0.15, 0.3, 0.45, 0.6, 0.75], min_diff_fraction: 0.004, standing: true},
      {name: 'laugh', kind: 'canvas', times: [0, 0.15, 0.3, 0.45, 0.6, 0.75], min_diff_fraction: 0.0005, standing: true},
      {name: 'sit', kind: 'canvas', times: [0.5, 1, 1.5], min_diff_fraction: 0.01, standing: false},
    ],
    rules: {material: 'flat vector fill with thick ink outline, no lighting', light: 'unlit card: day/night/warm change only the world around it', physics: 'none; pose set by named actions', sound: 'voice (not part of this asset)'},
  },
};
