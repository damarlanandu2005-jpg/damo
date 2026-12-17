// Draws one character of the Mani cast on a 2D canvas, from a spec (who + what they wear) and a pose (rig.js).
import {solve, rest, lerp, clamp, isSide, LEN} from './rig.js';
import {drawProfile} from './profile.js';
const expr = (f) => typeof f === 'object' && f ? f : EXPR[f] ?? EXPR.smile;
// every character is drawn in code, from simple shapes
import {traced} from './traced.js';
export const INK = '#1c1218';
const TAU = Math.PI * 2, LW = 15;

/* ---------- small helpers ---------- */
const trace = (c, f) => { c.beginPath(); f(c); };
export function shape(c, fill, f, lw = LW, ink = INK) { trace(c, f); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
const line = (c, col, lw, f) => { trace(c, f); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
const oval = (c, x, y, rx, ry, fill, lw = 0, rot = 0, ink = INK) => shape(c, fill, (k) => k.ellipse(x, y, rx, ry, rot, 0, TAU), lw, ink);
const rrect = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
// filled shape with the sheet's look: soft crescent shade on the lower right, small gloss, ink outline
function part(c, base, f, [x, y, w, h], {lw = LW, gloss = false, shade = 'rgba(70,10,60,.27)', deco} = {}) {
  trace(c, f); c.closePath(); c.fillStyle = base; c.fill();
  c.save(); trace(c, f); c.closePath(); c.clip();
  deco?.(c);
  c.fillStyle = shade; c.beginPath(); c.rect(x - w, y - h, w * 3, h * 3); c.ellipse(x + w * 0.37, y + h * 0.33, w * 0.6, h * 0.6, 0, 0, TAU); c.fill('evenodd');
  c.restore();
  if (gloss) { c.save(); c.globalAlpha = 0.28; oval(c, x + w * 0.27, y + h * 0.2, w * 0.1, h * 0.055, '#fff', 0, -0.5); c.restore(); }
  if (lw) { trace(c, f); c.closePath(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); }
}
const darker = (hex, k = 0.72) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

/* ---------- limbs ---------- */
function weaveLines(c, x, y, w, h) {
  c.lineWidth = 3;
  for (const [col, ox] of [['rgba(0,0,0,.07)', 0], ['rgba(255,255,255,.07)', 8]]) { c.strokeStyle = col; c.beginPath(); for (let v = y + ox; v < y + h; v += 16) { c.moveTo(x, v); c.lineTo(x + w, v); } for (let u = x + ox; u < x + w; u += 16) { c.moveTo(u, y); c.lineTo(u, y + h); } c.stroke(); }
}
export function capsule(c, a, b, r0, r1, col, weave) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  c.save(); c.translate(...a); c.rotate(ang);
  const f = (k) => { k.arc(0, 0, r0, Math.PI / 2, -Math.PI / 2); k.arc(L, 0, r1, -Math.PI / 2, Math.PI / 2); };
  part(c, col, f, [-r0, -r0, L + r0 + r1, 2 * r0], {shade: 'rgba(60,10,50,.22)', deco: weave ? (k) => weaveLines(k, -r0, -r0, L + r0 + r1, 2 * r0) : null});
  c.globalAlpha = 0.35; oval(c, r0 * 0.1, -r0 * 0.45, 16, 14, '#fff'); c.restore();
}
export function hand(c, J, S, skin, gesture) {
  const w = J['wrist' + S], e = J['elbow' + S], ang = Math.atan2(w[1] - e[1], w[0] - e[0]), side = S === 'L' ? 1 : -1;
  const finger = (x, y, len, wd = 38, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); const top = Math.min(0, len), h = Math.abs(len); part(c, skin, rrect(-wd / 2, top, wd, h, wd / 2), [-wd / 2, top, wd, h], {lw: 11}); c.restore(); };
  c.save(); c.translate(...w);
  if (gesture === 'thumb') { c.translate(Math.cos(ang) * LEN.hand, Math.sin(ang) * LEN.hand); c.translate(0, -80); finger(-side * 18, 50, -125, 58); }
  else c.rotate(ang - Math.PI / 2);          // +y now points from wrist to fingertips
  if (gesture === 'point') { finger(side * 8, 90, 105, 46); }
  else if (gesture === 'open') for (let i = -1.5; i <= 1.5; i++) finger(i * 40, 100, 72, 40, -i * 0.17);
  else if (gesture === 'grip') { /* the fingers are drawn over the thing held, by grip() */ }
  else if (gesture === 'rest') for (let i = -1.5; i <= 1.5; i++) finger(i * 37, 112, 50);
  part(c, skin, (k) => k.ellipse(0, 80, 85, 80, 0, 0, TAU), [-85, 0, 170, 160]);
  c.globalAlpha = 0.35; oval(c, -side * 25, 40, 30, 14, '#fff', 0, -0.3); c.globalAlpha = 1;
  if (gesture !== 'thumb' && gesture !== 'grip') { c.save(); c.translate(side * 66, 98); c.rotate(-side * 0.55); part(c, skin, (k) => k.ellipse(0, 0, 38, 62, 0, 0, TAU), [-38, -62, 76, 124], {lw: 12}); c.restore(); }
  c.restore();
}
// four fingers wrapped across the thing in the hand, and the thumb over them: drawn after the prop
export function grip(c, J, S, skin) {
  const h = J['hand' + S], side = S === 'L' ? 1 : -1;
  c.save(); c.translate(h[0], h[1]);
  for (let i = 0; i < 4; i++) { const y = -45 + i * 35; part(c, skin, rrect(-side * 20 - 68, y, 128, 40, 20), [-side * 20 - 68, y, 128, 40], {lw: 10}); }
  c.translate(side * 55, -35); c.rotate(side * 0.9); part(c, skin, (k) => k.ellipse(0, 0, 34, 60, 0, 0, TAU), [-34, -60, 68, 120], {lw: 11});
  c.restore();
}
function arm(c, J, S, o, skin, p) {
  const s = J['shoulder' + S], e = J['elbow' + S], w = J['wrist' + S];
  const sleeve = o.top === 'banian' ? skin : o.sleeve ?? o.c1, short = o.short;
  const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  capsule(c, s, mid(s, e, 0.72), 72, 68, sleeve, true);
  { const m = mid(s, e, 0.45), a = Math.atan2(e[1] - s[1], e[0] - s[0]) - Math.PI / 2; c.save(); c.translate(...m); c.rotate(a); line(c, 'rgba(60,15,50,.28)', 7, (k) => { k.moveTo(-34, 0); k.quadraticCurveTo(0, 30, 36, -2); }); c.restore(); }
  capsule(c, mid(e, w, 0.04), mid(e, w, 0.9), 63, 56, short ? skin : sleeve, !short);
  if (!short) { const a = Math.atan2(w[1] - e[1], w[0] - e[0]); c.save(); c.translate(...w); c.rotate(a - Math.PI / 2); part(c, o.cuff ?? '#fff3e0', rrect(-70, -22, 140, 48, 18), [-70, -22, 140, 48], {lw: 11}); c.restore(); }
  if (o.bangles && p) { const a = Math.atan2(w[1] - e[1], w[0] - e[0]); c.save(); c.translate(...w); c.rotate(a - Math.PI / 2); for (const y of [-8, 18]) line(c, o.bangles, 17, (k) => { k.moveTo(-66, y); k.quadraticCurveTo(0, y + 14, 66, y); }); c.restore(); }
  hand(c, J, S, skin, p['g' + S]);
}
function leg(c, J, S, o, skin) {
  const h = J['hip' + S], k = J['knee' + S], f = J['foot' + S], col = o.shorts ? skin : o.leg;
  const path = (x) => { x.moveTo(h[0], h[1] - 40); x.quadraticCurveTo(k[0], k[1], f[0], f[1]); };
  c.lineCap = 'round'; line(c, INK, 165 + LW * 2, path); line(c, col, 165, path);
  c.save(); c.globalAlpha = 0.22; c.translate(38, 0); line(c, '#3c0a32', 55, path); c.restore();
  c.save(); c.lineCap = 'butt'; c.setLineDash([4, 12]); line(c, 'rgba(255,255,255,.08)', 140, path); c.restore();
  if (o.shorts) { const m = [lerp(h[0], k[0], 0.9), lerp(h[1], k[1], 0.9)]; capsule(c, [h[0], h[1] - 40], m, 92, 86, o.leg, true); }
}
function shoe(c, [x, y], o, yaw) {
  c.save(); c.translate(x, y + 78); if (yaw < -0.2) c.scale(-1, 1);
  part(c, o.shoe ?? '#38251d', (k) => { k.moveTo(-142, 0); k.bezierCurveTo(-140, -66, -90, -86, -15, -83); k.bezierCurveTo(90, -72, 145, -40, 145, 0); }, [-142, -86, 287, 86]);
  c.globalAlpha = 0.45; oval(c, -60, -58, 42, 10, '#fff', 0, -0.4); c.restore();
}

/* ---------- body and clothes ---------- */
const torsoPath = (c) => { c.moveTo(-218, -1320); c.quadraticCurveTo(4, -1385, 239, -1320); c.bezierCurveTo(364, -1245, 379, -925, 379, -785); c.bezierCurveTo(379, -635, 364, -525, 324, -425); c.quadraticCurveTo(4, -355, -318, -433); c.bezierCurveTo(-361, -565, -371, -685, -371, -835); c.bezierCurveTo(-371, -1035, -326, -1255, -218, -1320); };
const blousePath = (c) => { c.moveTo(-215, -1318); c.lineTo(222, -1314); c.bezierCurveTo(325, -1240, 350, -1050, 325, -860); c.quadraticCurveTo(0, -800, -320, -865); c.bezierCurveTo(-355, -1060, -325, -1240, -215, -1318); };
const buttons = (c, col = 'rgba(0,0,0,.27)', n = 4) => { for (let i = 0; i < n; i++) oval(c, 10 - i * 2, -1245 + i * 160, 22, 22, col); };
const collar = (c, col) => { for (const [a, b, d] of [[[-191, -1350], [-149, -1235], [-51, -1305]], [[219, -1350], [172, -1233], [72, -1307]]]) shape(c, col, (k) => { k.moveTo(...a); k.lineTo(...b); k.lineTo(...d); }, 11); };
function pattern(c, o) {
  if (o.pattern === 'check') { c.fillStyle = 'rgba(201,82,15,.55)'; for (const x of [-371, -196, -21, 154]) c.fillRect(x, -1400, 32, 765); for (let y = -1300; y < -560; y += 136) c.fillRect(-400, y, 800, 30); }
  else if (o.pattern === 'stripes') { c.fillStyle = o.c2; for (const y of [-1195, -1045, -895]) c.fillRect(-400, y, 800, 36); }
  else if (o.pattern === 'dots') { c.fillStyle = o.c2; for (let i = 0; i < 40; i++) oval(c, ((i * 211) % 700) - 350, -1300 + ((i * 137) % 850), 20, 20, o.c2); }
  else if (o.pattern === 'vstripe') { c.fillStyle = o.c2; for (let x = -360; x < 400; x += 110) c.fillRect(x, -1400, 26, 1000); }
}
function torso(c, o, skin, back) {
  const t = o.top, box = [-385, -1318, 770, 920];
  if (t === 'saree' || t === 'halfsaree') {
    part(c, o.c1, blousePath, [-355, -1318, 710, 520], {gloss: true});
    return;
  }
  part(c, o.c1, torsoPath, box, {gloss: true, deco: (k) => pattern(k, o)});
  if (back) { if (o.belt) part(c, o.belt, (k) => { k.moveTo(-390, -690); k.lineTo(390, -682); k.lineTo(390, -600); k.lineTo(-390, -608); }, [-390, -690, 780, 90], {lw: 0});
    if (o.top === 'vest') part(c, o.c2, rrect(-300, -1290, 600, 830, 90), [-300, -1290, 600, 830], {lw: 12});
    line(c, 'rgba(40,10,30,.22)', 13, (k) => { k.moveTo(-250, -1190); k.quadraticCurveTo(0, -1130, 250, -1190); }); return; }
  if (t === 'shirt' || t === 'kurta' || t === 'uniform' || t === 'whitecoat') {
    buttons(c, t === 'uniform' ? '#e9b93c' : undefined); collar(c, o.collar ?? o.c1);
    if (o.pocket) { part(c, o.c1, rrect(-285, -1130, 190, 215, 36), [-285, -1130, 190, 215], {lw: 11}); line(c, '#d83230', 22, (k) => { k.moveTo(-245, -1175); k.lineTo(-245, -1105); }); }
    if (t === 'uniform') { for (const s of [-1, 1]) { shape(c, '#e9b93c', rrect(s * 235 - 60, -1262, 120, 36, 12), 9); part(c, o.c1, rrect(s * 175 - 80, -1090, 160, 140, 20), [s * 175 - 80, -1090, 160, 140], {lw: 10}); } shape(c, '#e9b93c', (k) => k.arc(175, -1130, 30, 0, TAU), 8); }
    if (t === 'whitecoat') { shape(c, o.c2, (k) => { k.moveTo(-85, -1310); k.lineTo(90, -1310); k.lineTo(4, -880); }, 12); line(c, '#2d3440', 24, (k) => { k.moveTo(-130, -1300); k.bezierCurveTo(-150, -950, 150, -950, 130, -1300); }); oval(c, 60, -990, 40, 40, '#aab4c0', 12); }
  }
  if (o.belt) part(c, o.belt, (k) => { k.moveTo(-390, -690); k.lineTo(390, -682); k.lineTo(390, -600); k.lineTo(-390, -608); }, [-390, -690, 780, 90], {lw: 0});
  if (t === 'tee') { if (o.logo) line(c, darker(o.c1), 34, (k) => { k.moveTo(-170, -1300); k.quadraticCurveTo(0, -1150, 170, -1300); }); if (o.logo) shape(c, o.logo, (k) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 55 : 125; k[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -940 + Math.sin(a) * r); } }, 12); }
  if (t === 'suit' || t === 'blazer') {
    shape(c, t === 'suit' ? '#f7f9fb' : o.c2, (k) => { k.moveTo(-150, -1325); k.lineTo(155, -1325); k.lineTo(2, -870); }, 11);
    if (t === 'suit') shape(c, o.c2, (k) => { k.moveTo(-52, -1300); k.lineTo(56, -1300); k.lineTo(68, -985); k.lineTo(2, -900); k.lineTo(-66, -985); }, 11);
    for (const s of [-1, 1]) line(c, INK, 11, (k) => { k.moveTo(s * 140, -1320); k.lineTo(s * 40, -840); k.lineTo(s * 300, -1180); });
    if (o.pin) shape(c, '#ffc62a', (k) => { k.moveTo(-270, -1090); k.lineTo(-170, -1085); k.lineTo(-225, -1000); }, 9);
    oval(c, 4, -690, 27, 25, 'rgba(255,255,255,.35)');
  }
  if (t === 'hoodie') { line(c, darker(o.c1), 70, (k) => { k.moveTo(-230, -1300); k.quadraticCurveTo(0, -1060, 230, -1300); }); for (const s of [-1, 1]) line(c, '#fff', 22, (k) => { k.moveTo(s * 55, -1190); k.lineTo(s * 75, -940); }); part(c, o.c1, (k) => { k.moveTo(-200, -720); k.lineTo(200, -720); k.lineTo(270, -520); k.lineTo(-270, -520); }, [-270, -720, 540, 200], {lw: 11}); }
  if (t === 'apron') { part(c, o.c2, (k) => { k.moveTo(-200, -1080); k.lineTo(200, -1080); k.lineTo(280, -400); k.lineTo(-280, -400); }, [-280, -1080, 560, 680], {lw: 12}); for (const s of [-1, 1]) line(c, o.c2, 38, (k) => { k.moveTo(s * 170, -1080); k.lineTo(s * 105, -1320); }); collar(c, o.collar ?? '#fff'); }
  if (t === 'banian') { shape(c, skin, (k) => { k.moveTo(-150, -1325); k.quadraticCurveTo(0, -1000, 150, -1325); }, 12); for (const s of [-1, 1]) shape(c, skin, (k) => { k.moveTo(s * 262, -1300); k.quadraticCurveTo(s * 210, -1030, s * 372, -990); k.quadraticCurveTo(s * 355, -1200, s * 262, -1300); }, 12); }
  if (t === 'vest') { for (const s of [-1, 1]) shape(c, o.c2, (k) => { k.moveTo(s * 80, -1320); k.lineTo(s * 250, -1300); k.quadraticCurveTo(s * 390, -950, s * 345, -460); k.lineTo(s * 60, -420); k.lineTo(s * 60, -950); }, 12); for (const s of [-1, 1]) line(c, '#e8f2ff', 34, (k) => { k.moveTo(s * 75, -620); k.lineTo(s * 360, -625); }); buttons(c, 'rgba(40,30,35,.35)'); }
}
// saree end over the shoulder (drawn after the lower drape)
function pallu(c, o) {
  const f = (k) => { k.moveTo(-235, -1300); k.lineTo(105, -1325); k.bezierCurveTo(130, -1100, 230, -950, 335, -775); k.lineTo(290, -640); k.bezierCurveTo(100, -840, -90, -1080, -235, -1300); };
  part(c, o.c2, f, [-235, -1325, 570, 690], {deco: (k) => line(k, o.zari, 46, (m) => { m.moveTo(-250, -1290); m.lineTo(340, -770); })});
}
function lower(c, o, J, p) {
  const sit = p.sit, b = o.bottom;
  if (b === 'saree' || b === 'skirt') {
    const top = -870 + p.dy + sit * 175, bot = -28 + Math.min(0, p.dy), sway = (J.footL[0] + J.footR[0]) * 0.25 + p.dx, side = Math.abs(p.yaw) > 0.85 && !p.back, w = (425 + sit * 60) * (side ? 0.74 : 1);
    // when the body bends, the top of the skirt swings forward with it so no gap opens at the waist
    const lean = (p.lean || 0) * 0.8, hx = J.hips[0], hy = J.hips[1], cs = Math.cos(lean), sn = Math.sin(lean), up = 90 * Math.min(1, Math.abs(lean) * 1.6);
    const tp = (x, y) => { const dx = x - hx, dy = y - up - hy; return [hx + dx * cs - dy * sn, hy + dx * sn + dy * cs]; };
    const f = (k) => { const a = side ? 190 : 270, tl = tp(-a + p.dx, top), tr = tp(a + p.dx, top), cr = tp(a + 100 + p.dx, top + 250), cl = tp(-a - 100 + p.dx, top + 250);
      k.moveTo(tl[0], tl[1]); k.lineTo(tr[0], tr[1]); k.bezierCurveTo(cr[0], cr[1], w + sway, bot - 330, w - 5 + sway, bot); k.lineTo(-w + 5 + sway, bot + 6); k.bezierCurveTo(-w + sway, bot - 330, cl[0], cl[1], tl[0], tl[1]); };
    part(c, o.c2, f, [-w + sway, top, w * 2, bot - top], {gloss: true, deco: (k) => {
      k.fillStyle = o.zari; k.fillRect(-600, bot - 75, 1200, 52);
      for (let i = -2.5; i <= 2.5; i++) line(k, 'rgba(90,40,50,.22)', 11, (m) => { m.moveTo(p.dx + i * 48, top + 20); m.lineTo(sway + i * 92, bot - 10); });
    }});
    if (sit > 0.5) line(c, 'rgba(60,10,40,.35)', 20, (k) => { k.moveTo(-330, top + 250); k.quadraticCurveTo(0, top + 400, 330, top + 250); });
  } else if (b === 'dhoti') {
    const top = -640 + p.dy + sit * 175, bot = -55 + Math.min(0, p.dy), w = 300 + sit * 70, sway = (J.footL[0] + J.footR[0]) * 0.3;
    const f = (k) => { k.moveTo(-w + p.dx, top); k.lineTo(w + p.dx, top); k.bezierCurveTo(w + 45 + p.dx, top + 190, w - 25 + sway, bot - 40, w - 75 + sway, bot); k.lineTo(-w + 75 + sway, bot); k.bezierCurveTo(-w + 25 + sway, bot - 40, -w - 45 + p.dx, top + 190, -w + p.dx, top); };
    part(c, o.leg, f, [-w, top, w * 2, bot - top], {deco: (k) => { k.fillStyle = 'rgba(255,255,255,.45)'; for (let x = -400; x < 400; x += 105) k.fillRect(x, top, 22, 700); for (let y = top + 90; y < bot; y += 135) k.fillRect(-450, y, 900, 20); if (o.zari) { k.fillStyle = o.zari; k.fillRect(-500, bot - 62, 1000, 40); } }});
    line(c, 'rgba(80,60,60,.3)', 12, (k) => { k.moveTo(p.dx + 20, top + 120); k.quadraticCurveTo(sway + 70, bot - 220, sway + 30, bot - 12); });
  }
}

/* ---------- head ---------- */
const headPath = (c) => { c.moveTo(0, 385); c.bezierCurveTo(232, 372, 372, 175, 374, -80); c.bezierCurveTo(376, -290, 222, -388, 0, -388); c.bezierCurveTo(-222, -388, -376, -290, -374, -80); c.bezierCurveTo(-372, 175, -232, 372, 0, 385); };

export const EXPR = {   // eyes: open|happy|shut|wide|half|wink ; brow tilt (+ angry, - worried), brow lift ; mouth
  smile: {}, neutral: {mouth: 'flat'}, grin: {mouth: 'grin', up: 20}, laugh: {eyes: 'happy', mouth: 'laugh', up: 45},
  angry: {brow: 1, mouth: 'frown', up: -15}, shout: {brow: 1, mouth: 'laugh'}, sad: {brow: -0.9, mouth: 'frown'}, cry: {eyes: 'shut', brow: -1, mouth: 'wail', tears: 1},
  shock: {eyes: 'wide', up: 55, mouth: 'o'}, scared: {eyes: 'wide', brow: -0.9, up: 40, mouth: 'wail', sweat: 1}, smug: {eyes: 'half', brow: 0.35, mouth: 'smirk'},
  wink: {eyes: 'wink', mouth: 'grin'}, think: {brow: -0.3, mouth: 'smirk', up: 15, px: 0.9, py: -0.9}, sleep: {eyes: 'shut', mouth: 'small'}, shy: {eyes: 'happy', mouth: 'smile', blush: 1}, tired: {eyes: 'half', brow: -0.5, mouth: 'flat', sweat: 1},
};
export const EXPRESSIONS = Object.keys(EXPR);
// pink cheek make-up for everyone: just a touch on the men and boys, a bit more on the women and girls
export function blush(c, x, y, sp, e = {}) {
  if (sp.noBlush) return;
  const a = ((sp.lashes ? 0.5 : 0.24) + (e.blush ? 0.25 : 0)) * (e.fade ?? 1);
  c.save(); c.translate(x, y); c.scale(1, 0.62);
  const g = c.createRadialGradient(0, 0, 8, 0, 0, 96);
  g.addColorStop(0, `rgba(240,62,128,${a})`); g.addColorStop(0.6, `rgba(240,62,128,${a * 0.6})`); g.addColorStop(1, 'rgba(240,62,128,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 96, 0, TAU); c.fill(); c.restore();
}

export function eye(c, x, y, e, p, sp, side) {
  let kind = e.eyes ?? 'open'; if (kind === 'wink') kind = side > 0 ? 'happy' : 'open';
  if (p.blink > 0.5 && (kind === 'open' || kind === 'half')) kind = 'shut';
  if (kind === 'happy') line(c, INK, 30, (k) => k.arc(x, y + 35, 68, Math.PI * 1.15, Math.PI * 1.85));
  else if (kind === 'shut') line(c, INK, 28, (k) => k.arc(x, y - 40, 72, Math.PI * 0.2, Math.PI * 0.8));
  else {
    const wide = kind === 'wide', rx = wide ? 90 : 78, ry = wide ? 110 : 95, ir = wide ? 46 : 60;
    oval(c, x, y, rx, ry, '#ffffff', 12);
    c.save(); trace(c, (k) => k.ellipse(x, y, rx - 7, ry - 7, 0, 0, TAU)); c.clip();
    const ix = x + (p.px + (e.px ?? 0)) * 20, iy = y + 11 + (p.py + (e.py ?? 0)) * 22;
    const g = c.createRadialGradient(ix, iy, 8, ix, iy, ir); g.addColorStop(0, '#6a5648'); g.addColorStop(1, '#22160f');
    c.fillStyle = g; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill();
    oval(c, ix, iy, ir * 0.5, ir * 0.5, '#0e0610'); oval(c, ix - ir * 0.34, iy - ir * 0.42, ir * 0.3, ir * 0.34, '#fff'); oval(c, ix + ir * 0.28, iy + ir * 0.33, ir * 0.12, ir * 0.12, '#fff');
    const lid = kind === 'half' ? 0.46 : 0.13; c.fillStyle = sp.skin; c.fillRect(x - rx, y - ry, rx * 2, ry * 2 * lid); line(c, '#2a1520', 10, (k) => { k.moveTo(x - rx, y - ry + ry * 2 * lid); k.lineTo(x + rx, y - ry + ry * 2 * lid + 5); });
    c.restore();
    line(c, 'rgba(40,10,20,.35)', 9, (k) => k.ellipse(x, y - 6, rx + 4, ry + 4, 0, Math.PI * 1.22, Math.PI * 1.78));
  }
  if (sp.lashes) for (let i = 0; i < 3; i++) line(c, INK, 11, (k) => { const a = (side > 0 ? -0.78 : Math.PI + 0.78) + side * i * 0.2; k.moveTo(x + Math.cos(a) * 92, y + Math.sin(a) * 104); k.lineTo(x + Math.cos(a) * 122, y + Math.sin(a) * 130); });
  if (e.tears) for (const k of [0, 1]) shape(c, '#86d4ff', (t) => { const tx = x + side * (40 + k * 55), ty = y + 100 + k * 90; t.moveTo(tx, ty - 55); t.quadraticCurveTo(tx + 40, ty + 25, tx, ty + 30); t.quadraticCurveTo(tx - 40, ty + 25, tx, ty - 55); }, 10);
}
export function mouth(c, x, y, e, p, sp) {
  const m = e.mouth ?? 'smile', lip = sp.lip ?? '#2a1520', open = p.talk, inside = '#5a1424';
  if (open > 0.06) { oval(c, x, y + 20, 62 + open * 22, 14 + open * 60, inside, 15); if (open > 0.4) oval(c, x, y + 20 + open * 34, 40, 18, '#e0646f'); return; }
  if (m === 'smile') line(c, lip, 20, (k) => { k.moveTo(x - 85, y); k.quadraticCurveTo(x, y + 68, x + 85, y + 8); });
  else if (m === 'flat') line(c, lip, 20, (k) => { k.moveTo(x - 65, y + 18); k.lineTo(x + 65, y + 18); });
  else if (m === 'frown') line(c, lip, 20, (k) => { k.moveTo(x - 75, y + 48); k.quadraticCurveTo(x, y - 20, x + 75, y + 48); });
  else if (m === 'smirk') line(c, lip, 20, (k) => { k.moveTo(x - 70, y + 22); k.quadraticCurveTo(x + 20, y + 50, x + 90, y - 12); });
  else if (m === 'small') oval(c, x, y + 20, 22, 26, inside, 12);
  else if (m === 'o') oval(c, x, y + 25, 48, 66, inside, 15);
  else if (m === 'wail') { shape(c, inside, (k) => k.ellipse(x, y + 32, 105, 66, 0, 0, TAU), 15); oval(c, x, y + 74, 55, 18, '#e0646f'); }
  else { const w = m === 'grin' ? 105 : 125, h = m === 'grin' ? 85 : 130;
    shape(c, inside, (k) => { k.moveTo(x - w, y - 5); k.quadraticCurveTo(x, y + 12, x + w, y - 5); k.bezierCurveTo(x + w * 0.7, y + h, x - w * 0.7, y + h, x - w, y - 5); }, 15);
    c.save(); trace(c, (k) => { k.moveTo(x - w, y - 5); k.quadraticCurveTo(x, y + 12, x + w, y - 5); k.bezierCurveTo(x + w * 0.7, y + h, x - w * 0.7, y + h, x - w, y - 5); }); c.clip(); c.fillStyle = '#fff'; c.fillRect(x - w, y - 20, w * 2, 52); if (m === 'laugh') oval(c, x, y + h * 0.8, w * 0.55, 34, '#e0646f'); c.restore(); }
}

const BLACK = '#241915', BROWN = '#3a2a1e', SILVER = '#b2bac2', WHITE = '#dfe2e7';
function hairCap(c, col, hi, fr) {   // fr = the lower edge of the hair, from the left temple to the right
  const f = (k) => { k.moveTo(-382, -60); k.bezierCurveTo(-400, -330, -230, -420, 0, -420); k.bezierCurveTo(230, -420, 400, -330, 382, -40); fr(k); };
  part(c, col, f, [-390, -420, 780, 380]);
  if (hi) for (const [a, b, d, e, g, h] of [[-255, -85, -165, -250, 10, -330], [-130, -60, -10, -240, 190, -310], [30, -115, 130, -215, 320, -230]]) line(c, hi, 24, (k) => { k.moveTo(a, b); k.quadraticCurveTo(d, e, g, h); });
}
const curtains = (c, col) => { for (const s of [-1, 1]) part(c, col, (k) => { k.moveTo(s * 378, 75); k.bezierCurveTo(s * 395, -240, s * 230, -395, 0, -400); k.lineTo(0, -300); k.bezierCurveTo(s * 110, -265, s * 290, -140, s * 378, 75); }, [s < 0 ? -395 : 0, -400, 395, 475]); };
const HAIR = {
  spikes(c, col, back) { TRACED.spikes.front(c, col, back); },
  curls(c, col) {
    hairCap(c, col, null, (k) => { k.lineTo(380, -180); k.bezierCurveTo(270, -300, 120, -340, 0, -360); k.bezierCurveTo(-150, -270, -270, -170, -380, -80); });
    const ball = (x, y) => part(c, col, (k) => k.arc(x, y, 128, 0, TAU), [x - 128, y - 128, 256, 256], {lw: 12});
    for (const [x, y] of [[-370, -270], [-335, -392], [-260, -498], [-157, -572], [-35, -610], [93, -605], [210, -555], [305, -470], [365, -355], [388, -230]]) ball(x, y);
    part(c, col, (k) => k.ellipse(23, -540, 300, 150, 0.04, 0, TAU), [-277, -690, 600, 300], {gloss: true});
  },
  bun(c, col) { curtains(c, col); part(c, col, (k) => k.ellipse(5, -500, 210, 160, 0, 0, TAU), [-205, -660, 420, 320], {gloss: true}); for (let i = 0; i < 7; i++) oval(c, -168 + i * 59, -562 - Math.sin((i + 0.35) / 6.7 * Math.PI) * 72, 29, 29, '#fff'); },
  silverbun(c, col) { curtains(c, col); part(c, col, (k) => k.ellipse(0, -400, 375, 180, 0.03, 0, TAU), [-375, -580, 750, 360], {lw: 10}); for (const x of [-270, -135, 0, 135, 270]) line(c, '#e4e8ec', 12, (k) => { k.moveTo(x, -525); k.quadraticCurveTo(x + 75, -420, x + 10, -295); }); part(c, col, (k) => k.ellipse(30, -540, 175, 130, 0, 0, TAU), [-145, -670, 350, 260]); },
  longbraid(c, col) { curtains(c, col); part(c, col, (k) => k.ellipse(0, -385, 250, 105, 0, 0, TAU), [-250, -490, 500, 210]); },
  pigtails(c, col) { hairCap(c, col, '#6a4630', (k) => { k.lineTo(370, -170); k.quadraticCurveTo(210, -270, 70, -255); k.quadraticCurveTo(-190, -330, -375, -60); }); for (const s of [-1, 1]) { part(c, col, (k) => k.ellipse(s * 470, -230, 135, 170, s * 0.5, 0, TAU), [s * 470 - 135, -400, 270, 340]); oval(c, s * 385, -320, 52, 52, '#ff5a6e', 13); } },
  tufts(c, col) { for (const s of [-1, 1]) oval(c, s * 292, -255, 76, 148, col, col === WHITE ? 0 : 6, s * 0.4, col); },
  juttu(c) { part(c, BLACK, (k) => { k.moveTo(0, -375); k.bezierCurveTo(-45, -540, -20, -690, 90, -720); k.bezierCurveTo(40, -610, 40, -500, 80, -372); }, [-45, -720, 135, 350]); },
  quiff(c, col) { hair2(c, col); part(c, col, (k) => { k.moveTo(-180, -415); k.bezierCurveTo(-80, -640, 280, -690, 420, -505); k.bezierCurveTo(270, -535, 130, -480, 70, -390); }, [-180, -665, 600, 275], {gloss: true}); },
  side(c, col) { hair2(c, col); },
  kid(c, col) { hairCap(c, col, '#5a4030', (k) => { k.lineTo(372, -150); k.bezierCurveTo(260, -180, 200, -285, 80, -250); k.bezierCurveTo(30, -300, -80, -280, -110, -235); k.bezierCurveTo(-210, -300, -300, -190, -375, -90); }); },
  cap_police() {},
};
function hair2(c, col) {   // the side-swept style of Satish, Vicky and Nanna
  const f = (k) => { k.moveTo(-392, -30); k.bezierCurveTo(-440, -340, -270, -500, 10, -500); k.bezierCurveTo(300, -500, 470, -310, 410, -40); k.quadraticCurveTo(395, 30, 372, 55); k.bezierCurveTo(260, -240, 110, -285, 0, -280); k.bezierCurveTo(-130, -268, -205, -150, -240, -20); k.bezierCurveTo(-295, -155, -340, -120, -392, -30); };
  part(c, col, f, [-440, -500, 910, 480]);
  for (const [a, b, d, e, g, h] of [[-270, -120, -170, -310, 0, -385], [-150, -100, -20, -300, 185, -380], [10, -155, 130, -275, 325, -295], [150, -150, 250, -215, 385, -170]]) line(c, '#4c3626', 28, (k) => { k.moveTo(a, b); k.quadraticCurveTo(d, e, g, h); });
}
function hat(c, h, col) {
  if (h === 'police') { part(c, col, (k) => { k.moveTo(-370, -300); k.bezierCurveTo(-470, -620, 470, -620, 370, -300); }, [-440, -540, 880, 250], {gloss: true}); part(c, '#241d1a', (k) => { k.moveTo(-385, -330); k.quadraticCurveTo(0, -420, 385, -330); k.quadraticCurveTo(0, -240, -385, -330); }, [-385, -400, 770, 150]); shape(c, '#e9b93c', (k) => k.arc(0, -445, 48, 0, TAU), 12); }
  if (h === 'cap') { part(c, col, (k) => { k.moveTo(-372, -240); k.bezierCurveTo(-370, -560, 370, -560, 372, -240); k.quadraticCurveTo(0, -330, -372, -240); }, [-372, -480, 744, 260], {gloss: true}); part(c, darker(col), (k) => { k.moveTo(-340, -260); k.quadraticCurveTo(0, -330, 340, -260); k.quadraticCurveTo(80, -160, -340, -260); }, [-340, -300, 680, 130]); }
  if (h === 'towel') { part(c, col, (k) => { k.moveTo(-395, -230); k.bezierCurveTo(-380, -540, 380, -540, 395, -230); k.quadraticCurveTo(0, -350, -395, -230); }, [-395, -460, 790, 230]); line(c, '#c8332c', 26, (k) => { k.moveTo(-385, -285); k.quadraticCurveTo(0, -405, 385, -285); }); }
}
const TRACED = traced({part: (...a) => part(...a), INK});
const sheetHead = (c) => { c.moveTo(-356, -97); c.bezierCurveTo(-356, -317, -196, -397, 19, -392); c.bezierCurveTo(254, -387, 389, -287, 389, -97); c.bezierCurveTo(389, 213, 254, 378, 4, 378); c.bezierCurveTo(-216, 363, -356, 213, -356, -97); };
function head(c, sp, o, p) {
  const e = expr(p.face), yaw = p.yaw, ay = Math.abs(yaw), fx = yaw * 150, front = ay < 0.3 && !p.back;
  const tr = front && !o.hat ? TRACED[sp.hair] : null, hc = sp.hairC ?? BLACK;
  tr?.behind?.(c, hc, sp.skin);
  // ears
  for (const s of [-1, 1]) if (!(ay > 0.5 && s === Math.sign(yaw))) {
    const x = (s < 0 ? -334 : 359) - (ay > 0.5 ? s * 80 : 0), y = s < 0 ? -67 : -37;
    part(c, sp.skin, (k) => k.arc(x, y, 80, 0, TAU), [x - 80, y - 80, 160, 160], {lw: 12}); line(c, 'rgba(120,45,35,.55)', 14, (k) => { k.moveTo(x - s * 22, y - 38); k.quadraticCurveTo(x + s * 33, y, x - s * 22, y + 38); });
  }
  part(c, sp.skin, front ? sheetHead : headPath, [-374, -392, 758, 773], {lw: 14});
  if (sp.earring) for (const s of [-1, 1]) if (!(ay > 0.5 && s === Math.sign(yaw))) oval(c, (s < 0 ? -356 : 384) - (ay > 0.5 ? s * 80 : 0), s < 0 ? 52 : 82, 24, 24, '#f2c14e', 8);
  if (p.back) { backHair(c, sp, o); return; }
  c.save(); if (ay > 0.2) c.translate(yaw * 18, 0); if (tr) tr.front(c, hc); else HAIR[o.hat && ['spikes', 'curls', 'quiff', 'tufts'].includes(sp.hair) ? 'side' : sp.hair]?.(c, hc); c.restore();
  if (o.hat) hat(c, o.hat, o.hatC ?? o.c1);
  // face: on the sheet it sits a touch to one side, with the right eye a little lower
  const cx = 16 * (1 - Math.min(1, ay * 2));
  for (const s of [-1, 1]) {
    if (ay > 0.85 && s === Math.sign(yaw)) continue;
    const squeeze = 1 - 0.45 * Math.max(0, s * yaw), x = cx + fx * (ay > 0.85 ? 1.3 : 1) + s * 143 * (1 - 0.3 * ay), y = s < 0 ? -115 : -101;
    c.save(); c.translate(x, y); c.scale(squeeze, 1); eye(c, 0, 0, e, p, sp, s); c.restore();
    const up = e.up ?? 0, tilt = (e.brow ?? 0) * 36, by = y - 142 - up, bx = x + (s < 0 ? 5 : 7);
    line(c, sp.brow ?? '#1c120c', sp.lashes ? 24 : 30, (k) => { k.moveTo(bx - 80 * squeeze, by + 2 + (s > 0 ? tilt : -tilt)); k.quadraticCurveTo(bx, by - 28, bx + 80 * squeeze, by + 10 + (s > 0 ? -tilt : tilt)); });
  }
  const nx = ay > 0.85 ? Math.sign(yaw) * 345 : fx * 1.35 + 9;
  const [nw, nh] = sp.lashes ? [43, 35] : [57, 47];
  part(c, sp.skin, (k) => k.ellipse(nx, 41, nw, nh, 0, 0, TAU), [nx - nw, 41 - nh, nw * 2, nh * 2], {lw: 8});
  if (ay <= 0.85) for (const s of [-1, 1]) oval(c, nx + s * 22, 59, 9, 9, 'rgba(60,20,25,.5)');
  c.globalAlpha = 0.6; oval(c, nx - 21, 17, 11, 5, '#fff', 0, -0.5); c.globalAlpha = 1;
  for (const s of [-1, 1]) if (!(ay > 0.85 && s === Math.sign(yaw))) {
    // turned head: cheeks follow the face, the far one is pulled in and made narrower so it stays on the face
    const far = Math.max(0, s * yaw), x = cx + fx + s * 232 * (1 - 0.3 * ay) - s * 95 * far;
    c.save(); c.translate(x, 70); c.scale(1 - 0.5 * far, 1); blush(c, 0, 0, sp, {...e, fade: 1 - 0.4 * far}); c.restore();
  }
  const my = sp.stache ? 262 : 226;
  mouth(c, fx * (ay > 0.85 ? 1.45 : 1), my, e, p, sp);
  if (tr?.stache && sp.stache) tr.stache(c);
  else if (sp.stache === 'full' || sp.stache === 'big') { const big = sp.stache === 'big', w = big ? 250 : 205, y = 172;
    shape(c, big ? '#202327' : '#2a1d17', (k) => { k.moveTo(fx, y); k.bezierCurveTo(fx - w * 0.45, y - 82, fx - w * 0.85, y - 20, fx - w, y + (big ? 55 : 85)); k.bezierCurveTo(fx - w * 0.6, y + (big ? 90 : 38), fx - w * 0.3, y + 45, fx, y + 55); k.bezierCurveTo(fx + w * 0.3, y + 45, fx + w * 0.6, y + (big ? 90 : 38), fx + w, y + (big ? 55 : 85)); k.bezierCurveTo(fx + w * 0.85, y - 20, fx + w * 0.45, y - 82, fx, y); }, 11); }
  if (sp.stache === 'thin') line(c, '#8a929a', 46, (k) => { k.moveTo(fx - 160, 190); k.quadraticCurveTo(fx, 250, fx + 160, 190); });
  if (sp.goatee) shape(c, '#2c1c10', (k) => { k.moveTo(fx - 115, 305); k.quadraticCurveTo(fx, 362, fx + 115, 312); k.quadraticCurveTo(fx, 430, fx - 115, 305); }, 0);
  if (sp.beard) shape(c, sp.beard, (k) => { k.moveTo(fx - 300, 130); k.bezierCurveTo(fx - 200, 240, fx - 110, 330, fx, 330); k.bezierCurveTo(fx + 110, 330, fx + 200, 240, fx + 300, 130); k.bezierCurveTo(fx + 260, 470, fx - 260, 470, fx - 300, 130); }, 12);
  if (sp.glass) { const col = sp.glass === 'round' ? (sp.frame ?? '#8a5530') : '#202226';
    for (const s of [-1, 1]) { if (ay > 0.85 && s === Math.sign(yaw)) continue; const x = fx * (ay > 0.85 ? 1.3 : 1) + s * 142 * (1 - 0.3 * ay); line(c, col, sp.glass === 'round' ? 22 : 33, (k) => { if (sp.glass === 'round') k.arc(x, -101, 101, 0, TAU); else k.rect(x - 112, -172, 224, 148); }); }
    line(c, col, 26, (k) => { k.moveTo(fx - 36, -100); k.lineTo(fx + 36, -96); }); }
  if (sp.mark === 'bottu') { oval(c, fx * 1.1 + 22, -232 - 26, 34, 34, '#c92b2b'); oval(c, fx * 1.1 + 20, -232 + 2, 20, 18, '#b3203a'); }
  if (sp.mark === 'namam') for (const [x, col] of [[-70, '#fff'], [8, '#df3030'], [86, '#fff']]) shape(c, col, rrect(fx + x - 17, -378, 34, 150, 4), 0);
  if (sp.mark === 'vibhuti') { shape(c, '#fff', rrect(fx - 105, -312, 210, 34, 4), 0); oval(c, fx + 6, -250, 27, 27, '#df3030'); }
  if (e.sweat) for (const [x, y] of [[-325, -190], [335, -120]]) shape(c, '#98dcff', (k) => { k.moveTo(x, y - 75); k.quadraticCurveTo(x + 52, y + 30, x, y + 38); k.quadraticCurveTo(x - 52, y + 30, x, y - 75); }, 11);
}
function backHair(c, sp, o) {
  const hc = sp.hairC ?? BLACK;
  if (sp.hair === 'curls' && !o.hat) {                       // round curls all over the back of the head
    part(c, hc, (k) => k.ellipse(0, -110, 370, 350, 0, 0, TAU), [-370, -460, 740, 700], {lw: 12});
    for (const [x, y] of [[-300, -280], [-190, -420], [0, -475], [190, -420], [300, -280], [-340, -80], [-185, -190], [0, -240], [185, -190], [340, -80], [-270, 100], [-95, 20], [95, 20], [270, 100], [-130, 190], [60, 195]]) part(c, hc, (k) => k.arc(x, y, 112, 0, TAU), [x - 112, y - 112, 224, 224], {lw: 11});
    return;
  }
  if (sp.hair !== 'tufts' && sp.hair !== 'juttu') part(c, hc, (k) => { k.moveTo(-376, -80); k.bezierCurveTo(-380, -470, 380, -470, 376, -80); k.bezierCurveTo(370, 160, 200, 290, 0, 290); k.bezierCurveTo(-200, 290, -370, 160, -376, -80); }, [-376, -400, 752, 690], {gloss: true});
  else if (sp.hair === 'tufts') part(c, hc, (k) => { k.moveTo(-376, -150); k.quadraticCurveTo(0, 40, 376, -150); k.bezierCurveTo(370, 160, 200, 270, 0, 270); k.bezierCurveTo(-200, 270, -370, 160, -376, -150); }, [-376, -150, 752, 420], {lw: 10});
  if (sp.hair === 'bun' || sp.hair === 'silverbun') { part(c, hc, (k) => k.ellipse(0, -60, 220, 180, 0, 0, TAU), [-220, -240, 440, 360], {gloss: true}); if (sp.hair === 'bun') for (let i = 0; i < 9; i++) oval(c, -220 + i * 55, 30 + Math.sin(i / 8 * Math.PI) * 80, 32, 32, '#fff'); }
  if (sp.hair === 'longbraid') for (let i = 0; i < 7; i++) part(c, hc, (k) => k.ellipse((i % 2 ? 22 : -22), 240 + i * 105, 105 - i * 9, 82, 0, 0, TAU), [-105, 160 + i * 105, 210, 164]);
  if (sp.hair === 'juttu') HAIR.juttu(c);
  if (!o.hat && (sp.hair === 'spikes' || sp.hair === 'curls' || sp.hair === 'quiff' || sp.hair === 'pigtails')) HAIR[sp.hair](c, hc, true);
  if (o.hat) hat(c, o.hat, o.hatC ?? o.c1);
  if (sp.hair === 'spikes' || sp.hair === 'side' || sp.hair === 'quiff') for (const x of [-200, -70, 70, 200]) line(c, '#5a3e2c', 16, (k) => { k.moveTo(x * 0.55, -300); k.quadraticCurveTo(x * 1.35, -60, x * 0.9, 190); });
}

/* ---------- things held in a hand (origin = middle of the palm, always upright) ---------- */
export const PROPS = {
  tea(c, t) { part(c, 'rgba(225,245,255,.75)', (k) => { k.moveTo(-70, -190); k.lineTo(70, -190); k.lineTo(52, 20); k.lineTo(-52, 20); }, [-70, -190, 140, 210]); shape(c, '#b9742f', (k) => { k.moveTo(-62, -145); k.lineTo(62, -145); k.lineTo(50, 8); k.lineTo(-50, 8); }, 0); for (const x of [-25, 28]) line(c, 'rgba(255,255,255,.8)', 15, (k) => { const s = Math.sin(t * 4 + x) * 25; k.moveTo(x, -215); k.bezierCurveTo(x + s, -265, x - s, -305, x, -355); }); },
  phone(c) { part(c, '#232733', rrect(-80, -230, 160, 275, 30), [-80, -230, 160, 275]); shape(c, '#7fd3ff', rrect(-60, -200, 120, 205, 12), 0); },
  bag(c) { line(c, INK, 44, (k) => k.arc(0, 90, 95, Math.PI, 0)); line(c, '#6a4326', 22, (k) => k.arc(0, 90, 95, Math.PI, 0)); part(c, '#9a6234', rrect(-190, 90, 380, 270, 45), [-190, 90, 380, 270], {gloss: true}); shape(c, '#eab750', rrect(-38, 130, 76, 55, 14), 10); },
  money(c) { for (const [a, x] of [[-0.35, -50], [0, 0], [0.35, 50]]) { c.save(); c.translate(x, -60); c.rotate(a); part(c, '#7fcf8a', rrect(-75, -150, 150, 190, 14), [-75, -150, 150, 190], {lw: 11}); oval(c, 0, -60, 38, 38, '#e9fbe9', 9); c.restore(); } },
  laddu(c) { part(c, '#f2a526', (k) => k.arc(0, -75, 95, 0, TAU), [-95, -170, 190, 190], {gloss: true}); for (let i = 0; i < 12; i++) oval(c, ((i * 73) % 130) - 65, -75 + ((i * 41) % 120) - 60, 9, 9, '#c8701a'); },
  umbrella(c) { line(c, INK, 42, (k) => { k.moveTo(0, 60); k.lineTo(0, -1250); }); line(c, '#b8c2cc', 20, (k) => { k.moveTo(0, 60); k.lineTo(0, -1250); }); part(c, '#d8453a', (k) => { k.moveTo(-620, -1180); k.bezierCurveTo(-560, -1700, 560, -1700, 620, -1180); k.quadraticCurveTo(410, -1270, 207, -1180); k.quadraticCurveTo(0, -1270, -207, -1180); k.quadraticCurveTo(-410, -1270, -620, -1180); }, [-620, -1600, 1240, 420], {gloss: true}); },
  book(c) { part(c, '#2f6fb0', rrect(-170, -200, 340, 250, 26), [-170, -200, 340, 250]); shape(c, '#fff6e0', rrect(-140, -176, 280, 200, 10), 10); for (let i = 0; i < 4; i++) line(c, '#8a7a70', 11, (k) => { k.moveTo(-105, -140 + i * 44); k.lineTo(105, -140 + i * 44); }); },
  flowers(c) { for (const [x, y] of [[-70, -200], [60, -220], [0, -290]]) { line(c, '#2f8a3a', 20, (k) => { k.moveTo(0, 30); k.lineTo(x, y); }); for (let i = 0; i < 6; i++) oval(c, x + Math.cos(i) * 45, y + Math.sin(i) * 45, 38, 38, '#ffb51e', 8); oval(c, x, y, 34, 34, '#e8541e', 8); } },
  aarti(c, t) { part(c, '#e3b23c', (k) => k.ellipse(0, -20, 190, 62, 0, 0, TAU), [-190, -82, 380, 124], {gloss: true}); shape(c, '#c8771e', (k) => k.ellipse(0, -55, 62, 34, 0, 0, TAU), 11); const f = Math.sin(t * 19) * 14; shape(c, '#ffb020', (k) => { k.moveTo(f, -215); k.quadraticCurveTo(70, -100, 0, -75); k.quadraticCurveTo(-70, -100, f, -215); }, 10); oval(c, 0, -105, 20, 32, '#fff3a0'); },
  stick(c) { line(c, INK, 62, (k) => { k.moveTo(0, -80); k.lineTo(50, 640); }); line(c, '#8a5a30', 34, (k) => { k.moveTo(0, -80); k.lineTo(50, 640); }); },
  ball(c) { part(c, '#e8433a', (k) => k.arc(0, -90, 130, 0, TAU), [-130, -220, 260, 260], {gloss: true}); line(c, '#fff', 20, (k) => k.arc(-150, -90, 160, -0.8, 0.8)); },
};
export function chair(c) {
  for (const s of [-1, 1]) shape(c, '#7a4a28', rrect(s * 470 - 40, -390, 80, 390, 14));
  for (const x of [-520, 440]) shape(c, '#8c5430', rrect(x, -1180, 80, 800, 20));
  part(c, '#a8683a', rrect(-560, -1260, 1120, 150, 60), [-560, -1260, 1120, 150]);
  part(c, '#a8683a', rrect(-560, -430, 1120, 115, 35), [-560, -430, 1120, 115]);
}

/* ---------- the whole character ---------- */
export function drawMani(c, sp, p0 = rest(), t = 0, {ground = true} = {}) {
  const o = sp.outfit, kid = sp.kid ?? 0;
  const p = {...p0, back: p0.back || false};
  const J = solve(p0), skin = sp.skin, fat = sp.fat ?? 1;
  Object.assign(p, J.pose, {back: p.back});
  const side = isSide(p), dir = Math.sign(p.yaw) || 1;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.scale(sp.height ?? 1, sp.height ?? 1);
  const g = c.createRadialGradient(0, 0, 20, 0, 0, 480); g.addColorStop(0, 'rgba(40,20,30,.34)'); g.addColorStop(1, 'rgba(40,20,30,0)');
  if (ground) { c.save(); c.translate(p.dx, 0); c.scale(1, 0.18); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 480, 0, TAU); c.fill(); c.restore(); }
  if (p.sit > 0.5) chair(c);
  const farSide = p.yaw > 0.5 ? 'R' : p.yaw < -0.5 ? 'L' : null;
  const doArm = (S) => { if (S !== p.skipArm) arm(c, J, S, o, skin, p); };
  if (p.onlyArm) { arm(c, J, p.onlyArm, o, skin, p); c.restore(); return J; }   // one arm alone, to lay over someone else
  if (farSide) doArm(farSide);
  const longskirt = o.bottom === 'saree' || o.bottom === 'skirt';
  if (!longskirt) for (const S of ['L', 'R']) leg(c, J, S, o, skin);
  if (longskirt) for (const S of ['L', 'R']) { const g = J['foot' + S], f = [g[0] + (side ? dir * 70 : 0), g[1]]; part(c, o.shoe ?? '#eab750', (k) => k.ellipse(f[0] * 0.85, f[1] + 36, 112, 44, 0, 0, TAU), [f[0] * 0.85 - 112, f[1] - 8, 224, 88], {lw: 12}); }
  else for (const S of ['L', 'R']) shoe(c, [J['foot' + S][0] + (side ? dir * 40 : S === 'R' && Math.abs(p.yaw) < 0.3 ? 30 : S === 'L' && Math.abs(p.yaw) < 0.3 ? -8 : 0), J['foot' + S][1]], o, side ? dir : p.yaw);
  lower(c, o, J, p);
  // upper body follows the hips and the lean; narrower when turned
  c.save(); c.translate(J.hips[0], J.hips[1]); c.rotate(p.lean); c.scale(fat * (side ? 0.68 : 1 - 0.2 * Math.abs(p.yaw)) * (1 + p.squash * 0.1), 1 - p.squash * 0.1); c.translate(p.yaw * 20, 560);
  torso(c, side && o.top !== 'saree' ? {...o, pocket: false, chain: false} : o, skin, p.back || (side && !longskirt));
  if (o.top === 'saree' || o.top === 'halfsaree') { if (!p.back) pallu(c, o); else part(c, o.c2, (k) => { k.moveTo(-120, -1320); k.lineTo(230, -1300); k.bezierCurveTo(200, -900, 150, -700, 60, -480); k.lineTo(-170, -520); }, [-170, -1320, 400, 840]); }
  if ((sp.chain || o.chain) && !p.back) { line(c, '#e8a81e', 40, (k) => { k.moveTo(-190, -1300); k.quadraticCurveTo(0, -1050, 190, -1300); }); oval(c, 0, -1165, 58, 52, '#ffc62a', 14); }
  if (o.scarf) { for (const s of [-1, 1]) part(c, o.scarf, rrect(s * 200 - 70, -1320, 140, 620, 40), [s * 200 - 70, -1320, 140, 620], {lw: 12, deco: (k) => { k.fillStyle = '#e9b93c'; k.fillRect(s * 200 - 80, -790, 160, 36); }}); }
  if (o.sacred && !p.back) line(c, '#fff6d8', 24, (k) => { k.moveTo(-250, -1250); k.quadraticCurveTo(40, -880, 300, -640); });
  if (sp.hair === 'longbraid' && !p.back) for (let i = 0; i < 6; i++) part(c, sp.hairC ?? BLACK, (k) => k.ellipse(-268 + (i % 2 ? 20 : -20) + i * 6, -1235 + i * 96, 82 - i * 7, 70, 0, 0, TAU), [-350 + i * 6, -1305 + i * 96, 164, 140], {lw: 11});
  c.restore();
  if (p.sit > 0.5 && !longskirt) for (const S of ['L', 'R']) { const f = J['foot' + S], x = f[0] * 0.92; capsule(c, [x, -430], [f[0], -150], 105, 80, o.shorts ? skin : o.leg, true); }
  if (p.sit > 0.5 && !longskirt) for (const S of ['L', 'R']) shoe(c, J['foot' + S], o, p.yaw);
  // head
  c.save(); c.translate(...J.head); c.rotate(p.tilt + p.lean * 0.6); const hs = 1 + kid * 0.14; c.scale(hs, hs);
  p.behindHead?.(c);
  if (side) { c.save(); c.translate(0, 378); c.scale(dir, 1); drawProfile(c, {sp, skin, p, e: expr(p.face), flip: dir < 0, eye, mouth, blush}); c.restore(); }
  else head(c, sp, o, p);
  p.onHead?.(c);                                              // extra hats or masks from a story
  c.restore();
  const held = {L: p.gL === 'grip', R: p.gR === 'grip'};
  p.under?.(c, J);
  for (const S of ['L', 'R']) if (S !== farSide) doArm(S);
  if (p.prop) { const h = J['hand' + p.propHand]; c.save(); c.translate(h[0], h[1]); PROPS[p.prop]?.(c, t); c.restore(); held[p.propHand] = true; }
  p.over?.(c, J);
  for (const S of ['L', 'R']) if (held[S]) grip(c, J, S, skin);
  c.restore();
  return J;
}
