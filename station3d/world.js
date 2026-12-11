// The whole station, assembled from the checked pieces. Metres; platform and street are y = 0, track bed is y = -0.7.
// z > 0 forecourt and road, z 0..-10 the station building, then platform 1, tracks A and B, island platform 2, track C, the city.
import {THREE, mat, add, box, cyl, group, canvasTex, rr} from '../assets3d/kit.js';
import {building} from '../assets3d/building.js';
import * as H from '../assets3d/heritage.js';
import {panel} from '../assets3d/signs.js';
import {bench} from '../assets3d/bench.js';
import * as T from '../assets3d/trackside.js';
import * as TR from '../assets3d/train.js';
import * as P from '../assets3d/props.js';
import * as HL from '../assets3d/hall.js';
import * as ST from '../assets3d/street.js';
import * as BK from '../assets3d/backdrop.js';
import * as PP from '../assets3d/people.js';
import * as AN from '../assets3d/animals.js';
import {person, sitDown} from '../assets3d/person.js';
import {CAST, seat} from '../assets3d/cast.js';
import * as GD from '../assets3d/goods.js';
import * as MT from '../assets3d/metro.js';
import * as BS from '../assets3d/bus.js';
import {addLife} from './life.js';
import {T0} from './path.js';

export const Z = {A: -19.55, B: -23.0, C: -33.5, D: -37.2, E: -47.7, F: -51.6, P1: -14.0, P2: -28.25, P3: -42.45};
export const MX = 54;   // the metro line runs along z at this x
const {PI} = Math, N = 0, S = PI, E = PI / 2, W = -PI / 2;   // facing: +z, -z, +x, -x

export function buildWorld() {
  const scene = new THREE.Scene();
  const put = (o, x, z, ry = 0, y = 0, p = scene) => { o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; };
  // people carry their own facing: never rotate the group itself
  const folk = (spec, action, x, z, facing = 0, y = 0, o = {}) => { const p = PP.who(spec, action, {facing, ...o}); p.position.set(x, y, z); scene.add(p); return p; };
  const walk = (spec, pts, o) => { const w = PP.walker(spec, pts, o); scene.add(w); return w; };
  const C = (i) => CAST[i % CAST.length];

  /* ---------- sky, light ---------- */
  scene.background = new THREE.Color('#b8dcf4'); scene.fog = new THREE.Fog('#d8e6f0', 110, 420);
  scene.add(BK.sky(240));
  scene.add(new THREE.HemisphereLight('#dcebfc', '#9a8466', 1.5));
  const sun = new THREE.DirectionalLight('#ffe6bc', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {left: -30, right: 30, top: 30, bottom: -30, near: 5, far: 160}); scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#dfe8ff', 0.55); fill.position.set(-30, 18, -40); scene.add(fill);
  for (const x of [-11, 0, 11]) { const l = new THREE.PointLight('#ffd9a0', 22, 16, 1.6); l.position.set(x, 5.6, -5); scene.add(l); }

  /* ---------- ground ---------- */
  const paving = (c1, c2, joint, rx, ry) => canvasTex(256, 256, (c) => { c.fillStyle = joint; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? c1 : c2; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); for (let k = 0; k < 20; k++) { c.fillStyle = 'rgba(80,60,40,.14)'; c.fillRect(i * 64 + rr(k, i * 7 + j) * 60, j * 64 + rr(k + 9, j * 5 + i) * 60, 2, 2); } } }, [rx, ry]);
  const slab = (x0, x1, z0, z1, y, m) => { const o = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.ceil((x1 - x0) / 4), Math.ceil((z1 - z0) / 4)), m, (x0 + x1) / 2, y, (z0 + z1) / 2, scene, false); o.rotation.x = -PI / 2; return o; };
  const std = (map, r = 0.92) => new THREE.MeshStandardMaterial({map, roughness: r});
  slab(-80, 80, -10.2, 16.3, 0.002, std(paving('#c9b8a0', '#c2b096', '#a8967e', 60, 10)));           // forecourt
  slab(-200, 200, 21.7, 200, 0.001, std(paving('#b6a890', '#aea088', '#9c8e78', 100, 45)));           // beyond the road
  slab(-200, -80, -10.2, 16.3, 0.001, mat('#b0a288', 1)); slab(80, 200, -10.2, 16.3, 0.001, mat('#b0a288', 1));
  slab(-200, -60, 16.3, 21.7, 0.002, mat('#50505a', 0.95)); slab(132, 200, 16.3, 21.7, 0.002, mat('#50505a', 0.95));
  slab(-200, 200, -55.1, -17.7, T.BED, mat('#7c6a56', 1));                                              // trench floor
  slab(-200, 200, -200, -55.1, 0.0, std(paving('#a89a80', '#a29478', '#948670', 100, 40)));           // city ground
  box(400, 0.72, 0.3, mat('#8a7c68', 1), 0, T.BED / 2, -55, scene, 0.02);                              // retaining edge
  for (const s of [-1, 1]) { box(155, 0.72, 0.3, mat('#8a7c68', 1), s * 122.5, T.BED / 2, -17.75, scene, 0.02); slab(s < 0 ? -200 : 45, s < 0 ? -45 : 200, -17.7, -10.2, 0.0, mat('#a89a80', 1)); }

  /* ---------- the building and the booking hall ---------- */
  put(building(), 0, 0);
  put(HL.hallFloor(36.4, 9.6), 0, -5);
  { const top = 7.7, ceil = mat('#efe4c8', 0.9, 0, {emissive: '#6a5c40', emissiveIntensity: 0.35}), beam = mat('#8a4a34', 0.8), tile = mat('#2f6e58', 0.5), cap = mat('#b0503c', 0.7);
    const c = add(new THREE.PlaneGeometry(36.6, 9.6), ceil, 0, top, -5, scene, false); c.rotation.x = PI / 2;
    for (let x = -16; x <= 16; x += 4) box(0.3, 0.26, 9.6, beam, x, top - 0.12, -5, scene, 0.02); for (const z of [-2.6, -5, -7.4]) box(36.6, 0.14, 0.18, beam, 0, top - 0.06, z, scene, 0.02);
    const band = (w, x, z) => { box(w, 0.9, 0.05, tile, x, 0.47, z, scene, 0.004); box(w, 0.09, 0.09, cap, x, 0.96, z, scene, 0.01); box(w, 0.1, 0.09, cap, x, 4.0, z, scene, 0.01); };
    for (const s of [-1, 1]) { band(15.2, s * 10.6, -0.46); band(15.2, s * 10.6, -9.54); box(0.05, 0.9, 9, tile, s * 18.05, 0.47, -5, scene, 0.004); box(0.09, 0.09, 9, cap, s * 18.05, 0.96, -5, scene, 0.01); box(0.09, 0.1, 9, cap, s * 18.05, 4.0, -5, scene, 0.01); }
    const sign = (w, h, lines, o, x, y, z, ry = 0) => { const p = panel(w, h, lines, o, scene, x, y, z); p.rotation.y = ry; return p; };
    const blue = {bg: '#1f4f9c', fg: '#ffffff', edge: '#ffffff'}, yel = {bg: '#f6cf3a'};
    sign(4.2, 0.55, ['ప్లాట్‌ఫారాలకు · TO PLATFORMS ↑'], blue, 0, 6.75, -8.9);
    sign(3.4, 0.5, ['బయటకు · EXIT ↑'], yel, 0, 6.75, -1.2, PI);
    sign(3.0, 0.5, ['టికెట్లు · TICKETS'], blue, -13.2, 4.6, -9.5); sign(3.2, 0.5, ['విశ్రాంతి · WAITING HALL'], blue, 11.8, 4.6, -9.5);
    for (const x of [-9, 9]) { const k = H.clock(0.55); put(k, x, -9.45, 0, 4.7); }
    for (const [x, kind] of [[-6.5, 0], [6.8, 1]]) { const m = HL.posterStand(kind); m.scale.setScalar(1.5); put(m, x, -0.75, PI, 1.7 - 1.5 * 1.5 + 0.0); m.position.y = 1.0; m.traverse((o) => { if (o.isMesh && o.position.y < 0.9) o.visible = false; else if (o.isMesh) o.userData.mounted = true; }); }
  }
  for (const x of [-8, 8]) for (const z of [-2.8, -7.2]) put(HL.pillar(7.76), x, z);
  for (const x of [-12.5, -4.5, 4.5, 12.5]) put(HL.ceilingFan(7.76), x, -5);
  put(HL.chandelier(7.76), 0, -5);
  put(HL.securityFrame(), 0, -1.9); put(HL.bagScanner(), -3.1, -1.9);
  for (const x of [-15, -11.3]) { put(HL.ticketCounter(), x, -8.75); put(HL.queueRails(2.6, 2), x, -6.5, E); }
  put(HL.ticketMachine(), -6.6, -9.4); put(HL.ticketMachine(), -5.4, -9.4);
  put(HL.departureBoard(), 5.2, -8.4);
  put(HL.enquiryKiosk(), 4.8, -3.8);
  for (const z of [-3.2, -5.6]) for (const x of [10.2, 13.4]) put(HL.waitingChairs(4), x, z);
  put(HL.cloakRoom(), 15.8, -8.7);
  put(HL.posterStand(0), -6.2, -0.9, S); put(HL.posterStand(1), 8.6, -0.9, S); put(HL.posterStand(2), 11.6, -9.2);
  for (const x of [-2.9, 2.9]) for (const z of [-0.9, -9.1]) put(HL.pottedPalm(), x, z);
  put(P.bins(), -17, -1.2, E); put(P.fireBuckets(), 17.5, -5, W); put(P.cooler(), -17.4, -5, E); put(P.weighingMachine(), 3.4, -9.3);
  // hall people
  folk(PP.VENDOR, PP.DO.talk(0), -15.75, -9.15, N, 0, {push: false}); folk(C(10), PP.DO.talk(1.2), -12.05, -9.15, N, 0, {push: false});
  [[-15.75, -7.7, 0], [-15.75, -6.7, 1], [-15.75, -5.6, 3], [-14.25, -7.7, 5], [-12.05, -7.7, 6], [-12.05, -6.6, 12], [-10.55, -7.7, 11], [-10.55, -6.4, 2]].forEach(([x, z, i]) => folk(C(i), i % 3 ? PP.DO.phone : PP.DO.tea, x, z, S));
  folk(PP.POLICE, 'police', 1.9, -1.9, N + 0.2);
  folk(PP.TC, 'checkTicket', -1.9, -8.9, 0.6); folk(C(3), 'read', 6.1, -6.6, S); folk(C(7), PP.DO.talk(0), 4.3, -6.7, S); folk(C(11), PP.DO.talk(2.4), 3.4, -6.6, S + 0.3);
  folk(C(0), PP.DO.talk(0.5), 4.8, -2.4, S); folk(C(4), 'read', -6.5, -4.3, 0.9);
  for (const [z, row] of [[-3.2, 0], [-5.6, 1]]) for (let i = 0; i < 8; i++) { if ((i * 3 + row) % 4 === 1) continue; const x = (i < 4 ? 10.2 : 13.4) - 0.93 + (i % 4) * 0.62; folk(C(i * 3 + row * 5), seat(0.34, i % 3 ? 'calm' : 'laugh', i + row), x, z + 0.06, N, 0, {push: true}); }
  walk(C(5), [[1.1, 3.5], [1.2, -3], [2, -8], [1.2, -12.2], [-1.2, -12.2], [-1.4, -7], [-1.1, 3.5]], {speed: 0.85, style: 'case'});
  walk(C(1), [[-1.0, -3.4], [-9.6, -3.9], [-9.6, -5.4], [-1.3, -5.2]], {speed: 0.7, style: 'bag', offset: 4});
  walk(C(9), [[1.6, -4.8], [7, -5.2], [7, -1.7], [1.8, -2.6]], {speed: 0.95, style: 'balloon', offset: 2});

  /* ---------- platform 1 ---------- */
  put(T.platform(90, 7.6), 0, Z.P1);
  for (const x of [-12, -4, 4, 12, 20]) put(T.canopy(8, {sign: x === -4 || x === 12 ? ['ప్లాట్‌ఫారం 1', 'PLATFORM 1'] : null, fan: true}), x, -14.4);
  put(P.stationBoard(), -34, -13.4, S); put(P.stationBoard(), 42, -13.4, S);
  put(P.teaStall(), -8, -11.7, S); put(P.tiffinStall(), 8, -11.7, S); put(P.bookStall(), 15.5, -11.7, S);
  put(P.waterTaps(), -14.6, -11.1, S); put(P.cooler(), -4.4, -11.2, S); put(P.weighingMachine(), 4.4, -11.3, S);
  put(P.bins(), -11.4, -11.3, S); put(P.fireBuckets(), -17.4, -11.0, S); put(P.bins(), 19.4, -11.2, S);
  put(P.luggageTrolley(), 23.5, -12.4, 0.3); put(P.parcels(), 27, -11.6, -0.2); put(P.parcels(), -21, -16.2, 0.9);
  put(PP.trunk(), -3.0, -14.1, 0.4); put(P.sack(1, '#b89a6a'), 22.0, -11.4); put(P.sack(0.8, '#a08050'), 22.55, -11.5);
  // benches along the column line, facing the track
  const benchAt = (x, z, ry) => put(bench(), x, z, ry);
  for (const x of [-12, -4, 4, 12, 20]) benchAt(x, -14.35, S);
  const sitter = (spec, x, z, ry, mood = 'calm', ph = 0) => folk(spec, seat(0.34, mood, ph), x, z - Math.cos(ry) * -0.04, ry, 0);
  sitter(C(4), -12.5, -14.4, S, 'calm'); sitter(C(6), -11.5, -14.4, S, 'laugh', 2); sitter(C(7), -4.4, -14.4, S, 'calm', 1); sitter(C(3), 3.5, -14.4, S, 'laugh'); sitter(C(8), 4.4, -14.4, S, 'laugh', 3); sitter(C(13), 12.4, -14.4, S, 'calm', 2); sitter(C(11), 19.6, -14.4, S); sitter(C(2), 20.5, -14.4, S, 'laugh', 4);
  // stall keepers behind their counters, and customers
  folk(PP.VENDOR, 'chai', -8, -11.35, S, 0, {push: false}); folk(C(5), PP.DO.talk(1), 8, -11.35, S, 0, {push: false}); folk(C(7), 'read', 15.5, -11.35, S, 0, {push: false});
  folk(C(0), 'tea', -8.8, -13.05, 0.35); folk(C(12), 'tea', -7.2, -13.0, -0.4); folk(C(2), 'eat', 7.3, -13.0, 0.3); folk(C(10), 'eat', 8.8, -13.1, -0.3); folk(C(13), 'read', 15.0, -13.0, 0.1);
  folk(PP.COOLIE, 'coolieStand', 22.2, -13.4, W + 0.5);
  folk(PP.SWEEPER, 'sweep', -18.5, -13.2, 0.7);
  folk(PP.MASTER, 'guardFlag', -7.2, -16.9, S - 0.5);
  folk(PP.POLICE, 'police', 10, -12.9, W);
  folk(PP.TC, 'checkTicket', 0.9, -11.6, N - 0.4);
  put(PP.family(), 0.2, -16.5, 0);   // a family waiting with their trunk
  folk(C(1), 'bye', -15.5, -16.9, S); folk(PP.GIRL, 'bye', -14.8, -16.8, S); folk(C(6), 'phone', 16.8, -16.6, S + 0.6);
  folk(C(8), 'phone', -22.5, -15.4, 0.4); folk(PP.BOY, 'balloon', 25, -15.8, S);
  put(PP.sleeper(), -26, -11.6, 0);
  walk(PP.COOLIE, [[26, -15.2], [-17, -15.2], [-17, -12.9], [-10.8, -13.2], [-10.8, -15.2], [26, -15.2]].slice(0, 5), {speed: 0.9, style: 'coolie'});
  walk(C(0), [[-20, -15.1], [24, -15.2], [24, -14.9], [-20, -14.8]], {speed: 1.0, style: 'case', offset: 12});
  walk(C(11), [[-3, -12.7], [3, -12.8], [3, -13.2], [-3, -13.1]], {speed: 0.55, style: 'bag'});
  walk(C(2), [[2, -15.2], [29, -15.15], [29, -12.9], [18, -13.1], [2, -15.5]].slice(0, 4), {speed: 0.8, style: 'cases', offset: 20});
  walk(PP.BOY, [[10, -14.9], [18, -15.0], [18, -15.4], [10, -15.4]], {speed: 1.3, style: 'candy'});
  walk(C(12), [[-9.5, -15.3], [-30, -15.2], [-30, -14.9], [-9.5, -15.0]], {speed: 0.75, style: 'plain', offset: 9});
  put(AN.dog(), -24, -15.2, 0.5); put(AN.cat(), 26.7, -11.7, -1.8, 1.0); put(AN.pigeons(11, 1.5), -18.5, -16.7); put(AN.pigeons(8, 1.1), 14, -16.9); put(AN.crow(), -33, -16.2, 1.0); put(AN.crow(), 30, -17.2, -2);

  /* ---------- tracks, wires, signals ---------- */
  const rails = (x0, x1, z) => { for (let x = x0; x < x1 - 0.1; x += 40) put(T.track(Math.min(40, x1 - x), Math.abs(x + 20) < 45 ? 70 : 34), x + Math.min(40, x1 - x) / 2, z, 0, T.BED); };
  rails(-120, 120, Z.A); rails(-120, 120, Z.B); rails(-34, 120, Z.C);
  put(T.bufferStop(), -34, Z.C, S, T.RAIL_TOP);
  for (const x of [-36, -12, 12, 36]) { put(T.oheMast(24, 2.05), x, -17.5, S); put(T.oheMast(24, 2.1), x, -25.1); put(T.oheMast(24, 2.1), x, -31.4, S); }
  for (const x of [-84, -60, 60, 84]) { put(T.oheMast(24, 2.05), x, -17.5, S, T.BED); put(T.oheMast(24, 2.1), x, -25.1, 0, T.BED); }
  put(T.signal(), -43.5, -21.3, E, T.BED); put(T.signal(), 43.5, -21.3, W, T.BED); put(T.signal(), 40, -35.3, W, T.BED);
  rails(-120, 120, Z.D); rails(-120, 120, Z.E); rails(-120, 120, Z.F);
  for (const x of [-36, -12, 12, 36]) { put(T.oheMast(24, 2.1), x, -39.3); put(T.oheMast(24, 2.1), x, -45.6, S); put(T.oheMast(24, 2.1), x, -53.7, N, T.BED); }
  for (const x of [-84, -60, 60, 84]) { put(T.oheMast(24, 2.1), x, -39.3, N, T.BED); put(T.oheMast(24, 2.1), x, -45.6, S, T.BED); put(T.oheMast(24, 2.1), x, -53.7, N, T.BED); }
  put(T.signal(), -43.5, -35.4, E, T.BED); put(T.signal(), -43.5, -49.6, E, T.BED);

  /* ---------- island platform 3 (4 and 5): the other express stops on 4, 5 stands empty ---------- */
  put(T.platform(80, 7, {both: true}), 0, Z.P3);
  for (const x of [-12, -4, 4, 12, 20]) put(T.canopy(8, {sign: x === -4 || x === 12 ? ['ప్లాట్‌ఫారం 4 · 5', 'PLATFORM 4 · 5'] : null, fan: true}), x, Z.P3);
  for (const x of [-12, -4, 4, 12, 20]) { benchAt(x, -42.3, N); benchAt(x, -42.8, S); }
  for (const [x, i] of [[-12.4, 2], [-11.5, 7], [-4.2, 4], [4.4, 11], [11.6, 1], [20.3, 8]]) sitter(C(i), x, -42.25, N, i % 2 ? 'laugh' : 'calm', i);
  sitter(C(3), 3.6, -42.85, S); sitter(C(13), -3.6, -42.85, S, 'laugh', 2); sitter(C(6), 12.4, -42.85, S, 'calm', 4);
  put(P.stationBoard(), -32, -42.4); put(P.stationBoard(), -37, -43.8, S);
  put(P.teaStall(), -19, -42.5, N); folk(PP.VENDOR, 'chai', -19, -42.85, N, 0, {push: false}); folk(C(0), 'tea', -19.8, -40.9, S + 0.3); folk(C(9), 'tea', -18.1, -41.0, S - 0.4);
  put(P.bins(), -15.5, -42.6); put(P.waterTaps(), 8, -42.9); put(P.cooler(), -8, -42.5); put(P.parcels(), 23, -40.3, 0.3); put(P.sack(1, '#b89a6a'), 24.4, -40.2); put(P.luggageTrolley(), -24, -43.6, 0.4);
  folk(C(2), 'read', 0.6, -40.2, N + 0.2); folk(C(5), 'phone', 8.4, -40.0, N - 0.3); folk(C(8), PP.DO.talk(0), -8.6, -40.1, E); folk(C(1), PP.DO.talk(2.4), -7.6, -40.1, W); folk(PP.TC, 'checkTicket', 16, -40.2, N);
  folk(PP.COOLIE, 'coolieStand', -14.5, -40.4, N + 0.4); folk(PP.MASTER, 'guardFlag', 25.5, -39.6, N + 0.5); folk(C(12), 'phone', -2, -44.9, S); folk(PP.SWEEPER, 'sweep', 17, -44.6, 2.2); put(PP.family(), -26, -40.6, N);
  walk(C(10), [[-30, -40.9], [22, -41.0], [22, -40.5], [-30, -40.4]], {speed: 0.9, style: 'case', offset: 5});
  walk(PP.COOLIE, [[18, -44.2], [-28, -44.3], [-28, -44.8], [18, -44.7]], {speed: 0.85, style: 'coolie', offset: 17});
  put(AN.pigeons(10, 1.3), -30, -40.5); put(AN.dog(), 15, -45.0, 1.4); put(AN.crow(), -35, -39.8, 1.0);

  /* ---------- second footbridge: platforms 1, 2, 3, 4, 5 and across to the metro ---------- */
  put(T.footbridge(34.45, 6.0, {stairs: [11.6, -3.05, -17.22], gaps: [[1, 17.2]]}), 27, -25.2);
  walk(C(5), [[26.6, -9], [26.6, -41], [27.4, -41], [27.4, -9]], {speed: 0.85, y: 6.09, style: 'case'}); walk(C(1), [[27.3, -38], [27.3, -12], [26.7, -12], [26.7, -38]], {speed: 0.65, y: 6.09, style: 'bag', offset: 17});
  folk(C(8), 'phone', 26.2, -23, W, 6.09);

  /* ---------- island platform 2 ---------- */
  put(T.platform(80, 7, {both: true}), 0, Z.P2);
  for (const x of [-6, 2, 10]) put(T.canopy(8, {sign: x === 2 ? ['ప్లాట్‌ఫారం 2 · 3', 'PLATFORM 2 · 3'] : null}), x, -28.3);
  for (const x of [-6, 2, 10]) { benchAt(x, -28.15, N); benchAt(x, -28.65, S); }
  sitter(C(0), -6.4, -28.1, N, 'laugh'); sitter(C(9), -5.5, -28.1, N, 'calm', 2); sitter(C(1), 2.3, -28.1, N); sitter(C(5), 10.4, -28.1, N, 'calm', 1); sitter(C(12), 1.6, -28.7, S);
  put(P.teaStall(), 18, -28.4, N); folk(PP.VENDOR, 'chai', 18, -28.75, N, 0, {push: false}); folk(C(4), 'tea', 17.3, -26.9, S - 0.3);
  put(P.waterTaps(), -14, -28.6); put(P.bins(), -10.5, -28.5); put(P.stationBoard(), -30, -28.3); put(P.parcels(), 24, -28.0, 0.4); put(P.luggageTrolley(), 14, -29.4, 2.6);
  folk(C(2), 'read', -2, -26.4, 0.2); folk(C(6), PP.DO.talk(0), -9.4, -26.6, E); folk(C(3), PP.DO.talk(2.4), -8.4, -26.6, W); folk(C(8), 'phone', 6, -30.2, S); folk(PP.COOLIE, 'coolieStand', 12.8, -26.4, N);
  walk(PP.COOLIE, [[-20, -26.2], [14, -26.3], [14, -26.8], [-20, -26.7]], {speed: 0.85, style: 'coolie', offset: 8});
  walk(C(10), [[22, -30.2], [-22, -30.3], [-22, -29.8], [22, -29.8]], {speed: 0.95, style: 'case', offset: 31});
  put(AN.pigeons(9, 1.2), -20, -27.5); put(AN.dog(), 28, -29, 2.4);
  const bridge = put(T.footbridge(15, 6.0), -24, -20.9); bridge.name = 'bridge';
  folk(C(1), 'phone', -24.3, -19.5, E, 6.09); walk(C(7), [[-24.5, -27], [-24.5, -15], [-23.7, -15], [-23.7, -27]], {speed: 0.7, y: 6.09, style: 'bag'});

  /* ---------- trains ---------- */
  // express: pulls in on track A heading -x, waits, then leaves
  const express = group(0, 0, Z.A, scene), parts = [TR.engine(), ...[['S1', 3], ['S2', 8], ['S3', 5]].map(([num, seed]) => TR.coach({num, seed}))];
  let off = 0; parts.forEach((p, i) => { if (i) off += (i === 1 ? 6.5 : 9) + 0.9 + 9; p.position.x = off; p.userData.update = null; express.add(p); });
  const expressX = (t) => { const stop = -27.5; if (t < 31) { const u = Math.max(0, (31 - t) / 20); return stop + 120 * u * u; } if (t < 64) return stop; const d = t - 64; return stop - 0.42 * d * d; };
  // passenger train crossing on the far track
  const local = group(0, 0, Z.C, scene), lp = [TR.engine(), TR.coach({num: 'D1', seed: 9, name: 'DECCAN PASSENGER · దక్కన్ ప్యాసింజర్'}), TR.coach({num: 'D2', seed: 4, name: 'DECCAN PASSENGER · దక్కన్ ప్యాసింజర్'})];
  lp.forEach((p, i) => { p.position.x = i ? -(6.5 + 0.9 + 9 + (i - 1) * 18.9) : 0; p.userData.update = null; local.add(p); });
  const localX = (t) => { const c = ((t + 33) % 46 + 46) % 46; return -20 + c * 9 - 110; };
  local.name = 'local'; express.name = 'express';

  // the other express runs the opposite way (+x) into platform 4
  const other = group(0, 0, Z.D, scene), op = [TR.engine(), ...[['B1', 6], ['B2', 2], ['A1', 11]].map(([num, seed]) => TR.coach({num, seed, name: 'KRISHNA EXPRESS · కృష్ణా ఎక్స్‌ప్రెస్'}))];
  let off2 = 0; op.forEach((p, i) => { if (i) off2 += (i === 1 ? 6.5 : 9) + 0.9 + 9; p.position.x = off2; p.userData.update = null; other.add(p); }); other.rotation.y = PI; other.name = 'other';
  const otherX = (s) => { const stop = 26; if (s < 46) { const u = Math.max(0, (46 - s) / 20); return stop - 120 * u * u; } if (s < 75) return stop; const d = s - 75; return stop + 0.42 * d * d; };
  // a long goods train rolls slowly through on the far line
  const goods = GD.goodsTrain(); goods.position.z = Z.F; goods.rotation.y = PI; scene.add(goods); goods.name = 'goods';
  const goodsX = (s) => (((s * 3.2 + 10) % 390) + 390) % 390 - 130;

  const trainParts = new Set([...parts, ...lp, ...op, ...goods.userData.parts]);

  /* ---------- forecourt ---------- */
  const lampX = [-30, -20, -10, 10, 20, 30];
  for (const x of lampX) put(ST.streetLamp(), x, 13.2);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) put(ST.ironFence(4), s * (6.2 + i * 4), 14.6);
  put(ST.fountain(), 0, 8);
  put(BK.flagPole(7), -6.2, 7.5);
  for (const x of [-5.6, 5.6]) put(ST.coconutPalm(6.2, x > 0 ? 2 : 5), x, 2.6, x > 0 ? 0 : S);
  for (const [x, z, k, s] of [[-24, 3.5, 0, 3], [23, 3, 1, 7], [31, 9, 0, 5], [-33, 10, 1, 9], [-36, -4, 0, 2], [34, -4, 1, 4], [-25, -5, 1, 8], [24, -6, 0, 6]]) put(ST.tree(k, s), x, z);
  for (const x of [-12.5, -9.3, 9.3, 12.5, 15.7]) put(ST.planter(2.6), x, 1.5);
  put(ST.flowerStall(), -17.5, 3.2); folk(C(3), 'bye', -17.5, 2.5, N, 0, {push: false}); folk(C(6), PP.DO.talk(1), -17.2, 4.9, S);
  put(ST.fruitCart(), 12.5, 9.8, S + 0.15); folk(PP.VENDOR, PP.DO.talk(0), 12.4, 8.9, N); folk(C(12), PP.DO.talk(2.4), 12.8, 11.0, S);
  put(ST.coconutCart(), -10.5, 5.0, 0.12); folk(C(5), PP.DO.talk(1.4), -10.4, 4.2, N); folk(C(8), 'tea', -9.0, 5.8, W + 0.4);
  put(ST.postBox(), 4.9, 2.2); put(P.stationBoard(), 17.5, 6.5, -0.3);
  for (const [i, x] of [-17, -14.6, -12.2].entries()) put(ST.autoRickshaw(), x, 11.4, W + (i - 1) * 0.05);
  folk(PP.VENDOR, 'phone', -15.8, 11.6, N); folk(C(0), PP.DO.talk(0), -13.4, 9.6, S);
  put(ST.car('#e8ecf0'), 18.5, 11.4, E); put(ST.car('#2a5a9a'), 26, 11.2, E);
  put(ST.bicycle(), -22, 6.6, 0.2); put(ST.bicycle('#8a2a2a'), -22.4, 7.9, 0.1); put(ST.scooter(), -19.4, 8.0, E); put(ST.scooter('#c0342c'), -20.6, 8.1, E); put(ST.scooter('#e8a82a'), 9.2, 3.6, E - 0.2);
  put(ST.busShelter(), 23, 15.5); sitter(C(11), 22.5, 15.2, N); folk(C(13), 'phone', 23.9, 15.9, N + 0.4);
  put(ST.trafficLight(), 8.2, 15.7); put(ST.signPost(), -8.5, 14.0);
  put(AN.cow(), -27, 9.5, 0.4); put(AN.goat(), -28.5, 6.8, -0.8); put(AN.dog(), -4.0, 5.4, 1.2); put(AN.pigeons(14, 1.8), 4.2, 10.4); put(AN.pigeons(8, 1.0), -3.6, 11.4); put(AN.monkey(), 14.8, 1.55, -1.2, 0.4); put(AN.crow(), 6.2, 5.6, 2.2);
  put(P.suitcase(0.55, 0.4, 0.22, '#7a2a2a'), 3.2, 3.2); put(PP.family(), -3.4, 3.2, 0.4);
  folk(PP.SWEEPER, 'sweep', 8, 5.8, -0.8); folk(PP.POLICE, 'police', 3.4, 14.0, N);
  walk(C(2), [[-2.6, 14], [-3.2, 8], [-1.6, 3.2], [-2.6, 3.4], [-4.4, 8], [-3.8, 14]], {speed: 0.9, style: 'case', offset: 6});
  walk(C(1), [[-30, 12.3], [30, 12.4], [30, 12.9], [-30, 12.8]], {speed: 0.8, style: 'bag', offset: 33});
  walk(PP.GIRL, [[-2.4, 11.0], [-5.2, 10.6], [-5.2, 6.4], [-2.4, 6.0]], {speed: 0.75, style: 'balloon'});
  walk(PP.COOLIE, [[5.4, 13], [8, 7], [7.2, 2.4], [4.8, 2.6], [5, 13]], {speed: 0.85, style: 'coolie', offset: 3});
  walk(C(4), [[-8, 2.4], [-24, 2.2], [-24, 5.4], [-12, 7.6]], {speed: 0.8, style: 'cases', offset: 10});

  const life = addLife(scene, express);

  scene.traverse((o) => { if (o.userData.roll && !o.userData.demo && o.userData.update && !trainParts.has(o)) o.userData.update = null; });   // parked: wheels stand still

  /* ---------- road, traffic ---------- */
  for (let x = -54; x <= 126; x += 12) put(ST.roadPiece(12), x, 19);
  const traffic = [[ST.cityBus(), 7, 20.3, 1, 18], [ST.autoRickshaw(), 6, 17.6, -1, 5], [ST.car('#c0342c'), 8.5, 17.7, -1, 50], [ST.autoRickshaw(), 5.5, 20.4, 1, 62], [ST.scooter('#2a2a30'), 7.5, 20.0, 1, 96], [ST.car('#d8d4c0'), 6.8, 20.5, 1, 118]].map(([v, sp, z, dir, ph]) => { v.userData.update = null; put(v, 0, z, dir > 0 ? 0 : PI); return {v, sp, dir, ph}; });
  for (const [x, z] of [[-44, 23.2], [44, 23.2], [-15, 23.2], [14, 23.2]]) put(ST.streetLamp(), x, z);
  walk(C(6), [[-40, 22.6], [40, 22.6], [40, 22.9], [-40, 22.9]], {speed: 0.8, offset: 40}); walk(C(9), [[40, 22.4], [-40, 22.4], [-40, 22.1], [40, 22.1]], {speed: 0.7, style: 'balloon', offset: 55});

  /* ---------- the elevated metro beside the station ---------- */
  for (const [i, z] of [-124, -111, -97, -83, -70, -57, -42.45, -28.25, -13, -0.5, 13, 25.5, 38, 50, 63, 77, 91, 105, 117].entries()) put(MT.pier(i + 1), MX, z, E);
  put(MT.deck(114), MX, -73, W); put(MT.deck(34, {walls: false, lamps: false}), MX, 1, W); put(MT.deck(102), MX, 69, W);
  put(MT.metroStation(34), MX, 1, W);
  const metro = [[-1, 35, 3], [1, 31, 11]].map(([side, ph, seed]) => { const v = MT.metroTrain(3, seed); put(v, MX + side * MT.TRACK_Z, 0, side < 0 ? W : E, MT.RAIL_Y + 0.43); return {v, dir: -side, ph}; });
  // walkway from the second footbridge to the concourse, and on to the bus station
  put(MT.skywalk(19.4, {legs: [6.8, 14.8]}), 28.2, -8);
  put(MT.skywalk(9.6, {legs: [5.6, 9.2]}), 60.4, 9.4);
  put(MT.stairs(MT.CONC_Y), 80.24, 9.4, S);
  put(MT.stairs(MT.CONC_Y), 46.5, -1.24, W);
  { const c = mat('#aaa395', 0.95), st = mat('#c6ccd4', 0.32, 0.8); box(2.2, 0.2, 2.3, c, 46.5, MT.CONC_Y - 0.1, 10.1, scene, 0.02); box(0.35, MT.CONC_Y - 0.2, 0.35, c, 46.5, (MT.CONC_Y - 0.2) / 2, 10.8, scene, 0.06);
    box(0.07, 0.07, 2.3, st, 45.45, MT.CONC_Y + 1.05, 10.1, scene, 0.012); box(2.2, 0.07, 0.07, st, 46.5, MT.CONC_Y + 1.05, 11.2, scene, 0.012); for (const [x, z] of [[45.45, 9.1], [45.45, 10.1], [45.45, 11.2], [46.5, 11.2], [47.5, 11.2]]) box(0.05, 1.05, 0.05, st, x, MT.CONC_Y + 0.52, z, scene, 0.008); }
  walk(C(2), [[29, -8.4], [48, -8.4], [48, -7.6], [29, -7.6]], {speed: 0.9, y: 6.09, style: 'case'}); walk(C(7), [[46, -7.7], [30, -7.7], [30, -8.5], [46, -8.5]], {speed: 0.7, y: 6.09, style: 'bag', offset: 9}); walk(PP.GIRL, [[33, -8.0], [45, -8.1], [45, -8.5], [33, -8.4]], {speed: 0.8, y: 6.09, style: 'balloon', offset: 14});
  walk(C(0), [[61, 9.0], [69.6, 9.0], [69.6, 9.8], [61, 9.8]], {speed: 0.8, y: 6.09, style: 'bag'}); walk(C(12), [[68, 9.9], [60, 9.9], [60, 9.0], [68, 9.0]], {speed: 0.75, y: 6.09, offset: 6});
  walk(C(4), [[51, -12], [51, 14], [50, 14], [50, -12]], {speed: 0.8, y: 6.09, style: 'cases'}); walk(C(9), [[57.5, 15], [57.5, -13], [58.5, -13], [58.5, 15]], {speed: 0.9, y: 6.09, style: 'case', offset: 11}); walk(C(1), [[49, -8], [53, -8], [53, 4], [58, 6], [58, 9], [49, 9]], {speed: 0.7, y: 6.09, style: 'bag', offset: 20}); walk(PP.BOY, [[56, -9], [59, -3], [56, 0], [52, -5]], {speed: 1.1, y: 6.09, style: 'candy'});
  folk(PP.POLICE, 'police', 57, 5.5, W, 6.09); folk(C(3), 'phone', 50, -11.5, W, 6.09); folk(C(6), PP.DO.talk(0), 58.6, -9.6, N, 6.09); folk(C(11), PP.DO.talk(2.4), 58.6, -8.6, S, 6.09);

  /* ---------- the bus station ---------- */
  slab(62, 110, -15.9, 16.3, 0.02, mat('#5c5a62', 0.95));
  for (const z of [-8.0, -5.1, 0.2, 2.6, 5.4, 8.15]) for (let x = 66; x < 100; x += 4) box(2.2, 0.012, 0.12, mat('#e8e4d8', 0.9), x, 0.03, z, scene, 0.002);
  put(BS.terminal(36), 86, -12.4);
  put(BS.bayIsland(24, ['1', '2'], ['వరంగల్ · WARANGAL', 'నిజామాబాద్ · NIZAMABAD', 'ఖమ్మం · KHAMMAM']), 87, -3.9);
  put(BS.bayIsland(24, ['3', '4'], ['కరీంనగర్ · KARIMNAGAR', 'నల్గొండ · NALGONDA', 'విజయవాడ · VIJAYAWADA']), 85, 4.1);
  put(BS.busGate(9), 105, 15); for (let i = 0; i < 9; i++) put(ST.ironFence(4), 66 + i * 4, 15.2);
  put(BS.bayBoard(), 66, -2.6, 0.5); put(P.teaStall(), 66.8, 2.6, E);
  for (const [k, x, z, ry, seed] of [[0, 80, -6.6, 0, 1], [1, 95.5, -6.6, 0, 4], [3, 91, 1.3, 0, 7], [4, 76.5, 1.3, 0, 2]]) put(BS.crewedBus(k, {seed}), x, z, ry);
  const path = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); return {c, len: c.getLength()}; };
  const arrive = {bus: BS.crewedBus(2, {seed: 3, riders: 6}), ...path([[152, 17.6], [118, 17.6], [110, 16.8], [106, 13], [104.2, 9.6], [100, 7.1], [94, 6.8], [88, 6.8]])};
  const leave = {bus: BS.crewedBus(0, {seed: 5, riders: 6}), ...path([[83, -1.15], [93, -1.15], [100, -0.7], [103.6, 2.6], [105, 10], [106.2, 15], [108.6, 19], [114, 20.3], [152, 20.3]])};
  scene.add(arrive.bus, leave.bus);
  const ride = (b, u) => { u = Math.max(0, Math.min(1, u)); const p = b.c.getPointAt(u), d = b.c.getTangentAt(Math.min(u, 0.999)); b.bus.position.set(p.x, 0.02, p.z); b.bus.rotation.y = Math.atan2(-d.z, d.x); b.bus.userData.roll(u * b.len); b.bus.visible = p.x < 140; };
  folk(PP.VENDOR, 'chai', 66.4, 2.6, E, 0, {push: false}); folk(C(5), 'tea', 68.2, 1.7, W + 0.3); folk(C(10), 'tea', 68.3, 3.5, W - 0.3);
  for (const [i, x, z, ry, a] of [[0, 78, -3.2, N, 'phone'], [1, 82, -4.6, S, 'read'], [2, 90, -3.1, N, 'tea'], [3, 96, -4.6, S, 'bye'], [4, 76, 4.8, N, 'phone'], [5, 82, 3.4, S, 'read'], [6, 88, 4.9, N, 'eat'], [7, 93, 3.3, S, 'phone'], [8, 86.5, 4.9, N, 'bye']]) folk(C(i * 3 + 1), a, x, z, ry, 0.16);
  for (const [x, i] of [[81, 4], [93, 9]]) { sitter(C(i), x - 0.4, -3.85, N, 'laugh', i); }
  folk(PP.COOLIE, 'coolieStand', 85, -4.4, N, 0.16); folk(PP.TC, 'checkTicket', 97.5, -5.9, W); folk(PP.POLICE, 'police', 101.5, 12.5, E); folk(C(2), PP.DO.talk(0), 73, -8.6, E); folk(C(7), PP.DO.talk(2.4), 74, -8.6, W); folk(PP.GIRL, 'balloon', 99, -9, N);
  walk(C(0), [[70, -9.2], [103, -9.3], [103, -8.4], [70, -8.4]], {speed: 0.85, style: 'case'}); walk(C(13), [[100, -8.9], [72, -8.9], [72, -9.7], [100, -9.7]], {speed: 0.7, style: 'bag', offset: 12}); walk(PP.COOLIE, [[75, -3.4], [97, -3.5], [97, -4.2], [75, -4.1]], {speed: 0.8, style: 'coolie', y: 0.16}); walk(C(11), [[96, 3.6], [74, 3.6], [74, 4.4], [96, 4.4]], {speed: 0.75, style: 'cases', y: 0.16, offset: 8});
  walk(C(8), [[70, 11.6], [96, 11.7], [96, 12.2], [70, 12.1]], {speed: 0.9, style: 'plain', offset: 15}); walk(PP.BOY, [[64, 6], [68.5, 6], [68.5, 13], [64, 13]], {speed: 1.1, style: 'candy'});
  for (const [i, x] of [93.5, 89.8, 86.1].entries()) put(ST.autoRickshaw(), x, 13.3, W + (i - 1) * 0.06);
  folk(PP.VENDOR, 'phone', 84.5, 13.2, E); put(ST.fruitCart(), 72, 13.4, 0.1); folk(PP.VENDOR, PP.DO.talk(0), 72, 12.4, N);
  for (const [k, x, z, sd] of [[0, 64, 13.8, 3], [1, 59.5, 13.8, 6], [0, 100, 13.6, 8], [1, 64, -13.6, 4], [0, 108, -12, 2], [1, 108.5, -3, 9], [0, 108.5, 5, 5]]) put(ST.tree(k, sd), x, z);
  put(ST.streetLamp(), 69, -6); put(ST.streetLamp(), 101.5, -6); put(ST.streetLamp(), 101.5, 9);
  put(P.bins(), 74.2, -3.9, E); put(AN.dog(), 99, 2.4, 1.1); put(AN.pigeons(10, 1.4), 70.5, -5.5); put(AN.cow(), 112, 12, -1.9);

  /* ---------- the city around ---------- */
  const byMetro = (x) => Math.abs(x - MX) < 7.8;
  let seed = 1; for (let x = -63; x <= 63; x += 7.4) { const f = Math.abs(x) < 34 ? 2 : 2 + Math.floor(rr(seed, 3) * 2), s = seed++; if (!byMetro(x)) put(BK.cityBlock(s, f, 6.6, 5), x, 28 + rr(s + 1, 5) * 1.5, S); }
  for (let x = -66; x <= 66; x += 7.6) { const f = 2 + Math.floor(rr(seed, 7) * 3), s = seed++; if (!byMetro(x)) put(BK.cityBlock(s, f, 6.8, 5), x, -63 - rr(s + 1, 2) * 2); }
  for (let z = -26; z <= 14; z += 8) { if (z > -20 && z < -8) continue; put(BK.cityBlock(seed++, 2 + (seed % 3), 6.6, 5), -(56 + rr(seed, 1) * 3), z === -26 ? z - 41 : z, E); }
  for (let z = -10; z <= 14; z += 8) put(BK.cityBlock(seed++, 2 + (seed % 3), 6.6, 5), 118 + rr(seed, 1) * 2, z, W);
  for (let x = -60; x <= 60; x += 8) put(BK.boundaryWall(8), x, -55.4);
  for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const x = s * (73 + i * 8.6); put(BK.cityBlock(seed++, 2 + (i % 3), 6.8, 5), x, -64 - rr(seed, 2) * 3); if (s < 0 || x > 128) put(BK.cityBlock(seed++, 2 + ((i + 1) % 2), 6.6, 5), x, 29 + rr(seed, 3) * 2, S); else put(BK.cityBlock(seed++, 2 + (i % 2), 6.6, 5), x, 30 + rr(seed, 3) * 2, S); put(BK.boundaryWall(8), s * (68 + i * 8), -55.4); } }
  for (let i = 0; i < 9; i++) { const x = -(50 + i * 8 + rr(i, 3) * 3); put(ST.tree(i % 2, i + 11), x, -12.5 - rr(i, 5) * 3); if (i % 2) put(ST.coconutPalm(5 + rr(i, 8) * 2, i), x - 3, 8 - rr(i, 6) * 9); else put(ST.tree(0, i + 3), x - 2, 7 + rr(i, 7) * 5); }
  // the city carries on behind: more rows with streets between, so the view from above is never bare
  for (const [z, face] of [[44, S], [58, N], [76, S], [-80, N], [-96, S]]) { for (let x = -132; x <= 140; x += 10.5) { const s = seed++; if (Math.abs(x - MX) < 8.5 || rr(s, 4) < 0.12) { if (Math.abs(x - MX) >= 8.5) put(ST.tree(s % 2, s), x, z); continue; } put(BK.cityBlock(s, 2 + Math.floor(rr(s, 7) * 3), 6.8 + rr(s, 3) * 1.6, 5), x + rr(s, 9) * 1.5, z + rr(s, 8) * 2, face); } }
  for (const z of [51, 67, -88]) { slab(-200, 200, z - 2, z + 2, 0.02, mat('#55555e', 0.95)); for (let x = -140; x < 150; x += 6) if (Math.abs(x - MX) > 3) box(2.4, 0.012, 0.14, mat('#e8e4d8', 0.9), x, 0.03, z, scene, 0.002); }
  for (let x = -130; x <= 140; x += 17) { if (Math.abs(x - MX) > 8) { put(ST.tree(0, Math.abs(x)), x + 4, 38); put(ST.coconutPalm(6, Math.abs(x) % 11), x - 3, -72.5); } }
  for (let x = 64; x <= 108; x += 4) put(ST.ironFence(4), x, -16.6);
  put(BK.waterTower(), -38, -71); put(BK.mobileTower(), 33, -70);
  put(BK.hoarding(0), -17, -59); put(BK.hoarding(1), 13, -59); put(BK.hoarding(2), 40, -59);
  for (const [x, z, k] of [[-52, -58, 0], [-27, -57.6, 1], [-6, -57.8, 0], [3, -58.4, 1], [24, -57.6, 0], [45, -58, 1], [72, -58, 0], [92, -58.6, 1]]) put(ST.tree(k, Math.abs(Math.round(x))), x, z);
  for (const [x, z] of [[-47, -56.8], [31, -56.8], [-44, 25], [38, 25.2], [66, 25], [96, 25.3]]) put(ST.coconutPalm(6.5, Math.abs(x)), x, z);
  put(BK.birds(16, 8, 15), 4, -8); put(BK.birds(9, 5, 19), -22, -28); put(BK.birds(7, 4, 11), 20, 12); put(BK.birds(11, 7, 21), 80, -10); put(BK.birds(8, 6, 18), 30, -50);
  put(BK.kite('#e83a5a', '#f4c030', 14, 0), -30, -66); put(BK.kite('#2a9a6a', '#ffffff', 17, 2), 22, -68); put(BK.kite('#6a4ac0', '#f48030', 13, 4), 44, 32);
  // three big kites close enough to be seen when the voice says "kites in the sky"
  for (const [c1, c2, y, ph, x, z] of [['#e83a5a', '#f4c030', 8, 1, -17, -12], ['#2a9a6a', '#ffffff', 9.4, 3, -3, -24], ['#6a4ac0', '#f48030', 7.2, 5, -25, -24]]) { const k = BK.kite(c1, c2, y, ph); k.scale.setScalar(3.4); put(k, x, z); }

  /* ---------- one update for everything ---------- */
  const ups = []; scene.traverse((o) => { if (o.userData.update) ups.push(o); });
  const look = new THREE.Vector3();
  const sunDir = new THREE.Vector3(35, 55, 40), sunX = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), sunDir).normalize(), sunY = new THREE.Vector3().crossVectors(sunDir, sunX).normalize(), texel = 60 / 4096;
  function update(film, camera, target) {
    const t = film - T0;   // story time: the film opens with a fly-over before the story starts
    const ex = expressX(t); express.position.x = ex; express.visible = ex < 105 && ex > -190;
    parts.forEach((p) => p.userData.roll(-ex));
    const lx = localX(t); local.position.x = lx; local.visible = lx > -30 && lx < 190; lp.forEach((p) => p.userData.roll(lx));
    for (const r of traffic) { const x = (((t * r.sp + r.ph) % 130) + 130) % 130 - 65; r.v.position.x = x * r.dir; r.v.userData.roll(t * r.sp); }
    const ox = otherX(t); other.position.x = ox; other.visible = ox > -105 && ox < 190; op.forEach((p) => p.userData.roll(ox));
    const gx = goodsX(t); goods.position.x = gx; goods.userData.parts.forEach((p) => p.userData.roll(gx));
    for (const m of metro) { const c = (((t + m.ph) % 36) + 36) % 36 - 18, d = Math.max(0, Math.abs(c) - 4), o = Math.sign(c) * 0.6 * d * d; m.v.position.z = 1 + o * m.dir; m.v.visible = Math.abs(o) < 115; m.v.userData.roll(o); }
    { const u = (t - 53) / 14; ride(arrive, 1 - (1 - Math.max(0, Math.min(1, u))) ** 2); arrive.bus.visible = u > 0; const w = Math.max(0, (t - 66) / 16); ride(leave, Math.min(1, w * w)); }
    life(t);
    camera.updateMatrixWorld(); scene.updateMatrixWorld();
    for (const o of ups) o.userData.update?.(t, camera);
    // keep the sharp shadows where the camera is looking (snapped, so they do not crawl)
    look.copy(target ?? camera.position); look.y = 0;
    // move the shadow box only by whole shadow pixels (measured across the sunlight), so shadow edges never swim
    const u = look.dot(sunX), v = look.dot(sunY); look.addScaledVector(sunX, Math.round(u / texel) * texel - u).addScaledVector(sunY, Math.round(v / texel) * texel - v);
    sun.target.position.copy(look); sun.position.copy(look).add(sunDir); sun.target.updateMatrixWorld();
  }
  return {scene, update, express, local, other, goods};
}
