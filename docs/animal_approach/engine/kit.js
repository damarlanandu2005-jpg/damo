// kit.js: compatible helpers for Ellie's createEllie() (written to the names/signatures the code imports).
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE};
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const INKC = '#1c1626';

// 3-step toon ramp
const ramp = (() => { const d = new Uint8Array([120, 190, 255, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export function toonMat(color, o = {}) {
  const lift = o.emissiveLift ?? 0.1;
  const m = new THREE.MeshToonMaterial({color, gradientMap: ramp});
  if (o.map) { m.map = o.map; m.emissiveMap = o.map; m.emissive = new THREE.Color('#ffffff').multiplyScalar(lift); }
  else m.emissive = new THREE.Color(color).multiplyScalar(lift);
  return m;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function normalizePlanarUVs(geo) {
  geo.computeBoundingBox(); const b = geo.boundingBox, p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  const sx = b.max.x - b.min.x || 1, sy = b.max.y - b.min.y || 1;
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - b.min.x) / sx; uv[i * 2 + 1] = (p.getY(i) - b.min.y) / sy; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
export function createPinkBlushMat(rgb = '255,130,166', alpha = 0.7) {
  const t = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(0.6, `rgba(${rgb},${alpha * 0.55})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
}
export const inkBackMat = new THREE.MeshBasicMaterial({color: INKC, side: THREE.BackSide});
export const inkSolidMat = new THREE.MeshBasicMaterial({color: INKC});
const hullMat = new THREE.MeshBasicMaterial({color: INKC, side: THREE.BackSide});
hullMat.onBeforeCompile = (s) => { s.uniforms.hw = hullMat.userData.hw ??= {value: 0.02}; };
const smoothHull = (g) => { const h = g.clone(); h.deleteAttribute('uv'); h.deleteAttribute('normal'); const m = mergeVertices(h, 1e-4); m.computeVertexNormals(); return m; };
// mesh + inverted-hull outline (offset along smooth normals by `t` metres)
export function outlinedMesh(geo, mat, t = 0.02, o = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = o.castShadow ?? true; m.receiveShadow = true; g.add(m);
  const hg = smoothHull(geo), p = hg.attributes.position, n = hg.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
  const h = new THREE.Mesh(hg, inkBackMat); h.castShadow = false; g.add(h); return g;
}
// tube along a curve with radius profile r(u); capped = close both ends
export function buildTaperedTube(curve, tubular, radial, rf, capped = true) {
  const fr = curve.computeFrenetFrames(tubular, false), pos = [], idx = [], P = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular; curve.getPointAt(u, P); const N = fr.normals[i], B = fr.binormals[i], r = Math.max(rf(u), 0.0005);
    for (let j = 0; j <= radial; j++) { const v = j / radial * Math.PI * 2, c = -Math.cos(v) * r, s = Math.sin(v) * r; pos.push(P.x + c * N.x + s * B.x, P.y + c * N.y + s * B.y, P.z + c * N.z + s * B.z); }
  }
  for (let i = 1; i <= tubular; i++) for (let j = 1; j <= radial; j++) { const a = (radial + 1) * (i - 1) + (j - 1), b = (radial + 1) * i + (j - 1), c = (radial + 1) * i + j, d = (radial + 1) * (i - 1) + j; idx.push(a, b, d, b, c, d); }
  if (capped) for (const [i, sgn] of [[0, -1], [tubular, 1]]) {
    curve.getPointAt(i / tubular, P); const ci = pos.length / 3; pos.push(P.x, P.y, P.z); const T = fr.tangents[i];
    for (let j = 0; j < radial; j++) { const a = (radial + 1) * i + j, b = a + 1;
      const A = new THREE.Vector3(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]), Bv = new THREE.Vector3(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]);
      const nrm = Bv.clone().sub(A).cross(P.clone().sub(A)); (nrm.dot(T) * sgn > 0) ? idx.push(a, b, ci) : idx.push(b, a, ci); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const deterministicBlink = (t, offset = 0, period = 3.2) => { const ph = (t + offset) % period; return ph < 0.16 ? Math.sin(ph / 0.16 * Math.PI) : 0; };

// big glossy cartoon eye: white ball, painted iris, glints, upper lid that closes (blink) and lifts (widen)
export function createGlossyEye({radius = 0.25, irisColor = '#6e3d18', irisRing = '#261206', outline = 0.015, side = 1, lidColor = '#8eb4dc', lidInk = true} = {}) {
  const mount = new THREE.Group(), r = radius;
  mount.add(outlinedMesh(new THREE.SphereGeometry(r, 28, 20), new THREE.MeshToonMaterial({color: '#fffdfa', gradientMap: ramp, emissive: new THREE.Color('#ffffff').multiplyScalar(0.35)}), outline, {castShadow: false}));
  const look = new THREE.Group(); mount.add(look);
  const tex = canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); const R = w / 2;
    c.fillStyle = irisRing; c.beginPath(); c.arc(R, R, R - 2, 0, 7); c.fill();
    const g = c.createRadialGradient(R, R * 1.25, 8, R, R, R * 0.9); g.addColorStop(0, '#c98d4e'); g.addColorStop(0.55, irisColor); g.addColorStop(1, irisRing);
    c.fillStyle = g; c.beginPath(); c.arc(R, R, R * 0.88, 0, 7); c.fill();
    c.fillStyle = '#0c0608'; c.beginPath(); c.arc(R, R, R * 0.36, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(R * 0.72, R * 0.62, R * 0.2, 0, 7); c.fill(); c.beginPath(); c.arc(R * 1.28, R * 1.34, R * 0.09, 0, 7); c.fill();
  });
  const ig = new THREE.SphereGeometry(r * 1.008, 32, 14, 0, Math.PI * 2, 0, 0.74); ig.rotateX(Math.PI / 2);
  { const p = ig.attributes.position, uv = new Float32Array(p.count * 2), k = 1 / (2 * r * Math.sin(0.74) * 1.008); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * k + 0.5; uv[i * 2 + 1] = p.getY(i) * k + 0.5; } ig.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  const iris = new THREE.Mesh(ig, new THREE.MeshBasicMaterial({map: tex, transparent: true})); look.add(iris);
  const lidMat = toonMat(lidColor, {emissiveLift: 0.16});
  const lid = outlinedMesh(new THREE.SphereGeometry(r * 1.06, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lidMat, lidInk ? outline * 1.3 : 0.0005, {castShadow: false}); mount.add(lid);
  const OPEN = -0.78;
  function setState({blink = 0, widen = 0, lookX = 0, lookY = 0} = {}) {
    lid.rotation.x = lerp(OPEN - widen * 0.45, Math.PI / 2 + 0.12, clamp(blink, 0, 1));
    look.rotation.y = lookX * 0.4; look.rotation.x = -lookY * 0.35; mount.scale.setScalar(1 + widen * 0.1);
  }
  setState(); return {mount, setState};
}
