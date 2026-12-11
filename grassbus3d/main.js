// Thick meadow in a strong wind, and a detailed old country bus. Every frame is a function of time only.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {CAST, FACE, face, drawStick, rest, TAU, clamp, lerp, span, ease} from './stick.js';

export const FPS = 24, DURATION = 11;
const W = 1080, H = 1920;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 500);

/* ---------- helpers ---------- */
const mat = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
const add = (g, m, x = 0, y = 0, z = 0, p = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
const box = (w, h, d, m, x, y, z, p, r = 0.02, cast = true) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p, cast);
const cyl = (r1, r2, h, m, x, y, z, p, s = 20) => add(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z, p);
const group = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };

/* ---------- sky ---------- */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y) => { let s = 0, a = 0.5; for (let k = 0; k < 5; k++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };
function makeSky() {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = x.createImageData(w, h);
  const stops = [[-1, [90, 120, 80]], [0, [214, 236, 250]], [0.12, [150, 206, 250]], [0.4, [74, 152, 232]], [1, [32, 92, 190]]];
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI, y = Math.sin(el); let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((y - a) / (b - a));
    for (let i = 0; i < w; i++) { const az = ((i + 0.5) / w) * TAU; let col = [0, 1, 2].map((n) => lerp(ca[n], cb[n], u));
      if (y > 0.01) { const dx = Math.cos(el) * Math.cos(az), dz = Math.cos(el) * Math.sin(az), s = 1 / (y + 0.16), d = fbm(dx * s * 1.7 + 3.1, dz * s * 3.0 + 7.7), cv = clamp((d - 0.49) * 4) * clamp((y - 0.01) * 14);
        const lit = clamp((fbm(dx * s * 1.7 + 2.98, dz * s * 3.0 + 7.58) - d) * 7 + 0.6); col = col.map((v, n) => lerp(v, lerp([158, 178, 214][n], [255, 252, 244][n], lit), cv)); }
      const p = (j * w + i) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SKY = makeSky(); const pm = new THREE.PMREMGenerator(renderer);
scene.background = SKY; scene.environment = pm.fromEquirectangular(SKY).texture; scene.environmentIntensity = 0.55;
scene.fog = new THREE.FogExp2('#c4ddf2', 0.006);
const hemi = new THREE.HemisphereLight('#cfe6ff', '#6a8a3a', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe8bc', 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);

/* ================= ground and road: the road runs along z, x from -2.2 to 2.2 ================= */
const world = group();
const ground = add(new THREE.PlaneGeometry(300, 300), mat('#3f6b24', 1), 0, -0.02, -60, world, false); ground.rotation.x = -Math.PI / 2;
const ROAD = 2.1;
const asphalt = canvasTex(512, 512, (c) => { c.fillStyle = '#5a5660'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { c.fillStyle = ['#716c76', '#47434e', '#86808a', '#3c3944'][i % 4]; c.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1 + rnd() * 3); } c.fillStyle = 'rgba(30,26,36,.25)'; for (const x of [105, 365]) c.fillRect(x, 0, 52, 512); }, [1, 40]);
const road = add(new THREE.PlaneGeometry(ROAD * 2, 200), mat('#ffffff', 0.85, 0, {map: asphalt}), 0, 0.005, -70, world, false); road.rotation.x = -Math.PI / 2;
for (let i = 0; i < 70; i++) { const d = add(new THREE.PlaneGeometry(0.11, 1.1), mat('#f3e6b8', 0.8), 0, 0.012, 22 - i * 2.4, world, false); d.rotation.x = -Math.PI / 2; }
for (const s of [-1, 1]) { const e = add(new THREE.PlaneGeometry(0.55, 200), mat('#b49a70', 1), s * (ROAD + 0.24), 0.002, -70, world, false); e.rotation.x = -Math.PI / 2; }
const pebble = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat('#c9b490', 0.9), 900); world.add(pebble);
{ const M = new THREE.Object3D(); for (let i = 0; i < 900; i++) { const s = i % 2 ? 1 : -1; M.position.set(s * (ROAD + rnd() * 0.5), 0.01, 18 - rnd() * 55); M.scale.setScalar(0.012 + rnd() * rnd() * 0.05); M.rotation.set(rnd() * 3, rnd() * 3, 0); M.updateMatrix(); pebble.setMatrixAt(i, M.matrix); } }

/* ================= grass: thousands of real blades, bent by gusts in the vertex shader ================= */
const WIND = {uTime: {value: 0}, uBus: {value: new THREE.Vector3(0, 0, -999)}, uRush: {value: 0}};
const WIND_GLSL = `
  uniform float uTime; uniform vec3 uBus; uniform float uRush;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  vec2 windAt(vec2 p, float phase){
    vec2 dir = normalize(vec2(-1.0, 0.35));
    float gust = vn(p * 0.23 - dir * uTime * 1.9);                      // big waves rolling over the field
    float wave = vn(p * 0.8 - dir * uTime * 3.6);
    float flutter = sin(uTime * 11.0 + phase * 6.283 + p.x * 3.0) * (0.04 + 0.09 * gust);
    float amt = 0.2 + gust * gust * 1.05 + (wave - 0.5) * 0.35 + flutter;
    vec2 w = dir * amt + vec2(-dir.y, dir.x) * flutter * 0.8;
    vec2 d = p - uBus.xz; float near = uRush * exp(-dot(d * vec2(0.55, 0.28), d * vec2(0.55, 0.28)));   // air pushed by the bus
    w += normalize(d + vec2(0.001)) * near * 1.1;
    return w;
  }`;
function windMaterial(opts = {}) {
  const m = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide, ...opts});
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, WIND);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + WIND_GLSL)
      .replace('#include <project_vertex>', `
        vec4 wp = instanceMatrix * vec4(transformed, 1.0);
        vec3 root = instanceMatrix[3].xyz; float tall = length(instanceMatrix[1].xyz);
        float k = clamp(position.y, 0.0, 1.0);
        vec2 push = windAt(root.xz, h21(root.xz));
        float amt = min(length(push), 1.45); vec2 dn = push / max(length(push), 0.001);
        float ang = amt * k * 1.05;                                        // bend as an arc, so blades keep their length
        wp.xz += dn * (1.0 - cos(ang)) * tall * 0.95;
        wp.y -= (k - sin(ang) / max(amt * 1.05, 0.001)) * tall;
        wp.y = max(wp.y, 0.01 + k * 0.03);
        vec4 mvPosition = modelViewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        float sheen = smoothstep(0.55, 1.25, amt) * k;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = modelMatrix * wp;');
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vSheen;\nvoid main() {').replace('float sheen = smoothstep(0.55, 1.25, amt) * k;', 'vSheen = smoothstep(0.55, 1.25, amt) * k;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vSheen;\nvoid main() {')
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(0.75, 0.8, 0.35) * vSheen * 0.65;\n#include <opaque_fragment>');   // the silver shine of bent grass
  };
  return m;
}
function bladeGeo(segs, width, curve) {
  const pos = [], col = [], nor = [], idx = [], a = new THREE.Color('#1c3f0e'), b = new THREE.Color('#6fae2c'), c = new THREE.Color('#d6ee6a'), t = new THREE.Color();
  for (let i = 0; i <= segs; i++) { const k = i / segs, w = width * (1 - Math.pow(k, 1.7)) * (0.75 + 0.5 * Math.sin(Math.min(1, k * 2.2) * Math.PI / 2)) + 0.002, z = curve * k * k;
    t.copy(a).lerp(b, clamp(k * 1.7)); if (k > 0.55) t.lerp(c, (k - 0.55) * 2.2);
    for (const s of [-1, 1]) { pos.push(s * w, k, z); col.push(t.r, t.g, t.b); nor.push(s * 0.3, 0.9, 0.3); }
    if (i < segs) { const n = i * 2; idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
const meadow = group();
// where grass may grow: not on the road; a trodden patch at the bus stop
const free = (x, z) => Math.abs(x) > ROAD + 0.34 + noise(z * 1.7, x) * 0.22 && Math.hypot((x - 3.05) * 1.3, z + 0.3) > 0.8;
function field(count, geo, {x0, x1, z0, z1}, hMin, hMax, wScale, receive, clumpN = 7) {
  const mesh = new THREE.InstancedMesh(geo, windMaterial(), count); mesh.frustumCulled = false; mesh.receiveShadow = receive; mesh.castShadow = false;
  const M = new THREE.Object3D(), col = new THREE.Color(); let n = 0, tries = 0;
  while (n < count && tries++ < count * 4) {
    const cx = lerp(x0, x1, rnd()), cz = lerp(z0, z1, rnd()); const patch = noise(cx * 0.35 + 9, cz * 0.35);
    const hue = noise(cx * 0.22 + 31, cz * 0.22), tall = lerp(hMin, hMax, clamp(patch * 1.5 - 0.2 + (rnd() - 0.5) * 0.4));
    for (let j = 0; j < clumpN && n < count; j++) {
      const x = cx + (rnd() - 0.5) * 0.26, z = cz + (rnd() - 0.5) * 0.26; if (!free(x, z)) continue;
      const edge = clamp((Math.abs(x) - ROAD - 0.3) / 1.2, 0.35, 1);
      M.position.set(x, -0.01, z); M.rotation.set((rnd() - 0.5) * 0.45, rnd() * TAU, (rnd() - 0.5) * 0.45); M.scale.set(wScale * (0.7 + rnd() * 0.7), tall * (0.7 + rnd() * 0.55) * edge, tall * edge); M.updateMatrix(); mesh.setMatrixAt(n, M.matrix);
      col.setHSL(0.0, 0, 1); col.setRGB(lerp(0.72, 1.35, hue) + (rnd() - 0.5) * 0.15, 0.94 + rnd() * 0.14, lerp(1.1, 0.7, hue)); mesh.setColorAt(n, col); n++;
    }
  }
  mesh.count = n; meadow.add(mesh); return mesh;
}
const nearGeo = bladeGeo(5, 0.5, 0.28), midGeo = bladeGeo(3, 0.5, 0.25), farGeo = bladeGeo(2, 0.5, 0.2);
for (const s of [-1, 1]) {
  field(26000, nearGeo, {x0: s * 2.4, x1: s * 7, z0: -6, z1: 12}, 0.22, 0.72, 0.034, true);
  field(5000, nearGeo, {x0: s * 7, x1: s * 11, z0: -6, z1: 12}, 0.3, 0.75, 0.05, true);
  field(17000, midGeo, {x0: s * 2.4, x1: s * 12, z0: -24, z1: -6}, 0.3, 0.7, 0.065, true);
  field(12000, farGeo, {x0: s * 2.4, x1: s * 30, z0: -70, z1: -24}, 0.4, 0.8, 0.16, false);
}
// tall seed heads and wild flowers that nod with the same wind
function topper(count, geo, color, hMin, hMax, area, size) {
  const stems = new THREE.InstancedMesh(midGeo, windMaterial(), count), heads = new THREE.InstancedMesh(geo, windMaterial({vertexColors: false, color}), count); stems.frustumCulled = heads.frustumCulled = false;
  const M = new THREE.Object3D(); let n = 0;
  while (n < count) { const x = (rnd() < 0.5 ? -1 : 1) * lerp(2.45, area, Math.pow(rnd(), 1.3)), z = lerp(-26, 11, rnd()); if (!free(x, z) || Math.hypot(x - 4.65, z - 7) < 2.1) continue; const h = lerp(hMin, hMax, rnd());
    M.position.set(x, 0, z); M.rotation.set(0, rnd() * TAU, 0); M.scale.set(0.014, h, h * 0.3); M.updateMatrix(); stems.setMatrixAt(n, M.matrix);
    M.scale.set(size, h, size); M.updateMatrix(); heads.setMatrixAt(n, M.matrix); n++; }
  meadow.add(stems, heads);
}
{ const seedHead = new THREE.SphereGeometry(1, 6, 5); seedHead.scale(0.55, 0.05, 0.55); seedHead.translate(0, 0.96, 0.0);
  const bloom = new THREE.SphereGeometry(1, 8, 4); bloom.scale(1, 0.025, 1); bloom.translate(0, 0.99, 0);
  topper(1500, seedHead, '#e8cf86', 0.55, 0.9, 8, 0.026); topper(420, bloom, '#fff6ea', 0.35, 0.65, 7, 0.034); topper(320, bloom, '#ffc22e', 0.3, 0.6, 7, 0.03); topper(220, bloom, '#e8584a', 0.3, 0.55, 7, 0.03); }
// loose seeds and leaves carried by the wind
const flyers = [...Array(130)].map((_, i) => { const m = i % 4 ? mat('#fff4d0', 0.9, 0, {emissive: '#8a8060', side: THREE.DoubleSide}) : mat(i % 8 ? '#c8a02a' : '#7aa02a', 0.8, 0, {side: THREE.DoubleSide}); const o = add(new THREE.CircleGeometry(i % 4 ? 0.016 : 0.045, 6), m, 0, 0, 0, meadow, false); o.userData = {x: rnd() * 30 - 15, y: 0.3 + rnd() * 2.4, z: rnd() * 28 - 20, v: 2.5 + rnd() * 3, p: rnd() * 7}; return o; });

/* ================= far things: hills, trees, fence, poles ================= */
for (const [x, z, rx, ry, col] of [[-48, -110, 55, 13, '#6c9a56'], [42, -125, 60, 17, '#5f8e62'], [-5, -170, 90, 26, '#7aa0a0'], [80, -90, 36, 11, '#74a04c'], [-85, -70, 38, 12, '#5e8c3e']]) { const h = add(new THREE.SphereGeometry(1, 48, 24, 0, TAU, 0, Math.PI / 2), mat(col, 1), x, -0.5, z, world, false); h.scale.set(rx, ry, rx * 0.45); }
const crowns = [];
for (const [x, z, s] of [[-11, -22, 1.5], [-14, -29, 1.15], [12.5, -34, 1.7], [-9, -48, 1.2], [16, -58, 1.4], [8.5, -72, 1], [-19, -66, 1.6]]) {
  const g = group(x, 0, z, world); g.scale.setScalar(s); cyl(0.2, 0.34, 2.3, mat('#6a4428', 0.95), 0, 1.15, 0, g, 10);
  const crown = group(0, 2.0, 0, g); const leaf = [mat('#3f7a26', 0.95, 0, {flatShading: true}), mat('#558f2c', 0.95, 0, {flatShading: true}), mat('#2f6420', 0.95, 0, {flatShading: true})];
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.35 + (i % 5) * 0.19, y = 0.5 + (i % 7) * 0.24; add(new THREE.IcosahedronGeometry(0.55 + (i % 3) * 0.14, 1), leaf[i % 3], Math.cos(a) * r, y, Math.sin(a) * r, crown, false); }
  crowns.push(crown);
}
for (const s of [-1, 1]) for (let z = -2; z > -60; z -= 2.6) { const x = s * 6.2 + (noise(z, s) - 0.5) * 0.3; box(0.13, 1.05, 0.13, mat('#8a6844', 0.95), x, 0.5, z, world, 0.02).rotation.z = (noise(z * 3, 4) - 0.5) * 0.16; for (const y of [0.55, 0.86]) box(0.055, 0.085, 2.6, mat('#9a7850', 0.95), x, y, z - 1.3, world, 0.01, false); }
// the bus stop
const stop = group(3.2, 0, -1.55, world); cyl(0.04, 0.05, 2.35, mat('#4a4e5a', 0.4, 0.7), 0, 1.17, 0, stop, 10);
{ const tx = canvasTex(256, 256, (c) => { c.fillStyle = '#fff6e4'; c.beginPath(); c.arc(128, 128, 126, 0, TAU); c.fill(); c.lineWidth = 22; c.strokeStyle = '#d83a2c'; c.stroke(); c.fillStyle = '#1c2a4a'; c.beginPath(); c.roundRect(64, 66, 128, 92, 18); c.fill(); c.fillStyle = '#fff6e4'; for (let i = 0; i < 3; i++) c.fillRect(76 + i * 36, 80, 30, 32); for (const x of [90, 166]) { c.fillStyle = '#1c2a4a'; c.beginPath(); c.arc(x, 164, 16, 0, TAU); c.fill(); } c.fillStyle = '#1c2a4a'; c.font = 'bold 42px sans-serif'; c.textAlign = 'center'; c.fillText('STOP', 128, 220); });
  const face_ = add(new THREE.CircleGeometry(0.34, 32), mat('#ffffff', 0.5, 0, {map: tx}), 0, 2.5, 0.075, stop); add(new THREE.TorusGeometry(0.345, 0.025, 8, 32), mat('#c8ccd8', 0.3, 0.8), 0, 2.5, 0.075, stop); }

/* ================= the bus (front faces +z, origin on the road below its middle) ================= */
const BUS = {L: 6.2, W: 2.2, r: 0.46};
const bus = group(); const body = group(0, 0, 0, bus);
const paint = mat('#1f8f96', 0.26, 0.25), cream = mat('#f6ead0', 0.3, 0.12), trim = mat('#c8372c', 0.35, 0.2), chrome = mat('#e6e9f2', 0.12, 1), rubber = mat('#17151c', 0.9), black = mat('#221e28', 0.6, 0.2);
const glass = new THREE.MeshStandardMaterial({color: '#bfe4f4', roughness: 0.04, metalness: 0.6, transparent: true, opacity: 0.3, depthWrite: false});
// a side outline in (z, y), pushed out across the width
function slab(pts, width, m, parent, bevel = 0.07) {
  const s = new THREE.Shape(); pts(s); const g = new THREE.ExtrudeGeometry(s, {depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 18});
  g.rotateY(-Math.PI / 2); g.translate((width - bevel * 2) / 2, 0, 0); return add(g, m, 0, 0, 0, parent);
}
const AXLES = [-1.9, 1.48], ARCH = 0.56;
// lower hull with two real wheel arches
slab((s) => { s.moveTo(-3.05, 0.5); s.lineTo(AXLES[0] - ARCH, 0.46); s.absarc(AXLES[0], 0.46, ARCH, Math.PI, 0, true); s.lineTo(AXLES[1] - ARCH, 0.46); s.absarc(AXLES[1], 0.46, ARCH, Math.PI, 0, true); s.lineTo(2.92, 0.46); s.quadraticCurveTo(3.15, 0.5, 3.15, 0.78); s.lineTo(3.1, 1.32); s.quadraticCurveTo(3.08, 1.42, 2.95, 1.42); s.lineTo(-3.02, 1.42); s.quadraticCurveTo(-3.14, 1.4, -3.14, 1.25); s.lineTo(-3.14, 0.68); s.quadraticCurveTo(-3.14, 0.5, -3.05, 0.5); }, BUS.W, paint, body, 0.09);
// roof
slab((s) => { s.moveTo(-3.08, 2.42); s.lineTo(2.98, 2.42); s.quadraticCurveTo(3.0, 2.78, 2.5, 2.84); s.quadraticCurveTo(0, 2.98, -2.6, 2.84); s.quadraticCurveTo(-3.1, 2.76, -3.08, 2.42); }, BUS.W + 0.02, cream, body, 0.16);
box(BUS.W + 0.05, 0.1, 6.1, trim, 0, 2.42, -0.04, body, 0.04);
for (const y of [1.43]) box(BUS.W + 0.045, 0.085, 6.16, cream, 0, y, -0.01, body, 0.035);
for (const s of [-1, 1]) { const len = s > 0 ? 4.9 : 5.4, mid = s > 0 ? -0.3 : -0.05; box(0.02, 0.13, len, cream, s * (BUS.W / 2 + 0.005), 1.12, mid, body, 0.008); box(0.025, 0.035, len, chrome, s * (BUS.W / 2 + 0.012), 1.0, mid, body, 0.01);
  for (let z = -2.9; z <= (s > 0 ? 2.1 : 2.9); z += 0.23) add(new THREE.SphereGeometry(0.012, 6, 4), chrome, s * (BUS.W / 2 + 0.018), 1.36, z, body, false); }
// window pillars and glass
const SIDE_Z = [-3.02, -2.12, -1.22, -0.32, 0.58, 1.48, 2.16];
for (const s of [-1, 1]) { for (const z of SIDE_Z) box(0.09, 1.0, 0.11, cream, s * (BUS.W / 2 - 0.05), 1.94, z, body, 0.025);
  for (let i = 0; i < SIDE_Z.length - 1; i++) { if (s > 0 && i === SIDE_Z.length - 2) continue; const a = SIDE_Z[i], b = SIDE_Z[i + 1]; add(new THREE.BoxGeometry(0.025, 0.96, b - a - 0.1), glass, s * (BUS.W / 2 - 0.055), 1.94, (a + b) / 2, body, false); box(0.04, 0.045, b - a - 0.09, chrome, s * (BUS.W / 2 - 0.035), 2.14, (a + b) / 2, body, 0.015); box(0.04, 0.05, b - a - 0.09, black, s * (BUS.W / 2 - 0.045), 1.49, (a + b) / 2, body, 0.015); } }
// front: split windscreen, pillars, wipers, destination board
for (const x of [-1.02, 0, 1.02]) box(x ? 0.12 : 0.07, 1.02, 0.11, cream, x, 1.93, 3.0, body, 0.03);
const wipers = [-0.5, 0.5].map((x) => { add(new THREE.BoxGeometry(0.94, 0.9, 0.02), glass, x, 1.92, 3.02, body, false); const w = group(x, 1.5, 3.06, body); box(0.028, 0.52, 0.02, black, 0, 0.25, 0, w, 0.008); box(0.06, 0.34, 0.025, rubber, 0.0, 0.38, 0.012, w, 0.008); return w; });
box(BUS.W - 0.1, 0.09, 0.12, black, 0, 1.46, 3.0, body, 0.03);
{ const tx = canvasTex(512, 128, (c) => { c.fillStyle = '#17131f'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#ffd24a'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7  MEADOW', 256, 68); });
  box(1.36, 0.36, 0.1, chrome, 0, 2.6, 2.98, body, 0.04); add(new THREE.PlaneGeometry(1.28, 0.3), mat('#ffffff', 0.5, 0, {map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.5}), 0, 2.6, 3.035, body, false); }
for (const x of [-0.85, -0.45, 0.45, 0.85]) add(new THREE.SphereGeometry(0.035, 10, 8), mat('#ffb030', 0.3, 0, {emissive: '#d87000', emissiveIntensity: 0.8}), x, 2.8, 2.86, body);
// front face: grille, headlights, indicators, bumper, plate, badge
box(0.9, 0.55, 0.06, black, 0, 0.94, 3.14, body, 0.06); for (let i = 0; i < 8; i++) box(0.045, 0.47, 0.05, chrome, -0.35 + i * 0.1, 0.94, 3.175, body, 0.018); add(new THREE.TorusGeometry(0.09, 0.022, 8, 24), chrome, 0, 1.28, 3.16, body); add(new THREE.CircleGeometry(0.075, 24), trim, 0, 1.28, 3.168, body);
const lampMats = [];
for (const x of [-0.76, 0.76]) { const ring = add(new THREE.TorusGeometry(0.17, 0.045, 10, 32), chrome, x, 1.0, 3.17, body); const lm = mat('#fff6d4', 0.08, 0.3, {emissive: '#ffe28a', emissiveIntensity: 0.5}); lampMats.push(lm); const lens = add(new THREE.SphereGeometry(0.155, 20, 12), lm, x, 1.0, 3.13, body); lens.scale.z = 0.45; add(new THREE.TorusGeometry(0.075, 0.006, 6, 24), chrome, x, 1.0, 3.205, body, false);
  const ind = add(new THREE.SphereGeometry(0.062, 12, 8), mat('#ff9a20', 0.15, 0.1, {emissive: '#c85a00', emissiveIntensity: 0.6}), x * 1.2, 0.68, 3.14, body); ind.scale.z = 0.6; }
box(BUS.W + 0.12, 0.17, 0.2, chrome, 0, 0.52, 3.17, body, 0.07); for (const x of [-0.62, 0.62]) box(0.1, 0.28, 0.1, chrome, x, 0.55, 3.27, body, 0.04);
{ const tx = canvasTex(256, 64, (c) => { c.fillStyle = '#ffd53a'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#17101a'; c.lineWidth = 6; c.strokeRect(4, 4, 248, 56); c.fillStyle = '#17101a'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DM 4271', 128, 34); }); add(new THREE.PlaneGeometry(0.56, 0.14), mat('#ffffff', 0.5, 0, {map: tx}), 0, 0.52, 3.275, body, false); }
// back: window, tail lamps, ladder, bumper, exhaust
add(new THREE.BoxGeometry(1.7, 0.7, 0.03), glass, 0, 1.98, -3.08, body, false); for (const x of [-1.0, 1.0]) box(0.24, 1.02, 0.1, cream, x, 1.93, -3.06, body, 0.03); box(1.9, 0.17, 0.1, cream, 0, 1.52, -3.06, body); box(1.9, 0.12, 0.1, cream, 0, 2.38, -3.06, body);
for (const x of [-0.85, 0.85]) { add(new THREE.SphereGeometry(0.085, 12, 8), mat('#e02a20', 0.2, 0, {emissive: '#a00800', emissiveIntensity: 0.7}), x, 0.95, -3.15, body).scale.z = 0.5; add(new THREE.TorusGeometry(0.092, 0.018, 8, 20), chrome, x, 0.95, -3.16, body); }
box(BUS.W + 0.1, 0.15, 0.18, chrome, 0, 0.55, -3.17, body, 0.06);
for (const x of [0.38, 0.72]) cyl(0.022, 0.022, 2.1, chrome, x, 1.85, -3.2, body, 8); for (let y = 0.95; y < 2.9; y += 0.27) box(0.34, 0.028, 0.028, chrome, 0.55, y, -3.2, body, 0.01);
const pipe = cyl(0.055, 0.055, 0.4, black, -0.7, 0.36, -3.05, body, 10); pipe.rotation.x = Math.PI / 2;
// roof rack with tied luggage
for (const x of [-0.86, 0.86]) { box(0.05, 0.05, 4.2, chrome, x, 3.14, -0.5, body, 0.02); for (let z = -2.55; z <= 1.55; z += 0.82) cyl(0.022, 0.022, 0.24, chrome, x, 3.02, z, body, 8); }
for (const z of [-2.55, -0.9, 0.7, 1.55]) box(1.76, 0.04, 0.05, chrome, 0, 3.14, z, body, 0.015);
const luggage = [[-0.42, -1.95, 0.7, 0.36, 0.55, '#a8582c'], [0.42, -1.85, 0.62, 0.28, 0.75, '#3a5a8a'], [0.4, -1.9, 0.5, 0.22, 0.55, '#d8a23c'], [-0.3, -0.9, 0.85, 0.3, 0.6, '#7a2a3a'], [0.45, -0.1, 0.55, 0.42, 0.5, '#4a7a4a']].map(([x, z, w, h, d, c], i) => { const g = group(x, 3.17 + h / 2 + (i === 2 ? 0.28 : 0), z, body); box(w, h, d, mat(c, 0.7), 0, 0, 0, g, 0.07); for (const dx of [-w * 0.28, w * 0.28]) box(0.05, h + 0.02, d + 0.02, mat('#3a2418', 0.8), dx, 0, 0, g, 0.01, false); box(0.16, 0.05, 0.05, black, 0, h / 2 + 0.04, 0, g, 0.02); return g; });
// mirrors
for (const s of [-1, 1]) { const arm = cyl(0.018, 0.018, 0.42, chrome, s * 1.27, 2.02, 3.02, body, 8); arm.rotation.z = s * 1.15; box(0.1, 0.38, 0.22, paint, s * 1.46, 2.0, 3.02, body, 0.05); box(0.012, 0.31, 0.17, mat('#dff2ff', 0.03, 1), s * 1.46, 2.0, 2.9, body, 0.005); }
// door on the +x side, in two leaves that fold open, with a step
const DOOR = {z: 2.52, x: BUS.W / 2};
box(0.05, 0.9, 0.72, mat('#3a2630', 0.8), DOOR.x - 0.022, 0.97, DOOR.z, body, 0.02, false); for (const [y, x] of [[0.55, 0], [0.82, -0.004], [1.1, -0.006]]) box(0.034, 0.045, 0.66, chrome, DOOR.x + x, y, DOOR.z, body, 0.015);
cyl(0.018, 0.018, 1.0, mat('#ffc22e', 0.3, 0.6), DOOR.x - 0.16, 1.9, DOOR.z - 0.3, body, 8);
const leaves = [-1, 1].map((d) => { const hinge = group(DOOR.x + 0.012, 0, DOOR.z + d * 0.36, body), leaf = group(0, 0, -d * 0.18, hinge); box(0.05, 0.84, 0.34, paint, 0, 0.98, 0, leaf, 0.02); box(0.05, 0.08, 0.34, cream, 0, 1.43, 0, leaf, 0.02); add(new THREE.BoxGeometry(0.025, 0.82, 0.28), glass, 0, 1.9, 0, leaf, false); for (const z of [-0.15, 0.15]) box(0.05, 0.9, 0.045, cream, 0, 1.9, z, leaf, 0.015); box(0.05, 0.05, 0.34, cream, 0, 2.34, 0, leaf, 0.015); cyl(0.014, 0.014, 0.36, chrome, 0.045, 1.35, -d * 0.1, leaf, 8); return {hinge, d}; });
// inside: floor, seats, driver's wheel
box(BUS.W - 0.2, 0.06, 5.9, mat('#6a4a3a', 0.9), 0, 1.36, 0, body, 0.01, false);
for (let z = -2.55; z < 1.2; z += 0.86) for (const x of [-0.6, 0.6]) { box(0.72, 0.66, 0.14, mat('#b83a32', 0.8), x, 1.7, z, body, 0.07, false); box(0.72, 0.05, 0.05, chrome, x, 2.06, z, body, 0.02, false); }
const steer = add(new THREE.TorusGeometry(0.19, 0.025, 8, 24), black, -0.52, 1.72, 2.72, body, false); steer.rotation.x = -1.0;
// wheels: tyre, tread, rim, hub with nuts and slots so the turning can be seen
function wheel() {
  const g = new THREE.Group(), spin = group(0, 0, 0, g), R = BUS.r;
  const tyre = add(new THREE.LatheGeometry([[0.27, -0.16], [0.4, -0.17], [0.45, -0.13], [R, -0.08], [R, 0.08], [0.45, 0.13], [0.4, 0.17], [0.27, 0.16]].map(([a, b]) => new THREE.Vector2(a, b)), 40), rubber, 0, 0, 0, spin); tyre.rotation.z = Math.PI / 2;
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, t = box(0.17, 0.024, 0.04, rubber, 0, Math.cos(a) * (R + 0.006), Math.sin(a) * (R + 0.006), spin, 0.008, false); t.rotation.x = a; }
  for (const s of [-1, 1]) { const rim = cyl(0.28, 0.28, 0.05, cream, s * 0.135, 0, 0, spin, 32); rim.rotation.z = Math.PI / 2; const ring = add(new THREE.TorusGeometry(0.27, 0.022, 8, 40), chrome, s * 0.165, 0, 0, spin, false); ring.rotation.y = Math.PI / 2;
    const cap = add(new THREE.SphereGeometry(0.11, 20, 10), chrome, s * 0.16, 0, 0, spin, false); cap.scale.x = 0.55;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(new THREE.SphereGeometry(0.025, 8, 6), chrome, s * 0.17, Math.cos(a) * 0.165, Math.sin(a) * 0.165, spin, false); const slot = add(new THREE.CircleGeometry(0.036, 10), rubber, s * 0.162, Math.cos(a + 0.52) * 0.205, Math.sin(a + 0.52) * 0.205, spin, false); slot.rotation.y = s * Math.PI / 2; } }
  return {g, spin};
}
const wheels = [];
for (const z of AXLES) for (const s of [-1, 1]) { const w = wheel(); w.g.position.set(s * (BUS.W / 2 - 0.12), BUS.r, z); bus.add(w.g); wheels.push(w);
  box(0.4, 0.62, 1.12, black, s * (BUS.W / 2 - 0.46), 0.7, z, body, 0.1, false);                                  // dark wheel well
  const lip = add(new THREE.TorusGeometry(ARCH + 0.015, 0.035, 8, 32, Math.PI), trim, s * (BUS.W / 2 + 0.012), 0.46, z, body); lip.rotation.y = Math.PI / 2;
  box(0.34, 0.4, 0.035, rubber, s * (BUS.W / 2 - 0.2), 0.36, z - 0.6, body, 0.01); }
box(BUS.W - 0.7, 0.22, 5.4, black, 0, 0.55, 0, body, 0.05);

/* ---------- drawn people: cards that turn to the camera ---------- */
const CW = 2.4, CH = 2.4, FOOT = 0.12;
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,20,10,.75)'); g.addColorStop(1, 'rgba(10,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
function actor(parent = scene, ppu = 440) {
  const cv = document.createElement('canvas'); cv.width = CW * ppu; cv.height = CH * ppu; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, alphaTest: 0.5, toneMapped: false, fog: false, side: THREE.DoubleSide});
  const root = group(0, 0, 0, parent); const card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), m); card.position.y = CH / 2 - FOOT; card.castShadow = true;
  card.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide}); root.add(card);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; root.add(blob);
  return {root, blob, card, draw(fn) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(cv.width / 2, cv.height - FOOT * ppu); g.scale(ppu, -ppu); g.lineJoin = g.lineCap = 'round'; fn(g); tx.needsUpdate = true; }};
}
CAST.traveller = {hat: 'cap', capC: '#d8432c', brimC: '#8a2418', hair: '#4a2a18', top: 'overalls', c1: '#ffc83a', c2: '#2f5aa8'};
CAST.driver = {hat: 'cap', capC: '#243a6a', brimC: '#17101a', hair: '#2e1d18', top: 'waistcoat', c1: '#e8e4da', c2: '#243a6a', stache: '#2e1d18'};
const traveller = actor(world); traveller.root.position.set(3.05, 0, 0.35);
const driver = actor(body, 300); driver.root.position.set(-0.52, 1.0, 2.62); driver.blob.visible = false; driver.card.castShadow = false;
const riders = [['woman', 0.72, 0.62], ['man', 0.72, -1.1], ['girl', -0.72, -0.25], ['woman', -0.72, -1.95]].map(([who, x, z], i) => { const a = actor(body, 240); a.root.position.set(x, 1.12, z); a.blob.visible = false; a.card.castShadow = false; if (who === 'girl') a.root.scale.setScalar(0.85); return {a, who, i}; });
function suitcase(c, x, y) { c.save(); c.translate(x, y); c.fillStyle = '#a8582c'; c.strokeStyle = '#17101a'; c.lineWidth = 0.026; c.beginPath(); c.roundRect(-0.19, -0.22, 0.38, 0.26, 0.04); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0.045, 0.06, 0, Math.PI); c.stroke(); c.strokeStyle = '#5a2c14'; for (const dx of [-0.09, 0.09]) { c.beginPath(); c.moveTo(dx, -0.21); c.lineTo(dx, 0.03); c.stroke(); } c.restore(); }

/* ---------- exhaust and dust puffs ---------- */
const puffTex = canvasTex(128, 128, (x) => { for (let i = 0; i < 22; i++) { const px = 64 + (rnd() - 0.5) * 56, py = 64 + (rnd() - 0.5) * 56, r = 14 + rnd() * 24, g = x.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } });
const puff = (color) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: puffTex, color, transparent: true, depthWrite: false})); scene.add(o); return o; };
const smoke = [...Array(26)].map(() => puff('#9a94a0')), dust = [...Array(60)].map(() => puff('#d8c094'));

/* ================= the 11 seconds ================= */
const ARRIVE = 7.4, STOPZ = -2.9;
// the bus comes from far away at a steady speed, then brakes to the stop
const busZ = (t) => { const v = 11, brake = 2.6, tb = ARRIVE - brake, z0 = STOPZ - v * brake / 2; if (t >= ARRIVE) return STOPZ; if (t >= tb) { const u = t - tb; return z0 + v * u - v * u * u / (2 * brake); } return z0 - v * (tb - t); };
const speed = (t) => (busZ(t + 0.02) - busZ(t - 0.02)) / 0.04;
const K = [[0, [4.7, 0.62, 7.4], [1.6, 0.55, -2], 52], [2.6, [4.55, 1.0, 6.9], [0.8, 0.95, -6], 50], [4.8, [5.0, 2.05, 8.2], [0.3, 1.25, -9], 46], [6.6, [6.2, 2.2, 8.0], [0.7, 1.35, -3.6], 47], [8.4, [7.8, 2.15, 6.3], [1.0, 1.35, -2.3], 48], [11, [7.3, 1.9, 5.4], [1.35, 1.2, -1.4], 47]];
const V = (a) => new THREE.Vector3(...a);
function camAt(t) {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]));
  const spline = (n) => { const P = (j) => V(K[clamp(j, 0, K.length - 1)][n]); const m0 = P(i + 1).sub(P(i - 1)).multiplyScalar((b[0] - a[0]) / (K[Math.min(i + 1, K.length - 1)][0] - K[Math.max(i - 1, 0)][0])), m1 = P(i + 2).sub(P(i)).multiplyScalar((b[0] - a[0]) / (K[Math.min(i + 2, K.length - 1)][0] - K[i][0]));
    const u2 = u * u, u3 = u2 * u; return P(i).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m0, u3 - 2 * u2 + u).addScaledVector(P(i + 1), -2 * u3 + 3 * u2).addScaledVector(m1, u3 - u2); };
  return {p: spline(1), l: spline(2), f: lerp(a[3], b[3], ease(u))};
}
function act(t) {
  WIND.uTime.value = t;
  const z = busZ(t), v = speed(t);
  bus.position.set(0.12, 0, z); WIND.uBus.value.set(0.12, 0, z - 1.5); WIND.uRush.value = clamp(v / 9);
  const rough = clamp(v / 8), after = t - ARRIVE;
  const rock = after > 0 ? Math.sin(after * 11) * Math.exp(-after * 3.2) * 0.03 : 0;
  body.position.y = Math.sin(t * 23) * 0.012 * rough + Math.sin(t * 14.3) * 0.008 * rough + Math.sin(t * 38) * 0.003;
  body.rotation.x = clamp((speed(t - 0.1) - speed(t + 0.1)) / 0.2 / 4.3) * 0.022 - rock; body.rotation.z = Math.sin(t * 7.1) * 0.006 * rough;
  const turned = (z - busZ(0)) / BUS.r; for (const w of wheels) w.spin.rotation.x = turned;
  luggage.forEach((g, i) => { g.rotation.z = Math.sin(t * 17 + i * 2) * 0.025 * rough; });
  wipers.forEach((w) => { w.rotation.z = -0.75; });
  steer.rotation.y = Math.sin(t * 5) * 0.12 * rough;
  const open = span(t, ARRIVE + 0.45, ARRIVE + 1.25);
  for (const {hinge, d} of leaves) hinge.rotation.y = -d * open * 1.95;
  lampMats.forEach((m) => { m.emissiveIntensity = t > 4.55 && t < 4.7 || t > 4.9 && t < 5.05 ? 3 : 0.5; });
  for (const c of crowns) { c.rotation.z = 0.05 + Math.sin(t * 1.7 + c.parent.position.x) * 0.035 + Math.sin(t * 5.2 + c.parent.position.z) * 0.012; c.rotation.x = Math.sin(t * 2.3 + c.parent.position.x) * 0.02; }
  flyers.forEach((o) => { const {x, y, z: fz, v: fv, p} = o.userData; o.position.set(((x - t * fv + 15) % 30 + 30) % 30 - 15, y + Math.sin(t * 3 + p) * 0.35, fz + t * fv * 0.3 % 3 + Math.sin(t * 2 + p * 2) * 0.25); o.rotation.set(t * 5 + p, t * 3 + p, p); });
  smoke.forEach((s, i) => { const born = i * 0.42 - 0.3 + (i % 3) * 0.05, age = t - born; s.visible = age > 0 && age < 1.5; if (!s.visible) return; s.position.set(0.12 - 0.7 - age * 0.9, 0.36 + age * 0.45, busZ(born) - 3.3 - age * 0.5); s.scale.setScalar(0.22 + age * 0.85); s.material.opacity = 0.55 * (1 - age / 1.5); s.material.rotation = i + age; });
  dust.forEach((s, i) => { const born = (i >> 1) * 0.25, age = t - born, side = i % 2 ? 1 : -1, sp = speed(born); s.visible = age > 0 && age < 1.2 && sp > 2; if (!s.visible) return; s.position.set(0.12 + side * (1.15 + age * 1.0), 0.18 + age * 0.4, busZ(born) - 1.9 - age * 0.6); s.scale.setScalar(0.35 + age * 1.5); s.material.opacity = 0.42 * (sp / 11) * (1 - age / 1.2); s.material.rotation = i * 2 + age; });

  // the traveller: leans on the wind, spots the bus, waves, then steps back from the gust
  const gust = Math.sin(t * 2.4) * 0.5 + Math.sin(t * 5.7) * 0.25;
  const seen = t > 4.3, waving = t > 4.7 && t < 6.5, hit = t > 6.1 && t < 7.6, glad = t > ARRIVE + 0.6;
  let pose;
  if (!seen) pose = rest({lean: 0.1 + gust * 0.05, tilt: 0.08, hA: [0.28, 1.34], eA: -1, hB: [-0.24, 0.5], face: FACE.flat});
  else if (waving) pose = rest({lean: 0.04, yaw: -0.5, hA: [0.34, 0.46], hB: [-0.42 + Math.sin(t * 14) * 0.1, 1.28], eB: 1, face: face('laugh')});
  else if (hit) pose = rest({lean: 0.2, tilt: 0.14, yaw: -0.4, hA: [0.2, 1.36], hB: [-0.2, 1.32], eA: -1, eB: 1, face: face('shock')});
  else pose = rest({yaw: glad ? -0.55 : -0.4, tilt: glad ? -0.05 : 0, lean: gust * 0.03, hA: [0.27, 0.5], hB: [-0.34, 0.56], face: glad ? FACE.proud : FACE.neutral});
  const go = span(t, ARRIVE + 1.55, DURATION - 0.25), walk = go > 0 && go < 1;
  traveller.root.position.set(lerp(3.05, 1.34, go), span(t, DURATION - 0.8, DURATION - 0.25) * 0.4, lerp(0.35, -0.38, go));
  traveller.blob.position.y = 0.02 - traveller.root.position.y;
  if (walk) { const q = go * 11, s_ = Math.sin(q), co = Math.cos(q);
    pose = rest({yaw: 0.75, lean: 0.1, hip: [0, 0.45 + Math.abs(co) * 0.035], fA: [s_ * 0.2, 0.02 + Math.max(0, co) * 0.12], fB: [-s_ * 0.2, 0.02 + Math.max(0, -co) * 0.12], kA: 1, kB: 1, hA: [0.12, 0.5], hB: [-0.1 + s_ * 0.2, 0.5], face: FACE.proud}); }
  traveller.flip = t > ARRIVE + 1.5;
  traveller.draw((c) => { if (traveller.flip) c.scale(-1, 1); drawStick(c, CAST.traveller, pose); if (walk || go >= 1) suitcase(c, pose.hA[0] + 0.02, pose.hA[1] - 0.12); else suitcase(c, 0.52, 0.22); });
  riders.forEach(({a, who, i}) => { const waves = who === 'girl' || i === 1; a.draw((c) => drawStick(c, CAST[who], rest({tilt: Math.sin(t * 2.2 + i) * 0.07, hA: waves && t > ARRIVE ? [0.4 + Math.sin(t * 12) * 0.08, 1.1] : [0.2, 0.55], face: t > ARRIVE ? FACE.proud : i % 2 ? FACE.calm : FACE.neutral}))); a.root.rotation.y = a.root.position.x > 0 ? Math.PI / 2 * 0.8 : -Math.PI / 2 * 0.8; });
  driver.draw((c) => drawStick(c, CAST.driver, rest({hA: [0.2, 0.62], hB: [-0.2, 0.62], eA: -1, eB: 1, tilt: Math.sin(t * 3) * 0.03, face: t > ARRIVE + 0.9 ? FACE.proud : FACE.calm})));
}

const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const o2 = out.getContext('2d');
const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
vig.addColorStop(0, 'rgba(10,20,30,0)'); vig.addColorStop(1, 'rgba(10,20,30,.28)');
window.frame = (t) => {
  act(t);
  const c = camAt(t);
  camera.position.copy(c.p); camera.position.x += Math.sin(t * 9.7) * 0.006; camera.position.y += Math.sin(t * 12.1) * 0.005; camera.lookAt(c.l); camera.fov = c.f;
  // sheets: window.VIEW = [pos..., look..., fov], window.ONLY = 'bus' | 'grass'
  if (window.VIEW) { const q = window.VIEW; camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); camera.fov = q[6] ?? 45; }
  camera.updateProjectionMatrix();
  world.visible = !window.ONLY; meadow.visible = window.ONLY !== 'bus'; bus.visible = window.ONLY !== 'grass';
  if (window.ONLY) for (const s of [...smoke, ...dust]) s.visible = false;
  for (const a of [traveller]) a.root.rotation.y = Math.atan2(camera.position.x - a.root.position.x, camera.position.z - a.root.position.z) * 0.9;
  driver.root.rotation.y = clamp(Math.atan2(camera.position.x - bus.position.x + 0.52, camera.position.z - bus.position.z - 2.5), -0.7, 0.7);
  const focus = window.VIEW ? V([window.VIEW[3], 0, window.VIEW[5]]) : V([1.2, 0, Math.min(2, busZ(t) * 0.4)]);
  sun.target.position.copy(focus); sun.position.copy(focus).add(V([9, 13, 8]));
  renderer.render(scene, camera);
  o2.drawImage(renderer.domElement, 0, 0); o2.fillStyle = vig; o2.fillRect(0, 0, out.width, out.height);
  return out.toDataURL('image/jpeg', 0.93);
};
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
