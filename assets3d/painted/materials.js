// Shared painted materials of the library (library/materials/damo_painted). Objects and kits take their materials from here instead of redefining them (blueprint 03_library: shared materials).
// Each material is made lazily once per page. Painted look = canvas texture + a little emissive so shade never goes grey (same method as the animals and the boulder).
import {THREE, paint, flat, rr} from './pkit.js';
const cache = {};
const wood = (base, dark, light, grain = 1) => paint(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 90 * grain; i++) { const y = rr(i, 1) * h, a = rr(i, 2); c.strokeStyle = a > 0.5 ? dark : light; c.globalAlpha = 0.12 + 0.18 * rr(i, 3); c.lineWidth = 1 + 2 * rr(i, 4); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6 * (rr(i, 5) - 0.5), w * 0.7, y + 6 * (rr(i, 6) - 0.5), w, y + 4 * (rr(i, 7) - 0.5)); c.stroke(); } c.globalAlpha = 1; }, {rough: 0.85});
const defs = {
  wood_warm: () => wood('#b9763a', '#6e3d17', '#d9a066'),
  wood_dark: () => wood('#6b3f1f', '#3a1f0c', '#8d5a30', 0.8),
  floor_planks: () => paint(512, 512, (c, w, h) => { for (let r = 0; r < 8; r++) { c.fillStyle = r % 2 ? '#c99a62' : '#bd8c55'; c.fillRect(0, r * h / 8, w, h / 8 - 3); c.fillStyle = 'rgba(60,30,10,0.5)'; c.fillRect(0, r * h / 8 + h / 8 - 3, w, 3); for (let i = 0; i < 25; i++) { c.strokeStyle = 'rgba(80,45,15,0.18)'; c.beginPath(); const y = r * h / 8 + rr(i + r * 30, 1) * h / 8; c.moveTo(rr(i, 2) * w, y); c.lineTo(rr(i, 2) * w + 60 + 90 * rr(i, 3), y); c.stroke(); } } }, {rough: 0.9}),
  plaster_cream: () => paint(256, 256, (c, w, h) => { c.fillStyle = '#efe0bd'; c.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(${150 + 40 * rr(i, 1)},${120 + 30 * rr(i, 2)},80,${0.04 + 0.06 * rr(i, 3)})`; c.beginPath(); c.arc(rr(i, 4) * w, rr(i, 5) * h, 4 + 16 * rr(i, 6), 0, 7); c.fill(); } }, {rough: 0.95}),
  plaster_blue: () => paint(256, 256, (c, w, h) => { c.fillStyle = '#8fc3d6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(40,90,120,${0.03 + 0.06 * rr(i, 3)})`; c.beginPath(); c.arc(rr(i, 4) * w, rr(i, 5) * h, 4 + 16 * rr(i, 6), 0, 7); c.fill(); } }, {rough: 0.95}),
  enamel_white: () => flat('#f3efe6', 0.35, 0.2), enamel_green: () => flat('#5fa27a', 0.4, 0.18), steel: () => flat('#c4ccd4', 0.3, 0.12), brass: () => flat('#d2a53c', 0.35, 0.15),
  cloth_red: () => paint(128, 128, (c, w, h) => { c.fillStyle = '#c23b3b'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,230,200,0.35)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, i * 16 + 8); c.lineTo(w, i * 16 + 8); c.stroke(); c.beginPath(); c.moveTo(i * 16 + 8, 0); c.lineTo(i * 16 + 8, h); c.stroke(); } }, {rough: 0.95}),
  cloth_cream: () => flat('#f0e3c4', 0.95, 0.15), glass: () => new THREE.MeshStandardMaterial({color: '#bfe6f5', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.35, emissive: '#bfe6f5', emissiveIntensity: 0.15}),
  flame: () => new THREE.MeshBasicMaterial({color: '#ffb23a'}), ink: () => new THREE.MeshBasicMaterial({color: '#2a1a14'}),
  sky_window: () => new THREE.MeshBasicMaterial({color: '#bfe3f7'}),
};
export const MATERIALS = Object.keys(defs);
export const mat = (name) => { if (!defs[name]) throw new Error('unknown painted material ' + name); return (cache[name] ??= defs[name]()); };
