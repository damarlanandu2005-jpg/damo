// Three rounds for one library asset, adapted from station3d/check.js (same stage, floating test, shot and 4x3 sheet layout).
// Row 1 alone, row 2 in the world beside a stickman, row 3 moving. Added: three light conditions, assets come from window.LIB,
// species/kind movement sheet, and the technical checks. With light 'day' and no viewScale the sheet is made exactly as station3d/check.js makes it.
import './.work/glue.js';
import {THREE, mat, add, box, group, canvasTex} from '../../assets3d/kit.js'; import {applySurfaces, SURFACES} from '../../assets3d/painted/surfaces.js';
import {person} from '../../assets3d/person.js';
import {rest, face} from '../../assets3d/stick.js';
import {fontReady} from '../../assets3d/fonts.js';
import {LIGHTS} from './look.js';
const W = 640, H = 360;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const MAN = {hair: '#17101a', top: 'shirt', c1: '#3a6ab0', c2: '#ffffff', check: 'rgba(255,255,255,.3)'};
const idle = () => ({pose: rest({face: face('neutral')})});
const FLOORS = {platform: ['#b9ab98', '#c4b6a2'], road: ['#55545a', '#5a595f'], hall: ['#d8cdb8', '#a89678'], track: ['#7a6a58', '#807060']};
function stage(kind, floor, size, floorY = 0, light = 'day') {
  const L = LIGHTS[light]; renderer.toneMappingExposure = L.exposure;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(kind === 'alone' ? L.bgAlone : L.bgWorld);
  sc.add(new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));
  const k = Math.max(1, size / 4), sun = new THREE.DirectionalLight(L.sun[0], L.sun[1]); sun.position.set(L.sunPos[0] * k, L.sunPos[1] * k, L.sunPos[2] * k); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, {left: -6 * k, right: 6 * k, top: 6 * k, bottom: -6 * k, near: 1, far: 30 * k}); sc.add(sun);
  const back = new THREE.DirectionalLight(L.back[0], L.back[1]); back.position.set(-4, 3, -5); sc.add(back);
  const [c1, c2] = FLOORS[floor];
  const m = kind === 'alone' ? mat(L.floorAlone, 0.95) : mat('#ffffff', 0.9, 0, {map: canvasTex(256, 256, (c) => { c.fillStyle = c1; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? c2 : c1; c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } }, [60, 60])});
  const f = add(new THREE.PlaneGeometry(240, 240), m, 0, floorY - 0.001, 0, sc, false); f.rotation.x = -Math.PI / 2;
  return sc;
}
const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 600);
function floating(root) {
  root.updateMatrixWorld(true); const bs = [];
  root.traverse((o) => { if (o.isMesh && o.visible && !o.userData.air) { const b = new THREE.Box3().setFromObject(o).expandByScalar(0.012); bs.push({b, ok: b.min.y <= (root.userData.floorY ?? 0) + 0.02 || !!o.userData.mounted, o}); } });
  let more = true; while (more) { more = false; for (const a of bs) if (!a.ok && bs.some((c) => c.ok && c.b.intersectsBox(a.b))) { a.ok = true; more = true; } }
  return bs.filter((a) => !a.ok).map((a) => a.b.getCenter(new THREE.Vector3()).toArray().map((v) => +v.toFixed(2)));
}
const entry = (id, ver) => window.LIB.get(id, ver);
const makeOf = (id, ver) => () => entry(id, ver).create().object;
const instOf = (id, ver) => entry(id, ver).create();
// the sheet: same function as station3d/check.js `window.check`, with D taken from the card
function sheet(id, ver, light = 'day') {
  const E = entry(id, ver), D = {make: makeOf(id, ver), ...(E.card.meta.check ?? {})};
  const probe = D.make(), bb = D.box ? new THREE.Box3(new THREE.Vector3(...D.box[0]), new THREE.Vector3(...D.box[1])) : new THREE.Box3().setFromObject(probe), size = bb.getSize(new THREE.Vector3()), mid = bb.getCenter(new THREE.Vector3());
  const tn = Math.tan(15 * Math.PI / 180), R = D.r ?? size.length() / 2, distBase = Math.max(size.y / 2 / tn, Math.max(size.x, size.z) / 2 / (tn * 16 / 9), 0.6 / tn) * 1.3 + Math.max(size.x, size.z) / 2, dist = distBase * (D.viewScale ?? 1), sceneDist = distBase * (D.sceneViewScale ?? 1);   // viewScale / sceneViewScale / sceneLook are additions for small subjects; unset = station3d/check.js behaviour
  const report = {size: size.toArray().map((v) => +v.toFixed(3)), minY: +bb.min.y.toFixed(3), floating: floating(probe).slice(0, 8)};
  const out = document.createElement('canvas'); const cw = 400, ch = 225; out.width = cw * 4; out.height = ch * 3; const c = out.getContext('2d');
  const shot = (sc, i, label, az, el, dm, t = 0, look = mid, base = dist) => {
    const a = az * Math.PI / 180, e = el * Math.PI / 180, d = base * dm;
    camera.position.set(look.x + Math.sin(a) * Math.cos(e) * d, Math.max(0.25, look.y + Math.sin(e) * d), look.z + Math.cos(a) * Math.cos(e) * d); camera.lookAt(look); camera.updateMatrixWorld();
    sc.traverse((o) => o.userData.update?.(t, camera)); renderer.render(sc, camera);
    const x = (i % 4) * cw, y = Math.floor(i / 4) * ch; c.drawImage(renderer.domElement, x, y, cw, ch); c.font = '13px sans-serif'; c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(x + 3, y + 3, c.measureText(label).width + 8, 17); c.fillStyle = '#fff'; c.fillText(label, x + 7, y + 16); c.strokeStyle = '#222'; c.strokeRect(x, y, cw, ch);
  };
  const floor = D.floor ?? 'platform', S = R * 2;
  let sc = stage('alone', floor, S, D.floorAt, light); sc.add(D.make());
  [['front', 0, 8], ['three-quarter', 40, 18], ['side', 90, 6], ['back', 180, 12]].forEach(([l, az, el], i) => shot(sc, i, '1 ' + l, az, el, 1));
  sc = stage('world', floor, S + 4, D.floorAt, light); sc.add(D.make());
  const man = person(MAN, idle, {facing: 0}); man.position.set(D.manPos ? D.manPos[0] : bb.min.x - 0.65, D.manY ?? D.floorAt ?? 0, D.manPos ? D.manPos[1] : Math.min(bb.max.z, mid.z + 0.3)); sc.add(man);
  const mid2 = mid.clone(); if (D.sceneLook === 'object') mid2.x -= 0.25; else { mid2.x -= 0.45; if (mid2.y < 0.8) mid2.y = 0.8; }
  shot(sc, 4, '2 beside man', 18, 12, 1.15, 0, mid2, sceneDist); shot(sc, 5, '2 far', -30, 14, 3, 0, mid2, sceneDist); shot(sc, 6, '2 low eye', 30, -4, 1.1, 0, mid2, sceneDist);
  shot(sc, 7, '2 close detail', D.detail?.[0] ?? 25, D.detail?.[1] ?? 14, D.detail?.[2] ?? 0.55, 0, D.detail?.[3] ? new THREE.Vector3(...D.detail[3]) : mid);
  if (D.anim) [0, 1, 2, 3].forEach((k) => shot(sc, 8 + k, '3 time ' + (k * D.anim).toFixed(2), D.az3 ?? 30, 14, 1.15, k * D.anim, mid2, sceneDist));
  else [-70, -45, 55, 130].forEach((az, k) => shot(sc, 8 + k, '3 moving ' + az, az, 16, 1.2, 0, mid2, sceneDist));
  // pixel check of every cell: a blank or flat cell means nothing was drawn
  const cells = []; for (let i = 0; i < 12; i++) { const d = c.getImageData((i % 4) * cw, Math.floor(i / 4) * ch, cw, ch).data; let s = 0, s2 = 0, n = 0; for (let p = 0; p < d.length; p += 16) { const l = 0.3 * d[p] + 0.59 * d[p + 1] + 0.11 * d[p + 2]; s += l; s2 += l * l; n++; } cells.push(+Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)).toFixed(2)); }
  report.cell_stddev = cells;
  return {url: out.toDataURL('image/jpeg', 0.86), report};
}
// species / kind movement: a strip per declared movement, plus numbers
const snap = (root) => { root.updateMatrixWorld(true); const a = []; root.traverse((o) => { a.push(...o.matrixWorld.elements, o.visible ? 1 : 0); }); return a; };
const nodes = (root) => { const a = []; root.traverse((o) => a.push(o)); return a; };
function movement(id, ver, light = 'day') {
  const E = entry(id, ver), moves = E.card.movements, cw = 260, ch = 300, cols = 6;
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.max(1, moves.length); const c = out.getContext('2d');
  const results = [], stds = [];
  moves.forEach((m, row) => {
    const inst = E.create(); const sc = stage('world', E.card.meta.check?.floor ?? 'platform', 6, 0, light); sc.add(inst.object);
    const bb0 = new THREE.Box3().setFromObject(inst.object), size0 = bb0.getSize(new THREE.Vector3()), mid = bb0.getCenter(new THREE.Vector3());
    const tn = Math.tan(15 * Math.PI / 180), d = (Math.max(size0.y / 2 / tn, Math.max(size0.x, size0.z) / 2 / (tn * 1.0), 0.3 / tn) * 1.35 + Math.max(size0.x, size0.z) / 2) * (E.card.meta.check?.viewScale ? 1 : 1);
    const cam = new THREE.PerspectiveCamera(30, cw / ch, 0.02, 100);
    const rest0 = (() => { const i0 = E.create(); const sc0 = new THREE.Scene(); sc0.add(i0.object); if (E.card.meta.kind !== 'object') i0.setAction(E.card.meta.kind === 'character' ? 'idle' : 'rest', 0); return {inst: i0, snap: snap(i0.object), nodes: nodes(i0.object).length}; })();
    const r = {name: m.name, kind: m.kind, checks: []}; const chk = (name, pass, value) => r.checks.push({name, pass: !!pass, value});
    let maxDisp = 0, changed = 0, finite = true, bboxOK = true, diffFrac = [], edge = false, feetOK = true;
    const prev = []; const snaps = [];
    m.times.forEach((t, k) => {
      if (m.kind === 'pose') inst.setAction(m.name, t); else if (m.kind === 'canvas') inst.setAction(m.name, t); else inst.update(t, cam);
      inst.object.updateMatrixWorld(true);
      const s = snap(inst.object); snaps.push(s); if (!s.every(Number.isFinite)) finite = false;
      const bb = new THREE.Box3().setFromObject(inst.object), sz = bb.getSize(new THREE.Vector3()); if (![sz.x, sz.y, sz.z].every(Number.isFinite) || sz.length() > 3 * size0.length() + 0.5) bboxOK = false;
      if (m.kind !== 'canvas') { let ch2 = 0; const n1 = nodes(inst.object), n0 = rest0.snap; for (let i = 0; i < n1.length && i * 17 + 16 < n0.length; i++) { let dd = 0; for (let q = 0; q < 16; q++) dd = Math.max(dd, Math.abs(s[i * 17 + q] - n0[i * 17 + q])); if (dd > 1e-6) ch2++; if (q_disp(s, n0, i) > maxDisp) maxDisp = q_disp(s, n0, i); } changed = Math.max(changed, ch2); }
      cam.position.set(mid.x + Math.sin(E.card.meta.check?.moveAz ?? 0.55) * d, Math.max(0.2, mid.y + d * 0.25), mid.z + Math.cos(E.card.meta.check?.moveAz ?? 0.55) * d); cam.lookAt(mid); cam.updateMatrixWorld();
      renderer.setSize(cw, ch); renderer.render(sc, cam);
      const x = (k % cols) * cw, y = row * ch; c.drawImage(renderer.domElement, x, y, cw, ch); renderer.setSize(W, H);
      { const d = c.getImageData(x, y, cw, ch).data; let s1 = 0, s2 = 0, n = 0; for (let p = 0; p < d.length; p += 16) { const l = 0.3 * d[p] + 0.59 * d[p + 1] + 0.11 * d[p + 2]; s1 += l; s2 += l * l; n++; } stds.push(Math.sqrt(Math.max(0, s2 / n - (s1 / n) ** 2))); } c.font = '13px sans-serif'; c.fillStyle = 'rgba(0,0,0,.65)'; const lab = `${m.name} t=${t}`; c.fillRect(x + 3, y + 3, c.measureText(lab).width + 8, 17); c.fillStyle = '#fff'; c.fillText(lab, x + 7, y + 16); c.strokeStyle = '#222'; c.strokeRect(x, y, cw, ch);
      if (m.kind === 'canvas') {   // pixel difference against the idle frame, edge clipping, feet row
        const cv = inst.canvas, g = cv.getContext('2d'), a = g.getImageData(0, 0, cv.width, cv.height).data;
        const ref = restCanvas(E); let dn = 0; for (let p = 3; p < a.length; p += 4) { if ((a[p] > 10) !== (ref[p] > 10)) dn++; } diffFrac.push(dn / (cv.width * cv.height));
        for (let xx = 0; xx < cv.width; xx++) for (const yy of [0, 1, cv.height - 1, cv.height - 2]) if (a[(yy * cv.width + xx) * 4 + 3] > 10) edge = true;
        for (let yy = 0; yy < cv.height; yy++) for (const xx of [0, 1, cv.width - 1, cv.width - 2]) if (a[(yy * cv.width + xx) * 4 + 3] > 10) edge = true;
        if (m.standing) { let low = 0; for (let yy = cv.height - 1; yy >= 0 && !low; yy--) for (let xx = 0; xx < cv.width; xx += 2) if (a[(yy * cv.width + xx) * 4 + 3] > 200) { low = yy; break; } if (Math.abs(low - inst.floorRow) > 25) feetOK = false; }
      }
    });
    chk('finite_numbers', finite, finite); chk('bbox_sane', bboxOK, bboxOK);
    if (m.kind !== 'canvas') { chk('changes_nodes', changed >= (m.min_changed_nodes ?? 1), changed); if (m.min_displacement_m != null) chk('moves_enough_m', maxDisp >= m.min_displacement_m, +maxDisp.toFixed(4)); }
    else { const mx = Math.max(...diffFrac); chk('differs_from_idle', mx >= m.min_diff_fraction, +mx.toFixed(5)); chk('no_edge_clipping', !edge, !edge); if (m.standing) chk('feet_on_floor_row', feetOK, feetOK); }
    if (m.kind === 'pose') {   // back to rest restores everything; periodic motion repeats; mirrored parts mirror
      inst.setAction(E.card.meta.kind === 'character' ? 'idle' : 'rest', 0); chk('reset_restores_rest', snap(inst.object).every((v, i) => Math.abs(v - rest0.snap[i]) < 1e-6), true);
      if (m.periodic) { inst.setAction(m.name, 0.013); const a = snap(inst.object); inst.setAction(m.name, 0.013 + m.periodic); const b = snap(inst.object); chk('periodic_repeats', a.every((v, i) => Math.abs(v - b[i]) < 1e-4), m.periodic); }
      if (m.mirror) { const p = inst.probe(); let worst = 0; m.times.forEach((t) => { inst.setAction(m.name, t); inst.object.updateMatrixWorld(true); const A = new THREE.Box3().setFromObject(p[m.mirror[0]]).getCenter(new THREE.Vector3()), B = new THREE.Box3().setFromObject(p[m.mirror[1]]).getCenter(new THREE.Vector3()); worst = Math.max(worst, Math.abs(A.x - B.x), Math.abs(A.y - B.y), Math.abs(A.z + B.z)); }); chk('left_right_mirror', worst < 1e-4, +worst.toExponential(2)); }
    }
    if (m.gait) {   // gait checks (added for walking animals): feet probed in world space over one full cycle
      const g = m.gait, P = inst.probe(), names = Object.keys(P.feet), N = 60, dt = g.period / N, wp = new THREE.Vector3(), S = names.map(() => []), tol = g.contact_y ?? 0.045, T0 = 0.0137;
      for (let k = 0; k <= N; k++) { inst.setAction(m.name, T0 + k * dt); inst.object.updateMatrixWorld(true); names.forEach((n, i) => { P.feet[n].getWorldPosition(wp); S[i].push([wp.x, wp.y, wp.z]); }); }
      const contact = S.map((s) => s.map((p) => p[1] < tol)), speeds = []; let skate = 0, low = 0; const tight = g.skate_y ?? 0.012;
      S.forEach((s, i) => { for (let k = 0; k < N; k++) if (contact[i][k] && contact[i][k + 1]) { const v = -(s[k + 1][0] - s[k][0]) / dt; if (v > 0) speeds.push(v); if (s[k][1] < tight && s[k + 1][1] < tight) { low++; if (v < -0.15) skate++; } } });   // stance = on the floor and moving backward under the body
      const mean = speeds.reduce((a, b) => a + b, 0) / Math.max(1, speeds.length), sd = Math.sqrt(speeds.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, speeds.length)), cv = mean > 1e-6 ? sd / mean : 9;
      chk('gait:feet_not_below_floor', Math.min(...S.flat().map((p) => p[1])) >= -tol, +Math.min(...S.flat().map((p) => p[1])).toFixed(3));
      chk('gait:every_foot_touches_floor', contact.every((c) => c.some(Boolean)), contact.map((c) => c.filter(Boolean).length));
      chk('gait:feet_lift_in_swing', S.every((s) => Math.max(...s.map((p) => p[1])) >= (g.min_lift ?? 0.04)), S.map((s) => +Math.max(...s.map((p) => p[1])).toFixed(3)));
      chk('gait:no_skating_on_floor', skate <= Math.max(2, 0.06 * low), {frames_forward_on_floor: skate, frames_on_floor: low});
      chk('gait:stance_speed_steady_cv', cv <= (g.max_cv ?? 0.3), +cv.toFixed(3));
      if (g.speed_mps != null) chk('gait:speed_matches_declared_mps', Math.abs(mean - g.speed_mps) <= 0.25 * g.speed_mps, {measured: +mean.toFixed(3), declared: g.speed_mps});
      else chk('gait:speed_measured_mps', mean > 0, +mean.toFixed(3));
      let cross = true; for (const [a, b] of g.pairs ?? []) { const ia = names.indexOf(a), ib = names.indexOf(b), sg = Math.sign(S[ia][0][2] - S[ib][0][2]); for (let k = 0; k <= N; k++) if (Math.sign(S[ia][k][2] - S[ib][k][2]) !== sg) cross = false; }
      chk('gait:no_leg_crossing', cross, g.pairs ?? []);
      if (g.order) { const lift = names.map((n, i) => { for (let k = 1; k <= N; k++) if (contact[i][k - 1] && !contact[i][k]) return k; return -1; }), ref = lift[names.indexOf(g.order[0])], ph = names.map((n, i) => ((lift[i] - ref) / N + 1) % 1), got = names.map((n, i) => [n, ph[i]]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
        chk('gait:lift_off_order', got.join() === g.order.join(), {got, want: g.order}); }
      chk('gait:cycle_closes', S.every((s) => Math.hypot(s[0][0] - s[N][0], s[0][1] - s[N][1], s[0][2] - s[N][2]) < 0.01), S.map((s) => +Math.hypot(s[0][0] - s[N][0], s[0][1] - s[N][1], s[0][2] - s[N][2]).toFixed(4)));
      inst.setAction(E.card.meta.kind === 'character' ? 'idle' : 'rest', 0);
    }
    results.push(r);
  });
  return {url: out.toDataURL('image/jpeg', 0.86), results, min_cell_stddev: +Math.min(...stds).toFixed(2)};
}
const q_disp = (s, n0, i) => Math.hypot(s[i * 17 + 12] - n0[i * 17 + 12], s[i * 17 + 13] - n0[i * 17 + 13], s[i * 17 + 14] - n0[i * 17 + 14]);
const _rest = {}; function restCanvas(E) { if (!_rest[E.card.id]) { const i = E.create(); i.setAction('idle', 0); const cv = i.canvas; _rest[E.card.id] = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; } return _rest[E.card.id]; }
window.settingsBuild = (id, ver, opts) => { try { const E = entry(id, ver), inst = E.create(opts), b = new THREE.Box3().setFromObject(inst.object), sz = b.getSize(new THREE.Vector3()); let meshes = 0, nan = 0; inst.object.traverse((o) => { if (o.isMesh) { meshes++; if (o.material?.color && !Number.isFinite(o.material.color.r)) nan++; } }); return {ok: true, size: [sz.x, sz.y, sz.z], minY: b.min.y, meshes, nan}; } catch (e) { return {ok: false, error: String(e.message ?? e)}; } };
window.surfaceReport = (id, ver) => { const inst = entry(id, ver).create({}), tagged = []; inst.object.traverse((m) => { if (m.isMesh && m.userData.surface) tagged.push(m.userData.surface); }); const changed = applySurfaces(inst.object, null), bad = [];
  inst.object.traverse((m) => { const k = m.userData?.surface; if (!m.isMesh || !k) return; const s = SURFACES[k], x = m.material; if (x.metalness !== s.metalness || x.roughness !== s.roughness || (s.opacity < 1) !== (x.transparent === true) || (s.opacity < 1 && x.opacity !== s.opacity)) bad.push(k); });
  return {tagged: tagged.length, kinds: [...new Set(tagged)], changed, bad}; };
window.sheet = sheet; window.movement = movement;
window.hashSheet = (id, ver, light) => sheet(id, ver, light).url.length;
fontReady.then(() => { window.ready = true; });
window.figure = (id, ver) => { const E = entry(id, ver), i = E.create(); i.setAction('idle', 0); const cv = i.canvas, a = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let top = -1, bot = -1, l = cv.width, r = 0;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (a[(y * cv.width + x) * 4 + 3] > 200) { if (top < 0) top = y; bot = y; l = Math.min(l, x); r = Math.max(r, x); }   // solid pixels only: the soft floor shadow is not part of the figure
  return {height_m: +((bot - top) * i.metersPerPixel).toFixed(3), width_m: +((r - l) * i.metersPerPixel).toFixed(3), feet_row_delta_px: bot - i.floorRow}; };
