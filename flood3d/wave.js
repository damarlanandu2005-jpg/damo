// The porter wave: a curling sheet of dark beer with amber thin edges, tan foam, spray and floating wreckage.
// Travels toward +z. Everything is a function of (front, height, time), so any frame can be drawn on any machine.
import {THREE, add, box, group, mat, rr, barrel, wood, canvasTex, rnd} from './world.js';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

// side view of the wave: [z from the front, height as part of H]
const SIDE = [[-9, 0.1], [-5.5, 0.3], [-3.2, 0.44], [-1.9, 0.72], [-1.0, 0.99], [-0.15, 1.07], [0.75, 0.98], [1.3, 0.74], [1.32, 0.54], [0.9, 0.7], [0.25, 0.72], [-0.28, 0.55], [-0.3, 0.32], [0.1, 0.14], [0.75, 0.05], [1.5, 0.012]];
const curve = new THREE.CatmullRomCurve3(SIDE.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'catmullrom', 0.5);
const NU = 90, NX = 70;
const PROFILE = curve.getSpacedPoints(NU);
let CREST = 0, LIP = 0; PROFILE.forEach((p, i) => { if (p.y > PROFILE[CREST].y) CREST = i; });
PROFILE.forEach((p, i) => { if (i > CREST && i < CREST + 24 && (LIP === 0 || p.z - p.y > PROFILE[LIP].z - PROFILE[LIP].y)) LIP = i; });
const uC = CREST / NU, uL = LIP / NU;
const C = (h) => new THREE.Color(h);
const DEEP = C('#1c0903'), BODY = C('#4a1c06'), AMBER = C('#b8641a'), FOAM = C('#e9c690'), CREAM = C('#fbe9c4');

const streaks = canvasTex(256, 512, (c) => { c.fillStyle = '#d8d0cc'; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 240; i++) { const x = rnd() * 256, y = rnd() * 512, l = 30 + rnd() * 120; c.strokeStyle = rnd() < 0.5 ? `rgba(255,255,255,${0.35 + rnd() * 0.5})` : `rgba(70,50,50,${0.25 + rnd() * 0.4})`; c.lineWidth = 1 + rnd() * rnd() * 11; c.lineCap = 'round'; for (const dy of [0, -512]) { c.beginPath(); c.moveTo(x, y + dy); c.bezierCurveTo(x + rnd() * 14 - 7, y + dy + l * 0.35, x + rnd() * 14 - 7, y + dy + l * 0.7, x, y + dy + l); c.stroke(); } } }, [3, 2]);

export function makeWave(parent, o = {}) {
  const g = group(0, 0, 0, parent);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((NU + 1) * (NX + 1) * 3), col = new Float32Array((NU + 1) * (NX + 1) * 3), uv = new Float32Array((NU + 1) * (NX + 1) * 2), idx = [];
  for (let i = 0; i <= NU; i++) for (let k = 0; k <= NX; k++) { const n = i * (NX + 1) + k; uv[n * 2] = k / NX + Math.sin(i / NU * 17 + k * 0.17) * 0.045 + Math.sin(i / NU * 41 + k * 0.55) * 0.016; uv[n * 2 + 1] = i / NU; if (i < NU && k < NX) idx.push(n, n + NX + 1, n + 1, n + 1, n + NX + 1, n + NX + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.MeshStandardMaterial({vertexColors: true, map: streaks, roughness: 0.16, metalness: 0.12, side: THREE.DoubleSide, envMapIntensity: 0.75, emissive: '#2a0e02', emissiveIntensity: 0.55});
  const mesh = add(geo, m, 0, 0, 0, g); mesh.frustumCulled = false;
  const foamGeo = new THREE.IcosahedronGeometry(1, 2);
  const foam = new THREE.InstancedMesh(foamGeo, mat('#f8e6c0', 0.75, 0, {emissive: '#6a4a20', emissiveIntensity: 0.35}), 1600); foam.frustumCulled = false; foam.castShadow = false; g.add(foam);
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat('#eec88a', 0.15, 0.1, {emissive: '#8a4a10', emissiveIntensity: 0.5}), 420); drops.frustumCulled = false; g.add(drops);
  const junk = [...Array(o.junk ?? 16)].map((_, i) => i % 3 === 0 ? barrel(0, 0, 0, g, 0.55) : box(0.7 + rr(i, 201) * 0.7, 0.09, 0.16, wood(i % 2 ? '#c08a5a' : '#8a5a38'), 0, 0, 0, g));
  const M = new THREE.Object3D(), c = new THREE.Color();

  const surface = (i, x, front, H, t, W) => {                     // one point of the wave
    const u = i / NU, p = PROFILE[i], edge = Math.pow(clamp(Math.abs(x) / (W / 2)), 6);
    const lumps = Math.sin(x * 1.7 + t * 4.1) * 0.5 + Math.sin(x * 3.9 - t * 6.3 + 2) * 0.3 + Math.sin(x * 7.7 + t * 9 + u * 14) * 0.16;
    const crest = Math.exp(-(((u - (uC + uL) / 2) / 0.1) ** 2)), faceW = u > uL ? Math.sin(clamp((u - uL) / (1 - uL)) * Math.PI) : 0;
    const y = H * p.y * (1 + lumps * 0.09 * crest - edge * 0.22) + Math.sin(u * 60 - t * 11 + x * 2.2) * 0.04 * Math.min(1, H);
    const z = front + p.z * Math.min(1.25, 0.45 + H * 0.28) + lumps * 0.34 * crest + Math.sin(x * 2.6 + u * 24 - t * 7) * 0.07 + faceW * (Math.sin(x * 3.4 + Math.sin(u * 20) + t * 2) * 0.16 + Math.sin(x * 8.5 - t * 5 + u * 31) * 0.05) - edge * 0.5;
    return [x, Math.max(0.012, y), z];
  };

  return {g, update({front, H, t, W = 6.4, spray = 1, floating = true, visible = true}) {
    g.visible = visible && H > 0.02; if (!g.visible) return;
    for (let i = 0; i <= NU; i++) for (let k = 0; k <= NX; k++) {
      const x = (k / NX - 0.5) * W, n = (i * (NX + 1) + k) * 3, [px, py, pz] = surface(i, x, front, H, t, W);
      pos[n] = px; pos[n + 1] = py; pos[n + 2] = pz;
      const u = i / NU, h = clamp(py / Math.max(0.4, H));
      c.copy(DEEP).lerp(BODY, clamp(h * 1.35));
      const broken = Math.sin(x * 6.1 + Math.sin(u * 46 - t * 8) * 2.2 + t * 5) * 0.6 + Math.sin(x * 13.7 - u * 70 + t * 9) * 0.4;
      c.lerp(AMBER, clamp(Math.exp(-(((u - uL - 0.045) / 0.045) ** 2)) * (0.75 + 0.35 * Math.sin(x * 5 + t * 3))));  // light coming through the thin lip
      if (u > uL) { const vein = Math.sin(x * 4.2 + Math.sin(u * 55 - t * 6) * 1.8) * Math.sin(u * 38 - t * 7 + x * 1.3); c.lerp(AMBER, clamp((vein - 0.5) * 1.4)); c.lerp(FOAM, clamp((vein - 0.8) * 4)); }
      if (u > uC - 0.02 && u <= uL) {                       // the hanging sheet: dark, with amber and foam streaks running over it
        const run = Math.sin(x * 5.3 + Math.sin(x * 2.1) * 2 + u * 9) * Math.sin(x * 11.9 - u * 31 + t * 8);
        c.lerp(AMBER, clamp(run * 1.5 + clamp((u - uC) / (uL - uC)) * 0.55)); c.lerp(FOAM, clamp((run - 0.55) * 3)); }
      c.lerp(CREAM, clamp(1.35 - Math.abs(u - uC - 0.008) / 0.022 + broken * 0.6));   // the foam cap on the very top
      if (u > 0.94) c.lerp(FOAM, clamp((u - 0.94) * 14 * (0.7 + broken)));
      col[n] = c.r; col[n + 1] = c.g; col[n + 2] = c.b;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    streaks.offset.set(Math.sin(t * 0.7) * 0.05, t * 0.9);
    const size = Math.min(1, 0.3 + H * 0.3);
    let n = 0;
    const put = (mesh, x, y, z, s, sy = 1) => { M.position.set(x, y, z); M.scale.set(s, s * sy, s); M.rotation.set(s * 40, s * 70, 0); M.updateMatrix(); mesh.setMatrixAt(n++, M.matrix); };
    for (let i = 0; i < 620; i++) { const x = (rr(i, 211) - 0.5) * W * 0.98, ph = (t * (0.7 + rr(i, 212)) + rr(i, 213)) % 1; // rolling foam on the crest and lip
      const ui = Math.round(clamp(uC - 0.035 + (i % 4 ? ph * 0.06 : ph * (uL - uC + 0.05)) + (rr(i, 214) - 0.5) * 0.03) * NU), [px, py, pz] = surface(ui, x, front, H, t, W);
      put(foam, px, py + 0.02, pz, (0.03 + rr(i, 215) * rr(i, 216) * 0.13) * size * Math.sin(ph * Math.PI * 0.9 + 0.25), 0.8); }
    for (let i = 0; i < 380; i++) { const x = (rr(i, 221) - 0.5) * W, ph = (t * (1.1 + rr(i, 222)) + rr(i, 223)) % 1;                                    // churn along the front edge
      put(foam, x + Math.sin(t * 5 + i) * 0.05, 0.03 + Math.sin(ph * Math.PI) * rr(i, 224) * 0.28 * size, front + (0.7 + rr(i, 225) * 0.9) * size, (0.04 + rr(i, 226) * 0.1) * size * (1 - ph * 0.6), 0.7); }
    for (let i = 0; i < 520; i++) { const edge = i % 2 ? uL : uC + 0.012, x = ((i >> 1) / 260 - 0.5) * W + (rr(i, 251) - 0.5) * 0.09, [px, py, pz] = surface(Math.round(edge * NU), x, front, H, t, W); // a foam line on the crest and along the lip
      put(foam, px, py + Math.sin(t * 7 + i) * 0.025, pz, (0.035 + rr(i, 252) * rr(i, 253) * (i % 2 ? 0.11 : 0.13)) * size * (1 + Math.sin(t * 6 + i * 1.7) * 0.2), 0.85); }
    foam.count = n; foam.instanceMatrix.needsUpdate = true;
    n = 0;
    for (let i = 0; i < 420 * spray; i++) { const x = (rr(i, 231) - 0.5) * W * 0.95, life = 0.55 + rr(i, 232) * 0.5, ph = ((t + rr(i, 233) * 3) % life) / life, s = ph * life; // flying drops
      const vy = 1.2 + rr(i, 234) * 2.4, vz = 0.6 + rr(i, 235) * 2.2, y = H * 0.92 + vy * s - 6 * s * s;
      if (y > 0) put(drops, x, y * (0.9 + 0.1 * rr(i, 236)), front + (vz * s) * size, (0.008 + rr(i, 237) * rr(i, 238) * 0.038) * (1 - ph * 0.5), 2.2); }
    drops.count = n; drops.instanceMatrix.needsUpdate = true;
    junk.forEach((j, i) => { j.visible = floating && H > 0.6; if (!j.visible) return; const x = (rr(i, 241) - 0.5) * (W - 1.2), d = -0.6 - rr(i, 242) * 3.6, bob = Math.sin(t * (3 + rr(i, 243) * 2) + i);
      const hh = d > -1.2 ? 0.98 : d > -2.4 ? 0.64 : 0.42; j.position.set(x + bob * 0.08, H * hh + bob * 0.1 - 0.06, front + d); j.rotation.set(t * (1 + rr(i, 244) * 2) + i, i, bob * 0.7); });
  }};
}

// a flat running flood: ripples, foam patches
export function makeFlood(parent, w, d) {
  const geo = new THREE.PlaneGeometry(w, d, 60, 90); geo.rotateX(-Math.PI / 2);
  const base = geo.attributes.position.array.slice();
  const colors = new Float32Array(base.length); geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const m = new THREE.MeshStandardMaterial({vertexColors: true, map: streaks, roughness: 0.12, metalness: 0.15, emissive: '#2a0e02', emissiveIntensity: 0.5, envMapIntensity: 0.8});
  const mesh = add(geo, m, 0, 0, 0, parent, false); const c = new THREE.Color();
  return {mesh, update({y, t, z = 0, visible = true}) {
    mesh.visible = visible && y > 0.005; if (!mesh.visible) return; mesh.position.set(0, y, z);
    const p = geo.attributes.position.array;
    for (let n = 0; n < p.length; n += 3) { const x = base[n], zz = base[n + 2]; p[n + 1] = Math.sin(x * 3.1 + t * 4) * 0.025 + Math.sin(zz * 4.3 - t * 6 + x) * 0.03;
      const f = Math.sin(x * 2.1 + Math.sin(zz * 1.7 - t * 2) * 2) * Math.sin(zz * 1.3 - t * 3 + x * 0.7); c.copy(BODY).lerp(DEEP, 0.5 + 0.5 * Math.sin(x * 1.3 + zz * 0.9)); if (f > 0.55) c.lerp(FOAM, (f - 0.55) * 2); colors[n] = c.r; colors[n + 1] = c.g; colors[n + 2] = c.b; }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  }};
}
