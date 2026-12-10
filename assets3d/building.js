// The station building, assembled from the checked pieces. Front faces +z at z = 0; the hall runs back to z = -DEPTH.
import {THREE, mat, add, box, cyl, group} from './kit.js';
import * as H from './heritage.js';
import {nameBoard, panel} from './signs.js';
export const B = {DEPTH: 10, H1: 4, H2: 3.9, HALF: 18.5};
export function building() {
  const g = group(), wall = mat(H.C.lime, 0.92), trim = mat(H.C.brick, 0.8), pale = mat(H.C.lime2, 0.9), roof = mat('#a89478', 0.95);
  const top = B.H1 + B.H2, D = B.DEPTH;
  const front = (z, ry, withBoard) => { const f = group(0, 0, z, g); f.rotation.y = ry; const p = H.portal({W: 7, H: 8.4}); p.position.z = -0.2; f.add(p);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (3.5 + 1.5 + i * 3); const a = H.windowBay(); a.position.set(x, 0, -0.2); f.add(a); const b = H.windowBay({upper: true, H: B.H2}); b.position.set(x, B.H1, -0.2); f.add(b); }
    for (const s of [-1, 1]) { const pw = H.parapet(15); pw.position.set(s * 11, top, -0.1); f.add(pw); }
    const pc = H.parapet(7.4); pc.position.set(0, 8.4, 0.1); f.add(pc); return f; };
  const F = front(0, 0), R = front(-D, Math.PI);
  // clock tower piece and name board above the entrance
  const nb = nameBoard(); nb.position.set(0, 9.25, 0.55); nb.scale.setScalar(0.92); F.add(nb); box(5.6, 0.2, 0.7, pale, 0, 9.15, 0.3, F, 0.03);
  const cb = box(2.6, 2.3, 0.7, wall, 0, 12.1, -0.1, F, 0.05); box(3.0, 0.2, 0.9, trim, 0, 11.0, -0.1, F, 0.03); box(3.0, 0.2, 0.9, trim, 0, 13.3, -0.1, F, 0.03);
  for (const s of [-1, 1]) box(0.22, 2.3, 0.8, pale, s * 1.25, 12.1, -0.1, F, 0.03);
  const ck = H.clock(0.85); ck.position.set(0, 11.08, 0.4); F.add(ck); g.userData.clock = ck;
  const cd = H.dome(1.05, {ribs: 10, drum: 0.5}); cd.position.set(0, 13.35, -0.1); F.add(cd);
  box(7.4, 0.35, 0.9, wall, 0, 10.9, -0.2, F, 0.04); for (const s of [-1, 1]) box(0.5, 2.4, 0.6, wall, s * 3.1, 9.7, -0.2, F, 0.03);
  // side walls with two windows on each floor
  for (const s of [-1, 1]) { const sw = group(s * B.HALF, 0, -D / 2, g); sw.rotation.y = s * Math.PI / 2;
    for (const i of [-1, 0, 1]) { const x = i * 3; const a = H.windowBay(); a.position.set(x, 0, -0.2); sw.add(a); const b = H.windowBay({upper: true, H: B.H2}); b.position.set(x, B.H1, -0.2); sw.add(b); }
    for (const e of [-1, 1]) box(0.55, top, 0.45, pale, e * 4.7, top / 2, -0.2, sw, 0.02);
    const pw = H.parapet(D); pw.position.set(0, top, -0.1); sw.add(pw); }
  // roof, with the hall roof lifted under the great dome
  box(B.HALF * 2 - 0.4, 0.25, D - 0.4, roof, 0, top - 0.1, -D / 2, g, 0.02);
  box(8.4, 2.2, 8, wall, 0, top + 1.1, -D / 2, g, 0.06); box(9, 0.25, 8.6, trim, 0, top + 2.25, -D / 2, g, 0.05);
  for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { H.archTube(0.8, 0.8, 0.06, trim, g, i * 1.5, top + 0.5, -D / 2 + s * 4.03, 0.5); add(new THREE.ShapeGeometry(H.archShape(0.8, 0.8, 0.5)), mat(H.C.glass, 0.3, 0.3, {side: THREE.DoubleSide}), i * 1.5, top + 0.5, -D / 2 + s * 4.015, g, false); }
  const main = H.dome(3.5); main.position.set(0, top + 2.35, -D / 2); g.add(main);
  for (const sx of [-1, 1]) {
    for (const [x, z] of [[sx * 15.5, -2.2], [sx * 15.5, -D + 2.2]]) { box(4.2, 0.9, 4.2, wall, x, top + 0.45, z, g, 0.06); box(4.5, 0.18, 4.5, trim, x, top + 0.95, z, g, 0.04); const d = H.dome(1.8, {ribs: 12, drum: 1.1}); d.position.set(x, top + 1.0, z); g.add(d); }
    for (const [x, z, h] of [[sx * 3.75, 0.45, 12.5], [sx * 18.55, 0.1, 9.5], [sx * 18.55, -D - 0.1, 9.5], [sx * 3.75, -D - 0.45, 12.5]]) { const m = H.minaret(h); m.position.set(x, 0, z); g.add(m); }
    for (const x of [sx * 7, sx * 10.5]) { const c = H.chhatri(0.6); c.position.set(x, top + 0.2, -0.9); g.add(c); }
  }
  // entrance steps (very low, the hall floor is level with the forecourt)
  box(8.6, 0.05, 1.6, mat('#b8a890', 0.9), 0, 0.025, 1.1, g, 0.01);
  g.userData.update = (t) => ck.userData.update(t);
  return g;
}
