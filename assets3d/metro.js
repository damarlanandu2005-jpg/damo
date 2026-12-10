// Our own elevated metro: piers, viaduct deck, trains, interchange station, escalators, stairs and skywalk.
// Metres. The line runs along local x; the world turns it. Rail top RAIL_Y, platform and car floor FLOOR_Y.
import {THREE, mat, add, box, cyl, ball, group, rr} from './kit.js';
import {panel} from './signs.js';
import {strut, RAIL_TOP} from './trackside.js';
import {bogie} from './train.js';
import {who, TC} from './people.js';
import {person, seat, stand, CAST} from './cast.js';

export const RAIL_Y = 11.1, FLOOR_Y = 11.83, CONC_Y = 6.09, TRACK_Z = 2.0;
const conc = () => mat('#c9c2b4', 0.92), conc2 = () => mat('#aaa395', 0.95), dk = () => mat('#26262c', 0.55, 0.4), steel = () => mat('#c6ccd4', 0.32, 0.8);
const plum = () => mat('#7a2a6a', 0.45, 0.3), teal = () => mat('#1f8a8a', 0.45, 0.3), silver = () => mat('#d9dde2', 0.32, 0.65), yellow = () => mat('#efc02c', 0.6);
const lamp = () => new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#fff4d8', emissiveIntensity: 0.9});
const glass = () => mat('#bfe0ee', 0.08, 0.1, {transparent: true, opacity: 0.22, depthWrite: false});
// a flat cross-section [z, y] pushed along x
const prismX = (pts, len, m, p, x = 0) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(-z, y) : s.moveTo(-z, y))); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: len, bevelEnabled: false}); g.rotateY(Math.PI / 2); g.translate(-len / 2, 0, 0); return add(g, m, x, 0, 0, p); };

// big pillar with a flared head carrying both tracks
export function pier(num = 1) {
  const g = group();
  box(2.5, 0.35, 2.5, conc2(), 0, 0.175, 0, g, 0.06);
  box(1.7, 8.2, 1.7, conc(), 0, 4.45, 0, g, 0.28);
  for (let k = 0; k < 5; k++) box(1.74, 0.2, 1.74, k % 2 ? dk() : yellow(), 0, 0.46 + k * 0.2, 0, g, 0.02);
  prismX([[-0.86, 8.4], [0.86, 8.4], [3.9, 9.35], [3.9, 9.74], [-3.9, 9.74], [-3.9, 9.35]], 1.76, conc(), g);
  for (const s of [-1, 1]) { box(1.2, 0.12, 0.8, dk(), 0, 9.79, s * TRACK_Z, g, 0.02); }
  cyl(0.07, 0.07, 8.2, mat('#6a6a72', 0.5, 0.5), 0.9, 4.45, 0.45, g, 10); for (const y of [1.8, 4.4, 7]) box(0.12, 0.08, 0.2, dk(), 0.88, y, 0.45, g, 0.01);
  for (const s of [-1, 1]) { const a = panel(0.9, 0.5, [`P-${100 + num}`], {bg: '#f2e6c4', fg: '#26262c'}, g, 0, 2.3, s * 0.88); if (s < 0) a.rotation.y = Math.PI; }
  return g;
}
// the viaduct: box girder, two tracks, third rail, parapets, lamp posts
export function deck(len, {lamps = true, walls = true} = {}) {
  const g = group();
  prismX([[-2.6, 9.85], [2.6, 9.85], [4.2, 10.62], [4.2, 10.9], [-4.2, 10.9], [-4.2, 10.62]], len, conc(), g);
  if (walls) for (const s of [-1, 1]) { box(len, 0.95, 0.18, conc(), 0, 11.37, s * 4.11, g, 0.03); box(len, 0.1, 0.24, plum(), 0, 11.89, s * 4.11, g, 0.02); box(len, 0.14, 0.02, teal(), 0, 11.42, s * 4.215, g, 0.004);
    box(len, 0.06, 0.34, dk(), 0, 10.98, s * 3.75, g, 0.01); }
  for (const tz of [-TRACK_Z, TRACK_Z]) {
    for (const s of [-1, 1]) { box(len, 0.1, 0.07, mat('#8a8e96', 0.35, 0.85), 0, RAIL_Y - 0.05, tz + s * 0.75, g, 0.012); }
    for (let x = -len / 2 + 0.35; x < len / 2; x += 0.7) box(0.26, 0.11, 2.2, conc2(), x, 10.945, tz, g, 0.015);
    box(len, 0.08, 0.1, yellow(), 0, 11.03, tz + Math.sign(tz) * -1.25, g, 0.01);
  }
  if (lamps) for (let x = -len / 2 + 4; x < len / 2; x += 12) for (const s of [-1, 1]) { cyl(0.04, 0.06, 2.2, steel(), x, 12.97, s * 4.11, g, 8); box(0.08, 0.06, 0.55, steel(), x, 14.05, s * 3.86, g, 0.012); box(0.2, 0.07, 0.24, lamp(), x, 14.0, s * 3.58, g, 0.02); }
  return g;
}
// one metro car; cab = +1 / -1 puts a driving nose on that end
export function metroCar({cab = 0, seed = 1, len = 9} = {}) {
  const g = group(), wheels = [], H = 2.55, W = 2.7, y0 = 0.3;
  for (const x of [-len / 2 + 1.9, len / 2 - 1.9]) bogie(g, x, wheels);
  box(len, 0.2, W - 0.1, dk(), 0, y0 - 0.12, 0, g, 0.04);
  for (const x of [-1.2, 0.9]) box(1.5, 0.3, 1.9, mat('#4a4a52', 0.6, 0.4), x, y0 - 0.38, 0, g, 0.06);
  const doors = [-len / 2 + 2.2, len / 2 - 2.2], dw = 1.5;
  for (const s of [-1, 1]) { const z = s * (W / 2 - 0.05);
    // wall below and above the windows, split around the two doors
    const runs = [[-len / 2, doors[0] - dw / 2], [doors[0] + dw / 2, doors[1] - dw / 2], [doors[1] + dw / 2, len / 2]];
    for (const [a, b] of runs) { const w = b - a, x = (a + b) / 2; box(w, 0.95, 0.09, silver(), x, y0 + 0.475, z, g, 0.012); box(w, 0.55, 0.09, silver(), x, y0 + H - 0.275, z, g, 0.012);
      box(w - 0.02, 0.2, 0.02, plum(), x, y0 + 0.72, z + s * 0.062, g, 0.004); box(w - 0.02, 0.07, 0.02, teal(), x, y0 + 0.5, z + s * 0.062, g, 0.004);
      const n = Math.max(1, Math.round(w / 1.25)); for (let i = 0; i <= n; i++) box(0.12, H - 1.5, 0.09, dk(), a + 0.06 + i * (w - 0.12) / n, y0 + 0.95 + (H - 1.5) / 2, z, g, 0.012);
      add(new THREE.PlaneGeometry(w, H - 1.5), glass(), x, y0 + 0.95 + (H - 1.5) / 2, z, g, false).material.side = THREE.DoubleSide; }
    for (const d of doors) { box(dw, 0.5, 0.09, silver(), d, y0 + H - 0.25, z, g, 0.012);
      for (const k of [-1, 1]) { const x = d + k * dw / 4; box(dw / 2 - 0.04, 0.9, 0.06, plum(), x, y0 + 0.45, z, g, 0.01); for (const e of [-1, 1]) box(0.07, 1.15, 0.06, plum(), x + e * (dw / 4 - 0.055), y0 + 1.475, z, g, 0.01); box(dw / 2 - 0.04, 0.07, 0.06, plum(), x, y0 + 2.02, z, g, 0.01); } }
  }
  box(len, 0.14, W, silver(), 0, y0 + H + 0.07, 0, g, 0.06); box(len - 0.5, 0.12, W - 0.5, mat('#b8bec6', 0.4, 0.6), 0, y0 + H + 0.2, 0, g, 0.05);
  for (const x of [-2, 1.8]) { box(2.0, 0.22, 1.5, mat('#9aa0a8', 0.5, 0.5), x, y0 + H + 0.37, 0, g, 0.08); for (let k = -3; k <= 3; k++) box(0.05, 0.02, 1.2, dk(), x + k * 0.22, y0 + H + 0.49, 0, g, 0.004); }
  box(len - 1, 0.04, 0.2, lamp(), 0, y0 + H - 0.03, 0, g, 0.008);
  // benches, poles and riders
  for (const s of [-1, 1]) box(len - 5.9, 0.12, 0.52, teal(), 0, y0 + 0.4, s * 1.02, g, 0.03);
  for (const x of [-1.5, 0, 1.5, ...doors]) { cyl(0.022, 0.022, H - 0.08, steel(), x, y0 + (H - 0.08) / 2, 0, g, 8); }
  const put = (spec, pose, x, y, z, facing) => { const p = person(spec, pose, {facing, push: false, ppu: 150, shadow: false}); p.position.set(x, y, z); p.userData.mounted = true; g.add(p); };
  for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, spec = CAST[(seed * 5 + i * 3) % CAST.length];
    if (i < 4) put(spec, seat(0.34, rr(seed, i) < 0.4 ? 'laugh' : 'calm', i), -1.3 + i * 0.85, y0 + 0.12, s * 0.8, s > 0 ? Math.PI : 0);
    else put(spec, stand({ph: i}), doors[i % 2] + (i - 5) * 0.5, y0, s * 0.55, s > 0 ? 0 : Math.PI); }
  for (const e of [-1, 1]) { const x = e * len / 2;
    if (cab !== e) { for (const s of [-1, 1]) box(0.09, H, 0.85, silver(), x - e * 0.045, y0 + H / 2, s * 0.9, g, 0.012); box(0.09, 0.4, 0.95, silver(), x - e * 0.045, y0 + H - 0.2, 0, g, 0.012); box(0.22, 2.1, 0.85, dk(), x + e * 0.11, y0 + 1.05, 0, g, 0.05); continue; }
    prismX([[-W / 2, 0], [W / 2, 0], [W / 2, 1.05], [-W / 2, 1.05]], 0.5, plum(), g, x + e * 0.25).position.y = y0 - 0.2;
    const win = box(0.08, 1.5, W - 0.24, mat('#1a2a3a', 0.12, 0.6), x + e * 0.26, y0 + 1.55, 0, g, 0.02); win.rotation.z = e * 0.28;
    box(0.14, 0.24, W, silver(), x + e * 0.02, y0 + H - 0.02, 0, g, 0.04);
    for (const s of [-1, 1]) { box(0.16, 1.55, 0.12, silver(), x + e * 0.2, y0 + 1.55, s * (W / 2 - 0.06), g, 0.04).rotation.z = e * 0.28; ball(0.1, lamp(), x + e * 0.5, y0 + 0.35, s * 0.9, g); ball(0.055, mat('#e83a3a', 0.4, 0, {emissive: '#801010'}), x + e * 0.5, y0 + 0.35, s * 0.62, g); }
    box(0.04, 0.2, 1.4, teal(), x + e * 0.51, y0 + 0.62, 0, g, 0.006);
    const sign = panel(1.3, 0.26, ['సిటీ మెట్రో'], {bg: '#101018', fg: '#ffd23a'}, g, x + e * 0.095, y0 + H - 0.02, 0); sign.rotation.y = e * Math.PI / 2; }
  g.userData.roll = (dist) => { for (const w of wheels) w.rotation.z = -dist / 0.36; };
  return g;
}
export function metroTrain(cars = 3, seed = 1) {
  const g = group(), L = 9, gap = 0.5, parts = [];
  for (let i = 0; i < cars; i++) { const c = metroCar({cab: i === 0 ? 1 : i === cars - 1 ? -1 : 0, seed: seed + i * 3}); c.position.x = (cars - 1) * (L + gap) / 2 - i * (L + gap); g.add(c); parts.push(c);
    if (i) box(gap + 0.1, 2.0, 1.3, mat('#3a3a44', 0.9), c.position.x + (L + gap) / 2, 1.35, 0, g, 0.04); }
  g.userData.length = cars * L + (cars - 1) * gap; g.userData.parts = parts;
  g.userData.roll = (d) => parts.forEach((p) => p.userData.roll(d));
  return g;
}
// moving stair from (0,0) up to (run, H); dir +1 goes up
export function escalator(H, run, {dir = 1, riders = 2, w = 1.1, seed = 1, speed = 0.55} = {}) {
  const g = group(), L = Math.hypot(run, H), n = Math.round(run / 0.4), rise = H / n, a = Math.atan2(H, run), steps = [];
  const slope = (len, h, d, m, x, y, z) => { const o = box(len, h, d, m, x, y, z, g, 0.02); o.rotation.z = a; return o; };
  slope(L, 0.3, w + 0.24, mat('#5a5e68', 0.5, 0.6), run / 2, H / 2 - 0.32, 0);
  for (const s of [-1, 1]) { const z = s * (w / 2 + 0.09);
    slope(L, 0.34, 0.12, steel(), run / 2, H / 2 + 0.04, z); strut([0, 1.0, z], [run, H + 1.0, z], 0.055, dk(), g); strut([-0.7, 1.0, z], [0, 1.0, z], 0.055, dk(), g); strut([run, H + 1.0, z], [run + 0.7, H + 1.0, z], 0.055, dk(), g);
    for (let i = 0; i <= 6; i++) { const u = i / 6; box(0.04, 0.82, 0.04, steel(), u * run, u * H + 0.56, z, g, 0.006); }
    const s0 = new THREE.Shape(); s0.moveTo(0, 0.22); s0.lineTo(run, H + 0.22); s0.lineTo(run, H + 0.95); s0.lineTo(0, 0.95); add(new THREE.ShapeGeometry(s0), glass(), 0, 0, z, g, false).material.side = THREE.DoubleSide;
    for (const [x, y] of [[-0.7, 0], [run + 0.7, H]]) box(0.12, 1.0, 0.12, steel(), x, y + 0.5, z, g, 0.03); }
  for (const [x, y] of [[-0.45, 0], [run + 0.45, H]]) box(0.9, 0.05, w, mat('#8a8e96', 0.4, 0.8), x, y + 0.025, 0, g, 0.008);
  for (const x of [0.04, run - 0.04]) box(0.3, 0.34, w, mat('#5a5e68', 0.5, 0.6), x, (x < 1 ? 0.17 : H - 0.17), 0, g, 0.02);
  for (let i = 0; i < n; i++) { const st = group(0, 0, 0, g); box(run / n + 0.02, Math.max(0.16, rise), w, mat('#7c818b', 0.4, 0.75), 0, -Math.max(0.16, rise) / 2, 0, st, 0.008); box(0.05, 0.02, w - 0.06, yellow(), -run / n / 2 + 0.04, 0.012, 0, st, 0.003); steps.push(st); }
  const folk = []; for (let i = 0; i < riders; i++) { const h = group(0, 0, 0, g), p = person(CAST[(seed * 3 + i * 7) % CAST.length], stand({ph: i}), {facing: dir > 0 ? Math.PI / 2 : -Math.PI / 2, push: false, ppu: 150, shadow: false}); p.userData.mounted = true; h.add(p); folk.push(h); }
  g.userData.live = true;   // moving steps and riders stay as they are
  g.userData.update = (t) => { const s = t * speed * dir / L; steps.forEach((st, i) => { const u = (((i / n + s) % 1) + 1) % 1; st.position.set(u * run, u * H + 0.02, 0); });
    folk.forEach((h, i) => { const u = (((i / folk.length + 0.13 + s) % 1) + 1) % 1; h.position.set(u * run, u * H + 0.03, 0); }); };
  return g;
}
// fixed stair from (0,0) up to (run, H)
export function stairs(H, {w = 2.2} = {}) {
  const g = group(), n = Math.round(H / 0.19), rise = H / n, run = n * 0.32, red = mat('#b0503c', 0.7);
  for (let i = 0; i < n; i++) { box(0.35, 0.09, w, conc(), (i + 0.5) * 0.32, (i + 1) * rise - 0.045, 0, g, 0.012); box(0.04, 0.025, w - 0.1, yellow(), i * 0.32 + 0.02, (i + 1) * rise + 0.008, 0, g, 0.004); }
  for (const s of [-1, 1]) { const z = s * (w / 2); strut([0, 0.05, z], [run, H - 0.05, z], 0.1, conc2(), g); strut([0, 1.05, z], [run, H + 1.05, z], 0.05, red, g); for (let i = 0; i <= n; i += 3) strut([i * 0.32, i * rise, z], [i * 0.32, i * rise + 1.05, z], 0.028, steel(), g); }
  strut([run / 2, 0.15, 0], [run / 2, H / 2 - 0.2, 0], 0.14, conc2(), g); box(0.5, 0.2, 0.5, conc2(), run / 2, 0.1, 0, g, 0.04);
  g.userData.run = run;
  return g;
}
// covered walkway from x = 0 to len at concourse height
export function skywalk(len, {legs = []} = {}) {
  const g = group(), W = 2.6, H = CONC_Y, iron = mat('#2f6e58', 0.45, 0.45);
  box(len, 0.2, W, conc2(), len / 2, H - 0.1, 0, g, 0.02);
  for (const s of [-1, 1]) { const z = s * (W / 2 - 0.05); box(len, 0.36, 0.14, iron, len / 2, H - 0.12, z + s * 0.09, g, 0.03); box(len, 0.08, 0.08, steel(), len / 2, H + 1.1, z, g, 0.015);
    for (let x = 0.2; x < len; x += 1.1) box(0.05, 1.1, 0.05, steel(), x, H + 0.55, z, g, 0.008);
    add(new THREE.PlaneGeometry(len, 0.9), glass(), len / 2, H + 0.55, z, g, false).material.side = THREE.DoubleSide;
    for (let x = 0.4; x < len; x += 3.2) box(0.09, 2.6, 0.09, iron, x, H + 1.3, z, g, 0.015); }
  prismX([[-1.6, H + 2.55], [0, H + 3.0], [1.6, H + 2.55], [1.6, H + 2.63], [0, H + 3.09], [-1.6, H + 2.63]], len, mat('#3a6a9a', 0.5, 0.45), g, len / 2);
  for (let x = 2; x < len; x += 4) box(1.1, 0.06, 0.18, lamp(), x, H + 2.78, 0, g, 0.012);
  for (let x = 0.4; x < len; x += 3.2) box(0.07, 0.07, W - 0.1, iron, x, H + 2.58, 0, g, 0.01);
  for (const x of legs) { box(0.7, 0.3, 1.2, conc2(), x, 0.15, 0, g, 0.05); box(0.4, H - 0.3, 0.4, conc(), x, (H - 0.3) / 2 + 0.05, 0, g, 0.08); box(0.55, 0.22, W, conc(), x, H - 0.3, 0, g, 0.05); }
  return g;
}
// fare gate: two posts with flaps that open and close
function gate() {
  const g = group();
  for (const s of [-1, 1]) { box(1.2, 0.95, 0.22, steel(), 0, 0.475, s * 0.52, g, 0.08); box(0.5, 0.03, 0.18, dk(), 0.25, 0.965, s * 0.52, g, 0.008); box(0.16, 0.02, 0.12, mat('#30d060', 0.4, 0, {emissive: '#108030'}), 0.35, 0.99, s * 0.52, g, 0.004); box(0.06, 0.36, 0.34, plum(), -0.1, 0.62, s * 0.24, g, 0.02); }
  return g;
}
// the interchange station: concourse under the tracks, two side platforms above, arched roof
export function metroStation(len = 34) {
  const g = group(), HW = 6.4, C = CONC_Y, F = FLOOR_Y, iron = mat('#5a626e', 0.45, 0.55), half = len / 2;
  // concourse
  box(len, 0.24, HW * 2, mat('#d8d0c0', 0.45), 0, C - 0.12, 0, g, 0.02);
  for (let x = -half + 2; x < half; x += 4) box(0.06, 0.012, HW * 2 - 0.4, mat('#a8a090', 0.7), x, C + 0.008, 0, g, 0.002);
  for (const s of [-1, 1]) { box(len, 0.5, 0.2, plum(), 0, C - 0.2, s * (HW + 0.08), g, 0.04); box(len, 0.1, 0.02, teal(), 0, C - 0.2, s * (HW + 0.19), g, 0.004); }
  for (const x of [-half + 1.5, -half / 3, half / 3, half - 1.5]) for (const s of [-1, 1]) { box(1.2, 0.3, 1.2, conc2(), x, 0.15, s * (HW - 0.4), g, 0.05); box(0.62, C - 0.3, 0.62, conc(), x, (C - 0.3) / 2 + 0.05, s * (HW - 0.4), g, 0.18); }
  // side walls of glass with openings where the walkways and stairs join (x = -8 and x = 9)
  for (const s of [-1, 1]) { const z = s * (HW - 0.08); for (let x = -half; x < half - 0.1; x += 2) { if (Math.abs(x + 1 + 9) < 1.9 || Math.abs(x + 1 - 8) < 1.9) continue; box(0.08, 2.5, 0.08, iron, x, C + 1.25, z, g, 0.012); box(2.0, 0.09, 0.1, iron, x + 1, C + 1.1, z, g, 0.012); add(new THREE.PlaneGeometry(1.92, 2.3), glass(), x + 1, C + 1.2, z, g, false).material.side = THREE.DoubleSide; } box(0.08, 2.5, 0.08, iron, half - 0.05, C + 1.25, z, g, 0.012);
    box(len, 0.14, 0.14, iron, 0, C + 2.55, z, g, 0.02); }
  const boards = (t, x, y, z, w, o = {}) => { const p = panel(w, 0.55, [t], {bg: '#7a2a6a', fg: '#ffffff', edge: '#ffffff', both: true, ...o}, g, x, y, z); strut([x - w / 2 + 0.2, y + 0.27, z], [x - w / 2 + 0.2, y + 1.4, z], 0.012, dk(), g); strut([x + w / 2 - 0.2, y + 0.27, z], [x + w / 2 - 0.2, y + 1.4, z], 0.012, dk(), g); return p; };
  // fare gates across the middle, glass screen beside them
  for (let i = 0; i < 6; i++) { const q = gate(); q.position.set(1.5, C, -3.2 + i * 1.28); g.add(q); }
  for (const s of [-1, 1]) { box(0.08, 1.2, HW - 3.85, steel(), 1.5, C + 0.6, s * (3.85 + (HW - 3.85) / 2 - 0.05), g, 0.02); }
  boards('ప్లాట్‌ఫారాలకు · TO METRO PLATFORMS', 1.5, C + 3.2, 0, 4.4);
  boards('బస్ స్టేషన్ · BUS STATION →', 7.5, C + 3.0, -3.5, 3.4, {bg: '#c0342c'});
  boards('← రైల్వే స్టేషన్ · RAILWAY', -8.5, C + 3.0, 3.5, 3.4, {bg: '#1f4f9c'});
  // ticket machines, help desk, route map
  for (let i = 0; i < 4; i++) { const x = -15 + i * 1.1; box(0.85, 1.85, 0.5, teal(), x, C + 0.925, -HW + 0.55, g, 0.07); box(0.56, 0.45, 0.02, mat('#9fe0ff', 0.2, 0, {emissive: '#2a6a8a'}), x, C + 1.35, -HW + 0.815, g, 0.004); box(0.5, 0.2, 0.06, dk(), x, C + 0.85, -HW + 0.82, g, 0.012); box(0.14, 0.05, 0.03, yellow(), x + 0.2, C + 0.62, -HW + 0.815, g, 0.006); }
  panel(4.2, 0.45, ['టికెట్లు · TICKETS'], {bg: '#f6cf3a'}, g, -13.35, C + 2.15, -HW + 0.55);
  box(2.6, 1.05, 0.7, silver(), 12.5, C + 0.525, 3.6, g, 0.06); box(2.8, 0.07, 0.86, mat('#d8cdb8', 0.3), 12.5, C + 1.085, 3.6, g, 0.02); panel(2.4, 0.4, ['సహాయం · HELP DESK'], {bg: '#1f8a8a', fg: '#ffffff', both: true}, g, 12.5, C + 2.3, 3.6); for (const x of [11.3, 13.7]) cyl(0.035, 0.035, 1.5, steel(), x, C + 1.85, 3.6, g, 8);
  { const p = who(TC, 'phone', {facing: Math.PI, push: false}); p.position.set(12.5, C, 4.25); g.add(p); }
  panel(3.4, 1.5, ['మెట్రో మార్గం · METRO ROUTE', '● మియాపూర్  ● అమీర్‌పేట  ● ఇక్కడ  ● ఎల్బీ నగర్'], {bg: '#f4f0e4', fg: '#26262c', frame: '#7a2a6a'}, g, 12, C + 1.75, -HW + 0.25);
  for (let x = -14; x <= 14; x += 4) box(1.6, 0.06, 0.2, lamp(), x, 9.82, 0, g, 0.012);
  // platforms: strips around the escalator wells (+z side x -12..-1.5, -z side x 3..13.5)
  const wells = {1: [-12.4, -1.4], [-1]: [2.6, 13.6]};
  for (const s of [1, -1]) { const [a, b] = wells[s], slabM = mat('#d4ccbc', 0.5);
    box(len, 0.3, 0.9, slabM, 0, F - 0.15, s * 3.9, g, 0.012); box(len, 0.3, 0.45, slabM, 0, F - 0.15, s * 6.17, g, 0.012);
    for (const [x0, x1] of [[-half, a], [b, half]]) box(x1 - x0, 0.3, 1.6, slabM, (x0 + x1) / 2, F - 0.15, s * 5.15, g, 0.012);
    box(len, 0.012, 0.16, yellow(), 0, F + 0.008, s * 3.66, g, 0.002); box(len, 0.34, 0.1, plum(), 0, F - 0.16, s * 3.42, g, 0.02);
    for (let x = -half + 1.5; x < half; x += 5.65) box(0.3, F - 0.3 - C, 0.3, conc(), x, C + (F - 0.3 - C) / 2, s * 4.02, g, 0.06);
    // half-height screen doors
    for (let x = -half; x < half - 0.1; x += 2.4) { const open = Math.abs((x + 1.2) % 4.75) < 0.9; if (!open) { add(new THREE.PlaneGeometry(2.3, 0.95), glass(), x + 1.2, F + 0.62, s * 3.62, g, false).material.side = THREE.DoubleSide; box(2.34, 0.07, 0.08, steel(), x + 1.2, F + 1.14, s * 3.62, g, 0.012); } box(0.09, 1.18, 0.1, steel(), x, F + 0.59, s * 3.62, g, 0.02); }
    // outer rail, benches, signs
    box(len, 0.07, 0.07, steel(), 0, F + 1.1, s * (HW - 0.06), g, 0.012); for (let x = -half + 0.3; x < half; x += 1.2) box(0.04, 1.1, 0.04, steel(), x, F + 0.55, s * (HW - 0.06), g, 0.006);
    for (const x of s > 0 ? [3, 7.5, 12] : [-12, -7.5, -3]) { box(2.0, 0.08, 0.46, teal(), x, F + 0.46, s * 5.7, g, 0.025); box(2.0, 0.42, 0.07, teal(), x, F + 0.8, s * 5.95, g, 0.02); for (const dx of [-0.85, 0.85]) { box(0.07, 0.42, 0.38, steel(), x + dx, F + 0.21, s * 5.7, g, 0.012); box(0.05, 0.3, 0.05, steel(), x + dx, F + 0.62, s * 5.94, g, 0.008); } }
    for (const x of [-4, 10]) boards('సిటీ ఇంటర్‌చేంజ్ · CITY INTERCHANGE', x * s, F + 3.0, s * 5.0, 4.6, {bg: '#1f8a8a'});
    // roof posts
    for (let x = -half + 0.2; x <= half; x += (len - 0.4) / 6) { cyl(0.09, 0.11, 3.0, iron, x, F + 1.5, s * (HW - 0.2), g, 12); strut([x, F + 2.4, s * (HW - 0.2)], [x, F + 3.2, s * (HW - 1.1)], 0.05, iron, g); }
    box(len, 0.16, 0.16, iron, 0, F + 3.0, s * (HW - 0.2), g, 0.03);
  }
  // arched roof with a skylight down the middle and ribs
  { const R = 9.2, cy = F + 3.0 - Math.sqrt(R * R - 6.6 * 6.6), half_a = Math.asin(6.6 / R);
    const arc = (a0, a1, m, r = R) => { const geo = new THREE.CylinderGeometry(r, r, len + 0.6, Math.max(4, Math.round((a1 - a0) * 20)), 1, true, a0, a1 - a0); geo.rotateZ(Math.PI / 2); const o = add(geo, m, 0, cy, 0, g); return o; };
    const shell = mat('#3a6a9a', 0.45, 0.5, {side: THREE.DoubleSide}), mid = mat('#bfe0ee', 0.1, 0.1, {transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false});
    // after turning, the cylinder angle pi/2 is the top
    arc(Math.PI / 2 - half_a, Math.PI / 2 - 0.2, shell); arc(Math.PI / 2 + 0.2, Math.PI / 2 + half_a, shell); arc(Math.PI / 2 - 0.2, Math.PI / 2 + 0.2, mid);
    for (let x = -half; x <= half + 0.1; x += len / 8) { const rib = add(new THREE.TorusGeometry(R + 0.04, 0.07, 6, 40, half_a * 2), silver(), x, cy, 0, g); rib.rotation.set(0, Math.PI / 2, 0); rib.rotateZ(Math.PI / 2 - half_a); }
    for (const a of [-0.2, 0.2]) box(len + 0.6, 0.1, 0.12, silver(), 0, cy + Math.cos(a) * (R + 0.05), Math.sin(a) * (R + 0.05), g, 0.02);
    for (const x of [-half - 0.2, half + 0.2]) { const nm = panel(7.5, 0.9, ['సిటీ ఇంటర్‌చేంజ్ మెట్రో', 'CITY INTERCHANGE METRO'], {bg: '#7a2a6a', fg: '#ffffff', edge: '#ffffff', both: true}, g, x, F + 3.7, 0); nm.rotation.y = Math.PI / 2; box(0.14, 0.14, 12.4, iron, x, F + 3.12, 0, g, 0.03); }
  }
  // escalators between concourse and platforms
  const e1 = escalator(F - C, 9.9, {dir: 1, seed: 2}); e1.position.set(-11.6, C, 5.15); g.add(e1);
  const e2 = escalator(F - C, 9.9, {dir: -1, seed: 5}); e2.position.set(12.8, C, -5.15); e2.rotation.y = Math.PI; g.add(e2);
  // waiting riders
  for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, x = -15 + ((i * 7) % 15) * 2.1; if (s > 0 && x > -12.8 && x < -0.5) continue; if (s < 0 && x > 2 && x < 14) continue;
    const p = who(CAST[(i * 5 + 2) % CAST.length], ['phone', 'read', 'tea'][i % 3], {facing: s > 0 ? Math.PI : 0, push: false}); p.position.set(x, F, s * (4.3 + rr(i, 3) * 0.9)); g.add(p); }
  return g;
}
