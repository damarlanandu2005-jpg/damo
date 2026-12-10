// Every object in the station world gets an entry here with all three rounds. No object counts as minor.
import {bench, BENCH} from '../assets3d/bench.js';
import {person, sitDown} from '../assets3d/person.js';
const MAN = {hair: '#17101a', top: 'shirt', c1: '#3a6ab0', c2: '#ffffff', check: 'rgba(255,255,255,.3)'};
const WOMAN = {hat: 'bun', jasmine: true, hair: '#2a1c18', top: 'saree', c1: '#c8362c', c2: '#ffcb30', blouse: '#2f7a4a', bindi: true, wd: 0.92};
const orbit = (deg, dist, y, look = [0, 0.45, 0]) => { const a = deg * Math.PI / 180; return {cam: [look[0] + Math.sin(a) * dist, y, look[2] + Math.cos(a) * dist], look}; };
const seated = (sc, spec, x, down) => { const p = person(spec, sitDown(down)); p.position.set(x, 0, BENCH.FRONT - 0.17); sc.add(p); };
export const ASSETS = {
  bench: {
    build: (sc, set) => { sc.add(bench()); if (set === 'beside') { const s = person(MAN, sitDown(() => 0, {reach: 0})); s.position.set(-1.5, 0, -0.15); sc.add(s); } },
    rounds: {
      1: () => ({cols: 3, shots: [['front', 0, 1.0], ['three-quarter', 40, 1.2], ['side', 90, 0.8], ['back', 180, 1.0], ['back three-quarter', 145, 1.4], ['top', 20, 3.4]].map(([label, d, y]) => ({stage: 'alone', label, ...orbit(d, 4.2, y, [0, 0.38, 0]), fov: 24}))}),
      2: () => ({cols: 3, shots: [['near', 20, 4.6, 1.5], ['close on end frame', 60, 2.4, 0.9], ['far', -15, 11, 2.4], ['low eye', 0, 4.4, 0.55], ['from the right', 70, 4.8, 1.4], ['high', 30, 5, 3.6]].map(([label, d, r, y]) => ({stage: 'world', set: 'beside', label, ...orbit(d, r, y)}))}),
      3: () => ({cols: 4, cw: 480, shots: [0, 10, 20, 30, 40, 50, 60, 70].map((d) => ({stage: 'world', set: 'beside', label: 'camera moves ' + d + '°', ...orbit(d - 20, 4.4, 1.3)}))}),
    },
  },
  bench_person: {
    build: (sc, set) => { sc.add(bench()); const down = set === 'action' ? (t) => t : () => 1; seated(sc, MAN, -0.42, down); if (set === 'two') seated(sc, WOMAN, 0.42, () => 1); },
    rounds: {
      1: () => ({cols: 3, shots: [['front', 0], ['three-quarter', 45], ['side', 90], ['back', 180], ['other side', -90], ['other three-quarter', -45]].map(([label, d]) => ({stage: 'alone', label, ...orbit(d, 4.6, 1.2, [-0.25, 0.6, 0])}))}),
      2: () => ({cols: 3, shots: [['two people, near', 15, 4.4, 1.4], ['two people, side', 88, 3.6, 0.9], ['far', -20, 11, 2.4], ['low eye', 0, 4, 0.55], ['behind', 155, 4.4, 1.6], ['high', -35, 4.6, 3.2], ['seat contact, close', 55, 3.3, 0.9], ['feet on floor, close', 30, 3.2, 0.45], ['lap and hands, close', 5, 3.2, 1.0]].map(([label, d, r, y]) => ({stage: 'world', set: 'two', label, ...orbit(d, r, y)}))}),
      3: () => { const ts = [0, 0.18, 0.32, 0.46, 0.6, 0.74, 0.86, 1]; return {cols: 8, cw: 360, shots: [90, 45, 0, 180].flatMap((d) => ts.map((t) => ({stage: 'world', set: 'action', t, label: 'sit ' + t, ...orbit(d, 4.3, 1.1, [-0.35, 0.65, 0.1])})))}; },
    },
  },
};
