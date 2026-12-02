"""Scenes + props for W17 (an Indian family veranda story). World 720x1280. Scenes are f(c, t); props are extras f(c, t, gt, f)."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth
from scenes import lin, rad, glow
from scenes3 import rr, poly, W, H
from scenes5 import gr, cloud2, bird
from scenes2 import draw_text
import scenes4 as S4

KP = skia.BlendMode.kPlus
SKYS = {  # top, mid, horizon
    "dawn": ("#6a7ad0", "#f2a0a0", "#ffd9a0"),
    "day": ("#4aa0ec", "#8ccaf6", "#d8f0ff"),
    "dusk": ("#3a3a8a", "#e0707a", "#ffb866"),
    "gold": ("#5a8ad8", "#f6b87a", "#ffe2a0"),
}
TINT = {"dawn": ("#ffb070", 38), "day": (None, 0), "dusk": ("#ff7a3a", 46), "gold": ("#ffc070", 30), "flash": ("#c8a070", 70)}


def tint(c, mode):
    colr, a = TINT.get(mode, (None, 0))
    if colr:
        c.drawRect(skia.Rect.MakeLTRB(-400, -600, W + 400, 2000), fill(colr, a))


def sky(c, t, mode, y1=820, sun=(560, 250), rays=True):
    a, b, d = SKYS[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [(a, 255, 0), (b, 255, 0.55), (d, 255, 1)])))
    sx, sy = sun
    if mode == "dusk":
        sy += 190
    glow(c, sx, sy, 340, "#fff0b0" if mode != "dusk" else "#ffa050", 170)
    if rays:
        for k in range(10):
            a0 = k * math.pi / 5 + t * 0.03
            p = skia.Path(); p.moveTo(sx, sy); p.lineTo(sx + 1500 * math.cos(a0), sy + 1500 * math.sin(a0)); p.lineTo(sx + 1500 * math.cos(a0 + 0.1), sy + 1500 * math.sin(a0 + 0.1)); p.close()
            c.drawPath(p, fill("#ffffff", 22))
    c.drawCircle(sx, sy, 58, fill("#fff3c0")); c.drawCircle(sx, sy, 58, stroke("#ffd070", 7))
    r = random.Random(4)
    for i in range(4):
        x0 = r.uniform(0, 1000); y = r.uniform(110, 480); s = r.uniform(0.6, 1.2)
        cloud2(c, (x0 + t * (4 + s * 6)) % 1100 - 200, y, s, 235 if mode != "dusk" else 170, "#f6d6c8" if mode in ("dusk", "dawn") else "#c8e2fa")
    for i in range(3):
        bx = ((t * (40 + i * 9) + i * 300) % 1000) - 150; by = 300 + i * 60 + 12 * math.sin(t * 1.3 + i)
        bird(c, bx, by, 0.8 - i * 0.1, t * 9 + i * 2)


def palm(c, x, base, h, t, lean=0.12, s=1.0):
    """coconut palm: curved trunk, swaying fronds"""
    sw = math.sin(t * 1.1 + x * 0.013) * 0.05
    tx, ty = x + lean * h, base - h
    tr = skia.Path(); tr.moveTo(x - 13 * s, base); tr.quadTo(x + lean * h * 0.2 - 10 * s, base - h * 0.55, tx - 8 * s, ty); tr.lineTo(tx + 8 * s, ty); tr.quadTo(x + lean * h * 0.2 + 14 * s, base - h * 0.55, x + 13 * s, base); tr.close()
    c.drawPath(tr, fill(None, shader=lin(x - 14, 0, x + 14, 0, [("#9a6a3a", 255, 0), ("#c8905a", 255, 0.5), ("#7a4a28", 255, 1)]))); c.drawPath(tr, stroke(OUTLINE, 5))
    for k in range(1, 6):
        yy = base - h * k / 6.5; xx = x + lean * h * (k / 6.5) ** 1.8
        c.drawLine(xx - 12 * s, yy, xx + 12 * s, yy - 4, stroke("#5a3a1c", 3, 150))
    for ang in (-170, -140, -110, -75, -45, -12, 20, 160):
        a = math.radians(ang + sw * 57)
        L = 150 * s
        ex, ey = tx + L * math.cos(a), ty + L * math.sin(a) * 0.7 + (40 * s if abs(math.cos(a)) > 0.7 else 0)
        f = skia.Path(); f.moveTo(tx, ty); f.quadTo((tx + ex) / 2, (ty + ey) / 2 - 46 * s, ex, ey); f.quadTo((tx + ex) / 2, (ty + ey) / 2 - 6 * s, tx, ty + 6)
        c.drawPath(f, fill("#3aa24a")); c.drawPath(f, stroke(OUTLINE, 4))
        c.drawLine(tx, ty + 3, ex, ey, stroke("#7ad468", 3, 200))
    for dx, dy in ((-10, 14), (12, 18), (2, 24)):
        c.drawCircle(tx + dx * s, ty + dy * s, 11 * s, fill("#8aa03a")); c.drawCircle(tx + dx * s, ty + dy * s, 11 * s, stroke(OUTLINE, 3))


def tiles_roof(c, x0, x1, ytop, ybot, colr="#c8503a", drop=40):
    p = skia.Path(); p.moveTo(x0 - 40, ybot); p.lineTo(x0 + 70, ytop); p.lineTo(x1 - 70, ytop); p.lineTo(x1 + 40, ybot); p.close()
    c.drawPath(p, fill(None, shader=lin(0, ytop, 0, ybot, [(mix(colr, "#ffffff", 0.2), 255, 0), (colr, 255, 0.6), (mix(colr, "#000000", 0.25), 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 6))
    n = 6
    for k in range(1, n):
        yy = ytop + (ybot - ytop) * k / n
        c.drawLine(x0 - 40 + (70 + 40) * (1 - k / n) * 0 + 70 * (1 - k / n) * 1 - 70 * (1 - k / n) * 1 - 40 * (k / n) * 0, yy, x1 + 40, yy, stroke(mix(colr, "#000000", 0.35), 3, 180))
    for xx in range(int(x0 - 20), int(x1 + 40), 44):
        c.drawLine(xx, ytop + 4, xx + (xx - 360) * 0.18, ybot, stroke(mix(colr, "#000000", 0.3), 2, 110))
    c.drawRect(skia.Rect.MakeLTRB(x0 - 44, ybot - 4, x1 + 44, ybot + 14), fill("#7a2a1e")); c.drawRect(skia.Rect.MakeLTRB(x0 - 44, ybot - 4, x1 + 44, ybot + 14), stroke(OUTLINE, 5))
    for xx in range(int(x0 - 30), int(x1 + 40), 30):
        c.drawCircle(xx, ybot + 14, 9, fill("#9a3a2a")); c.drawCircle(xx, ybot + 14, 9, stroke(OUTLINE, 3))


def pillar(c, x, y0, y1, w=44):
    gr(c, x - w / 2, y0, x + w / 2, y1, "#fffaf0", "#e8dcc4", ow=5)
    c.drawRect(skia.Rect.MakeLTRB(x - w / 2 + 6, y0, x - w / 2 + 12, y1), fill("#ffffff", 140))
    rr(c, x - w / 2 - 8, y0 - 10, x + w / 2 + 8, y0 + 18, "#d84a3a", 4, 5)
    rr(c, x - w / 2 - 8, y1 - 24, x + w / 2 + 8, y1, "#d84a3a", 4, 5)
    rr(c, x - w / 2 - 12, y1, x + w / 2 + 12, y1 + 18, "#c8b896", 3, 5)


def wall_clock(c, x, y, r, t, run=True, fixed=(4, 10), glowing=False):
    if glowing:
        glow(c, x, y, r * 2.6, "#ffe08a", 150)
    c.drawCircle(x, y, r + 8, fill("#6a3a1c")); c.drawCircle(x, y, r + 8, stroke(OUTLINE, 5))
    c.drawCircle(x, y, r, fill("#fffbec")); c.drawCircle(x, y, r, stroke(OUTLINE, 3))
    for k in range(12):
        a = math.radians(k * 30 - 90); L = r * (0.16 if k % 3 == 0 else 0.09)
        c.drawLine(x + (r - 6) * math.cos(a), y + (r - 6) * math.sin(a), x + (r - 6 - L) * math.cos(a), y + (r - 6 - L) * math.sin(a), stroke("#2a2018", 4 if k % 3 == 0 else 2.5))
    if run:
        m = t * 60 * 1.5 + 40; h = m / 12.0   # fast-running clock
    else:
        h, m = fixed[0] * 30 + fixed[1] * 0.5, fixed[1] * 6
    for ang, ln, w in ((h, 0.5, 6), (m, 0.78, 4)):
        a = math.radians(ang - 90)
        c.drawLine(x, y, x + r * ln * math.cos(a), y + r * ln * math.sin(a), stroke("#1a1410", w))
    if run:
        a = math.radians(t * 360 * 2 - 90); c.drawLine(x, y, x + r * 0.86 * math.cos(a), y + r * 0.86 * math.sin(a), stroke("#d8261e", 2))
    c.drawCircle(x, y, 6, fill("#1a1410"))


def grain(c, a=18):
    pass


# ------------------------------------------------------------------ SCENES
def veranda(c, t, mode="day", door_light=True, zoom_clock=False):
    sky(c, t, mode, 820, sun=(570, 230))
    # far trees and neighbour roofs
    for x, h, lean, s in ((70, 560, 0.18, 1.0), (640, 520, -0.14, 0.95), (-40, 440, 0.1, 0.8)):
        palm(c, x, 840, h, t, lean, s)
    for x, wd, col_ in ((-60, 260, "#e8c898"), (500, 360, "#f0d8a8")):
        gr(c, x, 700, x + wd, 860, col_, mix(col_, "#000000", 0.12), ow=4); tiles_roof(c, x, x + wd, 640, 704, "#b8503a")
    # house
    tiles_roof(c, -20, 740, 400, 560, "#c8503a")
    gr(c, -20, 560, 740, 1010, "#f6e2b0", "#e6c88a", ow=0)
    c.drawRect(skia.Rect.MakeLTRB(-20, 560, 740, 590), fill("#000000", 42))   # eave shadow
    # door (right) with warm light
    gr(c, 420, 640, 640, 1010, "#2a1a14", "#3a2418", ow=7)
    if door_light:
        glow(c, 530, 860, 170, "#ffc060", 120)
        gr(c, 436, 656, 624, 1010, "#6a3a1e", "#e0a050", mid="#a8642c")
        rr(c, 452, 676, 608, 760, "#f6c870", 6, 4, 150)  # window glow inside
        wall_clock(c, 530, 716, 30, t, True)
        for k in range(3):
            c.drawRect(skia.Rect.MakeLTRB(470 + k * 50, 800, 500 + k * 50, 990), fill("#000000", 40))
    c.drawRect(skia.Rect.MakeLTRB(408, 630, 652, 650), fill("#8a5a30")); c.drawRect(skia.Rect.MakeLTRB(408, 630, 652, 650), stroke(OUTLINE, 5))
    # window (left)
    rr(c, 90, 660, 250, 840, "#8a5a30", 8, 6)
    gr(c, 104, 674, 236, 826, "#aee0f6", "#f6e8c0", ow=4)
    c.drawLine(170, 674, 170, 826, stroke(OUTLINE, 5)); c.drawLine(104, 750, 236, 750, stroke(OUTLINE, 5))
    for sx_ in (-1, 1):
        poly(c, [(170 + sx_ * 66, 660), (170 + sx_ * 112, 668), (170 + sx_ * 112, 836), (170 + sx_ * 66, 840)], "#4a8a5a", 5)
    # pillars
    for x in (40, 360, 690):
        pillar(c, x, 580, 1010, 46)
    c.drawRect(skia.Rect.MakeLTRB(-20, 1010, 740, 1032), fill("#b89a70")); c.drawRect(skia.Rect.MakeLTRB(-20, 1010, 740, 1032), stroke(OUTLINE, 5))
    # veranda floor: red oxide tiles with perspective lines
    gr(c, -20, 1032, 740, 1400, "#c8644a", "#8a3a2a")
    for k in range(1, 9):
        yy = 1032 + (k * k) * 5.4
        c.drawLine(-20, yy, 740, yy, stroke("#6a2a1e", 3, 110))
    for xx in range(-340, 1100, 120):
        c.drawLine(360 + (xx - 360) * 0.25, 1032, xx, 1400, stroke("#6a2a1e", 3, 90))
    c.drawRect(skia.Rect.MakeLTRB(-20, 1032, 740, 1050), fill("#000000", 60))
    # hanging lamp + bunting-like marigold string
    c.drawLine(560, 590, 560, 650, stroke(OUTLINE, 4)); c.drawCircle(560, 660, 18, fill("#ffd878")); c.drawCircle(560, 660, 18, stroke(OUTLINE, 4)); glow(c, 560, 660, 90, "#ffd070", 90)
    mg = skia.Path(); mg.moveTo(60, 600); mg.quadTo(200, 690, 340, 600)
    c.drawPath(mg, stroke("#e88a1c", 12)); c.drawPath(mg, stroke("#ffc23a", 6))
    # potted plant (tulsi) + steel tumbler table
    c.drawRect(skia.Rect.MakeLTRB(612, 1052, 672, 1112), fill("#b8603a")); c.drawRect(skia.Rect.MakeLTRB(612, 1052, 672, 1112), stroke(OUTLINE, 5))
    for k in range(9):
        a = -2.8 + k * 0.28; sw = math.sin(t * 1.6 + k) * 4
        c.drawCircle(642 + 34 * math.cos(a) + sw, 1050 + 34 * math.sin(a), 13, fill("#4ab45a")); c.drawCircle(642 + 34 * math.cos(a) + sw, 1050 + 34 * math.sin(a), 13, stroke(OUTLINE, 3))
    if mode == "dusk":
        for k in range(9):
            fx = (130 + k * 71 + 30 * math.sin(t * 0.7 + k)) % 720; fy = 760 + (k * 53) % 260 + 16 * math.sin(t * 1.1 + k * 2)
            glow(c, fx, fy, 16 + 5 * math.sin(t * 3 + k), "#ffe878", 200)
    else:
        for k in range(14):  # dust in the light
            fx = (70 + k * 47 + t * (6 + k % 4)) % 760 - 20; fy = 680 + (k * 71) % 330 + 14 * math.sin(t * 0.9 + k)
            c.drawCircle(fx, fy, 2.4, fill("#fff6d0", 150))
    tint(c, mode)


def street(c, t, mode="day"):
    sky(c, t, mode, 760, sun=(120, 220), rays=False)
    for x, h, lean in ((40, 480, 0.1), (330, 400, -0.08), (690, 520, -0.12)):
        palm(c, x, 780, h, t, lean, 0.9)
    cols = ["#f6e2b0", "#ffc8a0", "#bfe6d0", "#f0d890"]
    for k, x in enumerate((-30, 220, 470)):
        wd = 250; col_ = cols[k % 4]
        tiles_roof(c, x, x + wd, 540 + k * 10, 640 + k * 10, ["#c8503a", "#a8452e", "#c8603a"][k])
        gr(c, x, 640 + k * 10, x + wd, 900, col_, mix(col_, "#000000", 0.12), ow=5)
        rr(c, x + 30, 700 + k * 10, x + 100, 800 + k * 10, "#6a4a30", 6, 5); gr(c, x + 38, 708 + k * 10, x + 92, 792 + k * 10, "#9ad4ee", "#f6e8c0", ow=3)
        gr(c, x + 140, 720 + k * 10, x + 210, 900, "#8a5a30", "#6a3a20", ow=5, r=6)
        # a neighbour at the door-step silhouette glow
        glow(c, x + 175, 810, 70, "#ffd070", 60)
    # lane
    gr(c, -20, 900, 740, 1400, "#d8b888", "#a87a50")
    c.drawRect(skia.Rect.MakeLTRB(-20, 900, 740, 925), fill("#7a5a38")); c.drawRect(skia.Rect.MakeLTRB(-20, 900, 740, 925), stroke(OUTLINE, 5))
    c.drawPath(skia.Path().moveTo(300, 925).lineTo(420, 925).lineTo(640, 1400).lineTo(80, 1400).close(), fill("#c8a070", 120))
    for k in range(14):
        fx = (k * 61 + t * 14) % 760 - 20; c.drawCircle(fx, 960 + (k * 47) % 300, 2.2, fill("#fff0c8", 140))
    # laundry line with cloth
    ly = skia.Path(); ly.moveTo(-20, 590); ly.quadTo(360, 700, 740, 590); c.drawPath(ly, stroke(OUTLINE, 4))
    for i, (xx, cc) in enumerate(((120, "#ff6a8a"), (260, "#4aa8ff"), (420, "#ffd23a"), (560, "#6ac86a"))):
        sw = math.sin(t * 2 + i) * 5
        poly(c, [(xx - 22, 640 + (i % 2) * 10), (xx + 22, 640 + (i % 2) * 10), (xx + 26 + sw, 720 + (i % 2) * 10), (xx - 26 + sw, 720 + (i % 2) * 10)], cc, 4)
    tint(c, mode)


def kitchen(c, t, mode="day"):
    gr(c, -20, -400, 740, 1020, "#f0d8a0", "#e0b878", ow=0)
    for xx in range(-20, 740, 90):
        c.drawLine(xx, -400, xx, 1020, stroke("#c89a60", 3, 100))
    # window with light shaft
    rr(c, 70, 300, 290, 620, "#6a4a30", 8, 7); gr(c, 86, 316, 274, 604, "#aee0f6", "#f6ecc0", ow=4)
    c.drawLine(180, 316, 180, 604, stroke(OUTLINE, 5)); c.drawLine(86, 460, 274, 460, stroke(OUTLINE, 5))
    sh = skia.Path(); sh.moveTo(86, 604); sh.lineTo(274, 604); sh.lineTo(640, 1260); sh.lineTo(200, 1260); sh.close(); c.drawPath(sh, fill("#fff6c0", 60))
    # shelf with steel vessels + calendar + wall clock
    rr(c, 360, 420, 700, 440, "#8a5a30", 4, 5)
    for k, x in enumerate((400, 470, 540, 610, 670)):
        h_ = 50 + (k % 2) * 22
        gr(c, x - 24, 420 - h_, x + 24, 420, "#f4f6fa", "#aab4c4", ow=4, r=8)
        c.drawLine(x - 14, 420 - h_ + 8, x - 14, 412, stroke("#ffffff", 4, 200))
    rr(c, 372, 520, 488, 680, "#ffffff", 6, 5); rr(c, 372, 520, 488, 560, "#d8352a", 6, 5)
    draw_text(c, "SUN", 430, 612, S4.FONTS_T["sm"], "#d8261e", 6, 0.9, False)
    wall_clock(c, 590, 600, 52, t, True)
    # floor + stove corner
    gr(c, -20, 1020, 740, 1400, "#a8683a", "#6a3a22"); c.drawRect(skia.Rect.MakeLTRB(-20, 1020, 740, 1040), fill("#000000", 70))
    steam = [(520, 960)]
    for k in range(6):
        ph = (t * 0.6 + k / 6) % 1.0; c.drawCircle(600 + 14 * math.sin(ph * 9 + k), 980 - ph * 260, 16 + ph * 26, fill("#ffffff", int(110 * (1 - ph))))
    gr(c, 540, 930, 700, 1022, "#3a3a44", "#1a1a22", ow=5, r=10)
    glow(c, 620, 940, 90, "#ff9a3a", 120)
    tint(c, mode)


def office(c, t, mode="day"):
    gr(c, -20, -400, 740, 1020, "#c8e0f0", "#e8f4fa")
    rr(c, 400, 240, 700, 560, "#8a9ab0", 8, 7); gr(c, 416, 256, 684, 544, "#8ed0f8", "#e8f6ff", ow=4)
    for k in range(3):
        cloud2(c, (60 + k * 140 + t * 9) % 420 + 410, 330 + k * 60, 0.35, 230)
    for x, h in ((440, 70), (530, 120), (610, 90)):
        c.drawRect(skia.Rect.MakeLTRB(x, 544 - h, x + 60, 544), fill("#a8b8d0")); c.drawRect(skia.Rect.MakeLTRB(x, 544 - h, x + 60, 544), stroke(OUTLINE, 3))
    wall_clock(c, 200, 330, 46, t, True)
    gr(c, -20, 1020, 740, 1400, "#8a96a8", "#5a6678"); c.drawRect(skia.Rect.MakeLTRB(-20, 1020, 740, 1040), fill("#000000", 60))
    # desk
    rr(c, 50, 800, 690, 840, "#a8743a", 6, 6); c.drawRect(skia.Rect.MakeLTRB(70, 840, 100, 1040), fill("#7a4a24")); c.drawRect(skia.Rect.MakeLTRB(70, 840, 100, 1040), stroke(OUTLINE, 5))
    c.drawRect(skia.Rect.MakeLTRB(640, 840, 670, 1040), fill("#7a4a24")); c.drawRect(skia.Rect.MakeLTRB(640, 840, 670, 1040), stroke(OUTLINE, 5))
    rr(c, 260, 660, 460, 780, "#2a3040", 8, 6); gr(c, 272, 672, 448, 768, "#6ad0a0", "#2a8a6a", ow=0)
    draw_text(c, "WELCOME", 360, 738, S4.FONTS_T["sm"], "#ffffff", 5, 0.62, False)
    c.drawRect(skia.Rect.MakeLTRB(344, 780, 376, 800), fill("#2a3040")); c.drawRect(skia.Rect.MakeLTRB(344, 780, 376, 800), stroke(OUTLINE, 4))
    for k in range(8):
        fx = (60 + k * 83 + t * 5) % 720; c.drawCircle(fx, 300 + (k * 97) % 400, 2.2, fill("#ffffff", 140))
    tint(c, mode)


def watch_shop(c, t, mode="day"):
    gr(c, -20, -400, 740, 1040, "#5a3a28", "#8a5a3a")
    for k in range(4):  # shelves with watches / clocks
        y = 260 + k * 150
        rr(c, 30, y + 96, 690, y + 112, "#3a2216", 4, 5)
        for j in range(5):
            x = 80 + j * 125
            if (j + k) % 2 == 0:
                wall_clock(c, x, y + 44, 38, t + j, True)
            else:
                c.drawCircle(x, y + 66, 28, fill("#ffe08a")); c.drawCircle(x, y + 66, 28, stroke(OUTLINE, 4))
                c.drawLine(x - 4, y + 66, x - 4, y + 52, stroke("#1a1410", 4)); c.drawLine(x, y + 66, x + 12, y + 66, stroke("#1a1410", 3))
    glow(c, 360, 420, 360, "#ffd890", 110)
    gr(c, -20, 1010, 740, 1400, "#3a2418", "#24140e")
    # glass counter
    gr(c, 20, 870, 700, 1040, "#7a4a2a", "#5a3218", ow=6)
    rr(c, 20, 830, 700, 876, "#cfe9f2", 8, 6, 190); c.drawLine(60, 842, 230, 842, stroke("#ffffff", 5, 220))
    rr(c, 40, 880, 680, 960, "#9ad8ec", 6, 0, 80)
    tint(c, mode)


def shop_counter(c, t, gt, f):
    gr(c, -20, 960, 740, 1400, "#7a4a2a", "#5a3218", ow=6)
    rr(c, 20, 900, 700, 966, "#cfe9f2", 8, 6, 200); c.drawLine(60, 914, 240, 914, stroke("#ffffff", 5, 220))
    for x, cc in ((120, "#ffe08a"), (300, "#e8ecf2"), (480, "#ffd23a")):
        c.drawCircle(x, 940, 22, fill(cc)); c.drawCircle(x, 940, 22, stroke(OUTLINE, 4)); c.drawLine(x, 940, x, 926, stroke("#1a1410", 3))


def hospital(c, t, mode="gold", clock=True, bed=True):
    """warm flashback room: soft peach wall, window light, bed with a wall clock stuck at 4:10"""
    gr(c, -20, -400, 740, 1020, "#ffe6c8", "#ffd0a0")
    glow(c, 160, 460, 420, "#fff2c8", 150)
    rr(c, 60, 300, 280, 640, "#c8d8e8", 8, 6); gr(c, 76, 316, 264, 624, "#fff6d8", "#ffe0a8", ow=4)
    if clock:
        wall_clock(c, 520, 420, 76, t, False, (4, 10), glowing=True)
    else:
        rr(c, 440, 340, 600, 520, "#8a6a4a", 6, 6); gr(c, 452, 352, 588, 508, "#f6e0c0", "#e0b888", ow=3)
        glow(c, 360, 260, 140, "#ffd890", 120)
    for k in range(14):
        fx = (80 + k * 53 + t * 5) % 740; fy = 260 + (k * 67) % 780 + 14 * math.sin(t * 0.8 + k)
        c.drawCircle(fx, fy, 3 + (k % 3), fill("#fffbe8", 170))
    gr(c, -20, 1020, 740, 1400, "#d8b898", "#a8805a"); c.drawRect(skia.Rect.MakeLTRB(-20, 1020, 740, 1040), fill("#000000", 50))
    if not bed:
        tint(c, mode); return
    # bed
    rr(c, 40, 860, 520, 1000, "#f6f6ee", 16, 6); rr(c, 40, 830, 160, 900, "#ffffff", 20, 6)
    rr(c, 40, 760, 70, 1040, "#8a6a4a", 4, 5); rr(c, 500, 800, 530, 1040, "#8a6a4a", 4, 5)
    for k in range(5):
        c.drawLine(170 + k * 70, 880, 150 + k * 70, 990, stroke("#dcd8c8", 3, 140))
    tint(c, mode)


def macro_table(c, t, mode="gold"):
    """close wooden table + shaft of morning light for the watch close-ups"""
    gr(c, -20, -400, 740, 1400, "#8a5a38", "#5a3420")
    for k in range(10):
        yy = k * 130 - 200 + (t * 0) ; c.drawLine(-20, yy, 740, yy + 18, stroke("#3a2010", 3, 90))
    for k in range(12):
        xx = k * 70 - 20; c.drawLine(xx, -400, xx + 14, 1400, stroke("#6a4228", 2, 70))
    glow(c, 360, 620, 620, "#ffe9b0", 150)
    p = skia.Path(); p.moveTo(500, -100); p.lineTo(740, -100); p.lineTo(380, 1300); p.lineTo(60, 1300); p.close(); c.drawPath(p, fill("#fff0c0", 40))
    for k in range(22):
        fx = (40 + k * 31 + t * (4 + k % 5) * 3) % 780 - 30; fy = (k * 97 + t * 10) % 1300
        c.drawCircle(fx, fy, 2 + (k % 3) * 0.8, fill("#fff6d0", 170))
    tint(c, mode)


# ------------------------------------------------------------------ PROPS (extras: f(c, t, gt, f))
def _hand_angles(h, m):
    return h * 30 + m * 0.5, m * 6


def old_watch(x, y, s=1.0, hands=(4, 10), t0=0.0, tilt=0.0, shine=0.0, strap=True, crack=True, jitter=0.0, wiggle=0.0):
    """worn steel watch with a cracked glass; hands are fixed (the point of the story)"""
    def draw(c, t, gt, f):
        ha, ma = _hand_angles(*hands)
        c.save(); c.translate(x, y); c.rotate(tilt + wiggle * math.sin(gt * 3)); c.scale(s, s)
        glow(c, 0, 0, 230, "#ffe9a0", 70 + int(80 * shine))
        if strap:
            for sg in (-1, 1):
                p = skia.Path(); p.moveTo(-60, sg * 118); p.lineTo(60, sg * 118); p.lineTo(46, sg * 330); p.lineTo(-46, sg * 330); p.close()
                c.drawPath(p, fill(None, shader=lin(-60, 0, 60, 0, [("#6a3e1e", 255, 0), ("#a86a34", 255, 0.5), ("#5a3216", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 6))
                for k in range(3):
                    c.drawLine(-44, sg * (160 + k * 50), 44, sg * (160 + k * 50), stroke("#3a2010", 3, 160))
            c.drawCircle(0, 266, 8, fill("#c8c8d0")); c.drawCircle(0, 266, 8, stroke(OUTLINE, 3))
        c.drawCircle(0, 0, 136, fill(None, shader=rad(-40, -50, 190, [("#e8ecf2", 255, 0), ("#8a94a4", 255, 0.7), ("#5a6270", 255, 1)]))); c.drawCircle(0, 0, 136, stroke(OUTLINE, 8))
        c.drawRect(skia.Rect.MakeLTRB(130, -14, 160, 14), fill("#b8c0cc")); c.drawRect(skia.Rect.MakeLTRB(130, -14, 160, 14), stroke(OUTLINE, 5))
        c.drawCircle(0, 0, 108, fill("#f6f0dc")); c.drawCircle(0, 0, 108, stroke("#3a3226", 5))
        for k in range(60):
            a = math.radians(k * 6 - 90); big = k % 5 == 0
            L = 14 if big else 6
            c.drawLine(98 * math.cos(a), 98 * math.sin(a), (98 - L) * math.cos(a), (98 - L) * math.sin(a), stroke("#2a2218", 5 if big else 2))
        for n, ang in ((12, 0), (3, 90), (6, 180), (9, 270)):
            a = math.radians(ang - 90)
            draw_text(c, str(n), 72 * math.cos(a), 72 * math.sin(a) + 14, S4.FONTS_T["sm"], "#2a2218", 0, 0.44, False)
        for ang, ln, w in ((ha, 52, 11), (ma, 82, 7)):
            a = math.radians(ang - 90)
            c.drawLine(2, 3, ln * math.cos(a) + 2, ln * math.sin(a) + 3, stroke("#000000", w + 2, 70))
            c.drawLine(0, 0, ln * math.cos(a), ln * math.sin(a), stroke("#1a1410", w))
        a = math.radians(-96 + jitter * 6 * math.sin(gt * 40)); c.drawLine(0, 0, 90 * math.cos(a), 90 * math.sin(a), stroke("#d8261e", 3))
        c.drawCircle(0, 0, 9, fill("#1a1410"))
        if crack:
            cr = skia.Path(); cr.moveTo(-70, -100); cr.lineTo(-30, -40); cr.lineTo(-52, -10); cr.lineTo(20, 60); cr.lineTo(56, 40); cr.moveTo(-30, -40); cr.lineTo(10, -34)
            c.drawPath(cr, stroke("#ffffff", 3, 210)); c.drawPath(cr, stroke("#5a6270", 1.5, 200))
            for dx, dy in ((-60, 36), (44, -60), (70, 20)):
                c.drawLine(dx, dy, dx + 14, dy + 10, stroke("#8a8a92", 2.5, 170))   # scratches
        gl = skia.Path(); gl.moveTo(-100, -50); gl.quadTo(-60, -104, 8, -108); gl.quadTo(-46, -80, -76, -22); gl.close(); c.drawPath(gl, fill("#ffffff", 120))
        if shine:
            k = (gt * 0.9) % 1.6
            c.save(); c.clipPath(skia.Path().addCircle(0, 0, 108))
            c.drawRect(skia.Rect.MakeLTRB(-140 + k * 220, -140, -100 + k * 220, 140), fill("#ffffff", int(150 * shine))); c.restore()
        c.restore()
    return draw


def new_watch(x, y, s=1.0, shine=1.0, tilt=0.0, hands=(10, 8), strap=True):
    """gleaming gold-and-black watch (the gift)"""
    def draw(c, t, gt, f):
        ha, ma = _hand_angles(*hands)
        c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
        glow(c, 0, 0, 260, "#fff0a0", 90 + int(70 * shine))
        if strap:
            for sg in (-1, 1):
                p = skia.Path(); p.moveTo(-56, sg * 116); p.lineTo(56, sg * 116); p.lineTo(44, sg * 300); p.lineTo(-44, sg * 300); p.close()
                c.drawPath(p, fill(None, shader=lin(-56, 0, 56, 0, [("#1a1a22", 255, 0), ("#3a3a48", 255, 0.5), ("#16161e", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 6))
                c.drawLine(-30, sg * 150, -30, sg * 290, stroke("#ffd23a", 3, 200)); c.drawLine(30, sg * 150, 30, sg * 290, stroke("#ffd23a", 3, 200))
        c.drawCircle(0, 0, 134, fill(None, shader=rad(-40, -50, 190, [("#fff2b0", 255, 0), ("#e0a828", 255, 0.65), ("#9a6a14", 255, 1)]))); c.drawCircle(0, 0, 134, stroke(OUTLINE, 8))
        c.drawCircle(0, 0, 106, fill("#16202e")); c.drawCircle(0, 0, 106, stroke("#ffd23a", 4))
        for k in range(12):
            a = math.radians(k * 30 - 90); c.drawLine(94 * math.cos(a), 94 * math.sin(a), 76 * math.cos(a), 76 * math.sin(a), stroke("#ffe88a", 7 if k % 3 == 0 else 4))
        for ang, ln, w in ((ha, 48, 11), (ma, 76, 7)):
            a = math.radians(ang - 90); c.drawLine(0, 0, ln * math.cos(a), ln * math.sin(a), stroke("#ffe27a", w))
        a = math.radians(t * 360 / 6 - 90); c.drawLine(0, 0, 86 * math.cos(a), 86 * math.sin(a), stroke("#ff4a3a", 3))
        c.drawCircle(0, 0, 8, fill("#ffe27a"))
        gl = skia.Path(); gl.moveTo(-96, -48); gl.quadTo(-56, -100, 8, -104); gl.quadTo(-44, -76, -74, -20); gl.close(); c.drawPath(gl, fill("#ffffff", 150))
        k = (gt * 0.8) % 1.4
        c.save(); c.clipPath(skia.Path().addCircle(0, 0, 106)); c.drawRect(skia.Rect.MakeLTRB(-130 + k * 220, -130, -96 + k * 220, 130), fill("#ffffff", int(130 * shine))); c.restore()
        c.restore()
        for i, (dx, dy, ph) in enumerate(((-120, -100, 0.0), (130, -80, 0.7), (96, 120, 1.4), (-110, 96, 2.1))):
            sparkle(c, x + dx * s, y + dy * s, 22 * s, gt * 2.2 + ph)
    return draw


def sparkle(c, x, y, r, ph):
    k = max(0.0, math.sin(ph)) ** 2
    if k < 0.05:
        return
    p = skia.Path(); p.moveTo(x, y - r * k); p.quadTo(x, y, x + r * k, y); p.quadTo(x, y, x, y + r * k); p.quadTo(x, y, x - r * k, y); p.quadTo(x, y, x, y - r * k)
    c.drawPath(p, fill("#fffbe0", 240)); glow(c, x, y, r * 1.6 * k, "#fff0a0", 130)


def watch_box(x, y, s=1.0, opened=1.0, with_watch=True, dusty=False):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -130, 20, 130, 110, "#1a2a5a", 12, 6)
        rr(c, -118, 28, 118, 70, "#e8d8a0", 8, 0, 255)
        c.drawRect(skia.Rect.MakeLTRB(-118, 40, 118, 54), fill("#c82a2a"))
        if opened > 0.1:
            lid = skia.Path(); lid.moveTo(-130, 20); lid.lineTo(130, 20); lid.lineTo(112, -70 * opened); lid.lineTo(-112, -70 * opened); lid.close()
            c.drawPath(lid, fill("#2a3a78")); c.drawPath(lid, stroke(OUTLINE, 6)); rr(c, -96, -60 * opened, 96, 10, "#e8d8a0", 6, 0, 255) if opened > 0.6 else None
        c.restore()
        if with_watch:
            c.save(); c.translate(x, y + 36 * s); c.scale(0.8 * s, 0.8 * s)
            c.drawCircle(0, 0, 58, fill("#e0a828")); c.drawCircle(0, 0, 58, stroke(OUTLINE, 5)); c.drawCircle(0, 0, 44, fill("#16202e"))
            c.drawLine(0, 0, 0, -26, stroke("#ffe27a", 5)); c.drawLine(0, 0, 18, 8, stroke("#ffe27a", 4)); c.restore()
            sparkle(c, x - 60 * s, y - 30 * s, 20 * s, gt * 2.2)
        if dusty:
            for k in range(9):
                c.drawCircle(x + (k - 4) * 22 * s, y + 20 * s + (k % 3) * 8, 3, fill("#d8d0b8", 190))
    return draw


def cloth(x, y, s=1.0, rubbing=0.0, ang=0.0):
    """small yellow cleaning cloth; rubbing>0 moves it in a slow circle"""
    def draw(c, t, gt, f):
        dx = rubbing * 26 * math.cos(gt * 2.2); dy = rubbing * 12 * math.sin(gt * 2.2)
        c.save(); c.translate(x + dx, y + dy); c.rotate(ang + rubbing * 8 * math.sin(gt * 2.2)); c.scale(s, s)
        p = skia.Path(); p.moveTo(-90, -36); p.quadTo(-20, -64, 90, -30); p.quadTo(110, 20, 84, 52); p.quadTo(10, 74, -86, 40); p.quadTo(-110, 0, -90, -36)
        c.drawPath(p, fill("#ffd84a")); c.drawPath(p, stroke(OUTLINE, 6)); c.drawLine(-60, -10, 70, -4, stroke("#e8a81c", 4, 180)); c.drawLine(-62, 18, 60, 24, stroke("#e8a81c", 4, 180))
        c.restore()
    return draw


def shine_sparks(x, y, n=8, seed=1, r=150):
    rr_ = random.Random(seed)
    items = [(rr_.uniform(-r, r), rr_.uniform(-r, r), rr_.uniform(0, 6.28)) for _ in range(n)]

    def draw(c, t, gt, f):
        for dx, dy, ph in items:
            sparkle(c, x + dx, y + dy, 24, gt * 2.6 + ph)
    return draw


def hand_holding(x, y, s=1.0, reach=0.0, colr="#f2d2a8"):
    """forearm in a white sleeve with a hand palm-up holding something (the watch is drawn separately)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y + 40 * (1 - reach) + 3 * math.sin(gt * 1.3)); c.scale(s, s)
        sl = skia.Path(); sl.moveTo(-84, 420); sl.lineTo(84, 420); sl.quadTo(80, 200, 60, 110); sl.lineTo(-60, 110); sl.quadTo(-80, 200, -84, 420)
        c.drawPath(sl, fill(None, shader=lin(-84, 0, 84, 0, [("#e4e4da", 255, 0), ("#ffffff", 255, 0.45), ("#cfcfc2", 255, 1)]))); c.drawPath(sl, stroke(OUTLINE, 6))
        for k in range(3):
            c.drawLine(-50 + k * 8, 150 + k * 80, -30 + k * 8, 200 + k * 80, stroke("#b8b8aa", 3, 160))
        wr = skia.Path(); wr.moveTo(-52, 118); wr.lineTo(52, 118); wr.lineTo(46, 66); wr.lineTo(-46, 66); wr.close()
        c.drawPath(wr, fill(colr)); c.drawPath(wr, stroke(OUTLINE, 6))
        pm = skia.Path(); pm.moveTo(-74, 70); pm.quadTo(-96, -20, -70, -64); pm.quadTo(0, -100, 70, -64); pm.quadTo(96, -20, 74, 70); pm.close()
        c.drawPath(pm, fill(None, shader=rad(-10, -30, 140, [(mix(colr, "#ffffff", 0.3), 255, 0), (colr, 255, 0.7), (mix(colr, "#000000", 0.18), 255, 1)]))); c.drawPath(pm, stroke(OUTLINE, 6))
        for k, xx in enumerate((-54, -20, 14, 46)):
            fg = skia.Path(); fg.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(xx - 16, -118 + abs(k - 1.5) * 10, xx + 16, -44), 15, 15))
            c.drawPath(fg, fill(colr)); c.drawPath(fg, stroke(OUTLINE, 5))
        th = skia.Path(); th.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-98, -40, -66, 28), 15, 15)); c.save(); c.rotate(-18); c.drawPath(th, fill(colr)); c.drawPath(th, stroke(OUTLINE, 5)); c.restore()
        c.restore()
    return draw


def baby(x, y, s=1.0, t0=0.0):
    """swaddled newborn in a soft cloth (flashback)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y + 4 * math.sin(gt * 1.6)); c.scale(s, s)
        glow(c, 0, -20, 150, "#fff0c0", 110)
        b = skia.Path(); b.moveTo(-70, 40); b.quadTo(-90, -30, -34, -70); b.quadTo(40, -96, 80, -20); b.quadTo(100, 40, 60, 70); b.quadTo(0, 90, -70, 40)
        c.drawPath(b, fill(None, shader=lin(0, -90, 0, 90, [("#ffffff", 255, 0), ("#f6d8e0", 255, 1)]))); c.drawPath(b, stroke(OUTLINE, 6))
        c.drawCircle(-26, -52, 38, fill("#ffe0c0")); c.drawCircle(-26, -52, 38, stroke(OUTLINE, 6))
        c.drawLine(-42, -54, -34, -54, stroke(OUTLINE, 4)); c.drawLine(-22, -54, -14, -54, stroke(OUTLINE, 4))
        c.drawPath(skia.Path().moveTo(-34, -40).quadTo(-26, -33, -18, -40), stroke(OUTLINE, 3.5))
        c.drawCircle(-44, -42, 7, fill("#ff9a9a", 160)); c.drawCircle(-8, -42, 7, fill("#ff9a9a", 160))
        c.restore()
    return draw


def coin_jar(x, y, s=1.0, fill_to=1.0, t0=0.0, dur=2.0):
    def draw(c, t, gt, f):
        k = min(1.0, max(0.0, (t - t0) / dur)) * fill_to
        c.save(); c.translate(x, y); c.scale(s, s)
        glass = skia.Path(); glass.moveTo(-90, -150); glass.lineTo(90, -150); glass.quadTo(130, -140, 124, -60); glass.lineTo(124, 90); glass.quadTo(120, 140, 70, 144); glass.lineTo(-70, 144); glass.quadTo(-120, 140, -124, 90); glass.lineTo(-124, -60); glass.quadTo(-130, -140, -90, -150)
        c.drawPath(glass, fill("#cfe9f2", 120));
        n = int(30 * k)
        rr_ = random.Random(2)
        for i in range(n):
            cx_ = rr_.uniform(-96, 96); cy_ = 120 - (i // 5) * 17 - rr_.uniform(0, 8)
            c.drawCircle(cx_, cy_, 18, fill("#ffd23a")); c.drawCircle(cx_, cy_, 18, stroke(OUTLINE, 3)); c.drawCircle(cx_ - 4, cy_ - 4, 6, fill("#fff6c0"))
        c.drawPath(glass, stroke(OUTLINE, 7)); c.drawLine(-100, -120, -100, 60, stroke("#ffffff", 6, 190))
        rr(c, -100, -178, 100, -146, "#c82a2a", 8, 6)
        if 0 < k < 1:
            cy_ = -230 + (k * 30 % 1.0) * 190; c.drawCircle(0, cy_, 18, fill("#ffd23a")); c.drawCircle(0, cy_, 18, stroke(OUTLINE, 3))
        c.restore()
    return draw


def month_cards(x, y, t0=0.0, step=0.7, n=3):
    """three month tiles that get crossed off"""
    def draw(c, t, gt, f):
        for i in range(n):
            xx = x + (i - (n - 1) / 2) * 190
            rr(c, xx - 80, y - 90, xx + 80, y + 90, "#ffffff", 10, 6); rr(c, xx - 80, y - 90, xx + 80, y - 40, "#d8352a", 10, 6)
            draw_text(c, ["MONTH 1", "MONTH 2", "MONTH 3"][i], xx, y - 52, S4.FONTS_T["sm"], "#ffffff", 4, 0.5, False)
            k = smooth((t - t0 - i * step) / 0.3)
            if k > 0:
                c.drawLine(xx - 50, y + 10, xx - 50 + 100 * k, y + 10 + 40 * k * 0, stroke("#2aa84a", 12));
                p = skia.Path(); p.moveTo(xx - 40, y + 30); p.lineTo(xx - 8, y + 60); p.lineTo(xx + 46, y - 10)
                c.drawPath(p, stroke("#2aa84a", 14));
    return draw


def envelope(x, y, s=1.0, t0=0.0):
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.35)
        if k <= 0:
            return
        c.save(); c.translate(x, y + 18 * (1 - k)); c.scale(s * (0.8 + 0.2 * k), s * (0.8 + 0.2 * k)); c.rotate(-6)
        rr(c, -140, -86, 140, 86, "#fff6d8", 10, 7); fl = skia.Path(); fl.moveTo(-140, -80); fl.lineTo(0, 20); fl.lineTo(140, -80)
        c.drawPath(fl, stroke(OUTLINE, 6)); rr(c, 80, 40, 128, 74, "#ffd23a", 4, 4)
        draw_text(c, "FIRST SALARY", 0, 64, S4.FONTS_T["sm"], "#c82a2a", 5, 0.6, False)
        c.restore()
        sparkle(c, x - 150 * s, y - 80 * s, 24 * s, gt * 2.4); sparkle(c, x + 150 * s, y + 60 * s, 20 * s, gt * 2.4 + 1.5)
    return draw


def hands_frozen(x, y, s=1.0, t0=0.0):
    """pulsing ring around the stuck hands"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.4)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s, s)
        pulse = 1 + 0.05 * math.sin(gt * 4)
        c.drawCircle(0, 0, 150 * pulse, stroke("#ffe45e", 6, int(200 * k)))
        for i in range(3):
            ph = (gt * 0.8 + i / 3) % 1.0; c.drawCircle(0, 0, 130 + ph * 150, stroke("#ffe45e", 4, int(150 * (1 - ph) * k)))
        c.restore()
    return draw


def time_tag(x, y, text, t0=0.0, color="#ffe45e", s=1.0):
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.25)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s * (0.7 + 0.3 * k), s * (0.7 + 0.3 * k))
        fnt = S4.FONTS_T["med"]; w = min(560, fnt.measureText(text) * 0.7 + 60)
        rr(c, -w / 2, -52, w / 2, 56, "#0b1020", 18, 0, int(225 * k)); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-w / 2, -52, w / 2, 56), 18, 18), stroke(color, 6, int(255 * k)))
        draw_text(c, text, 0, 28, fnt, "#ffffff", 7, min(1.0, (w - 40) / max(1, fnt.measureText(text))), False)
        c.restore()
    return draw


def day_strip(x, y, t0=0.0, dur=2.0):
    """sun arcs over a small strip: 'one day'"""
    def draw(c, t, gt, f):
        k = min(1.0, max(0.0, (t - t0) / dur))
        rr(c, x - 220, y - 12, x + 220, y + 12, "#ffffff", 8, 5, 200)
        a = math.pi * (1 - k); sx_, sy_ = x + 200 * math.cos(a), y - 110 * math.sin(a)
        arc = skia.Path(); arc.addArc(skia.Rect.MakeLTRB(x - 200, y - 110, x + 200, y + 110), 180, 180); c.drawPath(arc, stroke("#ffffff", 4, 140))
        glow(c, sx_, sy_, 70, "#fff0a0", 200); c.drawCircle(sx_, sy_, 26, fill("#ffe45e")); c.drawCircle(sx_, sy_, 26, stroke(OUTLINE, 5))
    return draw


def ripple(x, y, t0=0.0, color="#fff0a0"):
    def draw(c, t, gt, f):
        for i in range(3):
            k = ((t - t0) * 0.9 + i / 3) % 1.0
            c.drawCircle(x, y, 40 + k * 260, stroke(color, 5, int(190 * (1 - k))))
    return draw


def dark_fade(a=120):
    def draw(c, t, gt, f):
        c.drawRect(skia.Rect.MakeWH(W, H), fill("#05080f", a))
    return draw


def warm_wash(color="#ffc878", a=60, ramp=0.0):
    def draw(c, t, gt, f):
        k = smooth(t / ramp) if ramp else 1.0
        c.drawRect(skia.Rect.MakeWH(W, H), fill(color, int(a * k)))
    return draw


def sepia(a=70):
    def draw(c, t, gt, f):
        c.drawRect(skia.Rect.MakeWH(W, H), fill("#b88a50", a), )
        c.drawRect(skia.Rect.MakeWH(W, H), fill(None, shader=rad(360, 640, 900, [("#000000", 0, 0.5), ("#3a1c08", 150, 1)])))
    return draw


def old_watch_back(x, y, s=1.0, t0=0.0, dur=1.6, engraved=True, glowk=0.0):
    """case back with four scratched words 'FOR MY SON. MOTHER'; text is scratched in over [t0, t0+dur]"""
    def draw(c, t, gt, f):
        k = min(1.0, max(0.0, (t - t0) / dur))
        c.save(); c.translate(x, y); c.scale(s, s)
        glow(c, 0, 0, 240, "#ffe9a0", 70 + int(110 * glowk))
        c.drawCircle(0, 0, 150, fill(None, shader=rad(-40, -50, 210, [("#eef0f4", 255, 0), ("#9aa4b4", 255, 0.65), ("#5a6270", 255, 1)]))); c.drawCircle(0, 0, 150, stroke(OUTLINE, 8))
        c.drawCircle(0, 0, 118, stroke("#7a8494", 5)); c.drawCircle(0, 0, 118, fill("#b4bcc8", 70))
        for a in (45, 135, 225, 315):
            px, py = 134 * math.cos(math.radians(a)), 134 * math.sin(math.radians(a))
            c.drawCircle(px, py, 10, fill("#7a8494")); c.drawCircle(px, py, 10, stroke(OUTLINE, 3)); c.drawLine(px - 6, py - 3, px + 6, py + 3, stroke(OUTLINE, 2.5))
        rr_ = random.Random(7)
        for i in range(16):
            x0 = rr_.uniform(-100, 100); y0 = rr_.uniform(-100, 100)
            c.drawLine(x0, y0, x0 + rr_.uniform(10, 30), y0 + rr_.uniform(-8, 12), stroke("#ffffff", 2, 150))
        if engraved and k > 0:
            c.save(); c.clipRect(skia.Rect.MakeLTRB(-130, -100, -130 + 260 * k, 100))
            fnt = S4.FONTS_T["sm"]
            for i, (txt, yy) in enumerate((("FOR MY SON.", -8), ("MOTHER", 52))):
                sc = 0.62 if i == 0 else 0.78
                draw_text(c, txt, 1.5, yy + 1.5, fnt, "#3a4252", 0, sc, False)
                draw_text(c, txt, 0, yy, fnt, "#fff6d8", 0, sc, False)
            c.restore()
        gl = skia.Path(); gl.moveTo(-110, -70); gl.quadTo(-60, -130, 20, -134); gl.quadTo(-50, -100, -84, -34); gl.close(); c.drawPath(gl, fill("#ffffff", 110))
        c.restore()
    return draw


def watch_flip(x, y, s, t0, dur=0.9, tilt=0.0):
    """the old watch is turned over: front squeezes away, back opens"""
    front = old_watch(x, y, s, (4, 10), 0.0, tilt, 0.5, True, True)
    back = old_watch_back(x, y, s, 10.0, 1.0, False)

    def draw(c, t, gt, f):
        k = min(1.0, max(0.0, (t - t0) / dur))
        a = k * math.pi; cs = math.cos(a)
        c.save(); c.translate(x, y); c.scale(max(0.04, abs(cs)), 1.0); c.translate(-x, -y)
        (front if cs > 0 else back)(c, t, gt, f)
        c.restore()
    return draw


def cot_bed(c, t, gt, f):
    """grandmother's bed (flashback): headboard, pillow, quilt"""
    rr(c, 20, 900, 420, 1080, "#c8a0d8", 18, 6); rr(c, 20, 900, 420, 950, "#e0c8ec", 18, 6)
    rr(c, 30, 800, 150, 920, "#ffffff", 22, 6); rr(c, 10, 760, 40, 1120, "#7a4a24", 6, 6); rr(c, 400, 860, 430, 1120, "#7a4a24", 6, 6)
    for k in range(5):
        c.drawLine(60 + k * 70, 930, 40 + k * 70, 1070, stroke("#a880c0", 3, 140))


def ghost_char(spec, x, y, h, flip=1, alpha=90, seed=1):
    """a translucent standing figure (memory); uses the same rig as the cast"""
    from render import Actor, state
    from rig import draw_character
    from engine import real_h
    ac = Actor(spec, x, y, real_h(h), [(0, state("neutral", "reach"), False)], flip=flip, seed=seed)

    def draw(c, t, gt, f):
        k = min(1.0, t / 0.9)
        c.saveLayerAlpha(None, int(alpha * k))
        glow(c, x, y - 220, 230, "#fff0b0", 130)
        draw_character(c, spec, ac.pose(t, gt, 0.0), x, y, real_h(h), flip, None)
        c.restore()
    return draw
