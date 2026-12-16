#!/usr/bin/env node
// Engine C (live 3D, src/live3d) owns its shots and cameras in film.js. This records them in the common shot-plan format (authoring "engine"), straight from the running engine:
// shoot.mjs --describe plays the film headless (no rendering to video) and reports each scene's start/end, camera path and the people on their feet.
//   node tools/engines/live3d_plan.mjs <out plan.json> [--id w26_live]
// The plan then goes through the same validator, scene/shot/camera records and review tool as every other film. Coordinates are the engine's own (metres, x across, depth d).
import {execFileSync} from 'node:child_process'; import {readFileSync, writeFileSync, mkdtempSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {tmpdir} from 'node:os'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export function describeLive(id = 'w26_live', root = ROOT) {
  const tmp = join(mkdtempSync(join(tmpdir(), 'live-')), 'd.json'); execFileSync('node', ['shoot.mjs', '--describe', tmp], {cwd: join(root, 'src/live3d'), stdio: ['ignore', 'ignore', 'inherit'], timeout: 280000});
  const d = JSON.parse(readFileSync(tmp, 'utf8'));
  return {schema: 2, id, engine: 'live3d', authoring: 'engine', fps: d.fps, size: [1080, 1920], assets: [], world: {sky: '#101018', floor: '#000000', light: 'night', note: 'rooms are built by src/live3d/world.js'}, validation: {scene_records: false, shot_records: false, camera_records: false},
    scenes: d.shots.map((s) => ({id: s.id, shots: [s.id]})), shots: d.shots.map((s) => ({id: s.id, start: s.start, end: s.end, camera: s.camera, actors: s.actors.map((a) => ({...a, actions: []}))})), engine_holds: d.holds};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const a = process.argv.slice(2), out = a.find((x) => !x.startsWith('--')); if (!out) { console.error('usage: live3d_plan.mjs <out.json> [--id name]'); process.exit(2); } const p = describeLive(a.includes('--id') ? a[a.indexOf('--id') + 1] : 'w26_live'); const q = {...p}; delete q.engine_holds; writeFileSync(resolve(out), JSON.stringify(q, null, 1) + '\n'); console.log(`live3d plan: ${p.shots.length} shots, ${p.shots.at(-1).end} s -> ${out}`); }
