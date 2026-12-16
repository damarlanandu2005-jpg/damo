// Every category in library/categories.json has its directory, and every populated one really has entries; no category claims more than it holds.
import {readFileSync, readdirSync, existsSync} from 'node:fs'; import {join, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..'), C = JSON.parse(readFileSync(join(ROOT, 'library/categories.json'), 'utf8')).categories; let bad = 0;
for (const [k, c] of Object.entries(C)) {
  const dir = join(ROOT, c.dir), entries = existsSync(dir) ? readdirSync(dir).filter((x) => !x.startsWith('README') && !x.startsWith('.')) : [], pop = /^populated/.test(c.status);
  const ok = existsSync(dir) && (pop ? entries.length > 0 : entries.length === 0); console.log(ok ? 'PASS' : 'FAIL', `${k}: ${pop ? 'populated' : 'scaffolding'} matches the folder (${entries.length} entries)`); if (!ok) bad++;
}
process.exit(bad ? 1 : 0);
