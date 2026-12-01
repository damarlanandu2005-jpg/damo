"""Bright flat-cartoon backdrops + props for the T-series. Every scene is f(c, t); props are f(c, x, y, s, ...)."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth
from scenes import lin, rad, glow, sky, stars, clouds, moon, sea
from scenes3 import rr, poly, W, H
from scenes2 import draw_text

SKY = dict(day=("#2f95ee", "#86cdff", "#e2f5ff"), dusk=("#4a3a96", "#e0709a", "#ffc470"), night=("#070d36", "#14246a", "#3a4f9c"),
           storm=("#2e3548", "#5a657c", "#8e98ac"), snow=("#7a96ba", "#b8cce2", "#eaf2fa"), gold=("#ff9a3a", "#ffc86a", "#fff0b0"),
           eve=("#2a2a78", "#b05a9a", "#ffb070"))
LIGHT = dict(day=1.0, dusk=0.8, night=0.35, storm=0.6, snow=0.9, gold=1.0, eve=0.7)


def fx(color, a=255, **k):
    return fill(color, a, **k)


def sun_or_moon(c, mode, t):
    if mode in ("day", "gold", "snow"):
        glow(c, 560, 170, 260, "#fff2b0", 170); c.drawCircle(560, 170, 64, fx("#fff4b8")); c.drawCircle(560, 170, 64, stroke("#ffdf6a", 6))
    elif mode == "night":
        stars(c, 5, 560, 80, 230, t); moon(c, 560, 190, 50, t)
    elif mode in ("dusk", "eve"):
        glow(c, 120, 700, 320, "#ffd08a", 190); c.drawCircle(120, 700, 78, fx("#ffe6a0"))


def sky_bg(c, mode="day", t=0, y1=1000, cl=True):
    top, mid, bot = SKY[mode]
    sky(c, top, mid, bot, y1)
    sun_or_moon(c, mode, t)
    if cl and mode != "night":
        cc = {"day": "#ffffff", "gold": "#fff0c8", "dusk": "#ffc8b0", "eve": "#f0a8c0", "storm": "#6a748a", "snow": "#ffffff"}[mode]
        for i, (x, y, s) in enumerate(((120, 250, 1.0), (470, 340, 0.8), (300, 140, 0.7))):
            xx = (x + t * (6 + i * 3)) % 900 - 100
            cloud(c, xx, y, s, cc, 255 if mode != "storm" else 210)


def cloud(c, x, y, s, color="#ffffff", a=255):
    for dx, dy, r in ((-60, 8, 38), (-20, -12, 48), (30, -4, 44), (72, 10, 34), (0, 18, 44)):
        c.drawCircle(x + dx * s, y + dy * s, r * s, fx(color, a))
    c.drawRect(skia.Rect.MakeLTRB(x - 96 * s, y + 18 * s, x + 106 * s, y + 52 * s), fx(color, a))
    c.drawCircle(x - 80 * s, y + 35 * s, 18 * s, fx(color, a)); c.drawCircle(x + 90 * s, y + 35 * s, 18 * s, fx(color, a))


def hills(c, y, color, seed, amp=70, snow=False, ow=0, step=18):
    r = random.Random(seed); ph = [r.uniform(0, 6) for _ in range(3)]
    p = skia.Path(); p.moveTo(-300, 2200)
    x = -300
    while x <= W + 300:
        p.lineTo(x, y - amp * (0.5 + 0.5 * math.sin(x * 0.008 + ph[0])) - amp * 0.4 * math.sin(x * 0.021 + ph[1])); x += step
    p.lineTo(W + 300, 2200); p.close()
    c.drawPath(p, fx(color))
    if ow:
        c.drawPath(p, stroke(OUTLINE, ow))
    return p


def mountains(c, y, color, seed, n=4, hmin=200, hmax=360, snowcap=True):
    r = random.Random(seed)
    xs = [-60 + i * (W + 120) / n for i in range(n + 1)]
    for i in range(n):
        x0 = xs[i] - 90; x1 = xs[i + 1] + 90; xm = (x0 + x1) / 2 + r.uniform(-300, 40); h = r.uniform(hmin, hmax)
        poly(c, [(x0, y), (xm, y - h), (x1, y)], color, 0)
        if snowcap:
            poly(c, [(xm - h * 0.28, y - h * 0.72), (xm, y - h), (xm + h * 0.28, y - h * 0.72), (xm + h * 0.1, y - h * 0.8), (xm, y - h * 0.68), (xm - h * 0.12, y - h * 0.8)], "#f6fbff", 0)


def tree(c, x, base, s=1.0, color="#2e9a4a", trunk="#7a4a2a", snow=False):
    c.drawRect(skia.Rect.MakeLTRB(x - 8 * s, base - 70 * s, x + 8 * s, base), fx(trunk)); c.drawRect(skia.Rect.MakeLTRB(x - 8 * s, base - 70 * s, x + 8 * s, base), stroke(OUTLINE, 4))
    for dx, dy, r in ((-26, -96, 40), (26, -96, 40), (0, -130, 48)):
        c.drawCircle(x + dx * s, base + dy * s, r * s, fx(color)); c.drawCircle(x + dx * s, base + dy * s, r * s, stroke(OUTLINE, 5))
    if snow:
        c.drawOval(skia.Rect.MakeXYWH(x - 38 * s, base - 164 * s, 76 * s, 24 * s), fx("#f6fbff"))


def pine(c, x, base, h, color="#1f7a4a", snow=False):
    for i in range(3):
        w = h * (0.36 - i * 0.07); y0 = base - h * (0.2 + i * 0.26); y1 = y0 - h * 0.4
        poly(c, [(x - w, y0), (x, y1), (x + w, y0)], color, 4)
        if snow:
            poly(c, [(x - w * 0.5, y0 - (y0 - y1) * 0.5), (x, y1), (x + w * 0.5, y0 - (y0 - y1) * 0.5)], "#f6fbff", 0)
    c.drawRect(skia.Rect.MakeLTRB(x - 6, base - h * 0.2, x + 6, base), fx("#6a3a1a"))


HOUSE_PAL = ["#ff8a7a", "#ffd25a", "#7ad0ff", "#a8e07a", "#f0a0d8", "#ffb05a", "#8ad8c0", "#c0a0ff"]


def house(c, x, base, w, h, color, roof, lit=False, snow=False, door="#6a3a1a", t=0):
    rr(c, x, base - h, x + w, base, color, 6, 5)
    poly(c, [(x - 12, base - h), (x + w / 2, base - h - w * 0.45), (x + w + 12, base - h)], roof, 5)
    if snow:
        poly(c, [(x - 8, base - h + 2), (x + w / 2, base - h - w * 0.42), (x + w + 8, base - h + 2), (x + w * 0.7, base - h - 4), (x + w / 2, base - h - w * 0.16), (x + w * 0.3, base - h - 4)], "#f6fbff", 0)
    rr(c, x + w * 0.38, base - h * 0.5, x + w * 0.62, base, door, 4, 4)
    for wx in (x + w * 0.1, x + w * 0.66):
        rr(c, wx, base - h * 0.78, wx + w * 0.24, base - h * 0.42, "#ffe27a" if lit else "#b8e4ff", 4, 4)
        c.drawLine(wx + w * 0.12, base - h * 0.78, wx + w * 0.12, base - h * 0.42, stroke(OUTLINE, 3))


def houses(c, base, seed, mode="day", x0=-300, hmin=170, hmax=300, snow=False, t=0):
    r = random.Random(seed); x = x0; i = 0
    lit = mode in ("night", "dusk", "eve", "storm")
    roofs = ["#c0392b", "#8a3a2a", "#3a5a8a", "#6a3a7a", "#2a7a6a"]
    while x < W + 300:
        w = r.randint(120, 190); h = r.randint(hmin, hmax)
        house(c, x, base, w, h, mix(HOUSE_PAL[(i + seed) % len(HOUSE_PAL)], "#000000", 0.35 * (1 - LIGHT[mode])), roofs[(i + seed) % len(roofs)], lit, snow)
        x += w + r.randint(6, 26); i += 1


def road_ground(c, y0=900, mode="day", snow=False, line=True, t=0):
    if snow:
        c.drawRect(skia.Rect.MakeLTRB(-300, y0, W + 300, 2200), fx("#eef5fc"))
        c.drawRect(skia.Rect.MakeLTRB(-300, y0 + 70, W + 300, 2200), fx("#c8d8ea"))
        c.drawRect(skia.Rect.MakeLTRB(-300, y0 + 130, W + 300, 2200), fx("#8a98b0"))
        for k in range(8):
            c.drawLine(-40 + k * 110, y0 + 255, 60 + k * 110, y0 + 255, stroke("#dce6f2", 14))
    else:
        L = LIGHT[mode]
        c.drawRect(skia.Rect.MakeLTRB(-300, y0, W + 300, y0 + 46), fx(mix("#8a8a98", "#101830", 1 - L)))
        c.drawRect(skia.Rect.MakeLTRB(-300, y0 + 46, W + 300, 2200), fx(mix("#565b6c", "#0a1024", 1 - L)))
        c.drawLine(-300, y0 + 46, W + 300, y0 + 46, stroke(OUTLINE, 5))
        if line:
            for k in range(9):
                c.drawRoundRect(skia.Rect.MakeXYWH(-30 + k * 100, y0 + 250, 62, 14), 7, 7, fx(mix("#ffd84a", "#303850", 1 - L)))


def town_street(c, t=0, mode="day", snow=False, bunting=False, seed=3, trees=True):
    sky_bg(c, "night" if mode == "night" else ("snow" if snow else mode), t, 1000)
    mountains(c, 760, mix("#5a7ab0" if mode != "night" else "#22306a", "#ffffff", 0.0), seed + 1, 4, 170, 300, True)
    hills(c, 820, "#3aa65a" if mode == "day" else mix("#3aa65a", "#101a40", 0.5) if mode != "snow" else "#d0e0f0", seed, 40)
    houses(c, 905, seed, "day" if snow else mode, snow=snow, t=t)
    road_ground(c, 905, mode, snow, True, t)
    if bunting:
        string_flags(c, 20, 330, 700, 360, 11)
    if mode == "night":
        c.drawRect(skia.Rect.MakeLTRB(-300, 0, W + 300, 2200), fx("#05103a", 60))


def string_flags(c, x0, y0, x1, y1, n):
    p = skia.Path(); p.moveTo(x0, y0); p.quadTo((x0 + x1) / 2, y0 + 70, x1, y1); c.drawPath(p, stroke(OUTLINE, 4))
    cols = ["#ff5a4a", "#ffd23a", "#4ac0ff", "#7ad05a", "#f08ad8"]
    for i in range(n):
        f = (i + 0.5) / n; x = x0 + (x1 - x0) * f; y = (1 - f) ** 2 * y0 + 2 * f * (1 - f) * ((y0 + y1) / 2 + 70) + f * f * y1
        poly(c, [(x - 16, y), (x + 16, y), (x, y + 40)], cols[i % 5], 3)


def crossroads(c, t=0, mode="day", snow=False):
    """straight road toward the horizon crossing a horizontal road"""
    sky_bg(c, "night" if mode == "night" else ("snow" if snow else mode), t, 800)
    mountains(c, 700, "#5a7ab0" if mode != "night" else "#22306a", 21, 4, 160, 280, True)
    L = LIGHT["night" if mode == "night" else ("snow" if snow else mode)]
    grass = "#eef5fc" if snow else mix("#3aa65a", "#0e2a24", 1 - L)
    c.drawRect(skia.Rect.MakeLTRB(-300, 700, W + 300, 2200), fx(grass))
    for i, x in enumerate((60, 150, 560, 650)):
        pine(c, x, 760 + (i % 2) * 20, 150, snow=True) if snow else tree(c, x, 760 + (i % 2) * 20, 0.8)
    road = "#c0c8d4" if snow else mix("#565b6c", "#0a1024", 1 - L)
    poly(c, [(290, 720), (430, 720), (900, 1300), (-180, 1300)], road, 0)
    c.drawRect(skia.Rect.MakeLTRB(-300, 900, W + 300, 1140), fx(road)); c.drawLine(-300, 900, W + 300, 900, stroke(OUTLINE, 5)); c.drawLine(-300, 1140, W + 300, 1140, stroke(OUTLINE, 5))
    for k in range(8):
        c.drawRoundRect(skia.Rect.MakeXYWH(-30 + k * 100, 1013, 62, 12), 6, 6, fx("#ffd84a" if not snow else "#ffffff", 220))
    for k in range(5):
        y = 740 + k * 40 + k * k * 4; wv = 4 + k * 3
        c.drawRoundRect(skia.Rect.MakeXYWH(358 - wv / 2, y, wv, 22 + k * 6), 3, 3, fx("#ffd84a", 220))
    if mode == "night":
        c.drawRect(skia.Rect.MakeLTRB(-300, 0, W + 300, 2200), fx("#05103a", 55))


def workshop(c, t=0, wall="#d9a066", floor="#7a5a3a", window="day", detail=None):
    c.drawRect(skia.Rect.MakeLTRB(-300, 0, W + 300, 2200), fx(wall))
    for i in range(0, 1000, 70):
        c.drawLine(-300, i, W + 300, i, stroke(mix(wall, "#000000", 0.12), 3))
    c.drawRect(skia.Rect.MakeLTRB(-300, 930, W + 300, 2200), fx(floor)); c.drawLine(-300, 930, W + 300, 930, stroke(OUTLINE, 6))
    for k in range(10):
        c.drawLine(k * 90, 930, k * 120 - 120, 2200, stroke(mix(floor, "#000000", 0.25), 3))
    rr(c, 70, 330, 330, 620, SKY[window][1] if window in SKY else "#86cdff", 10, 8)
    c.drawLine(200, 330, 200, 620, stroke(OUTLINE, 7)); c.drawLine(70, 475, 330, 475, stroke(OUTLINE, 7))
    cloud(c, 180, 420, 0.45)
    rr(c, 430, 380, 660, 410, "#8a5a2a", 4, 5); rr(c, 430, 560, 660, 590, "#8a5a2a", 4, 5)
    for i, cc in enumerate(("#d8352a", "#2a8ad8", "#ffd23a", "#4ab04a")):
        rr(c, 450 + i * 52, 335, 490 + i * 52, 380, cc, 4, 4); rr(c, 450 + i * 52, 515, 490 + i * 52, 560, cc, 4, 4)
    if detail:
        detail(c, t)


def split_bg(c, t, left=("#2a6ad0", "#1a3f8a"), right=("#d84a3a", "#9a2a1e"), tag=("BLUE CO.", "RED CO.")):
    for (x0, x1), (a, b) in (((0, 360), left), ((360, 720), right)):
        c.save(); c.clipRect(skia.Rect.MakeLTRB(x0, 0, x1, 2200))
        c.drawRect(skia.Rect.MakeLTRB(x0, 0, x1, 2200), fill(None, shader=lin(0, 0, 0, 2200, [(a, 255, 0), (b, 255, 1)])))
        for k in range(14):
            a0 = (k / 14) * 2 * math.pi + t * 0.15
            p = skia.Path(); cx = 360; p.moveTo(cx, 640); p.lineTo(cx + 1600 * math.cos(a0), 640 + 1600 * math.sin(a0)); p.lineTo(cx + 1600 * math.cos(a0 + 0.22), 640 + 1600 * math.sin(a0 + 0.22)); p.close()
            c.drawPath(p, fx("#ffffff", 22))
        c.restore()
    c.drawLine(360, -20, 360, 2200, stroke("#ffffff", 14)); c.drawLine(360, -20, 360, 2200, stroke(OUTLINE, 4))
    c.drawRect(skia.Rect.MakeLTRB(-300, 980, W + 300, 2200), fx("#2a2f3a", 110))
    for x, tx, cc in ((180, tag[0], left[0]), (540, tag[1], right[0])):
        w = 290
        rr(c, x - w / 2, 190, x + w / 2, 276, "#0b1020", 18, 6); rr(c, x - w / 2 + 6, 196, x + w / 2 - 6, 270, cc, 14, 0)
        draw_text(c, tx, x, 250, FONTS_T["tag"], "#ffffff", 8, min(1.0, 250 / max(1, FONTS_T["tag"].measureText(tx))), False)
    vs(c, t)


FONTS_T = {}


def vs(c, t):
    k = 1 + 0.05 * math.sin(t * 6)
    c.save(); c.translate(360, 640); c.scale(k, k)
    c.drawCircle(0, 0, 70, fx("#ffd23a")); c.drawCircle(0, 0, 70, stroke(OUTLINE, 8))
    draw_text(c, "VS", 0, 24, FONTS_T["tag"] if "vs" not in FONTS_T else FONTS_T["vs"], "#d8352a", 10, 1.0, False)
    c.restore()


def burst(c, t, c1="#ff4a2a", c2="#ff9a3a", mid="#ffe08a", n=18, speed=0.12, cx=360, cy=640):
    c.drawRect(skia.Rect.MakeLTRB(-300, -300, W + 300, 2200), fx(c1))
    for i in range(n):
        a0 = (i / n) * 2 * math.pi + t * speed; a1 = a0 + math.pi / n
        p = skia.Path(); p.moveTo(cx, cy); p.lineTo(cx + 1800 * math.cos(a0), cy + 1800 * math.sin(a0)); p.lineTo(cx + 1800 * math.cos(a1), cy + 1800 * math.sin(a1)); p.close()
        c.drawPath(p, fx(c2))
    c.drawRect(skia.Rect.MakeLTRB(-300, -300, W + 300, 2200), fill(None, shader=rad(cx, cy, 900, [(mid, 160, 0), (mid, 0, 0.65), ("#000000", 80, 1)])))


# ------------------------------------------------------------------ props
def ellipse_shadow(c, x, y, w, a=90):
    c.drawOval(skia.Rect.MakeXYWH(x - w / 2, y - w * 0.08, w, w * 0.16), fx("#000000", a, blur=w * 0.03))


def metal(c, x, y, r, c1="#b9c3d4", c2="#6c7890"):
    c.drawCircle(x, y, r, fill(None, shader=rad(x - r * 0.35, y - r * 0.35, r * 1.5, [("#ffffff", 255, 0), (c1, 255, 0.35), (c2, 255, 1)])))
    c.drawCircle(x, y, r, stroke(OUTLINE, max(4, r * 0.05)))


def lid_round(c, x, y, w, rot=0.0, hole=False, a=255):
    """manhole lid seen from above (perspective squashed ellipse)"""
    h = w * 0.34
    if hole:
        c.drawOval(skia.Rect.MakeXYWH(x - w / 2, y - h / 2, w, h), fx("#05060c")); c.drawOval(skia.Rect.MakeXYWH(x - w / 2, y - h / 2, w, h), stroke(OUTLINE, 6))
        return
    c.drawOval(skia.Rect.MakeXYWH(x - w / 2, y - h / 2 + w * 0.04, w, h), fx("#1b1b26", a))
    o = skia.Rect.MakeXYWH(x - w / 2, y - h / 2, w, h)
    c.drawOval(o, fill(None, shader=lin(x, y - h / 2, x, y + h / 2, [("#d0d8e8", 255, 0), ("#7c88a0", 255, 1)]))); c.drawOval(o, stroke(OUTLINE, 6))
    for k in range(1, 4):
        f = 1 - k * 0.22
        c.drawOval(skia.Rect.MakeXYWH(x - w * f / 2, y - h * f / 2, w * f, h * f), stroke("#4a566e", 3, 200))
    for k in range(-2, 3):
        c.drawLine(x - w * 0.34, y + k * h * 0.12, x + w * 0.34, y + k * h * 0.12, stroke("#4a566e", 3, 160))


def lid_square(c, x, y, w, tilt=0.0, drop=0.0, hole=False, a=255):
    """square lid; tilt 0..1 rotates it up on an edge; drop slides it down"""
    h = w * 0.34
    if hole:
        p = [(x - w / 2, y), (x, y - h / 2), (x + w / 2, y), (x, y + h / 2)]
        poly(c, p, "#05060c", 6); return
    sk = 1 + tilt * 1.6
    p = [(x - w / 2, y + drop), (x, y - h / 2 * sk + drop - tilt * w * 0.2), (x + w / 2, y + drop - tilt * w * 0.18), (x, y + h / 2 * (1 - tilt * 0.4) + drop)]
    q = [(px, py + w * 0.04) for px, py in p]
    poly(c, q, "#1b1b26", 0, a); poly(c, p, "#b8c2d6", 6, a)
    cx_ = sum(pp[0] for pp in p) / 4; cy_ = sum(pp[1] for pp in p) / 4
    for k in (0.7, 0.45):
        poly(c, [(cx_ + (px - cx_) * k, cy_ + (py - cy_) * k) for px, py in p], None if False else "#a3aec4", 3, a)


def pole(c, x, y0, y1, color="#8a8e9a", w=14):
    c.drawRect(skia.Rect.MakeLTRB(x - w / 2, y1, x + w / 2, y0), fx(color)); c.drawRect(skia.Rect.MakeLTRB(x - w / 2, y1, x + w / 2, y0), stroke(OUTLINE, 5))


def stop_sign(c, x, base, s=1.0, snow=0.0, back=False, post=True, text="STOP"):
    r = 86 * s; yc = base - 360 * s
    if post:
        pole(c, x, base, yc + r * 0.9, "#8a8e9a", 16 * s)
    pts = [(x + r * math.cos(math.pi / 8 + k * math.pi / 4), yc + r * math.sin(math.pi / 8 + k * math.pi / 4)) for k in range(8)]
    poly(c, pts, "#8a8e9a" if back else "#d8261e", 6)
    if not back:
        poly(c, [(x + r * 0.88 * math.cos(math.pi / 8 + k * math.pi / 4), yc + r * 0.88 * math.sin(math.pi / 8 + k * math.pi / 4)) for k in range(8)], "#d8261e", 0)
        poly(c, [(x + r * 0.84 * math.cos(math.pi / 8 + k * math.pi / 4), yc + r * 0.84 * math.sin(math.pi / 8 + k * math.pi / 4)) for k in range(8)], None, 0) if False else None
        pp = skia.Path(); pts2 = [(x + r * 0.84 * math.cos(math.pi / 8 + k * math.pi / 4), yc + r * 0.84 * math.sin(math.pi / 8 + k * math.pi / 4)) for k in range(8)]
        pp.moveTo(*pts2[0]); [pp.lineTo(*q) for q in pts2[1:]]; pp.close(); c.drawPath(pp, stroke("#ffffff", 5 * s))
        draw_text(c, text, x, yc + 20 * s, FONTS_T.get("sm", FONTS_T["tag"]), "#ffffff", 6, min(1.0, 1.2 * s) * (0.9), False)
    if snow > 0:
        c.drawOval(skia.Rect.MakeXYWH(x - r * 0.8, yc - r * 0.95, r * 1.6, r * 0.36 * snow), fx("#f6fbff"))


def diamond_sign(c, x, base, s=1.0, snow=0.0, text="STOP", col="#ffd23a"):
    r = 100 * s; yc = base - 360 * s
    pole(c, x, base, yc + r * 0.7, "#8a8e9a", 16 * s)
    poly(c, [(x, yc - r), (x + r, yc), (x, yc + r), (x - r, yc)], col, 6)
    poly(c, [(x, yc - r * 0.84), (x + r * 0.84, yc), (x, yc + r * 0.84), (x - r * 0.84, yc)], col, 3)
    if snow < 0.5:
        draw_text(c, text, x, yc + 16 * s, FONTS_T.get("sm", FONTS_T["tag"]), "#1b1b26", 0, 0.9 * s, False)
    if snow > 0:
        poly(c, [(x - r * 0.9, yc - r * 0.1), (x - r * 0.2, yc - r * 0.5 * snow - r * 0.4), (x + r * 0.2, yc - r * 0.6 * snow - r * 0.5), (x + r * 0.9, yc - r * 0.1), (x + r * 0.5, yc + r * 0.5 * snow), (x - r * 0.5, yc + r * 0.55 * snow)], "#f6fbff", 0, 245)


def wheel_(c, x, y, r):
    c.drawCircle(x, y, r, fx("#1b1b26")); c.drawCircle(x, y, r * 0.55, fx("#b0b6c4")); c.drawCircle(x, y, r * 0.2, fx("#6a707e"))


def truck(c, x, base, s=1.0, color="#e8f4ff", flip=1, label="MILK", t=0, bob=0.0):
    c.save(); c.translate(x, base + bob); c.scale(flip * s, s)
    ellipse_shadow(c, 0, 0, 380)
    rr(c, -170, -190, 40, -300, color, 12, 6)  # box
    rr(c, 40, -140, 160, -300, "#4a8ad8", 12, 6); poly(c, [(44, -140), (110, -140), (140, -96), (44, -96)], "#bfe8ff", 4)
    c.drawRect(skia.Rect.MakeLTRB(-170, -70, 160, -50), fx("#2a2f3a"))
    wheel_(c, -100, -34, 34); wheel_(c, 100, -34, 34)
    draw_text(c, label, -65, -105, FONTS_T.get("sm", FONTS_T["tag"]), "#2a6ad0", 5, 0.75, False)
    c.restore()


def bus(c, x, base, s=1.0, flip=1, bob=0.0):
    c.save(); c.translate(x, base + bob); c.scale(flip * s, s)
    ellipse_shadow(c, 0, 0, 420)
    rr(c, -190, -190, 190, -300, "#ffc21a", 18, 6)
    for k in range(5):
        rr(c, -170 + k * 66, -165, -118 + k * 66, -110, "#bfe8ff", 6, 4)
    c.drawRect(skia.Rect.MakeLTRB(-190, -90, 190, -78), fx("#1b1b26"))
    wheel_(c, -110, -34, 34); wheel_(c, 110, -34, 34)
    c.restore()


def car(c, x, base, s=1.0, color="#d8352a", flip=1, bob=0.0):
    c.save(); c.translate(x, base + bob); c.scale(flip * s, s)
    ellipse_shadow(c, 0, 0, 340)
    rr(c, -150, -100, 150, -300, color, 18, 6)
    poly(c, [(-70, -100), (-300, -158), (60, -158), (96, -100)], color, 6); poly(c, [(-56, -104), (-34, -146), (-2, -146), (-2, -104)], "#bfe8ff", 4); poly(c, [(6, -104), (6, -146), (52, -146), (80, -104)], "#bfe8ff", 4)
    wheel_(c, -88, -36, 30); wheel_(c, 88, -36, 30)
    c.restore()


def plow(c, x, base, s=1.0, flip=1, bob=0.0):
    c.save(); c.translate(x, base + bob); c.scale(flip * s, s)
    ellipse_shadow(c, 0, 0, 420)
    rr(c, -170, -170, 40, -50, "#ff8a1c", 12, 6); rr(c, 40, -140, 150, -50, "#ff8a1c", 12, 6); poly(c, [(46, -140), (100, -140), (130, -98), (46, -98)], "#bfe8ff", 4)
    poly(c, [(150, -150), (210, -150), (190, -40), (150, -40)], "#e8e8f0", 6)
    rr(c, -140, -200, -100, -170, "#ffd23a", 6, 4)
    wheel_(c, -100, -300, 36); wheel_(c, 90, -300, 36)
    c.restore()


def sleigh(c, x, base, s=1.0, flip=1, bob=0.0):
    c.save(); c.translate(x, base + bob); c.scale(flip * s, s)
    ellipse_shadow(c, 0, 0, 340)
    poly(c, [(-150, -110), (150, -110), (120, -50), (-120, -50)], "#d8261e", 6)
    p = skia.Path(); p.moveTo(-170, -30); p.lineTo(150, -30); p.quadTo(200, -30, 190, -80); c.drawPath(p, stroke(OUTLINE, 14)); c.drawPath(p, stroke("#c8cdd8", 8))
    rr(c, -130, -156, 120, -110, "#9a1a14", 10, 5)
    c.drawLine(-90, -50, -90, -30, stroke(OUTLINE, 6)); c.drawLine(80, -50, 80, -30, stroke(OUTLINE, 6))
    c.restore()


def parade_float(c, x, base, s=1.0, bob=0.0, t=0):
    c.save(); c.translate(x, base + bob); c.scale(s, s)
    ellipse_shadow(c, 0, 0, 480)
    rr(c, -220, -120, 220, -300, "#ff5a8a", 14, 6)
    c.drawRect(skia.Rect.MakeLTRB(-220, -92, 220, -80), fx("#ffd23a"))
    rr(c, -190, -240, 190, -120, "#7ad0ff", 10, 6)
    wheel_(c, -150, -36, 36); wheel_(c, 150, -36, 36)
    draw_text(c, "BRICKTON", 0, -160, FONTS_T.get("sm", FONTS_T["tag"]), "#ffffff", 6, 0.8, False)
    for i, (bx, cc) in enumerate(((-190, "#ff4a4a"), (-130, "#ffd23a"), (170, "#4ac0ff"), (210, "#7ad05a"))):
        by = -300 - 20 * math.sin(t * 2 + i)
        c.drawLine(bx, -240, bx, by + 40, stroke(OUTLINE, 3)); c.drawOval(skia.Rect.MakeXYWH(bx - 26, by - 36, 52, 74), fx(cc)); c.drawOval(skia.Rect.MakeXYWH(bx - 26, by - 36, 52, 74), stroke(OUTLINE, 4))
    c.restore()


def ball_steel(c, x, y, r, rope_to=None, glow_=0.0):
    if rope_to is not None:
        c.drawLine(x, y - r, x, rope_to, stroke(OUTLINE, 14)); c.drawLine(x, y - r, x, rope_to, stroke("#c8cdd8", 7))
    metal(c, x, y, r)
    c.drawArc(skia.Rect.MakeXYWH(x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4), 200, 60, False, stroke("#ffffff", r * 0.06, 180))


def tower(c, x, base, w, h, color="#7ab0e8", lit=False, sway=0.0, win="#d8f0ff", roof=True, ow=6, spire=True):
    c.save(); c.translate(x, base); c.skew(sway * 0.0, 0)
    pts = [(-w / 2, 0), (-w / 2 + sway * h * 0.0, -h), (w / 2, -h), (w / 2, 0)]
    c.restore()
    sx = lambda yy: sway * (-yy) / h * 1.0
    q = [(x - w / 2, base), (x - w / 2 + sx(-h) * 40, base - h), (x + w / 2 + sx(-h) * 40, base - h), (x + w / 2, base)]
    poly(c, q, color, ow)
    cols = max(2, int(w // 46)); rows = max(3, int(h // 70))
    for i in range(rows):
        for j in range(cols):
            fy = (i + 0.5) / rows; ox = sx(-h * fy) * 40
            wx = x - w / 2 + (j + 0.5) * w / cols + ox; wy = base - h * (1 - fy) - 14 + 0
            wy = base - h * fy
            rr(c, wx - 11, wy - 16, wx + 11, wy + 8, "#ffe27a" if (lit and (i + j) % 3) else win, 3, 3)
    if spire:
        tx = x + sx(-h) * 40
        poly(c, [(tx - w * 0.28, base - h), (tx, base - h - w * 0.5), (tx + w * 0.28, base - h)], mix(color, "#000000", 0.2), ow)
        c.drawLine(tx, base - h - w * 0.5, tx, base - h - w * 0.8, stroke(OUTLINE, 5))


def ship(c, x, wl, s=1.0, color="#d8352a", flip=1, tilt=0.0, bulb=False, xray=False, t=0, sleek=False, smoke=True, label=None, bob=0.0):
    """side view; waterline at y=wl. bow points +x (flip=-1 faces left)."""
    c.save(); c.translate(x, wl + bob); c.rotate(tilt); c.scale(flip * s, s)
    if sleek:
        hull = [(-210, -70), (260, -70), (300, -86), (200, 10), (-190, 20)]
    else:
        hull = [(-210, -80), (230, -80), (216, 0), (160, 28), (-170, 34), (-210, -20)]
    if bulb or xray:
        # underwater part of the hull + bulb
        if bulb:
            b = skia.Path(); b.addOval(skia.Rect.MakeXYWH(190, 0, 76, 60)); c.drawPath(b, fx("#ffd23a")); c.drawPath(b, stroke(OUTLINE, 6))
    poly(c, hull, color, 7)
    c.drawLine(-208, -56, 235, -56, stroke("#f4f0d0", 8))
    rr(c, -120, -150, 90, -80, "#f4f0d0", 8, 6)
    for k in range(4):
        rr(c, -100 + k * 46, -135, -70 + k * 46, -105, "#7ad0ff", 4, 4)
    rr(c, -300, -200, 20, -150, color, 6, 6); c.drawRect(skia.Rect.MakeLTRB(-300, -180, 20, -168), fx("#1b1b26"))
    if label:
        draw_text(c, label, 10, -22, FONTS_T.get("sm", FONTS_T["tag"]), "#ffffff", 5, 0.5, False)
    c.restore()


def waves_front(c, t, wl, color="#2a8ad8", amp=10, a=235, col2="#6ac0f0"):
    p = skia.Path(); p.moveTo(-300, 2200)
    x = -300
    while x <= W + 300:
        p.lineTo(x, wl + math.sin(x * 0.02 + t * 2.0) * amp + math.sin(x * 0.047 + t * 1.3) * amp * 0.4); x += 12
    p.lineTo(W + 300, 2200); p.close(); c.drawPath(p, fx(color, a))
    c.drawPath(p, stroke(col2, 5))


def harbor(c, t=0, mode="day", pier=False, island=True, hy=860):
    sky_bg(c, mode, t, hy + 20)
    if island:
        hills(c, hy + 4, "#3aa65a" if mode == "day" else mix("#3aa65a", "#101a40", 0.4), 7, 60, False)
        lighthouse_mini(c, 600, hy - 60)
    L = LIGHT[mode]
    sea(c, t, hy, 2200, mix("#2a9ae8", "#0a1a48", 1 - L), mix("#1a5ab0", "#06102c", 1 - L), 8, 6, 1.0, True)
    if pier:
        c.drawRect(skia.Rect.MakeLTRB(-300, 1180, W + 300, 2200), fx("#8a5a2a")); c.drawLine(-300, 1180, W + 300, 1180, stroke(OUTLINE, 6))
        for k in range(10):
            c.drawLine(k * 80, 1180, k * 80 - 30, 2200, stroke("#5a3a18", 4))


def lighthouse_mini(c, x, base):
    poly(c, [(x - 36, base), (x - 24, base - 150), (x + 24, base - 150), (x + 36, base)], "#f6f0e0", 5)
    for k in range(2):
        c.drawRect(skia.Rect.MakeLTRB(x - 33 + k * 4, base - 110 - k * 60 + 4, x + 33 - k * 4, base - 90 - k * 60 + 4), fx("#d8352a"))
    rr(c, x - 24, base - 190, x + 24, base - 150, "#ffe27a", 4, 4); poly(c, [(x - 30, base - 190), (x, base - 224), (x + 30, base - 190)], "#d8352a", 5)


def skyline(c, t=0, mode="day", sway=0.0, water=True, y=960, seed=4):
    sky_bg(c, mode, t, y)
    mountains(c, y - 140, "#5a7ab0" if mode != "night" else "#22306a", seed, 4, 140, 240, True)
    r = random.Random(seed); x = -30; cols = ["#7ab0e8", "#f0a0b0", "#ffd25a", "#8ad8c0", "#c0a0ff", "#ff9a7a"]
    lit = mode in ("night", "dusk", "eve", "storm")
    while x < W + 300:
        w = r.randint(80, 140); h = r.randint(260, 560)
        tower(c, x + w / 2, y, w, h, mix(cols[r.randint(0, 5)], "#000000", 0.38 * (1 - LIGHT[mode])), lit, 0.0, ow=5, spire=r.random() < 0.3)
        x += w + r.randint(4, 14)
    if water:
        L = LIGHT[mode]
        sea(c, t, y - 6, 2200, mix("#2a9ae8", "#0a1a48", 1 - L), mix("#1a5ab0", "#06102c", 1 - L), 6, 5, 1.0, True)


def restaurant(c, t=0, mode="night", sway=0.0):
    """top-floor restaurant: big window wall with city view, floor, tables"""
    c.save(); c.translate(360, 700); c.rotate(sway); c.translate(-360, -700)
    c.drawRect(skia.Rect.MakeLTRB(-200, -200, W + 200, 1500), fx("#8a4a3a"))
    rr(c, 30, 160, 690, 880, SKY[mode][1], 16, 10)
    c.save(); c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(30, 160, 690, 880), 16, 16), True)
    sky(c, *SKY[mode], 880)
    sun_or_moon(c, mode, t)
    r = random.Random(3); x = 20
    while x < 700:
        w = r.randint(50, 90); h = r.randint(120, 300)
        rr(c, x, 880 - h, x + w, 880, mix("#5a6ab0", "#101a40", 0.4 if mode == "night" else 0.0), 4, 3)
        for k in range(h // 40):
            c.drawRect(skia.Rect.MakeXYWH(x + 10, 880 - h + 14 + k * 40, 12, 16), fx("#ffe27a", 220))
        x += w + 8
    c.restore()
    for xx in (30, 250, 470, 690):
        c.drawRect(skia.Rect.MakeLTRB(xx - 8, 160, xx + 8, 880), fx("#d8a85a")); c.drawRect(skia.Rect.MakeLTRB(xx - 8, 160, xx + 8, 880), stroke(OUTLINE, 5))
    c.drawRect(skia.Rect.MakeLTRB(-200, 880, W + 200, 1500), fx("#5a2e22")); c.drawLine(-200, 880, W + 200, 880, stroke(OUTLINE, 6))
    for k in range(12):
        c.drawLine(k * 100 - 40, 880, k * 160 - 400, 1500, stroke("#3a1a12", 4))
    c.restore()


def table_set(c, x, y, s=1.0, soup=0.0, t=0):
    c.drawOval(skia.Rect.MakeXYWH(x - 120 * s, y - 36 * s, 240 * s, 72 * s), fx("#f4f0e0")); c.drawOval(skia.Rect.MakeXYWH(x - 120 * s, y - 36 * s, 240 * s, 72 * s), stroke(OUTLINE, 5))
    c.drawRect(skia.Rect.MakeLTRB(x - 10 * s, y + 30 * s, x + 10 * s, y + 160 * s), fx("#d8c8a0")); c.drawRect(skia.Rect.MakeLTRB(x - 10 * s, y + 30 * s, x + 10 * s, y + 160 * s), stroke(OUTLINE, 4))
    bw = skia.Rect.MakeXYWH(x - 44 * s, y - 40 * s, 88 * s, 40 * s)
    c.save(); c.translate(x, y - 12 * s); c.rotate(soup * math.sin(t * 5) * 0.2); c.translate(-x, -(y - 12 * s))
    poly(c, [(x - 44 * s, y - 40 * s), (x + 44 * s, y - 40 * s), (x + 30 * s, y - 4 * s), (x - 30 * s, y - 4 * s)], "#ffd23a", 4)
    c.drawOval(skia.Rect.MakeXYWH(x - 44 * s, y - 50 * s, 88 * s, 22 * s), fx("#e8503a")); c.drawOval(skia.Rect.MakeXYWH(x - 44 * s, y - 50 * s, 88 * s, 22 * s), stroke(OUTLINE, 3))
    c.restore()


def chandelier(c, x, y, s=1.0, swing=0.0, t=0):
    c.save(); c.translate(x, y); c.rotate(swing); c.drawLine(0, 0, 0, 120 * s, stroke(OUTLINE, 6))
    poly(c, [(-70 * s, 170 * s), (70 * s, 170 * s), (40 * s, 120 * s), (-40 * s, 120 * s)], "#ffd23a", 5)
    for k in range(-2, 3):
        c.drawOval(skia.Rect.MakeXYWH(k * 28 * s - 8 * s, 170 * s, 16 * s, 34 * s), fx("#fff4b8")); glow(c, k * 28 * s, 188 * s, 40 * s, "#ffe27a", 90)
    c.restore()


def fish_tank(c, x, y, s=1.0, slosh=0.0, t=0):
    rr(c, x - 110 * s, y - 80 * s, x + 110 * s, y + 80 * s, "#7ad0ff", 8, 6)
    p = skia.Path(); p.moveTo(x - 106 * s, y + 80 * s)
    for k in range(0, 21):
        xx = x - 106 * s + k * 10.6 * s
        p.lineTo(xx, y - 30 * s + slosh * 36 * s * math.sin(t * 5 + k * 0.4) * s)
    p.lineTo(x + 106 * s, y + 80 * s); p.close(); c.drawPath(p, fx("#2a8ad8", 235)); c.drawPath(p, stroke("#b8e8ff", 4))
    for k, (fx_, fy_) in enumerate(((-300, 20), (30, 40), (0, 5))):
        poly(c, [(x + fx_ * s - 18 * s, y + fy_ * s), (x + fx_ * s + 12 * s, y + fy_ * s - 12 * s), (x + fx_ * s + 12 * s, y + fy_ * s + 12 * s)], "#ff8a1c", 3)


def parachute(c, x, y, s=1.0, vent=False, swing=0.0, col1="#ff4a3a", col2="#fff4d0", lines=True, flip=1):
    c.save(); c.translate(x, y); c.rotate(swing); c.scale(s * flip, s)
    r = 230
    for k in range(-3, 4):
        c.drawLine(k * r / 3.2 * 0.95, -r * 0.18, 0, 330, stroke(OUTLINE, 4))
    p = skia.Path(); p.moveTo(-r, 0); p.cubicTo(-r, -r * 1.15, r, -r * 1.15, r, 0)
    for k in range(5, -1, -1):
        xx = -r + k * (2 * r / 6); p.quadTo(xx + r / 6, 40, xx, 0) if k < 6 else None
    p.close()
    c.save(); c.clipPath(p, True)
    for k in range(6):
        c.drawRect(skia.Rect.MakeLTRB(-r + k * r / 3, -r * 1.3, -r + (k + 1) * r / 3, 60), fx(col1 if k % 2 == 0 else col2))
    c.restore(); c.drawPath(p, stroke(OUTLINE, 8))
    if vent:
        c.drawOval(skia.Rect.MakeXYWH(-34, -r * 0.88 - 14, 68, 34), fx("#9ad8ff")); c.drawOval(skia.Rect.MakeXYWH(-34, -r * 0.88 - 14, 68, 34), stroke(OUTLINE, 6))
    c.restore()


def nameplate(c, x, y, text, s=1.0, color="#ffd23a", fg="#1b1b26"):
    f = FONTS_T["sm"]; w = f.measureText(text) * 0.62 * s + 60
    rr(c, x - w / 2, y - 38 * s, x + w / 2, y + 22 * s, color, 14, 6)
    draw_text(c, text, x, y + 8 * s, f, fg, 0, 0.62 * s, False)


def newspaper(c, t=0, head="THE PIZZA LIDS", sub="TOWN LAUGHS", mode="burst"):
    burst(c, t, "#c8892a", "#e0a548", "#fff0b0")
    c.save(); c.translate(360, 650); c.rotate(-0.07 + 0.012 * math.sin(t * 3)); k = 1 + 0.2 * max(0, 1 - t / 0.2) ** 2; c.scale(k, k)
    c.drawRoundRect(skia.Rect.MakeLTRB(-292, -392, 308, 408), 16, 16, fx("#000000", 90, blur=14))
    rr(c, -300, -400, 300, 400, "#f0e8d0", 14, 8)
    c.drawRect(skia.Rect.MakeLTRB(-270, -370, 270, -300), fx("#1b1b26")); draw_text(c, "THE DAILY NEWS", 0, -318, FONTS_T["sm"], "#f0e8d0", 0, 0.75, False)
    for i in range(7):
        c.drawLine(-270, -270 + i * 14, 270 if i % 3 else 120, -270 + i * 14, stroke("#a09a88", 6))
    c.save(); c.translate(0, -60); draw_text(c, head, 0, 0, FONTS_T["head"], "#b01a14", 0, min(1.0, 520 / max(1, FONTS_T["head"].measureText(head))), False); c.restore()
    draw_text(c, sub, 0, 80, FONTS_T["sm"], "#1b1b26", 0, 0.9, False)
    rr(c, -260, 130, 260, 360, "#a8c8e8", 8, 5)
    c.restore()


def fact_card(c, t, number="", small="", fact="REAL FACT", c1="#1f4fd0", c2="#2a7af0", numfont="big", icon=None):
    burst(c, t, c1, c2, "#bfe0ff", 20, 0.1)
    k = max(0.0, min(1.0, t / 0.2)); k = 0.6 + 0.4 * k + 0.12 * max(0, 1 - t / 0.12) ** 2
    c.save(); c.translate(360, 250); c.scale(k, k)
    rr(c, -230, -50, 230, 50, "#ffd23a", 22, 8); draw_text(c, fact, 0, 26, FONTS_T["med"], "#1b1b26", 0, min(1.0, 420 / max(1, FONTS_T["med"].measureText(fact))), False)
    c.restore()
    if icon:
        icon(c, t)
    if number:
        pop = 1 + 0.16 * max(0.0, 1 - t / 0.14) ** 2
        f = FONTS_T[numfont]; fit = min(1.0, 640 / max(1, f.measureText(number)))
        draw_text(c, number, 360, 590, f, "#ffffff", 26, pop * fit)
    for i, ln in enumerate(small.split("|")):
        draw_text(c, ln, 360, 735 + i * 88, FONTS_T["txt"], "#ffe45e", 14, min(1.0, 640 / max(1, FONTS_T["txt"].measureText(ln))))


def squiggle_pipe(*a, **k):
    pass
