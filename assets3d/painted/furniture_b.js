// Painted furniture, second set (rebuilt after review): dining_table (rattle), chair_wood (pull_out), stove_gas (burn), bed_cot (bounce), lantern_kerosene (flicker).
// Same rules as furniture.js: metres, y=0 floor, front +z, soft contact shadow, shared materials, api {object, actions, setAction(name,t), update(t), probe()}.
import {THREE, paint, add, group} from './pkit.js'; import {mat} from './materials.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, s = 20) => new THREE.CylinderGeometry(r0, r1, h, s);
const shadow = (root, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: paint(128, 128, (c, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }).map, transparent: true, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.renderOrder = 1; root.add(m); };
const ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const wrap = (root, actions, pose) => { let cur = actions[0]; const api = {object: root, actions, probe: () => ({}), setAction(n, t) { if (!actions.includes(n)) throw new Error('no action ' + n); cur = n; pose(cur, t); }, update(t) { pose(cur, t); }}; pose(cur, 0); return api; };
export function diningTable2({w = 1.3, d = 0.8, h = 0.75} = {}) {
  const r = group(); r.name = 'DiningTable'; shadow(r, w * 1.5, d * 1.6); const top = group(0, 0, 0, r);
  add(box(w, 0.06, d), mat('wood_warm'), 0, h - 0.03, 0, top); add(box(w - 0.1, 0.1, d - 0.1), mat('wood_dark'), 0, h - 0.11, 0, top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, h - 0.06, 0.07), mat('wood_dark'), sx * (w / 2 - 0.07), (h - 0.06) / 2, sz * (d / 2 - 0.07), top);
  const plate = group(0.2, h, 0.05, top); add(cyl(0.12, 0.1, 0.03), mat('enamel_white'), 0, 0.015, 0, plate); add(cyl(0.07, 0.07, 0.025), mat('brass'), 0, 0.04, 0, plate);   // plate with a brass bowl
  const jug = group(-0.3, h, -0.1, top); add(cyl(0.065, 0.075, 0.2), mat('enamel_green'), 0, 0.1, 0, jug); add(cyl(0.07, 0.07, 0.02), mat('steel'), 0, 0.21, 0, jug);
  return wrap(r, ['rest', 'rattle'], (a, t) => { const on = a === 'rattle' ? 1 : 0; top.position.x = on * 0.012 * Math.sin(t * 38); plate.position.y = h + on * Math.max(0, Math.sin(t * 22)) * 0.03; jug.rotation.z = on * 0.12 * Math.sin(t * 27); plate.rotation.y = on * 0.2 * Math.sin(t * 19); });
}
export function chairWood2({h = 0.9, seat = 0.46} = {}) {
  const r = group(); r.name = 'Chair'; shadow(r, 0.7, 0.7); const body = group(0, 0, 0, r);
  add(box(0.42, 0.05, 0.42), mat('wood_warm'), 0, seat, 0, body); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.05, seat, 0.05), mat('wood_dark'), sx * 0.18, seat / 2, sz * 0.18, body);
  for (const sx of [-1, 1]) add(box(0.05, h - seat, 0.05), mat('wood_dark'), sx * 0.18, seat + (h - seat) / 2, -0.18, body); for (let i = 0; i < 3; i++) add(box(0.34, 0.05, 0.03), mat('wood_warm'), 0, seat + 0.14 + i * 0.12, -0.18, body);
  add(box(0.4, 0.015, 0.4), mat('cloth_red'), 0, seat + 0.032, 0, body, {cast: false});   // seat cushion
  return wrap(r, ['rest', 'pull_out'], (a, t) => { const k = a === 'pull_out' ? ease(t / 0.9) : 0; body.position.z = 0.4 * k; body.rotation.y = 0.5 * k; });
}
export function stoveGas2() {
  const r = group(); r.name = 'GasStove'; shadow(r, 1.0, 0.9);
  add(box(0.62, 0.8, 0.52), mat('enamel_white'), 0, 0.4, 0, r); add(box(0.66, 0.04, 0.56), mat('steel'), 0, 0.82, 0, r); add(box(0.62, 0.08, 0.04), mat('steel'), 0, 0.76, 0.27, r);
  add(box(0.5, 0.46, 0.02), mat('ink'), 0, 0.34, 0.265, r); add(box(0.46, 0.42, 0.02), mat('enamel_white'), 0, 0.34, 0.28, r); add(box(0.38, 0.22, 0.012), mat('glass'), 0, 0.38, 0.292, r); add(cyl(0.012, 0.012, 0.42, 10), mat('steel'), 0, 0.2, 0.31, r).rotation.z = Math.PI / 2;   // oven door, window, handle bar
  for (let i = 0; i < 4; i++) { const k = add(cyl(0.035, 0.035, 0.03, 14), mat('steel'), -0.21 + i * 0.14, 0.76, 0.3, r); k.rotation.x = Math.PI / 2; add(box(0.008, 0.05, 0.01), mat('ink'), -0.21 + i * 0.14, 0.76, 0.318, r); }   // knobs with a dark pointer
  const flames = []; for (const sx of [-1, 1]) { add(cyl(0.1, 0.1, 0.012), mat('ink'), sx * 0.15, 0.846, 0, r); for (let q = 0; q < 2; q++) add(box(0.2, 0.012, 0.012), mat('steel'), sx * 0.15, 0.86, 0, r).rotation.y = q * Math.PI / 2; const f = add(new THREE.ConeGeometry(0.055, 0.11, 10), mat('flame'), sx * 0.15, 0.9, 0, r, {cast: false}); f.visible = false; flames.push(f); }
  const pot = group(-0.15, 0.862, 0, r); add(cyl(0.12, 0.1, 0.14), mat('steel'), 0, 0.07, 0, pot); add(cyl(0.125, 0.125, 0.02), mat('brass'), 0, 0.15, 0, pot); add(new THREE.SphereGeometry(0.02, 8, 6), mat('ink'), 0, 0.18, 0, pot); add(box(0.1, 0.02, 0.025), mat('ink'), 0.17, 0.1, 0, pot);
  return wrap(r, ['rest', 'burn'], (a, t) => { flames.forEach((f, i) => { f.visible = a === 'burn'; f.scale.set(1 + 0.25 * Math.sin(t * 18 + i), 1 + 0.4 * Math.sin(t * 23 + i * 2), 1); }); pot.position.y = 0.862 + (a === 'burn' ? 0.004 * Math.sin(t * 40) : 0); });
}
export function bedCot2({w = 0.95, l = 1.95} = {}) {
  const r = group(); r.name = 'Bed'; shadow(r, w * 1.5, l * 1.25); const body = group(0, 0, 0, r);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, 0.4, 0.07), mat('wood_dark'), sx * (w / 2 - 0.04), 0.2, sz * (l / 2 - 0.04), r);
  add(box(w, 0.08, l), mat('wood_warm'), 0, 0.42, 0, r); const mattress = group(0, 0.46, 0, body); add(box(w - 0.06, 0.16, l - 0.08), mat('cloth_cream'), 0, 0.08, 0, mattress); add(box(w - 0.04, 0.1, l * 0.62), mat('cloth_red'), 0, 0.21, l * 0.17, mattress); add(box(w * 0.7, 0.1, 0.32), mat('cloth_cream'), 0, 0.22, -l * 0.38, mattress);
  add(box(w, 0.6, 0.06), mat('wood_dark'), 0, 0.7, -l / 2, r); add(box(w, 0.3, 0.06), mat('wood_dark'), 0, 0.55, l / 2, r);
  return wrap(r, ['rest', 'bounce'], (a, t) => { const b = a === 'bounce' ? Math.abs(Math.sin(t * 9)) * Math.exp(-t * 0.8) : 0; mattress.position.y = 0.46 + 0.07 * b; mattress.scale.set(1, 1 - 0.18 * (1 - b) * (a === 'bounce' ? 1 : 0), 1); });
}
export function lanternKerosene() {
  const r = group(); r.name = 'Lantern'; shadow(r, 0.5, 0.5);
  add(cyl(0.09, 0.1, 0.04), mat('brass'), 0, 0.02, 0, r); add(cyl(0.07, 0.07, 0.05), mat('brass'), 0, 0.065, 0, r); add(cyl(0.065, 0.075, 0.2, 18), mat('glass'), 0, 0.19, 0, r, {cast: false}); add(cyl(0.05, 0.085, 0.03), mat('brass'), 0, 0.3, 0, r); add(new THREE.TorusGeometry(0.05, 0.006, 6, 16, Math.PI), mat('brass'), 0, 0.315, 0, r);
  const fl = add(new THREE.ConeGeometry(0.035, 0.1, 10), mat('flame'), 0, 0.17, 0, r, {cast: false}); const glow = add(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({color: '#ffd27a', transparent: true, opacity: 0.22, depthWrite: false}), 0, 0.18, 0, r, {cast: false});
  return wrap(r, ['rest', 'flicker'], (a, t) => { const on = a === 'flicker' ? 1 : 0; fl.scale.set(1 + on * 0.25 * Math.sin(t * 17), 1 + on * 0.45 * Math.sin(t * 25 + 1), 1); glow.scale.setScalar(1 + on * 0.18 * Math.sin(t * 13)); });
}
