// The whole race weekend: ground, circuit, kerbs, walls, tyre walls, gravel, grandstands full of fans, pits and garages,
// the start gantry with its five lights, trees, hills, a blimp. Built from code, all our own design (fictional brands).
import {THREE, mat, add, group, bx, rbx, cyl, canvasTex, rnd, rr, makeSky, dotT, puffT, sprite} from './common.js';
import {TAU, clamp, lerp} from './stick.js';
import {L, P, W, HALF, curvAt, outSign, nearest, bendF, wallLat, wallLatAt, mainSpan} from './track.js';
import {makeCrowd, atlas} from './crowd.js';
export {THREE};

/* ---------- surfaces ---------- */
const speck = (c, w, h, n, cols, sz = 2) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.fillRect(rnd() * w, rnd() * h, sz, sz); } };
const asphaltT = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#3b3e46'; c.fillRect(0, 0, w, h); speck(c, w, h, 5000, ['#454851', '#33353c', '#4c4f58', '#2e3036']); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,.18)'); g.addColorStop(0.5, 'rgba(0,0,0,.28)'); g.addColorStop(0.7, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f4f0'; c.fillRect(6, 0, 6, h); c.fillRect(w - 12, 0, 6, h); }, [1, 1]);
const pitT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4d55'; c.fillRect(0, 0, w, h); speck(c, w, h, 3000, ['#555861', '#40434b']); c.fillStyle = '#e8c83a'; c.fillRect(4, 0, 5, h); }, [1, 1]);
const kerbT = canvasTex(64, 128, (c) => { c.fillStyle = '#d8262c'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#f6f6f2'; c.fillRect(0, 64, 64, 64); }, [1, 1]);
const gravelT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9b48a'; c.fillRect(0, 0, w, h); speck(c, w, h, 4000, ['#b8a278', '#d8c498', '#a8946a', '#e2d2a8'], 3); }, [1, 1]);
const grassT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#6fae48'; c.fillRect(0, 0, w, h); c.fillStyle = '#659f40'; c.fillRect(0, 0, w / 2, h); speck(c, w, h, 6000, ['#5c9a3c', '#82bd55', '#9acb62', '#4f8a34'], 3); }, [90, 90]);
const infieldT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7ab84e'; c.fillRect(0, 0, w, h); c.fillStyle = '#6ba842'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, w, 16); speck(c, w, h, 2500, ['#8cc65e', '#62a03c']); }, [60, 60]);
const SPONS = [['NOVA CELL', '#2f62c8', '#fff'], ['ZOOMOIL', '#f28a2a', '#fff'], ['SUNRISE', '#f2c23c', '#222'], ['AQUADRIVE', '#17a8b8', '#fff'], ['ONYX', '#1c1c24', '#d8a22a'], ['GREENBOLT', '#1f9a5a', '#fff'], ['ROCKET', '#d8262c', '#f2c23c'], ['PEARL', '#f2f2ee', '#d8262c']];
export const adT = canvasTex(1024, 128, (c) => { SPONS.forEach(([t, bg, fg], i) => { c.fillStyle = bg; c.fillRect(i * 128, 0, 128, 128); c.fillStyle = fg; c.font = 'bold 21px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, i * 128 + 64, 64); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(i * 128, 112, 128, 5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(i * 128 + 126, 0, 2, 128); }); }, [1, 1]);
const seatT = canvasTex(256, 64, (c) => { const cols = ['#2f62c8', '#f6f6f2', '#d8262c', '#f2c23c', '#1f9a5a']; for (let i = 0; i < 16; i++) { c.fillStyle = cols[(i * 7) % 5]; c.fillRect(i * 16 + 1, 20, 14, 38); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(i * 16 + 1, 50, 14, 8); } c.fillStyle = '#9aa0aa'; c.fillRect(0, 0, 256, 18); }, [1, 1]);
const fenceT = canvasTex(64, 64, (c) => { c.strokeStyle = 'rgba(40,44,50,.9)'; c.lineWidth = 2; for (let i = 0; i <= 64; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 64); c.moveTo(0, i); c.lineTo(64, i); c.stroke(); } }, [1, 1]);
const fixRepeat = (t, rx, ry) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };

/* ---------- ribbons along the circuit ---------- */
function ribbon(s0, s1, latA, latB, y, material, step = 2, vScale = 1, order = 0) {
  const pos = [], uv = [], idx = [], n = Math.ceil((s1 - s0) / step);
  for (let i = 0; i <= n; i++) { const s = s0 + Math.min(i * step, s1 - s0), la = typeof latA === 'function' ? latA(s) : latA, lb = typeof latB === 'function' ? latB(s) : latB, a = P(s, la), b = P(s, lb); pos.push(a.x, y, a.z, b.x, y, b.z); uv.push(0, s / vScale, 1, s / vScale); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.renderOrder = order; return m;
}
const flat = (map, o = {}) => new THREE.MeshStandardMaterial({map, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -(o.layer ?? 1), polygonOffsetUnits: -(o.layer ?? 1) * 2, ...o.m});
// vertical wall face along the circuit; textured on the track side
function wallRun(s0, s1, latFn, h, material, capMat, side, step = 2, vScale = 8) {
  const pos = [], uv = [], idx = [], n = Math.ceil((s1 - s0) / step), t = new THREE.Group();
  for (let i = 0; i <= n; i++) { const s = s0 + Math.min(i * step, s1 - s0), a = P(s, latFn(s) * side); pos.push(a.x, 0, a.z, a.x, h, a.z); uv.push(s / vScale, 0, s / vScale, 1); if (i < n) { const k = i * 2; side > 0 ? idx.push(k, k + 2, k + 3, k, k + 3, k + 1) : idx.push(k, k + 1, k + 3, k, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; t.add(m);
  const cap = ribbon(s0, s1, (s) => latFn(s) * side, (s) => (latFn(s) + 0.5) * side, h + 0.02, capMat, step); t.add(cap); return t;
}
export function buildWorld(scene) {
  const W0 = {}, world = new THREE.Group(); scene.add(world); W0.root = world; const sceneAdd = (o) => { world.add(o); return o; };
  /* ground */
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({map: fixRepeat(grassT, 150, 150), roughness: 1})); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; sceneAdd(gnd);
  const inf = new THREE.Mesh(new THREE.PlaneGeometry(1400, 800), new THREE.MeshStandardMaterial({map: fixRepeat(infieldT, 80, 46), roughness: 1, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1})); inf.rotation.x = -Math.PI / 2; inf.position.set(-20, 0.01, 190); inf.receiveShadow = true; sceneAdd(inf);
  /* track surface, kerbs, gravel */
  sceneAdd(ribbon(0, L, -HALF, HALF, 0.03, flat(asphaltT, {layer: 3}), 2, 14, 2));
  const kerbs = (a, b) => { const m = flat(kerbT, {layer: 4}); for (const side of [-1, 1]) { const r = ribbon(a, b, side * HALF, side * (HALF + 1.3), 0.045, m, 2, 2.6, 3); sceneAdd(r); } };
  kerbs(0, L);
  { // gravel traps on the outside of every corner
    let run = null; for (let s = 0; s <= L; s += 2) { const o = outSign(s), on = bendF(s) > 0.35; if (on && !run) run = {a: s, o}; if (run && (!on || o !== run.o || s >= L)) { if (s - run.a > 20) sceneAdd(ribbon(run.a, s, run.o * (HALF + 1.3), (s2) => run.o * (wallLat(run.o)(s2) - 0.4), 0.025, flat(gravelT, {layer: 2}), 2, 12, 1)); run = on ? {a: s, o} : null; } }
  }
  /* start line, grid boxes */
  { const sl = canvasTex(128, 32, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 8, j * 8, 8, 8); } }); sceneAdd(ribbon(-0.8, 0.8, -HALF, HALF, 0.055, flat(sl, {layer: 5}), 0.8, 1, 4));
    const white = new THREE.MeshBasicMaterial({color: '#f4f4f0', polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10});
    for (let r = 0; r < 10; r++) for (const c of [-1, 1]) { const s = -8 - r * 8 + (c > 0 ? 0 : -4), p = P(s, c * 3.5), q = new THREE.Group(); q.position.set(p.x, 0.06, p.z); q.rotation.y = p.hd; const bar = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.16), white); bar.rotation.x = -Math.PI / 2; bar.position.z = 3.2; q.add(bar); for (const e of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.2), white); sd.rotation.x = -Math.PI / 2; sd.position.set(e * 1.3, 0, 2.7); q.add(sd); } sceneAdd(q); } }
  /* pit lane road on the south side of the main straight */
  { sceneAdd(ribbon(mainSpan[0], mainSpan[1], -12.6, -21, 0.032, flat(pitT, {layer: 3}), 4, 8, 2)); sceneAdd(ribbon(mainSpan[0] - 40, mainSpan[0], -HALF - 1.3, -21, 0.03, flat(pitT, {layer: 3}), 4, 8, 2)); }
  /* walls: ad boards on the track side, tyre walls on corner outsides */
  const adM = new THREE.MeshStandardMaterial({map: fixRepeat(adT, 1, 1), roughness: 0.6}), cap = mat('#cfd2d8', 0.8);
  for (const side of [-1, 1]) sceneAdd(wallRun(0, L - 1, wallLat(side), 1.0, adM, cap, side, 2, 8));
  { // tyre stacks along corner outsides
    const spots = []; for (let s = 0; s < L; s += 0.9) { const b = bendF(s), o = outSign(s); if (b > 0.5) spots.push([s, o, 0]); } const geo = new THREE.CylinderGeometry(0.42, 0.42, 0.36, 12, 1, true); const cols = ['#18181c', '#f6f6f2', '#2f62c8', '#d8262c', '#18181c'];
    const mats = cols.map((c, i) => mat(c, 0.9, 0, {side: THREE.DoubleSide})); const pools = [[], [], [], [], []];
    for (const [s, o] of spots) for (let h = 0; h < 3; h++) { const p = P(s, o * (wallLat(o)(s) - 1.0 - (h === 2 ? 0.2 : 0))), k = Math.floor(rr(Math.floor(s * 3), h) * 5); pools[k].push([p.x, 0.18 + h * 0.36, p.z]); const p2 = P(s, o * (wallLat(o)(s) - 1.9)); if (h < 2) pools[(k + 2) % 5].push([p2.x, 0.18 + h * 0.36, p2.z]); }
    pools.forEach((pl, i) => { if (!pl.length) return; const im = new THREE.InstancedMesh(geo, mats[i], pl.length); const d = new THREE.Object3D(); pl.forEach((q, j) => { d.position.set(...q); d.updateMatrix(); im.setMatrixAt(j, d.matrix); }); im.castShadow = true; im.receiveShadow = true; sceneAdd(im); }); }
  /* catch fence in front of the grandstands */
  { const fm = new THREE.MeshBasicMaterial({map: fixRepeat(fenceT, 1, 1), transparent: true, side: THREE.DoubleSide, opacity: 0.85}); fm.map.repeat.set(120, 1); const fr = wallRun(mainSpan[0] + 20, mainSpan[1] - 10, () => 15.5, 6, fm, cap, 1, 2, 3); fr.children[0].position.y = 1.0; fr.children[1].visible = false; sceneAdd(fr); fenceT.repeat.set(1, 1);
    const pm = mat('#8a8f98', 0.5, 0.5); for (let s = mainSpan[0] + 20; s < mainSpan[1] - 10; s += 6) { const p = P(s, 15.5); cyl(0.05, 0.05, 7, pm, p.x, 3.5, p.z, world, 6); } }
  /* stands */
  const atl = atlas(); W0.crowds = [];
  const stands = [];
  const stand = (name, s, lat, len, rows, side, hd0 = null, opt = {}) => {
    const p = P(s, 0), hd = hd0 ?? p.hd, g = group(0, 0, 0, world), sd = side, depth = 1.15, rise = 0.78, base = opt.base ?? 0; const q = P(s, lat * sd); g.position.set(q.x, 0, q.z); g.rotation.y = hd; if (sd < 0) g.rotation.y += 0; const tiers = new THREE.Group(); g.add(tiers);
    const seatM = new THREE.MeshStandardMaterial({map: fixRepeat(seatT.clone(), len / 4, 1), roughness: 0.8}); seatM.map.needsUpdate = true;
    const concrete = mat('#aeb2ba', 0.9), fl = [];
    for (let r = 0; r < rows; r++) { const x = sd * (r * depth + depth / 2), h = (r + 1) * rise; bx(depth, h, len, concrete, x, h / 2, 0, tiers); const seat = add(new THREE.PlaneGeometry(len, 0.55), seatM, x - sd * 0.1, h + 0.01, 0, tiers, false); seat.rotation.x = -Math.PI / 2; seat.rotation.z = 0; seat.rotation.y = Math.PI / 2 * 0; const bk = add(new THREE.PlaneGeometry(len, 0.5), new THREE.MeshStandardMaterial({color: '#5a5f6a', roughness: 0.8}), x + sd * depth / 2 - 0.02, h + 0.25, 0, tiers, false); bk.rotation.y = -sd * Math.PI / 2; }
    // side walls and back wall
    const H = rows * rise; bx(0.3, H + 3, len, mat('#8a8f98', 0.8), sd * (rows * depth + 0.15), (H + 3) / 2, 0, tiers); for (const e of [-1, 1]) bx(rows * depth, H + 1.2, 0.3, mat('#8a8f98', 0.8), sd * rows * depth / 2, (H + 1.2) / 2, e * (len / 2 + 0.15), tiers);
    // roof
    if (opt.roof !== false) { const rr2 = opt.roofRows ?? 5, rw = rr2 * depth + 3, cx = sd * (rows * depth - rr2 * depth / 2 + 1.0); bx(rw, 0.5, len + 2, mat(opt.roofC ?? '#e8ecf4', 0.5, 0.2), cx, H + 5.2, 0, tiers); for (let z = -len / 2; z <= len / 2; z += len / 8) bx(0.3, H + 5, 0.3, mat('#8a8f98', 0.5, 0.6), sd * (rows * depth - 0.5), (H + 5) / 2, z, tiers); bx(0.1, 1.0, len + 2, mat(opt.stripe ?? '#d8262c', 0.5), cx - sd * rw / 2, H + 5.0, 0, tiers, false); }
    // fans
    const list = []; const m = new THREE.Matrix4().makeRotationY(hd); const pitch = opt.pitch ?? 0.92;
    for (let r = 0; r < rows; r++) for (let z = -len / 2 + 0.5; z < len / 2 - 0.4; z += pitch) { const j = r * 977 + Math.floor(z * 7); if (rr(j, 5) < (opt.fill ?? 0.97)) { const lx = sd * (r * depth + depth * 0.52) + (rr(j, 6) - 0.5) * 0.2, lz = z + (rr(j, 7) - 0.5) * 0.4; const wx = q.x + Math.cos(hd) * lx + Math.sin(hd) * lz, wz = q.z - Math.sin(hd) * lx + Math.cos(hd) * lz; list.push({x: wx, y: (r + 1) * rise, z: wz, s: 0.95 + rr(j, 8) * 0.12}); } }
    const crowd = makeCrowd(world, list, atl); crowd.name = name; W0.crowds.push(crowd); fl.push(crowd); return {g, crowd, list};
  };
  W0.stand = {};
  W0.stand.main = stand('main', -40, 29, 340, 17, 1, null, {stripe: '#2f62c8', roofRows: 3});
  W0.stand.pitSide = stand('pitside', -40, 50, 260, 14, -1, null, {roofC: '#f2e6c8', stripe: '#f2c23c'});
  // corner stands on the outside of the last corner and first corners
  W0.stand.corner = [];
  for (const [s, len, rows, lat] of [[2020, 56, 11, 36], [2080, 56, 11, 36], [1960, 56, 11, 36], [2140, 50, 11, 36], [760, 60, 10, 38], [830, 60, 10, 38]]) W0.stand.corner.push(stand('corner' + s, s, lat, len, rows, 1, null, {stripe: '#e23a3a', roofC: '#f6f6f2'}));
  /* garages on the pit side, with big team fascias */
  { const garage = group(0, 0, 0, world); const names = ['ROCKET', 'NOVA CELL', 'ZOOMOIL', 'GREENBOLT', 'ONYX', 'VIOLA', 'AQUADRIVE', 'SILVERLINE', 'EMBER', 'PIP & SON']; const cols = ['#d8262c', '#2f62c8', '#f28a2a', '#1f9a5a', '#1c1c24', '#7a3ab8', '#17a8b8', '#c0c6d0', '#ee6a3a', '#f0b429']; W0.garages = [];
    names.forEach((nm, i) => { const s = mainSpan[0] + 14 + i * 28.5, q = P(s, -33), g = group(q.x, 0, q.z, world); g.rotation.y = q.hd; W0.garages.push({s, g, col: cols[i], nm});
      bx(11, 7.4, 26, mat('#e8e6e0', 0.85), 6, 3.7, 0, g); bx(0.4, 2.2, 27, mat(cols[i], 0.5), -0.2, 6.9, 0, g);
      const open = bx(0.4, 4.6, 19.5, mat('#14161c', 0.9), -0.1, 2.4, 0, g, false); const glow = bx(0.2, 0.3, 17, mat('#fff6d8', 0.4, 0, {emissive: '#fff0c0', emissiveIntensity: 0.8}), -0.25, 4.6, 0, g, false);
      const sign = add(new THREE.PlaneGeometry(10, 1.7), new THREE.MeshBasicMaterial({map: canvasTex(512, 96, (c) => { c.fillStyle = cols[i]; c.fillRect(0, 0, 512, 96); c.fillStyle = '#fff'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, 256, 52); })}), -0.42, 6.9, 0, g, false); sign.rotation.y = -Math.PI / 2;
      for (let k = -3; k <= 3; k++) bx(0.1, 4.6, 0.12, mat('#2a2d36', 0.6), -0.3, 2.4, k * 2.8, g, false);
      bx(0.5, 0.5, 18, mat(cols[i], 0.6), -0.5, 0.25, 0, g, false); const tyres = bx(0.9, 1.4, 1.4, mat('#18181c', 0.9), -1.2, 0.7, 11.5, g); });
  }
  /* pit wall, with timing screens */
  { const pw = wallRun(mainSpan[0] - 10, mainSpan[1] + 10, () => 11.4, 1.1, mat('#d8dce4', 0.7), cap, -1, 4, 6); sceneAdd(pw); for (let s = mainSpan[0] + 16; s < mainSpan[1]; s += 28.5) { const p = P(s, -12.4); const sc = group(p.x, 0, p.z, world); sc.rotation.y = p.hd; bx(2.6, 1.4, 0.25, mat('#16181e', 0.5), 0, 2.1, 0, sc); const scr = add(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({map: canvasTex(128, 64, (c) => { c.fillStyle = '#0d2438'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#3ad4ff'; for (let i = 0; i < 5; i++) c.fillRect(8, 8 + i * 10, 20 + rr(i, s) * 80, 5); })}), 0, 2.1, 0.14, sc, false); bx(0.12, 1.5, 0.12, mat('#444'), -0.8, 0.75, 0, sc); bx(0.12, 1.5, 0.12, mat('#444'), 0.8, 0.75, 0, sc); } }
  /* start gantry */
  { const gp = P(0, 0), g = group(gp.x, 0, gp.z, world); g.rotation.y = gp.hd; W0.gantry = g; const steel = mat('#d8dce4', 0.4, 0.5), dark = mat('#1a1c22', 0.6);
    for (const x of [-16.5, 16.5]) bx(1.6, 12, 1.6, steel, x, 6, 0, g); bx(36, 1.8, 2.0, steel, 0, 11.4, 0, g);
    const ban = add(new THREE.PlaneGeometry(33, 2.6), new THREE.MeshBasicMaterial({map: canvasTex(1024, 80, (c) => { const gr = c.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, '#d8262c'); gr.addColorStop(0.5, '#f2c23c'); gr.addColorStop(1, '#2f62c8'); c.fillStyle = gr; c.fillRect(0, 0, 1024, 80); c.fillStyle = '#fff'; c.font = 'bold 52px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUNRISE  GRAND  PRIX', 512, 44); })}), 0, 13.3, 1.05, g, false);
    const ban2 = ban.clone(); ban2.position.z = -1.05; ban2.rotation.y = Math.PI; g.add(ban2);
    W0.lights = []; const panel = bx(11, 1.5, 0.5, dark, 0, 9.8, -1.2, g); for (let i = 0; i < 5; i++) { const col = group(-4 + i * 2, 9.8, -1.5, g); const ls = []; for (const dy of [0.35, -0.35]) { const b = add(new THREE.CircleGeometry(0.42, 20), new THREE.MeshStandardMaterial({color: '#3a0808', emissive: '#ff1a1a', emissiveIntensity: 0, roughness: 0.4}), 0, dy, 0, col, false); b.rotation.y = Math.PI; ls.push(b); } W0.lights.push(ls); }
    bx(1.0, 0.3, 0.3, dark, 0, 10.7, -1.2, g); }
  /* trees, hills, buildings, a blimp */
  { const trunks = [], crowns = []; for (let i = 0; i < 2600 && trunks.length < 900; i++) { const x = -900 + rnd() * 1800, z = -300 + rnd() * 1000; const nr = nearest(x, z); if (Math.abs(nr.lat) < 60 && nr.s >= 0) continue; if (Math.abs(nr.lat) < 60) continue; if (Math.abs(z) < 120 && Math.abs(x + 40) < 300) continue; if (z < -60 && z > -140 && Math.abs(x) < 400) continue; const d2 = Math.hypot(nr.lat, 0); if (d2 > 450) continue; trunks.push([x, z, 0.8 + rnd() * 0.9]); }
    const tg = new THREE.CylinderGeometry(0.35, 0.5, 5, 6), cg = new THREE.IcosahedronGeometry(3.2, 1), tm = mat('#6a4a30', 0.9), cm = mat('#ffffff', 0.9); const trI = new THREE.InstancedMesh(tg, tm, trunks.length), crI = new THREE.InstancedMesh(cg, cm, trunks.length * 2); const d = new THREE.Object3D(), col = new THREE.Color(); const greens = ['#4f9a3c', '#5fae45', '#74bd52', '#46893a', '#3d7a34'];
    trunks.forEach(([x, z, k], i) => { d.position.set(x, 2.5 * k, z); d.scale.set(k, k, k); d.rotation.set(0, 0, 0); d.updateMatrix(); trI.setMatrixAt(i, d.matrix); for (let j = 0; j < 2; j++) { d.position.set(x + (j - 0.5) * 1.2 * k, (5 + j * 1.7) * k, z + (j - 0.5) * 0.8 * k); d.scale.set(k * (1.2 - j * 0.25), k * (1.1 - j * 0.2), k * (1.2 - j * 0.25)); d.updateMatrix(); crI.setMatrixAt(i * 2 + j, d.matrix); crI.setColorAt(i * 2 + j, col.set(greens[Math.floor(rr(i, j) * 5)])); } });
    trI.castShadow = crI.castShadow = true; trI.receiveShadow = crI.receiveShadow = true; sceneAdd(trI); sceneAdd(crI);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rr(i, 2) * 0.2, r = 1900 + rr(i, 3) * 700, k = 160 + rr(i, 4) * 320; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({color: i % 3 ? '#7cae6a' : '#6a9a8a', roughness: 1})); h.scale.set(k * 1.6, k * 0.55, k * 1.2); h.position.set(Math.cos(a) * r - 20, -k * 0.12, 190 + Math.sin(a) * r); sceneAdd(h); } }
  { const g = group(240, 150, -520, world); W0.blimp = g; const body = add(new THREE.SphereGeometry(1, 24, 14), mat('#f6f6f2', 0.5, 0.1), 0, 0, 0, g, false); body.scale.set(9, 3.6, 3.6); for (const [a, b] of [[0, 1], [Math.PI / 2, 1]]) { const f = bx(0.4, 5, 3, mat('#d8262c'), -8, 0, 0, g, false); f.rotation.x = a; } bx(2, 1, 1.4, mat('#2a2d36'), 0, -3.4, 0, g, false);
    const tx = canvasTex(512, 128, (c) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, 512, 128); c.fillStyle = '#d8262c'; c.font = 'bold 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUNRISE GP', 256, 64); }); for (const z of [3.65, -3.65]) { const p = add(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshBasicMaterial({map: tx, transparent: true}), 0, 0.2, z, g, false); if (z < 0) p.rotation.y = Math.PI; } }
  W0.sky = makeSky(false);
  return W0;
}
