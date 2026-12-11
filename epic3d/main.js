// Epic motion test in our 3D engine: Rama walks and shoots (forest ashram), Arjuna's chariot with four galloping horses and Krishna driving (Kurukshetra).
// The characters are our sketch drawings on cards that stand in the 3D world; the world, horses and chariot are 3D. Every frame depends only on its time.
import {THREE, scene, SKY, SETS, hemi, sun, fontReady, makeHorse, gallop, standHorse, makeChariot, waveFlag, dustT, mat, rod, group, ball, cyl, box} from './world.js';
import * as CH from './chars.js';
export const FPS = 24;
const W = 1080, H = 1920, DURATION = 16;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, span = (t, a, b) => ease((t - a) / (b - a)), TAU = Math.PI * 2;
const V = (a) => new THREE.Vector3(...a);

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
const pm = new THREE.PMREMGenerator(renderer);
const ENV = Object.fromEntries(Object.entries(SKY).map(([k, t]) => [k, pm.fromEquirectangular(t).texture]));
const camera = new THREE.PerspectiveCamera(44, W / H, 0.1, 800);

/* ================= character cards ================= */
const U = 290, CW = 2.8, CH2 = 2.8, PPU = 380;
const blobT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(30,20,10,.55)'); g.addColorStop(1, 'rgba(30,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();
const cards = {};
function card(name) {
  if (cards[name]) return cards[name];
  const cv = document.createElement('canvas'); cv.width = CW * PPU; cv.height = CH2 * PPU; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, transparent: true, alphaTest: 0.04, toneMapped: false, fog: false});
  const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide});
  const root = new THREE.Group(); scene.add(root); const mesh = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH2), m); mesh.position.y = CH2 / 2; mesh.castShadow = true; mesh.customDepthMaterial = depth; root.add(mesh);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.4), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; root.add(blob);
  return (cards[name] = {cv, g, tx, root, blob});
}
// draws a hero on its card. hipY = hip height above the card base (m). Returns the hands and shoulder in world space.
function hero(name, x, y, z, o, t, hipY, blob = true) {
  const a = card(name); a.root.visible = true; a.root.position.set(x, y, z); a.blob.visible = blob;
  const ry = Math.atan2(camera.position.x - x, camera.position.z - z); a.root.rotation.y = ry; a.root.updateMatrixWorld();
  const g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.cv.width, a.cv.height);
  g.translate(a.cv.width / 2, a.cv.height - hipY * PPU); g.scale(PPU / U, PPU / U); g.lineJoin = g.lineCap = 'round';
  CH.use(g); CH.setJ(1.0); const r = CH.hero(o, t); a.tx.needsUpdate = true;
  const w = (p) => a.root.localToWorld(V([p[0] / U, hipY - p[1] / U, 0.01]));
  return {hN: w(r.hN), hF: w(r.hF), sh: w(r.sh), ry};
}
const hideAll = () => { for (const a of Object.values(cards)) a.root.visible = false; };

/* ================= 3D props: arrows, dust, horses, chariot ================= */
function makeArrow() { const g = group(0, 0, 0); g.visible = false; rod([-0.45, 0, 0], [0.38, 0, 0], 0.012, mat('#8a6a3a', 0.7), g); const hd = cyl(0, 0.03, 0.1, mat('#b8b8c8', 0.3, 0.8), 0.43, 0, 0, g, 8); hd.rotation.z = -Math.PI / 2;
  for (const s of [1, -1]) { const f = box(0.14, 0.05, 0.004, mat('#c8342c', 0.8), -0.38, s * 0.025, 0, g, 0.002); f.rotation.x = s * 0.3; } return g; }
const arrows = [makeArrow(), makeArrow(), makeArrow(), makeArrow()];
const dust = [...Array(48)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: dustT, color: '#d8c098', transparent: true, depthWrite: false, opacity: 0})); scene.add(s); return s; });
const F = SETS.field, FX = F.x;
const chariot = makeChariot(F.g); box(0.4, 0.3, 0.5, mat('#a8302a', 0.6), 0.45, 1.13, 0, chariot.g, 0.03);   // Krishna's seat at the front
const HZ = [0.95, 0.32, -0.32, -0.95], horses = HZ.map((z, i) => { const h = makeHorse(F.g, i % 2 ? '#f4f0ea' : '#faf6f0', i % 2 ? '#d8cdb8' : '#e8dcc4'); h.g.position.z = z; h.g.scale.setScalar(0.92); return h; });
const reinM = new THREE.LineBasicMaterial({color: '#4a2e18'}), reins = HZ.map(() => { const geo = new THREE.BufferGeometry().setFromPoints([V([0, 0, 0]), V([0, 0, 0]), V([0, 0, 0])]); const l = new THREE.Line(geo, reinM); scene.add(l); return l; });

/* ================= light ================= */
function light(sky, look, sunDir, hc, sc) {
  scene.background = SKY[sky]; scene.environment = ENV[sky]; scene.environmentIntensity = 0.7;
  hemi.color.set(hc[0]); hemi.groundColor.set(hc[1]); hemi.intensity = hc[2];
  sun.color.set(sc[0]); sun.intensity = sc[1]; sun.target.position.set(look.x, 0.5, look.z); sun.position.copy(sun.target.position).addScaledVector(V(sunDir).normalize(), 40);
}

/* ================= shot 1: Rama in the forest (0-7 s) ================= */
const R = {z: 0.25, walkEnd: 3.0, raise: [3.3, 4.1], draw: [4.3, 5.4], rel: 6.0};
const tgt = (() => { const p = SETS.forest.target.position; return V([p.x - 0.18, 1.45, p.z + 0.12]); })();
function shot1(t) {
  const xr = lerp(-2.4, -0.2, clamp(t / R.walkEnd)), w = t < R.walkEnd ? 1 - span(t, R.walkEnd - 0.4, R.walkEnd) : 0, p = t * 5.2;
  // camera: follow the walk, push in for the draw, then ride with the arrow to the tree
  const fol = V([xr + 0.6, 1.55, 7.2]), aim = V([0.3, 1.5, 6.0]), hit = V([3.6, 1.5, 5.6]);
  let cp = t < 3.2 ? fol : fol.clone().lerp(aim, span(t, 3.2, 4.4)), lk = V([cp.x, 1.1, 0]);
  if (t > R.rel) { const u = span(t, R.rel, R.rel + 0.45); cp = aim.clone().lerp(hit, u); lk = V([lerp(0.2, tgt.x - 0.6, u), lerp(1.1, 1.3, u), lerp(0, -0.3, u)]); }
  camera.position.copy(cp); camera.lookAt(lk); camera.fov = 46;
  const L = t < R.walkEnd ? CH.walkLegs(p, w) : (() => { const k = span(t, R.raise[0], R.raise[1]); return {nT: 0.14 * k, nS: 0.14 * k, fT: -0.24 * k, fS: -0.24 * k}; })(), drop = CH.legsDrop(L);
  const raise = span(t, ...R.raise), draw = span(t, ...R.draw) * (t < R.rel ? 1 : 0), rel = t >= R.rel, vib = rel ? Math.max(0, 1 - (t - R.rel) / 0.6) : 0, swing = Math.sin(p) * 60 * w;
  const grip = [lerp(20 - swing * 0.3, 178, raise), lerp(165, -12, raise)];
  const dh = rel ? [lerp(20, 40, span(t, R.rel, R.rel + 0.3)), lerp(-20, 40, span(t, R.rel, R.rel + 0.6))] : [lerp(lerp(10 - swing, 70, raise), 12, draw), lerp(lerp(165, 10, raise), -22, draw)];
  const r = hero('rama', xr, 0, R.z, {...CH.RAMA, lean: 0.05 * w + (raise > 0 ? -0.04 : 0), legs: L, hands: {f: grip, n: dh}, bow: {grip, draw: raise < 1 ? 0 : draw, col: '#9a6a34', arrow: !rel && raise > 0.9, vib, len: 175}, bendF: 1, bendN: 1}, t, drop / U);
  // the arrow in 3D: from the bow to the tree trunk, then it stays there and shivers
  if (rel) { const a = arrows[0], u = clamp((t - R.rel) / 0.32), s0 = r.hF.clone().add(V([0.15, 0, 0])), P = s0.clone().lerp(tgt, u); a.visible = true; a.position.copy(P); a.position.y += Math.sin(u * Math.PI) * 0.05;
    const d = tgt.clone().sub(s0).normalize(); a.rotation.set(0, Math.atan2(-d.z, d.x), 0); if (u >= 1) a.rotation.z = Math.sin((t - R.rel - 0.32) * 45) * 0.06 * Math.max(0, 1 - (t - R.rel - 0.32) * 2); }
}

/* ================= shot 2: the chariot on Kurukshetra (7-16 s) ================= */
const T2 = 7, speed = 7.5;
const distAt = (tt) => -9 + speed * tt;
const A = {raise: [4.6, 5.3], draw: [5.5, 6.6], rel: 7.0};
function shot2(t) {
  const tt = t - T2, d = distAt(tt), ph = tt * 2.3;
  // camera: wide as the chariot comes in, then rides alongside, then swings to the front three-quarter for the shot
  const cWide = V([1.5, 1.9, 12.5]), cSide = V([d + 1.9, 1.8, 12.5]), c34 = V([d + 9.5, 2.3, 11.5]);
  let cp = cWide.clone().lerp(cSide, span(tt, 1.0, 2.4)); cp.lerp(c34, span(tt, 3.6, 4.8));
  const lk = V([lerp(1.5, d + 1.9, span(tt, 1.0, 2.4)), 1.45, 0]).lerp(V([d + 1.9, 1.35, 0]), span(tt, 3.6, 4.8));
  camera.position.set(FX + cp.x, cp.y + Math.sin(tt * 19) * 0.015, cp.z); camera.lookAt(FX + lk.x, lk.y, lk.z); camera.fov = 44;
  chariot.g.position.set(d, 0, 0); chariot.wheels.forEach((w) => { w.rotation.z = -d / 0.74; }); waveFlag(chariot, t);
  chariot.g.position.y = Math.abs(Math.sin(tt * 11)) * 0.02; chariot.g.rotation.z = Math.sin(tt * 7) * 0.008;
  horses.forEach((h, i) => { h.g.position.x = d + 3.05 + (i % 2) * 0.12; gallop(h, ph + [0.3, 0.05, 0.18, 0.4][i], t); });
  // Arjuna stands in the car, Krishna sits at the front with the reins
  const cy = 0.98 + chariot.g.position.y, wx = FX + d;
  const raise = span(tt, ...A.raise), draw = span(tt, ...A.draw) * (tt < A.rel ? 1 : 0), rel = tt >= A.rel, vib = rel ? Math.max(0, 1 - (tt - A.rel) / 0.6) : 0;
  const grip = [lerp(60, 178, raise), lerp(120, -16, raise)], dh = rel ? [20, 30] : [lerp(lerp(40, 70, raise), 12, draw), lerp(lerp(150, 10, raise), -24, draw)];
  const bump = Math.sin(TAU * ph * 2) * 0.015, LA = {nT: 0.28, nS: 0.22, fT: -0.26, fS: -0.2}, dropA = CH.legsDrop(LA);
  const ra = hero('arjuna', wx - 0.3, cy + bump, -0.05, {...CH.ARJ, lean: -0.05, legs: LA, hands: {f: grip, n: dh}, bow: {grip, draw: raise < 1 ? 0 : draw, col: '#5a3a1e', arrow: !rel && raise > 0.9, vib, len: 200}, bendF: 1, bendN: 1}, t, dropA / U, false);
  const rk = hero('krishna', wx + 0.45, cy + 0.45 - 0.5, 0.1, {...CH.KRI, sit: true, lean: 0.22, legs: {nT: 1.35, nS: 0.25, fT: 1.3, fS: 0.2}, hands: {n: [120, 30 + Math.sin(t * 7) * 6], f: [110, 36]}, bendN: 1, bendF: 1}, t, 0.5, false);
  horses.forEach((h, i) => { const m = h.head.localToWorld(V([0.1, -0.62, 0])), a = rk.hN, mid = a.clone().lerp(m, 0.5); mid.y -= 0.12; reins[i].geometry.setFromPoints([a, mid, m]); reins[i].visible = true; });
  // three arrows leave the Gandiva one after another
  if (rel) for (let i = 0; i < 3; i++) { const ar = arrows[1 + i], u = (tt - A.rel - i * 0.18) / 0.9; if (u <= 0 || u >= 1) { ar.visible = false; continue; } ar.visible = true; const s = ra.hF; ar.position.set(s.x + 0.2 + u * 22 + speed * (tt - A.rel - i * 0.18), s.y + u * 2.0 - u * u * 1.2 + i * 0.05, s.z - u * 1.5); ar.rotation.set(0, 0.07, 0.12 - u * 0.25); }
  // dust left behind by the wheels and the hooves
  dust.forEach((s, i) => { const n = dust.length, u = ((tt * 1.6 + i / n) % 1), tb = tt - u / 1.6, db = distAt(tb), src = i % 3 === 0 ? [db, 0.25, (i % 2 ? 0.8 : -0.8)] : [db + 2.6 + (i % 4) * 0.1, 0.15, HZ[i % 4]];
    if (tb < 0) { s.material.opacity = 0; return; } s.visible = true; s.position.set(FX + src[0] - u * 0.6, src[1] + u * 0.9, src[2] + Math.sin(i * 3.1) * 0.4 * u); s.scale.setScalar(0.5 + u * 1.8); s.material.opacity = 0.55 * Math.sin(u * Math.PI) ** 1.2; });
}

/* ================= overlay and one frame ================= */
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const o2 = out.getContext('2d'); document.body.appendChild(out);
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66); vig.addColorStop(0, 'rgba(40,24,8,0)'); vig.addColorStop(1, 'rgba(40,24,8,.28)');
function label(txt, y, size) { o2.save(); o2.font = `700 ${size}px BT2, sans-serif`; o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.lineWidth = size * 0.2; o2.strokeStyle = 'rgba(40,24,12,.85)'; o2.strokeText(txt, W / 2, y); o2.fillStyle = '#fff4dc'; o2.fillText(txt, W / 2, y); o2.restore(); }
function frame(t) {
  window.__t = t; hideAll(); arrows.forEach((a) => (a.visible = false)); dust.forEach((s) => (s.visible = false)); reins.forEach((r) => (r.visible = false));
  const one = t < T2; CH.reseed(1000 + Math.floor(t * 12) * 7919);   // the drawn lines boil 12 times a second
  SETS.forest.g.visible = one; F.g.visible = !one;
  if (one) { light('morning', V([0, 0, 0]), [-0.6, 1.0, 0.8], ['#fff8ea', '#6a8a50', 1.25], ['#fff0d0', 2.2]); scene.fog.color.set('#e4ecd8'); scene.fog.density = 0.012; shot1(t); }
  else { const d = distAt(t - T2); light('battle', V([FX + d, 0, 0]), [-0.5, 0.8, 0.7], ['#fff0d8', '#9a7a50', 1.2], ['#ffe0b0', 2.4]); scene.fog.color.set('#ecd8b8'); scene.fog.density = 0.011; shot2(t); }
  camera.updateProjectionMatrix(); camera.projectionMatrix.elements[8] -= 0.0; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  if (window.VIEW) { const v = window.VIEW; camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); camera.fov = v[6] ?? 44; camera.updateProjectionMatrix(); }
  renderer.render(scene, camera);
  const w = out.width, h = out.height;
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.drawImage(renderer.domElement, 0, 0); o2.fillStyle = vig; o2.fillRect(0, 0, w, h);
  o2.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  label(one ? 'Motion Test 1: రాముడి నడక + బాణం' : 'Motion Test 2: అర్జునుడి రథం + గుర్రాలు', 230, 54);
  o2.setTransform(1, 0, 0, 1, 0, 0);
  const f = Math.max(0, 1 - Math.abs(t - T2) / 0.25); if (f > 0) { o2.fillStyle = `rgba(255,248,232,${f})`; o2.fillRect(0, 0, w, h); }
  if (t < 0.3) { o2.fillStyle = `rgba(20,12,6,${1 - t / 0.3})`; o2.fillRect(0, 0, w, h); }
  if (t > DURATION - 0.5) { o2.fillStyle = `rgba(20,12,6,${span(t, DURATION - 0.5, DURATION - 0.05)})`; o2.fillRect(0, 0, w, h); }
  return out.toDataURL('image/jpeg', 0.93);
}
window.frame = frame; window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS;
renderer.domElement.style.display = 'none';
fontReady.then(() => { window.done = true; });
