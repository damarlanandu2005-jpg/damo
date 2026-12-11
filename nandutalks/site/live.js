// The moving characters on the gallery page: drawn live in the browser with the same rig as the films.
import {drawMani, wear, rest, act, EXPRESSIONS} from '../../assets3d/nandu/index.js';
const IDS = ['mani', 'pushpa', 'amma', 'nanna', 'vijay'];
const NAME = {mani: 'Mani', pushpa: 'Pushpa', amma: 'Amma', nanna: 'Nanna', vijay: 'Vijay'};
const MOVES = [['idle', 'Stand', 0], ['wave', 'Wave', 0], ['walk', 'Walk', 0], ['run', 'Run', 0], ['dance', 'Dance', 0], ['talk', 'Talk', 0], ['laugh', 'Laugh', 0], ['namaste', 'Namaste', 2], ['jumpshock', 'Jump', 1.8], ['think', 'Think', 0], ['cry', 'Cry', 0], ['clap', 'Clap', 0], ['thumbsup', 'Thumbs up', 2], ['facepalm', 'Facepalm', 2.4], ['pickup', 'Pick up', 2.6], ['bendover', 'Bend', 2.2], ['sit', 'Sit', 0], ['drink', 'Drink tea', 0], ['phone', 'Phone', 0], ['umbrella', 'Umbrella', 0]];
const TURNS = [['Front', {}], ['3/4 left', {yaw: -0.55}], ['3/4 right', {yaw: 0.55}], ['Side', {yaw: 1}], ['Back', {back: true}]];
const state = {who: 'mani', move: 'idle', face: null, turn: 0, since: 0};
const now = () => performance.now() / 1000;

function poseOf(move, t, seed) {
  const m = MOVES.find((x) => x[0] === move), local = m && m[2] ? t % m[2] : t;
  const p = act(move, local);
  p.blink = ((t + seed * 1.37) % 3.1) < 0.12 ? 1 : 0;
  return p;
}
function put(c, id, pose, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); drawMani(c, wear(id), pose, t); c.restore(); }
function fit(cv) { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return cv.getContext('2d'); }

const stage = document.getElementById('stage'), family = document.getElementById('family');
function drawStage(t) {
  const c = fit(stage), W = stage.width, H = stage.height; c.clearRect(0, 0, W, H);
  let p = poseOf(state.move, t - state.since, 1);
  const turn = TURNS[state.turn][1]; if (state.turn) p = {...p, ...turn};
  if (state.face) p.face = state.face;
  put(c, state.who, p, W / 2, H * 0.93, Math.min(H / 2900, W / 1800), t);
}
// the whole family together: each one makes a small move now and then
function drawFamily(t) {
  const c = fit(family), W = family.width, H = family.height; c.clearRect(0, 0, W, H);
  IDS.forEach((id, i) => {
    const slot = Math.floor((t + i * 2.3) / 3.2) % 4, u = (t + i * 2.3) % 3.2;
    let p = poseOf('idle', t, i);
    p.px = Math.sin(t * 0.7 + i * 2) * 0.8; p.tilt = Math.sin(t * 0.9 + i) * 0.035; p.dy = Math.sin(t * 2.2 + i) * 7;
    if (slot === 0 && i % 2 === 0) p = {...poseOf('wave', u, i)};
    if (slot === 2 && i % 2 === 1) p = {...poseOf('laugh', u, i)};
    put(c, id, p, W * (i + 0.5) / 5, H * 0.94, Math.min(H / 2800, W / 5 / 1250), t);
  });
}
const seen = new Map([[stage, true], [family, true]]);
if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => seen.set(e.target, e.isIntersecting))); seen.forEach((v, k) => io.observe(k)); }
function loop() { const t = now(); if (seen.get(stage)) drawStage(t); if (seen.get(family)) drawFamily(t); requestAnimationFrame(loop); }

function chips(id, list, current, pick) {
  const box = document.getElementById(id);
  list.forEach(([value, label]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', String(value === current)); b.onclick = () => { for (const o of box.children) o.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-pressed', 'true'); pick(value); }; box.append(b); });
}
chips('who', IDS.map((i) => [i, NAME[i]]), 'mani', (v) => { state.who = v; });
chips('moves', MOVES.map((m) => [m[0], m[1]]), 'idle', (v) => { state.move = v; state.since = now(); });
chips('faces', [[null, 'Own face'], ...EXPRESSIONS.map((e) => [e, e[0].toUpperCase() + e.slice(1)])], null, (v) => { state.face = v; });
chips('turns', TURNS.map((x, i) => [i, x[0]]), 0, (v) => { state.turn = v; });
loop();
