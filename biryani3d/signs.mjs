// round 1 for the Telugu signs: every sign text alone, large, to be read letter by letter.  node signs.mjs -> signs.png
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
writeFileSync('signs_in.js', `
import fontUrl from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-telugu-700-normal.woff2';
const S = ['బారసాల', 'చి. ఆరవ్ నామకరణ వేడుక', 'సాయి & లక్ష్మి', 'శ్రీ వెంకటేశ్వర ఫంక్షన్ హాల్', 'స్వాగతం', 'స్టార్టర్స్', 'మటన్ బిర్యానీ', 'ఐస్ క్రీమ్', 'తాంబూలం'];
new FontFace('BT2', 'url(' + fontUrl + ')', {weight: '700'}).load().then((f) => { document.fonts.add(f);
  const cv = document.createElement('canvas'); cv.width = 1400; cv.height = S.length * 130 + 20; document.body.append(cv); const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#000'; c.textBaseline = 'middle';
  S.forEach((s, i) => { c.font = '700 96px BT2, sans-serif'; c.fillText(s, 20, 75 + i * 130); c.font = '20px sans-serif'; c.fillText(s.split('').map((ch) => ch.codePointAt(0).toString(16)).join(' '), 20, 125 + i * 130); }); window.done = true; });`);
execSync('npx esbuild signs_in.js --bundle --format=iife --loader:.woff2=dataurl --outfile=signs_b.js --log-level=warning');
writeFileSync('signs.html', '<!doctype html><body style="margin:0"><script src="signs_b.js"></script></body>');
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome'});
const p = await b.newPage({viewport: {width: 1400, height: 1200}});
p.on('pageerror', (e) => console.log(e.message));
await p.goto(`file://${process.cwd()}/signs.html`); await p.waitForFunction('window.done');
await p.screenshot({path: 'signs.png'}); await b.close();
