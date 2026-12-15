import {THREE, furMat, paint, flat, blob, createPinkBlushMat, soleMarker, stride, groundLegs, outlinedMesh, buildTaperedTube, createGlossyEye, inkSolidMat, deterministicBlink, lerp, smoothstep, clamp} from './pkit.js';

// Bella the cow, same recipe as createEllie(): toon materials, inverted-hull ink, setPose(t, action, opts).
export function createCowPainted() {
  const root = new THREE.Group(); root.name = 'CowRoot';
  // painted materials (weaver-bird method): fur strokes over a gradient; the coat spots are painted into the body and head textures
  const WH = ['#fbf6ee', '#f1e9dd', '#d9cdbd'], BR = '#4a3026';
  const bodySpots = [{u: 0.02, v: 0.36, rx: 0.075, ry: 0.28}, {u: 0.47, v: 0.34, rx: 0.06, ry: 0.22}, {u: 0.55, v: 0.2, rx: 0.045, ry: 0.15}, {u: 0.93, v: 0.2, rx: 0.04, ry: 0.14}, {u: 0.66, v: 0.1, rx: 0.07, ry: 0.13}, {u: 0.9, v: 0.52, rx: 0.04, ry: 0.15}, {u: 0.4, v: 0.6, rx: 0.035, ry: 0.12}, {u: 0.15, v: 0.15, rx: 0.045, ry: 0.12}, {u: 0.3, v: 0.12, rx: 0.04, ry: 0.1}];
  const white = furMat({top: WH[0], mid: WH[1], bot: WH[2], seed: 3}), whiteBody = furMat({top: WH[0], mid: WH[1], bot: WH[2], spots: bodySpots, spotColor: BR, seed: 5, strokes: 1400}), whiteLeg = furMat({top: WH[1], mid: WH[1], bot: '#cfc2b0', seed: 7, strokes: 300, w: 128, h: 128});
  const headMat = furMat({top: WH[0], mid: WH[1], bot: WH[2], spots: [{u: 0.1, v: 0.38, rx: 0.07, ry: 0.2}, {u: 0.6, v: 0.1, rx: 0.06, ry: 0.07}], spotColor: BR, seed: 9});
  const spot = furMat({top: '#523529', mid: '#473026', bot: '#3a261e', seed: 11, strokes: 500, w: 256, h: 128});
  const pink = paint(256, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h / 2, w * 0.6); g.addColorStop(0, '#fbc6cc'); g.addColorStop(1, '#ec9aa6'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = 'rgba(214,120,136,.35)'; c.beginPath(); c.arc(((i * 37) % w), ((i * 53) % h), 1.4, 0, 7); c.fill(); } });
  const pinkDark = flat('#e58f9c', 0.6, 0.2), cream = paint(128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f4e7c4'); g.addColorStop(1, '#d8c394'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(120,90,50,.16)'; c.fillRect(0, i * 3.2, w, 1.2); } });
  const hoofMat = flat('#4b3a3a', 0.45, 0.1), tuftMat = furMat({top: '#3a2a24', mid: '#33241f', bot: '#2c1e1a', seed: 13, strokes: 260, w: 128, h: 128});
  const goldMat = new THREE.MeshStandardMaterial({color: '#f2bf3a', roughness: 0.3, metalness: 0.35, emissive: '#f2bf3a', emissiveIntensity: 0.2});
  const collarMat = flat('#c9423b', 0.55, 0.2), mouthDark = flat('#5e1b2c', 0.6, 0.1), tongueMat = flat('#ff7a98', 0.5, 0.18), noseMat = flat('#8a4a58', 0.5, 0.1);
  const blushMat = createPinkBlushMat('255,140,150', 0.5);
  const S = (g, x, y, z) => g.scale(x, y, z);
  const limb = (r, len, mat, ol = 0.022) => { const g = new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 8, 18); g.translate(0, -len / 2, 0); return outlinedMesh(g, mat, ol); };
  // a flat painted patch stuck on an ellipsoid surface (a,b,c radii) in direction d
  function patch(parent, radii, d, size, flat = 0.3, mat = spot, sx = 1, sy = 1) {
    const dir = new THREE.Vector3(...d).normalize(), [a, b, c] = radii;
    const k = 1 / Math.sqrt((dir.x / a) ** 2 + (dir.y / b) ** 2 + (dir.z / c) ** 2), p = dir.clone().multiplyScalar(k);
    const n = new THREE.Vector3(p.x / (a * a), p.y / (b * b), p.z / (c * c)).normalize();
    const m = new THREE.Mesh(S(new THREE.SphereGeometry(size, 20, 14), sx, sy, flat), mat); m.position.copy(p).addScaledVector(n, -size * flat * 0.55);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); m.receiveShadow = true; parent.add(m); return m;
  }

  // ---- legs ----
  const UL = 0.42, LL = 0.38, HIP_Y = 0.86;
  function buildLeg(sx, sz) {
    const hip = new THREE.Group(); hip.position.set(sx * 0.4, HIP_Y, sz * 0.66); root.add(hip);
    hip.add(limb(sz > 0 ? 0.17 : 0.19, UL + 0.08, whiteLeg));
    const knee = new THREE.Group(); knee.position.y = -UL; hip.add(knee);
    knee.add(limb(0.115, LL + 0.04, whiteLeg, 0.02));
    const foot = new THREE.Group(); foot.position.y = -LL; knee.add(foot);
    const hoof = outlinedMesh(new THREE.CylinderGeometry(0.125, 0.15, 0.13, 20), hoofMat, 0.016); hoof.position.set(0, -0.02, 0.01); foot.add(hoof);
    const cleft = new THREE.Mesh(S(new THREE.SphereGeometry(0.1, 12, 8), 1, 0.35, 0.75), hoofMat); cleft.position.set(0, -0.085, 0.045); foot.add(cleft);
    return {hip, knee, foot, front: sz > 0, side: sx};
  }
  const legs = {FL: buildLeg(1, 1), FR: buildLeg(-1, 1), BL: buildLeg(1, -1), BR: buildLeg(-1, -1)};

  const feet = {}; for (const k of Object.keys(legs)) { const l = legs[k]; l.sole = soleMarker(l.foot); feet[k] = l.sole; l.L = l.hip.position.y - l.sole.getWorldPosition(new THREE.Vector3()).y; l.hip.position.y = l.L; }
  // ---- body ----
  const BR_ = [0.66, 0.62, 1.0];
  const body = new THREE.Group(); body.position.set(0, 1.18, 0); root.add(body);
  body.add(outlinedMesh(S(new THREE.SphereGeometry(1, 48, 32), ...BR_), whiteBody, 0.026));
  const udder = outlinedMesh(S(new THREE.SphereGeometry(0.22, 18, 14), 1.1, 0.8, 1.0), pinkDark, 0.016); udder.position.set(0, -0.6, -0.5); body.add(udder);
  for (const [x, z] of [[-0.07, -0.05], [0.07, -0.05], [-0.07, 0.07], [0.07, 0.07]]) { const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.05, 4, 8), pinkDark); t.position.set(x, -0.2, z); udder.add(t); }
  // tail chain
  const tailBase = new THREE.Group(); tailBase.position.set(0, 0.2, -0.95); body.add(tailBase);
  const tail = []; let tp = tailBase;
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.y = i === 0 ? 0 : -0.14; tp.add(g); g.add(limb(lerp(0.055, 0.035, i / 6), 0.23, white, 0.012)); tail.push(g); tp = g; }
  const tuft = outlinedMesh(S(new THREE.SphereGeometry(0.12, 14, 12), 0.9, 1.6, 0.9), tuftMat, 0.012); tuft.position.y = -0.22; tp.add(tuft);

  // ---- neck + head ----
  const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.78); body.add(neck);
  const nk = outlinedMesh(S(new THREE.CapsuleGeometry(0.36, 0.34, 8, 20), 1.1, 1, 1.05), whiteLeg, 0.024); nk.position.set(0, 0.2, 0.28); nk.rotation.x = 0.96; neck.add(nk);
  const collar = outlinedMesh(new THREE.TorusGeometry(0.39, 0.04, 8, 28), collarMat, 0.01); collar.position.set(0, 0.24, 0.31); collar.rotation.x = 0.96 + Math.PI / 2; neck.add(collar);
  const bell = outlinedMesh(S(new THREE.SphereGeometry(0.09, 14, 12), 1, 1.1, 1), goldMat, 0.01); bell.position.set(0, -0.06, 0.5); neck.add(bell);
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.6); neck.add(head);
  const HR = [0.5, 0.5, 0.52];
  head.add(outlinedMesh(S(new THREE.SphereGeometry(1, 44, 30), ...HR), headMat, 0.024));
  const muzzle = outlinedMesh(S(new THREE.SphereGeometry(0.34, 28, 20), 1.08, 0.74, 0.82), pink, 0.018); muzzle.position.set(0, -0.2, 0.4); head.add(muzzle);
  [1, -1].forEach((s) => { const n = new THREE.Mesh(S(new THREE.SphereGeometry(0.05, 10, 8), 1, 1.4, 0.6), noseMat); n.position.set(s * 0.13, -0.13, 0.66); n.rotation.y = s * 0.3; head.add(n); });
  const smile = new THREE.Mesh(buildTaperedTube(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, -0.33, 0.5), new THREE.Vector3(-0.1, -0.39, 0.6), new THREE.Vector3(0, -0.4, 0.62), new THREE.Vector3(0.1, -0.39, 0.6), new THREE.Vector3(0.2, -0.33, 0.5)]), 14, 7, (u) => 0.018 * Math.sin(u * Math.PI * 0.85 + 0.2), false), inkSolidMat); head.add(smile);
  const mouth = new THREE.Group(); mouth.position.set(0, -0.36, 0.5); head.add(mouth); mouth.visible = false;
  mouth.add(outlinedMesh(S(new THREE.SphereGeometry(0.2, 16, 12), 1.2, 1, 0.6), mouthDark, 0.014, {castShadow: false}));
  const tongue = new THREE.Mesh(S(new THREE.SphereGeometry(0.13, 14, 10), 1.1, 0.45, 0.8), tongueMat); tongue.position.set(0, -0.08, 0.07); mouth.add(tongue);
  // horns + tuft
  [1, -1].forEach((s) => {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.2, 0.43, 0.04), new THREE.Vector3(s * 0.36, 0.52, 0.04), new THREE.Vector3(s * 0.47, 0.67, 0.07), new THREE.Vector3(s * 0.44, 0.82, 0.12)]);
    head.add(outlinedMesh(buildTaperedTube(c, 14, 10, (u) => lerp(0.075, 0.02, Math.pow(u, 0.9)), true), cream, 0.012));
  });
  const topknot = outlinedMesh(S(new THREE.SphereGeometry(0.17, 16, 12), 1.2, 0.9, 1), tuftMat, 0.012); topknot.position.set(0, 0.47, 0.08); head.add(topknot);
  // ears
  const ears = [1, -1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.45, 0.24, -0.08);
    const o = outlinedMesh(S(new THREE.SphereGeometry(0.2, 20, 14), 1.5, 0.45, 0.9), spot, 0.016); o.position.x = s * 0.27; g.add(o);
    const i = new THREE.Mesh(S(new THREE.SphereGeometry(0.15, 16, 12), 1.35, 0.4, 0.75), pink); i.position.set(s * 0.27, 0.025, 0.0); g.add(i);
    head.add(g); return g;
  });
  // eyes, brows, blush
  const eyes = [], brows = [];
  [1, -1].forEach((s) => {
    const e = createGlossyEye({radius: 0.14, irisColor: '#4a2a14', irisRing: '#1e0f06', lidMat: headMat});
    e.mount.position.set(s * 0.27, 0.14, 0.4); e.mount.rotation.y = s * 0.5; head.add(e.mount); eyes.push(e);
    const bm = new THREE.Group(); bm.position.set(s * 0.26, 0.34, 0.4); bm.rotation.y = s * 0.5; bm.rotation.x = -0.15;
    bm.add(new THREE.Mesh(buildTaperedTube(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.09, -0.01, 0), new THREE.Vector3(0, 0.025, 0.01), new THREE.Vector3(0.09, -0.01, 0)]), 10, 6, (u) => 0.02 * Math.sin(u * Math.PI * 0.8 + 0.3), false), tuftMat));
    head.add(bm); brows.push({mount: bm, side: s, baseY: 0.34});
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), blushMat); bl.position.set(s * 0.4, -0.06, 0.38); bl.rotation.y = s * 0.95; head.add(bl);
  });

  const R = (g, x = 0, y = 0, z = 0) => g.rotation.set(x, y, z);
  const GAIT = {FL: 0.25, BL: 0.0, FR: 0.75, BR: 0.5};
  function setPose(t, action = 'idle', o = {}) {
    let {mouthOpen = 0, lookX = 0, lookY = 0, headYawOffset = 0, headPitchOffset = 0, phase = 0, noBlink = false} = o;
    root.position.y = 0; body.position.set(0, 1.18, 0); R(body); body.scale.set(1, 1, 1); R(neck); R(head); mouth.scale.set(1, 1, 1);
    Object.values(legs).forEach((l) => { R(l.hip); R(l.knee); R(l.foot); l.hip.position.y = l.L; });
    const neckBase = -0.1; neck.rotation.x = neckBase;
    let tailSwing = Math.sin(t * 1.7) * 0.3, tailLift = 0.15, tailCurl = 0.05, earA = Math.sin(t * 2.3) * 0.04, earFlick = 0, widen = 0, brow = 'neutral', m = mouthOpen;
    let blink = noBlink ? 0 : deterministicBlink(t, 0.7, 3.6);
    // stride(): planted feet sweep back at constant speed; the hip drops with the leg angle so the sole stays on the floor
    const plant = (l, f, duty, A, kneeAmp) => { const ff = ((f % 1) + 1) % 1, {th, kn, h} = stride(ff, duty, A, kneeAmp); l.lift = h * 0.19 * kneeAmp; l.stance = ff < duty; l.hip.rotation.x = th; l.knee.rotation.x = kn; l.foot.rotation.x = -(th + kn) * 0.5; l.hip.position.y = l.L * Math.cos(th); };
    if (action === 'idle') {
      const br = Math.sin(t * 1.9); body.position.y += br * 0.012; body.scale.set(1 + br * 0.006, 1 + br * 0.012, 1); neck.rotation.x = neckBase + Math.sin(t * 0.9) * 0.04; head.rotation.y = Math.sin(t * 0.6) * 0.18; head.rotation.z = Math.sin(t * 0.8) * 0.04;
      m = Math.max(0, Math.sin(t * 5)) * 0.12 * (Math.sin(t * 0.7) > 0.3 ? 1 : 0); earFlick = Math.max(0, Math.sin(t * 1.3 + 2)) ** 8 * 0.5;
    } else if (action === 'walk' || action === 'run') {
      const run = action === 'run', fr = (t + phase) * (run ? 1.35 : 0.9), duty = run ? 0.4 : 0.62, A = run ? 0.5 : 0.34, KA = run ? 1.1 : 0.85, c = fr * Math.PI * 2;
      for (const k of ['FL', 'FR', 'BL', 'BR']) { const off = run ? (k[0] === 'F' ? 0 : 0.3) + (k[1] === 'R' ? 0.06 : 0) : GAIT[k]; plant(legs[k], fr - off, duty, A, KA); }
      groundLegs(root, Object.values(legs));
      body.position.y += Math.abs(Math.sin(run ? c + 0.8 : c * 2)) * (run ? 0.1 : 0.025); body.rotation.z = Math.sin(c) * (run ? 0.03 : 0.022); body.rotation.x = run ? Math.sin(c + 0.4) * 0.09 : Math.sin(c * 2) * 0.012;
      neck.rotation.x = neckBase + (run ? 0.1 + Math.sin(c + 1.2) * 0.14 : Math.sin(c * 2 - 0.8) * 0.07); head.rotation.y = Math.sin(c) * 0.06;
      tailSwing = Math.sin(c) * (run ? 0.5 : 0.35); earA = Math.sin(c * 2) * 0.05; if (run) { tailLift = 0.9; m = 0.3; widen = 0.25; earFlick = 0.5; brow = 'happy'; blink = 0; }
    } else if (action === 'moo') {
      const p = clamp(phase, 0, 1), up = smoothstep(0, 0.2, p) * (1 - smoothstep(0.85, 1, p)), pulse = 0.78 + Math.sin(t * 9) * 0.2;
      neck.rotation.x = neckBase - 0.55 * up; head.rotation.x = -0.5 * up; body.rotation.x = -0.05 * up; m = up * pulse; blink = 0.8 * up; earFlick = 0.55 * up; brow = 'happy'; body.scale.set(1 + up * 0.02, 1 + up * 0.02, 1); tailSwing = Math.sin(t * 4) * 0.3; tailLift = 0.5 * up;
      legs.FL.hip.rotation.x = legs.FR.hip.rotation.x = 0.08 * up;
    } else if (action === 'graze') {
      const p = clamp(phase, 0, 1), dn = smoothstep(0, 0.22, p) * (1 - smoothstep(0.88, 1, p)), ch = Math.sin(t * 8);
      neck.rotation.x = neckBase + 1.5 * dn; head.rotation.x = 0.2 * dn; body.rotation.x = 0.1 * dn; body.position.y -= 0.06 * dn;
      for (const k of ['FL', 'FR']) { legs[k].hip.rotation.x = -0.1 * dn; legs[k].knee.rotation.x = 0.3 * dn; }
      m = dn * (0.12 + Math.max(0, ch) * 0.2); head.rotation.y = Math.sin(t * 4) * 0.05 * dn; blink = noBlink ? 0 : Math.max(blink, dn * 0.5); earFlick = Math.max(0, Math.sin(t * 2.2)) ** 6 * 0.4; brow = 'happy';
    } else if (action === 'hop') {
      const p = clamp(phase, 0, 1), ph = (p * 2) % 1, air = Math.sin(ph * Math.PI), crouch = (1 - smoothstep(0, 0.25, ph)) * 0.5 * (p < 0.99 ? 1 : 0);
      root.position.y = air * 0.5; body.position.y -= crouch * 0.12 * (1 - air); body.rotation.x = -0.12 * air + 0.1 * crouch;
      for (const l of Object.values(legs)) { l.hip.rotation.x = (l.front ? -1 : 0.7) * air * 0.7; l.knee.rotation.x = air * 1.1 + crouch * 0.4; }
      neck.rotation.x = neckBase - 0.4 * air; head.rotation.x = -0.2 * air; m = 0.7 * air; earFlick = air; brow = 'happy'; tailLift = 1.0; tailSwing = Math.sin(t * 14) * 0.5; widen = 0.2 * air;
    } else if (action === 'lookBack') {
      const p = clamp(phase, 0, 1), k = smoothstep(0, 0.25, p) * (1 - smoothstep(0.85, 1, p));
      neck.rotation.y = 1.15 * k; neck.rotation.x = neckBase + 0.05 * k; head.rotation.y = 0.35 * k; head.rotation.z = -0.1 * k; body.rotation.y = 0.12 * k; body.rotation.z = -0.03 * k;
      m = 0.1 * k; widen = 0.3 * k; earFlick = 0.4 * k; tailSwing = Math.sin(t * 5) * 0.45; brow = 'worried'; lookX = -0.4 * k;
    } else if (action === 'buck') {
      const k = Math.max(0, Math.sin(t * 6)), k2 = Math.max(0, Math.sin(t * 6 + Math.PI));
      body.rotation.x = 0.28 * k; body.position.y += 0.05 * k; root.position.y = 0.12 * k;
      legs.BL.hip.rotation.x = 0.95 * k; legs.BR.hip.rotation.x = 0.95 * k; legs.BL.knee.rotation.x = 0.3 * k; legs.BR.knee.rotation.x = 0.3 * k;
      legs.FL.hip.rotation.x = -0.5 * k2 * 0.5; legs.FR.hip.rotation.x = -0.5 * k2 * 0.5; legs.FL.knee.rotation.x = 0.4 * k; legs.FR.knee.rotation.x = 0.4 * k;
      neck.rotation.x = neckBase + 0.35 * k - 0.25 * k2; head.rotation.x = 0.1; m = 0.55; earFlick = 0.9 * k; brow = 'happy'; tailLift = 1.3; tailSwing = Math.sin(t * 12) * 0.5; blink = 0;
    } else if (action === 'scared') {
      const sh = Math.sin(t * 38) * 0.02; body.position.y -= 0.14; body.position.x = sh; body.rotation.x = -0.1; body.rotation.z = sh * 2;
      for (const l of Object.values(legs)) { l.knee.rotation.x = 0.55; l.hip.rotation.x = l.front ? -0.25 : 0.25; }
      neck.rotation.x = neckBase - 0.25; head.rotation.x = -0.15; widen = 1; blink = 0; m = 0.5; brow = 'worried'; earFlick = -0.4; tailCurl = 0.9; tailLift = -0.5; tailSwing = sh * 10;
    }
    head.rotation.y += headYawOffset; head.rotation.x += headPitchOffset;
    ears.forEach((e, i) => { const s = i === 0 ? 1 : -1; e.rotation.z = s * (-0.4 + earA + earFlick * 0.6); e.rotation.y = s * (earFlick * -0.5); });
    tailBase.rotation.set(0.2 + tailLift, 0, 0); tail.forEach((g, i) => { g.rotation.x = i === 0 ? 0 : -0.05 * i * tailCurl * 3 + (tailLift > 0.5 ? 0.12 : 0); g.rotation.z = tailSwing * (0.1 + i * 0.035); });
    if (m > 0.02) { smile.visible = false; mouth.visible = true; const q = clamp(m, 0, 1); mouth.scale.set(0.85 + q * 0.3, 0.4 + q * 1.0, 1); } else { smile.visible = true; mouth.visible = false; }
    eyes.forEach((e) => e.setState({blink, widen, lookX, lookY}));
    brows.forEach(({mount, side, baseY}) => { mount.position.y = baseY; mount.rotation.z = 0; if (brow === 'worried') { mount.position.y = baseY + 0.05; mount.rotation.z = side * -0.35; } else if (brow === 'happy') { mount.position.y = baseY + 0.035; mount.rotation.z = side * 0.12; } });
  }
  setPose(0, 'idle', {noBlink: true});
  return {root, head, setPose, feet};
}
