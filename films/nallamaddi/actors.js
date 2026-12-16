// The Mani rig (characters/mani/rig.js, unchanged) painted on a card that turns to the camera. New costumes follow its README.
import {THREE, add, group, canvas, softDot, clamp} from './kit.js';
import '../../characters/mani/rig.js';
export const R = globalThis.RIG;
R.outfits.kondareddi = R.outfit({label: 'Konda Reddi man', top: 'banian', c1: '#d9b98a', short: true, leg: '#efe7d2', bottom: 'dhoti', shoe: '#7a4a2c', scarf: '#b4342a'});
R.outfits.kr_woman = R.outfit({...R.outfits.cream_saree, label: 'Konda Reddi woman', c1: '#c2562f', c2: '#2f7a4c'});
R.outfits.kr_child = R.outfit({...R.outfits.sports, label: 'Konda Reddi child', c1: '#e8a33a'});
R.outfits.ranger = R.outfit({...R.outfits.police, label: 'Forest officer', c1: '#7d8a45', leg: '#5f6b33'});
R.cast.kanna = R.character({en: 'Kanna', role: 'forest dweller', skin: '#a0603f', hair: 'side', stache: 'full', wear: 'kondareddi'});
R.cast.ellamma = R.character({...R.cast.pushpa, en: 'Ellamma', skin: '#a5684a', wear: 'kr_woman'});
R.cast.pilla = R.character({...R.cast.chintu, en: 'Pilla', skin: '#a86a48', wear: 'kr_child'});
R.cast.officer = R.character({...R.cast.constable, en: 'Officer', wear: 'ranger'});

export const U = 1.6 / 2000;                     // rig units -> metres
const K = 0.42, CW = 1200, CH = 1300, FOOT = 110; // canvas pixels per unit, size, ground line from the bottom
const shadowTex = softDot('30,14,10', 0.6);
export function actor(parent, name) {
  const g = group(parent), cv = canvas(CW, CH), c = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const w = CW / K * U, h = CH / K * U, card = add(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: t, alphaTest: 0.3, transparent: true, side: THREE.DoubleSide, toneMapped: false}), 0, h / 2 - FOOT / K * U, 0, false); card.receiveShadow = false;
  const sh = add(g, new THREE.PlaneGeometry(1.1, 0.6), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false}), 0, 0.015, 0, false); sh.rotation.x = -Math.PI / 2;
  const person = R.person(name);
  return {g, shadow: sh, set(time, {action = 'idle', pose = {}, over, x = 0, y = 0, z = 0, scale = 1, tint} = {}) {
    g.visible = true; g.position.set(x, y, z); g.scale.setScalar(scale);
    const p = {...R.pose(action, time), ...pose, talk: 0}; if (over) p.over = over;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, CW, CH); c.save(); c.translate(CW / 2, CH - FOOT); c.scale(K, K); R.paint(c, person, p, time, {ground: false}); c.restore();
    if (tint) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = tint; c.fillRect(0, 0, CW, CH); }
    t.needsUpdate = true;
  }, face(camera) { card.rotation.y = Math.atan2(camera.position.x - g.position.x - g.parent.position.x, camera.position.z - g.position.z - g.parent.position.z); }};
}
// red cloth tied round the head (drawn in head space)
export function headcloth(e, s) {
  e.save(); e.translate(...s.head); e.rotate(s.pose.tilt + s.pose.lean * 0.6);
  e.lineWidth = 16; e.strokeStyle = '#2a0f0c'; e.fillStyle = '#b4342a';
  e.beginPath(); e.moveTo(-318, -175); e.quadraticCurveTo(0, -300, 318, -175); e.lineTo(305, -285); e.quadraticCurveTo(0, -440, -305, -285); e.closePath(); e.fill(); e.stroke();
  e.strokeStyle = '#f0c14b'; e.lineWidth = 20; e.beginPath(); e.moveTo(-308, -228); e.quadraticCurveTo(0, -370, 308, -228); e.stroke();
  e.fillStyle = '#b4342a'; e.strokeStyle = '#2a0f0c'; e.lineWidth = 16; const d = s.pose.yaw < 0 ? 1 : -1;
  e.beginPath(); e.moveTo(d * 300, -270); e.quadraticCurveTo(d * 450, -240, d * 420, -60); e.lineTo(d * 345, -80); e.quadraticCurveTo(d * 340, -180, d * 300, -200); e.closePath(); e.fill(); e.stroke();
  e.restore();
}
// billhook (kathi) in the working hand; `ang` = blade direction in degrees, 0 = up, negative = towards screen left
export function billhook(ang) { return (e, s) => {
  headcloth(e, s); const h = s['hand' + (s.pose.propHand || 'R')]; e.save(); e.translate(...h); e.rotate(ang * Math.PI / 180); e.lineJoin = 'round';
  e.lineWidth = 16; e.strokeStyle = '#241a16'; e.fillStyle = '#7a4520'; e.beginPath(); e.roundRect(-34, -150, 68, 250, 24); e.fill(); e.stroke();
  e.fillStyle = '#c9d2da'; e.beginPath(); e.moveTo(-40, -150); e.lineTo(-48, -470); e.quadraticCurveTo(-40, -610, -200, -590); e.quadraticCurveTo(-60, -700, 56, -520); e.lineTo(44, -150); e.closePath(); e.fill(); e.stroke();
  e.strokeStyle = '#fff'; e.lineWidth = 14; e.beginPath(); e.moveTo(16, -190); e.lineTo(24, -480); e.stroke(); e.restore();
}; }
