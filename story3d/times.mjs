// pull the timeline out of the page, then write sound times and captions
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: 378, height: 672}});
await p.goto(`file://${process.cwd()}/page.html`, {timeout: 240000}); await p.waitForFunction('window.done', null, {timeout: 240000});
const T = await p.evaluate(() => window.TIMES); await b.close();
writeFileSync('times.json', JSON.stringify(T));
const ts = (s) => { const c = Math.round(s * 100); return `0:${String(Math.floor(c / 6000)).padStart(2, '0')}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
// one to two short words at a time, like the reference
const chunks = [];
for (const w of T.words) { const last = chunks.at(-1); if (last && last.line === w.line && !/[.?!,]"?$/.test(last.text) && (last.text + ' ' + w.text).length <= 11) { last.text += ' ' + w.text; last.end = w.until; } else chunks.push({line: w.line, text: w.text, start: w.start, end: w.until}); }
const head = `[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: W,Inter,96,&H00FFFFFF,&H00150812,&H80000000,1,1,9,3,2,60,60,470,1\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n`;
writeFileSync('captions.ass', head + chunks.map((c) => `Dialogue: 0,${ts(c.start)},${ts(c.end)},W,{\\fscx86\\fscy86\\t(0,90,\\fscx100\\fscy100)}${c.text.replace(/"/g, '')}`).join('\n') + '\n');
// the script with times, for recording the voice
writeFileSync('voice_script.txt', 'Honey in the Keyhole - narrator script (times are in this draft video)\n\n' + T.lines.map((l) => `[${l.start.toFixed(1)}s] ${l.text}`).join('\n') + `\n\nTotal ${T.duration.toFixed(1)} s. Record in your own pace; the video gets retimed to your audio.\n`);
console.log(chunks.length, 'captions', T.duration);
