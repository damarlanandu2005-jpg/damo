"""Shared helpers for the T-series (script -> LINES, big phrase captions)."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
STORIES = os.path.join(HERE, "..", "stories")


def lines_from(fname):
    txt = open(os.path.join(STORIES, fname), encoding="utf8").read()
    txt = "\n".join(l for l in txt.splitlines() if not l.lstrip().startswith("#"))
    txt = re.sub(r"\[[^\]]*\]", " ", txt)
    sents = []
    for para in txt.split("\n"):
        para = " ".join(para.split())
        if not para:
            continue
        sents += [s.strip() for s in re.findall(r"[^.!?]+[.!?]+(?:\s*[\"”])?|[^.!?]+$", para) if s.strip()]
    # merge very short fragments (<=2 words) into the next sentence so lines stay speakable
    out = []
    for s in sents:
        if out and len(out[-1].split()) <= 2 and not re.search(r"[!]$", out[-1]):
            out[-1] = out[-1] + " " + s
        else:
            out.append(s)
    return [(f"L{i + 1:02d}", s, "n", 0.0) for i, s in enumerate(out)]


import skia
import render as R
from rig import col, fill


def build_chunks(tl, maxw=3, maxch=17):
    """per word: (display text, chunk id, index in chunk). Chunks break on punctuation / length / line start."""
    words = tl["words"]; out = [None] * len(words); cid = 0
    for l in tl["lines"]:
        toks = []
        for tk in l["text"].split():
            parts = [p for p in re.split(r"[^A-Za-z']+", tk) if p]
            for j, p in enumerate(parts):
                toks.append((p, (j == len(parts) - 1) and bool(re.search(r"[.,!?:;]$", tk))))
        n = l["w1"] - l["w0"]
        if len(toks) != n:
            toks = [(words[i]["word"], True) for i in range(l["w0"], l["w1"])]
        cur = []; 
        for (p, brk), i in zip(toks, range(l["w0"], l["w1"])):
            if cur and (len(cur) >= maxw or sum(len(x) + 1 for x in cur) + len(p) > maxch):
                cid += 1; cur = []
            out[i] = (p.upper(), cid, len(cur)); cur.append(p)
            if brk:
                cid += 1; cur = []
        cid += 1
    return out


_CH = {}


def make_caption(fontkey="cap2", y=0.71, active="#ffe45e"):
    def caption(c, T, tl, fonts):
        if id(tl) not in _CH:
            _CH[id(tl)] = build_chunks(tl)
        ch = _CH[id(tl)]; wd = tl["words"]
        cur = None
        for k, w in enumerate(wd):
            s0 = w["start"] if k > 0 else 0.0
            s1 = wd[k + 1]["start"] if k + 1 < len(wd) else tl["duration"]
            if s0 <= T < s1:
                cur = k; break
        if cur is None:
            return
        cid = ch[cur][1]; font = fonts[fontkey]
        ws = [k for k in range(len(wd)) if ch[k][1] == cid and k <= cur]
        sp = font.measureText(" ")
        widths = [font.measureText(ch[k][0]) for k in ws]
        total = sum(widths) + sp * (len(ws) - 1)
        full = [k for k in range(len(wd)) if ch[k][1] == cid]
        tot_full = sum(font.measureText(ch[k][0]) for k in full) + sp * (len(full) - 1)
        x = 360 - tot_full / 2; base = R.H * y
        for k, wdt in zip(ws, widths):
            tw = T - (wd[k]["start"] if k > 0 else 0.0)
            pop = 1.0 + 0.22 * max(0.0, 1 - tw / 0.09) ** 2 if k == cur else 1.0
            c.save(); c.translate(x + wdt / 2, base - 22); c.scale(pop, pop); c.translate(-wdt / 2, 22)
            c.drawString(ch[k][0], 3, 6, font, fill("#000000", 120))
            ost = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=11); ost.setColor(col("#101018")); ost.setStrokeJoin(skia.Paint.kRound_Join)
            c.drawString(ch[k][0], 0, 0, font, ost)
            c.drawString(ch[k][0], 0, 0, font, fill(active if k == cur else "#ffffff"))
            c.restore(); x += wdt + sp
    return caption
