// Painted sign boards. Text is drawn on a canvas; long lines shrink to fit.
import {THREE, mat, add, box, cyl, group, canvasTex} from './kit.js';
export function textTex(w, h, lines, {bg = '#f4d03a', fg = '#17101a', edge = '#17101a', r = 20} = {}) {
  return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); if (edge) { c.strokeStyle = edge; c.lineWidth = Math.max(4, h * 0.035); c.beginPath(); c.roundRect(c.lineWidth, c.lineWidth, w - 2 * c.lineWidth, h - 2 * c.lineWidth, Math.min(r, h * 0.12)); c.stroke(); }
    const lh = h * 0.78 / lines.length; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((s, i) => { const fam = /[؀-ۿ]/.test(s) ? 'BT2, UR' : 'BT2'; let px = lh * 0.72; c.font = `700 ${px}px ${fam}`; const tw = c.measureText(s).width; if (tw > w * 0.82) c.font = `700 ${px * w * 0.82 / tw}px ${fam}`; c.fillText(s, w / 2, h * 0.12 + lh * (i + 0.5)); }); });
}
// flat board of w x h metres, front face +z, centred on its own origin
export function panel(w, h, lines, o = {}, p, x = 0, y = 0, z = 0) {
  const t = o.t ?? 0.07, m = o.t ? 0.025 : 0.08, k = Math.max(200, 128 / h); const g = group(x, y, z, p); box(w + m, h + m, t, mat(o.frame ?? '#3a2a20', 0.6, 0.2), 0, 0, 0, g, Math.min(0.02, t * 0.3));
  const tx = textTex(Math.round(w * k), Math.round(h * k), lines, o), f = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.22, roughness: 0.6}), 0, 0, t / 2 + 0.002, g, false);
  if (o.both) { const b = add(f.geometry, f.material, 0, 0, -t / 2 - 0.002, g, false); b.rotation.y = Math.PI; }
  return g;
}
// the big trilingual station name board on a stone pediment
export function nameBoard() { const g = group(); panel(5.4, 1.8, ['హైదరాబాద్', 'حیدرآباد', 'HYDERABAD'], {bg: '#f6cf3a', both: true, frame: '#7a5a3a'}, g, 0, 1.05, 0); box(5.8, 0.16, 0.2, mat('#b0503c', 0.8), 0, 0.08, 0, g, 0.03); return g; }

// a printed band wrapped round a tapered drum (r1 top, r2 bottom), facing +z
export function wrapLabel(r1, r2, h, lines, o = {}, p, x = 0, y = 0, z = 0, arc = 1.5) {
  const tx = textTex(Math.round((r1 + r2) / 2 * arc * 700), Math.round(h * 700), lines, o);
  const m = new THREE.MeshStandardMaterial({map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.2, roughness: 0.6});
  return add(new THREE.CylinderGeometry(r1, r2, h, 24, 1, true, -arc / 2, arc), m, x, y, z, p, false);
}
