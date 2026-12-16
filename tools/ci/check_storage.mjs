#!/usr/bin/env node
// Storage guard (PINNED/blueprint/04_storage.md): the repo is PUBLIC, so no media, no voice recordings, no archives and no big files in git.
//   node tools/ci/check_storage.mjs [--update-baseline]
// Fails on a tracked file that is (a) audio/video/archive by extension or (b) over 1 MB, unless it is listed in tools/ci/storage_baseline.txt (files that were already there: they are not touched, only new ones fail).
// Also fails on files outside the agreed top-level folders. Only run on tracked files (git ls-files).
import {execSync} from 'node:child_process'; import {readFileSync, writeFileSync, existsSync, statSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), BASE = join(ROOT, 'tools/ci/storage_baseline.txt'), BIG = 1024 * 1024;
const MEDIA = /\.(mp4|mov|mkv|webm|avi|mp3|wav|m4a|aac|flac|ogg|zip|7z|tar|gz|bundle)$/i;
export function scan(files, sizeOf, baseline = new Set()) {
  const bad = []; for (const f of files) { if (baseline.has(f)) continue; const why = []; if (MEDIA.test(f)) why.push('media or archive file (goes to the private Kaggle dataset, not git)'); else if (sizeOf(f) > BIG) why.push(`${(sizeOf(f) / BIG).toFixed(1)} MB (over 1 MB goes to Kaggle)`); if (why.length) bad.push({file: f, why: why.join('; ')}); } return bad;
}
// New top-level folders (or files) must be agreed: tools/ci/top_level_allowlist.txt is the agreed set (today's folders; the old per-video 3D folders are legacy). Adding a name there is a deliberate edit that review sees.
export function topLevelIntruders(files, allowed) { return [...new Set(files.map((f) => f.split('/')[0]))].filter((n) => !allowed.has(n)).sort(); }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = execSync('git ls-files', {cwd: ROOT, encoding: 'utf8'}).split('\n').filter((f) => f && existsSync(join(ROOT, f))), size = (f) => statSync(join(ROOT, f)).size;
  if (process.argv.includes('--update-baseline')) { writeFileSync(BASE, scan(files, size).map((x) => x.file).sort().join('\n') + '\n'); console.log('baseline written'); process.exit(0); }
  const base = new Set(existsSync(BASE) ? readFileSync(BASE, 'utf8').split('\n').filter(Boolean) : []), bad = scan(files, size, base);
  const AL = join(ROOT, 'tools/ci/top_level_allowlist.txt'), intr = existsSync(AL) ? topLevelIntruders(files, new Set(readFileSync(AL, 'utf8').split('\n').filter(Boolean))) : []; intr.forEach((n) => bad.push({file: n, why: 'new top-level name outside the agreed folders (tools/ci/top_level_allowlist.txt)'}));
  bad.forEach((b) => console.log(`FAIL ${b.file}: ${b.why}`)); console.log(bad.length ? `${bad.length} new file(s) break the storage rules` : `storage guard OK (${files.length} tracked files, ${base.size} legacy exceptions)`); process.exit(bad.length ? 1 : 0);
}
