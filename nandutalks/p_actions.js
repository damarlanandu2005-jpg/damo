import {rest, act, reach, anchors, lamp, wet} from '../assets3d/nandu/index.js';
import {sheet, person, IDS} from './p_sheets.js';
const ball = (c, J) => { const h = J[J.main]; c.beginPath(); c.arc(h[0] + 10, h[1] - 5, 105, 0, 7); c.fillStyle = '#ffb020'; c.fill(); c.lineWidth = 15; c.strokeStyle = '#1c1218'; c.stroke(); };
const box = (c, J) => { const y = (J.handL[1] + J.handR[1]) / 2; c.beginPath(); c.roundRect(J.handL[0] - 40, y - 210, J.handR[0] - J.handL[0] + 80, 360, 24); c.fillStyle = '#c98a4a'; c.fill(); c.lineWidth = 15; c.strokeStyle = '#1c1218'; c.stroke(); c.fillStyle = '#e8c07a'; c.fillRect(-45, y - 202, 90, 344); };
const A = [['pick up: reach', act('pickup', 0.7, {under: null})], ['pick up: grab', {...act('pickup', 0.85), under: ball}], ['holding', {...act('hold', 0), under: ball}], ['give', {...act('give', 1), under: ball}], ['carry box', {...act('holdboth', 0), under: box}], ['crouch', act('crouch', 1)], ['bend over', act('bendover', 1)], ['sit', act('sit', 1)]];
const B = [['walk', act('walk', 0.3)], ['run', act('run', 0.2)], ['wave', act('wave', 0.4)], ['namaste', act('namaste', 1)], ['dance', act('dance', 0.3)], ['jump', act('jumpshock', 0.28)], ['think', act('think', 1)], ['cry', act('cry', 1)]];
// two people touching: reach for a point on the other
function pair(c, a, b, x, y, s, what) {
  const gap = {hands: 960, shoulder: 880, pat: 900, hug: 760}[what]; let pa = rest({face: 'smile'}), pb = rest({face: 'smile'});
  const at = (p, dx) => Object.fromEntries(Object.entries(anchors(p)).map(([k, v]) => [k, [v[0] + dx, v[1]]]));
  if (what === 'hands') { const m = [gap / 2, -760]; pa = reach(pa, 'R', m, 'rest'); pb = reach(pb, 'L', [m[0] - gap, m[1]], 'grip'); }
  if (what === 'shoulder') { const q = at(pb, gap).shoulderL; pa = reach(pa, 'R', [q[0] - 20, q[1] + 90], 'open'); pb = {...pb, face: 'shy'}; }
  if (what === 'pat') { pb = act('crouch', 1, {face: 'shy', nod: 50}); const q = at(pb, gap).crown; pa = reach(rest({face: 'smile'}), 'R', [q[0] - 200, q[1] - 20], 'open'); }
  if (what === 'hug') { const A = at(pa, 0), Bb = at(pb, gap); pa = reach({...pa, face: 'laugh'}, 'R', [Bb.chest[0] + 150, Bb.chest[1] + 130], 'open'); pb = reach({...pb, face: 'laugh'}, 'L', [A.chest[0] - 150 - gap, A.chest[1] + 160], 'open'); }
  person(c, b, pb, x + gap * s / 2, y, s); person(c, a, pa, x - gap * s / 2, y, s);
}
sheet(2640, 2850, 'Bending, holding, touching, actions, light and rain', '#fdf0dc', (c, text) => {
  [A, B].forEach((row, r) => row.forEach(([n, p], i) => { person(c, IDS[(i + r * 2) % 5], p, 180 + i * 325, 640 + r * 600, 0.185); text(n, 180 + i * 325, 700 + r * 600); }));
  [['hold hands', 'mani', 'pushpa', 'hands'], ['hand on shoulder', 'nanna', 'vijay', 'shoulder'], ['pat on head', 'amma', 'mani', 'pat'], ['hug', 'mani', 'pushpa', 'hug']].forEach(([n, a, b, w], i) => { pair(c, a, b, 340 + i * 650, 1900, 0.19, w); text(n, 340 + i * 650, 1960); });
  const night = (x, y) => { c.fillStyle = '#1c2144'; c.beginPath(); c.roundRect(x - 310, y - 600, 620, 650, 30); c.fill(); };
  night(340, 2650); person(c, 'mani', rest(), 200, 2650, 0.19); person(c, 'mani', rest(), 480, 2650, 0.19, 1, (k, w, h) => lamp(k, w, h, {from: [-1, -0.3], strength: 0.9})); text('lamp light: off, on', 340, 2760);
  night(990, 2650); person(c, 'pushpa', rest(), 850, 2650, 0.19); person(c, 'pushpa', rest(), 1130, 2650, 0.19, 1, (k, w, h) => lamp(k, w, h, {color: '#7fb0ff', from: [1, -0.5], strength: 0.9})); text('blue night light: off, on', 990, 2760);
  night(1640, 2650); person(c, 'vijay', rest(), 1500, 2650, 0.19); person(c, 'vijay', rest({face: 'sad'}), 1780, 2650, 0.19, 1, (k, w, h) => wet(k, w, h, 1, 0.6)); text('dry, wet in rain', 1640, 2760);
  night(2290, 2650); person(c, 'amma', rest(), 2150, 2650, 0.19, 1, (k, w, h) => lamp(k, w, h, {strength: 0.8})); person(c, 'nanna', rest({face: 'shock'}), 2430, 2650, 0.19, 1, (k, w, h) => { wet(k, w, h, 1, 1.3); lamp(k, w, h, {color: '#dfe8ff', from: [0.3, -1], strength: 1}); }); text('fire glow, lightning in rain', 2290, 2760);
});
