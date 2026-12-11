// Timing for "Suresh's fake sleep for the window seat" (Telugu voice). MEASURED from the owner's ElevenLabs mp3 with
// src/te_split.py (script.te.txt), 2026-12-08; lines 5-7 corrected by hand from silencedetect pauses. Voice is 90.1 s long.
export const LINES = [[0.0, 4.871], [5.394, 12.054], [12.483, 19.415], [19.954, 25.673], [26.212, 32.03], [32.515, 38.044], [38.593, 44.862], [45.37, 50.003], [50.44, 54.923], [55.165, 57.676], [58.19, 63.744], [64.214, 66.666], [67.072, 70.53], [70.956, 76.706], [77.091, 82.203], [82.667, 86.608], [87.042, 90.121]];
export const DURATION = +(LINES[LINES.length - 1][1] + 0.7).toFixed(2);
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => LINES[n - 1][0] + (LINES[n - 1][1] - LINES[n - 1][0]) * f;
// Tenglish subtitles from the owner's script, line N = voice line N
export const SUBS = [
  'Full rush ga unna RTC bus lo, Suresh ki kashtapadi window seat dorikindi!',
  'Kaani next stop lone... pedda bag pattukuni oka aunty sarigga Suresh seat pakkane vacchi nilabadindi!',
  "Anthe! Seat adigithe levali kada ani, Suresh ara sekanulo 'Deep Coma Nidra' acting start cheshadu!",
  'Thala addaniki aaninchi, kallu gattiga moosukuni, prapanchamtho sambandham lenattu freeze aipoyadu.',
  "Anthalo bus pedda speed breaker ekkindi! Suresh thala addaniki 'TANG' mani thagilindi!",
  'Kallalo neellu thiruguthunnayi, noppiki aravalanundi... kaani kallu theristhe seat pothundi!',
  '"Thala pagilina parledu, window seat mukhyam!" ani noppini digamingukuni malli gattiga kallu moosukunnadu.',
  'Correct ga aa time lo conductor vacchi, "Ticket! Ticket!" ani bhujam thaddadu.',
  'Suresh aunty vaipu assalu choodakunda, oka kannu maatram sagam therichi,',
  '₹50 chethilo petti, malli off aipoyadu!',
  'Aunty kasepu choosi, "Paapam, raathri mottham pani chesinattunnadu" ani pakkaki vellipoyindi.',
  'Suresh lopala full victory dance!', 'Kaani aa donga nidra kaastha nijam nidraga maaripoyindi!',
  'Sudden ga melakuva vacchi bayataki choosthe... digalsina stop daati 20 km munduki vaccheshadu!',
  'Venakki velladaniki malli ticket koni, full rush bus lo gantasepu nilabade vacchadu!',
  'Nuvvu kooda eppudaina bus lo seat kosam ila donga nidra natinchava?', 'Nijam comment chey, alage ventane subscribe kottey!',
];
export const CUE = {
  brake: at(2, 0.22), aunty: at(2, 0.55), stop: at(2, 0.82),
  snap: at(3, 0.42), freeze: at(4, 0.6),
  bump: 27.6, cutIn: 29.3, tang: 31.05,
  tap: at(8, 0.55), eye: at(9, 0.72), pay: at(10, 0.15), shut: at(10, 0.7), oscar: at(10, 0.85),
  talkEnd: at(11, 0.66), walk: at(11, 0.72), dance: at(12, 0.05), dream: at(13, 0.35),
  wake: at(14, 0.05), sign: at(14, 0.45), packed: at(15, 0.0),
  point: at(16, 0.3), sub: at(17, 0.1), bell: at(17, 0.35),
};
