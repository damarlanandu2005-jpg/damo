// The Mani cast: who they are (face, hair) and what they wear. Any person can wear any outfit: wear('mani', 'night').
const outfit = (o) => ({c1: '#ffffff', leg: '#3a4048', ...o});
export const WARDROBE = {
  // the sheet outfits
  mani_check: outfit({label: 'Orange check shirt', top: 'shirt', c1: '#ffad57', pattern: 'check', collar: '#fff0c0', cuff: '#ffe0b8', leg: '#31508a'}),
  vijay_tee: outfit({label: 'Blue stripe tee', top: 'tee', c1: '#2484d8', c2: '#ffffff', pattern: 'stripes', cuff: '#acd2f4', leg: '#464a52'}),
  pink_saree: outfit({label: 'Pink saree', top: 'saree', bottom: 'saree', c1: '#7a55e8', c2: '#f988b0', sleeve: '#ee8ab0', cuff: '#ffd6e6', zari: '#e9ac58'}),
  cream_saree: outfit({label: 'Cream saree', top: 'saree', bottom: 'saree', c1: '#3ea552', c2: '#fff7e0', sleeve: '#f3ead4', cuff: '#fffaf0', zari: '#e9bc5e'}),
  white_belt: outfit({label: 'White shirt, belt', top: 'kurta', c1: '#f8f9fb', belt: '#6b4424', pocket: true, leg: '#8a5c3e'}),
  priest: outfit({label: 'Shirt and pancha', top: 'kurta', c1: '#f8f9fb', pocket: true, bottom: 'dhoti', leg: '#fff6da'}),
  owner: outfit({label: 'Cream shirt, pancha', top: 'kurta', c1: '#fffaf0', belt: '#6b4424', bottom: 'dhoti', leg: '#f1f3f6'}),
  navy_suit: outfit({label: 'Navy suit', top: 'suit', c1: '#2a3957', c2: '#cb2c2c', cuff: '#b4bac6', leg: '#2e3d5c'}),
  maroon_blazer: outfit({label: 'Maroon blazer', top: 'blazer', c1: '#852242', c2: '#23252a', pin: true, cuff: '#d3a9b8', leg: '#383b40'}),
  white_shirt: outfit({label: 'White shirt', top: 'kurta', c1: '#f8f9fb', leg: '#5a5e66'}),
  // new costumes
  night: outfit({label: 'Banian and lungi', top: 'banian', c1: '#f4f4f0', short: true, bottom: 'dhoti', leg: '#3f7fb0', shoe: '#8a5a38'}),
  festival_m: outfit({label: 'Festival kurta', top: 'kurta', c1: '#b8232c', collar: '#e9b93c', cuff: '#e9b93c', scarf: '#f2c14a', bottom: 'dhoti', leg: '#fff3cf', zari: '#d89a22'}),
  wedding_m: outfit({label: 'Wedding silk', top: 'kurta', c1: '#f5e6bc', collar: '#b8232c', cuff: '#c8932a', scarf: '#b8232c', chain: true, bottom: 'dhoti', leg: '#fbf0cc', zari: '#a8232c'}),
  festival_f: outfit({label: 'Green silk saree', top: 'saree', bottom: 'saree', c1: '#a81f3c', c2: '#12805c', sleeve: '#a81f3c', cuff: '#f2c14a', zari: '#f2c14a', bangles: '#e8332e', chain: true}),
  wedding_f: outfit({label: 'Red wedding saree', top: 'saree', bottom: 'saree', c1: '#d8a21e', c2: '#c61f2e', sleeve: '#d8a21e', cuff: '#fff0b0', zari: '#ffd24a', bangles: '#f2c14a', chain: true}),
  hoodie: outfit({label: 'Hoodie', top: 'hoodie', c1: '#5a4fd0', cuff: '#3d36a0', leg: '#2c3038', shoe: '#e8e8ee'}),
  sports: outfit({label: 'Sports kit', top: 'tee', c1: '#e8e23a', logo: '#2a60c8', short: true, shorts: true, leg: '#24467a', shoe: '#e84a3a'}),
  police: outfit({label: 'Police khaki', top: 'uniform', c1: '#a98a54', collar: '#a98a54', cuff: '#8e7040', belt: '#3c2a1a', hat: 'police', hatC: '#a98a54', leg: '#a98a54', shoe: '#6a3a22'}),
  doctor: outfit({label: 'Doctor coat', top: 'whitecoat', c1: '#f6f8fb', c2: '#6ab8d8', leg: '#4a5568'}),
  tea_master: outfit({label: 'Tea stall apron', top: 'apron', c1: '#d8d0c0', c2: '#2f7a6a', short: true, hat: 'towel', hatC: '#f4efe4', bottom: 'dhoti', leg: '#7a4a8a'}),
  driver: outfit({label: 'Auto driver khaki', top: 'shirt', c1: '#c9a86a', pocket: true, cuff: '#b08f52', leg: '#b9975a'}),
  school_boy: outfit({label: 'School uniform', top: 'shirt', c1: '#f4f7fb', short: true, shorts: true, belt: '#2a3a6a', leg: '#2a3a6a'}),
  school_girl: outfit({label: 'School frock', top: 'shirt', c1: '#f4f7fb', short: true, bottom: 'skirt', c2: '#2f55a8', zari: '#ffffff', shoe: '#38251d'}),
  worker: outfit({label: 'Work vest', top: 'vest', c1: '#8a9ab0', c2: '#f28a1e', hat: 'cap', hatC: '#f2c12a', leg: '#4a4038'}),
};

const P = (o) => ({stache: null, glass: null, ...o});
export const PEOPLE = {
  // ---- the ten from the sheet ----
  mani: P({te: 'మణి', en: 'Mani', role: 'హీరో', skin: '#cd8a6d', hair: 'spikes', wear: 'mani_check', sheetArt: true}),
  vijay: P({te: 'విజయ్', en: 'Vijay', role: 'బెస్ట్ ఫ్రెండ్', skin: '#ae7453', hair: 'curls', hairC: '#3a2a1e', wear: 'vijay_tee'}),
  pushpa: P({te: 'పుష్ప', en: 'Pushpa', role: 'మణి భార్య', skin: '#cd8a6d', hair: 'bun', mark: 'bottu', lashes: true, lip: '#9c2a3e', earring: true, wear: 'pink_saree', sheetArt: true}),
  amma: P({te: 'అమ్మ', en: 'Amma', role: 'మణి అమ్మ', skin: '#be7d5b', hair: 'silverbun', hairC: '#b2bac2', mark: 'bottu', lashes: true, lip: '#9c2a3e', earring: true, glass: 'round', wear: 'cream_saree'}),
  babai: P({te: 'బాబాయ్', en: 'Babai', role: 'బాబాయ్', skin: '#bd7e5e', hair: 'tufts', hairC: '#dfe2e7', glass: 'square', stache: 'full', fat: 1.1, wear: 'white_belt'}),
  sharma: P({te: 'శర్మ గారు', en: 'Sharma Garu', role: 'పక్కింటి పూజారి', skin: '#dd9d78', hair: 'juttu', mark: 'namam', glass: 'round', frame: '#5e3a1a', stache: 'thin', fat: 0.92, wear: 'priest'}),
  rangarao: P({te: 'రంగారావు గారు', en: 'Rangarao Garu', role: 'హౌస్ ఓనర్', skin: '#a46547', hair: 'tufts', hairC: '#343940', mark: 'vibhuti', stache: 'big', chain: true, fat: 1.18, wear: 'owner'}),
  satish: P({te: 'సతీష్', en: 'Satish', role: 'ఆఫీస్ బాస్', skin: '#dd9a74', hair: 'quiff', hairC: '#3a2a1e', glass: 'square', wear: 'navy_suit'}),
  vicky: P({te: 'విక్కీ', en: 'Vicky', role: 'బాస్ / రిచ్ ఫ్రెండ్', skin: '#dd9a74', hair: 'quiff', hairC: '#3a2a1e', goatee: true, wear: 'maroon_blazer'}),
  nanna: P({te: 'నాన్న', en: 'Nanna', role: 'మణి నాన్న', skin: '#bd7d59', hair: 'side', stache: 'full', wear: 'white_shirt'}),
  // ---- new people ----
  bujji: P({te: 'బుజ్జి', en: 'Bujji', role: 'మణి కూతురు', skin: '#d4906f', hair: 'pigtails', lashes: true, earring: true, blush: true, kid: 1, height: 0.68, wear: 'school_girl'}),
  chintu: P({te: 'చింటూ', en: 'Chintu', role: 'పక్కింటి పిల్లాడు', skin: '#b67a58', hair: 'kid', kid: 1, height: 0.68, wear: 'school_boy'}),
  lakshmi: P({te: 'లక్ష్మి', en: 'Lakshmi', role: 'కూరగాయల అమ్మి', skin: '#a96a4a', hair: 'longbraid', mark: 'bottu', lashes: true, lip: '#9c2a3e', earring: true, wear: 'festival_f'}),
  raju: P({te: 'రాజు', en: 'Raju', role: 'టీ మాస్టర్', skin: '#9c6446', hair: 'side', stache: 'full', wear: 'tea_master'}),
  constable: P({te: 'కానిస్టేబుల్', en: 'Constable', role: 'పోలీస్', skin: '#b57553', hair: 'side', hairC: '#241915', stache: 'big', fat: 1.12, wear: 'police'}),
  doctor: P({te: 'డాక్టర్ గారు', en: 'Doctor', role: 'డాక్టర్', skin: '#d89874', hair: 'bun', lashes: true, lip: '#9c2a3e', glass: 'round', frame: '#3a4a6a', wear: 'doctor'}),
  thatha: P({te: 'తాతయ్య', en: 'Thatayya', role: 'తాతయ్య', skin: '#b87a5a', hair: 'tufts', hairC: '#dfe2e7', glass: 'round', beard: '#e6e9ee', brow: '#cfd4da', mark: 'vibhuti', wear: 'owner'}),
  auto: P({te: 'శీను', en: 'Seenu', role: 'ఆటో డ్రైవర్', skin: '#8f5a40', hair: 'curls', hairC: '#241915', stache: 'full', wear: 'driver'}),
};
export const SHEET10 = ['mani', 'vijay', 'pushpa', 'amma', 'babai', 'sharma', 'rangarao', 'satish', 'vicky', 'nanna'];
export const NEW = Object.keys(PEOPLE).filter((k) => !SHEET10.includes(k));
export function wear(who, name) {
  const p = PEOPLE[who]; if (!p) throw new Error('no person ' + who);
  const o = WARDROBE[name ?? p.wear]; if (!o) throw new Error('no outfit ' + name);
  return {...p, id: who, outfit: o};
}
