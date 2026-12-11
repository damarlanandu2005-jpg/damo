// w26 v2: full rooms, characters that walk, sit and hold things, one camera that follows the story.
//   node film.js --plates DIR (--still t,t,.. OUTDIR | --range A B out.mp4)
'use strict';
const fs = require('fs'), path_ = require('path'), { spawn } = require('child_process');
const { createCanvas, loadImage, R, W, H, FPS, F, HZ, CZ, U, INK, clamp, lerp, sm, rnd, track, blob, oval, text, walkPose, path, reach } = require('./lib.js');
const { drawStreet, loadStreet } = require('./street2d.js');
const { drawCat } = require('./cat.js');
const TL = require('../timeline.json');
const SPEED = 1.2;                              // story seconds per video second (narration is sped up to match)
// holds: the story and narration pause at h.t while a character says a short line (h.dur video seconds)
const HOLDS = require('../holds.json');
const END = Math.ceil(((TL.duration + 0.25) / SPEED + HOLDS.reduce((n, h) => n + h.dur, 0)) * FPS) / FPS;
const clock = T => { let acc = 0; for (const h of HOLDS) { const s = h.t / SPEED + acc; if (T < s) break; if (T < s + h.dur) return { t: h.t, hold: h, k: T - s }; acc += h.dur; } return { t: (T - acc) * SPEED }; };
let MEME = null;
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const DIR = opt('--plates', '/tmp/w26v2');

// ------------------------------------------------------------------ plates and projection
const PL = {};
async function loadPlates() {
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json'))) {
    const id = f.slice(0, -5), m = JSON.parse(fs.readFileSync(`${DIR}/${f}`));
    PL[id] = { ...m, bg: await loadImage(`${DIR}/${id}.png`), front: m.front ? await loadImage(`${DIR}/${id}_front.png`) : null };
  }
  await loadStreet(`${DIR}/street`);
}
let pw = 2200;                                            // width of the current plate
const P = (X, Z, d) => [pw / 2 + F * X / d, HZ + F * (CZ - Z) / d];
const ppm = d => F / d;

// ------------------------------------------------------------------ characters
const lay = createCanvas(W, H), l = lay.getContext('2d');
let VIEW = { s: 1, ox: 0, oy: 0 };
const setView = c => c.setTransform(VIEW.s, 0, 0, VIEW.s, VIEW.ox, VIEW.oy);
const heads = {};
// o: {x, d, z (feet height), pose, lie: -1|1, clip: [x0,y0,x1,y1] plate rect, tint, hold(c, S), shadow}
function man(c, who, o) {
  if (MEME && who === MEME.h.who) o = { ...o, pose: { ...o.pose, talk: MEME.h.env[Math.min(MEME.h.env.length - 1, Math.round(MEME.k * FPS))], ...(MEME.h.face ? { face: MEME.h.face } : {}) } };
  const [x, y] = P(o.x, o.z || 0, o.d), k = 1.5 / o.d;
  if (o.shadow !== false && !o.lie && !o.clip && !o.z) {
    c.save(); setView(c); c.translate(x, y + 2); c.scale(1, 0.2);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 640 * k); g.addColorStop(0, 'rgba(20,6,40,.55)'); g.addColorStop(1, 'rgba(20,6,40,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 640 * k, 0, 7); c.fill(); c.restore();
  }
  const S = R.solve(o.pose);
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H);
  setView(l); l.translate(x, y); if (o.lie) l.rotate(o.lie * Math.PI / 2); l.scale(k, k);
  R.paint(l, R.person(who), { ...o.pose }, 0, { ground: false });
  if (o.hold) o.hold(l, S);
  if (o.tint) { l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-atop'; l.fillStyle = o.tint; l.fillRect(0, 0, W, H); }
  c.save(); if (o.clip) { setView(c); c.beginPath(); c.rect(o.clip[0], o.clip[1], o.clip[2] - o.clip[0], o.clip[3] - o.clip[1]); c.clip(); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(lay, 0, 0); c.restore();
  let hx = S.head[0] * k, hy = S.head[1] * k;
  if (o.lie) [hx, hy] = [-o.lie * hy, o.lie * hx];
  const h = { x: VIEW.ox + (x + hx) * VIEW.s, y: VIEW.oy + (y + hy) * VIEW.s, r: 330 * k * VIEW.s };
  heads[who] = h; return h;
}
// rig coordinates of a world point, for a character standing at (x, d)
const rig = (o, X, Z, d) => { const [u, v] = P(X, Z, d), [x, y] = P(o.x, o.z || 0, o.d), k = 1.5 / o.d; return [(u - x) / k, (v - y) / k]; };
const handTo = (o, pose, hand, X, Z, d, amount = 1) => { const [tx, ty] = rig(o, X, Z, d); return reach(pose, hand, tx, ty, amount); };
const DEF = R.P({});
const oneHand = (o, pose, X, Z, d, amount = 1) => {            // side view: near arm reaches, the other hangs
  const near = pose.yaw > 0 ? 'L' : 'R', far = near === 'L' ? 'R' : 'L';
  return handTo(o, { ...pose, ['w' + far]: DEF['w' + far], ['g' + far]: 'rest', ['g' + near]: 'grip' }, near, X, Z, d, amount);
};
const talkAt = (t, lines) => TL.words.some(w => lines.includes(w.line) && t >= w.t0 && t < w.t1) ? 0.25 + 0.7 * Math.abs(Math.sin(t * 17)) : 0;
const asleep = (o = {}) => R.P({ face: 'sleep', ...o });
const breathe = t => Math.sin(t * 2.4) * 8;
// sleepwalker: eyes shut, arms out
function sleepwalk(w, t) {
  const arms = w.side ? { wL: [w.dirx * 440, -1100], wR: [w.dirx * 510, -1160] } : { wL: [-300, -1000], wR: [420, -1060] };
  if (!w.moving) return asleep({ ...arms, wL: [-300, -990], wR: [420, -1050], gL: 'open', gR: 'open', dy: breathe(t), tilt: 0.08 + Math.sin(t * 2) * 0.03 });
  return { ...walkPose(w.ph, w.side, w.dirx, { face: 'sleep', tilt: 0.08 }), ...arms, back: !w.side && w.away };
}
const awake = (w, t, face, o = {}) => w.moving
  ? { ...walkPose(w.ph, w.side, w.dirx, { face }), back: !w.side && w.away, ...o }
  : R.P({ face, dy: breathe(t), ...o });

// ------------------------------------------------------------------ things (drawn flat, like the characters; metres -> plate px)
function plateOfRice(c, X, d, Z, o = {}) {
  const [x, y] = P(X, Z, d), m = ppm(d);
  oval(c, x, y, 0.18 * m, 0.045 * m, '#dfe6ee', 5); oval(c, x, y - 2, 0.145 * m, 0.032 * m, '#f6f9fc', 2.5);
  if (o.rice !== false) {
    blob(c, '#fffbee', 5, q => { q.moveTo(x - 0.1 * m, y); q.bezierCurveTo(x - 0.08 * m, y - 0.1 * m, x + 0.08 * m, y - 0.1 * m, x + 0.1 * m, y); q.quadraticCurveTo(x, y + 0.025 * m, x - 0.1 * m, y); });
    for (let i = 0; i < 18; i++) oval(c, x + (rnd(i) - 0.5) * 0.14 * m, y - rnd(i + 20) * 0.055 * m, 4, 2.4, i % 4 ? '#e8dec0' : '#2e8a2a', 0, rnd(i) * 3);
  } else for (let i = 0; i < 9; i++) oval(c, x + (rnd(i) - 0.5) * 0.2 * m, y + (rnd(i + 5) - 0.5) * 0.03 * m, 4, 2.4, '#fffbee', 1.5, rnd(i) * 3);
  for (let i = 0; i < (o.pickle || 0); i++) { blob(c, '#c81c10', 4, q => q.roundRect(x + (0.045 + i * 0.045) * m, y - 0.055 * m + i * 8, 0.045 * m, 0.032 * m, 6)); oval(c, x + (0.062 + i * 0.045) * m, y - 0.044 * m + i * 8, 5, 3, '#f8b020'); }
}
function bowl(c, x, y, m, kind) {                        // x, y = bottom centre, m = px per metre
  blob(c, '#c9d3de', 6, q => { q.moveTo(x - 0.12 * m, y - 0.11 * m); q.bezierCurveTo(x - 0.12 * m, y + 0.015 * m, x + 0.12 * m, y + 0.015 * m, x + 0.12 * m, y - 0.11 * m); });
  oval(c, x, y - 0.11 * m, 0.12 * m, 0.032 * m, '#eef3f8', 5);
  oval(c, x, y - 0.112 * m, 0.095 * m, 0.022 * m, '#fffdf4', 2);
  if (kind === 'rice') { blob(c, '#fff6da', 5, q => { q.moveTo(x - 0.095 * m, y - 0.112 * m); q.bezierCurveTo(x - 0.06 * m, y - 0.19 * m, x + 0.06 * m, y - 0.19 * m, x + 0.095 * m, y - 0.112 * m); }); for (let i = 0; i < 12; i++) oval(c, x + (rnd(i) - 0.5) * 0.12 * m, y - (0.12 + rnd(i + 3) * 0.035) * m, 3.5, 2, '#e0d4b0', 0, rnd(i) * 3); }
  oval(c, x - 0.07 * m, y - 0.06 * m, 0.012 * m, 0.03 * m, 'rgba(255,255,255,.8)', 0, 0.3);
}
const bowlAt = (c, X, Z, d, kind) => { const [x, y] = P(X, Z, d); bowl(c, x, y, ppm(d), kind); };
const heldBowl = kind => (c, S) => { const x = (S.handL[0] + S.handR[0]) / 2, y = (S.handL[1] + S.handR[1]) / 2; bowl(c, x, y + 40, 1600, kind); };
function jaadi(c, x, y) {                               // centred between the hands, rig units
  blob(c, '#efe0bc', 14, q => { q.moveTo(x - 150, y - 40); q.bezierCurveTo(x - 260, y + 40, x - 240, y + 220, x - 120, y + 250); q.lineTo(x + 120, y + 250); q.bezierCurveTo(x + 240, y + 220, x + 260, y + 40, x + 150, y - 40); });
  blob(c, '#7a2c0c', 14, q => q.roundRect(x - 160, y - 110, 320, 90, 30));
  blob(c, '#c81414', 14, q => q.ellipse(x, y - 125, 190, 60, 0, 0, 7));
  oval(c, x - 90, y + 40, 34, 70, 'rgba(255,255,255,.6)', 0, 0.3);
}
function phoneInHand(c, S) { const [x, y] = S.handR; blob(c, '#1c1e28', 12, q => q.roundRect(x - 80, y - 190, 160, 260, 30)); blob(c, '#7ad8ff', 0, q => q.roundRect(x - 62, y - 168, 124, 200, 14)); }
function sparkle(c, x, y, r, al) { if (r <= 0) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = al; c.fillStyle = '#fff8d8'; c.translate(x, y); c.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.16 : r, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); c.restore(); }
function steam(c, x, y, t, s) { c.save(); c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const ph = (t * 0.45 + k / 3) % 1; c.strokeStyle = `rgba(245,248,255,${0.3 * Math.sin(ph * Math.PI)})`; c.lineWidth = 11 * s; c.beginPath(); for (let i = 0; i <= 10; i++) { const q = i / 10; c.lineTo(x + (k - 1) * 34 * s + Math.sin(q * 7 + t * 2.4 + k * 2) * 12 * s, y - (ph * 55 + q * 90) * s); } c.stroke(); } c.restore(); }
// door seen in a wall: dark or lit opening plus a leaf that swings away from its hinge
function door(c, x0, x1, h, d, open, colour, inside) {
  const [a, b] = P(x0, h, d), [e, f] = P(x1, 0, d), w = e - a, hh = f - b;
  const g = c.createRadialGradient(a + w / 2, b + hh * 0.3, 10, a + w / 2, b + hh * 0.4, hh * 0.8); g.addColorStop(0, '#ffe3a0'); g.addColorStop(0.55, '#c87c3c'); g.addColorStop(1, '#45243a');
  c.fillStyle = g; c.fillRect(a, b, w, hh);
  const lw = w * lerp(1, 0.15, open), inset = open * hh * 0.05;
  c.beginPath(); c.moveTo(a, b); c.lineTo(a + lw, b + inset); c.lineTo(a + lw, f - inset); c.lineTo(a, f); c.closePath(); c.fillStyle = colour; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  for (const [py, ph] of [[0.07, 0.38], [0.52, 0.4]]) { c.lineWidth = 4; c.strokeStyle = 'rgba(28,12,18,.55)'; c.strokeRect(a + lw * 0.14, b + hh * py + inset * 0.5, lw * 0.72, hh * ph - inset); }
  const kx = a + lw * 0.8, ky = f - hh * 0.4; blob(c, '#ffd75a', 4, q => q.roundRect(kx - 26, ky - 6, 34, 12, 6)); oval(c, kx + 6, ky, 8, 8, '#ffd75a', 4);
  if (inside) inside([a, b, e, f]);
}
const rectOf = (x0, x1, h, d) => { const [a, b] = P(x0, h, d), [e, f] = P(x1, 0, d); return [a, b, e, f + 6]; };

// ------------------------------------------------------------------ screen-space effects
const zzz = (c, h, t) => { if (!h) return; for (let k = 0; k < 3; k++) { const ph = (t * 0.55 + k / 3) % 1; c.globalAlpha = Math.sin(ph * Math.PI); text(c, 'Z', h.x + h.r * 0.8 + ph * 80, h.y - h.r * 0.7 - ph * 130, 36 + ph * 40, '#cfe4ff', 11); } c.globalAlpha = 1; };
function shock(c, h, t, k) { if (!h) return; c.save(); c.strokeStyle = '#ffe23a'; c.lineWidth = 14; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 6), r0 = h.r * 1.4, r1 = r0 + 20 + 45 * k + 8 * Math.sin(t * 20 + i); c.beginPath(); c.moveTo(h.x + Math.cos(a) * r0, h.y + Math.sin(a) * r0); c.lineTo(h.x + Math.cos(a) * r1, h.y + Math.sin(a) * r1); c.stroke(); } c.restore(); }
function dream(c, u, t, food) {
  if (u <= 0) return; const k = sm(u);
  c.save(); c.translate(660, 560); c.scale(k, k);
  for (const [dx, dy, r] of [[-190, 235, 16], [-140, 190, 28]]) oval(c, dx, dy, r, r, '#fff', 7);
  const puffs = [[-110, 0, 105], [0, -50, 135], [130, -10, 110], [60, 55, 120], [-50, 60, 105]];
  for (const [dx, dy, r] of puffs) oval(c, dx, dy, r + 7, r + 7, INK);
  for (const [dx, dy, r] of puffs) oval(c, dx, dy, r, r, '#fffdf8');
  if (!food) { for (let i = 0; i < 6; i++) blob(c, ['#e8c860', '#d84a3c', '#3a8ac8'][i % 3], 6, q => q.roundRect(-95 + (i % 2) * 12, 60 - i * 32, 180, 28, 6)); text(c, '!!', 130, 20, 84, '#e03020', 0); }
  else { bowl(c, 0, 70, 950, 'rice'); sparkle(c, 110, -60, 36, 1); }
  c.restore();
}

// ------------------------------------------------------------------ camera: keys [t, X, depth, zoom, height]
const out = createCanvas(W, H), g = out.getContext('2d');
function camera(t, keys, early = 0.7) {   // early < 1: reach the next key sooner, then hold; 1 where a walker is followed
  const at = i => { let j = 1; while (j < keys.length - 1 && i >= keys[j][0]) j++; const a = keys[j - 1], b = keys[j], u = sm((i - a[0]) / (early * (b[0] - a[0]) || 1)); return [1, 2, 3, 4].map(n => lerp(a[n] ?? 0.55, b[n] ?? 0.55, u)); };  // move early, then hold
  const [X, d, z, Z] = at(t), [u, v] = P(X, Z, d);
  const cx = clamp(u, 540 / z, pw - 540 / z), cy = clamp(v - 130 / z, 960 / z, H - 960 / z);
  VIEW = { s: z, ox: 540 - cx * z, oy: 960 - cy * z };
}
function room(id) { const p = PL[id]; pw = p.w; return p; }
const back = (p) => { setView(g); g.drawImage(p.bg, 0, 0, p.w, H); };
const front = (p) => { if (p.front) { setView(g); g.drawImage(p.front, 0, 0, p.w, H); } };

// ------------------------------------------------------------------ the cat (a side joke, not part of the script)
const NAP = [1.28, 5.62], OFF = [1.55, 5.66], FAR = [-0.98, 4.58], STEP1 = 44.65, STEP2 = 77.5;
const away = path([[80.3, 1.55, 5.66], [80.7, 1.0, 4.58], [82.4, -0.98, 4.58]]);
const back1 = path([[50.7, 1.55, 5.66], [51.6, 1.28, 5.62]]);
const jump = (t, t0) => { const u = clamp((t - t0) / 0.45); return { x: lerp(NAP[0], OFF[0], sm(u)), d: lerp(NAP[1], OFF[1], u), z: Math.sin(u * Math.PI) * 0.34 }; };
function catAt(t) {
  const nap = { x: NAP[0], d: NAP[1], z: 0, dir: 1, pose: 'sleep' };
  for (const [s, a, b] of [[STEP1, 42.45, 50.7], [STEP2, 75.0, 99.9]]) {
    if (t < a || t >= b) continue;
    if (t < s) return { ...nap, stretch: s };
    if (t < s + 0.45) return { ...jump(t, s), dir: -1, pose: 'shock', stretch: t < s + 0.13 ? s : null };
    const cross = { x: OFF[0], d: OFF[1], z: 0, dir: -1 };
    if (s === STEP1) return { ...cross, pose: t < 46.7 ? 'angry' : 'sit' };
    if (t < 80.3) return { ...cross, pose: t < 79.2 ? 'angry' : 'sit' };
    const w = away(t);
    if (t < 82.4) return { x: w.x, d: w.d, z: 0, dir: -1, pose: 'walk' };
    return { x: FAR[0], d: FAR[1], z: 0, dir: -1, pose: 'sleep', far: true };
  }
  if (t >= 50.7 && t < 51.6) { const w = back1(t); return { x: w.x, d: w.d, z: 0, dir: -1, pose: 'walk' }; }
  return nap;
}
// the stepped-on tail ends exactly under the walker's right shoe
const shoe = {};
function cat(t, part, dim) {
  const k = catAt(t), [x, y] = P(k.x, k.z, k.d), s = ppm(k.d) / 1000 * 1.05;
  let tip = null;
  if (k.stretch) { const f = shoe[k.stretch], [u, v] = P(f[0], 0, f[1]); tip = [(u - x) / s * k.dir, (v - y) / s - 20]; }
  setView(g);
  if (part === 'body' && !k.z) oval(g, x, y, 0.27 * ppm(k.d), 0.05 * ppm(k.d), 'rgba(30,8,30,.3)');
  g.save(); g.translate(x, y); g.scale(s * k.dir, s);
  if (dim) g.filter = 'brightness(0.72) saturate(0.85)';
  drawCat(g, part, k.pose, t, tip);
  g.restore();
  return { ...k, u: x, v: y, s: ppm(k.d) };
}
function catFx(t, c) {                                               // Z's, sound words, anger mark, dust at the step
  const [u, v] = P(c.x, c.z, c.d), k = { ...c, u, v, s: ppm(c.d) };
  setView(g);
  if (k.pose === 'sleep') for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i / 2) % 1; g.globalAlpha = Math.sin(ph * Math.PI); text(g, 'z', k.u + k.dir * (0.2 * k.s) + k.dir * ph * 30, k.v - 0.24 * k.s - ph * 70, 30 + ph * 26, '#cfe4ff', 9); g.globalAlpha = 1; }
  for (const s of [STEP1, STEP2]) if (t >= s && t < s + 0.85) {
    const [u, v] = P(shoe[s][0], 0, shoe[s][1]), a = (t - s) / 0.85;
    if (a < 0.45) { g.save(); g.strokeStyle = '#fff3a0'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const an = Math.PI * (1.05 + i * 0.18), r = 38 + a * 90; g.beginPath(); g.moveTo(u + Math.cos(an) * r, v - 18 + Math.sin(an) * r * 0.7); g.lineTo(u + Math.cos(an) * (r + 34), v - 18 + Math.sin(an) * (r + 34) * 0.7); g.stroke(); } g.restore(); }
    text(g, 'మ్యావ్!!', k.u - 20 + Math.sin(t * 50) * 6, k.v - 0.55 * k.s - a * 25, 78, '#ffe23a', 18);
  }
  if (k.pose === 'angry' || k.pose === 'sit') { const mx = k.u + 40, my = k.v - 0.5 * k.s, q = 20 + 4 * Math.sin(t * 14); g.save(); g.lineCap = 'round'; for (const [w, col] of [[17, INK], [8, '#ff3a30']]) { g.strokeStyle = col; g.lineWidth = w; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.beginPath(); g.moveTo(mx + a * q, my + b * 6); g.quadraticCurveTo(mx + a * 6, my + b * 6, mx + a * 6, my + b * q); g.stroke(); } } g.restore(); }
}

// =================================================================== scenes
const SIT = { x: -0.08, d: 5.38 }, TABLE = 0.5;
const eating = (t, o, extra = {}) => {                     // spoonful from plate to mouth
  const c = (t * 0.85) % 1, up = c < 0.45 ? sm(c / 0.45) : c < 0.65 ? 1 : 1 - sm((c - 0.65) / 0.35);
  const [px, py] = rig(o, -0.1, TABLE + 0.04, 4.9);
  let pose = asleep({ sit: 1, gR: 'grip', gL: 'rest', wL: [-330, -900], wR: [250, -880], talk: c > 0.45 && c < 0.65 ? 0.7 : c >= 0.65 ? Math.abs(Math.sin(t * 18)) * 0.25 : 0, nod: up * 12, tilt: Math.sin(t * 1.7) * 0.05, ...extra });
  pose = reach(pose, 'R', lerp(px, 90, up), lerp(py, -1290, up));
  return { pose, hold: c > 0.1 && c < 0.55 ? (cc, S) => { oval(cc, S.handR[0] - 5, S.handR[1] - 55, 58, 44, '#fffbee', 12); } : null };
};
const tableSet = (c, t, o = {}) => { setView(c); plateOfRice(c, -0.08, 4.9, TABLE, o); if (o.bowls !== false) { bowlAt(c, -0.4, TABLE, 4.95); bowlAt(c, 0.3, TABLE, 5.0, 'rice'); } };

// ---- 0.00 "this boy walks in his sleep ... at 1 AM he opens his door and goes out"
const nightWalk = path([[0, -0.75, 4.75], [1.7, 0.5, 4.7], [3.2, -0.35, 4.7], [3.9, -0.2, 4.7], [4.35, 0.3, 4.75], [5.0, 1.05, 6.05]]);
const nightOut = path([[5.5, 1.05, 6.05], [5.95, 1.3, 6.7]]);
function opening(t) {
  const p = room('bed');
  camera(t, [[0, -0.7, 4.75, 2.7, 1.0], [0.75, -0.3, 4.73, 2.5, 1.0], [1.3, 0.2, 4.7, 1.35, 0.65], [1.7, 0.4, 4.7, 1.45, 0.65], [3.15, -0.25, 4.7, 1.3, 0.65], [3.8, 1.2, 6.4, 2.0, 2.3], [4.4, 1.2, 6.4, 2.1, 2.3], [4.85, 0.9, 5.8, 1.45, 0.7], [5.9, 1.1, 6.2, 1.75, 0.75]]);
  back(p); setView(g);
  const open = sm((t - 5.45) / 0.35), o = { x: 1.05, d: 6.05 };
  door(g, 0.85, 1.65, 2.05, 6.4, open, '#a8442c', rc => { if (t >= 5.5) { const w = nightOut(t); if (w.d > 6.38) man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t), clip: rc }); } });
  front(p);
  if (t < 5.0) { const w = nightWalk(t); man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  else if (t < 5.5) {                                      // his own hand opens the latch
    const slide = sm((t - 5.25) / 0.2), pose = handTo(o, asleep({ yaw: 0.4, gR: 'grip', wL: [-300, -900], wR: [400, -1100] }), 'R', 1.44 - slide * 0.13, 0.82, 6.4, sm((t - 5.0) / 0.22));
    man(g, 'mani', { ...o, pose });
  } else { const w = nightOut(t); if (w.d <= 6.38) man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 3.3) zzz(g, heads.mani, t);
  if (t > 3.65 && t < 4.55) { g.save(); g.translate(540, 1250); g.scale(1 + 0.04 * Math.sin(t * 9), 1); text(g, '1:00 AM', 0, 0, 120, '#ff5a3c'); g.restore(); }
}
const lying = t => ({ x: 0.0, d: 5.35, z: 0.52, lie: -1, pose: asleep({ dy: 0, talk: 0.1 + 0.1 * Math.sin(t * 2.4), wL: [-330, -760], wR: [330, -760] }) });
const sitUp = (t, u) => ({ x: -0.85, d: 5.32, z: 0.08, clip: [-9999, -9999, 9999, P(0, 0.56, 4.9)[1]], pose: asleep({ dy: lerp(520, 0, sm(u)), tilt: lerp(-0.3, 0.06, sm(u)), wL: [-420, -1000], wR: [420, -1040], gL: 'open', gR: 'open' }) });
// ---- 5.90 the street (approved sample), then 10.45 the fridge and the first bite
function street(t) { g.setTransform(1, 0, 0, 1, 0, 0); drawStreet(g, track(t, [[5.9, 4.45], [6.35, 5.2], [7.0, 6.5], [9.4, 10.0], [10.45, 11.35]])); }
function preview(t) {
  const open = t > 10.85, p = room(t < 10.85 ? 'k_night' : 'k_open');
  camera(t, [[10.45, 0.9, 5.8, 1.45, 0.65], [11.2, 0.95, 5.8, 1.55, 0.65], [11.75, -0.08, 5.38, 1.4, 0.7], [13.3, -0.08, 5.38, 1.65, 0.72], [14.9, -0.08, 5.38, 1.9, 0.78]]);
  back(p);
  if (t < 11.45) {
    const o = { x: 0.82, d: 5.75 }; let pose = asleep({ yaw: 1, gR: 'grip', wL: [300, -880], wR: [420, -1000] });
    pose = oneHand(o, pose, open ? 1.02 : 1.14, 0.62, open ? 5.7 : 5.85);
    man(g, 'mani', { ...o, pose }); cat(t, 'body'); front(p); setView(g); plateOfRice(g, -0.08, 4.9, TABLE);
  } else {
    cat(t, 'body'); const e = eating(t, SIT); man(g, 'mani', { ...SIT, pose: e.pose, hold: e.hold }); front(p); tableSet(g, t);
    const [x, y] = P(-0.08, TABLE + 0.1, 4.9); setView(g); steam(g, x, y, t, 0.8);
    g.setTransform(1, 0, 0, 1, 0, 0); zzz(g, heads.mani, t);
  }
}
// ---- 14.90 the owner hears it, comes in, and gets an order
const UNC = { x: 0.92, d: 5.3 };
const uncleIn = path([[14.9, -1.35, 6.8], [15.45, -1.25, 6.0], [16.5, -0.95, 5.55]]);
function order(t) {
  const p = room('k_lit');
  camera(t, [[14.9, -1.1, 6.2, 1.35, 0.8], [16.4, -0.85, 5.6, 1.35, 0.7], [17.0, -0.45, 5.45, 1.12, 0.65], [18.0, -0.45, 5.45, 1.12, 0.65], [18.4, -0.5, 5.4, 1.25, 0.7], [20.6, -0.5, 5.4, 1.3, 0.7], [21.0, -0.9, 5.55, 1.7, 0.8], [22.3, -0.95, 5.55, 1.85, 0.82]]);
  back(p); cat(t, 'body');
  const w = uncleIn(t), talk = talkAt(t, [5, 6]);
  const un = awake(w, t, 'shock', w.moving ? {} : { wL: [-330, t < 17.5 ? -1420 : -760], wR: [330, t < 17.5 ? -1420 : -760], gL: 'open', gR: 'open', tilt: t > 20.7 ? 0.12 : 0 });
  man(g, 'nanna', { x: w.x, d: w.d, pose: t > 20.9 && !w.moving ? R.P({ face: 'shock', wR: [230, -1420], gR: 'point', wL: [-420, -760], tilt: 0.12 }) : un, clip: w.d > 6.55 ? rectOf(-1.72, -0.98, 2.05, 6.6) : null });
  let e = eating(t, SIT);
  if (t > 18.1 && t < 20.7) e = { pose: asleep({ sit: 1, talk, wR: [560, -1320 + Math.sin(t * 6) * 50], gR: t < 19.4 ? 'open' : 'point', wL: [-330, -900], tilt: 0.1 }), hold: null };
  man(g, 'mani', { ...SIT, pose: e.pose, hold: e.hold }); front(p); tableSet(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t > 16.5 && t < 18) shock(g, heads.nanna, t, clamp((t - 16.5) / 0.2));
  if (t > 20.9) text(g, '?!', heads.nanna.x + heads.nanna.r * 1.4, heads.nanna.y - heads.nanna.r * 0.5, 120, '#ffe23a');
}
// ---- 22.20 the office: the real reason
const bossWalk = path([[22.2, 1.9, 6.9], [23.5, 0.72, 5.8]]);
function office(t) {
  const p = room('office');
  camera(t, [[22.2, -0.1, 6.4, 1.0, 0.8], [23.3, 0.1, 5.8, 1.2, 0.75], [23.9, 0.2, 5.5, 1.35, 0.75], [24.7, 0.0, 5.45, 1.75, 0.75], [25.85, 0.0, 5.45, 1.95, 0.78]]);
  back(p); setView(g);
  const clipTop = [-9999, -9999, 9999, P(0, 0.57, 6.46)[1]];
  man(g, 'amma', { x: 0.95 + Math.sin(t * 0.8) * 0.05, d: 7.7, pose: R.P({ face: 'neutral', yaw: -0.4, wL: [-200, -1000], wR: [200, -1000], gL: 'grip', gR: 'grip', dy: breathe(t) }), hold: (c, S) => blob(c, '#ffe898', 14, q => q.roundRect((S.handL[0] + S.handR[0]) / 2 - 150, S.handL[1] - 190, 300, 220, 20)) });
  for (const [who, x, i] of [['pushpa', -1.55, 0]]) man(g, who, { x, d: 7.15, z: 0.02, clip: clipTop, pose: R.P({ face: 'neutral', sit: 1, wL: [-280 + Math.sin(t * 13 + i) * 40, -900], wR: [300 - Math.sin(t * 11 + i) * 40, -900], gL: 'grip', gR: 'grip', nod: Math.sin(t * 2 + i) * 15 }) });
  const w = bossWalk(t), drop = sm((t - 23.5) / 0.35);
  const bp = w.moving ? { ...walkPose(w.ph, true, w.dirx, { face: 'angry' }), wL: [-330, -1000], wR: [-150, -1000] }
    : drop < 1 ? R.P({ face: 'angry', yaw: -0.5, wL: [-420, -1000 + drop * 150], wR: [-180, -1000 + drop * 150] }) : R.P({ face: 'angry', wL: [-420, -760], wR: [420, -760], talk: 0, dy: breathe(t) });
  man(g, 'vijay', { x: w.x, d: w.d, pose: bp, hold: t < 23.8 ? (c, S) => { const x = (S.handL[0] + S.handR[0]) / 2, y = (S.handL[1] + S.handR[1]) / 2; for (let i = 0; i < 6; i++) blob(c, ['#ffe898', '#ff5848', '#38a0e8'][i % 3], 12, q => q.roundRect(x - 220 + (i % 2) * 30, y - i * 62, 400, 58, 14)); } : null });
  const tired = t > 24.3;
  const o = { x: 0.0, d: 5.45, z: 0.0 };
  const mp = t < 24.7 ? R.P({ face: tired ? 'tired' : 'neutral', sit: 1, wL: [-300 - Math.sin(t * 13) * 45, -900], wR: [310 + Math.sin(t * 11) * 45, -900], gL: 'grip', gR: 'grip', nod: 10 })
    : R.P({ face: t > 25.2 ? 'sleep' : 'tired', sit: 1, wL: [-260, -1300], gL: 'open', wR: [300, -900], tilt: -0.1 - 0.14 * sm((t - 24.7) / 0.6), nod: 45 * sm((t - 24.7) / 0.6) });
  man(g, 'mani', { ...o, pose: mp, shadow: false });
  front(p); setView(g);
  if (t >= 23.8) { for (let i = 0; i < 6; i++) { const [x, y] = P(0.44, 0.67 + i * 0.045, 4.82); blob(g, ['#ffe898', '#ff5848', '#38a0e8'][i % 3], 4, q => q.roundRect(x - 58 + (i % 2) * 9, y - 12, 110, 20, 5)); } }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t > 24.5 && heads.mani) { const d = (t * 90) % 80, h = heads.mani; blob(g, '#9adcff', 6, q => { const x = h.x + h.r * 0.95, y = h.y - h.r * 0.4 + d; q.moveTo(x, y - 34); q.quadraticCurveTo(x + 26, y + 6, x, y + 18); q.quadraticCurveTo(x - 26, y + 6, x, y - 34); }); }
}
// ---- 25.85 that night in bed: the work turns into curd rice
function habit(t) {
  const p = room('bed'); camera(t, [[25.85, -0.55, 5.35, 1.15, 0.9], [29.2, -0.65, 5.35, 1.4, 0.8]]);
  back(p); door(g, 0.85, 1.65, 2.05, 6.4, 0, '#a8442c'); man(g, 'mani', lying(t)); front(p);
  g.setTransform(1, 0, 0, 1, 0, 0); zzz(g, heads.mani, t); dream(g, (t - 26.3) / 0.4, t, t > 27.6);
}
// ---- 29.20 gets up at one, eyes shut, to the door, slides the bolt
const upWalk = path([[32.2, -0.25, 4.75], [32.65, 0.7, 4.7], [33.25, 1.05, 6.05]]);
const outWalk = path([[34.4, 1.05, 6.05], [35.1, 1.3, 6.7]]);
function getUp(t) {
  const p = room('bed');
  camera(t, [[29.2, 1.0, 6.4, 2.0, 2.3], [30.2, 1.0, 6.4, 2.1, 2.3], [30.8, -0.8, 5.35, 1.4, 0.75], [32.2, -0.25, 4.75, 1.3, 0.65], [32.65, 0.7, 4.7, 1.3, 0.65], [33.3, 1.05, 6.0, 1.55, 0.7], [34.4, 1.05, 6.1, 1.75, 0.75], [35.0, 1.2, 6.3, 1.6, 0.7]], 1);
  back(p); setView(g);
  const open = sm((t - 34.25) / 0.4);
  const o = { x: 1.05, d: 6.05 };
  door(g, 0.85, 1.65, 2.05, 6.4, open, '#a8442c', rc => { if (t > 34.4) { const w = outWalk(t); if (w.d > 6.38) man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t), clip: rc }); } });
  if (t < 31.4) man(g, 'mani', lying(t)); else if (t < 32.2) man(g, 'mani', sitUp(t, (t - 31.4) / 0.8));
  front(p);
  if (t >= 32.2 && t < 33.25) { const w = upWalk(t); man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  else if (t >= 33.25 && t < 34.4) {                          // his own hand on the bolt, pulls it back
    const slide = sm((t - 33.75) / 0.35), pose = handTo(o, asleep({ yaw: 0.4, gR: 'grip', wL: [-300, -900], wR: [400, -1100] }), 'R', 1.44 - slide * 0.13, 0.82, 6.4, sm((t - 33.25) / 0.35));
    man(g, 'mani', { ...o, pose });
  } else if (t >= 34.4) { const w = outWalk(t); if (w.d <= 6.38) man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 30.5) { g.save(); g.translate(540, 1250); g.scale(1 + 0.04 * Math.sin(t * 9), 1); text(g, '1:00 AM', 0, 0, 120, '#ff5a3c'); g.restore(); }
  if (t > 33.9 && t < 34.5) text(g, 'క్లిక్!', 700, 640, 100, '#ffe23a');
}
// ---- 35.00 along the balcony to the neighbour's door
const balcWalk = path([[34.9, -1.6, 6.7], [35.45, -1.45, 5.1], [37.15, 1.35, 5.1], [37.95, 1.62, 6.7]]);
function cctvCam(c, t) { const [x, y] = P(2.35, 2.25, 6.15); blob(c, '#e8ecf4', 5, q => q.roundRect(x - 12, y - 30, 40, 22, 6)); blob(c, '#f4f6fa', 6, q => q.roundRect(x - 52, y - 18, 78, 44, 14)); oval(c, x - 44, y + 4, 15, 15, '#14161c', 4); if ((t * 2) % 1 < 0.6) oval(c, x + 14, y - 5, 6, 6, '#ff2a20'); }
function balcony(t) {
  const p = room('balc'); const w = balcWalk(t);
  camera(t, [[35.0, -1.4, 5.6, 1.35, 0.75], [35.5, -1.2, 5.1, 1.25, 0.7], [37.1, 1.3, 5.1, 1.25, 0.7], [37.95, 1.55, 5.7, 1.45, 0.75]], 1);
  back(p); setView(g); cctvCam(g, t);
  const clip = w.d > 6.15 ? rectOf((w.x < 0 ? -1.6 : 1.6) - 0.46, (w.x < 0 ? -1.6 : 1.6) + 0.46, 2.05, 6.2) : null;
  man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t), clip }); front(p);
  g.setTransform(1, 0, 0, 1, 0, 0); zzz(g, heads.mani, t);
}
// ---- 37.95 they sleep with the balcony door open; he walks through
const sleeper = (x, d, t, face = 'sleep') => ({ x, d, z: 0.5, lie: 1, pose: R.P({ face, talk: 0.1 + 0.1 * Math.sin(t * 2.2 + d), wL: [-330, -760], wR: [330, -760] }) });
const thru = path([[39.9, -1.22, 6.75], [40.6, -1.15, 5.9], [41.5, -0.75, 4.8], [42.45, -1.6, 4.6]]);
function breeze(c, t) { const [x, y] = P(-0.5, 0.92, 5.94); c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(220,240,255,.65)'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { const ph = (t * 1.1 + i / 4) % 1; c.globalAlpha = Math.sin(ph * Math.PI); c.beginPath(); const x0 = x + 50 + ph * 230, y0 = y - 80 + i * 50; c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 45, y0 - 18, x0 + 95, y0 + 5); c.stroke(); } c.restore(); }
function couple(t) {
  const p = room('nbed'); const w = thru(t);
  camera(t, [[37.95, 0.85, 5.45, 1.15, 0.7], [39.2, 0.75, 5.45, 1.05, 0.75], [39.9, -0.9, 6.0, 1.15, 0.8], [41.3, -0.8, 5.2, 1.2, 0.7], [42.45, -1.2, 4.9, 1.2, 0.7]], 1);
  back(p); setView(g); breeze(g, t);
  man(g, 'pushpa', sleeper(0.55, 5.78, t)); man(g, 'nanna', sleeper(0.08, 5.2, t));
  const sh = { ...heads.nanna };
  if (t >= 39.9 && w.d > 5.5) man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t), clip: w.d > 6.35 ? rectOf(-1.65, -0.8, 2.1, 6.4) : null });
  front(p); if (t >= 39.9 && w.d <= 5.5) man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) });
  g.setTransform(1, 0, 0, 1, 0, 0); zzz(g, sh, t);
}
// ---- 42.45 straight to the kitchen: fridge, curd, rice, table, eat
const inK = path([[42.45, -1.35, 6.85], [43.1, -1.2, 5.95], [44.65, 0.8, 5.75]]);
const toTable = path([[49.55, 0.82, 5.75], [50.35, 0.35, 5.5], [50.7, -0.08, 5.38]]);
function raid(t) {
  const p = room(t < 45.9 ? 'k_night' : t < 48.95 ? 'k_open' : 'k_taken');
  camera(t, [[42.45, -0.9, 5.9, 1.2, 0.7], [44.4, 0.95, 5.7, 1.4, 0.45], [45.4, 1.1, 5.75, 1.55, 0.45], [47.1, 1.1, 5.75, 1.65, 0.45], [49.5, 1.05, 5.75, 1.6, 0.45], [50.6, 0.55, 5.45, 1.05, 0.55], [52.3, 0.55, 5.45, 1.1, 0.55], [53.0, -0.08, 5.1, 2.0, 0.55], [54.2, -0.08, 5.1, 2.1, 0.55]]);
  back(p); setView(g);
  const o = { x: 0.82, d: 5.75 };
  cat(t, 'tail');
  const onTable = () => { setView(g); plateOfRice(g, -0.08, 4.9, TABLE, { rice: t > 51.6 }); if (t >= 50.5) { bowlAt(g, -0.4, TABLE, 4.95); bowlAt(g, 0.3, TABLE, 5.0, 'rice'); } };
  if (t < 44.65) { const w = inK(t); man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t), clip: w.d > 6.55 ? rectOf(-1.72, -0.98, 2.05, 6.6) : null }); front(p); onTable(); }
  else if (t < 49.55) {
    const reachIn = sm((t - 47.2) / 0.45) * (1 - sm((t - 47.95) / 0.45)) + sm((t - 48.65) / 0.3);
    let pose = asleep({ yaw: 1, gR: 'grip', gL: 'rest', wL: [300, -880], wR: [420, -1000] });
    if (t < 46.4) pose = oneHand(o, pose, t < 45.9 ? 1.14 : 1.02, 0.62, t < 45.9 ? 5.85 : 5.68, sm((t - 45.0) / 0.5));
    else pose = handTo(o, handTo(o, pose, 'R', 1.2, 0.56, 6.0, clamp(reachIn)), 'L', 1.12, 0.54, 5.95, clamp(reachIn));
    const have = t > 47.65 && t < 48.65 ? '' : t >= 48.95 ? 'rice' : null;
    if (have !== null) { pose = reach(reach(pose, 'R', 520, -900), 'L', 330, -900); }
    man(g, 'mani', { ...o, pose: have === null ? pose : { ...pose, gR: 'grip', gL: 'grip' }, hold: have === null ? null : heldBowl(have || undefined) }); front(p); onTable();
  } else if (t < 50.7) {
    const w = toTable(t); const pose = reach(reach({ ...walkPose(w.ph, true, -1, { face: 'sleep' }), gL: 'grip', gR: 'grip' }, 'R', -520, -920), 'L', -330, -920);
    man(g, 'mani', { x: w.x, d: w.d, pose, hold: t < 50.45 ? heldBowl('rice') : null }); front(p); onTable();
  } else {
    let e;
    if (t < 51.9) e = { pose: asleep({ sit: 1, wR: [250 + Math.sin(t * 5) * 80, -950], wL: [-330, -900], gR: 'grip', tilt: -0.05 }), hold: null };
    else if (t < 53.0) { const a = t * 9; let pose = asleep({ sit: 1, gR: 'grip', wL: [-330, -900], wR: [250, -880], tilt: 0.08 + Math.sin(t * 2) * 0.03, nod: 25 }); pose = handTo(SIT, pose, 'R', -0.08 + Math.cos(a) * 0.07, TABLE + 0.07 + Math.sin(a) * 0.02, 4.9); e = { pose, hold: null }; }
    else e = eating(t, SIT);
    man(g, 'mani', { ...SIT, pose: e.pose, hold: e.hold }); front(p); onTable();
  }
  cat(t, 'body'); setView(g);
  if (t > 45.9 && t < 50) { const [x, y] = P(1.2, 0.55, 5.8); for (let i = 0; i < 8; i++) { const ph = (t * 0.5 + rnd(i)) % 1, r = 30 + ph * 50, gx = x - ph * 190, gy = y + rnd(i + 5) * 160; const rg = g.createRadialGradient(gx, gy, 0, gx, gy, r); rg.addColorStop(0, `rgba(220,245,255,${0.28 * Math.sin(ph * Math.PI)})`); rg.addColorStop(1, 'rgba(220,245,255,0)'); g.fillStyle = rg; g.fillRect(gx - r, gy - r, r * 2, r * 2); } }
  if (t > 52) { const [x, y] = P(-0.08, TABLE + 0.1, 4.9); steam(g, x, y, t, 0.7); }
  catFx(t, catAt(t));
}
// ---- 54.20 the clatter wakes the owner; he takes the stick
const stickOut = path([[56.2, -0.35, 4.75], [57.3, -1.6, 4.5]]);
const stickPose = (face, o = {}) => R.P({ face, prop: 'stick', wR: [520, -1650], gR: 'grip', ...o });
function wake(t) {
  const p = room('nbed');
  camera(t, [[54.2, 1.0, 5.3, 1.2, 0.75], [55.4, 0.7, 5.2, 1.2, 0.8], [56.2, -0.35, 4.9, 1.2, 0.7], [57.3, -1.0, 4.7, 1.2, 0.7]]);
  back(p); setView(g);
  man(g, 'pushpa', sleeper(0.55, 5.78, t));
  if (t < 54.75) man(g, 'nanna', sleeper(0.08, 5.2, t));
  else if (t < 55.7) man(g, 'nanna', { x: 0.75, d: 5.25, z: 0.08, clip: [-9999, -9999, 9999, P(0, 0.56, 4.9)[1]], pose: R.P({ face: 'shock', dy: lerp(520, 0, sm((t - 54.75) / 0.35)), wL: [-420, -900], wR: [420, -1350], gR: 'open' }) });
  front(p);
  if (t >= 55.7) { const w = stickOut(t); man(g, 'nanna', { x: w.x, d: w.d, pose: w.moving ? { ...walkPose(w.ph, true, -1, { face: 'angry' }), prop: 'stick', wR: [200, -1550], gR: 'grip' } : stickPose('angry') }); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 55.6) for (const [x, y, d, s] of [[800, 560, 54.25, 'టంగ్!'], [260, 470, 54.65, 'ఠంగ్!']]) if (t > d) { g.save(); g.translate(x + Math.sin(t * 40) * 6, y); g.rotate(x > 500 ? 0.14 : -0.14); text(g, s, 0, 0, 96, '#ffe23a'); g.restore(); }
}
// ---- 57.30 the switch, and who it is
const peek = path([[57.3, -1.4, 6.85], [58.05, -1.1, 6.15]]);
const forward = path([[59.5, -1.1, 6.15], [60.4, -0.92, 5.5]]);
const LIGHT = 58.75;
function caught(t) {
  const lit = t >= LIGHT, p = room(lit ? 'k_lit' : 'k_taken');
  camera(t, [[57.3, -1.1, 6.2, 1.45, 0.8], [58.2, -0.95, 6.3, 1.9, 0.9], [58.7, -0.95, 6.3, 2.0, 0.9], [59.6, -0.55, 5.5, 1.1, 0.65], [61.6, -0.5, 5.45, 1.18, 0.65], [62.3, -0.4, 5.4, 1.3, 0.7], [63.6, -0.4, 5.4, 1.35, 0.7], [64.1, -0.9, 5.5, 1.6, 0.85], [65.4, -0.9, 5.5, 1.7, 0.88], [66.1, -0.45, 5.4, 1.25, 0.7], [67.5, -0.45, 5.4, 1.3, 0.7], [69.1, -0.45, 5.4, 1.35, 0.7]], 1);
  back(p);
  cat(t, 'body', !lit);
  const w = t < 59.5 ? peek(t) : forward(t);
  let un;
  if (w.moving) un = { ...walkPose(w.ph, w.side, w.dirx, { face: t < LIGHT ? 'angry' : 'shock' }), prop: 'stick', wR: [420, -1500], gR: 'grip' };
  else if (t < LIGHT + 0.2) un = handTo({ x: w.x, d: w.d }, stickPose('angry', { wL: [-560, -950] }), 'R', -0.8, 0.7, 6.58, sm((t - 58.1) / 0.5));
  else un = t < 63.8 ? stickPose('shock') : stickPose('angry', { wR: [500 + Math.sin(t * 20) * 14, -1760], wL: [-300, -1100], gL: 'fist' });
  if (!w.moving && t < LIGHT + 0.2) un = { ...un, prop: 'stick', propHand: 'L', gL: 'grip', gR: 'point' };
  man(g, 'nanna', { x: w.x, d: w.d, pose: un, clip: w.d > 6.55 ? rectOf(-1.72, -0.98, 2.05, 6.6) : null, tint: lit ? null : 'rgba(40,30,120,.22)' });
  let e = eating(t, SIT);
  if (t > 65.4) e = { pose: asleep({ sit: 1, yaw: lerp(0.3, -0.7, sm((t - 65.4) / 0.9)), wR: [190, -1100], gR: 'grip', wL: [-330, -900] }), hold: null };
  if (t > 67.4) e = { pose: asleep({ sit: 1, yaw: -0.4, tilt: Math.sin(t * 2.6) * 0.16, wR: [260, -900], wL: [-330, -900], talk: 0.2 }), hold: null };
  man(g, 'mani', { ...SIT, pose: e.pose, hold: e.hold, tint: lit ? null : 'rgba(40,30,120,.16)' }); front(p); tableSet(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t >= LIGHT && t < LIGHT + 0.22) { g.fillStyle = `rgba(255,252,230,${0.6 * (1 - (t - LIGHT) / 0.22)})`; g.fillRect(0, 0, W, H); }
  if (t >= LIGHT && t < LIGHT + 0.9) text(g, 'టక్!', 780, 560, 110, '#ffe23a');
  if (t > 59.2 && t < 61) shock(g, heads.nanna, t, clamp((t - 59.2) / 0.2));
  if (t > 67.4) zzz(g, heads.mani, t);
}
// ---- 69.10 "the curd rice is bland, add pickle from the jar"
const toFridge = path([[76.1, -0.92, 5.5], [76.85, 0.3, 5.85], [77.5, 0.78, 5.75]]);
const toPlate = path([[78.25, 0.78, 5.75], [79.05, 0.55, 5.25]]);
function pickle(t) {
  const p = room(t < 77.85 ? 'k_lit' : 'k_after');
  camera(t, [[69.1, -0.45, 5.4, 1.35, 0.7], [70.6, -0.45, 5.4, 1.3, 0.7], [71.1, 0.4, 5.6, 1.15, 0.8], [71.7, 1.3, 6.2, 1.9, 1.35], [72.7, 1.3, 6.2, 2.05, 1.35], [73.1, -0.45, 5.4, 1.3, 0.7], [74.9, -0.45, 5.4, 1.3, 0.7], [75.3, -0.92, 5.5, 1.8, 0.85], [76.14, -0.9, 5.5, 1.75, 0.8], [76.15, 1.25, 6.2, 1.9, 1.35], [76.85, 1.3, 6.2, 2.0, 1.35], [77.35, 1.1, 5.75, 1.45, 0.45], [78.25, 1.15, 5.75, 1.5, 0.5], [79.1, 0.2, 5.15, 1.45, 0.65], [79.5, 0.1, 5.0, 2.0, 0.6], [80.2, 0.1, 5.0, 2.05, 0.6], [80.6, -0.3, 5.2, 1.05, 0.55], [81.8, -0.35, 5.2, 1.0, 0.55]]);
  back(p);
  const talk = talkAt(t, [23, 24]), pieces = t > 79.55 ? 2 : t > 79.3 ? 1 : 0;
  let e = { pose: asleep({ sit: 1, talk, wR: [420, -1150], gR: 'open', wL: [-420, -1150], gL: 'open', tilt: -0.06 }), hold: null };
  if (t > 70.7 && t < 74.9) e = { pose: asleep({ sit: 1, talk, wR: [620, -1620 + Math.sin(t * 6) * 40], gR: 'point', wL: [-330, -900] }), hold: null };
  if (t >= 74.9) e = { pose: asleep({ sit: 1, wR: [250, -880], wL: [-330, -900] }), hold: null };
  if (t > 80.5) e = eating(t, SIT);
  const hands = (po, y) => reach(reach({ ...po, gL: 'grip', gR: 'grip' }, 'R', 190, y), 'L', -150, y);
  let uo = { x: -0.92, d: 5.5 }, up, hold = null;
  if (t < 76.1) up = t < 75.2 ? stickPose('shock', { wR: [480, -900] }) : R.P({ face: 'shock', wL: [-300, -1500], wR: [300, -1500], gL: 'open', gR: 'open', dx: Math.sin(t * 30) * 8 });
  else if (t < 77.5) { const w = toFridge(t); uo = { x: w.x, d: w.d }; up = { ...walkPose(w.ph, true, 1, { face: 'tired' }) }; }
  else if (t < 78.25) { uo = { x: 0.78, d: 5.75 }; const lift = sm((t - 77.5) / 0.35), down = sm((t - 77.9) / 0.3); up = R.P({ face: 'tired', yaw: 0.5, gL: 'grip', gR: 'grip', dy: -120 * lift * (1 - down) });
    up = handTo(uo, handTo(uo, up, 'R', 1.36, lerp(1.4, 0.8, down), 6.05, lift), 'L', 1.18, lerp(1.4, 0.8, down), 6.05, lift); if (t > 77.85) hold = (c, S) => jaadi(c, (S.handL[0] + S.handR[0]) / 2, (S.handL[1] + S.handR[1]) / 2 - 80); }
  else if (t < 79.05) { const w = toPlate(t); uo = { x: w.x, d: w.d }; up = hands(walkPose(w.ph, true, -1, { face: 'tired' }), -900); hold = (c, S) => jaadi(c, (S.handL[0] + S.handR[0]) / 2, (S.handL[1] + S.handR[1]) / 2 - 90); }
  else if (t < 80.4) { uo = { x: 0.55, d: 5.25 }; const dip = t < 79.4 ? sm((t - 79.05) / 0.2) : 1 - Math.sin(clamp((t - 79.4) / 0.2) * Math.PI) * 0.15;
    up = R.P({ face: 'tired', yaw: -0.4, gL: 'grip', gR: 'grip', wL: [-80, -1000], wR: [-300, -1000] }); up = handTo(uo, up, 'R', 0.06, TABLE + 0.16, 4.9, dip); up = reach(up, 'L', 60, -1000);
    hold = (c, S) => { jaadi(c, S.handL[0], S.handL[1] - 40); const [x, y] = S.handR; blob(c, '#d8dee8', 10, q => q.roundRect(x - 190, y - 6, 220, 30, 15)); blob(c, '#d8dee8', 10, q => q.ellipse(x - 210, y + 10, 62, 34, 0, 0, 7)); if (pieces < 2) blob(c, '#c81c10', 9, q => q.roundRect(x - 250, y - 45, 80, 52, 14)); }; }
  else { uo = { x: 0.92, d: 5.3 }; up = R.P({ face: 'tired', wL: [-420, -760], wR: [420, -760], dy: breathe(t) }); }
  if (t >= STEP2 && t < STEP2 + 0.4) up = { ...up, face: 'shock' };
  cat(t, 'tail'); if (t >= STEP2 - 0.0 && t < 80.3) cat(t, 'body');
  man(g, 'nanna', { ...uo, pose: up, hold });
  man(g, 'mani', { ...SIT, pose: e.pose, hold: e.hold }); front(p); tableSet(g, t, { pickle: pieces });
  if (t >= 80.3 || t < STEP2) cat(t, 'body');
  catFx(t, catAt(t));
  setView(g);
  if (t > 71.5 && t < 72.9) { const [x, y] = P(1.3, 1.55, 6.1); sparkle(g, x + 70, y - 30, 48 * Math.abs(Math.sin(t * 5)), 0.95); sparkle(g, x - 80, y + 40, 30 * Math.abs(Math.sin(t * 4)), 0.8); }
  if (t > 79.3 && t < 80) { const [x, y] = P(0.02, TABLE + 0.05, 4.9); sparkle(g, x, y - 20, 60 * (1 - (t - 79.3) / 0.7), 1); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t > 75.2 && t < 76.1) shock(g, heads.nanna, t, clamp((t - 75.2) / 0.2));
}
// ---- 81.80 clean plate, washes his hands, thanks, leaves
const toSink = path([[83.2, -0.08, 5.38], [83.5, 0.92, 5.5], [83.75, 1.4, 4.78]]);
const leave = path([[84.45, 1.4, 4.78], [84.95, 0.55, 5.7], [86.2, 0.55, 5.7], [86.7, 0.2, 5.95]]);
function wash(t) {
  const p = room('k_after');
  camera(t, [[81.8, -0.35, 5.2, 1.0, 0.55], [82.8, -0.4, 5.2, 1.05, 0.55], [83.15, -0.05, 5.38, 1.35, 0.7], [83.75, 1.4, 4.8, 1.6, 0.65], [84.4, 1.45, 4.8, 1.7, 0.65], [85.2, -0.18, 5.5, 1.15, 0.7], [86.1, -0.18, 5.5, 1.18, 0.7], [86.6, 0.2, 5.8, 1.3, 0.75]]);
  back(p);
  man(g, 'nanna', { x: -0.92, d: 5.2, pose: R.P({ face: t > 85.2 ? 'shock' : 'tired', wL: [-420, -760], wR: [420, -760], dy: breathe(t) }) });
  const drawPlate = () => { tableSet(g, t, { rice: false }); cat(t, 'body'); catFx(t, catAt(t)); };
  if (t < 83.2) { man(g, 'mani', { ...SIT, pose: asleep({ sit: 1, wR: [250, -900], wL: [-330, -900], dy: breathe(t), talk: t < 82.6 ? Math.abs(Math.sin(t * 12)) * 0.2 : 0 }) }); front(p); drawPlate(); }
  else if (t < 83.75) { const w = toSink(t), behind = w.x < 0.85; if (!behind) { front(p); drawPlate(); } man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t) }); if (behind) { front(p); drawPlate(); } }
  else if (t < 84.45) {
    const o = { x: 1.4, d: 4.78 }, rub = Math.sin(t * 17) * 0.025;
    const pose = handTo(o, handTo(o, asleep({ yaw: 1, gL: 'open', gR: 'open', wL: [300, -900], wR: [420, -900], tilt: 0.1 }), 'R', 1.68 + rub, 0.68, 4.75), 'L', 1.66 - rub, 0.65, 4.75);
    front(p); drawPlate(); man(g, 'mani', { ...o, pose }); setView(g);
    const [x, y] = P(1.72, 0.74, 4.75); for (let i = 0; i < 12; i++) { const ph = (t * 2.4 + rnd(i)) % 1; oval(g, x + (rnd(i + 3) - 0.5) * 40 * (1 + ph), y + ph * 70, 4, 7, 'rgba(190,230,255,.95)', 2); }
  } else {
    const w = leave(t), behind = w.d > 5.23; if (!behind) { front(p); drawPlate(); }
    const talk = talkAt(t, [30, 31]);
    let pose = { ...sleepwalk(w, t), talk };
    if (t >= 84.9 && t < 86.2) pose = asleep({ talk, yaw: -0.3, wR: [560, -1500 + Math.sin(t * 10) * 70], gR: t > 85.6 ? 'thumb' : 'open', wL: [-330, -900], dy: breathe(t) });
    man(g, 'mani', { x: w.x, d: w.d, pose, clip: w.d > 6.55 ? rectOf(-1.72, -0.98, 2.05, 6.6) : null });
    if (behind) { front(p); drawPlate(); }
  }
}
// ---- 86.60 back along the balcony, into bed
const homeWalk = path([[86.5, 1.62, 6.7], [86.95, 1.4, 5.1], [87.95, -1.4, 5.1], [88.35, -1.6, 6.7]]);
function goHome(t) {
  if (t < 88.15) {
    const p = room('balc'), w = homeWalk(t);
    camera(t, [[86.6, 1.4, 5.4, 1.2, 0.7], [87.9, -1.3, 5.2, 1.2, 0.7], [88.15, -1.4, 5.5, 1.35, 0.75]], 1);
    back(p); setView(g); cctvCam(g, t);
    man(g, 'mani', { x: w.x, d: w.d, pose: sleepwalk(w, t), clip: w.d > 6.15 ? rectOf((w.x < 0 ? -1.6 : 1.6) - 0.46, (w.x < 0 ? -1.6 : 1.6) + 0.46, 2.05, 6.2) : null }); front(p);
  } else {
    const p = room('bed'); camera(t, [[88.15, -0.6, 5.35, 1.2, 0.85], [89.4, -0.65, 5.35, 1.45, 0.8]]);
    back(p); door(g, 0.85, 1.65, 2.05, 6.4, 0, '#a8442c'); man(g, 'mani', lying(t)); front(p); g.setTransform(1, 0, 0, 1, 0, 0); zzz(g, heads.mani, t);
  }
}
// ---- 89.40 morning: the CCTV clip
const SOFA = { x: -0.25, d: 5.36, z: 0.09 };
function phoneScreen(c, t, tShot) {
  const k = sm(tShot / 0.3), p = PL.balc, savedW = pw, saved = VIEW;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(20,10,30,${0.5 * k})`; c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 880); c.scale(0.75 + 0.25 * k, 0.75 + 0.25 * k); c.translate(-540, -880);
  blob(c, '#15161c', 10, q => q.roundRect(130, 300, 820, 1120, 84));
  const sx = 160, sy = 380, sw = 760, sh = 960;
  c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, 24); c.clip();
  const shot = createCanvas(W, H), s = shot.getContext('2d');
  pw = p.w; const walk = path([[91.5, -1.3, 5.1], [94.3, 1.3, 5.1]])(t);
  const z = 1.05, [u, v] = P(walk.x * 0.5, 0.9, 5.4); VIEW = { s: z, ox: 540 - u * z, oy: 960 - v * z };
  setView(s); s.drawImage(p.bg, 0, 0, p.w, H); man(s, 'mani', { x: walk.x, d: walk.d, pose: sleepwalk(walk, t) }); setView(s); s.drawImage(p.front, 0, 0, p.w, H);
  c.drawImage(shot, 0, 380, 1080, 1160, sx, sy, sw, sh); pw = savedW; VIEW = saved;
  c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(80,200,150,.55)'; c.fillRect(sx, sy, sw, sh); c.globalCompositeOperation = 'source-over';
  for (let y = sy; y < sy + sh; y += 8) { c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(sx, y, sw, 3); }
  if ((t * 2) % 1 < 0.65) oval(c, sx + 55, sy + 60, 18, 18, '#ff2a20');
  text(c, 'REC  CAM-2', sx + 90, sy + 78, 46, '#fff', 9, 'left');
  text(c, '01:07:' + String(12 + Math.floor(tShot)).padStart(2, '0') + ' AM', sx + sw - 30, sy + sh - 34, 48, '#fff', 9, 'right');
  c.restore(); c.restore();
}
function morning(t) {
  const p = room('morn');
  camera(t, [[89.4, -0.2, 5.36, 1.1, 0.8], [91.3, -0.25, 5.36, 1.35, 0.75], [94.3, -0.25, 5.36, 1.5, 0.75], [94.9, -0.25, 5.36, 1.75, 0.8], [95.8, -0.25, 5.36, 1.7, 0.8], [96.2, -0.2, 5.36, 1.25, 0.85], [97.8, -0.25, 5.36, 1.5, 0.8], [99.2, -0.25, 5.36, 1.65, 0.8]]);
  back(p); setView(g);
  let pose;
  if (t < 94.3) pose = R.P({ face: t < 90.3 ? 'smile' : 'neutral', sit: 1, wR: [230, -1100], gR: 'grip', wL: [-300, -900] });
  else if (t < 95.9) pose = { ...R.O0('facepalm', t), sit: 1, dx: Math.sin(t * 24) * 6 };
  else if (t < 97.8) pose = R.P({ face: 'sad', sit: 1, wL: [-300, -1000], wR: [300, -1000], yaw: -0.5, dy: breathe(t) });
  else pose = R.P({ face: 'wink', sit: 1, wR: [560 + Math.sin(t * 10) * 60, -1520], gR: 'open', wL: [-330, -900] });
  man(g, 'mani', { ...SOFA, pose: { ...pose, noChair: true }, shadow: false, hold: t < 94.3 ? phoneInHand : null });
  front(p);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (t > 89.7 && t < 91.5) {                                // the owner calling
    const k = sm((t - 89.7) / 0.25); g.save(); g.translate(790, 520); g.scale(k, k);
    oval(g, 0, 0, 190, 190, '#ffe8c0', 12); g.save(); g.beginPath(); g.arc(0, 0, 178, 0, 7); g.clip(); g.translate(0, 330); g.scale(0.2, 0.2);
    R.paint(g, R.person('nanna'), R.P({ face: 'smug', wR: [300, -1500], gR: 'grip', talk: Math.abs(Math.sin(t * 15)) * 0.6 }), 0, { ground: false }); g.restore();
    oval(g, -150, 140, 48, 48, '#25b04a', 7); text(g, '📞', -150, 158, 48, '#fff', 0); g.restore();
  }
  if (t > 90.9 && t < 91.5) { blob(g, '#ffffff', 7, q => q.roundRect(150, 760, 780, 130, 40)); text(g, '▶ CCTV వీడియో వచ్చింది', 540, 842, 52, INK, 0); }
  if (t >= 91.5 && t < 94.3) phoneScreen(g, t, t - 91.5);
  if (t > 94.5 && t < 95.9 && heads.mani) { const h = heads.mani; g.save(); g.strokeStyle = '#ff5070'; g.lineWidth = 11; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = h.x + s * h.r * 0.62 + i * 22 - 22, y = h.y + h.r * 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y + 34); g.stroke(); } g.restore(); }
  if (t >= 95.9 && t < 97.8) {
    blob(g, '#fffaf0', 8, q => q.roundRect(105, 330, 870, 300, 36)); blob(g, '#d83a2a', 0, q => q.roundRect(105, 330, 870, 84, [36, 36, 0, 0])); text(g, 'వారం రోజులు', 540, 392, 52, '#fff', 0);
    for (let i = 0; i < 7; i++) { const x = 130 + i * 120; blob(g, '#f0e6d8', 5, q => q.roundRect(x, 450, 98, 140, 16)); text(g, String(i + 1), x + 49, 548, 62, '#4a3a40', 0); if (t - 95.9 > 0.12 + i * 0.18) { g.strokeStyle = '#d82a20'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 16, 470); g.lineTo(x + 82, 570); g.moveTo(x + 82, 470); g.lineTo(x + 16, 570); g.stroke(); } }
  }
  if (t >= 97.8) { const k = sm((t - 97.8) / 0.35), press = t > 98.5 && t < 98.7 ? 0.93 : 1; g.save(); g.translate(540, 450); g.scale(k * press, k * press); blob(g, t > 98.6 ? '#5a5a64' : '#e8201a', 9, q => q.roundRect(-350, -85, 700, 170, 85)); text(g, 'సబ్‌స్క్రైబ్', 0, 28, 84, '#ffffff', 0); g.restore(); }
}

for (const [step, x, d, pose] of [[STEP1, 0.82, 5.75, asleep({ yaw: 1 })], [STEP2, 0.78, 5.75, R.P({ yaw: 0.5 })]]) shoe[step] = [x + R.solve(pose).footR[0] * U, d];
// ------------------------------------------------------------------ timeline of places: a cut only when the place changes
const SCENES = [[0, opening], [5.9, street], [10.45, preview], [14.9, order], [22.2, office], [25.85, habit], [29.2, getUp], [35.0, balcony], [37.95, couple], [42.45, raid], [54.2, wake], [57.3, caught], [69.1, pickle], [81.8, wash], [86.6, goHome], [89.4, morning]];

// ---- brand layout (owner's reference video): logo top left, white title box, faint watermark, one word at a time
let LOGO = null;
const capFont = s => `bold ${s}px "Noto Sans Telugu", "Noto Sans", "Noto Color Emoji"`;
function word(c, s, age) {                              // a single big caption word, with a small pop
  let size = 92; c.font = capFont(size); while (c.measureText(s).width > 940 && size > 50) { size -= 4; c.font = capFont(size); }
  const pop = 1 + 0.12 * Math.max(0, 1 - age / 0.12);
  c.save(); c.translate(540, 1650); c.scale(pop, pop); text(c, s, 0, 0, size, '#ffffff', 24); c.restore();
}
function overlay(c, t, hold, k) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (LOGO) c.drawImage(LOGO, 36, 36, 108, 108);
  const title = 'అర్ధరాత్రి వింత అతిథి! 🌙'; c.font = capFont(50); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const tw = c.measureText(title).width + 56;
  blob(c, '#ffffff', 0, q => q.roundRect(540 - tw / 2, 165, tw, 92, 18)); c.fillStyle = '#121212'; c.font = capFont(50); c.fillText(title, 540, 229);
  c.save(); c.globalAlpha = 0.28; c.fillStyle = '#ffffff'; c.font = 'bold 56px "Noto Sans"'; c.textAlign = 'right'; c.fillText('MANI UNTOLD', 1045, 1293); c.restore();
  if (hold) {                                           // the meme line, word by word across the clip
    const ws = hold.text.split(' '), total = ws.reduce((n, w) => n + w.length + 1, 0), span = hold.dur - 0.2;
    let at = 0, i = 0; while (i < ws.length - 1 && (k - 0.06) / span >= (at + ws[i].length + 1) / total) { at += ws[i].length + 1; i++; }
    word(c, ws[i], k - 0.06 - at / total * span); return;
  }
  let i = -1; while (i + 1 < TL.words.length && t >= TL.words[i + 1].t0 - 0.03) i++;
  if (i < 0) return; const w = TL.words[i];
  if (t > w.t1 + 0.45) return;
  word(c, w.w, (t - w.t0 + 0.03) / SPEED);
}
const zoomed = createCanvas(W, H), zc = zoomed.getContext('2d');
function frame(T) {
  const { t, hold, k } = clock(T); MEME = hold ? { h: hold, k } : null;
  for (const k in heads) delete heads[k];
  let i = SCENES.length - 1; while (SCENES[i][0] > t) i--;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  SCENES[i][1](t);
  if (hold) {                                         // punch in on whoever is talking
    const head = heads[hold.who] || { x: 540, y: 860 }, s = 1 + 0.28 * sm(k / 0.16) + 0.06 * k / hold.dur;
    const cx = clamp(head.x, 540 / s, W - 540 / s), cy = clamp(head.y + 200 / s, 960 / s, H - 960 / s);
    g.setTransform(1, 0, 0, 1, 0, 0); zc.clearRect(0, 0, W, H); zc.drawImage(out, 0, 0);
    g.drawImage(zoomed, 540 - cx * s, 960 - cy * s, W * s, H * s);
  }
  overlay(g, t, hold, k);
  return out;
}

(async () => {
  await loadPlates();
  LOGO = await loadImage(__dirname + '/../brand/logo.png');
  if (args.includes('--still')) {
    const i = args.indexOf('--still'), list = args[i + 1].split(','), dst = args[i + 2];
    fs.mkdirSync(dst, { recursive: true });
    for (const [k, v] of list.entries()) fs.writeFileSync(`${dst}/s${String(k).padStart(3, '0')}.jpg`, frame(Number(v)).toBuffer('image/jpeg', 90));
    return;
  }
  const i = args.indexOf('--range'), t0 = Number(args[i + 1]), t1 = Math.min(Number(args[i + 2]), END), dst = args[i + 3];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-g', '60', dst], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = Math.round(t0 * FPS); f < Math.round(t1 * FPS); f++) { frame(f / FPS); const b = Buffer.from(g.getImageData(0, 0, W, H).data.buffer); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  console.log('rendered', t0, t1, '->', dst);
})();
