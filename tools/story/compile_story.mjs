#!/usr/bin/env node
// Story file -> scripts. One JSON file is the single source for the English and Telugu scripts, who speaks each line, and which lines are quoted dialogue.
//   node tools/story/compile_story.mjs <story.json> [--out dir] [--gate]       (--gate also runs src/script_gate.py on the English text)
// story.json: { id, title, language, bilingual, cast: {castKey: libraryAssetId}, twist: ["words never to show in title or thumbnail"], thumbnail_text?: "the words printed on the thumbnail (checked against twist)", header?: "TEST CONTENT...", lines: [{id, speaker: castKey|"narrator", dialogue: bool, en, te}] }
// Checks: unique line ids; every line has en (and te when bilingual); speaker is narrator or in cast; dialogue lines need a cast speaker; the title never contains a twist word.
// Writes <out>/script_en.txt and <out>/script_te.txt (line N of one is line N of the other) and <out>/story.compiled.json (line index, word counts).
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'; import {resolve, dirname, join} from 'node:path'; import {spawnSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export function compile(story) {
  const E = [], ids = new Set(), cast = story.cast ?? {};
  for (const k of ['id', 'title', 'lines']) if (!story[k]) E.push(`story needs "${k}"`);
  for (const [i, l] of (story.lines ?? []).entries()) {
    const at = `line ${i + 1} (${l.id ?? '?'})`; if (!l.id || ids.has(l.id)) E.push(`${at}: id missing or duplicate`); ids.add(l.id);
    if (!l.en?.trim()) E.push(`${at}: English text missing`); if (story.bilingual && !l.te?.trim()) E.push(`${at}: Telugu text missing (bilingual story: line N of both scripts must match)`);
    if (l.speaker !== 'narrator' && !(l.speaker in cast)) E.push(`${at}: speaker "${l.speaker}" is neither narrator nor in cast`);
    if (l.dialogue && l.speaker === 'narrator') E.push(`${at}: a dialogue line needs a character speaker`);
    if (/[\n]/.test(l.en + (l.te ?? ''))) E.push(`${at}: one line must be one line (no line breaks)`);
  }
  for (const w of story.twist ?? []) if (new RegExp('\\b' + w + '\\b', 'i').test(story.thumbnail_text ?? '')) E.push(`thumbnail text "${story.thumbnail_text}" contains the twist word "${w}" (never reveal the twist in a title or thumbnail)`);
  for (const w of story.twist ?? []) if (new RegExp('\\b' + w + '\\b', 'i').test(story.title ?? '')) E.push(`title "${story.title}" contains the twist word "${w}" (never reveal the twist in a title or thumbnail)`);
  return E;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), f = a.find((x) => !x.startsWith('--')); if (!f) { console.error('usage: compile_story.mjs <story.json> [--out dir] [--gate]'); process.exit(2); }
  const story = JSON.parse(readFileSync(resolve(f), 'utf8')), E = compile(story); if (E.length) { E.forEach((m) => console.log('ERROR ' + m)); process.exit(1); }
  const out = resolve(a.includes('--out') ? a[a.indexOf('--out') + 1] : dirname(resolve(f))); mkdirSync(out, {recursive: true});
  writeFileSync(join(out, 'script_en.txt'), [story.header, ...story.lines.map((l) => l.en)].filter(Boolean).join('\n') + '\n');
  if (story.bilingual) writeFileSync(join(out, 'script_te.txt'), story.lines.map((l) => l.te).join('\n') + '\n');
  writeFileSync(join(out, 'story.compiled.json'), JSON.stringify({id: story.id, lines: story.lines.map((l, i) => ({n: i + 1, id: l.id, speaker: l.speaker, dialogue: !!l.dialogue, words_en: l.en.trim().split(/\s+/).length, words_te: (l.te ?? '').trim().split(/\s+/).filter(Boolean).length}))}, null, 1) + '\n');
  console.log(`story ${story.id}: ${story.lines.length} lines compiled to ${out}`);
  if (a.includes('--gate')) { const r = spawnSync('python3', [join(ROOT, 'src/script_gate.py'), join(out, 'script_en.txt')], {stdio: 'inherit'}); process.exit(r.status ?? 1); }
}
