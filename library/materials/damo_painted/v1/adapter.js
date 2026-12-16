// Library adapter (v1) for the shared painted materials: a standing sample board, one square per material, on two feet. The board turns (action `turntable`) so light moves over every surface.
import {THREE} from '../../../../assets3d/painted/pkit.js'; import {mat, MATERIALS} from '../../../../assets3d/painted/materials.js';
export const create = () => {
  const root = new THREE.Group(), board = new THREE.Group(); root.add(board); const cols = 5, rows = Math.ceil(MATERIALS.length / cols), pitch = 0.56, W = cols * pitch + 0.12, H = rows * pitch + 0.12, y0 = 0.35;
  const add = (g, m, x, y, z, p = board) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  add(new THREE.BoxGeometry(W, H, 0.06), mat('wood_dark'), 0, y0 + H / 2, 0);
  MATERIALS.forEach((m, i) => { const c = i % cols, r = Math.floor(i / cols); add(new THREE.BoxGeometry(0.46, 0.46, 0.04), mat(m), (c - (cols - 1) / 2) * pitch, y0 + H - 0.06 - 0.28 - r * pitch, 0.04); });
  for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.08, y0 + 0.2, 0.08), mat('wood_warm'), sx * (W / 2 - 0.15), (y0 + 0.2) / 2, 0); add(new THREE.BoxGeometry(0.08, 0.06, 0.5), mat('wood_warm'), sx * (W / 2 - 0.15), 0.03, 0.1); }
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.2, 1.0), new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.28, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.004; root.add(sh);
  let cur = 'rest'; const pose = (n, t) => { cur = n; board.rotation.y = n === 'turntable' ? 0.9 * t : 0; };
  return {object: root, actions: ['rest', 'turntable'], setAction: pose, update(t) { pose(cur, t); }, probe: () => ({materials: MATERIALS})};
};
