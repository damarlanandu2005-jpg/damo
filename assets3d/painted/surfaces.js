// Controlled shine. The ONLY place that turns "metal" / "glass" into material values; the numbers come from library/styles/damo_look.json (surfaces).
// An asset marks a mesh with tagSurface(mesh, 'metal'|'glass'); the film page (film3d/main.js) and the library validation both call applySurfaces(), so both see the same result.
import * as THREE from 'three'; import look from '../../library/styles/damo_look.json';
export const SURFACES = look.surfaces, KINDS = ['metal', 'glass'];
export const tagSurface = (mesh, kind) => { if (!KINDS.includes(kind)) throw new Error('unknown surface ' + kind); mesh.userData.surface = kind; return mesh; };
export function applySurfaces(root, env = null) {   // returns how many meshes were changed; materials are cloned so shared source materials stay untouched
  let n = 0; root.traverse((m) => { const kind = m.userData?.surface; if (!m.isMesh || !kind) return; const s = SURFACES[kind]; if (!s) throw new Error('surface "' + kind + '" is not in the shared look');
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material).clone(); mat.metalness = s.metalness; mat.roughness = s.roughness;
    if (s.env && env) { mat.envMap = env; mat.envMapIntensity = SURFACES.env_intensity; } if (s.opacity < 1) { mat.transparent = true; mat.opacity = s.opacity; mat.depthWrite = s.depth_write ?? false; }
    m.material = mat; m.castShadow = kind === 'metal'; n++; });
  return n;
}
