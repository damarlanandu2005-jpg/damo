// Camera path of the narrated film (vertical 9:16). One continuous take, no cuts. Each key: film time (s), position,
// look-at, vertical field of view. The times follow the voice (see captions.json): slow while something is being named,
// quick between subjects.
export const T0 = 11;   // film seconds before the story clock starts
export const KEYS = [
  // silent opening, then "please do not skip"
  [0, [128, 82, 104], [20, 0, -14], 60], [2, [76, 56, 100], [14, 2, -14], 62], [6.5, [14, 30, 66], [0, 5, -10], 62], [11, [-14, 7.5, 22], [0, 4, 0], 68], [14.6, [8, 5.4, 21], [-4, 3, 2], 70],
  // "if you can write stories and give voice"
  [18.5, [13, 4.4, 17], [-3, 2.4, 0], 70], [22, [3, 8, 22.5], [0, 6, -6], 68], [25.8, [-30, 26, 54], [4, 4, -12], 64],
  // "do you see this city": houses, roads, trees, kites
  [28.4, [-46, 32, 56], [6, 0, -14], 62], [30.8, [-20, 23, 38], [-6, 16, -40], 66], [33, [-2, 14, 40], [0, 8, -6], 66],
  // railway station: front, domes and clock, fountain, then in through the arch to the ticket queue
  [34.6, [-3, 9, 30], [0, 8, -5], 68], [36.1, [-7, 11, 19], [0, 11.5, -4], 68], [37.2, [4, 5, 19], [0, 2.4, 6], 70],
  [38.6, [0.1, 3.1, 3.4], [-6, 2, -7], 72], [39.6, [-0.4, 3.4, -2.6], [-13, 1.5, -7.5], 72], [41, [-6.2, 3.7, -4.6], [-14.5, 1.3, -7.4], 70], [42.1, [-8.6, 3.6, -4.8], [-15.4, 1.3, -6.8], 68],
  // platforms: tea, tiffin, books, hot tea
  [43.1, [-0.4, 3.3, -6.4], [-2, 1.8, -15], 70], [43.6, [0, 2.6, -10.4], [-5, 1.7, -13], 70], [44.2, [-3.6, 2.5, -16.7], [-8.2, 1.5, -11.6], 68], [45, [3.8, 2.45, -17.2], [8.2, 1.5, -11.6], 68], [45.9, [11.4, 2.45, -17.2], [15.4, 1.5, -11.6], 68],
  [47.6, [-4.4, 2.45, -17.2], [-8.2, 1.4, -11.6], 66], [49.4, [-5.6, 2.45, -17.1], [-8.2, 1.45, -11.5], 62],
  // the express, people getting down and on, waving
  [50.9, [-3, 2.5, -17.25], [8, 2, -19.4], 72], [52.9, [3, 2.55, -17.25], [15, 1.2, -18.4], 72], [54.2, [6.4, 2.5, -17.25], [13, 1.4, -17.3], 66], [55.2, [7.8, 2.55, -17.3], [13.6, 1.4, -17.3], 64], [55.9, [11.5, 8.6, -19], [14, 1.5, -31], 70],
  // the other train, the goods train
  [56.8, [33, 11.5, -23], [10, 1.5, -38], 68], [57.8, [31, 12, -37], [6, 1.5, -52], 68], [60.2, [14, 10, -41], [-18, 1, -52], 68],
  // metro: up to the pillars, the escalators, road below and metro above
  [62.3, [22, 9.8, -35], [54, 12, -14], 70], [65.4, [37, 9.4, -43], [54, 10.5, -24], 70], [66.6, [40, 13.5, -17], [53, 9, -2], 70], [68, [39, 10.5, 5], [50, 9, -5], 70], [70, [38, 5, 20], [55, 8.5, 12], 72], [70.6, [54.5, 5.8, 21], [80, 3, 2], 72], [71.15, [61, 10, 23.5], [85, 2, 0], 72],
  // bus station
  [71.8, [67, 11, 22.5], [86, 1, -4], 70], [73.2, [88, 6.5, 14], [86, 1.5, -2], 70], [74.4, [99, 4.2, 10], [88, 1.4, 12], 70], [76, [100, 5.2, 0.5], [84, 1.4, -4], 70], [77.2, [94, 8.6, 12], [85, 1.4, 0], 70], [78.2, [80, 7, 15], [90, 1.6, 3], 70], [80, [73, 6.5, 13], [88, 3, -10], 70],
  // road, carts, small things
  [81.2, [50, 5.5, 23], [28, 1, 17.5], 70], [82.3, [17, 4, 14], [12.4, 1.3, 9.6], 70], [83.4, [-6.6, 3.7, 10], [-10.8, 1.2, 4.8], 70], [85.2, [-12, 3.4, 9.5], [-18, 1, 3], 68], [86.8, [0.5, 4.4, 17], [0, 1.4, 7], 68],
  // "this is only version one": rise
  [89.4, [14, 8.5, 28], [-2, 6, -4], 68], [92, [30, 17, 42], [4, 3, -10], 64], [95.4, [58, 34, 58], [10, 0, -14], 62],
  // the whole city once round, and home to the station for "thank you"
  [98, [18, 40, 82], [12, 0, -16], 62], [100.4, [-52, 38, 62], [8, 0, -18], 62], [102.4, [-66, 30, 30], [2, 2, -14], 64], [104.8, [-12, 14, 46], [0, 7, -6], 66], [108.5, [0, 9.5, 36], [0, 7, -5], 66],
];
export const DURATION = KEYS.at(-1)[0];
// Hermite through the keys. The speed through a key is capped by the slower of its two sides, so the camera never swings
// past a key into a wall when a quick move meets a slow one.
const tangents = (col) => KEYS.map((k, i) => {
  if (i === 0 || i === KEYS.length - 1) return col(k).map(() => 0);
  const a = KEYS[i - 1], b = KEYS[i + 1], va = col(k).map((v, j) => (v - col(a)[j]) / (k[0] - a[0])), vb = col(b).map((v, j) => (v - col(k)[j]) / (b[0] - k[0]));
  const m = va.map((v, j) => (v + vb[j]) / 2), len = Math.hypot(...m), cap = 1.6 * Math.min(Math.hypot(...va), Math.hypot(...vb));
  return len > cap && len > 0 ? m.map((v) => v * cap / len) : m;
});
const COLS = [(k) => k[1], (k) => k[2], (k) => [k[3]]], TAN = COLS.map(tangents);
export function CAM(t) {
  t = Math.max(0, Math.min(DURATION, t)); let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const A = KEYS[i], B = KEYS[i + 1], h = B[0] - A[0], u = (t - A[0]) / h, u2 = u * u, u3 = u2 * u;
  const [pos, look, fov] = COLS.map((col, c) => col(A).map((p0, j) => (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * TAN[c][i][j] * h + (-2 * u3 + 3 * u2) * col(B)[j] + (u3 - u2) * TAN[c][i + 1][j] * h));
  return {pos, look, fov: fov[0]};
}
