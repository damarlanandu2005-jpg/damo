// Ellie the elephant and the little monkey. Both face +z and stand on y = 0. pose() is a pure function of its numbers.
import {THREE, mat, add, group} from './kit.js';
const sph = (r, ws = 20, hs = 14) => new THREE.SphereGeometry(r, ws, hs);
const SKIN = '#7b93b0', SKIN2 = '#667f9e', PINK = '#e0a4ac', CREAM = '#f4ecd8', INK = '#1a1620';
const std = (c, r = 0.85, extra) => new THREE.MeshStandardMaterial({color: c, roughness: r, ...extra});
const sc = (m, x, y, z) => { m.scale.set(x, y, z); return m; };

export function elephant() {
  const root = group(), body = group(0, 0, 0, root), skin = std(SKIN, 0.62);
  sc(add(sph(1, 28, 20), skin, 0, 1.5, -0.05, body), 0.95, 0.88, 1.32);
  sc(add(sph(0.7, 20, 14), skin, 0, 1.95, 0.35, body), 0.95, 0.55, 0.9); sc(add(sph(0.8, 20, 14), skin, 0, 1.15, -0.05, body), 0.95, 0.55, 1.2);
  // legs
  const legs = [];
  for (const [x, z] of [[0.52, 0.78], [-0.52, 0.78], [0.52, -0.82], [-0.52, -0.82]]) {
    const hip = group(x, 1.2, z, body); add(new THREE.CylinderGeometry(0.36, 0.27, 1.2, 16), skin, 0, -0.6, 0, hip); add(sph(0.37, 16, 12), skin, 0, 0, 0, hip); add(sph(0.3, 12, 8), skin, 0, -0.5, 0.02, hip);
    const foot = add(new THREE.CylinderGeometry(0.33, 0.39, 0.2, 18), std(SKIN2), 0, -1.1, 0.03, hip); { const an = add(new THREE.TorusGeometry(0.29, 0.02, 6, 18), std(SKIN2), 0, -0.98, 0, hip); an.rotation.x = Math.PI / 2; }
    for (const k of [-1, 0, 1]) sc(add(sph(0.08, 8, 6), std(CREAM, 0.6), k * 0.16, -1.12, 0.36, hip), 1, 0.7, 0.8);
    legs.push(hip);
  }
  // tail
  const tail = group(0, 2.0, -1.32, body); add(new THREE.CylinderGeometry(0.06, 0.035, 0.9, 8), skin, 0, -0.45, 0, tail); sc(add(sph(0.14, 12, 8), std('#3d4658'), 0, -1.0, 0, tail), 1, 1.9, 1);
  // head
  const head = group(0, 1.95, 1.12, body); head.scale.setScalar(1.18);
  sc(add(sph(0.74, 28, 20), skin, 0, 0, 0, head), 1, 1.02, 0.95);
  for (const s of [-1, 1]) sc(add(sph(0.26, 14, 10), skin, s * 0.3, -0.12, 0.3, head), 1, 1.0, 0.85);
  // forehead bump
  sc(add(sph(0.5, 16, 12), skin, 0, 0.3, -0.12, head), 1, 0.8, 0.9);
  // ears
  const ears = [];
  for (const s of [-1, 1]) {
    const hinge = group(s * 0.55, 0.28, -0.12, head);
    const outer = sc(add(sph(1, 24, 16), skin, s * 0.62, -0.38, -0.08, hinge), 0.11, 0.98, 0.8);
    sc(add(sph(1, 20, 14), std(PINK, 0.9), s * 0.62 + s * 0.0, -0.42, 0.0, hinge), 0.115, 0.76, 0.6).position.z = 0.0;
    ears.push({hinge, s});
  }
  // eyes
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = group(s * 0.31, 0.2, 0.58, head);
    sc(add(sph(0.155, 16, 12), std('#ffffff', 0.4), 0, 0, 0, eg), 1, 1, 0.75);
    const pupil = add(sph(0.085, 12, 8), std(INK, 0.3), 0, 0, 0.085, eg); 
    const lid = sc(add(sph(0.15, 14, 10), skin, 0, 0.3, 0.03, eg), 1.05, 1, 0.55);
    const brow = (() => { const bg = group(0, 0.2, 0.05, eg); const b = add(new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), std(SKIN2), 0, 0, 0, bg); b.rotation.z = Math.PI / 2; return bg; })();
    eyes.push({eg, pupil, lid, brow, s});
  }
  // trunk: seven segments, each rotated a little more
  const trunkRoot = group(0, -0.02, 0.62, head), segs = [];
  let parent = trunkRoot;
  for (let i = 0; i < 8; i++) {
    const r0 = 0.25 - i * 0.02, len = 0.27, g = group(0, i ? -len : 0, 0, parent);
    add(new THREE.CylinderGeometry(r0, r0 - 0.022, len + 0.02, 14), skin, 0, -len / 2, 0, g); if (i % 2 === 1) { const ring = add(new THREE.TorusGeometry(r0 - 0.012, 0.014, 6, 16), skin, 0, -len * 0.5, 0, g); ring.rotation.x = Math.PI / 2; }
    segs.push(g); parent = g;
  }
  sc(add(sph(0.14, 12, 8), std(SKIN2), 0, -0.26, 0.03, segs[7]), 1, 0.8, 1);
  // tusks
  for (const s of [-1, 1]) { const tg = group(s * 0.4, -0.38, 0.5, head); tg.rotation.set(1.95, 0, -s * 0.3); add(new THREE.ConeGeometry(0.075, 0.42, 12), std(CREAM, 0.5), 0, 0.2, 0, tg); const tip = group(0, 0.4, 0, tg); tip.rotation.x = -0.55; add(new THREE.ConeGeometry(0.06, 0.3, 12), std(CREAM, 0.5), 0, 0.13, 0, tip); }
  // mouth
  const mouth = sc(add(sph(0.2, 12, 8), std('#3a1420', 0.5), 0, -0.45, 0.5, head), 1, 0.02, 0.7);
  const smiles = [-1, 1].map((s) => { const a = add(new THREE.TorusGeometry(0.13, 0.022, 6, 14, Math.PI), std('#2a1620', 0.6), s * 0.3, -0.36, 0.62, head); a.rotation.set(0.15, s * 0.5, Math.PI + s * 0.35); a.visible = false; return a; });
  root.userData.pose = (o = {}) => {
    const {smile = 0, walk = 0, amp = 0, bounce = 0, trunk = 0.12, curl = 0, ear = 0.2, lid = 0, brow = 0, mouthOpen = 0, headYaw = 0, headPitch = 0, lean = 0, hop = 0, tailSwing = 0, look = [0, 0], trunkSide = 0, legsUp = 0} = o;
    const ph = walk * Math.PI * 2;
    legs.forEach((l, i) => { const dir = (i === 0 || i === 3) ? 1 : -1; l.rotation.x = Math.sin(ph) * dir * amp * 0.65 - legsUp * (i < 2 ? 0.9 : 0.5); l.position.y = 1.2 + Math.max(0, Math.cos(ph) * dir) * amp * 0.07 + (legsUp ? 0.02 : 0); });
    body.position.y = Math.abs(Math.sin(ph)) * amp * 0.045 + hop + bounce * Math.sin(walk * 6.28 * 0.5) * 0.02;
    body.rotation.x = lean; body.rotation.z = Math.sin(ph) * amp * 0.035;
    head.rotation.set(headPitch, headYaw, Math.sin(ph) * amp * 0.03);
    tail.rotation.z = Math.sin(ph * 0.5 + 1) * (0.25 + tailSwing); tail.rotation.x = 0.1 + tailSwing * 0.3;
    // trunk: curl is an extra bend so it can tuck or trumpet; trunk = 0 hangs, 1 reaches up
    const total = -(0.05 + trunk * 2.9) + curl;
    segs.forEach((g, i) => { g.rotation.x = total / 8 * (i === 0 ? 1.2 : 1) + (i === 0 ? -0.6 : 0.07) * (1 - trunk) + Math.sin(ph * 0.5 + i * 0.5) * 0.04 * (1 - trunk); g.rotation.z = trunkSide / 8 + Math.sin(ph * 0.5 - i * 0.6) * amp * 0.03; });
    ears.forEach(({hinge, s}) => { hinge.rotation.y = s * (0.35 + ear * 0.95) ; hinge.rotation.z = s * Math.sin(ph * 2.0 + 0.4) * 0.16 * amp; });
    eyes.forEach(({eg, pupil, lid: ld, brow: br, s}) => { ld.visible = false; eg.scale.y = 1 - lid * 0.7; pupil.position.x = look[0] * 0.05; pupil.position.y = look[1] * 0.05; br.position.y = 0.2 + Math.max(0, brow) * 0.05 - Math.max(0, -brow) * 0.0; br.rotation.z = s * -brow * 0.45; });
    smiles.forEach((a) => { a.visible = smile > 0.1; }); mouth.scale.set(1, 0.02 + mouthOpen * 0.9, 0.7); mouth.position.y = -0.45 - mouthOpen * 0.15;
  };
  root.userData.headHeight = 2.7;
  root.userData.pose({});
  return root;
}

export function monkey() {
  const root = group(), body = group(0, 0, 0, root), fur = std('#8a5a2e', 0.9), face = std('#ecc29a', 0.8), dark = std('#5a3a1c', 0.9);
  const hip = group(0, 0.43, 0, body);
  sc(add(sph(0.2, 16, 12), fur, 0, 0.17, 0, hip), 0.95, 1.2, 0.85);
  sc(add(sph(0.15, 16, 12), std('#c99560', 0.85), 0, 0.13, 0.1, hip), 0.85, 1.0, 0.7);
  const headG = group(0, 0.5, 0.02, hip);
  add(sph(0.2, 20, 14), fur, 0, 0, 0, headG);
  sc(add(sph(0.16, 20, 14), face, 0, -0.02, 0.13, headG), 1, 0.95, 0.62);
  sc(add(sph(0.085, 14, 10), face, 0, -0.07, 0.205, headG), 1, 0.8, 0.8);
  for (const s of [-1, 1]) { add(sph(0.075, 10, 8), fur, s * 0.21, 0.02, -0.01, headG); sc(add(sph(0.05, 8, 6), std('#e8a890'), s * 0.225, 0.02, 0.0, headG), 0.5, 1, 1); }
  const eyes = [];
  for (const s of [-1, 1]) { const e = group(s * 0.075, 0.05, 0.2, headG); add(sph(0.05, 10, 8), std('#fff', 0.4), 0, 0, 0, e); const p = add(sph(0.026, 8, 6), std(INK, 0.3), 0, 0, 0.034, e); const lid = sc(add(sph(0.056, 10, 8), face, 0, 0.1, 0.0, e), 1, 1, 0.8); eyes.push({e, p, lid}); }
  const mouth = sc(add(sph(0.06, 10, 8), std('#4a1620', 0.5), 0, -0.11, 0.2, headG), 1, 0.05, 0.4);
  const smile = add(new THREE.TorusGeometry(0.05, 0.007, 6, 16, Math.PI), std(INK), 0, -0.085, 0.215, headG); smile.rotation.z = Math.PI;
  // arms and legs hang from pivots
  const limb = (x, y, z, len, r, m, par, fz = 0.3) => { const g = group(x, y, z, par); add(new THREE.CylinderGeometry(r * 1.15, r * 0.8, len, 12), m, 0, -len / 2, 0, g); add(sph(r * 1.15, 12, 8), m, 0, 0, 0, g); const hand = sc(add(sph(r * 1.5, 12, 8), face, 0, -len - r * 0.3, r * fz, g), 1, 0.9, 1.25); return g; };
  const armL = limb(0.21, 0.3, 0, 0.36, 0.05, fur, hip), armR = limb(-0.21, 0.3, 0, 0.36, 0.05, fur, hip);
  const legL = limb(0.1, 0.02, 0, 0.36, 0.065, fur, hip, 1.6), legR = limb(-0.1, 0.02, 0, 0.36, 0.065, fur, hip, 1.6);
  // tail
  const tailSegs = []; let par = group(0, 0.05, -0.15, hip);
  for (let i = 0; i < 7; i++) { const g = group(0, 0, i ? -0.1 : 0, par); { const rr = 0.034 - i * 0.002, c = add(new THREE.CylinderGeometry(rr, rr - 0.002, 0.13, 10), fur, 0, 0, -0.05, g); c.rotation.x = Math.PI / 2; add(sph(rr, 8, 6), fur, 0, 0, -0.115, g); } tailSegs.push(g); par = g; }
  root.userData.pose = (o = {}) => {
    const {walk = 0, amp = 0, armA = [0, 0], armB = [0, 0], legA = 0, legB = 0, mouthOpen = 0, smileOn = 1, lid = 0, tailCurl = 1.2, lean = 0, headYaw = 0, headPitch = 0, sit = 0, bounce = 0, look = [0, 0]} = o;
    const ph = walk * Math.PI * 2;
    armL.rotation.set(armA[0] + Math.sin(ph) * amp * 0.7, 0, armA[1]); armR.rotation.set(armB[0] - Math.sin(ph) * amp * 0.7, 0, armB[1]);
    legL.rotation.set(legA - Math.sin(ph) * amp * 0.7 - sit * 1.4, 0, 0); legR.rotation.set(legB + Math.sin(ph) * amp * 0.7 - sit * 1.4, 0, 0);
    hip.position.y = 0.43 - sit * 0.22 + bounce + Math.abs(Math.sin(ph)) * amp * 0.03; hip.rotation.x = lean; headG.rotation.set(headPitch - lean * 0.6, headYaw, 0);
    mouth.scale.set(1, 0.05 + mouthOpen * 1.0, 0.4); mouth.position.y = -0.11 - mouthOpen * 0.03; smile.visible = mouthOpen < 0.15 && smileOn > 0;
    tailSegs.forEach((g, i) => { g.rotation.x = -tailCurl * 0.22 + 0.05; g.rotation.y = Math.sin(ph * 0.5 + i * 0.5) * 0.12; });
    eyes.forEach(({e, p, lid: ld}) => { ld.visible = false; e.scale.y = Math.max(0.12, 1 - lid * 0.9); p.position.x = look[0] * 0.02; p.position.y = look[1] * 0.02; });
  };
  root.userData.pose({});
  return root;
}
