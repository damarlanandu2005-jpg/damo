// Character lab: 2D sheets only (no 3D). window.sheet(name) returns a PNG data URL.
import {drawStick, rest, face, CAST} from './stick.js';
import * as MO from './motion.js';
import teUrl from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-telugu-700-normal.woff2';
const {BODY, MOTIONS} = MO;
export const SPEC = {
  man: {hair: '#17101a', top: 'shirt', c1: '#3a6ab0', c2: '#ffffff', check: 'rgba(255,255,255,.3)'},
  kid: {hair: '#17101a', top: 'overalls', c1: '#e8c030', c2: '#3a6ab0', hs: 1.32, wd: 0.86},
  uncle: {hair: '#8d8794', top: 'silk', c1: '#7a1f3a', c2: '#e8b83a', shawl: '#f1e3c4', chain: true, stache: '#6a6670', tilak: true, belly: 1.6, wd: 1.06},
  elder: {hair: '#d8d4dc', top: 'shirt', c1: '#d8d4c0', c2: '#ffffff', specs: true, stache: '#c8c4cc', wd: 0.88},
  woman: {hat: 'bun', jasmine: true, hair: '#2a1c18', top: 'saree', c1: '#c8362c', c2: '#ffcb30', blouse: '#2f7a4a', bindi: true, wd: 0.92},
};
const W = 2400, PPU = 190, RH = 380;
function cell(c, x, y, spec, pose, kind, label) {   // draw one figure with its feet at (x,y)
  c.save(); c.translate(x, y); c.scale(PPU * BODY[kind].sc / 1.12, -PPU * BODY[kind].sc / 1.12); c.lineJoin = c.lineCap = 'round';
  drawStick(c, spec, pose); c.restore();
  c.fillStyle = '#444'; c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText(label, x, y + 28);
}
const frame = (cv) => { const c = cv.getContext('2d'); c.fillStyle = '#e8eef4'; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = '#b8c4d0'; for (let x = 0; x < cv.width; x += 100) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, cv.height); c.stroke(); } return c; };
const VIEWS = ['front', 'three', 'side', 'back'];
window.sheet = (name, arg) => {
  const cv = document.createElement('canvas'); let c;
  if (name === 'types') {       // rows: body types, columns: 4 views standing + walking (mid-step) front/side
    cv.width = W; cv.height = 5 * RH; c = frame(cv); let r = 0;
    for (const kind of ['man', 'kid', 'uncle', 'elder', 'woman']) { let col = 0;
      for (const v of VIEWS) { cell(c, 140 + col * 290, 340 + r * RH, SPEC[kind], MOTIONS.idle(v, 0.5, BODY[kind]), kind, `${kind} ${v}`); col++; }
      for (const v of ['front', 'three', 'side', 'back']) { cell(c, 140 + col * 290, 340 + r * RH, SPEC[kind], MOTIONS.walk(v, 0.2, BODY[kind]), kind, `walk ${v}`); col++; }
      r++; }
  } else if (name === 'cycle') {   // walk cycle, 8 phases, one body type, 3 views
    const kind = arg || 'man'; cv.width = W; cv.height = 4 * RH; c = frame(cv);
    VIEWS.forEach((v, r) => { for (let i = 0; i < 8; i++) cell(c, 140 + i * 280, 340 + r * RH, SPEC[kind], MOTIONS.walk(v, i / 8, BODY[kind]), kind, `${v} ${i}/8`); });
  } else if (name === 'run') {
    const kind = arg || 'man'; cv.width = W; cv.height = 4 * RH; c = frame(cv);
    VIEWS.forEach((v, r) => { for (let i = 0; i < 8; i++) cell(c, 140 + i * 280, 340 + r * RH, SPEC[kind], MOTIONS.run(v, i / 8, BODY[kind]), kind, `${v} ${i}/8`); });
  } else if (name === 'acts') {    // each action, 3 moments, in 4 views
    const kind = arg || 'man'; const acts = [['sit', [0, 1, 2]], ['talk', [0.1, 0.5, 0.9]], ['wave', [0.1, 0.3, 0.5]], ['eat', [0, 0.25, 0.5]], ['drink', [0, 0.25, 0.5]], ['carry', [0, 0.25, 0.5]]];
    cv.width = W; cv.height = acts.length * RH; c = frame(cv);
    acts.forEach(([a, ts], r) => { let col = 0; for (const v of ['front', 'side', 'back']) for (const t of ts) { cell(c, 140 + col * 250, 340 + r * RH, SPEC[kind], MOTIONS[a](v, t, BODY[kind]), kind, `${a} ${v} ${t}`); col++; } });
  }
  return cv.toDataURL('image/png');
};
window.ready = true;
