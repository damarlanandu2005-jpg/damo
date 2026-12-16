import {topLevelIntruders} from './check_storage.mjs';
let bad = 0; const t = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad = 1; }; const A = new Set(['tools', 'library', 'README.md']);
t('agreed folders and files pass', topLevelIntruders(['tools/a.js', 'library/x/y', 'README.md'], A).length === 0);
t('a new top-level folder is named', topLevelIntruders(['tools/a.js', 'new3d/film.js', 'new3d/b.js', 'stray.txt'], A).join() === 'new3d,stray.txt');
process.exit(bad);
