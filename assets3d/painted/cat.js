import {THREE, furMat, flat, createPinkBlushMat, soleMarker, stride, groundLegs, outlinedMesh, buildTaperedTube, createGlossyEye, inkSolidMat, deterministicBlink, lerp, smoothstep, clamp} from './pkit.js';

// Mitti the cat (orange tabby), same recipe as the cow: painted fur, inverted-hull ink, setPose(t, action, opts). Faces +z, source units are cartoon units (the adapter scales to metres).
// Species actions: walk/run (diagonal-pair gait), sit, stretch, pounce, meow, scared (arched back, puffed tail), idle (breathing, tail curl, ear twitch).
export function createCatPainted() {
  const root = new THREE.Group(); root.name = 'CatRoot';
  const OR = ['#f0a34a', '#e48d34', '#c8742a'], CREAM = ['#fbefd9', '#f1e0c2', '#e0c9a2'], STRIPE = '#9a5420';
  const stripes = []; for (let i = 0; i < 9; i++) stripes.push({u: 0.05 + i * 0.11, v: 0.12, rx: 0.028, ry: 0.2}, {u: 0.08 + i * 0.11, v: 0.62, rx: 0.026, ry: 0.22});
  const fur = furMat({top: OR[0], mid: OR[1], bot: CREAM[1], seed: 21, strokes: 1300}), bodyFur = furMat({top: OR[0], mid: OR[1], bot: CREAM[0], spots: stripes, spotColor: STRIPE, seed: 23, strokes: 1500});
  const headFur = furMat({top: OR[0], mid: OR[1], bot: OR[1], spots: [{u: 0.5, v: 0.12, rx: 0.025, ry: 0.12}, {u: 0.42, v: 0.14, rx: 0.02, ry: 0.1}, {u: 0.58, v: 0.14, rx: 0.02, ry: 0.1}], spotColor: STRIPE, seed: 25});
  const tailFur = furMat({top: OR[1], mid: OR[1], bot: OR[2], spots: stripes.map((s, i) => ({u: 0.04 + i * 0.1, v: 0.5, rx: 0.03, ry: 0.5})), spotColor: STRIPE, seed: 27, strokes: 500, w: 256, h: 128});
  const legFur = furMat({top: OR[1], mid: OR[1], bot: CREAM[0], seed: 29, strokes: 500, w: 256, h: 256}), pawMat = flat(CREAM[0], 0.8, 0.2), earIn = flat('#f2a6a6', 0.7, 0.2), noseMat = flat('#e98898', 0.5, 0.2);
  const mouthDark = flat('#5e1b2c', 0.6, 0.1), whisker = flat('#fff8ec', 0.5, 0.3), blushMat = createPinkBlushMat('255,150,150', 0.45);
  const S = (g, x, y, z) => { g.scale(x, y, z); return g; };
  const limb = (r, len, mat, ol = 0.016) => { const g = new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 8, 16); g.translate(0, -len / 2, 0); return outlinedMesh(g, mat, ol); };

  // ---- legs (a cat's hind leg is longer and more bent, kept simple: same chain as the cow) ----
  const UL = 0.3, LL = 0.28, HIP_Y = 0.78;
  function buildLeg(sx, sz) {
    const hip = new THREE.Group(); hip.position.set(sx * 0.27, HIP_Y, sz * 0.56); root.add(hip);
    hip.add(limb(sz > 0 ? 0.125 : 0.15, UL + 0.06, legFur)); const mass = outlinedMesh(S(new THREE.SphereGeometry(sz > 0 ? 0.17 : 0.21, 18, 14), 1, 1.15, 1.1), bodyFur, 0.014); mass.position.set(-sx * 0.04, 0.02, 0); hip.add(mass); const knee = new THREE.Group(); knee.position.y = -UL; hip.add(knee);
    knee.add(limb(0.092, LL + 0.03, legFur, 0.014)); const foot = new THREE.Group(); foot.position.y = -LL; knee.add(foot);
    const paw = outlinedMesh(S(new THREE.SphereGeometry(0.09, 16, 12), 1, 0.65, 1.3), pawMat, 0.012); paw.position.set(0, -0.015, 0.045); foot.add(paw);
    return {hip, knee, foot, front: sz > 0, side: sx};
  }
  const legs = {FL: buildLeg(1, 1), FR: buildLeg(-1, 1), BL: buildLeg(1, -1), BR: buildLeg(-1, -1)};
  const feet = {}; for (const k of Object.keys(legs)) { const l = legs[k]; l.sole = soleMarker(l.foot); feet[k] = l.sole; l.L = l.hip.position.y - l.sole.getWorldPosition(new THREE.Vector3()).y; l.hip.position.y = l.L; }
  const BODY_Y = legs.FL.L + 0.1;

  // ---- body, tail ----
  const body = new THREE.Group(); body.position.set(0, BODY_Y, 0); root.add(body);
  body.add(outlinedMesh(S(new THREE.SphereGeometry(1, 40, 28), 0.4, 0.38, 0.82), bodyFur, 0.02));
  const bib = new THREE.Mesh(S(new THREE.SphereGeometry(0.2, 18, 14), 1, 1.1, 0.9), flat(CREAM[0], 0.8, 0.2)); bib.position.set(0, -0.12, 0.62); body.add(bib);
  const tailBase = new THREE.Group(); tailBase.position.set(0, 0.06, -0.74); body.add(tailBase);
  const tail = []; let tp = tailBase;
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.y = i === 0 ? 0 : -0.11; tp.add(g); g.add(limb(lerp(0.06, 0.045, i / 8), 0.17, tailFur, 0.01)); tail.push(g); tp = g; }
  const tailTip = outlinedMesh(new THREE.SphereGeometry(0.05, 12, 10), flat(CREAM[0], 0.8, 0.2), 0.008); tailTip.position.y = -0.17; tp.add(tailTip);

  // ---- neck + head ----
  const neck = new THREE.Group(); neck.position.set(0, 0.12, 0.62); body.add(neck);
  const nk = outlinedMesh(S(new THREE.CapsuleGeometry(0.2, 0.12, 6, 14), 1, 1, 1), fur, 0.016); nk.position.set(0, 0.1, 0.1); nk.rotation.x = 1.0; neck.add(nk);
  const head = new THREE.Group(); head.position.set(0, 0.2, 0.28); neck.add(head);
  head.add(outlinedMesh(S(new THREE.SphereGeometry(1, 36, 26), 0.36, 0.31, 0.31), headFur, 0.018));
  const muzzle = outlinedMesh(S(new THREE.SphereGeometry(0.15, 18, 14), 1.15, 0.8, 0.9), flat(CREAM[0], 0.8, 0.2), 0.01); muzzle.position.set(0, -0.1, 0.27); head.add(muzzle);
  const nose = new THREE.Mesh(S(new THREE.SphereGeometry(0.04, 10, 8), 1.2, 0.8, 0.8), noseMat); nose.position.set(0, -0.045, 0.4); head.add(nose);
  const mouth = new THREE.Group(); mouth.position.set(0, -0.15, 0.33); head.add(mouth); mouth.visible = false; mouth.add(new THREE.Mesh(S(new THREE.SphereGeometry(0.09, 14, 10), 1.1, 1, 0.6), mouthDark));
  const smile = new THREE.Mesh(buildTaperedTube(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.09, -0.12, 0.35), new THREE.Vector3(-0.04, -0.15, 0.38), new THREE.Vector3(0, -0.11, 0.39), new THREE.Vector3(0.04, -0.15, 0.38), new THREE.Vector3(0.09, -0.12, 0.35)]), 12, 6, () => 0.009, false), inkSolidMat); head.add(smile);
  const ears = [1, -1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.2, 0.26, -0.02); const o = outlinedMesh(S(new THREE.ConeGeometry(0.13, 0.26, 4), 1, 1, 0.55), fur, 0.012); o.position.y = 0.1; g.add(o); const i = new THREE.Mesh(S(new THREE.ConeGeometry(0.085, 0.17, 4), 1, 1, 0.4), earIn); i.position.set(0, 0.08, 0.035); g.add(i); head.add(g); return g; });
  const eyes = []; [1, -1].forEach((s) => { const e = createGlossyEye({radius: 0.085, irisColor: '#5aa03c', irisRing: '#1c3a10', lidMat: headFur}); e.mount.position.set(s * 0.15, 0.06, 0.27); e.mount.rotation.y = s * 0.45; head.add(e.mount); eyes.push(e);
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), blushMat); bl.position.set(s * 0.27, -0.06, 0.22); bl.rotation.y = s * 1.0; head.add(bl);
    for (let k = 0; k < 3; k++) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.3, 3, 6), whisker); w.rotation.z = Math.PI / 2 + s * (k - 1) * 0.12; w.rotation.y = s * 0.35; w.position.set(s * 0.3, -0.09 + (k - 1) * 0.028, 0.3); head.add(w); } });

  // tail chain hangs along -y: base angle pi/2 points it backward, larger lifts it up
  const R = (g, x = 0, y = 0, z = 0) => g.rotation.set(x, y, z), GAIT = {FL: 0.25, BL: 0.0, FR: 0.75, BR: 0.5};
  const box = new THREE.Box3();
  const ground = () => { root.position.y = 0; root.updateMatrixWorld(true); box.setFromObject(root); root.position.y = -box.min.y; };   // lowest point of the whole body on the floor (sit, stretch, scared)
  function setPose(t, action = 'idle', o = {}) {
    let {mouthOpen = 0, lookX = 0, lookY = 0, phase = 0, noBlink = false} = o;
    root.position.y = 0; body.position.set(0, BODY_Y, 0); R(body); body.scale.set(1, 1, 1); R(neck); R(head); R(tailBase); mouth.scale.set(1, 1, 1); tail.forEach((g) => g.scale.set(1, 1, 1));
    Object.values(legs).forEach((l) => { R(l.hip); R(l.knee); R(l.foot); l.hip.position.y = l.L; l.stance = true; l.lift = 0; });
    neck.rotation.x = -0.15; let tailSwing = Math.sin(t * 1.5) * 0.35, tailLift = 0.25, tailCurl = 0.12, earA = 0, earBack = 0, m = mouthOpen, widen = 0, blink = noBlink ? 0 : deterministicBlink(t, 0.5, 3.4), puff = 1, grounded = false;
    const plant = (l, f, duty, A, kA) => { const ff = ((f % 1) + 1) % 1, {th, kn, h} = stride(ff, duty, A, kA); l.lift = h * 0.2 * kA; l.stance = ff < duty; l.hip.rotation.x = th; l.knee.rotation.x = kn; l.foot.rotation.x = -(th + kn) * 0.5; l.hip.position.y = l.L * Math.cos(th); };
    if (action === 'idle' || action === 'rest') {
      const br = Math.sin(t * 2.4); body.position.y += br * 0.008; body.scale.set(1 + br * 0.008, 1 + br * 0.016, 1); head.rotation.y = Math.sin(t * 0.7) * 0.25; head.rotation.z = Math.sin(t * 0.9) * 0.05; earA = Math.max(0, Math.sin(t * 1.7 + 1)) ** 10 * 0.5;
    } else if (action === 'walk' || action === 'run') {
      const run = action === 'run', fr = (t + phase) * (run ? 2.2 : 1.3), duty = run ? 0.46 : 0.62, A = run ? 0.6 : 0.4, KA = run ? 1.6 : 1.2, c = fr * Math.PI * 2;
      for (const k of ['FL', 'FR', 'BL', 'BR']) { const off = run ? (k[0] === 'F' ? 0 : 0.3) + (k[1] === 'R' ? 0.06 : 0) : GAIT[k]; plant(legs[k], fr - off, duty, A, KA); }
      groundLegs(root, Object.values(legs));
      body.position.y += Math.abs(Math.sin(run ? c + 0.8 : c * 2)) * (run ? 0.13 : 0.02); body.rotation.z = Math.sin(c) * (run ? 0.03 : 0.02); body.rotation.x = run ? Math.sin(c + 0.4) * 0.16 : 0;
      neck.rotation.x = -0.15 + (run ? 0.12 : Math.sin(c * 2 - 0.8) * 0.04); head.rotation.y = Math.sin(c) * 0.05; tailSwing = Math.sin(c - 0.6) * (run ? 0.25 : 0.3); tailLift = run ? 0.1 : 0.7; if (run) { widen = 0.2; blink = 0; }
    } else if (action === 'sit') {
      const k = smoothstep(0, 0.25, clamp(phase, 0, 1)) || 1, br = Math.sin(t * 2.2);
      body.rotation.x = -0.7; body.scale.set(1 + br * 0.006, 1 + br * 0.012, 1); neck.rotation.x = 0.45; head.rotation.y = Math.sin(t * 0.6) * 0.3;
      for (const k2 of ['BL', 'BR']) { legs[k2].hip.rotation.x = -1.35; legs[k2].knee.rotation.x = 2.3; legs[k2].foot.rotation.x = -0.9; }
      for (const k2 of ['FL', 'FR']) { legs[k2].hip.rotation.x = 0.55; legs[k2].knee.rotation.x = -0.1; }
      tailLift = -0.6; tailSwing = Math.sin(t * 1.6) * 0.5; tailCurl = 0.5; earA = Math.max(0, Math.sin(t * 1.3)) ** 12 * 0.4; grounded = true;
    } else if (action === 'stretch') {
      const p = clamp(phase, 0, 1), k = smoothstep(0, 0.3, p) * (1 - smoothstep(0.8, 1, p));
      body.rotation.x = 0.3 * k; for (const k2 of ['FL', 'FR']) { legs[k2].hip.rotation.x = -1.25 * k; legs[k2].knee.rotation.x = -0.05 * k; } for (const k2 of ['BL', 'BR']) legs[k2].hip.rotation.x = 0.2 * k;
      neck.rotation.x = -0.15 + 0.1 * k; head.rotation.x = -0.25 * k; m = 0.35 * k; blink = 0.9 * k; tailLift = 1.2 * k + 0.25; tailSwing = Math.sin(t * 3) * 0.15; grounded = true;
    } else if (action === 'pounce') {
      const p = clamp(phase, 0, 1), crouch = smoothstep(0, 0.35, p) * (1 - smoothstep(0.35, 0.45, p)), air = Math.sin(clamp((p - 0.45) / 0.45, 0, 1) * Math.PI), wig = Math.sin(t * 30) * 0.03 * crouch;
      body.rotation.x = 0.2 * crouch - 0.35 * air; body.position.y -= 0.16 * crouch; body.position.x = wig; for (const l of Object.values(legs)) { l.knee.rotation.x = 0.8 * crouch + 0.3 * air; l.hip.rotation.x = (l.front ? 0.6 : -0.6) * crouch + (l.front ? -1 : 0.9) * air * 0.8; }
      neck.rotation.x = -0.15 + 0.3 * crouch - 0.3 * air; widen = 0.6 * crouch; blink = 0; tailLift = 0.2; tailSwing = Math.sin(t * 14) * 0.5 * crouch; earBack = 0.2 * air;
      root.position.y = air * 0.5; ground(); root.position.y += air * 0.5; grounded = false;
    } else if (action === 'meow') {
      const p = clamp(phase, 0, 1), up = smoothstep(0, 0.2, p) * (1 - smoothstep(0.85, 1, p)), pulse = 0.75 + Math.sin(t * 10) * 0.25;
      neck.rotation.x = -0.15 - 0.5 * up; head.rotation.x = -0.35 * up; m = up * pulse; blink = 0.7 * up; tailSwing = Math.sin(t * 4) * 0.3; earA = 0.2 * up;
    } else if (action === 'scared') {
      const sh = Math.sin(t * 30) * 0.015; body.position.y += 0.2; body.position.x = sh; body.scale.set(0.85, 1.45, 0.82); body.rotation.x = -0.05; body.rotation.y = 0.45; head.rotation.y = -0.7; head.rotation.x = 0.25;   // arched, side-on, head turned to the threat
      for (const l of Object.values(legs)) { l.hip.rotation.x = l.front ? -0.05 : 0.05; } neck.rotation.x = 0.1; head.rotation.x = 0.1; widen = 1; blink = 0; m = 0.45; earBack = 1; tailLift = 0.8; tailCurl = 0.08; puff = 2.3; tailSwing = sh * 8; grounded = true;
    } else throw new Error('cat: no action ' + action);
    ears.forEach((e, i) => { const s = i === 0 ? 1 : -1; e.rotation.z = s * (-0.25 - earBack * 0.8 + earA * 0.5); e.rotation.x = -earBack * 0.5; });
    tailBase.rotation.set(1.45 + tailLift * 0.9, 0, 0); tail.forEach((g, i) => { g.rotation.x = i === 0 ? 0 : tailCurl * 0.9; g.rotation.z = tailSwing * (0.08 + i * 0.03); g.scale.set(i === 0 ? puff : 1, 1, i === 0 ? puff : 1); });   // segments are nested: scale the first only, the rest inherit it
    if (m > 0.02) { smile.visible = false; mouth.visible = true; mouth.scale.set(0.8 + clamp(m) * 0.3, 0.3 + clamp(m) * 1.1, 1); } else { smile.visible = true; mouth.visible = false; }
    eyes.forEach((e) => e.setState({blink, widen, lookX, lookY}));
    if (grounded) ground();
  }
  setPose(0, 'idle', {noBlink: true});
  return {root, head, setPose, feet};
}
