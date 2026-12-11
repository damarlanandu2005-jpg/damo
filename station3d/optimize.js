// Join every mesh that never moves into a few big ones (same look, far fewer draw calls). The world is run at several
// times and watched: a node whose own place or visibility changes is a "mover"; everything rigidly inside a mover
// (a train, a vehicle, a swaying palm head, a fan) is joined inside it, so it still moves as one.
import {THREE} from '../assets3d/kit.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export function optimize(world, camera, samples = [0, 0.13, 0.37, 1.13, 2.9, 5.9, 13.1, 22.4, 31.5, 36.2, 47.2, 66.6, 79.3, 91.5, 100.3, 108.7, 117.2, 124.9, 133.4, 141.8, 150.6]) {
  const {scene} = world; const all = [];
  camera.position.set(0, 60, 90); camera.lookAt(0, 0, -10); camera.userData.lod = false;
  world.update(samples[0], camera);
  scene.traverse((o) => { if (o !== scene) all.push(o); });
  const state = (o) => [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.scale.z, o.visible ? 1 : 0];
  const matState = (m) => [m.color?.getHex(), m.emissive?.getHex(), m.emissiveIntensity, m.opacity, m.map?.uuid].join();
  const first = all.map((o) => ({s: state(o), m: o.material, ms: o.isMesh && !Array.isArray(o.material) ? matState(o.material) : '', g: o.geometry}));
  const dyn = new Set(), changed = new Set(), odd = new Set();
  for (const t of samples.slice(1)) {
    world.update(t, camera);
    all.forEach((o, i) => { const f = first[i]; if (state(o).some((v, k) => Math.abs(v - f.s[k]) > 1e-6)) dyn.add(o); if (o.isMesh) { if (o.material !== f.m || o.geometry !== f.g) odd.add(o); if (f.ms && matState(f.m) !== f.ms) changed.add(f.m); } });
  }
  world.update(0, camera); scene.updateMatrixWorld(true);
  const sig = (m) => changed.has(m) ? m.uuid : [m.type, m.color?.getHex(), m.roughness, m.metalness, m.map?.uuid, m.emissive?.getHex(), m.emissiveIntensity, m.emissiveMap?.uuid, m.side, m.transparent, m.opacity, m.depthWrite, m.alphaTest, m.toneMapped, m.fog, m.vertexColors].join('|');
  const skip = (o) => { for (let p = o; p; p = p.parent) if (p.userData.live) return true; return false; };
  const groups = new Map(); let meshes = 0;
  for (const o of all) {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.customDepthMaterial || skip(o)) continue; meshes++;
    if (dyn.has(o) || odd.has(o)) continue;
    let root = o.parent, M = o.matrix.clone(), shown = o.visible;
    while (root !== scene && !dyn.has(root)) { M.premultiply(root.matrix); shown &&= root.visible; root = root.parent; }
    if (!shown) continue;
    const P = new THREE.Vector3().setFromMatrixPosition(M);
    const k = [root.id, Math.floor(P.x / 24), Math.floor(P.z / 20), sig(o.material), o.castShadow, o.receiveShadow, o.renderOrder].join('#');
    (groups.get(k) ?? groups.set(k, []).get(k)).push({o, M, root});
  }
  let joined = 0, made = 0;
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const geos = list.map(({o, M}) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
      if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.morphAttributes = {}; g.clearGroups(); g.applyMatrix4(M);
      if (M.determinant() < 0) for (const a of Object.values(g.attributes)) for (let v = 0; v < a.count; v += 3) for (let c = 0; c < a.itemSize; c++) { const x = a.array[(v + 1) * a.itemSize + c]; a.array[(v + 1) * a.itemSize + c] = a.array[(v + 2) * a.itemSize + c]; a.array[(v + 2) * a.itemSize + c] = x; }
      return g; });
    const geo = mergeGeometries(geos, false); geos.forEach((g) => g.dispose()); if (!geo) continue;
    const {o: o0, root} = list[0], mesh = new THREE.Mesh(geo, o0.material); mesh.castShadow = o0.castShadow; mesh.receiveShadow = o0.receiveShadow; mesh.renderOrder = o0.renderOrder; root.add(mesh); made++;
    for (const {o} of list) { if (o.children.length) o.layers.set(31); else o.removeFromParent(); joined++; }
  }
  camera.userData.lod = true;
  return {meshes, joined, made, movers: dyn.size};
}
