// Entry for the SHARED renderer (tools/render3d/render.mjs station3d ...): the page contract is window.done, window.TOTAL, window.FPS and window.frame(t).
// film.js (unchanged) already defines window.frame and window.ready; this file only adds the rest. Hyderabad's own render.mjs and workflow keep working as before.
import './scale_param.js';
import './film.js';
import {DURATION} from './path.js';
window.FPS = 30; window.TOTAL = Math.round(DURATION * 30);
const wait = setInterval(() => { if (window.ready) { window.done = true; clearInterval(wait); } }, 50);
