// Painted elephant (weaver-bird look, no outline): built with the joint-tree method of ellie3d/animals.js: a THREE.Group made of spheres, cylinders and cones,
// faces +z, stands on y = 0, and pose(o) is a pure function of its numbers (no clocks, no state), so any frame can be redrawn anywhere.
// New compared with the first Ellie: mottled skin texture, ink outline, real extruded ears with veins, a two-joint walk, working eyelids.
import {THREE, std, sc, group, sph, add, canvasTex, rr, smooth, soleMarker, groundLegs} from './pkit.js';

const SKIN = '#9bb3d0', SKIN2 = '#6f89aa', PINK = '#f3a9b6', CREAM = '#f6eedb', INKC = '#1a1620';
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => u * u * (3 - 2 * u);

function skinTexture() {   // light blue-grey hide with fine round dimples
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = SKIN; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = rr(i, 1) * w, y = rr(i, 2) * h, r = 30 + rr(i, 3) * 60; c.fillStyle = `rgba(${rr(i, 4) > 0.5 ? '90,115,155' : '225,236,250'},${0.05 + rr(i, 5) * 0.07})`; for (const ox of [-w, 0, w]) { c.beginPath(); c.arc(x + ox, y, r, 0, 7); c.fill(); } }
    for (let i = 0; i < 1500; i++) {
      const x = rr(i, 21) * w, y = rr(i, 22) * h, r = 4 + rr(i, 23) * 7;
      for (const ox of [-w, 0, w]) { c.beginPath(); c.arc(x + ox, y, r, 0, 7); c.fillStyle = `rgba(215,230,248,${0.10 + rr(i, 24) * 0.12})`; c.fill(); c.strokeStyle = `rgba(60,85,125,${0.12 + rr(i, 25) * 0.14})`; c.lineWidth = 1.6; c.beginPath(); c.arc(x + ox + 1, y + 1.5, r, 0.2, 3.4); c.stroke(); }
    }
  }, [2, 2]);
}
function earTexture() {    // pink inner ear with fan veins that start at the hinge (texture x=0, y=0.12)
  return canvasTex(512, 512, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.55, h * 0.55, 20, w * 0.5, h * 0.5, w * 0.75); g.addColorStop(0, '#f8bcc6'); g.addColorStop(1, '#ee94a8'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(205,95,125,0.55)'; c.lineWidth = 2.2;
    for (let i = 0; i < 15; i++) { const a = -0.9 + i * 0.16; c.beginPath(); c.moveTo(0, h * 0.88); c.quadraticCurveTo(w * 0.4, h * (0.88 - 0.4 * Math.sin(a + 0.9)) , w * 1.1, h * (0.9 - 1.05 * Math.sin(a + 0.95) * 0.9)); c.stroke(); }
  });
}
const EAR_PTS = [[0, 0.25], [0.3, 0.62], [0.8, 0.7], [1.3, 0.45], [1.55, -0.1], [1.5, -0.65], [1.15, -1.1], [0.65, -1.22], [0.25, -0.92], [0.05, -0.4]];
function earShape(k = 1) {   // k < 1 shrinks the outline about its centre (used for the pink inner)
  const cx = 0.75, cy = -0.3;
  const cv = new THREE.CatmullRomCurve3(EAR_PTS.map(([x, y]) => new THREE.Vector3(cx + (x - cx) * k, cy + (y - cy) * k, 0)), true, 'catmullrom', 0.5);
  return new THREE.Shape(cv.getPoints(90).map((p) => new THREE.Vector2(p.x, p.y)));
}

export function elephantBody() {
  const root = group(), body = group(0, 0, 0, root);
  const skinTex = skinTexture();
  const skin = new THREE.MeshStandardMaterial({map: skinTex, bumpMap: skinTex, bumpScale: 0.8, roughness: 0.82, emissive: '#ffffff', emissiveMap: skinTex, emissiveIntensity: 0.2}), skin2 = std(SKIN2, 0.75), cream = std(CREAM, 0.5);
  // ---------------- torso
  sc(add(sph(1, 36, 24), skin, 0, 1.55, -0.05, body), 0.98, 0.9, 1.32);
  sc(add(sph(0.7, 24, 16), skin, 0, 2.0, 0.35, body, {ink: false}), 0.95, 0.55, 0.9); sc(add(sph(0.8, 24, 16), skin, 0, 1.2, -0.05, body, {ink: false}), 0.95, 0.55, 1.2);
  // ---------------- legs: hip -> upper -> knee -> lower -> foot (toes forward)
  const legs = [];
  for (const [x, z, ph] of [[0.55, 0.78, 0.25], [-0.55, 0.78, 0.75], [0.55, -0.82, 0.0], [-0.55, -0.82, 0.5]]) {   // front-left, front-right, hind-left, hind-right
    const hip = group(x, 1.3, z, body);
    add(new THREE.CylinderGeometry(0.43, 0.36, 0.64, 24), skin, 0, -0.3, 0, hip); add(sph(0.43, 20, 14), skin, 0, 0, 0, hip, {ink: false});
    const knee = group(0, -0.62, 0.02, hip);
    add(sph(0.36, 18, 12), skin, 0, 0, 0, knee, {ink: false}); add(new THREE.CylinderGeometry(0.36, 0.31, 0.5, 24), skin, 0, -0.26, 0, knee);
    const foot = group(0, -0.56, 0.03, knee);
    add(new THREE.CylinderGeometry(0.37, 0.44, 0.22, 28), skin2, 0, 0, 0.02, foot); sc(add(sph(0.44, 20, 10), skin2, 0, -0.04, 0.02, foot, {ink: false}), 1, 0.28, 1);
    for (const k of [-1.5, -0.5, 0.5, 1.5]) { const n = sc(add(sph(0.085, 10, 8), cream, k * 0.16, -0.03, 0.42 - Math.abs(k) * 0.05, foot), 1, 0.75, 0.75); n.rotation.y = k * 0.2; }
    legs.push({hip, knee, foot, ph, side: Math.sign(x)});
  }
  root.updateMatrixWorld(true); for (const l of legs) { l.sole = soleMarker(l.foot); l.L = l.hip.position.y - l.sole.getWorldPosition(new THREE.Vector3()).y; l.hip.position.y = l.L; }
  root.userData.feet = {FL: legs[0].sole, FR: legs[1].sole, BL: legs[2].sole, BR: legs[3].sole};
  // ---------------- tail
  // v2: thicker tail whose root sits inside the rump (the v1 review saw a thin rod that looked detached)
  const tail = group(0, 1.88, -1.22, body);
  add(new THREE.CylinderGeometry(0.095, 0.05, 0.9, 12), skin, 0, -0.42, 0, tail); add(new THREE.SphereGeometry(0.1, 12, 10), skin, 0, 0.0, 0, tail);
  const tuft = group(0, -0.95, 0, tail); for (let i = 0; i < 5; i++) { const c = add(new THREE.ConeGeometry(0.06, 0.3, 8), std('#3d4658', 0.8), (i - 2) * 0.045, -0.12, (rr(i, 3) - 0.5) * 0.05, tuft); c.rotation.z = (i - 2) * 0.16; }
  // ---------------- head
  const head = group(0, 2.0, 1.12, body); head.scale.setScalar(1.32);
  sc(add(sph(0.74, 36, 24), skin, 0, 0.02, 0, head), 1, 1.1, 0.95);
  sc(add(sph(0.5, 20, 14), skin, 0, 0.3, -0.1, head, {ink: false}), 1, 0.8, 0.9);                                   // forehead dome
  for (const s of [-1, 1]) sc(add(sph(0.27, 16, 12), skin, s * 0.32, -0.14, 0.3, head, {ink: false}), 1, 1.0, 0.85);   // cheeks
  // ears: extruded fan shapes on a hinge; flare = how far they open
  const ears = [], earTex = earTexture();
  const eg = new THREE.ExtrudeGeometry(earShape(1), {depth: 0.07, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3, curveSegments: 40});
  eg.scale(0.85, 0.85, 1); const earGeo = smooth(eg); const inG = new THREE.ShapeGeometry(earShape(0.9), 40);
  inG.scale(0.85, 0.85, 1); { const p = inG.attributes.position, uv = inG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.7 / 0.85, (p.getY(i) / 0.85 + 1.5) / 2.2); }
  for (const s of [-1, 1]) {
    const hinge = group(s * 0.56, 0.5, 0.2, head), flip = group(0, 0, 0, hinge); flip.scale.x = s; const eg2 = group(0, 0, 0, flip);
    add(earGeo, skin, 0, 0, -0.035, eg2);
    const inner = add(inG, std('#ffffff', 0.8, {map: earTex, side: THREE.FrontSide}), 0.0, 0.0, 0.0735, eg2, {ink: false}); inner.position.set(0.0, 0.0, 0.074);
    ears.push({hinge, eg2, s});
  }
  // eyes: white, iris, pupil, glint, real eyelid (a hemisphere that rotates down), brow, lashes
  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = group(s * 0.3, 0.2, 0.5, head); eye.scale.setScalar(1.4);
    sc(add(sph(0.165, 20, 14), std('#fffdf8', 0.35), 0, 0, 0, eye), 1, 1.05, 0.8);
    const irisG = group(0, 0, 0.07, eye);
    sc(add(sph(0.108, 16, 12), std('#7a4a22', 0.35), 0, 0, 0.02, irisG, {ink: false}), 1, 1, 0.5);
    sc(add(sph(0.06, 12, 8), std(INKC, 0.25), 0, 0, 0.062, irisG, {ink: false}), 1, 1, 0.5);
    sc(add(sph(0.026, 8, 6), std('#ffffff', 0.2, {emissive: '#ffffff', emissiveIntensity: 0.6}), 0.04, 0.045, 0.092, irisG, {ink: false}), 1, 1, 0.6);
    const lidG = group(0, 0, 0, eye);
    const lid = add(new THREE.SphereGeometry(0.178, 20, 10, 0, PI * 2, 0, PI / 2), skin, 0, 0, 0.0, lidG); lid.scale.set(1, 1.05, 0.85);
    { const ul = add(new THREE.TorusGeometry(0.168, 0.02, 8, 24, PI * 1.05), std(INKC, 0.5), 0, 0, 0.02, eye, {ink: false}); ul.rotation.z = PI * 0.475; ul.scale.set(1, 1.05, 0.7); }
    const brow = group(0, 0.2, 0.0, eye); const b = add(new THREE.TorusGeometry(0.2, 0.026, 8, 20, PI * 0.55), std('#52668a', 0.7), 0, -0.1, 0.02, brow); b.rotation.z = PI / 2 - PI * 0.275; b.scale.set(1, 0.55, 0.6);
    eyes.push({eye, irisG, lidG, brow, s});
  }
  // trunk: ten rings, each bent a little more; rings and a fingered tip
  const trunkRoot = group(0, -0.04, 0.6, head), segs = []; let par = trunkRoot; const NS = 9;
  sc(add(sph(0.34, 18, 12), skin, 0, -0.05, -0.02, trunkRoot, {ink: false}), 1, 1.1, 0.9);
  for (let i = 0; i < NS; i++) {
    const r0 = 0.33 - i * 0.022, len = 0.2, g = group(0, i ? -len : 0, 0, par);
    sc(add(new THREE.SphereGeometry(r0 * 1.02, 22, 12), skin, 0, -len * 0.45, 0, g), 1, len / (r0 * 1.7), 1);
    const ring = add(new THREE.TorusGeometry(r0 - 0.005, 0.03, 8, 28), skin, 0, len * 0.04, 0, g, {ink: false}); ring.rotation.x = PI / 2;
    segs.push(g); par = g;
  }
  { const tip = segs[NS - 1]; sc(add(sph(0.16, 14, 10), skin, 0, -0.2, 0.015, tip), 1, 0.85, 1);
    for (const s of [-1, 1]) sc(add(sph(0.055, 10, 8), skin2, s * 0.06, -0.27, 0.09, tip), 1, 1.2, 0.8);
    sc(add(sph(0.04, 8, 6), std(INKC, 0.4), 0, -0.31, -0.01, tip, {ink: false}), 1.4, 0.5, 1); }
  // tusks: four tapering pieces, each bent a little further up, so they sweep out and curl
  for (const s of [-1, 1]) {
    const tg = group(s * 0.36, -0.36, 0.5, head); tg.rotation.set(2.25, 0, -s * 0.32); let par2 = tg;
    for (let k = 0; k < 4; k++) { const g = group(0, k ? 0.17 : 0, 0, par2); g.rotation.x = k ? -0.3 : 0; const r1 = 0.1 - k * 0.022, r2 = r1 - 0.022; add(new THREE.CylinderGeometry(r2, r1, 0.17, 14), std(CREAM, 0.45), 0, 0.09, 0, g); par2 = g; }
    add(sph(0.02, 8, 6), std(CREAM, 0.45), 0, 0.19, 0, par2, {ink: false});
  }
  // mouth + smile + cheeks blush
  const mouth = sc(add(sph(0.2, 14, 10), std('#4a1624', 0.45), 0, -0.45, 0.5, head, {ink: false}), 1, 0.02, 0.7);
  const tongue = sc(add(sph(0.12, 12, 8), std('#f0788c', 0.5), 0, -0.47, 0.52, head, {ink: false}), 1, 0.02, 0.6);
  const smiles = [-1, 1].map((s) => { const a = add(new THREE.TorusGeometry(0.14, 0.021, 6, 16, PI), std('#2a1620', 0.6), s * 0.3, -0.36, 0.62, head, {ink: false}); a.rotation.set(0.15, s * 0.5, PI + s * 0.35); return a; });
  const blush = [-1, 1].map((s) => { const b = sc(add(sph(0.16, 14, 8), std('#f4808f', 0.9, {transparent: true, opacity: 0.6, depthWrite: false}), s * 0.5, -0.05, 0.5, head, {ink: false, cast: false}), 1, 0.8, 0.22); b.rotation.y = s * 0.7; return b; });

  // ================= pose: a pure function of the numbers in o =================
  root.userData.pose = (o = {}) => {
    const {smile = 0, walk = 0, amp = 0, bounce = 0, trunk = 0.12, curl = 0, ear = 0.2, lid = 0, brow = 0, mouthOpen = 0, headYaw = 0, headPitch = 0, lean = 0, hop = 0, tailSwing = 0, look = [0, 0], trunkSide = 0, legsUp = 0, blushA = 0.55} = o;
    const ph = walk * PI * 2;
    // legs: lateral-sequence gait (hind-left, front-left, hind-right, front-right)
    legs.forEach((lg, i) => {
      const {hip, knee, foot, ph: off, L} = lg;
      const f = ((walk - off) % 1 + 1) % 1, duty = amp > 0.9 ? 0.5 : 0.62, A = 0.34 * Math.min(amp, 1.4);
      let sw, lift = 0;
      if (f < duty) sw = lerp(-A, A, f / duty); else { const u = (f - duty) / (1 - duty); sw = lerp(A, -A, ease(u)); lift = Math.sin(PI * u); }
      hip.rotation.x = sw - legsUp * (i < 2 ? 0.9 : 0.5) - lift * 0.18 * amp;
      knee.rotation.x = lift * 0.75 * Math.min(amp, 1.3) + (legsUp ? 0.25 : 0);
      foot.rotation.x = -(hip.rotation.x + knee.rotation.x) * 0.85;
      lg.stance = lift === 0 && amp > 0; lg.lift = lift * 0.2 * Math.min(amp, 1.6); hip.position.y = L;
    });
    body.position.y = Math.abs(Math.sin(ph * 2)) * amp * 0.04 + hop + bounce * Math.sin(ph) * 0.02;
    body.rotation.x = lean; body.rotation.z = Math.sin(ph) * amp * 0.03;
    if (amp > 0) { body.updateMatrixWorld(true); groundLegs(root, legs);
      // v2: no part of a foot below the floor (v1 run strip dipped up to 5.6 cm): raise the body by the deepest dip
      let low = 0; const bx = new THREE.Box3(); for (const lg of legs) { bx.setFromObject(lg.foot); if (bx.min.y < low) low = bx.min.y; } if (low < -1e-4) { body.position.y -= low; body.updateMatrixWorld(true); } }   // planted soles stay on y = 0 while the body bobs and rolls
    head.rotation.set(headPitch + Math.sin(ph * 2) * amp * 0.02, headYaw, Math.sin(ph) * amp * 0.025);
    tail.rotation.z = Math.sin(ph + 1) * (0.12 + tailSwing * 0.45);   // v2: smaller swing so the tail stays against the rump tail.rotation.x = 0.32 + tailSwing * 0.3;
    tuft.rotation.z = Math.sin(ph * 2 + 2) * 0.2;
    // trunk: trunk 0 hangs, 1 reaches up; curl bends the tip further; sway while walking
    const total = -(1.0 + trunk * 2.3) + curl;
    segs.forEach((g, i) => { const w = (0.5 + i / (NS - 1)) / (NS * 1.0);
      g.rotation.x = total * (i === 0 ? 0.55 / NS * 1.4 : w * 1.05) + (i === 0 ? 0.1 * (1 - trunk) : 0.0) + Math.sin(ph - i * 0.5) * 0.045 * (1 - trunk) * (0.3 + amp);
      g.rotation.z = trunkSide / NS + Math.sin(ph * 0.5 - i * 0.6) * amp * 0.03; });
    // ears: flare opens them toward the viewer; flap while walking
    ears.forEach(({hinge, eg2, s}) => { eg2.rotation.y = lerp(0.8, 0.1, clamp(ear)) + Math.sin(ph * 2 + 0.4) * 0.1 * amp; hinge.rotation.z = -Math.sin(ph * 2 + 0.4) * 0.05 * amp; });
    eyes.forEach(({irisG, lidG, brow: br, s}) => {
      lidG.rotation.x = lerp(-1.18, 1.35, clamp(lid + 0.0)); irisG.position.x = look[0] * 0.035; irisG.position.y = look[1] * 0.035;
      br.position.y = 0.2 + Math.max(0, brow) * 0.07 - Math.max(0, -brow) * 0.03; br.rotation.z = s * -brow * 0.45; });
    smiles.forEach((a) => { a.visible = smile > 0.1; });
    mouth.scale.set(1, 0.02 + mouthOpen * 0.95, 0.7); mouth.position.y = -0.45 - mouthOpen * 0.16; tongue.scale.set(1, 0.02 + mouthOpen * 0.5, 0.6); tongue.position.y = -0.5 - mouthOpen * 0.2;
    blush.forEach((b) => { b.visible = blushA > 0.05; });
  };
  // deterministic idle for use in a scene: breathing, blinks, ear twitch
  root.userData.update = (t) => {
    const b = (t % 4.2) < 0.16 ? Math.sin(((t % 4.2) / 0.16) * PI) : 0;
    root.userData.pose({lid: b, ear: 0.25 + 0.06 * Math.sin(t * 1.3), trunk: 0.1 + 0.03 * Math.sin(t * 0.9), curl: 0.1 * Math.sin(t * 0.9 + 1), tailSwing: 0.1, look: [Math.sin(t * 0.7) * 0.5, 0], smile: 1, bounce: 1, headYaw: 0.08 * Math.sin(t * 0.5)});
  };
  root.userData.headHeight = 2.9;
  root.userData.pose({});
  return root;
}

// setPose(t, action, opts): a pure function of time, like the other animals. Wraps the numeric pose(o) above.
export function createElephantPainted() {
  const root = elephantBody(), P = root.userData.pose, head = root.userData.head ?? root;
  const env = (p) => smoothstepE(0, 0.2, p) * (1 - smoothstepE(0.85, 1, p));
  function smoothstepE(a, b, x) { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }
  const blinkOf = (t) => ((t % 4.2) < 0.16 ? Math.sin(((t % 4.2) / 0.16) * PI) : 0);
  function setPose(t, action = 'idle', o = {}) {
    const {mouthOpen = 0, phase = 0, noBlink = false} = o, lid = noBlink ? 0 : blinkOf(t), k = env(clamp(phase));
    const base = {lid, smile: 1, bounce: 1, mouthOpen, ear: 0.25 + 0.06 * Math.sin(t * 1.3), trunk: 0.3 + 0.03 * Math.sin(t * 0.9), curl: 0.15 + 0.1 * Math.sin(t * 0.9 + 1), tailSwing: 0.1, look: [Math.sin(t * 0.7) * 0.5, 0], headYaw: 0.08 * Math.sin(t * 0.5)};
    if (action === 'rest') return P({trunk: 0.3, curl: 0.15});
    if (action === 'idle') return P(base);
    if (action === 'walk') return P({...base, walk: (t * 0.62) % 1, amp: 1, ear: 0.3 + 0.1 * Math.sin(t * 3), trunk: 0.3, tailSwing: 0.25, headYaw: 0.05 * Math.sin(t * 1.9)});
    if (action === 'run') return P({...base, walk: (t * 1.25) % 1, amp: 1.5, ear: 0.85, trunk: 0.42, curl: 0.25, lean: 0.05, mouthOpen: Math.max(mouthOpen, 0.3), brow: 0.5, tailSwing: 0.6, lid: 0});
    if (action === 'trumpet') return P({...base, trunk: 0.3 + 0.67 * k, curl: 0.15 - 0.45 * k, ear: 0.25 + 0.75 * k, mouthOpen: Math.max(mouthOpen, 0.95 * k), headPitch: -0.28 * k, brow: 0.8 * k, lid: 0, look: [0, 0.2 * k]});
    if (action === 'hop') { const h = Math.abs(Math.sin(t * 6)); return P({...base, hop: h * 0.22, legsUp: h * 0.35, ear: 0.3 + 0.6 * h, trunk: 0.35, mouthOpen: 0.4, brow: 0.5, tailSwing: 0.5}); }
    if (action === 'scared') return P({...base, ear: 1, trunk: 0.3, curl: 0.8, brow: -1, mouthOpen: Math.max(mouthOpen, 0.5), bounce: 3 * Math.sin(t * 40), lid: 0, headPitch: -0.12, tailSwing: 0.7, hop: 0.02 * Math.sin(t * 38)});
    if (action === 'lookBack') return P({...base, headYaw: 1.0 * k, headPitch: -0.05 * k, ear: 0.6, trunk: 0.25, curl: 0.4, brow: -0.5 * k, lid: 0, look: [-0.6 * k, 0]});
    throw new Error('elephant: no action ' + action);
  }
  setPose(0, 'idle', {noBlink: true});
  return {root, head, setPose, feet: root.userData.feet};
}
