// Library adapter (v3 (v2 review: umbrella read as a hat; canopy is now above the head with a pole, bigger phone, book and cup, bag handle). v2: the review of v1 found cheer hands at the cheeks, facepalm over the mouth and pickup leaving the frame; fixed in characters/stickman/rig.js) for the stickman character. By reference: drawn by characters/stickman/rig.js (assets3d/stick.js drawStick) on a camera-facing card, with the same 44 action names as the Mani rig, so one scene or shot plan works for either channel. Includes a soft painted contact shadow like mani_person v2.
// The rig draws a flat 2D figure (about 2460 units from foot to hair spike for Mani, not the 2000 its README says); here it is painted on a card that always faces the camera, as the live 3D films do.
import {THREE} from '../../../../assets3d/kit.js';
import {STICK_RIG} from '../../../../characters/stickman/rig.js';
const R = STICK_RIG, U = 0.00069, CW = 2700, CH = 3200, PAD = 150, PX = 0.6;       // 1 unit = 0.69 mm: Mani as drawn (about 2460 units with the hair spikes) stands 1.70 m
export function create(opts = {}) {
  const who = opts.person ?? 'stickman', person = R.person(who, opts.costume);
  const canvas = document.createElement('canvas'); canvas.width = CW * PX; canvas.height = CH * PX; const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(CW * U, CH * U), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide}));
  card.position.y = CH * U / 2 - PAD * U;                                           // feet on y = 0
  const object = new THREE.Group(); object.add(card);
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);   // soft round contact shadow, painted like the stone's
    r.addColorStop(0, 'rgba(20,18,16,0.55)'); r.addColorStop(0.4, 'rgba(20,18,16,0.42)'); r.addColorStop(0.75, 'rgba(20,18,16,0.14)'); r.addColorStop(1, 'rgba(20,18,16,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c), sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
    sh.rotation.x = -Math.PI / 2; sh.scale.set(1, 0.8, 1); sh.position.set(0.04, 0.005, 0); sh.renderOrder = 1; sh.name = 'contact_shadow'; object.add(sh); }
  object.userData.update = (t, camera) => api.update(t, camera);                    // lets station-style sheets and films call update(t, camera) by walking the scene
  let current = 'walk';
  const paint = (name, t) => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.save(); ctx.translate(CW * PX / 2, (CH - PAD) * PX); ctx.scale(PX, PX); R.paint(ctx, person, R.pose(name, t), t); ctx.restore(); tex.needsUpdate = true; };
  paint('idle', 0);
  const api = {
    object, canvas, actions: Object.keys(R.X), floorRow: Math.round((CH - PAD) * PX), metersPerPixel: U / PX,
    update(t, camera) { if (camera) { const p = new THREE.Vector3(); object.getWorldPosition(p); object.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); object.updateMatrixWorld(true); } paint(current, t); },
    setAction(name, t) { if (!R.X[name]) throw new Error('stickman_person: no action ' + name); current = name; paint(name, t); },
    probe: () => ({}),
  };
  return api;
}
