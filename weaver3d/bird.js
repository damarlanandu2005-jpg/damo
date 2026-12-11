// The baya weaver, a small 3D bird (nose to +x, feet at y = 0). Yellow cap and breast, dark mask, streaked brown back.
import {THREE, mat, add, box, cyl, ball, group, canvasTex, rr} from './kit.js';
const paint = (w, h, f) => { const t = canvasTex(w, h, f); return new THREE.MeshStandardMaterial({map: t, roughness: 0.75, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.22}); };
// sphere maps: u = around (u 0.5 faces +x), v top -> bottom
const bodyM = paint(512, 256, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7a5326'); g.addColorStop(0.55, '#c8954a'); g.addColorStop(1, '#f2ddb0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const y = c.createRadialGradient(w * 0.5, h * 0.55, 10, w * 0.5, h * 0.55, w * 0.2); y.addColorStop(0, '#ffd21e'); y.addColorStop(0.65, '#f6bc14'); y.addColorStop(1, 'rgba(246,188,20,0)'); c.fillStyle = y; c.fillRect(0, 0, w, h);
  c.lineCap = 'round';
  for (let i = 0; i < 150; i++) { const x = rr(i, 1) * w, yy = rr(i, 2) * h * 0.72; if (Math.abs(x - w * 0.5) < w * 0.17 && yy > h * 0.2) continue; c.strokeStyle = i % 3 ? '#3a2410' : '#f0c878'; c.lineWidth = 3 + rr(i, 3) * 4; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + (x < w / 2 ? -1 : 1) * (14 + rr(i, 4) * 18), yy + 6); c.stroke(); }
});
const headM = paint(512, 256, (c, w, h) => {
  c.fillStyle = '#8a6028'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffd21e'; c.beginPath(); c.ellipse(w * 0.5, h * 0.12, w * 0.34, h * 0.36, 0, 0, 7); c.fill(); c.fillRect(0, 0, w, h * 0.2);
  c.fillStyle = '#2a1a12'; c.beginPath(); c.ellipse(w * 0.5, h * 0.62, w * 0.2, h * 0.24, 0, 0, 7); c.fill();
  c.fillStyle = '#f6bc14'; c.fillRect(0, h * 0.84, w, h * 0.16);
});
const wingM = paint(256, 128, (c, w, h) => { c.fillStyle = '#7a5428'; c.fillRect(0, 0, w, h); for (let i = 0; i < 34; i++) { c.strokeStyle = i % 2 ? '#2c1a0c' : '#e2b464'; c.lineWidth = 3 + rr(i, 5) * 3; const y = rr(i, 6) * h; c.beginPath(); c.moveTo(rr(i, 7) * w, y); c.lineTo(rr(i, 7) * w + 60, y + 3); c.stroke(); } });
const dark = mat('#2a1810', 0.5), beakM = mat('#4a3830', 0.35), legM = mat('#c08a70', 0.6), white = new THREE.MeshBasicMaterial({color: '#ffffff'}), eyeM = mat('#0c0608', 0.15);
const oval = (rx, ry, rz, m, x, y, z, p) => { const o = add(new THREE.SphereGeometry(1, 32, 24), m, x, y, z, p); o.scale.set(rx, ry, rz); return o; };

export function weaver() {
  const g = group(), trunk = group(0, 0.085, 0, g);
  const body = oval(0.1, 0.075, 0.072, bodyM, 0, 0, 0, trunk); body.rotation.z = 0.28;
  const head = group(0.07, 0.062, 0, trunk);
  oval(0.056, 0.052, 0.052, headM, 0, 0, 0, head);
  const beak = add(new THREE.ConeGeometry(0.022, 0.052, 12), beakM, 0.07, -0.008, 0, head); beak.rotation.z = -Math.PI / 2 - 0.1; beak.scale.z = 0.8;
  const eyes = [-1, 1].map((s) => { const e = group(0.034, 0.01, s * 0.039, head); oval(0.015, 0.016, 0.01, eyeM, 0, 0, 0, e); const w = add(new THREE.SphereGeometry(0.0048, 8, 6), white, 0.007, 0.006, s * 0.009, e); const brow = box(0.034, 0.007, 0.008, dark, 0, 0.022, s * 0.007, e); return {e, w, brow, s}; });
  const wings = [-1, 1].map((s) => { const piv = group(0.025, 0.028, s * 0.058, trunk); const a = oval(0.085, 0.035, 0.014, wingM, -0.055, -0.014, s * 0.01, piv); a.rotation.z = 0.2; const tip = oval(0.055, 0.016, 0.007, mat('#4a3018', 0.8), -0.13, -0.03, s * 0.008, piv); tip.rotation.z = 0.15; return {piv, s}; });
  const tail = group(-0.085, -0.012, 0, trunk); for (const [z, a] of [[-0.018, 0.12], [0, 0], [0.018, -0.12]]) { const f = oval(0.065, 0.007, 0.017, wingM, -0.04, 0, z, tail); f.rotation.y = a; } tail.rotation.z = 0.18;
  for (const s of [-1, 1]) { const l = cyl(0.006, 0.006, 0.05, legM, 0.01, 0.025, s * 0.026, g, 6); l.rotation.z = -0.15; for (const a of [-0.5, 0, 0.5, Math.PI]) { const toe = box(0.026, 0.006, 0.006, legM, 0.014 + Math.cos(a) * 0.012, 0.004, s * 0.026 + Math.sin(a) * 0.012, g); toe.rotation.y = -a; } }
  const strip = group(0.095, -0.015, 0, head);
  { const pts = [[0, 0.012, -0.12], [0.004, 0, -0.04], [0, 0, 0.02], [-0.02, -0.05, 0.08], [-0.07, -0.13, 0.1]].map((p) => new THREE.Vector3(...p)); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0055, 5), new THREE.MeshStandardMaterial({color: '#bcd060', roughness: 0.7, emissive: '#4a5810'}), 0, 0, 0, strip); }
  strip.visible = false;
  // o: flap (null = folded, else phase), headPitch, headYaw, lean, puff, shut, brow (+ stubborn, - worried), strip, sing
  g.userData.pose = (o = {}) => {
    trunk.rotation.z = -(o.lean ?? 0); const puff = o.puff ?? 0; trunk.scale.setScalar(1 + puff * 0.14); head.position.set(0.07 - puff * 0.022, 0.062 - puff * 0.018, 0);
    head.rotation.set(0, o.headYaw ?? 0, -(o.headPitch ?? 0));
    for (const w of wings) { const f = o.flap == null ? null : Math.sin(o.flap); w.piv.rotation.set(f == null ? 0 : -w.s * (1.15 + f * 0.75), f == null ? 0 : w.s * 0.5, f == null ? 0 : -0.15); w.piv.scale.set(f == null ? 1 : 1.15, f == null ? 1 : 1.5, 1); }
    for (const e of eyes) { e.e.scale.y = o.shut ? 0.18 : 1; e.w.visible = !o.shut; e.brow.visible = (o.brow ?? 0) !== 0; e.brow.rotation.z = -(o.brow ?? 0) * 0.45; }
    strip.visible = !!o.strip; beak.rotation.z = -Math.PI / 2 - 0.1 + (o.sing ?? 0) * 0.28;
    tail.rotation.z = 0.18 + (o.tail ?? 0);
  };
  g.userData.pose();
  return g;
}
