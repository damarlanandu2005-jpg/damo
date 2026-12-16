// Stickman rig: the original stickman (assets3d/stick.js, drawStick) driven by the SAME 44 action names as the Mani rig (characters/mani/rig.js),
// so one scene or shot plan works for either channel. Interface mirrors the Mani rig: STICK_RIG.person(who), .pose(name, t), .paint(ctx, person, pose, t), .X (action names).
// Drawing units: the figure is 1 unit tall in stick.js space (feet y=0, y up); paint() scales it to about 1800 rig units so the library adapter can use the same card size as Mani.
import {drawStick, rest, FACE, CAST, TAU, clamp, lerp} from '../../assets3d/stick.js';
const S = 1800, INK = '#17101a', sin = (t, f, p = 0) => Math.sin(TAU * (t * f + p)), cos = (t, f, p = 0) => Math.cos(TAU * (t * f + p));
const P = (o = {}) => rest({face: FACE.calm, ...o});
const stride = (t, f, a, lift, o = {}) => ({fA: [0.11 + a * sin(t, f), 0.02 + lift * Math.max(0, cos(t, f))], fB: [-0.11 - a * sin(t, f), 0.02 + lift * Math.max(0, -cos(t, f))], kA: 1, kB: 1, ...o});
const talkFace = (t, k = 'talkA') => FACE[sin(t, 4) > 0 ? k : 'talkB'];
const seated = (o = {}) => P({hip: [0, 0.26], fA: [0.3, 0.02], fB: [0.3, 0.02], kA: -1, kB: -1, hA: [0.2, 0.34], hB: [-0.05, 0.34], ...o});
// every action returns a pose for time t (seconds); props: [{k: 'phone'|'book'|'cup'|'cash'|'box'|'bag'|'umbrella'|'ball'|'plate'|'chair', hand: 'A'|'B'|'AB'}]
const A = {
  idle: (t) => P({hip: [0, 0.46 + 0.004 * sin(t, 0.6)], face: FACE.calm}),
  walk: (t) => P({...stride(t, 1.6, 0.16, 0.07), hip: [0, 0.46 + 0.012 * Math.abs(sin(t, 1.6))], lean: 0.04, hA: [0.22 - 0.1 * sin(t, 1.6), 0.5], hB: [-0.22 + 0.1 * sin(t, 1.6), 0.5]}),
  run: (t) => P({...stride(t, 2.6, 0.24, 0.13), hip: [0, 0.46 + 0.03 * Math.abs(sin(t, 2.6))], lean: 0.2, hA: [0.2 - 0.2 * sin(t, 2.6), 0.62], hB: [-0.2 + 0.2 * sin(t, 2.6), 0.62], face: FACE.shout}),
  wave: (t) => P({hA: [0.38 + 0.05 * sin(t, 2), 1.02 + 0.05 * cos(t, 2)], face: FACE.laugh}),
  talk: (t) => P({face: talkFace(t), hA: [0.3 + 0.06 * sin(t, 1.3), 0.62 + 0.06 * cos(t, 1.7)], hB: [-0.28, 0.5], tilt: 0.04 * sin(t, 0.8)}),
  namaste: (t) => P({hA: [0.05, 0.78], hB: [-0.05, 0.78], lean: 0.08, face: FACE.calm, eA: -1, eB: 1}),
  point: (t) => P({hA: [0.56, 0.82 + 0.02 * sin(t, 1)], face: FACE.talkB, lean: 0.05}),
  cheer: (t) => P({hip: [0, 0.46 + 0.05 * Math.abs(sin(t, 2))], hA: [0.42, 1.34 + 0.05 * sin(t, 3)], hB: [-0.42, 1.34 - 0.05 * sin(t, 3)], face: FACE.shout, ...stride(t, 2, 0.04, 0.06)}),
  clap: (t) => P({hA: [0.04 + 0.12 * Math.abs(sin(t, 2.5)), 0.74], hB: [-0.04 - 0.12 * Math.abs(sin(t, 2.5)), 0.74], face: FACE.laugh}),
  jumpshock: (t) => { const u = clamp(t / 0.35); return P({hip: [0, 0.46 + 0.1 * Math.sin(Math.PI * u) * (t < 0.7 ? 1 : 0)], hA: [0.4, 1.0], hB: [-0.4, 1.0], fA: [0.2, 0.02 + 0.08 * Math.sin(Math.PI * u)], fB: [-0.2, 0.02 + 0.08 * Math.sin(Math.PI * u)], face: FACE.shock, lean: -0.05}); },
  scared: (t) => P({hip: [0.01 * sin(t, 9), 0.44], hA: [0.12, 0.98], hB: [-0.12, 0.98], face: FACE.scared, lean: -0.08, fA: [0.1, 0.02], fB: [-0.1, 0.02]}),
  angry: (t) => P({hA: [0.24, 0.66], hB: [-0.24, 0.66], face: FACE.angry, lean: 0.1, hip: [0.008 * sin(t, 7), 0.46]}),
  cry: (t) => P({hA: [0.08, 1.04], hB: [-0.08, 1.04], face: FACE.cry, tilt: 0.1 + 0.03 * sin(t, 3), hip: [0, 0.46 + 0.006 * sin(t, 3)]}),
  laugh: (t) => P({hA: [0.2, 0.56], hB: [-0.2, 0.56], face: FACE.laugh, hip: [0, 0.46 + 0.02 * Math.abs(sin(t, 3))], lean: -0.1 * Math.abs(sin(t, 1.5)), tilt: 0.06 * sin(t, 1.5)}),
  think: (t) => P({hA: [0.06, 0.95], hB: [-0.2, 0.62], face: FACE.flat, tilt: 0.1 + 0.02 * sin(t, 0.5), eA: -1}),
  shrug: (t) => P({hA: [0.5, 0.74], hB: [-0.5, 0.74], face: FACE.flat, tilt: 0.08, hip: [0, 0.46 + 0.01 * Math.sin(Math.PI * clamp(t / 0.5))]}),
  facepalm: (t) => P({hA: [0.04, 1.16], face: FACE.sad, tilt: 0.12, lean: 0.05, hB: [-0.24, 0.5]}),
  hips: (t) => P({hA: [0.24, 0.52], hB: [-0.24, 0.52], eA: 1, eB: -1, face: FACE.proud, tilt: 0.04 * sin(t, 0.5)}),
  folded: (t) => P({hA: [-0.06, 0.78], hB: [0.06, 0.74], face: FACE.smug, eA: 1, eB: -1}),
  beg: (t) => P({hA: [0.26, 0.74 + 0.02 * sin(t, 2)], hB: [-0.26, 0.74 + 0.02 * sin(t, 2)], face: FACE.sad, lean: 0.1, tilt: 0.1}),
  shy: (t) => P({hA: [0.06, 0.5], hB: [-0.06, 0.5], face: FACE.sneak, tilt: 0.12, lean: 0.06, fA: [0.06, 0.02], fB: [-0.06, 0.02 + 0.02 * Math.max(0, sin(t, 1))]}),
  dance: (t) => P({...stride(t, 1.8, 0.14, 0.09), hip: [0.05 * sin(t, 0.9), 0.46 + 0.03 * Math.abs(sin(t, 1.8))], hA: [0.36, 1.0 + 0.1 * sin(t, 1.8)], hB: [-0.36, 1.0 - 0.1 * sin(t, 1.8)], tilt: 0.1 * sin(t, 0.9), face: FACE.laugh}),
  thumbsup: (t) => P({hA: [0.42, 0.92 + 0.02 * sin(t, 2)], face: FACE.proud}),
  sit: (t) => seated({face: FACE.calm}),
  sleep: (t) => seated({face: FACE.sleep, tilt: 0.25 + 0.02 * sin(t, 0.3), lean: 0.12, hA: [0.1, 0.3], hB: [-0.1, 0.3]}),
  bow: (t) => P({lean: 0.75 * Math.sin(Math.PI * clamp(t / 1.5)), hA: [0.2, 0.4], hB: [-0.2, 0.4], face: FACE.calm}),
  drink: (t) => P({hA: [0.12, 0.96 - 0.04 * Math.sin(Math.PI * clamp(t / 1.2))], tilt: -0.06, face: FACE.eatA, props: [{k: 'cup', hand: 'A'}]}),
  phone: (t) => P({hA: [0.12, 1.0], face: FACE.talkB, tilt: 0.06, props: [{k: 'phone', hand: 'A'}]}),
  scroll: (t) => P({hA: [0.12, 0.74 + 0.03 * sin(t, 2)], hB: [-0.08, 0.7], face: FACE.flat, tilt: 0.1, props: [{k: 'phone', hand: 'A'}]}),
  read: (t) => P({hA: [0.12, 0.72], hB: [-0.12, 0.72], face: FACE.calm, tilt: 0.1, props: [{k: 'book', hand: 'AB'}]}),
  money: (t) => P({hA: [0.4, 0.78 + 0.02 * sin(t, 1.5)], face: FACE.smug, props: [{k: 'cash', hand: 'A'}]}),
  offer: (t) => P({hA: [0.45, 0.66], face: FACE.talkB, lean: 0.05}),
  aarti: (t) => P({hA: [0.28 + 0.1 * cos(t, 0.8), 0.8 + 0.1 * sin(t, 0.8)], hB: [-0.12, 0.62], face: FACE.calm, props: [{k: 'plate', hand: 'A'}]}),
  carry: (t) => P({...stride(t, 1.4, 0.1, 0.05), hA: [0.14, 0.62], hB: [-0.14, 0.62], lean: -0.06, props: [{k: 'box', hand: 'AB'}]}),
  umbrella: (t) => P({hA: [0.3, 0.62], face: FACE.calm, props: [{k: 'umbrella', hand: 'A'}]}),
  oldwalk: (t) => P({...stride(t, 0.9, 0.09, 0.04), hip: [0, 0.44], lean: 0.18, hA: [-0.1, 0.52], hB: [-0.2, 0.5], tilt: 0.06, face: FACE.calm}),
  throwball: (t) => { const u = (t % 2) / 2; return P({hA: [0.3 + 0.3 * Math.sin(Math.PI * clamp(u * 1.4)) - 0.35 * (u < 0.35), 0.9 + 0.2 * Math.sin(Math.PI * clamp(u * 1.4))], lean: 0.1 * Math.sin(Math.PI * clamp(u * 1.4)), face: FACE.shout, props: u < 0.45 ? [{k: 'ball', hand: 'A'}] : []}); },
  back: (t) => P({view: 'back', face: FACE.calm, ...stride(t, 1.6, 0.0, 0.0)}),
  pickup: (t) => { const u = Math.sin(Math.PI * clamp((t % 2.5) / 2.5)); return P({hip: [0.03 * u, 0.46 - 0.12 * u], lean: 0.4 * u, hA: [0.22, 0.46 - 0.34 * u], hB: [-0.2, 0.46], face: FACE.flat}); },
  give: (t) => P({hA: [0.46 + 0.06 * sin(t, 1.2), 0.7], face: FACE.talkB, lean: 0.06, props: [{k: 'box', hand: 'A'}]}),
  hold: (t) => P({hA: [0.2, 0.5], face: FACE.calm, props: [{k: 'bag', hand: 'A'}]}),
  holdboth: (t) => P({hA: [0.14, 0.66], hB: [-0.14, 0.66], face: FACE.calm, props: [{k: 'box', hand: 'AB'}]}),
  crouch: (t) => P({hip: [0, 0.26], fA: [0.16, 0.02], fB: [-0.16, 0.02], kA: 1, kB: -1, hA: [0.26, 0.4], hB: [-0.26, 0.4], face: FACE.sneak}),
  bendover: (t) => P({lean: 0.95, hip: [-0.05, 0.46], hA: [0.18, 0.3], hB: [-0.1, 0.3], face: FACE.flat}),
};
const drawProp = (c, pr, pose, hands) => { // simple props at the hand targets (units of stick space, y up)
  const h = (pr.hand === 'B' ? hands.B : pr.hand === 'AB' ? [(hands.A[0] + hands.B[0]) / 2, (hands.A[1] + hands.B[1]) / 2] : hands.A), [x, y] = h, fill = (col, f) => { c.beginPath(); f(); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 0.02; c.strokeStyle = INK; c.stroke(); };
  c.save(); switch (pr.k) {
    case 'phone': fill('#9cc4f0', () => c.roundRect(x - 0.05, y - 0.08, 0.1, 0.16, 0.015)); break;
    case 'book': fill('#f2d34e', () => c.rect(x - 0.15, y - 0.1, 0.3, 0.2)); break;
    case 'cup': fill('#f4efe6', () => c.rect(x - 0.045, y - 0.06, 0.09, 0.12)); break;
    case 'cash': fill('#5fae5b', () => c.rect(x - 0.06, y - 0.03, 0.12, 0.06)); break;
    case 'box': fill('#c89a5a', () => c.rect(x - 0.12, y - 0.09, 0.24, 0.18)); break;
    case 'bag': fill('#3a58b8', () => c.rect(x - 0.07, y - 0.2, 0.14, 0.17)); c.beginPath(); c.moveTo(x - 0.04, y - 0.03); c.lineTo(x, y + 0.01); c.lineTo(x + 0.04, y - 0.03); c.lineWidth = 0.02; c.strokeStyle = INK; c.stroke(); break;
    case 'ball': fill('#e8a22a', () => c.arc(x, y, 0.04, 0, TAU)); break;
    case 'plate': fill('#d9b44a', () => c.ellipse(x, y, 0.09, 0.03, 0, 0, TAU)); break;
    case 'umbrella': { const top = y + 0.62, cx = x - 0.3; c.beginPath(); c.moveTo(x, y - 0.05); c.lineTo(cx, top); c.lineWidth = 0.025; c.strokeStyle = INK; c.stroke(); fill('#2f7a4a', () => { c.moveTo(cx - 0.4, top); c.quadraticCurveTo(cx, top + 0.38, cx + 0.4, top); c.closePath(); }); break; }
    default: break;
  } c.restore();
};
const handsOf = (p) => ({A: p.hA, B: p.hB});
export const STICK_RIG = {
  X: Object.fromEntries(Object.keys(A).map((k) => [k, true])),
  person: (who = 'stickman', costume) => ({who, sp: who === 'stickman' ? {top: 'plain', c1: INK, c2: INK} : (CAST[who] ?? {})}),
  pose: (name, t = 0) => { if (!A[name]) throw new Error('stickman rig: no action ' + name); return {...A[name](t), name}; },
  paint(ctx, person, pose, t = 0) {   // origin at the feet, y down on the canvas: flip so stick space (y up) draws upright; the adapter has translated to the feet
    ctx.save(); ctx.scale(S, -S);
    if (pose.name === 'sit' || pose.name === 'sleep') { ctx.beginPath(); ctx.rect(0.06, 0.2, 0.34, 0.035); ctx.rect(0.34, 0.0, 0.03, 0.22); ctx.rect(-0.12, 0.0, 0.03, 0.26); ctx.rect(-0.12, 0.2, 0.18, 0.035); ctx.fillStyle = '#9a6b3a'; ctx.fill(); ctx.lineWidth = 0.012; ctx.strokeStyle = INK; ctx.stroke(); }
    drawStick(ctx, person.sp, pose); for (const pr of pose.props ?? []) drawProp(ctx, pr, pose, handsOf(pose)); ctx.restore();
  },
};
export const STICK_ACTIONS = Object.keys(A);
