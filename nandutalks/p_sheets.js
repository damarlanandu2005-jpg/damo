// the character sheets: node shot.mjs p_sheets.js out/x.png (window.SHEET picks one, set at build time by the file name)
import {drawMani, wear, rest, act, reach, anchors, lamp, wet} from '../assets3d/nandu/index.js';
import '@fontsource/baloo-tammudu-2/700.css';
export const IDS = ['mani', 'pushpa', 'amma', 'nanna', 'vijay'];
const card = document.createElement('canvas'); card.width = card.height = 900;
// one person on its own card (as in the 3D world), then onto the sheet
export function person(c, id, pose, x, y, s, t = 1, fx) {
  const k = card.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 900, 900); k.setTransform(900 / 3100, 0, 0, 900 / 3100, 450, 900 * 2800 / 3100);
  drawMani(k, wear(id), pose, t, {ground: false}); fx?.(k, 900, 900);
  const S = s * 3100; c.drawImage(card, x - S / 2, y - S * 2800 / 3100, S, S);
}
export function sheet(w, h, title, bg, draw) {
  document.fonts.load('700 40px "Baloo Tammudu 2"', 'మణి A').then(() => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const text = (s, x, y, size = 30, col = '#2a1a20') => { c.fillStyle = col; c.font = `700 ${size}px "Baloo Tammudu 2"`; c.textAlign = 'center'; c.fillText(s, x, y); };
    text(title, w / 2, 62, 50); draw(c, text); window.png = cv.toDataURL('image/png');
  });
}
