// Timing for "Free biryani" (Telugu voice). MEASURED from the owner's ElevenLabs mp3 (te_split.py regions), 2026-12-07.
export const AK = [33, 31, 41, 23, 27, 29, 22, 21, 33, 37, 32, 27, 34, 34, 29, 48];                 // aksharas per line (speech length proxy)
export const LINES = [[0.0, 6.609], [7.05, 11.183], [11.549, 19.746], [19.911, 25.146], [25.565, 30.363], [30.743, 36.181], [36.582, 40.46], [40.872, 44.485], [44.865, 51.11], [51.523, 57.84], [58.025, 65.391], [65.767, 70.317], [70.7, 76.669], [77.055, 82.95], [83.327, 88.98], [89.339, 97.228]];
export const DURATION = +(LINES[LINES.length - 1][1] + 0.8).toFixed(2);   // voice ends 97.23
// the part of each line that is quoted speech (fractions of the line); mouths move only there
export const QUOTE = {"3": [0.71, 1.0], "8": [0.0, 1.0], "9": [0.52, 0.91], "10": [0.22, 0.92], "13": [0.0, 1.0], "14": [0.0, 1.0], "16": [0.21, 0.4]};
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => LINES[n - 1][0] + (LINES[n - 1][1] - LINES[n - 1][0]) * f;   // time at a fraction of line n
// 0..1 mouth opening while a quoted part of line n is being spoken
export const talk = (n, t) => { const q = QUOTE[n]; if (!q) return 0; const a = at(n, q[0]), b = at(n, q[1]); if (t < a || t > b) return 0; return 0.3 + 0.7 * Math.abs(Math.sin((t - a) * 15)); };
