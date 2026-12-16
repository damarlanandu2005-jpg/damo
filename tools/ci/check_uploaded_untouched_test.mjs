// Focused test on a throw-away git repo: an untouched protected file passes, an edited one is reported.
import {mkdtempSync, writeFileSync, mkdirSync} from 'node:fs'; import {join} from 'node:path'; import {tmpdir} from 'node:os'; import {execSync} from 'node:child_process'; import {changedProtected} from './check_uploaded_untouched.mjs';
const T = mkdtempSync(join(tmpdir(), 'upl-')); mkdirSync(join(T, 'docs')); writeFileSync(join(T, 'docs/protected_uploaded.json'), JSON.stringify({paths: ['stories/t1.txt']})); mkdirSync(join(T, 'stories')); writeFileSync(join(T, 'stories/t1.txt'), 'one');
execSync('git init -q && git add -A && git -c user.email=a@b -c user.name=t commit -qm base', {cwd: T});
let bad = 0; const t = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad = 1; };
t('untouched protected file passes', changedProtected('HEAD', T).diff.length === 0);
writeFileSync(join(T, 'stories/t1.txt'), 'two'); t('an edited protected file is reported', changedProtected('HEAD', T).diff.some((d) => /M\tstories\/t1\.txt/.test(d)));
process.exit(bad);
