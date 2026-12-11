// The moving story of the station, on top of the standing scene: an auto drops a family at the gate, the express empties
// and fills, tea sellers work the windows, a porter pushes his trolley, pigeons burst up, people wave the train off,
// children fly kites from the terraces and a plane crosses the sky. Everything is a pure function of t.
import {THREE, mat, box, cyl, ball, group, rr} from '../assets3d/kit.js';
import * as P from '../assets3d/props.js';
import * as ST from '../assets3d/street.js';
import * as BK from '../assets3d/backdrop.js';
import * as PP from '../assets3d/people.js';
import {person} from '../assets3d/person.js';
import {CAST} from '../assets3d/cast.js';

const {PI} = Math;
// where along its keys [t, x, z, y?] a thing is: position, heading, distance walked and whether it is moving
function along(keys, t) {
  let dist = 0, face = null;
  for (let i = 0; i + 1 < keys.length; i++) {
    const [t0, x0, z0, y0 = 0] = keys[i], [t1, x1, z1, y1 = 0] = keys[i + 1], len = Math.hypot(x1 - x0, z1 - z0);
    if (len > 0.01) face = Math.atan2(x1 - x0, z1 - z0);
    if (t < t1) { const u = Math.max(0, (t - t0) / (t1 - t0)); return {x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, z: z0 + (z1 - z0) * u, face: face ?? 0, dist: dist + len * u, moving: len > 0.01 && t >= t0}; }
    dist += len;
  }
  const [, x, z, y = 0] = keys[keys.length - 1];
  return {x, y, z, face: face ?? 0, dist, moving: false};
}
// a person who follows keys; seen only between `from` and `to`; `rest` is what they do while standing
function actor(scene, spec, keys, {style = 'plain', rest = null, from = keys[0][0], to = 1e9, restFace = null} = {}) {
  const act = style === 'plain' ? PP.WALKS.plain('calm') : PP.WALKS[style];
  let s = along(keys, 0), now = 0;
  const p = person(spec, (view) => (!s.moving && rest ? rest(view, now) : act(view, s.moving ? s.dist / (0.98 * (spec.size ?? 1)) : 0.25)), {push: false});
  const g = group(0, 0, 0, scene); g.add(p);
  const draw = p.userData.update; p.userData.update = null;
  g.userData.update = (t, camera) => { now = t; s = along(keys, t); g.visible = t >= from && t <= to; if (!g.visible) return; p.position.set(s.x, s.y, s.z); p.userData.facing = !s.moving && restFace !== null ? restFace : s.face; p.updateMatrixWorld(); draw(t, camera); };
  return g;
}

export function addLife(scene, express) {
  const timed = [];

  /* ---------- an auto pulls up at the gate and a family gets down ---------- */
  const auto = ST.autoRickshaw(); auto.userData.update = null; scene.add(auto);
  const drive = [[-6, 100, 17.7], [0, 36, 17.7], [3.2, 13, 17.6], [4.6, 7, 16.4], [6, 3, 15.7], [13.5, 3, 15.7], [15.5, -2, 16.5], [17, -9, 17.6], [27, -70, 17.7]];
  timed.push((t) => { const a = along(drive, t); auto.position.set(a.x, 0, a.z); auto.rotation.y = a.face - PI / 2; auto.userData.roll(a.dist); auto.visible = t > -6 && t < 27; });
  const walkIn = (spec, d, side, style, rest) => actor(scene, spec, [
    [6.4 + d, 2.6 + side, 15.0], [8.4 + d, 2.7 + side, 12.4], [12.4 + d, 3.1 + side, 8.0], [17 + d, 2.4 + side, 3.0], [20.5 + d, 0.5 + side, -0.4], [23.5 + d, 0.6 + side, -3.2],
    [28 + d, 1.9 + side, -7.4], [33 + d, 0.9 + side, -11.0], [37 + d, 1.6 + side * 2, -13.6]], {style, rest, restFace: PI});
  walkIn(CAST[6], 0, 0, 'case', PP.DO.talk(0));
  walkIn(CAST[7], 0.9, -0.75, 'bag', PP.DO.talk(2.4));
  walkIn(PP.BOY, 0.5, 0.65, 'balloon', PP.DO.balloon);

  /* ---------- the express: people get down, then others get on ---------- */
  const doors = [-19, -3.2, -0.1, 15.7, 18.8, 34.6], inZ = -19.1, stepZ = -18.15, outZ = -17.25;
  const down = (spec, d, t0, end, style) => { const x = doors[d]; actor(scene, spec, [
    [t0, x, inZ, 0.31], [t0 + 1.3, x, stepZ, 0.31], [t0 + 2.2, x, outZ, 0], ...end.map(([dt, ex, ez]) => [t0 + dt, ex, ez, 0])], {style, to: t0 + end[end.length - 1][0] + 0.1}); };
  // each walks to a hall door arch or the footbridge and is gone
  const gate = [[-4.6, -10.6], [-0.9, -10.5], [1.3, -10.5], [4.8, -10.6]];
  const leave = (i, from) => { const [gx, gz] = gate[i]; const len = Math.hypot(gx - from, gz + 17.25); return [[3.2, from + (gx - from) * 0.12, -16.9], [3.2 + len / 1.05, gx, gz], [5.4 + len / 1.05, gx, -9.0]]; };
  down(CAST[8], 1, 31.4, leave(0, -3.2), 'case');
  down(PP.GIRL, 1, 32.9, leave(0, -3.2).map(([t, x, z]) => [t, x + 0.55, z]), 'balloon');
  down(CAST[3], 2, 31.8, leave(1, -0.1), 'cases');
  down(CAST[10], 2, 33.6, leave(2, -0.1), 'bag');
  down(CAST[13], 3, 32.2, leave(3, 15.7), 'case');
  down(CAST[2], 2, 35.8, leave(3, -0.1), 'plain');
  down(CAST[5], 4, 32.6, [[3.4, 19, -16.9], [9, 24, -15.6], [16, 31, -15.4]], 'bag');
  down(CAST[11], 0, 33.0, [[3.4, -19.4, -16.8], [8, -22.5, -16.2], [13, -27, -15.8]], 'case');
  // boarding: from the platform to a door, up the step, gone inside
  const up = (spec, d, t0, start, style, side = 0) => { const x = doors[d] + side, len = Math.hypot(x - start[0], outZ - start[1]), t1 = t0 + len / 0.9; actor(scene, spec, [
    [t0, start[0], start[1]], [t1, x, outZ], [t1 + 0.9, x, stepZ, 0.31], [t1 + 2.2, x, inZ, 0.31]], {style, rest: PP.DO.talk(d), restFace: PI, from: -100, to: t1 + 2.1}); };
  up(CAST[9], 1, 44, [-5.6, -13.3], 'case', 0.1);
  up(CAST[12], 2, 42, [1.7, -13.5], 'bag', -0.1);
  up(CAST[1], 2, 49, [-1.4, -13.2], 'cases', 0.15);
  up(CAST[4], 3, 45, [12.2, -13.1], 'case');
  up(CAST[0], 4, 47, [21, -13.4], 'bag');
  up(PP.GIRL, 3, 47.5, [13.2, -13.0], 'balloon', 0.2);

  /* ---------- tea sellers along the windows, a porter with the trolley ---------- */
  for (const [spec, pts, off] of [[PP.VENDOR, [[-21, -16.95], [-5, -16.95], [-5, -16.75], [-21, -16.75]], 0], [CAST[10], [[11.5, -17.2], [26, -17.2], [26, -17.05], [11.5, -17.05]], 9]]) scene.add(PP.walker(spec, pts, {speed: 0.6, style: 'kettle', offset: off}));
  const trolley = P.luggageTrolley(); scene.add(trolley);
  const push = [[0, 33, -15.1], [30, 24, -15.1], [48, 7.5, -15.2], [58, 7.5, -15.2], [86, -18, -15.1]];
  timed.push((t) => { const a = along(push, t); trolley.position.set(a.x, 0, a.z); trolley.rotation.y = PI; });
  actor(scene, PP.COOLIE, push.map(([t, x, z]) => [t, x + 1.25, z]), {rest: PP.DO.talk(1), restFace: -PI / 2, from: -100});

  /* ---------- seeing the train off ---------- */
  const waveAfter = (t0, ph) => (view, t) => (t > t0 ? PP.DO.bye(view, t + ph) : PP.DO.talk(ph)(view, t));
  for (const [spec, x, ph, face] of [[CAST[7], 12.4, 0.3, PI + 0.9], [PP.BOY, 13.2, 1.1, PI + 0.7], [CAST[3], 14.4, 2, PI + 0.5]]) { const p = person(spec, waveAfter(43, ph), {facing: face}); p.position.set(x, 0, -17.25); scene.add(p); }
  // two travellers lean out of the doors as it leaves
  for (const [spec, lx, ph] of [[CAST[9], 35.3 - 7.9, 0], [CAST[4], 54.2 - 7.9, 1.7]]) { const p = person(spec, (view, t) => PP.DO.bye(view, t + ph), {facing: 0, push: false, shadow: false}); p.position.set(lx, 0.31, 1.3); express.add(p); const draw = p.userData.update; p.userData.update = (t, camera) => { p.visible = t > 43; if (p.visible) draw(t, camera); }; }

  /* ---------- pigeons burst up as the engine comes in and as people pass ---------- */
  const burst = (x, z, t0, n, dir) => { const f = BK.birds(n, 2.2, 0, '#8a94a8'); scene.add(f); const flap = f.userData.update;
    f.userData.update = (t) => { const u = t - t0; f.visible = u > 0 && u < 9; if (!f.visible) return; flap(t * 1.6); const k = Math.min(1, 0.25 + u * 0.45); f.children.forEach((b) => { b.position.x *= k; b.position.z *= k; b.position.y *= k; }); f.position.set(x + dir * u * u * 0.18, 0.3 + u * 1.15, z + u * 0.5); }; };
  const flee = (x, z, t0) => { const found = scene.children.find((o) => Math.abs(o.position.x - x) < 0.1 && Math.abs(o.position.z - z) < 0.1); if (found) timed.push((t) => { found.visible = t < t0; }); };
  burst(14, -16.9, 29.5, 8, 1); flee(14, -16.9, 29.5);
  burst(-18.5, -16.7, 27.5, 11, -1); flee(-18.5, -16.7, 27.5);
  burst(4.2, 10.4, 10.2, 14, 1); flee(4.2, 10.4, 10.2);

  /* ---------- children on the terraces flying the kites ---------- */
  const kid = (x, z, y, kiteC, y2, ph, spec) => { const p = person(spec, (view, t) => PP.DO.bye(view, t * 0.35 + ph), {facing: 0}); p.position.set(x, y, z); scene.add(p); const k = BK.kite(kiteC[0], kiteC[1], y2, ph); k.position.set(x - 1.5, y + 0.9, z - 2.5); scene.add(k); };
  let seed = 19; for (let x = -66; x <= 66; x += 7.6) { const f = 2 + Math.floor(rr(seed, 7) * 3); seed++; const z = -63 - rr(seed, 2) * 2, H = 3 + (f - 1) * 2.6 + 0.15;
    if (Math.abs(x + 28.4) < 3) kid(x + 0.8, z + 1.8, H, ['#f48030', '#2a9a6a'], 8, 0.5, PP.BOY);
    if (Math.abs(x - 10.8) < 3) kid(x - 0.5, z + 1.8, H, ['#e83a5a', '#ffffff'], 9, 2.5, PP.GIRL);
    if (Math.abs(x - 33.6) < 3) kid(x, z + 1.8, H, ['#2a6aa8', '#f4c030'], 7, 4, PP.BOY); }

  /* ---------- a plane going over the far end of the city ---------- */
  const plane = group(170, 40, 0, scene), body = mat('#eef2f8', 0.4, 0.4), trim = mat('#c8302c', 0.5);
  const fus = cyl(1.1, 1.1, 12, body, 0, 0, 0, plane, 20); fus.rotation.z = PI / 2; ball(1.1, body, 6, 0, 0, plane); const tail = cyl(0.15, 1.1, 3.5, body, -7.7, 0, 0, plane, 20); tail.rotation.z = PI / 2;
  for (const s of [-1, 1]) { const w = box(2.6, 0.18, 7.5, body, -0.6, -0.2, s * 4.3, plane, 0.05); w.rotation.y = -s * 0.35; box(1.4, 0.14, 2.8, body, -8.4, 0.2, s * 1.7, plane, 0.04); const e = cyl(0.45, 0.4, 1.8, trim, 0.3, -0.8, s * 3.2, plane, 16); e.rotation.z = PI / 2; box(8, 0.2, 0.06, trim, 0, 0.2, s * 1.1, plane, 0.01); }
  box(2.2, 2.6, 0.16, trim, -8.6, 1.5, 0, plane, 0.05); plane.traverse((o) => { o.userData.air = true; });
  plane.rotation.y = PI / 2; plane.scale.setScalar(1.8);
  timed.push((t) => { plane.position.set(170, 38 + (t - 60) * 0.12, 20 - (t - 60) * 4.5); });

  return (t) => { for (const f of timed) f(t); };
}
