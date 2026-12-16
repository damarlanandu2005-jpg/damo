// Library adapter (v1) for Nagu the snake (painted). By reference: the animal stays in assets3d/painted/snake.js. This wrapper only
//  - rotates it to the repo convention (nose to +x; the source faces +z),
//  - scales it to a believable size in metres (source units are cartoon units),
//  - names the actions and gives the validator its feet (probe) for the gait checks.
import {THREE} from '../../../../assets3d/painted/pkit.js';
import {createSnakePainted} from '../../../../assets3d/painted/snake.js';
const SCALE = 0.3;
const DUR = {rear_up: 2.4, hiss: 2.0, strike: 1.2};       // seconds one run of a one-shot action lasts (phase = (t % DUR) / DUR)
const ACTIONS = ['rest', 'idle', 'slither', 'rear_up', 'hiss', 'strike'];   // 'coil' exists in assets3d/painted/snake.js but failed two independent reviews (body length not convincing), so it is NOT offered
export function create(opts = {}) {
  const A = createSnakePainted(), object = new THREE.Group(), turn = new THREE.Group(); turn.rotation.y = Math.PI / 2; turn.scale.setScalar(SCALE); turn.add(A.root); object.add(turn);
  const run = (name, t, o = {}) => { if (!ACTIONS.includes(name)) throw new Error('snake_painted: no action ' + name); A.setPose(t, name, {phase: DUR[name] ? (t % DUR[name]) / DUR[name] : 0, noBlink: !o.blink, ...o}); };
  object.userData.update = (t) => A.setPose(t, 'idle', {});         // in a scene: idle with blinks
  run('rest', 0);
  return {
    object, actions: ACTIONS.slice(),
    update(t, camera) { object.userData.update(t); },
    setAction(name, t, o) { run(name, t, o); },
    probe: () => ({feet: A.feet, scale: SCALE, forward: [1, 0, 0]}),
  };
}
