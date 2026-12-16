// Browser/three helper for adapters that declare settings. By-reference sources stay untouched; the look is changed on this instance only (materials are cloned).
import * as THREE from 'three';
export const PALETTE = {green: '#5c9a6a', cream: '#e8dcc0', blue: '#4f7fb0', red: '#b04a3f', yellow: '#d9b84a', grey: '#8a8d90'};
const own = (obj) => { const seen = new Map(); obj.traverse((m) => { if (!m.isMesh) return; const list = Array.isArray(m.material) ? m.material : [m.material], out = list.map((x) => { if (!seen.has(x)) seen.set(x, x.clone()); return seen.get(x); }); m.material = Array.isArray(m.material) ? out : out[0]; }); return seen; };
export function dominantColour(obj) {   // the colour that covers the most triangles: usually the body paint
  const tally = new Map(); obj.traverse((m) => { if (!m.isMesh || !m.material?.color) return; const n = (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3, k = m.material.color.getHexString(); tally.set(k, (tally.get(k) ?? 0) + n); });
  return [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
export function applyLook(obj, {colour = null, age = 0} = {}) {   // colour: palette name; age 0..1 dulls and browns every material
  const mats = own(obj), dom = dominantColour(obj), target = colour ? new THREE.Color(PALETTE[colour]) : null, dust = new THREE.Color('#6b5a45');
  for (const m of mats.values()) { if (!m.color) continue; if (target && m.color.getHexString() === dom) m.color.copy(target); if (age > 0) m.color.lerp(dust, 0.45 * age); }
  return obj;
}
