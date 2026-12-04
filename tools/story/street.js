// A dawn footpath with shops and street lamps, built by code. Walking direction is +x; the barber shop is at DOOR_X.
import {THREE, tex, mat, shiny, box, cyl, chrome, brass, dark, wood, blob} from './shop.js';
export const DOOR_X = 4.35;
export const street = new THREE.Scene();
const g = new THREE.Group(); street.add(g);
let seed = 91; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
street.background = tex(64, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#27307a'); gr.addColorStop(0.35, '#7a6fc4'); gr.addColorStop(0.55, '#ffb08a'); gr.addColorStop(1, '#ffd9a0'); c.fillStyle = gr; c.fillRect(0, 0, 64, 512); });
const plane = (w, h, t, x, y, z, extra = {}) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: t, roughness: 0.85, ...extra})); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; };
const glowT = tex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,225,150,.95)'); gr.addColorStop(0.25, 'rgba(255,200,110,.45)'); gr.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
const glow = (x, y, z, s) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true})); p.position.set(x, y, z); p.scale.set(s, s, 1); g.add(p); };

// footpath, curb and road
const paveT = tex(512, 512, (c) => { c.fillStyle = '#b7a6a0'; c.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const x = i * 128 + (j % 2) * 64, y = j * 128; c.fillStyle = ['#c3b1a8', '#ab9b99', '#bca9a0', '#b09ea2'][(i + j * 2 + 8) % 4]; c.fillRect(x + 3, y + 3, 122, 122); } for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(60,40,60,${rnd() * 0.18})`; c.fillRect(rnd() * 512, rnd() * 512, 3, 3); } });
paveT.wrapS = paveT.wrapT = THREE.RepeatWrapping; paveT.repeat.set(14, 2.4);
const walkway = plane(16, 2.6, paveT, 3, 0, -0.35); walkway.rotation.x = -Math.PI / 2;
box(16, 0.12, 0.14, mat('#e6d8cc', 0.8), 3, -0.03, 1.0, 0.02, g);
const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 3), mat('#3d3a52', 0.7)); road.rotation.x = -Math.PI / 2; road.position.set(3, -0.1, 2.55); road.receiveShadow = true; g.add(road);
for (let x = -4; x < 11; x += 0.9) box(0.45, 0.01, 0.09, mat('#f4e2a0', 0.6), x, -0.095, 2.0, 0.003, g);

// buildings with shop fronts
const facade = (w, wallC, trimC, name, awn, x) => {
  const t = tex(512, 1024, (c) => { c.fillStyle = wallC; c.fillRect(0, 0, 512, 1024);
    for (let y = 0; y < 560; y += 34) for (let i = -1; i < 8; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '255,230,200' : '40,10,40'},${rnd() * 0.13})`; c.fillRect(i * 74 + (y / 34 % 2) * 37, y, 70, 30); }
    for (const wy of [60, 300]) for (const wx of [60, 300]) { c.fillStyle = trimC; c.fillRect(wx - 14, wy - 14, 180, 198); const lit = rnd() > 0.5; const gr = c.createLinearGradient(wx, wy, wx + 150, wy + 170); gr.addColorStop(0, lit ? '#ffe6a6' : '#8fb6e8'); gr.addColorStop(1, lit ? '#ffb45c' : '#31427e'); c.fillStyle = gr; c.fillRect(wx, wy, 152, 170); c.fillStyle = trimC; c.fillRect(wx + 72, wy, 8, 170); c.fillRect(wx, wy + 80, 152, 8); c.fillStyle = '#3a2430'; c.fillRect(wx - 20, wy + 184, 192, 14); }
    c.fillStyle = trimC; c.fillRect(0, 540, 512, 18); c.fillRect(0, 0, 512, 24); });
  plane(w - 0.03, 3.9, t, x, 1.95, -1.65);
  const sign = tex(512, 112, (c) => { c.fillStyle = '#2a1420'; c.fillRect(0, 0, 512, 112); c.strokeStyle = '#f2c14e'; c.lineWidth = 7; c.strokeRect(8, 8, 496, 96); c.fillStyle = '#ffe3a1'; c.textAlign = 'center'; c.font = '900 62px Georgia,serif'; c.fillText(name, 256, 78); });
  plane(w * 0.82, w * 0.82 * 112 / 512, sign, x, 1.98, -1.55, {emissive: '#fff', emissiveMap: sign, emissiveIntensity: 0.35});
  if (awn) for (let i = 0; i < 8; i++) { const s = box(w * 0.9 / 8, 0.03, 0.42, mat(i % 2 ? '#fff0d8' : awn, 0.7), x - w * 0.45 + (i + 0.5) * w * 0.9 / 8, 1.72, -1.43, 0.008, g); s.rotation.x = 0.42; }
};
const shopWin = (x, w, items) => { const t = tex(384, 384, (c) => { const gr = c.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#ffeab0'); gr.addColorStop(1, '#e8904a'); c.fillStyle = gr; c.fillRect(0, 0, 384, 384); items(c); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(30, 384); c.lineTo(150, 0); c.lineTo(230, 0); c.lineTo(110, 384); c.fill(); });
  plane(w, 1.1, t, x, 0.95, -1.6, {emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.55}); box(w + 0.1, 0.07, 0.1, wood, x, 1.53, -1.57, 0.01, g); box(w + 0.1, 0.09, 0.14, wood, x, 0.37, -1.56, 0.01, g); for (const d of [-w / 2, 0, w / 2]) box(0.045, 1.12, 0.08, wood, x + d, 0.95, -1.57, 0.01, g); box(w + 0.08, 0.34, 0.06, mat('#5a2a38', 0.7), x, 0.17, -1.6, 0.01, g); };
const breads = (c) => { c.fillStyle = '#8a4a1c'; for (let j = 0; j < 2; j++) { c.fillRect(0, 190 + j * 120, 384, 14); for (let i = 0; i < 5; i++) { c.fillStyle = '#c9772c'; c.beginPath(); c.ellipse(45 + i * 74, 165 + j * 120, 32, 22, 0, 0, 7); c.fill(); c.fillStyle = '#8a4a1c'; } } };
const suits = (c) => { for (let i = 0; i < 3; i++) { c.fillStyle = ['#27356e', '#7b2140', '#1f6b52'][i]; c.fillRect(40 + i * 118, 130, 70, 200); c.beginPath(); c.arc(75 + i * 118, 100, 24, 0, 7); c.fill(); } };
const plants = (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = '#b8481c'; c.fillRect(30 + i * 90, 290, 60, 60); c.fillStyle = '#2f7d4f'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(40 + i * 90 + rnd() * 42, 215 + rnd() * 70, 24, 0, 7); c.fill(); } } };
facade(2.2, '#b9505c', '#f4dcae', 'BAKERY', '#d3141f', -0.5); shopWin(-0.5, 1.6, breads);
facade(2.2, '#3c7f8c', '#ffe9c0', 'TAILOR', null, 1.7); shopWin(1.7, 1.6, suits);
facade(2.2, '#7a4a8c', '#f4dcae', 'BARBER SHOP', '#1f3b8f', DOOR_X - 0.2);
facade(2.2, '#c98a3c', '#fff0d8', 'FLOWERS', '#2f7d4f', 6.35); shopWin(6.35, 1.6, plants);
facade(2.2, '#4a62a8', '#f4dcae', 'BOOKS', null, -2.7); facade(2.2, '#9a5a44', '#f4dcae', 'CAFE', '#c9772c', 8.55);
// barber shop front: lit window, door that opens, pole
shopWin(DOOR_X - 0.85, 0.75, (c) => { c.fillStyle = '#1b7488'; c.fillRect(40, 40, 300, 230); c.fillStyle = '#d3141f'; c.fillRect(130, 170, 130, 120); c.fillRect(160, 100, 70, 80); c.fillStyle = '#aab7cc'; c.fillRect(180, 290, 30, 94); });
plane(0.76, 1.55, tex(64, 128, (c) => { const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#ffdf9a'); gr.addColorStop(1, '#8a3a2c'); c.fillStyle = gr; c.fillRect(0, 0, 64, 128); }), DOOR_X, 0.78, -1.635, {emissive: '#ffb45c', emissiveIntensity: 0.35});
export const door = new THREE.Group(); door.position.set(DOOR_X - 0.38, 0, -1.58); g.add(door);
box(0.76, 1.55, 0.05, mat('#c0392b', 0.45), 0.38, 0.775, 0, 0.012, door); box(0.5, 0.62, 0.02, mat('#bfe3f4', 0.15, 0.3), 0.38, 1.1, 0.03, 0.008, door); box(0.5, 0.45, 0.02, mat('#a02c24', 0.5), 0.38, 0.38, 0.03, 0.008, door); box(0.05, 0.12, 0.06, brass, 0.66, 0.76, 0.05, 0.02, door);
for (const d of [-0.42, 0.42]) box(0.07, 1.66, 0.12, wood, DOOR_X + d, 0.83, -1.57, 0.012, g); box(0.92, 0.09, 0.12, wood, DOOR_X, 1.62, -1.57, 0.012, g);
const px = DOOR_X + 0.62, poleT = tex(128, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 256); for (let i = -4; i < 8; i++) { c.fillStyle = i % 2 ? '#d3141f' : '#2457c5'; c.beginPath(); c.moveTo(0, i * 48); c.lineTo(128, i * 48 + 80); c.lineTo(128, i * 48 + 104); c.lineTo(0, i * 48 + 24); c.fill(); } });
cyl(0.085, 0.085, 0.62, new THREE.MeshStandardMaterial({map: poleT, roughness: 0.3, emissive: '#fff', emissiveMap: poleT, emissiveIntensity: 0.3}), px, 1.2, -1.45, g); for (const y of [0.86, 1.54]) cyl(0.1, 0.1, 0.07, chrome, px, y, -1.45, g);

// street lamps, trees and furniture
const iron = shiny('#2b2f4a', 'metal');
for (const [i, x] of [-1.6, 0.65, 2.9, 5.4, 7.7].entries()) { cyl(0.035, 0.05, 2.55, iron, x, 1.27, -0.95, g); cyl(0.09, 0.11, 0.16, iron, x, 0.08, -0.95, g); box(0.34, 0.04, 0.04, iron, x + 0.14, 2.52, -0.95, 0.01, g);
  cyl(0.06, 0.13, 0.12, iron, x + 0.3, 2.45, -0.95, g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), new THREE.MeshStandardMaterial({color: '#fff3c4', emissive: '#ffd478', emissiveIntensity: 2.4})); b.position.set(x + 0.3, 2.37, -0.95); g.add(b); glow(x + 0.3, 2.36, -0.9, 0.9);
  if (i > 0 && i < 4) { const p = new THREE.PointLight('#ffc46a', 2.2, 3.6, 1.6); p.position.set(x + 0.3, 2.25, -0.8); g.add(p); } }
const leaf = [mat('#2f8a5c', 0.8), mat('#3fa468', 0.8), mat('#24724e', 0.8)];
for (const x of [-0.9, 2.65, 7.0]) { cyl(0.05, 0.075, 1.1, wood, x, 0.55, -1.3, g); box(0.42, 0.2, 0.3, mat('#8a6a58', 0.9), x, 0.1, -1.3, 0.02, g); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13 + rnd() * 0.1, 1), leaf[i % 3]); m.position.set(x + (rnd() - 0.5) * 0.6, 1.25 + rnd() * 0.5, -1.3 + (rnd() - 0.5) * 0.3); m.castShadow = true; g.add(m); } }
cyl(0.09, 0.11, 0.34, mat('#d3141f', 0.3, 0.3), 1.35, 0.17, 0.82, g); cyl(0.06, 0.09, 0.1, mat('#d3141f', 0.3, 0.3), 1.35, 0.39, 0.82, g);
cyl(0.15, 0.125, 0.45, mat('#3a7a6a', 0.45, 0.5), 3.4, 0.22, -0.8, g); box(0.34, 0.52, 0.28, mat('#2457c5', 0.35, 0.4), 0.0, 0.55, -1.0, 0.1, g); cyl(0.03, 0.03, 0.3, iron, 0.0, 0.15, -1.0, g);
for (const x of [-0.2, 2.2, 5.9]) { cyl(0.04, 0.05, 0.42, iron, x, 0.2, 0.9, g); const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), brass); k.position.set(x, 0.43, 0.9); g.add(k); }

// light: cool sky, low warm sun
street.add(new THREE.HemisphereLight('#b9c4ff', '#8a4a52', 1.15));
export const ssun = new THREE.DirectionalLight('#ffb070', 2.4); ssun.castShadow = true; ssun.shadow.mapSize.set(2048, 2048); Object.assign(ssun.shadow.camera, {left: -3, right: 3, top: 3.5, bottom: -2, near: 0.5, far: 12}); ssun.shadow.bias = -0.0005; ssun.shadow.normalBias = 0.02; street.add(ssun, ssun.target);
const srim = new THREE.DirectionalLight('#4f9bff', 1.0); srim.position.set(3, 2, 1); street.add(srim);
