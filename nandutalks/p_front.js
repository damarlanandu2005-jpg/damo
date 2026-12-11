// each of the five alone on a clear canvas (for matching against the sheet)
import {drawMani, wear, rest} from '../assets3d/nandu/index.js';
const ids = ['mani', 'pushpa', 'amma', 'nanna', 'vijay'], W = 1400, H = 2900;
const cv = document.createElement('canvas'); cv.width = W * ids.length; cv.height = H; const c = cv.getContext('2d');
ids.forEach((id, i) => { c.save(); c.translate(W * i + W / 2, H - 150); drawMani(c, wear(id), rest(), 0, {ground: false}); c.restore(); });
window.png = cv.toDataURL('image/png');
