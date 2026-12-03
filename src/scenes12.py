"""Scenes + props for W25 (Siege of Leiden, 1574). World 720x1280. Scenes f(c, t, ...); props f(c, t, gt, f).
No burned text: icons and numerals only."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth, SPECS
from rig import _sp
from scenes import lin, glow
from scenes3 import rr, poly, W, H
import scenes10 as S10
import scenes11 as S11

SPECS.update({
    "dutch": _sp(coat="#c8641e", coat2="#8a3e12", pants="#3a3a52", shoe="#5a3a1c", hat="knit", hatc="#e07a24", mustache="#6a3a1a", brow="#6a3a1a", kind="captain"),
    "dutch2": _sp(coat="#3a5a8a", coat2="#243a5c", pants="#4a3a2c", shoe="#5a3a1c", hat="feltbrim", hatc="#2a2a34", mustache=None, brow="#3a2a20", kind="captain"),
    "dutch3": _sp(coat="#d89a3a", coat2="#9a6a1c", pants="#3a3a52", shoe="#5a3a1c", hat="bandana", hatc="#e07a24", mustache="#2a1c14", brow="#2a1c14", kind="captain"),
    "farmer": _sp(coat="#7a5a3a", coat2="#4a3622", pants="#3a3a40", shoe="#2a2218", hat="feltbrim", hatc="#c8a458", mustache="#a8a8a8", brow="#a8a8a8", kind="cloak", beard="#c8c8c8"),
    "farmer2": _sp(coat="#8a6a4a", coat2="#5a4028", pants="#4a3a2c", shoe="#2a2218", hat="knit", hatc="#8a6a3a", mustache="#5a3b22", brow="#5a3b22", kind="captain"),
    "prince": _sp(coat="#e07a24", coat2="#a8480e", pants="#2a2a38", shoe="#17171c", hat="tricorn", hatc="#2a2a34", mustache="#3a2a1a", brow="#3a2a1a", kind="captain"),
    "span": _sp(coat="#a82a2a", coat2="#6a1818", pants="#3a2a22", shoe="#17171c", hat="helmet", hatc="#9a9aa0", mustache="#2a1c14", brow="#2a1c14", kind="captain"),
    "span2": _sp(coat="#c4a038", coat2="#8a6c1c", pants="#3a2a22", shoe="#17171c", hat="helmet", hatc="#b0b0b8", mustache="#5a3b22", brow="#5a3b22", kind="captain"),
    "span_off": _sp(coat="#8a1c1c", coat2="#561010", pants="#2a2018", shoe="#17171c", hat="tricorn", hatc="#1c1c22", mustache="#2a1c14", brow="#2a1c14", kind="captain"),
    "thin": _sp(coat="#7a7468", coat2="#524e44", pants="#4a463c", shoe="#3a3226", hat="knit", hatc="#6a665a", mustache=None, brow="#4a3a2a", kind="captain"),
    "thin2": _sp(coat="#8a7a6a", coat2="#5a4e42", pants="#3a3832", shoe="#3a3226", hat="feltbrim", hatc="#4a463c", mustache="#9a9a9a", brow="#9a9a9a", kind="cloak", beard="#bcbcbc"),
})
DUTCH = ["dutch", "dutch2", "dutch3"]
SPAN = ["span", "span2"]
THIN = ["thin", "thin2"]
OUT = OUTLINE


# ------------------------------------------------------------------ scenes
def _sky(c, t, mode, y1=860):
    if mode == "grey":
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [("#5a6474", 255, 0), ("#a4acb4", 255, 1)])))
        for k, (cx, cy, s) in enumerate(((120, 300, 1.2), (500, 400, 1.0), (330, 180, 0.9))):
            S11.cloud(c, cx + 14 * math.sin(t * 0.25 + k), cy, s, 150, "#8a929c")
    elif mode == "storm":
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [("#3a4254", 255, 0), ("#7a8494", 255, 1)])))
        for k, (cx, cy, s) in enumerate(((100, 280, 1.4), (460, 360, 1.2), (300, 160, 1.1), (640, 200, 1.0))):
            S11.cloud(c, cx + 40 * math.sin(t * 0.5 + k) + t * 18, cy, s, 190, "#5a6272")
    else:
        S11.sky_mode(c, y1, t, mode)


def windmill(x, y, s=1.0, speed=0.0, body="#d8c8a0"):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        poly(c, [(-46, 0), (46, 0), (30, -150), (-30, -150)], body, 5)
        poly(c, [(-38, -150), (38, -150), (0, -190)], "#7a3a2a", 5)
        c.drawRect(skia.Rect.MakeLTRB(-10, -40, 10, 0), fill("#4a3220"))
        c.save(); c.translate(0, -140); c.rotate(math.degrees(speed * gt * 2.0 + 0.4))
        for k in range(4):
            c.save(); c.rotate(k * 90)
            c.drawLine(0, 0, 0, -120, stroke(OUT, 9)); c.drawLine(0, 0, 0, -120, stroke("#7a5a3a", 5))
            c.drawRect(skia.Rect.MakeLTRB(6, -118, 34, -46), fill("#efe6cc")); c.drawRect(skia.Rect.MakeLTRB(6, -118, 34, -46), stroke(OUT, 3))
            c.restore()
        c.drawCircle(0, 0, 9, fill("#4a3220"))
        c.restore(); c.restore()
    return draw


def polder(c, t, mode="day"):
    """flat Dutch farmland, long dike line + windmills on the horizon (horizon y 860)"""
    _sky(c, t, mode)
    far, tr = {"day": ("#8aa8b0", "#3a6a3a"), "grey": ("#8a949c", "#4a5a4a"), "storm": ("#5a6474", "#2f3f34"), "dusk": ("#6a6a8a", "#2a3a2c")}[mode]
    S11._ridge(c, [(-400, 836), (-100, 828), (200, 840), (500, 826), (800, 838), (1120, 830)], far, 3)
    r = random.Random(6)
    for k in range(22):
        S11._tree(c, -300 + k * 62 + r.uniform(-10, 10), 868 + r.uniform(-3, 4), r.uniform(0.35, 0.5), tr)
    cols = {"day": ("#7aa84a", "#4a7030"), "grey": ("#7a9a5a", "#486a38"), "storm": ("#5a7a4a", "#34502e"), "dusk": ("#5c7a3e", "#2c4220")}[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, 868, W + 400, 2100), fill(None, shader=lin(0, 868, 0, 1500, [(cols[0], 255, 0), (cols[1], 255, 1)])))
    c.drawLine(-400, 868, W + 400, 868, stroke(OUT, 5))
    # field furrows
    for k in range(9):
        yy = 900 + k * k * 9
        c.drawLine(-400, yy, W + 400, yy, stroke(mix(cols[1], "#000000", 0.15), 3 + k * 0.6, 120))
    # dike: raised bank across the middle ground
    bank = "#9a8458" if mode != "storm" else "#7a6e50"
    pts = [(-400, 960), (-200, 944), (120, 936), (360, 930), (640, 936), (1120, 944)]
    p = skia.Path(); p.moveTo(pts[0][0], 992)
    for q in pts:
        p.lineTo(*q)
    p.lineTo(pts[-1][0], 992); p.close()
    c.drawPath(p, fill(bank)); c.drawPath(p, stroke(OUT, 5))
    c.drawRect(skia.Rect.MakeLTRB(-400, 980, W + 400, 992), fill(mix(bank, "#000000", 0.25)))


def city(c, t, mode="grey"):
    """walled city: brick wall with round towers, gate, church tower, in front a strip of ground; horizon y 900"""
    _sky(c, t, mode, 760)
    c.drawRect(skia.Rect.MakeLTRB(-400, 760, W + 400, 2100), fill(None, shader=lin(0, 760, 0, 1500, [("#7a9a5a", 255, 0), ("#486a38", 255, 1)])))
    # church tower behind
    poly(c, [(300, 720), (360, 720), (356, 470), (304, 470)], "#b08a66", 5)
    poly(c, [(296, 470), (364, 470), (330, 360)], "#6a3a2a", 5)
    c.drawLine(330, 360, 330, 320, stroke(OUT, 5))
    for k in range(7):
        poly(c, [(-20 + k * 120, 720), (80 + k * 120, 720), (80 + k * 120, 640 - (k % 3) * 24), (30 + k * 120, 604 - (k % 3) * 24), (-20 + k * 120, 640 - (k % 3) * 24)], mix("#b8734a", "#d8a070", (k % 3) * 0.3), 4)
    # wall
    c.drawRect(skia.Rect.MakeLTRB(-400, 700, W + 400, 900), fill("#9a6a4c")); c.drawRect(skia.Rect.MakeLTRB(-400, 700, W + 400, 900), stroke(OUT, 5))
    for k in range(34):
        c.drawRect(skia.Rect.MakeLTRB(-380 + k * 46, 676, -352 + k * 46, 702), fill("#9a6a4c")); c.drawRect(skia.Rect.MakeLTRB(-380 + k * 46, 676, -352 + k * 46, 702), stroke(OUT, 3))
    for row in range(5):
        yy = 730 + row * 36
        c.drawLine(-400, yy, W + 400, yy, stroke("#6a4430", 3, 150))
        for k in range(24):
            xx = -380 + k * 50 + (row % 2) * 25
            c.drawLine(xx, yy, xx, yy + 36, stroke("#6a4430", 3, 150))
    for tx in (60, 660):
        c.drawRect(skia.Rect.MakeLTRB(tx - 55, 610, tx + 55, 900), fill("#8a5a40")); c.drawRect(skia.Rect.MakeLTRB(tx - 55, 610, tx + 55, 900), stroke(OUT, 5))
        poly(c, [(tx - 66, 610), (tx + 66, 610), (tx, 530)], "#6a3a2a", 5)
    # gate
    c.drawRect(skia.Rect.MakeLTRB(300, 760, 420, 900), fill("#3a2616")); c.drawRect(skia.Rect.MakeLTRB(300, 760, 420, 900), stroke(OUT, 5))
    c.drawArc(skia.Rect.MakeLTRB(300, 720, 420, 800), 180, 180, True, fill("#3a2616")); c.drawArc(skia.Rect.MakeLTRB(300, 720, 420, 800), 180, 180, False, stroke(OUT, 5))
    c.drawLine(360, 740, 360, 900, stroke("#6a4a2a", 4))
    # ground: cobbles
    c.drawRect(skia.Rect.MakeLTRB(-400, 900, W + 400, 2100), fill(None, shader=lin(0, 900, 0, 1500, [("#8a7a62", 255, 0), ("#5a4e3c", 255, 1)])))
    c.drawLine(-400, 900, W + 400, 900, stroke(OUT, 5))
    r = random.Random(4)
    for k in range(60):
        xx = r.uniform(-100, 820); yy = r.uniform(920, 1500)
        c.drawOval(skia.Rect.MakeXYWH(xx, yy, 40 + (yy - 900) * 0.05, 16 + (yy - 900) * 0.02), stroke("#4a3e2e", 3, 130))


def street(c, t, mode="grey"):
    """inside the city: row of narrow brick houses, cobble street (horizon 900)"""
    _sky(c, t, mode, 700)
    r = random.Random(12)
    x = -60
    while x < 780:
        w = r.choice((110, 130, 150)); h = r.choice((380, 440, 500))
        colr = r.choice(("#b8734a", "#a8644a", "#c88a5a", "#9a7a5a"))
        c.drawRect(skia.Rect.MakeLTRB(x, 900 - h, x + w, 900), fill(colr)); c.drawRect(skia.Rect.MakeLTRB(x, 900 - h, x + w, 900), stroke(OUT, 5))
        poly(c, [(x - 6, 900 - h), (x + w + 6, 900 - h), (x + w / 2, 900 - h - 60)], "#6a3a2a", 5)
        for wy in range(int(900 - h + 50), 860, 90):
            for wx in (x + 26, x + w - 56):
                c.drawRect(skia.Rect.MakeXYWH(wx, wy, 30, 44), fill("#2a2a38")); c.drawRect(skia.Rect.MakeXYWH(wx, wy, 30, 44), stroke(OUT, 3))
        x += w + 6
    c.drawRect(skia.Rect.MakeLTRB(-400, 900, W + 400, 2100), fill(None, shader=lin(0, 900, 0, 1500, [("#8a7a62", 255, 0), ("#5a4e3c", 255, 1)])))
    c.drawLine(-400, 900, W + 400, 900, stroke(OUT, 5))
    for k in range(50):
        xx = r.uniform(-100, 820); yy = r.uniform(920, 1500)
        c.drawOval(skia.Rect.MakeXYWH(xx, yy, 40 + (yy - 900) * 0.05, 16 + (yy - 900) * 0.02), stroke("#4a3e2e", 3, 130))


def plan_table(c, t, mode="warm"):
    """tent interior: tan canvas, table with a map"""
    c.drawRect(skia.Rect.MakeLTRB(-400, -300, W + 400, 2100), fill(None, shader=lin(0, 0, 0, 1280, [("#6a5a3c", 255, 0), ("#9a8660", 255, 1)])))
    for k in range(9):
        c.drawLine(-60 + k * 100, -300, 20 + k * 100, 1280, stroke("#5a4a30", 3, 120))
    c.drawRect(skia.Rect.MakeLTRB(-400, 1000, W + 400, 2100), fill("#5a4430"))
    c.drawLine(-400, 1000, W + 400, 1000, stroke(OUT, 5))


# ------------------------------------------------------------------ water
def flood(top, t0=0.0, dur=2.0, rise=0.0, color="#4a8ac0", y_end=None, wave=1.0, flow=0.0):
    """water sheet over the lower picture; surface at `top`, rises by `rise` px over dur seconds from t0; flow = horizontal wave drift"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        y0 = top - rise * k
        p = skia.Path(); p.moveTo(-400, y0)
        for i in range(0, 25):
            x = -400 + i * 50
            p.lineTo(x, y0 + 5 * wave * math.sin(gt * 2.0 + i * 0.9 - flow * gt * 3))
        p.lineTo(W + 400, 2100); p.lineTo(-400, 2100); p.close()
        c.drawPath(p, fill(None, shader=lin(0, y0, 0, y0 + 500, [(mix(color, "#ffffff", 0.25), 235, 0), (color, 240, 0.4), (mix(color, "#0a2a4a", 0.5), 245, 1)])))
        c.drawPath(p, stroke(OUT, 4))
        r = random.Random(7)
        for j in range(16):
            xx = (r.uniform(-100, 820) + flow * gt * 90) % 960 - 120; yy = y0 + 30 + r.uniform(0, 500) * (0.4 + 0.6 * r.random())
            c.drawLine(xx, yy, xx + r.uniform(40, 100), yy, stroke("#ffffff", 4, 120))
    return draw


def puddles(y0=960, n=9, seed=3):
    """a few shallow wet patches (the water that did not rise)"""
    def draw(c, t, gt, f):
        r = random.Random(seed)
        for k in range(n):
            xx = r.uniform(20, 700); yy = y0 + r.uniform(0, 260)
            c.drawOval(skia.Rect.MakeXYWH(xx, yy, 90 + (yy - y0) * 0.3, 18 + (yy - y0) * 0.08), fill("#6aa0c8", 220))
            c.drawOval(skia.Rect.MakeXYWH(xx, yy, 90 + (yy - y0) * 0.3, 18 + (yy - y0) * 0.08), stroke(OUT, 3))
    return draw


def breach(x, y, s=1.0, t0=0.0, dur=1.0, gush=1.0, side=1):
    """cut through a dike: earth bank with a gap, water spilling out and down"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        c.save(); c.translate(x, y); c.scale(s, s)
        poly(c, [(-230, 0), (-150, -150), (-70, -150), (-40, 0)], "#9a8458", 5)
        poly(c, [(230, 0), (150, -150), (70, -150), (40, 0)], "#9a8458", 5)
        gw = 40 + 30 * k
        poly(c, [(-gw, 0), (-gw * 0.8, -150), (gw * 0.8, -150), (gw, 0)], "#5a4a30", 4)
        if k > 0.02 or gush > 0:
            wh = 120 * max(0.15, k) * gush
            poly(c, [(-gw * 0.8, -150), (gw * 0.8, -150), (gw * 0.8, -150 + wh * 0.5), (-gw * 0.8, -150 + wh * 0.5)], "#4a8ac0", 3)
            for j in range(7):
                u = ((gt * 1.8 + j / 7) % 1.0)
                c.drawCircle(side * (u * 200) + 6 * math.sin(j), -30 + u * u * 70 + j * 3 - 90 * (1 - u) * 0.0, 12 * (1 - u * 0.4), fill("#bfe0f4", int(230 * k * gush)))
            c.drawOval(skia.Rect.MakeLTRB(-gw - 60, -8, gw + 260 * k * gush, 26), fill("#4a8ac0", int(235 * k * gush)))
        c.restore()
    return draw


def mud_boat(x, y, s=1.0, flip=1, tilt=8.0):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s * flip, s); c.rotate(tilt)
        poly(c, [(-130, -40), (130, -40), (150, -54), (110, 6), (-100, 6)], "#7a5a3a", 5)
        c.drawLine(-120, -46, 130, -46, stroke("#3a2a18", 6))
        c.restore()
        for k in range(5):
            c.drawOval(skia.Rect.MakeXYWH(x - 160 * s + k * 60 * s, y + 6 * s, 54 * s, 14 * s), fill("#5a4a30", 230))
    return draw


def flatboat(x, y, s=1.0, flip=1, drive=0.0, cargo=True, crew=2, t0=None, x1=None, dur=None):
    """flat-bottomed Dutch boat with orange-scarf crew icons, crates of herring and loaves, a pole; optionally slides x -> x1 over dur"""
    def draw(c, t, gt, f):
        px = x
        if x1 is not None:
            u = smooth((t - (t0 or 0.0)) / (dur or 3.0)); px = x + (x1 - x) * u
        yy = y + 4 * math.sin(gt * 2.2 + x * 0.02)
        for k in range(3):
            c.drawLine(px - flip * (150 + k * 34) * s, yy + 8 * s + k * 6 * s, px - flip * (80 + k * 34) * s, yy + 8 * s + k * 6 * s, stroke("#ffffff", 4, 150))
        c.save(); c.translate(px, yy); c.scale(s * flip, s)
        if cargo:
            for k in range(3):
                rr(c, -80 + k * 62, -88, -34 + k * 62, -40, "#b88a4a", 5, 4)
                for j in range(2):
                    c.drawOval(skia.Rect.MakeXYWH(-76 + k * 62 + j * 18, -76 + j * 6, 24, 9), fill("#9ab0c0")); c.drawOval(skia.Rect.MakeXYWH(-76 + k * 62 + j * 18, -76 + j * 6, 24, 9), stroke(OUT, 2))
                c.drawOval(skia.Rect.MakeXYWH(-76 + k * 62, -96, 22, 12), fill("#f0e0b0")); c.drawOval(skia.Rect.MakeXYWH(-76 + k * 62, -96, 22, 12), stroke(OUT, 2))
        for k in range(crew):
            S11.gi_icon(c, -112 + k * 224, -66, 1.1, "#e07a24", "#c8641e")
        poly(c, [(-150, -40), (150, -40), (172, -50), (140, 4), (-140, 4), (-172, -50)], "#7a5a3a", 5)
        c.drawLine(-150, -40, 150, -40, stroke("#3a2a18", 4))
        pa = math.sin(gt * 2.4) * 8 * drive
        c.drawLine(-150, -120, -100 + pa, 40, stroke(OUT, 9)); c.drawLine(-150, -120, -100 + pa, 40, stroke("#b8a070", 5))
        c.restore()
    return draw


def wind_lines(y0=300, y1=1000, n=14, dirx=1, a=190, speed=1.0, color="#ffffff", seed=2):
    """long streaks racing across the shot"""
    def draw(c, t, gt, f):
        r = random.Random(seed)
        for k in range(n):
            yy = r.uniform(y0, y1); ln = r.uniform(120, 300); sp = r.uniform(0.5, 1.0) * speed
            xx = (r.uniform(0, 1.0) + gt * sp * 0.9) % 1.0
            x = (xx * 1300 - 290) if dirx > 0 else (720 + 290 - xx * 1300)
            c.drawLine(x, yy, x + dirx * ln, yy, stroke(color, 7, int(a * (0.5 + 0.5 * math.sin(k + gt)))))
            c.drawLine(x + dirx * ln, yy, x + dirx * (ln - 30), yy - 14, stroke(color, 6, int(a * 0.8)))
    return draw


def windsock(x, y, s=1.0, dirx=1, strength=1.0, t0=0.0, dur=1.0):
    """pole with a pennant that swings from limp to straight"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur) * strength
        c.save(); c.translate(x, y); c.scale(s, s)
        c.drawLine(0, 0, 0, -300, stroke(OUT, 12)); c.drawLine(0, 0, 0, -300, stroke("#8a6a4a", 7))
        pts = []
        for i in range(9):
            u = i / 8.0
            ang = (1 - k) * (math.pi / 2.2) + 0.12 * math.sin(gt * 6 + u * 4) * (0.4 + k)
            pts.append((dirx * math.cos(ang) * u * 170, -290 + math.sin(ang) * u * 170))
        p = skia.Path(); p.moveTo(0, -300)
        for q in pts:
            p.lineTo(q[0], q[1] - 26 * (1 - pts.index(q) / 9.0))
        for q in reversed(pts):
            p.lineTo(q[0], q[1] + 26 * (1 - pts.index(q) / 9.0) + 8)
        p.close()
        c.drawPath(p, fill("#e07a24")); c.drawPath(p, stroke(OUT, 5))
        c.restore()
    return draw


def sea_waves(y0=900, color="#3a6a9a", t0=0.0, push=1.0):
    """a band of waves marching toward +x"""
    def draw(c, t, gt, f):
        for j in range(3):
            yy = y0 + j * 60
            p = skia.Path(); p.moveTo(-400, yy + 200)
            for i in range(0, 25):
                x = -400 + i * 50
                p.lineTo(x, yy + 12 * math.sin(gt * 2.4 * push - i * 0.9 + j))
            p.lineTo(W + 400, yy + 200); p.close()
            c.drawPath(p, fill(color, 90 + j * 40))
    return draw


def tree_bend(x, y, s=1.0, bend=0.0):
    def draw(c, t, gt, f):
        b = bend * (0.7 + 0.3 * math.sin(gt * 5 + x)) * smooth(t / 0.8)
        c.save(); c.translate(x, y); c.scale(s, s); c.skew(-0.35 * b, 0)
        c.drawRect(skia.Rect.MakeLTRB(-9, -120, 9, 0), fill("#4a3220")); c.drawRect(skia.Rect.MakeLTRB(-9, -120, 9, 0), stroke(OUT, 4))
        for k, (dx, dy, r_) in enumerate(((0, -150, 60), (-40, -120, 44), (42, -124, 46))):
            c.drawCircle(dx, dy, r_, fill("#3f7a3a")); c.drawCircle(dx, dy, r_, stroke(OUT, 4))
        c.restore()
    return draw


def farmhouse(x, y, s=1.0, wet=0.0):
    """small thatched farm house; wet = water line height (0 dry)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        c.drawRect(skia.Rect.MakeLTRB(-110, -130, 110, 0), fill("#e8d8b4")); c.drawRect(skia.Rect.MakeLTRB(-110, -130, 110, 0), stroke(OUT, 5))
        poly(c, [(-135, -128), (135, -128), (80, -210), (-80, -210)], "#b8964a", 5)
        c.drawRect(skia.Rect.MakeLTRB(-25, -80, 25, 0), fill("#6a4a2a")); c.drawRect(skia.Rect.MakeLTRB(-25, -80, 25, 0), stroke(OUT, 4))
        c.drawRect(skia.Rect.MakeLTRB(55, -105, 95, -62), fill("#8ab0c8")); c.drawRect(skia.Rect.MakeLTRB(55, -105, 95, -62), stroke(OUT, 4))
        if wet > 0:
            w = wet * smooth(t / 1.2)
            c.drawRect(skia.Rect.MakeLTRB(-130, -w, 130, 20), fill("#4a8ac0", 215)); c.drawLine(-130, -w, 130, -w + 3 * math.sin(gt * 3), stroke(OUT, 4))
        c.restore()
    return draw


def pickaxe(x, y, s=1.0, swing=0.0, flip=1):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s * flip, s); c.rotate(-40 + 70 * math.sin(gt * 5) * swing)
        c.drawLine(0, 0, 0, -110, stroke(OUT, 10)); c.drawLine(0, 0, 0, -110, stroke("#8a6a3a", 6))
        poly(c, [(-44, -112), (44, -112), (30, -98), (-30, -98)], "#9a9aa4", 4)
        c.restore()
    return draw


def shovel_dirt(x, y, s=1.0, n=6, seed=2):
    """clods of earth flying up from the dig"""
    def draw(c, t, gt, f):
        r = random.Random(seed)
        for k in range(n):
            u = (gt * 1.6 + k / n) % 1.0
            c.drawCircle(x + (r.uniform(-60, 60)) * u * s, y - 120 * s * math.sin(u * math.pi) * (0.6 + 0.4 * r.random()), 9 * s * (1 - u * 0.4), fill("#6a5238"))
    return draw


def herring_bread(x, y, s=1.0):
    """big herring fish + white loaf"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        poly(c, [(-90, 0), (-40, -26), (30, -20), (60, -34), (60, 34), (30, 20), (-40, 26)], "#9ab4c8", 5)
        c.drawCircle(-62, -4, 5, fill("#17171c"))
        c.drawLine(-30, -14, 10, 10, stroke("#ffffff", 4, 160))
        c.drawOval(skia.Rect.MakeLTRB(100, -42, 230, 30), fill("#f6ecd0")); c.drawOval(skia.Rect.MakeLTRB(100, -42, 230, 30), stroke(OUT, 5))
        for j in range(3):
            c.drawLine(136 + j * 30, -26, 150 + j * 30, -6, stroke("#d8c08a", 5))
        c.restore()
    return draw


def bowl(x, y, s=1.0, empty=True):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        c.drawArc(skia.Rect.MakeLTRB(-34, -30, 34, 30), 0, 180, True, fill("#b08a5a")); c.drawArc(skia.Rect.MakeLTRB(-34, -30, 34, 30), 0, 180, True, stroke(OUT, 4))
        c.drawOval(skia.Rect.MakeLTRB(-34, -38, 34, -22), fill("#6a4a2c" if empty else "#d8b060")); c.drawOval(skia.Rect.MakeLTRB(-34, -38, 34, -22), stroke(OUT, 4))
        c.restore()
    return draw


def university(x, y, s=1.0, t0=0.3, dur=0.8):
    """stone building with columns, pediment and an open book on top; rises from the ground"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s, s * k)
        c.drawRect(skia.Rect.MakeLTRB(-210, -60, 210, 0), fill("#cfc8b8")); c.drawRect(skia.Rect.MakeLTRB(-210, -60, 210, 0), stroke(OUT, 5))
        c.drawRect(skia.Rect.MakeLTRB(-190, -250, 190, -60), fill("#e6dec8")); c.drawRect(skia.Rect.MakeLTRB(-190, -250, 190, -60), stroke(OUT, 5))
        for i in range(6):
            cx = -150 + i * 60
            c.drawRect(skia.Rect.MakeLTRB(cx - 14, -240, cx + 14, -64), fill("#f6f0e0")); c.drawRect(skia.Rect.MakeLTRB(cx - 14, -240, cx + 14, -64), stroke(OUT, 4))
        poly(c, [(-230, -250), (230, -250), (0, -350)], "#b8a888", 5)
        c.drawRect(skia.Rect.MakeLTRB(-26, -150, 26, -60), fill("#4a3220")); c.drawRect(skia.Rect.MakeLTRB(-26, -150, 26, -60), stroke(OUT, 4))
        # book
        poly(c, [(-70, -400), (0, -380), (0, -330), (-70, -352)], "#f6f0e0", 4)
        poly(c, [(70, -400), (0, -380), (0, -330), (70, -352)], "#efe6cc", 4)
        c.drawLine(0, -380, 0, -330, stroke(OUT, 4))
        for j in range(3):
            c.drawLine(-60, -388 + j * 12, -10, -372 + j * 12, stroke("#8a7a5a", 3)); c.drawLine(60, -388 + j * 12, 10, -372 + j * 12, stroke("#8a7a5a", 3))
        c.restore()
        if k > 0.9:
            glow(c, x, y - 380 * s, 220, "#ffe9a8", int(90 * (k - 0.9) * 10))
    return draw


def spanish_camp(side=1, y=1000, n=4):
    """a row of red-striped tents + pennants (Spanish ring around the city)"""
    def draw(c, t, gt, f):
        for k in range(n):
            x = 70 + k * 190
            S10.tent(x, y + (k % 2) * 28, 0.62, "#e8dcc0", "#b42a2a")(c, t, gt, f)
            c.drawLine(x + 40, y - 120 + (k % 2) * 28, x + 40, y - 190 + (k % 2) * 28, stroke(OUT, 6))
            poly(c, [(x + 40, y - 190 + (k % 2) * 28), (x + 92 + 8 * math.sin(gt * 3 + k), y - 178 + (k % 2) * 28), (x + 40, y - 162 + (k % 2) * 28)], "#c4a038", 3)
    return draw


def plan_map(x, y, s=1.0, t0=0.0):
    """map on the table: city square, dike line, water arrows spreading over the fields"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -230, -150, 230, 150, "#e8d8b0", 8, 5)
        poly(c, [(-170, -70), (-110, -70), (-110, -10), (-170, -10)], "#b8734a", 4)
        c.drawLine(-60, -110, -60, 110, stroke("#8a6a3a", 8))
        for k in range(4):
            u = smooth((t - t0 - k * 0.25) / 0.5)
            if u > 0:
                x0 = -50 + k * 4; yy = -80 + k * 55
                c.drawLine(x0, yy, x0 + 150 * u, yy, stroke("#2a6ab8", 12)); poly(c, [(x0 + 150 * u + 24, yy), (x0 + 150 * u - 4, yy - 20), (x0 + 150 * u - 4, yy + 20)], "#2a6ab8", 0)
        c.restore()
    return draw


def dash_arrow(x0, y0, x1, y1, color="#2a6ab8", w=22, t0=0.0, dur=0.8):
    return S11.arrow(x0, y0, x1, y1, color, w, t0, dur)


def warm(a=30):
    return S11.warm_wash("#ffe0b0", a)


def cool(a=30):
    return S11.warm_wash("#6a8aa8", a)
