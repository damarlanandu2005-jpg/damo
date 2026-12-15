#!/usr/bin/env node
// Round-3 evidence with a FOLLOWING camera: consecutive frames of one action (default 12 frames, 1/12 s apart) so a reviewer can judge rolling, sliding, floating and popping.
//   node tools/quality/motion_strip.mjs <id> <version> <action> <out.jpg> [--frames 12] [--step 0.0833] [--draft]
import {writeFileSync} from 'node:fs'; import {join} from 'node:path'; import {execFileSync} from 'node:child_process'; import {createRequire} from 'node:module';
import {makeGlue, WORK} from '../library/glue.mjs'; import {ROOT} from '../library/lib.mjs';
const {chromium} = createRequire(join(ROOT, 'tools/library/package.json'))('playwright');
const [id, ver, action, out, ...o] = process.argv.slice(2), arg = (k, d) => (o.includes(k) ? Number(o[o.indexOf(k) + 1]) : d), N = arg('--frames', 12), STEP = arg('--step', 1 / 12);
if (!out) { console.error('usage: motion_strip.mjs <id> <ver> <action> <out.jpg> [--frames N] [--step s] [--draft]'); process.exit(2); }
writeFileSync(join(WORK, 'strip_entry.js'), `import './glue.js';
import {THREE} from '../../../assets3d/painted/pkit.js';
const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.setSize(360, 360); r.shadowMap.enabled = true; document.body.appendChild(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color('#cfe3f4'); sc.add(new THREE.HemisphereLight('#fff', '#b8a07c', 1.1)); const sun = new THREE.DirectionalLight('#fff4dd', 2.2); sun.position.set(-4, 7, 5); sun.castShadow = true; sun.shadow.normalBias = 0.04; Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 6, bottom: -6}); sc.add(sun);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({color: '#c9b48a'})); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
const e = window.LIB.get(${JSON.stringify(id)}, ${+ver}), inst = e.create({}); inst.object.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); sc.add(inst.object);
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); window.go = (t) => { inst.setAction(${JSON.stringify(action)}, t); inst.object.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(inst.object, true), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), d = Math.max(s.x, s.y, s.z) * 3.2 + 1.5;
  cam.position.set(c.x + d * 0.15, c.y + d * 0.28, c.z + d); cam.lookAt(c.x, Math.max(0.3, c.y * 0.8), c.z); sun.target.position.set(c.x, 0, c.z); sun.target.updateMatrixWorld(); sun.position.set(c.x - 4, 7, 5); r.render(sc, cam); return {url: r.domElement.toDataURL('image/jpeg', 0.9), minY: b.min.y, x: c.x}; }; window.ready = true;`);
await makeGlue([{id, version: +ver}], {allowDraft: true, previewUnapproved: true, entry: join(WORK, 'strip_entry.js'), outfile: join(WORK, 'strip.bundle.js')});
writeFileSync(join(WORK, 'strip.html'), '<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="strip.bundle.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']}), p = await b.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`file://${WORK}/strip.html`); await p.waitForFunction('window.ready', null, {timeout: 120000}); const files = [], info = [];
for (let i = 0; i < N; i++) { const t = i * STEP, r = await p.evaluate((t) => window.go(t), t), f = join(WORK, `strip_${i}.jpg`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); info.push({t: +t.toFixed(3), minY: +r.minY.toFixed(3), x: +r.x.toFixed(3)}); }
await b.close(); if (errs.length) { console.error(errs); process.exit(1); }
execFileSync('montage', [...files.map((f, i) => ['-label', `t=${info[i].t}  minY=${info[i].minY}`, f]).flat(), '-tile', '6x', '-geometry', '300x300+2+2', '-pointsize', '16', '-background', '#222', '-fill', 'white', out]); console.log(JSON.stringify(info));
