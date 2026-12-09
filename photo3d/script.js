// Timing for "memory-card-less camera earns 1 lakh" (Telugu voice). GUESSED from the text length (14.5 chars/s);
// re-measure with src/te_split.py once the owner sends the ElevenLabs mp3.
export const LINES = [[0.3, 2.988], [3.438, 5.983], [6.433, 10.914], [11.364, 13.012], [13.462, 17.11], [17.56, 21.697], [22.147, 27.519], [27.969, 31.134], [31.584, 37.44], [37.89, 40.095], [40.545, 42.957], [43.407, 44.986], [45.436, 48.947], [49.397, 54.631], [55.081, 62.114], [62.564, 67.045], [67.495, 72.384], [72.834, 75.379], [75.829, 80.788], [81.238, 87.236], [87.686, 93.472], [93.922, 98.886], [99.336, 102.778], [103.228, 109.295]];
export const DURATION = +(LINES[LINES.length - 1][1] + 0.9).toFixed(2);
export const S = (n) => n <= 1 ? 0 : n > LINES.length ? DURATION : LINES[n - 1][0] - 0.1;
export const at = (n, f = 0) => LINES[n - 1][0] + (LINES[n - 1][1] - LINES[n - 1][0]) * f;
// Tenglish subtitles, line N = voice line N
export const SUBS = [
  'Oka vyakthi daggara camera undi...',
  'Kaani aa camera lo memory card ledu!',
  'Ainaa sare... aa camera thone ekamga laksha roopayalu sampaadinchaadu!',
  'Manodu oka photographer.',
  'Chethilo DSLR camera pattukoni photolu theesthu untaadu.',
  'Kaani oka chinna samasya... aa camera lo memory carde ledu!',
  'Ante photolu theesthunnadu kaani avi ekkada save avuthunnayo devudike theliyaali!',
  'Oka roju oka pelliki photographer ga vellaadu.',
  'Akkada pellikoduku, pellikoothurini rakarakaaluga nilabetti photolu theeyadam modalupettaadu.',
  '"Anna... konchem navvandi!"',
  '"Madam... konchem itu choodandi!"',
  '"Super! Adhiripoyindi!"',
  'Camera lo maathram okka photo kooda save avvadam ledu!',
  'Alaa photolu theesthune unnaadu. Pellikoduku, pellikoothuru kooda full happy!',
  'Kaani camera lo memory card ledani vaallaku thelisthe... aa photographer paristhithi ento oohinchukondi!',
  'Inthalo oka vyakthi vacchi... theesina photolu choopinchamani adigaadu.',
  'Mana photographer maathram emaathram bhayapadakunda camera pattukoni nilabaddaadu.',
  'Endukante choopinchadaaniki photole levu!',
  'Kaani manodu maathram thana thelivitho aa paristhithini kooda comedy ga maarchesaadu!',
  '"Sir, idi memory-less camera! Photolu camera lo kaadu... mee gundello save avuthaayi!"',
  'Adi vini pelli mandapam mottham pagalabadi navvindi. Asalu aa vyakthi oka cinema director!',
  '"Andarini intha baaga navvinchaav... naa cinema ki pose director ga raa!"',
  'Ani akkadikakkade laksha roopayala advance icchaadu!',
  'Camera lo memory card lekapoyinaa... manodiki maathram dabbulu pade memory baagaane undi!',
];
// shared moments (picture and sound)
export const CUE = {
  slot: at(2, 0.25), lakh: at(3, 0.55), click5: [at(5, 0.35), at(5, 0.6), at(5, 0.85)], noCard6: at(6, 0.5), fly7: at(7, 0.2),
  walk8: at(8, 0.05), clicks9: [at(9, 0.45), at(9, 0.62), at(9, 0.8)], talk10: [at(10, 0), at(10, 1)], click10: at(10, 1) + 0.1,
  talk11: [at(11, 0), at(11, 1)], click11: at(11, 1) + 0.1, talk12: [at(12, 0), at(12, 1)], click12: at(12, 0.3), counter: at(13, 0.1),
  clicks14: [at(14, 0.1), at(14, 0.25), at(14, 0.4), at(14, 0.55), at(14, 0.7), at(14, 0.85)], dream: at(15, 0.45),
  enter: at(16, 0.0), ask: at(16, 0.6), stand: at(17, 0.2), noCard18: at(18, 0.35), idea: at(19, 0.4),
  talk20: [at(20, 0), at(20, 1)], laugh: at(21, 0.0), reveal: at(21, 0.6), talk22: [at(22, 0), at(22, 1)], give: at(23, 0.35), wink: at(24, 0.75),
};
// every camera click (flash + shutter sound)
export const CLICKS = [...CUE.click5, ...CUE.clicks9, CUE.click10, CUE.click11, CUE.click12, ...CUE.clicks14, at(15, 0.15), at(15, 0.3), at(13, 0.5)].sort((a, b) => a - b);
