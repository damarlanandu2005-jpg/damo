// Timing for "Lightning: car safe, tree danger" (Telugu voice). MEASURED from the owner's ElevenLabs mp3 with src/te_split.py
// (script.te.txt, one line per beat), 2026-12-07. Voice is 107.9 s long.
export const LINES = [[0.0, 0.814], [1.334, 3.209], [3.681, 6.981], [7.482, 9.555], [10.054, 13.924], [14.344, 15.081], [15.636, 18.48], [19.005, 25.0], [25.514, 28.076], [28.595, 33.94], [34.449, 35.358], [35.852, 40.705], [41.255, 42.924], [43.383, 47.385], [47.871, 54.698], [55.125, 55.935], [56.387, 57.652], [58.262, 60.892], [61.442, 67.24], [67.692, 69.607], [70.089, 72.087], [72.547, 76.645], [77.048, 80.481], [80.964, 88.452], [88.902, 92.638], [93.046, 96.021], [96.463, 101.408], [101.713, 104.723], [105.361, 107.886]];
export const DURATION = +(LINES[LINES.length - 1][1] + 0.7).toFixed(2);
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => LINES[n - 1][0] + (LINES[n - 1][1] - LINES[n - 1][0]) * f;   // time at a fraction of line n
// Tenglish subtitles from the owner's script, line N = voice line N
export const SUBS = [
  'Pidugu padindi.', 'Chettu kinda unna manishiki shock.', 'Kaani pakkane unna car meeda ade pidugu padindi.', 'Lopala unnavallaki emi kaalede?',
  'Chaala mandi car ki rubber tyres untayi kabatti safe anukuntaru.', 'Adi thappu!', 'Okka pidugulo 30 kotla volts untayi.', 'Kilometarla gaalini cheelchukuni vachina current ki, 10 cm rubber oka lekke kaadu.',
  'Ikkada panichese di Faraday Cage rule.', 'Varsham paddappudu neellu godugu painunchi jaari kinda padathayi, lopala manam thadavam.', 'Current kooda anthe.', 'Eppudu sulabhamaina daarini, ante thakkuva resistance unna daarine enchukuntundi.',
  'Car body mottham metal.', 'Manishi shareeram kante metal lo current chaala easy ga velthundi.', 'Anduke pidugu padagaane, current lopaliki raakunda bayati metal body chuttu thirigi bhoomiloki vellipothundi.', 'Lopala safe.',
  'Kaani chettu kinda?', 'Chettu metal antha easy daari kaadu.', 'Pidugu chettu meeda padinappudu, current pakkane unna manishi shareeram dwara bhoomiloki jump avuthundi.', "Daanne 'Side Flash' antaru.",
  'Ayithe car lo kooda oka rule undi.', 'Kitikeelu close chesi undali, lopala metal parts muttukokoodadu.', 'Bike leda open-top jeep lo assalu safe kaadu.',
  'Inko vichitram, aakasamlo egire prathi vimanam meeda sagatuna yedadiki kaneesam okkasaraina pidugu paduthundi.', 'Kaani vimanam body kooda Faraday Cage la panichesthundi.', 'Anduke lopala unna prayanikulaki emi kaadu.',
  'Inko vishayam, pidugu padina car paint kaalipovachu, electronics paadavvochu...', 'kaani lopala unnavalla praanam maatram safe.', 'Ilanti explanation videos kosam follow avvu.',
];
// moments shared by picture and sound
export const CUE = {
  bolt1: 0.32, bolt2: at(3, 0.8), xmark: at(6, 0.02), sky1: at(7, 0.1), sky2: at(7, 0.6), sky3: at(8, 0.12), tireBack: at(8, 0.5),
  boltX: at(15, 0.08), flowX: at(15, 0.14), safeX: at(15, 0.8), boltT: at(19, 0.12), jumpT: at(19, 0.36), boltP: at(24, 0.84), exitP: at(24, 0.84) + 0.3,
  door: at(27, 0.12), card1: at(27, 0.45), card2: at(28, 0.02), cta: at(29, 0.0),
};
