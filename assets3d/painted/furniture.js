// Painted furniture for rooms (library objects dining_table, chair_wood, stove_gas, fridge_old, cupboard_wood, bed_cot, lamp_hanging). Metres, standing on y=0, front = +z.
// Every piece has a soft contact shadow, takes materials from ./materials.js, and has an `api` {object, actions, setAction(name,t), update(t), probe()} like every library asset.
import {THREE, paint, add, group, rr} from './pkit.js'; import {mat} from './materials.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, s = 20) => new THREE.CylinderGeometry(r0, r1, h, s);
const shadow = (root, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: paint(128, 128, (c, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }).map, transparent: true, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.renderOrder = 1; root.add(m); };
const wrap = (root, actions = [], pose = () => {}, extra = {}) => { let cur = actions[0] ?? 'rest'; const api = {object: root, actions, probe: () => extra.probe?.() ?? {}, setAction(n, t) { if (actions.length && !actions.includes(n)) throw new Error('no action ' + n); cur = n; pose(cur, t); }, update(t) { pose(cur, t); }}; pose(cur, 0); return api; };
export function diningTable({w = 1.3, d = 0.8, h = 0.75} = {}) {
  const r = group(); r.name = 'DiningTable'; shadow(r, w * 1.5, d * 1.6);
  add(box(w, 0.06, d), mat('wood_warm'), 0, h - 0.03, 0, r); add(box(w - 0.1, 0.1, d - 0.1), mat('wood_dark'), 0, h - 0.11, 0, r);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, h - 0.06, 0.07), mat('wood_dark'), sx * (w / 2 - 0.07), (h - 0.06) / 2, sz * (d / 2 - 0.07), r);
  add(cyl(0.09, 0.07, 0.03), mat('enamel_white'), 0.2, h + 0.015, 0.05, r); add(cyl(0.07, 0.07, 0.1), mat('enamel_green'), -0.3, h + 0.05, -0.1, r);   // a plate and a jug: lived-in
  return wrap(r);
}
export function chairWood({h = 0.9, seat = 0.46} = {}) {
  const r = group(); r.name = 'Chair'; shadow(r, 0.7, 0.7);
  add(box(0.42, 0.05, 0.42), mat('wood_warm'), 0, seat, 0, r); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.05, seat, 0.05), mat('wood_dark'), sx * 0.18, seat / 2, sz * 0.18, r);
  for (const sx of [-1, 1]) add(box(0.05, h - seat, 0.05), mat('wood_dark'), sx * 0.18, seat + (h - seat) / 2, -0.18, r); for (let i = 0; i < 3; i++) add(box(0.34, 0.05, 0.03), mat('wood_warm'), 0, seat + 0.14 + i * 0.12, -0.18, r);
  return wrap(r);
}
export function stoveGas() {
  const r = group(); r.name = 'GasStove'; shadow(r, 1.0, 0.9); add(box(0.62, 0.8, 0.52), mat('enamel_white'), 0, 0.4, 0, r); add(box(0.64, 0.04, 0.54), mat('steel'), 0, 0.82, 0, r);
  for (let i = 0; i < 3; i++) add(cyl(0.012, 0.012, 0.03, 10), mat('ink'), -0.18 + i * 0.18, 0.62, 0.265, r).rotation.x = Math.PI / 2;
  const flames = []; for (const sx of [-1, 1]) { add(cyl(0.09, 0.09, 0.02), mat('ink'), sx * 0.15, 0.85, 0, r); const f = add(new THREE.ConeGeometry(0.05, 0.1, 10), mat('flame'), sx * 0.15, 0.91, 0, r, {cast: false}); f.visible = false; flames.push(f); }
  add(cyl(0.12, 0.1, 0.12), mat('steel'), -0.15, 0.93, 0, r);   // a pot on one burner
  return wrap(r, ['rest', 'burn'], (a, t) => { flames.forEach((f, i) => { f.visible = a === 'burn'; f.scale.set(1 + 0.2 * Math.sin(t * 18 + i), 1 + 0.35 * Math.sin(t * 23 + i * 2), 1); }); });
}
export function fridgeOld() {
  const r = group(); r.name = 'Fridge'; shadow(r, 1.0, 0.95); add(box(0.66, 1.7, 0.64), mat('enamel_green'), 0, 0.85, 0, r);
  const door = group(-0.33, 0, 0.32, r); add(box(0.64, 1.66, 0.04), mat('enamel_green'), 0.32, 0.85, 0.02, door); add(box(0.03, 0.4, 0.04), mat('steel'), 0.57, 1.1, 0.07, door); add(box(0.64, 0.02, 0.05), mat('ink'), 0.32, 1.12, 0.02, door);
  return wrap(r, ['rest', 'open'], (a, t) => { const k = a === 'open' ? Math.min(1, t / 0.8) : 0; door.rotation.y = -1.45 * k * k * (3 - 2 * k); });
}
export function cupboardWood() {
  const r = group(); r.name = 'Cupboard'; shadow(r, 1.4, 0.8); add(box(1.0, 1.8, 0.45), mat('wood_dark'), 0, 0.9, 0, r); const doors = [];
  for (const s of [-1, 1]) { const d = group(s * 0.5, 0, 0.225, r); add(box(0.48, 1.7, 0.03), mat('wood_warm'), -s * 0.245, 0.9, 0.0, d); add(cyl(0.02, 0.02, 0.04, 10), mat('brass'), -s * 0.44, 0.95, 0.04, d).rotation.x = Math.PI / 2; doors.push([d, s]); }
  return wrap(r, ['rest', 'open'], (a, t) => { const k = a === 'open' ? Math.min(1, t / 0.9) : 0, e = k * k * (3 - 2 * k); for (const [d, s] of doors) d.rotation.y = s * 1.3 * e; });
}
export function bedCot({w = 0.95, l = 1.95} = {}) {
  const r = group(); r.name = 'Bed'; shadow(r, w * 1.5, l * 1.25);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, 0.4, 0.07), mat('wood_dark'), sx * (w / 2 - 0.04), 0.2, sz * (l / 2 - 0.04), r);
  add(box(w, 0.08, l), mat('wood_warm'), 0, 0.42, 0, r); add(box(w - 0.06, 0.16, l - 0.08), mat('cloth_cream'), 0, 0.54, 0, r); add(box(w - 0.04, 0.1, l * 0.62), mat('cloth_red'), 0, 0.64, l * 0.17, r); add(box(w * 0.7, 0.1, 0.32), mat('cloth_cream'), 0, 0.68, -l * 0.38, r);
  add(box(w, 0.6, 0.06), mat('wood_dark'), 0, 0.7, -l / 2, r);
  return wrap(r);
}
export function lampHanging({drop = 0.8} = {}) {
  const r = group(); r.name = 'HangingLamp'; const swing = group(0, 2.4, 0, r); r.userData.ceiling = true; add(cyl(0.004, 0.004, drop, 6), mat('ink'), 0, -drop / 2, 0, swing, {cast: false}); add(new THREE.ConeGeometry(0.16, 0.14, 16, 1, true), mat('enamel_white'), 0, -drop - 0.02, 0, swing); add(new THREE.SphereGeometry(0.05, 12, 8), mat('flame'), 0, -drop - 0.04, 0, swing, {cast: false});
  swing.traverse((q) => { q.userData.mounted = true; });
  return wrap(r, ['rest', 'sway'], (a, t) => { swing.rotation.z = a === 'sway' ? 0.09 * Math.sin(t * 2.2) : 0; });
}
