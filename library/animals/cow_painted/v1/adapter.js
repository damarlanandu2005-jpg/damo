// Library adapter (v1) for Bella the cow (painted). By reference: the animal stays in assets3d/painted/cow.js. This wrapper only
//  - rotates it to the repo convention (nose to +x; the source faces +z),
//  - scales it to a believable size in metres (source units are cartoon units),
//  - names the actions and gives the validator its feet (probe) for the gait checks.
import {THREE} from '../../../../assets3d/painted/pkit.js';
import {createCowPainted} from '../../../../assets3d/painted/cow.js';
const SCALE = 0.6;
const DUR = {moo: 2.4, graze: 2.4, hop: 1.6, lookBack: 1.8};       // seconds one run of a one-shot action lasts (phase = (t % DUR) / DUR)
const ACTIONS = ['rest', 'idle', 'walk', 'run', 'moo', 'graze', 'hop', 'lookBack', 'buck', 'scared'];
export function create(opts = {}) {
  const A = createCowPainted(), object = new THREE.Group(), turn = new THREE.Group(); turn.rotation.y = Math.PI / 2; turn.scale.setScalar(SCALE); turn.add(A.root); object.add(turn);
  const run = (name, t, o = {}) => { if (!ACTIONS.includes(name)) throw new Error('cow_painted: no action ' + name); A.setPose(t, name, {phase: DUR[name] ? (t % DUR[name]) / DUR[name] : 0, noBlink: !o.blink, ...o}); };
  object.userData.update = (t) => A.setPose(t, 'idle', {});         // in a scene: idle with blinks
  run('rest', 0);
  return {
    object, actions: ACTIONS.slice(),
    update(t, camera) { object.userData.update(t); },
    setAction(name, t, o) { run(name, t, o); },
    probe: () => ({feet: A.feet, scale: SCALE, forward: [1, 0, 0]}),
  };
}
