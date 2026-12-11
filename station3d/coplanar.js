// Finds flat faces that lie almost on top of each other (they flicker): same direction, overlapping, less than GAP apart.
import {THREE} from '../assets3d/kit.js';
export function coplanar(scene, GAP = 0.012, minArea = 0.03) {
  scene.updateMatrixWorld(true); const faces = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(); let id = 0;
  scene.traverse((o) => { if (!o.isMesh || o.userData.live || o.userData.air) return; let v = o; while (v) { if (!v.visible || v.userData.live) return; v = v.parent; }
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent || m.depthWrite === false || m.side === THREE.BackSide) return;
    const g = o.geometry, p = g.attributes.position, ix = g.index, N = ix ? ix.count : p.count; if (N > 60000) return; const planes = new Map(); id++;
    const key = (m.color?.getHexString() ?? '') + (m.map ? ':' + m.map.uuid.slice(0, 6) : '');
    for (let i = 0; i < N; i += 3) { const k = (j) => (ix ? ix.getX(i + j) : i + j); a.fromBufferAttribute(p, k(0)).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, k(1)).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, k(2)).applyMatrix4(o.matrixWorld);
      n.crossVectors(b.clone().sub(a), c.clone().sub(a)); const area = n.length() / 2; if (area < 1e-5) continue; n.normalize(); const ax = Math.abs(n.x) > 0.999 ? 0 : Math.abs(n.y) > 0.999 ? 1 : Math.abs(n.z) > 0.999 ? 2 : -1; if (ax < 0) continue;
      const sg = n.getComponent(ax) > 0 ? 1 : -1, d = a.getComponent(ax), u = (ax + 1) % 3, w = (ax + 2) % 3, pk = ax + ':' + sg + ':' + Math.round(d * 2000);
      let f = planes.get(pk); if (!f) planes.set(pk, f = {ax, sg, d, u0: 1e9, u1: -1e9, w0: 1e9, w1: -1e9, area: 0, key, id, o});
      for (const q of [a, b, c]) { f.u0 = Math.min(f.u0, q.getComponent(u)); f.u1 = Math.max(f.u1, q.getComponent(u)); f.w0 = Math.min(f.w0, q.getComponent(w)); f.w1 = Math.max(f.w1, q.getComponent(w)); } f.area += area; }
    for (const f of planes.values()) if (f.area > minArea / 2) faces.push(f); });
  const out = [], groups = new Map(); for (const f of faces) { const k = f.ax + ':' + f.sg; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(f); }
  for (const list of groups.values()) { list.sort((p, q) => p.d - q.d);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].d - list[i].d < GAP; j++) { const p = list[i], q = list[j]; if (p.key === q.key || p.id === q.id) continue;
      if (p.ax === 1 && ((p.sg < 0 && p.d < 0.25) || p.d < -0.6)) continue;
      const du = Math.min(p.u1, q.u1) - Math.max(p.u0, q.u0), dw = Math.min(p.w1, q.w1) - Math.max(p.w0, q.w0); if (du <= 0.01 || dw <= 0.01) continue;
      const ar = Math.min(du * dw, p.area, q.area); if (ar < minArea) continue; const pos = [0, 0, 0]; pos[p.ax] = p.d; pos[(p.ax + 1) % 3] = Math.max(p.u0, q.u0) + du / 2; pos[(p.ax + 2) % 3] = Math.max(p.w0, q.w0) + dw / 2;
      out.push({axis: 'xyz'[p.ax] + (p.sg > 0 ? '+' : '-'), gap: +(q.d - p.d).toFixed(4), area: +ar.toFixed(2), pos: pos.map((v) => +v.toFixed(2)), a: p.key, b: q.key, p, q, ar}); } }
  return out;
}

// Pull each fighting pair apart: the smaller piece is grown a few mm along that direction, so it wins everywhere.
// Works on its own copy of the geometry, in world space, so rotated pieces and moving trains are handled alike.
export function separate(scene, passes = 5) {
  const done = []; const V = new THREE.Vector3();
  for (let pass = 0; pass < passes; pass++) {
    const pairs = coplanar(scene, 0.006); done.push(pairs.length); if (!pairs.length) break;
    const grow = new Map(); let k = 0;
    for (const { p, q } of pairs) { const small = p.area <= q.area ? p : q; const o = small.o; if (o.isInstancedMesh || o.isSkinnedMesh) continue; const e = grow.get(o) ?? new Set(); e.add(small.ax); grow.set(o, e); }
    for (const [o, axes] of grow) {
      const geo = o.geometry.clone(); const pos = geo.attributes.position; const inv = o.matrixWorld.clone().invert(); const box = new THREE.Box3(); const pts = [];
      for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); pts.push(v); box.expandByPoint(v); }
      const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), d = 0.007 + (k++ % 3) * 0.0025 + pass * 0.004;
      for (const v of pts) for (const ax of axes) { const s = size.getComponent(ax), m = c.getComponent(ax); v.setComponent(ax, s < 0.002 ? v.getComponent(ax) + d : m + (v.getComponent(ax) - m) * (s + 2 * d) / s); }
      pts.forEach((v, i) => { v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); }); geo.computeBoundingBox(); geo.computeBoundingSphere(); o.geometry = geo;
    }
  }
  return done;
}
