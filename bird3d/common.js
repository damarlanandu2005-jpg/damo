import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {TAU, clamp, lerp} from './stick.js';
export {THREE};
let seed = 77; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (i, k) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5453; return s - Math.floor(s); };
export const mat = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
export const add = (g, m, x = 0, y = 0, z = 0, p, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p?.add(o); return o; };
export const group = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
export const bx = (w, h, d, m, x, y, z, p, cast = true) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p, cast);
export const rbx = (w, h, d, m, x, y, z, p, r = 0.05) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p);
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y) => { let s = 0, a = 0.5; for (let k = 0; k < 5; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };


/* ---------- a bright day sky with soft clouds ---------- */
export function makeSky(gold = false) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  const stops = gold ? [[-1, [230, 150, 110]], [0, [255, 196, 130]], [0.1, [255, 168, 120]], [0.35, [224, 140, 170]], [0.7, [120, 120, 190]], [1, [70, 90, 170]]] : [[-1, [150, 190, 215]], [0, [214, 232, 244]], [0.12, [160, 203, 240]], [0.5, [92, 152, 222]], [1, [52, 108, 200]]];
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w) * TAU; let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (y > 0.03) { const dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az), s = 1 / (y + 0.25), d = fbm(dx * s * 1.7 + 3.1, dz * s * 2.6 + 7.7), cv = clamp((d - 0.5) * 3.2) * clamp((y - 0.03) * 8);
        const lit = clamp((fbm(dx * s * 1.7 + 2.96, dz * s * 2.6 + 7.52) - d) * 6 + 0.55); col = col.map((v, n) => lerp(v, lerp((gold ? [255, 190, 150] : [196, 208, 226])[n], (gold ? [255, 238, 210] : [255, 255, 255])[n], lit), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const dotT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const puffT = canvasTex(256, 256, (c) => { for (let i = 0; i < 60; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 66, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, r = 20 + rnd() * 34, g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
export const sprite = (map, color, p, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map, color, transparent: true, depthWrite: false, opacity: o.opacity ?? 1, fog: o.fog ?? true})); p?.add(s); return s; };

/* ---------- surfaces ---------- */
const grain = (base, dark, light, n, repeat, w = 256, h = 256, horiz = true) => canvasTex(w, h, (c) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.strokeStyle = i % 2 ? dark : light; c.lineWidth = 0.5 + rnd() * 2.2; const y = rnd() * h, x = rnd() * w; c.beginPath(); if (horiz) { c.moveTo(x, y); c.lineTo(x + 30 + rnd() * 120, y + (rnd() - 0.5) * 3); } else { c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 4, y + 30 + rnd() * 100); } c.stroke(); } }, repeat);
export const cyl = (r1, r2, h, m, x, y, z, p, seg = 12) => add(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, p);
export {RoundedBoxGeometry};
