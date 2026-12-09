/* ===== ROUND 2: station architecture (portico, tower, bilingual signs, trusses, LED boards, water booths, toilets, waiting room, parcel) ===== */
function waterBooth(g, x, z) {
  const b = group(x, PT, z, g); box(2.6, 2.4, 1.0, mc('#2a6aa8', 0.6), 0, 1.2, 0, b, 0.06); box(2.8, 0.12, 1.2, mc('#c9ccd2'), 0, 2.45, 0, b, 0.03);
  for (let i = 0; i < 4; i++) { cyl(0.04, 0.04, 0.25, mc('#c8ccd4', 0.3, 0.8), -0.9 + i * 0.6, 1.1, -0.55, b, 8).rotation.x = 1.2; box(0.5, 0.1, 0.3, mc('#b8bcc4', 0.3, 0.8), -0.9 + i * 0.6, 0.85, -0.6, b, 0.02, false); }
  signBoard(b, 'DRINKING WATER\nతాగునీరు', 0, 2.9, -0.62, 2.4, 0.7, '#1f6ab8', '#fff', Math.PI, 28);
  for (let i = 0; i < 3; i++) cyl(0.07, 0.07, 0.24, new THREE.MeshStandardMaterial({color: '#a8d8f0', transparent: true, opacity: 0.8}), 1.1 + i * 0.0, 1.1 + i * 0.28, -0.55, b, 8);
  human(b, -0.4, 0, -1.7, {kind: 'woman', id: 31, item: 'cup'}); human(b, 0.6, 0, -1.6, {kind: 'kid', id: 33}); decorWaterBooth(b);
}
function toiletBlock(g, x, z) {
  const t = group(x, PT, z, g); box(5.5, 3.0, 3, mc('#c9c4b8'), 0, 1.5, 0, t, 0.06); box(5.8, 0.2, 3.3, mc('#8a8e98'), 0, 3.1, 0, t, 0.03);
  for (const dx of [-1.4, 1.4]) { box(1.1, 2.3, 0.1, mc(dx < 0 ? '#2a6aa8' : '#c8342c', 0.6), dx, 1.15, -1.55, t, 0.03, false); human(t, dx, 0, -2.3, {kind: dx < 0 ? 'man' : 'woman', id: 40 + dx}); }
  signBoard(t, 'TOILETS · మరుగుదొడ్లు', 0, 2.9, -1.58, 3.2, 0.5, '#1f4f9c', '#fff', Math.PI, 26); signBoard(t, 'GENTS', -1.4, 2.4, -1.6, 0.9, 0.3, '#fff', '#17101a', Math.PI, 20); signBoard(t, 'LADIES', 1.4, 2.4, -1.6, 0.9, 0.3, '#fff', '#c8342c', Math.PI, 20); decorToilet(t);
}
function waitingRoom(g, x, z) {
  const w = group(x, PT, z, g); box(7, 0.2, 3.2, mc('#8e8a82'), 0, 0.1, 0, w, 0.02); for (const dx of [-3.4, 3.4]) box(0.2, 3, 3.2, mc('#c9c4b8'), dx, 1.5, 0, w, 0.03); box(7.2, 0.2, 3.4, mc('#8a8e98'), 0, 3.1, 0, w, 0.03); box(7, 3, 0.2, mc('#c9c4b8'), 0, 1.5, 1.5, w, 0.03);
  box(7, 1.6, 0.06, new THREE.MeshStandardMaterial({color: '#9ac8e8', transparent: true, opacity: 0.45, roughness: 0.2}), 0, 1.7, -1.55, w, 0.01, false);
  signBoard(w, 'WAITING ROOM · నిరీక్షణ గది', 0, 2.75, -1.62, 4.4, 0.5, '#1f4f9c', '#fff', Math.PI, 26);
  for (let i = 0; i < 3; i++) { box(1.6, 0.08, 0.5, mc('#5a3a22'), -2.2 + i * 2.2, 0.55, 0.9, w, 0.02); human(w, -2.4 + i * 2.2, 0.0, 0.95, {pose: 'sit', kind: ['woman', 'man', 'kid'][i], id: 50 + i, seatY: 0.55, item: ['phone', undefined, undefined][i]}); }
  box(0.8, 0.5, 0.5, mc('#8a4a2a'), 1.8, 0.45, 0.2, w, 0.05); box(0.6, 0.4, 0.4, mc('#2a4a8a'), 2.4, 0.4, 0.4, w, 0.05); decorWaiting(w);
}
function parcelOffice(g, x, z) {
  const p = group(x, PT, z, g); for (let i = 0; i < 9; i++) box(0.9 + (i % 3) * 0.2, 0.6, 0.7, mc(['#c8a878', '#d8c098', '#a88858'][i % 3], 0.9), (i % 3) * 1.1, 0.3 + Math.floor(i / 3) * 0.6, Math.floor(i / 3) * 0.1, p, 0.05);
  signBoard(p, 'PARCEL OFFICE\nపార్శిల్ కార్యాలయం', 1.1, 2.6, 0.3, 2.6, 0.7, '#7a4a1a', '#fff', Math.PI, 22); cyl(0.05, 0.05, 2.5, mc('#6c7078'), -0.4, 1.25, 0.6, p, 8); cyl(0.05, 0.05, 2.5, mc('#6c7078'), 2.6, 1.25, 0.6, p, 8);
  human(p, 3.4, 0, -0.8, {kind: 'porter', id: 60, item: 'none'}); decorParcel(p);
}
function trusses(g) {
  const gr = group(0, 0, 0, g), steel = mc('#6c7078', 0.5, 0.6); gr.userData.roof = 'st';
  for (const [z0, z1] of [[-17, -12], [-8, -2], [2, 14]]) { const zc = (z0 + z1) / 2, w = z1 - z0; for (let x = -76; x <= 66; x += 6) { box(0.1, 0.1, w, steel, x, 4.85, zc, gr, 0.01, false); for (const s of [-1, 1]) { const d = box(0.08, 0.08, Math.hypot(w / 2, 0.45), steel, x, 5.07, zc + s * w / 4, gr, 0.01, false); d.rotation.x = s * Math.atan2(0.45, w / 2); } } box(143, 0.1, 0.1, steel, -5, 4.8, (z0 + z1) / 2, gr, 0.01, false); }
}
function ledBoards(g) {
  for (const [z, pf] of [[-14.5, 1], [-5, 2], [8, 3]]) for (const x of [-44, 6]) { signBoard(g, `ENGINE ➜ A1 B2 B1 S3 S2 S1 GS GS\nPLATFORM ${pf} · COACH POSITION`, x, 3.7, z - 0.55, 4.6, 0.75, '#101018', '#ffa030', Math.PI, 22); signBoard(g, `ENGINE ➜ A1 B2 B1 S3 S2 S1 GS GS\nPLATFORM ${pf} · COACH POSITION`, x, 3.7, z + 0.55, 4.6, 0.75, '#101018', '#ffa030', 0, 22); }
  for (const x of [-70, -50, -20]) { signBoard(g, 'రైలు రాక · TRAIN ARRIVAL\n17031 · HYDERABAD EXPRESS · 10:45 · PF 4 · ON TIME', x, 5.8, 14.6, 5.2, 1.1, '#101018', '#7aff90', Math.PI, 22); }
}
function ext2(g) {
  const bz = 20; waterBooth(g, -10, -14.5 - 1.8); waterBooth(g, 28, 8); toiletBlock(g, 60, 11); toiletBlock(g, -85, -14.5 + 1.6); waitingRoom(g, 12, 12); parcelOffice(g, -52, 12.5); trusses(g); ledBoards(g);
  // the building: tower sign, portico on the forecourt side, bilingual signs on the platform side, an enquiry hall and a station master's room
  const sb = group(-35, 0, bz, g);
  for (const sg of [-1, 1]) signBoard(sb, 'SECUNDERABAD\nసికింద్రాబాద్\nSOUTH CENTRAL RAILWAY', 0, 10.6, sg * 2.1, 9, 3.4, '#1f4f9c', '#fff', sg < 0 ? Math.PI : 0, 46);
  for (const cx of [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5]) { cyl(0.4, 0.45, 6.5, mc('#e8e0cc', 0.7), cx, 3.25, 9, sb, 16); box(1.1, 0.3, 1.1, mc('#c8bca0'), cx, 6.6, 9, sb, 0.05, false); }
  box(22, 0.9, 4.6, mc('#d8c8a0'), 0, 7.1, 7.2, sb, 0.08); box(23, 0.25, 5.2, mc('#a8483a'), 0, 7.7, 7.2, sb, 0.05); box(23, 0.5, 4, mc('#b8aa88'), 0, 0.25, 8.3, sb, 0.03);
  for (const i of [0, 1, 2]) box(23, 0.14, 0.6 - i * 0.12, mc('#c8bca0'), 0, 0.5 + i * 0.12, 10.3 + i * 0.7, sb, 0.01, false);
  signBoard(sb, 'ENTRANCE · ప్రవేశ ద్వారం', 0, 7.1, 9.55, 7, 0.75, '#1f4f9c', '#fff', 0, 34); signBoard(sb, 'ENQUIRY · విచారణ', -12, 6.4, 5.12, 3, 0.6, '#1f9a4a', '#fff', 0, 28);
  for (const [x, t] of [[-17, 'ENQUIRY\nరైల్వే విచారణ'], [-9, 'WAITING ROOM\nనిరీక్షణ గది'], [9, 'PARCEL OFFICE\nపార్శిల్ కార్యాలయం'], [17, 'EXIT\nబయటకు వెళ్లే మార్గం']]) signBoard(sb, t, x, 7.45, -5.12, 3.6, 0.8, '#1f9a4a', '#fff', Math.PI, 24);
  box(4, 3, 0.1, mc('#a8c8e8', 0.3), 14, 3.2, -5.06, sb, 0.02, false); signBoard(sb, 'STATION MASTER\nస్టేషన్ మాస్టర్', 14, 4.9, -5.12, 3.4, 0.7, '#7a1a14', '#fff', Math.PI, 22);
  // forecourt people climbing the steps
  for (let i = 0; i < 8; i++) human(sb, -8 + rr(i, 1) * 16, 0.5, 10.4 + rr(i, 2) * 2, {kind: ['man', 'woman', 'kid', 'man'][i % 4], id: 70 + i, item: ['bag', 'phone', undefined][i % 3]});
}
