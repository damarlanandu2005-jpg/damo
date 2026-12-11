// The Nandu cast in place of the stickman. Every 3D story already poses its people as a "stickman"
// (metres, y up, feet on the ground, hands hA/hB, feet fA/fB, a FACE, under/over callbacks).
// drawNandu takes that same pose and draws one of the five Nandu people doing it, in the story's clothes,
// so the stories, the cameras, the props, the shadows and the lighting stay as they are.
import {rest, reach, LEN} from './rig.js';
import {drawMani} from './draw.js';
import {PEOPLE, wear} from './cast.js';

export const SCALE = 0.00063;                     // metres per unit of the sheet art (an adult is about 1.45 m)
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rgb = (h) => /^#[0-9a-f]{6}$/i.test(h ?? '') ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : null;
const grey = (h) => { const v = rgb(h); return !!v && Math.max(...v) - Math.min(...v) < 30 && v[0] > 90; };
const dim = (h, k) => { const v = rgb(h); return v ? `#${v.map((x) => Math.round(x * k).toString(16).padStart(2, '0')).join('')}` : h; };

// which of the five faces plays this part (a story can force it with sp.who)
export function whoFor(sp, name = '') {
  if (PEOPLE[sp.who]) return sp.who;
  const female = sp.top === 'saree' || sp.hat === 'bun' || sp.hat === 'bonnet' || sp.bindi || /woman|girl|mother|aunty|nani/i.test(name);
  if (female) return grey(sp.hair) || /nani/i.test(name) ? 'amma' : 'pushpa';
  if (/^(boy|kid)$/i.test(name)) return 'mani';
  if (sp.stache || grey(sp.hair)) return 'nanna';
  if (/hero|suresh|crick/i.test(name)) return 'mani';
  return (rgb(sp.c1)?.[0] ?? 0) % 2 ? 'mani' : 'vijay';
}
// the story's costume (top + two colours) turned into a Nandu outfit
export function outfitFor(sp, who) {
  const c1 = sp.c1 ?? '#8a9ab0', c2 = sp.c2 ?? '#f4efe6', t = sp.top;
  const female = who === 'pushpa' || who === 'amma';
  const extra = {hat: sp.hat && !['bun', 'none'].includes(sp.hat) ? 'story' : undefined, scarf: sp.shawl, chain: sp.chain};
  if (female) {
    const saree = c1, blouse = sp.blouse ?? c2;
    return {top: 'saree', bottom: 'saree', c1: blouse, c2: saree, sleeve: blouse, cuff: '#fff0d6', zari: t === 'saree' ? c2 : '#e9ac58', ...extra};
  }
  const top = {coat: 'blazer', robe: 'kurta', shirt: 'shirt', kurta: 'kurta', silk: 'kurta', uniform: 'uniform', badge: 'uniform', apron: 'apron', waistcoat: 'vest', armor: 'vest', overalls: 'shirt', stripes: 'tee', dress: 'tee'}[t] ?? 'shirt';
  const base = {top, c1, c2, cuff: c1, collar: c1, leg: dim(c2, 0.55), ...extra};
  if (t === 'coat') return {...base, c2: '#f4efe6', pin: true, leg: dim(c1, 0.6)};
  if (t === 'waistcoat') return {...base, sleeve: c1};
  if (t === 'overalls') return {...base, leg: c2, belt: dim(c2, 0.8), pocket: true};
  if (t === 'stripes') return {...base, pattern: 'stripes'};
  if (sp.check) return {...base, pattern: 'check', pocket: true};
  return base;
}
export function faceFor(f = {}) {
  const eyes = {line: 'shut', sleep: 'shut'}[f.eye] ?? f.eye ?? 'open';
  return {eyes, brow: f.brow ?? 0, up: (f.up ?? 0) * 50, mouth: f.mouth ?? 'smile', tears: f.tears ?? 0, sweat: f.sweat ?? 0, px: f.px ?? 0, py: -(f.py ?? 0)};
}
// stickman pose -> rig pose. H = this person's height factor. Hands and feet land on the same spots in the world.
export function poseFor(p, H = 1) {
  const u = 1 / (SCALE * H);
  const back = !!p.back || p.view === 'back';
  let yaw = clamp(p.yaw ?? 0, -1, 1);
  if (p.view === 'side') yaw = 1; else if (p.turn > 0) yaw = Math.max(Math.abs(yaw), p.turn) * (Math.sign(yaw) || 1);
  const side = Math.abs(yaw) > 0.85 && !back, dir = Math.sign(yaw) || 1;
  const hip = p.hip ?? [0, 0.46], dy = (0.46 - hip[1]) * u * 0.9;
  // stickman hand A is on +x (near side in profile); say which rig hand plays it
  const A = side && dir > 0 ? 'L' : 'R', B = A === 'R' ? 'L' : 'R';
  let r = rest({dx: hip[0] * u, dy, crouch: clamp(dy / 320, 0, 1), lean: p.lean ?? 0, tilt: p.tilt ?? 0, yaw, back, face: faceFor(p.face), talk: p.face?.talk ?? 0});
  const narrow = side ? 0.18 : 1 - 0.22 * Math.abs(yaw);
  for (const [S, f] of [[A, p.fA ?? [0.11, 0.02]], [B, p.fB ?? [-0.11, 0.02]]]) r['f' + S] = [(f[0] - hip[0] * 0.2) * u / narrow, -78 - (f[1] - 0.02) * u];
  for (const [S, h, e, d] of [[A, p.hA ?? [0.27, 0.46], p.eA, 1], [B, p.hB ?? [-0.27, 0.46], p.eB, -1]]) {
    const moved = Math.hypot(h[0] - d * 0.27, h[1] - 0.46) > 0.12 || !!p.under;
    r['bend' + S] = -(e ?? d);
    if (moved) r = reach(r, S, [h[0] * u, -h[1] * u], p.under ? 'grip' : h[1] > 0.8 ? 'open' : 'rest');
    else r['w' + S] = [r['w' + S][0] + (h[0] - d * 0.27) * u, r['w' + S][1] - (h[1] - 0.46) * u];   // hanging at the side
  }
  return {pose: r, A, B};
}
function mask(c, col, yaw) {
  const fx = yaw * 0.11;
  c.beginPath(); c.moveTo(-0.29, -0.03); c.quadraticCurveTo(fx, -0.075, 0.29, -0.03); c.quadraticCurveTo(0.22, -0.2, fx, -0.3); c.quadraticCurveTo(-0.22, -0.2, -0.29, -0.03); c.closePath();
  c.fillStyle = col; c.fill(); c.strokeStyle = '#17101a'; c.lineWidth = 0.024; c.stroke();
}

// hats = the story's own hat drawing (head units, y up), cast = its CAST table (only to read the part's name)
export function drawNandu(c, sp, p, {hats, cast, t = 0} = {}) {
  const name = (cast && Object.keys(cast).find((k) => cast[k] === sp)) ?? '';
  const who = whoFor(sp, name), o = outfitFor(sp, who);
  const H = (/^(boy|girl|kid)$/i.test(name) || sp.kid ? 0.78 : 1) * (who === 'pushpa' || who === 'amma' ? 0.97 : 1);
  const person = {...wear(who), outfit: o, height: H, fat: sp.belly ? 1.18 : sp.w ?? 1, glass: sp.glass || sp.specs ? 'round' : who === 'amma' ? 'round' : null, mark: sp.bindi ? 'bottu' : sp.tilak ? 'vibhuti' : PEOPLE[who].mark, chain: sp.chain};
  if (grey(sp.hair)) person.hairC = sp.hair;
  if (who === 'nanna') person.stache = sp.stache ? 'full' : null;
  const {pose, A, B} = poseFor(p, H);
  const k = SCALE * H, m = (v) => [v[0] * k, -v[1] * k];
  const hands = (J) => { const sw = J.pose.wL[0] !== pose.wL[0] || J.pose.wR[0] !== pose.wR[0]; return {A: m(J['hand' + (sw ? B : A)]), B: m(J['hand' + (sw ? A : B)])}; };
  const wrap = (fn) => fn && ((g, J) => { g.save(); g.scale(1 / k, -1 / k); fn(g, hands(J), m(J.head)); g.restore(); });
  pose.under = wrap(p.under); pose.over = wrap(p.over);
  if (o.hat || sp.mask) pose.onHead = (g) => {
    g.save(); g.scale(1260, -1420); g.lineJoin = g.lineCap = 'round';
    if (sp.mask && !pose.back) mask(g, sp.mask, pose.yaw);
    if (o.hat && hats) { g.translate(0, 0.055); hats(g, sp, pose.yaw, pose.back); }
    g.restore();
  };
  c.save(); c.scale(SCALE, -SCALE);
  const J = drawMani(c, person, pose, t, {ground: false});
  c.restore();
  return {hands: hands(J), head: m(J.head)};
}
