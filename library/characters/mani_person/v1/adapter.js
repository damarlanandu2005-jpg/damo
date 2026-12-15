// Library adapter (v1). By reference: the person is painted by characters/mani/rig.js (globalThis.RIG: R.person, R.pose, R.paint).
// The rig draws a flat 2D figure (about 2460 units from foot to hair spike for Mani, not the 2000 its README says); here it is painted on a card that always faces the camera, as the live 3D films do.
import {THREE} from '../../../../assets3d/kit.js';
import '../../../../characters/mani/rig.js';
const R = globalThis.RIG, U = 0.00069, CW = 2000, CH = 3200, PAD = 150, PX = 0.6;       // 1 unit = 0.69 mm: Mani as drawn (about 2460 units with the hair spikes) stands 1.70 m
export function create(opts = {}) {
  const who = opts.person ?? 'mani', person = R.person(who, opts.costume);
  const canvas = document.createElement('canvas'); canvas.width = CW * PX; canvas.height = CH * PX; const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(CW * U, CH * U), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide}));
  card.position.y = CH * U / 2 - PAD * U;                                           // feet on y = 0
  const object = new THREE.Group(); object.add(card);
  object.userData.update = (t, camera) => api.update(t, camera);                    // lets station-style sheets and films call update(t, camera) by walking the scene
  let current = 'walk';
  const paint = (name, t) => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.save(); ctx.translate(CW * PX / 2, (CH - PAD) * PX); ctx.scale(PX, PX); R.paint(ctx, person, R.pose(name, t), t); ctx.restore(); tex.needsUpdate = true; };
  paint('idle', 0);
  const api = {
    object, canvas, actions: Object.keys(R.X), floorRow: Math.round((CH - PAD) * PX), metersPerPixel: U / PX,
    update(t, camera) { if (camera) { const p = new THREE.Vector3(); object.getWorldPosition(p); object.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); object.updateMatrixWorld(true); } paint(current, t); },
    setAction(name, t) { if (!R.X[name]) throw new Error('mani_person: no action ' + name); current = name; paint(name, t); },
    probe: () => ({}),
  };
  return api;
}
