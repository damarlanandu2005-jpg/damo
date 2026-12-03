"""Scenes + props for W24 (the Ghost Army, WWII). World 720x1280. Scenes are f(c, t, mode); props are extras f(c, t, gt, f).
No burned text: icons and numerals only (1944, 1945, 1100, 50) so one picture works for both audio tracks."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth, SPECS
from rig import _sp
from scenes import lin, rad, glow, stars, moon
from scenes3 import rr, poly, W, H
from scenes8 import ell, val
import scenes10 as S10

KP = skia.BlendMode.kPlus
OL = "#4b5a28"; OLIVE = "#6f7e3c"; OLIVE_L = "#9aa85a"; TAN = "#b8a468"

SPECS.update({
    "gi": _sp(coat="#6f7e3c", coat2="#4b5a28", pants="#5a6a30", shoe="#2a2218", hat="helmet", hatc="#6a7a3a", mustache=None, brow="#4a3220", kind="captain"),
    "gi2": _sp(coat="#7a8a44", coat2="#52622c", pants="#625a34", shoe="#2a2218", hat="helmet", hatc="#74844a", mustache="#8a5a2a", brow="#8a5a2a", kind="captain"),
    "gi3": _sp(coat="#667538", coat2="#445224", pants="#566630", shoe="#2a2218", hat="helmet", hatc="#5e6e34", mustache="#2a1c14", brow="#2a1c14", kind="captain"),
    "gi_off": _sp(coat="#7a7a44", coat2="#545428", pants="#8a7a50", shoe="#2a2218", hat="cap", hatc="#6a6a38", mustache="#5a3b22", brow="#5a3b22", kind="captain"),
    "artist": _sp(coat="#6f7e3c", coat2="#4b5a28", pants="#5a6a30", shoe="#2a2218", hat="knit", hatc="#b0402a", mustache="#2a1c14", brow="#2a1c14", kind="scholar", glasses=False),
    "actor": _sp(coat="#6f7e3c", coat2="#4b5a28", pants="#5a6a30", shoe="#2a2218", hat="tricorn", hatc="#3a2a46", mustache="#2a1c14", brow="#2a1c14", kind="captain"),
    "sound": _sp(coat="#6a7840", coat2="#485626", pants="#58622e", shoe="#2a2218", hat="bandana", hatc="#4a5a8a", mustache=None, brow="#3a2a20", kind="captain"),
    "ger": _sp(coat="#6a7068", coat2="#464c46", pants="#3e423e", shoe="#17171c", hat="helmet", hatc="#4a4f4a", mustache="#3a2a20", brow="#3a2a20", kind="captain"),
    "ger2": _sp(coat="#707668", coat2="#4a5048", pants="#3e423e", shoe="#17171c", hat="helmet", hatc="#555a52", mustache="#a8743a", brow="#a8743a", kind="captain"),
    "ger_off": _sp(coat="#5a625a", coat2="#3a423a", pants="#2c302c", shoe="#17171c", hat="cap", hatc="#2a2e2a", mustache="#2a1c14", brow="#2a1c14", kind="captain"),
    "local": _sp(coat="#8a5a3a", coat2="#5a3a22", pants="#3a3a40", shoe="#2a2218", hat="feltbrim", hatc="#4a3a2a", mustache="#a8a8a8", brow="#a8a8a8", kind="cloak", beard="#c8c8c8"),
    "local2": _sp(coat="#4a5a7a", coat2="#2c3a56", pants="#2a2a33", shoe="#2a2218", hat="knit", hatc="#9a6a2a", mustache="#5a3b22", brow="#5a3b22", kind="sailor", stripec="#d8d8d8"),
})
GIS = ["gi", "gi2", "gi3"]
GERS = ["ger", "ger2"]


# ------------------------------------------------------------------ helpers
def cloud(c, x, y, s, a=150, color="#ffffff"):
    for dx, dy, r in ((0, 0, 50), (46, -10, 40), (-46, 6, 38), (90, 8, 32), (-88, 14, 28)):
        c.drawCircle(x + dx * s, y + dy * s, r * s, fill(color, a))


def _tree(c, x, y, s, dark, a=255):
    c.drawRect(skia.Rect.MakeLTRB(x - 5 * s, y - 40 * s, x + 5 * s, y), fill("#2a1c14", a))
    for k, r in enumerate((52, 44, 34)):
        c.drawCircle(x + (k - 1) * 18 * s, y - (60 + k * 20) * s, r * s, fill(dark, a))


def sky_mode(c, y1, t, mode, moon_xy=(560, 220)):
    if mode == "day":
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [("#7ab6e8", 255, 0), ("#cfe6f4", 255, 1)])))
        for k, (cx, cy, s) in enumerate(((130, 260, 1.0), (520, 360, 0.8), (330, 180, 0.7))):
            cloud(c, cx + 12 * math.sin(t * 0.2 + k), cy, s, 200)
    elif mode == "dusk":
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [("#2c3a78", 255, 0), ("#a05a8a", 255, 0.55), ("#ffb070", 255, 0.9), ("#ffd890", 255, 1)])))
        glow(c, 540, y1 - 30, 380, "#ffd890", 150)
        for k, (cx, cy, s) in enumerate(((140, 330, 1.0), (470, 420, 0.8))):
            cloud(c, cx + 10 * math.sin(t * 0.2 + k), cy, s, 120, "#ffb8a0")
    elif mode == "dawn":
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [("#6a7ab8", 255, 0), ("#f0a888", 255, 0.65), ("#ffd890", 255, 1)])))
        glow(c, 360, y1 - 40, 420, "#ffe0a0", 190)
    else:
        S10.night_sky(c, y1, t, moon_xy, "night", 110)


def _ground(c, y0, mode, seed=3, tone=0):
    cols = {"day": ("#7aa84a", "#4a7030"), "dusk": ("#5c7a3e", "#2c4220"), "dawn": ("#7a9a58", "#4a6a38"), "night": ("#2c4a30", "#0c180e")}[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, y0, W + 400, 2100), fill(None, shader=lin(0, y0, 0, 1500, [(cols[0], 255, 0), (cols[1], 255, 1)])))
    c.drawLine(-400, y0, W + 400, y0, stroke(OUTLINE, 5))
    r = random.Random(seed)
    for k in range(46):
        gx = r.uniform(-120, 840); gy = r.uniform(y0 + 30, y0 + 540)
        for j in (-1, 0, 1):
            c.drawLine(gx + j * 6, gy, gx + j * 9, gy - 14 - abs(j) * 4, stroke(mix(cols[0], "#ffffff", 0.12), 4))


def _ridge(c, pts, color, ow=5):
    p = skia.Path(); p.moveTo(pts[0][0], 1500)
    for q in pts:
        p.lineTo(*q)
    p.lineTo(pts[-1][0], 1500); p.close()
    c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, ow))


# ------------------------------------------------------------------ scenes
def meadow(c, t, mode="dusk"):
    """open flat field, tree line and low hills on the horizon (y 860)"""
    sky_mode(c, 860, t, mode)
    far, mid, tr = {"day": ("#7aa0a8", "#5a8a58", "#2f5a2c"), "dusk": ("#5a5a8a", "#3e4a62", "#1c2a24"), "dawn": ("#8a8ab8", "#6a7a78", "#3a5a3c"), "night": ("#101a38", "#0a1228", "#060c14")}[mode]
    _ridge(c, [(-400, 760), (-100, 720), (120, 770), (300, 730), (520, 780), (760, 720), (1120, 770)], far)
    _ridge(c, [(-400, 830), (-150, 800), (80, 840), (320, 810), (560, 845), (820, 805), (1120, 840)], mid)
    r = random.Random(5)
    for k in range(18):
        _tree(c, -300 + k * 70 + r.uniform(-12, 12), 872 + r.uniform(-4, 6), r.uniform(0.55, 0.85), tr)
    _ground(c, 868, mode)


def rhine(c, t, mode="dusk"):
    """wide river: far bank (German side) with tree line + trenches at y~800, river 800-940, near bank grass below"""
    sky_mode(c, 780, t, mode)
    far, tr = {"day": ("#6a8a70", "#2f5a2c"), "dusk": ("#4a5278", "#1c2a24"), "dawn": ("#7a82aa", "#3a5a3c"), "night": ("#0e1830", "#060c14")}[mode]
    _ridge(c, [(-400, 700), (-100, 670), (140, 715), (330, 680), (540, 722), (780, 676), (1120, 710)], far)
    r = random.Random(9)
    for k in range(24):
        _tree(c, -330 + k * 52 + r.uniform(-10, 10), 800 + r.uniform(-4, 4), r.uniform(0.45, 0.7), tr)
    # far bank strip
    fb = {"day": "#6a9048", "dusk": "#3c5a34", "dawn": "#6a8a50", "night": "#122018"}[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, 800, W + 400, 840), fill(fb)); c.drawLine(-400, 800, W + 400, 800, stroke(OUTLINE, 5))
    for k in range(10):   # trench dashes + sandbags on the far bank
        x = -80 + k * 90
        c.drawLine(x, 822, x + 50, 822, stroke("#2a2418", 8)); c.drawOval(skia.Rect.MakeXYWH(x + 12, 806, 30, 14), fill("#8a7a58")); c.drawOval(skia.Rect.MakeXYWH(x + 12, 806, 30, 14), stroke(OUTLINE, 3))
    # water
    w0, w1 = {"day": ("#5aa0c8", "#2e6a98"), "dusk": ("#8a7aa8", "#34385e"), "dawn": ("#c8a8b8", "#5a6a98"), "night": ("#101e40", "#060c20")}[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, 840, W + 400, 960), fill(None, shader=lin(0, 840, 0, 960, [(w0, 255, 0), (w1, 255, 1)])))
    c.drawLine(-400, 840, W + 400, 840, stroke(OUTLINE, 4)); c.drawLine(-400, 960, W + 400, 960, stroke(OUTLINE, 5))
    rn = random.Random(4)
    for k in range(26):
        yy = rn.uniform(852, 950); xx = (rn.uniform(-100, 820) + t * rn.uniform(6, 14)) % 960 - 120
        c.drawLine(xx, yy, xx + rn.uniform(26, 60), yy, stroke(mix(w0, "#ffffff", 0.5), 4, 130))
    if mode in ("dusk", "dawn"):
        glow(c, 540, 905, 190, "#ffd890", 90)
    if mode == "night":
        glow(c, 560, 905, 150, "#9db8e8", 55)
    _ground(c, 960, mode, 7)


def office(c, t, mode="dusk"):
    """war-room: wall, tall window with a domed building at dusk, wooden floor"""
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 1000), fill(None, shader=lin(0, 0, 0, 1000, [("#8a7a62", 255, 0), ("#6a5a46", 255, 1)])))
    for k in range(7):   # wall panels
        x = -140 + k * 130
        rr(c, x, 330, x + 110, 940, "#7a6a54", 8, 4, 150)
    # window
    rr(c, 60, 140, 380, 760, "#2a2218", 10, 8)
    c.save(); c.clipRect(skia.Rect.MakeLTRB(76, 156, 364, 744))
    c.drawRect(skia.Rect.MakeLTRB(76, 156, 364, 744), fill(None, shader=lin(0, 156, 0, 744, [("#3a4a88", 255, 0), ("#d07a6a", 255, 0.7), ("#ffc88a", 255, 1)])))
    poly(c, [(100, 744), (100, 640), (130, 640), (130, 600), (150, 600), (150, 560), (170, 560), (170, 520), (190, 520), (190, 600), (210, 600), (210, 640), (230, 640), (230, 744)], "#3a3250", 4)
    c.drawCircle(220, 600, 46, fill("#4a3e64")); c.drawCircle(220, 600, 46, stroke(OUTLINE, 4))
    c.drawLine(220, 556, 220, 520, stroke(OUTLINE, 4))
    for k in range(6):
        c.drawCircle(270 + k * 14, 590 + (k % 3) * 20, 3, fill("#ffe9a8"))
    c.restore()
    c.drawLine(220, 156, 220, 744, stroke("#2a2218", 8)); c.drawLine(76, 450, 364, 450, stroke("#2a2218", 8))
    glow(c, 220, 450, 300, "#ffb070", 70)
    # floor
    c.drawRect(skia.Rect.MakeLTRB(-400, 940, W + 400, 1900), fill(None, shader=lin(0, 940, 0, 1400, [("#7a5a3a", 255, 0), ("#4a321e", 255, 1)])))
    c.drawLine(-400, 940, W + 400, 940, stroke(OUTLINE, 5))
    for k in range(9):
        c.drawLine(-120 + k * 120, 940, -400 + k * 220, 1500, stroke("#3a2616", 4, 140))
    # chandelier lamp glow
    c.drawLine(560, -200, 560, 280, stroke(OUTLINE, 5)); poly(c, [(500, 330), (620, 330), (590, 280), (530, 280)], "#d8b04a", 5)
    glow(c, 560, 360, 260, "#ffd890", 110)


def war_table(c, t, mode="dusk"):
    """top-down-ish map table: wooden edge + green paper map with a river"""
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill("#5a3e24"))
    rr(c, 20, 60, 700, 1230, "#d8d0a0", 16, 8)
    c.save(); c.clipRect(skia.Rect.MakeLTRB(28, 68, 692, 1222))
    c.drawRect(skia.Rect.MakeLTRB(28, 68, 692, 1222), fill(None, shader=lin(0, 68, 0, 1222, [("#a8c070", 255, 0), ("#7aa050", 255, 1)])))
    for k in range(9):
        c.drawLine(28, 160 + k * 120, 692, 160 + k * 120, stroke("#5a7a34", 3, 120)); c.drawLine(80 + k * 80, 68, 80 + k * 80, 1222, stroke("#5a7a34", 3, 120))
    p = skia.Path(); p.moveTo(520, 40); p.cubicTo(480, 300, 300, 420, 360, 640); p.cubicTo(420, 860, 200, 960, 220, 1240)
    c.drawPath(p, stroke(OUTLINE, 150)); c.drawPath(p, stroke("#6ab0d8", 134))
    for k in range(6):
        c.drawPath(p, stroke("#bfe2f4", 5, 160))
    c.restore()


def tent_int(c, t, mode="dusk"):
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill(None, shader=lin(0, 0, 0, 1300, [("#8a7e58", 255, 0), ("#5a5034", 255, 1)])))
    for k in range(9):
        c.drawLine(-60 + k * 100, -100, 360 + (k - 4) * 40, 1300, stroke("#6a5e40", 4, 150))
    c.drawRect(skia.Rect.MakeLTRB(-400, 1000, W + 400, 2000), fill(None, shader=lin(0, 1000, 0, 1400, [("#5a4a30", 255, 0), ("#3a2e1c", 255, 1)])))
    c.drawLine(-400, 1000, W + 400, 1000, stroke(OUTLINE, 5))
    c.drawLine(360, -200, 360, 330, stroke(OUTLINE, 5)); poly(c, [(318, 380), (402, 380), (384, 330), (336, 330)], "#4a4a52", 5)
    glow(c, 360, 410, 340, "#ffd890", 140)


def bar_int(c, t, mode="night"):
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 1000), fill(None, shader=lin(0, 0, 0, 1000, [("#5a3a24", 255, 0), ("#3a2416", 255, 1)])))
    for k in range(10):
        c.drawLine(-100 + k * 90, 200, -100 + k * 90, 1000, stroke("#2e1c10", 4, 160))
    for (y, n) in ((330, 8), (520, 8)):   # shelves w/ bottles
        c.drawRect(skia.Rect.MakeLTRB(-20, y, 740, y + 16), fill("#6a4426")); c.drawRect(skia.Rect.MakeLTRB(-20, y, 740, y + 16), stroke(OUTLINE, 4))
        rn = random.Random(y)
        for k in range(n):
            x = 20 + k * 92 + rn.uniform(-8, 8); cc = rn.choice(["#3a8a4a", "#b07a2a", "#8a2a2a", "#3a6a9a"])
            rr(c, x - 18, y - 80, x + 18, y, cc, 8, 4, 235); rr(c, x - 7, y - 112, x + 7, y - 78, cc, 4, 4, 235)
    # window with night
    rr(c, 270, 640, 450, 840, "#1a1208", 8, 6)
    c.drawRect(skia.Rect.MakeLTRB(280, 650, 440, 830), fill("#10183a")); c.drawLine(360, 650, 360, 830, stroke("#1a1208", 6))
    c.drawRect(skia.Rect.MakeLTRB(-400, 1000, W + 400, 2000), fill(None, shader=lin(0, 1000, 0, 1400, [("#6a4a2a", 255, 0), ("#3a2616", 255, 1)])))
    c.drawLine(-400, 1000, W + 400, 1000, stroke(OUTLINE, 5))
    for k in range(9):
        c.drawLine(-120 + k * 120, 1000, -400 + k * 220, 1500, stroke("#2a1a0e", 4, 140))
    for lx in (130, 590):
        c.drawLine(lx, -200, lx, 180, stroke(OUTLINE, 5)); poly(c, [(lx - 50, 230), (lx + 50, 230), (lx + 30, 180), (lx - 30, 180)], "#d8a24a", 5)
        glow(c, lx, 260, 250, "#ffcf7a", 120)


def archive(c, t, mode="night"):
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill(None, shader=lin(0, 0, 0, 1400, [("#2a3248", 255, 0), ("#12182a", 255, 1)])))
    for k in range(5):   # shelves with boxes far
        y = 200 + k * 150
        c.drawRect(skia.Rect.MakeLTRB(-20, y + 120, 740, y + 134), fill("#2a2418")); c.drawRect(skia.Rect.MakeLTRB(-20, y + 120, 740, y + 134), stroke(OUTLINE, 4))
        rn = random.Random(k + 3)
        for j in range(9):
            x = -10 + j * 86 + rn.uniform(0, 10); h = rn.uniform(60, 108)
            rr(c, x, y + 120 - h, x + 68, y + 120, rn.choice(["#6a5a3a", "#7a6a48", "#5a4a30"]), 5, 4, 200)
    c.drawRect(skia.Rect.MakeLTRB(-400, 1130, W + 400, 2000), fill("#0a0e1a")); c.drawLine(-400, 1130, W + 400, 1130, stroke(OUTLINE, 5))
    glow(c, 360, 660, 440, "#9ab0d8", 80)


# ------------------------------------------------------------------ the inflatable tank
def _tank(c, k, t, tone=0, wrinkle=0.0):
    body, dark, lite = (("#7a8a40", "#4b5a28", "#b4c470"), ("#8a8a4a", "#58582a", "#c4c47c"))[tone % 2]
    sy = max(0.17, min(k, 1.0)) + max(0.0, k - 1.0) * 0.8
    sx = 1.0 + (1.0 - min(k, 1.0)) * 0.22
    c.save(); c.scale(sx, sy)
    rr(c, -205, -62, 205, 0, "#3c4624", 28, 6)                       # tread
    for wx in range(-150, 151, 60):
        c.drawCircle(wx, -31, 22, fill(dark)); c.drawCircle(wx, -31, 22, stroke(OUTLINE, 4)); c.drawCircle(wx - 5, -37, 6, fill(lite, 160))
    poly(c, [(-190, -56), (-196, -128), (-150, -146), (180, -146), (232, -92), (200, -56)], body, 6)     # hull
    c.drawLine(-190, -100, 214, -100, stroke(dark, 4, 150))
    for sx_ in (-110, -20, 70, 150):                              # seam lines (rubber tube look)
        c.drawLine(sx_, -146, sx_ - 8, -56, stroke(dark, 4, 140))
    rr(c, -98, -222, 78, -140, body, 38, 6)                       # turret
    rr(c, -58, -246, 30, -212, dark, 16, 5)                       # hatch
    c.drawOval(skia.Rect.MakeLTRB(-84, -214, 20, -192), fill(lite, 120))
    droop = (1.0 - min(k, 1.0)) * 0.9
    c.save(); c.translate(70, -182); c.rotate(math.degrees(droop))
    c.drawLine(0, 0, 190, 0, stroke(OUTLINE, 30)); c.drawLine(0, 0, 190, 0, stroke(body, 19)); c.drawLine(8, -5, 170, -5, stroke(lite, 5, 170))
    c.drawLine(176, 0, 176, 0, stroke(dark, 28)); rr(c, 176, -17, 202, 17, dark, 8, 5)
    c.restore()
    # star emblem + sheen
    c.drawCircle(10, -104, 28, fill("#e8ecd8")); c.drawCircle(10, -104, 28, stroke(OUTLINE, 4))
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5; r = 20 if i % 2 == 0 else 8
        pts.append((10 + r * math.cos(a), -104 + r * math.sin(a)))
    poly(c, pts, "#4a5a8a", 0)
    c.drawOval(skia.Rect.MakeLTRB(-150, -140, 100, -122), fill("#ffffff", 70))
    if wrinkle > 0:
        for wx in range(-170, 180, 46):
            c.drawLine(wx, -140 + (wx % 3) * 5, wx + 20, -70, stroke(dark, 4, int(200 * wrinkle)))
    # air valve
    c.drawCircle(-205, -96, 9, fill("#d8d8d8")); c.drawCircle(-205, -96, 9, stroke(OUTLINE, 3))
    c.restore()


def _inflate_k(t, t0, dur):
    if t0 is None:
        return 1.0
    u = (t - t0) / dur
    if u <= 0:
        return 0.0
    if u >= 1.0:
        return 1.0 + 0.0
    e = smooth(u)
    return e + 0.07 * math.sin(math.pi * u) * u


def tank(x, y, s=1.0, flip=1, t0=None, dur=1.6, wob=1.0, tone=0, hose=False, k=None, wrinkle=None):
    """inflatable tank, feet at (x, y); faces +x (flip -1 faces left). t0 = shot time at which it starts to inflate (None = already full)"""
    def draw(c, t, gt, f):
        kk = k if k is not None else _inflate_k(t, t0, dur)
        wr = (1.0 - min(kk, 1.0)) if wrinkle is None else wrinkle
        c.save(); c.translate(x, y); c.scale(s * flip, s)
        if kk < 0.999 or kk > 1:
            c.rotate(0.5 * math.sin(gt * 14))
        else:
            c.rotate(0.35 * wob * math.sin(gt * 2.1 + x * 0.013))
        # soft contact shadow
        c.drawOval(skia.Rect.MakeLTRB(-215, -10, 215, 22), fill("#000000", 70, blur=8))
        _tank(c, kk, gt, tone, wr)
        c.restore()
        if hose and kk < 1.02:
            hx = x - flip * 205 * s; hy = y - 96 * s * min(max(kk, 0.2), 1.0)
            p = skia.Path(); p.moveTo(hx, hy); p.cubicTo(hx - flip * 90 * s, hy + 20 * s, hx - flip * 150 * s, y - 10 * s, hx - flip * 230 * s, y - 14 * s)
            c.drawPath(p, stroke(OUTLINE, 14 * s)); c.drawPath(p, stroke("#b8b8c0", 8 * s))
    return draw


def tank_field(rows, seed=3, t0=None, dur=1.4, stagger=0.8, flipx=1):
    """rows = ((y, scale, count, x0, x1), ...) far to near; returns a list of tank extras"""
    r = random.Random(seed); out = []
    for (y, s, n, x0, x1) in rows:
        for i in range(n):
            x = x0 + (x1 - x0) * (i + 0.5) / n + r.uniform(-8, 8) * s
            tt = None if t0 is None else t0 + r.uniform(0, stagger)
            out.append(tank(x, y + r.uniform(-4, 4), s * r.uniform(0.96, 1.04), flipx if (i + int(y)) % 5 else -flipx, tt, dur, 1.0, (i + int(y)) % 2))
    return out


def tank_front(x, y, s=1.6, flip=1, t0=None, dur=1.6, tone=0, hose=False):
    return tank(x, y, s, flip, t0, dur, 1.0, tone, hose)


# ------------------------------------------------------------------ sound + radio
def sound_waves(x, y, dirx=1, n=4, r1=300, period=1.2, color="#ffe9a8", width=9, a=190, spread=48):
    def draw(c, t, gt, f):
        for k in range(n):
            ph = ((gt / period) + k / n) % 1.0
            r = 30 + ph * r1
            rect = skia.Rect.MakeLTRB(x - r, y - r, x + r, y + r)
            st = -spread if dirx > 0 else 180 - spread
            c.drawArc(rect, st, spread * 2, False, stroke(color, width * (1 - ph * 0.5), int(a * (1 - ph))))
    return draw


def ring_waves(x, y, color="#ffe9a8", n=3, r1=220, period=1.3, a=190, width=7):
    def draw(c, t, gt, f):
        for k in range(n):
            ph = ((gt / period) + k / n) % 1.0
            c.drawCircle(x, y, 14 + ph * r1, stroke(color, width * (1 - ph * 0.6), int(a * (1 - ph))))
    return draw


def horn(x, y, s=1.0, flip=1, pulse=True):
    """a big horn loudspeaker facing +x on a stand (mouth centre at x, y)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s * flip, s)
        pl = 1.0 + (0.04 * math.sin(gt * 18) if pulse else 0.0)
        c.drawLine(-60, 40, -60, 190, stroke(OUTLINE, 18)); c.drawLine(-60, 40, -60, 190, stroke("#5a5a66", 10))
        poly(c, [(-130, -24), (-60, -34), (40 * pl, -120 * pl), (40 * pl, 120 * pl), (-60, 34), (-130, 24)], "#6a6a78", 6)
        for kx in (-20, 4, 28):
            c.drawLine(kx, -50 - (kx + 20) * 1.1 * pl, kx, 50 + (kx + 20) * 1.1 * pl, stroke("#3a3a46", 5, 190))
        c.drawOval(skia.Rect.MakeLTRB(24 * pl, -124 * pl, 58 * pl, 124 * pl), fill("#9a9aaa")); c.drawOval(skia.Rect.MakeLTRB(24 * pl, -124 * pl, 58 * pl, 124 * pl), stroke(OUTLINE, 6))
        c.drawOval(skia.Rect.MakeLTRB(36 * pl, -96 * pl, 52 * pl, 96 * pl), fill("#2a2a34"))
        c.restore()
    return draw


def loud_truck(x, y, s=1.0, flip=1, waves=True, rolling=0.0):
    """army truck facing +x with two horn speakers on the roof (feet at y); waves from the horns"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s * flip, s)
        c.drawOval(skia.Rect.MakeLTRB(-230, -8, 230, 24), fill("#000000", 70, blur=8))
        rr(c, -210, -180, 90, -50, "#6a7a38", 10, 6)                    # box body
        rr(c, 90, -170, 200, -50, "#6a7a38", 10, 6)                     # cab
        poly(c, [(110, -166), (170, -166), (190, -110), (110, -110)], "#a8c8d8", 4)
        rr(c, -210, -60, 210, -36, "#3a4424", 8, 5)                     # chassis
        for wx in (-150, -60, 140):
            c.save(); c.translate(wx, -34); c.rotate(math.degrees(rolling * gt * 6) if rolling else 0)
            c.drawCircle(0, 0, 38, fill("#1c1c22")); c.drawCircle(0, 0, 38, stroke(OUTLINE, 5)); c.drawCircle(0, 0, 18, fill("#8a8a94")); c.drawLine(-14, 0, 14, 0, stroke(OUTLINE, 4))
            c.restore()
        c.drawCircle(-90, -120, 22, fill("#e8ecd8")); c.drawCircle(-90, -120, 22, stroke(OUTLINE, 4))
        pts = []
        for i in range(10):
            a = -math.pi / 2 + i * math.pi / 5; r = 16 if i % 2 == 0 else 6
            pts.append((-90 + r * math.cos(a), -120 + r * math.sin(a)))
        poly(c, pts, "#4a5a8a", 0)
        c.restore()
        # roof horns (not mirrored text-free, just geometry)
        for (hx, hs) in ((-110, 0.42), (-10, 0.42)):
            horn(x + flip * hx * s, y - 215 * s, hs * s * 1.6, flip, True)(c, t, gt, f)
        if waves:
            sound_waves(x + flip * 70 * s, y - 215 * s, flip, 4, 330 * s, 1.2)(c, t, gt, f)
    return draw


def radio_set(x, y, s=1.0, t0=0.0):
    """field radio on a table top at (x, y) = table surface, with antenna and a blinking lamp"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -150, -120, 150, 0, "#4a5a3a", 14, 6)
        rr(c, -130, -102, -10, -30, "#2a2a30", 8, 4)
        c.drawCircle(-70, -66, 26, fill("#e8e0c0")); c.drawCircle(-70, -66, 26, stroke(OUTLINE, 4))
        a = math.sin(gt * 1.3) * 0.7 - 0.4
        c.drawLine(-70, -66, -70 + 20 * math.cos(a - 1.2), -66 + 20 * math.sin(a - 1.2), stroke("#c8281e", 4))
        for kx in (30, 70, 110):
            c.drawCircle(kx, -80, 14, fill("#8a8a94")); c.drawCircle(kx, -80, 14, stroke(OUTLINE, 4)); c.drawLine(kx, -80, kx + 6, -90, stroke(OUTLINE, 3))
        lit = 0.5 + 0.5 * math.sin(gt * 7)
        c.drawCircle(130, -30, 9, fill("#ff4a3a", int(120 + 135 * lit))); c.drawCircle(130, -30, 9, stroke(OUTLINE, 3))
        c.drawLine(120, -120, 120, -380, stroke(OUTLINE, 9)); c.drawLine(120, -120, 120, -380, stroke("#cfd2da", 4))
        c.drawCircle(120, -384, 8, fill("#ff4a3a"))
        # morse key
        rr(c, 40, -20, 130, -6, "#5a5a64", 4, 3); c.drawLine(50, -22, 118, -34 + 5 * math.sin(gt * 9), stroke(OUTLINE, 5))
        c.restore()
    return draw


def table(x, y, w=420, s=1.0, color="#7a5530"):
    def draw(c, t, gt, f):
        rr(c, x - w / 2, y - 18 * s, x + w / 2, y + 4 * s, color, 6, 5)
        for lx in (x - w / 2 + 24, x + w / 2 - 24):
            c.drawLine(lx, y + 4 * s, lx, y + 150 * s, stroke(OUTLINE, 14 * s)); c.drawLine(lx, y + 4 * s, lx, y + 150 * s, stroke(color, 8 * s))
    return draw


def antenna_mast(x, y, s=1.0, waves=True):
    def draw(c, t, gt, f):
        c.drawLine(x, y, x, y - 520 * s, stroke(OUTLINE, 12 * s)); c.drawLine(x, y, x, y - 520 * s, stroke("#cfd2da", 6 * s))
        for k in range(3):
            yy = y - (150 + k * 130) * s
            c.drawLine(x - 40 * s, yy, x + 40 * s, yy, stroke(OUTLINE, 9 * s)); c.drawLine(x - 40 * s, yy, x + 40 * s, yy, stroke("#cfd2da", 4 * s))
        c.drawLine(x, y, x - 140 * s, y + 40 * s, stroke(OUTLINE, 3)); c.drawLine(x, y, x + 140 * s, y + 40 * s, stroke(OUTLINE, 3))
        lit = 0.5 + 0.5 * math.sin(gt * 5)
        c.drawCircle(x, y - 526 * s, 9 * s, fill("#ff4a3a", int(100 + 155 * lit)))
        if waves:
            for k in range(3):
                ph = ((gt / 1.3) + k / 3) % 1.0
                c.drawCircle(x, y - 526 * s, 20 + ph * 260 * s, stroke("#ffe9a8", 6, int(180 * (1 - ph))))
    return draw


# ------------------------------------------------------------------ the odd crew
def easel(x, y, s=1.0, painting=True):
    """easel with a canvas that shows a tiny painted tank; feet at (x, y)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        for dx in (-70, 70):
            c.drawLine(dx * 0.6, -300, dx, 0, stroke(OUTLINE, 16)); c.drawLine(dx * 0.6, -300, dx, 0, stroke("#8a5a2a", 9))
        c.drawLine(0, -330, 0, -60, stroke(OUTLINE, 16)); c.drawLine(0, -330, 0, -60, stroke("#8a5a2a", 9))
        rr(c, -100, -300, 100, -130, "#f2ead0", 6, 6)
        c.drawRect(skia.Rect.MakeLTRB(-96, -296, 96, -176), fill("#9ac8e8"))
        c.drawRect(skia.Rect.MakeLTRB(-96, -176, 96, -134), fill("#6a9a48"))
        if painting:
            c.save(); c.translate(0, -140); c.scale(0.34, 0.34); _tank(c, 1.0, gt, 0, 0.0); c.restore()
        c.drawLine(-110, -125, 110, -125, stroke("#8a5a2a", 10)); c.drawLine(-110, -125, 110, -125, stroke(OUTLINE, 3))
        c.restore()
    return draw


def palette(x, y, s=1.0):
    def draw(c, t, gt, f):
        c.drawOval(skia.Rect.MakeLTRB(x - 42 * s, y - 26 * s, x + 42 * s, y + 26 * s), fill("#c8a060")); c.drawOval(skia.Rect.MakeLTRB(x - 42 * s, y - 26 * s, x + 42 * s, y + 26 * s), stroke(OUTLINE, 4))
        for k, cc in enumerate(("#d8261e", "#2a5ad8", "#f2c744", "#2aa84a")):
            c.drawCircle(x - 24 * s + k * 16 * s, y - 6 * s + (k % 2) * 10 * s, 7 * s, fill(cc))
    return draw


def brush(x, y, s=1.0, ang=-0.6, tip="#d8261e"):
    def draw(c, t, gt, f):
        a = ang + 0.12 * math.sin(gt * 4)
        ex, ey = x + 90 * s * math.cos(a), y + 90 * s * math.sin(a)
        c.drawLine(x, y, ex, ey, stroke(OUTLINE, 12 * s)); c.drawLine(x, y, ex, ey, stroke("#b88a4a", 6 * s))
        c.drawCircle(ex, ey, 9 * s, fill(tip)); c.drawCircle(ex, ey, 9 * s, stroke(OUTLINE, 3))
    return draw


def masks(x, y, s=1.0):
    """two theatre masks, happy (gold) and sad (purple)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s); c.rotate(4 * math.sin(gt * 1.2))
        for (dx, colr, happy) in ((-56, "#f2c744", True), (56, "#8a6ac8", False)):
            p = skia.Path(); p.moveTo(dx - 44, -50); p.quadTo(dx, -66, dx + 44, -50); p.quadTo(dx + 50, 30, dx, 66); p.quadTo(dx - 50, 30, dx - 44, -50)
            c.drawPath(p, fill(colr)); c.drawPath(p, stroke(OUTLINE, 5))
            for ex in (-18, 18):
                c.drawOval(skia.Rect.MakeLTRB(dx + ex - 11, -22, dx + ex + 11, -4), fill("#1b1b26"))
            m = skia.Path()
            if happy:
                m.moveTo(dx - 24, 20); m.quadTo(dx, 48, dx + 24, 20)
            else:
                m.moveTo(dx - 24, 40); m.quadTo(dx, 14, dx + 24, 40)
            c.drawPath(m, stroke("#1b1b26", 6))
        c.restore()
    return draw


def reel_recorder(x, y, s=1.0, mic=True):
    """tape / wire recorder with two turning reels and a mic on a stand; box sits on y"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -150, -150, 150, 0, "#5a6a70", 14, 6)
        for rx in (-70, 70):
            c.save(); c.translate(rx, -94); c.rotate(math.degrees(gt * 3))
            c.drawCircle(0, 0, 46, fill("#d8d8e0")); c.drawCircle(0, 0, 46, stroke(OUTLINE, 5)); c.drawCircle(0, 0, 14, fill("#2a2a34"))
            for a in (0, 2.1, 4.2):
                c.drawLine(0, 0, 36 * math.cos(a), 36 * math.sin(a), stroke("#2a2a34", 8))
            c.restore()
        c.drawLine(-70, -48, 70, -48, stroke("#3a2a20", 5))
        for kx in (-100, 0, 100):
            c.drawCircle(kx, -20, 11, fill("#c8c0a0")); c.drawCircle(kx, -20, 11, stroke(OUTLINE, 3))
        if mic:
            c.drawLine(210, 0, 210, -200, stroke(OUTLINE, 10)); c.drawLine(210, 0, 210, -200, stroke("#8a8a94", 5))
            c.drawOval(skia.Rect.MakeLTRB(190, -250, 230, -190), fill("#2a2a34")); c.drawOval(skia.Rect.MakeLTRB(190, -250, 230, -190), stroke(OUTLINE, 4))
            p = skia.Path(); p.moveTo(150, -40); p.cubicTo(180, -30, 190, 10, 210, 0); c.drawPath(p, stroke(OUTLINE, 5))
        c.restore()
    return draw


def headphones(x, y, s=1.0):
    """headphones drawn over a head whose top-of-head centre is (x, y)"""
    def draw(c, t, gt, f):
        c.drawArc(skia.Rect.MakeLTRB(x - 58 * s, y - 30 * s, x + 58 * s, y + 70 * s), 180, 180, False, stroke(OUTLINE, 14 * s))
        c.drawArc(skia.Rect.MakeLTRB(x - 58 * s, y - 30 * s, x + 58 * s, y + 70 * s), 180, 180, False, stroke("#3a3a46", 8 * s))
        for dx in (-58, 58):
            rr(c, x + dx * s - 14 * s, y + 26 * s, x + dx * s + 14 * s, y + 70 * s, "#c8281e", 8 * s, 4)
    return draw


def binoculars(x, y, s=1.0, flip=1):
    """binoculars held at (x, y) pointing to +x * flip"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s * flip, s)
        for dy in (-12, 14):
            rr(c, -8, dy - 14, 62, dy + 14, "#2a2a30", 8, 4); rr(c, 50, dy - 18, 76, dy + 18, "#4a4a56", 6, 4)
        rr(c, -2, -16, 12, 18, "#2a2a30", 4, 4)
        c.restore()
    return draw


def binoc_front(x, y, HH):
    """binoculars seen from the front, raised to the eyes of a character whose feet are at (x, y) and height is HH"""
    def draw(c, t, gt, f):
        ey = y - 0.655 * HH; r = 0.078 * HH; dx = 0.088 * HH
        rr(c, x - dx - r * 1.1, ey - r * 1.1, x + dx + r * 1.1, ey + r * 1.1, "#2a2a30", r * 0.9, max(3, r * 0.14))
        for sx in (-1, 1):
            c.drawCircle(x + sx * dx, ey, r, fill("#1a1a22")); c.drawCircle(x + sx * dx, ey, r, stroke(OUTLINE, max(3, r * 0.16)))
            c.drawCircle(x + sx * dx, ey, r * 0.62, fill("#4a6a9a")); c.drawCircle(x + sx * dx - r * 0.2, ey - r * 0.2, r * 0.2, fill("#ffffff", 200))
        c.drawRect(skia.Rect.MakeLTRB(x - dx * 0.35, ey - r * 0.35, x + dx * 0.35, ey + r * 0.35), fill("#3a3a44"))
    return draw


def binoc_mask(cx=360, cy=700, r=280, gap=120, a=250):
    """black overlay with two overlapping round binocular views cut out"""
    def draw(c, t, gt, f):
        p = skia.Path(); p.addCircle(cx - gap / 2, cy, r); p.addCircle(cx + gap / 2, cy, r)
        c.save(); c.clipPath(p, skia.ClipOp.kDifference, True)
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill("#050505", a)); c.restore()
        c.drawLine(cx - 40, cy, cx + 40, cy, stroke("#101010", 4, 160)); c.drawLine(cx, cy - 40, cx, cy + 40, stroke("#101010", 4, 160))
    return draw


def reeds(x, y, s=1.0, n=7, seed=1):
    def draw(c, t, gt, f):
        r = random.Random(seed)
        for k in range(n):
            dx = (k - n / 2) * 16 * s + r.uniform(-6, 6); h = r.uniform(120, 200) * s
            sw = 8 * math.sin(gt * 1.4 + k)
            p = skia.Path(); p.moveTo(x + dx, y); p.quadTo(x + dx + sw, y - h * 0.5, x + dx + sw * 1.6, y - h)
            c.drawPath(p, stroke(OUTLINE, 9 * s)); c.drawPath(p, stroke("#7a8a3a", 5 * s))
            c.drawOval(skia.Rect.MakeLTRB(x + dx + sw * 1.6 - 5 * s, y - h - 24 * s, x + dx + sw * 1.6 + 5 * s, y - h + 4 * s), fill("#5a3a22"))
    return draw


# ------------------------------------------------------------------ pumping
def pump(x, y, s=1.0, hose_to=None, speed=3.2):
    """foot bellows pump at (x, y) feet; hose to (hx, hy)"""
    def draw(c, t, gt, f):
        sq = 0.5 + 0.5 * math.sin(gt * speed * 2)
        c.save(); c.translate(x, y); c.scale(s, s)
        h = 50 - 30 * sq
        rr(c, -50, -10, 50, 0, "#4a4a54", 4, 4)
        poly(c, [(-44, -10), (44, -10), (36, -10 - h), (-36, -10 - h)], "#8a7a58", 5)
        for k in range(1, 3):
            yy = -10 - h * k / 3; c.drawLine(-42 + k * 3, yy, 42 - k * 3, yy, stroke(OUTLINE, 3, 190))
        rr(c, -44, -18 - h, 44, -10 - h, "#4a4a54", 4, 4)
        c.restore()
        if hose_to:
            p = skia.Path(); p.moveTo(x, y - 40 * s); p.cubicTo(x + 30 * s, y - 120 * s, hose_to[0] - 80 * s, hose_to[1] + 30 * s, hose_to[0], hose_to[1])
            c.drawPath(p, stroke(OUTLINE, 14 * s)); c.drawPath(p, stroke("#b8b8c0", 8 * s))
    return draw


def air_puffs(x, y, n=4, a=170):
    def draw(c, t, gt, f):
        for k in range(n):
            ph = ((gt * 1.4) + k / n) % 1.0
            c.drawCircle(x + 30 * ph, y - 50 * ph, 8 + ph * 18, fill("#ffffff", int(a * (1 - ph))))
    return draw


# ------------------------------------------------------------------ badges + sleeves
def patch(c, x, y, s, kind=0, a=255):
    """shoulder patch (icon only)"""
    if kind == 0:
        c.drawCircle(x, y, 34 * s, fill("#2a5ad8", a)); c.drawCircle(x, y, 34 * s, stroke(OUTLINE, 4 * s))
        poly(c, [(x - 6 * s, y - 24 * s), (x + 14 * s, y - 24 * s), (x + 2 * s, y - 2 * s), (x + 14 * s, y - 2 * s), (x - 10 * s, y + 26 * s), (x - 2 * s, y + 4 * s), (x - 14 * s, y + 4 * s)], "#f2c744", 3 * s, a)
    elif kind == 1:
        poly(c, [(x - 32 * s, y - 30 * s), (x + 32 * s, y - 30 * s), (x + 32 * s, y + 6 * s), (x, y + 38 * s), (x - 32 * s, y + 6 * s)], "#d8261e", 4 * s, a)
        c.drawCircle(x, y - 6 * s, 14 * s, fill("#f2f2e8", a))
    elif kind == 2:
        rr(c, x - 32 * s, y - 32 * s, x + 32 * s, y + 32 * s, "#2aa84a", 6 * s, 4 * s, a)
        c.drawLine(x - 22 * s, y + 22 * s, x + 22 * s, y - 22 * s, stroke("#f2f2e8", 8 * s, a))
    else:
        c.drawCircle(x, y, 34 * s, fill("#f2c744", a)); c.drawCircle(x, y, 34 * s, stroke(OUTLINE, 4 * s))
        pts = []
        for i in range(10):
            ang = -math.pi / 2 + i * math.pi / 5; r = 24 * s if i % 2 == 0 else 10 * s
            pts.append((x + r * math.cos(ang), y + r * math.sin(ang)))
        poly(c, pts, "#2a3a8a", 0, a)


def sleeve(x, y, s=1.0, kinds=(0, 1, 2, 3), period=1.1, needle=False):
    """big olive sleeve seen close, the shoulder patch swaps through kinds"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        p = skia.Path(); p.moveTo(-170, 190); p.lineTo(-150, -60); p.quadTo(-140, -190, 0, -200); p.quadTo(140, -190, 150, -60); p.lineTo(170, 190); p.close()
        c.drawPath(p, fill(OLIVE)); c.drawPath(p, stroke(OUTLINE, 7))
        c.drawLine(-140, -90, 140, -90, stroke(OL, 5, 200)); rr(c, -176, 150, 176, 200, OL, 8, 6)
        for k in range(14):
            a_ = k * math.pi * 2 / 14; c.drawLine(52 * 1.7 * math.cos(a_), -10 + 52 * 1.7 * math.sin(a_), 56 * 1.7 * math.cos(a_ + 0.12), -10 + 56 * 1.7 * math.sin(a_ + 0.12), stroke("#f2ead0", 3))
        n = len(kinds); u = (gt / period) % n; i = int(u); fr = smooth((u - i) / 0.25)
        a = kinds[i % n]; b = kinds[(i + 1) % n]
        patch(c, 0, -10, 1.7, a, int(255 * (1 - fr))); patch(c, 0, -10, 1.7, b, int(255 * fr))
        if needle:
            c.drawLine(70, 60, 130, -40, stroke(OUTLINE, 8)); c.drawLine(70, 60, 130, -40, stroke("#e0e0e8", 4))
        c.restore()
    return draw


# ------------------------------------------------------------------ flag, folder, map pieces, boats
def us_flag(x, y, s=1.0, pole=True):
    """pole planted at (x, y), flag waving to the right"""
    def draw(c, t, gt, f):
        c.drawLine(x, y, x, y - 420 * s, stroke(OUTLINE, 12 * s)); c.drawLine(x, y, x, y - 420 * s, stroke("#cfd2da", 6 * s))
        c.drawCircle(x, y - 428 * s, 10 * s, fill("#e8c04a"))
        x0, y0, w, h = x + 4 * s, y - 410 * s, 230 * s, 140 * s
        top = []; bot = []
        for i in range(0, 13):
            u = i / 12; wv = 9 * s * math.sin(gt * 3.4 - u * 5.0) * u
            top.append((x0 + w * u, y0 + wv)); bot.append((x0 + w * u, y0 + h + wv))
        p = skia.Path(); p.moveTo(*top[0])
        for q in top[1:]:
            p.lineTo(*q)
        for q in bot[::-1]:
            p.lineTo(*q)
        p.close()
        c.save(); c.clipPath(p, skia.ClipOp.kIntersect, True)
        c.drawRect(skia.Rect.MakeLTRB(x0, y0 - 20 * s, x0 + w, y0 + h + 20 * s), fill("#f4f4ee"))
        for k in range(7):
            c.drawRect(skia.Rect.MakeLTRB(x0, y0 - 14 * s + k * h / 6.5, x0 + w, y0 - 14 * s + (k + 0.5) * h / 6.5 + 2), fill("#d8261e"))
        c.drawRect(skia.Rect.MakeLTRB(x0, y0 - 20 * s, x0 + 100 * s, y0 + 78 * s), fill("#2a3a8a"))
        for ry in range(3):
            for rx in range(4):
                c.drawCircle(x0 + (16 + rx * 22) * s, y0 + (16 + ry * 24) * s, 3.4 * s, fill("#ffffff"))
        c.restore(); c.drawPath(p, stroke(OUTLINE, 5 * s))
    return draw


def folder(x, y, s=1.0, t0=0.5):
    """secret folder with a strap + red wax seal; a stamp thumps down at t0 (shot time)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -170, -120, 170, 120, "#c8a860", 12, 7)
        rr(c, -170, -150, -20, -108, "#b89850", 10, 6)
        c.drawLine(-170, -20, 170, -20, stroke("#a02a22", 26)); c.drawLine(-170, -20, 170, -20, stroke(OUTLINE, 3, 120))
        c.drawCircle(0, -20, 38, fill("#c8281e")); c.drawCircle(0, -20, 38, stroke(OUTLINE, 5))
        pts = []
        for i in range(10):
            ang = -math.pi / 2 + i * math.pi / 5; r = 26 if i % 2 == 0 else 11
            pts.append((r * math.cos(ang), -20 + r * math.sin(ang)))
        poly(c, pts, "#f2c744", 0)
        # padlock
        rr(c, 100, 40, 150, 90, "#d8b04a", 8, 5); c.drawArc(skia.Rect.MakeLTRB(108, 12, 142, 58), 180, 180, False, stroke(OUTLINE, 7))
        c.drawCircle(125, 62, 6, fill(OUTLINE))
        c.restore()
        u = (t - t0)
        if u < 0.4:
            ky = -120 - 260 * (1 - smooth((u + 0.4) / 0.4)) if u > -0.4 else -9999
        else:
            ky = -120
        if u > -0.4 and u < 0.9:
            sy_ = y + s * (-60 + (ky + 120) * 1.0)
            rr(c, x - 50 * s, sy_ - 100 * s, x + 50 * s, sy_ - 20 * s, "#7a4a22", 8, 5); rr(c, x - 16 * s, sy_ - 150 * s, x + 16 * s, sy_ - 100 * s, "#b88a4a", 6, 5)
        if 0 <= u < 0.35:
            c.drawCircle(x, y - 20 * s, (30 + 120 * u / 0.35) * s, stroke("#ffe9a8", 8, int(220 * (1 - u / 0.35))))
    return draw


def map_flags(x_list, y, t0=0.0, ghost=False, color="#2a5ad8", fade_at=None):
    """a row of little unit pins on the map; ghost=True: they fade away together at fade_at (shot time) leaving dashed outlines"""
    def draw(c, t, gt, f):
        for k, x in enumerate(x_list):
            vis = 1.0 if fade_at is None else 1.0 - smooth((t - fade_at - k * 0.06) / 0.5)
            yy = y + 14 * (k % 3)
            c.drawLine(x, yy, x, yy - 90, stroke(OUTLINE, 8, int(255 * max(vis, 0.35)))); c.drawLine(x, yy, x, yy - 90, stroke("#cfd2da", 4, int(255 * max(vis, 0.35))))
            poly(c, [(x, yy - 90), (x + 62, yy - 74), (x, yy - 54)], color, 5, int(255 * max(vis, 0.3)))
            if vis < 1.0:
                p = skia.Path(); p.moveTo(x, yy - 90); p.lineTo(x + 62, yy - 74); p.lineTo(x, yy - 54); p.close()
                pe = stroke("#ffffff", 3, int(200 * (1 - vis))); pe.setPathEffect(skia.DashPathEffect.Make([6, 6], 0)); c.drawPath(p, pe)
    return draw


def div_block(x, y, w, h, color="#2a5ad8", t0=0.0, ghost=True, rows=3, per=5, a=150):
    """a whole division on the map: translucent block with tiny tanks, dashed edge, pops in at t0"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.35)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k)
        R = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-w / 2, -h / 2, w / 2, h / 2), 14, 14)
        c.drawRRect(R, fill(color, int(a * k)))
        pe = stroke("#ffffff", 5, int(240 * k)); pe.setPathEffect(skia.DashPathEffect.Make([16, 10], gt * 8)); c.drawRRect(R, pe)
        for ry in range(rows):
            for rx in range(per):
                tx = -w / 2 + (rx + 0.5) * w / per; ty = -h / 2 + (ry + 0.6) * h / rows
                c.save(); c.translate(tx, ty + 18); c.scale(0.12, 0.12); _tank(c, 1.0, gt, 0, 0.0); c.restore()
        c.restore()
    return draw


def arrow(x0, y0, x1, y1, color="#d8261e", w=22, t0=0.0, dur=0.8):
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        if k <= 0:
            return
        x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k
        c.drawLine(x0, y0, x, y, stroke(OUTLINE, w + 8)); c.drawLine(x0, y0, x, y, stroke(color, w))
        a = math.atan2(y1 - y0, x1 - x0)
        pts = [(x + 42 * math.cos(a), y + 42 * math.sin(a)), (x + 28 * math.cos(a + 2.1), y + 28 * math.sin(a + 2.1)), (x + 28 * math.cos(a - 2.1), y + 28 * math.sin(a - 2.1))]
        poly(c, pts, color, 6)
    return draw


def gi_icon(c, x, y, s=1.0, helmet="#6a7a3a", body="#6f7e3c"):
    c.drawRect(skia.Rect.MakeLTRB(x - 16 * s, y - 6 * s, x + 16 * s, y + 34 * s), fill(body))
    c.drawCircle(x, y - 20 * s, 18 * s, fill("#f4f4ee")); c.drawCircle(x, y - 20 * s, 18 * s, stroke(OUTLINE, 3 * s))
    c.drawArc(skia.Rect.MakeLTRB(x - 22 * s, y - 44 * s, x + 22 * s, y - 6 * s), 180, 180, True, fill(helmet)); c.drawArc(skia.Rect.MakeLTRB(x - 22 * s, y - 44 * s, x + 22 * s, y - 6 * s), 180, 180, True, stroke(OUTLINE, 3 * s))


def boat(x, y, s=1.0, flip=1, n=6, moving=0.0):
    """assault boat on the water with n soldiers (icons), wake behind"""
    def draw(c, t, gt, f):
        yy = y + 3 * math.sin(gt * 2 + x * 0.02)
        for k in range(3):
            c.drawLine(x - flip * (130 + k * 30) * s, yy + 6 * s + k * 5 * s, x - flip * (60 + k * 30) * s, yy + 6 * s + k * 5 * s, stroke("#ffffff", 4, 140))
        c.save(); c.translate(x, yy); c.scale(s * flip, s)
        for k in range(n):
            gi_icon(c, -90 + k * 36, -44, 1.0)
        poly(c, [(-130, -34), (120, -34), (150, -50), (110, 4), (-100, 4)], "#5a6a38", 5)
        c.restore()
    return draw


def calendar(x, y, s=1.0, t0=0.0, pages=7, per=0.28):
    """a block calendar; pages rip off and flutter away one after another from t0"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -120, -160, 120, 120, "#f2ead0", 12, 7)
        rr(c, -120, -160, 120, -100, "#c8281e", 12, 7)
        for rx in (-60, 60):
            c.drawCircle(rx, -160, 10, fill("#cfd2da")); c.drawCircle(rx, -160, 10, stroke(OUTLINE, 3))
        for k in range(3):
            for j in range(3):
                c.drawRect(skia.Rect.MakeXYWH(-90 + j * 62, -70 + k * 62, 44, 36), fill("#d8d0b0"))
        for k in range(pages):
            u = (t - t0 - k * per) / 0.8
            if 0 < u < 1:
                c.save(); c.translate(40 * u + 30 * math.sin(u * 6 + k), -20 + 360 * u * u); c.rotate(60 * u * (1 if k % 2 else -1))
                rr(c, -100, -110, 100, 70, "#f6efd8", 8, 5)
                c.restore()
        c.restore()
    return draw


def vault_door(x, y, s=1.0):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        c.drawCircle(0, 0, 250, fill("#4a5260")); c.drawCircle(0, 0, 250, stroke(OUTLINE, 9))
        c.drawCircle(0, 0, 200, fill("#5e6676")); c.drawCircle(0, 0, 200, stroke(OUTLINE, 6))
        for k in range(12):
            a = k * math.pi / 6
            c.drawCircle(228 * math.cos(a), 228 * math.sin(a), 11, fill("#8a92a2")); c.drawCircle(228 * math.cos(a), 228 * math.sin(a), 11, stroke(OUTLINE, 3))
        c.drawCircle(0, 0, 70, fill("#8a92a2")); c.drawCircle(0, 0, 70, stroke(OUTLINE, 6))
        for k in range(4):
            a = k * math.pi / 2 + 0.4
            c.drawLine(0, 0, 150 * math.cos(a), 150 * math.sin(a), stroke(OUTLINE, 22)); c.drawLine(0, 0, 150 * math.cos(a), 150 * math.sin(a), stroke("#8a92a2", 12))
            c.drawCircle(150 * math.cos(a), 150 * math.sin(a), 20, fill("#aab0be")); c.drawCircle(150 * math.cos(a), 150 * math.sin(a), 20, stroke(OUTLINE, 4))
        # chain + padlock + red seal
        c.drawLine(-230, -30, 230, 50, stroke(OUTLINE, 22)); c.drawLine(-230, -30, 230, 50, stroke("#9a9aa8", 12))
        for k in range(8):
            c.drawLine(-210 + k * 58, -26 + k * 9.5, -190 + k * 58, -22 + k * 9.5, stroke(OUTLINE, 4))
        rr(c, -34, 6, 34, 76, "#d8b04a", 10, 6); c.drawArc(skia.Rect.MakeLTRB(-22, -34, 22, 24), 180, 180, False, stroke(OUTLINE, 9))
        c.drawCircle(0, 40, 8, fill(OUTLINE))
        c.drawCircle(150, -150, 30, fill("#c8281e")); c.drawCircle(150, -150, 30, stroke(OUTLINE, 5))
        c.restore()
    return draw


def dust_motes(a=120, n=24, seed=2):
    def draw(c, t, gt, f):
        r = random.Random(seed)
        for k in range(n):
            x = (r.uniform(0, 720) + gt * r.uniform(4, 12)) % 720; y = (r.uniform(200, 1100) + gt * r.uniform(-6, 6)) % 1280
            c.drawCircle(x, y, r.uniform(1.5, 3.5), fill("#ffffff", int(a * (0.5 + 0.5 * math.sin(gt + k)))))
    return draw


def cobweb(x, y, s=1.0):
    def draw(c, t, gt, f):
        for k in range(6):
            a = k * math.pi / 5 + 0.2
            c.drawLine(x, y, x + 130 * s * math.cos(a), y + 130 * s * math.sin(a), stroke("#dfe4ee", 2, 170))
        for r in (35, 70, 105):
            p = skia.Path(); p.moveTo(x + r * s * math.cos(0.2), y + r * s * math.sin(0.2))
            for k in range(1, 6):
                a = k * math.pi / 5 + 0.2; p.lineTo(x + r * s * math.cos(a) * 0.93, y + r * s * math.sin(a) * 0.93)
            c.drawPath(p, stroke("#dfe4ee", 2, 150))
    return draw


def mug(x, y, s=1.0):
    def draw(c, t, gt, f):
        rr(c, x - 22 * s, y - 52 * s, x + 22 * s, y, "#d8a24a", 8 * s, 4)
        c.drawOval(skia.Rect.MakeLTRB(x - 24 * s, y - 62 * s, x + 24 * s, y - 40 * s), fill("#f8f0d8")); c.drawOval(skia.Rect.MakeLTRB(x - 24 * s, y - 62 * s, x + 24 * s, y - 40 * s), stroke(OUTLINE, 3))
        c.drawArc(skia.Rect.MakeLTRB(x + 14 * s, y - 44 * s, x + 46 * s, y - 10 * s), -90, 180, False, stroke(OUTLINE, 6 * s))
    return draw


def finger_shh(x, y, s=1.0):
    return lambda c, t, gt, f: None


def warm_wash(color="#ffb070", a=40):
    return lambda c, t, gt, f: c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill(color, a))


def haze(y0=820, y1=960, a=90, color="#e0c0b0"):
    return lambda c, t, gt, f: c.drawRect(skia.Rect.MakeLTRB(-400, y0, W + 400, y1), fill(None, shader=lin(0, y0, 0, y1, [(color, 0, 0), (color, a, 0.6), (color, 0, 1)])))


def fireflies(n=14, seed=5, a=200):
    def draw(c, t, gt, f):
        r = random.Random(seed)
        for k in range(n):
            x = r.uniform(0, 720) + 16 * math.sin(gt * 0.8 + k); y = r.uniform(900, 1250) + 10 * math.sin(gt * 1.1 + k * 2)
            c.drawCircle(x, y, 3, fill("#f0ff9a", int(a * (0.4 + 0.6 * abs(math.sin(gt * 1.5 + k))))))
    return draw


def patch_swap(x, y, s=1.0, kinds=(0, 1, 2, 3), period=0.8):
    """a shoulder patch that swaps through kinds (sits on a character's sleeve)"""
    def draw(c, t, gt, f):
        n = len(kinds); u = (gt / period) % n; i = int(u); fr = smooth((u - i) / 0.25)
        a = kinds[i % n]; b = kinds[(i + 1) % n]
        patch(c, x, y, s, a, int(255 * (1 - fr))); patch(c, x, y, s, b, int(255 * fr))
    return draw


# ------------------------------------------------------------------ 2.5D parallax meadow (layers move at different camera speeds)
import render_story as RS


def meadow_px(mode, cam, d, ks=(0.92, 0.80, 0.65, 0.50, -0.22)):
    """same picture as meadow(), but split in layers: sky, far ridge, mid ridge, tree line move less than the camera, near grass tufts move more.
    cam = the shot's camera, d = shot length in seconds."""
    far, mid, tr = {"day": ("#7aa0a8", "#5a8a58", "#2f5a2c"), "dusk": ("#5a5a8a", "#3e4a62", "#1c2a24"), "dawn": ("#8a8ab8", "#6a7a78", "#3a5a3c"), "night": ("#101a38", "#0a1228", "#060c14")}[mode]

    def scene(c, t):
        z, cx, cy, _ = RS.cam_at(cam, t / d, t)
        z0, cx0, cy0, _ = RS.cam_at(cam, 0.0, 0.0)

        def layer(k, fn):
            zf = 1 + (z - 1) * (1 - k); fx = cx0 + (cx - cx0) * (1 - k); fy = cy0 + (cy - cy0) * (1 - k)
            c.save(); c.translate(cx, cy); c.scale(zf / z, zf / z); c.translate(-fx, -fy); fn(); c.restore()

        def sky():
            sky_mode(c, 860, t, mode)
        layer(ks[0], sky)
        layer(ks[1], lambda: _ridge(c, [(-900, 760), (-400, 760), (-100, 720), (120, 770), (300, 730), (520, 780), (760, 720), (1120, 770), (1620, 760)], far))
        layer(ks[2], lambda: _ridge(c, [(-900, 830), (-400, 830), (-150, 800), (80, 840), (320, 810), (560, 845), (820, 805), (1120, 840), (1620, 830)], mid))

        def trees():
            r = random.Random(5)
            for k in range(26):
                _tree(c, -480 + k * 70 + r.uniform(-12, 12), 872 + r.uniform(-4, 6), r.uniform(0.55, 0.85), tr)
        layer(ks[3], trees)
        _ground(c, 868, mode)

        def tufts():
            r = random.Random(11)
            for k in range(26):
                gx = r.uniform(-300, 1020); gy = r.uniform(1120, 1500)
                for j in (-1, 0, 1):
                    c.drawLine(gx + j * 10, gy, gx + j * 15, gy - 30 - abs(j) * 8, stroke("#8aae56" if mode != "night" else "#3a6a40", 6))
        layer(ks[4], tufts)
    return scene
