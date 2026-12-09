// Timing for "Suresh's Sankranti train ticket tricks" (Telugu voice, measured from the owner's ElevenLabs mp3 with src/te_split.py;
// line 5/6 boundary set by hand to the 27.8-28.2 pause). +0.3 s lead-in. Line N = voice line N = subtitle N (see script.te.txt).
export const LINES = [[0.3, 7.635], [8.035, 14.22], [14.491, 18.097], [18.473, 23.056], [23.429, 28.135], [28.507, 35.289], [35.558, 45.092], [45.499, 54.314], [54.629, 62.659], [62.863, 68.674], [68.947, 75.588], [75.908, 82.96], [83.21, 85.33], [85.75, 92.088], [92.303, 97.939]];
export const DURATION = +(LINES[LINES.length - 1][1] + 0.35).toFixed(2);
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => LINES[n - 1][0] + (LINES[n - 1][1] - LINES[n - 1][0]) * f;
const R = (v) => +(v + 0.3).toFixed(3);   // a moment measured in the raw voice file
// Tenglish subtitles (the owner's), line N = voice line N
export const SUBS = [
  'Sankranthiki oorellalani waiting list E-ticket tho sleeper coach ekkina Suresh ki... TT dimmathirige shock icchadu!',
  '"Babu, idi nee babayi bandi kaadu! Chart ayyaka waiting list E-ticket automatic ga cancel avuthundi —',
  'reserved coach lo adugupettadaniki kooda veelledu!" ani dincheshadu!',
  'Atu regular trainlanni full, private bussulemo jebulu khaali chese ratelu chepthunnayi!',
  'Mari lakshala mandi ticketla kosam vethukuthunte, Suresh ki confirm seat ela dorikindi?',
  'Asalu matter entante... ee Sankranthi raddi kosam Dakshina Madhya Railway 34 special train services prakatinchindi!',
  'Dec 13 nunchi Feb 1 varaku nadiche ee trainlalo Narsapur–Charlapalli, Kakinada–Vikarabad, Charlapalli–Visakhapatnam routelu unnayi!',
  "Chaalamandi Secunderabad nunche search chesi 'No Room' ani aagipothunnaru — kaani Charlapalli nunchi bayaludere special trainlani kooda check cheyandi!",
  'Inko trick... mee IRCTC account ki Aadhaar link chesukondi! July 2025 nunchi online Tatkal ki idi thappanisari,',
  'paiga 10 AM AC, 11 AM Sleeper Tatkal lo modati 30 nimishalu agentlaki booking undadu!',
  "Alage book chesetappudu 'VIKALP' option tick kottandi — vere train lo berth khaali unte confirm ayye chance untundi!",
  'Inko mukhyamaina vishayam — kottha chart rules prakaaram chaala trainlaki modati reservation chart 8 gantala munde ready avuthundi,',
  'kaabatti munde PNR check chesukondi!',
  'Motthaaniki Suresh munde Charlapalli special train lo berth kotteshi kitiki pakkana koorchuni palleelu thinthunte...',
  'vaadi friend maatram ₹3,500 petti bus lo thana seat kosam conductor tho kusthi paduthunnadu!',
];
// shared moments (picture and sound); R(x) = x seconds into the raw voice file
export const CUE = {
  whistle: R(5.45), stamp: R(5.95), talk2a: [R(7.74), R(9.95)], alert: R(10.45), talk2b: [R(10.36), R(13.9)], talk3: [R(14.19), R(16.5)], kick: R(16.95),
  regret: R(18.6), drain: R(20.2), bulb: R(25.6), card: R(29.85), n34: R(32.9), dates: R(36.9),
  corr: [R(39.15), R(40.95), R(42.7)], nroom: R(46.7), charl: R(50.3), shield: R(56.0), july: R(58.2),
  acClock: R(62.95), slClock: R(64.0), barrier: R(66.0), tick: R(71.8), alts: R(72.4),
  chartSpin: R(77.0), chartStamp: R(81.3), pnr: R(83.5), peanut: R(87.0), seatFight: R(94.2), tickets: R(93.0),
};
// the TT's whistle and every thud/clap that audio.py needs
