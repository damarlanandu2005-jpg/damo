// Our own cast, and simple pose helpers for standing, walking, sitting and doing things.
import {rest, face} from './stick.js';
import * as MO from './motion.js';
import {person} from './person.js';
const H = '#2a1c18';
const saree = (c1, c2, blouse, o = {}) => ({hat: 'bun', jasmine: true, hair: H, top: 'saree', c1, c2, blouse, bindi: true, wd: 0.92, ...o});
const shirt = (c1, o = {}) => ({hair: '#17101a', top: 'shirt', c1, c2: '#ffffff', ...o});
export const CAST = [
  shirt('#3a6ab0', {check: 'rgba(255,255,255,.3)'}), saree('#c8362c', '#ffcb30', '#2f7a4a'), shirt('#3a8a6a', {stache: H}), saree('#2e8a58', '#ffcb30', '#c8362c'),
  {hair: '#8d8794', top: 'silk', c1: '#7a1f3a', c2: '#e8b83a', shawl: '#f1e3c4', stache: '#6a6670', tilak: true, belly: 1.4, wd: 1.05},
  {hair: H, top: 'kurta', c1: '#e8a85a', c2: '#7a3a1a', stache: H}, saree('#3a58b8', '#f0d8a0', '#e8a22a'), shirt('#d8d4c0', {specs: true, hair: '#d8d4dc'}),
  {hat: 'bun', hair: H, top: 'dress', c1: '#d8508a', c2: '#fff0d8', bindi: true}, shirt('#e8c030', {top: 'overalls', c2: '#3a6ab0', hs: 1.25, wd: 0.86}),
  shirt('#b83a6a'), saree('#7a3ab0', '#ffd870', '#2a8a9a'), {hair: H, top: 'kurta', c1: '#e9d8a0', c2: '#a8352c', tilak: true}, shirt('#4a4a58', {check: 'rgba(255,255,255,.2)', specs: true}),
];
export const COOLIE = {hair: H, top: 'shirt', c1: '#c0282c', c2: '#e8e0d0', hat: 'cap', capC: '#c0282c', brimC: '#8a1c1c', stache: H, badge: true};
export const TC = {hair: H, top: 'coat', c1: '#1c2440', c2: '#a8282c', stache: H, specs: true};
export const VENDOR = {hair: H, top: 'apron', c1: '#e8e0d0', c2: '#3a7a5a', stache: H};
export const SWEEPER = {hat: 'bun', hair: H, top: 'saree', c1: '#2a7a8a', c2: '#e88a2a', blouse: '#2a7a8a', bindi: true};
const sin = Math.sin;
export const stand = (o = {}) => (view, t) => ({pose: MO.idle(view, t + (o.ph ?? 0), MO.BODY.man, {over: o.over})});
export const seat = (hipY = 0.34, mood = 'calm', ph = 0) => (view, t) => { const b = sin(t * 2.2 + ph) * 0.006;
  if (view === 'side') return {pose: rest({view, hip: [0, hipY + b], fA: [0.3, 0.02], fB: [0.24, 0.02], kA: 1, kB: 1, eA: 1, eB: 1, al: 0.8, hA: [0.2, hipY + 0.04], hB: [0.18, hipY + 0.06], face: face(mood)})};
  const v = view === 'three' ? 'front' : view; return {pose: rest({view: v, yaw: view === 'three' ? 0.75 : 0, hip: [0, hipY + b], fA: [0.2, 0.02], fB: [-0.2, 0.02], kA: 1, kB: -1, al: 0.76, hA: [0.11, hipY + 0.02], hB: [-0.11, hipY + 0.02], face: face(mood)})}; };
export const act = (name, speed = 1, ph = 0) => (view, t) => ({pose: MO[name](view, name === 'walk' || name === 'eat' || name === 'drink' || name === 'carry' || name === 'run' ? ((t * speed + ph) % 1 + 1) % 1 : t * speed + ph, MO.BODY.man)});
export {person};
