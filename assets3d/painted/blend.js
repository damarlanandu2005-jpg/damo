// Easing between actions. setAction(name, t) is a pure pose function, so a blend is: pose A, record every node's transform, pose B, record, then mix.
// usage: const b = makeBlender(inst.object, inst.setAction); b.apply('walk', tw, 'rest', 0, k)   // k 0 = all first action, 1 = all second
import {THREE} from './pkit.js';
export function makeBlender(object, setAction) {
  const nodes = []; object.traverse((o) => nodes.push(o));
  const grab = () => nodes.map((o) => ({p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone()}));
  const smooth = (k) => k * k * (3 - 2 * k);
  return {
    apply(a, ta, b, tb, k) {
      const e = smooth(Math.min(1, Math.max(0, k)));
      setAction(a, ta); const A = grab(); setAction(b, tb); const B = grab();
      nodes.forEach((o, i) => { o.position.lerpVectors(A[i].p, B[i].p, e); o.quaternion.slerpQuaternions(A[i].q, B[i].q, e); o.scale.lerpVectors(A[i].s, B[i].s, e); });
      object.updateMatrixWorld(true);
    },
    // ramp(from, to, t0, dur, t): action to play at time t when switching at t0 over dur seconds (both actions keep running on the shared clock)
    ramp(from, to, t0, dur, t) { this.apply(from, t, to, t, (t - t0) / dur); },
  };
}
