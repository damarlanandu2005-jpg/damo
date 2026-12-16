#!/usr/bin/env node
// Standing rule: do not touch already-uploaded videos. docs/protected_uploaded.json lists their files; this fails if any of them differs from the base ref (default origin/main).
//   node tools/ci/check_uploaded_untouched.mjs [--base origin/main]
import {execFileSync} from 'node:child_process'; import {readFileSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export function changedProtected(base, root = ROOT) {
  const list = JSON.parse(readFileSync(join(root, 'docs/protected_uploaded.json'), 'utf8')).paths, git = (...a) => execFileSync('git', a, {cwd: root, encoding: 'utf8'});
  const diff = git('diff', '--name-status', base, '--', ...list).split('\n').filter(Boolean);   // committed and uncommitted differences against the base
  return {list, diff};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = process.argv.includes('--base') ? process.argv[process.argv.indexOf('--base') + 1] : 'origin/main', {list, diff} = changedProtected(base);
  diff.forEach((d) => console.log('FAIL changed: ' + d)); console.log(diff.length ? `${diff.length} uploaded-video file(s) differ from ${base}` : `uploaded videos untouched (${list.length} files compared with ${base})`); process.exit(diff.length ? 1 : 0);
}
