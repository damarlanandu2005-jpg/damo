// w26: one source for the 3D plates (plates.json) and the 2D animation.
// A "scene plate" is a wide, high-resolution view of one room. Beats move one continuous camera inside it;
// the camera only cuts when the place (or a close detail view) changes.
'use strict';
require('./mani_rig.js');
const R = globalThis.RIG;
const fs = require('fs'), path = require('path');

// ------------------------------------------------------------------ plates
const plates = {};
const PPM = 880;                                   // pixels per metre at the reference depth
function scene(id, set, args, [x0, x1, z0, z1], more = {}) {
  const yref = 0.5, dist = 5.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const cam = [cx, yref - dist, cz + 0.3], aim = [cx, yref, cz];
  const d = Math.hypot(dist, 0.3);
  plates[id] = { id, set, args, cam, aim, lens: 36 * d / (z1 - z0), res: [Math.round((x1 - x0) * PPM / 2) * 2, Math.round((z1 - z0) * PPM / 2) * 2], ev: 0.7, chars: [], ...more };
}
function detail(id, set, args, cam, aim, lens, more = {}) { plates[id] = { id, set, args, cam, aim, lens: lens / 1.1, res: [1188, 2112], ev: 0.7, chars: [], detail: true, ...more }; }
const body = (at) => ({ at, h: 1.5 });             // unseen body so the cartoon casts a real shadow

const KIT = [-2.05, 1.5, -0.2, 3.2];
scene('kit', 'kitchen', { state: 'night', plate: true }, KIT, { ev: 1.45 });
scene('kit_open', 'kitchen', { state: 'night', plate: true, fridge_open: true }, KIT, { ev: 1.3 });
scene('kit_lit', 'kitchen', { state: 'lit', plate: true }, KIT, { ev: 0.35 });
scene('kit_lit_after', 'kitchen', { state: 'lit', plate: false, jar: false }, KIT, { ev: 0.35 });
scene('bed', 'bedroom', {}, [-1.55, 1.6, -0.2, 2.9], { ev: 1.25 });
scene('hall_open', 'hall', { opened: true }, [-1.35, 1.35, -0.25, 2.8], { ev: 1.1 });
scene('hall_shut', 'hall', { latch: 0.0 }, [-1.35, 1.35, -0.25, 2.8], { ev: 1.1 });
scene('nbed', 'nbed', {}, [-1.55, 1.55, -0.2, 2.9], { ev: 1.3 });
scene('balc', 'balcony', {}, [-1.65, 1.75, -0.25, 3.0], { ev: 1.2 });
scene('office', 'office', {}, [-1.3, 1.3, -0.2, 2.9], { ev: 0.0 });
scene('sink', 'sink', {}, [-0.85, 0.95, -0.2, 2.5], { ev: 0.3 });
scene('morn', 'hall', { morning: true, door: false }, [-1.35, 1.35, -0.25, 2.85], { ev: 0.0 });
detail('d_curd', 'kitchen', { state: 'night', plate: true }, [-0.55, -1.35, 1.12], [-0.55, -0.06, 0.66], 70, { ev: 1.7, dof: 1.2 });
detail('d_rice', 'kitchen', { state: 'night', plate: true }, [0.3, -1.35, 1.15], [0.3, 0.05, 0.72], 68, { ev: 1.7, dof: 1.2 });
detail('d_plate', 'kitchen', { state: 'night', plate: true }, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: 1.7, dof: 2.0 });
detail('d_plate_lit', 'kitchen', { state: 'lit', plate: true }, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: -0.55, dof: 2.0 });
detail('d_plate_pk', 'kitchen', { state: 'lit', plate: true, pickle: 2 }, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: -0.55, dof: 2.0 });
detail('d_plate_empty', 'kitchen', { state: 'lit', plate: false }, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: -0.7, dof: 2.0 });
detail('d_latch0', 'hall', { latch: 0.0 }, [0.36, -0.05, 1.16], [0.36, 1.64, 1.11], 66, { ev: 1.1, dof: 1.8 });
detail('d_latch1', 'hall', { latch: 1.0 }, [0.36, -0.05, 1.16], [0.36, 1.64, 1.11], 66, { ev: 1.1, dof: 1.8 });

// real shadows for characters that stand still
plates.kit_lit.chars.push(body([-1.36, 0.95, 0]), body([0.68, 0.45, 0]));
plates.kit.chars.push(body([-1.36, 0.95, 0]));
plates.sink.chars.push(body([-0.14, 1.34, 0]));
plates.morn.chars.push(body([0.55, -0.15, 0]));

// ------------------------------------------------------------------ light on the characters, per room
// side: where the key light comes from (-1 left, +1 right); colours are "r,g,b"
const LIGHTS = {
  night:  { side: 1,  key: '255,176,92',  ka: 0.34, shadow: '66,44,150', sa: 0.55, bounce: '255,110,70', gloss: 0.34, rim: '110,170,255', tint: '236,230,255' },
  lit:    { side: -1, key: '255,236,180', ka: 0.30, shadow: '150,60,90', sa: 0.40, bounce: '255,160,70', gloss: 0.40, rim: '255,222,150', tint: '255,250,238' },
  fridge: { side: 1,  key: '214,245,255', ka: 0.46, shadow: '60,40,140', sa: 0.55, bounce: '90,200,255', gloss: 0.48, rim: '180,236,255', tint: '236,240,255' },
  bed:    { side: -1, key: '255,160,76',  ka: 0.36, shadow: '48,40,150', sa: 0.58, bounce: '255,120,60', gloss: 0.32, rim: '130,180,255', tint: '232,226,255' },
  nbed:   { side: 1,  key: '168,190,255', ka: 0.34, shadow: '88,36,130', sa: 0.55, bounce: '255,120,90', gloss: 0.32, rim: '255,180,100', tint: '232,226,255' },
  balc:   { side: -1, key: '255,178,100', ka: 0.34, shadow: '44,46,150', sa: 0.58, bounce: '255,130,80', gloss: 0.34, rim: '150,196,255', tint: '230,230,255' },
  day:    { side: 1,  key: '255,240,196', ka: 0.28, shadow: '120,80,150', sa: 0.34, bounce: '255,180,110', gloss: 0.40, rim: '255,226,160', tint: '255,255,252' },
  warmday:{ side: 1,  key: '255,214,140', ka: 0.34, shadow: '140,60,110', sa: 0.36, bounce: '255,150,80', gloss: 0.40, rim: '255,206,120', tint: '255,248,236' },
};
const lightOf = id => id === 'kit_open' ? LIGHTS.fridge : id.startsWith('kit_lit') || id === 'sink' || /d_plate_(lit|pk|empty)/.test(id) ? LIGHTS.lit
  : id.startsWith('kit') || id.startsWith('d_') ? LIGHTS.night : id === 'bed' || id.startsWith('hall') ? LIGHTS.bed : id === 'nbed' ? LIGHTS.nbed
  : id === 'balc' ? LIGHTS.balc : id === 'office' ? LIGHTS.day : LIGHTS.warmday;

// ------------------------------------------------------------------ poses
const S = (name, t, o) => ({ ...R.O0(name, t), ...o });
const Q = o => R.P(o);
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
const wav = (t, f) => Math.sin(t * f);
const breathe = (t, o) => ({ ...o, dy: (o.dy || 0) + wav(t, 2.4) * 9 });
const eatPose = (t, o = {}) => {
  const c = (t * 0.85) % 1, up = c < 0.45 ? ease(c / 0.45) : c < 0.65 ? 1 : 1 - ease((c - 0.65) / 0.35);
  return Q({ sit: 1, face: 'sleep', wR: [lerp(250, 150, up), lerp(-880, -1340, up)], gR: 'grip', wL: [-330, -900],
    talk: c > 0.45 && c < 0.65 ? 0.7 : c >= 0.65 ? Math.abs(wav(t, 18)) * 0.25 : 0, tilt: wav(t, 1.7) * 0.05, nod: up * 12, morsel: c > 0.1 && c < 0.55, ...o });
};
const mixPose = (t, o = {}) => Q({ sit: 1, face: 'sleep', wR: [190 + wav(t, 9) * 90, -910 + Math.cos(t * 9) * 35], gR: 'grip', wL: [-330, -900], tilt: -0.06 + wav(t, 2) * 0.03, ...o });
const walkSleep = (t, o = {}) => S('walk', t * 0.8, { face: 'sleep', wL: [-300, -1010 + wav(t, 5) * 30], wR: [420, -1060 - wav(t, 5) * 30], gL: 'open', gR: 'open', tilt: 0.1 + wav(t, 2.5) * 0.04, ...o });
const sideSleep = (t, dir, o = {}) => S('walk', t * 0.8, { face: 'sleep', yaw: dir, wL: [dir * 430, -1100], wR: [dir * 500, -1160], gL: 'open', gR: 'open', ...o });

// ------------------------------------------------------------------ beats
const c = (who, at, pose, o = {}) => ({ who, at, pose, ...o });
const SIT = [-0.12, 0.42, 0.06], DOOR = [-1.36, 0.95, 0], UNC = [0.68, 0.45, 0];
const shots = [];
// cam: [x, z, height of view in metres] aimed at depth y=0.5 (or [x,y,z,h]); cam2: where it has crept to by the end
function sh(t0, plate, cam, chars = [], o = {}) {
  const roomy = v => (chars.length && v[3] < 1.8 ? [v[0], v[1], v[2], v[3] * 1.18] : v);   // wide framing: no giant faces
  const four = v => v && roomy(v.length === 3 ? [v[0], 0.5, v[1], v[2]] : v);
  shots.push({ t0, plate, cam: four(cam), cam2: four(o.cam2), chars, fx: [], ...o, ...(o.cam2 ? { cam2: four(o.cam2) } : {}) });
}
const man = (pose, o) => c('mani', SIT, pose, o);

// L0 hook
sh(0.00, 'kit', [-0.12, 1.02, 2.3], [man(t => eatPose(t))], { cam2: [-0.12, 1.02, 2.05], fx: ['zzz'] });
sh(1.62, 'kit', [-0.12, 1.03, 1.45], [man(t => eatPose(t + 0.3))], { cam2: [-0.12, 1.05, 1.35], fx: ['zzz'] });
// L1 one o'clock, opens his door
sh(3.38, 'bed', [-0.02, 1.6, 2.12, 1.2], [], { cam2: [-0.02, 1.6, 2.12, 1.05], fx: ['oneoclock'] });
sh(4.45, 'bed', [-0.3, 1.0, 2.0], [c('mani', [-0.35, 0.4, -0.05], (t, u) => Q({ face: 'sleep', tilt: lerp(-0.25, 0.05, ease(u)), dy: lerp(330, 0, ease(u)), wL: [-480, -1150], wR: [470, -1180], gL: 'open', gR: 'open' }), { clip: 0.5, still: true })]);
sh(5.75, 'hall_open', [0.1, 1.15, 2.75], [c('mani', [0.55, -0.2, 0], t => walkSleep(t), { to: [0.0, 1.45, 0] })], { cam2: [0.0, 1.1, 2.4] });
// L2 neighbour's house, fridge, curd rice
sh(7.30, 'nbed', [-0.22, 1.05, 3.05], [
  c('mani', [1.15, 1.25, 0], t => sideSleep(t, -1), { to: [-0.55, 1.25, 0] }),
  c('pushpa', [0.68, 0.85, 0.76], t => Q({ face: 'sleep' }), { lie: true }),
  c('nanna', [0.68, 0.35, 0.56], t => breathe(t, Q({ face: 'sleep', talk: 0.15 + 0.15 * wav(t, 2.4) })), { lie: true }),
  ], { cam2: [-0.3, 1.05, 2.85], fx: ['zzzsleepers'] });
sh(9.10, 'kit_open', [0.45, 1.05, 2.5], [c('mani', [-0.75, 0.55, 0], t => sideSleep(t, 1), { to: [0.2, 0.55, 0], walkEnd: 0.65 })], { cam2: [0.55, 1.0, 2.1] });
sh(10.95, 'kit', [-0.12, 0.92, 1.9], [man(t => mixPose(t))], { cam2: [-0.12, 0.9, 1.65], fx: ['steam'] });
// L3 surprise
sh(13.30, 'kit', [-1.3, 1.12, 2.0], [c('nanna', DOOR, (t, u) => Q({ face: 'shock', wL: [-330, -1450], wR: [330, -1450], gL: 'open', gR: 'open', dy: u < 0.3 ? -90 * Math.sin(u / 0.3 * 3.14) : 0 }), { still: true }), man(t => mixPose(t))], { cam2: [-1.34, 1.15, 1.6], fx: ['shock'] });
// L4 owner came into the kitchen
sh(14.85, 'kit_lit', [-0.6, 1.15, 3.3], [c('nanna', DOOR, t => breathe(t, Q({ face: 'shock', wL: [-420, -760], wR: [420, -760] }))), man(t => eatPose(t))], { cam2: [-0.6, 1.12, 3.2] });
sh(16.55, 'kit_lit', [-0.12, 1.03, 1.65], [man(t => mixPose(t, { tilt: 0.12 })), c('nanna', DOOR, t => Q({ face: 'shock' }))], { cam2: [-0.12, 1.03, 1.5] });
// L5-7 "uncle, the pickle please"
sh(18.05, 'kit_lit', [0.0, 1.03, 1.4], [man((t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [520, -1350], gR: 'open', wL: [-330, -900], tilt: 0.08 }))], { cam2: [0.02, 1.03, 1.32] });
sh(19.30, 'kit_lit', [0.2, 1.08, 3.0], [man((t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [560, -1330 + wav(t, 7) * 40], gR: 'point', wL: [-330, -900] })), c('nanna', UNC, t => Q({ face: 'shock', wR: [330, -1500], gR: 'open', tilt: -0.05 }))], { cam2: [0.22, 1.1, 2.85] });
sh(20.75, 'kit_lit', [-1.34, 1.15, 1.7], [c('nanna', DOOR, t => Q({ face: 'shock', wR: [200, -1400], gR: 'point', wL: [-420, -760], tilt: 0.1 }), { still: true })], { cam2: [-1.36, 1.18, 1.5], fx: ['question'] });
// L8 office
const boss = c('vijay', [0.62, 0.7, 0], t => S('angry', t, {}));
sh(22.20, 'office', [0.1, 1.15, 2.75], [c('mani', [0.0, 0.5, 0.1], t => Q({ sit: 1, face: 'tired', wR: [300 + wav(t, 11) * 40, -900], gR: 'grip', wL: [-300 - wav(t, 13) * 40, -900], gL: 'grip' })), boss], { cam2: [0.05, 1.1, 2.5] });
sh(24.00, 'office', [0.0, 1.05, 1.6], [c('mani', [0.0, 0.5, 0.1], (t, u) => Q({ sit: 1, face: u < 0.5 ? 'tired' : 'sleep', wL: [-250, -1250], gL: 'open', wR: [300, -900], tilt: -0.1 - 0.12 * ease(u), nod: 40 * ease(u) })), boss], { cam2: [0.0, 1.02, 1.35], fx: ['sweat'] });
// L9 sleepwalking habit
const asleep = c('mani', [0.8, 0.45, 0.62], t => breathe(t, Q({ face: 'sleep', talk: 0.12 + 0.12 * wav(t, 2.4) })), { lie: true });
sh(25.80, 'bed', [-0.2, 1.2, 2.85], [asleep], { cam2: [-0.28, 1.15, 2.6], fx: ['zzzbed', 'dream'] });
// L10 up from bed at one
sh(29.10, 'bed', [-0.02, 1.6, 2.12, 1.15], [asleep], { cam2: [-0.02, 1.6, 2.12, 1.3], fx: ['oneoclock'] });
sh(30.45, 'bed', [-0.35, 1.0, 1.75], [c('mani', [-0.35, 0.4, -0.05], (t, u) => Q({ face: 'sleep', dy: lerp(300, 0, ease(Math.min(1, u * 1.5))), wL: [-420, -1000], wR: [420, -1040], gL: 'open', gR: 'open', tilt: 0.12 }), { clip: 0.5, still: true })], { cam2: [-0.35, 1.02, 1.6] });
sh(31.90, 'bed', [0.35, 1.0, 2.8], [c('mani', [-0.2, -0.3, 0], t => walkSleep(t), { to: [0.75, -0.3, 0] })]);
// L11 latch, balcony, neighbour door
sh(33.15, 'd_latch0', null, [], { swap: { at: 0.55, plate: 'd_latch1' }, fx: ['hand'] });
sh(34.75, 'balc', [-0.65, 1.05, 2.7], [c('mani', [-1.15, 0.3, 0], t => sideSleep(t, 1), { to: [0.35, 0.3, 0] })], { cam2: [0.35, 1.1, 2.7], fx: ['cctv'] });
sh(36.30, 'balc', [0.9, 1.1, 2.6], [c('mani', [0.35, 0.2, 0], t => sideSleep(t, 1), { to: [1.3, 1.15, 0] })], { cam2: [1.1, 1.1, 2.15] });
// L12 humidity, doors left open
const sleepers = [c('pushpa', [0.68, 0.85, 0.76], t => Q({ face: 'sleep' }), { lie: true }), c('nanna', [0.68, 0.35, 0.56], t => breathe(t, Q({ face: 'sleep' })), { lie: true })];
sh(37.85, 'nbed', [-0.4, 0.98, 2.55], sleepers, { cam2: [0.0, 1.1, 2.8], fx: ['zzzsleepers', 'breeze'] });
sh(40.20, 'nbed', [0.9, 0.9, 1.7], sleepers, { cam2: [0.92, 1.0, 1.55], fx: ['breeze'] });
// L13 straight to the kitchen
sh(42.35, 'kit', [-0.6, 1.1, 2.9], [c('mani', [-1.35, 0.6, 0], t => sideSleep(t, 1), { to: [0.1, 0.55, 0] })], { cam2: [0.05, 1.1, 2.7] });
// L14 fridge
sh(45.00, 'kit_open', [0.55, 1.0, 1.75], [c('mani', [0.2, 0.55, 0], t => breathe(t, Q({ face: 'sleep', yaw: 1, wR: [560, -1150], gR: 'grip', wL: [300, -900] })))], { cam2: [0.62, 0.98, 1.55], fx: ['cold'] });
// L15-16 curd, rice
sh(46.95, 'd_curd', null, [], { fx: ['glint'] });
sh(48.50, 'd_rice', null, [], { fx: ['glint', 'steam'] });
// L17 sits and eats
sh(50.15, 'kit', [-0.12, 0.98, 2.2], [man(t => mixPose(t))], { cam2: [-0.12, 0.95, 1.9] });
sh(51.90, 'd_plate', null, [], { fx: ['mixhand'] });
// L18 noise, owner with a stick
sh(54.10, 'nbed', [-0.25, 1.0, 2.2], [c('pushpa', [0.68, 0.85, 0.76], t => Q({ face: 'sleep' }), { lie: true }),
  c('nanna', [-0.42, 0.45, -0.02], (t, u) => Q({ face: u < 0.35 ? 'sleep' : 'shock', dy: lerp(340, 0, ease(Math.min(1, u * 2.2))), wR: [420, -1400], gR: 'open', wL: [-420, -800] }), { clip: 0.55, still: true })], { cam2: [-0.3, 1.0, 1.95], fx: ['clang'] });
const stick = (face, o = {}) => t => Q({ face, prop: 'stick', wR: [520, -1650], gR: 'grip', ...o });
sh(55.90, 'kit', [-0.62, 1.12, 3.3], [c('nanna', DOOR, stick('angry')), man(t => eatPose(t))], { cam2: [-0.64, 1.12, 3.15], fx: ['dim'] });
// L19 light on: the camera whips to the switch
sh(58.05, 'kit', [-1.18, 1.6, 1.3, 0.95], [], { swap: { at: 0.55, plate: 'kit_lit' }, fx: ['hand', 'flash'], sw: [-1.245, 1.55, 1.34] });
// L20 the neighbour boy eating
sh(59.75, 'kit_lit', [-0.62, 1.12, 3.3], [c('nanna', DOOR, stick('shock')), man(t => eatPose(t))], { cam2: [-0.62, 1.1, 3.15] });
sh(61.65, 'kit_lit', [-0.12, 1.0, 1.7], [man(t => eatPose(t)), c('nanna', DOOR, stick('shock'))], { cam2: [-0.12, 1.0, 1.5] });
// L21 turns to the raised stick
sh(63.65, 'kit_lit', [-1.3, 1.18, 1.9], [c('nanna', DOOR, t => Q({ face: 'angry', prop: 'stick', wR: [500 + wav(t, 20) * 12, -1760], gR: 'grip', wL: [-300, -1100], gL: 'fist' }))], { cam2: [-1.34, 1.2, 1.65] });
sh(65.35, 'kit_lit', [-0.12, 1.03, 1.5], [man((t, u) => Q({ sit: 1, face: 'sleep', yaw: lerp(0.9, -0.45, ease(Math.min(1, u * 1.2))), wR: [190, -1100], gR: 'grip', wL: [-330, -900] }))], { cam2: [-0.12, 1.03, 1.4] });
// L22 sleep stupor
sh(67.40, 'kit_lit', [-0.12, 1.05, 1.3], [man(t => Q({ sit: 1, face: 'sleep', tilt: wav(t, 2.6) * 0.16, wR: [260, -900], wL: [-330, -900], talk: 0.2 }))], { cam2: [-0.12, 1.05, 1.2], fx: ['zzz'] });
// L23 "the curd rice is bland"
sh(69.05, 'kit_lit', [-0.12, 0.92, 1.75], [man((t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [420, -1150], gR: 'open', wL: [-420, -1150], gL: 'open', tilt: -0.06 }))], { cam2: [-0.12, 0.92, 1.62] });
// L24 "add pickle from the jar on the fridge"
sh(70.65, 'kit_lit', [0.26, 1.35, 3.05], [man((t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [620, -1500 + wav(t, 6) * 30], gR: 'point', wL: [-330, -900] })), c('nanna', UNC, stick('shock', { wR: [480, -900] }))], { cam2: [0.28, 1.4, 2.85] });
sh(72.95, 'kit_lit', [0.76, 1.08, 1.82, 0.95], [], { cam2: [0.76, 1.08, 1.84, 0.8], fx: ['glint'], glint: [0.7, 0.98, 1.97] });
// L26 owner shock
sh(75.10, 'kit_lit', [0.68, 1.2, 1.55], [c('nanna', UNC, t => Q({ face: 'shock', wL: [-300, -1500], wR: [300, -1500], gL: 'open', gR: 'open', dx: wav(t, 30) * 8 }), { still: true })], { cam2: [0.68, 1.22, 1.35], fx: ['shock'] });
// L27 takes the jar, two pieces
sh(76.80, 'kit_lit_after', [0.2, 1.08, 3.0], [man(t => Q({ sit: 1, face: 'sleep', wR: [250, -900], wL: [-330, -900] })), c('nanna', UNC, t => Q({ face: 'tired', wL: [-120, -960], wR: [170, -960], gL: 'grip', gR: 'grip', holdJar: true }))], { cam2: [0.2, 1.05, 2.85] });
sh(78.35, 'd_plate_lit', null, [], { swap: { at: 0.6, plate: 'd_plate_pk' }, fx: ['drop'] });
sh(80.35, 'kit_lit', [-0.12, 1.03, 1.6], [man(t => eatPose(t))], { cam2: [-0.12, 1.03, 1.45] });
// L28-29 finishes, washes
sh(81.70, 'd_plate_empty', null, [], { fx: ['glint'] });
sh(83.12, 'sink', [0.05, 1.4, 1.05, 2.2], [c('mani', [-0.14, 1.34, 0], t => Q({ face: 'sleep', wL: [200 + wav(t, 16) * 25, -850], wR: [300 - wav(t, 16) * 25, -850], gL: 'open', gR: 'open', tilt: 0.1 }))], { cam2: [0.02, 1.4, 1.05, 1.95], fx: ['water'], basin: [0.2, 1.3, 0.88] });
// L30-31 thanks uncle, pay at month end
sh(84.33, 'kit_lit_after', [0.0, 1.05, 1.5], [man((t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [560 + wav(t, 10) * 60, -1520], gR: 'open', wL: [-330, -900] }))]);
sh(85.20, 'kit_lit_after', [0.2, 1.08, 3.0], [man((t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [520, -1350], gR: 'thumb', wL: [-330, -900] })), c('nanna', UNC, t => Q({ face: 'shock', wL: [-420, -760], wR: [420, -760] }))], { cam2: [0.2, 1.08, 2.85] });
// L32 goes home to sleep
sh(86.55, 'balc', [0.1, 1.1, 2.8], [c('mani', [0.6, 0.3, 0], t => sideSleep(t, -1), { to: [-1.0, 0.3, 0] })], { cam2: [-0.45, 1.1, 2.8], fx: ['cctv'] });
sh(87.75, 'bed', [-0.15, 1.05, 2.75], [asleep], { cam2: [-0.32, 0.98, 2.3], fx: ['zzzbed'] });
// L33 morning, CCTV video arrives
const sofa = [-0.25, 0.45, -0.12];
sh(89.35, 'morn', [0.15, 1.1, 3.05], [c('mani', sofa, t => Q({ face: 'neutral', wR: [230, -1080], gR: 'grip', prop: 'phone', wL: [-300, -900] }), { clip: 0.5 }), c('nanna', [0.55, -0.15, 0], t => Q({ face: 'smug', wR: [300, -1250], prop: 'phone', gR: 'grip' }))], { cam2: [0.13, 1.1, 2.9], fx: ['ping'] });
sh(91.55, 'morn', [-0.2, 1.0, 1.9], [], { fx: ['phone'] });
// L34 ashamed for a week
sh(94.15, 'morn', [-0.22, 0.98, 1.75], [c('mani', sofa, t => S('facepalm', t, { dx: wav(t, 24) * 6 }), { clip: 0.5 })], { cam2: [-0.24, 0.98, 1.5], fx: ['shame'] });
sh(95.85, 'morn', [-0.1, 1.15, 2.4], [c('mani', sofa, t => Q({ face: 'sad', wL: [-300, -1050], wR: [300, -1050], yaw: -0.4 }), { clip: 0.5 })], { cam2: [-0.1, 1.12, 2.3], fx: ['calendar'] });
// L35 subscribe
sh(97.65, 'morn', [-0.2, 1.12, 2.0], [c('mani', sofa, t => Q({ face: 'wink', wR: [560 + wav(t, 10) * 60, -1520], gR: 'open', wL: [-330, -900] }), { clip: 0.5 })], { cam2: [-0.2, 1.1, 1.85], fx: ['subscribe'] });

const DIALOG = { 5: 'mani', 6: 'mani', 23: 'mani', 24: 'mani', 30: 'mani', 31: 'mani' };
// fixed points in the rooms for drawn effects
const MARKS = {
  d_latch0: { knob: [0.44, 1.52, 1.09] }, d_latch1: { knob: [0.35, 1.52, 1.09] },
  d_plate: { rice: [-0.14, -0.14, 0.68] }, d_plate_lit: { p1: [0.0, -0.19, 0.64], p2: [0.01, -0.12, 0.64] },
  d_plate_pk: { p1: [0.0, -0.19, 0.64], p2: [0.01, -0.12, 0.64] }, d_plate_empty: { rice: [-0.12, -0.14, 0.62] },
  d_curd: { rice: [-0.57, -0.06, 0.70] }, d_rice: { rice: [0.3, 0.05, 0.78] },
  kit: { rice: [-0.12, -0.14, 0.66], cold: [0.72, 0.87, 0.9] }, kit_open: { cold: [0.72, 0.87, 0.9] },
  balc: { cctv: [0.99, 0.5, 2.24] }, nbed: { fan: [0.95, 0.32, 0.72] },
};
module.exports = { plates, shots, DIALOG, MARKS, lightOf, walkSleep, sideSleep };
if (require.main === module) {
  const list = Object.values(plates);
  fs.writeFileSync(path.join(__dirname, '../plates.json'), JSON.stringify(list, null, 1));
  console.log(list.length, 'plates', shots.length, 'beats');
}
