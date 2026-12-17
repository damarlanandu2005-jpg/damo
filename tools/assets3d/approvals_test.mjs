// Approvals for code assets: temp repo only, the real assets3d/APPROVED.json is never written.
import {mkdtempSync, mkdirSync, writeFileSync, symlinkSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
import {assetsOf, states, approve, revoke, load} from './approvals.mjs';
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..'); let bad = 0; const t = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad = 1; }, throws = (f) => { try { f(); return false; } catch { return true; } };
const d = mkdtempSync(join(tmpdir(), 'ap-')); mkdirSync(join(d, 'assets3d')); mkdirSync(join(d, 'film')); symlinkSync(join(REPO, 'station3d/node_modules'), join(d, 'film/node_modules'));
const w = (f, s) => writeFileSync(join(d, f), s); w('assets3d/a.js', "import {b} from './b.js'; export const a = () => b() + 1;"); w('assets3d/b.js', 'export const b = () => 1;'); w('assets3d/c.js', 'export const c = () => 3;'); w('film/main.js', "import {a} from '../assets3d/a.js'; import {c} from '../assets3d/c.js'; window.x = a() + c();");
const find = () => assetsOf({cwd: join(d, 'film'), entry: 'main.js', repo: d});
let f = find(); t('finds the assets the film really imports (a, b, c)', Object.keys(f).sort().join() === 'assets3d/a.js,assets3d/b.js,assets3d/c.js');
t('every asset starts NEW', Object.values(states(f, load(d))).every((s) => s === 'NEW'));
t('an agent cannot approve', throws(() => approve(f, ['assets3d/a.js'], {by: 'claude', note: 'x', repo: d}))); t('a note is required', throws(() => approve(f, ['assets3d/a.js'], {by: 'Owner', repo: d})));
t('an asset the film does not use is refused', throws(() => approve(f, ['assets3d/zzz.js'], {by: 'Owner', note: 'x', repo: d})));
approve(f, Object.keys(f), {by: 'Owner (chat)', note: 'looked', repo: d}); t('approved assets are APPROVED', Object.values(states(f, load(d))).every((s) => s === 'APPROVED'));
w('assets3d/b.js', 'export const b = () => 2;'); f = find(); const s = states(f, load(d));
t('a changed file makes it and the assets that import it CHANGED', s['assets3d/b.js'] === 'CHANGED' && s['assets3d/a.js'] === 'CHANGED');
t('an unrelated asset stays APPROVED (no repeated look)', s['assets3d/c.js'] === 'APPROVED');
revoke('assets3d/c.js', {by: 'Owner', note: 'redo', repo: d}); t('a revoked asset is NEW again', states(find(), load(d))['assets3d/c.js'] === 'NEW');
process.exit(bad);
