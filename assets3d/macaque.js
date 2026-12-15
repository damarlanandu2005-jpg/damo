// Macaque monkey sitting and eating a banana. Built the way the weaver bird is built: few smooth high-resolution shapes with PAINTED canvas
// textures (fur gradient and strokes, bare pink face, painted banana) and a little emissive so colours stay warm in shade.
// Nose to +x, sits on y = 0, about 0.6 m tall sitting. No walk or climb cycle. Sphere maps: u = around (u 0.5 faces +x), v top -> bottom.
import {THREE, mat, add, ball, group, canvasTex, rr} from './kit.js';
const paint = (w, h, f, rough = 0.85) => { const t = canvasTex(w, h, f); return new THREE.MeshStandardMaterial({map: t, roughness: rough, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.2}); };
const strokes = (c, w, h, n, seed, cols, len, wid, y0 = 0, y1 = 1) => { c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = rr(i + seed, 1) * w, y = (y0 + rr(i + seed, 2) * (y1 - y0)) * h, a = -1.2 + rr(i + seed, 3) * 0.5; c.strokeStyle = cols[i % cols.length]; c.lineWidth = wid * (0.6 + rr(i + seed, 4)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len * 1.6); c.stroke(); } };
const bodyM = paint(512, 256, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5e4d3a'); g.addColorStop(0.5, '#8f7b62'); g.addColorStop(1, '#a8957a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const b = c.createRadialGradient(w * 0.5, h * 0.58, 8, w * 0.5, h * 0.58, w * 0.17); b.addColorStop(0, '#d5c3a4'); b.addColorStop(0.7, '#c2ae8f'); b.addColorStop(1, 'rgba(194,174,143,0)'); c.fillStyle = b; c.fillRect(0, 0, w, h);   // pale belly on the front
  strokes(c, w, h, 1100, 1, ['#5a4936', '#a08b70', '#76624a'], 6, 1.3);
});
const furM = paint(256, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a5844'); g.addColorStop(1, '#8f7b62'); c.fillStyle = g; c.fillRect(0, 0, w, h); strokes(c, w, h, 420, 9, ['#5a4936', '#a08b70', '#76624a'], 5, 1.2); });
const tailM = paint(128, 256, (c, w, h) => { c.fillStyle = '#7d6a52'; c.fillRect(0, 0, w, h); strokes(c, w, h, 600, 21, ['#5a4936', '#a08b70', '#6a5842'], 6, 1.3); const g = c.createLinearGradient(0, h * 0.75, 0, h); g.addColorStop(0, 'rgba(60,44,30,0)'); g.addColorStop(1, 'rgba(60,44,30,0.7)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const headM = paint(512, 256, (c, w, h) => {
  c.fillStyle = '#7a6650'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#5a4936'; c.beginPath(); c.ellipse(w * 0.5, h * 0.05, w * 0.5, h * 0.3, 0, 0, 7); c.fill(); c.fillRect(0, 0, w, h * 0.16);              // dark hair cap
  const f = c.createRadialGradient(w * 0.5, h * 0.56, 6, w * 0.5, h * 0.56, w * 0.2); f.addColorStop(0, '#f0bfa6'); f.addColorStop(0.8, '#e0a68c'); f.addColorStop(1, 'rgba(224,166,140,0)'); c.fillStyle = f; c.beginPath(); c.ellipse(w * 0.5, h * 0.56, w * 0.2, h * 0.36, 0, 0, 7); c.fill();   // bare face
  c.fillStyle = 'rgba(58,42,32,0.75)'; c.beginPath(); c.ellipse(w * 0.5, h * 0.33, w * 0.12, h * 0.03, 0, 0, 7); c.fill();                                                       // brow ridge
  strokes(c, w, h, 700, 41, ['#5a4936', '#a08b70'], 6, 1.3, 0.0, 0.5); strokes(c, w, h, 300, 71, ['#a8957a', '#cdbb9e'], 6, 1.3, 0.6, 1.0);
});
const faceM = paint(256, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0bfa6'); g.addColorStop(1, '#d9977c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,60,40,0.35)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(rr(i, 1) * w, rr(i, 2) * h); c.lineTo(rr(i, 1) * w + 14, rr(i, 2) * h + 4); c.stroke(); } });
const earM = paint(128, 128, (c, w, h) => { c.fillStyle = '#d9977c'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.35); g.addColorStop(0, '#b9715a'); g.addColorStop(1, 'rgba(185,113,90,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const bananaM = paint(256, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fbe05a'); g.addColorStop(0.5, '#f4c722'); g.addColorStop(1, '#d9a512'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,80,10,0.45)'; c.lineWidth = 3; for (const y of [h * 0.25, h * 0.5, h * 0.75]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#5a4020'; c.fillRect(0, 0, w * 0.06, h); c.fillRect(w * 0.94, 0, w * 0.06, h); }, 0.5);
const eyeW = new THREE.MeshBasicMaterial({color: '#ffffff'}), ink = mat('#0c0608', 0.15), dark = mat('#4a3a2a', 0.9);
const oval = (rx, ry, rz, m, x, y, z, p) => { const o = add(new THREE.SphereGeometry(1, 32, 24), m, x, y, z, p); o.scale.set(rx, ry, rz); return o; };
const tube = (pts, r, m, p, seg = 40) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), seg, r, 12), m, 0, 0, 0, p);
export function macaque() {
  const g = group(), trunk = group(0, 0, 0, g);
  const body = oval(0.2, 0.27, 0.19, bodyM, 0, 0.3, 0, trunk); body.rotation.z = -0.18;
  for (const s of [-1, 1]) {   // legs folded: thigh, shin lying forward, foot with toes
    oval(0.17, 0.1, 0.095, furM, 0.02, 0.11, s * 0.16, trunk); oval(0.13, 0.06, 0.07, furM, 0.2, 0.07, s * 0.15, trunk); oval(0.1, 0.045, 0.06, faceM, 0.3, 0.04, s * 0.145, trunk);
    for (const k of [-1, 0, 1]) oval(0.03, 0.02, 0.016, faceM, 0.38, 0.035, s * 0.145 + k * 0.03, trunk);
  }
  oval(0.07, 0.05, 0.1, faceM, -0.16, 0.05, 0, trunk);                                         // seat pad
  const head = group(0.08, 0.64, 0, trunk); const skull = oval(0.145, 0.14, 0.14, headM, 0, 0, 0, head);
  oval(0.095, 0.085, 0.1, faceM, 0.105, -0.045, 0, head);                                    // muzzle
  oval(0.03, 0.012, 0.05, mat('#9a5a48', 0.7), 0.178, -0.085, 0, head); oval(0.03, 0.03, 0.05, faceM, 0.15, -0.02, 0, head);                                      // mouth line
  const eyes = [-1, 1].map((s) => { const e = group(0.118, 0.025, s * 0.058, head); oval(0.033, 0.036, 0.025, eyeW, 0, 0, 0, e); oval(0.021, 0.025, 0.015, ink, 0.016, 0, s * 0.005, e); oval(0.006, 0.006, 0.006, eyeW, 0.03, 0.01, s * 0.008, e); return e; });
  for (const s of [-1, 1]) { oval(0.045, 0.06, 0.012, earM, -0.02, 0.0, s * 0.145, head); oval(0.012, 0.012, 0.018, ink, 0.19, -0.035, s * 0.028, head); oval(0.035, 0.012, 0.03, mat('#5a4936', 0.8), 0.11, 0.075, s * 0.06, head).rotation.z = -s * 0.15; oval(0.07, 0.04, 0.03, furM, 0.03, -0.075, s * 0.11, head); }
  const arm = (s) => { const a = group(0.03, 0.5, s * 0.18, trunk); oval(0.055, 0.11, 0.06, furM, 0.04, -0.08, 0, a).rotation.z = 0.5; const el = group(0.1, -0.15, 0.02 * s, a); oval(0.048, 0.105, 0.048, furM, 0.045, 0.0, 0, el).rotation.z = -1.1; oval(0.045, 0.035, 0.04, faceM, 0.13, 0.04, 0, el); for (const k of [-1, 0, 1]) oval(0.022, 0.012, 0.012, faceM, 0.17, 0.05, k * 0.022, el); return {a, el}; };
  const bananaAt = (el) => { const b = group(0.15, 0.07, 0, el); tube([[-0.07, -0.02, 0], [0, 0.03, 0], [0.09, 0.04, 0], [0.15, 0.0, 0]], 0.03, bananaM, b, 20); for (const k of [-1, 0, 1]) oval(0.012, 0.045, 0.01, mat('#e8d27a', 0.6), 0.14 + k * 0.012, -0.045, k * 0.018, b).rotation.z = 0.15 + k * 0.3; return b; };
  const A = arm(1), B = arm(-1); bananaAt(A.el);
  const tailg = group(-0.18, 0.12, 0, trunk); tube([[0, 0, 0], [-0.2, -0.02, 0.05], [-0.38, 0.1, 0.07], [-0.4, 0.3, 0.04], [-0.3, 0.43, 0.0]], 0.03, tailM, tailg, 40);
  g.userData.update = (t) => {
    head.rotation.y = Math.sin(t * 1.3) * 0.6; head.rotation.z = Math.sin(t * 3.1) * 0.06; const eat = Math.max(0, Math.sin(t * 1.8));
    A.a.rotation.z = eat * 0.9; A.el.rotation.z = eat * 0.5; B.a.rotation.z = eat * 0.15; tailg.rotation.y = Math.sin(t * 1.5) * 0.25;
    trunk.scale.setScalar(1 + Math.sin(t * 2.2) * 0.008); const blink = (t % 3.1) < 0.12; for (const e of eyes) e.scale.y = blink ? 0.15 : 1;
  };
  return g;
}
