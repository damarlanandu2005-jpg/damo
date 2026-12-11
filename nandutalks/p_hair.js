import {rest} from '../assets3d/nandu/index.js';
import {sheet, person} from './p_sheets.js';
sheet(2000, 900, 'Mani hair', '#fdf0dc', (c, text) => [['front', {}], ['3/4', {yaw: 0.55}], ['side', {yaw: 1}], ['back', {back: true}]].forEach(([n, o], i) => { c.save(); c.beginPath(); c.rect(i * 500, 90, 500, 760); c.clip(); person(c, 'mani', rest(o), 250 + i * 500, 1180, 0.4); c.restore(); text(n, 250 + i * 500, 880); }));
