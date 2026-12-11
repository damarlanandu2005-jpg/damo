// The story: street -> welcome -> haircut -> mirror -> reader -> blush -> coin. Everything depends only on time.
import {THREE, renderer, scene, tex, mat, shiny, box, cyl, wood, brass, dark, chair, chairBlob, blob, pm} from './shop.js';
import {street, door, ssun, DOOR_X} from './street.js';
import {C} from './look.js';
import {CAST, FACES, mix, talk, stand, walk, drawPerson, drawHead, hand, comb, scissors, suitcase, shape, stroke, INK, TAU, clamp, lerp, ease, span} from './chars.js';

export const FPS = 24, DURATION = 34.5;
const W = 1080, H = 1920;
street.environment = pm.fromScene(new THREE.Scene(), 0).texture;

/* ---------- flat characters standing in the 3D world ---------- */
function card(parent, wM, hM, ppu, twoSided = false) {
  const group = new THREE.Group(); parent.add(group);
  const make = (ry) => {
    const cv = document.createElement('canvas'); cv.width = wM * ppu; cv.height = hM * ppu;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wM, hM), new THREE.MeshStandardMaterial({map: t, alphaTest: 0.5, roughness: 0.9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.2}));
    m.rotation.y = ry; m.position.y = hM / 2 - 8 / ppu; m.castShadow = ry === 0;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide}); group.add(m);
    return {cv, t, c: cv.getContext('2d')};
  };
  const faces = [make(0)]; if (twoSided) faces.push(make(Math.PI));
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.32), new THREE.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.006; group.add(sh);
  return {group, shadow: sh,
    show(x, z, v = true) { group.position.set(x, 0, z); group.visible = v; },
    draw(fn, side = 0) { const f = faces[side], c = f.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, f.cv.width, f.cv.height); c.translate(f.cv.width / 2, f.cv.height - 8); c.scale(ppu, -ppu); c.lineJoin = c.lineCap = 'round'; fn(c); f.t.needsUpdate = true; }};
}
// shop cards
const hero = card(scene, 1.5, 2.3, 700, true), barber = card(scene, 2.2, 2.3, 700), pair = card(scene, 2.4, 2.3, 700), reader = card(scene, 1.3, 1.9, 760, true);
// street cards
const sHero = card(street, 1.5, 2.3, 600), sSuit = card(street, 1.5, 2.3, 520), sChill = card(street, 1.5, 2.3, 520);

/* ---------- bench for the waiting reader ---------- */
const bench = new THREE.Group(); bench.position.set(1.35, 0, 0.12); bench.rotation.y = -0.28; scene.add(bench);
box(0.85, 0.08, 0.34, wood, 0, 0.5, -0.1, 0.02, bench); box(0.85, 0.42, 0.06, wood, 0, 0.82, -0.28, 0.02, bench); for (const x of [-0.36, 0.36]) { box(0.07, 0.48, 0.3, dark, x, 0.24, -0.1, 0.01, bench); box(0.05, 0.4, 0.05, brass, x, 0.7, -0.28, 0.01, bench); }

/* ---------- gold coin ---------- */
const gold = shiny(C.gold, 'gold', {emissive: '#6a3f00', emissiveIntensity: 0.35});
const coin = new THREE.Group(); scene.add(coin);
const disc = cyl(0.075, 0.075, 0.018, gold, 0, 0, 0, coin, 40); disc.rotation.x = Math.PI / 2;
for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.006, 10, 40), gold); ring.position.z = s * 0.011; coin.add(ring);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.015 : 0.036; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(star), shiny('#fff0a0', 'gold', {side: THREE.DoubleSide})); m.position.z = s * 0.012; coin.add(m); }

/* ---------- newspaper ---------- */
function paper(c, x, y, tilt) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  shape(c, '#f4ecd6', () => c.rect(-0.3, -0.23, 0.6, 0.46), 0.016); stroke(c, '#b9ae94', 0.006, () => { c.moveTo(0, -0.23); c.lineTo(0, -0.17); });
  c.scale(1, -1); c.textAlign = 'center'; c.fillStyle = INK;
  const text = (s, tx, ty, px) => { c.save(); c.translate(tx, ty); c.scale(0.001, 0.001); c.font = `900 ${px}px Georgia,serif`; c.fillText(s, 0, 0); c.restore(); };
  text('THE DAILY NEWS', 0, -0.17, 40); c.fillRect(-0.27, -0.152, 0.54, 0.008);
  text('MESSY HAIR', 0, -0.075, 76); text('ON THE RISE!', 0, 0.002, 70);
  c.fillStyle = '#cfc4a8'; c.fillRect(-0.27, 0.035, 0.2, 0.17);
  c.fillStyle = '#6d5a4c'; c.beginPath(); c.arc(-0.17, 0.14, 0.055, 0, TAU); c.fill(); c.beginPath(); for (let i = 0; i <= 10; i++) c[i ? 'lineTo' : 'moveTo'](-0.245 + i * 0.015, i % 2 ? 0.045 : 0.1); c.lineTo(-0.1, 0.14); c.lineTo(-0.24, 0.14); c.fill();
  c.fillStyle = '#8a8272'; for (let ty = 0.045; ty < 0.2; ty += 0.026) c.fillRect(-0.04, ty, 0.31, 0.009);
  c.restore();
}

/* ---------- hair clippings ---------- */
const SNIPS = [12.9, 13.35, 13.8, 14.25, 14.7, 15.15, 15.6, 16.05, 16.5, 16.95];
const shagAt = (t) => 1 - SNIPS.reduce((a, s) => a + span(t, s, s + 0.2), 0) / SNIPS.length;
function clippings(c, t, hx, hy) {
  let k = 0;
  for (const [n, s] of SNIPS.entries()) for (let i = 0; i < 11; i++) {
    k++; const r = (a) => (Math.sin(k * 91.7 + a * 13.1) * 43758.5) % 1, d = t - s; if (d < 0) continue;
    const side = n % 2 ? -1 : 1, x0 = hx + side * 0.14 + r(1) * 0.12, y0 = hy + 0.12 + r(2) * 0.14, floor = 0.03 + Math.abs(r(3)) * 0.05;
    const y = Math.max(floor, y0 + 0.25 * d - 1.7 * d * d), landed = y <= floor, tl = landed ? (0.25 + Math.sqrt(0.0625 + 6.8 * (y0 - floor))) / 3.4 : d, x = x0 + (side * 0.18 + r(4) * 0.16) * Math.min(d, tl);
    stroke(c, '#7a3c14', 0.014, () => { const a = r(5) * 6 + (landed ? 0 : d * 9); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 0.03, y + Math.sin(a) * 0.03 + 0.015, x + Math.cos(a) * 0.055, y + Math.sin(a) * 0.04); });
  }
}

/* ---------- camera, speech bubbles, finishing ---------- */
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 30);
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const o = out.getContext('2d');
const view = (pos, tgt, fov) => ({pos, tgt, fov});
const blend = (a, b, k) => view(mix(a.pos, b.pos, k), mix(a.tgt, b.tgt, k), lerp(a.fov, b.fov, k));
const aim = (v) => { camera.position.set(...v.pos); camera.fov = v.fov; camera.updateProjectionMatrix(); camera.lookAt(...v.tgt); camera.updateMatrixWorld(); };
function bubble(text, x, y, z, t, a, b) {
  const k = Math.min(span(t, a, a + 0.18), 1 - span(t, b - 0.15, b)); if (k <= 0) return;
  const p = new THREE.Vector3(x, y, z).project(camera), sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
  o.save(); o.scale(SCALE, SCALE); o.font = '900 76px Georgia,serif'; const w = o.measureText(text).width + 90, h = 150;
  const cx = clamp(sx, w / 2 + 30, W - w / 2 - 30), cy = clamp(sy - 120, h / 2 + 40, H - 200);
  o.translate(cx, cy); o.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); o.globalAlpha = k; o.lineJoin = 'round'; o.lineWidth = 12; o.strokeStyle = INK; o.fillStyle = '#fffaf0';
  o.beginPath(); o.roundRect(-w / 2, -h / 2, w, h, 62); o.stroke(); o.fill();
  o.beginPath(); o.moveTo(-24, h / 2 - 8); o.lineTo(clamp(sx - cx, -w / 3, w / 3), h / 2 + 52); o.lineTo(28, h / 2 - 8); o.stroke(); o.fill();
  o.fillStyle = INK; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(text, 0, 4); o.restore();
}
function finish() {
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = 'saturate(0.9)'; o.drawImage(renderer.domElement, 0, 0);
  o.globalCompositeOperation = 'screen'; o.globalAlpha = 0.18; o.filter = `blur(${22 * SCALE}px) brightness(0.7) contrast(1.8) saturate(1.3)`; o.drawImage(renderer.domElement, 0, 0);
  o.filter = 'none'; o.globalAlpha = 1; o.globalCompositeOperation = 'multiply';
  const vg = o.createRadialGradient(out.width / 2, out.height * 0.48, out.height * 0.22, out.width / 2, out.height * 0.5, out.height * 0.66); vg.addColorStop(0, '#fff'); vg.addColorStop(1, '#8d78ac'); o.fillStyle = vg; o.fillRect(0, 0, out.width, out.height);
  o.globalCompositeOperation = 'source-over';
}
const blinkAt = (t, k = 0) => ((t + k) % 2.9) < 0.1 ? 1 : 0;
// draw a person at local origin x; dir -1 mirrors them to face left
const person = (c, sp, pose, x, dir, opt) => { c.save(); c.translate(x, 0); c.scale(dir, 1); const r = drawPerson(c, sp, pose, opt); c.restore(); return r; };
// walking pose re-centred so the card carries the position
const stride = (dist, w, o = {}) => { const p = walk(dist, w, o); for (const k of ['hip', 'fA', 'fB', 'hA', 'hB']) p[k] = [p[k][0] - dist, p[k][1]]; return p; };
const flipX = (p) => { const q = {...p, spine: -p.spine, head: -p.head, roll: -p.roll, yaw: -p.yaw}; for (const k of ['hip', 'fA', 'fB', 'hA', 'hB']) q[k] = [-p[k][0], p[k][1]]; for (const k of ['kA', 'kB', 'eA', 'eB']) q[k] = -p[k]; return q; };

/* ================= 1. STREET (0 - 8 s) ================= */
function streetShot(t) {
  const SPEED = 0.72, startX = -0.35, stopX = DOOR_X - 0.12, tStop = (stopX - startX) / SPEED;     // about 6.4 s
  const x = Math.min(stopX, startX + SPEED * t), moving = t < tStop;
  const enter = span(t, 7.15, 8.0), z = lerp(0, -1.4, enter);
  door.rotation.y = span(t, 6.85, 7.3) * 1.35;
  const look = span(t, tStop, tStop + 0.35) * (1 - span(t, 6.95, 7.15));
  let f = FACES.neutral;
  f = mix(f, {...FACES.surprised, px: 0.9}, span(t, 1.7, 1.9) * (1 - span(t, 2.4, 2.7)));       // glances at the busy man
  f = mix(f, {...FACES.smile, px: 0.6}, span(t, 4.5, 4.8) * (1 - span(t, 5.4, 5.7)));            // nods to the chill guy
  f = mix(f, FACES.happy, look);
  const base = enter > 0.01 ? stride(enter * 1.2, 0.9) : stride(startX + SPEED * Math.min(t, tStop), moving ? 1 : 0, {f});
  if (!moving && enter < 0.01) { base.head = -0.12 * look; base.roll = -0.16 * look; base.yaw = lerp(0.85, 0.25, look); base.f = f; }
  sHero.show(enter > 0.01 ? lerp(stopX, DOOR_X, span(t, 7.15, 7.6)) : x, z, t < 7.92);
  sHero.draw((c) => drawPerson(c, CAST.hero, {...base, f}, {shag: 1, blink: blinkAt(t), back: enter > 0.12}));
  // man in a suit hurrying to work
  const sx = 2.55 - 0.78 * t;
  sSuit.show(sx, 0.38, sx > -2);
  sSuit.draw((c) => { c.save(); c.scale(-1, 1); const p = stride(0.95 * t, 1, {f: FACES.busy}); p.spine = 0.1; p.hB = [-0.27, 0.74]; const r = drawPerson(c, CAST.suit, p, {blink: blinkAt(t, 1.2)}); suitcase(c, r.handB[0], r.handB[1], 0.12 * Math.sin(t * 5)); hand(c, r.handB, -1.5); c.restore(); });
  // relaxed guy with headphones
  const cx = 6.6 - 0.46 * t;
  sChill.show(cx, -0.42, true);
  sChill.draw((c) => { c.save(); c.scale(-1, 1); const p = stride(0.5 * t + 0.2, 1, {f: FACES.calm}); p.hA = [0.15, 0.76]; p.hB = [-0.15, 0.74]; p.spine = -0.06; p.roll = 0.12 * Math.sin(t * 5.2); p.head = 0.05 * Math.sin(t * 5.2); drawPerson(c, CAST.chill, p, {}); c.restore();
    for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1, nx = 0.25 + i * 0.09 + Math.sin(u * 7) * 0.05, ny = 1.65 + u * 0.4; c.globalAlpha = 1 - u; shape(c, '#fff', () => c.ellipse(nx, ny, 0.032, 0.024, 0.4, 0, TAU), 0.012); stroke(c, INK, 0.014, () => { c.moveTo(nx + 0.028, ny); c.lineTo(nx + 0.028, ny + 0.1); c.lineTo(nx + 0.07, ny + 0.08); }); c.globalAlpha = 1; } });
  const cam = Math.min(x + 0.18, DOOR_X - 0.02), up = look + enter * 0.5;
  let v = view([cam - 0.1, 1.55, 4.5], [cam, 1.22 + 0.22 * up, 0], 47);
  v = blend(v, view([DOOR_X - 0.1, 1.5, 3.7], [DOOR_X, 1.15, -0.4], 43), span(t, 7.0, 8.0));
  ssun.position.set(cam - 2.2, 3.2, 2.6); ssun.target.position.set(cam, 0.5, -0.4); ssun.target.updateMatrixWorld();
  aim(v); renderer.render(street, camera); finish();
}

/* ================= 2. WELCOME (8 - 12 s) ================= */
function welcomeShot(t) {
  const u = t - 8;
  const walkIn = span(u, 0, 1.7), hx = lerp(-1.35, -0.4, walkIn), moving = u < 1.65;
  const hf = mix(FACES.neutral, FACES.smile, span(u, 1.2, 1.6));
  const hp = stride(hx + 1.35, moving ? 1 : 0, {f: hf});
  if (!moving) { hp.yaw = 0.75; hp.head = Math.sin(clamp((u - 2.7) / 0.6) * Math.PI) * 0.22; }
  hero.show(hx, 0.72); hero.draw((c) => drawPerson(c, CAST.hero, hp, {shag: 1, blink: blinkAt(t)}), 0); hero.draw(() => {}, 1);
  // barber turns to the customer, opens his arms, then shows the chair
  const greet = span(u, 1.0, 1.4) * (1 - span(u, 2.7, 3.0)), show = span(u, 2.8, 3.2);
  let bp = stand(0, {yaw: 0.5, hA: [0.28, 1.0], hB: [-0.25, 0.84], f: FACES.neutral});
  bp = mix(bp, stand(0, {yaw: 0.65, spine: 0.12, hA: [0.52, 1.14], hB: [-0.4, 1.2], eB: -1, f: FACES.happy}), greet);
  bp = mix(bp, stand(0, {yaw: 0.45, spine: 0.14, hA: [0.2, 0.86], hB: [-0.5, 0.98], f: FACES.smile}), show);
  bp.f = talk(bp.f, t, u > 1.3 && u < 2.5); for (const k of ['kA', 'kB', 'eA', 'eB']) bp[k] = stand(0)[k];
  barber.show(0.45, 0.62); barber.draw((c) => { const r = person(c, CAST.barber, bp, 0, -1, {blink: blinkAt(t, 0.7)}); c.save(); c.scale(-1, 1); comb(c, r.handB[0], r.handB[1] - 0.02, 0.5); c.restore(); });
  pair.show(0, 0, false); chair.position.set(0.17, 0, -0.45); chairBlob.position.set(0.2, 0.004, -0.42);
  readerIdle(t); coin.visible = false;
  aim(blend(view([0.1, 1.65, 4.0], [0.0, 1.12, 0.2], 54), view([0.1, 1.62, 3.85], [0.02, 1.14, 0.3], 49), span(u, 0.8, 4)));
  renderer.render(scene, camera); finish();
  bubble('Welcome!', 0.35, 1.78, 0.62, t, 9.25, 10.7);
}

/* ================= 3. HAIRCUT (12 - 18.5 s) ================= */
const SEAT = 0.17;
function cutShot(t) {
  const shag = shagAt(t), done = span(t, 17.25, 17.6), reveal = span(t, 17.4, 17.8);
  chair.position.set(0.17, 0, -0.08); chairBlob.position.set(0.2, 0.004, -0.05);
  hero.show(0, 0, false); barber.show(0, 0, false); coin.visible = false; readerIdle(t);
  const hf = mix(mix(mix(FACES.neutral, FACES.calm, span(t, 12.9, 13.3)), FACES.neutral, span(t, 16.7, 16.95)), FACES.surprised, reveal * (1 - span(t, 18.0, 18.3)));
  const hp = {hip: [SEAT, 0.66], spine: 0, head: 0.03 * Math.sin(t * 1.3), roll: 0.04 * Math.sin(t * 2.1) * (1 - done), yaw: -0.15, fA: [SEAT + 0.13, 0.23], fB: [SEAT - 0.13, 0.23], tA: 0, tB: 0, hA: [SEAT + 0.2, 0.8], hB: [SEAT - 0.2, 0.8], kA: 1, kB: 1, eA: 1, eB: -1, f: hf};
  // barber works round the head
  const side = Math.sin(t * 1.7), snip = SNIPS.some((s) => t > s - 0.08 && t < s + 0.08);
  const reach = [SEAT - 0.2 + 0.12 * side, 1.86 + 0.05 * Math.cos(t * 3.4)];
  const bx = -0.5;
  const bp = mix(stand(bx, {yaw: 0.8, spine: 0.14, hA: reach, hB: [bx - 0.05, 1.05], f: {...FACES.neutral, px: 0.7, mc: 0.6, lid: 0.15}}),
    stand(bx - 0.06, {yaw: 0.35, spine: -0.04, hA: [bx + 0.45, 1.05], hB: [bx - 0.42, 1.28], eB: -1, f: FACES.proud}), done);
  for (const k of ['kA', 'kB', 'eA']) bp[k] = stand(0)[k];
  pair.show(0, 0.2); pair.shadow.position.x = bx;
  pair.draw((c) => {
    const b = drawPerson(c, CAST.barber, bp, {blink: blinkAt(t, 0.7)});
    drawPerson(c, CAST.hero, hp, {seated: true, cape: done < 0.6, shag, blink: blinkAt(t)});
    clippings(c, t, SEAT, 1.33);
    const sx = SEAT - 0.17 + 0.17 * side, sy = 1.74 + 0.03 * Math.cos(t * 3.4);   // snipping at the top of the hair
    if (done < 0.5) { hand(c, [sx - 0.05, sy - 0.02], -0.5, '#dd8a68'); scissors(c, sx + 0.04, sy + 0.01, 0.35 - 0.3 * side, snip ? 0.04 : 0.3); }
    if (done < 0.5) comb(c, b.handB[0] + 0.03, b.handB[1] - 0.02, 0.9);
    if (reveal > 0 && t < 18.3) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 2, x = SEAT + Math.cos(a) * 0.4, y = 1.38 + Math.sin(a) * 0.36, s = 0.045 * Math.abs(Math.sin(t * 7 + i)); shape(c, '#fff7b0', () => { c.moveTo(x, y + s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y - s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y + s); }, 0.006); }
  });
  const wide = view([0.1, 1.65, 3.8], [-0.04, 1.12, 0.1], 48), close = view([0.1, 1.55, 3.4], [-0.03, 1.33, 0.2], 37);
  aim(blend(blend(wide, close, span(t, 12.8, 14.2)), view([0.15, 1.58, 3.5], [0.0, 1.22, 0.2], 41), span(t, 16.9, 17.5)));
  renderer.render(scene, camera); finish();
}

/* ---------- the man waiting on the bench ---------- */
function readerPose(t) {
  const lowered = span(t, 24.15, 24.75), see = span(t, 24.55, 24.95), nod = t > 25.0 && t < 25.6 ? Math.sin((t - 25.0) / 0.6 * Math.PI * 2) * 0.12 : 0, clap = span(t, 25.35, 25.55) * (1 - span(t, 26.85, 27.1));
  const py = lerp(1.17, 0.7, lowered), beat = Math.abs(Math.sin((t - 25.5) * Math.PI * 3.1));
  let f = mix(mix(FACES.read, FACES.surprised, see), {...FACES.impressed, px: -0.8}, span(t, 24.95, 25.2)); f = mix(f, {...FACES.smile, px: -0.8}, span(t, 25.6, 26.0));
  const p = {hip: [0, 0.57], spine: 0.02, head: nod, roll: 0, yaw: lerp(0, -0.95, see), fA: [0.12, 0.035], fB: [-0.12, 0.035], tA: 0, tB: 0,
    hA: mix([0.29, py - 0.1], [0.035 + 0.11 * beat, 0.88], clap), hB: mix([-0.29, py - 0.1], [-0.035 - 0.11 * beat, 0.88], clap), kA: 1, kB: 1, eA: clap > 0.5 ? 1 : -1, eB: clap > 0.5 ? -1 : 1, f};
  return {p, py, lowered, clap, beat};
}
function readerIdle(t) {
  const s = readerPose(t);
  reader.group.rotation.y = -0.28; reader.show(1.35, 0.2); reader.shadow.position.set(0, 0.006, 0);
  for (const side of [0, 1]) reader.draw((c) => {
    const r = drawPerson(c, CAST.reader, s.p, {seated: true, blink: blinkAt(t, 2)});
    // when he claps, the paper rests on his lap
    const y = lerp(s.py, 0.55, s.clap);
    paper(c, 0, y, lerp(0, -0.06, s.lowered));
    if (s.clap > 0.5) { r.near(); r.drawFar(); if (s.beat < 0.25) for (const a of [-0.9, 0, 0.9]) stroke(c, '#fff2a0', 0.016, () => { c.moveTo(Math.sin(a) * 0.09, 0.9 + Math.cos(a) * 0.09); c.lineTo(Math.sin(a) * 0.15, 0.9 + Math.cos(a) * 0.15); }); }
    else { hand(c, [0.29, y - 0.1], 2.6); hand(c, [-0.29, y - 0.1], 0.5); }
  }, side);
}

/* ================= 4-6. MIRROR, READER, BLUSH (18.5 - 28.8 s) ================= */
const MIRROR = view([-1.0, 2.02, 2.3], [0.03, 1.5, -1.95], 31);
const NEWS = view([0.75, 1.35, 2.7], [1.35, 1.16, 0.2], 23), READ = view([0.6, 1.4, 3.0], [1.33, 1.04, 0.2], 33);
const SHY = view([0.0, 1.55, 3.5], [-0.36, 1.2, 0.5], 35), COIN = view([0.0, 1.55, 3.9], [0.0, 1.2, 0.5], 50);
function mirrorShots(t) {
  const turned = t > 22.9;                       // he turns round while the camera is looking at the bench
  chair.position.set(turned ? -0.1 : -1.75, 0, turned ? -0.75 : -0.1); chairBlob.position.set(chair.position.x + 0.03, 0.004, chair.position.z + 0.03);
  pair.show(0, 0, false); coin.visible = false; readerIdle(t);
  const touch = span(t, 19.3, 19.8) * (1 - span(t, 21.2, 21.6));
  const mf = mix(mix(FACES.neutral, FACES.surprised, span(t, 18.7, 19.0)), FACES.happy, span(t, 19.8, 20.2));
  const front = stand(0, {yaw: Math.sin(t * 2.2) * 0.35 * span(t, 19.4, 20), roll: 0.06 * Math.sin(t * 2.2), hA: mix([0.2, 0.82], [0.27, 1.5], touch), eA: -1, f: mf});
  if (!turned) {
    hero.show(-0.3, -0.45);
    hero.draw((c) => drawPerson(c, CAST.hero, flipX(front), {back: true, shag: 0}), 0);
    hero.draw((c) => drawPerson(c, CAST.hero, front, {shag: 0, blink: blinkAt(t)}), 1);
    barber.show(0, 0, false);
  } else {
    const rub = Math.sin(t * 9) * 0.025;
    const shy = stand(0, {yaw: 0.3, head: 0.12, roll: 0.14, hA: [0.2 + rub, 1.5], eA: -1, hB: [-0.16, 0.86], f: mix(FACES.neutral, FACES.shy, span(t, 27.5, 28.1))});
    hero.show(-0.4, 0.5); hero.draw((c) => drawPerson(c, CAST.hero, shy, {shag: 0, blink: blinkAt(t)}), 0); hero.draw(() => {}, 1);
    const bx = lerp(0.95, 0.42, span(t, 28.0, 28.8));
    const bp = stride(0.95 - bx, t > 28.0 && t < 28.75 ? 1 : 0, {f: FACES.smile}); if (t >= 28.75) bp.yaw = 0.7;
    barber.show(bx, 0.5, t >= 28.0); barber.draw((c) => person(c, CAST.barber, bp, 0, -1, {blink: blinkAt(t, 0.7)}));
  }
  let v = blend(view([-1.05, 2.05, 2.45], [-0.05, 1.5, -1.95], 36), MIRROR, span(t, 18.5, 20.5));
  v = blend(v, NEWS, span(t, 21.55, 22.9));                 // camera turns from the mirror to the reader, no cut
  v = blend(v, READ, span(t, 23.9, 24.5));
  v = blend(v, SHY, span(t, 26.95, 28.0));                  // and turns back
  aim(v); renderer.render(scene, camera); finish();
}

/* ================= 7. THE COIN (28.8 - 34.5 s) ================= */
const FLIP = 30.2, CATCH = 31.45;
function coinShot(t) {
  chair.position.set(-0.1, 0, -0.75); chairBlob.position.set(-0.07, 0.004, -0.72); pair.show(0, 0, false); readerIdle(t);
  const HX = -0.4, BX = 0.42;
  // customer: hand to pocket, offers coin, flicks it, then waves
  const calm = span(t, 28.8, 29.15);                       // lower the hand from the head instead of snapping
  let hp = mix(stand(0, {yaw: 0.3, head: 0.12, roll: 0.14, hA: [0.2 + Math.sin(t * 9) * 0.025, 1.5], hB: [-0.16, 0.86], f: FACES.shy}), stand(0, {yaw: 0.55, roll: 0.06, hA: [0.22, 0.86], f: FACES.shy}), calm);
  hp = mix(hp, stand(0, {yaw: 0.6, hA: [0.06, 0.78], f: FACES.shy}), span(t, 28.85, 29.2));
  hp = mix(hp, stand(0, {yaw: 0.65, hA: [0.34, 1.05], f: FACES.smile}), span(t, 29.35, 29.8));
  hp = mix(hp, stand(0, {yaw: 0.6, hA: [0.36, 1.2], f: FACES.smile}), span(t, FLIP - 0.12, FLIP));
  hp = mix(hp, stand(0, {yaw: 0.65, hA: [0.24, 0.9], f: FACES.smile}), span(t, 30.5, 30.9));
  const wave = span(t, 33.5, 33.8); hp = mix(hp, stand(0, {yaw: 0.45, hA: [0.38 + Math.sin(t * 11) * 0.05, 1.42], f: FACES.happy}), wave);
  hp.kA = hp.kB = 1; hp.eB = -1; hp.eA = wave > 0.5 || calm < 0.5 ? -1 : 1;
  if (t > 30.3 && t < CATCH) { hp.head = -0.1; hp.roll = -0.12; hp.f = {...FACES.smile, py: 0.8}; }
  // barber (mirrored, so +x in his pose is towards the customer)
  let bp = stand(0, {yaw: 0.7, hA: [0.22, 0.84], f: FACES.smile});
  bp = mix(bp, stand(0, {yaw: 0.6, head: -0.12, roll: -0.15, hA: [0.36, 1.28], f: {...FACES.surprised, py: 0.8}}), span(t, 30.7, 31.3));
  bp = mix(bp, stand(0, {yaw: 0.5, roll: 0.05, hA: [0.28, 1.16], f: {...FACES.happy}}), span(t, CATCH, CATCH + 0.2));
  bp = mix(bp, stand(0, {yaw: 0.4, hA: [0.09, 0.98], f: FACES.smile}), span(t, 31.95, 32.35));     // into the vest pocket
  const bow = span(t, 32.5, 32.85) * (1 - span(t, 33.55, 33.95));
  bp = mix(bp, stand(0, {yaw: 0.75, spine: 0.3, head: 0.22, roll: 0.06, hip: [0.04, 0.76], hA: [0.14, 0.84], hB: [-0.3, 0.95], f: FACES.proud}), bow);
  bp.f = talk(bp.f, t, t > 32.75 && t < 33.6); bp.kA = bp.kB = 1; bp.eA = 1; bp.eB = -1;
  hero.show(HX, 0.5); hero.draw((c) => { const r = drawPerson(c, CAST.hero, hp, {shag: 0, blink: blinkAt(t)}); if (r) c.save(), c.restore(); }, 0); hero.draw(() => {}, 1);
  barber.show(BX, 0.5); barber.draw((c) => { person(c, CAST.barber, bp, 0, -1, {blink: blinkAt(t, 0.7)}); });
  // the coin itself is a real 3D object
  const from = [HX + 0.43, 1.25], to = [BX - 0.41, 1.33];
  coin.visible = t > 29.15 && t < 32.3; coin.scale.setScalar(1.4);
  if (t < FLIP) coin.position.set(HX + hp.hA[0] + 0.07, hp.hA[1] + 0.05, 0.57);
  else if (t < CATCH) { const u = (t - FLIP) / (CATCH - FLIP); coin.position.set(lerp(from[0], to[0], u), lerp(from[1], to[1], u) + 4 * 0.72 * u * (1 - u), 0.57); }
  else coin.position.set(BX - bp.hA[0] - 0.05, bp.hA[1] + 0.04, 0.57);
  coin.rotation.set(t > FLIP && t < CATCH ? (t - FLIP) * 17 : 0, t < FLIP || t >= CATCH ? Math.sin(t * 3) * 0.5 : 0.35, 0);
  if (t > 32.15) coin.scale.setScalar(1.4 * (1 - span(t, 32.15, 32.3) * 0.9));
  const follow = t > FLIP && t < CATCH ? Math.sin((t - FLIP) / (CATCH - FLIP) * Math.PI) : 0;
  let v = blend(SHY, COIN, span(t, 28.8, 29.6));
  v = view(v.pos, [v.tgt[0], v.tgt[1] + follow * 0.28, v.tgt[2]], v.fov - follow * 6);
  v = blend(v, view([0.05, 1.55, 3.75], [0.05, 1.2, 0.5], 46), span(t, 32.4, 33.2));
  aim(v); renderer.render(scene, camera); finish();
  // sparkle where it is caught
  if (t > CATCH && t < CATCH + 0.4) { const p = coin.position.clone().project(camera), k = (t - CATCH) / 0.4; o.save(); o.translate((p.x + 1) / 2 * out.width, (1 - p.y) / 2 * out.height); o.strokeStyle = `rgba(255,240,150,${1 - k})`; o.lineWidth = 9 * SCALE; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; o.beginPath(); o.moveTo(Math.cos(a) * (50 + 70 * k) * SCALE, Math.sin(a) * (50 + 70 * k) * SCALE); o.lineTo(Math.cos(a) * (85 + 90 * k) * SCALE, Math.sin(a) * (85 + 90 * k) * SCALE); o.stroke(); } o.restore(); }
  bubble('Thank you!', 0.2, 1.72, 0.5, t, 32.7, 34.3);
}

window.frame = (t) => {
  if (t < 8) streetShot(t); else if (t < 12) welcomeShot(t); else if (t < 18.5) cutShot(t); else if (t < 28.8) mirrorShots(t); else coinShot(t);
  const fade = Math.max(0, span(t, 8.0 - 0.18, 8.0) * (1 - span(t, 8.0, 8.2)));
  if (fade > 0) { o.fillStyle = `rgba(20,8,30,${fade})`; o.fillRect(0, 0, out.width, out.height); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.frame(0);
document.body.replaceChildren(out);
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS;
window.done = true;
