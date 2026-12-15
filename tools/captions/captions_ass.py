#!/usr/bin/env python3
"""Word-by-word captions from a words file -> .ass (a few words on screen, the spoken one in yellow).
   python3 tools/captions/captions_ass.py [--words words.json] [--out captions.ass] [--font NAME] [--size N] [--margin-v N]
                                          [--end SECONDS] [--max-chars N] [--max-words N]
words file: [[word, start_s, end_s], ...].  Defaults are the values of weaver3d/captions.py, so with no flags the output is identical to it."""
import argparse, json, re
ap = argparse.ArgumentParser()
ap.add_argument('--words', default='words.json'); ap.add_argument('--out', default='captions.ass')
ap.add_argument('--font', default='Noto Sans Telugu'); ap.add_argument('--size', type=int, default=94); ap.add_argument('--margin-v', type=int, default=430)
ap.add_argument('--end', type=float, default=60.2, help='time the last caption may last until'); ap.add_argument('--max-chars', type=int, default=22); ap.add_argument('--max-words', type=int, default=3)
A = ap.parse_args()
words = json.load(open(A.words))
def tc(t): return f'{int(t // 3600)}:{int(t // 60 % 60):02d}:{t % 60:05.2f}'
chunks, cur = [], []
for w, a, b in words:
    shown = re.sub(r'[,;:—]+$', '', w)
    if cur and len(' '.join(x[0] for x in cur) + ' ' + shown) > A.max_chars: chunks.append(cur); cur = []
    cur.append((shown, a, b))
    if re.search(r'[.,;:!?—"]$', w) or len(cur) == A.max_words: chunks.append(cur); cur = []
if cur: chunks.append(cur)
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,{A.font},{A.size},&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,1,0,0,0,100,100,0,0,1,7,3,2,90,90,{A.margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
lines = []
for k, ch in enumerate(chunks):
    stop = min(chunks[k + 1][0][1] if k + 1 < len(chunks) else A.end, ch[-1][2] + 0.35)
    for i, (w, a, b) in enumerate(ch):
        end = ch[i + 1][1] if i + 1 < len(ch) else stop
        text = ' '.join(f'{{\\c&H33E6FF&}}{x[0]}{{\\c&HFFFFFF&}}' if j == i else x[0] for j, x in enumerate(ch))
        lines.append(f'Dialogue: 0,{tc(a)},{tc(end)},C,,0,0,0,,{text}')
open(A.out, 'w').write(head + '\n'.join(lines) + '\n')
print(len(chunks), 'caption lines,', len(lines), 'word steps')
