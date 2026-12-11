// Shared helpers for every station asset. One unit = one metre. Assets face +z and stand on y = 0.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
export const rr = (i, k = 0) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5; return s - Math.floor(s); };
const cache = new Map();
export const mat = (color, rough = 0.8, metal = 0, extra) => { if (extra) return new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); const k = color + '|' + rough + '|' + metal; if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal})); return cache.get(k); };
export const add = (g, m, x = 0, y = 0, z = 0, p, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
// a bevel under 12 mm cannot be seen, so those are plain boxes; bigger bevels get only as many steps as they need
export const box = (w, h, d, m, x, y, z, p, r = 0.01) => { const k = Math.min(r, w / 2.01, h / 2.01, d / 2.01); return add(k < 0.012 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, k < 0.045 ? 1 : 2, k), m, x, y, z, p); };
export const cyl = (r1, r2, h, m, x, y, z, p, s = 20) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
export const ball = (r, m, x, y, z, p) => add(new THREE.SphereGeometry(r, r < 0.025 ? 8 : r < 0.08 ? 10 : 16, r < 0.025 ? 6 : r < 0.08 ? 8 : 12), m, x, y, z, p);
export const group = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
// painted wood: long grain lines along u
export const woodTex = (base, dark, seed = 1) => canvasTex(512, 64, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 38; i++) { c.strokeStyle = dark; c.globalAlpha = 0.14 + rr(i, seed) * 0.3; c.lineWidth = 0.6 + rr(i, seed + 1) * 2; const y = rr(i, seed + 2) * h; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.017 + i) * 2.4); c.stroke(); } c.globalAlpha = 1; });
