// The weighing machine that always says 60. Line times come from the owner's recording (pauses), checked syllable by syllable.
// LEAD: the voice starts this much after the picture.
export const LEAD = 0.3;
const RAW = [[0.0, 6.33], [6.77, 9.48], [9.90, 12.55], [12.97, 17.45], [17.91, 21.03], [21.60, 25.89], [26.26, 32.01], [32.43, 38.99], [39.29, 41.73], [42.12, 46.39], [46.65, 50.25], [50.71, 57.57], [57.93, 61.26], [61.52, 66.92], [67.32, 69.11], [69.45, 73.39], [73.72, 77.92], [78.26, 79.98], [80.54, 85.47], [85.91, 88.37], [88.71, 93.29], [93.62, 96.49], [96.83, 98.58], [98.90, 104.14], [104.47, 108.72]];
export const LINES = RAW.map(([a, b]) => [+(a + LEAD).toFixed(2), +(b + LEAD).toFixed(2)]);
export const DURATION = +(LINES[LINES.length - 1][1] + 1.4).toFixed(2);
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => S(n) + (S(n + 1) - S(n)) * f;
const v = (x) => +(x + LEAD).toFixed(2);   // a moment in the recording
export const SUBS = [
  '50 rupees ki konna paadaipoyina weighing machine tho, Suresh nela rojullo 30 velu sampadinchaadu!',
  'Daani meeda evaru ekkinaa choopinchedi okkate... 60 kejeelu.',
  'Enugu ekkinaa aravaiyenaa?!',
  'Asalu em jarigindante, paatha saamaanla kottulo Suresh aa machine choosaadu.',
  'Kottu vaadu "adi paadaipoyindi thammudoo" annaadu.',
  'Suresh kallu merisaayi. "Paadavaledannaa... janaalaki nacche nijam cheptondi."',
  'Marusati roje park gate daggara board pettaadu... "Japan machine. Baruvu choosukondi, 10 rupayale."',
  'Mundugaa 90 kejeela aunty ekkindi. 60 choodagaane kallalo neellu. 10 kaadu, 100 ichindi.',
  'Aunty ki pandage pandaga!',
  'Tharvaatha 40 kejeela bakkodu ekkaadu. "Ammaa, nenu 60 ayyaanu!" ani sweets panchaadu.',
  'Saayanthraaniki line roddu daakaa vellindi. Suresh rate 20 chesaadu.',
  'Appude oka pellilla broker vachaadu. "Ammaayiki 70 kejeela lopu abbaaye kaavaalanta. Maa vaadu 110."',
  'Suresh navvaadu. "5 velu ivvandi. 60 chesi choopisthaa."',
  'Ammaayi vaalla mundu abbaayi machine ekkaadu. 60! Sambandham fix.',
  'Idem vintha dieting raa baaboo!',
  'Kaani engagement roju, abbaayi koorchogaane kurchee virigipoyindi.',
  'Ammaayi naanna Suresh collar pattukunnaadu. "Pada, naa munde choopinchu nee machine!"',
  'Ika nee pani ayipoyindi!',
  'Suresh nemmadigaa annaadu. "Mundu meere ekki choodandi sir. Meeke nammakam kuduruthundi."',
  '95 kejeela aayana ekkaadu. 60.',
  'Aayana ventane bhaarya vaipu thirigaadu. "Choosaavaa! Nenu laavayyaanani rojoo antaavugaa!"',
  'Collar vadilesi, 10 velu ichi machine konesukunnaadu.',
  'Mosapoyinode customer ayyaadaa!',
  'Mari Suresh? Inko paadaipoyina machine konnaadu. Daani meeda evaru ekkinaa 120.',
  'Ippudu daanni gym mundu pettaadu... gym owner nelaki 10 velu isthunnaadu!',
];
export const CUE = {
  // when somebody is being quoted (only then a mouth moves)
  q5: [v(18.91), v(20.55)], q6: [v(22.93), v(25.89)], q10: [v(43.1), v(44.4)], q12: [v(52.65), v(57.57)], q13: [v(59.45), v(61.26)],
  q17: [v(76.07), v(77.92)], q19: [v(82.36), v(85.47)], q21: [v(90.83), v(93.29)],
  step8: v(32.7), see8: v(34.95), give8: v(37.4),
  thin: v(42.4), sweets: v(45.4), twenty: v(48.8),
  broker: v(51.2), kg110: v(56.0),
  step14: v(62.4), sixty14: v(65.1), fix: v(65.95),
  sit: v(71.2), crash: v(72.35),
  grab: v(75.0),
  step20: v(86.2), sixty20: v(88.0),
  money: v(94.4),
  buy2: v(99.9), step24: v(101.9), kg120: v(103.3),
  gymMoney: v(106.5),
  sub: v(107.3),
};
