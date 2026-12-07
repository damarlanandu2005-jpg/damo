// The crowd: thousands of tiny stickmen cheering. One atlas (costume x pose) drawn once with the stickman code,
// then one instanced quad per fan; the pose is picked on the GPU from time, so every fan moves on its own beat.
import {THREE, canvasTex, rr} from './common.js';
import {drawStick, rest, FACE, face, line, shape, INK, TAU} from './stick.js';

export const FANS = [
  {hair: '#2a1c14', hat: 'cap', capC: '#d8262c', brimC: '#7a1418', top: 'tee', c1: '#d8262c', c2: '#fff', flag: ['#d8262c', '#f2c23c']},
  {hair: '#1a1418', top: 'tee', c1: '#2f62c8', c2: '#fff', flag: ['#2f62c8', '#ffffff']},
  {hair: '#5a3a22', hat: 'beanie', top: 'tee', c1: '#f28a2a', c2: '#fff', flag: ['#f2f2f2', '#f28a2a']},
  {hair: '#3a2a1c', top: 'stripes', c1: '#f0b429', c2: '#1f9a9a', flag: ['#f0b429', '#1f9a9a']},
  {hair: '#a8a8b0', hat: 'brim', hatC: '#e8d8a0', band: '#c4473c', top: 'tee', c1: '#1f9a5a', c2: '#fff', flag: ['#1f9a5a', '#d8f06a']},
  {hair: '#241a1c', specs: true, top: 'tee', c1: '#f2f2f2', c2: '#fff', flag: ['#7a3ab8', '#f2d4ff']},
  {hair: '#6a4020', top: 'stripes', c1: '#7a3ab8', c2: '#f0f0e8', flag: ['#e0508c', '#ffffff']},
  {hair: '#1a1418', hat: 'cap', capC: '#f2c23c', brimC: '#1c1c24', top: 'tee', c1: '#1c1c24', c2: '#fff', flag: ['#1c1c24', '#d8a22a']},
];
const flag = (g, h, cols, t) => { g.save(); g.translate(h[0], h[1]); line(g, INK, 0.04, () => { g.moveTo(0, -0.2); g.lineTo(0.05, 0.62); }); const w = Math.sin(t) * 0.05; shape(g, cols[0], () => { g.moveTo(0.05, 0.62); g.quadraticCurveTo(0.25, 0.7 + w, 0.45, 0.62); g.lineTo(0.43, 0.36); g.quadraticCurveTo(0.25, 0.44 - w, 0.03, 0.36); }, 0.02); shape(g, cols[1], () => { g.moveTo(0.04, 0.52); g.quadraticCurveTo(0.25, 0.6 + w, 0.44, 0.52); g.lineTo(0.435, 0.44); g.quadraticCurveTo(0.25, 0.52 - w, 0.035, 0.44); }, 0); g.restore(); };
export const POSES = [
  (c) => rest({hip: [0, 0.46], hA: [0.27, 0.44], hB: [-0.27, 0.44], face: FACE.neutral}),
  (c) => rest({hip: [0, 0.47], hA: [0.44, 1.1], hB: [-0.44, 1.08], eA: -1, eB: 1, face: FACE.laugh}),
  (c) => rest({hip: [0, 0.43], lean: 0.04, hA: [0.52, 0.98], hB: [-0.4, 1.18], eA: -1, eB: 1, face: FACE.shout}),
  (c) => rest({hip: [0, 0.46], hA: [0.07, 0.72], hB: [-0.07, 0.7], face: FACE.proud}),
  (c) => rest({hip: [0, 0.45], hA: [0.46, 1.0], hB: [-0.27, 0.46], eA: -1, face: FACE.laugh, over: (g, h) => flag(g, h.A, c.sp.flag, 3)}),
  (c) => rest({hip: [0, 0.42], lean: -0.05, hA: [0.2, 0.84], hB: [-0.2, 0.84], eA: 1, eB: -1, face: FACE.shock}),
  (c) => rest({hip: [0, 0.6], fA: [0.14, 0.2], fB: [-0.14, 0.22], hA: [0.46, 1.14], hB: [-0.46, 1.12], eA: -1, eB: 1, face: FACE.laugh}),
];
const CW = 140, CH = 200, PPU = 100;
export const atlas = () => canvasTex(CW * FANS.length, CH * POSES.length, (c, w, h) => {
  FANS.forEach((sp, i) => POSES.forEach((pose, j) => { c.save(); c.translate(i * CW + CW / 2, j * CH + CH - 14); c.scale(PPU, -PPU); c.lineJoin = c.lineCap = 'round'; drawStick(c, sp, pose({sp})); c.restore(); }));
});
export const uCrowd = {time: {value: 0}};
const vs = `
attribute vec3 iPos; attribute vec4 iRnd; attribute float iSc;
uniform float uTime, uMode; uniform vec2 uGrid; uniform float uAspect;
varying vec2 vUv; varying float vTone;
void main(){
  float col = floor(iRnd.x * uGrid.x);
  float beat = floor(uTime * (3.2 + iRnd.w * 1.6) + iRnd.y * 8.0);
  float odd = mod(beat, 2.0);
  float row = 0.0;
  if (uMode < 0.5) { row = odd < 0.5 ? 1.0 : 2.0; if (iRnd.z > 0.84) row = 4.0; else if (iRnd.z < 0.12) row = odd < 0.5 ? 6.0 : 2.0; }
  else if (uMode < 1.5) { row = iRnd.z > 0.4 ? 5.0 : 0.0; }
  else if (uMode < 2.5) { row = iRnd.z > 0.82 ? 3.0 : 0.0; }
  else { row = iRnd.z > 0.5 ? (odd < 0.5 ? 1.0 : 2.0) : 6.0; }
  vec2 uv0 = uv;
  vUv = vec2((col + uv0.x) / uGrid.x, 1.0 - (row + (1.0 - uv0.y)) / uGrid.y);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float h = iSc * 2.4; float w = h * uAspect;
  float bob = (uMode < 0.5 || uMode > 2.5) ? abs(sin(uTime * 7.0 + iRnd.y * 30.0)) * 0.05 * h : 0.0;
  vec3 wp = iPos + right * (position.x - 0.5) * w + up * (position.y * h + bob);
  vTone = 0.9 + iRnd.y * 0.1;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`;
const fs = `
uniform sampler2D map; uniform vec3 uTint; varying vec2 vUv; varying float vTone;
void main(){ vec4 c = texture2D(map, vUv); if (c.a < 0.35) discard; gl_FragColor = vec4(c.rgb * uTint * vTone, 1.0); }`;
export function makeCrowd(scene, list, atl) {
  const n = list.length, geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); geo.index = q.index; geo.setAttribute('position', new THREE.Float32BufferAttribute([...q.attributes.position.array].map((v, i) => (i % 3 === 2 ? v : v + 0.5)), 3)); geo.setAttribute('uv', q.attributes.uv);
  geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((p) => [p.x, p.y, p.z])), 3));
  geo.setAttribute('iRnd', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((p, i) => [rr(i, 1), rr(i, 2), rr(i, 3), rr(i, 4)])), 4));
  geo.setAttribute('iSc', new THREE.InstancedBufferAttribute(new Float32Array(list.map((p, i) => (p.s ?? 1) * (0.92 + rr(i, 9) * 0.16))), 1)); geo.instanceCount = n;
  const m = new THREE.ShaderMaterial({vertexShader: vs, fragmentShader: fs, uniforms: {map: {value: atl}, uTime: uCrowd.time, uMode: {value: 0}, uGrid: {value: new THREE.Vector2(FANS.length, POSES.length)}, uAspect: {value: CW / CH}, uTint: {value: new THREE.Color('#fff4e2')}}, side: THREE.DoubleSide});
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; scene.add(mesh); return mesh;
}
