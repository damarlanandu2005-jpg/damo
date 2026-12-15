// Painted-look kit for the joint-tree animals (method: docs/animal_approach/ANIMAL_BUILD_APPROACH.md).
// Look = the weaver bird's: smooth shapes, canvas-painted fur/skin textures, a small emissive map so colours stay warm in shade, NO outline.
// Animals built from this kit face +z and stand on y = 0; the library adapters rotate them to the repo's +x convention.
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE};
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const rr = (i, k = 0) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5; return s - Math.floor(s); };   // seeded noise 0..1

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
// painted material: map + small emissive map (as weaver3d/bird.js does) so shade never goes grey
export const paint = (w, h, f, o = {}) => { const t = canvasTex(w, h, f); return new THREE.MeshStandardMaterial({map: t, roughness: o.rough ?? 0.8, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: o.glow ?? 0.22, ...(o.extra || {})}); };
export const flat = (color, rough = 0.7, glow = 0.12) => new THREE.MeshStandardMaterial({color, roughness: rough, emissive: color, emissiveIntensity: glow});

// irregular blob (a patch of colour with a wobbly edge) drawn at pixel centre (x,y) with radii rx, ry; wraps around u
export function blob(c, w, x, y, rx, ry, color, seed = 1) {
  c.fillStyle = color;
  for (const ox of [-w, 0, w]) {
    c.beginPath(); const N = 18;
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, k = 1 + 0.22 * Math.sin(a * 3 + seed * 2.1) + 0.12 * Math.sin(a * 5 + seed * 4.7), px = x + ox + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.closePath(); c.fill();
  }
}
// fur: vertical gradient + optional blobs + hundreds of short strokes that take their colour from the pixel below (a little lighter or darker)
export function furMat({w = 512, h = 256, top, mid, bot, spots = [], spotColor, strokes = 900, len = 11, seed = 1, rough = 0.85, glow = 0.22, dir = 'down'} = {}) {
  return paint(w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(0.55, mid ?? top); g.addColorStop(1, bot ?? mid ?? top); c.fillStyle = g; c.fillRect(0, 0, w, h);
    spots.forEach((s, i) => blob(c, w, s.u * w, s.v * h, s.rx * w, s.ry * h, s.color ?? spotColor, i + seed));
    const px = c.getImageData(0, 0, w, h).data; c.lineCap = 'round';
    for (let i = 0; i < strokes; i++) {
      const x = rr(i, seed) * w, y = rr(i, seed + 1) * h, p = (Math.floor(y) * w + Math.floor(x)) * 4, up = rr(i, seed + 2) > 0.5 ? 1.13 : 0.86;
      const a = (dir === 'down' ? Math.PI / 2 : 0) + (rr(i, seed + 3) - 0.5) * 0.9, L = len * (0.6 + rr(i, seed + 4) * 0.9);
      c.strokeStyle = `rgba(${Math.min(255, px[p] * up) | 0},${Math.min(255, px[p + 1] * up) | 0},${Math.min(255, px[p + 2] * up) | 0},0.5)`; c.lineWidth = 1.6 + rr(i, seed + 5) * 2.4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
    }
  }, {rough, glow});
}

// ---- compatibility helpers (same names the joint-tree animals use) ----
export const std = (color, rough = 0.85, extra) => new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});
export const sc = (m, x, y, z) => { m.scale.set(x, y, z); return m; };
export const group = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
export const sph = (r, ws = 24, hs = 16) => new THREE.SphereGeometry(r, ws, hs);
export const smooth = (g) => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = mergeVertices(g, 1e-4); m.computeVertexNormals(); return m; };
export const add = (g, m, x = 0, y = 0, z = 0, p, o = {}) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = o.cast ?? true; mesh.receiveShadow = true; p?.add(mesh); return mesh; };   // o.ink is ignored: no outlines in this look
export const outlinedMesh = (geo, mat, _t, o = {}) => { const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = o.castShadow ?? true; m.receiveShadow = true; g.add(m); return g; };   // name kept so animal code reads the same; draws no outline
export const inkSolidMat = new THREE.MeshBasicMaterial({color: '#2a1a14'});   // thin dark lines (brows, smile)

export function createPinkBlushMat(rgb = '255,130,166', alpha = 0.7) {
  const t = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(0.6, `rgba(${rgb},${alpha * 0.55})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
}
export function buildTaperedTube(curve, tubular, radial, rf, capped = true) {
  const fr = curve.computeFrenetFrames(tubular, false), pos = [], idx = [], P = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) { const u = i / tubular; curve.getPointAt(u, P); const N = fr.normals[i], B = fr.binormals[i], r = Math.max(rf(u), 0.0005);
    for (let j = 0; j <= radial; j++) { const v = j / radial * Math.PI * 2, c = -Math.cos(v) * r, s = Math.sin(v) * r; pos.push(P.x + c * N.x + s * B.x, P.y + c * N.y + s * B.y, P.z + c * N.z + s * B.z); } }
  for (let i = 1; i <= tubular; i++) for (let j = 1; j <= radial; j++) { const a = (radial + 1) * (i - 1) + (j - 1), b = (radial + 1) * i + (j - 1), c = (radial + 1) * i + j, d = (radial + 1) * (i - 1) + j; idx.push(a, b, d, b, c, d); }
  if (capped) for (const [i, sgn] of [[0, -1], [tubular, 1]]) { curve.getPointAt(i / tubular, P); const ci = pos.length / 3; pos.push(P.x, P.y, P.z); const T = fr.tangents[i];
    for (let j = 0; j < radial; j++) { const a = (radial + 1) * i + j, b = a + 1; const A = new THREE.Vector3(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]), Bv = new THREE.Vector3(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]); const nrm = Bv.clone().sub(A).cross(P.clone().sub(A)); (nrm.dot(T) * sgn > 0) ? idx.push(a, b, ci) : idx.push(b, a, ci); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const deterministicBlink = (t, offset = 0, period = 3.2) => { const ph = (t + offset) % period; return ph < 0.16 ? Math.sin(ph / 0.16 * Math.PI) : 0; };

// glossy eye, painted look: a white glossy ball, an iris cap lying ON the ball (so a closed lid always covers it), glints painted in, a lid shell in the face material
export function createGlossyEye({radius = 0.25, irisColor = '#6e3d18', irisRing = '#261206', lidMat} = {}) {
  const mount = new THREE.Group(), r = radius;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), new THREE.MeshStandardMaterial({color: '#fffdfa', roughness: 0.25, emissive: '#ffffff', emissiveIntensity: 0.32})); ball.receiveShadow = true; mount.add(ball);
  const look = new THREE.Group(); mount.add(look);
  const tex = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const R = w / 2;
    c.fillStyle = irisRing; c.beginPath(); c.arc(R, R, R - 2, 0, 7); c.fill();
    const g = c.createRadialGradient(R, R * 1.25, 8, R, R, R * 0.9); g.addColorStop(0, '#c98d4e'); g.addColorStop(0.55, irisColor); g.addColorStop(1, irisRing); c.fillStyle = g; c.beginPath(); c.arc(R, R, R * 0.88, 0, 7); c.fill();
    c.fillStyle = '#0c0608'; c.beginPath(); c.arc(R, R, R * 0.36, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(R * 0.72, R * 0.62, R * 0.2, 0, 7); c.fill(); c.beginPath(); c.arc(R * 1.28, R * 1.34, R * 0.09, 0, 7); c.fill(); });
  const ig = new THREE.SphereGeometry(r * 1.008, 32, 14, 0, Math.PI * 2, 0, 0.74); ig.rotateX(Math.PI / 2);
  { const p = ig.attributes.position, uv = new Float32Array(p.count * 2), k = 1 / (2 * r * Math.sin(0.74) * 1.008); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * k + 0.5; uv[i * 2 + 1] = p.getY(i) * k + 0.5; } ig.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  look.add(new THREE.Mesh(ig, new THREE.MeshBasicMaterial({map: tex, transparent: true})));
  const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lidMat); mount.add(lid);
  const OPEN = -0.78;
  function setState({blink = 0, widen = 0, lookX = 0, lookY = 0} = {}) { lid.rotation.x = lerp(OPEN - widen * 0.45, Math.PI / 2 + 0.12, clamp(blink)); look.rotation.y = lookX * 0.4; look.rotation.x = -lookY * 0.35; mount.scale.setScalar(1 + widen * 0.1); }
  setState(); return {mount, setState};
}

// invisible marker at the lowest point of a foot (measured at rest, so it follows the real geometry); used by the gait checks and by the stance height fix
export function soleMarker(foot) {
  foot.updateWorldMatrix(true, true); const b = new THREE.Box3(), w = new THREE.Vector3(); foot.traverse((o) => { if (o.isMesh) b.expandByObject(o); }); foot.getWorldPosition(w);
  const m = new THREE.Object3D(); m.name = 'sole'; m.position.set(0, b.min.y - w.y, 0); foot.add(m); return m;
}
// one stride phase f in [0,1): stance sweeps the leg back at constant speed (planted foot), swing lifts and returns with easing. Returns {th, kn}.
export function stride(f, duty, A, kneeAmp) {
  if (f < duty) return {th: lerp(-A, A, f / duty), kn: 0, h: 0};
  const u = (f - duty) / (1 - duty), w = clamp((u - 0.08) / 0.84, 0, 1), e = w * w * (3 - 2 * w), s = Math.sin(Math.PI * u);
  return {th: lerp(A, -A, e) - s * 0.12, kn: s * kneeAmp, h: s};   // h = 0..1 lift profile used by groundLegs for swing clearance
}

// exact grounding for walk/run: after a pose is set, lower the hip of every stance leg until its sole touches y = 0, and raise any swing leg whose sole would dig in.
export function groundLegs(root, legs) {
  root.updateMatrixWorld(true); const w = new THREE.Vector3();
  for (const l of legs) { l.sole.getWorldPosition(w); l.hip.position.y += (l.stance ? 0 : (l.lift || 0)) - w.y; }   // sole exactly on the floor in stance; swing sole follows the lift profile
  root.updateMatrixWorld(true);
}
