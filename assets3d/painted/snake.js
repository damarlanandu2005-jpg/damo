import {THREE, furMat, flat, outlinedMesh, createGlossyEye, inkSolidMat, lerp, smoothstep, clamp} from './pkit.js';

// Nagu the snake (green with dark diamonds), same recipe as the other painted animals: painted textures, inverted-hull ink, setPose(t, action, opts). Head faces +z, body trails to -z.
// A snake has no legs, so no gait: the body is a chain of 30 segments laid along a travelling sine wave (slither), with species actions rear_up, hiss, strike and coil.
// Source units are cartoon units (the adapter scales to metres).
export function createSnakePainted() {
  const root = new THREE.Group(); root.name = 'SnakeRoot';
  const N = 30, D = 0.17, R0 = 0.17;                                          // segments, spacing along the body, thickest radius
  const rad = (i) => R0 * (i < 3 ? 0.7 + 0.1 * i : Math.max(0.2, 1 - Math.pow(Math.max(0, i - 11) / (N - 11), 1.6) * 0.8));
  const diamonds = []; for (let k = 0; k < 7; k++) diamonds.push({u: 0.07 + k * 0.14, v: 0.3, rx: 0.045, ry: 0.28}, {u: 0.14 + k * 0.14, v: 0.82, rx: 0.04, ry: 0.2});
  const skin = furMat({top: '#5aa63e', mid: '#4a9434', bot: '#d8d070', spots: diamonds, spotColor: '#2c5a22', seed: 41, strokes: 700, len: 5, w: 512, h: 128}), headSkin = furMat({top: '#62b044', mid: '#4a9434', bot: '#d8d070', spots: [{u: 0.5, v: 0.2, rx: 0.08, ry: 0.15}], spotColor: '#2c5a22', seed: 43, strokes: 400});
  const tongueMat = flat('#e0344a', 0.5, 0.2), mouthDark = flat('#5e1b2c', 0.6, 0.1);
  const segs = []; for (let i = 0; i < N; i++) { const g = new THREE.Group(); const m = outlinedMesh(new THREE.SphereGeometry(1, 20, 14), i === 0 ? headSkin : skin, 0.02); m.scale.set(rad(i), rad(i), D * 0.95); g.add(m); root.add(g); segs.push(g); }
  const headG = segs[0], hm = headG.children[0]; hm.scale.set(R0 * 1.15, R0 * 0.85, D * 2.2);                                                // the head: wider, flatter, longer
  const eyes = []; [1, -1].forEach((s) => { const e = createGlossyEye({radius: 0.07, irisColor: '#e8b820', irisRing: '#3a2a08', lidMat: headSkin}); e.mount.position.set(s * 0.15, 0.1, 0.18); e.mount.rotation.y = s * 0.7; headG.add(e.mount); eyes.push(e); });
  const jaw = new THREE.Group(); jaw.position.set(0, -0.06, 0.05); headG.add(jaw); const jm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mouthDark); jm.scale.set(0.15, 0.05, 0.3); jm.position.set(0, -0.01, 0.12); jaw.add(jm); jaw.visible = false;
  const tongue = new THREE.Group(); tongue.position.set(0, -0.04, 0.36); headG.add(tongue); [-1, 1].forEach((s) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.16, 3, 6), tongueMat); f.rotation.x = Math.PI / 2; f.rotation.z = s * 0.22; f.position.set(s * 0.02, 0, 0.1); tongue.add(f); }); tongue.visible = false;
  // coil path: straight in from behind, then a spiral turning right whose radius shrinks 0.44 per turn (more than a body width), integrated at equal arc steps
  const SPIRAL_LEN = 6.4, PS = 0.02, path = [[0, 0]]; { let x = 0, z = 0, phi = 0, th = 0; for (let u = 0; u < SPIRAL_LEN; u += PS) { const R = Math.max(0.17, 0.72 - 0.07 * th); phi += PS / R; th += PS / R; x += Math.sin(phi) * PS * 1; z += Math.cos(phi) * PS * 1; path.push([x, z]); } }
  const pathAt = (u) => { if (u <= 0) return [0, u]; const f = Math.min(path.length - 1.001, u / PS), k = Math.floor(f), a = f - k; return [lerp(path[k][0], path[k + 1][0], a), lerp(path[k][1], path[k + 1][1], a)]; };
  const wave = {A: 0.45, k: 0.42, w: 3.2}, v = (x, y, z) => new THREE.Vector3(x, y, z), P = Array.from({length: N}, () => v(0, 0, 0));
  function setPose(t, action = 'idle', o = {}) {
    const {phase = 0, noBlink = false} = o; let amp = 0.1, spd = 1.2, lift = 0, tongueOut = 0, jawOpen = 0, widen = 0, lunge = 0, coil = 0, flare = 0;
    if (action === 'idle' || action === 'rest') { amp = 0.12; spd = 0.8; tongueOut = Math.max(0, Math.sin(t * 2.2)) ** 6; }
    else if (action === 'slither') { amp = 0.42; spd = 2.4; tongueOut = Math.max(0, Math.sin(t * 5)) ** 3; }
    else if (action === 'rear_up') { const p = clamp(phase, 0, 1), k = smoothstep(0, 0.25, p) * (1 - smoothstep(0.85, 1, p)); amp = 0.2; spd = 1; lift = 1.9 * k; tongueOut = Math.max(0, Math.sin(t * 6)) ** 2 * k; flare = 0.2 * k; }
    else if (action === 'hiss') { const p = clamp(phase, 0, 1), k = smoothstep(0, 0.2, p) * (1 - smoothstep(0.85, 1, p)); amp = 0.15; spd = 1; lift = 1.4 * k; jawOpen = k * (0.7 + 0.3 * Math.sin(t * 12)); tongueOut = k; widen = 0.6 * k; flare = 0.5 * k; }
    else if (action === 'strike') { const p = clamp(phase, 0, 1), cock = smoothstep(0, 0.45, p) * (1 - smoothstep(0.45, 0.5, p)), hit = Math.sin(clamp((p - 0.45) / 0.3, 0, 1) * Math.PI) * (p > 0.45 ? 1 : 0); amp = 0.25; spd = 1; lift = 1.3 * cock; lunge = 1.6 * hit; jawOpen = 0.9 * hit; widen = 0.8 * cock; }
    else if (action === 'coil') { const p = clamp(phase, 0, 1); coil = smoothstep(0, 0.5, p); amp = 0.1; tongueOut = Math.max(0, Math.sin(t * 3)) ** 4; lift = 0.5 * coil; }
    else throw new Error('snake: no action ' + action);
    // head position first, then each next segment trails behind at distance D, following the sine path
    // lateral offset and height per segment first, then z by chain: each segment sits exactly D from the one in front, so the body never breaks into blobs
    const X = [], Y = [], Z = [];
    for (let i = 0; i < N; i++) { const env = Math.min(1, 0.4 + i / 8), r = rad(i); X.push(amp * env * Math.sin(0.36 * i - wave.w * spd * t)); const m = 11, u = clamp(1 - i / m, 0, 1); Y.push(r + (lift > 0 ? lift * Math.pow(u, 1.4) : 0)); }
    Z.push(lunge); for (let i = 1; i < N; i++) { const dx = X[i] - X[i - 1], dy = Y[i] - Y[i - 1]; Z.push(Z[i - 1] - Math.sqrt(Math.max(D * D - dx * dx - dy * dy, (0.35 * D) ** 2))); }
    for (let i = 0; i < N; i++) { let x = X[i], y = Y[i], z = Z[i];
      if (coil > 0) { const u = coil * SPIRAL_LEN - i * D, q = pathAt(u), w = Math.min(1, coil * 6); x = lerp(x, q[0], w); z = lerp(z, q[1], w); y = lerp(y, rad(i), w); }   // the head travels along the path and the body follows it: length is conserved
      P[i].set(x, y, z); }
    for (let i = 0; i < N; i++) { const g = segs[i], a = P[i], b = P[Math.min(N - 1, i + 1)], c = P[Math.max(0, i - 1)]; g.position.copy(a); const dir = c.clone().sub(b); if (dir.lengthSq() < 1e-8) dir.set(0, 0, 1); g.quaternion.setFromUnitVectors(v(0, 0, 1), dir.normalize()); }
    headG.rotation.set(0, 0, 0); if (lift > 0) { headG.quaternion.setFromUnitVectors(v(0, 0, 1), P[0].clone().sub(P[2]).normalize()); }
    const q = jawOpen; jaw.visible = q > 0.05; jaw.scale.set(1, 0.4 + q * 2.2, 1); tongue.visible = tongueOut > 0.05; tongue.scale.set(1, 1, 0.3 + tongueOut * 0.9);
    const blink = noBlink ? 0 : (((t + 0.4) % 4.2) < 0.15 ? 1 : 0); eyes.forEach((e) => e.setState({blink, widen}));
    segs.forEach((g, i) => { if (i > 0) g.children[0].scale.x = rad(i) * (1 + (i < 7 ? flare * Math.sin(i / 7 * Math.PI) : 0)); });
    root.position.y = 0;
  }
  setPose(0, 'idle', {noBlink: true});
  return {root, head: headG, setPose, feet: {}};
}
