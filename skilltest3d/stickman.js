// The DAMO stickman in 3D: big round white head with an ink outline, bean body, thin black limbs, dot hands. Faces +z, feet on y = 0.
import {THREE, group, add, mat} from './kit.js';
const INK = '#17101a', inkM = mat(INK, 0.6), whiteM = mat('#ffffff', 0.55), backM = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
const outlined = (geo, k, x, y, z, p) => { const m = add(geo, whiteM, x, y, z, p); const o = new THREE.Mesh(geo, backM); o.scale.setScalar(k); m.add(o); return m; };
const sc = (m, x, y, z) => { m.scale.set(x, y, z); return m; };
export function stickman() {
  const root = group(), hip = group(0, 0.66, 0, root), torso = group(0, 0, 0, hip);
  outlined(new THREE.CapsuleGeometry(0.17, 0.36, 8, 16), 1.09, 0, 0.3, 0, torso);
  const head = group(0, 0.74, 0, torso);
  outlined(new THREE.SphereGeometry(0.46, 40, 28), 1.05, 0, 0.42, 0, head);
  const eyes = [-1, 1].map((s) => sc(add(new THREE.SphereGeometry(1, 14, 10), inkM, s * 0.16, 0.5, 0.41, head), 0.065, 0.1, 0.04));
  const brows = [-1, 1].map((s) => { const g = group(s * 0.15, 0.68, 0.365, head); sc(add(new THREE.SphereGeometry(1, 10, 8), inkM, 0, 0, 0, g), 0.1, 0.02, 0.025); g.rotation.x = -0.35; return g; });
  const mouth = sc(add(new THREE.SphereGeometry(1, 14, 10), inkM, 0, 0.22, 0.43, head), 0.1, 0.022, 0.03);
  const smile = add(new THREE.TorusGeometry(0.11, 0.017, 6, 16, Math.PI), inkM, 0, 0.3, 0.435, head); smile.rotation.z = Math.PI; smile.visible = false;
  const limb = (x, y, len, parent) => { const up = group(x, y, 0, parent); add(new THREE.CylinderGeometry(0.034, 0.034, len, 8), inkM, 0, -len / 2, 0, up); const lo = group(0, -len, 0, up); add(new THREE.SphereGeometry(0.04, 8, 6), inkM, 0, 0, 0, lo); add(new THREE.CylinderGeometry(0.034, 0.034, len, 8), inkM, 0, -len / 2, 0, lo); return {up, lo, len}; };
  const arms = [-1, 1].map((s) => { const a = limb(s * 0.22, 0.5, 0.3, torso); add(new THREE.SphereGeometry(0.075, 12, 8), inkM, 0, -0.3, 0, a.lo); return a; });
  const legs = [-1, 1].map((s) => { const l = limb(s * 0.1, -0.02, 0.32, hip); sc(add(new THREE.SphereGeometry(0.075, 12, 8), inkM, 0, -0.32, 0.05, l.lo), 1, 0.7, 1.5); return l; });
  const A = (v = {}) => ({sw: 0, up: 0, el: 0, bend: 0, ...v});
  root.userData.pose = (o = {}) => {
    const {walk = 0, amp = 0, bounce = 0, lean = 0, headYaw = 0, headPitch = 0, mouthOpen = 0, smile: sm = 0, lid = 0, brow = 0, raise = 0, armL, armR, hop = 0, crouch = 0} = o;
    const ph = walk * Math.PI * 2, s = Math.sin(ph);
    hip.position.y = 0.66 - crouch * 0.16 + Math.abs(s) * 0.05 * amp + hop; torso.rotation.x = lean + 0.04 * amp;
    legs.forEach((l, i) => { const k = i ? 1 : -1, w = Math.sin(ph + (i ? Math.PI : 0)); l.up.rotation.x = w * 0.95 * amp - crouch * 0.9; l.lo.rotation.x = (Math.max(0, -w) * 1.2 * amp + crouch * 1.5); });
    [armL, armR].forEach((a, i) => { const p = a ? A(a) : A({sw: -Math.sin(ph + (i ? 0 : Math.PI)) * 0.9 * amp, el: 0.2 + 0.35 * amp, up: 0.1}), k = i ? 1 : -1; arms[i].up.rotation.set(p.sw, 0, k * p.up); arms[i].lo.rotation.set(-p.el, 0, k * p.bend); });
    head.rotation.set(headPitch, headYaw, 0);
    eyes.forEach((e) => { e.scale.y = 0.1 * (1 - lid * 0.9) + 0.012; });
    brows.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * brow * 0.4; g.position.y = 0.68 + raise * 0.07; });
    smile.visible = sm > 0.1; mouth.visible = sm <= 0.1; mouth.scale.set(0.09, 0.02 + mouthOpen * 0.075, 0.03);
  };
  return root;
}
