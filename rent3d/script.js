// Timing for "Suresh's ghost plan: the owner pays the tenant" (Telugu voice). MEASURED from the owner's ElevenLabs mp3 with
// src/te_split.py (script.te.txt), 2026-12-08; the 15/16 boundary moved by hand to the 76.6-77.0 pause (silencedetect). Voice is 96.4 s long.
export const LINES = [[0.0, 4.599], [5.029, 10.101], [10.438, 13.906], [14.404, 18.834], [19.262, 23.3], [23.676, 26.869], [27.297, 31.131], [31.56, 33.874], [34.283, 38.297], [38.709, 45.872], [46.259, 53.194], [53.584, 58.391], [58.831, 64.925], [65.353, 70.382], [70.721, 76.583], [76.989, 82.234], [82.578, 88.376], [88.802, 91.392], [91.824, 96.259]];
export const DURATION = +(LINES[LINES.length - 1][1] + 0.7).toFixed(2);
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => LINES[n - 1][0] + (LINES[n - 1][1] - LINES[n - 1][0]) * f;
// Tenglish subtitles from the owner's script, line N = voice line N
export const SUBS = [
  'Aaru nelaluga rent kattani Suresh ni bayataki genteyadaniki inti owner vacchadu.',
  'Kaani Suresh vesina oke okka plan tho, aa owner rent adagadam maanesi...',
  'ulta Suresh ke nelaki ₹5,000 ivvadam modhalupettadu!',
  'Asalu matter entante... Suresh unde paatha inti owner parama pisinaari.',
  'Prathinela okato thareekhu poddunne 6 AM ke vacchi thalupu baadevadu.',
  'Kaani Suresh daggara aaru nelaluga roopayi ledu.',
  'Inko roju aagithe saamaanlu road meeda padesthadani Suresh ki arthamaindi.',
  'Ika manodu oka crazy plan veshadu.',
  'Owner rent kosam intloki raagaane, Suresh khaali goda vaipu choosthu,',
  '"Ammo! Malli aa thella cheera aavida fan meeda koorchundi! Owner gaaru, ippude mee peru pilusthondi!" ani vanukuthu natinchadu.',
  'Daaniki thodu, mancham kinda daachina bluetooth speaker lonchi sudden ga gajjala sound play chesi, room light on-off cheshadu!',
  'Deyyalante chacchentha bhayapade aa pisinaari owner ki gunde aaginantha panaindi.',
  '"Ayyo ee intlo deyyam undani thelisthe evaru rent ki raaru, naa illu evaru konaru!" ani vanikipoyadu.',
  'Correct ga appude Suresh serious ga, "Sir, aa deyyam nannu em anatledu..."',
  '"kaani nenu illu khaali chesthe direct ga mee intike vasthanandi!" ani pedda bomb veshadu.',
  'Aa maata vinagaane owner Suresh chethulu pattukuni, "Babu, nuvvu assalu illu khaali cheyaku!"',
  '"Rent vaddhu, current bill vaddhu... aa deyyanni ikkade aapi unchinanduku nene neeku nelaki ₹5,000 istha!"',
  'ani akkadikkakkade advance chethilo petteshadu!',
  'Ilanti owner dorikithe nuvvu em chesthavo comment chey, alage subscribe kottu!',
];
// shared moments (the picture and the sound both use these)
export const CUE = {
  burst: 0.5, flash: at(2, 0.45), cash: at(2, 0.7), fan3: at(3, 0.2),
  rewind: S(4), calendar: at(5, 0.15), bang: at(5, 0.6), pockets: at(6, 0.25), moth: at(6, 0.45),
  bulb: at(8, 0.25), enter: at(9, 0.1), point: at(10, 0.05), talk10: [at(10, 0.02), at(10, 0.8)],
  tap: at(11, 0.3), gajja: at(11, 0.42), strobe: [at(11, 0.62), at(12, 0.25)], jump: at(12, 0.18),
  talk13: [at(13, 0.0), at(13, 0.8)], lean: at(14, 0.35), talk14: [at(14, 0.45), at(14, 1.0)], talk15: [at(15, 0.0), at(15, 0.68)],
  house: at(15, 0.55), freeze: at(15, 0.8), grab: at(16, 0.25), talk16: [at(16, 0.55), at(16, 1.0)], talk17: [at(17, 0.0), at(17, 1.0)],
  deal: at(17, 0.15), give: at(18, 0.2), shades: at(18, 0.7), wink: at(19, 0.25), sub: at(19, 0.35), bell: at(19, 0.55),
};
