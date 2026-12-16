#!/usr/bin/env node
// Dialogue / voice timing: finds when each story line is spoken (from the aligned words) and checks it against the shot plan.
//   node tools/story/line_times.mjs <story.json> <words.json> [--lang te|en] [--plan plan.json] [--tolerance 0.6] [--out line_times.json]
// words.json = [[word, start_s, end_s], ...] from tools/audio/align_words.py. Lines are consecutive, so line N owns the next (words in line N) words.
// With --plan: every shot.voice entry must have its line START inside that shot (tolerance seconds early); a line that starts in another shot is an ERROR (exit 1).
import {readFileSync, writeFileSync} from 'node:fs'; import {resolve} from 'node:path';
export function lineTimes(story, words, lang = 'te') {
  const out = {}; let i = 0; for (const l of story.lines) { const n = (l[lang] ?? l.en).trim().split(/\s+/).filter(Boolean).length; const w = words.slice(i, i + n); i += n; if (w.length < n) throw new Error(`aligned words ran out at line ${l.id}: need ${n}, have ${w.length}`); out[l.id] = {start: w[0][1], end: w.at(-1)[2], words: n}; }
  if (i !== words.length) throw new Error(`story has ${i} words in ${lang}, the aligned file has ${words.length}: the voice does not match the script`);
  return out;
}
export function syncCheck(plan, times, tol = 0.6) {
  const E = []; for (const sh of plan.shots) for (const v of sh.voice ?? []) { const t = times[v.line]; if (!t) { E.push(`shot ${sh.id}: line ${v.line} has no timing`); continue; } if (t.start < sh.start - tol || t.start >= sh.end) E.push(`shot ${sh.id}: line ${v.line} is spoken at ${t.start.toFixed(2)} s, outside the shot (${sh.start}-${sh.end} s): retime the shot or move the voice entry`); }
  return E;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const a = process.argv.slice(2), [sf, wf] = a.filter((x, i) => !x.startsWith('--') && !(i && a[i - 1].startsWith('--'))), g = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  try {
    const times = lineTimes(JSON.parse(readFileSync(resolve(sf), 'utf8')), JSON.parse(readFileSync(resolve(wf), 'utf8')), g('--lang', 'te'));
    if (g('--out')) writeFileSync(resolve(g('--out')), JSON.stringify(times, null, 1) + '\n');
    const E = g('--plan') ? syncCheck(JSON.parse(readFileSync(resolve(g('--plan')), 'utf8')), times, +g('--tolerance', 0.6)) : [];
    for (const [id, t] of Object.entries(times)) console.log(`${id}: ${t.start.toFixed(2)}-${t.end.toFixed(2)} s`); E.forEach((m) => console.log('ERROR ' + m)); process.exit(E.length ? 1 : 0);
  } catch (e) { console.log('ERROR ' + e.message); process.exit(1); }
}
