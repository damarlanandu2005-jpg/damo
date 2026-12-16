#!/usr/bin/env node
// Aligned words (tools/audio/align_words.py) + story file -> engine A's timeline.json {words, lines, duration}.
// Engine A normally aligns an English recording itself (align_el.py, pocketsphinx); this lets it consume the shared aligner (also for Telugu) so every engine reads the same timing.
//   node tools/engines/timeline_2d.mjs <story.json> <words.json> <out_dir> [--lang te|en] [--tail 0.5]
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'; import {join, resolve} from 'node:path'; import {fileURLToPath} from 'node:url';
export function timeline(story, words, lang = 'te', tail = 0.5) {
  const W = [], L = []; let i = 0;
  for (const l of story.lines) { const n = (l[lang] ?? l.en).trim().split(/\s+/).filter(Boolean).length, w = words.slice(i, i + n); if (w.length < n) throw new Error(`aligned words ran out at line ${l.id}`); w.forEach((x) => W.push({word: x[0], start: x[1], end: x[2], line: l.id})); L.push({id: l.id, text: l.en, start: w[0][1], end: w.at(-1)[2], w0: i, w1: i + n}); i += n; }
  if (i !== words.length) throw new Error(`story has ${i} words in ${lang}, aligned file has ${words.length}`);
  return {words: W, lines: L, duration: +(words.at(-1)[2] + tail).toFixed(3)};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), [sf, wf, out] = a.filter((x, k) => !x.startsWith('--') && !(k && a[k - 1].startsWith('--'))), g = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  try { const tl = timeline(JSON.parse(readFileSync(resolve(sf), 'utf8')), JSON.parse(readFileSync(resolve(wf), 'utf8')), g('--lang', 'te'), +g('--tail', 0.5)); mkdirSync(resolve(out), {recursive: true}); writeFileSync(join(resolve(out), 'timeline.json'), JSON.stringify(tl, null, 1)); console.log(`timeline.json: ${tl.lines.length} lines, ${tl.words.length} words, ${tl.duration} s`); } catch (e) { console.log('ERROR ' + e.message); process.exit(1); }
}
