"""Rich glossy scene library (airfield, sewing workshop, festival, sky, lake) + glossy parachute. World 720x1280, all f(c, t)."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth
from scenes import lin, rad, glow
from scenes3 import rr, poly, W, H
from scenes2 import draw_text
import scenes4 as S4

KP = skia.BlendMode.kPlus
GY = 1000  # horizon / ground line


def gr(c, x0, y0, x1, y1, c1, c2, mid=None, ow=0, r=0):
    st = [(c1, 255, 0), (c2, 255, 1)] if mid is None else [(c1, 255, 0), (mid, 255, 0.5), (c2, 255, 1)]
    p = fill(None, shader=lin(0, y0, 0, y1, st))
    R = skia.Rect.MakeLTRB(x0, y0, x1, y1)
    if r:
        c.drawRRect(skia.RRect.MakeRectXY(R, r, r), p)
        if ow: c.drawRRect(skia.RRect.MakeRectXY(R, r, r), stroke(OUTLINE, ow))
    else:
        c.drawRect(R, p)
        if ow: c.drawRect(R, stroke(OUTLINE, ow))


def path_grad(c, p, y0, y1, c1, c2, ow=0, hl=None):
    c.drawPath(p, fill(None, shader=lin(0, y0, 0, y1, [(c1, 255, 0), (c2, 255, 1)])))
    if ow: c.drawPath(p, stroke(OUTLINE, ow))


def cloud2(c, x, y, s=1.0, a=255, shade="#c8e2fa"):
    for dy, col_ in ((9 * s, shade), (0, "#ffffff")):
        for dx, ddy, r in ((-60, 8, 38), (-20, -12, 48), (30, -4, 44), (72, 10, 34), (0, 18, 44)):
            c.drawCircle(x + dx * s, y + ddy * s + dy, r * s, fill(col_, a))
        c.drawRect(skia.Rect.MakeLTRB(x - 96 * s, y + 18 * s + dy, x + 106 * s, y + 52 * s + dy), fill(col_, a))
    c.drawCircle(x - 30 * s, y - 26 * s, 20 * s, fill("#ffffff", int(a * 0.8)))


def bird(c, x, y, s, ph):
    f = math.sin(ph) * 0.5
    p = skia.Path(); p.moveTo(x - 22 * s, y - 6 * s - f * 14 * s); p.quadTo(x - 10 * s, y - 14 * s - f * 12 * s, x, y); p.quadTo(x + 10 * s, y - 14 * s - f * 12 * s, x + 22 * s, y - 6 * s - f * 14 * s)
    c.drawPath(p, stroke("#2a2a3a", 4 * s + 1))


def sky_rich(c, t, mode="day", y1=GY, rays=True, nclouds=5, birds=True):
    top, mid, bot = S4.SKY[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [(top, 255, 0), (mid, 255, 0.5), (bot, 255, 1)])))
    sx, sy = 560, 190
    glow(c, sx, sy, 300, "#fff2b0", 160)
    if rays and mode in ("day", "gold"):
        for k in range(12):
            a0 = k * math.pi / 6 + t * 0.04
            pth = skia.Path(); pth.moveTo(sx, sy); pth.lineTo(sx + 1500 * math.cos(a0), sy + 1500 * math.sin(a0)); pth.lineTo(sx + 1500 * math.cos(a0 + 0.12), sy + 1500 * math.sin(a0 + 0.12)); pth.close()
            c.drawPath(pth, fill("#ffffff", 26))
    c.drawCircle(sx, sy, 62, fill("#fff7c8")); c.drawCircle(sx, sy, 62, stroke("#ffdf6a", 7)); c.drawCircle(sx - 18, sy - 18, 16, fill("#ffffff", 150))
    r = random.Random(5)
    for i in range(nclouds):
        x0 = r.uniform(0, 1000); y = r.uniform(120, 560); s = r.uniform(0.6, 1.35); sp = 5 + s * 9
        cloud2(c, (x0 + t * sp) % 1100 - 200, y, s, 245)
    if birds:
        for i in range(4):
            bx = ((t * (46 + i * 7) + i * 230) % 1000) - 150; by = 330 + i * 52 + 14 * math.sin(t * 1.2 + i)
            bird(c, bx, by, 0.9 - i * 0.1, t * 9 + i * 2)


def far_land(c, t, y=GY, haze="#cfe6fb"):
    # mountains with gradient + snow, haze, hills with trees
    r = random.Random(11)
    xs = [-120, 80, 270, 470, 680, 860]
    for i in range(len(xs) - 1):
        xm = (xs[i] + xs[i + 1]) / 2 + r.uniform(-40, 40); h = r.uniform(250, 380)
        p = skia.Path(); p.moveTo(xs[i] - 120, y); p.lineTo(xm, y - h); p.lineTo(xs[i + 1] + 120, y); p.close()
        path_grad(c, p, y - h, y, "#5f7fc0", "#9ab8e8", 0)
        poly(c, [(xm - h * 0.26, y - h * 0.74), (xm, y - h), (xm + h * 0.26, y - h * 0.74), (xm + h * 0.1, y - h * 0.82), (xm, y - h * 0.7), (xm - h * 0.12, y - h * 0.8)], "#f6fbff", 0)
        poly(c, [(xm, y - h), (xm + h * 0.26, y - h * 0.74), (xm + h * 0.1, y - h * 0.82), (xm + 6, y - h * 0.7)], "#dbe9fb", 0)
    c.drawRect(skia.Rect.MakeLTRB(-300, y - 120, W + 300, y), fill(None, shader=lin(0, y - 120, 0, y, [(haze, 0, 0), (haze, 150, 1)])))
    for k, (yy, c1, c2, amp, seed) in enumerate(((y - 30, "#6ad07a", "#3aa65a", 48, 2), (y + 4, "#4cc468", "#2e9a4a", 36, 6))):
        p = S4.hills(c, yy, c1, seed, amp)
    for tx, ty, ts in ((40, y - 14, 0.5), (140, y - 4, 0.42), (610, y - 12, 0.5), (690, y - 2, 0.4), (250, y - 6, 0.34), (500, y - 4, 0.36)):
        S4.tree(c, tx, ty, ts, "#2e9a4a")


def rich_tree(c, x, base, s=1.0, t=0.0, c1="#46c25a", c2="#2a8a44", trunk="#8a5a32"):
    sw = math.sin(t * 1.4 + x * 0.01) * 4 * s
    c.drawRect(skia.Rect.MakeLTRB(x - 11 * s, base - 120 * s, x + 11 * s, base), fill(trunk)); c.drawRect(skia.Rect.MakeLTRB(x - 11 * s, base - 120 * s, x + 11 * s, base), stroke(OUTLINE, 5))
    c.drawRect(skia.Rect.MakeLTRB(x + 2 * s, base - 120 * s, x + 11 * s, base), fill("#000000", 40))
    for dx, dy, r in ((-44, -150, 54), (46, -150, 54), (0, -205, 66), (-30, -110, 46), (34, -108, 46)):
        cx_, cy_ = x + dx * s + sw * (-dy / 200), base + dy * s
        c.drawCircle(cx_, cy_, r * s, fill(None, shader=rad(cx_ - r * s * 0.3, cy_ - r * s * 0.3, r * s * 1.4, [(c1, 255, 0), (c2, 255, 1)])))
        c.drawCircle(cx_, cy_, r * s, stroke(OUTLINE, 5))
    for dx, dy in ((-30, -190), (20, -225), (-60, -150), (50, -170)):
        c.drawCircle(x + dx * s + sw, base + dy * s, 11 * s, fill("#ffffff", 80))


def windsock(c, x, base, t, s=1.0):
    c.drawLine(x, base, x, base - 230 * s, stroke(OUTLINE, 9)); c.drawLine(x, base, x, base - 230 * s, stroke("#e8eef7", 5))
    ang = -0.15 + 0.2 * math.sin(t * 2.2); px, py = x, base - 230 * s
    for i in range(5):
        w0 = (46 - i * 8) * s; w1 = (46 - (i + 1) * 8) * s; seg = 34 * s; a = ang + 0.1 * i * math.sin(t * 3 + i) + i * 0.05
        x1 = px + seg * math.cos(a); y1 = py + seg * math.sin(a) + 6 * s * i * 0.3
        poly(c, [(px, py - w0 / 2), (x1, y1 - w1 / 2), (x1, y1 + w1 / 2), (px, py + w0 / 2)], "#ff7a1c" if i % 2 == 0 else "#ffffff", 4)
        px, py = x1, y1
    c.drawCircle(x, base - 230 * s, 9 * s, fill("#ffd23a")); c.drawCircle(x, base - 230 * s, 9 * s, stroke(OUTLINE, 4))


def bunting(c, x0, y0, x1, y1, t, n=9, sag=40, cols=("#ff4a3a", "#ffd23a", "#3a9aff", "#4ac860", "#ff8ab8")):
    pts = []
    for i in range(n + 1):
        u = i / n; pts.append((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * math.sin(math.pi * u)))
    for i in range(n + 1):
        pass
    for i in range(n):
        (ax, ay), (bx, by) = pts[i], pts[i + 1]; mx = (ax + bx) / 2; my = (ay + by) / 2 + 40 + 5 * math.sin(t * 3 + i)
        poly(c, [(ax, ay), (bx, by), (mx + 4 * math.sin(t * 3 + i), my)], cols[i % len(cols)], 3)
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]: p.lineTo(*q)
    c.drawPath(p, stroke(OUTLINE, 4))


def hangar(c, x, base, t, w=380, sign="SKY WORKS"):
    h = 200
    gr(c, x, base - h, x + w, base, "#f4f8ff", "#b4c4dc", None, 6)
    for i in range(1, 16): c.drawLine(x + i * w / 16, base - h, x + i * w / 16, base, stroke("#8aa0c0", 2, 120))
    p = skia.Path(); p.moveTo(x - 14, base - h + 6); p.cubicTo(x, base - h - 110, x + w, base - h - 110, x + w + 14, base - h + 6); p.close()
    path_grad(c, p, base - h - 90, base - h, "#ff6a4a", "#d8352a", 7)
    for i in range(1, 8):
        u = i / 8; c.drawLine(x - 14 + (w + 28) * u, base - h + 4, x - 14 + (w + 28) * u, base - h - 75 + 60 * abs(u - 0.5) * 2 + 4, stroke("#a8261c", 3, 150))
    c.drawPath(p, stroke(OUTLINE, 7)); c.drawLine(x + 40, base - h - 70, x + 120, base - h - 90, stroke("#ffffff", 8, 120))
    dw = w * 0.62; dx = x + (w - dw) / 2
    gr(c, dx, base - 150, dx + dw, base, "#3a2a4a", "#ffcf7a", None, 6)
    glow(c, dx + dw / 2, base - 40, 140, "#ffcf6a", 140)
    for i in range(3): S4.parachute  # noqa
    for k, cc in enumerate(("#ff4a3a", "#4aa8ff", "#ffd23a")):
        canopy(c, dx + 50 + k * dw / 3.1, base - 112, 0.16, 0.0, 0.1 * math.sin(t * 1.5 + k), cc, "#ffffff", panels=6, risers=False)
    c.drawRect(skia.Rect.MakeLTRB(dx - 8, base - 156, dx + dw + 8, base - 142), fill("#c8d2e4")); c.drawRect(skia.Rect.MakeLTRB(dx - 8, base - 156, dx + dw + 8, base - 142), stroke(OUTLINE, 5))
    rr(c, x + w / 2 - 96, base - h + 12, x + w / 2 + 96, base - h + 54, "#1f4fd0", 10, 5)
    draw_text(c, sign, x + w / 2, base - h + 44, S4.FONTS_T["tag"], "#ffffff", 5, 0.62, False)
    for k in range(3):
        rr(c, x + 24 + k * 36, base - 120, x + 44 + k * 36, base - 90, "#8fd0ff", 4, 4)


def tower_atc(c, x, base, t):
    gr(c, x - 22, base - 300, x + 22, base, "#ffffff", "#b4c4dc", None, 6)
    for k in range(4): c.drawRect(skia.Rect.MakeLTRB(x - 22, base - 280 + k * 70, x + 22, base - 262 + k * 70), fill("#ff6a4a")) if k % 2 == 0 else None
    p = skia.Path(); p.moveTo(x - 76, base - 360); p.lineTo(x + 76, base - 360); p.lineTo(x + 56, base - 300); p.lineTo(x - 56, base - 300); p.close()
    path_grad(c, p, base - 360, base - 300, "#a8e0ff", "#4aa8e8", 6)
    c.drawLine(x - 50, base - 350, x - 28, base - 312, stroke("#ffffff", 6, 190))
    poly(c, [(x - 90, base - 360), (x + 90, base - 360), (x + 70, base - 385), (x - 70, base - 385)], "#d8352a", 6)
    c.drawLine(x, base - 385, x, base - 420, stroke(OUTLINE, 5))
    ww = 38 * abs(math.cos(t * 2.4)) + 6; c.drawOval(skia.Rect.MakeLTRB(x - ww, base - 436, x + ww, base - 420), fill("#cfd8e8")); c.drawOval(skia.Rect.MakeLTRB(x - ww, base - 436, x + ww, base - 420), stroke(OUTLINE, 4))
    if int(t * 2) % 2 == 0:
        glow(c, x, base - 442, 44, "#ff3a2a", 220)
    c.drawCircle(x, base - 442, 7, fill("#ff4a3a"))


def plane(c, x, base, t, s=1.0, color="#ffd23a", flip=1):
    c.save(); c.translate(x, base); c.scale(s * flip, s)
    c.drawOval(skia.Rect.MakeLTRB(-130, -8, 130, 16), fill("#000000", 60, blur=10))
    for wx in (-52, 62):
        c.drawLine(wx, -46, wx, -8, stroke(OUTLINE, 9)); c.drawCircle(wx, -4, 18, fill("#2a2a34")); c.drawCircle(wx, -4, 18, stroke(OUTLINE, 5)); c.drawCircle(wx, -4, 7, fill("#cfd8e8"))
    p = skia.Path(); p.moveTo(-120, -92); p.cubicTo(-110, -130, 40, -150, 100, -112); p.cubicTo(150, -90, 150, -60, 100, -48); p.cubicTo(30, -30, -100, -40, -120, -92); p.close()
    path_grad(c, p, -150, -30, mix(color, "#ffffff", 0.35), color, 7)
    poly(c, [(-120, -92), (-170, -150), (-150, -156), (-96, -102)], mix(color, "#000000", 0.1), 6)
    poly(c, [(-130, -80), (-176, -118), (-170, -96), (-124, -64)], mix(color, "#ffffff", 0.2), 5)
    cp = skia.Path(); cp.moveTo(0, -134); cp.cubicTo(20, -158, 62, -152, 74, -118); cp.lineTo(0, -110); cp.close()
    path_grad(c, cp, -158, -110, "#d8f4ff", "#7ac8f0", 5); c.drawLine(12, -144, 30, -150, stroke("#ffffff", 5, 200))
    c.drawRect(skia.Rect.MakeLTRB(-30, -96, 50, -84), fill("#d8352a"))
    poly(c, [(-16, -92), (-50, -58), (30, -66), (46, -92)], mix(color, "#000000", 0.18), 6)
    c.drawCircle(128, -76, 12, fill("#cfd8e8")); c.drawCircle(128, -76, 12, stroke(OUTLINE, 5))
    bl = 56 * abs(math.cos(t * 18)) + 8; c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(134, -76 - bl, 142, -76 + bl), 4, 4), fill("#3a3a4a"))
    c.restore()


def field_ground(c, t, y=GY, c1="#62d472", c2="#2f9a48", stripes=True, taxi=True):
    gr(c, -300, y, W + 300, 2200, c1, c2)
    if stripes:
        for i in range(-8, 14):
            p = skia.Path(); xa = 360 + i * 70; p.moveTo(xa, y); p.lineTo(xa + 70, y); p.lineTo(360 + (i + 1) * 260 - 130, 2200); p.lineTo(360 + i * 260 - 130, 2200); p.close()
            if i % 2 == 0: c.drawPath(p, fill("#ffffff", 22))
    if taxi:
        c.drawRect(skia.Rect.MakeLTRB(-300, y + 18, W + 300, y + 96), fill("#6a7488")); c.drawRect(skia.Rect.MakeLTRB(-300, y + 18, W + 300, y + 96), stroke(OUTLINE, 5))
        c.drawRect(skia.Rect.MakeLTRB(-300, y + 18, W + 300, y + 30), fill("#ffffff", 70))
        for i in range(-3, 12): c.drawRect(skia.Rect.MakeLTRB(i * 120 + 10, y + 54, i * 120 + 80, y + 62), fill("#ffe45e"))
    r = random.Random(3)
    for i in range(46):
        fx_, fy_ = r.uniform(-250, 970), r.uniform(y + 130, 1700); s = 0.8 + (fy_ - y) / 900
        c.drawLine(fx_, fy_, fx_ + 5 * s, fy_ - 14 * s, stroke("#2a8a40", 3 * s))
        if i % 3 == 0:
            cc = ("#ff6a8a", "#ffd23a", "#ffffff", "#8a6aff")[i % 4]; c.drawCircle(fx_ + 5 * s, fy_ - 16 * s, 5 * s, fill(cc)); c.drawCircle(fx_ + 5 * s, fy_ - 16 * s, 2 * s, fill("#ffe45e"))


def fence(c, y, x0=-300, x1=1020, step=64):
    for r_ in (y - 44, y - 18): c.drawRect(skia.Rect.MakeLTRB(x0, r_, x1, r_ + 9), fill("#ffffff")); c.drawRect(skia.Rect.MakeLTRB(x0, r_, x1, r_ + 9), stroke(OUTLINE, 3))
    for x in range(int(x0), int(x1), step):
        rr(c, x, y - 64, x + 14, y + 6, "#ffffff", 4, 4)


def airfield(c, t, mode="day", hang=True, tower=True, planes=True):
    sky_rich(c, t, mode)
    far_land(c, t)
    field_ground(c, t)
    if tower: tower_atc(c, 100, GY + 8, t)
    if hang: hangar(c, 400, GY + 8, t)
    bunting(c, 100, GY - 250, 410, GY - 170, t)
    windsock(c, 330, GY + 14, t, 0.9)
    if planes: plane(c, 235, GY + 62, t, 0.6, "#ffd23a")
    fence(c, GY + 130)
    rich_tree(c, -10, GY + 150, 0.8, t); rich_tree(c, 745, GY + 160, 0.9, t)


# ------------------------------------------------------------------------- workshop interior
THEME = dict(
    warm=("#f0bc7e", "#d49858", "#8a5a30", "#ffd23a", "SKY WORKS"),
    blue=("#5a8ad8", "#3a64b0", "#223d78", "#4aa8ff", "BLUE SHOP"),
    red=("#e8685a", "#c04438", "#7a241c", "#ff8a6a", "RED SHOP"),
)


def spool(c, x, y, cc, s=1.0):
    rr(c, x - 12 * s, y - 20 * s, x + 12 * s, y + 20 * s, cc, 4 * s, 3)
    c.drawRect(skia.Rect.MakeLTRB(x - 16 * s, y - 24 * s, x + 16 * s, y - 18 * s), fill("#e8c88a")); c.drawRect(skia.Rect.MakeLTRB(x - 16 * s, y + 18 * s, x + 16 * s, y + 24 * s), fill("#e8c88a"))
    c.drawLine(x - 6 * s, y - 14 * s, x - 6 * s, y + 14 * s, stroke("#ffffff", 3, 120))


def fabric_roll(c, x, y, cc, w=110, r=22):
    rr(c, x, y - r, x + w, y + r, cc, r, 4)
    c.drawOval(skia.Rect.MakeLTRB(x + w - 14, y - r, x + w + 14, y + r), fill(mix(cc, "#000000", 0.2))); c.drawOval(skia.Rect.MakeLTRB(x + w - 14, y - r, x + w + 14, y + r), stroke(OUTLINE, 4))
    c.drawLine(x + 10, y - r * 0.55, x + w - 16, y - r * 0.55, stroke("#ffffff", 4, 120))


def scissors(c, x, y, s=1.0, ang=0.0):
    c.save(); c.translate(x, y); c.rotate(math.degrees(ang)); c.scale(s, s)
    for sg in (-1, 1):
        poly(c, [(-4, 0), (4, 0), (10 * sg, -62), (0, -78)], "#d8dee8", 3); c.drawCircle(sg * 14, 22, 12, stroke("#d8352a", 6))
    c.drawCircle(0, 0, 4, fill("#3a3a4a")); c.restore()


def sewshop(c, t, theme="warm", sign=True, window=True, lamps=True):
    w1, w2, w3, acc, name = THEME[theme]
    gr(c, -300, -100, W + 300, 960, mix(w1, "#ffffff", 0.2), w2)
    for yy in range(0, 900, 90):
        for xx in range(-300 + (45 if (yy // 90) % 2 else 0), 1020, 90):
            c.drawCircle(xx, yy + 40, 4, fill("#ffffff", 40))
    gr(c, -300, 800, W + 300, 960, w3, mix(w3, "#000000", 0.25))
    for xx in range(-300, 1020, 120): c.drawLine(xx, 800, xx, 960, stroke(OUTLINE, 3, 150))
    c.drawRect(skia.Rect.MakeLTRB(-300, 792, W + 300, 806), fill(mix(w3, "#ffffff", 0.3))); c.drawLine(-300, 792, W + 300, 792, stroke(OUTLINE, 5))
    gr(c, -300, -120, W + 300, 90, "#6a4426", "#4a2c16"); c.drawLine(-300, 90, W + 300, 90, stroke(OUTLINE, 6))
    for xx in (60, 300, 560): c.drawRect(skia.Rect.MakeLTRB(xx - 18, 90, xx + 18, 150), fill("#5a3820")); c.drawRect(skia.Rect.MakeLTRB(xx - 18, 90, xx + 18, 150), stroke(OUTLINE, 5))
    # floor
    gr(c, -300, 960, W + 300, 2200, "#b0763e", "#7a4a24"); c.drawLine(-300, 960, W + 300, 960, stroke(OUTLINE, 6))
    for k in range(-6, 14): c.drawLine(360 + (k - 4) * 70, 960, 360 + (k - 4) * 190, 2200, stroke("#5a3418", 3, 150))
    for yy in (1010, 1090, 1190, 1320, 1480): c.drawLine(-300, yy, W + 300, yy, stroke("#5a3418", 3, 120))
    rug = skia.Path(); rug.moveTo(60, 1180); rug.lineTo(660, 1180); rug.lineTo(760, 1420); rug.lineTo(-40, 1420); rug.close()
    path_grad(c, rug, 1180, 1420, acc, mix(acc, "#000000", 0.35), 6)
    for k in range(6): c.drawLine(60 + k * 100 + (k - 3) * 10, 1196, 40 + k * 120, 1406, stroke("#ffffff", 5, 90))
    # window
    if window:
        rr(c, 40, 230, 340, 660, "#ffffff", 22, 8)
        c.save(); c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(58, 248, 322, 642), 14, 14), True)
        gr(c, 58, 248, 322, 642, "#3aa0f0", "#cdefff")
        cloud2(c, (t * 12) % 420 - 60, 330, 0.55, 255); cloud2(c, (t * 8 + 200) % 420 - 60, 450, 0.4, 255)
        c.drawRect(skia.Rect.MakeLTRB(58, 540, 322, 642), fill("#58c468")); poly(c, [(58, 560), (150, 500), (230, 560)], "#7a9ae0", 0)
        c.restore()
        c.drawLine(190, 248, 190, 642, stroke("#ffffff", 14)); c.drawLine(190, 248, 190, 642, stroke(OUTLINE, 3)); c.drawLine(58, 445, 322, 445, stroke("#ffffff", 14)); c.drawLine(58, 445, 322, 445, stroke(OUTLINE, 3))
        c.drawLine(70, 270, 120, 300, stroke("#ffffff", 8, 150))
        for sg, x0 in ((-1, 40), (1, 340)):
            p = skia.Path(); p.moveTo(x0, 220); p.lineTo(x0 + sg * 54, 220); p.quadTo(x0 + sg * 74, 440, x0 + sg * 40, 680); p.lineTo(x0 - sg * 6, 680); p.close()
            path_grad(c, p, 220, 680, acc, mix(acc, "#000000", 0.3), 5)
            for k in range(3): c.drawLine(x0 + sg * (12 + k * 14), 230, x0 + sg * (22 + k * 12), 670, stroke("#000000", 3, 50))
        rr(c, 24, 660, 356, 690, "#ffffff", 8, 6)
        rr(c, 66, 622, 120, 662, "#d8704a", 6, 5); c.drawCircle(93, 606, 22, fill("#4ac860")); c.drawCircle(93, 606, 22, stroke(OUTLINE, 5)); c.drawCircle(80, 596, 8, fill("#ff6a8a"))
    # pegboard
    gr(c, 400, 260, 690, 560, "#c89a5e", "#a67a40", None, 7, 10)
    for xx in range(420, 680, 30):
        for yy in range(280, 550, 30): c.drawCircle(xx, yy, 2.5, fill("#6a4a2a"))
    scissors(c, 450, 350, 0.9, 0.2); scissors(c, 520, 335, 0.7, -0.15)
    c.drawCircle(600, 340, 30, fill("#ffd23a")); c.drawCircle(600, 340, 30, stroke(OUTLINE, 5)); c.drawCircle(600, 340, 12, fill("#c89a5e")); c.drawLine(600, 340, 636, 372, stroke("#ffd23a", 8))
    rr(c, 430, 420, 660, 446, "#ffe08a", 4, 5)
    for k in range(12): c.drawLine(440 + k * 19, 420, 440 + k * 19, 432 if k % 2 else 438, stroke(OUTLINE, 3))
    for k, cc in enumerate(("#ff4a3a", "#4aa8ff", "#ffd23a", "#4ac860", "#ff8ab8")): spool(c, 430 + k * 46, 500, cc, 0.9)
    # fabric shelf
    gr(c, 400, 600, 690, 616, "#8a5a2a", "#5a3a18", None, 5)
    for k, cc in enumerate(("#ff4a3a", "#ffd23a", "#3a9aff")): fabric_roll(c, 408 + k * 90, 578, cc, 74, 20)
    # hanging canopies + lamps
    for x0, cc, ph in ((250, "#ff4a3a", 0.0), (470, "#3a9aff", 1.3), (640, "#ffd23a", 2.4)):
        sw = 0.05 * math.sin(t * 1.3 + ph)
        c.save(); c.translate(x0, 150); c.rotate(math.degrees(sw)); c.drawLine(0, 0, 0, 70, stroke(OUTLINE, 4)); canopy(c, 0, 150, 0.32, 0.0, 0.0, cc, "#ffffff", panels=6, risers=False); c.restore()
    if lamps:
        for x0 in (120, 430, 700):
            sw = 0.08 * math.sin(t * 1.1 + x0); c.save(); c.translate(x0, 90); c.rotate(math.degrees(sw))
            c.drawLine(0, 0, 0, 90, stroke(OUTLINE, 5)); poly(c, [(-44, 150), (44, 150), (18, 96), (-18, 96)], "#ffd23a", 6); c.drawOval(skia.Rect.MakeLTRB(-18, 152, 18, 168), fill("#fff6c0"))
            c.drawLine(-26, 130, -12, 108, stroke("#ffffff", 5, 160))
            glow(c, 0, 170, 120, "#fff0a0", 150); c.restore()
    if sign:
        c.save(); c.translate(360, 188); c.rotate(math.degrees(0.012 * math.sin(t * 1.5)))
        rr(c, -190, -34, 190, 30, mix(w3, "#000000", 0.2), 14, 6); rr(c, -178, -24, 178, 20, acc, 10, 0)
        draw_text(c, name, 0, 14, S4.FONTS_T["tag"], "#ffffff", 5, 0.95 if len(name) < 10 else 0.8, False); c.restore()
    r = random.Random(8)
    for i in range(26):
        mx = (r.uniform(0, 720) + 7 * math.sin(t * 0.9 + i)); my = (r.uniform(100, 900) + t * (6 + i % 5) * 3) % 900 + 100
        c.drawCircle(mx, my, 2.5, fill("#fff6c0", 150))


def sewing_machine(c, x, y, t, s=1.0, fabric="#ff4a3a"):
    c.save(); c.translate(x, y); c.scale(s, s)
    rr(c, -190, -14, 190, 24, "#a8723a", 8, 6)
    for sg in (-1, 1):
        c.drawRect(skia.Rect.MakeLTRB(sg * 150 - 9, 24, sg * 150 + 9, 210), fill("#3a3a4a")); c.drawRect(skia.Rect.MakeLTRB(sg * 150 - 9, 24, sg * 150 + 9, 210), stroke(OUTLINE, 5))
        c.drawRect(skia.Rect.MakeLTRB(sg * 150 - 40, 206, sg * 150 + 40, 222), fill("#3a3a4a")); c.drawRect(skia.Rect.MakeLTRB(sg * 150 - 40, 206, sg * 150 + 40, 222), stroke(OUTLINE, 5))
    rr(c, -150, -42, 150, -14, "#cfd8e8", 8, 6)
    p = skia.Path(); p.moveTo(-150, -42); p.lineTo(-150, -190); p.quadTo(-150, -230, -108, -230); p.lineTo(70, -230); p.quadTo(130, -230, 130, -180); p.lineTo(130, -110); p.lineTo(92, -110); p.lineTo(92, -150); p.lineTo(-90, -150); p.lineTo(-90, -42); p.close()
    path_grad(c, p, -230, -42, "#f6f8ff", "#9aaccc", 6)
    c.drawLine(-130, -210, -40, -214, stroke("#ffffff", 7, 190))
    ny = 12 * math.sin(t * 22); c.drawLine(112, -110, 112, -62 + ny, stroke("#cfd8e8", 6)); c.drawLine(112, -66 + ny, 112, -44 + ny, stroke("#3a3a4a", 3))
    c.drawCircle(-122, -190, 26, fill("#d8352a")); c.drawCircle(-122, -190, 26, stroke(OUTLINE, 5)); c.drawLine(-122, -190, -122 + 16 * math.cos(t * 12), -190 + 16 * math.sin(t * 12), stroke("#ffffff", 4))
    c.drawCircle(-50, -190, 9, fill("#ffd23a")); c.drawCircle(-10, -190, 9, fill("#4aa8ff")); c.drawCircle(30, -190, 9, fill("#4ac860"))
    pf = skia.Path(); pf.moveTo(40, -16); pf.quadTo(150, -26, 250, 20); pf.lineTo(270, 80); pf.quadTo(150, 54, 30, 24); pf.close(); path_grad(c, pf, -26, 80, fabric, mix(fabric, "#000000", 0.25), 5)
    c.restore()


def mannequin(c, x, y, s=1.0, cc="#3a9aff"):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.drawLine(0, 0, 0, 160, stroke(OUTLINE, 14)); c.drawLine(0, 0, 0, 160, stroke("#8a5a2a", 8)); c.drawLine(-50, 160, 50, 160, stroke(OUTLINE, 14)); c.drawLine(-50, 160, 50, 160, stroke("#8a5a2a", 8))
    p = skia.Path(); p.moveTo(-50, -80); p.quadTo(-62, 0, -34, 30); p.lineTo(34, 30); p.quadTo(62, 0, 50, -80); p.quadTo(0, -96, -50, -80); p.close()
    path_grad(c, p, -90, 30, "#f6e6c8", "#d8c098", 6)
    c.drawCircle(0, -110, 20, fill("#f6e6c8")); c.drawCircle(0, -110, 20, stroke(OUTLINE, 5))
    pc = skia.Path(); pc.moveTo(-50, -70); pc.quadTo(-20, -50, 0, -70); pc.quadTo(30, -90, 60, -50); pc.lineTo(40, 50); pc.quadTo(0, 30, -50, 70); pc.close(); path_grad(c, pc, -90, 70, cc, mix(cc, "#000000", 0.3), 5)
    c.restore()


# ------------------------------------------------------------------------- glossy parachute
def canopy(c, x, y, s=1.0, vent=0.0, swing=0.0, c1="#ff4a3a", c2="#fff4d0", panels=8, risers=True, flip=1, breath=0.0, hang=330, hl=True, pull=0.0):
    c.save(); c.translate(x, y); c.rotate(math.degrees(swing)); c.scale(s * flip * (1 + breath), s * (1 - breath * 0.6))
    r = 230
    if risers:
        for k in range(0, panels + 1, 2):
            xk = -r + k * 2 * r / panels
            c.drawLine(xk * 0.97, 8, 0, hang, stroke(OUTLINE, 5)); c.drawLine(xk * 0.97, 8, 0, hang, stroke("#f4efe0", 2))
        c.drawRoundRect(skia.Rect.MakeLTRB(-22, hang - 8, 22, hang + 14), 6, 6, fill("#3a3a4a")) if False else None
    body = skia.Path(); body.moveTo(-r, 0); body.cubicTo(-r, -r * 1.05, r, -r * 1.05, r, 0)
    for k in range(panels - 1, -1, -1):
        xa = -r + (k + 1) * 2 * r / panels; xb = -r + k * 2 * r / panels
        body.quadTo((xa + xb) / 2, 34, xb, 0)
    body.close()
    c.save(); c.clipPath(body, True)
    for k in range(panels):
        xa = -r + k * 2 * r / panels; xb = -r + (k + 1) * 2 * r / panels
        pp = skia.Path(); pp.moveTo(xa, 40); pp.lineTo(xa, 0); pp.quadTo(xa * 1.04, -r * 0.6, xa * 0.16, -r * 1.0); pp.lineTo(xb * 0.16, -r * 1.0); pp.quadTo(xb * 1.04, -r * 0.6, xb, 0); pp.lineTo(xb, 40); pp.close()
        c.drawPath(pp, fill(c1 if k % 2 == 0 else c2))
        c.drawPath(pp, stroke("#4a4a5e", 3, 160))
        # stitching on every seam
    c.drawRect(skia.Rect.MakeLTRB(-r - 10, -r * 1.2, r + 10, 60), fill(None, shader=lin(-r, 0, r, 0, [("#000000", 90, 0), ("#000000", 0, 0.3), ("#ffffff", 40, 0.38), ("#000000", 0, 0.62), ("#000000", 100, 1)])))
    c.drawRect(skia.Rect.MakeLTRB(-r - 10, -40, r + 10, 60), fill(None, shader=lin(0, -40, 0, 40, [("#000000", 0, 0), ("#000000", 80, 1)])))
    if hl:
        c.save(); c.rotate(math.degrees(-0.5)); c.drawOval(skia.Rect.MakeLTRB(-150, -r * 0.92, -40, -r * 0.62), fill("#ffffff", 110)); c.restore()
    c.restore()
    c.drawPath(body, stroke(OUTLINE, 8))
    vy = -r * 0.795
    if vent > 0:
        c.drawOval(skia.Rect.MakeLTRB(-vent * 1.45, vy - vent * 0.55, vent * 1.45, vy + vent * 0.55), fill(None, shader=lin(0, vy - vent, 0, vy + vent, [("#04122e", 255, 0), ("#1f5ab8", 255, 1)])))
        c.drawOval(skia.Rect.MakeLTRB(-vent * 1.45, vy - vent * 0.55, vent * 1.45, vy + vent * 0.55), stroke(OUTLINE, 6))
        c.drawOval(skia.Rect.MakeLTRB(-vent * 1.45, vy - vent * 0.55, vent * 1.45, vy + vent * 0.55), stroke("#ffffff", 4, 220)); c.drawOval(skia.Rect.MakeLTRB(-vent * 1.2, vy - vent * 0.3, vent * 1.2, vy + vent * 0.1), fill("#ffffff", 40))
    else:
        c.drawOval(skia.Rect.MakeLTRB(-18, vy - 8, 18, vy + 8), fill(mix(c1, "#000000", 0.25))); c.drawOval(skia.Rect.MakeLTRB(-18, vy - 8, 18, vy + 8), stroke(OUTLINE, 4))
    c.restore()


# ------------------------------------------------------------------------- festival, sky, lake
def balloon(c, x, y, s, cc):
    c.drawLine(x, y + 48 * s, x + 6 * s, y + 150 * s, stroke("#ffffff", 3, 200))
    c.drawOval(skia.Rect.MakeLTRB(x - 30 * s, y - 40 * s, x + 30 * s, y + 48 * s), fill(None, shader=rad(x - 10 * s, y - 14 * s, 62 * s, [(mix(cc, "#ffffff", 0.5), 255, 0), (cc, 255, 0.55), (mix(cc, "#000000", 0.3), 255, 1)])))
    c.drawOval(skia.Rect.MakeLTRB(x - 30 * s, y - 40 * s, x + 30 * s, y + 48 * s), stroke(OUTLINE, 5)); poly(c, [(x - 6 * s, y + 50 * s), (x + 6 * s, y + 50 * s), (x, y + 60 * s)], cc, 3)


def stands(c, x, base, w, t, colors=("#ff4a3a", "#ffd23a", "#3a9aff", "#4ac860", "#ff8ab8", "#8a6aff")):
    for row in range(4):
        y = base - row * 52; gr(c, x, y - 52, x + w, y, "#e8c28a" if row % 2 else "#d8a868", "#a67a40", None, 5)
        r = random.Random(row + 3)
        for i in range(int(w / 38)):
            hx = x + 20 + i * 38 + r.uniform(-4, 4); bob = 5 * abs(math.sin(t * 4 + i + row)) if (i + row) % 3 == 0 else 0
            cc = colors[(i + row) % len(colors)]
            c.drawOval(skia.Rect.MakeLTRB(hx - 14, y - 40 - bob, hx + 14, y - 10 - bob), fill(cc)); c.drawOval(skia.Rect.MakeLTRB(hx - 14, y - 40 - bob, hx + 14, y - 10 - bob), stroke(OUTLINE, 3))
            c.drawCircle(hx, y - 52 - bob, 12, fill("#ffffff")); c.drawCircle(hx, y - 52 - bob, 12, stroke(OUTLINE, 3))


def festival(c, t, mode="day"):
    sky_rich(c, t, mode)
    far_land(c, t)
    field_ground(c, t, taxi=False)
    stands(c, -30, GY + 30, 420, t); stands(c, 350, GY + 30, 420, t)
    for k, x in enumerate((60, 190, 330, 480, 620)):
        balloon(c, x + 12 * math.sin(t * 0.8 + k), (520 - ((t * 36 + k * 90) % 420)) + 420 - 300, 1.0, ("#ff4a3a", "#ffd23a", "#3a9aff", "#4ac860", "#ff8ab8")[k])
    bunting(c, -20, GY - 120, 740, GY - 120, t, 12, 36)
    rr(c, 130, GY - 330, 590, GY - 220, "#d8261e", 18, 8); rr(c, 142, GY - 318, 578, GY - 232, "#ff6a4a", 12, 0)
    draw_text(c, "SKY FESTIVAL", 360, GY - 252, S4.FONTS_T["tag"], "#ffffff", 7, 1.15, False)
    c.drawLine(150, GY - 220, 150, GY, stroke(OUTLINE, 9)); c.drawLine(570, GY - 220, 570, GY, stroke(OUTLINE, 9))
    for fx_, col_ in ((50, "#ff4a3a"), (670, "#3a9aff")):
        c.drawLine(fx_, GY - 380, fx_, GY, stroke(OUTLINE, 8)); fl = 8 * math.sin(t * 4)
        poly(c, [(fx_, GY - 380), (fx_ + 80, GY - 360 + fl), (fx_ + 70, GY - 330 - fl), (fx_, GY - 310)], col_, 4)
    fence(c, GY + 150)


def confetti(n=60, seed=3, speed=140):
    r = random.Random(seed); it = [(r.uniform(-50, 770), r.uniform(0, 1500), r.choice(("#ff4a3a", "#ffd23a", "#3a9aff", "#4ac860", "#ff8ab8", "#ffffff")), r.uniform(0.5, 1.2), r.uniform(0, 6)) for _ in range(n)]

    def draw(c, t, gt, f):
        for x, y0, cc, sp, ph in it:
            y = (y0 + gt * speed * sp) % 1500 - 100; xx = x + 24 * math.sin(gt * 2 + ph)
            c.save(); c.translate(xx, y); c.rotate(math.degrees(gt * 3 * sp + ph)); c.drawRect(skia.Rect.MakeLTRB(-6, -3, 6, 3), fill(cc)); c.restore()
    return draw


def sky_fall(c, t, mode="day", speed=60, ground=True, gy=1420):
    sky_rich(c, t, mode, y1=2000, rays=True, nclouds=4, birds=False)
    for i in range(6):
        y = (i * 330 - t * speed) % 2000 - 300; cloud2(c, 90 + (i * 237) % 600, y, 0.7 + (i % 3) * 0.3, 235)
    if ground:
        y0 = gy
        gr(c, -300, y0, W + 300, 2400, "#6ad47a", "#2e9a48")
        r = random.Random(7)
        for i in range(12):
            x = -200 + i * 130; ww = 120 + r.uniform(0, 40); col_ = ("#7ae08a", "#52c466", "#9ae86a", "#d8e86a")[i % 4]
            p = skia.Path(); p.moveTo(x, y0 + 10); p.lineTo(x + ww, y0 + 10); p.lineTo(x + ww * 1.5, 2400); p.lineTo(x - ww * 0.4, 2400); p.close(); c.drawPath(p, fill(col_, 140))
        c.drawOval(skia.Rect.MakeLTRB(380, y0 + 160, 760, y0 + 300), fill("#4ab8f0")); c.drawOval(skia.Rect.MakeLTRB(380, y0 + 160, 760, y0 + 300), stroke("#ffffff", 5, 160))


def lake_scene(c, t, mode="day"):
    sky_rich(c, t, mode)
    far_land(c, t)
    gr(c, -300, GY, W + 300, 2200, "#4ac0f2", "#1a78c8")
    for k in range(18):
        yy = GY + 30 + k * 60; ph = t * (1 + k * 0.1)
        for xx in range(-300, 1020, 140): c.drawLine(xx + (ph * 30) % 140, yy, xx + 60 + (ph * 30) % 140, yy, stroke("#ffffff", 4, 130))
    p = skia.Path(); p.moveTo(-300, GY + 4); p.lineTo(220, GY + 4); p.quadTo(180, GY + 120, 60, GY + 220); p.lineTo(-300, GY + 260); p.close(); path_grad(c, p, GY, GY + 260, "#62d472", "#2f9a48", 6)
    rich_tree(c, 40, GY + 20, 0.7, t); stands(c, -20, GY + 60, 220, t)


def splash(c, t, big=True):
    lake_scene(c, t)
    cx, cy = 460, GY + 190
    k = smooth(t / 0.18); fall = max(0.0, 1 - t / 0.5)
    for i in range(22):
        a = -math.pi / 2 + (i - 11) * 0.16; sp = 380 + (i % 5) * 60; tt = t
        x = cx + math.cos(a) * sp * tt * 0.8; y = cy + math.sin(a) * sp * tt + 900 * tt * tt
        if y < cy + 160: c.drawOval(skia.Rect.MakeLTRB(x - 11, y - 16, x + 11, y + 16), fill("#d8f4ff")); c.drawOval(skia.Rect.MakeLTRB(x - 11, y - 16, x + 11, y + 16), stroke("#1a78c8", 4))
    ph = skia.Path(); h = 520 * k * (0.4 + 0.6 * fall); ph.moveTo(cx - 120, cy + 20); ph.cubicTo(cx - 130, cy - h * 0.7, cx - 60, cy - h, cx, cy - h); ph.cubicTo(cx + 60, cy - h, cx + 130, cy - h * 0.7, cx + 120, cy + 20); ph.close()
    path_grad(c, ph, cy - h, cy + 20, "#ffffff", "#8ad8ff", 7)
    for q in range(3):
        rw = 90 + q * 70 + 380 * t * (1 + q * 0.2)
        c.drawOval(skia.Rect.MakeLTRB(cx - rw, cy + 8 - rw * 0.16, cx + rw, cy + 8 + rw * 0.16), stroke("#ffffff", 7, int(max(0, 255 - t * 160 - q * 40))))
    canopy(c, cx - 150, cy - 60 + 26 * t, 0.7, 0.0, 0.5 * t, "#ff4a3a", "#fff4d0", panels=8, risers=False)
    hx = cx + 150 + 120 * t; hy = cy - 300 + 700 * (t - 0.35) ** 2 if t < 0.9 else cy - 40
    c.save(); c.translate(hx, hy); c.rotate(math.degrees(t * 5)); c.drawOval(skia.Rect.MakeLTRB(-70, -8, 70, 22), fill("#f0dca0")); c.drawOval(skia.Rect.MakeLTRB(-70, -8, 70, 22), stroke(OUTLINE, 6)); c.drawRect(skia.Rect.MakeLTRB(-44, -50, 44, -4), fill("#f6e6b0")); c.drawRect(skia.Rect.MakeLTRB(-44, -50, 44, -4), stroke(OUTLINE, 6)); c.drawRect(skia.Rect.MakeLTRB(-44, -26, 44, -10), fill("#d8352a")); c.restore()


def calendar2(c, t, month="JUNE", done_day=12, deadline=30, banner="1 MONTH EARLY"):
    S4.burst(c, t, "#d84a3a", "#ff8a6a", "#ffe0c0", 18, 0.1)
    k = 1 + 0.12 * max(0.0, 1 - t / 0.15) ** 2
    c.save(); c.translate(360, 560); c.rotate(math.degrees(-0.03)); c.scale(k, k)
    c.drawRoundRect(skia.Rect.MakeLTRB(-262, -302, 278, 338), 26, 26, fill("#000000", 90, blur=16))
    rr(c, -270, -310, 270, 330, "#fffdf2", 26, 9)
    gr(c, -270, -310, 270, -200, "#f0382e", "#c4201a", None, 9, 26)
    c.drawRect(skia.Rect.MakeLTRB(-268, -228, 268, -200), fill("#c4201a"))
    for sx in (-150, 150):
        c.drawRoundRect(skia.Rect.MakeLTRB(sx - 14, -350, sx + 14, -270), 10, 10, fill("#cfd8e8")); c.drawRoundRect(skia.Rect.MakeLTRB(sx - 14, -350, sx + 14, -270), 10, 10, stroke(OUTLINE, 6))
    draw_text(c, month, 0, -235, S4.FONTS_T["sm"], "#ffffff", 8, 1.2, False)
    for i, d in enumerate("MTWTFSS"):
        draw_text(c, d, -216 + i * 72, -170, S4.FONTS_T["sm"], "#8a8aa0", 0, 0.5, False)
    cell = lambda n: (-216 + ((n - 1) % 7) * 72, -110 + ((n - 1) // 7) * 82)
    for n in range(1, 32):
        x, y = cell(n)
        if n == deadline:
            c.drawCircle(x, y - 14, 38, fill("#ffd23a")); c.drawCircle(x, y - 14, 38, stroke("#d8261e", 8))
        draw_text(c, str(n), x, y, S4.FONTS_T["sm"], "#2a2a3a", 0, 0.62, False)
        cd = t - 0.05 - n * 0.03
        if n <= done_day and cd > 0:
            z = smooth(cd / 0.1)
            c.drawLine(x - 26 * z, y - 40, x + 26 * z, y + 12, stroke("#d8261e", 9)); c.drawLine(x + 26 * z, y - 40, x - 26 * z, y + 12, stroke("#d8261e", 9)) if z > 0.99 else None
    kk = smooth((t - 0.05 - done_day * 0.03 - 0.05) / 0.12)
    if kk > 0:
        x, y = cell(done_day + 1)
        c.save(); c.translate(x, y - 14); c.scale(kk, kk); c.drawCircle(0, 0, 40, fill("#3ac860")); c.drawCircle(0, 0, 40, stroke(OUTLINE, 6))
        p = skia.Path(); p.moveTo(-18, 2); p.lineTo(-4, 18); p.lineTo(22, -14); c.drawPath(p, stroke("#ffffff", 10)); c.restore()
    c.restore()
    bt = t - 0.5
    if bt > 0:
        z = 1 + 0.6 * max(0, 1 - bt / 0.12) ** 2
        c.save(); c.translate(360, 960); c.rotate(math.degrees(-0.06)); c.scale(z, z)
        rr(c, -270, -52, 270, 52, "#2aa84a", 16, 8); rr(c, -258, -42, 258, 42, "#3ac860", 10, 0)
        draw_text(c, banner, 0, 20, S4.FONTS_T["sm"], "#ffffff", 8, 1.1, False); c.restore()
