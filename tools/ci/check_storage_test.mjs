import {scan} from './check_storage.mjs'; let bad = 0; const t = (n, ok) => { console.log(ok ? 'PASS' : 'FAIL', n); if (!ok) bad++; };
const size = (f) => ({'a.js': 100, 'big.json': 3e6, 'v.mp4': 10}[f] ?? 1);
t('a small code file passes', scan(['a.js'], size).length === 0);
t('an mp4 fails even when tiny', scan(['v.mp4'], size).length === 1);
t('a voice recording fails', scan(['films/x/voice.mp3'], size).length === 1);
t('a file over 1 MB fails', scan(['big.json'], size).length === 1);
t('a legacy baseline entry is tolerated', scan(['big.json'], size, new Set(['big.json'])).length === 0);
process.exit(bad ? 1 : 0);
