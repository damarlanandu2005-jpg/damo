// Helpers for the Nallamaddi film. Units: metres, y up. Everything is a pure function of time.
import * as THREE from 'three';
export {THREE};
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, span = (t, a, b) => ease((t - a) / (b - a));
export const rr = (i, k = 0) => { const s = Math.sin(i * 91.3 + k * 17.7 + 0.13) * 43758.5453; return s - Math.floor(s); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const tex = (w, h, draw, repeat) => { const c = canvas(w, h); draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.9, metalness: 0, ...o});
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({color, ...o});
export const add = (parent, geo, material, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
export const cyl = (p, r1, r2, h, m, x, y, z, s = 16) => add(p, new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z);
export const box = (p, w, h, d, m, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const ball = (p, r, m, x, y, z) => add(p, new THREE.SphereGeometry(r, 14, 10), m, x, y, z);
// a branch or root from a to b, tapered
export const limb = (p, a, b, r0, r1, m, s = 9) => { const d = b.clone().sub(a), L = d.length(); const o = add(p, new THREE.CylinderGeometry(r1, r0, L, s, 1, false), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
export const softDot = (rgb, a = 1) => tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
// text on a wooden board or a plain pill, as a texture
export const textTex = (text, {w = 1024, h = 256, size = 120, color = '#fff8e0', bg = '#7a4a22', border = '#3a2010', sub = ''} = {}) => tex(w, h, (c) => {
  c.fillStyle = bg; c.strokeStyle = border; c.lineWidth = 16; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 40); c.fill(); c.stroke();
  if (bg === '#7a4a22') { c.strokeStyle = 'rgba(40,20,8,.35)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = 26 + rr(i, 3) * (h - 52); c.beginPath(); c.moveTo(24, y); c.bezierCurveTo(w * 0.3, y + 10, w * 0.6, y - 10, w - 24, y); c.stroke(); } }
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = size; c.font = `800 ${s}px Telu`; while (c.measureText(text).width > w - 80) c.font = `800 ${(s -= 6)}px Telu`;
  c.fillText(text, w / 2, sub ? h * 0.4 : h / 2 + 4); if (sub) { c.font = `700 ${s * 0.5}px Telu`; c.fillText(sub, w / 2, h * 0.76); } });
