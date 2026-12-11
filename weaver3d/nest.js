// The woven nest: hundreds of grass strands on a flask-shaped surface with a long entrance tube.
// It hangs from y = 0 and grows downwards. build 0..1 weaves it, damage 0..1 tears it apart.
import {THREE, mat, add, group, canvasTex, rr} from './kit.js';
// profile: [u, y, radius]
const PROF = [[0, 0, 0.008], [0.1, -0.1, 0.014], [0.2, -0.18, 0.05], [0.3, -0.25, 0.115], [0.42, -0.34, 0.15], [0.52, -0.43, 0.142], [0.6, -0.5, 0.1], [0.68, -0.58, 0.066], [0.8, -0.7, 0.055], [0.92, -0.82, 0.058], [1, -0.9, 0.072]];
const prof = (u) => { let i = 0; while (i < PROF.length - 2 && u > PROF[i + 1][0]) i++; const a = PROF[i], b = PROF[i + 1], k = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
const surf = (u, ang, out = 0) => { const [y, r] = prof(u); return new THREE.Vector3(Math.cos(ang) * (r + out), y, Math.sin(ang) * (r + out)); };
const FRESH = ['#b8c85a', '#a4b84a', '#cfd272', '#94a83e', '#dccc78'], OLD = ['#b89a54', '#a8883e', '#d0b470', '#8e7434', '#c4a860'];
const weaveTex = (base, lines) => canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.lineCap = 'round'; for (let i = 0; i < 1400; i++) { c.strokeStyle = lines[i % lines.length]; c.lineWidth = 2 + rr(i, 1) * 4; const x = rr(i, 2) * w, y = rr(i, 3) * h, a = (i % 2 ? 0.45 : -0.45) + (rr(i, 4) - 0.5) * 0.5, l = 20 + rr(i, 5) * 55; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });

export function nest({fresh = false, seed = 1} = {}) {
  const pal = fresh ? FRESH : OLD, g = group(), sway = group(0, 0, 0, g);
  const mats = pal.map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.85, emissive: c, emissiveIntensity: 0.12}));
  // woven shell, rows ordered top to bottom so drawRange grows it
  const SEG = 48, ROW = 80, pos = [], uv = [], idx = [];
  for (let r = 0; r <= ROW; r++) { const u = r / ROW; for (let s = 0; s <= SEG; s++) { const a = s / SEG * 6.2832, bump = (rr(r * 13 + s, seed) - 0.5) * 0.008, p = surf(u, a, bump - 0.006); pos.push(p.x, p.y, p.z); uv.push(s / SEG * 2, u * 1.6); } }
  for (let r = 0; r < ROW; r++) for (let s = 0; s < SEG; s++) { const a = r * (SEG + 1) + s, b = a + SEG + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sg.setIndex(idx); sg.computeVertexNormals();
  const tex = weaveTex(fresh ? '#7c8a30' : '#7a602a', pal);
  const shell = add(sg, new THREE.MeshStandardMaterial({map: tex, roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.1}), 0, 0, 0, sway);
  const mouth = add(new THREE.CircleGeometry(0.055, 20), mat('#1c1008', 1), 0, -0.893, 0, sway); mouth.rotation.x = Math.PI / 2;
  const dark = add(new THREE.SphereGeometry(0.095, 16, 12), mat('#2a1c0c', 1), 0, -0.375, 0, sway);   // the hollow, seen through gaps
  // strands
  const strands = [];
  const strand = (pts, r, u, i) => {
    const mid = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => p.clone().sub(mid))), 12, r, 4);
    const m = add(geo, mats[Math.floor(rr(i, seed + 3) * mats.length)], mid.x, mid.y, mid.z, sway);
    strands.push({m, u, home: mid, i});
  };
  for (let i = 0; i < 420; i++) {
    const u0 = i < 26 ? rr(i, seed + 5) * 0.16 : Math.pow(rr(i, seed + 5), 0.9) * 0.97, a0 = rr(i, seed + 6) * 6.28, du = (0.03 + rr(i, seed + 7) * 0.1) * (i % 2 ? 1 : -0.5), da = (i % 2 ? 1 : -1) * (0.5 + rr(i, seed + 8) * 1.4) * (u0 < 0.2 ? 2 : 1);
    const pts = []; for (let k = 0; k <= 4; k++) { const q = k / 4; pts.push(surf(Math.max(0, Math.min(1, u0 + du * q)), a0 + da * q, 0.002 + rr(i * 7 + k, seed) * 0.007 + (k === 4 && i % 9 === 0 ? 0.05 : 0))); }
    strand(pts, 0.0032 + rr(i, seed + 9) * 0.003, Math.max(u0, u0 + du), i);
  }
  // loose whiskers of grass
  for (let i = 0; i < 80; i++) { const u = rr(i, seed + 11) * 0.95, a = rr(i, seed + 12) * 6.28, p = surf(u, a), q = surf(u, a + 0.5, 0.045 + rr(i, 3) * 0.05); q.y -= 0.02 + rr(i, 4) * 0.08; strand([p, p.clone().lerp(q, 0.5).add(new THREE.Vector3(0, 0.015, 0)), q], 0.0024, u, 500 + i); }
  // the perch loop of the half-built "helmet" stage, and the rim of the mouth
  const loop = add(new THREE.TorusGeometry(0.13, 0.0065, 6, 32, Math.PI), mats[3], 0, -0.37, 0, sway); loop.rotation.z = Math.PI;      // stirrup under the hood
  const rim = add(new THREE.TorusGeometry(0.072, 0.01, 6, 28), mats[2], 0, -0.9, 0, sway); rim.rotation.x = Math.PI / 2;
  const knot = add(new THREE.TorusKnotGeometry(0.018, 0.007, 40, 5, 2, 5), mats[0], 0, 0, 0, sway);
  let ground = -2.2;
  g.userData.set = (build, damage = 0, t = 0, shake = 0) => {
    const n = Math.floor(build * ROW); sg.setDrawRange(0, Math.max(0, n - (damage > 0 ? Math.floor(damage * ROW) : 0)) * SEG * 6);
    if (damage > 0.35) sg.setDrawRange(0, Math.floor(ROW * 0.22) * SEG * 6);
    dark.visible = build > 0.55 && damage < 0.3; mouth.visible = rim.visible = build > 0.98 && damage < 0.05;
    loop.visible = build > 0.38 && build < 0.62 && damage < 0.2; { const [ly, lr] = prof(Math.min(build, 0.55)); loop.position.y = ly + 0.045; loop.scale.setScalar(lr / 0.15); } knot.visible = build > 0 && !g.userData.noStub;
    shell.visible = build > 0.02 && !(g.userData.noStub && damage > 0.35);
    for (const s of strands) {
      let vis = s.u <= build + 0.015 && !(g.userData.noStub && s.u < 0.2);
      // each strand has its own moment to come loose; the top ones mostly hold
      const own = rr(s.i, seed + 20) * 0.55 + (1 - s.u) * 0.25, d = Math.max(0, Math.min(1, (damage - own * 0.8) / 0.3));
      s.m.visible = vis;
      if (!vis) continue;
      if (d === 0 || s.u < 0.14) { s.m.position.copy(s.home); s.m.rotation.set(0, 0, s.u < 0.14 ? Math.sin(t * 5 + s.i) * damage * 0.12 : 0); continue; }
      const dangle = rr(s.i, seed + 21) < 0.16, k = d * d;
      if (dangle) { s.m.position.set(s.home.x * 0.5, s.home.y - 0.06 * d, s.home.z * 0.5); s.m.rotation.set(d * 1.4 * (rr(s.i, 1) - 0.5), 0, d * (1.45 + Math.sin(t * 6 + s.i) * 0.15)); }
      else { const spread = 0.25 + rr(s.i, 22) * 1.0; s.m.position.set(s.home.x + (rr(s.i, 23) - 0.3) * spread * d, s.home.y + (ground + rr(s.i, 24) * 0.04 - s.home.y) * k, s.home.z + (rr(s.i, 25) - 0.5) * spread * d); s.m.rotation.set(d * (rr(s.i, 26) - 0.5) * 6 * (1 - k) + k * 0.1, d * rr(s.i, 27) * 6, d * (rr(s.i, 28) - 0.5) * 5 * (1 - k)); }
    }
    sway.rotation.set(Math.sin(t * 1.7 + seed) * 0.03 + Math.sin(t * 7.3) * shake * 0.22, 0, Math.sin(t * 1.3 + seed * 2) * 0.035 + Math.sin(t * 9.1 + 1) * shake * 0.3);
  };
  g.userData.ground = (y) => { ground = y; };
  g.userData.sway = sway;
  g.userData.set(1);
  return g;
}
