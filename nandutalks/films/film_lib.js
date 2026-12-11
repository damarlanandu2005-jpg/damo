// Shared by the Mani and Pushpa test films: stage, camera path, actors, walking, mangoes, dust, vignette.
import * as THREE from 'three';
import {maniActor} from './world.js';
import {act, mix, rest, ease, lerp, clamp} from '../../assets3d/nandu/index.js';
import {coplanar, separate} from '../../station3d/coplanar.js';
import {fontReady} from '../../assets3d/fonts.js';
export {THREE, act, mix, rest, ease, lerp, clamp};

export const FPS = 24, W = 1080, H = 1920;
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const V = (a) => new THREE.Vector3(...a);
export const hash = (i, k = 0) => { const s = Math.sin(i * 91.3 + k * 17.7) * 43758.5; return s - Math.floor(s); };
export const canvasTex = (w, h, f, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
export const mat = (color, extra) => new THREE.MeshStandardMaterial({color, roughness: 0.85, ...extra});

// a painted sky dome with soft clouds that drift
function skyDome(stops, cloud, cloudLit) {
  const tx = canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h * 0.5); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) { const x = hash(i, 1) * w, y = h * (0.2 + hash(i, 2) * 0.25), s = 0.5 + hash(i, 3);
      for (let k = 0; k < 9; k++) { const px = x + (k - 4) * 14 * s, py = y - Math.sin(k / 8 * Math.PI) * 9 * s, r = (9 + hash(i, k + 4) * 10) * s;
        const gr = c.createRadialGradient(px, py - r * 0.3, 1, px, py, r); gr.addColorStop(0, cloudLit); gr.addColorStop(0.7, cloud); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(px, py, r * 1.5, r * 0.8, 0, 0, 7); c.fill(); } }
  });
  tx.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshBasicMaterial({map: tx, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false}));
  m.userData.air = true; m.renderOrder = -10; return m;
}

export function stage({dur, sky, cloud = 'rgba(255,255,255,.75)', cloudLit = '#ffffff', fog = ['#d6ecfa', 20, 70], hemi = ['#cfe0ff', '#b8905a', 1.3], sunColor = '#ffe8bc', sunPower = 2.8, sunDir = [4, 8, 6], exposure = 1.08, shadow = 7, tint = '#fff8ee'}) {
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
  renderer.setSize(W * SCALE, H * SCALE); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = exposure; document.body.append(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(...fog); scene.background = new THREE.Color(fog[0]);
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200);
  const dome = skyDome(sky, cloud, cloudLit); scene.add(dome);
  const hemiL = new THREE.HemisphereLight(...hemi); scene.add(hemiL);
  const sun = new THREE.DirectionalLight(sunColor, sunPower); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025;
  Object.assign(sun.shadow.camera, {left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 40}); scene.add(sun, sun.target);
  const live = [];
  const put = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(s); scene.add(o); o.traverse((c) => { if (c.userData.update) live.push(c); }); return o; };
  const add = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const cast = {};
  const actor = (id, outfit, who = id) => { if (!cast[id]) { cast[id] = maniActor(who, outfit, {res: 1100, tint}); scene.add(cast[id].group); } return cast[id]; };

  // camera: [time, position, look-at, fov], a smooth curve through the keys (it never stands still)
  let keys = [];
  const camAt = (t) => {
    let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], u = clamp((t - a[0]) / (b[0] - a[0])), n = keys.length - 1;
    const spline = (k) => { const P = (j) => V(keys[clamp(j, 0, n)][k]), T = (j) => keys[clamp(j, 0, n)][0], d = b[0] - a[0];
      const m0 = P(i + 1).sub(P(i - 1)).multiplyScalar(d / (T(i + 1) - T(i - 1))), m1 = P(i + 2).sub(P(i)).multiplyScalar(d / (T(i + 2) - T(i)));
      const u2 = u * u, u3 = u2 * u; return P(i).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m0, u3 - 2 * u2 + u).addScaledVector(P(i + 1), -2 * u3 + 3 * u2).addScaledVector(m1, u3 - u2); };
    return {p: spline(1), l: spline(2), f: lerp(a[3], b[3], ease(u))};
  };

  const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const o2 = out.getContext('2d');
  const vig = o2.createRadialGradient(out.width / 2, out.height * 0.5, out.width * 0.45, out.width / 2, out.height * 0.5, out.height * 0.66);
  vig.addColorStop(0, 'rgba(20,10,30,0)'); vig.addColorStop(1, 'rgba(20,10,30,.30)');

  const api = {scene, camera, renderer, sun, hemi: hemiL, dome, put, add, actor, live,
    // act(t) poses everything; overlay(ctx, t, scale) draws on top of the picture
    run(cameraKeys, build, actFn, {overlay, shake, events = []} = {}) {
      keys = cameraKeys;
      Promise.all([fontReady]).then(() => {
        build();
        const frame = (t) => {
          const c = camAt(t); camera.position.copy(c.p); camera.fov = c.f;
          camera.position.x += Math.sin(t * 2.3) * 0.012; camera.position.y += Math.sin(t * 1.7 + 1) * 0.009;
          const sh = shake?.(t) ?? 0; camera.position.x += Math.sin(t * 61) * sh; camera.position.y += Math.sin(t * 47 + 2) * sh;
          camera.lookAt(c.l); camera.updateProjectionMatrix();
          live.forEach((o) => o.userData.update(t));
          dome.rotation.y = t * 0.006; dome.position.copy(camera.position); dome.position.y = 0;
          sun.target.position.set(c.l.x, 0, 0); sun.position.set(c.l.x + sunDir[0], sunDir[1], sunDir[2]);
          actFn(t, camera);
          renderer.render(scene, camera);
          o2.drawImage(renderer.domElement, 0, 0); overlay?.(o2, t, SCALE); o2.fillStyle = vig; o2.fillRect(0, 0, out.width, out.height);
          return out.toDataURL('image/jpeg', 0.93);
        };
        frame(0); separate(scene);
        // anything still nearly touching: lift the smaller piece a few millimetres out of the other's way
        for (let pass = 0; pass < 4; pass++) { const moved = new Set(); for (const {p, q} of coplanar(scene)) { const sm = p.area <= q.area ? p : q, o = sm.o; if (o.isInstancedMesh || moved.has(o)) continue; moved.add(o);
          const w = o.getWorldPosition(new THREE.Vector3()); w.setComponent(sm.ax, w.getComponent(sm.ax) + sm.sg * 0.006); o.position.copy(o.parent.worldToLocal(w)); o.updateMatrixWorld(true); } }
        window.frame = frame; window.FPS = FPS; window.TOTAL = Math.round(dur * FPS); window.EVENTS = events; window.DUR = dur;
        window.scan = () => coplanar(scene).map((q) => ({axis: q.axis, gap: q.gap, area: q.area, pos: q.pos, a: q.a, b: q.b}));
        window.done = true;
      });
    },
  };
  return api;
}

/* ---------- moving about ---------- */
// walking or running where the feet match the distance covered, so they do not slide
export function stepPose(name, dist, yaw, extra = {}) {
  const S = name === 'run' ? 1.25 : 1.6, perSec = name === 'run' ? 0.98 : 0.345;   // world units per second of the action at stride 1
  const p = act(name, Math.abs(dist) / (perSec * S), {yaw, ...extra});
  const w = (q, home) => [home + (q[0] - home) * S, q[1]];
  return {...p, fL: w(p.fL, -122), fR: w(p.fR, 122)};
}
// a list of [start time, pose function]: each blends softly into the next
export function chain(t, list, blend = 0.22) {
  let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++;
  const cur = list[i][1](t - list[i][0], t);
  if (i && t < list[i][0] + blend) { const prev = list[i - 1][1](t - list[i - 1][0], t); return mix(prev, cur, (t - list[i][0]) / blend); }
  return cur;
}
// piecewise path: [[t, x], ...] with soft starts and stops
export const path = (t, pts) => { let i = 0; while (i < pts.length - 2 && t >= pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], u = clamp((t - a[0]) / (b[0] - a[0])); return lerp(a[1], b[1], a[2] === 'lin' ? u : u * u * (3 - 2 * u)); };

/* ---------- thrown things: worked out once, then read by time (so any frame can be drawn alone) ---------- */
export function simulate({t0, dur, pos, vel, r, g = 6, bounce = 0.45, grip = 0.72, roll = 0.5, zMin = -9, zMax = 9, dt = 1 / 240}) {
  const out = [], hits = []; const p = [...pos], v = [...vel]; let rx = 0, rz = 0;
  for (let k = 0; k <= Math.ceil(dur / dt); k++) {
    out.push([p[0], p[1], p[2], rx, rz]);
    v[1] -= g * dt; for (let i = 0; i < 3; i++) p[i] += v[i] * dt;
    if (p[1] < r) { p[1] = r; if (v[1] < -0.35) { hits.push([t0 + k * dt, -v[1]]); v[1] = -v[1] * bounce; v[0] *= grip; v[2] *= grip; } else v[1] = 0; }
    if (p[1] <= r + 1e-4) { const s = Math.hypot(v[0], v[2]), n = Math.max(0, s - roll * dt); if (s > 1e-6) { v[0] *= n / s; v[2] *= n / s; } }
    if (p[2] < zMin) { p[2] = zMin; v[2] = Math.abs(v[2]) * 0.4; } if (p[2] > zMax) { p[2] = zMax; v[2] = -Math.abs(v[2]) * 0.4; }
    rz -= v[0] * dt / r; rx += v[2] * dt / r;
  }
  const at = (t) => out[clamp(Math.round((t - t0) / dt), 0, out.length - 1)];
  return {at, hits, end: out[out.length - 1]};
}

/* ---------- things ---------- */
export function mango(r = 0.07, seed = 1) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(r, 18, 14), p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r;
    p.setXYZ(i, x * r * 1.12 + r * 0.14 * y * y, y * r * 0.9 + r * 0.1 * x, z * r * 0.84);
    const red = clamp((x * 0.6 + y * 0.7 + Math.sin(seed * 7) * 0.4) * 0.9); c.set('#ffc21c').lerp(new THREE.Color('#e8542a'), red); if (y < -0.5) c.lerp(new THREE.Color('#8ab02c'), clamp((-y - 0.5) * 1.4)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.42})); body.castShadow = true; g.add(body);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.07, r * 0.09, r * 0.35, 6), mat('#5a3c18')); stem.position.set(-r * 0.25, r * 0.95, 0); g.add(stem);
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(r * 0.4, 10, 6), mat('#3f8a2a', {roughness: 0.6})); leaf.scale.set(1.3, 0.16, 0.6); leaf.position.set(r * 0.12, r * 1.05, 0); leaf.rotation.z = 0.35; g.add(leaf);
  g.traverse((o) => { o.userData.air = true; });
  return g;
}
const puffT = canvasTex(128, 128, (x) => { for (let i = 0; i < 22; i++) { const px = 64 + (hash(i, 1) - 0.5) * 56, py = 64 + (hash(i, 2) - 0.5) * 56, r = 14 + hash(i, 3) * 24, g = x.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } });
// a little cloud of dust (or smoke) that bursts at time t0 and fades
export function puffs(scene, t0, pos, {n = 8, color = '#d8b88a', size = 0.2, life = 0.9, spread = 0.45, op = 0.7} = {}) {
  const list = [...Array(n)].map((_, i) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({map: puffT, color, transparent: true, depthWrite: false})); o.userData.air = true; scene.add(o); return o; });
  return (t) => list.forEach((o, i) => { const a = t - t0, u = a / life; o.visible = a >= 0 && u < 1; if (!o.visible) return; const ang = i / n * 6.283 + hash(i, 9), d = spread * (1 - (1 - u) * (1 - u)) * (0.5 + hash(i, 5) * 0.7);
    o.position.set(pos[0] + Math.cos(ang) * d, pos[1] + u * 0.18 * (0.5 + hash(i, 6)), pos[2] + Math.sin(ang) * d * 0.5); o.scale.setScalar(size * (0.5 + u * 1.2)); o.material.opacity = op * (1 - u); });
}
