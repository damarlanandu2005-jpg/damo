// the story folders' own stickman poses, drawn by the new people
import * as S3 from '../story3d/stick.js';
import * as BUS from '../bus3d/stick.js';
import * as FL from '../flood3d/stick.js';
import * as BD from '../bird3d/stick.js';
import * as AS from '../assets3d/stick.js';
import {sheet} from './p_sheets.js';
const jar = (c, h) => { c.fillStyle = '#ffb51e'; c.strokeStyle = '#17101a'; c.lineWidth = 0.022; c.beginPath(); c.roundRect((h.A[0] + h.B[0]) / 2 - 0.1, h.A[1] - 0.09, 0.2, 0.18, 0.04); c.fill(); c.stroke(); };
const watch = (c, h) => { c.beginPath(); c.arc(h.A[0], h.A[1] + 0.05, 0.08, 0, 7); c.fillStyle = '#ffd24a'; c.fill(); c.strokeStyle = '#17101a'; c.lineWidth = 0.02; c.stroke(); };
const walk = (K, d) => { const s = Math.sin(d), co = Math.cos(d); return K.rest({yaw: 0.7, lean: 0.08, hip: [0, 0.45 + Math.abs(co) * 0.035], fA: [s * 0.2, 0.02 + Math.max(0, co) * 0.1], fB: [-s * 0.2, 0.02 + Math.max(0, -co) * 0.1], kA: 1, kB: 1, hA: [0.1 - s * 0.25, 0.48], hB: [-0.1 + s * 0.25, 0.48], eA: 1, eB: 1}); };
const rows = [
  ['story3d (bank story)', S3, [['hero', (K) => K.rest()], ['banker', (K) => K.rest({face: K.FACE.smug, hA: [0.3, 0.75], over: watch})], ['sheriff', (K) => walk(K, 1)], ['gang1', (K) => K.rest({face: K.FACE.sneak, lean: 0.2, yaw: 0.5, hA: [0.3, 0.55], under: jar})], ['woman', (K) => K.rest({face: K.FACE.laugh, hA: [0.3, 1.0], eA: -1})], ['rich', (K) => K.rest({face: K.FACE.shock, hA: [0.34, 0.95], hB: [-0.34, 0.95], eA: -1, eB: 1})], ['kid', (K) => K.rest({face: K.FACE.cry})]]],
  ['bus3d', BUS, [['suresh', (K) => K.rest({face: K.FACE.smug, hA: [0.12, 0.6], hB: [-0.12, 0.6], under: jar})], ['uncle', (K) => walk(K, 4)], ['auntyR', (K) => K.rest({face: K.FACE.laugh})], ['nani', (K) => K.rest({hip: [0, 0.3], fA: [0.2, 0.02], fB: [-0.2, 0.02]})], ['caterer', (K) => K.rest({face: K.FACE.angry, hA: [0.3, 0.9]})], ['girl', (K) => K.rest({yaw: -0.6})], ['server', (K) => K.rest({lean: 0.5, hip: [0, 0.4], hA: [0.45, 0.35], face: K.FACE.scared})]]],
  ['flood3d (London) and bird3d (samurai)', null, [[FL, 'crick'], [FL, 'boss'], [FL, 'mother'], [FL, 'judge'], [BD, 'commander'], [BD, 'scout'], [BD, 'soldierE', {back: true}]]],
  ['assets3d: side and back views', AS, [['suresh', (K) => K.rest({view: 'side', yaw: 1})], ['auntyG', (K) => K.rest({view: 'side', yaw: 1, hA: [0.35, 0.8]})], ['manA', (K) => ({...walk(K, 1), view: 'side', yaw: 1})], ['uncle', (K) => K.rest({view: 'side', yaw: 1, hA: [0.3, 0.6], under: jar})], ['manC', (K) => K.rest({view: 'back'})], ['auntyB', (K) => K.rest({view: 'back'})], ['boy', (K) => K.rest({view: 'side', yaw: 1, face: K.FACE.laugh})]]],
];
sheet(2660, 2900, 'Old stickman poses, now played by the Nandu cast', '#fdf0dc', (c, text) => rows.forEach(([title, K, list], r) => {
  text(title, 1330, 150 + r * 690, 36, '#c62a2c');
  list.forEach((item, i) => {
    const [Kit, key, extra] = K ? [K, item[0], null] : item;
    const pose = K ? item[1](K) : Kit.rest(extra ?? {});
    c.save(); c.translate(200 + i * 375, 680 + r * 690); c.scale(300, -300); c.lineJoin = c.lineCap = 'round'; Kit.drawStick(c, Kit.CAST[key], pose); c.restore(); text(key, 200 + i * 375, 730 + r * 690);
  });
}));
