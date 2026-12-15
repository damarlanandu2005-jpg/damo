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
  cow: {
    category: 'animal', name: 'Cow (white with brown patches, red collar and bell)', used_in: ['station3d'], tags: ['cow','cattle','india','farm','grazing'],
    sources: [{path: 'assets3d/animals.js', export: 'cow'}],
    meta: {kind: 'animal', species: 'Bos taurus (Indian village cow)', units: 'metres, stands on y=0, nose to +x', size_m: {min: [1.4, 1.0, 0.45], max: [2.8, 1.9, 1.0]}, floor_contact: 'mesh', check: {anim: 2.0}},   // same inputs as station3d/objects.js (a_cow)
    // species movement: ONE idle loop, driven by time, no walking gait (legs are static meshes). Declared per species, nothing shared.
    movements: [
      {name: 'graze_and_tail_swish', kind: 'time', times: [0, 0.8, 1.6, 2.4, 3.5, 5.0], min_changed_nodes: 3, min_displacement_m: 0.3, static_below_frac: 0.25, note: 'neck lowers to graze about every 14 s (sin(t*0.45)), tail swishes (sin(t*2.4)), tiny head nod; legs never move'},
    ],
    rules: {material: 'flat-colour lit materials, brown patches', light: 'standard lit', physics: 'static feet; no walk cycle exists', sound: 'bell (not part of this asset)'},
  },
  dog: {
    category: 'animal', name: 'Dog (brown street dog, red collar)', used_in: ['station3d'], tags: ['dog','street dog','india','tail wag'],
    sources: [{path: 'assets3d/animals.js', export: 'dog'}],
    meta: {kind: 'animal', species: 'Canis familiaris (Indian street dog)', units: 'metres, stands on y=0, nose to +x', size_m: {min: [0.7, 0.45, 0.28], max: [1.5, 0.95, 0.6]}, floor_contact: 'mesh', check: {anim: 0.4}},   // same inputs as station3d/objects.js (a_dog)
    // species movement: ONE idle loop, driven by time, no walking gait (legs are static meshes). Declared per species, nothing shared.
    movements: [
      {name: 'tail_wag_and_head_look', kind: 'time', times: [0, 0.07, 0.14, 0.5, 1.0, 2.2], min_changed_nodes: 2, min_displacement_m: 0.04, static_below_frac: 0.2, note: 'tail wags fast (sin(t*11)), head turns slowly left and right; legs never move'},
    ],
    rules: {material: 'flat-colour lit materials', light: 'standard lit', physics: 'static feet; no walk cycle exists', sound: 'bark (not part of this asset)'},
  },
  monkey: {
    category: 'animal', name: 'Monkey (sitting, eating a yellow banana)', used_in: ['station3d'], tags: ['monkey','langur','india','banana','sitting'],
    sources: [{path: 'assets3d/animals.js', export: 'monkey'}],
    meta: {kind: 'animal', species: 'Macaca (rhesus-like monkey)', units: 'metres, stands on y=0, nose to +x', size_m: {min: [0.5, 0.45, 0.28], max: [1.1, 0.95, 0.6]}, floor_contact: 'mesh', check: {anim: 0.9}},   // same inputs as station3d/objects.js (a_monkey)
    // species movement: ONE idle loop, driven by time, no walking gait (legs are static meshes). Declared per species, nothing shared.
    movements: [
      {name: 'look_around_and_eat', kind: 'time', times: [0, 0.4, 0.87, 1.3, 2.2, 3.0], min_changed_nodes: 2, min_displacement_m: 0.05, note: 'head looks around (sin(t*1.3)), one arm brings the banana up about every 3.5 s (sin(t*1.8)); sits, no legs/gait'},
    ],
    rules: {material: 'flat-colour lit materials', light: 'standard lit', physics: 'sits; no walk, climb or jump cycle exists', sound: 'chatter (not part of this asset)'},
  },
  goat: {
    category: 'animal', name: 'Goat (cream coat, dark hindquarters)', used_in: ['station3d'], tags: ['goat','india','farm','grazing'],
    sources: [{path: 'assets3d/animals.js', export: 'goat'}],
    meta: {kind: 'animal', species: 'Capra hircus (goat)', units: 'metres, stands on y=0, nose to +x', size_m: {min: [0.7, 0.65, 0.25], max: [1.5, 1.4, 0.55]}, floor_contact: 'mesh', check: {anim: 1.4}},   // same inputs as station3d/objects.js (a_goat)
    // species movement: ONE idle loop, driven by time, no walking gait (legs are static meshes). Declared per species, nothing shared.
    movements: [
      {name: 'graze_and_chew', kind: 'time', times: [0, 0.5, 1.2, 2.6, 3.5, 5.2], min_changed_nodes: 2, min_displacement_m: 0.15, static_below_frac: 0.2, note: 'neck lowers to graze about every 10 s (sin(t*0.6)), head chews (sin(t*7)); legs never move'},
    ],
    rules: {material: 'flat-colour lit materials', light: 'standard lit', physics: 'static feet; no walk cycle exists', sound: 'bleat (not part of this asset)'},
  },
  cow_zebu: {
    category: 'animal', name: 'Zebu cow (Indian cow, cartoon style)', used_in: [], tags: ['cow', 'zebu', 'india', 'farm', 'grazing'],
    sources: [{path: 'assets3d/zebu_cow.js', export: 'zebuCow'}],
    meta: {kind: 'animal', species: 'Bos indicus (zebu)', units: 'metres, stands on y=0, nose to +x', size_m: {min: [1.4, 1.1, 0.5], max: [2.8, 1.9, 1.0]}, floor_contact: 'mesh', check: {anim: 2.0}},
    movements: [
      {name: 'graze_and_tail_swish', kind: 'time', times: [0, 0.8, 1.6, 2.4, 3.5, 5.0], min_changed_nodes: 3, min_displacement_m: 0.3, static_below_frac: 0.2, note: 'neck lowers to graze about every 14 s (sin(t*0.45)), tail swishes (sin(t*2.4)), small head nod; legs never move'},
    ],
    rules: {material: 'flat-colour lit materials, brown patches kept from the old cow', light: 'standard lit', physics: 'static feet; no walk cycle exists', sound: 'bell (not part of this asset)'},
  },
  elephant: {
    category: 'animal', name: 'Indian elephant (cartoon style)', used_in: [], tags: ['elephant', 'india', 'trunk', 'ears', 'tusks'],
    sources: [{path: 'assets3d/elephant.js', export: 'elephant'}],
    meta: {kind: 'animal', species: 'Elephas maximus (Asian elephant)', units: 'metres, stands on y=0, nose to +x', size_m: {min: [3.0, 2.2, 1.2], max: [6.0, 3.6, 3.0]}, floor_contact: 'mesh', check: {anim: 1.0}},
    movements: [
      {name: 'trunk_ears_tail', kind: 'time', times: [0, 0.6, 1.3, 2.0, 3.0, 4.0], min_changed_nodes: 8, min_displacement_m: 0.15, static_below_frac: 0.07, note: 'trunk sways along its length, ears flap (sin(t*2.4)), tail swishes, head turns a little; legs never move'},
    ],
    rules: {material: 'flat-colour lit materials, grey skin, ivory tusks', light: 'standard lit', physics: 'static feet; no walk cycle exists', sound: 'trumpet (not part of this asset)'},
  },
  monkey_macaque: {
    category: 'animal', name: 'Macaque monkey (sitting, eating a banana)', used_in: [], tags: ['monkey', 'macaque', 'india', 'banana', 'sitting'],
    sources: [{path: 'assets3d/macaque.js', export: 'macaque'}],
    meta: {kind: 'animal', species: 'Macaca mulatta (rhesus macaque)', units: 'metres, sits on y=0, nose to +x', size_m: {min: [0.5, 0.45, 0.3], max: [1.0, 0.95, 0.6]}, floor_contact: 'mesh', check: {anim: 0.9}},
    movements: [
      {name: 'look_eat_tail', kind: 'time', times: [0, 0.4, 0.87, 1.3, 2.2, 3.0], min_changed_nodes: 3, min_displacement_m: 0.05, note: 'head looks around (sin(t*1.3)), one arm brings the banana up about every 3.5 s, tail sways; sits, no gait'},
    ],
    rules: {material: 'flat-colour lit materials', light: 'standard lit', physics: 'sits; no walk, climb or jump cycle exists', sound: 'chatter (not part of this asset)'},
  },
};
