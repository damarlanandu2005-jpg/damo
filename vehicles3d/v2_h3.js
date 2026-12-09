/* ===== ROUND 3: Hyderabad-style metro (viaduct, 3 levels, concourse, gates, escalators, lift, blue roof, open platform edge) + MGBS-style bus terminal ===== */
function routeMap(g, x, y, z, ry, w = 3.4, h = 1.5) {
  const m = new THREE.MeshBasicMaterial({map: ctex(512, Math.round(512 * h / w), (c, cw, ch) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, cw, ch); c.font = '700 26px BT2, sans-serif'; c.fillStyle = '#17101a'; c.fillText('METRO MAP · మెట్రో మార్గం', 18, 36);
    const L = [['#d8302a', [[40, 150], [200, 130], [330, 140], [470, 100]]], ['#2a5ac8', [[60, 70], [200, 130], [320, 190], [450, 215]]], ['#2aa050', [[120, 220], [250, 160], [330, 140], [440, 60]]]];
    for (const [col, pts] of L) { c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); c.fillStyle = '#fff'; for (const [a, b] of pts) { c.beginPath(); c.arc(a, b, 9, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#17101a'; c.stroke(); } } }), toneMapped: false});
  const o = add(new THREE.PlaneGeometry(w, h), m, x, y, z, g, false); o.rotation.y = ry; box(w + 0.15, h + 0.15, 0.06, mc('#2a3a50'), x, y, z + (ry ? 0.05 : -0.05), g, 0.02, false); return o;
}
function escalator(g, x0, y0, x1, y1, z) {
  const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0), steel = mc('#8a8e98', 0.4, 0.6);
  const body = box(len, 0.5, 1.2, mc('#c8ccd4', 0.4, 0.5), (x0 + x1) / 2, (y0 + y1) / 2 - 0.3, z, g, 0.03); body.rotation.z = ang;
  for (let i = 0; i <= 24; i++) { const t = i / 24; box(0.3, 0.06, 1.0, mc(i % 2 ? '#3a3a42' : '#4a4a52'), x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 0.02, z, g, 0.005, false).rotation.z = 0; }
  for (const s of [-0.65, 0.65]) { const r = box(len, 0.9, 0.1, new THREE.MeshStandardMaterial({color: '#9ac8e8', transparent: true, opacity: 0.45, roughness: 0.2}), (x0 + x1) / 2, (y0 + y1) / 2 + 0.55, z + s, g, 0.01, false); r.rotation.z = ang; const hr = box(len, 0.07, 0.12, mc('#17101a'), (x0 + x1) / 2, (y0 + y1) / 2 + 1.0, z + s, g, 0.01, false); hr.rotation.z = ang; }
}
function stairs(g, x0, y0, x1, y1, z, w = 2.2) {
  const n = 26, ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  for (let i = 0; i < n; i++) { const t = i / n; add(new THREE.BoxGeometry(Math.abs(x1 - x0) / n * 1.02, 0.14, w), mc(i % 2 ? '#a8a49c' : '#9a968e'), x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z, g, false); }
  for (const s of [-1, 1]) { const r = box(len, 0.07, 0.07, mc('#d8a82a', 0.4, 0.6), (x0 + x1) / 2, (y0 + y1) / 2 + 0.95, z + s * (w / 2 + 0.05), g, 0.01, false); r.rotation.z = ang; const p = box(len, 0.7, 0.05, mc('#c9ccd2'), (x0 + x1) / 2, (y0 + y1) / 2 + 0.5, z + s * (w / 2 + 0.05), g, 0.01, false); p.rotation.z = ang; }
}
function ticketGate(g, x, z) { box(0.45, 1.05, 1.1, mc('#c9ccd2', 0.4, 0.4), x, 6.8, z, g, 0.05); box(0.1, 0.06, 0.5, new THREE.MeshBasicMaterial({color: '#3aff6a', toneMapped: false}), x + 0.18, 7.35, z, g, 0.005, false); box(0.46, 0.04, 0.4, mc('#2a5ac8'), x, 7.35, z, g, 0.005, false); }
function metroExtras(mt) {
  const FLC = 6.2, conc = mc('#b6b2aa', 0.9), glass = new THREE.MeshStandardMaterial({color: '#9ac8e8', transparent: true, opacity: 0.35, roughness: 0.15});
  // concourse level under the viaduct deck: floor, glass walls, gates, security, machines, map, people
  box(34, 0.3, 9, mc('#bdb8ae'), 0, FLC - 0.15, 0, mt, 0.03); for (const s of [-1, 1]) box(34, 3.2, 0.08, glass, 0, FLC + 1.6, s * 4.45, mt, 0.01, false);
  for (const x of [-17, 17]) box(0.1, 3.2, 9, glass, x, FLC + 1.6, 0, mt, 0.01, false);
  box(34, 0.5, 0.2, mc('#2a5ac8'), 0, FLC + 3.1, -4.5, mt, 0.03, false); box(34, 0.5, 0.2, mc('#2a5ac8'), 0, FLC + 3.1, 4.5, mt, 0.03, false);
  for (let z = -3.6; z <= 3.6; z += 1.44) ticketGate(mt, 6, z);
  box(0.12, 2.3, 4, mc('#8a8e98', 0.6), 9, FLC + 1.1, -2.2, mt, 0.03); box(0.12, 2.3, 4, mc('#8a8e98', 0.6), 9, FLC + 1.1, 2.2, mt, 0.03);   // security scanner arches
  for (const dz of [-0.55, 0.55]) box(0.1, 2.2, 0.12, mc('#4a4e58', 0.5, 0.5), 10, 7.4, dz, mt, 0.02, false); box(0.9, 0.12, 1.3, mc('#4a4e58', 0.5, 0.5), 10, 8.5, 0, mt, 0.02, false); box(0.04, 1.8, 0.9, new THREE.MeshStandardMaterial({color: '#7ab0d0', transparent: true, opacity: 0.18}), 10, 7.4, 0, mt, 0.005, false); ball(0.08, new THREE.MeshBasicMaterial({color: '#2aff6a', toneMapped: false}), 10, 8.35, 0.4, mt, false); box(1.8, 0.6, 1.0, mc('#4a4a52', 0.5), 11.2, 6.6, 0.0, mt, 0.05); signBoard(mt, 'SECURITY CHECK · తనిఖీ', 10.5, 8.2, 0, 3.0, 0.5, '#c8342c', '#fff', -Math.PI / 2, 24);
  for (let k = 0; k < 4; k++) box(0.6, 1.8, 0.5, mc('#2a5ac8', 0.5), -4 - k * 1.2, 7.1, -4.1, mt, 0.05);   // ticket vending machines
  signBoard(mt, 'TICKETS · టికెట్లు', -6.5, 8.6, -4.35, 3.6, 0.55, '#1f4f9c', '#fff', Math.PI, 28);
  box(3, 0.9, 1.0, mc('#d8d4cc'), -12.5, 6.7, 3.2, mt, 0.04); signBoard(mt, 'CUSTOMER CARE · సహాయం', -12.5, 8.4, 3.55, 3, 0.5, '#1f9a4a', '#fff', Math.PI, 24);
  routeMap(mt, 0, 8.2, 4.38, Math.PI); routeMap(mt, -14, 8.2, -4.38, 0);
  for (const x of [-12, -6, 0, 6, 12]) { cyl(0.03, 0.03, 0.35, mc('#6a6e78', 0.5, 0.6), x, FLC + 3.3, 0, mt, 6); box(0.3, 0.16, 0.16, mc('#e8e8e4', 0.5), x, FLC + 3.1, 0, mt, 0.04, false); ball(0.07, new THREE.MeshBasicMaterial({color: '#ff3a2a', toneMapped: false}), x + 0.17, FLC + 3.1, 0, mt, false); }
  for (let i = 0; i < 12; i++) human(mt, -13 + rr(i, 1) * 24, FLC, -3 + rr(i, 2) * 6, {kind: ['man', 'woman', 'man', 'kid'][i % 4], id: 90 + i, item: ['phone', 'bag', undefined][i % 3]});
  human(mt, 8.2, FLC, -3, {kind: 'khaki', id: 3, item: 'none'}); human(mt, 11.5, FLC, 2.6, {kind: 'khaki', id: 4, item: 'none'});
  // street entrance: stairs + escalator + a glass lift on the +x side, up to the concourse
  stairs(mt, 37, 0.3, 18, FLC, -1.8, 2.4); escalator(mt, 37, 0.3, 18, FLC + 0.1, 1.2);
  box(2.4, 6.6, 2.4, glass, 40, 3.3, 3.5, mt, 0.04, false); box(2.5, 0.2, 2.5, mc('#2a5ac8'), 40, 6.7, 3.5, mt, 0.03, false); box(2.2, 0.1, 2.2, mc('#8a8e98'), 40, 0.1, 3.5, mt, 0.02, false); signBoard(mt, 'LIFT · లిఫ్ట్', 40, 7.3, 3.5, 1.6, 0.4, '#1f4f9c', '#fff', Math.PI, 24);
  signBoard(mt, 'METRO · మెట్రో', 34, 7.4, -1.8, 3.4, 0.9, '#c8342c', '#fff', Math.PI, 40); cyl(0.1, 0.1, 4, mc('#6c7078'), 34, 4.5, -3.2, mt, 8);
  for (let i = 0; i < 6; i++) human(mt, 38 + rr(i, 1) * 4, 0.02, -4 + rr(i, 2) * 8, {kind: ['man', 'woman', 'kid'][i % 3], id: 110 + i, item: i % 2 ? 'bag' : 'phone'});
  // platform level: stair-well opening to the concourse, open edge railings (no screen doors), blue arched roof, route map
  box(3, 0.08, 1.4, mc('#17101a'), -29, 11.88, 0, mt, 0.01, false); for (const s of [-0.75, 0.75]) box(3, 0.9, 0.06, mc('#d8a82a'), -29, 12.3, s, mt, 0.01, false); signBoard(mt, 'TO CONCOURSE · కాన్కోర్స్', -29, 13.4, 0, 2.8, 0.45, '#1f4f9c', '#fff', Math.PI, 22);
  for (const sg of [-1, 1]) for (let x = -26; x <= 26; x += 10.5) box(8, 0.07, 0.06, mc('#d8a82a', 0.5, 0.5), x, 12.85, sg * 1.02, mt, 0.01, false);
  routeMap(mt, 16, 14.2, 1.7, Math.PI, 2.6, 1.2); routeMap(mt, -16, 14.2, -1.7, 0, 2.6, 1.2);
  for (let k = -3; k <= 3; k++) { const seg = box(9, 0.14, 2.6, mc('#2a5ac8', 0.4, 0.3), 0, 15.2 + 0.0, 0, mt, 0.04, false); seg.visible = false; }
  const roof = group(0, 0, 0, mt); roof.userData.roof = 'mt';
  for (let k = 0; k < 7; k++) { const a = (k - 3) / 3 * 0.42, sl = box(62, 0.14, 1.9, mc('#2a5ac8', 0.4, 0.3), 0, 16.0 - Math.abs(k - 3) * 0.12, (k - 3) * 1.65, roof, 0.03, false); sl.rotation.x = -a * 0.7; }
  for (const x of [-27, -9, 9, 27]) box(0.4, 4.6, 0.4, mc('#8a8e98', 0.5, 0.5), x, 14.0, 3.4, roof, 0.05, false);
  // gentle detail: concrete station pier, hoarding
  box(1.2, 9.6, 1.2, conc, 38, 4.8, -4.8, mt, 0.08, false);
}
function simpleBus(g, x, z, ry, liv, label, dest) {
  const b = group(x, 0, z, g); b.rotation.y = ry; const [c1, c2] = liv, L = 11.5, W = 2.5, Hh = 3.2;
  box(L, Hh * 0.9, W, mc(c1, 0.5), 0, 1.0 + Hh * 0.45, 0, b, 0.12); box(L + 0.02, 0.35, W + 0.02, mc(c2, 0.5), 0, 1.5, 0, b, 0.03, false); box(L + 0.3, 0.14, W + 0.2, mc('#e8e8e8', 0.5), 0, 4.1, 0, b, 0.05, false); box(L, 0.4, W, mc('#17101a', 0.6), 0, 0.9, 0, b, 0.05, false);
  for (const sg of [-1, 1]) { const wp = add(new THREE.PlaneGeometry(L - 1.2, 1.0), new THREE.MeshBasicMaterial({map: ctex(512, 64, (c, w, h) => { c.fillStyle = '#26384e'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a8ea4'; for (let i = 0; i < 9; i++) c.fillRect(i * 57 + 4, 5, 48, 54); }), toneMapped: false}), 0, 3.0, sg * (W / 2 + 0.012), b, false); if (sg < 0) wp.rotation.y = Math.PI; }
  add(new THREE.PlaneGeometry(W - 0.3, 1.4), new THREE.MeshBasicMaterial({color: '#26384e', toneMapped: false}), L / 2 + 0.013, 2.9, 0, b, false).rotation.y = Math.PI / 2;
  signBoard(b, dest, L / 2 + 0.02, 4.0, 0, W - 0.4, 0.38, '#101018', '#ffa030', Math.PI / 2, 22);
  for (const sg of [-1, 1]) { ball(0.16, new THREE.MeshBasicMaterial({color: '#fff3c0', toneMapped: false}), L / 2 + 0.03, 1.3, sg * 0.8, b, false); for (const wx of [-3.6, 3.6]) cylZ(0.55, 0.3, mc('#17101a', 0.6), wx, 0.55, sg * (W / 2 - 0.1), b, 18); }
  signBoard(b, label, 0, 1.55, W / 2 + 0.02, 5.5, 0.4, c2, c1, 0, 24); signBoard(b, label, 0, 1.55, -W / 2 - 0.02, 5.5, 0.4, c2, c1, Math.PI, 24);
  for (let i = 0; i < 4; i++) human(b, -3.5 + i * 2.3, 1.2, -0.4 + (i % 2) * 0.7, {kind: i % 3 === 1 ? 'woman' : 'man', id: 130 + i + Math.floor(x), pose: 'sit', seatY: 0.3, item: i % 2 ? 'phone' : undefined, scale: 0.8});
  return b;
}
function busTerminal(g, x0, z0) {   // MGBS-style: building with counters along the north side, numbered bays, canopy, buses nose-in
  const T = group(x0, 0, z0, g), W = 80, steel = mc('#6c7078', 0.5, 0.6);
  box(W, 4.0, 5, mc('#d8cfb8'), W / 2, 2.0, 2.5, T, 0.06); box(W + 1, 0.4, 6, mc('#b8483a'), W / 2, 4.2, 2.7, T, 0.05);
  signBoard(T, 'BUS STATION · బస్ స్టేషన్\nDEPARTURES · బయలుదేరే బస్సులు', W / 2, 6.0, 5.1, 14, 2, '#1f4f9c', '#fff', 0, 50);
  const counters = [['RESERVATION', 'రిజర్వేషన్'], ['ENQUIRY', 'విచారణ'], ['PARCEL', 'పార్శిల్'], ['FOOD COURT', 'భోజనం'], ['TOILETS', 'మరుగుదొడ్లు'], ['WAITING HALL', 'నిరీక్షణ హాల్'], ['TICKETS', 'టికెట్లు'], ['CLOAK ROOM', 'క్లోక్ రూమ్']];
  counters.forEach(([en, te], i) => { const cx = 5 + i * 10; box(5.4, 2.6, 0.2, mc(['#2a5ac8', '#2a9a5a', '#c8342c', '#e0a030'][i % 4], 0.6), cx, 1.7, 5.05, T, 0.03, false); box(3.8, 1.0, 0.1, mc('#17202c', 0.3), cx, 1.9, 5.12, T, 0.02, false); signBoard(T, `${en}\n${te}`, cx, 3.45, 5.15, 4.6, 0.7, '#fff', '#17101a', 0, 22); });
  for (let k = 0; k < 8; k++) { const bx = 5 + k * 10, bays = [['#c8342c', '#f2ead8', 'CITY ORDINARY', 'SECUNDERABAD → UPPAL'], ['#2a9a5a', '#e8f4ea', 'METRO EXPRESS', 'JNTU → KUKATPALLY'], ['#6a3a9a', '#f0d070', 'GARUDA PLUS', 'HYDERABAD → BENGALURU'], ['#2a5aa8', '#f4f0e4', 'PALLE VELUGU', 'MGBS → WARANGAL']][k % 4];
    const dests = [['VIJAYAWADA', 'విజయవాడ'], ['WARANGAL', 'వరంగల్'], ['TIRUPATI', 'తిరుపతి'], ['BENGALURU', 'బెంగళూరు'], ['KARIMNAGAR', 'కరీంనగర్'], ['NIZAMABAD', 'నిజామాబాద్'], ['VISAKHAPATNAM', 'విశాఖపట్నం'], ['CHENNAI', 'చెన్నై']][k];
    signBoard(T, `${k + 1}`, bx - 3.2, 3.6, 9.3, 0.9, 0.9, '#c8342c', '#fff', 0, 60); signBoard(T, `${dests[0]}\n${dests[1]}`, bx, 4.5, 9.3, 4.4, 0.9, '#101018', '#ffa030', 0, 24);
    for (const dx of [-3.2, 3.2]) box(0.05, 0.02, 11, mc('#e8e4dc'), bx + dx, 0.03, 15, T, 0.005, false);   // bay lines
    if (k !== 6) { const bb = simpleBus(T, bx, 16, Math.PI / 2, [bays[0], bays[1]], bays[2], dests[0]); if (k === 7) STAGE.bus7 = bb; if (k === 5) STAGE.bus5 = bb; } else STAGE.bus6 = simpleBus(T, bx, 50, Math.PI / 2, [bays[0], bays[1]], bays[2], dests[0]); }
  STAGE.T = T; const gr = group(0, 0, 0, T); gr.userData.roof = 'st';
  box(W + 2, 0.3, 24, mc('#c9ccd2', 0.5, 0.3), W / 2, 6.4, 12, gr, 0.03); box(W + 2, 0.5, 0.3, mc('#2a6aa8'), W / 2, 6.1, 0, gr, 0.03, false); box(W + 2, 0.5, 0.3, mc('#2a6aa8'), W / 2, 6.1, 24, gr, 0.03, false);
  for (let x = 0; x <= W; x += 10) for (const z of [8.3, 22]) box(0.5, 6.4, 0.5, steel, x, 3.2, z, T, 0.05);
  for (let x = 0; x <= W; x += 5) { box(0.1, 0.1, 24, steel, x, 6.2, 12, gr, 0.01, false); }
  for (let i = 0; i < 40; i++) human(T, 2 + rr(i, 1) * 76, 0.02, 5.7 + rr(i, 2) * 2.6, {kind: ['man', 'woman', 'kid', 'man', 'porter'][i % 5], id: 150 + i, item: ['bag', 'phone', 'satchel', undefined][i % 4]});
  for (let i = 0; i < 9; i++) bench(T, 3 + i * 8.5, 8.6, 0);
  chaiStall(T, 70, 7.2, 0); chaiStall(T, 35, 7.2, 0);
  for (let i = 0; i < 6; i++) { const sg = [3, 3, 5, 7, 9, 3][i]; for (const [c, dx, dz] of [['#c8342c', 0.4, 0], ['#2a6a9a', -0.3, 0.5]]) box(0.8, 0.5, 0.5, mc(c, 0.8), 6 + i * 11 + dx, 0.27, 6.4 + dz, T, 0.06); }
  return T;
}
function ext3(g) {
  const mt = group(0, 0, 84, g); metroExtras(mt);
  { const ap = add(new THREE.PlaneGeometry(90, 26), mat('#ffffff', 0.95, 0, {map: canvasTex(256, 64, (c) => { c.fillStyle = '#a89c8c'; c.fillRect(0, 0, 256, 64); c.fillStyle = 'rgba(230,226,216,.8)'; for (let i = 0; i < 3; i++) c.fillRect(i * 90 + 10, 31, 50, 3); }, [2, 1])}), 75, 0.03, 68, g, false); ap.rotation.x = -Math.PI / 2; const cn = add(new THREE.PlaneGeometry(8, 26), mat('#a89c8c', 0.95), 22, 0.031, 66, g, false); cn.rotation.x = -Math.PI / 2; }
  busTerminal(g, 30, 56);
}
