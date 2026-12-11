import {rest, EXPRESSIONS} from '../assets3d/nandu/index.js';
import {sheet, person, IDS} from './p_sheets.js';
const W = 330, cols = EXPRESSIONS.length / 2;
sheet(cols * W + 60, 2 * IDS.length * 330 + 120, 'Expressions', '#fdf0dc', (c, text) => IDS.forEach((id, r) => EXPRESSIONS.forEach((e, i) => {
  const x = 30 + (i % cols) * W + W / 2, y = 100 + r * 660 + Math.floor(i / cols) * 330;
  c.save(); c.beginPath(); c.roundRect(x - W / 2 + 6, y, W - 12, 285, 22); c.fillStyle = '#fff'; c.fill(); c.clip(); person(c, id, rest({face: e}), x, y + 575, 0.235); c.restore(); text(e, x, y + 318, 28);
})));
