#!/usr/bin/env node
// Final stage: update videos/MANIFEST.csv for a project (one row, replaced if it exists) from the run record. Never touches rows of other videos.
//   node tools/orchestrate/record.mjs <project> <run_dir> [--note "text"]
import {readFileSync, writeFileSync, existsSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), [project, runDir, ...o] = process.argv.slice(2), note = o.includes('--note') ? o[o.indexOf('--note') + 1] : '';
if (!project || !runDir) { console.error('usage: record.mjs <project> <run_dir> [--note text]'); process.exit(2); }
const fin = join(ROOT, runDir, 'final.mp4'); if (!existsSync(fin)) { console.error('no final.mp4 in ' + runDir); process.exit(1); }
const f = join(ROOT, 'videos/MANIFEST.csv'), lines = readFileSync(f, 'utf8').trimEnd().split('\n'), q = (s) => (/[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const row = [project, q(`${project} (pipeline test)`), 'D shared film page + library', 'film3d + films/' + project, '', q('built by the pipeline; ' + (note || 'test content, not uploaded')), ''].join(',');
const out = lines.filter((l) => !l.startsWith(project + ',')); out.push(row); writeFileSync(f, out.join('\n') + '\n'); console.log('MANIFEST row written for ' + project);
// content/tracker.csv: one row for the project (replaced if present), status "test" so it is never mistaken for an upload; gate_video = pass because the run only reaches this stage when qc passed
const tf = join(ROOT, 'content/tracker.csv'), tl = readFileSync(tf, 'utf8').trimEnd().split('\n'), id = 'pipe_' + project, trow = [id, 'pipeline_test', 'te', q(project + ' (pipeline test, synthetic stand-in voice)'), 'comedy', 'test', '', 'pass', '', '', '', q('TEST CONTENT, not for upload. run ' + runDir + '; ' + (note || 'built by tools/orchestrate'))].join(',');
writeFileSync(tf, tl.filter((l) => !l.startsWith(id + ',')).concat(trow).join('\n') + '\n'); console.log('tracker row written for ' + id);
