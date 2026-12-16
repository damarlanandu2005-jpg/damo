// Window pane on two feet: metal frame + glass, the pane swings open. First asset that uses the shared look's SURFACES: parts are only tagged (tagSurface),
// the metal/glass values come from library/styles/damo_look.json through ./surfaces.js. Metres, stands on y=0, front +z.
import {THREE, add, group} from './pkit.js'; import {tagSurface} from './surfaces.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), plain = (c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8});
export function windowPane() {
  const root = group(); root.name = 'WindowPane';
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0.3, depthWrite: false})); sh.scale.set(1, 0.55, 1); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.004; root.add(sh);
  const metal = (g, x, y, z, p = root) => tagSurface(add(g, plain('#8a8f96'), x, y, z, p), 'metal');
  for (const s of [-0.38, 0.38]) metal(box(0.16, 0.06, 0.34), s, 0.03, 0);                       // feet
  metal(box(0.06, 1.4, 0.06), -0.46, 0.76, 0); metal(box(0.06, 1.4, 0.06), 0.46, 0.76, 0);        // fixed frame posts
  metal(box(0.98, 0.06, 0.06), 0, 0.09, 0); metal(box(0.98, 0.06, 0.06), 0, 1.43, 0);
  const sash = group(-0.43, 0, 0.0, root);                                                          // the pane, hinged on the left post
  metal(box(0.84, 0.05, 0.04), 0.43, 0.2, 0, sash); metal(box(0.84, 0.05, 0.04), 0.43, 1.32, 0, sash); metal(box(0.05, 1.17, 0.04), 0.03, 0.76, 0, sash); metal(box(0.05, 1.17, 0.04), 0.83, 0.76, 0, sash);
  tagSurface(add(box(0.78, 1.1, 0.012), plain('#bfe6f5'), 0.43, 0.76, 0, sash), 'glass');
  let action = 'rest'; const api = {object: root, actions: ['rest', 'open'], probe: () => ({}),
    update(t) { const k = action === 'open' ? Math.min(1, t / 0.9) : 0; sash.rotation.y = -1.2 * k * k * (3 - 2 * k); },
    setAction(n, t = 0) { if (!api.actions.includes(n)) throw new Error('window_pane: no action ' + n); action = n; api.update(t); }};
  return api;
}
