// Shot list of w26. One source for the 3D plates (plates.json) and the 2D animation.
'use strict';
require('./mani_rig.js');
const R = globalThis.RIG;
const fs = require('fs');

// ------------------------------------------------------------------ plates
const plates = {};
function P(id, set, args, cam, aim, lens, more = {}) {
  plates[id] = { id, set, args, cam, aim, lens, ev: 0.7, chars: [], anchorNames: [], marks: {}, ...more };
  return plates[id];
}
function A(p, name, at, o = {}) { p.anchorNames.push(name); p.chars.push({ at, h: 1.5, noshadow: true, ...o }); }
const NIGHT = { state: 'night', plate: true }, LIT = { state: 'lit', plate: true };
const SIT = [-0.12, 0.42, 0.06];
let p;

p = P('k_eat', 'kitchen', NIGHT, [-0.05, -4.3, 1.5], [-0.05, 0.4, 1.1], 58, { ev: 1.45 }); A(p, 'sit', SIT);
p = P('k_face', 'kitchen', NIGHT, [-0.12, -2.5, 1.3], [-0.12, 0.42, 0.98], 66, { ev: 1.45, dof: 1.6 }); A(p, 'sit', SIT);
P('b_clock', 'bedroom', {}, [-0.02, -0.6, 2.18], [-0.02, 1.6, 2.18], 80, { ev: 1.2, dof: 2.0 });
p = P('b_wide', 'bedroom', {}, [0, -4.4, 1.55], [-0.1, 0.6, 1.0], 55, { ev: 1.25 });
A(p, 'lie', [0.8, 0.45, 0.62]); A(p, 'up', [-0.35, 0.4, -0.05]); A(p, 'floor', [0.0, -0.3, 0], { noshadow: false }); A(p, 'exit', [0.75, -0.3, 0]);
p.marks = { seat: [-0.35, 0.18, 0.5] };
p = P('h_open', 'hall', { opened: true }, [0, -4.6, 1.4], [0, 0.8, 1.15], 55, { ev: 1.1 });
A(p, 'a', [0.55, -0.2, 0]); A(p, 'b', [0.0, 1.45, 0]);
p = P('n_wide', 'nbed', {}, [0, -4.5, 1.6], [0.05, 0.6, 1.0], 52, { ev: 1.3 });
A(p, 'w0', [1.05, -0.55, 0]); A(p, 'w1', [-0.75, -0.55, 0]); A(p, 'lie1', [0.68, 0.35, 0.56]); A(p, 'lie2', [0.68, 0.85, 0.76]); A(p, 'up', [-0.42, 0.45, -0.02]);
p.marks = { seat: [-0.4, 0.2, 0.55] };
P('n_fan', 'nbed', {}, [0.8, -1.9, 1.05], [0.85, 0.5, 0.75], 60, { ev: 1.35, dof: 1.4 });
p = P('k_fridge', 'kitchen', { state: 'night', fridge_open: true, table: false }, [0.2, -4.0, 1.4], [0.42, 0.9, 0.95], 58, { ev: 1.2 });
A(p, 'at', [0.16, 0.55, 0], { noshadow: false }); A(p, 'from', [-0.9, 0.4, 0]);
p = P('k_fridge_close', 'kitchen', { state: 'night', fridge_open: true, table: false }, [0.35, -2.1, 1.15], [0.66, 0.9, 0.9], 55, { ev: 1.0 });
A(p, 'at', [0.22, 0.6, 0]);
const DOOR = [[-0.6, -4.6, 1.55], [-0.72, 0.5, 1.12], 50];
p = P('k_door', 'kitchen', NIGHT, ...DOOR, { ev: 1.45 }); A(p, 'door', [-1.36, 0.95, 0], { noshadow: false }); A(p, 'sit', SIT);
p = P('k_door_lit', 'kitchen', LIT, ...DOOR, { ev: 0.35 }); A(p, 'door', [-1.36, 0.95, 0], { noshadow: false }); A(p, 'sit', SIT);
p = P('k_uncle', 'kitchen', LIT, [-1.0, -2.6, 1.3], [-1.3, 0.95, 1.0], 62, { ev: 0.35, dof: 1.8 }); A(p, 'door', [-1.36, 0.95, 0], { noshadow: false });
p = P('k_eat_lit', 'kitchen', LIT, [-0.05, -4.3, 1.5], [-0.05, 0.4, 1.1], 58, { ev: 0.35 }); A(p, 'sit', SIT);
p = P('k_face_lit', 'kitchen', LIT, [-0.12, -2.5, 1.3], [-0.12, 0.42, 0.98], 66, { ev: 0.35, dof: 1.6 }); A(p, 'sit', SIT);
p = P('k_two', 'kitchen', LIT, [0.2, -4.6, 1.55], [0.14, 0.7, 1.18], 54, { ev: 0.3 }); A(p, 'sit', SIT); A(p, 'unc', [0.68, 0.45, 0], { noshadow: false });
p = P('k_walk', 'kitchen', { state: 'night' }, [0, -4.7, 1.55], [0, 0.6, 1.15], 50, { ev: 1.45 }); A(p, 'a', [-1.15, 0.55, 0]); A(p, 'b', [0.05, 0.55, 0]);
P('k_curd', 'kitchen', NIGHT, [-0.55, -1.35, 1.12], [-0.55, -0.06, 0.66], 70, { ev: 1.7, dof: 1.2 });
P('k_rice', 'kitchen', NIGHT, [0.3, -1.35, 1.15], [0.3, 0.05, 0.72], 68, { ev: 1.7, dof: 1.2 });
P('k_plate', 'kitchen', { state: 'night', plate: true }, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: 1.7, dof: 2.0 });
P('k_plate_lit', 'kitchen', LIT, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: -0.55, dof: 2.0 });
P('k_plate_pk', 'kitchen', { state: 'lit', plate: true, pickle: 2 }, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: -0.55, dof: 2.0 });
P('k_plate_empty', 'kitchen', { state: 'lit', plate: false }, [-0.12, -0.95, 1.4], [-0.12, -0.14, 0.62], 62, { ev: -0.7, dof: 2.0 });
P('k_switch', 'kitchen', NIGHT, [-1.14, 0.25, 1.46], [-1.19, 1.6, 1.36], 78, { ev: 1.6 });
P('k_switch_on', 'kitchen', LIT, [-1.14, 0.25, 1.46], [-1.19, 1.6, 1.36], 78, { ev: 0.2 });
P('k_jar', 'kitchen', LIT, [0.45, -1.0, 1.85], [0.76, 1.08, 1.82], 72, { ev: 0.2, dof: 1.4 });
P('h_latch0', 'hall', { latch: 0.0 }, [0.36, -0.05, 1.16], [0.36, 1.64, 1.11], 66, { ev: 1.1, dof: 1.8 });
P('h_latch1', 'hall', { latch: 1.0 }, [0.36, -0.05, 1.16], [0.36, 1.64, 1.11], 66, { ev: 1.1, dof: 1.8 });
p = P('bal_wide', 'balcony', {}, [0, -4.6, 1.65], [0, 0.6, 1.15], 50, { ev: 1.2 }); A(p, 'a', [-1.2, 0.3, 0]); A(p, 'b', [0.55, 0.3, 0]);
p = P('bal_door', 'balcony', {}, [0.55, -3.5, 1.5], [0.95, 0.8, 1.12], 55, { ev: 1.2 }); A(p, 'a', [0.45, 0.15, 0], { noshadow: true }); A(p, 'b', [1.3, 1.15, 0]);
P('o_wide_bg', 'office', {}, [0, -4.5, 1.7], [0, 0.5, 1.1], 52, { ev: 0.0 });
p = plates.o_wide_bg; A(p, 'sit', [0.0, 0.5, 0.1]); A(p, 'boss', [0.72, 0.7, 0], { noshadow: false });
p = P('o_close', 'office', {}, [0, -2.8, 1.35], [0, 0.45, 1.02], 62, { ev: 0.0, dof: 1.8 }); A(p, 'sit', [0.0, 0.5, 0.1]);
p = P('sink', 'sink', {}, [0.05, -2.4, 1.5], [0.05, 1.4, 1.08], 52, { ev: 0.3 }); A(p, 'at', [-0.14, 1.34, 0], { noshadow: false });
p = P('h_morning', 'hall', { morning: true, door: false }, [0, -4.4, 1.55], [0, 0.5, 1.08], 53, { ev: 0.0 });
A(p, 'sofa', [-0.25, 0.45, -0.12]); A(p, 'unc', [0.55, -0.15, 0], { noshadow: false }); p.marks = { seat: [-0.25, 0.14, 0.5] };
p = P('h_morning_close', 'hall', { morning: true, door: false }, [-0.22, -2.4, 1.3], [-0.22, 0.45, 1.0], 60, { ev: 0.0, dof: 1.8 });
A(p, 'sofa', [-0.25, 0.45, -0.12]); p.marks = { seat: [-0.25, 0.14, 0.5] };

// ------------------------------------------------------------------ poses
const S = (name, t, o) => ({ ...R.O0(name, t), ...o });
const Q = o => R.P(o);
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
const wav = (t, f) => Math.sin(t * f);
const breathe = (t, o) => ({ ...o, dy: (o.dy || 0) + wav(t, 2.4) * 9 });
// eating by hand while asleep: dip to the plate, up to the mouth, chew
const eatPose = (t, o = {}) => {
  const c = (t * 0.85) % 1, up = c < 0.45 ? ease(c / 0.45) : c < 0.65 ? 1 : 1 - ease((c - 0.65) / 0.35);
  return Q({ sit: 1, face: 'sleep', wR: [lerp(250, 150, up), lerp(-880, -1340, up)], gR: 'grip', wL: [-330, -900],
    talk: c > 0.45 && c < 0.65 ? 0.7 : c >= 0.65 ? Math.abs(wav(t, 18)) * 0.25 : 0, tilt: wav(t, 1.7) * 0.05, nod: up * 12, morsel: c > 0.1 && c < 0.55, ...o });
};
const mixPose = (t, o = {}) => Q({ sit: 1, face: 'sleep', wR: [190 + wav(t, 9) * 90, -910 + Math.cos(t * 9) * 35], gR: 'grip', wL: [-330, -900], tilt: -0.06 + wav(t, 2) * 0.03, ...o });
const walkSleep = (t, o = {}) => S('walk', t * 0.8, { face: 'sleep', wL: [-300, -1010 + wav(t, 5) * 30], wR: [420, -1060 - wav(t, 5) * 30], gL: 'open', gR: 'open', tilt: 0.1 + wav(t, 2.5) * 0.04, ...o });
const sideSleep = (t, dir, o = {}) => S('walk', t * 0.8, { face: 'sleep', yaw: dir, wL: [dir * 430, -1100], wR: [dir * 500, -1160], gL: 'open', gR: 'open', ...o });

// ------------------------------------------------------------------ shots
// c(who, anchor, poseFn, opts)   opts: to (walk target anchor), clip (mark), over (in front of foreground), lie, flip, dy
const c = (who, at, pose, o = {}) => ({ who, at, pose, ...o });
const shots = [];
function sh(t0, plate, chars = [], o = {}) { shots.push({ t0, plate, chars, z: [1.02, 1.08], f: [0.5, 0.5], fx: [], ...o }); }

// L0 hook
sh(0.00, 'k_eat', [c('mani', 'sit', t => eatPose(t))], { z: [1.14, 1.24], f: [0.5, 0.55], fx: ['zzz'] });
sh(1.62, 'k_face', [c('mani', 'sit', t => eatPose(t + 0.3))], { z: [1.04, 1.1], fx: ['zzz'] });
// L1 one o'clock, opens his door
sh(3.38, 'b_clock', [], { z: [1.0, 1.1], fx: ['oneoclock'] });
sh(4.70, 'b_wide', [c('mani', 'up', (t, u) => Q({ face: 'sleep', tilt: lerp(-0.25, 0.05, ease(u)), dy: lerp(330, 0, ease(u)), wL: [-480, -1150], wR: [470, -1180], gL: 'open', gR: 'open' }), { clip: 'seat' })], { z: [1.05, 1.1], f: [0.45, 0.55] });
sh(5.75, 'h_open', [c('mani', 'a', t => walkSleep(t), { to: 'b' })], { z: [1.02, 1.07] });
// L2 neighbour's house, fridge, curd rice
sh(7.30, 'n_wide', [
  c('pushpa', 'lie2', t => Q({ face: 'sleep' }), { lie: true }),
  c('nanna', 'lie1', t => breathe(t, Q({ face: 'sleep', talk: 0.15 + 0.15 * wav(t, 2.4) })), { lie: true }),
  c('mani', 'w0', t => sideSleep(t, -1), { to: 'w1', over: true })], { z: [1.02, 1.07], fx: ['zzzsleepers'] });
sh(9.10, 'k_fridge', [c('mani', 'from', t => sideSleep(t, 1), { to: 'at', walkEnd: 0.7 })], { z: [1.02, 1.08], f: [0.55, 0.5] });
sh(10.95, 'k_eat', [c('mani', 'sit', t => mixPose(t))], { z: [1.12, 1.2], f: [0.5, 0.58], fx: ['steam'] });
// L3 surprise
sh(13.30, 'k_uncle', [c('nanna', 'door', (t, u) => Q({ face: 'shock', wL: [-330, -1450], wR: [330, -1450], gL: 'open', gR: 'open', dy: u < 0.3 ? -90 * wav(u / 0.3 * 3.14, 1) : 0 }))], { z: [1.05, 1.2], f: [0.5, 0.45], fx: ['shock'] });
// L4 owner came into the kitchen
sh(14.85, 'k_door_lit', [c('nanna', 'door', t => breathe(t, Q({ face: 'shock', wL: [-420, -760], wR: [420, -760] }))), c('mani', 'sit', t => eatPose(t))], { z: [1.02, 1.07] });
sh(16.55, 'k_face_lit', [c('mani', 'sit', t => mixPose(t, { tilt: 0.12 }))], { z: [1.04, 1.1] });
// L5-7 "uncle, the pickle please"
sh(18.05, 'k_face_lit', [c('mani', 'sit', (t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [520, -1350], gR: 'open', wL: [-330, -900], tilt: 0.08 }))], { z: [1.12, 1.16], f: [0.5, 0.45] });
sh(19.30, 'k_two', [c('mani', 'sit', (t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [560, -1330 + wav(t, 7) * 40], gR: 'point', wL: [-330, -900] })), c('nanna', 'unc', t => Q({ face: 'shock', wR: [330, -1500], gR: 'open', tilt: -0.05 }))], { z: [1.03, 1.08] });
sh(20.75, 'k_uncle', [c('nanna', 'door', t => Q({ face: 'shock', wR: [200, -1400], gR: 'point', wL: [-420, -760], tilt: 0.1 }))], { z: [1.15, 1.22], f: [0.5, 0.42], fx: ['question'] });
// L8 office
sh(22.20, 'o_wide_bg', [c('mani', 'sit', t => Q({ sit: 1, face: 'tired', wR: [300 + wav(t, 11) * 40, -900], gR: 'grip', wL: [-300 - wav(t, 13) * 40, -900], gL: 'grip' })), c('vijay', 'boss', t => S('angry', t, {}))], { z: [1.02, 1.07] });
sh(24.00, 'o_close', [c('mani', 'sit', (t, u) => Q({ sit: 1, face: u < 0.5 ? 'tired' : 'sleep', wL: [-250, -1250], gL: 'open', wR: [300, -900], tilt: -0.1 - 0.12 * ease(u), nod: 40 * ease(u) }))], { z: [1.04, 1.12], fx: ['sweat'] });
// L9 sleepwalking habit
sh(25.80, 'b_wide', [c('mani', 'lie', t => breathe(t, Q({ face: 'sleep', talk: 0.12 + 0.12 * wav(t, 2.4) })), { lie: true })], { z: [1.02, 1.08], f: [0.5, 0.56], fx: ['zzzbed', 'dream'] });
// L10 up from bed at one
sh(29.10, 'b_clock', [], { z: [1.12, 1.04], fx: ['oneoclock'] });
sh(30.60, 'b_wide', [c('mani', 'up', (t, u) => Q({ face: 'sleep', dy: lerp(300, 0, ease(Math.min(1, u * 1.5))), wL: [-420, -1000], wR: [420, -1040], gL: 'open', gR: 'open', tilt: 0.12 }), { clip: 'seat' })], { z: [1.1, 1.16], f: [0.42, 0.55] });
sh(31.90, 'b_wide', [c('mani', 'floor', t => walkSleep(t), { to: 'exit' })], { z: [1.02, 1.06] });
// L11 latch, balcony, neighbour door
sh(33.15, 'h_latch0', [], { z: [1.0, 1.06], swap: { at: 0.55, plate: 'h_latch1' }, fx: ['hand'] });
sh(34.75, 'bal_wide', [c('mani', 'a', t => sideSleep(t, 1), { to: 'b' })], { z: [1.02, 1.07], fx: ['cctv'] });
sh(36.30, 'bal_door', [c('mani', 'a', t => sideSleep(t, 1), { to: 'b' })], { z: [1.03, 1.08] });
// L12 humidity, doors left open
sh(37.85, 'n_wide', [
  c('pushpa', 'lie2', t => Q({ face: 'sleep' }), { lie: true }),
  c('nanna', 'lie1', t => breathe(t, Q({ face: 'sleep' })), { lie: true })], { z: [1.15, 1.04], f: [0.55, 0.52], fx: ['zzzsleepers', 'breeze'] });
sh(40.20, 'n_fan', [], { z: [1.0, 1.1], fx: ['breeze'] });
// L13 straight to the kitchen
sh(42.35, 'k_walk', [c('mani', 'a', t => sideSleep(t, 1), { to: 'b' })], { z: [1.02, 1.08] });
// L14 fridge
sh(45.00, 'k_fridge_close', [c('mani', 'at', t => breathe(t, Q({ face: 'sleep', yaw: 1, wR: [560, -1150], gR: 'grip', wL: [300, -900] })))], { z: [1.02, 1.1], fx: ['cold'] });
// L15-16 curd, rice
sh(46.95, 'k_curd', [], { z: [1.0, 1.14], fx: ['glint'] });
sh(48.50, 'k_rice', [], { z: [1.0, 1.14], fx: ['glint', 'steam'] });
// L17 sits and eats
sh(50.15, 'k_eat', [c('mani', 'sit', t => mixPose(t))], { z: [1.03, 1.08] });
sh(51.90, 'k_plate', [], { z: [1.0, 1.12], fx: ['mixhand'] });
// L18 noise, owner with a stick
sh(54.10, 'n_wide', [
  c('pushpa', 'lie2', t => Q({ face: 'sleep' }), { lie: true }),
  c('nanna', 'up', (t, u) => Q({ face: u < 0.35 ? 'sleep' : 'shock', dy: lerp(340, 0, ease(Math.min(1, u * 2.2))), wR: [420, -1400], gR: 'open', wL: [-420, -800] }), { clip: 'seat' })], { z: [1.08, 1.14], f: [0.42, 0.52], fx: ['clang'] });
sh(55.90, 'k_door', [c('nanna', 'door', t => breathe(t, Q({ face: 'angry', prop: 'stick', wR: [520, -1650], gR: 'grip' }))), c('mani', 'sit', t => eatPose(t))], { z: [1.02, 1.1], fx: ['dim'] });
// L19 light on
sh(58.05, 'k_switch', [], { z: [1.0, 1.08], swap: { at: 0.55, plate: 'k_switch_on' }, fx: ['hand', 'flash'] });
// L20 the neighbour boy eating
sh(59.75, 'k_door_lit', [c('nanna', 'door', t => Q({ face: 'shock', prop: 'stick', wR: [520, -1650], gR: 'grip' })), c('mani', 'sit', t => eatPose(t))], { z: [1.02, 1.07] });
sh(61.65, 'k_eat_lit', [c('mani', 'sit', t => eatPose(t))], { z: [1.14, 1.22], f: [0.5, 0.56] });
// L21 turns to the raised stick
sh(63.65, 'k_uncle', [c('nanna', 'door', t => Q({ face: 'angry', prop: 'stick', wR: [500 + wav(t, 20) * 12, -1760], gR: 'grip', wL: [-300, -1100], gL: 'fist' }))], { z: [1.02, 1.1] });
sh(65.35, 'k_face_lit', [c('mani', 'sit', (t, u) => Q({ sit: 1, face: 'sleep', yaw: lerp(0.9, -0.45, ease(Math.min(1, u * 1.2))), wR: [190, -1100], gR: 'grip', wL: [-330, -900] }))], { z: [1.05, 1.1] });
// L22 sleep stupor
sh(67.40, 'k_face_lit', [c('mani', 'sit', t => Q({ sit: 1, face: 'sleep', tilt: wav(t, 2.6) * 0.16, wR: [260, -900], wL: [-330, -900], talk: 0.2 }))], { z: [1.14, 1.2], f: [0.5, 0.45], fx: ['zzz'] });
// L23 "the curd rice is bland"
sh(69.05, 'k_eat_lit', [c('mani', 'sit', (t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [420, -1150], gR: 'open', wL: [-420, -1150], gL: 'open', tilt: -0.06 }))], { z: [1.14, 1.18], f: [0.5, 0.55] });
// L24 "add pickle from the jar on the fridge"
sh(70.65, 'k_two', [c('mani', 'sit', (t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [620, -1500 + wav(t, 6) * 30], gR: 'point', wL: [-330, -900] })), c('nanna', 'unc', t => Q({ face: 'shock', prop: 'stick', wR: [480, -900], gR: 'grip' }))], { z: [1.03, 1.1], f: [0.56, 0.48] });
sh(72.95, 'k_jar', [], { z: [1.0, 1.1], fx: ['glint'] });
// L26 owner shock
sh(75.10, 'k_uncle', [c('nanna', 'door', t => Q({ face: 'shock', wL: [-300, -1500], wR: [300, -1500], gL: 'open', gR: 'open', dx: wav(t, 30) * 8 }))], { z: [1.2, 1.3], f: [0.5, 0.4], fx: ['shock'] });
// L27 takes the jar, two pieces
sh(76.80, 'k_two', [c('mani', 'sit', t => Q({ sit: 1, face: 'sleep', wR: [250, -900], wL: [-330, -900] })), c('nanna', 'unc', t => Q({ face: 'tired', wL: [-120, -960], wR: [170, -960], gL: 'grip', gR: 'grip', holdJar: true }))], { z: [1.08, 1.14], f: [0.56, 0.55] });
sh(78.35, 'k_plate_lit', [], { z: [1.02, 1.1], swap: { at: 0.6, plate: 'k_plate_pk' }, fx: ['drop'] });
sh(80.35, 'k_face_lit', [c('mani', 'sit', t => eatPose(t, { face: 'sleep' }))], { z: [1.06, 1.1] });
// L28-29 finishes, washes
sh(81.70, 'k_plate_empty', [], { z: [1.02, 1.1], fx: ['glint'] });
sh(83.12, 'sink', [c('mani', 'at', t => Q({ face: 'sleep', wL: [200 + wav(t, 16) * 25, -850], wR: [300 - wav(t, 16) * 25, -850], gL: 'open', gR: 'open', tilt: 0.1 }))], { z: [1.04, 1.1], fx: ['water'] });
// L30-31 thanks uncle, pay at month end
sh(84.33, 'k_face_lit', [c('mani', 'sit', (t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [560 + wav(t, 10) * 60, -1520], gR: 'open', wL: [-330, -900] }))], { z: [1.04, 1.07] });
sh(85.20, 'k_two', [c('mani', 'sit', (t, u, m) => Q({ sit: 1, face: 'sleep', talk: m, wR: [520, -1350], gR: 'thumb', wL: [-330, -900] })), c('nanna', 'unc', t => Q({ face: 'shock', wL: [-420, -760], wR: [420, -760] }))], { z: [1.03, 1.07] });
// L32 goes home to sleep
sh(86.55, 'bal_wide', [c('mani', 'b', t => sideSleep(t, -1), { to: 'a' })], { z: [1.05, 1.02], fx: ['cctv'] });
sh(87.75, 'b_wide', [c('mani', 'lie', t => breathe(t, Q({ face: 'sleep', talk: 0.1 })), { lie: true })], { z: [1.08, 1.15], f: [0.48, 0.58], fx: ['zzzbed'] });
// L33 morning, CCTV video arrives
sh(89.35, 'h_morning', [c('mani', 'sofa', t => Q({ face: 'neutral', wR: [230, -1080], gR: 'grip', prop: 'phone', wL: [-300, -900] }), { clip: 'seat' }), c('nanna', 'unc', t => Q({ face: 'smug', wR: [300, -1250], prop: 'phone', gR: 'grip' }))], { z: [1.02, 1.07], fx: ['ping'] });
sh(91.55, 'h_morning_close', [], { z: [1.0, 1.04], fx: ['phone'] });
// L34 ashamed for a week
sh(94.15, 'h_morning_close', [c('mani', 'sofa', t => S('facepalm', t, { dx: wav(t, 24) * 6 }), { clip: 'seat' })], { z: [1.02, 1.1], fx: ['shame'] });
sh(95.85, 'h_morning', [c('mani', 'sofa', t => Q({ face: 'sad', wL: [-300, -1050], wR: [300, -1050], yaw: -0.4 }), { clip: 'seat' })], { z: [1.06, 1.1], f: [0.45, 0.52], fx: ['calendar'] });
// L35 subscribe
sh(97.65, 'k_eat', [c('mani', 'sit', t => Q({ sit: 1, face: 'wink', wR: [560 + wav(t, 10) * 60, -1520], gR: 'open', wL: [-330, -900] }))], { z: [1.06, 1.14], f: [0.5, 0.55], fx: ['subscribe'] });

// screen marks for 2D effects (projected by the 3D render)
const mk = (id, o) => Object.assign(plates[id].marks, o);
mk('h_latch0', { knob: [0.44, 1.52, 1.09] }); mk('h_latch1', { knob: [0.35, 1.52, 1.09] });
mk('k_switch', { sw: [-1.245, 1.55, 1.34] }); mk('k_switch_on', { sw: [-1.245, 1.55, 1.34] });
mk('k_plate', { rice: [-0.14, -0.14, 0.68] });
mk('k_plate_lit', { p1: [0.0, -0.19, 0.64], p2: [0.01, -0.12, 0.64] });
mk('k_plate_pk', { p1: [0.0, -0.19, 0.64], p2: [0.01, -0.12, 0.64] });
mk('k_plate_empty', { rice: [-0.12, -0.14, 0.62] });
mk('k_curd', { rice: [-0.57, -0.06, 0.70] }); mk('k_rice', { rice: [0.3, 0.05, 0.78] });
mk('k_eat', { rice: [-0.12, -0.14, 0.66] }); mk('k_jar', { jar: [0.7, 0.98, 1.97] });
mk('bal_wide', { cctv: [0.99, 0.5, 2.24] }); mk('n_wide', { fan: [0.95, 0.32, 0.72] }); mk('n_fan', { fan: [0.95, 0.32, 0.72] });
mk('sink', { basin: [0.2, 1.3, 0.88] }); mk('k_fridge_close', { cold: [0.72, 0.87, 0.9] });
mk('b_clock', { under: [-0.02, 1.55, 1.92] });
const DIALOG = { 5: 'mani', 6: 'mani', 23: 'mani', 24: 'mani', 30: 'mani', 31: 'mani' };
module.exports = { plates, shots, DIALOG, walkSleep, sideSleep };
if (require.main === module) {
  const used = new Set(shots.flatMap(s => [s.plate, s.swap && s.swap.plate]).filter(Boolean));
  const out = Object.values(plates).filter(q => used.has(q.id) || q.id === 'bal_wide');
  fs.writeFileSync(require('path').join(__dirname, '../plates.json'), JSON.stringify(out, null, 1));
  console.log(out.length, 'plates', shots.length, 'shots');
}
