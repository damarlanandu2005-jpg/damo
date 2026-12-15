// v4: lower third painted dark (baked ambient occlusion) so no pale rim shows where stone meets floor; lowest() checks every vertex (v3 sampled every 3rd and sank up to 2.4 cm during the roll). Independent review of v3 failed rounds 2 and 3 on a pale ring at the base.
// v4b: contact disc darker in the core so no lit sliver shows between the stone and its cast shadow.
// v3: soft painted contact shadow under the stone so the base never shows a lit gap (independent review of v2 failed round 2 on a pale ring at the base).
// v2: moss now on top (v1 had the texture flipped, found in the independent round-1 review); cracks follow the stone, night glow reduced.
// A big roadside boulder, painted-look (weaver-bird method): smooth displaced sphere, canvas-painted grey stone with moss on top, no outline.
// setPose(t, action): 'rest' (stands still) and 'roll' (rolls along +x without slipping: distance = angle x radius, lowest point kept on y = 0).
import {THREE, paint, rr, clamp, smoothstep} from './pkit.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export function createBoulder({radius = 0.45, seed = 4} = {}) {
  const root = new THREE.Group(); root.name = 'Boulder';
  let g = new THREE.IcosahedronGeometry(radius, 5); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, v = new THREE.Vector3(), noise = (x, y, z) => { let s = 0, a = 1, f = 1.7; for (let o = 0; o < 4; o++) { s += a * (Math.sin(x * f + seed * 3.1 + o) * Math.cos(y * f * 1.1 + seed * 1.7) + Math.sin(z * f * 0.9 + seed * 5.3 + o * 2) * Math.cos(x * f * 1.3 - o)) * 0.5; a *= 0.5; f *= 2.05; } return s; };
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), d = 1 + 0.09 * noise(n.x * 2, n.y * 2, n.z * 2) + 0.035 * noise(n.x * 7, n.y * 7, n.z * 7); v.copy(n).multiplyScalar(radius * d); v.y *= 0.88; p.setXYZ(i, v.x, v.y, v.z); }
  const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); uv[i * 2] = 0.5 + Math.atan2(v.x, v.z) / (2 * Math.PI); uv[i * 2 + 1] = 0.5 + Math.asin(clamp(v.y, -1, 1)) / Math.PI; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals();
  const mat = paint(512, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9b9a94'); gr.addColorStop(0.5, '#85847e'); gr.addColorStop(0.7, '#6a6a66'); gr.addColorStop(0.88, '#4a4a47'); gr.addColorStop(1, '#2f2f2d'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const x = rr(i, 1) * w, y = rr(i, 2) * h, l = 6 + rr(i, 3) * 20, a = (rr(i, 4) - 0.5) * 1.4; c.strokeStyle = rr(i, 5) > 0.72 ? 'rgba(255,255,250,0.07)' : 'rgba(30,30,30,0.13)'; c.lineWidth = 1 + rr(i, 6) * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 60; i++) { const x = rr(i, 7) * w, y = (0.05 + rr(i, 8) * 0.30) * h, r = 8 + rr(i, 9) * 26; const m = c.createRadialGradient(x, y, 1, x, y, r); m.addColorStop(0, 'rgba(84,110,48,0.7)'); m.addColorStop(1, 'rgba(84,110,48,0)'); c.fillStyle = m; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }   // moss on top
    for (let i = 0; i < 9; i++) { const x = rr(i, 11) * w, y = (0.3 + rr(i, 12) * 0.5) * h; c.strokeStyle = 'rgba(25,25,25,0.45)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); let cx = x, cy = y; for (let k = 0; k < 6; k++) { cx += (rr(i * 7 + k, 13) - 0.5) * 22; cy += 6 + rr(i * 7 + k, 14) * 12; c.lineTo(cx, cy); } c.stroke(); }   // jagged cracks
  }, {rough: 0.92});
  // contact shadow: dark soft disc on the floor under the stone (follows it while rolling, stays flat)
  const cs = new THREE.Mesh(new THREE.PlaneGeometry(radius * 3.0, radius * 3.0), new THREE.MeshBasicMaterial({map: paint(128, 128, (c, w, h) => { const r = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(20,18,16,0.88)'); r.addColorStop(0.32, 'rgba(20,18,16,0.78)'); r.addColorStop(0.6, 'rgba(20,18,16,0.36)'); r.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); }).map, transparent: true, depthWrite: false}));
  cs.rotation.x = -Math.PI / 2; cs.position.y = 0.004; cs.renderOrder = 1; root.add(cs);
  const stone = new THREE.Mesh(g, mat); stone.castShadow = true; stone.receiveShadow = true; root.add(stone);
  const pos = g.attributes.position, tmp = new THREE.Vector3(), q = new THREE.Quaternion();
  const lowest = () => { stone.updateMatrix(); let m = 1e9; for (let i = 0; i < pos.count; i++) { tmp.fromBufferAttribute(pos, i).applyMatrix4(stone.matrix); if (tmp.y < m) m = tmp.y; } return m; };
  function setPose(t, action = 'rest', o = {}) {
    stone.rotation.set(0, 0.6, 0); stone.position.set(0, 0, 0); root.position.set(0, 0, 0); const speed = o.speed ?? 0.9;
    if (action === 'roll') { const x = speed * t, ang = -x / radius; stone.rotation.set(0, 0.6, 0); q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang); stone.quaternion.premultiply(q); stone.position.x = x; }
    stone.updateMatrix(); stone.position.y -= lowest();   // lowest point exactly on the floor
    cs.position.x = stone.position.x; cs.position.z = stone.position.z;
  }
  setPose(0, 'rest'); return {root, setPose, radius};
}
