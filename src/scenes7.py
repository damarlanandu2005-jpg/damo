"""Scenes + props for W19 (village clock story). World 720x1280. Scenes are f(c, t); props are extras f(c, t, gt, f)."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth
from scenes import lin, rad, glow
from scenes3 import rr, poly, W, H
from scenes5 import gr as _gr


def gr(c, x0, y0, x1, y1, *a, **k):
    """scene rects: widen full-width bands so camera moves never show black edges, and run the ground deep"""
    if x0 == -20 and x1 == 740:
        x0, x1 = -400, 1120
        if y1 == 1400:
            y1 = 1900
    return _gr(c, x0, y0, x1, y1, *a, **k)
import scenes6 as S6


def tower_body(c, x, base, top, t, clk, roof=True, mode="day"):
    """village clock tower: stone shaft, clock face, tiled roof. clk = (hour, minutes) shown on the face"""
    wd = 170
    rr(c, x - wd / 2 - 26, base - 60, x + wd / 2 + 26, base, "#b89868", 8, 6)
    gr(c, x - wd / 2, top, x + wd / 2, base - 40, "#f0dcae", "#d4b480", ow=6)
    for k in range(1, 12):
        yy = top + k * (base - 40 - top) / 12
        c.drawLine(x - wd / 2 + 4, yy, x + wd / 2 - 4, yy, stroke("#a88858", 2.5, 120))
    rr(c, x - wd / 2 - 14, top - 26, x + wd / 2 + 14, top + 12, "#8a5a38", 6, 6)
    if roof:
        poly(c, [(x - wd / 2 - 24, top - 24), (x + wd / 2 + 24, top - 24), (x, top - 190)], "#c8503a", 6)
        c.drawLine(x, top - 190, x, top - 250, stroke(OUTLINE, 6)); c.drawCircle(x, top - 256, 10, fill("#ffd23a")); c.drawCircle(x, top - 256, 10, stroke(OUTLINE, 4))
    ht = base - 40 - top; cy = top + min(130, ht * 0.22); r = 74 if ht > 500 else 56
    S6.wall_clock(c, x, cy, r, t, False, clk)
    dh = min(150, ht * 0.26)
    rr(c, x - 24 * dh / 150, base - 40 - dh, x + 24 * dh / 150, base - 40, "#4a2c18", 10, 6)
    if ht > 500:
        rr(c, x - 12, top + 250, x + 12, top + 330, "#3a2a20", 6, 4)


def square(c, t, mode="day", clk=(8, 0), tower=True, x=360):
    """village square with the clock tower in the middle"""
    S6.sky(c, t, mode, 820, sun=(600, 230), rays=False)
    for px, h, lean in ((40, 520, 0.12), (690, 560, -0.12)):
        S6.palm(c, px, 960, h, t, lean, 0.95)
    for k, (hx, wd, colr) in enumerate(((-70, 250, "#f6e2b0"), (540, 260, "#bfe6d0"))):
        S6.tiles_roof(c, hx, hx + wd, 700, 780, ["#c8503a", "#a8452e"][k])
        gr(c, hx, 780, hx + wd, 980, colr, mix(colr, "#000000", 0.12), ow=5)
        rr(c, hx + 60, 840, hx + 120, 920, "#6a4a30", 6, 5)
    gr(c, -20, 800, 740, 990, "#8ab86a", "#5a8a44")
    if tower:
        tower_body(c, x, 1010, 420, t, clk, True, mode)
    gr(c, -20, 980, 740, 1400, "#d8b888", "#a87a50")
    c.drawRect(skia.Rect.MakeLTRB(-400, 980, 1120, 1004), fill("#7a5a38")); c.drawRect(skia.Rect.MakeLTRB(-400, 980, 1120, 1004), stroke(OUTLINE, 5))
    for k in range(14):
        fx = (k * 61 + t * 12) % 760 - 20; c.drawCircle(fx, 1040 + (k * 47) % 280, 2.2, fill("#fff0c8", 140))
    S6.tint(c, mode)


def tower_far(c, t, mode="day", clk=(8, 0)):
    """wide view: tower small in the distance behind the road, for the school-bus scenes"""
    S6.sky(c, t, mode, 760, sun=(120, 230), rays=False)
    for px, h in ((50, 360), (660, 400)):
        S6.palm(c, px, 800, h, t, 0.1, 0.8)
    gr(c, -20, 700, 740, 800, "#8ab86a", "#5a8a44")
    tower_body(c, 520, 800, 520, t, clk, True, mode)
    gr(c, -20, 800, 740, 1400, "#c8a070", "#a87a50")
    c.drawPath(skia.Path().moveTo(300, 800).lineTo(560, 800).lineTo(1000, 1900).lineTo(-300, 1900).close(), fill("#6a5a50"))
    for k in range(7):
        yy = 880 + k * k * 8 + k * 30; w = 6 + k * 3
        c.drawLine(360 - w, yy, 360 + w, yy, stroke("#f0e0a0", 4 + k))
    S6.tint(c, mode)


def road(c, t, mode="day"):
    """empty village road with a bus-stop post (for 'the bus was gone')"""
    S6.sky(c, t, mode, 760, sun=(560, 230), rays=False)
    for px, h in ((40, 440), (680, 480)):
        S6.palm(c, px, 800, h, t, 0.1, 0.85)
    gr(c, -20, 700, 740, 820, "#8ab86a", "#5a8a44")
    gr(c, -20, 820, 740, 1400, "#c8a070", "#a87a50")
    c.drawPath(skia.Path().moveTo(330, 820).lineTo(390, 820).lineTo(1000, 1900).lineTo(-300, 1900).close(), fill("#6a5a50"))
    for k in range(6):
        yy = 880 + k * k * 9 + k * 36; w = 5 + k * 3
        c.drawLine(360 - w, yy, 360 + w, yy, stroke("#f0e0a0", 4 + k))
    rr(c, 560, 700, 584, 1060, "#7a4a2a", 5, 5); rr(c, 520, 640, 626, 720, "#ffd23a", 8, 6)
    c.drawLine(540, 690, 606, 690, stroke(OUTLINE, 5)); c.drawLine(540, 668, 598, 668, stroke(OUTLINE, 4))
    for k in range(12):
        fx = (k * 71 + t * 20) % 760 - 20; c.drawCircle(fx, 900 + (k * 53) % 400, 2.4, fill("#fff0c8", 120))
    S6.tint(c, mode)


def gear(c, x, y, r, teeth, rot, colr="#b88a3a"):
    p = skia.Path()
    n = teeth * 2
    for k in range(n):
        a0 = rot + k * math.pi * 2 / n - math.pi / n / 2; a1 = rot + (k + 1) * math.pi * 2 / n - math.pi / n / 2
        rad_ = r if k % 2 == 0 else r * 0.82
        for aa in (a0, a1):
            pt = (x + rad_ * math.cos(aa), y + rad_ * math.sin(aa))
            p.moveTo(*pt) if (k == 0 and aa == a0) else p.lineTo(*pt)
    p.close()
    c.drawPath(p, fill(colr)); c.drawPath(p, stroke(OUTLINE, 5))
    c.drawCircle(x, y, r * 0.5, fill(mix(colr, "#000000", 0.25))); c.drawCircle(x, y, r * 0.5, stroke(OUTLINE, 4))
    c.drawCircle(x, y, r * 0.16, fill("#2a2018"))


def clock_room(c, t, mode="day"):
    """inside the tower: warm wood, a window of light, turning gears"""
    gr(c, -20, -400, 740, 1400, "#6a4a30", "#3a2418")
    for k in range(9):
        c.drawLine(-20, k * 160 - 150, 740, k * 160 - 120, stroke("#2a1810", 4, 120))
    rr(c, 40, 260, 250, 620, "#2a1a10", 10, 6); gr(c, 56, 276, 234, 604, "#9ad4ee", "#e8f4ff", ow=4)
    p = skia.Path(); p.moveTo(56, 280); p.lineTo(234, 280); p.lineTo(600, 1250); p.lineTo(240, 1250); p.close(); c.drawPath(p, fill("#fff0c0", 38))
    gear(c, 560, 330, 120, 12, t * 0.35); gear(c, 430, 520, 70, 8, -t * 0.6 + 0.2, "#d8a850"); gear(c, 610, 640, 90, 10, -t * 0.4, "#a8782e")
    gear(c, 150, 840, 100, 11, t * 0.3, "#c89a42")
    for k in range(16):
        fx = (60 + k * 43 + t * 6) % 740; fy = 200 + (k * 79) % 900 + 12 * math.sin(t * 0.9 + k)
        c.drawCircle(fx, fy, 2.4, fill("#fff6d0", 150))
    gr(c, -20, 1180, 740, 1400, "#8a6a48", "#5a3e28"); c.drawRect(skia.Rect.MakeLTRB(-400, 1180, 1120, 1200), fill("#000000", 60))
    S6.tint(c, mode)


def clock_face(x, y, r, m0, m1, t0=0.0, dur=1.4, hour=8.0, glowing=False, flip_hint=False):
    """big clock face; the minute hand sweeps from m0 to m1 minutes between t0 and t0+dur"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / max(0.01, dur)); m = m0 + (m1 - m0) * k
        S6.wall_clock(c, x, y, r, t, False, (hour + (m / 60.0), m), glowing)
    return draw


def hand_on_hands(x, y, s=1.0, t0=0.0, dur=1.4, a0=0.0, a1=-30.0):
    """a hand pushing the clock hands back (rotating arm over the face)"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / max(0.01, dur)); ang = math.radians(a0 + (a1 - a0) * k)
        c.save(); c.translate(x, y); c.rotate(math.degrees(ang))
        rr(c, -18 * s, -210 * s, 22 * s, -40 * s, "#d8b890", 10, 5)
        c.drawOval(skia.Rect.MakeXYWH(-30 * s, -250 * s, 60 * s, 58 * s), fill("#f2d2a8")); c.drawOval(skia.Rect.MakeXYWH(-30 * s, -250 * s, 60 * s, 58 * s), stroke(OUTLINE, 5))
        c.restore()
    return draw


def iron_key(x, y, s=1.0, rot=0.0, shine=0.0, glow_a=0):
    def draw(c, t, gt, f):
        if glow_a:
            glow(c, x, y, 200 * s, "#ffe08a", glow_a)
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
        c.drawCircle(-70, 0, 58, fill("#8a6a30")); c.drawCircle(-70, 0, 58, stroke(OUTLINE, 8)); c.drawCircle(-70, 0, 24, fill("#2a1a10"))
        rr(c, -20, -16, 190, 16, "#a8803a", 8, 7)
        rr(c, 120, 10, 154, 62, "#a8803a", 5, 7); rr(c, 160, 10, 190, 48, "#a8803a", 5, 7)
        c.drawLine(-60, -32, 40, -10, stroke("#ffe9a8", 5, 170))
        c.restore()
        if shine:
            S6.sparkle(c, x + 30 * s, y - 40 * s, 36 * s, gt * 2.2)
    return draw


def school_bus(x0, x1, y, s=1.0, t0=0.0, dur=3.0, flip=1, door_open=0.0):
    """yellow school bus drives from x0 to x1 (screen x, centre) between t0 and t0+dur; draws dust puffs"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / max(0.01, dur)); X = x0 + (x1 - x0) * k
        moving = 0.0 < k < 1.0
        bob = 4 * math.sin(gt * 22) if moving else 0
        c.save(); c.translate(X, y + bob); c.scale(flip * s, s)
        c.drawOval(skia.Rect.MakeXYWH(-230, 130, 460, 40), fill("#000000", 80))
        rr(c, -220, -90, 220, 120, "#ffc820", 28, 8)
        rr(c, -220, -10, 220, 20, "#1a1a1a", 4, 0)
        for k2 in range(5):
            rr(c, -190 + k2 * 70, -70, -140 + k2 * 70, -20, "#bfe6f6", 8, 5)
        rr(c, 140, -70, 210, 30, "#bfe6f6", 10, 5)
        rr(c, 196, 30, 226, 60, "#ff6a3a", 6, 5)
        for wx in (-130, 120):
            c.drawCircle(wx, 120, 44, fill("#1a1a1a")); c.drawCircle(wx, 120, 44, stroke(OUTLINE, 6)); c.drawCircle(wx, 120, 18, fill("#b8b8c0"))
        c.restore()
        if moving:
            for j in range(6):
                ph = ((gt * 2.2) + j / 6.0) % 1.0
                dx = X - flip * (240 * s + ph * 160 * s); dy = y + 150 * s - ph * 70 * s
                c.drawCircle(dx, dy, (18 + ph * 40) * s, fill("#e6d2a8", int(150 * (1 - ph))))
    return draw


def school_bag(x, y, s=1.0, tilt=-12):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
        rr(c, -50, -62, 50, 50, "#d8352a", 14, 6); rr(c, -36, -22, 36, 30, "#a82018", 8, 4)
        c.drawLine(-50, -62, -30, -92, stroke(OUTLINE, 6))
        c.restore()
    return draw


def tear(x, y, t0=0.0):
    def draw(c, t, gt, f):
        k = ((t - t0) * 0.9) % 1.0
        if t < t0:
            return
        c.drawOval(skia.Rect.MakeXYWH(x - 7, y + k * 60, 14, 20), fill("#9ad4ff", int(230 * (1 - k)))); c.drawOval(skia.Rect.MakeXYWH(x - 7, y + k * 60, 14, 20), stroke("#3a7ac8", 3, int(230 * (1 - k))))
    return draw
