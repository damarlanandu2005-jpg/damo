// Contact sheets of EVERY action of a 44-action rig (Mani or stickman): one row per action, 5 frames over time, labelled with the action name.
// Used as extra round-3 evidence (file names *_actions_sheet.jpg in checks/evidence/<id>/), so a reviewer sees all 44 actions, not 7.
// usage: node tools/checks/action_sheets.mjs <stickman_person|mani_person> [--out dir] [--per 11]
import {chromium} from '../library/node_modules/playwright/index.mjs';
import {mkdirSync, writeFileSync, existsSync} from 'node:fs';
import {join, dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const [id, ...rest] = process.argv.slice(2);
const RIGS = {stickman_person: ['characters/stickman/rig.js', 'STICK_RIG', 'stickman'], mani_person: ['characters/mani/rig.js', 'globalThis.RIG', 'mani']};
if (!RIGS[id]) { console.error('usage: action_sheets.mjs stickman_person|mani_person [--out dir] [--per N]'); process.exit(2); }
const out = rest.includes('--out') ? rest[rest.indexOf('--out') + 1] : join(ROOT, 'checks/evidence', id), per = rest.includes('--per') ? +rest[rest.indexOf('--per') + 1] : 11;
mkdirSync(out, {recursive: true});
const [file, exp, who] = RIGS[id], TIMES = [0, 0.25, 0.5, 0.8, 1.2];
const html = `<!doctype html><meta charset=utf-8><body style="margin:0;background:#fff"><script type=module>
import 'file://${join(ROOT, file)}'; const R = ${exp.startsWith('globalThis') ? exp : "(await import('file://" + join(ROOT, file) + "'))['" + exp + "']"}; window.R = R;
const FW = 280, FH = 270, LW = 110;
window.sheet = (names) => { const c = document.createElement('canvas'); c.width = LW + FW * ${TIMES.length}; c.height = FH * names.length; const g = c.getContext('2d'); g.fillStyle = '#f4efe6'; g.fillRect(0, 0, c.width, c.height);
  names.forEach((n, r) => { g.fillStyle = '#222'; g.font = 'bold 20px sans-serif'; g.fillText(n, 8, r * FH + 30);
    ${JSON.stringify(TIMES)}.forEach((t, i) => { g.save(); g.beginPath(); g.rect(LW + i * FW, r * FH, FW, FH); g.clip(); g.fillStyle = '#d9d2c3'; g.fillRect(LW + i * FW, r * FH + FH - 18, FW, 18); g.translate(LW + i * FW + FW * 0.4, r * FH + FH - 18); g.scale(0.098, 0.098); const p = R.person('${who}'); R.paint(g, p, R.pose(n, t), t); g.restore(); g.fillStyle = '#555'; g.font = '12px sans-serif'; g.fillText(t + ' s', LW + i * FW + 4, r * FH + 14); }); });
  return c.toDataURL('image/jpeg', 0.9); };
window.names = Object.keys(R.X); window.ready = true; </script>`;
writeFileSync('/tmp/_actions.html', html);
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto('file:///tmp/_actions.html'); await page.waitForFunction('window.ready', null, {timeout: 20000});
const names = await page.evaluate('window.names'); let n = 0;
for (let i = 0; i < names.length; i += per) { const url = await page.evaluate((a) => window.sheet(a), names.slice(i, i + per)); const f = join(out, `${String(++n).padStart(2, '0')}_actions_sheet.jpg`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f, names.slice(i, i + per).join(' ')); }
await browser.close(); if (errs.length) { console.error(errs); process.exit(1); }
console.log(names.length + ' actions in ' + n + ' sheets');
