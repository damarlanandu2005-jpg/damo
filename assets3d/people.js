// The people of the station: each is one of our stickmen doing something, with the things in their hands drawn on the same card.
import {THREE, mat, add, box, cyl, ball, group} from './kit.js';
import {person} from './person.js';
import {rest, face, shape, line, INK, TAU} from './stick.js';
import * as MO from './motion.js';
import {CAST, COOLIE, TC, VENDOR, SWEEPER} from './cast.js';
export const POLICE = {hair: '#17101a', top: 'coat', c1: '#a8884a', c2: '#5a4020', hat: 'cap', capC: '#8a6a34', brimC: '#3a2a14', stache: '#17101a', belly: 1.2};
export const MASTER = {hair: '#17101a', top: 'coat', c1: '#f0ece0', c2: '#1c2440', hat: 'cap', capC: '#1c2440', brimC: '#10162c', stache: '#4a4048'};
export const BOY = {hair: '#1c1418', top: 'shirt', c1: '#e8503a', c2: '#fff4d0', size: 0.72, hs: 1.18};
export const GIRL = {hat: 'bun', hair: '#2a1c18', top: 'dress', c1: '#d8508a', c2: '#fff0d8', bindi: true, size: 0.7, hs: 1.18};
const sin = Math.sin, sd = (v) => v === 'side', V = (v) => ({view: v === 'three' ? 'front' : v, yaw: v === 'three' ? 0.75 : 0});
const frac = (u) => ((u % 1) + 1) % 1;

/* ---------- things in hands (card units, y up) ---------- */
const rect = (c, fill, x, y, w, h, r = 0.03, lw = 0.024) => shape(c, fill, () => c.roundRect(x - w / 2, y - h / 2, w, h, r), lw);
const oval = (c, fill, x, y, rx, ry, lw = 0.022) => shape(c, fill, () => c.ellipse(x, y, rx, ry, 0, 0, TAU), lw);
const stroke = (c, col, w, a, b) => { line(c, INK, w + 0.024, () => { c.moveTo(...a); c.lineTo(...b); }); line(c, col, w, () => { c.moveTo(...a); c.lineTo(...b); }); };
const caseAt = (c, h, col = '#7a2a2a', w = 0.36, ht = 0.25) => { line(c, INK, 0.03, () => c.arc(h[0], h[1] - 0.05, 0.065, 0, Math.PI)); rect(c, col, h[0], h[1] - 0.06 - ht / 2, w, ht, 0.045); for (const d of [-w * 0.27, w * 0.27]) line(c, 'rgba(20,10,20,.55)', 0.028, () => { c.moveTo(h[0] + d, h[1] - 0.06); c.lineTo(h[0] + d, h[1] - 0.06 - ht); }); };
const glassAt = (c, h) => { rect(c, '#e8f4f8', h[0], h[1] + 0.045, 0.075, 0.115, 0.012, 0.016); rect(c, '#b9772e', h[0], h[1] + 0.028, 0.058, 0.07, 0.006, 0); };
export const ITEMS = {
  headload(c, hands, head) { const x = head[0], y = head[1] + 0.29; oval(c, '#d8a83a', x, y - 0.02, 0.17, 0.05); rect(c, '#2a4a7a', x, y + 0.12, 0.74, 0.22, 0.05); for (const d of [-0.2, 0.2]) line(c, '#d8c070', 0.03, () => { c.moveTo(x + d, y + 0.02); c.lineTo(x + d, y + 0.22); }); rect(c, '#7a2a2a', x - 0.05, y + 0.32, 0.55, 0.17, 0.045); oval(c, '#b89a6a', x + 0.1, y + 0.48, 0.17, 0.1); rect(c, '#8a6a30', x + 0.1, y + 0.585, 0.07, 0.05, 0.02); for (const h of [hands.A, hands.B]) oval(c, INK, h[0], h[1], 0.052, 0.052, 0); },
  case(c, hands) { caseAt(c, hands.A); },
  cases(c, hands) { caseAt(c, hands.A, '#2a4a7a'); caseAt(c, hands.B, '#3a6a3a', 0.28, 0.3); },
  bag(c, hands) { const h = hands.A; line(c, INK, 0.02, () => { c.moveTo(h[0], h[1]); c.lineTo(h[0] - 0.09, h[1] - 0.14); c.moveTo(h[0], h[1]); c.lineTo(h[0] + 0.09, h[1] - 0.14); }); shape(c, '#c8a860', () => { c.moveTo(h[0] - 0.13, h[1] - 0.13); c.lineTo(h[0] + 0.13, h[1] - 0.13); c.lineTo(h[0] + 0.1, h[1] - 0.36); c.lineTo(h[0] - 0.1, h[1] - 0.36); c.closePath(); }); },
  glass(c, hands) { glassAt(c, hands.A); },
  kettle(c, hands) { const k = hands.B; line(c, INK, 0.026, () => c.arc(k[0], k[1] - 0.08, 0.085, 0, Math.PI)); shape(c, '#ced4dc', () => { c.moveTo(k[0] - 0.12, k[1] - 0.28); c.lineTo(k[0] + 0.12, k[1] - 0.28); c.quadraticCurveTo(k[0] + 0.14, k[1] - 0.08, k[0], k[1] - 0.08); c.quadraticCurveTo(k[0] - 0.14, k[1] - 0.08, k[0] - 0.12, k[1] - 0.28); }); stroke(c, '#ced4dc', 0.024, [k[0] + 0.1, k[1] - 0.2], [k[0] + 0.22, k[1] - 0.1]); glassAt(c, hands.A); },
  broom(c, hands) { const a = hands.A, b = hands.B, dx = a[0] - b[0], dy = a[1] - b[1], tip = [a[0] + dx * (a[1] - 0.17) / Math.max(0.05, -dy), 0.17]; stroke(c, '#a8703c', 0.026, [b[0] - dx * 0.25, b[1] - dy * 0.25], tip); shape(c, '#d8b050', () => { c.moveTo(tip[0] - 0.03, tip[1] + 0.02); c.lineTo(tip[0] + 0.05, tip[1] + 0.02); c.lineTo(tip[0] + 0.2, 0.0); c.lineTo(tip[0] - 0.1, 0.0); c.closePath(); }); for (let i = 0; i < 5; i++) line(c, '#8a6a20', 0.01, () => { c.moveTo(tip[0] + 0.01, tip[1]); c.lineTo(tip[0] - 0.07 + i * 0.06, 0.01); }); for (const h of [a, b]) oval(c, INK, h[0], h[1], 0.052, 0.052, 0); },
  balloon(c, hands, head, p) { const h = hands.A, x = h[0] + 0.1 + (p.sway ?? 0), y = 1.78; line(c, INK, 0.012, () => { c.moveTo(h[0], h[1]); c.quadraticCurveTo(h[0] + 0.14, (h[1] + y) / 2, x, y - 0.17); }); oval(c, '#e8343a', x, y, 0.15, 0.18); oval(c, 'rgba(255,255,255,.55)', x - 0.05, y + 0.07, 0.035, 0.055, 0); shape(c, '#e8343a', () => { c.moveTo(x - 0.03, y - 0.19); c.lineTo(x + 0.03, y - 0.19); c.lineTo(x, y - 0.16); c.closePath(); }, 0.012); },
  paper(c, hands, head, p) { if (p.view === 'back') return; const x = (hands.A[0] + hands.B[0]) / 2, y = hands.A[1] + 0.1, w = sd(p.view) ? 0.16 : 0.56; rect(c, '#f4f0e4', x, y, w, 0.36, 0.012); line(c, INK, 0.036, () => { c.moveTo(x - w * 0.4, y + 0.12); c.lineTo(x + w * 0.4, y + 0.12); }); if (!sd(p.view)) { line(c, '#8a8a90', 0.012, () => c.rect(x - w * 0.4, y - 0.12, w * 0.32, 0.16)); for (let i = 0; i < 6; i++) line(c, '#8a8a90', 0.012, () => { c.moveTo(x + 0.01, y + 0.045 - i * 0.032); c.lineTo(x + w * 0.4, y + 0.045 - i * 0.032); }); line(c, INK, 0.008, () => { c.moveTo(x, y + 0.18); c.lineTo(x, y - 0.18); }); } for (const h of [hands.A, hands.B]) oval(c, INK, h[0], h[1], 0.05, 0.05, 0); },
  phone(c, hands, head, p) { if (p.view === 'back') return; const h = hands.A; rect(c, '#1c1c24', h[0], h[1] + 0.06, sd(p.view) ? 0.045 : 0.095, 0.16, 0.018, 0.016); if (!sd(p.view)) rect(c, '#7fd0f0', h[0], h[1] + 0.065, 0.065, 0.115, 0.008, 0); },
  plate(c, hands, head, p) { const h = hands.B; oval(c, '#e8ecf0', h[0], h[1] + 0.04, 0.17, 0.045); for (const d of [-0.07, 0.02]) oval(c, '#fdfaf0', h[0] + d, h[1] + 0.085, 0.055, 0.035, 0.016); oval(c, '#c84a20', h[0] + 0.1, h[1] + 0.075, 0.035, 0.025, 0.014); oval(c, '#fdfaf0', hands.A[0], hands.A[1] + 0.03, 0.04, 0.028, 0.016); },
  pad(c, hands, head, p) { if (p.view === 'back') return; const h = hands.B; rect(c, '#8a5a30', h[0] + 0.03, h[1] + 0.07, sd(p.view) ? 0.1 : 0.19, 0.25, 0.015); rect(c, '#fdfaf0', h[0] + 0.03, h[1] + 0.06, sd(p.view) ? 0.075 : 0.15, 0.19, 0.005, 0.01); stroke(c, '#c8302c', 0.012, [hands.A[0], hands.A[1]], [hands.A[0] - 0.05, hands.A[1] + 0.1]); },
  flag(c, hands) { const h = hands.A; stroke(c, '#a8703c', 0.02, [h[0], h[1] - 0.12], [h[0], h[1] + 0.42]); shape(c, '#2aa84a', () => { c.moveTo(h[0], h[1] + 0.42); c.quadraticCurveTo(h[0] + 0.18, h[1] + 0.47, h[0] + 0.34, h[1] + 0.36); c.lineTo(h[0] + 0.3, h[1] + 0.18); c.quadraticCurveTo(h[0] + 0.15, h[1] + 0.25, h[0], h[1] + 0.21); c.closePath(); }); oval(c, INK, h[0], h[1], 0.052, 0.052, 0); },
  lathi(c, hands) { const h = hands.A; stroke(c, '#c89a50', 0.028, [h[0] - 0.05, h[1] + 0.22], [h[0] + 0.1, 0.06]); oval(c, INK, h[0], h[1], 0.052, 0.052, 0); },
  candy(c, hands) { const h = hands.A; stroke(c, '#d8b070', 0.016, [h[0], h[1]], [h[0], h[1] + 0.08]); rect(c, '#f07818', h[0], h[1] + 0.15, 0.09, 0.15, 0.04, 0.016); },
};
const withItem = (pose, name, extra) => ({...pose, ...extra, item: name, over: ITEMS[name] && ((c, h, hd) => ITEMS[name](c, h, hd, {...pose, ...extra}))});

/* ---------- what people do (pose functions) ---------- */
// hands: [front A, front B, side A, side B]
const hold = (base, name, H, extra = {}) => (view, t) => { const p = base(view, t), h = sd(view) ? {hA: H[2](t), hB: H[3](t)} : {hA: H[0](t), hB: H[1](t)}; return {pose: withItem({...p, ...h, ...(typeof extra === 'function' ? extra(view, t) : extra)}, name)}; };
const idleP = (mood = 'neutral', ph = 0) => (view, t) => MO.idle(view, t + ph, MO.BODY.man, {over: {face: view === 'back' ? face('neutral') : face(mood)}});
const walkP = (ph, mood = 'neutral') => (view, d) => MO.walk(view, frac(d + ph), MO.BODY.man, {face: view === 'back' ? face('neutral') : face(mood)});
const k = (x, y) => () => [x, y];
// walking with things: the phase is distance walked (so feet do not slide)
export const WALKS = {
  plain: (mood) => (view, ph) => ({pose: walkP(0, mood)(view, ph)}),
  case: (view, ph) => ({pose: withItem({...walkP(0)(view, ph), hA: sd(view) ? [0.16, 0.45] : [0.34, 0.46]}, 'case')}),
  cases: (view, ph) => ({pose: withItem({...walkP(0)(view, ph), hA: sd(view) ? [0.22, 0.46] : [0.36, 0.48], hB: sd(view) ? [-0.14, 0.48] : [-0.36, 0.48]}, 'cases')}),
  bag: (view, ph) => ({pose: withItem({...walkP(0, 'calm')(view, ph), hA: sd(view) ? [0.15, 0.46] : [0.33, 0.47]}, 'bag')}),
  coolie: (view, ph) => { const p = walkP(0, 'calm')(view, ph), y = 1.27 + (p.hip[1] - 0.45); return {pose: withItem({...p, al: 1.15, eA: sd(view) ? -1 : -1, eB: sd(view) ? -1 : 1, hA: sd(view) ? [0.22, y] : [0.3, y], hB: sd(view) ? [-0.18, y] : [-0.3, y]}, 'headload')}; },
  kettle: (view, ph) => ({pose: withItem({...walkP(0, 'laugh')(view, ph), hA: sd(view) ? [0.34, 0.72] : [0.34, 0.72], hB: sd(view) ? [0.04, 0.6] : [-0.34, 0.62], eA: -1}, 'kettle')}),
  candy: (view, ph) => ({pose: withItem({...walkP(0, 'laugh')(view, ph), hA: sd(view) ? [0.22, 0.78] : [0.24, 0.72], eA: -1}, 'candy')}),
  balloon: (view, ph) => ({pose: withItem({...walkP(0, 'laugh')(view, ph), hA: sd(view) ? [0.2, 0.72] : [0.3, 0.7], eA: -1}, 'balloon', {sway: Math.round(sin(ph * 6.28) * 3) / 100})}),
};
export const DO = {
  coolieStand: (view, t) => { const p = idleP('calm')(view, t), y = 1.27 + (p.hip[1] - 0.46); return {pose: withItem({...p, al: 1.15, eA: -1, eB: sd(view) ? -1 : 1, hA: sd(view) ? [0.22, y] : [0.3, y], hB: sd(view) ? [-0.18, y] : [-0.3, y]}, 'headload')}; },
  chai: hold(idleP('laugh'), 'kettle', [(t) => [0.36, 0.72 + sin(t * 2) * 0.03], k(-0.34, 0.62), (t) => [0.36, 0.74 + sin(t * 2) * 0.03], k(0.06, 0.6)], {eA: -1}),
  sweep: hold((view, t) => MO.idle(view, t, MO.BODY.man, {over: {lean: sd(view) ? 0.42 : 0.12, face: face('calm')}}), 'broom', [(t) => [0.24 + sin(t * 3.2) * 0.13, 0.52], (t) => [0.0 + sin(t * 3.2) * 0.06, 0.74], (t) => [0.34 + sin(t * 3.2) * 0.12, 0.5], (t) => [0.14 + sin(t * 3.2) * 0.05, 0.72]], {eA: 1, eB: -1}),
  checkTicket: hold(idleP('neutral'), 'pad', [(t) => [0.18 + sin(t * 6) * 0.015, 0.74], k(-0.2, 0.66), (t) => [0.28 + sin(t * 6) * 0.015, 0.74], k(0.24, 0.66)], {eA: -1, eB: 1, tilt: 0.06}),
  guardFlag: hold(idleP('neutral'), 'flag', [(t) => [0.4 + sin(t * 4) * 0.05, 0.95 + sin(t * 4) * 0.03], k(-0.27, 0.45), (t) => [0.36 + sin(t * 4) * 0.06, 0.96], k(0.05, 0.43)], {eA: -1}),
  police: hold(idleP('neutral', 1.3), 'lathi', [k(0.34, 0.62), k(-0.17, 0.6), k(0.24, 0.62), k(0.0, 0.55)], {eA: -1}),
  read: hold(idleP('calm'), 'paper', [(t) => [0.27, 0.72 + sin(t * 0.8) * 0.01], (t) => [-0.27, 0.72 + sin(t * 0.8) * 0.01], k(0.34, 0.74), k(0.3, 0.72)], {eA: -1, eB: 1}),
  phone: hold(idleP('laugh', 0.7), 'phone', [(t) => [0.31, 0.98 + sin(t * 1.7) * 0.012], k(-0.27, 0.45), (t) => [0.05, 0.98 + sin(t * 1.7) * 0.012], k(0.04, 0.43)], {eA: -1, tilt: -0.05}),
  balloon: hold(idleP('laugh', 0.4), 'balloon', [(t) => [0.31, 0.7], k(-0.27, 0.45), k(0.2, 0.72), k(0.04, 0.43)], (view, t) => ({eA: -1, sway: Math.round(sin(t * 1.9) * 7) / 100})),
  bye: (view, t) => ({pose: {...MO.wave(view, t, MO.BODY.man), al: 1.2, hA: sd(view) ? [0.38 + sin(t * 7) * 0.07, 1.22] : [0.46 + sin(t * 7) * 0.07, 1.2], face: view === 'back' ? face('neutral') : face('laugh')}}),
  eat: (view, t) => { const p = MO.eat(view, frac(t / 2.2), MO.BODY.man); return {pose: withItem({...p, hB: sd(view) ? [0.24, 0.62] : [-0.2, 0.6], eB: sd(view) ? 1 : -1}, 'plate')}; },
  tea: (view, t) => { const p = MO.drink(view, frac(t / 3.4), MO.BODY.man); return {pose: withItem(p, 'glass')}; },
  talk: (ph) => (view, t) => { const talking = Math.floor((t + ph) / 2.4) % 2 === 0; return {pose: talking ? MO.talk(view, t + ph, MO.BODY.man) : MO.idle(view, t + ph, MO.BODY.man, {over: {face: view === 'back' ? face('neutral') : face('calm'), tilt: sin((t + ph) * 3.1) * 0.05}})}; },
};
export const who = (spec, action, o = {}) => person(spec, DO[action] ?? action, o);
// a person walking round a closed loop of floor points [x, z]. Speed in m/s; offset in metres.
export function walker(spec, pts, {speed = 0.8, style = 'plain', mood = 'neutral', offset = 0, y = 0, shadow = true} = {}) {
  const act = style === 'plain' ? WALKS.plain(mood) : WALKS[style]; let dist = 0;
  const p = person(spec, (view) => act(view, dist / (0.98 * (spec.size ?? 1))), {shadow}); const g = group(); g.add(p);
  const seg = pts.map((a, i) => { const b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); return {a, b, len, face: Math.atan2(b[0] - a[0], b[1] - a[1])}; }), total = seg.reduce((s, q) => s + q.len, 0);
  const draw = p.userData.update;
  p.userData.update = null;
  g.userData.update = (t, camera) => { dist = t * speed + offset; let d = ((dist % total) + total) % total, i = 0; while (d > seg[i].len) d -= seg[i++].len; const q = seg[i], u = d / q.len; p.position.set(q.a[0] + (q.b[0] - q.a[0]) * u, y, q.a[1] + (q.b[1] - q.a[1]) * u);
    // turn gently through corners
    const turn = (from, to, w) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * w; const R = 0.35; let f = q.face; if (d < R) f = turn(seg[(i + seg.length - 1) % seg.length].face, q.face, 0.5 + 0.5 * d / R); else if (q.len - d < R) f = turn(q.face, seg[(i + 1) % seg.length].face, 0.5 - 0.5 * (q.len - d) / R);
    p.userData.facing = f; draw(t, camera); };
  return g;
}
/* ---------- small scenes: people together with the thing they use ---------- */
export function family() { const g = group(); const at = (o, x, z = 0) => { o.position.set(x, 0, z); g.add(o); }; at(person(CAST[0], DO.talk(0), {facing: 0.5}), -0.75); at(person(CAST[1], DO.talk(2.4), {facing: -0.5}), 0.25); at(who(GIRL, 'balloon', {facing: 0}), 0.95, 0.3); at(trunk(), -0.2, -0.35); return g; }
export function trunk() { const g = group(); box(0.62, 0.3, 0.36, mat('#2a4a7a', 0.5, 0.3), 0, 0.15, 0, g, 0.04); for (const x of [-0.2, 0.2]) box(0.04, 0.31, 0.37, mat('#d8c070', 0.4, 0.6), x, 0.155, 0, g, 0.008); box(0.1, 0.07, 0.02, mat('#d8c070', 0.4, 0.6), 0, 0.2, 0.185, g, 0.006); const h = add(new THREE.TorusGeometry(0.08, 0.016, 8, 16, Math.PI), mat('#232328', 0.7), 0, 0.3, 0, g); return g; }
export function sleeper() {
  const g = group(); box(1.7, 0.02, 0.8, mat('#c8604a', 0.95), 0, 0.01, 0, g, 0.004); for (const x of [-0.7, -0.55, 0.55, 0.7]) box(0.07, 0.024, 0.8, mat('#f2e6c4', 0.95), x, 0.012, 0, g, 0.002);
  box(0.34, 0.14, 0.44, mat('#4a7ab0', 0.9), -0.66, 0.09, 0.08, g, 0.065);
  // the body under a sheet breathes; the head rests on the pillow
  const body = group(0, 0.02, 0.08, g), sheet = mat('#e8e2d0', 0.95), fold = mat('#c9b98e', 0.95);
  const hump = (x, rx, ry, rz, m = sheet) => { const o = ball(1, m, x, 0, 0, body); o.scale.set(rx, ry, rz); return o; };
  hump(-0.2, 0.3, 0.24, 0.25); hump(0.1, 0.32, 0.2, 0.23); hump(0.4, 0.32, 0.13, 0.17); hump(0.64, 0.12, 0.15, 0.17); hump(-0.4, 0.07, 0.2, 0.24, fold);
  const head = group(-0.64, 0.33, 0.1, g), skin = mat('#fbf7f2', 0.8), ink = mat('#17101a', 0.7);
  ball(0.19, ink, -0.025, -0.006, -0.012, head).scale.set(1.04, 1.02, 1.02); ball(0.185, skin, 0.012, 0.004, 0.018, head);
  const arc = (x, y, z, r, a0, len) => { const o = add(new THREE.TorusGeometry(r, 0.008, 6, 14, len), ink, x, y, z, head); o.rotation.z = a0; return o; };
  for (const x of [-0.045, 0.075]) arc(x, 0.045, 0.196, 0.03, Math.PI, Math.PI);   // closed eyes
  const mouth = ball(0.022, mat('#5a1020', 0.7), 0.02, -0.055, 0.196, head); mouth.scale.set(1, 1.1, 0.4);
  const mo = add(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI * 0.9), ink, 0.02, -0.035, 0.19, head); mo.rotation.z = 0.15;
  // floating z letters
  const zz = [0, 1, 2].map((i) => { const z = group(0, 0, 0, g), m = mat('#2a6aa8', 0.6), s = 0.05 + i * 0.018; box(s, s * 0.22, 0.014, m, 0, s / 2, 0, z, 0.003); box(s, s * 0.22, 0.014, m, 0, -s / 2, 0, z, 0.003); box(s * 1.25, s * 0.22, 0.014, m, 0, 0, 0, z, 0.003).rotation.z = 0.8; z.traverse((o) => { o.userData.air = true; }); return z; });
  g.userData.update = (t, camera) => { if (camera) zz.forEach((z) => z.quaternion.copy(camera.quaternion)); const b = 1 + Math.sin(t * 1.6) * 0.035; body.scale.set(1, b, 1); head.rotation.z = Math.sin(t * 1.6) * 0.02; zz.forEach((z, i) => { const u = ((t * 0.28 + i / 3) % 1); z.position.set(-0.58 + u * 0.28, 0.55 + u * 0.55, 0.14); z.scale.setScalar(Math.max(0.001, Math.sin(u * Math.PI))); }); };
  g.userData.update(0);
  const tk = trunk(); tk.position.set(0.25, 0, -0.58); g.add(tk); const b = group(-0.4, 0, -0.55, g); box(0.34, 0.3, 0.22, mat('#c8a860', 0.95), 0, 0.15, 0, b, 0.08); add(new THREE.TorusGeometry(0.09, 0.012, 6, 16, Math.PI), mat('#6a4a2a', 0.9), 0, 0.29, 0, b);
  for (const [x, z] of [[0.72, 0.5], [0.84, 0.46]]) box(0.1, 0.04, 0.22, mat('#232328', 0.8), x, 0.02, z, g, 0.015);
  cyl(0.05, 0.05, 0.22, mat('#7fd0f0', 0.15, 0.3), 0.8, 0.11, -0.35, g, 12); cyl(0.025, 0.025, 0.04, mat('#2a6aa8', 0.5), 0.8, 0.24, -0.35, g, 10);
  return g;
}
export {CAST, COOLIE, TC, VENDOR, SWEEPER};
