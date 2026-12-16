// Room kits (library kits kitchen_room, bedroom_room): a cut-away room (floor, back wall, two side walls, window, door) furnished with APPROVED library objects whose adapters are passed in,
// so the kit reuses the library instead of re-drawing furniture. Layout data lives in room_layouts.js. api: {object, update(t), setDetails(ids), probe() -> {bounds, slots, solids, details}}.
import {THREE, paint, add, group} from './pkit.js'; import {mat} from './materials.js'; import {LAYOUTS, solidsOf} from './room_layouts.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function shell(L, wallMat) {
  const r = group(), [x0, x1] = L.bounds.x, [z0, z1] = L.bounds.z, W = x1 - x0, D = z1 - z0, H = L.wall_height;
  const fl = add(box(W, 0.02, D), mat('floor_planks'), (x0 + x1) / 2, -0.01, (z0 + z1) / 2, r, {cast: false}); fl.material = fl.material.clone(); fl.material.map = fl.material.map.clone(); fl.material.map.repeat.set(W / 2, D / 2); fl.material.map.wrapS = fl.material.map.wrapT = THREE.RepeatWrapping; fl.material.map.needsUpdate = true; fl.material.emissiveMap = fl.material.map;
  add(box(W + 0.2, H, 0.12), wallMat, (x0 + x1) / 2, H / 2, z0 - 0.06, r); add(box(0.12, H, D), wallMat, x0 - 0.06, H / 2, (z0 + z1) / 2, r); add(box(0.12, H, D), wallMat, x1 + 0.06, H / 2, (z0 + z1) / 2, r);
  add(box(W + 0.2, 0.12, 0.14), mat('wood_dark'), (x0 + x1) / 2, 0.06, z0 + 0.02, r, {cast: false});   // skirting
  return r;
}
function windowAt(room, x) {
  const g = group(x, 1.55, -2.13, room); add(box(1.1, 1.0, 0.04), mat('sky_window'), 0, 0, 0, g, {cast: false}); for (const [w, h, px, py] of [[1.2, 0.07, 0, 0.53], [1.2, 0.07, 0, -0.53], [0.07, 1.1, -0.6, 0], [0.07, 1.1, 0.6, 0], [0.05, 1.0, 0, 0], [1.1, 0.05, 0, 0]]) add(box(w, h, 0.07), mat('wood_dark'), px, py, 0.02, g);
  const cur = group(-0.62, 0.52, 0.06, g); add(box(0.42, 1.05, 0.03), mat('cloth_red'), 0.21, -0.5, 0, cur); const cur2 = group(0.62, 0.52, 0.06, g); add(box(0.42, 1.05, 0.03), mat('cloth_red'), -0.21, -0.5, 0, cur2); return {curtains: [cur, cur2], glow: g};
}
export function buildRoom(kind, members, opts = {}) {
  const L = LAYOUTS[kind], root = group(); root.name = kind; const detail = new Set(opts.details ?? L.details.filter((d) => d.moving).map((d) => d.id)), place = {};
  root.add(shell(L, mat(kind === 'kitchen_room' ? 'plaster_cream' : 'plaster_blue')));
  const win = windowAt(root, kind === 'kitchen_room' ? -0.3 : 0.4); const doorX = L.bounds.x[1]; const door = group(doorX - 0.02, 0, 0.55, root); add(box(0.06, 2.0, 0.9), mat('wood_dark'), 0, 1.0, 0.45, door); add(new THREE.SphereGeometry(0.04, 10, 8), mat('brass'), -0.05, 1.0, 0.75, door);
  const apis = []; for (const m of L.members) { const fn = members[m.id]; if (!fn) throw new Error('kit member missing: ' + m.id); const a = fn({}); a.object.traverse((q) => { q.userData.inMember = true; }); a.object.position.set(...m.pos); if (m.yaw) a.object.rotation.y = m.yaw; if (m.scale) a.object.scale.setScalar(m.scale); root.add(a.object); apis.push([m, a]); (place[m.id] ??= []).push(a); }
  let pots = null;
  if (kind === 'kitchen_room') { pots = group(-2.2, 2.2, -2.08, root); for (let i = 0; i < 4; i++) { add(new THREE.CylinderGeometry(0.004, 0.004, 0.25, 6), mat('ink'), -0.25 + i * 0.22, -0.125, 0, pots, {cast: false}); add(new THREE.CylinderGeometry(0.1, 0.08, 0.14, 14), mat(i % 2 ? 'steel' : 'brass'), -0.25 + i * 0.22, -0.32, 0, pots); } add(box(1.0, 0.04, 0.2), mat('wood_dark'), -1.8, 1.7, -2.1, root); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12), mat(['glass', 'enamel_green', 'brass', 'glass'][i]), -2.15 + i * 0.22, 1.79, -2.08, root); add(box(0.4, 0.5, 0.02), mat('cloth_cream'), 1.0, 1.5, -2.12, root); add(box(0.34, 0.06, 0.025), mat('cloth_red'), 1.0, 1.68, -2.11, root); add(box(1.4, 0.03, 0.9), mat('cloth_red'), 0.2, 0.012, 1.1, root, {cast: false}); }
  else { add(box(0.5, 0.65, 0.02), mat('wood_warm'), -1.3, 1.7, -2.12, root); add(box(0.42, 0.57, 0.02), mat('enamel_green'), -1.3, 1.7, -2.105, root); add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), mat('enamel_white'), 1.7, 2.1, -2.1, root).rotation.x = Math.PI / 2; add(box(1.6, 0.03, 1.1), mat('cloth_red'), 0.2, 0.012, 0.9, root, {cast: false}); }
  let cur = 'rest', t0 = 0;
  const api = {object: root, actions: ['rest', 'door_open'], setAction(n, t) { if (!['rest', 'door_open'].includes(n)) throw new Error('no action ' + n); cur = n; this.update(t); }, setDetails(ids) { detail.clear(); ids.forEach((d) => detail.add(d)); },
    update(t) {
      { const k = cur === 'door_open' ? Math.min(1, Math.max(0, t / 1.0)) : 0; door.rotation.y = -1.15 * k * k * (3 - 2 * k); }
      for (const [m, a] of apis) { if (m.id === 'stove_gas') a.setAction(detail.has('stove_burn') ? 'burn' : 'rest', t); else if (m.id === 'lantern_kerosene') a.setAction(detail.has('lantern_flicker') ? 'flicker' : 'rest', t); }
      const k = detail.has('curtain_sway') ? 0.32 * Math.sin(t * 3.2) : 0; win.curtains[0].rotation.z = k; win.curtains[1].rotation.z = -k; if (pots) pots.rotation.z = detail.has('curtain_sway') ? 0.12 * Math.sin(t * 3.0) : 0;
    },
    probe: () => ({bounds: L.bounds, slots: L.slots, solids: solidsOf(kind), details: L.details})};
  for (const o of [win.glow, door]) o.traverse((q) => { q.userData.mounted = true; });
  root.traverse((q) => { if (q.isMesh && !q.userData.inMember && q.position.y > 0.05) q.userData.mounted = true; });
  api.update(0); return api;
}
