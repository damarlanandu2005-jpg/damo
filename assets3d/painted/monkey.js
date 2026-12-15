import {THREE, furMat, paint, flat, createPinkBlushMat, soleMarker, stride, groundLegs, outlinedMesh, buildTaperedTube, createGlossyEye, inkSolidMat, deterministicBlink, lerp, smoothstep, clamp} from './pkit.js';

// Mango the monkey, same recipe as createEllie(): toon materials, inverted-hull ink, setPose(t, action, opts).
export function createMonkeyPainted() {
  const root = new THREE.Group(); root.name = 'MonkeyRoot';
  // painted materials (weaver-bird method)
  const fur = furMat({top: '#cf9355', mid: '#b9763c', bot: '#8d5429', seed: 21, strokes: 1100}), furDark = furMat({top: '#a2622f', mid: '#8f5428', bot: '#704019', seed: 23, strokes: 300, w: 128, h: 128});
  const creamMat = furMat({top: '#fbe8c8', mid: '#f4d9ae', bot: '#e3c08c', seed: 25, strokes: 700});
  const earInMat = paint(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.6); g.addColorStop(0, '#f7c4ae'); g.addColorStop(1, '#e79c84'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const nailMat = flat('#6b4224', 0.5, 0.1), mouthDarkMat = flat('#5e1b2c', 0.6, 0.1), tongueMat = flat('#ff7a98', 0.5, 0.18), bananaMat = paint(128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#f6cf2c'); g.addColorStop(0.5, '#ffe45a'); g.addColorStop(1, '#e0ae1a'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const blushMat = createPinkBlushMat('255,120,120', 0.5);
  const S = (g, x, y, z) => g.scale(x, y, z);
  const limb = (r, len, mat, ol = 0.02) => { const g = new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 8, 18); g.translate(0, -len / 2, 0); return outlinedMesh(g, mat, ol); };

  // ---- legs (hip -> knee -> foot) ----
  const LT = 0.40, LS = 0.40, HIP_Y = 0.88;
  function buildLeg(side) {
    const hip = new THREE.Group(); hip.position.set(side * 0.27, HIP_Y, 0);
    hip.add(limb(0.15, LT + 0.06, fur));
    const knee = new THREE.Group(); knee.position.y = -LT; hip.add(knee);
    knee.add(limb(0.125, LS + 0.04, fur));
    const foot = new THREE.Group(); foot.position.y = -LS; knee.add(foot);
    const sole = outlinedMesh(S(new THREE.SphereGeometry(0.15, 18, 12), 1.0, 0.55, 1.55), creamMat, 0.016); sole.position.set(0, -0.0, 0.1); foot.add(sole);
    for (let i = -1; i <= 1; i++) { const toe = outlinedMesh(new THREE.SphereGeometry(0.045, 8, 8), furDark, 0.01); toe.position.set(i * 0.07, -0.03, 0.27); foot.add(toe); }
    return {hip, knee, foot};
  }
  const legL = buildLeg(1), legR = buildLeg(-1);
  root.add(legL.hip, legR.hip);
  for (const l of [legL, legR]) { l.sole = soleMarker(l.foot); l.L = l.hip.position.y - l.sole.getWorldPosition(new THREE.Vector3()).y; l.hip.position.y = l.L; }

  // ---- body ----
  const body = new THREE.Group(); body.position.set(0, 1.1, 0); root.add(body);
  const torsoGeo = new THREE.SphereGeometry(0.6, 30, 24); S(torsoGeo, 0.95, 1.0, 0.82);
  body.add(outlinedMesh(torsoGeo, fur, 0.024));
  const belly = new THREE.Mesh(S(new THREE.SphereGeometry(0.5, 24, 18), 0.82, 0.92, 0.5), creamMat); belly.position.set(0, -0.04, 0.3); belly.receiveShadow = true; body.add(belly);
  // tail: a chain of segments that curls
  const tailBase = new THREE.Group(); tailBase.position.set(0, -0.3, -0.42); body.add(tailBase);
  const tailSegs = []; let tp = tailBase;
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.y = i === 0 ? 0 : -0.13; tp.add(g); const r = lerp(0.065, 0.04, i / 8); const m = limb(r, 0.21, fur, 0.012); g.add(m); tailSegs.push(g); tp = g; }

  // ---- head ----
  const neck = new THREE.Group(); neck.position.set(0, 0.52, 0.1); body.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.05); neck.add(head);
  const skullGeo = new THREE.SphereGeometry(0.6, 36, 28); S(skullGeo, 1.04, 0.96, 0.98);
  head.add(outlinedMesh(skullGeo, fur, 0.024));
  // cream face mask: two lobes + muzzle
  const lobeGeo = S(new THREE.SphereGeometry(0.33, 22, 16), 1.0, 0.95, 0.5);
  [1, -1].forEach((s) => { const l = new THREE.Mesh(lobeGeo, creamMat); l.position.set(s * 0.2, 0.06, 0.47); l.rotation.y = s * 0.28; l.receiveShadow = true; head.add(l); });
  const muzzle = outlinedMesh(S(new THREE.SphereGeometry(0.3, 24, 18), 1.05, 0.78, 0.75), creamMat, 0.016); muzzle.position.set(0, -0.2, 0.5); head.add(muzzle);
  [1, -1].forEach((s) => { const n = new THREE.Mesh(S(new THREE.SphereGeometry(0.03, 8, 8), 1.2, 0.8, 0.6), nailMat); n.position.set(s * 0.065, -0.1, 0.7); head.add(n); });
  // hair tuft
  for (let h = -1; h <= 1; h++) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(h * 0.07, 0.56, 0.12), new THREE.Vector3(h * 0.11, 0.7, 0.18), new THREE.Vector3(h * 0.17, 0.78, 0.26)]); head.add(new THREE.Mesh(buildTaperedTube(c, 8, 6, (u) => lerp(0.032, 0.006, u), true), furDark)); }
  // ears
  const ears = [1, -1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.6, 0.02, -0.02);
    const o = outlinedMesh(S(new THREE.SphereGeometry(0.3, 24, 18), 0.42, 1, 1), fur, 0.02); g.add(o);
    const i = new THREE.Mesh(S(new THREE.SphereGeometry(0.22, 20, 14), 0.4, 1, 1), earInMat); i.position.x = s * 0.07; g.add(i);
    g.rotation.y = s * 0.3; head.add(g); return g;
  });
  // mouth + eyes + brows + blush
  const smile = new THREE.Mesh(buildTaperedTube(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, -0.28, 0.62), new THREE.Vector3(-0.1, -0.34, 0.69), new THREE.Vector3(0, -0.36, 0.7), new THREE.Vector3(0.1, -0.34, 0.69), new THREE.Vector3(0.2, -0.28, 0.62)]), 14, 7, (u) => 0.02 * Math.sin(u * Math.PI * 0.85 + 0.2), false), inkSolidMat); head.add(smile);
  const openMouth = new THREE.Group(); openMouth.position.set(0, -0.34, 0.62); head.add(openMouth); openMouth.visible = false;
  openMouth.add(outlinedMesh(S(new THREE.SphereGeometry(0.2, 16, 12), 1.15, 0.95, 0.5), mouthDarkMat, 0.014, {castShadow: false}));
  const tongue = new THREE.Mesh(S(new THREE.SphereGeometry(0.12, 14, 10), 1.1, 0.45, 0.7), tongueMat); tongue.position.set(0, -0.08, 0.05); openMouth.add(tongue);
  const eyes = [], brows = [];
  [1, -1].forEach((s) => {
    const e = createGlossyEye({radius: 0.17, irisColor: '#5a3114', irisRing: '#1e0f06', lidMat: creamMat});
    e.mount.position.set(s * 0.21, 0.1, 0.62); e.mount.rotation.y = s * 0.28; head.add(e.mount); eyes.push(e);
    const bm = new THREE.Group(); bm.position.set(s * 0.2, 0.34, 0.6); bm.rotation.y = s * 0.28; bm.rotation.x = -0.2;
    bm.add(new THREE.Mesh(buildTaperedTube(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1, -0.01, 0), new THREE.Vector3(0, 0.03, 0.01), new THREE.Vector3(0.1, -0.012, 0)]), 10, 6, (u) => 0.024 * Math.sin(u * Math.PI * 0.8 + 0.3), false), nailMat));
    head.add(bm); brows.push({mount: bm, side: s, baseY: 0.34});
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), blushMat); bl.position.set(s * 0.44, -0.12, 0.58); bl.rotation.y = s * 0.8; head.add(bl);
  });

  // ---- arms (shoulder -> elbow -> hand) ----
  const AU = 0.46, AF = 0.46;
  function buildArm(side) {
    const sh = new THREE.Group(); sh.position.set(side * 0.55, 0.42, 0.02); body.add(sh);
    sh.add(limb(0.12, AU + 0.05, fur));
    const el = new THREE.Group(); el.position.y = -AU; sh.add(el);
    el.add(limb(0.1, AF + 0.04, fur));
    const hand = new THREE.Group(); hand.position.y = -AF - 0.02; el.add(hand);
    const palm = outlinedMesh(S(new THREE.SphereGeometry(0.115, 16, 12), 1, 1.05, 0.8), creamMat, 0.014); hand.add(palm);
    for (let i = -1; i <= 1; i++) { const f = outlinedMesh(S(new THREE.SphereGeometry(0.04, 8, 8), 1, 1.7, 1), furDark, 0.009); f.position.set(i * 0.06, -0.14, 0.03); hand.add(f); }
    return {sh, el, hand};
  }
  const armL = buildArm(1), armR = buildArm(-1);
  // banana in the right hand
  const banana = new THREE.Group(); banana.visible = false; armR.hand.add(banana); const bananaRest = {p: banana.position.clone(), r: banana.rotation.clone()};
  banana.add(outlinedMesh(buildTaperedTube(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.12, 0.06), new THREE.Vector3(0.0, 0.1, 0.17), new THREE.Vector3(0, 0.3, 0.14), new THREE.Vector3(0, 0.44, 0.04)]), 14, 10, (u) => 0.075 * Math.sin(u * Math.PI * 0.9 + 0.15) + 0.012, true), bananaMat, 0.01));

  const R = (g, x = 0, y = 0, z = 0) => g.rotation.set(x, y, z);
  function setPose(t, action = 'idle', o = {}) {
    let {mouthOpen = 0, lookX = 0, lookY = 0, headYawOffset = 0, headPitchOffset = 0, phase = 0, noBlink = false} = o;
    // reset
    body.position.set(0, 1.1, 0); body.rotation.set(0, 0, 0); root.position.y = 0;
    [legL, legR].forEach((l) => { R(l.hip); R(l.knee); R(l.foot); l.hip.position.y = l.L; });
    [armL, armR].forEach((a) => { R(a.sh); R(a.el); R(a.hand); });
    R(neck); R(head); banana.visible = false; banana.position.copy(bananaRest.p); banana.rotation.copy(bananaRest.r); armR.hand.rotation.set(0, 0, 0); openMouth.scale.set(1, 1, 1);
    let tailSwing = Math.sin(t * 1.8) * 0.25, tailCurl = 0.28, earA = Math.sin(t * 2.2) * 0.05, widen = 0, brow = 'neutral', mouth = mouthOpen;
    let blink = noBlink ? 0 : deterministicBlink(t, 1.3, 3.4);
    const swing = Math.sin(t * 1.4);
    // relaxed idle arms: slightly forward, elbows bent
    armL.sh.rotation.set(-0.08, 0, 0.12); armR.sh.rotation.set(-0.08, 0, -0.12); armL.el.rotation.x = -0.18; armR.el.rotation.x = -0.18;
    if (action === 'idle') {
      body.position.y = 1.1 + Math.sin(t * 2.2) * 0.015; head.rotation.z = Math.sin(t * 1.1) * 0.05; head.rotation.y = Math.sin(t * 0.8) * 0.12;
      armL.sh.rotation.x += swing * 0.05; armR.sh.rotation.x -= swing * 0.05;
    } else if (action === 'walk' || action === 'run') {
      const run = action === 'run', fr = (t + phase) * (run ? 1.55 : 0.85), c = fr * Math.PI * 2, s = Math.sin(c), cc = Math.cos(c), duty = run ? 0.42 : 0.6, A = run ? 0.62 : 0.4, KA = run ? 1.3 : 0.9;
      for (const [l, off] of [[legL, 0], [legR, 0.5]]) { const ff = (((fr + off) % 1) + 1) % 1, {th, kn, h} = stride(ff, duty, A, KA); l.lift = h * (run ? 0.4 : 0.15); l.stance = ff < duty; l.hip.rotation.x = th; l.knee.rotation.x = kn; l.foot.rotation.x = -(th + kn) * 0.4; l.hip.position.y = l.L * Math.cos(th); }
      groundLegs(root, [legL, legR]);
      armL.sh.rotation.x = -s * (run ? 0.9 : 0.6); armR.sh.rotation.x = s * (run ? 0.9 : 0.6);
      armL.el.rotation.x = -(run ? 1.1 : 0.4) - Math.max(0, s) * 0.4; armR.el.rotation.x = -(run ? 1.1 : 0.4) - Math.max(0, -s) * 0.4;
      body.position.y = 1.1 - 0.04 + Math.abs(Math.sin(c)) * (run ? 0.1 : 0.04) - (run ? 0.06 : 0); body.rotation.x = run ? 0.3 : 0.08; body.rotation.y = -s * 0.12; body.rotation.z = s * 0.04;
      head.rotation.x = run ? -0.25 : -0.05; head.rotation.y = s * 0.1;
      tailSwing = s * 0.4; tailCurl = run ? 0.1 : 0.25; earA = run ? 0.3 : 0.06; if (run) { mouth = 0.5; widen = 0.3; brow = 'happy'; }
    } else if (action === 'jump') {
      const p = clamp(phase, 0, 1), crouch = Math.sin(clamp(p / 0.25, 0, 1) * Math.PI * 0.5) * (1 - smoothstep(0.25, 0.4, p)), air = Math.sin(smoothstep(0.3, 1, p) * Math.PI);
      root.position.y = air * 0.9; body.position.y = 1.1 - crouch * 0.28; body.rotation.x = crouch * 0.3 - air * 0.1;
      legL.hip.rotation.x = -crouch * 1.0 - air * 0.5; legR.hip.rotation.x = legL.hip.rotation.x; legL.knee.rotation.x = crouch * 1.8 + air * 0.9; legR.knee.rotation.x = legL.knee.rotation.x;
      const up = air + crouch * -0.3; armL.sh.rotation.set(-0.3, 0, 0.3 + up * 2.3); armR.sh.rotation.set(-0.3, 0, -0.3 - up * 2.3); armL.el.rotation.x = -0.3; armR.el.rotation.x = -0.3;
      mouth = air * 0.9; brow = 'happy'; tailSwing = 0.5; tailCurl = 0.5; earA = -air * 0.4;
    } else if (action === 'wave') {
      armR.sh.rotation.set(0, 0, -2.45); armR.el.rotation.set(0, 0, -0.1 - Math.sin(t * 9) * 0.45); armR.hand.rotation.z = Math.sin(t * 9) * 0.2;
      head.rotation.z = -0.1; head.rotation.y = -0.2; body.position.y = 1.1 + Math.sin(t * 3) * 0.015; mouth = 0.25; brow = 'happy';
    } else if (action === 'eat') {
      banana.visible = true; const ch = Math.sin(t * 9);
      armR.sh.rotation.set(-1.0, 0, 0.5); armR.el.rotation.set(-1.9, 0, 0.0); armR.hand.rotation.x = 0.4;
      banana.rotation.set(2.6, 0, 0); banana.position.set(0, -0.12, 0.02);
      mouth = 0.18 + Math.max(0, ch) * 0.3; head.rotation.x = 0.1; head.rotation.z = Math.sin(t * 4.5) * 0.04; body.position.y = 1.1 + Math.abs(ch) * 0.008; brow = 'happy'; blink = noBlink ? 0 : Math.max(blink, 0);
    } else if (action === 'scared') {
      const sh = Math.sin(t * 40) * 0.025; body.position.y = 1.1 - 0.2 + sh; body.rotation.x = 0.18; body.rotation.z = sh * 2;
      legL.hip.rotation.x = -0.9; legR.hip.rotation.x = -0.9; legL.knee.rotation.x = 1.6; legR.knee.rotation.x = 1.6; legL.hip.rotation.z = 0.2; legR.hip.rotation.z = -0.2;
      armL.sh.rotation.set(-1.5, 0, 0.5); armR.sh.rotation.set(-1.5, 0, -0.5); armL.el.rotation.set(-2.0, 0, 0); armR.el.rotation.set(-2.0, 0, 0);
      head.rotation.x = 0.1; widen = 1; blink = 0; mouth = 0.55; brow = 'worried'; earA = 0.4; tailCurl = 0.6; tailSwing = sh * 8;
    } else if (action === 'laugh') {
      const b = Math.abs(Math.sin(t * 10)); body.position.y = 1.1 + b * 0.05; body.rotation.x = -0.12; head.rotation.x = -0.35; head.rotation.z = Math.sin(t * 5) * 0.06;
      armL.sh.rotation.set(-0.5, 0, 0.25); armR.sh.rotation.set(-0.5, 0, -0.25); armL.el.rotation.set(-1.3, 0, 0.4); armR.el.rotation.set(-1.3, 0, -0.4);
      mouth = 0.65 + b * 0.35; brow = 'happy'; blink = 0.75; tailSwing = Math.sin(t * 10) * 0.5; earA = 0.15;
    } else if (action === 'think') {
      armR.sh.rotation.set(-2.5, 0, -0.5); armR.el.rotation.set(-1.6, 0, 0); armR.hand.rotation.z = Math.sin(t * 7) * 0.2; head.rotation.z = 0.15; head.rotation.x = -0.1; head.rotation.y = 0.2; lookY = 0.7; lookX = -0.3; brow = 'worried'; tailCurl = 0.5;
    }
    head.rotation.y += headYawOffset; head.rotation.x += headPitchOffset;
    ears[0].rotation.y = 0.3 + earA; ears[1].rotation.y = -0.3 - earA;
    tailBase.rotation.set(0.6, 0, 0); tailSegs.forEach((g, i) => { g.rotation.x = i === 0 ? 0 : -0.2 - tailCurl * i * 0.14; g.rotation.z = tailSwing * (0.12 + i * 0.03); });
    if (mouth > 0.02) { smile.visible = false; openMouth.visible = true; const m = clamp(mouth, 0, 1); openMouth.scale.set(0.85 + m * 0.35, 0.4 + m * 0.95, 1); } else { smile.visible = true; openMouth.visible = false; }
    eyes.forEach((e) => e.setState({blink, widen, lookX, lookY}));
    brows.forEach(({mount, side, baseY}) => { mount.position.y = baseY; mount.rotation.z = 0; if (brow === 'worried') { mount.position.y = baseY + 0.05; mount.rotation.z = side * -0.35; } else if (brow === 'happy') { mount.position.y = baseY + 0.035; mount.rotation.z = side * 0.12; } });
  }
  setPose(0, 'idle', {noBlink: true});
  return {root, head, setPose, feet: {L: legL.sole, R: legR.sole}};
}
