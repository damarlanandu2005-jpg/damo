// Timing for "2 AM CEO, 8 AM corpse: the dopamine scam" (Telugu voice). MEASURED from the owner's ElevenLabs mp3 with
// src/te_split.py (script.te.txt, one line per subtitle beat), 2026-12-08. Voice is 107.2 s long.
export const LINES = [[0.0, 3.171], [3.58, 7.461], [7.839, 10.751], [11.145, 14.035], [14.319, 18.488], [18.888, 23.724], [24.149, 27.448], [27.871, 30.483], [30.642, 36.305], [36.714, 41.354], [41.77, 46.361], [46.779, 51.149], [51.533, 55.704], [56.037, 61.097], [61.464, 64.775], [65.162, 68.784], [69.159, 73.954], [74.281, 78.681], [79.054, 81.953], [82.342, 88.231], [88.553, 92.681], [93.074, 97.602], [97.983, 103.169], [103.548, 107.233]];
export const DURATION = +(LINES[LINES.length - 1][1] + 0.7).toFixed(2);
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => LINES[n - 1][0] + (LINES[n - 1][1] - LINES[n - 1][0]) * f;   // time at a fraction of line n
// Tenglish subtitles from the owner's script, line N = voice line N
export const SUBS = [
  'Raathri rendu gantalu. Oorantha nidrapothondi.', 'Kaani nee brain lo maatram sudden ga mass BGM start avuthundi',
  '"Chaalu ee bathuku! Repatinunchi naa range ento choopistha!"',
  'Poddunna aidu gantalaki lechi gym lo inumu vancheyali,', 'oil food muttukokoodadu, rojuki padi gantalu phone pakkana petti chadiveyali...',
  'Aa padi nimishalu nuvvu vese plan choosthe, nee future neeke dandam pettela untundi!',
  'Cut chesthe... poddunna aidu gantalu. Alarm mogindi.', 'Raathri kondalni pindi chesthananna nee cheyi,',
  'ippudu kallu kooda theravakunda pin-point accuracy tho snooze nokkesi, malli shavamla padukuntundi!',
  'Inthaki ee double action enduku? Raathri unna nee brain ki full clarity undi', 'aa kashtamantha ippudu padaalsina pani ledu, bill kattaalsindi poddunna leche brain!',
  'Pakkodi jebulonchi daanam chesinattu, free ga pedda pedda promise lu padesthundi.',
  'Asalu scam ikkade undi. Nuvvu plan raasukune tappude,', '"Abba, aaru nelallo six-pack, bank ninda dabbulu" ani brain lo cinema play chesukuntavu.',
  'Kashtam cheyakamunde brain ki free dopamine dorikesindi!', 'Ika poddunna lechi kashtapade opika daaniki ekkadinunchi vasthundi?',
  'Ika thommidi gantalaki lechi, juttu peekkuntu, "Chee ee roju kooda govinda..."', '"Ponile, repatinunchi maatram pakka!" ani neeku nuvve odaarpu ichukuntavu.',
  'Malli raathri rendu gantalaki same mass BGM!',
  'Deeniki oke oka mandu: raathri pannendu daataka nee brain iche motivation ni assalu nammaku, adi fake!',
  'Alarm pettina phone ni bed ki padi adugula dooramlo pettu.', 'Adi aapadaniki nuvvu nadichi vellavante, nee nidra sagam akkade egiripothundi.',
  'Annattu okka nimisham... nuvvu ee video kooda ippudu raathri pannendu daatake choosthunnavu kada?', 'Dorikipoyavu! Time enthaindo comment chey, alage follow kottu!',
];
// moments shared by picture and sound
export const CUE = {
  bgm1: at(2, 0.55), sitUp: at(2, 0.6),
  tick1: at(4, 0.05), tick2: at(4, 0.55), tick3: at(5, 0.05), tick4: at(5, 0.5), bow: at(6, 0.6),
  alarm: at(7, 0.55), snooze: at(9, 0.42), ff: at(9, 0.75),
  lift: at(11, 0.05), toss: at(11, 0.45), land: at(11, 0.66), promises: at(12, 0.3),
  coins: at(15, 0.05), web: at(16, 0.1),
  nose: at(18, 0.4), bgm2: at(19, 0.05),
  fake: at(20, 0.82), arrow: at(21, 0.35), ring: at(22, 0.0), off: at(22, 0.62),
  freeze: at(23, 0.05), point: at(23, 0.55), caught: at(24, 0.0), cta: at(24, 0.35),
};
