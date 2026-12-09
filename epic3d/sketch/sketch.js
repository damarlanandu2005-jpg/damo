// Sketch-style character test: Rama and Arjuna. Pencil outlines drawn twice with a small wobble,
// watercolour fills with darker edges, hatching on the shadow side, on a paper texture. Our own designs.
const W = 1080, H = 1920;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
const c = cv.getContext('2d');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const rr = (a, b) => a + (b - a) * rnd();
const PEN = '#2b241f';
// smooth path through points (Catmull-Rom), optional jitter
function trace(pts, closed, j = 0) {
  const p = pts.map(([x, y]) => [x + rr(-j, j), y + rr(-j, j)]); const n = p.length;
  c.beginPath(); c.moveTo(p[0][0], p[0][1]);
  const N = closed ? n : n - 1;
  for (let i = 0; i < N; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    const a = closed || i > 0 ? p0 : p1, d = closed || i < n - 2 ? p3 : p2;
    c.bezierCurveTo(p1[0] + (p2[0] - a[0]) / 6, p1[1] + (p2[1] - a[1]) / 6, p2[0] - (d[0] - p1[0]) / 6, p2[1] - (d[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) c.closePath();
}
function wash(pts, col, a = 0.85) {   // watercolour: 3 soft layers, darker edge
  c.save(); for (let k = 0; k < 3; k++) { c.save(); c.translate(rr(-3, 3), rr(-3, 3)); trace(pts, true, 4); c.globalAlpha = a * 0.42; c.fillStyle = col; c.fill(); c.restore(); }
  trace(pts, true, 1.5); c.globalAlpha = 0.35; c.strokeStyle = col; c.lineWidth = 5; c.filter = 'brightness(0.7)'; c.stroke(); c.restore();
}
function ink(pts, closed = true, w = 2.4) {   // pencil: two wobbly passes
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = PEN;
  c.globalAlpha = 0.85; c.lineWidth = w; trace(pts, closed, 1.2); c.stroke();
  c.globalAlpha = 0.35; c.lineWidth = w * 0.6; trace(pts, closed, 2.6); c.stroke();
  c.globalAlpha = 0.13; c.lineWidth = 1; trace(pts, closed, 6); c.stroke(); c.restore();
}
function hatch(pts, x0, x1, ang = 0.9, gap = 7, a = 0.3) {   // hatching inside the shape, only between x0 and x1
  c.save(); trace(pts, true); c.clip(); c.beginPath(); c.rect(Math.min(x0, x1), -3000, Math.abs(x1 - x0), 6000); c.clip();
  c.strokeStyle = PEN; c.globalAlpha = a; c.lineWidth = 1.3;
  for (let i = -1500; i < 1500; i += gap) { c.beginPath(); const x = (x0 + x1) / 2 + i; c.moveTo(x + rr(-2, 2), -2000); c.lineTo(x + Math.tan(ang) * 2600 + rr(-2, 2), 600); c.stroke(); }
  c.restore();
}
const fig = (shape, col, shadeX0, shadeX1, w) => { wash(shape, col); if (shadeX0 != null) hatch(shape, shadeX0, shadeX1); ink(shape, true, w); };
const ell = (cx, cy, rx, ry, n = 18) => [...Array(n)].map((_, i) => [cx + Math.cos(i / n * 6.283) * rx, cy + Math.sin(i / n * 6.283) * ry]);
const mirror = (pts) => pts.map(([x, y]) => [-x, y]);
// ---------------------------------------------------------------- one hero (feet at y 0, about 7.5 heads tall)
function hero(o) {
  const S = o.skin, SD = o.skinDark;
  // the long bow behind (Rama: left side; Arjuna: Gandiva, bigger, right side)
  const bx = o.bowSide * 150;
  c.save(); c.lineCap = 'round';
  trace([[bx, -950], [bx + o.bowSide * 55, -760], [bx + o.bowSide * 70, -520], [bx + o.bowSide * 55, -280], [bx, -90]], false, 0); c.strokeStyle = o.bowCol; c.lineWidth = 13; c.stroke();
  ink([[bx - 6, -950], [bx + o.bowSide * 49, -760], [bx + o.bowSide * 64, -520], [bx + o.bowSide * 49, -280], [bx - 6, -90]], false, 2);
  ink([[bx + 6, -950], [bx + o.bowSide * 61, -760], [bx + o.bowSide * 76, -520], [bx + o.bowSide * 61, -280], [bx + 6, -90]], false, 2);
  c.strokeStyle = '#d8c8a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, -950); c.lineTo(bx, -90); c.stroke();
  for (const y of [-950, -90]) { c.fillStyle = '#c89a3a'; c.beginPath(); c.arc(bx, y, 8, 0, 6.3); c.fill(); }
  c.restore();
  // quiver on the back, arrows sticking out over the right shoulder
  const qv = [[40, -720], [95, -760], [130, -560], [80, -530]]; fig(qv, '#8a5a34', 95, 140, 2.2);
  for (let i = 0; i < 5; i++) { const x = 70 + i * 9, y = -745 - i * 6; ink([[x, y], [x - 25 + i * 3, y - 70]], false, 1.6); wash([[x - 25 + i * 3, y - 70], [x - 33 + i * 3, y - 92], [x - 18 + i * 3, y - 80]], '#c8342c'); }
  // hair falling behind the shoulders
  fig([[-62, -840], [-78, -760], [-92, -650], [-70, -600], [0, -650], [70, -600], [92, -650], [78, -760], [62, -840], [0, -880]], '#1e1a1e', -90, 90, 2);
  // legs (below the dhoti)
  for (const s of [-1, 1]) { const leg = [[s * 24, -300], [s * 56, -300], [s * 60, -225], [s * 50, -140], [s * 42, -60], [s * 26, -58], [s * 24, -140], [s * 28, -230]]; fig(leg, S, s > 0 ? 35 : null, 60, 2.2);
    fig([[s * 25, -62], [s * 44, -64], [s * 54, -36], [s * 76, -14], [s * 74, 0], [s * 30, 0], [s * 21, -20]], S, null, null, 2.2); for (let k = 0; k < 3; k++) ink([[s * (58 + k * 6), -6], [s * (60 + k * 6), -1]], false, 1);
    fig([[s * 26, -60], [s * 54, -62], [s * 54, -48], [s * 26, -46]], '#e0b040', null, null, 1.4); }
  // torso
  const torso = [[-88, -690], [-60, -705], [0, -712], [60, -705], [88, -690], [82, -600], [62, -520], [58, -470], [-58, -470], [-62, -520], [-82, -600]];
  if (o.armor) { fig(torso, S, 40, 90, 2.4); fig([[-82, -688], [0, -700], [82, -688], [78, -600], [60, -510], [-60, -510], [-78, -600]], o.armor, 30, 82, 2.4);
    for (let i = 0; i < 4; i++) ink([[-68 + i * 2, -660 + i * 40], [0, -650 + i * 40], [68 - i * 2, -660 + i * 40]], false, 1.2);
    c.save(); c.fillStyle = '#f4d060'; c.beginPath(); c.arc(0, -620, 14, 0, 6.3); c.fill(); c.restore(); ink(ell(0, -620, 14, 14, 12), true, 1.6); }
  else { fig(torso, S, 40, 90, 2.4); ink([[-40, -640], [-10, -625]], false, 1.2); ink([[40, -640], [10, -625]], false, 1.2); ink([[0, -600], [0, -560]], false, 1); ink(ell(0, -520, 4, 5, 8), true, 1); }
  // sacred thread / shawl across the chest
  c.save(); trace([[70, -700], [20, -620], [-30, -540], [-62, -480]], false, 0); c.strokeStyle = o.shawl; c.lineWidth = 16; c.globalAlpha = 0.9; c.stroke(); c.restore();
  ink([[64, -708], [14, -626], [-36, -546], [-68, -488]], false, 1.4); ink([[78, -694], [28, -612], [-22, -532], [-56, -472]], false, 1.4);
  // dhoti with folds and a sash
  const dh = [[-64, -500], [64, -500], [80, -390], [72, -290], [40, -280], [8, -330], [-8, -330], [-40, -280], [-72, -290], [-80, -390]];
  fig(dh, o.dhoti, 30, 85, 2.4);
  for (const x of [-45, -20, 20, 45]) ink([[x, -470], [x * 1.15, -380], [x * 1.25, -300]], false, 1.1);
  fig([[-66, -510], [66, -510], [68, -480], [-68, -480]], o.sash, null, null, 1.8);
  fig([[-10, -485], [10, -485], [22, -380], [0, -360], [-22, -380]], o.sash, 0, 22, 1.6);
  // arms: upper, forearm, hand (pose from o.arms)
  for (const s of [-1, 1]) { const a = o.arms[s < 0 ? 0 : 1];
    const arm = [[s * 78, -702], [s * 104, -690], [s * 114, -655], [s * (a.ex + 16), a.ey - 25], [s * (a.ex + 13), a.ey], [s * (a.hx + 10), a.hy], [s * (a.hx - 10), a.hy + 2], [s * (a.ex - 12), a.ey + 6], [s * (a.ex - 16), a.ey - 40], [s * 74, -640]]; fig(arm, S, s > 0 ? 85 : null, 130, 2.2);
    ink([[s * (a.ex - 8), a.ey - 4], [s * (a.ex + 2), a.ey + 2]], false, 1);
    fig([[s * (a.hx - 12), a.hy - 2], [s * (a.hx + 12), a.hy - 4], [s * (a.hx + 16), a.hy + 16], [s * (a.hx + 8), a.hy + 34], [s * (a.hx - 4), a.hy + 36], [s * (a.hx - 13), a.hy + 20]], S, null, null, 2); ink([[s * (a.hx - 13), a.hy + 8], [s * (a.hx - 20), a.hy + 22], [s * (a.hx - 14), a.hy + 28]], false, 1.8); for (let k = 0; k < 3; k++) ink([[s * (a.hx - 2 + k * 5), a.hy + 24], [s * (a.hx - 2 + k * 5), a.hy + 34]], false, 1);
    fig([[s * (a.hx - 12), a.hy - 6], [s * (a.hx + 12), a.hy - 8], [s * (a.hx + 12), a.hy + 4], [s * (a.hx - 12), a.hy + 6]], '#e0b040', null, null, 1.4);
    fig([[s * 86, -655], [s * 108, -662], [s * 106, -644], [s * 86, -638]], '#e0b040', null, null, 1.4); }
  // neck, head, ears
  fig([[-22, -740], [22, -740], [24, -700], [-24, -700]], S, 5, 24, 2);
  // necklaces
  for (const [r, col] of [[30, '#e0b040'], [52, '#e0b040']]) { c.save(); c.beginPath(); c.ellipse(0, -712, r + 10, r, 0, 0.15, Math.PI - 0.15); c.strokeStyle = col; c.lineWidth = 6; c.stroke(); c.restore(); }
  if (o.garland) for (let i = 0; i <= 12; i++) { const a = 0.2 + i / 12 * (Math.PI - 0.4); c.save(); c.fillStyle = i % 2 ? '#e86a3a' : '#f4f0e0'; c.beginPath(); c.arc(Math.cos(a) * 75, -705 + Math.sin(a) * 150, 9, 0, 6.3); c.fill(); c.restore(); ink(ell(Math.cos(a) * 75, -705 + Math.sin(a) * 150, 9, 9, 8), true, 1); }
  fig(ell(-44, -790, 10, 16, 10), S, null, null, 1.8); fig(ell(44, -790, 10, 16, 10), S, null, null, 1.8);
  for (const s of [-1, 1]) { c.save(); c.fillStyle = '#e0b040'; c.beginPath(); c.arc(s * 46, -768, 7, 0, 6.3); c.fill(); c.restore(); }
  const head = [[0, -850], [30, -843], [43, -815], [44, -775], [34, -745], [14, -730], [0, -727], [-14, -730], [-34, -745], [-44, -775], [-43, -815], [-30, -843]];
  fig(head, S, 22, 46, 2.4);
  // face: eyebrows, almond eyes, nose, smile, tilak
  for (const s of [-1, 1]) { ink([[s * 30, -808], [s * 18, -812], [s * 6, -808]], false, 2.2);
    c.save(); c.fillStyle = '#fbf6ec'; trace([[s * 30, -793], [s * 18, -800], [s * 6, -794], [s * 18, -788]], true); c.fill(); c.restore();
    ink([[s * 30, -793], [s * 18, -800], [s * 6, -794]], false, 1.8); c.save(); c.fillStyle = '#1e1a1e'; c.beginPath(); c.arc(s * 17, -795, 3.8, 0, 6.3); c.fill(); c.restore(); }
  ink([[2, -790], [-3, -770], [5, -765]], false, 1.6);
  ink([[-11, -752], [0, -747], [11, -752]], false, 1.8);
  if (o.stache) ink([[-14, -759], [-4, -761], [0, -759], [4, -761], [14, -759]], false, 2.2);
  if (o.namam) { c.save(); c.fillStyle = '#fbf6ec'; c.fillRect(-7, -842, 3, 32); c.fillRect(4, -842, 3, 32); c.fillStyle = '#d8241c'; c.fillRect(-1.5, -842, 3, 34); c.restore(); }
  else { c.save(); c.fillStyle = '#d8241c'; c.beginPath(); c.ellipse(0, -822, 3, 6, 0, 0, 6.3); c.fill(); c.restore(); }
  // crown
  o.crown();
}
function kireetam(h, col = '#e8b83a') {   // a temple crown: base band, three tiers of petals, side wings, a finial
  for (const sd of [-1, 1]) fig([[sd * 44, -845], [sd * 70, -868], [sd * 66, -838], [sd * 78, -820], [sd * 48, -824]], col, null, null, 1.8);
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const y0 = -846 - i * h * 0.36, y1 = y0 - h * 0.4, w0 = 50 - i * 12, w1 = w0 - 10;
    const pts = [[-w0, y0], [w0, y0], [w1, y1]]; for (let k = 4; k >= -4; k--) pts.push([k / 4 * w1, y1 - (k % 2 ? 0 : 10)]); pts.push([-w1, y1]);
    fig(pts, col, w0 * 0.3, w0, 2);
    c.save(); c.fillStyle = ['#c8241c', '#2a8a4a', '#2a5ac8'][i]; c.beginPath(); c.arc(0, (y0 + y1) / 2, 6 - i, 0, 6.3); c.fill(); c.restore(); ink(ell(0, (y0 + y1) / 2, 6 - i, 6 - i, 8), true, 1);
    for (const sd of [-1, 1]) { c.save(); c.fillStyle = '#f4f0e0'; c.beginPath(); c.arc(sd * w0 * 0.55, (y0 + y1) / 2, 3, 0, 6.3); c.fill(); c.restore(); }
  }
  const top = -846 - tiers * h * 0.36 - 4; fig([[-10, top], [10, top], [3, top - 26], [0, top - 34], [-3, top - 26]], col, null, null, 1.8);
  fig([[-54, -850], [54, -850], [52, -832], [-52, -832]], col, null, null, 1.8); for (let k = -4; k <= 4; k++) { c.save(); c.fillStyle = k % 2 ? '#c8241c' : '#f4f0e0'; c.beginPath(); c.arc(k * 11, -841, 3, 0, 6.3); c.fill(); c.restore(); }
}
function backdrop() {
  c.save(); c.globalAlpha = 0.5;
  ink([[0, 1180], [160, 1120], [330, 1160], [520, 1090], [700, 1150], [880, 1100], [1080, 1150]], false, 1.6);
  ink([[0, 1260], [200, 1230], [420, 1250], [640, 1220], [860, 1250], [1080, 1230]], false, 1.2);
  // a palace with domes and a gateway tower, left
  const px = 40; ink([[px, 1180], [px, 1000], [px + 60, 1000], [px + 60, 1180]], false, 1.4); ink([[px - 5, 1000], [px + 30, 960], [px + 65, 1000]], false, 1.4);
  ink([[px + 60, 1180], [px + 60, 1060], [px + 200, 1060], [px + 200, 1180]], false, 1.4); for (const x of [px + 95, px + 165]) ink([[x - 25, 1060], [x - 20, 1030], [x, 1012], [x + 20, 1030], [x + 25, 1060]], false, 1.3);
  for (let i = 0; i < 4; i++) ink([[px + 75 + i * 35, 1180], [px + 75 + i * 35, 1120], [px + 90 + i * 35, 1105], [px + 105 + i * 35, 1120], [px + 105 + i * 35, 1180]], false, 1.1);
  // a chariot wheel and a flag on a pole, right
  ink(ell(980, 1150, 70, 70, 24), true, 1.5); for (let i = 0; i < 8; i++) ink([[980, 1150], [980 + Math.cos(i / 8 * 6.283) * 66, 1150 + Math.sin(i / 8 * 6.283) * 66]], false, 1);
  ink([[920, 1100], [920, 840]], false, 1.5); ink([[920, 845], [1010, 870], [960, 890], [1015, 915], [920, 925]], false, 1.4);
  for (let i = 0; i < 6; i++) ink([[150 + i * 160, 620 + (i % 2) * 30], [175 + i * 160, 610 + (i % 2) * 30], [200 + i * 160, 620 + (i % 2) * 30]], false, 1.2);   // birds
  c.restore();
}
// ---------------------------------------------------------------- the sheet
function paper() {
  c.fillStyle = '#f2ead8'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '120,100,70' : '255,255,255'},${rr(0.02, 0.07)})`; c.fillRect(rr(0, W), rr(0, H), rr(1, 3), rr(1, 3)); }
  const g = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,20,.22)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function label(txt, x, y, size, col = PEN) { c.save(); c.font = `700 ${size}px BT2, sans-serif`; c.textAlign = 'center'; c.fillStyle = col; c.globalAlpha = 0.9; c.fillText(txt, x, y); c.restore(); }
Promise.all([document.fonts.load('700 40px BT2', 'తెలుగు'), document.fonts.load('700 40px BT2', 'Aa')]).then(main);
function main() {
paper();
backdrop();
label('Character Test: Sketch Style', W / 2, 110, 52);
label('పెన్సిల్ గీతలు + వాటర్ కలర్', W / 2, 175, 40, '#6a4a2a');
// ground shadows
for (const x of [275, 805]) { c.save(); c.fillStyle = 'rgba(60,40,20,.18)'; c.beginPath(); c.ellipse(x, 1640, 190, 28, 0, 0, 6.3); c.fill(); c.restore(); }
c.save(); c.translate(275, 1640); c.scale(1.22, 1.22);
hero({skin: '#5a86c8', skinDark: '#3a5a98', dhoti: '#f0c030', sash: '#d8501c', shawl: '#e8742c', bowCol: '#9a6a34', bowSide: -1, namam: true, garland: true,
  arms: [{ex: 118, ey: -560, hx: 140, hy: -470}, {ex: 112, ey: -565, hx: 98, hy: -470}], crown: () => kireetam(80)});
c.restore();
c.save(); c.translate(805, 1640); c.scale(1.22, 1.22);
hero({skin: '#e0a878', skinDark: '#b8805a', dhoti: '#f4efe2', sash: '#a8201c', shawl: '#a8201c', bowCol: '#5a3a1e', bowSide: 1, stache: true, armor: '#b8863a',
  arms: [{ex: 115, ey: -565, hx: 100, hy: -472}, {ex: 120, ey: -560, hx: 142, hy: -470}], crown: () => kireetam(55, '#d8a83a')});
c.restore();
label('శ్రీ రాముడు', 275, 1745, 64); label('Rama · blue skin, yellow dhoti, bow', 275, 1795, 26, '#6a4a2a');
label('అర్జునుడు', 805, 1745, 64); label('Arjuna · armour, Gandiva bow', 805, 1795, 26, '#6a4a2a');
c.save(); c.globalCompositeOperation = 'multiply'; for (let i = 0; i < 30000; i++) { c.fillStyle = `rgba(150,130,100,${rr(0.03, 0.09)})`; c.fillRect(rr(0, W), rr(0, H), rr(1, 2.5), rr(1, 2.5)); } c.restore();
window.done = true; }
