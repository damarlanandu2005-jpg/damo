// Our own bus station: terminal building, bay islands, buses with drivers and riders, entrance arch, boards.
// Metres, faces +z, stands on y = 0. Buses (street.cityBus) have their nose to +x.
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
import {panel} from './signs.js';
import {strut} from './trackside.js';
import {cityBus} from './street.js';
import {who, VENDOR, TC} from './people.js';
import {person, seat, CAST} from './cast.js';

const dk = () => mat('#232328', 0.6, 0.35), steel = () => mat('#c2c8d0', 0.35, 0.75), blue = () => mat('#2a5a8a', 0.45, 0.4);
const cream = () => mat('#f2e2bd', 0.9), brick = () => mat('#b0503c', 0.75), wood = () => mat('#8a5a30', 0.65);
export const DRIVER = {hair: '#17101a', top: 'shirt', c1: '#8a7a50', c2: '#5a4a2a', stache: '#17101a'};
export const PAINTS = [
  {color: '#c0342c', label: 'సిటీ బస్సు · CITY LINK'}, {color: '#2a7a4a', label: 'పల్లె బస్సు · VILLAGE LINE'},
  {color: '#1f4f9c', trim: '#dfe8f4', label: 'సూపర్ డీలక్స్ · DECCAN DELUXE'}, {color: '#d8782a', label: 'ఎక్స్‌ప్రెస్ · MUSI EXPRESS'},
  {color: '#6a3a8a', label: 'మెట్రో ఫీడర్ · METRO FEEDER'},
];
// a bus with its driver at the wheel and riders at the windows
export function crewedBus(kind = 0, {riders = 5, driver = true, seed = 1} = {}) {
  const b = cityBus(PAINTS[kind % PAINTS.length]); const roll = b.userData.roll;
  const put = (spec, pose, x, y, z, facing) => { const p = person(spec, pose, {facing, push: false, ppu: 170, shadow: false}); p.position.set(x, y, z); p.userData.mounted = true; b.add(p); };
  if (driver) put(DRIVER, seat(0.34, 'calm', seed), 2.95, 0.66, 0.5, Math.PI / 2);
  for (let i = 0; i < riders; i++) { const s = i % 2 ? 1 : -1; put(CAST[(seed * 3 + i * 5) % CAST.length], seat(0.34, rr(seed, i) < 0.35 ? 'laugh' : 'calm', i), -2.75 + ((i * 3 + seed) % 7) * 0.85, 0.72, s * 0.55, s > 0 ? 0 : Math.PI); }
  b.userData.update = null; b.userData.roll = roll;
  return b;
}
// kerb island with a pitched metal roof, benches, hanging bay numbers
export function bayIsland(len = 24, bays = ['1', '2'], places = ['వరంగల్ · WARANGAL', 'కరీంనగర్ · KARIMNAGAR', 'నల్గొండ · NALGONDA']) {
  const g = group(), D = 2.2, roof = mat('#3a6a9a', 0.5, 0.45), conc = mat('#b8ad9a', 0.95);
  box(len, 0.16, D, conc, 0, 0.08, 0, g, 0.03); for (const s of [-1, 1]) for (let x = -len / 2 + 0.3; x < len / 2; x += 0.6) box(0.58, 0.18, 0.14, mat(Math.round((x + len) / 0.6) % 2 ? '#f4d040' : '#2a2a30', 0.8), x, 0.09, s * (D / 2 + 0.04), g, 0.02);
  const n = Math.max(2, Math.round(len / 6) + 1);
  for (let i = 0; i < n; i++) { const x = -len / 2 + 0.6 + i * (len - 1.2) / (n - 1); cyl(0.08, 0.1, 3.0, blue(), x, 1.66, 0, g, 12); cyl(0.16, 0.2, 0.18, brick(), x, 0.25, 0, g, 12); for (const s of [-1, 1]) strut([x, 2.7, 0], [x, 3.2, s * 1.1], 0.04, blue(), g); }
  for (const s of [-1, 1]) { const r = box(len + 0.4, 0.05, 1.45, roof, 0, 3.27, s * 0.68, g, 0.01); r.rotation.x = s * 0.16; for (let x = -len / 2; x <= len / 2; x += 0.5) { const rib = box(0.07, 0.035, 1.42, mat('#2a5078', 0.5, 0.45), x, 3.31, s * 0.68, g, 0.008); rib.rotation.x = s * 0.16; } box(len + 0.4, 0.14, 0.05, cream(), 0, 3.14, s * 1.4, g, 0.012); }
  box(len + 0.4, 0.09, 0.14, blue(), 0, 3.42, 0, g, 0.02);
  for (let i = 0; i < n - 1; i++) { const x = -len / 2 + 0.6 + (i + 0.5) * (len - 1.2) / (n - 1);
    box(2.0, 0.07, 0.42, wood(), x, 0.6, 0, g, 0.02); box(2.0, 0.34, 0.05, wood(), x, 0.92, 0, g, 0.015); for (const dx of [-0.85, 0.85]) { box(0.08, 0.42, 0.36, dk(), x + dx, 0.37, 0, g, 0.015); box(0.05, 0.4, 0.05, dk(), x + dx, 0.82, 0, g, 0.008); }
    const label = places[i % places.length], num = bays[i % bays.length];
    for (const dx of [-0.8, 0.8]) strut([x + dx, 3.28, 0], [x + dx, 2.72, 0], 0.012, dk(), g);
    panel(1.9, 0.42, [`బే ${num} · BAY ${num}`, label], {bg: '#f6cf3a', both: true}, g, x, 2.52, 0);
    strut([x, 3.28, 0.9], [x, 3.0, 0.9], 0.012, dk(), g); box(1.2, 0.06, 0.14, new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#fff4d8', emissiveIntensity: 0.9}), x, 2.97, 0.9, g, 0.02); }
  for (const x of [-len / 2 + 1.5, len / 2 - 1.5]) { cyl(0.22, 0.18, 0.6, mat(x < 0 ? '#2a7a4a' : '#2a5aa8', 0.6), x, 0.46, 0.65, g, 16); cyl(0.24, 0.24, 0.05, dk(), x, 0.78, 0.65, g, 16); }
  return g;
}
// the terminal building: arcade of counters and shops under a long name board
export function terminal(len = 36) {
  const g = group(), D = 4.2, H = 4.4;
  box(len, 0.2, D + 0.6, mat('#a8957e', 0.95), 0, 0.1, 0, g, 0.03);
  box(len, H - 0.2, 0.25, cream(), 0, 0.2 + (H - 0.2) / 2, -D / 2, g, 0.04);
  for (const s of [-1, 1]) box(0.3, H - 0.2, D - 0.1, cream(), s * (len / 2 - 0.15), 0.2 + (H - 0.2) / 2, 0, g, 0.04);
  box(len + 0.5, 0.3, D + 0.9, cream(), 0, H + 0.1, 0.2, g, 0.06); box(len + 0.6, 0.12, D + 1.0, brick(), 0, H + 0.3, 0.2, g, 0.03);
  for (let x = -len / 2 + 0.4; x < len / 2; x += 0.9) box(0.34, 0.5, 0.2, cream(), x, H + 0.6, D / 2 + 0.55, g, 0.05); box(len + 0.4, 0.1, 0.3, brick(), 0, H + 0.9, D / 2 + 0.55, g, 0.03);
  const bay = len / 8;
  for (let i = 0; i <= 8; i++) { const x = -len / 2 + i * bay; box(0.42, H - 0.2, 0.42, cream(), Math.max(-len / 2 + 0.21, Math.min(len / 2 - 0.21, x)), 0.2 + (H - 0.2) / 2, D / 2, g, 0.07); box(0.56, 0.2, 0.56, brick(), Math.max(-len / 2 + 0.21, Math.min(len / 2 - 0.21, x)), 0.35, D / 2, g, 0.04); }
  for (let i = 0; i < 8; i++) { const x = -len / 2 + (i + 0.5) * bay, w = bay - 0.42;
    const arch = add(new THREE.TorusGeometry(w / 2, 0.09, 8, 28, Math.PI), brick(), x, 2.75, D / 2 + 0.05, g); arch.scale.y = 0.55; box(w, 0.12, 0.2, brick(), x, H - 0.28, D / 2, g, 0.02);
    cyl(0.012, 0.012, 0.9, dk(), x, 3.95, 0.8, g, 6); cyl(0.5, 0.5, 0.04, mat('#8a5a30', 0.6), x, 3.5, 0.8, g, 24).scale.set(1, 1, 0.16); cyl(0.5, 0.5, 0.04, mat('#8a5a30', 0.6), x, 3.5, 0.8, g, 24).scale.set(0.16, 1, 1); ball(0.09, dk(), x, 3.5, 0.8, g);
    box(1.3, 0.07, 0.16, new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#fff4d8', emissiveIntensity: 0.9}), x, 3.85, -D / 2 + 0.2, g, 0.02);
  }
  const shopCols = ['#1f4f9c', '#c0342c', '#2a7a4a', '#6a3a8a'];
  const booth = (i, title, spec, stock) => { const x = -len / 2 + (i + 0.5) * bay, w = bay - 0.6; box(w, 1.0, 0.55, wood(), x, 0.7, -0.2, g, 0.03); box(w + 0.1, 0.07, 0.7, mat('#d8cdb8', 0.3), x, 1.24, -0.18, g, 0.02);
    panel(w, 0.42, [title], {bg: shopCols[i % 4], fg: '#ffffff', edge: '#ffffff'}, g, x, 2.75, -D / 2 + 0.18);
    const p = who(spec, i % 2 ? 'read' : 'phone', {facing: 0, push: false}); p.position.set(x - 0.5, 0.2, -1.0); g.add(p);
    for (let r = 0; r < 2; r++) { box(w, 0.05, 0.3, wood(), x, 1.55 + r * 0.45, -D / 2 + 0.27, g, 0.012); if (stock) for (let k = 0; k < 12; k++) box(0.16, 0.2 + rr(k, i + r) * 0.1, 0.18, mat(['#c0342c', '#e8a82a', '#2a6aa8', '#3a8a4a', '#d84a8a'][(k + r + i) % 5], 0.7), x - w / 2 + 0.25 + k * (w - 0.5) / 11, 1.69 + r * 0.45 + rr(k, i + r) * 0.05, -D / 2 + 0.3, g, 0.01); }
    if (!stock) { for (let k = -4; k <= 4; k++) box(0.02, 0.85, 0.02, steel(), x + k * 0.16, 1.7, 0.1, g, 0.004); box(w, 0.05, 0.05, steel(), x, 2.12, 0.1, g, 0.01); } };
  booth(0, 'టికెట్లు · TICKETS', CAST[2], false); booth(1, 'రిజర్వేషన్ · RESERVATION', CAST[6], false); booth(2, 'విచారణ · ENQUIRY', TC, false); booth(5, 'స్నాక్స్ · SNACKS', VENDOR, true); booth(6, 'పత్రికలు · NEWS & BOOKS', CAST[7], true); booth(7, 'పాలు · MILK & JUICE', VENDOR, true);
  // middle two bays: waiting seats under the timetable
  for (const i of [3, 4]) { const x = -len / 2 + (i + 0.5) * bay; for (const z of [-1.3, -0.2]) for (let k = 0; k < 5; k++) { box(0.5, 0.07, 0.46, blue(), x - 1.2 + k * 0.6, 0.65, z, g, 0.02); box(0.5, 0.46, 0.07, blue(), x - 1.2 + k * 0.6, 0.95, z - 0.23, g, 0.02); box(0.05, 0.45, 0.05, steel(), x - 1.2 + k * 0.6, 0.42, z, g, 0.006); box(0.55, 0.05, 0.3, steel(), x - 1.2 + k * 0.6, 0.225, z, g, 0.006); box(0.05, 0.14, 0.05, steel(), x - 1.2 + k * 0.6, 0.7, z - 0.22, g, 0.006); } }
  panel(8.4, 1.0, ['బయలుదేరు సమయాలు · TIMETABLE', '08:15 వరంగల్   08:30 నిజామాబాద్   08:45 ఖమ్మం   09:00 మహబూబ్‌నగర్'], {bg: '#101018', fg: '#ffd23a', edge: '#ffd23a'}, g, 0, 2.9, -D / 2 + 0.16);
  // roof name board and clock
  panel(14, 1.5, ['హైదరాబాద్ బస్ స్టేషన్', 'HYDERABAD BUS STATION'], {bg: '#f6cf3a', both: true, frame: '#7a5a3a'}, g, 0, H + 1.75, D / 2 + 0.3);
  for (const x of [-6, 0, 6]) box(0.18, 0.8, 0.18, brick(), x, H + 0.7, D / 2 + 0.3, g, 0.03);
  return g;
}
// entrance arch over the bus gate
export function busGate(span = 9) {
  const g = group();
  for (const s of [-1, 1]) { const x = s * span / 2; box(0.9, 0.35, 0.9, brick(), x, 0.175, 0, g, 0.04); box(0.65, 4.6, 0.65, cream(), x, 2.6, 0, g, 0.08); box(0.85, 0.2, 0.85, brick(), x, 4.95, 0, g, 0.04); add(new THREE.SphereGeometry(0.38, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), brick(), x, 5.05, 0, g); ball(0.07, mat('#d8a840', 0.35, 0.7), x, 5.46, 0, g); }
  box(span, 0.9, 0.35, blue(), 0, 4.45, 0, g, 0.06); panel(span - 1.2, 0.7, ['బస్ స్టేషన్ ప్రవేశం · BUS STATION ENTRY'], {bg: '#f2e6c4', fg: '#1f3a6a', both: true}, g, 0, 4.45, 0.22);
  const back = panel(span - 1.2, 0.7, ['ధన్యవాదాలు · THANK YOU, VISIT AGAIN'], {bg: '#f2e6c4', fg: '#1f3a6a'}, g, 0, 4.45, -0.22); back.rotation.y = Math.PI;
  return g;
}
// free-standing electronic board listing departures, blinking cursor row
export function bayBoard() {
  const g = group(); const draw = (on) => canvasTex(512, 320, (c) => { c.fillStyle = '#101018'; c.fillRect(0, 0, 512, 320); c.font = '700 30px BT2'; c.textBaseline = 'middle'; c.fillStyle = '#ffd23a'; c.textAlign = 'center'; c.fillText('బే · BAY   ఊరు · TO   సమయం', 256, 28); [['1', 'వరంగల్', '08:15'], ['2', 'నిజామాబాద్', '08:30'], ['3', 'ఖమ్మం', '08:45'], ['4', 'మహబూబ్‌నగర్', '09:00'], ['5', 'విజయవాడ', '09:10']].forEach((r, i) => { const y = 78 + i * 50; c.fillStyle = i === 0 && on ? '#2a4a2a' : '#181822'; c.fillRect(8, y - 22, 496, 44); c.textAlign = 'left'; c.fillStyle = '#9fe0ff'; c.fillText(r[0], 30, y); c.fillStyle = '#fff'; c.fillText(r[1], 110, y); c.fillStyle = '#ffd23a'; c.fillText(r[2], 390, y); }); });
  const a = draw(false), b = draw(true), m = new THREE.MeshStandardMaterial({map: a, emissive: '#ffffff', emissiveMap: a, emissiveIntensity: 0.75});
  for (const x of [-0.9, 0.9]) { box(0.35, 0.06, 0.45, dk(), x, 0.03, 0, g, 0.015); cyl(0.045, 0.045, 1.9, steel(), x, 0.98, 0, g, 10); }
  box(2.3, 1.5, 0.12, blue(), 0, 2.65, 0, g, 0.04); add(new THREE.PlaneGeometry(2.12, 1.32), m, 0, 2.65, 0.064, g, false); add(new THREE.PlaneGeometry(2.12, 1.32), m, 0, 2.65, -0.064, g, false).rotation.y = Math.PI;
  g.userData.update = (t) => { const tx = Math.floor(t * 2) % 2 ? b : a; m.map = m.emissiveMap = tx; };
  return g;
}
