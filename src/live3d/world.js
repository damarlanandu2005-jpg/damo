// turns the recorded set shapes into a few merged three.js meshes per room. Shapes are in Blender axes (z up); the group is tipped upright.
import * as THREE from 'three';
import { mergeGeometries } from '/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const rnd = i => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function tex(w, h, draw) { const c = cv(w, h); draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
const grain = tex(256, 256, c => { c.fillStyle = '#e8e8e8'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 80; i++) { c.strokeStyle = rnd(i) > 0.5 ? 'rgba(60,40,30,.22)' : 'rgba(255,255,255,.35)'; c.lineWidth = 1 + rnd(i + 9) * 5; c.beginPath(); const x = rnd(i + 3) * 256; c.moveTo(x, 0); c.bezierCurveTo(x + 26 * (rnd(i + 5) - .5), 80, x + 34 * (rnd(i + 7) - .5), 170, x, 256); c.stroke(); } });
const side = THREE.DoubleSide;
const MATS = {
  matte: new THREE.MeshLambertMaterial({ vertexColors: true, side }),
  grain: new THREE.MeshLambertMaterial({ vertexColors: true, map: grain }),
  shiny: new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#666666' }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, side, toneMapped: false }),
  glass: new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, shininess: 90 }),
};
export const MATERIALS = MATS;
function geometry(o) {
  if (o.k === 'box') { const [x, y, z] = o.size; return o.bevel > 0.018 && Math.min(x, y, z) > 0.05 ? new RoundedBoxGeometry(x, y, z, 2, o.bevel) : new THREE.BoxGeometry(x, y, z); }
  if (o.k === 'ball') { const n = o.seg > 20 ? 20 : 10, g = new THREE.SphereGeometry(1, n, Math.max(6, n >> 1)); g.rotateX(Math.PI / 2); g.scale(...o.rad); return g; }
  if (o.k === 'lathe') { const g = new THREE.LatheGeometry(o.prof.map(([r, h]) => new THREE.Vector2(r, h)), Math.min(o.seg, 28)); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g; }
  if (o.k === 'tube') {
    const p = o.pts.map(v => new THREE.Vector3(...v)); let curve;
    if (o.smooth && p.length > 2) curve = new THREE.CatmullRomCurve3(p);
    else { curve = new THREE.CurvePath(); for (let i = 1; i < p.length; i++) if (p[i].distanceTo(p[i - 1]) > 1e-4) curve.add(new THREE.LineCurve3(p[i - 1], p[i])); if (!curve.curves.length) return null; }
    return new THREE.TubeGeometry(curve, Math.max(4, Math.min(48, p.length * 3)), o.rad, 6, false);
  }
  if (o.k === 'poly') {
    const pos = [], uv = [];
    for (let i = 1; i + 1 < o.pts.length; i++) for (const v of [o.pts[0], o.pts[i], o.pts[i + 1]]) { pos.push(...v); uv.push(v[0], v[2]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
  }
  if (o.k === 'cloth') {
    const [x0, x1, z0, z1, y] = o.box, g = new THREE.PlaneGeometry(1, 1, 40, 14), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; p.setXYZ(i, x0 + (x1 - x0) * u, y + o.depth * Math.sin(u * o.folds * 2 * Math.PI) * (0.5 + 0.5 * (1 - v)), z0 + (z1 - z0) * v); }
    g.computeVertexNormals(); return g;
  }
  return null;
}
const bucket = o => { const m = o.m; if (m.trans > 0.5 || m.alpha < 0.9) return 'glass'; if (m.emit > 0.2) return 'glow'; if (o.k === 'cloth' || o.k === 'poly') return 'matte'; if (m.metal > 0.4 || m.rough < 0.18) return 'shiny'; if (m.noise >= 0.29 && o.k === 'box') return 'grain'; return 'matte'; };
function paintColor(g, o, i) {
  const m = o.m, c = new THREE.Color(m.c); // converted to linear by three
  if (m.emit > 0.2) c.multiplyScalar(Math.min(1.25, 0.75 + m.emit * 0.12)); else if (m.noise) c.multiplyScalar(1 + (rnd(i) - 0.5) * m.noise * 0.5);
  const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let k = 0; k < n; k++) a.set([c.r, c.g, c.b], k * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3));
}
// returns {group, parts: {tag: Group}, cloths: [mesh], solids: [...footprints in room coords]}
export function buildRoom(objs) {
  const group = new THREE.Group(); group.rotation.x = -Math.PI / 2;
  const bins = {}, cloths = [], solids = [], tagged = {};
  objs.forEach((o, i) => {
    let g = geometry(o); if (!g) return;
    if (g.index) g = g.toNonIndexed();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    paintColor(g, o, i);
    const mx = new THREE.Matrix4().compose(new THREE.Vector3(...o.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.r, 'ZYX')), new THREE.Vector3(...o.s));
    g.applyMatrix4(mx);
    const key = bucket(o);
    if (o.k === 'box') solids.push({ x0: o.p[0] - o.size[0] / 2, x1: o.p[0] + o.size[0] / 2, d0: o.p[1] - o.size[1] / 2, d1: o.p[1] + o.size[1] / 2, z0: o.p[2] - o.size[2] / 2, z1: o.p[2] + o.size[2] / 2, c: o.m.c });
    if (o.tag) { ((tagged[o.tag] ||= {})[key] ||= []).push(g); return; }
    if (o.k === 'cloth') { const m = new THREE.Mesh(g, MATS.matte); m.userData = { base: g.attributes.position.array.slice(), box: o.box }; m.receiveShadow = true; group.add(m); cloths.push(m); return; }
    (bins[key] ||= []).push(g);
  });
  const mk = (list, key, parent) => { const m = new THREE.Mesh(mergeGeometries(list, false), MATS[key]); m.castShadow = key === 'matte' || key === 'grain' || key === 'shiny'; m.receiveShadow = key !== 'glow'; parent.add(m); return m; };
  for (const [key, list] of Object.entries(bins)) mk(list, key, group);
  const parts = {};
  for (const [tag, byKey] of Object.entries(tagged)) {
    const all = Object.values(byKey).flat(), box = new THREE.Box3(); for (const g of all) { g.computeBoundingBox(); box.union(g.boundingBox); }
    const centre = box.getCenter(new THREE.Vector3()), part = new THREE.Group(); part.position.copy(centre); group.add(part);
    for (const [key, list] of Object.entries(byKey)) { for (const g of list) g.translate(-centre.x, -centre.y, -centre.z); mk(list, key, part); }
    parts[tag] = part;
  }
  return { group, parts, cloths, solids };
}
