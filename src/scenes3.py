"""Scene + prop library for the three fiction Shorts (night city / desert caravan / besieged city).
All world coordinates are 720x1280 like scenes.py; every scene takes (c, t) and draws a full background."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth
from scenes import lin, rad, glow, texture, sky, stars, clouds, moon, vignette, lantern, KP
from scenes2 import campfire, dunes, draw_text, scroll

W, H = 720, 1280
BIG = skia.Rect.MakeLTRB(-400, -600, W + 400, 1800)


def rr(c, x0, y0, x1, y1, color, r=8, ow=5, a=255):
    R = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x0, y0, x1, y1), r, r)
    c.drawRRect(R, fill(color, a))
    if ow:
        c.drawRRect(R, stroke(OUTLINE, ow))


def poly(c, pts, color, ow=5, a=255):
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    p.close(); c.drawPath(p, fill(color, a))
    if ow:
        c.drawPath(p, stroke(OUTLINE, ow))
    return p


def tint(c, color, a, blend=skia.BlendMode.kMultiply):
    c.drawRect(BIG, fill(color, a, blend=blend))


def ground(c, y0, c0, c1, seed=1, freq=(0.02, 0.05), a=0.5):
    c.drawRect(skia.Rect.MakeLTRB(-400, y0, W + 400, 1800), fill(None, shader=lin(0, y0, 0, 1500, [(c0, 255, 0), (c1, 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-400, y0, W + 400, 1800), freq, 3, seed, a)


def cobbles(c, y0, seed=3, base="#3a3a48", line="#1c1c26"):
    ground(c, y0, base, mix(base, "#000000", 0.4), seed)
    r = random.Random(seed)
    for row in range(14):
        y = y0 + 8 + row ** 1.6 * 9
        w = 22 + row * 9
        x = -r.uniform(0, w)
        while x < W + 100:
            c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x + 2, y, w - 4, w * 0.42), 6, 6), stroke(line, 2.5, 140))
            x += w
        if y > 1400:
            break


# ------------------------------------------------------------------ buildings
def house(c, x, base, w, h, color, roof="#5a2a2a", lit=True, seed=1, t=0, style="timber", night=0.0, chimney=True):
    r = random.Random(seed)
    top = base - h
    p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(x, top, x + w, base))
    c.drawPath(p, fill(color)); texture(c, p, (0.04, 0.04), 3, seed + 3, 0.45); c.drawPath(p, stroke(OUTLINE, 5))
    if style == "timber":  # dark half-timber frame
        for k in range(1, 3):
            c.drawLine(x + w * k / 3, top, x + w * k / 3, base, stroke("#2a1c14", 6))
        c.drawLine(x, top + h * 0.5, x + w, top + h * 0.5, stroke("#2a1c14", 6))
        c.drawLine(x, top + h * 0.5, x + w / 3, top, stroke("#2a1c14", 5)); c.drawLine(x + w, top + h * 0.5, x + 2 * w / 3, top, stroke("#2a1c14", 5))
    elif style == "adobe":
        for k in range(5):
            c.drawLine(x + 6, top + 20 + k * h / 6, x + w - 6, top + 20 + k * h / 6 + r.uniform(-4, 4), stroke("#000000", 3, 28))
    # roof
    if style == "adobe":
        rr(c, x - 6, top - 16, x + w + 6, top + 6, mix(color, "#ffffff", 0.18), 5, 5)
    else:
        poly(c, [(x - 16, top + 6), (x + w / 2, top - w * 0.42), (x + w + 16, top + 6)], roof, 6)
        texture(c, skia.Path.Polygon([(x - 16, top + 6), (x + w / 2, top - w * 0.42), (x + w + 16, top + 6)], True), (0.1, 0.1), 2, seed + 7, 0.4)
        if chimney:
            rr(c, x + w * 0.68, top - w * 0.3, x + w * 0.68 + 26, top - w * 0.05, "#6a4a3a", 3, 5)
    # windows
    rows = max(1, int(h // 150)); cols_ = max(1, int(w // 90))
    for ry in range(rows):
        for cx_ in range(cols_):
            wx = x + (cx_ + 0.5) * w / cols_ - 22; wy = top + 36 + ry * (h - 60) / rows
            on = r.random() < 0.7 * float(lit)
            R = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(wx, wy, 44, 62), 8, 8)
            c.drawRRect(R, fill("#ffd98a" if on else "#1d2438"))
            if on:
                glow(c, wx + 22, wy + 32, 90, "#ffc060", 120)
            c.drawRRect(R, stroke(OUTLINE, 4)); c.drawLine(wx + 22, wy, wx + 22, wy + 62, stroke(OUTLINE, 3)); c.drawLine(wx, wy + 30, wx + 44, wy + 30, stroke(OUTLINE, 3))
    # door
    rr(c, x + w / 2 - 24, base - 92, x + w / 2 + 24, base, "#3a2414", 18, 5)
    c.drawCircle(x + w / 2 + 12, base - 44, 4, fill("#d8b04a"))


def row_houses(c, base, seed, night=0.0, t=0, x0=-60, hmin=300, hmax=560, palette=None, style="timber", lit=True):
    r = random.Random(seed)
    palette = palette or ["#6a5a58", "#7a6258", "#5a5a6a", "#6a6258", "#74605a"]
    x = x0
    while x < W + 80:
        w = r.choice([150, 180, 210, 240]); h = r.randint(hmin, hmax)
        house(c, x, base, w, h, mix(r.choice(palette), "#0a0e22", night * 0.55), mix(r.choice(["#5a2a2a", "#3a3a5a", "#4a3a2a"]), "#05060f", night * 0.4), lit, seed + int(x), t, style)
        x += w - 6


def bell(c, x, y, s=1.0, swing=0.0, color="#d8a82a"):
    """bell hanging from beam point (x,y); swing in degrees"""
    c.save(); c.translate(x, y); c.rotate(swing); c.scale(s, s)
    p = skia.Path(); p.moveTo(-26, 0); p.lineTo(26, 0); p.cubicTo(30, 40, 50, 80, 74, 126); p.quadTo(0, 148, -74, 126); p.cubicTo(-50, 80, -30, 40, -26, 0); p.close()
    sh = skia.GradientShader.MakeLinear([(-74, 0), (74, 0)], [col(mix(color, "#ffffff", 0.45)), col(color), col(mix(color, "#000000", 0.5))], [0, 0.45, 1])
    c.drawPath(p, fill(None, shader=sh)); c.drawPath(p, stroke(OUTLINE, 7))
    c.drawLine(-60, 112, 60, 112, stroke(mix(color, "#000000", 0.4), 5))
    c.drawLine(-22, 14, -44, 100, stroke("#ffffff", 6, 120))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-18, -22, 18, 4), 5, 5), fill("#6a4a2a")); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-18, -22, 18, 4), 5, 5), stroke(OUTLINE, 5))
    c.drawCircle(0, 150, 14, fill("#2a2a30")); c.drawCircle(0, 150, 14, stroke(OUTLINE, 5))
    c.restore()


def clock_tower(c, x, base, h, t, swing=0.0, night=0.0, lit=True):
    w = 150
    p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(x - w / 2, base - h, x + w / 2, base))
    c.drawPath(p, fill(mix("#8a8478", "#0a0e22", night * 0.5))); texture(c, p, (0.05, 0.05), 3, 8, 0.5); c.drawPath(p, stroke(OUTLINE, 6))
    for k in range(7):
        c.drawLine(x - w / 2 + 6, base - h + 40 + k * h / 7, x + w / 2 - 6, base - h + 40 + k * h / 7, stroke("#000000", 3, 40))
    # belfry opening + bell
    top = base - h - 150
    rr(c, x - w / 2 - 12, base - h - 8, x + w / 2 + 12, base - h + 16, "#6a6258", 4, 6)
    bp = skia.Path(); bp.addRect(skia.Rect.MakeLTRB(x - w / 2 + 12, top + 40, x + w / 2 - 12, base - h))
    c.drawPath(bp, fill("#1a1620")); c.drawPath(bp, stroke(OUTLINE, 6))
    glow(c, x, base - h - 60, 140, "#ffbf60", 60 if lit else 0)
    c.save(); c.clipPath(bp, True); bell(c, x, top + 46, 0.62, swing); c.restore()
    for sx in (-1, 1):
        rr(c, x + sx * (w / 2 - 12) - 10, top + 30, x + sx * (w / 2 - 12) + 10, base - h, "#8a8478", 3, 5)
    poly(c, [(x - w / 2 - 20, top + 44), (x, top - 150), (x + w / 2 + 20, top + 44)], mix("#4a3a5a", "#05060f", night * 0.4), 6)
    # clock face
    c.drawCircle(x, base - h + 80, 34, fill("#efe8d4")); c.drawCircle(x, base - h + 80, 34, stroke(OUTLINE, 5))
    ang = t * 0.2
    c.drawLine(x, base - h + 80, x + 20 * math.sin(ang), base - h + 80 - 20 * math.cos(ang), stroke(OUTLINE, 4)); c.drawLine(x, base - h + 80, x + 12 * math.sin(ang * 12), base - h + 80 - 12 * math.cos(ang * 12), stroke(OUTLINE, 3))
    rr(c, x - 28, base - 100, x + 28, base, "#2a1c10", 24, 6)


def torch(c, x, y, s, t, seed=0):
    c.drawLine(x, y, x, y + 70 * s, stroke(OUTLINE, 9 * s)); c.drawLine(x, y, x, y + 70 * s, stroke("#6a4a2a", 5 * s))
    campfire(c, x, y + 4 * s, 0.34 * s, t, seed)


def wall_lamp(c, x, y, s=1.0, t=0.0, a=170):
    lantern(c, x, y, s, "#ffcf7a", 170, a)


def crate(c, x, y, s, label=None, color="#a8743a"):
    """crate with feet at (x,y), width ~110*s"""
    w, h = 110 * s, 96 * s
    rr(c, x - w / 2, y - h, x + w / 2, y, color, 6 * s, 5)
    for k in (0.28, 0.72):
        c.drawLine(x - w / 2 + 4, y - h * k, x + w / 2 - 4, y - h * k, stroke(mix(color, "#000000", 0.4), 4 * s))
    c.drawLine(x - w / 2 + 4, y - h + 4, x + w / 2 - 4, y - 4, stroke(mix(color, "#000000", 0.35), 5 * s))
    for sx in (-1, 1):
        for sy in (0.15, 0.85):
            c.drawCircle(x + sx * (w / 2 - 9 * s), y - h * sy, 3 * s, fill("#2a2a30"))
    if label:
        rr(c, x - 24 * s, y - h * 0.62, x + 24 * s, y - h * 0.34, "#efe8d4", 3, 3)
        c.drawCircle(x, y - h * 0.48, 7 * s, fill("#b02a30"))


def sack(c, x, y, s, color="#d8c8a0"):
    p = skia.Path(); p.moveTo(x - 38 * s, y); p.cubicTo(x - 60 * s, y - 40 * s, x - 36 * s, y - 80 * s, x - 14 * s, y - 92 * s)
    p.lineTo(x + 14 * s, y - 92 * s); p.cubicTo(x + 36 * s, y - 80 * s, x + 60 * s, y - 40 * s, x + 38 * s, y); p.close()
    c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, 5)); c.drawLine(x - 16 * s, y - 84 * s, x + 16 * s, y - 84 * s, stroke("#6a4a2a", 5 * s))
    c.drawLine(x - 20 * s, y - 60 * s, x - 14 * s, y - 20 * s, stroke("#ffffff", 5, 80))


def barrel(c, x, y, s, color="#8a5a32"):
    p = skia.Path(); p.moveTo(x - 36 * s, y); p.cubicTo(x - 52 * s, y - 40 * s, x - 52 * s, y - 80 * s, x - 36 * s, y - 112 * s); p.lineTo(x + 36 * s, y - 112 * s)
    p.cubicTo(x + 52 * s, y - 80 * s, x + 52 * s, y - 40 * s, x + 36 * s, y); p.close()
    c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, 5))
    for k in (0.2, 0.8):
        c.drawLine(x - 50 * s, y - 112 * s * k, x + 50 * s, y - 112 * s * k, stroke("#2a2a30", 6 * s))


def stall(c, x, base, w, t, color="#b02a30", seed=1):
    for sx in (x, x + w):
        c.drawLine(sx, base - 230, sx, base, stroke(OUTLINE, 11)); c.drawLine(sx, base - 230, sx, base, stroke("#6a4a2a", 6))
    awn = skia.Path(); awn.moveTo(x - 24, base - 220); awn.lineTo(x + w + 24, base - 220); awn.lineTo(x + w + 40, base - 170); awn.lineTo(x - 40, base - 170); awn.close()
    c.drawPath(awn, fill("#efe8d4")); c.save(); c.clipPath(awn, True)
    for k in range(8):
        c.drawRect(skia.Rect.MakeLTRB(x - 40 + k * (w + 80) / 8, base - 222, x - 40 + (k + 0.5) * (w + 80) / 8, base - 168), fill(color))
    c.restore(); c.drawPath(awn, stroke(OUTLINE, 5))
    rr(c, x + 6, base - 96, x + w - 6, base - 20, "#7a5a36", 5, 5)
    r = random.Random(seed)
    for k in range(5):
        c.drawCircle(x + 26 + k * (w - 52) / 4, base - 104, 13, fill(r.choice(["#c4283a", "#e8a838", "#7ab04a"]))); c.drawCircle(x + 26 + k * (w - 52) / 4, base - 104, 13, stroke(OUTLINE, 3))


def fountain(c, x, base, t):
    c.drawOval(skia.Rect.MakeXYWH(x - 120, base - 40, 240, 60), fill("#6a6e7c")); c.drawOval(skia.Rect.MakeXYWH(x - 120, base - 40, 240, 60), stroke(OUTLINE, 6))
    c.drawOval(skia.Rect.MakeXYWH(x - 100, base - 36, 200, 40), fill("#4a7aa8"))
    rr(c, x - 16, base - 150, x + 16, base - 20, "#8a8e9c", 6, 6)
    c.drawOval(skia.Rect.MakeXYWH(x - 64, base - 170, 128, 36), fill("#6a6e7c")); c.drawOval(skia.Rect.MakeXYWH(x - 64, base - 170, 128, 36), stroke(OUTLINE, 6))
    for k in range(5):
        ph = (t * 1.3 + k * 0.2) % 1
        c.drawCircle(x + (k - 2) * 20 * ph, base - 170 + 100 * ph * ph - 60 * (1 - ph) * ph, 4, fill("#b8e0ff", int(220 * (1 - ph))))


def lamppost(c, x, base, t, a=200):
    c.drawLine(x, base, x, base - 250, stroke(OUTLINE, 12)); c.drawLine(x, base, x, base - 250, stroke("#3a3a46", 6))
    lantern(c, x, base - 262, 1.25, "#ffcf7a", 190, a)


def bars(c, x0, y0, x1, y1, n=7):
    for k in range(n + 1):
        xx = x0 + (x1 - x0) * k / n
        c.drawLine(xx, y0, xx, y1, stroke(OUTLINE, 11)); c.drawLine(xx, y0, xx, y1, stroke("#6a6e7c", 6))
    for yy in (y0, y1):
        c.drawLine(x0, yy, x1, yy, stroke(OUTLINE, 14)); c.drawLine(x0, yy, x1, yy, stroke("#5a5e6c", 8))


# ------------------------------------------------------------------ STORY 1 scenes
def night_city(c, t, cam=0.0, tower=True, swing=0.0, mode="night", lit=1.0):
    pal = dict(night=("#04061a", "#0e1636", "#243060", 0.85), dawn=("#3b4f8a", "#d58a7a", "#ffd9a0", 0.15), dusk=("#1b2250", "#6a4f80", "#f0a56e", 0.4))[mode]
    sky(c, pal[0], pal[1], pal[2], 760)
    if mode == "night":
        stars(c, 3, 520, 90, 210, t); moon(c, 560, 200, 52, t)
    clouds(c, t, 250, 6, mix("#202848", "#f3c9a8", 0.0 if mode == "night" else 0.6), 150, 6, 5, 1.2)
    # far skyline silhouettes
    r = random.Random(11)
    x = -40
    while x < W + 60:
        w = r.randint(60, 110); h = r.randint(160, 330)
        poly(c, [(x, 800), (x, 800 - h), (x + w / 2, 800 - h - 40), (x + w, 800 - h), (x + w, 800)], mix("#1a2040", "#ffcf9a", 0.0 if mode == "night" else 0.25), 0)
        if mode == "night" and r.random() < 0.5:
            c.drawRect(skia.Rect.MakeXYWH(x + w * 0.4, 800 - h + 40, 12, 18), fill("#ffcf7a", 200))
        x += w
    if tower:
        clock_tower(c, 560, 860, 640, t, swing, pal[3])
    row_houses(c, 900, 5, pal[3], t, -70, 360, 600, lit=lit)
    cobbles(c, 900, 3, mix("#4a4a5a", "#0a0e22", pal[3] * 0.5))
    for lx in (90, 330, 640):
        lamppost(c, lx, 1000 + (lx % 3) * 20, t, 190 if mode == "night" else 90)
    tint(c, "#05081e", int(70 * pal[3]))


def market_square(c, t, mode="night", empty=False, crowd_hide=False):
    pal = dict(night=("#04061a", "#0e1636", "#243060", 0.85), dawn=("#4a5a92", "#e0957a", "#ffe0a8", 0.1))[mode]
    sky(c, pal[0], pal[1], pal[2], 720)
    if mode == "night":
        stars(c, 4, 400, 70, 200, t); moon(c, 150, 190, 48, t)
    row_houses(c, 780, 17, pal[3], t, -80, 380, 640)
    cobbles(c, 780, 9, mix("#56566a", "#0a0e22", pal[3] * 0.5))
    # market stalls
    for i, (sx, col_) in enumerate(((20, "#b02a30"), (190, "#2f6b57"), (470, "#2f4a8c"))):
        stall(c, sx, 950 + i * 10, 200, t, col_, i)
    fountain(c, 360, 1090, t)
    for lx, ly in ((60, 1060), (660, 1060)):
        lamppost(c, lx, ly, t, 190 if mode == "night" else 70)
    tint(c, "#05081e", int(70 * pal[3]))


def alley(c, t, look="front"):
    """narrow dark alley between two walls with a lamp and a crate stack"""
    c.drawRect(BIG, fill("#0a0e20"))
    for sx in (0, 1):
        x0 = -300 if sx == 0 else 460
        w = 560 if sx == 0 else 560
        p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(x0, -600, x0 + w - (180 if sx == 0 else 0), 1800))
        c.drawPath(p, fill("#2c2c3c")); texture(c, p, (0.04, 0.04), 3, 4 + sx, 0.5)
    for k in range(12):
        c.drawLine(-40, 100 + k * 100, 240, 80 + k * 100, stroke("#000000", 3, 60)); c.drawLine(520, 80 + k * 100, 800, 100 + k * 100, stroke("#000000", 3, 60))
    ground(c, 980, "#2a2a38", "#0c0c16", 6)
    for k in range(-1, 8):
        c.drawLine(360 + (k - 3) * 30, 760, 360 + (k - 3) * 200, 1500, stroke("#000000", 3, 50))
    rr(c, 330, 560, 400, 780, "#1a1a26", 4, 5)
    lantern(c, 230, 560, 1.6, "#ffcf7a", 230, 220); c.drawLine(230, 540, 230, 400, stroke(OUTLINE, 6))
    crate(c, 90, 1040, 1.0); crate(c, 90, 944, 0.8, None, "#8a5a32"); barrel(c, 630, 1040, 1.1)
    stars(c, 2, 180, 20, 140, t)
    tint(c, "#05081e", 70)


def tower_inside(c, t, swing=0.0, rope=0.0):
    c.drawRect(BIG, fill(None, shader=lin(0, -300, 0, 1500, [("#15101a", 255, 0), ("#3a2c34", 255, 0.6), ("#1c1418", 255, 1)])))
    for k in range(-2, 12):
        c.drawLine(-100, k * 150, 820, k * 150 + 12, stroke("#000000", 4, 70))
        for j in range(8):
            c.drawLine(j * 100 + (k % 2) * 50, k * 150, j * 100 + (k % 2) * 50, k * 150 + 150, stroke("#000000", 3, 60))
    texture(c, skia.Rect.MakeLTRB(-400, -600, W + 400, 1800), (0.03, 0.03), 3, 12, 0.5)
    # arched window with moonlit night
    arch = skia.Path(); arch.moveTo(470, 640); arch.lineTo(470, 360); arch.quadTo(580, 180, 690, 360); arch.lineTo(690, 640); arch.close()
    c.drawPath(arch, fill("#0a1230")); c.save(); c.clipPath(arch, True); stars(c, 7, 600, 30, 230, t); moon(c, 620, 330, 36, t); c.restore(); c.drawPath(arch, stroke(OUTLINE, 9))
    c.drawLine(580, 280, 580, 640, stroke(OUTLINE, 6)); c.drawLine(470, 480, 690, 480, stroke(OUTLINE, 6))
    glow(c, 580, 480, 360, "#6a8ad0", 60)
    # beams + bell
    rr(c, -40, 240, 760, 300, "#4a3220", 6, 7)
    rr(c, 90, 300, 150, 700, "#4a3220", 6, 7); rr(c, 330, 300, 390, 640, "#4a3220", 6, 7)
    bell(c, 240, 300, 1.35, swing)
    # rope
    c.drawLine(240 + 4 * math.sin(math.radians(swing) * 2) + rope * 8, 440, 240 + rope * 10, 1100, stroke(OUTLINE, 13)); c.drawLine(240 + rope * 10, 700, 240 + rope * 10, 1100, stroke("#c8a870", 7))
    planks_y = 1050
    ground(c, planks_y, "#5a3e28", "#2a1c10", 8, (0.01, 0.07), 0.6)
    for k in range(8):
        c.drawLine(-100 + k * 140, planks_y, -420 + k * 280, 1500, stroke(OUTLINE, 4, 160))
    lantern(c, 80, 760, 1.5, "#ffcf7a", 260, 230); c.drawLine(80, 740, 80, 300, stroke(OUTLINE, 5))
    tint(c, "#1a0a08", 40)


def council_table(c, t):
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-60, 820, W + 60, 1010), 10, 10), fill("#6a4228")); texture(c, skia.Rect.MakeLTRB(-60, 820, W + 60, 1010), (0.01, 0.1), 3, 14, 0.5)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-60, 820, W + 60, 1010), 10, 10), stroke(OUTLINE, 7))
    for cx_ in (140, 580):
        c.drawRect(skia.Rect.MakeLTRB(cx_ - 8, 790, cx_ + 8, 820), fill("#f2e8c8"))
        p = skia.Path(); p.moveTo(cx_, 740); p.quadTo(cx_ + 9, 770, cx_, 790); p.quadTo(cx_ - 9, 770, cx_, 740); c.drawPath(p, fill("#ffd24a"))


def council_hall(c, t, table=True):
    c.drawRect(BIG, fill(None, shader=lin(0, -300, 0, 1400, [("#4a2a2a", 255, 0), ("#7a4a3a", 255, 0.6), ("#2a1814", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-400, -600, W + 400, 1800), (0.02, 0.05), 3, 21, 0.5)
    for k in range(-1, 5):  # wood panels
        c.drawLine(60 + k * 150, -100, 60 + k * 150, 880, stroke("#000000", 5, 80))
    for bx in (90, 360, 630):  # banners
        poly(c, [(bx - 54, 70), (bx + 54, 70), (bx + 54, 440), (bx, 380), (bx - 54, 440)], "#7a1f2b", 6)
        c.drawCircle(bx, 210, 34, fill("#e8c04a")); c.drawCircle(bx, 210, 34, stroke(OUTLINE, 5)); c.drawLine(bx, 186, bx, 240, stroke(OUTLINE, 5))
    for wx in (210, 510):  # arched windows
        w = skia.Path(); w.moveTo(wx - 50, 640); w.lineTo(wx - 50, 500); w.quadTo(wx, 400, wx + 50, 500); w.lineTo(wx + 50, 640); w.close()
        c.drawPath(w, fill("#16204a")); c.drawPath(w, stroke(OUTLINE, 7)); glow(c, wx, 560, 120, "#6a8ad0", 60)
    ground(c, 900, "#3a2418", "#150c08", 5, (0.01, 0.06), 0.6)
    if table:
        council_table(c, t)
    for cx_ in (140, 580):
        fl = 1 + 0.12 * math.sin(t * 9 + cx_); glow(c, cx_, 770, 200 * fl, "#ffb050", 190)
    tint(c, "#2a1004", 45)


def jail(c, t, door_open=0.0):
    c.drawRect(BIG, fill("#1c1c28")); texture(c, skia.Rect.MakeLTRB(-400, -600, W + 400, 1800), (0.04, 0.04), 3, 9, 0.6)
    for k in range(-1, 14):
        c.drawLine(-100, k * 120, 820, k * 120, stroke("#000000", 4, 80))
        for j in range(8):
            c.drawLine(j * 110 + (k % 2) * 55, k * 120, j * 110 + (k % 2) * 55, k * 120 + 120, stroke("#000000", 3, 70))
    ground(c, 1000, "#34343f", "#0e0e14", 3)
    for i, (x0, x1) in enumerate(((20, 340), (380, 700))):  # two cells
        rr(c, x0, 380, x1, 1000, "#0c0c14", 0, 0)
        bars(c, x0, 380, x1, 1000, 7)
        c.drawRect(skia.Rect.MakeLTRB(x0 + 40, 420, x0 + 120, 470), fill("#16204a")); c.drawRect(skia.Rect.MakeLTRB(x0 + 40, 420, x0 + 120, 470), stroke(OUTLINE, 5))
    lantern(c, 360, 300, 1.7, "#ffcf7a", 300, 220); c.drawLine(360, 280, 360, 100, stroke(OUTLINE, 6))
    tint(c, "#05081e", 60)


def street_dawn(c, t):
    night_city(c, t, mode="dawn", tower=True)


# ------------------------------------------------------------------ STORY 2 scenes
def camel(c, x, y, L, t, gait=1.0, flip=1, coat="#c89a5a", load="crate", seed=0, blanket="#2f4a8c"):
    """side-view dromedary facing +x (flip=-1 to face left); feet at y; L = body length px"""
    base = coat; shade = mix(coat, "#000000", 0.28); dark = mix(coat, "#000000", 0.5)
    c.save(); c.translate(x, y); c.scale(flip * L, L)
    ow = 0.014; ph = 2 * math.pi * 1.5 * t * gait + seed
    bob = -0.012 * abs(math.sin(ph)) * gait
    c.translate(0, bob)

    def leg(hx, off, w, colr):
        a1 = 0.38 * math.sin(ph + off) * gait
        a2 = -0.35 * max(0.0, math.sin(ph + off + 1.1)) * gait
        hy = -0.46
        kx, ky = hx + math.sin(a1) * 0.26, hy + math.cos(a1) * 0.26
        fx, fy = kx + math.sin(a1 + a2) * 0.26, ky + math.cos(a1 + a2) * 0.26
        p = skia.Path(); p.moveTo(hx, hy); p.lineTo(kx, ky); p.lineTo(fx, fy)
        c.drawPath(p, stroke(OUTLINE, w + ow * 2)); c.drawPath(p, stroke(colr, w))
        c.drawOval(skia.Rect.MakeLTRB(fx - w * 0.9, fy - w * 0.35, fx + w * 1.0, fy + w * 0.35), fill(dark)); c.drawOval(skia.Rect.MakeLTRB(fx - w * 0.9, fy - w * 0.35, fx + w * 1.0, fy + w * 0.35), stroke(OUTLINE, ow))
    leg(-0.30, math.pi, 0.058, shade); leg(0.26, 0.0, 0.058, shade)
    tw = math.sin(ph * 0.5) * 0.05
    tl = skia.Path(); tl.moveTo(-0.42, -0.66); tl.quadTo(-0.52, -0.5 + tw, -0.48, -0.30); tl.lineTo(-0.44, -0.3); tl.quadTo(-0.46, -0.5, -0.38, -0.6); tl.close()
    c.drawPath(tl, fill(dark)); c.drawPath(tl, stroke(OUTLINE, ow))
    b = skia.Path(); b.moveTo(-0.44, -0.6); b.cubicTo(-0.44, -0.78, -0.2, -0.82, -0.02, -0.76); b.cubicTo(0.2, -0.76, 0.40, -0.76, 0.42, -0.62)
    b.cubicTo(0.44, -0.5, 0.36, -0.42, 0.2, -0.40); b.cubicTo(0.0, -0.38, -0.25, -0.38, -0.38, -0.42); b.cubicTo(-0.48, -0.46, -0.48, -0.55, -0.44, -0.6); b.close()
    sh = skia.GradientShader.MakeLinear([(0, -0.8), (0, -0.38)], [col(mix(base, "#ffffff", 0.18)), col(base), col(shade)], [0, 0.5, 1])
    c.drawPath(b, fill(None, shader=sh)); c.drawPath(b, stroke(OUTLINE, ow * 1.15))
    hump = skia.Path(); hump.moveTo(-0.2, -0.74); hump.cubicTo(-0.2, -1.02, 0.04, -1.04, 0.1, -0.76); hump.close()
    c.drawPath(hump, fill(base)); c.drawPath(hump, stroke(OUTLINE, ow * 1.15)); c.drawLine(-0.14, -0.92, -0.06, -0.97, stroke("#ffffff", 0.012, 70))
    bl = skia.Path(); bl.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.24, -0.9, 0.16, -0.5), 0.04, 0.04))
    c.save(); c.clipPath(b, True)
    c.drawPath(bl, fill(blanket)); c.drawLine(-0.24, -0.62, 0.16, -0.62, stroke("#e8c04a", 0.014)); c.drawLine(-0.24, -0.55, 0.16, -0.55, stroke("#efe8d4", 0.01))
    c.restore()
    if load == "crate":
        c.save(); c.translate(-0.05, -1.05); c.scale(0.0016, 0.0016); crate(c, 0, 0, 1.0, "x", "#a8743a"); c.translate(0, -96); crate(c, 0, 0, 0.8, None, "#8a5a32"); c.restore()
    elif load == "sacks":
        for dx, sc in ((-0.12, 0.0016), (0.06, 0.0014)):
            c.save(); c.translate(dx, -0.86); c.scale(sc, sc); sack(c, 0, 0, 1.0, "#e8dcc0"); c.restore()
    # neck + head
    hb = 0.03 * math.sin(ph + 0.6) * gait
    n = skia.Path(); n.moveTo(0.28, -0.74); n.cubicTo(0.38, -0.95, 0.42, -1.15 + hb, 0.56, -1.22 + hb); n.lineTo(0.66, -1.12 + hb); n.cubicTo(0.58, -1.0, 0.52, -0.78, 0.44, -0.62); n.close()
    c.drawPath(n, fill(base)); c.drawPath(n, stroke(OUTLINE, ow * 1.15))
    hd = skia.Path(); hd.moveTo(0.52, -1.24 + hb); hd.cubicTo(0.6, -1.3 + hb, 0.74, -1.26 + hb, 0.84, -1.18 + hb); hd.cubicTo(0.88, -1.14 + hb, 0.88, -1.08 + hb, 0.82, -1.06 + hb); hd.cubicTo(0.74, -1.05 + hb, 0.64, -1.08 + hb, 0.56, -1.1 + hb); hd.cubicTo(0.5, -1.14 + hb, 0.48, -1.2 + hb, 0.52, -1.24 + hb); hd.close()
    c.drawPath(hd, fill(base)); c.drawPath(hd, stroke(OUTLINE, ow * 1.15))
    c.drawCircle(0.62, -1.2 + hb, 0.022, fill("#ffffff")); c.drawCircle(0.63, -1.2 + hb, 0.012, fill(OUTLINE))
    c.drawLine(0.6, -1.25 + hb, 0.66, -1.24 + hb, stroke(OUTLINE, 0.008))
    c.drawCircle(0.84, -1.12 + hb, 0.008, fill(OUTLINE)); c.drawPath(skia.Path.Line((0.8, -1.08 + hb), (0.7, -1.08 + hb)), stroke(OUTLINE, 0.006))
    ear = skia.Path(); ear.moveTo(0.54, -1.25 + hb); ear.lineTo(0.5, -1.3 + hb); ear.lineTo(0.58, -1.27 + hb); ear.close(); c.drawPath(ear, fill(shade)); c.drawPath(ear, stroke(OUTLINE, ow))
    leg(-0.34, 0.5, 0.062, base); leg(0.30, math.pi + 0.5, 0.062, base)
    c.restore()


def desert_sky(c, t, mode="day"):
    pal = dict(day=("#3a8fd0", "#9ad0f0", "#fff0c8", 0.0), dusk=("#3a2a70", "#c0607a", "#ffc07a", 0.3), night=("#050a1e", "#0e1a44", "#2a3a70", 0.8),
               noon=("#2f84d8", "#8ccbf5", "#fff6d8", 0.0))[mode]
    sky(c, pal[0], pal[1], pal[2], 760)
    if mode == "night":
        stars(c, 3, 520, 100, 230, t); moon(c, 520, 200, 54, t)
    elif mode == "dusk":
        c.drawCircle(500, 640, 78, fill("#ffe0a8")); glow(c, 500, 640, 480, "#ffb870", 190)
        clouds(c, t, 240, 12, "#7a4a6a", 150, 8, 5, 1.4)
    else:
        c.drawCircle(560, 200, 62, fill("#fff6c8")); glow(c, 560, 200, 420, "#fff0a8", 150)
        clouds(c, t, 300, 21, "#ffffff", 140, 10, 6, 1.3)
    return pal[3]


def desert_road(c, t, mode="day", road=True, camp=False, dunes_far=True):
    night = desert_sky(c, t, mode)
    sand = dict(day=("#e8c07a", "#c89850", "#a87838"), noon=("#f0cc88", "#d4a458", "#b08040"), dusk=("#d88a5a", "#a85a46", "#6a3a3a"), night=("#2a3050", "#1c2240", "#10142a"))[mode]
    if dunes_far:
        dunes(c, 640, mix(sand[0], "#7a60a0" if mode != "night" else "#101830", 0.35), 4, 70, 255, False)
        dunes(c, 700, mix(sand[0], "#7a5a50" if mode != "night" else "#0e142a", 0.18), 7, 60, 255, False)
    dunes(c, 760, sand[0], 9, 55, 255, False)
    ground(c, 820, sand[1], sand[2], 5, (0.008, 0.04), 0.5)
    if mode in ("day", "noon", "dusk"):  # distant red sandstone buttes
        bc = mix("#b0603a", "#7a60a0", 0.35 if mode != "dusk" else 0.15)
        for bx, bw, bh in ((90, 160, 120), (210, 90, 80), (610, 200, 140), (520, 80, 70)):
            poly(c, [(bx - bw / 2, 700), (bx - bw * 0.42, 700 - bh * 0.8), (bx - bw * 0.3, 700 - bh), (bx + bw * 0.3, 700 - bh), (bx + bw * 0.42, 700 - bh * 0.8), (bx + bw / 2, 700)], bc, 4)
    if road:  # worn trail
        p = skia.Path(); p.moveTo(250, 820); p.lineTo(470, 820); p.lineTo(900, 1500); p.lineTo(-180, 1500); p.close()
        c.drawPath(p, fill(mix(sand[2], "#000000", 0.18), 150)); texture(c, p, (0.01, 0.1), 3, 33, 0.4)
        for k in (0, 1):  # wheel ruts
            q = skia.Path(); q.moveTo(330 + k * 60, 826); q.quadTo(250 + k * 150, 1000, 40 + k * 520, 1500); c.drawPath(q, stroke("#000000", 6 - k, 26))
    desert_props(c, t, mode)
    c.drawRect(BIG, fill("#ffe8b0" if mode in ("day", "noon") else "#05081e", 14 if mode in ("day", "noon") else int(60 * night), blend=skia.BlendMode.kMultiply if mode not in ("day", "noon") else skia.BlendMode.kSoftLight))
    # distant heat shimmer line
    c.drawLine(-100, 822, 820, 822, stroke("#ffffff", 5, 60 if mode in ("day", "noon") else 20))


def palm(c, x, base, s, t, seed=0):
    r = random.Random(seed)
    p = skia.Path(); p.moveTo(x - 10 * s, base); p.quadTo(x + 14 * s, base - 140 * s, x + 4 * s, base - 260 * s); p.lineTo(x + 18 * s, base - 260 * s); p.quadTo(x + 30 * s, base - 140 * s, x + 12 * s, base); p.close()
    c.drawPath(p, fill("#8a5a32")); c.drawPath(p, stroke(OUTLINE, 5))
    for k in range(7):
        a = -math.pi * (0.05 + k / 6 * 0.9) + 0.06 * math.sin(t * 1.6 + k)
        ex, ey = x + 11 * s + math.cos(a) * 120 * s, base - 262 * s + math.sin(a) * 70 * s + 34 * s * abs(math.cos(a))
        lf = skia.Path(); lf.moveTo(x + 11 * s, base - 262 * s); lf.quadTo((x + 11 * s + ex) / 2, base - 330 * s + (k % 2) * 20, ex, ey)
        lf.quadTo((x + 11 * s + ex) / 2, base - 290 * s, x + 11 * s, base - 262 * s)
        c.drawPath(lf, fill("#3a8a44" if k % 2 else "#2f7a3a")); c.drawPath(lf, stroke(OUTLINE, 4))


def rock(c, x, base, w, h, color="#8a6a50", seed=1):
    r = random.Random(seed)
    pts = [(x - w / 2, base)]
    for k in range(1, 6):
        pts.append((x - w / 2 + w * k / 6 + r.uniform(-w * 0.05, w * 0.05), base - h * (math.sin(math.pi * k / 6)) * r.uniform(0.75, 1.0)))
    pts.append((x + w / 2, base))
    p = poly(c, pts, color, 6)
    texture(c, p, (0.06, 0.06), 3, seed, 0.5)
    c.drawLine(pts[2][0], pts[2][1] + 10, pts[2][0] + w * 0.15, base - 6, stroke("#000000", 4, 50))


def bedouin_tent(c, x, base, w, h, color="#7a3a2a", open_=True):
    poly(c, [(x - w / 2, base), (x - w * 0.12, base - h), (x + w * 0.12, base - h), (x + w / 2, base)], color, 6)
    p = skia.Path(); p.moveTo(x - w / 2, base); p.lineTo(x - w * 0.12, base - h); p.lineTo(x + w * 0.12, base - h); p.lineTo(x + w / 2, base); p.close()
    texture(c, p, (0.06, 0.06), 3, int(x) % 7 + 1, 0.4)
    for k in range(4):
        c.drawLine(x - w * 0.4 + k * w * 0.27, base - 2, x - w * 0.1 + k * w * 0.07, base - h + 4, stroke("#000000", 4, 50))
    if open_:
        poly(c, [(x - w * 0.12, base), (x - w * 0.06, base - h * 0.62), (x + w * 0.06, base - h * 0.62), (x + w * 0.12, base)], "#1a0e08", 5)
    c.drawLine(x, base - h, x, base - h - 40, stroke(OUTLINE, 6))
    poly(c, [(x, base - h - 40), (x + 40, base - h - 30), (x, base - h - 18)], "#e8c04a", 4)


def oasis_camp(c, t, mode="dusk"):
    desert_road(c, t, mode, road=False)
    bedouin_tent(c, 120, 900, 300, 220, "#7a3a2a"); bedouin_tent(c, 600, 880, 260, 190, "#2f4a8c")
    palm(c, 380, 900, 1.2, t, 1); palm(c, 450, 910, 0.9, t, 2)
    campfire(c, 270, 1020, 1.1, t, 3)
    for i in range(3):
        sack(c, 560 + i * 44, 1010 + (i % 2) * 10, 0.7)
    crate(c, 650, 1060, 0.9)


def merchant_tent_inside(c, t):
    """Idris' tent: rugs, cushions, ledger table, lanterns, salt sacks"""
    c.drawRect(BIG, fill(None, shader=lin(0, -300, 0, 1500, [("#a0402a", 255, 0), ("#c86a3a", 255, 0.5), ("#6a2a1c", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-400, -600, W + 400, 1800), (0.02, 0.02), 3, 31, 0.5)
    for k in range(-1, 9):
        c.drawLine(360 + (k - 4) * 40, -100, 360 + (k - 4) * 160, 1280, stroke("#5a1c10", 5, 120))
    for k in range(7):  # hanging fabrics
        poly(c, [(k * 120, 0), (k * 120 + 60, 0), (k * 120 + 30, 60)], ["#e8c04a", "#2f4a8c", "#efe8d4"][k % 3], 4)
    rr(c, 330, -100, 390, 780, "#4a2a1a", 4, 6)
    ground(c, 900, "#7a2a2a", "#3a1010", 14, (0.02, 0.1), 0.5)  # rug
    for k in range(9):
        c.drawLine(-200 + k * 120, 920, -420 + k * 230, 1500, stroke("#e8c04a", 4, 140))
    rr(c, 80, 1010, 640, 1070, "#4a2a1a", 8, 6)  # low desk
    rr(c, 100, 1070, 130, 1180, "#4a2a1a", 3, 5); rr(c, 590, 1070, 620, 1180, "#4a2a1a", 3, 5)
    for x_ in (150, 570):
        lantern(c, x_, 560, 1.4, "#ffcf7a", 260, 220); c.drawLine(x_, 540, x_, 200, stroke(OUTLINE, 4))
    for i in range(4):
        sack(c, 40 + i * 50, 1000, 0.85, "#efe8d4")
    tint(c, "#2a0a04", 45)


def treasure_ledger(c, x, y, s, t, open_=1.0):
    rr(c, x - 110 * s, y - 70 * s, x + 110 * s, y + 70 * s, "#6a3a22", 8 * s, 6)
    for sx in (-1, 1):
        poly(c, [(x, y - 62 * s), (x + sx * 104 * s, y - 56 * s), (x + sx * 104 * s, y + 62 * s), (x, y + 66 * s)], "#efe8d4", 4)
        for k in range(6):
            c.drawLine(x + sx * 14 * s, y - 40 * s + k * 18 * s, x + sx * 90 * s, y - 40 * s + k * 18 * s + 2, stroke("#2a2a30", 3, 150))


def coins(c, x, y, s, n=5):
    for k in range(n):
        cx_, cy_ = x + (k % 3) * 22 * s - 20 * s, y - (k // 3) * 12 * s + (k % 2) * 4
        c.drawOval(skia.Rect.MakeXYWH(cx_ - 14 * s, cy_ - 7 * s, 28 * s, 14 * s), fill("#f2c744")); c.drawOval(skia.Rect.MakeXYWH(cx_ - 14 * s, cy_ - 7 * s, 28 * s, 14 * s), stroke(OUTLINE, 3))


def salt_mine(c, t):
    """white salt flats with stacked salt blocks and a loading yard"""
    sky(c, "#3a8fd0", "#9ad0f0", "#fff6d8", 700); clouds(c, t, 260, 5, "#ffffff", 150, 8, 5, 1.3)
    dunes(c, 700, "#c8d6e0", 4, 40, 255, False)
    ground(c, 760, "#f4f6fa", "#b8c4d4", 3, (0.01, 0.03), 0.4)
    for k in range(10):
        c.drawLine(-100 + k * 90, 770, -500 + k * 190, 1500, stroke("#9aa8c0", 3, 90))
    r = random.Random(4)
    for k in range(14):
        bx = 40 + (k % 7) * 100 + r.uniform(-8, 8); by = 880 + (k // 7) * 70
        rr(c, bx, by - 60, bx + 92, by, "#f4f8ff", 5, 5); c.drawLine(bx + 8, by - 48, bx + 40, by - 52, stroke("#9aa8c0", 3))
    rr(c, 500, 640, 700, 800, "#8a6a4a", 3, 6); poly(c, [(480, 650), (600, 560), (720, 650)], "#6a3a2a", 6)
    tint(c, "#ffe8b0", 18, skia.BlendMode.kSoftLight)


# ------------------------------------------------------------------ STORY 3 scenes
def pine(c, x, base, h, t, seed=0, color="#1c3a2c", snow=False):
    w = h * 0.34
    rr(c, x - 9, base - h * 0.18, x + 9, base, "#3a2414", 2, 4)
    for k in range(4):
        yb = base - h * 0.14 - k * h * 0.2; ww = w * (1 - k * 0.2) + 4 * math.sin(t + seed + k) * 0.5
        poly(c, [(x - ww, yb), (x, yb - h * 0.34), (x + ww, yb)], mix(color, "#ffffff", 0.0 if k % 2 else 0.08), 5)


def forest_layer(c, y, seed, h0, color, t, n=14, dens=1.0, ow=True):
    r = random.Random(seed)
    for k in range(n):
        pine(c, -40 + k * (W + 80) / n + r.uniform(-20, 20), y + r.uniform(-20, 20), h0 * r.uniform(0.75, 1.25), t, k + seed, color)


def forest_night(c, t, fires=False, lantern_light=False):
    sky(c, "#03060f", "#0a1430", "#1c2c58", 760)
    stars(c, 6, 480, 90, 220, t); moon(c, 560, 200, 52, t)
    forest_layer(c, 780, 3, 380, "#10203a", t, 12)
    forest_layer(c, 860, 4, 460, "#0e2a22", t, 11)
    ground(c, 880, "#1a2c24", "#060e0a", 5, (0.02, 0.07), 0.5)
    c.drawPath(skia.Path.Polygon([(300, 880), (420, 880), (760, 1500), (-100, 1500)], True), fill("#2a2418", 140))
    forest_layer(c, 1040, 8, 700, "#08160f", t, 7)
    for k in range(9):
        c.drawCircle(60 + k * 80 + 10 * math.sin(t + k), 700 + (k % 4) * 90 + 20 * math.sin(t * 0.7 + k), 2.4, fill("#d8f0a0", int(150 + 90 * math.sin(t * 2 + k))))  # fireflies
    tint(c, "#050a22", 55)


def city_wall(c, x0, x1, base, h, t, cracks=0.0, night=0.0, seed=1, merlons=True):
    p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(x0, base - h, x1, base))
    c.drawPath(p, fill(mix("#9a948a", "#0a0e22", night * 0.5))); texture(c, p, (0.04, 0.05), 3, seed, 0.55)
    r = random.Random(seed)
    for row in range(int(h // 46)):
        y = base - h + row * 46
        c.drawLine(x0, y, x1, y, stroke("#000000", 3, 60))
        xx = x0 - (row % 2) * 34
        while xx < x1:
            c.drawLine(xx, y, xx, y + 46, stroke("#000000", 3, 55)); xx += 68
    if merlons:
        xx = x0
        while xx < x1 - 20:
            rr(c, xx + 6, base - h - 40, xx + 50, base - h + 6, mix("#9a948a", "#0a0e22", night * 0.5), 3, 5); xx += 66
    c.drawPath(p, stroke(OUTLINE, 6))
    for k in range(int(cracks * 5)):  # cracks
        cx_ = x0 + r.uniform(0.1, 0.9) * (x1 - x0); cy_ = base - h + r.uniform(0.2, 0.8) * h
        q = skia.Path(); q.moveTo(cx_, cy_)
        for j in range(5):
            cx_ += r.uniform(-16, 16); cy_ += r.uniform(14, 30); q.lineTo(cx_, cy_)
        c.drawPath(q, stroke(OUTLINE, 5)); c.drawPath(q, stroke("#000000", 2))


def gate(c, x, base, w, h, t, cross=0.0, night=0.0, wet=False):
    """big arched wooden gate in a wall. cross=0..1 draws the red plague cross progressively"""
    rr(c, x - w / 2 - 36, base - h - 40, x + w / 2 + 36, base, mix("#8a847a", "#0a0e22", night * 0.5), 6, 7)
    arch = skia.Path(); arch.moveTo(x - w / 2, base); arch.lineTo(x - w / 2, base - h * 0.7); arch.quadTo(x, base - h * 1.35, x + w / 2, base - h * 0.7); arch.lineTo(x + w / 2, base); arch.close()
    sh = skia.GradientShader.MakeLinear([(x - w / 2, 0), (x + w / 2, 0)], [col("#5a3a22"), col("#6a4628"), col("#4a2e1a")], [0, 0.5, 1])
    c.drawPath(arch, fill(None, shader=sh)); texture(c, arch, (0.01, 0.12), 3, 7, 0.6); c.drawPath(arch, stroke(OUTLINE, 8))
    c.save(); c.clipPath(arch, True)
    for k in range(1, 6):
        c.drawLine(x - w / 2 + k * w / 6, base - h * 1.4, x - w / 2 + k * w / 6, base, stroke("#1a0e06", 5, 190))
    for yy in (base - h * 0.28, base - h * 0.62, base - h * 0.95):
        c.drawLine(x - w / 2, yy, x + w / 2, yy, stroke("#2a2a30", 15)); c.drawLine(x - w / 2, yy, x + w / 2, yy, stroke("#5a5e6c", 8))
        for k in range(8):
            c.drawCircle(x - w / 2 + 12 + k * (w - 24) / 7, yy, 5, fill("#9aa0ae"))
    c.drawLine(x, base - h * 1.4, x, base, stroke(OUTLINE, 6))
    if cross > 0:
        k1 = smooth(cross / 0.5); k2 = smooth((cross - 0.5) / 0.5)
        cx_, cy_ = x, base - h * 0.62
        red = "#c4182a"
        c.drawLine(cx_, cy_ - 90 * k1, cx_, cy_ - 90 + 180 * k1, stroke(red, 26)) if k1 > 0 else None
        if k2 > 0:
            c.drawLine(cx_ - 70, cy_ - 6, cx_ - 70 + 140 * k2, cy_ - 6, stroke(red, 26))
        for dx in (-8, 6, 18):  # drips
            if k1 > 0.6:
                c.drawLine(cx_ + dx, cy_ + 84 * k1, cx_ + dx, cy_ + 84 * k1 + 28 + 10 * math.sin(dx), stroke(red, 6))
    c.restore()
    for sx in (-1, 1):
        torch(c, x + sx * (w / 2 + 90), base - 150, 1.2, t, sx)


def siege_city(c, t, mode="dusk", walls_ok=True, fires=True, smoke=True):
    """outside view of the city wall from the enemy camp side: tower, wall, houses behind"""
    pal = dict(dusk=("#1b2250", "#7a5a80", "#f0a56e", 0.3), dawn=("#4a5a92", "#e0957a", "#ffe0a8", 0.1), night=("#03060f", "#0a1430", "#1c2c58", 0.85), grey=("#5a5f6a", "#8a8e98", "#c8c8c8", 0.1))[mode]
    sky(c, pal[0], pal[1], pal[2], 740)
    if mode == "night":
        stars(c, 6, 480, 80, 210, t); moon(c, 150, 200, 48, t)
    clouds(c, t, 240, 31, "#3a3050" if mode != "grey" else "#9a9ea8", 140, 6, 5, 1.4)
    # houses behind wall
    row_houses(c, 800, 41, pal[3], t, -60, 300, 500, ["#6a5a58", "#74605a", "#5a5a6a"])
    for tx in (60, 660):  # wall towers
        p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(tx - 70, 420, tx + 70, 920)); c.drawPath(p, fill(mix("#8a847a", "#0a0e22", pal[3] * 0.5))); texture(c, p, (0.05, 0.05), 3, tx, 0.55); c.drawPath(p, stroke(OUTLINE, 6))
        xx = tx - 70
        while xx < tx + 60:
            rr(c, xx + 4, 380, xx + 36, 424, mix("#8a847a", "#0a0e22", pal[3] * 0.5), 3, 5); xx += 46
        poly(c, [(tx - 84, 430), (tx, 270), (tx + 84, 430)], "#5a2a2a", 6)
        rr(c, tx - 16, 520, tx + 16, 600, "#16204a" if mode != "dusk" else "#ffcf7a", 8, 5)
    city_wall(c, 100, 620, 920, 300, t, 0.4 if not walls_ok else 0.0, pal[3], 5)
    ground(c, 920, "#4a4030", "#1a1408", 4, (0.02, 0.07), 0.5)
    if fires:
        for fx, fy, fs in ((100, 1030, 0.9), (350, 1060, 1.1), (610, 1020, 0.8)):
            campfire(c, fx, fy, fs, t, int(fx))
    tint(c, "#05081e", int(60 * pal[3]))


def city_inside_streets(c, t, mode="dusk", empty=True):
    pal = dict(dusk=("#1b2250", "#7a5a80", "#f0a56e", 0.3), dawn=("#4a5a92", "#e0957a", "#ffe0a8", 0.1), night=("#03060f", "#0a1430", "#1c2c58", 0.85))[mode]
    sky(c, pal[0], pal[1], pal[2], 700)
    row_houses(c, 900, 51, pal[3], t, -70, 340, 600, ["#6a5a58", "#74605a", "#5a5a6a"], "timber", lit=(mode != "dawn"))
    cobbles(c, 900, 13, mix("#4a4a5a", "#0a0e22", pal[3] * 0.4))
    for lx in (120, 600):
        lamppost(c, lx, 1030, t, 160 if mode != "dawn" else 40)
    if empty:  # abandoned: a stray barrel and a banner
        barrel(c, 520, 1120, 1.0); sack(c, 600, 1130, 0.9)
    tint(c, "#05081e", int(55 * pal[3]))


def starving_market(c, t):
    sky(c, "#4a4a5a", "#7a7a88", "#b8b0a8", 720)
    clouds(c, t, 230, 33, "#8a8a98", 150, 5, 6, 1.5)
    row_houses(c, 800, 61, 0.1, t, -70, 360, 620, ["#6a625a", "#5a5a62", "#6a5a52"], "timber", lit=False)
    cobbles(c, 800, 17, "#5a5a68")
    for i, (sx, col_) in enumerate(((10, "#6a3a3a"), (260, "#3a4a5a"), (500, "#5a4a2a"))):
        stall(c, sx, 960 + i * 8, 200, t, col_, i + 3)
    for sx in (110, 360, 600):  # empty crates / bare stall
        crate(c, sx + 70, 1120, 0.8, None, "#6a4a2a")
    c.drawRect(BIG, fill("#8a8a98", 40, blend=skia.BlendMode.kSoftLight))


def tunnel(c, t):
    c.drawRect(BIG, fill(None, shader=lin(0, -200, 0, 1500, [("#1a120c", 255, 0), ("#3a281a", 255, 0.5), ("#140c08", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-400, -600, W + 400, 1800), (0.03, 0.03), 4, 5, 0.65)
    # tunnel arch toward vanishing point
    for k in range(6):
        s = 1 - k * 0.15
        a = skia.Path(); a.moveTo(360 - 330 * s, 1080 - 120 * (1 - s)); a.lineTo(360 - 330 * s, 560 + 80 * (1 - s)); a.quadTo(360, 260 + 200 * (1 - s), 360 + 330 * s, 560 + 80 * (1 - s)); a.lineTo(360 + 330 * s, 1080 - 120 * (1 - s))
        c.drawPath(a, stroke("#6a4a2a", 18 * s)); c.drawPath(a, stroke(OUTLINE, 5, 200))
    c.drawPath(skia.Path.Polygon([(250, 930), (470, 930), (900, 1500), (-180, 1500)], True), fill("#2a1c10")); texture(c, skia.Path.Polygon([(250, 930), (470, 930), (900, 1500), (-180, 1500)], True), (0.02, 0.1), 3, 9, 0.5)
    for k in range(8):
        c.drawLine(340 + k * 6, 940, -100 + k * 120, 1400, stroke("#000000", 3, 70))
    for sx in (-1, 1):
        torch(c, 360 + sx * 300, 640, 1.4, t, sx); glow(c, 360 + sx * 300, 640, 340, "#ff9a3a", 120)
    glow(c, 360, 800, 160, "#9ad0ff", 120)  # light at the end
    tint(c, "#1a0a04", 50)


def enemy_camp(c, t, mode="dusk", rows=True, tents=True, fires=True):
    pal = dict(dusk=("#1b2250", "#7a5a80", "#f0a56e", 0.3), dawn=("#4a5a92", "#e0957a", "#ffe0a8", 0.1), noon=("#4a90d0", "#9acaf0", "#fff0c8", 0.0), night=("#03060f", "#0a1430", "#1c2c58", 0.85))[mode]
    sky(c, pal[0], pal[1], pal[2], 740)
    if mode == "night":
        stars(c, 6, 480, 80, 210, t); moon(c, 520, 190, 48, t)
    clouds(c, t, 250, 35, "#ffffff" if mode == "noon" else "#4a3a5a", 150, 7, 5, 1.4)
    forest_layer(c, 760, 5, 300, mix("#2a3a4a", "#10203a", pal[3]), t, 12)
    ground(c, 780, "#6a5a3a", "#2a2010", 7, (0.015, 0.06), 0.5)
    tents = [(80, 860, 220), (300, 840, 190), (520, 870, 240), (680, 845, 180), (190, 940, 260), (460, 960, 280)]
    for i, (tx, ty, tw) in enumerate(tents if tents else []):
        poly(c, [(tx - tw / 2, ty), (tx, ty - tw * 0.8), (tx + tw / 2, ty)], ["#7a2a2a", "#5a1c1c", "#8a3a2a"][i % 3], 6)
        c.drawLine(tx, ty - tw * 0.8, tx, ty - tw * 0.8 - 40, stroke(OUTLINE, 5)); poly(c, [(tx, ty - tw * 0.8 - 40), (tx + 40, ty - tw * 0.8 - 28), (tx, ty - tw * 0.8 - 16)], "#c4283a", 4)
        poly(c, [(tx - 26, ty), (tx, ty - tw * 0.36), (tx + 26, ty)], "#1a0e08", 4)
    for fx, fy, fs in (((140, 1050, 1.0), (380, 1090, 1.2), (620, 1050, 0.9)) if fires else ()):
        campfire(c, fx, fy, fs, t, int(fx))
    tint(c, "#05081e", int(55 * pal[3]))


def soldier_sil(c, x, y, s, color="#2a1414", spear=True, t=0, seed=0, flip=1):
    """tiny flat soldier (full body) for massed ranks; feet at (x,y), height ~ 120*s"""
    h = 120 * s
    c.save(); c.translate(x, 0); c.scale(flip, 1); c.translate(-x, 0)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 14 * s, y - 74 * s, 28 * s, 54 * s), 9 * s, 9 * s), fill(color)); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 14 * s, y - 74 * s, 28 * s, 54 * s), 9 * s, 9 * s), stroke(OUTLINE, 3 * s))
    for sx in (-1, 1):
        c.drawLine(x + 7 * sx * s, y - 22 * s, x + 7 * sx * s, y - 2 * s, stroke(OUTLINE, 11 * s)); c.drawLine(x + 7 * sx * s, y - 22 * s, x + 7 * sx * s, y - 2 * s, stroke(mix(color, "#000000", 0.4), 7 * s))
    c.drawCircle(x, y - 94 * s, 17 * s, fill("#f2f4fa")); c.drawCircle(x, y - 94 * s, 17 * s, stroke(OUTLINE, 3 * s))
    p = skia.Path(); p.moveTo(x - 18 * s, y - 94 * s); p.quadTo(x, y - 128 * s, x + 18 * s, y - 94 * s); p.close()
    c.drawPath(p, fill("#8a909e")); c.drawPath(p, stroke(OUTLINE, 3 * s))
    if spear:
        sw = 2.5 * math.sin(t * 1.5 + seed) * s
        c.drawLine(x + 22 * s, y, x + 22 * s + sw, y - 170 * s, stroke(OUTLINE, 6 * s)); c.drawLine(x + 22 * s, y, x + 22 * s + sw, y - 170 * s, stroke("#8a5a32", 3 * s))
        poly(c, [(x + 22 * s + sw - 6 * s, y - 166 * s), (x + 22 * s + sw, y - 192 * s), (x + 22 * s + sw + 6 * s, y - 166 * s)], "#c8ccd8", 2)
    c.restore()


def army(c, t, x0, x1, y0, rows, scale0, color="#5a1c1c", seed=1, step=46, turn_at=None, flip=1):
    """massed ranks: rows go back in depth (smaller + higher)"""
    r = random.Random(seed)
    for row in range(rows):
        s = scale0 * (1 - row * 0.09)
        y = y0 - row * 40 * scale0
        x = x0 - (row % 2) * step * s * 0.5
        while x < x1:
            fl = flip
            if turn_at is not None and t > turn_at + (row * 0.11 + ((x * 0.013) % 0.6)):
                fl = -flip
            soldier_sil(c, x + r.uniform(-3, 3), y + r.uniform(-2, 2), s, mix(color, "#000000", row * 0.06 + r.random() * 0.12), True, t, r.random() * 6, fl)
            x += step * s


def flag_pole(c, x, y, w, h, t, color="#7a1f1f", emblem="#e8c04a"):
    c.drawLine(x, y, x, y + 300, stroke(OUTLINE, 9)); c.drawLine(x, y, x, y + 300, stroke("#6a4a2a", 5))
    n = 14; top = []; bot = []
    for k in range(n + 1):
        f = k / n; wy = 8 * math.sin(t * 3 + f * 4) * f
        top.append((x + f * w, y + wy)); bot.append((x + f * w, y + h + wy))
    p = skia.Path(); p.moveTo(*top[0])
    for q in top[1:]:
        p.lineTo(*q)
    for q in reversed(bot):
        p.lineTo(*q)
    p.close(); c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, 5))
    mx, my = x + w * 0.5, y + h * 0.5 + 6 * math.sin(t * 3 + 2)
    c.drawCircle(mx, my, h * 0.22, fill(emblem)); c.drawCircle(mx, my, h * 0.22, stroke(OUTLINE, 4))


def paint_bucket(c, x, y, s, drip=0.0):
    p = skia.Path(); p.moveTo(x - 34 * s, y - 60 * s); p.lineTo(x + 34 * s, y - 60 * s); p.lineTo(x + 28 * s, y); p.lineTo(x - 28 * s, y); p.close()
    c.drawPath(p, fill("#8a6a4a")); c.drawPath(p, stroke(OUTLINE, 5))
    c.drawOval(skia.Rect.MakeLTRB(x - 34 * s, y - 68 * s, x + 34 * s, y - 52 * s), fill("#c4182a")); c.drawOval(skia.Rect.MakeLTRB(x - 34 * s, y - 68 * s, x + 34 * s, y - 52 * s), stroke(OUTLINE, 4))
    c.drawLine(x - 30 * s, y - 28 * s, x + 30 * s, y - 28 * s, stroke("#2a2a30", 5))
    q = skia.Path(); q.moveTo(x - 34 * s, y - 62 * s); q.quadTo(x, y - 130 * s, x + 34 * s, y - 62 * s); c.drawPath(q, stroke(OUTLINE, 4))
    if drip > 0:
        c.drawLine(x + 20 * s, y - 56 * s, x + 20 * s, y - 56 * s + 40 * drip * s, stroke("#c4182a", 6 * s))


def lantern_hand(c, x, y, s, t):
    c.drawLine(x, y, x, y + 22 * s, stroke(OUTLINE, 5 * s))
    lantern(c, x, y + 44 * s, 1.1 * s, "#ffcf7a", 200, 210)


def sword(c, x, y, s, ang=0, color="#c8ccd8"):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    poly(c, [(-7, -120), (0, -150), (7, -120), (7, 0), (-7, 0)], color, 4)
    c.drawLine(-22, 4, 22, 4, stroke(OUTLINE, 9)); c.drawLine(-22, 4, 22, 4, stroke("#d8b04a", 5))
    c.drawLine(0, 6, 0, 34, stroke(OUTLINE, 9)); c.drawLine(0, 6, 0, 34, stroke("#4a2a18", 5)); c.restore()


def scimitar(c, x, y, s, ang=0, color="#d8dce8"):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    p = skia.Path(); p.moveTo(-6, 0); p.cubicTo(-8, -70, 6, -120, 40, -150); p.cubicTo(24, -112, 20, -60, 8, 0); p.close()
    c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, 4))
    c.drawLine(-18, 4, 18, 4, stroke(OUTLINE, 9)); c.drawLine(-18, 4, 18, 4, stroke("#d8b04a", 5)); c.drawLine(0, 6, 0, 30, stroke(OUTLINE, 9)); c.drawLine(0, 6, 0, 30, stroke("#4a2a18", 5)); c.restore()


def cell_door_key(c, x, y, s):
    c.drawCircle(x, y, 14 * s, stroke(OUTLINE, 9 * s)); c.drawCircle(x, y, 14 * s, stroke("#d8b04a", 5 * s))
    c.drawLine(x + 14 * s, y, x + 70 * s, y, stroke(OUTLINE, 9 * s)); c.drawLine(x + 14 * s, y, x + 70 * s, y, stroke("#d8b04a", 5 * s))


def moon_glow(c, x, y, r):
    glow(c, x, y, r, "#cfe0ff", 80)


def cactus(c, x, base, s=1.0, color="#3a8a44"):
    def part(p):
        c.drawRRect(skia.RRect.MakeRectXY(p, 14 * s, 14 * s), fill(color)); c.drawRRect(skia.RRect.MakeRectXY(p, 14 * s, 14 * s), stroke(OUTLINE, 5))
    part(skia.Rect.MakeLTRB(x - 20 * s, base - 200 * s, x + 20 * s, base))
    part(skia.Rect.MakeLTRB(x - 70 * s, base - 150 * s, x - 36 * s, base - 100 * s)); part(skia.Rect.MakeLTRB(x - 70 * s, base - 130 * s, x - 20 * s, base - 100 * s))
    part(skia.Rect.MakeLTRB(x + 36 * s, base - 120 * s, x + 70 * s, base - 70 * s)); part(skia.Rect.MakeLTRB(x + 20 * s, base - 90 * s, x + 70 * s, base - 70 * s))
    for k in range(5):
        c.drawLine(x - 8 * s, base - 170 * s + k * 28 * s, x - 8 * s, base - 150 * s + k * 28 * s, stroke("#1a4a24", 3, 160))


def shrub(c, x, base, s=1.0, seed=0, color="#8a6a3a"):
    r = random.Random(seed)
    for k in range(9):
        a = -math.pi * (0.1 + 0.8 * k / 8)
        c.drawLine(x, base, x + math.cos(a) * r.uniform(40, 70) * s, base + math.sin(a) * r.uniform(40, 70) * s, stroke(OUTLINE, 6 * s))
        c.drawLine(x, base, x + math.cos(a) * 55 * s, base + math.sin(a) * 55 * s, stroke(color, 3 * s))


def skull(c, x, base, s=1.0):
    c.drawOval(skia.Rect.MakeXYWH(x - 26 * s, base - 40 * s, 52 * s, 40 * s), fill("#efe8d4")); c.drawOval(skia.Rect.MakeXYWH(x - 26 * s, base - 40 * s, 52 * s, 40 * s), stroke(OUTLINE, 4))
    for sx in (-1, 1):
        c.drawCircle(x + sx * 10 * s, base - 22 * s, 6 * s, fill("#2a2a30"))
    c.drawRect(skia.Rect.MakeLTRB(x - 10 * s, base - 8 * s, x + 10 * s, base + 4 * s), fill("#efe8d4")); c.drawRect(skia.Rect.MakeLTRB(x - 10 * s, base - 8 * s, x + 10 * s, base + 4 * s), stroke(OUTLINE, 3))
    c.drawLine(x + 30 * s, base - 4 * s, x + 80 * s, base - 14 * s, stroke(OUTLINE, 9 * s)); c.drawLine(x + 30 * s, base - 4 * s, x + 80 * s, base - 14 * s, stroke("#efe8d4", 5 * s))


def desert_props(c, t, mode):
    dim = "#7a8aa8" if mode == "night" else None
    rock(c, 60, 1160, 220, 120, mix("#8a6a50", "#101830", 0.7) if mode == "night" else "#9a7050", 3)
    rock(c, 690, 1190, 260, 150, mix("#8a6a50", "#101830", 0.7) if mode == "night" else "#8a6444", 5)
    cactus(c, 640, 960, 0.9, mix("#3a8a44", "#0a1830", 0.6) if mode == "night" else "#3a8a44")
    shrub(c, 90, 1000, 1.0, 1, mix("#8a6a3a", "#0a1830", 0.6) if mode == "night" else "#8a6a3a"); shrub(c, 560, 870, 0.6, 2, mix("#8a6a3a", "#0a1830", 0.6) if mode == "night" else "#8a6a3a")
    skull(c, 150, 1100, 0.9)


def wheel(c, x, y, r, rot=0.0):
    c.drawCircle(x, y, r, stroke(OUTLINE, 14)); c.drawCircle(x, y, r, stroke("#6a4a2a", 8))
    for k in range(8):
        a = rot + k * math.pi / 4
        c.drawLine(x, y, x + r * math.cos(a), y + r * math.sin(a), stroke(OUTLINE, 7)); c.drawLine(x, y, x + r * math.cos(a), y + r * math.sin(a), stroke("#8a5a32", 3))
    c.drawCircle(x, y, 10, fill("#3a3a40"))


def wagon(c, x, base, s=1.0, burn=0.0, t=0.0, goods=True):
    """cart with canopy ribs; burn 0..1 chars the wood and adds flames. (x,base) = ground under the middle"""
    c.save(); c.translate(x, base); c.scale(s, s)
    wood = mix("#a8743a", "#1a1410", burn * 0.85)
    wheel(c, -90, -70, 70); wheel(c, 100, -70, 70)
    rr(c, -170, -230, 170, -110, wood, 8, 6)
    for k in range(5):
        c.drawLine(-170 + k * 85, -226, -170 + k * 85, -114, stroke("#000000", 4, 70))
    for k in range(5):  # canopy ribs
        xx = -150 + k * 75
        q = skia.Path(); q.moveTo(xx, -230); q.quadTo(xx, -380, xx + 6, -300 if burn > 0.5 else -380); c.drawPath(q, stroke(OUTLINE, 9)); c.drawPath(q, stroke(mix("#8a5a32", "#1a1410", burn * 0.9), 5))
    if burn < 0.5:
        cp = skia.Path(); cp.moveTo(-170, -230); cp.quadTo(0, -420, 170, -230); cp.close(); c.drawPath(cp, fill(mix("#efe8d4", "#2a2a2a", burn * 1.6))); c.drawPath(cp, stroke(OUTLINE, 6))
    c.drawLine(170, -190, 250, -150, stroke(OUTLINE, 12)); c.drawLine(170, -190, 250, -150, stroke(wood, 6))
    c.restore()
    if burn > 0.2:
        for k in range(3):
            campfire(c, x - 90 * s + k * 90 * s, base - 200 * s, 1.5 * s * burn, t, k)
        for k in range(5):  # smoke
            ph = (t * 0.35 + k * 0.2) % 1.0
            c.drawOval(skia.Rect.MakeXYWH(x - 60 * s + k * 30 * s - 50 * ph * s, base - 300 * s - ph * 420 * s, 110 * s * (0.6 + ph), 80 * s * (0.6 + ph)), fill("#2a2a30", int(150 * (1 - ph)), blur=18))


def gate_front(c, t, cross=0.0, mode="dawn", glow_a=0.0):
    pal = dict(dusk=("#1b2250", "#7a5a80", "#f0a56e", 0.3), dawn=("#4a5a92", "#e0957a", "#ffe0a8", 0.1), night=("#03060f", "#0a1430", "#1c2c58", 0.85), noon=("#4a90d0", "#9acaf0", "#fff0c8", 0.0))[mode]
    sky(c, pal[0], pal[1], pal[2], 700)
    if mode == "night":
        stars(c, 6, 400, 70, 200, t); moon(c, 560, 180, 46, t)
    clouds(c, t, 230, 31, "#3a3050" if mode != "noon" else "#ffffff", 140, 6, 5, 1.4)
    row_houses(c, 520, 77, pal[3], t, -60, 200, 320, ["#6a5a58", "#74605a", "#5a5a6a"])
    for tx in (20, 700):
        p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(tx - 90, 330, tx + 90, 1000)); c.drawPath(p, fill(mix("#8a847a", "#0a0e22", pal[3] * 0.5))); texture(c, p, (0.05, 0.05), 3, tx, 0.55); c.drawPath(p, stroke(OUTLINE, 6))
        xx = tx - 90
        while xx < tx + 70:
            rr(c, xx + 4, 290, xx + 40, 334, mix("#8a847a", "#0a0e22", pal[3] * 0.5), 3, 5); xx += 48
        poly(c, [(tx - 104, 340), (tx, 170), (tx + 104, 340)], "#5a2a2a", 6)
    city_wall(c, -120, 840, 1000, 560, t, 0.0, pal[3], 5)
    gate(c, 360, 1000, 300, 380, t, cross, pal[3])
    if glow_a > 0 and cross > 0.9:
        glow(c, 360, 1000 - 380 * 0.62, 340, "#ff2a3a", int(130 * glow_a * (0.7 + 0.3 * math.sin(t * 5))))
    ground(c, 1000, "#4a4030", "#1a1408", 4, (0.02, 0.07), 0.5)
    tint(c, "#05081e", int(60 * pal[3]))


def wall_close(c, t, crack=0.0):
    c.drawRect(BIG, fill("#8a847a")); texture(c, skia.Rect.MakeLTRB(-400, -600, W + 400, 1800), (0.03, 0.04), 3, 5, 0.6)
    for row in range(-2, 18):
        y = row * 90
        c.drawLine(-100, y, 820, y, stroke("#000000", 5, 90))
        xx = -(row % 2) * 70
        while xx < 820:
            c.drawLine(xx, y, xx, y + 90, stroke("#000000", 5, 80)); xx += 140
    r = random.Random(9)
    for k in range(int(2 + crack * 7)):
        cx_, cy_ = r.uniform(80, 640), r.uniform(100, 500)
        q = skia.Path(); q.moveTo(cx_, cy_)
        for j in range(int(4 + crack * 8)):
            cx_ += r.uniform(-26, 26); cy_ += r.uniform(30, 60); q.lineTo(cx_, cy_)
        c.drawPath(q, stroke(OUTLINE, 11)); c.drawPath(q, stroke("#000000", 5))
    for k in range(14):  # falling grit
        ph = (t * 0.9 + k * 0.137) % 1.0
        c.drawCircle(60 + (k * 53) % 600, 120 + ph * 1000, 4 + (k % 3) * 2, fill("#5a5448", int(255 * (1 - ph))))
    tint(c, "#2a2418", 40)


def rampart(c, t, mode="dusk"):
    pal = dict(dusk=("#1b2250", "#7a5a80", "#f0a56e", 0.3), dawn=("#4a5a92", "#e0957a", "#ffe0a8", 0.1), noon=("#4a90d0", "#9acaf0", "#fff0c8", 0.0))[mode]
    sky(c, pal[0], pal[1], pal[2], 760); clouds(c, t, 240, 33, "#3a3050" if mode != "noon" else "#ffffff", 140, 6, 5, 1.4)
    forest_layer(c, 790, 5, 220, mix("#2a3a4a", "#10203a", pal[3]), t, 14)
    ground(c, 800, "#6a5a3a", "#2a2010", 7, (0.015, 0.06), 0.5)
    army(c, t, -20, 740, 880, 4, 0.34, "#6a1c1c", 3, 40)
    for fx in (120, 380, 600):
        campfire(c, fx, 930, 0.45, t, fx)
    rr(c, -40, 1040, 760, 1400, mix("#9a948a", "#0a0e22", pal[3] * 0.4), 0, 7); texture(c, skia.Rect.MakeLTRB(-40, 1040, 760, 1400), (0.04, 0.05), 3, 8, 0.55)
    xx = -20
    while xx < 740:
        rr(c, xx, 970, xx + 80, 1050, mix("#9a948a", "#0a0e22", pal[3] * 0.4), 4, 6); xx += 120
    for k in range(4):
        c.drawLine(-40, 1090 + k * 70, 760, 1090 + k * 70, stroke("#000000", 4, 70))
    tint(c, "#05081e", int(50 * pal[3]))


def gate_inside(c, t):
    c.drawRect(BIG, fill("#1a1410")); texture(c, skia.Rect.MakeLTRB(-400, -600, W + 400, 1800), (0.01, 0.1), 3, 5, 0.6)
    for k in range(-1, 8):
        c.drawLine(k * 110, -100, k * 110, 1500, stroke("#000000", 6, 140))
    for yy in (260, 760, 1160):
        c.drawLine(-40, yy, 760, yy, stroke("#2a2a30", 36)); c.drawLine(-40, yy, 760, yy, stroke("#4a4e5c", 20))
        for k in range(8):
            c.drawCircle(40 + k * 90, yy, 9, fill("#9aa0ae"))
    rr(c, -40, 640, 760, 720, "#5a3a22", 6, 8)  # crossbar
    texture(c, skia.Rect.MakeLTRB(-40, 640, 760, 720), (0.01, 0.12), 3, 7, 0.6)
    p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(300, 340, 420, 420), 24, 24)); c.drawPath(p, fill("#c8e0ff")); c.drawPath(p, stroke(OUTLINE, 9))
    glow(c, 360, 380, 400, "#ff5a5a", 90)
    for sx in (-1, 1):
        torch(c, 360 + sx * 300, 480, 1.4, t, sx); glow(c, 360 + sx * 300, 480, 320, "#ff9a3a", 110)
    ground(c, 1180, "#2a2218", "#0c0a06", 4)
    tint(c, "#1a0a04", 40)


def field(c, t, mode="dawn"):
    pal = dict(dusk=("#1b2250", "#7a5a80", "#f0a56e", 0.3), dawn=("#4a5a92", "#e0957a", "#ffe0a8", 0.1), noon=("#4a90d0", "#9acaf0", "#fff0c8", 0.0))[mode]
    sky(c, pal[0], pal[1], pal[2], 700); clouds(c, t, 240, 36, "#ffffff" if mode == "noon" else "#4a3a5a", 150, 7, 5, 1.4)
    forest_layer(c, 720, 5, 280, mix("#2a3a4a", "#10203a", pal[3]), t, 13)
    ground(c, 740, "#6a6a3a", "#2a2a10", 7, (0.015, 0.06), 0.5)
    for k in range(10):  # grass tufts
        shrub(c, 40 + k * 70, 900 + (k % 3) * 120, 0.5, k, "#8a8a4a")
    tint(c, "#05081e", int(40 * pal[3]))


def leaf(c, x, y, ang, s=1.0):
    c.save(); c.translate(x, y); c.rotate(ang)
    p = skia.Path(); p.moveTo(0, -12 * s); p.quadTo(10 * s, 0, 0, 12 * s); p.quadTo(-10 * s, 0, 0, -12 * s); c.drawPath(p, fill("#a8743a")); c.drawPath(p, stroke(OUTLINE, 2)); c.restore()
