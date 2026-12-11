// Ramaiah's poses and faces. Every pose is a function of (view, phase or time) and returns what drawStick() takes.
import {rest, face, lerp, ease} from './stick.js';
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const F = {
  defeated: face('flat', {eye: 'half', py: -1, brow: -0.55, mouth: 'frown'}),
  sad: face('sad'),
  heavy: face('flat', {eye: 'line', brow: -0.7, mouth: 'frown'}),
  curious: face('neutral', {up: 0.4, py: 1, mouth: 'small'}),
  startled: face('shock'),
  worried: face('sad', {eye: 'wide', up: 0.4, mouth: 'small'}),
  wet: face('sad', {eye: 'line', mouth: 'flat'}),
  thoughtful: face('flat', {eye: 'open', brow: 0.1, py: 0.6}),
  soft: face('calm', {up: 0.3, py: 0.6}),
  inspired: face('calm', {up: 0.6, brow: 0.25, mouth: 'smirk'}),
};
const V = (view) => ({view: view === 'three' ? 'front' : view, yaw: view === 'three' ? 0.75 : 0});
const side = (v) => v === 'side', turnedBack = (v) => v === 'back';

export function walk(view, ph, mood) {              // mood 'sad' trudges with the hoe dragging, 'firm' strides with it on the shoulder
  const p = ph * 2 * PI, s = sin(p), c = cos(p), v = V(view), sad = mood === 'sad';
  const st = sad ? 0.75 : 1.15, up = sad ? 0.055 : 0.12;
  const o = {...v, lean: sad ? 0.22 : 0.05, tilt: sad ? 0.14 : -0.02, lift: sad ? -1 : 0.35, face: sad ? F.defeated : F.inspired, hold: sad ? 'hoeDrag' : 'hoeShoulder', eA: 1, eB: 1};
  if (view === 'front' || view === 'back') return rest({...o, lean: 0, tilt: s * (sad ? 0.045 : 0.025), hip: [s * 0.022, 0.45 + Math.abs(c) * 0.03], eB: -1, kA: 1, kB: -1,
    fA: [0.09, 0.02 + Math.max(0, c) * up], fB: [-0.09, 0.02 + Math.max(0, -c) * up], hA: sad ? [0.27, 0.34] : [0.3, 0.66], hB: [-0.25 + s * 0.03, 0.4 - s * 0.07 * st]});
  const w = view === 'three' ? 0.7 : 1;
  return rest({...o, hip: [0, (sad ? 0.43 : 0.45) + Math.abs(c) * (sad ? 0.025 : 0.045)], kA: 1, kB: 1, fA: [s * 0.22 * st * w, 0.02 + Math.max(0, c) * up], fB: [-s * 0.22 * st * w, 0.02 + Math.max(0, -c) * up],
    hA: sad ? [0.08, 0.33] : [0.2, 0.66], hB: [0.02 + s * 0.24 * st * w, 0.42 + Math.abs(s) * 0.05]});
}
export function stand(view, t, {mood = F.sad, lift = 0, lean = 0.1, hold = null, towel = 'shoulder', hA = null, hB = null} = {}) {
  const b = sin(t * 2.1) * 0.008, v = V(view), s = side(view);
  return rest({...v, lean, hip: [0, 0.46 + b], lift, face: mood, hold, towel, fA: s ? [0.05, 0.02] : [0.11, 0.02], fB: s ? [-0.05, 0.02] : [-0.11, 0.02],
    hA: hA ?? (s ? [0.04, 0.4 + b] : [0.26, 0.44 + b]), hB: hB ?? (s ? [0.06, 0.41 + b] : [-0.26, 0.44 + b])});
}
export function sit(view, t, {mood = F.heavy, lift = -1, head = 0} = {}) {   // on a root; head > 0 rests the brow on one hand
  const b = sin(t * 1.8) * 0.007, v = V(view), hy = 0.27, low = ease(head);
  const o = {...v, lift, face: mood, tilt: low * 0.12, lean: 0.06 + low * 0.16};
  if (side(view)) return rest({...o, hip: [-0.1, hy + b], fA: [0.27, 0.02], fB: [0.19, 0.02], kA: 1, kB: 1, eA: -1, eB: 1,
    hA: [lerp(0.2, 0.24, low), lerp(0.36, 0.78, low) + b], hB: [0.17, 0.36]});
  const three = view === 'three';
  return rest({...o, lean: o.lean * 0.5, hip: [three ? -0.06 : 0, hy + b], fA: [three ? 0.29 : 0.21, 0.02], fB: [three ? 0.03 : -0.21, 0.02], kA: 1, kB: three ? 1 : -1, eA: lerp(1, -1, low) > 0 ? 1 : -1, eB: -1,
    hA: [lerp(0.2, 0.24, low), lerp(0.34, 0.8, low) + b], hB: [three ? 0.02 : -0.2, 0.35]});
}
export function shelter(view, t, mood = F.startled) {      // towel held over the head, hunched against the rain
  const j = sin(t * 19) * 0.006, v = V(view), s = side(view);
  return rest({...v, towel: 'over', face: mood, lean: s ? 0.14 : 0, lift: 0.1, hip: [0, 0.42], fA: s ? [0.09, 0.02] : [0.14, 0.02], fB: s ? [-0.09, 0.02] : [-0.14, 0.02], kA: 1, kB: s ? 1 : -1, eA: -1, eB: 1,
    hA: s ? [0.34, 1.2 + j] : [0.38, 1.12 + j], hB: s ? [-0.18, 1.16 + j] : [-0.38, 1.12 + j]});
}
export function crouch(view, t, u, {mood = F.worried, hold = null, lift = -0.7} = {}) {   // u 0 standing .. 1 down on his haunches
  const k = ease(u), v = V(view), s = side(view), three = view === 'three';
  return rest({...v, face: mood, hold: k > 0.75 ? hold : null, lift: lift * k, lean: lerp(0.08, s || three ? 0.42 : 0.1, k), hip: [lerp(0, s ? -0.08 : -0.03, k), lerp(0.46, 0.25, k)],
    fA: s || three ? [lerp(0.05, 0.16, k), 0.02] : [0.16, 0.02], fB: s || three ? [lerp(-0.05, -0.06, k), 0.02] : [-0.16, 0.02], kA: 1, kB: s || three ? 1 : -1, eA: 1, eB: s ? 1 : -1,
    hA: [lerp(0.26, s || three ? 0.46 : 0.26, k), lerp(0.44, 0.13, k)], hB: [lerp(s ? 0.04 : -0.26, s ? 0.14 : -0.2, k), lerp(0.44, 0.3, k)]});
}
export function tie(view, t, u) {                    // u 0..1: takes the towel off the shoulder and winds it round his head
  const v = V(view), s = side(view), a = ease(u / 0.3), w = sin(u * 16) * 0.05, down = ease((u - 0.8) / 0.2);
  const hA = [lerp(0.26, 0.3 + w, a) - down * 0.04, lerp(0.44, 1.28, a) - down * 0.84], hB = [lerp(-0.26, -0.3 + w, a) + down * 0.04, lerp(0.44, 1.28, a) - down * 0.84];
  return rest({...v, towel: u < 0.12 ? 'shoulder' : u < 0.45 ? 'over' : 'turban', face: u < 0.5 ? F.thoughtful : F.inspired, lean: 0, lift: lerp(0, 0.4, u), hip: [0, 0.46 + down * 0.01],
    fA: s ? [0.07, 0.02] : [0.13, 0.02], fB: s ? [-0.07, 0.02] : [-0.13, 0.02], eA: -1, eB: 1, hA, hB});
}
