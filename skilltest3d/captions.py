# Word-by-word captions from words.json -> captions.ass (a few words on screen, the spoken one in yellow). Usage: python3 captions.py <film seconds>
# Font is Noto Sans Telugu (apt install fonts-noto-core); change the Style line for another language.
import json, re, sys
END = float(sys.argv[1]) if len(sys.argv) > 1 else None   # film length in seconds: python3 captions.py 41.8
words = json.load(open('words.json'))
def tc(t): return f'{int(t // 3600)}:{int(t // 60 % 60):02d}:{t % 60:05.2f}'
chunks, cur = [], []
for w, a, b in words:
    shown = re.sub(r'[,;:—]+$', '', w)
    if cur and len(' '.join(x[0] for x in cur) + ' ' + shown) > 22: chunks.append(cur); cur = []
    cur.append((shown, a, b))
    if re.search(r'[.,;:!?—"]$', w) or len(cur) == 3: chunks.append(cur); cur = []
if cur: chunks.append(cur)
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Noto Sans Telugu,94,&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,1,0,0,0,100,100,0,0,1,7,3,2,90,90,430,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
lines = []
for k, ch in enumerate(chunks):
    stop = min(chunks[k + 1][0][1] if k + 1 < len(chunks) else END, ch[-1][2] + 0.35)
    for i, (w, a, b) in enumerate(ch):
        end = ch[i + 1][1] if i + 1 < len(ch) else stop
        text = ' '.join(f'{{\\c&H33E6FF&}}{x[0]}{{\\c&HFFFFFF&}}' if j == i else x[0] for j, x in enumerate(ch))
        lines.append(f'Dialogue: 0,{tc(a)},{tc(end)},C,,0,0,0,,{text}')
open('captions.ass', 'w').write(head + '\n'.join(lines) + '\n')
print(len(chunks), 'caption lines,', len(lines), 'word steps')
