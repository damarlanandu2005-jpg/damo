/* ================= v2: vehicles with see-through windows, interiors and people ================= */
const ctex = (w, h, draw) => { const t = canvasTex(w, h, draw); LABELS.push([t, (c) => draw(c, w, h)]); return t; };
const stShape = shape, stLine = line, stFace = face;
const mm = (c, r = 0.7, m = 0) => mat(c, r, m);
const M = {};   // cached materials
const mc = (c, r = 0.7, m = 0) => M[c + r + m] ?? (M[c + r + m] = mat(c, r, m));
const emis = (c) => new THREE.MeshBasicMaterial({color: c, toneMapped: false});
const vcMat = (r = 0.4, m = 0.15) => new THREE.MeshStandardMaterial({vertexColors: true, roughness: r, metalness: m});
function shapedBody(L, H, W, {nose = 1.2, taper = 0.78, drop = 0.5, front = true, back = false, base = '#ffffff', bands = null} = {}) {
  const geo = new THREE.BoxGeometry(L, H, W, 16, bands ? 28 : 6, 8), p = geo.attributes.position;
  if (bands) { const col = new Float32Array(p.count * 3), cc = new THREE.Color(); for (let i = 0; i < p.count; i++) { const ya = p.getY(i) + H / 2; cc.set(base); for (const [y0, y1, c] of bands) if (ya >= y0 - 0.001 && ya < y1) cc.set(c); col.set([cc.r, cc.g, cc.b], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    for (const [sgn, on] of [[1, front], [-1, back]]) { if (!on) continue; const u = clamp((sgn * x - (L / 2 - nose)) / nose); if (u > 0) { z *= lerp(1, taper, u * u); if (y > 0) y -= drop * u * u * (y / (H / 2)); } }
    p.setXYZ(i, x, y, z); }
  geo.computeVertexNormals(); return geo;
}
const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const cylX = (r, len, m, x, y, z, p, seg = 16) => { const o = cyl(r, r, len, m, x, y, z, p, seg); o.rotation.z = Math.PI / 2; return o; };   // axis along x
const cylZ = (r, len, m, x, y, z, p, seg = 16) => { const o = cyl(r, r, len, m, x, y, z, p, seg); o.rotation.x = Math.PI / 2; return o; };   // axis along z
function groundPlane(g, w, d, color, y = 0) { const o = add(new THREE.PlaneGeometry(w, d), mat(color, 0.95), 0, y, 0, g, false); o.rotation.x = -Math.PI / 2; return o; }
function wheel(g, x, y, z, r = 0.45, w = 0.16) { cylZ(r, w, mc('#2a2824', 0.5, 0.6), x, y, z, g, 24); cylZ(r * 0.5, w + 0.03, mc('#b8bcc4', 0.3, 0.8), x, y, z, g, 14); cylZ(r * 1.04, 0.03, mc('#3a3834', 0.5, 0.7), x, y, z + (z > 0 ? -w / 2 : w / 2), g, 24); }

/* ---------- people: our drawn stickmen (stick.js): big hand-drawn head, bean body, thin limbs, dot hands. Cards that turn to the camera (see main.js), lying ones lie flat ---------- */
const SH = {  // cast variants per kind
  man: [{c1: '#3a6ab0'}, {c1: '#c8483a'}, {c1: '#4a9a5a'}, {c1: '#e0a83a'}, {c1: '#7a4a9a'}, {c1: '#d8d4c8'}].map((v, i) => ({hair: i % 3 === 0 ? '#17101a' : '#2a1c22', ...(i % 2 ? {top: 'badge', c2: '#e8e0d0'} : {}), ...v})).concat([{hat: 'beanie', hatC: '#f4f0e4', hair: '#17101a', c1: '#e8e4d8', top: 'badge', c2: '#8a8e98', stache: '#2a1c22'}, {hair: '#8d8794', c1: '#5a7a9a', top: 'waistcoat', c2: '#2a3a4a', specs: true, stache: '#8d8794'}, {hat: 'cap', capC: '#2a5ac8', brimC: '#17101a', c1: '#2a5ac8', c2: '#e8e0d0', top: 'badge', hair: '#17101a'}, {top: 'waistcoat', c1: '#f3ead6', c2: '#3a3a5a', specs: true, hair: '#2a1c22'}, {top: 'uniform', c1: '#2a4a8a', c2: '#17101a', hair: '#17101a'}, {stache: '#17101a', c1: '#8a3a2a', hair: '#17101a', top: 'badge', c2: '#e0d0b0'}]),
  woman: [{c1: '#d83a7a', c2: '#ffd24a'}, {c1: '#2a9a8a', c2: '#f0e0a0'}, {c1: '#e0a030', c2: '#8a2a2a'}, {c1: '#8a3ab0', c2: '#f4d870'}].map((v) => ({hat: 'bun', hair: '#1c1218', top: 'dress', ...v})).concat([{hair: '#8d8794', c1: '#f4f0e4', c2: '#c8342c'}, {hat: 'bonnet', hatC: '#2a2a30', hair: '#2a2a30', c1: '#2a2a30', c2: '#6a6e78'}, {c1: '#2a5ac8', c2: '#f0f0f0'}, {c1: '#e8a030', c2: '#2a7a4a'}].map((v) => ({hat: 'bun', hair: '#1c1218', top: 'dress', ...v}))),
  kid: [{c1: '#e8c030', top: 'overalls', c2: '#3a6ab0', hair: '#17101a'}, {c1: '#5ac0a0', top: 'overalls', c2: '#e05a5a', hair: '#17101a'}, {top: 'uniform', c1: '#f4f0e4', c2: '#2a3a7a', hair: '#17101a'}, {hat: 'bonnet', hatC: '#2a3a7a', top: 'dress', c1: '#f4f0e4', c2: '#2a3a7a', hair: '#17101a'}, {top: 'overalls', c1: '#e05a5a', c2: '#3a6ab0', hair: '#2a1c22'}],
  khaki: [{hat: 'cap', capC: '#b8a878', brimC: '#6a5a38', c1: '#b8a878', c2: '#8a7a58', top: 'uniform'}],
  tt: [{hat: 'cap', capC: '#17101a', brimC: '#0a0a10', c1: '#17101a', c2: '#f2f2f2', top: 'coat', hair: '#17101a'}],
  worker: [{hat: 'cap', capC: '#2a8a4a', brimC: '#17101a', c1: '#2a8a4a', c2: '#e8e0d0', top: 'badge', hair: '#17101a'}],
  porter: [{hat: 'cap', capC: '#c8342c', brimC: '#7a1a14', c1: '#c8342c', c2: '#ffd24a', top: 'badge', hair: '#17101a'}],
};
const FACES = ['neutral', 'calm', 'flat', 'neutral', 'laugh', 'calm'];
const CARDS = {};
const blobT2 = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(10,8,20,.55)'); g.addColorStop(1, 'rgba(10,8,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const itemOver = (item, kind) => (c, h, head) => {
  const [ax, ay] = h.A, [bx, by] = h.B;
  if (item === 'eating') { stShape(c, '#c8ccd4', () => c.ellipse(ax + 0.02, ay - 0.02, 0.17, 0.045, 0, 0, 7), 0.012); stShape(c, '#f4efe0', () => c.ellipse(ax - 0.04, ay + 0.02, 0.06, 0.035, 0, 0, 7), 0.008); stShape(c, '#e8d8a0', () => c.ellipse(ax + 0.07, ay + 0.02, 0.05, 0.03, 0, 0, 7), 0.008); stLine(c, '#c8ccd4', 0.016, () => { c.moveTo(bx, by); c.lineTo(bx + 0.06, by - 0.06); }); }
  if (item === 'kettle') { stShape(c, '#a8acb4', () => c.roundRect(ax - 0.12, ay - 0.02, 0.24, 0.2, 0.05), 0.014); stLine(c, '#17101a', 0.02, () => { c.moveTo(ax + 0.12, ay + 0.1); c.quadraticCurveTo(ax + 0.2, ay + 0.2, ax + 0.1, ay + 0.2); }); stLine(c, '#a8acb4', 0.03, () => { c.moveTo(ax - 0.12, ay + 0.08); c.lineTo(ax - 0.24, ay + 0.0); }); stLine(c, '#b9772e', 0.014, () => { c.moveTo(ax - 0.24, ay + 0.0); c.lineTo(bx - 0.0, by + 0.12); }); stShape(c, '#f4f0e4', () => { c.moveTo(bx - 0.045, by + 0.12); c.lineTo(bx + 0.045, by + 0.12); c.lineTo(bx + 0.032, by - 0.03); c.lineTo(bx - 0.032, by - 0.03); }, 0.01); }
  if (item === 'phone') { stShape(c, '#17101a', () => c.roundRect(bx - 0.045, by - 0.02, 0.09, 0.15, 0.015), 0.01); stShape(c, '#9ad8ff', () => c.rect(bx - 0.032, by + 0.0, 0.064, 0.11), 0); }
  if (item === 'cup') { stShape(c, '#c8a070', () => { c.moveTo(bx - 0.05, by + 0.1); c.lineTo(bx + 0.05, by + 0.1); c.lineTo(bx + 0.035, by - 0.03); c.lineTo(bx - 0.035, by - 0.03); }, 0.012); stLine(c, '#fff', 0.02, () => { c.moveTo(bx - 0.03, by + 0.13); c.quadraticCurveTo(bx, by + 0.18, bx + 0.03, by + 0.13); }); }
  if (item === 'bag') { stShape(c, '#8a4a2a', () => c.roundRect(ax - 0.1, ay - 0.2, 0.2, 0.17, 0.03), 0.014); stLine(c, '#17101a', 0.014, () => { c.moveTo(ax - 0.05, ay - 0.02); c.quadraticCurveTo(ax, ay + 0.06, ax + 0.05, ay - 0.02); }); }
  if (item === 'satchel') { stLine(c, '#5a3a1a', 0.03, () => { c.moveTo(-0.14, 0.82); c.lineTo(0.18, 0.2); }); stShape(c, '#5a3a1a', () => c.roundRect(0.1, 0.08, 0.22, 0.17, 0.03), 0.014); }
  if (item === 'newspaper') { stShape(c, '#f4f0e0', () => c.roundRect(-0.28, 0.5, 0.56, 0.42, 0.01), 0.012); for (let i = 0; i < 4; i++) stLine(c, '#8a867a', 0.012, () => { c.moveTo(-0.22, 0.58 + i * 0.09); c.lineTo(0.22, 0.58 + i * 0.09); }); stShape(c, '#c8c4b8', () => c.rect(-0.22, 0.82, 0.2, 0.06), 0.004); }
  if (item === 'trolleybag') { stLine(c, '#8a8e98', 0.02, () => { c.moveTo(ax, ay); c.lineTo(ax + 0.2, 0.12); }); stShape(c, '#2a4a8a', () => c.roundRect(ax + 0.12, 0.0, 0.34, 0.5, 0.04), 0.016); stLine(c, '#f0f0f0', 0.012, () => { c.moveTo(ax + 0.3, 0.05); c.lineTo(ax + 0.3, 0.45); }); }
  if (item === 'flag') { stLine(c, '#6a4a2a', 0.022, () => { c.moveTo(bx, by - 0.1); c.lineTo(bx - 0.02, by + 0.62); }); stShape(c, '#2aa04a', () => { c.moveTo(bx - 0.02, by + 0.62); c.lineTo(bx - 0.4, by + 0.58); c.lineTo(bx - 0.38, by + 0.34); c.lineTo(bx - 0.02, by + 0.38); }, 0.012); }
  if (item === 'broom') { stLine(c, '#8a6a3a', 0.03, () => { c.moveTo(bx - 0.1, by + 0.7); c.lineTo(bx + 0.08, 0.02); }); stShape(c, '#c8a85a', () => { c.moveTo(bx + 0.0, 0.18); c.lineTo(bx + 0.26, 0.18); c.lineTo(bx + 0.32, 0.0); c.lineTo(bx - 0.04, 0.0); }, 0.012); }
  if (item === 'cane') { stLine(c, '#5a3a1a', 0.028, () => { c.moveTo(ax, ay + 0.02); c.lineTo(ax + 0.04, 0.0); }); stLine(c, '#5a3a1a', 0.03, () => { c.moveTo(ax, ay + 0.02); c.quadraticCurveTo(ax + 0.04, ay + 0.1, ax - 0.05, ay + 0.1); }); }
  if (item === 'bottle') { stShape(c, '#9ad8ff', () => c.roundRect(bx - 0.04, by - 0.02, 0.08, 0.22, 0.03), 0.01); stShape(c, '#2a5ac8', () => c.rect(bx - 0.025, by + 0.2, 0.05, 0.04), 0.006); }
  if (item === 'headload') { const [hx, hy] = head; stShape(c, '#3a6a8a', () => c.roundRect(hx - 0.2, hy + 0.27, 0.4, 0.2, 0.03), 0.016); stShape(c, '#a87a3a', () => c.roundRect(hx - 0.14, hy + 0.47, 0.28, 0.17, 0.03), 0.016); stLine(c, '#17101a', 0.012, () => { c.moveTo(hx - 0.2, hy + 0.36); c.lineTo(hx + 0.2, hy + 0.36); }); }
};
const CV3 = new THREE.Vector3();
function human(parent, x, y, z, o = {}) {
  const k = o.kind ?? 'man', pose = o.pose ?? 'stand', g = group(x, y, z, parent), id = Math.abs(Math.floor(o.id ?? hc++));
  if ((pose === 'walk' || pose === 'run') && !o.still) g.userData.mv = {ax: 'x', p0: x, v: (pose === 'run' ? 3.0 : 1.3) * (id % 2 ? 1 : -1), amp: 5, ph: id * 1.7, mode: 'tri', bob: 1};
  const list = SH[k] ?? SH.man, v = id % list.length, item = k === 'porter' && pose === 'stand' && o.item !== 'none' && !o.item ? 'headload' : o.item;
  const fname = pose === 'lie' ? 'sleep' : FACES[(id * 7 + 3) % FACES.length], key = [k, v, pose, item, fname, pose === 'sit' ? (o.seatY ?? 0.45) : 0, o.arm ? 1 : 0].join('|');
  const s = (k === 'kid' ? 0.78 : 1.12) * (o.scale ?? 1); g.userData.human = {kind: k, id, pose, item, seatY: o.seatY ?? 0.45, s, still: !!o.still};
  if (!CARDS[key]) {
    const w = 2.4, cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const draw = (ppu) => { cv.width = cv.height = w * ppu; const c = cv.getContext('2d'); c.translate(cv.width / 2, cv.height - 0.12 * ppu); c.scale(ppu, -ppu); c.lineJoin = c.lineCap = 'round';
    const sy = (o.seatY ?? 0.45) / s;
    const P = pose === 'sit' ? rest({hip: [0, sy], fA: [0.3, 0.03], fB: [-0.3, 0.03], hA: [0.3, sy + 0.05], hB: [-0.3, sy + 0.05], face: stFace(fname)})
      : pose === 'lie' ? rest({hA: [0.2, 0.28], hB: [-0.2, 0.28], face: stFace(fname)})
      : pose === 'walk' ? rest({lean: 0.07, face: stFace(fname), yaw: 0.0, fA: [0.3, 0.05], fB: [-0.22, 0.0], hA: [-0.2, 0.42], hB: [0.34, 0.5]})
      : pose === 'run' ? rest({lean: 0.2, tilt: 0.05, face: stFace('laugh'), fA: [0.42, 0.14], fB: [-0.36, 0.0], hA: [-0.38, 0.55], hB: [0.4, 0.62], hip: [0, 0.5]})
      : pose === 'walk2' ? rest({lean: 0.07, face: stFace(fname), fA: [-0.22, 0.0], fB: [0.3, 0.05], hA: [0.34, 0.5], hB: [-0.2, 0.42]})
      : pose === 'run2' ? rest({lean: 0.2, tilt: 0.05, face: stFace('laugh'), fA: [-0.36, 0.0], fB: [0.42, 0.14], hA: [0.4, 0.62], hB: [-0.38, 0.55], hip: [0, 0.5]})
      : pose === 'talk' || pose === 'talk2' ? rest({face: stFace(pose === 'talk' ? 'talkA' : 'talkB'), hA: [0.27, 0.46], hB: pose === 'talk' ? [-0.45, 0.88] : [-0.4, 0.7]})
      : pose === 'eat' || pose === 'eat2' ? rest({face: stFace(pose === 'eat' ? 'eatA' : 'calm'), hA: [0.3, 0.58], hB: pose === 'eat' ? [0.18, 1.0] : [0.28, 0.62]})
      : pose === 'pour' || pose === 'pour2' ? rest({face: stFace('calm'), hA: [0.5, pose === 'pour' ? 1.0 : 0.9], hB: [0.3, 0.52]})
      : pose === 'wave' ? rest({face: stFace('laugh'), hB: [-0.42, 1.02], hA: [0.27, 0.46]})
      : pose === 'point' ? rest({face: stFace(fname), hA: [0.66, 0.66], hB: [-0.27, 0.46]})
      : pose === 'cheer' ? rest({face: stFace('laugh'), hA: [0.42, 1.04], hB: [-0.42, 1.04], hip: [0, 0.48]})
      : pose === 'namaste' ? rest({face: stFace('calm'), hA: [0.1, 0.6], hB: [-0.1, 0.6], tilt: 0.05})
      : pose === 'read' ? rest({face: stFace('calm'), hA: [0.2, 0.62], hB: [-0.2, 0.62], tilt: -0.04})
      : pose === 'squat' ? rest({hip: [0, 0.3], fA: [0.3, 0.02], fB: [-0.3, 0.02], hA: [0.28, 0.26], hB: [-0.28, 0.26], face: stFace(fname)})
      : rest({face: stFace(fname), hB: item === 'phone' || item === 'cup' ? [0.22, 0.95] : o.arm ? [-0.3, 1.05] : [-0.27, 0.46], hA: item === 'bag' ? [0.27, 0.3] : item === 'headload' ? [0.28, 1.15] : [0.27, 0.46], eA: item === 'headload' ? 1 : 1});
    P.over = item ? itemOver(item, k) : undefined; if (item === 'headload') P.hB = [-0.28, 1.15];
    drawStick(c, SH[k]?.[v] ?? SH.man[v], P); t.needsUpdate = true; };
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.onUpdate = () => { if (cv.width > 1) { cv.width = cv.height = 1; } };
    CARDS[key] = new THREE.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false, color: '#f0eef4'}); CARDS[key].userData.draw = draw;
  }
  const piv = group(0, 0, 0, g); piv.userData.card = pose !== 'lie';
  const card = add(new THREE.PlaneGeometry(2.4, 2.4), CARDS[key], 0, (2.4 / 2 - 0.12) * s, 0, piv, false); card.scale.setScalar(s); card.onBeforeRender = (r, sc, cam) => { const m = CARDS[key]; card.getWorldPosition(CV3); const d = cam.position.distanceTo(CV3), need = d < 5 ? 340 : d < 10 ? 240 : d < 22 ? 160 : 100; if ((m.userData.ppu || 0) < need * 0.95) { m.userData.ppu = need; m.userData.draw(need); } };
  if (pose === 'stand') { const bl = add(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshBasicMaterial({map: blobT2, transparent: true, depthWrite: false}), 0, 0.015, 0, g, false); bl.rotation.x = -Math.PI / 2; }
  if (pose === 'lie') { card.position.set(0, (2.4 / 2 - 0.12) * s, 0); }
  return g;
}

// ---- keyframed actors: keys = [{t, p:[x,y,z], pose, item?, vis?, e?}] (t in seconds, positions in parent space). Poses alternate frames (walk/walk2 ...) in main.js.
const ALT = {walk: ['walk', 'walk2', 2.6], run: ['run', 'run2', 4.2], talk: ['talk', 'talk2', 3.1], eat: ['eat', 'eat2', 1.1], pour: ['pour', 'pour2', 0.9]};
function actor(parent, o) {
  const k0 = o.keys[0], g = group(k0.p[0], k0.p[1], k0.p[2], parent), V = {};
  for (const k of o.keys) { const names = ALT[k.pose] ? [ALT[k.pose][0], ALT[k.pose][1]] : [k.pose], it = k.item ?? o.item ?? (k.pose.startsWith('eat') ? 'eating' : k.pose.startsWith('pour') ? 'kettle' : undefined);
    names.forEach((nm) => { const key = nm + '|' + it; if (!V[key]) { const h = human(g, 0, 0, 0, {kind: o.kind ?? 'man', id: o.id, pose: nm, item: it, still: true, seatY: o.seatY ?? 0.45, scale: o.scale}); h.visible = false; V[key] = h; } }); k._it = it; }
  g.userData.actor = {keys: o.keys, V, ph: (o.id || 0) * 0.37, lastp: null, kind: o.kind ?? 'man', id: Math.abs(Math.floor(o.id ?? 0)), seatY: o.seatY ?? 0.45, scale: o.scale}; return g;
}
function tl(o, keys) { o.userData.tl = keys; o.position.set(...keys[0].p); return o; }
window.ALT = ALT;
window.CARDS_ = CARDS;
