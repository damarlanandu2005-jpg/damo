// Strict loader for projects/<name>.json. A missing, extra or wrong-typed key stops the run: nothing falls back to a default.
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const num = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
const str = (v) => typeof v === 'string' && v.length > 0;
const strOrNull = (v) => v === null || str(v);
const SPEC = {
  project: str, folder: str, entry: str, engine: str,
  esbuild_flags: (v) => Array.isArray(v) && v.every(str),     // flags before --define/--outfile, in the order the original render.mjs used
  scale_define: str,
  env_hooks: (v) => Array.isArray(v) && v.every((x) => ['THUMB', 'VIEW'].includes(x)),
  width: num, height: num, fps: num,
  frame_dir_test: str, frame_dir_full: str, frame_digits: num,
  parts: num,
  chrome_version: str,
  chrome_args: (v) => Array.isArray(v) && v.length > 0 && v.every(str),
  video: (v) => v && typeof v === 'object' && str(v.name) && str(v.codec) && num(v.crf) && str(v.pix_fmt) && strOrNull(v.preset) && strOrNull(v.maxrate) && strOrNull(v.bufsize),
  audio: (v) => v === null,                                   // audio stays in the project's own audio.py; the shared renderer never mixes sound
  flicker_check: (v) => typeof v === 'boolean',
  verified: (v) => Array.isArray(v) && v.every(str),
};
export function loadConfig(name) {
  const file = resolve(ROOT, 'projects', `${name}.json`);
  if (!existsSync(file)) throw new Error(`no config ${file}`);
  const c = JSON.parse(readFileSync(file, 'utf8')), bad = [];
  for (const [k, ok] of Object.entries(SPEC)) { if (!(k in c)) bad.push(`missing "${k}"`); else if (!ok(c[k])) bad.push(`wrong value for "${k}": ${JSON.stringify(c[k])}`); }
  for (const k of Object.keys(c)) if (!(k in SPEC)) bad.push(`unknown key "${k}"`);
  if (c.project !== name) bad.push(`"project" is ${c.project}, file is ${name}`);
  if (!existsSync(resolve(ROOT, c.folder, c.entry))) bad.push(`entry not found: ${c.folder}/${c.entry}`);
  if (bad.length) throw new Error(`projects/${name}.json: ${bad.join('; ')}`);
  return c;
}
