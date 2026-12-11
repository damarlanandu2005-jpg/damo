import {rest, wear} from '../assets3d/nandu/index.js';
import {sheet, person, IDS} from './p_sheets.js';
const V = [['front', {}], ['3/4 right', {yaw: 0.55}], ['side right', {yaw: 1}], ['side left', {yaw: -1}], ['3/4 left', {yaw: -0.55}], ['back', {back: true}]];
sheet(2400, 2860, 'మణి కుటుంబం — five characters, every side', '#fdf0dc', (c, text) => IDS.forEach((id, r) => {
  V.forEach(([n, o], i) => { person(c, id, rest(o), 220 + i * 392, 650 + r * 530, 0.185); if (r === 0) text(n, 220 + i * 392, 122); });
  text(`${wear(id).te} · ${wear(id).en}`, 130, 200 + r * 530, 32, '#c62a2c');
}));
