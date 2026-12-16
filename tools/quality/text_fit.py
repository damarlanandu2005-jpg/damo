#!/usr/bin/env python3
"""Deterministic text-fit check for burned captions (.ass). No AI, no render.
   python3 tools/quality/text_fit.py captions.ass [--json] [--font-file PATH]
Each Dialogue line is measured with the real font at the style's size (PlayResX space) against the free width (PlayResX - MarginL - MarginR - 2*outline).
  FAIL  line wider than the free width (it would be cut off or wrapped under the safe area)
  BLOCK the font that the style names, or one with the needed glyphs, is not installed: the fit cannot be measured, and an unmeasured line is NEVER reported as fitting
Exit 0 ok, 1 FAIL or BLOCK."""
import sys, re, json, subprocess
from PIL import ImageFont
def style(txt):
    st = re.search(r'^Style:\s*C,(.*)$', txt, re.M).group(1).split(',')
    return {'font': st[0], 'size': int(st[1]), 'outline': float(st[15]), 'ml': int(st[18]), 'mr': int(st[19])}
def font_file(name):
    r = subprocess.run(['fc-match', '-f', '%{file}|%{family}', name], capture_output=True, text=True).stdout.split('|', 1)
    return r[0], (r[1] if len(r) > 1 else '')
def covers(path, text):   # does the font have a glyph for every non-space character?
    try:
        from fontTools.ttLib import TTFont
        f = TTFont(path, fontNumber=0, lazy=True); cmap = f.getBestCmap(); return all(ord(c) in cmap for c in text if not c.isspace())
    except Exception:
        return None
def check(ass_text, font_override=None):
    S = style(ass_text); playx = int(re.search(r'PlayResX:\s*(\d+)', ass_text).group(1)); free = playx - S['ml'] - S['mr'] - 2 * S['outline']
    path, fam = (font_override, 'override') if font_override else font_file(S['font'])
    fails, blocks, rows = [], [], []
    if not font_override and S['font'].lower() not in fam.lower(): blocks.append(f'font "{S["font"]}" is not installed (fc-match gives "{fam}"): fit cannot be measured here')
    font = ImageFont.truetype(path, S['size']) if path else None
    for m in re.finditer(r'^Dialogue:\s*(?:[^,]*,){9}(.*)$', ass_text, re.M):
        txt = re.sub(r'\{[^}]*\}', '', m.group(1)).replace('\\N', ' ').strip()
        if not txt or font is None: continue
        c = covers(path, txt)
        if c is False: blocks.append(f'line "{txt[:30]}": the font has no glyphs for it (fit cannot be measured)'); continue
        w = font.getlength(txt); rows.append({'text': txt, 'width': round(w), 'free': round(free)})
        if w > free: fails.append(f'line "{txt[:40]}" is {w:.0f}px wide, free width is {free:.0f}px')
    return {'font': S['font'], 'size': S['size'], 'free_px': free, 'lines': len(rows), 'fails': fails, 'blocks': sorted(set(blocks))[:5]}
if __name__ == '__main__':
    a = sys.argv[1:]; o = a[a.index('--font-file') + 1] if '--font-file' in a else None; r = check(open(a[0], encoding='utf-8').read(), o)
    if '--json' in a: print(json.dumps(r, indent=1))
    else:
        for x in r['fails']: print('FAIL', x)
        for x in r['blocks']: print('BLOCK', x)
        print(f"text fit: {r['lines']} lines measured, {len(r['fails'])} too wide, {len(r['blocks'])} blocked (free width {r['free_px']:.0f}px)")
    sys.exit(1 if r['fails'] or r['blocks'] else 0)
