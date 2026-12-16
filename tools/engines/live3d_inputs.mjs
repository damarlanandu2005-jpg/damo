#!/usr/bin/env node
// Story + aligned voice -> the two input files engine C (src/live3d) reads: timeline.json {duration, lines[]} and holds.json (one "hold" per quoted-dialogue line: who speaks, when, text, voice envelope at 30 fps).
//   node tools/engines/live3d_inputs.mjs <story.json> <words.json> <env30.json> <out_dir> [--lang te|en] [--tail 0.5]
// A hold is only made for a line with dialogue:true (mouths move only in quoted dialogue). The film's scenes and cameras stay in src/live3d/film.js (engine-owned).
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'; import {join, resolve} from 'node:path'; import {fileURLToPath} from 'node:url'; import {lineTimes} from '../story/line_times.mjs';
export function inputs(story, words, env, lang = 'te', tail = 0.5) {
  const times = lineTimes(story, words, lang);
  return {timeline: {duration: +(words.at(-1)[2] + tail).toFixed(2), lines: story.lines.map((l) => l[lang] ?? l.en)},
    holds: story.lines.filter((l) => l.dialogue).map((l) => { const t = times[l.id]; return {t: +t.start.toFixed(2), dur: +(t.end - t.start).toFixed(3), clip: l.id, who: l.speaker, face: l.face ?? null, text: l[lang] ?? l.en, env: env.slice(Math.floor(t.start * 30), Math.ceil(t.end * 30))}; })};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), P = a.filter((x, k) => !x.startsWith('--') && !(k && a[k - 1].startsWith('--'))), g = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  try { const r = inputs(JSON.parse(readFileSync(resolve(P[0]), 'utf8')), JSON.parse(readFileSync(resolve(P[1]), 'utf8')), JSON.parse(readFileSync(resolve(P[2]), 'utf8')), g('--lang', 'te'), +g('--tail', 0.5)); mkdirSync(resolve(P[3]), {recursive: true}); writeFileSync(join(resolve(P[3]), 'timeline.json'), JSON.stringify(r.timeline, null, 1)); writeFileSync(join(resolve(P[3]), 'holds.json'), JSON.stringify(r.holds, null, 1)); console.log(`timeline.json (${r.timeline.lines.length} lines, ${r.timeline.duration} s), holds.json (${r.holds.length} dialogue holds)`); } catch (e) { console.log('ERROR ' + e.message); process.exit(1); }
}
