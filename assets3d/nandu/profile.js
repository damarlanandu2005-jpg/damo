// True side heads for the cast. The sheets only have the front, so a turned front looked wrong from the side:
// these are drawn in the sheet's colours and line. Facing +x; the neck is at 0,0 and the units are sheet pixels.
const INK = '#1c1218', TAU = Math.PI * 2;

const fill = (c, f, col, lw = 15) => { c.beginPath(); f(c); c.closePath(); c.fillStyle = col; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } };
// flat colour, the sheet's soft crescent of shade away from the light (up and to the left on screen), then the ink line
function shaded(c, f, col, [x, y, w, h], flip, lw = 15, shade = 'rgba(70,10,60,.26)') {
  c.beginPath(); f(c); c.closePath(); c.fillStyle = col; c.fill();
  c.save(); c.beginPath(); f(c); c.closePath(); c.clip();
  c.fillStyle = shade; c.beginPath(); c.rect(x - w, y - h, w * 3, h * 3); c.ellipse(x + w * (flip ? 0.62 : 0.38), y + h * 0.34, w * 0.62, h * 0.62, 0, 0, TAU); c.fill('evenodd'); c.restore();
  c.beginPath(); f(c); c.closePath(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
}
const hairFill = (c) => { const g = c.createLinearGradient(0, -950, 0, -150); g.addColorStop(0, '#2b211d'); g.addColorStop(1, '#130d0a'); return g; };
const streak = (c, col, lw, f) => { c.beginPath(); f(c); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); };

const face = (c) => { c.moveTo(-20, -800); c.bezierCurveTo(210, -815, 335, -660, 338, -470); c.bezierCurveTo(372, -300, 335, -90, 230, -20); c.bezierCurveTo(150, 34, -40, 46, -150, -10); c.bezierCurveTo(-310, -80, -385, -270, -380, -440); c.bezierCurveTo(-372, -660, -220, -795, -20, -800); };

function ear(c, skin, x, y, flip) {
  shaded(c, (k) => k.ellipse(x, y, 68, 96, -0.08, 0, TAU), skin, [x - 68, y - 96, 136, 192], flip, 14);
  streak(c, 'rgba(90,35,35,.5)', 13, (k) => { k.moveTo(x + 22, y - 48); k.bezierCurveTo(x - 38, y - 60, x - 42, y + 18, x - 2, y + 26); k.quadraticCurveTo(x + 24, y + 30, x + 12, y + 52); });
}

function spike(c, [bx, by], [tx, ty], w, bend) {
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  fill(c, (k) => { k.moveTo(bx + nx * w, by + ny * w); k.quadraticCurveTo(bx + dx * 0.5 + nx * (w * 0.55 + bend), by + dy * 0.5 + ny * (w * 0.55 + bend), tx, ty); k.quadraticCurveTo(bx + dx * 0.5 - nx * (w * 0.55 - bend), by + dy * 0.5 - ny * (w * 0.55 - bend), bx - nx * w, by - ny * w); }, hairFill(c), 14);
  streak(c, '#7a5233', 17, (k) => { k.moveTo(bx + dx * 0.2, by + dy * 0.2); k.quadraticCurveTo(bx + dx * 0.5 + nx * bend, by + dy * 0.5 + ny * bend, bx + dx * 0.8, by + dy * 0.8); });
}

function maniHair(c) {
  // spikes first, so the cap covers their roots: swept up and back like the front view's crown
  for (const [b, t, w, bend] of [[[230, -720], [350, -985], 80, 26], [[110, -770], [150, -1130], 92, 22], [[-30, -790], [-90, -1165], 96, 22], [[-170, -760], [-320, -1085], 94, 20], [[-270, -680], [-478, -910], 86, 16], [[-320, -560], [-502, -668], 66, 8]]) spike(c, b, t, w, bend);
  const cap = (k) => { k.moveTo(300, -668); k.bezierCurveTo(270, -795, 120, -852, -40, -850); k.bezierCurveTo(-270, -840, -420, -660, -412, -440); k.bezierCurveTo(-408, -310, -360, -200, -292, -142); k.quadraticCurveTo(-235, -215, -170, -255); k.bezierCurveTo(-175, -360, -190, -470, -110, -520); k.quadraticCurveTo(-25, -560, 38, -500); k.lineTo(52, -400); k.quadraticCurveTo(92, -470, 100, -590); k.quadraticCurveTo(180, -700, 300, -668); };
  fill(c, cap, hairFill(c), 15);
  streak(c, '#43302a', 14, (k) => { k.moveTo(180, -760); k.quadraticCurveTo(-130, -790, -300, -590); });
  streak(c, '#43302a', 12, (k) => { k.moveTo(-60, -690); k.quadraticCurveTo(-230, -620, -310, -440); });
}

function pushpaHair(c) {
  // the bun with its string of jasmine, high at the back of the head
  const bun = (k) => k.ellipse(-235, -850, 215, 180, -0.32, 0, TAU);
  fill(c, bun, hairFill(c), 15);
  const cap = (k) => { k.moveTo(298, -665); k.bezierCurveTo(262, -790, 115, -845, -50, -842); k.bezierCurveTo(-290, -830, -430, -650, -418, -430); k.bezierCurveTo(-410, -270, -350, -150, -255, -95); k.quadraticCurveTo(-180, -170, -150, -265); k.bezierCurveTo(-150, -390, -140, -480, -45, -520); k.bezierCurveTo(40, -560, 120, -700, 298, -665); };
  fill(c, cap, hairFill(c), 15);
  streak(c, '#43302a', 13, (k) => { k.moveTo(270, -655); k.bezierCurveTo(120, -700, -40, -620, -120, -500); });
  streak(c, '#43302a', 12, (k) => { k.moveTo(190, -755); k.bezierCurveTo(-40, -780, -240, -650, -300, -440); });
  streak(c, '#43302a', 11, (k) => { k.moveTo(-60, -810); k.bezierCurveTo(-270, -740, -370, -560, -350, -330); });
  for (let i = 0; i < 7; i++) { const a = -2.75 + i * 0.38; const x = -235 + Math.cos(a) * 180, y = -850 + Math.sin(a) * 148; c.beginPath(); c.arc(x, y, 33, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); }
}

// eye / mouth / blush come from the front drawing code, so every expression works from the side too
function sideHair(c, col) {   // Nanna: short, combed to the side
  const cap = (k) => { k.moveTo(318, -655); k.bezierCurveTo(300, -840, 90, -885, -90, -850); k.bezierCurveTo(-330, -800, -440, -610, -410, -400); k.bezierCurveTo(-395, -290, -345, -215, -285, -185); k.quadraticCurveTo(-170, -260, -150, -360); k.bezierCurveTo(-150, -470, -80, -530, 30, -520); k.lineTo(48, -420); k.quadraticCurveTo(85, -500, 95, -590); k.quadraticCurveTo(200, -690, 318, -655); };
  fill(c, cap, col, 15);
  for (const [a, b] of [[-760, -690], [-690, -600], [-600, -500]]) streak(c, '#4c3626', 15, (k) => { k.moveTo(240, a + 40); k.quadraticCurveTo(-60, a - 60, -330, b + 110); });
}
function curlHair(c, col) {   // Vijay: a head of round curls
  const ball = (x, y, r = 108) => shaded(c, (k) => k.arc(x, y, r, 0, TAU), col, [x - r, y - r, r * 2, r * 2], false, 11);
  for (const [x, y] of [[-330, -330], [-390, -480], [-345, -640], [-240, -760], [-95, -830], [70, -835], [210, -765], [285, -660]]) ball(x, y);
  shaded(c, (k) => k.ellipse(-60, -720, 290, 140, -0.08, 0, TAU), col, [-350, -860, 580, 280], false, 11);
}
function greyBun(c, col) {   // Amma: a high round knot on top of combed grey hair
  const cap = (k) => { k.moveTo(298, -665); k.bezierCurveTo(262, -790, 115, -845, -50, -842); k.bezierCurveTo(-290, -830, -430, -650, -418, -430); k.bezierCurveTo(-410, -270, -350, -150, -255, -95); k.quadraticCurveTo(-180, -170, -150, -265); k.bezierCurveTo(-150, -390, -140, -480, -45, -520); k.bezierCurveTo(40, -560, 120, -700, 298, -665); };
  fill(c, cap, col, 15);
  shaded(c, (k) => k.ellipse(-110, -830, 300, 130, -0.2, 0, TAU), col, [-410, -960, 600, 260], false, 11);
  shaded(c, (k) => k.ellipse(-150, -980, 140, 105, -0.2, 0, TAU), col, [-290, -1085, 280, 210], false, 13);
  for (const x of [-290, -180, -70, 40]) streak(c, '#e4e8ec', 11, (k) => { k.moveTo(x, -900); k.quadraticCurveTo(x + 60, -830, x + 20, -740); });
}

// eye / mouth / blush come from the front drawing code, so every expression works from the side too
export function drawProfile(c, {sp, skin, p, e, flip, eye, mouth, blush}) {
  const girl = !!sp.lashes, col = sp.hairC ?? '#241915';
  shaded(c, face, skin, [-385, -815, 740, 850], flip, 16);
  c.save(); c.translate(100, -265); blush(c, 0, 0, sp, e); c.restore();
  if (sp.hair === 'bun') pushpaHair(c); else if (sp.hair === 'silverbun') greyBun(c, col); else if (sp.hair === 'side') sideHair(c, hairFill(c)); else if (sp.hair === 'curls') curlHair(c, col); else maniHair(c);
  ear(c, skin, -62, -380, flip);
  if (sp.earring) { c.beginPath(); c.arc(-58, -262, 30, 0, TAU); c.fillStyle = '#eab654'; c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); }
  // eye and brow
  c.save(); c.translate(205, -468); c.scale(0.78, 1); eye(c, 0, 0, e, p, {...sp, skin}, 1); c.restore();
  const up = (e.up ?? 0), tilt = (e.brow ?? 0) * 36;
  streak(c, '#1c110b', girl ? 26 : 34, (k) => { k.moveTo(135, -598 - up + tilt); k.quadraticCurveTo(215, -636 - up, 290, -600 - up - tilt); });
  if (sp.mark === 'bottu') { c.beginPath(); c.ellipse(312, -610, 19, 29, 0.2, 0, TAU); c.fillStyle = '#c62a2c'; c.fill(); }
  if (sp.glass) { streak(c, sp.frame ?? '#8a5530', 20, (k) => k.ellipse(215, -468, 92, 112, 0, 0, TAU)); streak(c, sp.frame ?? '#8a5530', 16, (k) => { k.moveTo(125, -480); k.quadraticCurveTo(40, -500, -50, -420); }); }
  // nose: the sheet's round button nose, here standing out from the face line
  const [nw, nh] = girl ? [46, 38] : [58, 48];
  shaded(c, (k) => k.ellipse(342, -320, nw, nh, 0.12, 0, TAU), skin, [342 - nw, -320 - nh, nw * 2, nh * 2], flip, 13);
  c.save(); c.translate(225, -135); c.scale(0.72, 1); mouth(c, 0, 0, e, p, sp); c.restore();
  if (sp.stache) fill(c, (k) => { k.moveTo(342, -235); k.bezierCurveTo(300, -285, 190, -270, 130, -170); k.bezierCurveTo(210, -205, 290, -190, 345, -200); }, '#2a1d17', 9);
  if (e.sweat) fill(c, (k) => { k.moveTo(-10, -790); k.quadraticCurveTo(42, -690, -10, -676); k.quadraticCurveTo(-62, -690, -10, -790); }, '#98dcff', 11);
}
