// node tools/brand/brand_test.mjs : branding overlay on a still test image and on a 1.5 s plain clip (not a film). Checks positions, skipping of owner inputs, and the end card.
import {mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url'; import {execFileSync} from 'node:child_process';
import {buildFilter, status} from './brand.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), W = mkdtempSync(join(tmpdir(), 'brand-')); let bad = 0;
const t = (name, ok, extra = '') => { console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : extra); if (!ok) bad++; };
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const px = (img, x, y) => { const o = execFileSync('ffmpeg', ['-v', 'error', '-i', img, '-vf', `crop=1:1:${x}:${y},format=rgb24`, '-f', 'rawvideo', '-'], {encoding: 'buffer'}); return [...o]; };
const maxDiff = (a, b, x, y, w, h) => { const g = (f) => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', `crop=${w}:${h}:${x}:${y},format=gray`, '-f', 'rawvideo', '-'], {encoding: 'buffer', maxBuffer: 1 << 26}); const A = g(a), B = g(b); let m = 0; for (let i = 0; i < A.length; i++) m = Math.max(m, Math.abs(A[i] - B[i])); return m; };
// 1. status per channel: mani has logo + watermark, end card is an owner input; stickman has nothing the owner has not given
const sm = Object.fromEntries(status('mani').map((s) => [s.element, s.state])), ss = Object.fromEntries(status('stickman').map((s) => [s.element, s.state]));
t('mani: logo and watermark ready, end card is an owner input', sm.logo === 'ready' && sm.watermark === 'ready' && sm.end_card === 'owner_input', JSON.stringify(sm));
t('stickman: logo, watermark and end card are owner inputs (never invented)', ss.logo === 'owner_input' && ss.watermark === 'owner_input' && ss.end_card === 'owner_input', JSON.stringify(ss));
// 2. still image 1080x1920: logo, title pill and watermark land where the layout says; the rest of the picture is untouched
const base = join(W, 'base.png'), out = join(W, 'mani.png'); ff('-f', 'lavfi', '-i', 'color=c=0x808080:s=1080x1920:d=1', '-frames:v', '1', base);
const B = buildFilter('mani', {title: 'Test title', size: [1080, 1920]}); t('mani applies logo, title pill and watermark; end card skipped', B.applied.join() === 'logo,title_pill,watermark' && B.skipped.some((s) => s.startsWith('end_card')), JSON.stringify(B));
ff('-i', base, ...B.inputs.flatMap((f) => ['-i', f]), '-filter_complex', B.filter, '-map', '[outv]', '-frames:v', '1', out);
t('logo changes the top-left square', maxDiff(base, out, 36, 36, 108, 108) > 40); t('title pill is white at y=165..257', px(out, 20, 200)[0] === 128 && px(out, 540, 170).every((v) => v > 230), JSON.stringify(px(out, 540, 170)));
t('watermark changes the right side at y=1250..1293', maxDiff(base, out, 700, 1235, 345, 62) > 20); t('the middle of the picture is untouched', maxDiff(base, out, 200, 600, 600, 400) === 0);
// 3. same layout scales to another size
const B2 = buildFilter('mani', {title: 'x', size: [540, 960]}); t('layout scales with the frame (540 wide halves every number)', B2.filter.includes('overlay=18:18') && B2.filter.includes('scale=54:54'), B2.filter.slice(0, 120));
// 4. stickman: nothing to apply, filter is a pass-through
const S = buildFilter('stickman', {size: [1080, 1920]}); t('stickman without owner inputs is a pass-through', S.filter === '[0:v]null[outv]' && S.applied.length === 0);
// 5. end card with a temporary channel that has one: last second gets a dark veil + text
const R = join(W, 'root'); mkdirSync(join(R, 'channels/demo'), {recursive: true}); copyFileSync(join(ROOT, 'channels/mani/logo.png'), join(R, 'channels/demo/logo.png'));
writeFileSync(join(R, 'channels/demo/channel.json'), JSON.stringify({channel: 'demo', logo: 'channels/demo/logo.png', watermark_text: 'DEMO', end_card: {text: 'See you next time', seconds: 1}}));
const E = buildFilter('demo', {duration: 1.5, size: [270, 480]}, R); t('end card is applied when the channel defines it', E.applied.includes('end_card'), JSON.stringify(E.applied));
const clip = join(W, 'c.mp4'), oc = join(W, 'o.mp4'); ff('-f', 'lavfi', '-i', 'color=c=0x808080:s=270x480:d=1.5:r=10', '-pix_fmt', 'yuv420p', clip);
ff('-i', clip, ...E.inputs.flatMap((f) => ['-i', f]), '-filter_complex', E.filter, '-map', '[outv]', '-pix_fmt', 'yuv420p', oc);
ff('-ss', '0.2', '-i', oc, '-frames:v', '1', join(W, 'early.png')); ff('-ss', '1.3', '-i', oc, '-frames:v', '1', join(W, 'late.png'));
const e = px(join(W, 'early.png'), 135, 300)[0], l = px(join(W, 'late.png'), 20, 300)[0]; t('end card veil appears only in the last second', e > 100 && l < 60, `early ${e} late ${l}`);
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
