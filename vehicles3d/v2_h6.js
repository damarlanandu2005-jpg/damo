/* ===== DETAIL PASS for station props (rounds 2-5): called from the original builders ===== */
const bin = (g, x, y, z, col = '#2a6a3a') => { cyl(0.22, 0.18, 0.55, mc(col, 0.6), x, y + 0.28, z, g, 12); cyl(0.24, 0.24, 0.05, mc('#17101a', 0.6), x, y + 0.58, z, g, 12); box(0.12, 0.1, 0.02, mc('#f4f0e4'), x, y + 0.4, z - 0.2, g, 0.005, false); };
const handle = (g, x, y, z) => { cyl(0.025, 0.025, 0.22, mc('#c8ccd4', 0.3, 0.9), x, y, z, g, 6); };
const grille = (g, x, y, z, w, h, n = 6) => { for (let i = 0; i < n; i++) box(0.02, h, 0.02, mc('#8a8e98', 0.4, 0.7), x - w / 2 + (i + 0.5) * w / n, y, z, g, 0.003, false); box(w, 0.03, 0.03, mc('#8a8e98', 0.4, 0.7), x, y + h / 2, z, g, 0.003, false); box(w, 0.03, 0.03, mc('#8a8e98', 0.4, 0.7), x, y - h / 2, z, g, 0.003, false); };
function decorTicket(tc) {
  for (const [i, wx] of [-2.2, 0, 2.2].entries()) { grille(tc, wx, 1.9, -0.7, 1.3, 0.9, 7); signBoard(tc, String(i + 1), wx, 2.55, -0.64, 0.34, 0.26, '#c8342c', '#fff', Math.PI, 24); box(0.5, 0.12, 0.04, emis('#ff3a2a'), wx + 0.45, 2.55, -0.64, tc, 0.01, false); box(0.5, 0.35, 0.05, mc('#17101a'), wx - 0.4, 1.15, -0.66, tc, 0.02, false); }
  signBoard(tc, 'FARE CHART\nకిరాయి పట్టిక', 3.0, 2.0, -0.64, 0.9, 1.0, '#f4f0e4', '#17101a', Math.PI, 14); signBoard(tc, 'NO ENTRY\nఎంట్రీ లేదు', -3.0, 2.0, -0.64, 0.9, 0.7, '#c8342c', '#fff', Math.PI, 14); bin(tc, 3.3, 0, -1.8);
}
function decorToilet(t) {
  for (const dx of [-1.4, 1.4]) { handle(t, dx + 0.35, 1.1, -1.62); grille(t, dx, 2.55, -1.56, 0.9, 0.18, 5); box(0.28, 0.28, 0.03, mc(dx < 0 ? '#fff' : '#c8342c'), dx, 1.9, -1.63, t, 0.01, false); }
  box(0.8, 0.12, 0.45, mc('#e8e8ec', 0.3), 0, 0.85, -1.8, t, 0.04); cyl(0.04, 0.04, 0.5, mc('#c8ccd4', 0.3, 0.8), 0, 0.55, -1.95, t, 8); cyl(0.03, 0.03, 0.2, mc('#c8ccd4', 0.3, 0.8), 0, 1.05, -1.8, t, 8); bin(t, 2.3, 0, -1.9);
  for (let i = 0; i < 3; i++) cyl(0.03, 0.03, 3.0, mc('#8a8e98', 0.4, 0.8), 2.65 + i * 0.001, 1.5, 0.5 + i * 0.3, t, 6);   // pipes on side
}
function decorWaterBooth(b) {
  box(2.4, 0.08, 0.5, mc('#8a8e98', 0.3, 0.8), 0, 0.8, -0.7, b, 0.02, false); for (let i = 0; i < 4; i++) { cyl(0.05, 0.05, 0.1, mc('#c8342c', 0.5), -0.9 + i * 0.6, 1.0, -0.62, b, 8); box(0.34, 0.04, 0.12, mc('#c8ccd4', 0.3, 0.8), -0.9 + i * 0.6, 0.76, -0.62, b, 0.01, false); }
  cyl(0.08, 0.08, 0.2, mc('#c8ccd4', 0.3, 0.8), 1.0, 1.55, -0.55, b, 8); bin(b, -1.5, 0, -0.9, '#2a5ac8'); grille(b, 0.5, 1.9, -0.55, 1.0, 0.3, 8);
}
function decorWaiting(w) {
  for (const dx of [-1.6, 1.6]) { cyl(0.04, 0.04, 0.3, mc('#8a8e98', 0.4, 0.7), dx, 2.9, 0, w, 6); for (let k = 0; k < 3; k++) { const bl = box(0.6, 0.03, 0.12, mc('#e8e8e0', 0.6), dx + Math.cos(k * 2.1) * 0.3, 2.74, Math.sin(k * 2.1) * 0.3, w, 0.005, false); bl.rotation.y = -k * 2.1; } }
  clockFace(w, 0, 2.5, 1.38, Math.PI); signBoard(w, 'NOTICE\nసూచన', -2.6, 1.9, 1.38, 1.0, 1.0, '#f4f0e4', '#17101a', Math.PI, 14); for (const wx of [-1.7, 0, 1.7]) box(0.04, 1.6, 0.04, mc('#8a8e98', 0.4, 0.7), wx, 1.7, -1.56, w, 0.005, false); bin(w, -3.0, 0.2, -1.2); box(1.0, 0.9, 0.5, mc('#8a4a2a', 0.8), 2.9, 0.55, 0.9, w, 0.06); box(0.9, 0.04, 0.04, mc('#17101a'), 2.9, 1.02, 0.9, w, 0.005, false);
}
function decorParcel(p) {
  box(1.4, 0.25, 1.4, mc('#3a3a42', 0.5), 4.2, 0.12, 0.2, p, 0.03); cyl(0.5, 0.5, 0.1, mc('#c8ccd4', 0.4, 0.7), 4.2, 0.32, 0.2, p, 16); box(0.3, 0.7, 0.3, mc('#3a3a42', 0.5), 4.2, 0.7, 0.9, p, 0.03); box(0.5, 0.3, 0.05, mc('#2a2a30'), 4.2, 1.2, 0.9, p, 0.02, false);   // weighing scale
  for (let i = 0; i < 3; i++) { const s = cyl(0.3, 0.35, 0.55, mc(['#c8b898', '#b8a888', '#d8c8a8'][i], 0.95), -1.2 - i * 0.5, 0.28, 0.4 + i * 0.1, p, 10); ball(0.17, mc('#c8b898', 0.95), -1.2 - i * 0.5, 0.58, 0.4 + i * 0.1, p, false); }   // sacks
  for (let i = 0; i < 4; i++) box(0.04, 0.02, 1.0, mc('#8a4a2a'), (i % 3) * 1.1, 1.4 + Math.floor(i / 3) * 0.1, 0.1, p, 0.005, false); signBoard(p, 'WEIGHT\nబరువు', 4.2, 1.75, 0.95, 0.8, 0.5, '#f4f0e4', '#17101a', Math.PI, 14);
}
function decorChai(st) {
  cyl(0.2, 0.2, 0.55, mc('#c8342c', 0.5), 1.05, 0.28, -0.1, st, 12); cyl(0.07, 0.07, 0.1, mc('#17101a'), 1.05, 0.58, -0.1, st, 8); ball(0.12, new THREE.MeshBasicMaterial({color: '#ffb02a', toneMapped: false}), -0.8, 1.34, 0.1, st, false);
  signBoard(st, 'CHAI 10\nBISCUIT 5', 1.05, 1.7, -0.5, 0.9, 0.55, '#f4f0e4', '#7a1a14', Math.PI, 18); for (let i = 0; i < 5; i++) box(0.14, 0.2, 0.02, mc(['#e8302a', '#f0c030', '#2a9a5a'][i % 3], 0.6), -1.1 + i * 0.25, 2.3, -0.55, st, 0.005, false); bin(st, -1.7, 0, 0.5);
}
function decorBench(b) { for (let i = 0; i < 4; i++) box(1.8, 0.02, 0.1, mc('#4a2a16'), 0, 0.485, -0.17 + i * 0.12, b, 0.005, false); for (const dx of [-0.88, 0.88]) box(0.06, 0.04, 0.45, mc('#3a3a40', 0.5, 0.6), dx, 0.72, -0.05, b, 0.01, false); for (let i = 0; i < 3; i++) box(1.8, 0.02, 0.1, mc('#4a2a16'), 0, 0.62 + i * 0.12, -0.25, b, 0.005, false); }
function decorTrolley(t) { box(0.06, 0.04, 0.9, mc('#8a8e98', 0.4, 0.7), 0.95, 1.3, 0, t, 0.01, false); for (let i = 0; i < 5; i++) box(1.8, 0.03, 0.04, mc('#2a2a30'), 0, 0.51, -0.3 + i * 0.15, t, 0.005, false); box(0.3, 0.16, 0.02, mc('#c8342c'), 0.9, 1.0, 0.41, t, 0.005, false); }
function decorFront(sb) {   // forecourt-side facade of the station building: plinth, string courses, arched windows with frames/sills/shutters, pilasters, ACs, lamps, notice boards, flags
  const cream = mc('#efe0bc', 0.9), red = mc('#a8483a'), dark = mc('#2a3a4a', 0.3, 0.2), glassM = mat('#7aa0c0', 0.15, 0.3);
  box(44.4, 0.7, 0.5, mc('#a8a498', 0.95), 0, 0.35, 5.2, sb, 0.04, false); box(44.3, 0.35, 0.4, cream, 0, 4.2, 5.15, sb, 0.04, false); box(44.3, 0.3, 0.4, cream, 0, 8.1, 5.15, sb, 0.04, false);   // plinth + string courses + cornice
  for (let i = -11; i <= 11; i++) { if (Math.abs(i * 2) < 8) continue; const x = i * 1.9;
    for (const [y, h] of [[2.4, 2.6], [6.1, 2.4]]) { box(1.2, h, 0.12, dark, x, y, 5.06, sb, 0.03, false); box(1.0, h - 0.3, 0.05, glassM, x, y, 5.12, sb, 0.01, false); box(0.05, h - 0.3, 0.06, cream, x, y, 5.15, sb, 0.005, false); box(1.5, 0.14, 0.3, cream, x, y - h / 2 - 0.05, 5.15, sb, 0.02, false); box(1.4, 0.18, 0.2, cream, x, y + h / 2 + 0.05, 5.12, sb, 0.02, false);   // window, mullion, sill, lintel
      if (y > 5) { box(0.4, h - 0.2, 0.05, mc('#3a7a5a', 0.7), x - 0.8, y, 5.1, sb, 0.01, false); box(0.4, h - 0.2, 0.05, mc('#3a7a5a', 0.7), x + 0.8, y, 5.1, sb, 0.01, false); } }
    if (i % 3 === 0) { box(0.7, 0.55, 0.5, mc('#e8e8e4', 0.6), x + 0.2, 7.4, 5.3, sb, 0.06, false); box(0.5, 0.05, 0.02, mc('#6a6e78'), x + 0.2, 7.45, 5.56, sb, 0.005, false); } }
  for (const x of [-21.5, -14, -8.5, 8.5, 14, 21.5]) { box(0.7, 8, 0.4, cream, x, 4.1, 5.15, sb, 0.05, false); box(0.9, 0.3, 0.5, red, x, 8.2, 5.2, sb, 0.04, false); }   // pilasters
  for (const x of [-16, -11, 11, 16]) { cyl(0.05, 0.05, 0.6, mc('#3a3a40', 0.5, 0.6), x, 3.5, 5.35, sb, 6); ball(0.16, new THREE.MeshBasicMaterial({color: '#ffe9a0', toneMapped: false}), x, 3.2, 5.4, sb, false); }
  signBoard(sb, 'NOTICE · సూచన', -17, 2.0, 5.2, 1.8, 1.2, '#f4f0e4', '#17101a', 0, 18); signBoard(sb, 'ENQUIRY · విచారణ', 17, 2.0, 5.2, 2.2, 0.8, '#1f4f9c', '#fff', 0, 20);
  cyl(0.05, 0.05, 4, mc('#6c7078', 0.5, 0.6), -4.5, 11, 3.2, sb, 6); { const fl = box(1.6, 1.0, 0.03, mc('#e88a2a', 0.8), -3.7, 12.6, 3.2, sb, 0.005, false); box(1.6, 0.34, 0.035, mc('#f4f0e4'), -3.7, 12.6, 3.2, sb, 0.005, false); box(1.6, 0.34, 0.03, mc('#2a9a5a'), -3.7, 12.26, 3.2, sb, 0.005, false); }   // flag
}
function decorShop(g, x, z, facing, h, i) {   // shutter slats, shop window, price board, lamp, AC, balcony rail, upper-floor window frames
  const zf = z - facing * 3.58, sd = -facing;
  for (let k = 0; k < 9; k++) box(5.0, 0.04, 0.03, mc('#6a6e78', 0.6, 0.4), x, 0.35 + k * 0.28, zf, g, 0.005, false);   // shutter slats
  box(0.3, 2.9, 0.06, mc('#4a4e58', 0.5, 0.6), x - 2.65, 1.45, zf, g, 0.01, false); box(0.3, 2.9, 0.06, mc('#4a4e58', 0.5, 0.6), x + 2.65, 1.45, zf, g, 0.01, false);
  box(0.9, 0.7, 0.4, mc('#e8e8e4', 0.6), x + 2.0, 6.2, zf - facing * 0.25, g, 0.06, false); box(5.6, 0.1, 0.6, mc('#9a968e'), x, 6.3, zf - facing * 0.3, g, 0.02, false);   // AC + sill band
  for (let k = 0; k < 7; k++) box(0.04, 0.5, 0.04, mc('#6a6e78'), x - 2.5 + k * 0.83, 6.65, zf - facing * 0.55, g, 0.005, false); box(5.6, 0.05, 0.05, mc('#6a6e78'), x, 6.9, zf - facing * 0.55, g, 0.005, false);   // balcony rail
  const lamp = ball(0.14, new THREE.MeshBasicMaterial({color: '#fff3c0', toneMapped: false}), x - 1.8, 4.1, zf - facing * 0.3, g, false); cyl(0.03, 0.03, 0.4, mc('#3a3a40'), x - 1.8, 3.9, zf - facing * 0.15, g, 6);
  box(0.8, 0.9, 0.03, mc('#f4f0e4'), x + 1.9, 1.6, zf - facing * 0.04, g, 0.005, false);
}
function platformEnds(g, z0, z1, x0, x1) {   // sloped end ramps, cross-fencing, end boards, lamps and a hand-rail at both ends of a platform
  const zc = (z0 + z1) / 2, w = z1 - z0, conc = mc('#a8a8a0', 0.95), yel = mc('#e8c82a', 0.6), rail = mc('#e8e8e4', 0.5, 0.2);
  for (const [x, sg] of [[x0, -1], [x1, 1]]) {
    const rp = box(7, 0.35, w - 0.4, conc, x + sg * 3.5, PT / 2 + 0.0, zc, g, 0.04, false); rp.rotation.z = -sg * Math.atan2(PT, 7) * 1.0; rp.position.y = PT / 2 - 0.05;   // sloped ramp down to track level
    for (let i = 0; i < 4; i++) { box(0.12, 1.1, 0.12, rail, x + sg * (0.3 + i * 1.6), PT + 0.55 - i * 0.14, zc + w / 2 - 0.2, g, 0.01, false); box(0.12, 1.1, 0.12, rail, x + sg * (0.3 + i * 1.6), PT + 0.55 - i * 0.14, zc - w / 2 + 0.2, g, 0.01, false); }
    for (const dz of [-w / 2 + 0.2, w / 2 - 0.2]) { const r = box(6.2, 0.07, 0.07, rail, x + sg * 3.3, PT + 1.0 - 0.3, zc + dz, g, 0.005, false); r.rotation.z = -sg * 0.1; }
    box(0.1, 1.2, w, mc('#c8342c', 0.6), x + sg * 7, 0.7, zc, g, 0.02, false); for (let k = 0; k < 4; k++) box(0.12, 1.2, 0.5, yel, x + sg * 7.01, 0.7, zc - w / 2 + 0.7 + k * (w - 1.4) / 3, g, 0.01, false).rotation.y = 0;   // red-yellow end barrier
    signBoard(g, 'END OF PLATFORM\nప్లాట్‌ఫాం ముగింపు', x + sg * 0.8, PT + 2.4, zc, 2.4, 0.9, '#c8342c', '#fff', sg > 0 ? -Math.PI / 2 : Math.PI / 2, 18);
  }
}
