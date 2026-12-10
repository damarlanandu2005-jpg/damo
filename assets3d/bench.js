// Heritage platform bench: two cast-iron end frames, teak slats, brass bolts. Seat top is sized to the stickman (SEAT).
import {THREE, mat, add, box, ball, cyl, group, woodTex, rr} from './kit.js';
export const BENCH = {W: 1.8, SEAT: 0.31, FRONT: 0.2, BACK: -0.2};
const strap = (pts, r, m, p) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(0, y, z))), 40, r, 10), m, 0, 0, 0, p);
function endFrame(p, iron) {
  strap([[0.215, 0.0], [0.17, 0.07], [0.18, 0.17], [0.19, 0.27]], 0.026, iron, p);                 // front leg, curved
  strap([[-0.285, 0.0], [-0.23, 0.12], [-0.205, 0.27], [-0.235, 0.5], [-0.285, 0.74], [-0.3, 0.8]], 0.026, iron, p);   // back leg and backrest post
  strap([[-0.22, 0.26], [0.0, 0.262], [0.2, 0.268]], 0.022, iron, p);                              // seat rail
  strap([[0.19, 0.27], [0.215, 0.37], [0.2, 0.45], [0.12, 0.485], [-0.05, 0.475], [-0.228, 0.47]], 0.024, iron, p);   // armrest
  strap([[0.12, 0.485], [0.19, 0.5], [0.245, 0.46], [0.225, 0.415], [0.185, 0.43], [0.2, 0.455]], 0.017, iron, p);   // scroll at the hand end
  strap([[-0.19, 0.13], [-0.07, 0.2], [0.02, 0.15], [0.1, 0.09], [0.18, 0.13]], 0.012, iron, p);   // brace
  for (const z of [0.215, -0.285]) box(0.075, 0.018, 0.085, iron, 0, 0.009, z, p, 0.006);          // feet plates, flat on the floor
}
export function bench() {
  const g = group(), iron = mat('#2f6e58', 0.42, 0.35), brass = mat('#d9a441', 0.3, 0.85);
  const woods = [0, 1, 2].map((i) => mat('#ffffff', 0.72, 0, {map: woodTex(['#a9652f', '#9c5a2a', '#b06c34'][i], '#4a2410', i * 7 + 3)}));
  const hx = BENCH.W / 2 - 0.04;
  for (const x of [-hx, hx]) { const e = group(x, 0, 0, g); endFrame(e, iron); }
  // centre leg so the long seat does not sag
  const c = group(0, 0, 0, g); strap([[0.15, 0.0], [0.11, 0.1], [0.12, 0.25]], 0.022, iron, c); strap([[-0.2, 0.0], [-0.17, 0.12], [-0.19, 0.27]], 0.022, iron, c); strap([[-0.2, 0.255], [0.15, 0.258]], 0.02, iron, c);
  // seat: four slats, top surface exactly at SEAT, the front one rounded down
  [[0.165, -0.012], [0.062, 0], [-0.042, 0], [-0.146, -0.002]].forEach(([z, dy], i) => box(BENCH.W, 0.028, 0.09, woods[i % 3], 0, BENCH.SEAT - 0.014 + dy, z, g, 0.012));
  // back: three slats leaning with the posts
  [[0.47, -0.208], [0.6, -0.228], [0.73, -0.253]].forEach(([y, z], i) => { const s = box(BENCH.W, 0.095, 0.026, woods[(i + 1) % 3], 0, y, z, g, 0.011); s.rotation.x = -0.17; });
  // bolts where slats meet the iron
  for (const x of [-hx, 0, hx]) { for (const z of [0.165, 0.062, -0.042, -0.146]) ball(0.011, brass, x, BENCH.SEAT + 0.001, z, g); for (const [y, z] of [[0.47, -0.19], [0.6, -0.21], [0.73, -0.235]]) ball(0.012, brass, x, y, z, g); }
  return g;
}
