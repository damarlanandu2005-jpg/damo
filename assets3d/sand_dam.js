// Sand-dam assets (1 unit = 1 m, flow runs along +x, the viewer looks along -z):
//   riverbed()   dry Rayalaseema riverbed with ripples, banks, boulders, scrub, a dead tree and a dig pit whose floor and water can be animated
//   damSection() cut-away of a subsurface sand dam: bedrock, sand, stone wall, water behind the wall, rain drops percolating
//   rainCloud(), flood(), hills()
import {THREE, rr, mat, add, box, cyl, ball, group, canvasTex} from './kit.js';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const PIT = {x: 0, z: 0.2, R: 1.0, D: 1.25};     // dig pit: radius and depth (4 feet)
export function bedHeight(x, z) {
  const az = Math.abs(z + Math.sin(x * 0.13) * 1.4);
  const bank = smooth(7, 13, az) * 0.9 + Math.max(0, az - 13) * 0.1 + smooth(20, 45, az) * 4;
  const chan = 1 - smooth(6, 9, az);
  const rip = chan * (0.035 * Math.sin(x * 2.3 + z * 0.8 + Math.sin(z * 1.7) * 1.5) + 0.02 * Math.sin(z * 3.1 + x * 0.45)) + 0.1 * Math.sin(x * 0.27) * chan;
  const bump = (rr(Math.floor(x * 2), Math.floor(z * 2)) - 0.5) * 0.08 * smooth(7, 12, az);
  const r = Math.hypot(x - PIT.x, z - PIT.z), pit = (r < PIT.R ? -PIT.D * (1 - (r / PIT.R) ** 2) : 0) + 0.16 * Math.exp(-(((r - PIT.R * 1.12) / 0.32) ** 2));
  return bank + rip + bump + pit;
}
const sandTex = (a, b, rep) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = rr(i, 3) > 0.5 ? b : '#fff3cf'; c.globalAlpha = 0.13 + rr(i, 4) * 0.2; const s = 0.7 + rr(i, 5) * 1.6; c.fillRect(rr(i, 1) * w, rr(i, 2) * h, s, s); } c.globalAlpha = 1; }, rep);
const rockTex = (a, b, rep) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = rr(i, 6) > 0.5 ? b : '#c9bfae'; c.globalAlpha = 0.12 + rr(i, 7) * 0.2; c.beginPath(); c.ellipse(rr(i, 1) * w, rr(i, 2) * h, 8 + rr(i, 3) * 26, 4 + rr(i, 4) * 14, rr(i, 5) * 3, 0, 7); c.fill(); } c.strokeStyle = '#2a241c'; c.globalAlpha = 0.5; c.lineWidth = 1.4; for (let i = 0; i < 26; i++) { c.beginPath(); let x = rr(i, 8) * w, y = rr(i, 9) * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rr(i, 10 + k) - 0.5) * 50; y += (rr(i, 20 + k) - 0.3) * 30; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; }, rep);
const boulderGeo = (seed, flat = 0.75) => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (rr(Math.round(x * 5 + 9), Math.round(y * 5 + 4) + Math.round(z * 5) * 7 + seed) - 0.5) * 0.42; p.setXYZ(i, x * n, Math.max(y * n * flat, -0.55), z * n); } g.computeVertexNormals(); return g; };

export function boulder(parent, x, z, s, seed = 1, col = '#8a7a66') { const y = bedHeight(x, z); const o = add(boulderGeo(seed), mat(col, 0.95, 0, {flatShading: true}), x, y + s * 0.3, z, parent); o.scale.set(s, s * 0.8, s * (0.8 + rr(seed, 2) * 0.4)); o.rotation.y = rr(seed, 3) * 6; return o; }
export function scrub(parent, x, z, s, seed = 1) { const g = group(x, bedHeight(x, z), z, parent); const cols = ['#6f7a3a', '#8a8a45', '#5c6a32']; for (let i = 0; i < 6; i++) { const c = cyl(0.01, 0.05 * s, 0.9 * s, mat(cols[i % 3], 0.9), (rr(i, seed) - 0.5) * 0.5 * s, 0.4 * s, (rr(i, seed + 1) - 0.5) * 0.5 * s, g, 5); c.rotation.set((rr(i, seed + 2) - 0.5) * 0.9, 0, (rr(i, seed + 3) - 0.5) * 0.9); } for (let i = 0; i < 4; i++) ball(0.28 * s, mat(cols[i % 3], 0.95), (rr(i, seed + 4) - 0.5) * 0.7 * s, (0.7 + rr(i, seed + 5) * 0.4) * s, (rr(i, seed + 6) - 0.5) * 0.7 * s, g).scale.y = 0.6; return g; }
export function deadTree(parent, x, z, s = 1) {
  const g = group(x, bedHeight(x, z), z, parent), wood = mat('#6b5a48', 0.95); cyl(0.12 * s, 0.22 * s, 3.2 * s, wood, 0, 1.6 * s, 0, g, 8).rotation.z = 0.05;
  for (const [a, b, l, r] of [[0.9, 2.3, 1.7, 0.07], [-1.0, 2.7, 1.5, 0.06], [0.5, 3.0, 1.2, 0.05], [-0.4, 3.1, 1.0, 0.045]]) { const br = cyl(r * 0.5 * s, r * s, l * s, wood, Math.sin(a) * l * s * 0.5, b * s + Math.cos(a) * l * s * 0.35, 0, g, 6); br.rotation.z = -a; for (const k of [-1, 1]) { const tw = cyl(0.01, r * 0.5 * s, 0.8 * s, wood, Math.sin(a) * l * s * 0.9 + k * 0.2 * s, b * s + Math.cos(a) * l * s * 0.7 + 0.3 * s, 0, g, 5); tw.rotation.z = -a + k * 0.7; } }
  return g;
}
export function hills(parent, seed = 4) {   // far rocky Rayalaseema ridges: lumpy mounds topped with boulder stacks
  const g = group(0, 0, 0, parent), rock = rockTex('#a08c72', '#7a6a58', [3, 3]), m = mat('#b09a7e', 0.97, 0, {map: rock, flatShading: true});
  for (let i = 0; i < 14; i++) { const a = -1.55 + i * 0.24 + rr(i, seed) * 0.1, d = 95 + rr(i, seed + 1) * 25, s = 9 + rr(i, seed + 2) * 9; const geo = boulderGeo(i + seed, 0.55); const h = add(geo, m, Math.sin(a) * d, s * 0.1, -Math.cos(a) * d * 0.5 - 40, g); h.scale.set(s * 1.8, s * 0.9, s); h.rotation.y = rr(i, seed + 3) * 3;
    for (let k = 0; k < 4; k++) { const b = add(boulderGeo(i * 7 + k, 0.8), m, h.position.x + (rr(k, i) - 0.5) * s * 1.6, h.position.y + s * 0.62 + k * 0.4, h.position.z + (rr(k, i + 5) - 0.5) * s * 0.5, g); b.scale.setScalar(s * (0.22 + rr(k, i + 2) * 0.2)); } }
  return g;
}
export function riverbed(parent, {seed = 1} = {}) {
  const g = group(0, 0, 0, parent), geo = new THREE.PlaneGeometry(90, 70, 180, 140); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), A = new THREE.Color('#e3c58b'), B = new THREE.Color('#bf9a62'), E = new THREE.Color('#b08460'), W = new THREE.Color('#9a7a50');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = bedHeight(x, z); p.setY(i, y); const az = Math.abs(z + Math.sin(x * 0.13) * 1.4), r = Math.hypot(x - PIT.x, z - PIT.z);
    c.copy(A).lerp(B, smooth(4, 8, az) * 0.5 + rr(i, seed) * 0.12).lerp(E, smooth(9, 18, az) * 0.8); if (r < PIT.R + 0.25) c.lerp(W, 0.55 * smooth(PIT.R + 0.25, PIT.R * 0.6, r)); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, map: sandTex('#ffffff', '#c8b080', [60, 46])})); ground.receiveShadow = true; g.add(ground);
  for (let i = 0; i < 46; i++) { const side = rr(i, 41) > 0.5 ? 1 : -1; const z = side * (12 + rr(i, 42) * 22), x = (rr(i, 44) - 0.5) * 80; if (Math.hypot(x - PIT.x, z - PIT.z) > 3.4) boulder(g, x, z, 0.4 + rr(i, 45) * 1.6, i + seed); }
  for (let i = 0; i < 34; i++) { const z = (rr(i, 50) > 0.5 ? 1 : -1) * (9 + rr(i, 51) * 22), x = (rr(i, 52) - 0.5) * 70; scrub(g, x, z, 0.8 + rr(i, 53) * 0.8, i); }
  deadTree(g, -15, -12.5, 1.15); deadTree(g, 17, -9.5, 0.9);
  // dig pit: a sand floor and a water disc that sit inside the funnel, sized to the funnel at their height
  const fun = (q) => PIT.R * Math.sqrt(Math.max(0.0001, 1 - q / PIT.D)) + 0.015;
  const floor = add(new THREE.CircleGeometry(1, 32), mat('#c9a56c', 1), PIT.x, 0, PIT.z, g, false); floor.rotation.x = -Math.PI / 2;
  const water = add(new THREE.CircleGeometry(1, 32), new THREE.MeshStandardMaterial({color: '#7ec9ee', roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.88, emissive: '#2a6a96', emissiveIntensity: 0.35}), PIT.x, 0, PIT.z, g, false); water.rotation.x = -Math.PI / 2;
  const ring = add(new THREE.RingGeometry(0.85, 1, 32), new THREE.MeshBasicMaterial({color: '#e8f8ff', transparent: true, opacity: 0.55, depthWrite: false}), PIT.x, 0, PIT.z, g, false); ring.rotation.x = -Math.PI / 2;
  const heap = add(new THREE.SphereGeometry(1, 20, 12), mat('#d9b878', 1, 0, {map: sandTex('#ffffff', '#b8985a', [3, 3])}), PIT.x - 1.9, bedHeight(PIT.x - 1.9, PIT.z + 1.0), PIT.z + 1.0, g); heap.scale.set(0.01, 0.01, 0.01);
  PIT.base = bedHeight(PIT.x + PIT.R * 1.3, PIT.z);   // ground level just outside the rim
  const api = {g, ground, heap, floor, setDig(u) { const h = clamp(u), q = PIT.D * h; floor.visible = h > 0.03; floor.position.y = PIT.base - q; floor.scale.setScalar(fun(q)); heap.scale.set(0.01 + 0.95 * h, 0.01 + 0.45 * h, 0.01 + 0.8 * h); heap.visible = h > 0.02; },
    setWater(u, t = 0) { const w = clamp(u); water.visible = ring.visible = w > 0.001; const depth = PIT.D - w * 0.62; water.position.y = PIT.base - depth; water.scale.setScalar(fun(depth)); ring.position.y = water.position.y + 0.01; ring.scale.setScalar(fun(depth) * (1 + 0.03 * Math.sin(t * 5))); ring.material.opacity = 0.35 + 0.2 * Math.sin(t * 7); floor.visible = floor.visible && w < 0.02; }};
  api.setDig(0); api.setWater(0); return api;
}
// ---- cut-away of a subsurface sand dam. Front face at z = +Z. Surface y = 0, bedrock top y = -2.2, wall at x = 3.
export const SEC = {Z: 1.6, rock: -2.2, wallX: 1.5, full: -1.1, HW: 4.6};
export function damSection(parent) {
  const {Z, rock, wallX, full, HW} = SEC, g = group(0, 0, 0, parent), pin = (geo) => { geo.translate(0, 0.5, 0); return geo; };
  const rockT = rockTex('#8f8878', '#5a5448', [4, 1]), sandT = sandTex('#e6c98e', '#b8985a', [5, 2.2]), wallT = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#4a4036'; c.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) { let x = r % 2 ? -20 : 0; while (x < w) { const bw = 70 + rr(r * 9 + x, 1) * 50; c.fillStyle = ['#9c9488', '#8a8276', '#a89e90', '#7c7468'][Math.floor(rr(r * 9 + x, 2) * 4)]; c.beginPath(); c.roundRect(x + 3, r * 43 + 3, bw - 6, 37, 5); c.fill(); x += bw; } } }, [1, 1]);
  add(new THREE.BoxGeometry(2 * HW + 40, 1.4, Z * 2), mat('#8f8878', 1, 0, {map: rockT}), 0, rock - 0.72, 0, g);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(20, 2.24, Z * 2), mat('#b89860', 1, 0, {map: sandTex('#c4a46c', '#8a6a3a', [10, 2.2])}), sx * (HW + 10), rock + 1.1, 0, g);
  const sand = add(pin(new THREE.BoxGeometry(2 * HW, 2.2, Z * 2)), mat('#e6c98e', 1, 0, {map: sandT}), 0, rock, 0, g);
  const wall = add(pin(new THREE.BoxGeometry(0.55, 2.2 + 0.0, Z * 2 + 0.08)), mat('#aaa090', 1, 0, {map: wallT}), wallX, rock, 0, g);
  const waterM = new THREE.MeshStandardMaterial({color: '#2a8cf0', roughness: 0.1, transparent: true, opacity: 0.58, emissive: '#1458b8', emissiveIntensity: 0.6, depthWrite: false});
  const water = add(pin(new THREE.PlaneGeometry(1, 1)), waterM, (-HW + wallX - 0.28) / 2, rock, Z + 0.03, g, false); water.scale.set(HW + wallX - 0.28, 0.01, 1);
  const top = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({color: '#bfe8ff', transparent: true, opacity: 0.75, depthWrite: false}), (-HW + wallX - 0.28) / 2, rock, Z + 0.035, g, false); top.scale.set(HW + wallX - 0.28, 0.03, 1);
  const wet = add(pin(new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({color: '#6a4a24', transparent: true, opacity: 0.0, depthWrite: false}), (-HW + wallX - 0.28) / 2, rock, Z + 0.02, g, false); wet.scale.set(HW + wallX - 0.28, 0.01, 1);
  const floodT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#9a7650'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = i % 3 ? '#b08a60' : '#e8d8b8'; c.globalAlpha = 0.5; c.fillRect(rr(i, 1) * w, rr(i, 2) * h, 20 + rr(i, 3) * 60, 2 + rr(i, 4) * 4); } c.globalAlpha = 1; }, [4, 1]);
  const flood = add(pin(new THREE.BoxGeometry(2 * HW, 1, Z * 2 + 0.02)), new THREE.MeshStandardMaterial({color: '#ffffff', map: floodT, roughness: 0.3, transparent: true, opacity: 0.9}), 0, 0, 0, g, false); flood.scale.y = 0.001; flood.visible = false;
  const N = 90, dropM = new THREE.MeshBasicMaterial({color: '#6cc4ff', transparent: true, opacity: 0.95, depthWrite: false}), drops = new THREE.InstancedMesh(new THREE.CircleGeometry(0.045, 8), dropM, N); drops.frustumCulled = false; g.add(drops);
  const D = new THREE.Object3D(), api = {g, sand, wall, water, flood, drops,
    set({sandH = 1, wallH = 1, waterH = 0, rain = 0, floodH = 0, t = 0}) {
      sand.scale.y = Math.max(0.0001, sandH); sand.visible = sandH > 0.001; sandT.repeat.set(5, 2.2 * Math.max(0.05, sandH)); wall.scale.y = Math.max(0.0001, wallH); wall.visible = wallH > 0.001;
      const wl = full - rock, h = waterH * wl; water.scale.y = Math.max(0.0001, h); water.visible = top.visible = waterH > 0.001; top.position.y = rock + h; wet.scale.y = Math.max(0.0001, h + 0.5 * (waterH > 0)); wet.material.opacity = 0.0;
      flood.visible = floodH > 0.001; flood.scale.y = Math.max(0.001, floodH * 0.45); flood.position.y = 0.01; floodT.offset.x = -t * 0.35;
      const wlev = rock + h, stop = clamp(sandH);
      for (let i = 0; i < N; i++) { const live = i / N < rain && sandH > 0.9, x = -HW + 0.3 + rr(i, 1) * (HW - 0.6 + wallX - 0.28), ph = (t * (0.22 + rr(i, 2) * 0.12) + rr(i, 3)) % 1, y = -0.06 - ph * (0 - wlev - 0.06) + (0), sc = live && y > wlev + 0.02 ? 1 : 0;
        D.position.set(x + Math.sin(t * 1.3 + i) * 0.06, -0.06 + ph * (wlev - (-0.06)), Z + 0.04); D.scale.setScalar(sc); D.updateMatrix(); drops.setMatrixAt(i, D.matrix); }
      drops.instanceMatrix.needsUpdate = true; }};
  api.set({}); return api;
}
export function rainCloud(parent) {
  const g = group(0, 0, 0, parent), cm = mat('#8b97aa', 1, 0, {emissive: '#3a4458', emissiveIntensity: 0.5});
  for (let i = 0; i < 16; i++) ball(1.2 + rr(i, 1) * 1.1, cm, (rr(i, 2) - 0.5) * 9, (rr(i, 3) - 0.5) * 0.9, (rr(i, 4) - 0.5) * 2.5, g).scale.set(1.4, 0.8, 1);
  const N = 90, rm = new THREE.MeshBasicMaterial({color: '#cfe6ff', transparent: true, opacity: 0.7, depthWrite: false}), streak = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.025, 0.55), rm, N); streak.frustumCulled = false; g.add(streak); const D = new THREE.Object3D();
  return {g, update(a, t, depth = 6) { g.visible = a > 0.01; for (let i = 0; i < N; i++) { const ph = (t * (1.4 + rr(i, 2) * 0.5) + rr(i, 3)) % 1; D.position.set((rr(i, 1) - 0.5) * 9, -0.9 - ph * depth, 0.4 + (rr(i, 4) - 0.5) * 2); D.rotation.z = 0.12; D.scale.setScalar(i / N < a ? 1 : 0); D.updateMatrix(); streak.setMatrixAt(i, D.matrix); } streak.instanceMatrix.needsUpdate = true; cm.emissiveIntensity = 0.3 + a * 0.3; }};
}
// monsoon water running down the riverbed (+x)
export function flood(parent, {len = 60, wid = 11} = {}) {
  const geo = new THREE.PlaneGeometry(len, wid, 60, 14); geo.rotateX(-Math.PI / 2);
  const t0 = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#a07c52'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.fillStyle = i % 3 ? '#b99468' : '#f0e2c4'; c.globalAlpha = 0.5; c.fillRect(rr(i, 1) * w, rr(i, 2) * h, 24 + rr(i, 3) * 70, 3 + rr(i, 4) * 5); } c.globalAlpha = 1; }, [10, 2]);
  const m = new THREE.MeshStandardMaterial({map: t0, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.93}), mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = true; parent.add(mesh); mesh.visible = false;
  return {mesh, update(level, t, y0 = 0.1) { mesh.visible = level > 0.01; mesh.position.y = y0 + level * 0.5; mesh.scale.z = 0.3 + level * 0.7; t0.offset.x = -t * 0.6; const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.07 * Math.sin(x * 0.9 - t * 4 + z * 0.8) + 0.04 * Math.sin(x * 2.3 - t * 6.5)); } p.needsUpdate = true; geo.computeVertexNormals(); }};
}
// mud-walled village hut with a thatch cone roof (door faces +z)
export function hut(parent, x, z, s = 1, ry = 0) {
  const g = group(x, bedHeight(x, z), z, parent); g.rotation.y = ry; g.scale.setScalar(s);
  const wall = mat('#c9a37a', 1, 0, {map: sandTex('#ffffff', '#a07850', [2, 1])}); cyl(1.5, 1.55, 1.9, wall, 0, 0.95, 0, g, 20);
  const roof = add(new THREE.ConeGeometry(2.05, 1.55, 20, 1, true), mat('#b8963c', 1, 0, {side: THREE.DoubleSide, map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c4a14a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.strokeStyle = i % 2 ? '#8a6c26' : '#dcc070'; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(rr(i, 1) * w, 0); c.lineTo(rr(i, 1) * w + (rr(i, 2) - 0.5) * 10, h); c.stroke(); } c.globalAlpha = 1; }, [6, 1])}), 0, 2.65, 0, g); cyl(0.03, 0.05, 0.5, mat('#6b5a48'), 0, 3.6, 0, g, 6);
  box(0.7, 1.25, 0.1, mat('#5a3a20', 0.9), 0, 0.64, 1.52, g); box(0.5, 0.3, 0.06, mat('#7a5230', 0.9), 0, 0.2, 1.56, g, 0.02);
  return g;
}
// an open village tank with vapour puffs rising from it (update(t))
export function pond(parent, x, z, r = 4) {
  const g = group(x, bedHeight(x, z) + 0.02, z, parent), w = add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({color: '#4fa8d8', roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.92, emissive: '#1d5c8a', emissiveIntensity: 0.4}), 0, 0.03, 0, g, false); w.rotation.x = -Math.PI / 2;
  const puffM = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false}), puffs = []; for (let i = 0; i < 16; i++) { const p = add(new THREE.CircleGeometry(0.4, 12), puffM.clone(), 0, 0, 0, g, false); puffs.push(p); }
  return {g, update(t, cam) { puffs.forEach((p, i) => { const ph = (t * 0.22 + rr(i, 1)) % 1; p.position.set((rr(i, 2) - 0.5) * r * 1.4, 0.3 + ph * 4.2, (rr(i, 3) - 0.5) * r * 0.9); p.scale.setScalar(0.6 + ph * 1.6); p.material.opacity = 0.42 * Math.sin(ph * Math.PI); if (cam) p.lookAt(cam.position); }); }};
}
