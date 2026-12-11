// ---- staged transport scenes (absolute video seconds): trains arrive/depart, metro, buses, boarding, alighting, chasers
const sstepF = (u) => u * u * (3 - 2 * u);
const lerpT = (t, t0, t1, a, b) => a + (b - a) * sstepF(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
function boardKeys(t0, from, to, walkT, wait = 0, pose = 'walk') { return [{t: 0, p: from, pose: 'stand'}, {t: t0, p: from, pose: wait ? 'talk' : 'stand'}, {t: t0 + wait, p: from, pose}, {t: t0 + wait + walkT, p: to, pose, vis: false}, {t: t0 + wait + walkT + 1, p: to, pose: 'stand', vis: false}]; }
function stageScenes(g) {
  const kinds = ['man', 'woman', 'man', 'kid', 'woman', 'man', 'porter', 'woman'];
  // ---------- express B on platform 3: boarding then departure
  const A = STAGE.a, B = STAGE.b, EXB_GO = 70, EXA_IN0 = 40, EXA_IN1 = 72;
  tl(A, [{t: 0, p: [0, 0, 0]}, {t: EXB_GO, p: [0, 0, 0], e: 1}, {t: EXB_GO + 48, p: [420, 0, 0]}]);
  const doorsB = []; for (let i = 0; i < 4; i++) for (const o of [-5, 5]) doorsB.push(-8.85 - 16.8 * i + o);
  doorsB.forEach((dx, i) => { for (let j = 0; j < 2; j++) { const id = 300 + i * 3 + j, y0 = PT, from = [dx + 3 + j * 1.3 + (i % 3) * 0.4, y0, 5.2 + (j + i % 2) * 1.4], to = [dx, y0, 2.0];
    actor(g, {kind: kinds[(i + j) % kinds.length], id, item: j ? 'bag' : 'trolleybag', keys: boardKeys(52 + i * 1.6 + j * 2.2, from, to, 3.2 + j, 0)}); } });
  // a late runner catching the departing express (it is already moving)
  const doorX = (t) => -3.85 + lerpT(t, EXB_GO, EXB_GO + 48, 0, 420);
  actor(g, {kind: 'man', id: 360, item: 'bag', keys: [{t: 0, p: [-34, PT, 6.0], pose: 'stand'}, {t: 62.5, p: [-34, PT, 6.0], pose: 'stand'}, {t: 63, p: [-34, PT, 6.0], pose: 'run'}, {t: 70.3, p: [doorX(70.3) - 0.2, PT, 2.1], pose: 'run', vis: false}, {t: 71, p: [doorX(70.3), PT, 2.1], pose: 'stand', vis: false}]});
  // porters and a waving relative
  actor(g, {kind: 'porter', id: 361, keys: [{t: 0, p: [-18, PT, 8.0], pose: 'walk'}, {t: 40, p: [-48, PT, 8.0], pose: 'walk'}, {t: 41, p: [-48, PT, 8.0], pose: 'stand'}, {t: END, p: [-48, PT, 8.0], pose: 'stand'}]});
  actor(g, {kind: 'woman', id: 362, keys: loopKeys(0, [[2.0, 'wave', [-1.5, PT, 3.6]], [2.4, 'stand', [-1.5, PT, 3.6]]], 60)});
  // ---------- express A arriving on the opposite line, passengers get down onto platform 2
  tl(B, [{t: 0, p: [330, 0, -10]}, {t: EXA_IN0, p: [330, 0, -10], e: 1}, {t: EXA_IN1, p: [8, 0, -10]}]);
  for (let i = 0; i < 4; i++) for (const o of [-5, 5]) { const wx = 8 - (-8.85 - 16.8 * i + o);
    for (let j = 0; j < 2; j++) { const id = 400 + i * 4 + (o > 0 ? 2 : 0) + j, t0 = 76 + i * 1.1 + j * 1.7 + (o > 0 ? 0.6 : 0), dir = (i + j) % 2 ? 1 : -1;
      actor(g, {kind: kinds[(i * 2 + j + 1) % kinds.length], id, item: j ? 'bag' : 'trolleybag', keys: [{t: 0, p: [wx, PT, -8.2], pose: 'stand', vis: false}, {t: t0, p: [wx, PT, -8.2], pose: 'stand', vis: false}, {t: t0 + 0.2, p: [wx, PT, -8.2], pose: 'walk'}, {t: t0 + 1.8, p: [wx + dir * 1.5, PT, -6.2], pose: 'walk'}, {t: t0 + 12, p: [wx + dir * 16, PT, -4.6], pose: 'walk'}, {t: t0 + 12.2, p: [wx + dir * 16, PT, -4.6], pose: 'walk', vis: false}]}); } }
  // ---------- metro: train rolls in, people board, leaves
  const M = STAGE.metro;
  if (M) {
    tl(M.TR, [{t: 0, p: [-260, 0, 0]}, {t: 92, p: [-260, 0, 0], e: 1}, {t: 104, p: [0, 0, 0]}, {t: 116, p: [0, 0, 0], e: 1}, {t: 142, p: [280, 0, 0]}]);
    const FL = M.FL, doors = [8, -8.5, -25].flatMap((cx) => [cx - 3.5, cx + 3.5]);
    doors.forEach((dx, i) => { for (let j = 0; j < 2; j++) { const id = 500 + i * 3 + j; actor(M.g, {kind: kinds[(i + j * 2) % kinds.length], id, item: j ? 'phone' : 'bag', keys: [{t: 0, p: [dx + 1.4 - j * 2.0, FL, 0.2 + j * 0.4], pose: 'stand', item: 'phone'}, {t: 104.5 + i * 0.5, p: [dx + 1.4 - j * 2.0, FL, 0.2 + j * 0.4], pose: 'talk'}, {t: 106 + i * 0.5 + j, p: [dx + 0.8 - j * 2.0, FL, 0.3 + j * 0.4], pose: 'walk'}, {t: 108 + i * 0.5 + j, p: [dx, FL, 1.3], pose: 'walk', vis: false}, {t: 110, p: [dx, FL, 1.3], pose: 'stand', vis: false}]}); } });
    doors.forEach((dx, i) => { if (i % 2) return; const id = 540 + i; actor(M.g, {kind: kinds[(i + 3) % kinds.length], id, item: 'bag', keys: [{t: 0, p: [dx, FL, 1.3], pose: 'walk', vis: false}, {t: 105.5 + i * 0.4, p: [dx, FL, 1.3], pose: 'walk', vis: false}, {t: 105.7 + i * 0.4, p: [dx, FL, 1.3], pose: 'walk'}, {t: 107.5 + i * 0.4, p: [dx + (i % 4 ? 3 : -3), FL, 0.2], pose: 'walk'}, {t: 117, p: [dx + (i % 4 ? 22 : -22), FL, 0.2], pose: 'walk'}, {t: 117.2, p: [dx + (i % 4 ? 22 : -22), FL, 0.2], pose: 'walk', vis: false}]}); });
    actor(M.g, {kind: 'man', id: 560, item: 'bag', keys: [{t: 0, p: [-29, FL, -0.2], pose: 'stand'}, {t: 107.5, p: [-29, FL, -0.2], pose: 'stand'}, {t: 107.8, p: [-29, FL, -0.2], pose: 'run'}, {t: 113.2, p: [-1.4 - 3.5 - 0.2, FL, 1.2], pose: 'run', vis: false}, {t: 114, p: [-4.9, FL, 1.2], pose: 'stand', vis: false}]});
  }
  // ---------- bus terminal: bus 6 pulls in, passengers board; bus 7 reverses out as a runner chases it
  const T = STAGE.T, b6 = STAGE.bus6, b7 = STAGE.bus7, bx6 = 65, bx7 = 75;
  tl(b6, [{t: 0, p: [bx6, 0, 52]}, {t: 112, p: [bx6, 0, 52], e: 1}, {t: 124, p: [bx6, 0, 16]}]);
  tl(b7, [{t: 0, p: [bx7, 0, 16]}, {t: 119, p: [bx7, 0, 16], e: 1}, {t: 129, p: [bx7, 0, 40]}, {t: 130.5, p: [bx7, 0, 40]}, {t: 131, p: [bx7, 0, 40], e: 1}, {t: 142, p: [bx7, 0, 90], vis: true}]);
  for (let i = 0; i < 7; i++) { const id = 600 + i, from = [bx6 + 3.6 + (i % 3) * 0.9, 0.02, 8.2 + (i % 2) * 0.8], to = [bx6 + 1.5, 0.02, 14.4]; actor(T, {kind: kinds[i % kinds.length], id, item: i % 2 ? 'bag' : 'satchel', keys: boardKeys(124.5 + i * 1.1, from, to, 3.4, 0)}); }
  for (let i = 0; i < 4; i++) { const id = 620 + i; actor(T, {kind: kinds[(i + 2) % kinds.length], id, item: 'bag', keys: [{t: 0, p: [bx7 + 1.5, 0.02, 14.4], pose: 'walk', vis: false}, {t: 124 + i * 1.3, p: [bx7 + 1.5, 0.02, 14.4], pose: 'walk', vis: false}, {t: 124.2 + i * 1.3, p: [bx7 + 1.5, 0.02, 14.4], pose: 'walk'}, {t: 128.5 + i * 1.3, p: [bx7 + 6 + i, 0.02, 9.0], pose: 'walk'}, {t: 140, p: [bx7 + 14, 0.02, 7.5], pose: 'walk', vis: false}]}); }
  actor(T, {kind: 'man', id: 640, item: 'bag', keys: [{t: 0, p: [50, 0.02, 7.6], pose: 'stand'}, {t: 119.3, p: [50, 0.02, 7.6], pose: 'stand'}, {t: 119.8, p: [50, 0.02, 7.6], pose: 'run'}, {t: 125.0, p: [bx7 - 1.6, 0.02, 24], pose: 'run'}, {t: 128.6, p: [bx7 - 1.5, 0.02, 36.4], pose: 'run'}, {t: 129.6, p: [bx7 - 1.5, 0.02, 38.5], pose: 'run', vis: false}, {t: 130.5, p: [bx7 - 1.5, 0.02, 38.5], pose: 'stand', vis: false}]});
  actor(T, {kind: 'woman', id: 641, keys: loopKeys(0, [[2.0, 'wave', [bx7 - 6, 0.02, 12]], [1.6, 'point', [bx7 - 6, 0.02, 12]]], 80)});
}
