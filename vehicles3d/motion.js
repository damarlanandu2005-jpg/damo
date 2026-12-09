// Motion library: pose functions for every body type from front, three-quarter, side and back views.
// A pose is what drawStick() takes. ph = cycle phase 0..1, t = seconds. o.k = body-type style (see BODY).
import {rest, face} from './stick.js';
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const BODY = {   // how a body type moves and stands (spec shape lives in SPEC below)
  man: {lean: 0.05, stride: 1, sc: 1.12}, kid: {lean: 0.03, stride: 0.8, sc: 0.78, bounce: 1.5},
  uncle: {lean: -0.02, stride: 0.85, sc: 1.12, sway: 1.6}, elder: {lean: 0.2, stride: 0.55, sc: 1.05, slow: 0.7},
  woman: {lean: 0.03, stride: 0.85, sc: 1.08},
};
const V = (view) => ({view: view === 'three' ? 'front' : view, yaw: view === 'three' ? 0.75 : 0});
const sd = (v) => v === 'side', fb = (v) => v === 'front' || v === 'back';
export function walk(view, ph, k = BODY.man, o = {}) {
  const p = ph * 2 * PI, s = sin(p), c = cos(p), st = k.stride, v = V(view), bob = (k.bounce ?? 1);
  if (sd(view)) return rest({...v, lean: k.lean, hip: [0, 0.45 + Math.abs(c) * 0.035 * bob], fA: [s * 0.22 * st, 0.02 + Math.max(0, c) * 0.1], fB: [-s * 0.22 * st, 0.02 + Math.max(0, -c) * 0.1], kA: 1, kB: 1,
    hA: [0.02 - s * 0.2 * st, 0.47], hB: [0.02 + s * 0.2 * st, 0.47], eA: 1, eB: 1, face: o.face ?? face('neutral'), ...o.over});
  if (view === 'three') return rest({...v, lean: k.lean, hip: [0, 0.45 + Math.abs(c) * 0.035 * bob], fA: [s * 0.2 * st, 0.02 + Math.max(0, c) * 0.1], fB: [-s * 0.2 * st, 0.02 + Math.max(0, -c) * 0.1], kA: 1, kB: 1,
    hA: [0.26 - s * 0.1 * st, 0.46 + s * 0.05], hB: [-0.26 - s * 0.1 * st, 0.46 - s * 0.05], face: o.face ?? face('neutral'), ...o.over});
  // front / back: feet step up and down, the body sways, hands swing a little
  return rest({...v, lean: 0, tilt: s * 0.03 * (k.sway ?? 1), hip: [s * 0.02 * (k.sway ?? 1), 0.45 + Math.abs(c) * 0.03 * bob], fA: [0.09, 0.02 + Math.max(0, c) * 0.1 * st], fB: [-0.09, 0.02 + Math.max(0, -c) * 0.1 * st], kA: 1, kB: -1,
    hA: [0.28 + s * 0.03, 0.44 + s * 0.06], hB: [-0.28 + s * 0.03, 0.44 - s * 0.06], face: o.face ?? face('neutral'), ...o.over});
}
export function run(view, ph, k = BODY.man, o = {}) {
  const p = ph * 2 * PI, s = sin(p), c = cos(p), v = V(view);
  if (sd(view)) return rest({...v, lean: 0.22, tilt: 0.04, hip: [0, 0.5 + Math.abs(c) * 0.06], fA: [s * 0.4, 0.03 + Math.max(0, c) * 0.24], fB: [-s * 0.4, 0.03 + Math.max(0, -c) * 0.24], kA: 1, kB: 1, hA: [0.05 - s * 0.38, 0.6 + c * 0.1], hB: [0.05 + s * 0.38, 0.6 - c * 0.1], eA: 1, eB: 1, face: face('shout', {talk: 0}), ...o.over});
  if (view === 'three') return rest({...v, lean: 0.2, tilt: 0.05, hip: [0, 0.5 + Math.abs(c) * 0.06], fA: [s * 0.4, 0.03 + Math.max(0, c) * 0.22], fB: [-s * 0.4, 0.03 + Math.max(0, -c) * 0.22], kA: 1, kB: 1, hA: [0.3 - s * 0.14, 0.58 + c * 0.1], hB: [-0.3 - s * 0.14, 0.58 - c * 0.1], face: face('shout', {talk: 0}), ...o.over});
  return rest({...v, lean: 0, tilt: s * 0.05, hip: [s * 0.03, 0.5 + Math.abs(c) * 0.07], fA: [0.09, 0.03 + Math.max(0, c) * 0.26], fB: [-0.09, 0.03 + Math.max(0, -c) * 0.26], kA: 1, kB: -1, hA: [0.3, 0.62 + s * 0.12], hB: [-0.3, 0.62 - s * 0.12], face: face('shout', {talk: 0}), ...o.over});
}
export function idle(view, t, k = BODY.man, o = {}) {
  const b = sin(t * 2.2) * 0.012, v = V(view);
  if (sd(view)) return rest({...v, lean: k.lean * 0.5, hip: [0, 0.46 + b], fA: [0.04, 0.02], fB: [-0.04, 0.02], hA: [0.02, 0.42 + b], hB: [0.05, 0.43 + b], face: o.face ?? face('neutral'), ...o.over});
  return rest({...v, lean: k.lean * 0.7, hip: [0, 0.46 + b], hA: [0.27, 0.45 + b], hB: [-0.27, 0.45 + b], face: o.face ?? face('neutral'), ...o.over});
}
export function sit(view, t, k = BODY.man, o = {}) {
  const b = sin(t * 2.2) * 0.008, v = V(view), hy = o.seatHip ?? 0.27;
  if (sd(view)) return rest({...v, lean: 0.03, hip: [0, hy + b], fA: [0.34, 0.02], fB: [0.28, 0.02], kA: 1, kB: 1, hA: [0.22, 0.34], hB: [0.2, 0.36], eA: 1, eB: 1, face: o.face ?? face('calm'), ...o.over});
  return rest({...v, hip: [0, hy + b], fA: [0.21, 0.02], fB: [-0.21, 0.02], kA: 1, kB: -1, hA: [0.2, 0.36], hB: [-0.2, 0.36], face: o.face ?? face('calm'), ...o.over});
}
export function talk(view, t, k = BODY.man, o = {}) {
  const v = V(view), g = [0.3 + sin(t * 2.3) * 0.06, 0.74 + sin(t * 3.1) * 0.12], mouth = sin(t * 13) > 0.1 ? 0.35 + 0.5 * Math.abs(sin(t * 7.7)) : 0;
  const f = view === 'back' ? face('neutral') : face('neutral', {talk: mouth});
  if (sd(view)) return rest({...v, lean: k.lean * 0.5, tilt: sin(t * 3) * 0.03, hip: [0, 0.46], fA: [0.04, 0.02], fB: [-0.04, 0.02], hA: [0.28 + sin(t * 2.3) * 0.06, 0.74 + sin(t * 3.1) * 0.12], hB: [0.04, 0.43], eA: -1, face: f, ...o.over});
  return rest({...v, lean: 0.02, tilt: sin(t * 3) * 0.03, hip: [0, 0.46], hA: g, hB: [-0.27, 0.45], eA: -1, face: f, ...o.over});
}
export function wave(view, t, k = BODY.man, o = {}) {
  const v = V(view), x = 0.14 + sin(t * 7) * 0.09;
  return rest({...v, tilt: -0.03, hip: [0, 0.46], hA: sd(view) ? [0.24 + sin(t * 7) * 0.08, 1.12] : [0.3 + sin(t * 7) * 0.08, 1.12], hB: sd(view) ? [0.04, 0.43] : [-0.27, 0.45], eA: -1, face: view === 'back' ? face('neutral') : face('laugh'), ...o.over});
}
// eat / drink: hand goes to the mouth and back (cycle ph 0..1). mouth is near y 1.0 on the card.
export function eat(view, ph, k = BODY.man, o = {}) {
  const v = V(view), u = (1 - cos(ph * 2 * PI)) / 2, mx = sd(view) ? 0.2 : 0.07, my = 1.0, plate = sd(view) ? [0.28, 0.62] : [0.26, 0.6];
  const h = [plate[0] + (mx - plate[0]) * u, plate[1] + (my - plate[1]) * u], chew = u > 0.7 ? face('eatA', {talk: 0.2 + 0.4 * Math.abs(sin(ph * 40))}) : face('calm');
  return rest({...v, lean: 0.02 + u * 0.03, hip: [0, 0.46], hA: h, hB: sd(view) ? [0.05, 0.43] : [-0.27, 0.45], eA: -1, face: view === 'back' ? face('neutral') : chew, ...o.over});
}
export function drink(view, ph, k = BODY.man, o = {}) {
  const v = V(view), u = (1 - cos(ph * 2 * PI)) / 2, mx = sd(view) ? 0.2 : 0.06, rest0 = sd(view) ? [0.26, 0.6] : [0.3, 0.55];
  const h = [rest0[0] + (mx - rest0[0]) * u, rest0[1] + (1.0 - rest0[1]) * u];
  return rest({...v, lean: 0.01 + u * 0.04, tilt: -u * 0.07, hip: [0, 0.46], hA: h, hB: sd(view) ? [0.05, 0.43] : [-0.27, 0.45], eA: -1, face: view === 'back' ? face('neutral') : (u > 0.7 ? face('calm', {eye: 'happy'}) : face('calm')), ...o.over});
}
export function carry(view, ph, k = BODY.man, o = {}) {
  const w = walk(view, ph, k, o); w.hA = sd(view) ? [0.14, 0.3] : [0.3, 0.3]; w.lean = (w.lean ?? 0) - 0.05; w.eA = 1; return w;
}
export const MOTIONS = {walk, run, idle, sit, talk, wave, eat, drink, carry};
