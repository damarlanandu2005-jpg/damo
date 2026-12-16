#!/usr/bin/env node
// Channel branding overlay: logo, title pill, watermark and end card, all taken from channels/<channel>/channel.json and placed at the SAME positions in every video (blueprint 01_look.md).
//   node tools/brand/brand.mjs check <channel>                                   what is ready and what is still an owner input
//   node tools/brand/brand.mjs apply <channel> <in> <out> [--title "text"] [--lang te|en] [--duration S]   overlay onto a video or a still image (ffmpeg)
// Layout (1080x1920 reference, scaled for other sizes): logo 108 px at (36,36); title pill white rounded box at y=165 centred; watermark right aligned at x=1045, baseline y=1293, 28% white, bold 56 px;
// end card (last `seconds` of the film): dark veil + the owner's text centred. These numbers are the ones the live-3D film already used, so old and new films match.
// An element whose channel field is missing or "TBD by owner" is SKIPPED and reported, never invented. The title never reveals the twist (the owner writes it per video).
import {readFileSync, existsSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url'; import {execFileSync, spawnSync} from 'node:child_process';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const LAYOUT = {ref: [1080, 1920], logo: {x: 36, y: 36, size: 108}, title: {y: 165, h: 92, font: 50, pad: 28}, watermark: {right: 1045, baseline: 1293, font: 56, alpha: 0.28}, end: {font: 64, veil: 0.72}};
const tbd = (v) => v == null || v === '' || (typeof v === 'string' && /^tbd\b/i.test(v.trim()));
export function channel(name, root = ROOT) { const f = join(root, 'channels', name, 'channel.json'); if (!existsSync(f)) throw new Error(`no channel "${name}" (channels/${name}/channel.json)`); return JSON.parse(readFileSync(f, 'utf8')); }
export function status(name, root = ROOT) {
  const c = channel(name, root), S = [];
  S.push({element: 'logo', state: !tbd(c.logo) && existsSync(join(root, c.logo)) ? 'ready' : 'owner_input', detail: c.logo});
  S.push({element: 'watermark', state: !tbd(c.watermark_text) ? 'ready' : 'owner_input', detail: c.watermark_text});
  const ec = c.end_card; S.push({element: 'end_card', state: ec && typeof ec === 'object' && !tbd(ec.text) ? 'ready' : 'owner_input', detail: typeof ec === 'object' ? ec.text : ec});
  S.push({element: 'title_pill', state: 'per_video', detail: 'the owner writes it for each video; it never reveals the twist'});
  return S;
}
const FONTS = {en: ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'], te: ['/usr/share/fonts/truetype/noto/NotoSansTelugu-Bold.ttf', '/usr/share/fonts/truetype/noto/NotoSansTelugu-Regular.ttf', '/usr/share/fonts/opentype/noto/NotoSansTelugu-Bold.ttf']};
const font = (lang) => { const f = (FONTS[lang] ?? FONTS.en).find(existsSync); if (!f) throw new Error(`no ${lang} font installed (Telugu titles need Noto Sans Telugu on the machine that applies the brand)`); return f; };
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/:/g, '\\:').replace(/'/g, '’').replace(/%/g, '\\%');
export function buildFilter(name, {title, lang = 'en', duration, size = [1080, 1920]} = {}, root = ROOT) {   // -> {inputs, filter, applied, skipped}
  const c = channel(name, root), k = size[0] / LAYOUT.ref[0], L = LAYOUT, inputs = [], applied = [], skipped = [], r = (v) => Math.round(v * k);
  const st = Object.fromEntries(status(name, root).map((x) => [x.element, x])), seg = [];   // each segment: (in, out) => filter text
  if (st.logo.state === 'ready') { inputs.push(join(root, c.logo)); const idx = inputs.length; seg.push((i, o) => `[${idx}:v]scale=${r(L.logo.size)}:${r(L.logo.size)}[lg];[${i}][lg]overlay=${r(L.logo.x)}:${r(L.logo.y)}[${o}]`); applied.push('logo'); } else skipped.push('logo (owner input: ' + st.logo.detail + ')');
  if (title) { const f = font(lang), h = r(L.title.h), w = Math.max(r(200), Math.round(title.length * L.title.font * 0.62 * k) + r(L.title.pad * 2));
    seg.push((i, o) => `[${i}]drawbox=x=(iw-${w})/2:y=${r(L.title.y)}:w=${w}:h=${h}:color=white@0.97:t=fill,drawtext=fontfile=${f}:text='${esc(title)}':fontsize=${r(L.title.font)}:fontcolor=0x121212:x=(w-text_w)/2:y=${r(L.title.y)}+(${h}-text_h)/2[${o}]`); applied.push('title_pill'); } else skipped.push('title_pill (no --title given)');
  if (st.watermark.state === 'ready') { seg.push((i, o) => `[${i}]drawtext=fontfile=${font('en')}:text='${esc(c.watermark_text)}':fontsize=${r(L.watermark.font)}:fontcolor=white@${L.watermark.alpha}:x=${r(L.watermark.right)}-text_w:y=${r(L.watermark.baseline)}-text_h*0.8[${o}]`); applied.push('watermark'); } else skipped.push('watermark (owner input)');
  if (st.end_card.state === 'ready' && duration) { const e = c.end_card, s0 = Math.max(0, duration - (e.seconds ?? 2));
    seg.push((i, o) => `[${i}]drawbox=x=0:y=0:w=iw:h=ih:color=black@${L.end.veil}:t=fill:enable='gte(t,${s0})',drawtext=fontfile=${font(e.lang ?? lang)}:text='${esc(e.text)}':fontsize=${r(L.end.font)}:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2:enable='gte(t,${s0})'[${o}]`); applied.push('end_card'); } else skipped.push('end_card (' + (st.end_card.state === 'ready' ? 'no --duration' : 'owner input') + ')');
  if (!seg.length) return {inputs, filter: '[0:v]null[outv]', applied, skipped};
  const parts = seg.map((f, n) => f(n ? `s${n}` : '0:v', n === seg.length - 1 ? 'outv' : `s${n + 1}`)); return {inputs, filter: parts.join(';'), applied, skipped};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, ch, inp, out, ...rest] = process.argv.slice(2), arg = (f, d) => (rest.includes(f) ? rest[rest.indexOf(f) + 1] : d);
  if (cmd === 'check') { for (const s of status(ch)) console.log(`${s.state.padEnd(12)} ${s.element}: ${s.detail ?? ''}`); process.exit(0); }
  if (cmd !== 'apply' || !ch || !inp || !out) { console.error('usage: brand.mjs check <channel> | apply <channel> <in> <out> [--title T] [--lang te|en] [--duration S]'); process.exit(2); }
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', inp])).streams[0];
  const isVid = /\.(mp4|mov)$/.test(inp), dur = arg('--duration') ? +arg('--duration') : isVid ? +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', inp], {encoding: 'utf8'}) : undefined;   // a video gets its own length, so the end card lands on its last seconds
  const B = buildFilter(ch, {title: arg('--title'), lang: arg('--lang', 'en'), duration: dur, size: [probe.width, probe.height]});
  const a = ['-y', '-v', 'error', '-i', inp, ...B.inputs.flatMap((f) => ['-i', f]), '-filter_complex', B.filter, '-map', '[outv]', ...(/\.(mp4|mov)$/.test(out) ? ['-map', '0:a?', '-c:a', 'copy', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p'] : ['-frames:v', '1']), out];
  const r = spawnSync('ffmpeg', a, {encoding: 'utf8'}); if (r.status) { console.error(r.stderr); process.exit(1); }
  console.log(JSON.stringify({out, applied: B.applied, skipped: B.skipped}));
}
