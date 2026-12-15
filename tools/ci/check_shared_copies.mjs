#!/usr/bin/env node
// CI guard: no NEW per-video copies of the shared files stick.js, audio.py and render.mjs.
// Canonical homes: assets3d/stick.js, tools/render3d/render.mjs, src/w26/audio.py (audio for library films: tools/audio/).
// The copies that already exist are listed in tools/ci/shared_copies_baseline.txt and are left alone (they keep old films rendering). A file with one of those names anywhere else FAILS,
// and so does a renamed copy whose content is identical to a canonical file. Fix: import/alias the canonical file (see projects/<name>.json esbuild_flags and docs/SHOT_PLAN.md), never copy it.
//   node tools/ci/check_shared_copies.mjs          exit 1 on a violation
import {execFileSync} from 'node:child_process'; import {readFileSync, existsSync} from 'node:fs'; import {createHash} from 'node:crypto'; import {resolve, dirname, join, basename} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const CANONICAL = ['assets3d/stick.js', 'tools/render3d/render.mjs', 'src/w26/audio.py'], NAMES = ['stick.js', 'audio.py', 'render.mjs'];
const sha = (b) => createHash('sha256').update(b).digest('hex');
export function check(files, baseline, hashOf) {
  const bad = [], base = new Set(baseline), canon = new Set(CANONICAL), canonHash = new Map(CANONICAL.filter((c) => files.includes(c)).map((c) => [hashOf(c), c]));
  for (const f of files) {
    if (canon.has(f) || base.has(f)) continue;
    if (NAMES.includes(basename(f))) { bad.push(`${f}: new copy of a shared file (${basename(f)}); use the canonical one instead`); continue; }
    if (/\.(js|mjs|py)$/.test(f)) { const h = hashOf(f); if (h && canonHash.has(h)) bad.push(`${f}: identical to ${canonHash.get(h)} (a renamed copy); use the canonical file`); }
  }
  return bad;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = execFileSync('git', ['ls-files'], {cwd: ROOT, encoding: 'utf8'}).split('\n').filter(Boolean), baseline = readFileSync(join(ROOT, 'tools/ci/shared_copies_baseline.txt'), 'utf8').split('\n').filter(Boolean);
  const bad = check(files, baseline, (f) => (existsSync(join(ROOT, f)) ? sha(readFileSync(join(ROOT, f))) : null));
  bad.forEach((m) => console.log('FAIL ' + m)); console.log(bad.length ? `${bad.length} violation(s)` : `OK: no new copies of ${NAMES.join(', ')} (${baseline.length} legacy copies tolerated)`); process.exit(bad.length ? 1 : 0);
}
