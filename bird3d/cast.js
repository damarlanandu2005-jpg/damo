// The people drawn as flat stickmen cards (drivers, crew, marshals, commentators), their costumes and poses.
import {FACE, face, drawStick, rest, line, shape, INK, TAU} from './stick.js';

export const CS = {
  REX: {hat: 'helmet', helm: '#f2c23c', trim: '#d8262c', hair: '#2a1c14', top: 'badge', c1: '#d8262c', c2: '#f2c23c'},
  PIP: {hat: 'helmet', helm: '#1f9a9a', trim: '#ffffff', hair: '#5a3a22', top: 'badge', c1: '#f0b429', c2: '#1f9a9a'},
  GP: {hat: 'cap', capC: '#1f9a9a', brimC: '#14213f', hair: '#e8e8ee', stache: '#e0e0e6', specs: true, top: 'coat', c1: '#1f9a9a', c2: '#f0b429'},
  C1: {hair: '#2a1c14', specs: true, top: 'coat', c1: '#243a66', c2: '#d8262c'}, C2: {hair: '#8a5a2a', stache: '#6a4020', top: 'coat', c1: '#7a3a4a', c2: '#f2c23c'},
  MA: {hat: 'cap', capC: '#f28a2a', brimC: '#a85a14', hair: '#2a1c14', top: 'overalls', c1: '#f28a2a', c2: '#f6f6f2'}, MB: {hat: 'cap', capC: '#f6f6f2', brimC: '#aaa', hair: '#3a2a1c', top: 'overalls', c1: '#f28a2a', c2: '#f6f6f2'},
  MD: {hat: 'cap', capC: '#d8262c', brimC: '#7a1418', hair: '#2a1c14', top: 'coat', c1: '#f6f6f2', c2: '#d8262c'},
  PH: {hair: '#241a1c', hat: 'cap', capC: '#2a2d36', brimC: '#111', top: 'tee', c1: '#3a3f4c', c2: '#fff'},
  MAN: {hair: '#2a1c14', top: 'tee', c1: '#3a7ac8', c2: '#fff'}, LM: {hat: 'helmet', helm: '#f2c23c', trim: '#c8ccd4', hair: '#2a1c14', top: 'coat', c1: '#c8ccd4', c2: '#8a909c'}, WO: {hair: '#241a1c', top: 'stripes', c1: '#d8622c', c2: '#f0f0e8'},
  KID: {hair: '#6a4020', hat: 'cap', capC: '#d8262c', brimC: '#7a1418', top: 'stripes', c1: '#d8262c', c2: '#f0f0e8'},
};
const HC = ['#f2c23c', '#fff', '#f28a2a', '#d8f06a', '#d8a22a', '#f2d4ff', '#fff', '#2a4a8a', '#2a2a32', '#fff', '#d8c83a', '#f23a3a', '#1a1a22', '#f2e0b0', '#d82a2a', '#1a3a2a', '#f2f2f8', '#e83a8a', '#f2e8d0'];
export function costume(id, spec) {
  const k = id.replace(/\d+$/, '');
  if (CS[k]) return CS[k];
  if (k === 'CR') return {hat: 'cap', capC: spec?.main ?? '#2f62c8', brimC: '#111', hair: '#2a1c14', top: 'uniform', c1: spec?.main ?? '#2f62c8', c2: spec?.accent ?? '#fff'};
  if (k === 'DR') return {hat: 'helmet', helm: spec?.helmet ?? '#fff', trim: spec?.main ?? '#2f62c8', hair: '#2a1c14', top: 'badge', c1: spec?.main ?? '#2f62c8', c2: spec?.accent ?? '#fff'};
  return CS.PH;
}
const flagC = (g, h, big = true) => { g.save(); g.translate(h[0], h[1]); line(g, INK, 0.045, () => { g.moveTo(-0.02, -0.3); g.lineTo(0.05, 0.78); }); g.save(); g.translate(0.05, 0.78); const w = 0.05 * Math.sin(g.__t ?? 0); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { shape(g, (i + j) % 2 ? '#fff' : '#17101a', () => { g.moveTo(i * 0.1 + 0.0, -j * 0.1 + w * (i / 4)); g.lineTo(i * 0.1 + 0.1, -j * 0.1 + w * ((i + 1) / 4)); g.lineTo(i * 0.1 + 0.1, -j * 0.1 - 0.1 + w * ((i + 1) / 4)); g.lineTo(i * 0.1, -j * 0.1 - 0.1 + w * (i / 4)); }, 0.006); } g.restore(); g.restore(); };
const flagY = (g, h, col) => { g.save(); g.translate(h[0], h[1]); line(g, INK, 0.045, () => { g.moveTo(-0.02, -0.3); g.lineTo(0.05, 0.78); }); shape(g, col, () => { g.moveTo(0.05, 0.78); g.quadraticCurveTo(0.3, 0.9, 0.55, 0.78); g.lineTo(0.5, 0.36); g.quadraticCurveTo(0.28, 0.48, 0.04, 0.36); }, 0.02); g.restore(); };
const board = (g, h, txt) => { g.save(); g.translate(h[0], h[1]); line(g, INK, 0.05, () => { g.moveTo(0, -0.4); g.lineTo(0, 0.3); }); shape(g, '#f6f6f2', () => g.roundRect(-0.6, 0.3, 1.2, 0.7, 0.05), 0.035); g.save(); g.translate(0, 0.65); g.scale(1, -1); g.fillStyle = '#d8262c'; g.font = 'bold 0.2px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ws = txt.split(' '); ws.forEach((w, i) => g.fillText(w, 0, (i - (ws.length - 1) / 2) * 0.26)); g.restore(); g.restore(); };
const extinguisher = (g, h) => { g.save(); g.translate(h[0], h[1]); shape(g, '#d8262c', () => g.roundRect(-0.07, -0.22, 0.14, 0.34, 0.04), 0.02); shape(g, '#222', () => g.roundRect(-0.04, 0.1, 0.08, 0.06, 0.02), 0.012); line(g, '#222', 0.03, () => { g.moveTo(0.03, 0.15); g.quadraticCurveTo(0.22, 0.2, 0.2, 0.02); }); g.restore(); };
const camera = (g, h) => { g.save(); g.translate(h[0], h[1]); shape(g, '#2a2d36', () => g.roundRect(-0.2, -0.1, 0.5, 0.26, 0.04), 0.025); shape(g, '#888', () => g.arc(0.36, 0.03, 0.09, 0, TAU), 0.02); g.restore(); };
const headset = (g, hands, head) => { g.save(); g.translate(head[0], head[1]); line(g, '#17101a', 0.05, () => { g.arc(0, 0.02, 0.33, 0.25, Math.PI - 0.25); }); for (const s of [-1, 1]) shape(g, '#2a2d36', () => g.roundRect(s * 0.32 - 0.06, -0.12, 0.12, 0.2, 0.04), 0.02); line(g, '#17101a', 0.03, () => { g.moveTo(0.33, -0.05); g.quadraticCurveTo(0.34, -0.2, 0.12, -0.24); }); shape(g, '#2a2d36', () => g.arc(0.1, -0.24, 0.04, 0, TAU), 0.01); g.restore(); };
const mic = (g, h) => { g.save(); g.translate(h[0], h[1]); shape(g, '#2a2d36', () => g.roundRect(-0.04, -0.1, 0.08, 0.26, 0.04), 0.02); shape(g, '#c9ced6', () => g.arc(0, 0.2, 0.065, 0, TAU), 0.02); g.restore(); };
export const POSE = {
  idle: (c) => rest({...c.v, hip: [0, 0.46 + Math.sin(c.t * 2 + c.i) * 0.008], lean: Math.sin(c.t * 1.3 + c.i) * 0.012, hA: [0.27, 0.42], hB: [-0.27, 0.42], face: c.f}),
  walk: (c) => { const s = Math.sin(c.ph), co = Math.cos(c.ph), side = Math.abs(c.v.yaw) > 0.45; return rest({...c.v, lean: side ? 0.05 * Math.sign(c.v.yaw) : s * 0.02, hip: [0, 0.43 + Math.abs(co) * 0.04], fA: side ? [s * 0.19, 0.02 + Math.max(0, co) * 0.09] : [0.11, 0.02 + Math.max(0, co) * 0.16], fB: side ? [-s * 0.19, 0.02 + Math.max(0, -co) * 0.09] : [-0.11, 0.02 + Math.max(0, -co) * 0.16], kA: side ? Math.sign(c.v.yaw) : 1, kB: side ? Math.sign(c.v.yaw) : -1, hA: [0.28, 0.45 + s * 0.08], hB: [-0.28, 0.45 - s * 0.08], face: c.f, over: c.o.ext ? (g, h) => extinguisher(g, h.A) : undefined}); },
  run: (c) => { const s = Math.sin(c.ph * 1.6), co = Math.cos(c.ph * 1.6), side = Math.abs(c.v.yaw) > 0.45; return rest({...c.v, lean: 0.16 * (side ? Math.sign(c.v.yaw) : 1), hip: [0, 0.4 + Math.abs(co) * 0.05], fA: side ? [s * 0.26, 0.02 + Math.max(0, co) * 0.16] : [0.12, 0.02 + Math.max(0, co) * 0.22], fB: side ? [-s * 0.26, 0.02 + Math.max(0, -co) * 0.16] : [-0.12, 0.02 + Math.max(0, -co) * 0.22], kA: side ? Math.sign(c.v.yaw) : 1, kB: side ? Math.sign(c.v.yaw) : -1, hA: [0.3, 0.5 + s * 0.1], hB: [-0.3, 0.5 - s * 0.1], face: c.f, over: c.o.ext ? (g, h) => extinguisher(g, h.A) : undefined}); },
  up: (c) => { const w = Math.sin(c.t * 9 + c.i); return rest({...c.v, hip: [0, 0.47 + Math.abs(w) * 0.02], hA: [0.42, 1.08 + w * 0.04], hB: [-0.42, 1.08 - w * 0.04], eA: -1, eB: 1, face: c.f}); },
  jump: (c) => { const w = Math.abs(Math.sin(c.t * 6 + c.i)); return rest({...c.v, hip: [0, 0.5 + w * 0.06], fA: [0.14, 0.04 + w * 0.2], fB: [-0.14, 0.04 + w * 0.22], hA: [0.46, 1.14], hB: [-0.46, 1.12], eA: -1, eB: 1, face: c.f}); },
  clap: (c) => { const k = Math.abs(Math.sin(c.t * 9 + c.i)); return rest({...c.v, hip: [0, 0.46], hA: [0.04 + k * 0.25, 0.72], hB: [-0.04 - k * 0.25, 0.7], face: c.f}); },
  thumbs: (c) => rest({...c.v, hip: [0, 0.46], hA: [0.34, 1.0], hB: [-0.27, 0.42], eA: -1, face: c.f}),
  wave: (c) => { const w = Math.sin(c.t * 10); return rest({...c.v, hip: [0, 0.46], hA: [0.46 + w * 0.08, 0.96], hB: [-0.27, 0.42], eA: -1, face: c.f}); },
  shock: (c) => rest({...c.v, hip: [0, 0.42], lean: -0.05, hA: [0.34, 0.8], hB: [-0.34, 0.78], eA: -1, eB: 1, face: c.f}),
  head: (c) => rest({...c.v, hip: [0, 0.44], lean: -0.04, hA: [0.2, 0.92], hB: [-0.2, 0.92], eA: 1, eB: -1, face: c.f}),
  shrug: (c) => { const k = Math.sin(c.t * 7) * 0.5 + 0.5; return rest({...c.v, hip: [0, 0.46], hA: [0.4, 0.5 + k * 0.1], hB: [-0.4, 0.5 + k * 0.1], eA: -1, eB: 1, tilt: 0.06, face: c.f}); },
  hold: (c) => rest({...c.v, hip: [0, 0.46], hA: [0.4, 0.62], hB: [0.12, 0.56], face: c.f}),
  cam: (c) => rest({...c.v, hip: [0, 0.46], hA: [0.36, 0.7], hB: [-0.05, 0.62], face: c.f, over: (g, h) => camera(g, h.B)}),
  flagC: (c) => { const w = Math.sin(c.t * 8); return rest({...c.v, hip: [0, 0.46], lean: w * 0.03, hA: [0.5 + w * 0.12, 1.0], hB: [-0.27, 0.46], eA: -1, face: c.f, over: (g, h) => { g.__t = c.t * 8; flagC(g, h.A); }}); },
  flagY: (c) => { const w = Math.sin(c.t * 7); return rest({...c.v, hip: [0, 0.46], lean: w * 0.03, hA: [0.48 + w * 0.12, 1.0], hB: [-0.27, 0.46], eA: -1, face: c.f, over: (g, h) => flagY(g, h.A, '#f6d22a')}); },
  board: (c) => rest({...c.v, hip: [0, 0.46], hA: [0.42, 0.9], hB: [0.16, 0.7], eA: -1, face: c.f, over: (g, h) => board(g, h.A, c.o.sign ?? 'LAST LAP')}),
  comm: (c) => { const w = Math.sin(c.t * 11 + c.i * 2); return rest({...c.v, hip: [0, 0.46 + Math.abs(w) * 0.01], lean: w * 0.03, hA: [0.32, 0.86 + w * 0.05], hB: [-0.12, 0.62], eA: -1, face: c.f, over: (g, h, hd) => { mic(g, h.A); headset(g, h, hd); }}); },
  sit: (c) => rest({...c.v, hip: [0, 0.3], fA: [0.18, 0.05], fB: [-0.18, 0.05], hA: [0.3, 0.55], hB: [-0.3, 0.55], face: c.f, over: c.o.headset ? (g, h, hd) => headset(g, h, hd) : undefined}),
  drive: (c) => rest({...c.v, hip: [0, 0.2], fA: [0.14, 0.02], fB: [-0.14, 0.02], lean: 0.04, hA: [0.2, 0.55 + Math.sin(c.t * 13) * 0.015], hB: [-0.2, 0.55 - Math.sin(c.t * 13) * 0.015], face: c.f}),
};
