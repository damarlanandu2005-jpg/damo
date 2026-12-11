// Our own passenger coach and electric engine. Local x along the train, rails at y = RAIL (platform top = 0).
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel} from './signs.js';
import {strut, RAIL_TOP, GAUGE} from './trackside.js';
import {CAST, person, seat} from './cast.js';
export const FLOOR = 0.3, WHEEL = 0.36;
export function bogie(p, x, wheels) {
  const g = group(x, 0, 0, p), dk = mat('#2a2a30', 0.55, 0.55), tyre = mat('#9aa0a8', 0.3, 0.9), y = RAIL_TOP + WHEEL;
  for (const dx of [-0.72, 0.72]) for (const s of [-1, 1]) { const w = group(dx, y, s * GAUGE / 2, g); const c = (r, h, m, z) => { const o = cyl(r, r, h, m, 0, 0, z, w, 28); o.rotation.x = Math.PI / 2; return o; };
    c(WHEEL, 0.09, tyre, 0); c(WHEEL + 0.05, 0.025, tyre, -s * 0.055); c(WHEEL * 0.72, 0.1, dk, s * 0.005); c(0.07, 0.16, tyre, s * 0.02);
    for (let i = 0; i < 6; i++) ball(0.03, tyre, Math.cos(i * 1.047) * 0.17, Math.sin(i * 1.047) * 0.17, s * 0.06, w); wheels.push(w); }
  for (const dx of [-0.72, 0.72]) strut([dx, y, -GAUGE / 2], [dx, y, GAUGE / 2], 0.05, dk, g);
  for (const s of [-1, 1]) { const z = s * (GAUGE / 2 + 0.14); box(2.2, 0.12, 0.09, dk, 0, y + 0.12, z, g, 0.03); for (const dx of [-0.72, 0.72]) box(0.22, 0.2, 0.1, dk, dx, y + 0.02, z, g, 0.04);
    for (const dx of [-0.28, 0.28]) { for (let k = 0; k < 4; k++) { const t = add(new THREE.TorusGeometry(0.09, 0.022, 6, 16), mat('#d8a22a', 0.4, 0.7), dx, y - 0.06 + k * 0.055, z + s * 0.02, g); t.rotation.x = Math.PI / 2; } } box(0.8, 0.07, 0.1, dk, 0, y - 0.1, z, g, 0.02); }
  box(0.5, 0.14, 1.7, dk, 0, y + 0.18, 0, g, 0.03); cyl(0.2, 0.2, 0.12, dk, 0, y + 0.29, 0, g, 16);
  return g;
}
const holeWall = (len, h, holes, m, p, y, z) => { const s = new THREE.Shape(); s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, h); s.lineTo(-len / 2, h); s.closePath();
  for (const o of holes) { const q = new THREE.Path(), r = 0.1, x0 = o.x - o.w / 2, y0 = o.y, w = o.w, hh = o.h; q.moveTo(x0 + r, y0); q.lineTo(x0 + w - r, y0); q.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); q.lineTo(x0 + w, y0 + hh - r); q.quadraticCurveTo(x0 + w, y0 + hh, x0 + w - r, y0 + hh); q.lineTo(x0 + r, y0 + hh); q.quadraticCurveTo(x0, y0 + hh, x0, y0 + hh - r); q.lineTo(x0, y0 + r); q.quadraticCurveTo(x0, y0, x0 + r, y0); s.holes.push(q); }
  return add(new THREE.ExtrudeGeometry(s, {depth: 0.08, bevelEnabled: false}), m, 0, y, z - 0.04, p); };
const roofGeo = (len, w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.bezierCurveTo(-w / 2, h * 1.1, -w * 0.28, h * 1.3, 0, h * 1.3); s.bezierCurveTo(w * 0.28, h * 1.3, w / 2, h * 1.1, w / 2, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: len, bevelEnabled: false, curveSegments: 20}); g.rotateY(Math.PI / 2); g.translate(-len / 2, 0, 0); return g; };
export function coach({len = 18, name = 'GODAVARI EXPRESS · గోదావరి ఎక్స్‌ప్రెస్', num = 'S4', people = true, seed = 1} = {}) {
  const g = group(), wheels = []; g.userData.floorY = RAIL_TOP;
  const blue = mat('#1f5a9c', 0.45, 0.25), cream = mat('#f2e6c4', 0.55, 0.1), roofM = mat('#9aa0a8', 0.5, 0.45), dk = mat('#23242a', 0.7, 0.3), inM = mat('#cfd8d0', 0.9), seatM = mat('#2f6aa8', 0.7), steel = mat('#c2c8d0', 0.3, 0.85);
  const W = 3.0, H = 2.65, n = Math.floor((len - 4.4) / 1.35);
  const wins = []; for (let i = 0; i < n; i++) wins.push({x: -((n - 1) * 1.35) / 2 + i * 1.35, y: 0.78, w: 1.0, h: 0.9});
  const doors = [-len / 2 + 1.1, len / 2 - 1.1].map((x) => ({x, y: 0.02, w: 0.92, h: 2.1}));
  for (const s of [-1, 1]) { const z = s * (W / 2 - 0.04); holeWall(len, H, [...wins, ...doors], blue, g, FLOOR, z);
    // cream window band with the same openings, thin lines above and below
    holeWall(n * 1.35 + 0.2, 1.14, wins.map((w) => ({...w, y: 0.145, w: w.w - 0.05, h: w.h - 0.05})), cream, g, FLOOR + 0.66, z + s * 0.065);
    for (const y of [0.3, 2.28]) box(len - 3.2, 0.06, 0.03, cream, 0, FLOOR + y, z + s * 0.045, g, 0.01);
    for (const w of wins) { for (let k = 1; k <= 3; k++) strut([w.x - w.w / 2, FLOOR + w.y + k * 0.2, z + s * 0.13], [w.x + w.w / 2, FLOOR + w.y + k * 0.2, z + s * 0.13], 0.016, steel, g);
      box(w.w + 0.1, 0.05, 0.14, steel, w.x, FLOOR + w.y - 0.02, z + s * 0.08, g, 0.015); }
    for (const d of doors) { for (const e of [-1, 1]) strut([d.x + e * 0.56, FLOOR + 0.5, z + s * 0.13], [d.x + e * 0.56, FLOOR + 1.7, z + s * 0.13], 0.022, mat('#efc02c', 0.4, 0.5), g); for (const e of [-1, 1]) for (const y of [0.55, 1.65]) strut([d.x + e * 0.56, FLOOR + y, z], [d.x + e * 0.56, FLOOR + y, z + s * 0.13], 0.016, steel, g);
      const leaf = group(d.x - 0.46, FLOOR, z - s * 0.04, g); leaf.rotation.y = s * 1.35; box(0.86, 2.06, 0.05, blue, 0.43, 1.05, 0, leaf, 0.02); box(0.4, 0.5, 0.06, mat('#31506a', 0.2, 0.4), 0.43, 1.5, 0, leaf, 0.02);
      box(0.9, 0.05, 0.28, steel, d.x, FLOOR - 0.2, z + s * 0.12, g, 0.01); strut([d.x - 0.42, FLOOR - 0.2, z + s * 0.12], [d.x - 0.42, FLOOR, z], 0.02, steel, g); strut([d.x + 0.42, FLOOR - 0.2, z + s * 0.12], [d.x + 0.42, FLOOR, z], 0.02, steel, g); }
    panel(5.2, 0.34, [name], {bg: '#f2e6c4', fg: '#1f3a6a', edge: null, frame: '#f2e6c4'}, g, 0, FLOOR + 2.0, z + s * 0.08).rotation.y = s > 0 ? 0 : Math.PI;
    panel(0.55, 0.38, [num], {bg: '#ffffff', fg: '#17101a'}, g, -len / 2 + 2.15, FLOOR + 1.45, z + s * 0.1).rotation.y = s > 0 ? 0 : Math.PI;
    box(len, 0.1, 0.07, dk, 0, FLOOR + 0.05 - 0.07, z, g, 0.02); }
  // ends with a gangway, floor, ceiling, roof with vents
  for (const s of [-1, 1]) { box(0.09, H, W - 0.1, blue, s * (len / 2 - 0.045), FLOOR + H / 2, 0, g, 0.02); box(0.3, 2.2, 1.2, dk, s * (len / 2 + 0.12), FLOOR + 1.15, 0, g, 0.06); for (const z of [-0.9, 0.9]) { const b = cyl(0.14, 0.14, 0.1, steel, s * (len / 2 + 0.25), 0.18, z, g, 16); b.rotation.z = Math.PI / 2; strut([s * len / 2, 0.18, z], [s * (len / 2 + 0.22), 0.18, z], 0.06, dk, g); } box(0.4, 0.12, 0.18, dk, s * (len / 2 + 0.18), 0.08, 0, g, 0.02); box(0.22, 0.3, 1.9, dk, s * (len / 2 - 0.1), 0.14, 0, g, 0.02); }
  box(len, 0.12, W - 0.06, dk, 0, FLOOR - 0.06, 0, g, 0.02); box(len - 0.2, 0.01, W - 0.2, mat('#8a8478', 0.9), 0, FLOOR + 0.006, 0, g, 0.004);
  add(roofGeo(len, W + 0.04, 0.34), roofM, 0, FLOOR + H, 0, g);
  for (let x = -len / 2 + 1.5; x < len / 2 - 1; x += 2.2) box(0.7, 0.1, 0.8, roofM, x, FLOOR + H + 0.46, 0, g, 0.05);
  // underframe boxes: tanks and batteries
  box(len - 1, 0.14, 1.9, dk, 0, FLOOR - 0.18, 0, g, 0.04); for (const [x, w] of [[-2.2, 2.0], [0.6, 1.3], [2.6, 1.5]]) { box(w, 0.38, 2.2, mat('#34363e', 0.7, 0.35), x, FLOOR - 0.43, 0, g, 0.08); }
  // seats, luggage racks, lights and passengers
  const inside = group(0, FLOOR, 0, g);
  for (let i = 0; i <= n; i++) { const x = -((n - 1) * 1.35) / 2 + (i - 0.5) * 1.35; for (const z of [-0.78, 0.78]) { box(0.09, 1.85, 1.15, inM, x, 0.93, z, inside, 0.02); for (const e of [-1, 1]) { if ((i === 0 && e < 0) || (i === n && e > 0)) continue; box(0.42, 0.09, 1.1, seatM, x + e * 0.26, 0.28, z, inside, 0.03); box(0.07, 0.62, 1.1, seatM, x + e * 0.085, 0.66, z, inside, 0.03); box(0.38, 0.24, 0.9, dk, x + e * 0.24, 0.12, z, inside, 0.02); box(0.34, 0.04, 1.1, steel, x + e * 0.22, 1.78, z, inside, 0.01); } } }
  for (let x = -len / 2 + 2.4; x < len / 2 - 2; x += 2.7) box(0.9, 0.04, 0.14, new THREE.MeshBasicMaterial({color: '#fff6dc', toneMapped: false}), x, H - 0.04, 0, inside, 0.01);
  if (people) { let k = seed; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { if (rr(i, s + seed * 3) < 0.3) continue; const w = wins[i], side = rr(i, s + 9) < 0.5 ? -1 : 1; const p = person(CAST[(k++ * 5) % CAST.length], seat(0.34, rr(i, 4) < 0.3 ? 'laugh' : 'calm', i), {facing: side < 0 ? Math.PI / 2 : -Math.PI / 2, push: false, ppu: 170, shadow: false}); p.position.set(w.x + side * 0.3, 0.02, s * 0.86); p.userData.mounted = true; inside.add(p); } }
  bogie(g, -len / 2 + 2.7, wheels); bogie(g, len / 2 - 2.7, wheels);
  g.userData.roll = (dist) => wheels.forEach((w) => { w.rotation.z = -dist / WHEEL; });
  g.userData.update = (t) => { if (g.userData.demo) g.userData.roll(t * 2); };
  return g;
}
export function engine({len = 13} = {}) {
  const g = group(), wheels = []; g.userData.floorY = RAIL_TOP;
  const red = mat('#a82c2c', 0.4, 0.3), cream = mat('#f2e6c4', 0.5, 0.15), dk = mat('#23242a', 0.65, 0.35), roofM = mat('#8a9098', 0.5, 0.5), steel = mat('#c2c8d0', 0.3, 0.85), glass = mat('#243a52', 0.12, 0.6), ins = mat('#8a3a2a', 0.35, 0.2);
  const W = 3.0, H = 2.7;
  const prof = new THREE.Shape(); const hl = len / 2; prof.moveTo(-hl, 0); prof.lineTo(hl, 0); prof.lineTo(hl, 1.35); prof.quadraticCurveTo(hl - 0.1, 1.75, hl - 0.65, H); prof.lineTo(-hl + 0.65, H); prof.quadraticCurveTo(-hl + 0.1, 1.75, -hl, 1.35); prof.closePath();
  const body = new THREE.ExtrudeGeometry(prof, {depth: W - 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 3}); add(body, red, 0, FLOOR, -(W - 0.2) / 2, g);
  add(roofGeo(len - 1.5, W - 0.1, 0.24), roofM, 0, FLOOR + H + 0.02, 0, g);
  for (const s of [-1, 1]) { const z = s * (W / 2 + 0.012);
    box(len - 0.1, 0.42, 0.03, cream, 0, FLOOR + 0.85, z, g, 0.008); box(len - 0.1, 0.07, 0.035, cream, 0, FLOOR + 1.22, z, g, 0.008);
    for (let i = -3; i <= 3; i++) { box(0.9, 0.55, 0.03, dk, i * 1.25, FLOOR + 1.9, z, g, 0.05); for (let k = 0; k < 5; k++) box(0.84, 0.03, 0.04, roofM, i * 1.25, FLOOR + 1.7 + k * 0.1, z + s * 0.008, g, 0.006); }
    for (const e of [-1, 1]) { box(0.6, 1.55, 0.03, mat('#8a2222', 0.45, 0.3), e * (hl - 1.25), FLOOR + 0.9, z + s * 0.012, g, 0.04); box(0.42, 0.45, 0.04, glass, e * (hl - 1.25), FLOOR + 1.33, z + s * 0.03, g, 0.05); for (const d of [-0.38, 0.38]) { strut([e * (hl - 1.25) + d, FLOOR + 0.2, z + s * 0.08], [e * (hl - 1.25) + d, FLOOR + 1.35, z + s * 0.08], 0.02, steel, g); for (const yy of [0.22, 1.33]) strut([e * (hl - 1.25) + d, FLOOR + yy, z - s * 0.02], [e * (hl - 1.25) + d, FLOOR + yy, z + s * 0.08], 0.016, steel, g); } box(0.75, 0.05, 0.25, dk, e * (hl - 1.25), FLOOR - 0.2, s * (W / 2), g, 0.01); strut([e * (hl - 1.25), FLOOR - 0.2, s * W / 2], [e * (hl - 1.25), FLOOR + 0.05, s * (W / 2 - 0.15)], 0.025, dk, g); }
    panel(2.2, 0.42, ['WAP · విద్యుత్ 30251'], {bg: '#a82c2c', fg: '#f2e6c4', edge: '#f2e6c4', frame: '#a82c2c'}, g, 0, FLOOR + 0.85, z + s * 0.04).rotation.y = s > 0 ? 0 : Math.PI; }
  const lamps = [];
  for (const e of [-1, 1]) { const x = e * (hl + 0.09);
    for (const z of [-0.62, 0.62]) { const w = box(0.06, 0.6, 0.95, glass, e * (hl - 0.22), FLOOR + 2.1, z, g, 0.03); w.rotation.z = e * 0.55; strut([e * (hl - 0.02), FLOOR + 1.85, z], [e * (hl - 0.25), FLOOR + 2.15, z - 0.3], 0.012, dk, g); }
    const hm = new THREE.MeshStandardMaterial({color: '#fff8e0', emissive: '#fff2c0', emissiveIntensity: 0.9}); const hd = cyl(0.17, 0.17, 0.08, hm, x, FLOOR + 1.3, 0, g, 24); hd.rotation.z = Math.PI / 2; const ring = add(new THREE.TorusGeometry(0.18, 0.03, 8, 24), steel, x + e * 0.045, FLOOR + 1.3, 0, g); ring.rotation.y = Math.PI / 2;
    for (const z of [-0.95, 0.95]) { const tl = cyl(0.09, 0.09, 0.07, new THREE.MeshStandardMaterial({color: '#c02020', emissive: '#c02020', emissiveIntensity: 0.4}), x, FLOOR + 0.5, z, g, 16); tl.rotation.z = Math.PI / 2; }
    box(0.04, 0.4, W - 0.3, cream, e * (hl + 0.085), FLOOR + 0.85, 0, g, 0.008);
    box(0.28, 0.28, W - 0.1, dk, e * (hl + 0.05), 0.12, 0, g, 0.04); for (const z of [-0.9, 0.9]) { const b = cyl(0.15, 0.15, 0.1, steel, e * (hl + 0.42), 0.14, z, g, 16); b.rotation.z = Math.PI / 2; strut([e * hl, 0.14, z], [e * (hl + 0.4), 0.14, z], 0.065, dk, g); }
    box(0.4, 0.16, 0.2, dk, e * (hl + 0.3), 0.05, 0, g, 0.02);
    for (let z = -1.1; z <= 1.1; z += 0.28) strut([e * (hl + 0.05), 0.0, z], [e * (hl + 0.35), -0.3, z * 1.05], 0.025, mat('#efc02c', 0.5, 0.4), g); strut([e * (hl + 0.35), -0.3, -1.16], [e * (hl + 0.35), -0.3, 1.16], 0.035, dk, g);
    // pantograph: raised diamond reaching the contact wire
    const px = e * (hl - 2.6), y0 = FLOOR + H + 0.34; box(1.2, 0.08, 1.2, dk, px, y0, 0, g, 0.02); for (const [dx, dz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) cyl(0.07, 0.09, 0.14, ins, px + dx, y0 + 0.08, dz, g, 10);
    if (e > 0) { for (const z of [-0.35, 0.35]) { strut([px - 0.4, y0 + 0.14, z], [px + 0.45, y0 + 0.85, z * 0.5], 0.03, dk, g); strut([px + 0.45, y0 + 0.85, z * 0.5], [px - 0.1, 4.97, z * 0.4], 0.022, dk, g); } box(0.07, 0.04, 1.5, steel, px - 0.1, 4.98, 0, g, 0.01); }
    else { for (const z of [-0.35, 0.35]) strut([px - 0.5, y0 + 0.16, z], [px + 0.5, y0 + 0.24, z], 0.03, dk, g); box(0.07, 0.04, 1.4, steel, px + 0.5, y0 + 0.28, 0, g, 0.01); } }
  for (let x = -2; x <= 2; x += 1) { box(0.6, 0.22, 1.1, dk, x, FLOOR + H + 0.42, 0, g, 0.06); }
  box(len - 0.6, 0.2, W - 0.2, dk, 0, FLOOR - 0.08, 0, g, 0.03); box(3.4, 0.55, 2.2, mat('#34363e', 0.7, 0.35), 0, FLOOR - 0.45, 0, g, 0.18);
  bogie(g, -hl + 2.5, wheels); bogie(g, hl - 2.5, wheels);
  g.userData.roll = (dist) => wheels.forEach((w) => { w.rotation.z = -dist / WHEEL; });
  g.userData.update = (t) => { if (g.userData.demo) g.userData.roll(t * 2); };
  return g;
}
