// A Mani-rig person painted on a card that turns to the camera (rig: characters/mani/rig.js, unchanged). Rayalaseema villagers for the sand-dam film.
import {THREE, add, group, canvasTex} from './kit.js';
import '../characters/mani/rig.js';
export const R = globalThis.RIG;
export const U = 1.6 / 2000;                     // rig units -> metres
const K = 0.42, CW = 1200, CH = 1300, FOOT = 110;
R.outfits.rs_farmer = R.outfit({label: 'Rayalaseema farmer', top: 'banian', c1: '#e8dfc8', short: true, leg: '#f2ecdc', bottom: 'dhoti', shoe: '#7a4a2c', scarf: '#c0392b'});
R.cast.rangadu = R.character({en: 'Rangadu', role: 'farmer', skin: '#8e5434', hair: 'side', stache: 'full', wear: 'rs_farmer'});
R.outfits.rs_woman = R.outfit({...R.outfits.cream_saree, label: 'Village woman', sleeve: '#b83c5a', short: true, c1: '#b83c5a', c2: '#e0a830'});
R.cast.lakshmamma = R.character({...R.cast.pushpa, en: 'Lakshmamma', skin: '#9a5e42', wear: 'rs_woman'});
R.outfits.rs_elder = R.outfit({...R.outfits.rs_farmer, label: 'Elder', c1: '#f1ede2', scarf: '#2f6a8a'});
R.cast.ajja = R.character({en: 'Ajja', role: 'elder', skin: '#94573a', hair: 'side', hairC: '#dfe2e7', stache: 'full', glass: true, wear: 'rs_elder'});
const shadow = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(30,14,10,.6)'); g.addColorStop(1, 'rgba(30,14,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
export function actor(parent, name) {
  const g = group(0, 0, 0, parent), cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const c = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const w = CW / K * U, h = CH / K * U, card = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: t, alphaTest: 0.3, transparent: true, side: THREE.DoubleSide, toneMapped: false}), 0, h / 2 - FOOT / K * U, 0, g, false); card.receiveShadow = false;
  const sh = add(new THREE.PlaneGeometry(1.1, 0.6), new THREE.MeshBasicMaterial({map: shadow, transparent: true, depthWrite: false}), 0, 0.015, 0, g, false); sh.rotation.x = -Math.PI / 2;
  const person = R.person(name);
  return {g, shadow: sh, set(time, {action = 'idle', pose = {}, over, x = 0, y = 0, z = 0, scale = 1, tint} = {}) {
    g.visible = true; g.position.set(x, y, z); g.scale.setScalar(scale);
    const p = {...R.pose(action, time), ...pose, talk: 0}; if (over) p.over = over;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, CW, CH); c.save(); c.translate(CW / 2, CH - FOOT); c.scale(K, K); R.paint(c, person, p, time, {ground: false}); c.restore();
    if (tint) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = tint; c.fillRect(0, 0, CW, CH); }
    t.needsUpdate = true;
  }, face(camera) { card.rotation.y = Math.atan2(camera.position.x - g.position.x - g.parent.position.x, camera.position.z - g.position.z - g.parent.position.z); }};
}
// red-and-gold head cloth (drawn in head space)
export function headcloth(e, s) {
  e.save(); e.translate(...s.head); e.rotate(s.pose.tilt + s.pose.lean * 0.6);
  e.lineWidth = 16; e.strokeStyle = '#2a0f0c'; e.fillStyle = '#c0392b';
  e.beginPath(); e.moveTo(-318, -175); e.quadraticCurveTo(0, -300, 318, -175); e.lineTo(305, -285); e.quadraticCurveTo(0, -440, -305, -285); e.closePath(); e.fill(); e.stroke();
  e.strokeStyle = '#f0c14b'; e.lineWidth = 20; e.beginPath(); e.moveTo(-308, -228); e.quadraticCurveTo(0, -370, 308, -228); e.stroke();
  e.fillStyle = '#c0392b'; e.strokeStyle = '#2a0f0c'; e.lineWidth = 16; const d = s.pose.yaw < 0 ? 1 : -1;
  e.beginPath(); e.moveTo(d * 300, -270); e.quadraticCurveTo(d * 450, -240, d * 420, -60); e.lineTo(d * 345, -80); e.quadraticCurveTo(d * 340, -180, d * 300, -200); e.closePath(); e.fill(); e.stroke(); e.restore();
}
// spade (paara) in the hand `s.pose.propHand`; ang in degrees, 0 = blade up; also draws the head cloth
export function spade(ang, cloth = true) { return (e, s) => {
  if (cloth) headcloth(e, s); const h = s['hand' + (s.pose.propHand || 'R')]; e.save(); e.translate(...h); e.rotate(ang * Math.PI / 180); e.lineJoin = 'round';
  e.lineWidth = 16; e.strokeStyle = '#241a16'; e.fillStyle = '#8a5a2a'; e.beginPath(); e.roundRect(-26, -520, 52, 1020, 22); e.fill(); e.stroke();
  e.fillStyle = '#b9c2ca'; e.beginPath(); e.moveTo(-150, -520); e.lineTo(150, -520); e.lineTo(120, -820); e.quadraticCurveTo(0, -900, -120, -820); e.closePath(); e.fill(); e.stroke();
  e.strokeStyle = '#fff'; e.lineWidth = 12; e.beginPath(); e.moveTo(-70, -560); e.lineTo(-52, -790); e.stroke(); e.restore();
}; }
// round cane basket (thatta) in the hand; full = sand heaped in it; carried = on the head
export function basket(full, onHead = false) { return (e, s) => {
  headcloth(e, s); e.save(); if (onHead) e.translate(...s.head), e.translate(0, -330); else e.translate(...s['hand' + (s.pose.propHand || 'L')]), e.translate(0, 40);
  e.lineJoin = 'round'; e.lineWidth = 16; e.strokeStyle = '#3a2410'; e.fillStyle = '#c9984a'; e.beginPath(); e.moveTo(-250, -60); e.lineTo(250, -60); e.quadraticCurveTo(210, 190, 0, 190); e.quadraticCurveTo(-210, 190, -250, -60); e.closePath(); e.fill(); e.stroke();
  if (full) { e.fillStyle = '#dcc38a'; e.beginPath(); e.ellipse(0, -70, 240, 70, 0, Math.PI, 0); e.fill(); e.stroke(); }
  e.strokeStyle = '#7a5226'; e.lineWidth = 9; for (let i = -3; i <= 3; i++) { e.beginPath(); e.moveTo(i * 70, -50); e.lineTo(i * 50, 170); e.stroke(); } e.restore();
}; }
// clay water pot (kunda) on the hip or hand
export function pot(water = 1) { return (e, s) => {
  const h = s['hand' + (s.pose.propHand || 'R')]; e.save(); e.translate(...h); e.translate(0, 120); e.lineWidth = 16; e.strokeStyle = '#3a1608'; e.fillStyle = '#b8582e';
  e.beginPath(); e.moveTo(-70, -200); e.quadraticCurveTo(-260, -80, -190, 120); e.quadraticCurveTo(-90, 230, 0, 230); e.quadraticCurveTo(90, 230, 190, 120); e.quadraticCurveTo(260, -80, 70, -200); e.closePath(); e.fill(); e.stroke();
  e.fillStyle = '#9a4524'; e.beginPath(); e.roundRect(-90, -250, 180, 70, 20); e.fill(); e.stroke();
  if (water) { e.fillStyle = '#7fc8ff'; e.beginPath(); e.ellipse(0, -250, 72, 16, 0, 0, 7); e.fill(); }
  e.restore();
}; }
