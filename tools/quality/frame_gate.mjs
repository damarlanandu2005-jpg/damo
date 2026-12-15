#!/usr/bin/env node
// Objective visual-quality gate on rendered frames of a plan.  node tools/quality/frame_gate.mjs <plan.json> <frames_dir> [--json]
// Per sampled frame and actor: in frame, not black or blown out, has detail, a shadow darker than the nearby floor under the feet, brightness fits the world
// (characters and animals keep their own light, but never 2.5x brighter or 0.4x darker than the ground), and the whole frame is not one colour.
// Needs the frames to be rendered at the plan's size (any SCALE). Exit 1 on any FAIL.
import {readFileSync, existsSync} from 'node:fs'; import {join} from 'node:path'; import {execFileSync} from 'node:child_process'; import {createRequire} from 'node:module';
import {ROOT} from '../library/lib.mjs'; import {retrieve} from '../library/lib.mjs';
const THREE = createRequire(join(ROOT, 'tools/library/package.json'))('three');
export function gate(plan, dir, {samplesPerShot = 3} = {}) {
  const [PW, PH] = plan.size, fps = plan.fps, res = [], fails = [], cam = new THREE.PerspectiveCamera(38, PW / PH, 0.1, 100), P = (p) => { const v = new THREE.Vector3(...p).project(cam); return {x: (v.x + 1) / 2, y: (1 - v.y) / 2}; };
  const hts = {}; for (const a of plan.assets) hts[a.as] = retrieve(a.id, {version: a.version}).card.meta.size_m.max[1] * 0.85;
  for (const sh of plan.shots) for (let s = 0; s < samplesPerShot; s++) {
    const k = (s + 0.5) / samplesPerShot, t = sh.start + k * (sh.end - sh.start), n = Math.round(t * fps), f = join(dir, String(n).padStart(4, '0') + '.jpg'); if (!existsSync(f)) { res.push({shot: sh.id, frame: n, skipped: 'frame not rendered'}); continue; }
    const e = k * k * (3 - 2 * k), c = sh.camera, L = (a, b) => a.map((v, i) => v + (b[i] - v) * e); cam.position.set(...L(c.from.pos, c.to.pos)); cam.lookAt(new THREE.Vector3(...L(c.from.look, c.to.look))); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    const rects = {}, shadows = {}, meta = {};
    for (const a of sh.actors) { const p = a.move ? a.pos.map((v, i) => v + (a.move.to[i] - v) * k) : a.pos, foot = P(p), head = P([p[0], hts[a.as], p[2]]), w = Math.abs(foot.y - head.y) * 0.35;
      rects[a.as] = [foot.x - w, head.y, foot.x + w, foot.y]; rects[a.as + ':shadow'] = [foot.x - w * 3, foot.y - w * 0.3, foot.x + w * 4, foot.y + w * 0.4]; meta[a.as] = {foot, head}; }
    const out = JSON.parse(execFileSync('python3', [join(ROOT, 'tools/quality/frame_stats.py')], {input: JSON.stringify({frame: f, rects, floor: [0.05, 0.84, 0.95, 0.97]})}).toString()), row = {shot: sh.id, frame: n, t: +t.toFixed(2), actors: {}}; res.push(row);
    const bad = (m) => fails.push(`${sh.id} frame ${n}: ${m}`);
    if (out._frame.near_mean_share > 0.9) bad(`scene is nearly one colour (${(out._frame.near_mean_share * 100).toFixed(0)}% of pixels near the average)`);
    for (const a of sh.actors) {
      const r = out[a.as], sh_ = out[a.as + ':shadow'], m = meta[a.as], floor = out._floor.luma, sr = sh_.shadow_share;   // share of floor-coloured pixels clearly darker than the floor beside them row.actors[a.as] = {luma: +r.luma.toFixed(1), std: +r.std.toFixed(1), shadow_share: +sr.toFixed(3), vs_floor: +(r.luma / floor).toFixed(2)};
      if (m.head.x < 0 || m.head.x > 1 || m.foot.y > 1 || m.head.y < 0) { bad(`${a.as} is outside the picture`); continue; }
      if (r.luma < 40) bad(`${a.as} is too dark (luma ${r.luma.toFixed(0)})`); if (r.luma > 225) bad(`${a.as} is blown out (luma ${r.luma.toFixed(0)})`); if (r.std < 10) bad(`${a.as} has no detail (std ${r.std.toFixed(1)})`);
      if (!(sr >= 0.01)) bad(`${a.as} has no visible shadow near the feet (${(sr * 100).toFixed(1)}% shadow pixels, needs at least 1%)`);
      if (r.luma / floor > 2.5 || r.luma / floor < 0.4) bad(`${a.as} brightness does not fit the world (${(r.luma / floor).toFixed(2)} x the floor)`);
    }
  }
  return {frames: res, fails};
}
if (process.argv[1].endsWith('frame_gate.mjs')) {
  const [pf, dir, ...o] = process.argv.slice(2); if (!pf || !dir) { console.error('usage: frame_gate.mjs <plan.json> <frames_dir> [--json]'); process.exit(2); }
  const r = gate(JSON.parse(readFileSync(pf, 'utf8')), dir); if (o.includes('--json')) console.log(JSON.stringify(r, null, 1)); else { for (const x of r.frames) console.log(x.skipped ? `skip ${x.shot} ${x.frame}` : `${x.shot} f${x.frame} ${JSON.stringify(x.actors)}`); r.fails.forEach((m) => console.log('FAIL', m)); console.log(r.fails.length ? `${r.fails.length} FAIL` : 'PASS'); }
  process.exit(r.fails.length ? 1 : 0);
}
