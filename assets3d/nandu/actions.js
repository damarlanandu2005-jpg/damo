// Actions: each is a pure function of time that returns a pose for rig.js. Any person can do any action.
import {rest, ease, clamp, lerp} from './rig.js';
const s = Math.sin, PI = Math.PI, abs = Math.abs;
const blink = (t, seed = 0) => ((t + seed * 1.37) % 3.1) < 0.12 ? 1 : 0;
const talkAt = (t) => 0.15 + 0.75 * abs(s(t * 11) * s(t * 3.7));
const step = (t, n) => Math.floor(t * n);

export const ACTIONS = {
  idle: (t) => rest({dy: s(t * 2.2) * 6, wL: [-432, -740 + s(t * 2.2) * 6], wR: [432, -740 + s(t * 2.2) * 6]}),
  walk: (t) => { const a = t * 6.2, c = Math.cos(a); return rest({yaw: 0.55, lean: 0.04, dy: -abs(c) * 34, fL: [-122 + s(a) * 150, -78 - Math.max(0, c) * 95], fR: [122 - s(a) * 150, -78 - Math.max(0, -c) * 95], wL: [-400 + s(a) * 170, -760 - abs(s(a)) * 40], wR: [400 + s(a) * 170, -760 - abs(s(a)) * 40], tilt: s(a) * 0.02}); },
  run: (t) => { const a = t * 11, c = Math.cos(a); return rest({yaw: 0.7, lean: 0.17, dy: -abs(c) * 85, fL: [-100 + s(a) * 240, -78 - Math.max(0, c) * 220], fR: [100 - s(a) * 240, -78 - Math.max(0, -c) * 220], wL: [-390 + s(a) * 260, -930 - s(a) * 90], wR: [390 + s(a) * 260, -930 + s(a) * 90], gL: 'fist', gR: 'fist', face: 'shock'}); },
  wave: (t) => rest({wR: [610 + s(t * 9) * 90, -1380], bendR: 1, gR: 'open', tilt: -0.05, face: 'grin'}),
  talk: (t) => {                                              // one hand, then the other, then neither: eased, never a snap
    const hands = (k) => ({wR: k === 0 ? [500, -950 + s(t * 6) * 25] : [432, -740], gR: k === 0 ? 'open' : 'rest', wL: k === 1 ? [-500, -950 + s(t * 6) * 25] : [-432, -740], gL: k === 1 ? 'open' : 'rest'});
    const n = step(t, 1.3), u = ease((t * 1.3 - n) / 0.3), a = hands((n + 2) % 3), b = hands(n % 3), at = (S) => n ? [lerp(a['w' + S][0], b['w' + S][0], u), lerp(a['w' + S][1], b['w' + S][1], u)] : b['w' + S];
    return rest({talk: talkAt(t), tilt: s(t * 2.4) * 0.05, wL: at('L'), wR: at('R'), gL: u < 0.5 && n ? a.gL : b.gL, gR: u < 0.5 && n ? a.gR : b.gR});
  },
  namaste: (t) => { const u = ease(t * 2.5); return rest({wL: [lerp(-432, -88, u), lerp(-740, -960, u)], wR: [lerp(432, 88, u), lerp(-740, -960, u)], bendL: 1, bendR: -1, gL: 'open', gR: 'open', tilt: u * 0.08, nod: u * 30, face: 'smile'}); },
  point: (t) => { const u = ease(t * 4); return rest({wR: [lerp(432, 700, u), lerp(-740, -1170, u)], gR: 'point', lean: 0.04 * u, px: u, face: 'shout', talk: talkAt(t) * 0.6}); },
  cheer: (t) => { const h = abs(s(t * 6)); return rest({dy: -h * 130, fL: [-170, -78 - h * 130], fR: [170, -78 - h * 130], wL: [-590, -1560 - h * 60], wR: [590, -1560 - h * 60], bendL: -1, bendR: 1, gL: 'open', gR: 'open', face: 'laugh'}); },
  clap: (t) => { const g = 40 + abs(s(t * 13)) * 150; return rest({wL: [-g, -940], wR: [g, -940], gL: 'open', gR: 'open', face: 'grin', dy: -abs(s(t * 6.5)) * 12}); },
  jumpshock: (t) => { const u = clamp(t / 0.55), h = s(u * PI); return rest({dy: -h * 240, squash: u >= 1 && t < 0.75 ? 0.6 : 0, fL: [-210, -78 - h * 260], fR: [210, -78 - h * 260], wL: [-640, -1250], wR: [640, -1250], bendL: -1, bendR: 1, gL: 'open', gR: 'open', face: 'shock'}); },
  scared: (t) => { const j = s(t * 40) * 9; return rest({dx: j, wL: [-150 + j, -1190], wR: [150 + j, -1190], bendL: 1, bendR: -1, lean: -0.05, dy: 25, face: 'scared'}); },
  angry: (t) => { const st = abs(s(t * 8)); return rest({lean: 0.05, tilt: s(t * 16) * 0.03, fR: [150, -78 - st * 110], wL: [-540, -930 - st * 60], wR: [540, -930 - st * 60], bendL: -1, bendR: 1, gL: 'fist', gR: 'fist', face: 'angry'}); },
  cry: (t) => rest({wL: [-205, -1380 + s(t * 7) * 18], wR: [205, -1380 - s(t * 7) * 18], gL: 'fist', gR: 'fist', nod: 55 + s(t * 7) * 15, dy: abs(s(t * 7)) * 14, face: 'cry'}),
  laugh: (t) => { const h = abs(s(t * 9)); return rest({lean: -0.06, wL: [-110, -800 + h * 30], wR: [500, -840 - h * 40], bendL: 1, tilt: -0.08 + s(t * 4.5) * 0.04, dy: -h * 28, face: 'laugh'}); },
  think: (t) => rest({wR: [120, -1270], bendR: 1, wL: [60, -920], bendL: 1, gR: 'point', tilt: 0.1 + s(t * 1.4) * 0.03, face: 'think'}),
  shrug: (t) => { const u = ease(t * 3); return rest({wL: [lerp(-432, -590, u), lerp(-740, -1050, u)], wR: [lerp(432, 590, u), lerp(-740, -1050, u)], gL: 'open', gR: 'open', bendL: 1, bendR: -1, tilt: u * 0.13, face: 'neutral', dy: -s(u * PI) * 25}); },
  facepalm: (t) => { const u = ease(t * 3); return rest({wR: [lerp(432, 60, u), lerp(-740, -1520, u)], bendR: 1, gR: 'open', nod: 70 * u, tilt: -0.06 * u, face: u > 0.7 ? 'tired' : 'neutral'}); },
  hips: (t) => rest({wL: [-290, -770], wR: [290, -770], bendL: 1, bendR: -1, gL: 'fist', gR: 'fist', tilt: s(t * 2) * 0.04, face: 'smug'}),
  folded: (t) => rest({wL: [140, -900], wR: [-140, -870], bendL: 1, bendR: -1, gL: 'fist', gR: 'fist', dy: s(t * 2) * 5, face: 'smug', frontArms: true}),
  beg: (t) => { const k = s(t * 8) * 28; return rest({wL: [-80, -990 + k], wR: [80, -990 + k], gL: 'open', gR: 'open', lean: 0, nod: 40, dy: 60, kL: 1, kR: -1, face: 'sad'}); },
  shy: (t) => rest({wL: [-60, -720], wR: [60, -720], tilt: 0.13 + s(t * 2) * 0.03, fR: [60, -100], face: 'shy', py: 0.8}),
  dance: (t) => { const a = t * 7, k = step(t, 7 / PI) % 2, up = 0.5 - 0.5 * s(a), at = (x0, y0, x1, y1) => [lerp(x0, x1, up), lerp(y0, y1, up)];   // the arms swap by swinging, not jumping
    return rest({dx: s(a) * 90, lean: s(a) * 0.08, dy: -abs(Math.cos(a)) * 60, tilt: -s(a) * 0.1, fL: [-150, -78 - (k ? abs(s(a)) * 120 : 0)], fR: [150, -78 - (k ? 0 : abs(s(a)) * 120)], wL: at(-280, -800, -620, -1500), wR: at(620, -1500, 280, -800), bendL: 1 - 2 * up, bendR: 1 - 2 * up, gL: 'open', gR: 'open', face: 'laugh'}); },
  thumbsup: (t) => { const u = ease(t * 4); return rest({wR: [lerp(432, 520, u), lerp(-740, -1050, u)], gR: 'thumb', face: 'wink', tilt: -0.07 * u}); },
  sit: (t) => rest({sit: 1, fL: [-230, -78], fR: [230, -78], wL: [-250, -600], wR: [250, -600], bendL: -1, bendR: 1, dy: s(t * 2) * 4}),
  sleep: (t) => rest({sit: 1, fL: [-230, -78], fR: [230, -78], wL: [-130, -620], wR: [130, -620], tilt: 0.22 + s(t * 1.6) * 0.03, nod: 70 + s(t * 1.6) * 22, face: 'sleep'}),
  bow: (t) => { const u = ease(t * 2); return rest({dy: 130 * u, nod: 190 * u, squash: 0.35 * u, wL: [lerp(-432, -230, u), lerp(-740, -420, u)], wR: [lerp(432, 230, u), lerp(-740, -420, u)], kL: 1, kR: -1, face: 'smile'}); },
  drink: (t) => { const u = ease(s(t * 2.2) * 1.6 + 0.3); return rest({prop: 'tea', wR: [lerp(470, 130, u), lerp(-900, -1250, u)], bendR: 1, gR: 'fist', tilt: -0.08 * u, face: u > 0.85 ? 'sleep' : 'smile'}); },
  phone: (t) => rest({prop: 'phone', wR: [440, -1400], bendR: 1, gR: 'fist', talk: talkAt(t), tilt: -0.1 + s(t * 2) * 0.03, wL: [-480, -900 + s(t * 5) * 40], gL: 'open'}),
  scroll: (t) => rest({prop: 'phone', wR: [150, -900], bendR: 1, wL: [-130, -860 + s(t * 6) * 18], gL: 'point', nod: 40, py: 1, px: 0.4, face: step(t, 0.6) % 2 ? 'grin' : 'neutral'}),
  read: (t) => rest({prop: 'book', propHand: 'R', wR: [110, -960], wL: [-130, -940], gL: 'fist', gR: 'fist', nod: 45, py: 1, px: s(t * 2), face: 'neutral'}),
  money: (t) => rest({prop: 'money', wR: [330, -1000], wL: [-60, -880 + abs(s(t * 7)) * 70], gL: 'open', face: 'grin', px: 0.8, py: 0.5}),
  offer: (t) => { const u = ease(t * 2); return rest({prop: 'laddu', wR: [lerp(432, 560, u), lerp(-740, -980, u)], gR: 'open', wL: [-420, -760], face: 'grin', tilt: -0.05 * u, lean: 0.04 * u}); },
  aarti: (t) => rest({prop: 'aarti', wR: [250 + Math.cos(t * 2.8) * 190, -1050 + s(t * 2.8) * 160], wL: [-80, -920], gR: 'open', gL: 'open', face: 'sleep', nod: 20}),
  carry: (t) => { const a = t * 5.5; return rest({prop: 'bag', yaw: 0.5, wR: [440 + s(a) * 40, -760], lean: -0.04, dy: -abs(Math.cos(a)) * 28, fL: [-122 + s(a) * 130, -78 - Math.max(0, Math.cos(a)) * 80], fR: [122 - s(a) * 130, -78 - Math.max(0, -Math.cos(a)) * 80], wL: [-420 + s(a) * 140, -760], face: 'tired', gR: 'fist'}); },
  umbrella: (t) => rest({prop: 'umbrella', wR: [470, -1080], bendR: 1, gR: 'fist', dy: s(t * 2) * 5, face: 'smile'}),
  oldwalk: (t) => { const a = t * 3, c = Math.cos(a); return rest({prop: 'stick', yaw: 0.5, lean: 0.14, nod: 25, dy: 20 - abs(c) * 14, fL: [-122 + s(a) * 80, -78 - Math.max(0, c) * 45], fR: [122 - s(a) * 80, -78 - Math.max(0, -c) * 45], wR: [520 + s(a) * 60, -720], wL: [-260, -720], gR: 'fist', face: 'tired'}); },
  throwball: (t) => { const u = (t % 1.6) / 1.6, up = s(clamp(u * 1.4) * PI); return rest({prop: 'ball', wR: [430, -900 - up * 560], bendR: 1, gR: 'open', py: -up, face: 'grin', dy: -up * 40}); },
  back: () => rest({back: true}),
};
export const act = (name, t, extra = {}) => { const f = ACTIONS[name]; if (!f) throw new Error('no action ' + name); const p = f(t); if (!p.blink) p.blink = blink(t, name.length); return {...p, ...extra}; };

// blend two poses for a soft change between actions (u: 0 -> 1)
export function mix(a, b, u) {
  u = ease(u); const out = {...(u < 0.5 ? a : b)};
  for (const k in a) { const x = a[k], y = b[k]; if (typeof x === 'number' && typeof y === 'number' && !k.startsWith('bend') && !k.startsWith('k')) out[k] = lerp(x, y, u); else if (Array.isArray(x)) out[k] = [lerp(x[0], y[0], u), lerp(x[1], y[1], u)]; }
  return out;
}

/* ---------- things that need the body to bend, hold and touch (u = 0..1 through the move) ---------- */
// bend down and pick something up from the ground in front, then stand with it
ACTIONS.pickup = (t) => { const u = clamp(t / 1.6), down = ease(clamp(u / 0.45)) * (1 - ease(clamp((u - 0.55) / 0.45))), got = u > 0.5;
  return rest({yaw: 1, lean: 0.62 * down, crouch: 1.5 * down, dy: 250 * down, wR: [lerp(394, 640, down), lerp(-715, -330, down)], wL: [lerp(-430, 300, down), lerp(-722, -330, down)], gR: got ? 'grip' : 'open', gL: 'rest', face: got ? 'grin' : 'think', nod: 30 * down}); };
// hold something out to the person in front
ACTIONS.give = (t) => { const u = ease(t * 2.2); return rest({yaw: 1, lean: 0.12 * u, wR: [lerp(394, 700, u), lerp(-715, -1000, u)], gR: 'grip', face: 'grin'}); };
ACTIONS.hold = () => rest({wR: [470, -960], bendR: 1, gR: 'grip', face: 'smile'});
ACTIONS.holdboth = () => rest({wL: [-290, -880], wR: [290, -880], bendL: 1, bendR: -1, gL: 'grip', gR: 'grip', face: 'smile'});
ACTIONS.crouch = (t) => { const u = ease(t * 2.5); return rest({crouch: 1.6 * u, dy: 270 * u, lean: 0.05 * u, wL: [-330, lerp(-722, -420, u)], wR: [330, lerp(-712, -420, u)], face: 'smile'}); };
ACTIONS.bendover = (t) => { const u = ease(t * 2); return rest({yaw: 1, lean: 0.75 * u, dy: 60 * u, crouch: 0.4 * u, wR: [lerp(394, 620, u), lerp(-715, -420, u)], face: 'think'}); };
