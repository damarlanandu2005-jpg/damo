// 2D animation over the 3D plates.
//   node render.js --plates DIR --timeline ../timeline.json (--still SEC out.png | --range A B out.mp4)
'use strict';
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { shots, DIALOG, sideSleep } = require('./shots.js');
const R = globalThis.RIG;

const W = 1080, H = 1920, FPS = 30, PW = 1188, PH = 2112;
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const PL = opt('--plates', '/tmp/w26plates');
const TL = JSON.parse(fs.readFileSync(opt('--timeline', path.join(__dirname, '../timeline.json'))));
const END = Math.ceil((TL.duration + 0.25) * FPS) / FPS;

for (const f of ['/usr/share/fonts/truetype/noto/NotoSansTelugu-Bold.ttf', '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf']) {
  if (!GlobalFonts.registerFromPath(f)) throw new Error('missing font ' + f + ' (apt-get install fonts-noto-core)');
}
const FONT = '"Noto Sans Telugu", "Noto Sans"';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
const rnd = i => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------ plates
const cache = new Map();
async function plate(id) {
  if (cache.has(id)) return cache.get(id);
  const meta = JSON.parse(fs.readFileSync(`${PL}/${id}.json`));
  const rec = { meta, bg: await loadImage(`${PL}/${id}.jpg`), front: meta.front ? await loadImage(`${PL}/${id}_front.png`) : null };
  const names = require('./shots.js').plates[id].anchorNames;
  rec.anchor = Object.fromEntries(names.map((n, i) => [n, meta.anchors[i]]));
  cache.set(id, rec);
  return rec;
}

// ------------------------------------------------------------------ light on the 2D characters
const LIGHT = {
  night: { top: '#d9d2f4', bot: '#a99cc8', rim: 'rgba(120,170,255,.75)', dx: 7 },
  fridge: { top: '#e4eefc', bot: '#b4b4d8', rim: 'rgba(190,240,255,.9)', dx: -9 },
  lit: { top: '#fffdf6', bot: '#e6d4d0', rim: 'rgba(255,244,200,.65)', dx: -6 },
  day: { top: '#ffffff', bot: '#e8dce4', rim: 'rgba(255,230,170,.7)', dx: -7 },
};
const lightOf = id => id.startsWith('k_fridge') ? LIGHT.fridge : id.includes('lit') || id === 'k_two' || id === 'k_uncle' || id === 'sink' || id === 'k_jar' ? LIGHT.lit : id.startsWith('o_') || id.startsWith('h_morning') ? LIGHT.day : LIGHT.night;

const A = createCanvas(W, H), a = A.getContext('2d');
const T = createCanvas(W, H), t_ = T.getContext('2d');
const out = createCanvas(W, H), g = out.getContext('2d');

function shade(L, y0, y1) {
  const copy = () => { t_.globalCompositeOperation = 'source-over'; t_.clearRect(0, 0, W, H); t_.drawImage(A, 0, 0); };
  // key tint: warm above, cool bounce below
  copy(); t_.globalCompositeOperation = 'source-in';
  const gr = t_.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, L.top); gr.addColorStop(1, L.bot);
  t_.fillStyle = gr; t_.fillRect(0, 0, W, H);
  a.save(); a.globalCompositeOperation = 'multiply'; a.drawImage(T, 0, 0); a.restore();
  // rim light along one side
  copy(); t_.globalCompositeOperation = 'source-in'; t_.fillStyle = L.rim; t_.fillRect(0, 0, W, H);
  t_.globalCompositeOperation = 'destination-out'; t_.drawImage(A, L.dx, 5);
  a.save(); a.globalCompositeOperation = 'screen'; a.drawImage(T, 0, 0); a.restore();
}

// ------------------------------------------------------------------ small drawn things
const INK = '#1c1218';
function blob(c, fill, lw, path_) { c.beginPath(); path_(c); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } }
const oval = (c, x, y, rx, ry, fill, lw = 0, rot = 0) => blob(c, fill, lw, q => q.ellipse(x, y, rx, ry, rot, 0, 7));
function text(c, s, x, y, size, fill, { stroke = INK, lw = size * 0.22, align = 'center' } = {}) {
  c.font = `bold ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

function mango(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  blob(c, '#c22a12', 5, q => q.roundRect(-34, -22, 68, 40, 14));
  blob(c, '#7c9a2a', 0, q => q.roundRect(-34, 10, 68, 10, 5));
  for (const [dx, dy] of [[-14, -8], [8, -2], [18, -12]]) oval(c, dx, dy, 4, 3, '#f4b020');
  oval(c, -12, -13, 10, 4, 'rgba(255,255,255,.65)');
  c.restore();
}

// a hand with a sleeve coming into a macro shot; (x,y) = fingertip
function hand(c, x, y, s, ang, skin, sleeve) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  blob(c, sleeve, 9, q => q.roundRect(-70, 250, 140, 620, 55));
  blob(c, '#fff1d8', 8, q => q.roundRect(-66, 235, 132, 48, 18));
  blob(c, skin, 9, q => { q.moveTo(-62, 250); q.bezierCurveTo(-105, 190, -95, 110, -40, 95); q.lineTo(30, 90); q.bezierCurveTo(95, 100, 100, 180, 62, 250); });
  blob(c, skin, 9, q => q.roundRect(-28, -14, 50, 150, 25));
  for (const [dx, dy] of [[24, 82], [58, 108]]) blob(c, skin, 9, q => q.roundRect(dx, dy, 40, 78, 20));
  blob(c, skin, 9, q => { q.ellipse(-70, 140, 26, 58, -0.55, 0, 7); });
  c.restore();
}

function jaadiInHand(c, x, y) {
  blob(c, '#efe0bc', 14, q => { q.moveTo(x - 150, y - 40); q.bezierCurveTo(x - 260, y + 40, x - 240, y + 220, x - 120, y + 250); q.lineTo(x + 120, y + 250); q.bezierCurveTo(x + 240, y + 220, x + 260, y + 40, x + 150, y - 40); });
  blob(c, '#7a2c0c', 14, q => q.roundRect(x - 160, y - 110, 320, 90, 30));
  blob(c, '#c81414', 14, q => q.ellipse(x, y - 125, 190, 60, 0, 0, 7));
  oval(c, x - 90, y + 40, 34, 70, 'rgba(255,255,255,.6)', 0, 0.3);
}

// ------------------------------------------------------------------ characters
function drawChar(ch, rec, view, tShot, dur, t, talk) {
  const A0 = rec.anchor[ch.at];
  let x = A0.x, y = A0.y, px = A0.px;
  if (ch.to) {
    const B = rec.anchor[ch.to], u = clamp(tShot / (dur * (ch.walkEnd || 1)), 0, 1);
    x = lerp(A0.x, B.x, u); y = lerp(A0.y, B.y, u); px = lerp(A0.px, B.px, u);
  }
  const u = clamp(tShot / dur, 0, 1);
  let pose = ch.pose(t, u, talk);
  if (ch.to && ch.walkEnd && tShot > dur * ch.walkEnd) pose = { ...R.P({ face: 'sleep', yaw: pose.yaw, wR: [560, -1150], gR: 'grip' }) };
  const k = px / 2400;
  const S = R.solve(pose);
  a.save();
  a.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
  if (rec.meta.marks.seat && ch.clip === 'seat') { a.beginPath(); a.rect(-500, -500, PW + 1000, rec.meta.marks.seat[1] + 500); a.clip(); }
  a.translate(x, y);
  if (ch.lie) { a.rotate(-Math.PI / 2); }
  a.scale(k, k);
  R.paint(a, R.person(ch.who), { ...pose }, 0, { ground: false });
  const sx = S.handR[0], sy = S.handR[1];
  if (pose.morsel) { oval(a, sx - 5, sy - 55, 58, 44, '#fffbee', 12); for (let i = 0; i < 6; i++) oval(a, sx - 35 + rnd(i) * 66, sy - 80 + rnd(i + 9) * 45, 13, 8, '#e8e0c8', 0, rnd(i) * 3); }
  if (pose.holdJar) jaadiInHand(a, (S.handL[0] + S.handR[0]) / 2, (S.handL[1] + S.handR[1]) / 2 - 90);
  a.restore();
  // head position on screen, for effects
  let hx = S.head[0] * k, hy = S.head[1] * k;
  if (ch.lie) [hx, hy] = [hy, -hx];
  return { who: ch.who, x: view.ox + (x + hx) * view.s, y: view.oy + (y + hy) * view.s, r: 330 * k * view.s, foot: view.oy + y * view.s, fx: view.ox + x * view.s, h: px * view.s };
}

// ------------------------------------------------------------------ effects
function sparkle(c, x, y, r, al) {
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = al; c.fillStyle = '#fff8d8'; c.translate(x, y);
  c.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.16 : r, an = i * Math.PI / 4; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.fill(); c.restore();
}
function steam(c, x, y, t, s) {
  c.save(); c.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.45 + k / 3) % 1;
    c.strokeStyle = `rgba(235,240,255,${0.24 * Math.sin(ph * Math.PI)})`; c.lineWidth = 17 * s;
    c.beginPath();
    for (let i = 0; i <= 12; i++) { const q = i / 12; c.lineTo(x + (k - 1) * 55 * s + Math.sin(q * 7 + t * 2.4 + k * 2) * 20 * s, y - (ph * 90 + q * 150) * s); }
    c.stroke();
  }
  c.restore();
}
function zzz(c, x, y, t) {
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.55 + k / 3) % 1;
    c.save(); c.globalAlpha = Math.sin(ph * Math.PI);
    text(c, 'Z', x + ph * 90 + Math.sin(ph * 6) * 14, y - ph * 150, 40 + ph * 46, '#cfe4ff', { lw: 12 });
    c.restore();
  }
}
const view2screen = (view, p) => [view.ox + p[0] * view.s, view.oy + p[1] * view.s];

function effects(c, sh, rec, view, heads, tShot, dur, t) {
  const u = tShot / dur, M = rec.meta.marks, mp = k => view2screen(view, M[k]);
  const hero = heads.find(h => h.who === 'mani'), unc = heads.find(h => h.who === 'nanna');
  const pop = clamp(tShot / 0.18, 0, 1);
  for (const f of sh.fx) {
    if (f === 'zzz' && hero) zzz(c, hero.x + hero.r * 0.8, hero.y - hero.r * 0.7, t);
    if (f === 'zzzbed' && hero) zzz(c, hero.x + 20, hero.y - hero.r * 0.9, t);
    if (f === 'zzzsleepers') heads.filter(h => h.who !== 'mani').forEach((h, i) => zzz(c, h.x, h.y - h.r, t + i * 0.37));
    if (f === 'dream' && tShot > 0.5) {
      const k = ease(clamp((tShot - 0.5) / 0.4, 0, 1));
      c.save(); c.translate(600, 640); c.scale(k, k);
      for (const [dx, dy, r] of [[-190, 235, 16], [-140, 190, 28]]) oval(c, dx, dy, r, r, '#fff', 7);
      for (const [dx, dy, r] of [[-110, 0, 105], [0, -50, 135], [130, -10, 110], [60, 55, 120], [-50, 60, 105]]) oval(c, dx, dy, r + 7, r + 7, INK);
      for (const [dx, dy, r] of [[-110, 0, 105], [0, -50, 135], [130, -10, 110], [60, 55, 120], [-50, 60, 105]]) oval(c, dx, dy, r, r, '#fffdf8');
      if (tShot < dur * 0.55) {                                    // office files ...
        for (let i = 0; i < 6; i++) blob(c, ['#e8c860', '#d84a3c', '#3a8ac8'][i % 3], 6, q => q.roundRect(-95 + (i % 2) * 12, 60 - i * 32, 180, 28, 6));
        text(c, '!!', 130, 20, 84, '#e03020', { lw: 0 });
      } else {                                                     // ... turn into curd rice
        blob(c, '#c8d0da', 8, q => { q.moveTo(-125, 10); q.bezierCurveTo(-105, 120, 105, 120, 125, 10); });
        oval(c, 0, 8, 125, 34, '#e8eef4', 7); oval(c, 0, -6, 100, 40, '#fffbee', 6);
        for (let i = 0; i < 26; i++) oval(c, -80 + rnd(i) * 160, -28 + rnd(i + 40) * 34, 9, 5, '#e6dcc0', 0, rnd(i + 7) * 3);
        for (let i = 0; i < 5; i++) oval(c, -60 + i * 30, -20 + (i % 2) * 14, 6, 5, '#2e7a22');
        sparkle(c, 110, -60, 36, 1);
      }
      c.restore();
    }
    if (f === 'oneoclock') {
      const [x, y] = [540, 1230];
      c.save(); c.translate(x, y); c.scale(1 + 0.04 * Math.sin(t * 6), 1);
      text(c, '1:00 AM', 0, 0, 120, '#ff5a3c'); c.restore();
    }
    if (f === 'shock' && unc) {
      c.save(); c.strokeStyle = '#ffe23a'; c.lineWidth = 16; c.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const an = -Math.PI * (0.12 + 0.76 * i / 6), r0 = unc.r * 1.45, r1 = r0 + 30 + 45 * pop + 10 * Math.sin(t * 20 + i); c.beginPath(); c.moveTo(unc.x + Math.cos(an) * r0, unc.y + Math.sin(an) * r0); c.lineTo(unc.x + Math.cos(an) * r1, unc.y + Math.sin(an) * r1); c.stroke(); }
      c.restore();
    }
    if (f === 'question' && unc) text(c, '?!', unc.x + unc.r * 1.25, unc.y - unc.r * 0.7, 130 * (0.6 + 0.4 * pop), '#ffe23a');
    if (f === 'sweat' && hero) { const d = (tShot * 90) % 80; blob(c, '#9adcff', 6, q => { const x = hero.x + hero.r * 0.85, y = hero.y - hero.r * 0.4 + d; q.moveTo(x, y - 34); q.quadraticCurveTo(x + 26, y + 6, x, y + 18); q.quadraticCurveTo(x - 26, y + 6, x, y - 34); }); }
    if (f === 'steam') { const [x, y] = M.rice ? mp('rice') : [540, 1200]; steam(c, x, y, t, view.s); }
    if (f === 'glint') { const [x, y] = M.rice ? mp('rice') : M.jar ? mp('jar') : [600, 900]; sparkle(c, x + 90, y - 60, 52 * Math.max(0, Math.sin((tShot - 0.2) * 5)), 0.95); sparkle(c, x - 120, y + 10, 34 * Math.max(0, Math.sin((tShot - 0.7) * 5)), 0.8); }
    if (f === 'mixhand') {
      const [x, y] = mp('rice');
      const an = tShot * 7.5, hx = x + Math.cos(an) * 85, hy = y - 20 + Math.sin(an) * 34;
      hand(c, hx, hy, 1.0, 2.45 + Math.cos(an) * 0.07, '#c88a68', '#f59a3c');
      for (let i = 0; i < 9; i++) oval(c, hx - 40 + rnd(i) * 80, hy - 18 + rnd(i + 3) * 36, 11, 7, '#fffbee', 3, rnd(i) * 3);
      steam(c, x, y - 40, t, 1);
    }
    if (f === 'hand') {
      const sw = sh.swap.at * dur, k = ease(clamp(tShot / sw, 0, 1)), back = clamp((tShot - sw - 0.25) / 0.4, 0, 1);
      const latch = !!M.knob;
      const [x, y] = latch ? mp('knob') : mp('sw');
      const dx = latch && tShot > sw ? 0 : (1 - k) * (latch ? 220 : 160);
      hand(c, x + dx + back * 300, y + 8 + (1 - k) * 260 + back * 420, latch ? 0.82 : 0.9, latch ? -0.55 : -0.35, latch ? '#c88a68' : '#b87850', latch ? '#f59a3c' : '#f2f2f6');
    }
    if (f === 'flash') {
      const sw = sh.swap.at * dur, d = tShot - sw;
      if (d >= 0 && d < 0.28) { c.fillStyle = `rgba(255,252,230,${0.75 * (1 - d / 0.28)})`; c.fillRect(0, 0, W, H); }
      if (d >= 0) text(c, 'టక్!', 700, 640, 110, '#ffe23a');
    }
    if (f === 'cctv' && M.cctv) { const [x, y] = mp('cctv'); if ((t * 2) % 1 < 0.6) { const r = c.createRadialGradient(x, y, 2, x, y, 55); r.addColorStop(0, 'rgba(255,40,40,.95)'); r.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = r; c.fillRect(x - 60, y - 60, 120, 120); } }
    if (f === 'breeze' && M.fan) {
      const [x, y] = mp('fan');
      c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(200,230,255,.5)'; c.lineWidth = 9;
      for (let i = 0; i < 4; i++) { const ph = (t * 1.1 + i / 4) % 1; c.globalAlpha = Math.sin(ph * Math.PI); c.beginPath(); const x0 = x - 60 - ph * 300, y0 = y - 90 + i * 60; c.moveTo(x0, y0); c.quadraticCurveTo(x0 - 55, y0 - 22, x0 - 120, y0 + 6); c.stroke(); }
      c.restore();
    }
    if (f === 'cold' && M.cold) {
      const [x, y] = mp('cold');
      for (let i = 0; i < 9; i++) { const ph = (t * 0.5 + rnd(i)) % 1, r = 40 + ph * 70; const gx = x - ph * 260, gy = y + 60 + rnd(i + 5) * 260 + ph * 80; const rg = c.createRadialGradient(gx, gy, 0, gx, gy, r); rg.addColorStop(0, `rgba(210,240,255,${0.22 * Math.sin(ph * Math.PI)})`); rg.addColorStop(1, 'rgba(210,240,255,0)'); c.fillStyle = rg; c.fillRect(gx - r, gy - r, r * 2, r * 2); }
    }
    if (f === 'clang') { for (const [x, y, d, s] of [[800, 560, 0.05, 'టంగ్!'], [260, 470, 0.45, 'ఠంగ్!']]) if (tShot > d) { c.save(); c.translate(x + Math.sin(t * 40) * 6, y); c.rotate(x > 500 ? 0.14 : -0.14); text(c, s, 0, 0, 96, '#ffe23a'); c.restore(); } }
    if (f === 'dim') { const r = c.createRadialGradient(560, 1000, 300, 560, 1000, 1300); r.addColorStop(0, 'rgba(10,0,30,0)'); r.addColorStop(1, 'rgba(10,0,30,.55)'); c.fillStyle = r; c.fillRect(0, 0, W, H); }
    if (f === 'drop') {
      const sw = sh.swap.at * dur;
      for (const [i, key] of [[0, 'p1'], [1, 'p2']]) {
        const t0 = sw - 0.42 + i * 0.0, k = clamp((tShot - t0 + i * 0.12) / 0.42, 0, 1);
        const [x, y] = mp(key);
        if (tShot < sw) mango(c, x + (1 - k) * (i ? 60 : -40), lerp(380 + i * 90, y, k * k), 1.5, (1 - k) * (i ? 3 : -2.4) + 0.4);
        else if (tShot < sw + 0.3) sparkle(c, x, y - 10, 50 * (1 - (tShot - sw) / 0.3), 1);
      }
      if (tShot < sw) { jaadiMouth(c, 540, 330); }
    }
    if (f === 'water' && M.basin) { const [x, y] = mp('basin'); for (let i = 0; i < 12; i++) { const ph = (t * 2.2 + rnd(i)) % 1, dx = (rnd(i + 3) - 0.5) * 240 * ph; oval(c, x + dx, y - Math.sin(ph * Math.PI) * 90 * (0.4 + rnd(i + 8)), 8 * (1 - ph) + 3, 10 * (1 - ph) + 4, 'rgba(190,230,255,.9)', 3); } }
    if (f === 'ping') { if (tShot > 0.3) { const k = ease(clamp((tShot - 0.3) / 0.25, 0, 1)); c.save(); c.translate(540, 520); c.scale(k, k); blob(c, '#ffffff', 7, q => q.roundRect(-330, -70, 660, 140, 40)); oval(c, -255, 0, 44, 44, '#25b04a', 6); blob(c, '#fff', 0, q => { q.moveTo(-270, -22); q.lineTo(-232, 0); q.lineTo(-270, 22); }); text(c, 'CCTV వీడియో వచ్చింది', 40, 20, 52, INK, { lw: 0 }); c.restore(); } }
    if (f === 'shame' && hero) { c.save(); c.strokeStyle = '#ff5070'; c.lineWidth = 11; c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = hero.x + s * (hero.r * 0.62) + i * 22 - 22, y = hero.y + hero.r * 0.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 12, y + 34); c.stroke(); } c.restore(); }
    if (f === 'calendar') {
      blob(c, '#fffaf0', 8, q => q.roundRect(105, 330, 870, 300, 36));
      blob(c, '#d83a2a', 0, q => q.roundRect(105, 330, 870, 84, [36, 36, 0, 0]));
      text(c, 'వారం రోజులు', 540, 392, 52, '#fff', { lw: 0 });
      for (let i = 0; i < 7; i++) {
        const x = 130 + i * 120;
        blob(c, '#f0e6d8', 5, q => q.roundRect(x, 450, 98, 140, 16));
        text(c, String(i + 1), x + 49, 548, 62, '#4a3a40', { lw: 0 });
        if (tShot > 0.12 + i * 0.18) { c.strokeStyle = '#d82a20'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 16, 470); c.lineTo(x + 82, 570); c.moveTo(x + 82, 470); c.lineTo(x + 16, 570); c.stroke(); }
      }
    }
    if (f === 'subscribe') {
      const k = ease(clamp(tShot / 0.35, 0, 1)), press = tShot > 0.7 && tShot < 0.9 ? 0.93 : 1;
      c.save(); c.translate(540, 450); c.scale(k * press, k * press);
      blob(c, tShot > 0.8 ? '#5a5a64' : '#e8201a', 9, q => q.roundRect(-350, -85, 700, 170, 85));
      text(c, 'సబ్‌స్క్రైబ్', 0, 28, 84, '#ffffff', { lw: 0 });
      c.restore();
      hand(c, 800 - 60 * ease(clamp(tShot / 0.7, 0, 1)), 505 + (tShot > 0.7 && tShot < 0.9 ? -14 : 30), 0.62, -0.6, '#c88a68', '#f59a3c');
    }
  }
}

function jaadiMouth(c, x, y) {       // the tipped jar above the plate
  c.save(); c.translate(x - 10, y - 60); c.rotate(2.35); c.scale(1.05, 1.05);
  jaadiInHand(c, 0, 0);
  c.restore();
  hand(c, x + 120, y - 40, 0.75, 1.9, '#b87850', '#f2f2f6');
}

// ------------------------------------------------------------------ the CCTV clip on the phone
async function phoneScreen(c, t, tShot) {
  const rec = await plate('bal_wide');
  const k = ease(clamp(tShot / 0.3, 0, 1));
  c.save(); c.fillStyle = `rgba(20,10,30,${0.45 * k})`; c.fillRect(0, 0, W, H);
  c.translate(540, 840); c.scale(0.75 + 0.25 * k, 0.75 + 0.25 * k); c.translate(-540, -840);
  blob(c, '#15161c', 10, q => q.roundRect(150, 250, 780, 1130, 84));
  const sx = 180, sy = 330, sw = 720, sh_ = 960;
  c.save(); rrect(c, sx, sy, sw, sh_, 24); c.clip();
  const s = sw / PW * 1.12, ox = sx - (PW * s - sw) / 2, oy = sy - PH * s * 0.2;
  c.drawImage(rec.bg, ox, oy, PW * s, PH * s);
  const A0 = rec.anchor.a, B = rec.anchor.b, u = clamp(tShot / 2.5, 0, 1);
  c.save(); c.translate(ox + lerp(A0.x, B.x, u) * s, oy + lerp(A0.y, B.y, u) * s); c.scale(A0.px * s / 2400, A0.px * s / 2400);
  R.paint(c, R.person('mani'), sideSleep(t, 1), 0, { ground: false }); c.restore();
  if (rec.front) c.drawImage(rec.front, ox, oy, PW * s, PH * s);
  c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(80,200,150,.55)'; c.fillRect(sx, sy, sw, sh_); c.globalCompositeOperation = 'source-over';
  for (let y = sy; y < sy + sh_; y += 8) { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(sx, y, sw, 3); }
  if ((t * 2) % 1 < 0.65) oval(c, sx + 55, sy + 60, 18, 18, '#ff2a20');
  text(c, 'REC  CAM-2', sx + 90, sy + 78, 46, '#fff', { align: 'left', lw: 9 });
  text(c, '01:07:' + String(12 + Math.floor(tShot * 1.0)).padStart(2, '0') + ' AM', sx + sw - 30, sy + sh_ - 34, 48, '#fff', { align: 'right', lw: 9 });
  c.restore();
  blob(c, '#33363f', 0, q => q.roundRect(430, 272, 220, 34, 17));
  c.restore();
}

// ------------------------------------------------------------------ banner, captions, sound words
function banner(c) {
  c.save();
  blob(c, 'rgba(22,12,38,.88)', 0, q => q.roundRect(150, 118, 780, 128, 40));
  c.lineWidth = 7; c.strokeStyle = '#ffd21c'; rrect(c, 150, 118, 780, 128, 40); c.stroke();
  text(c, 'అర్ధరాత్రి వింత అతిథి', 540, 204, 62, '#ffffff', { lw: 0 });
  c.restore();
}
const chunks = [];
{
  const byLine = TL.lines.map((_, i) => TL.words.filter(w => w.line === i));
  for (const ws of byLine) {
    let cur = [];
    for (const w of ws) {
      const len = cur.reduce((n, q) => n + q.w.length + 1, 0) + w.w.length;
      if (cur.length && (cur.length >= 3 || len > 22)) { chunks.push(cur); cur = []; }
      cur.push(w);
    }
    if (cur.length) chunks.push(cur);
  }
}
function captions(c, t) {
  let i = -1;
  while (i + 1 < chunks.length && t >= chunks[i + 1][0].t0 - 0.06) i++;
  if (i < 0) return;
  const ws = chunks[i];
  if (t > ws[ws.length - 1].t1 + 0.5 && !(i + 1 < chunks.length && chunks[i + 1][0].t0 - t < 0.1)) return;
  let size = 82;
  c.font = `bold ${size}px ${FONT}`;
  const gap = () => size * 0.3;
  const total = () => ws.reduce((n, w) => n + c.measureText(w.w).width, 0) + gap() * (ws.length - 1);
  // two rows when too wide
  let rows = [ws];
  if (total() > 960 && ws.length > 1) rows = [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))];
  rows.forEach((row, r) => {
    let sz = size; c.font = `bold ${sz}px ${FONT}`;
    const width = () => row.reduce((n, w) => n + c.measureText(w.w).width, 0) + sz * 0.3 * (row.length - 1);
    while (width() > 980 && sz > 44) { sz -= 4; c.font = `bold ${sz}px ${FONT}`; }
    let x = 540 - width() / 2;
    const y = 1468 + r * 112 - (rows.length - 1) * 40;
    for (const w of row) {
      c.font = `bold ${sz}px ${FONT}`;
      const wd = c.measureText(w.w).width;
      const on = t >= w.t0 - 0.03 && t < w.t1 + 0.08;
      text(c, w.w, x + wd / 2, y - (on ? 6 : 0), sz, on ? '#ffd21c' : '#ffffff', { lw: 18 });
      x += wd + sz * 0.3;
    }
  });
}

// ------------------------------------------------------------------ one frame
let vignette = null;
async function frame(t) {
  let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].t0) i++;
  const sh = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t0 : END;
  const dur = t1 - sh.t0, tShot = t - sh.t0, u = clamp(tShot / dur, 0, 1);
  const id = sh.swap && u >= sh.swap.at ? sh.swap.plate : sh.plate;
  const rec = await plate(id);
  // camera: slow move over the oversized plate, with a tiny punch on each cut
  const punch = 0.025 * Math.max(0, 1 - tShot / 0.22);
  const z = lerp(sh.z[0], sh.z[1], ease(u) * 0.6 + u * 0.4) + punch;
  const s = z * W / PW;
  const vw = W / s, vh = H / s;
  const cx = clamp(sh.f[0] * PW, vw / 2, Math.max(vw / 2, PW - vw / 2)), cy = clamp(sh.f[1] * PH, vh / 2, Math.max(vh / 2, PH - vh / 2));
  const view = { s, ox: W / 2 - cx * s, oy: H / 2 - cy * s };

  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.drawImage(rec.bg, view.ox, view.oy, PW * s, PH * s);

  const word = TL.words.find(w => t >= w.t0 && t < w.t1);
  const talk = word && DIALOG[word.line] ? 0.2 + 0.65 * Math.abs(Math.sin((t - word.t0) * 15)) : 0;
  const L = lightOf(id);
  const heads = [];
  const layer = list => {
    if (!list.length) return;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, W, H);
    let y0 = H, y1 = 0;
    for (const ch of list) { const h = drawChar(ch, rec, view, tShot, dur, t, talk); heads.push(h); y0 = Math.min(y0, h.y - h.r); y1 = Math.max(y1, h.foot); }
    shade(L, y0, Math.max(y1, y0 + 1));
    // contact shadows on the floor
    for (let k = heads.length - list.length; k < heads.length; k++) {
      const ch = list[k - (heads.length - list.length)], h = heads[k];
      if (ch.lie || ch.clip || /sit/.test(ch.at)) continue;
      g.save(); g.translate(h.fx, h.foot); g.scale(1, 0.2);
      const r = h.h * 0.24, rg = g.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, 'rgba(8,0,18,.62)'); rg.addColorStop(1, 'rgba(8,0,18,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
    }
    g.drawImage(A, 0, 0);
  };
  layer(sh.chars.filter(c => !c.over));
  if (rec.front) g.drawImage(rec.front, view.ox, view.oy, PW * s, PH * s);
  layer(sh.chars.filter(c => c.over));

  effects(g, sh, rec, view, heads, tShot, dur, t);
  if (sh.fx.includes('phone')) await phoneScreen(g, t, tShot);

  if (!vignette) { vignette = createCanvas(W, H); const v = vignette.getContext('2d'); const r = v.createRadialGradient(540, 900, 500, 540, 960, 1250); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.38)'); v.fillStyle = r; v.fillRect(0, 0, W, H); }
  g.drawImage(vignette, 0, 0);
  banner(g);
  captions(g, t);
  return out;
}

(async () => {
  if (args.includes('--still')) {
    const i = args.indexOf('--still');
    const list = args[i + 1].split(','), dst = args[i + 2];
    for (const [k, v] of list.entries()) {
      const c = await frame(Number(v));
      fs.writeFileSync(list.length > 1 ? `${dst}/s${String(k).padStart(2, '0')}.jpg` : dst, c.toBuffer('image/jpeg', 90));
    }
    return;
  }
  const i = args.indexOf('--range');
  const t0 = Number(args[i + 1]), t1 = Math.min(Number(args[i + 2]), END), dst = args[i + 3];
  const f0 = Math.round(t0 * FPS), f1 = Math.round(t1 * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-g', '60', dst], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) {
    await frame(f / FPS);
    const buf = Buffer.from(g.getImageData(0, 0, W, H).data.buffer);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', code => code ? rej(new Error('ffmpeg ' + code)) : res()));
  console.log('rendered frames', f0, f1, '->', dst);
})();
