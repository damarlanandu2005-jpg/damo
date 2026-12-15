// Library adapter (v1) for Bolo the elephant (painted). By reference: the animal stays in assets3d/painted/elephant.js. This wrapper only
//  - rotates it to the repo convention (nose to +x; the source faces +z),
//  - scales it to a believable size in metres (source units are cartoon units),
//  - names the actions and gives the validator its feet (probe) for the gait checks.
import {THREE} from '../../../../assets3d/painted/pkit.js';
import {createElephantPainted} from '../../../../assets3d/painted/elephant_v2.js';
const SCALE = 0.8;
const DUR = {trumpet: 2.0, lookBack: 1.8};       // seconds one run of a one-shot action lasts (phase = (t % DUR) / DUR)
const ACTIONS = ['rest', 'idle', 'walk', 'run', 'trumpet', 'hop', 'scared', 'lookBack'];
export function create(opts = {}) {
  const A = createElephantPainted(), object = new THREE.Group(), turn = new THREE.Group(); turn.rotation.y = Math.PI / 2; turn.scale.setScalar(SCALE); turn.add(A.root); object.add(turn);
  const run = (name, t, o = {}) => { if (!ACTIONS.includes(name)) throw new Error('elephant_painted: no action ' + name); A.setPose(t, name, {phase: DUR[name] ? (t % DUR[name]) / DUR[name] : 0, noBlink: !o.blink, ...o}); };
  object.userData.update = (t) => A.setPose(t, 'idle', {});         // in a scene: idle with blinks
  run('rest', 0);
  return {
    object, actions: ACTIONS.slice(),
    update(t, camera) { object.userData.update(t); },
    setAction(name, t, o) { run(name, t, o); },
    probe: () => ({feet: A.feet, scale: SCALE, forward: [1, 0, 0]}),
  };
}
