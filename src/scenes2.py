"""Scenes + props for the Den Helder 1795 story (frozen harbour, tent, deck, Amsterdam, study, cards)."""
import math, random
import skia
import scenes as SC
from scenes import lin, rad, glow, texture, rect_path, sky, stars, clouds, moon, sea, ship, planks, lantern, vignette
from rig import col, fill, stroke, mix, OUTLINE

W, H = 720, 1280
KP = skia.BlendMode.kPlus
FRENCH = ("#2a4fa0", "#f4f4f4", "#c4283a")  # vertical
DUTCH = ("#c4283a", "#f4f4f4", "#2a4fa0")  # horizontal


# ------------------------------------------------------------------ props
def snow_caps(c, pts, w=10):
    for x, y in pts:
        c.drawOval(skia.Rect.MakeXYWH(x - w, y - w * 0.5, w * 2, w), fill("#f4f8ff"))


def icicles(c, x0, x1, y, seed, n=10, lmax=46, a=235):
    r = random.Random(seed)
    for i in range(n):
        x = x0 + (x1 - x0) * (i + r.random() * 0.6) / n
        l = r.uniform(lmax * 0.4, lmax)
        p = skia.Path(); p.moveTo(x - 5, y); p.lineTo(x + 5, y); p.lineTo(x + r.uniform(-1.5, 1.5), y + l); p.close()
        c.drawPath(p, fill("#cfeaff", a)); c.drawPath(p, stroke("#7fb4d8", 1.5, a))


def frozen_ship(c, x, y, s, t, night=0.5, seed=0, lit=True):
    ship(c, x, y, s, t * 0.05, "merchant", night=night, seed=seed, lit=lit)
    r = random.Random(seed + 40)
    for i in range(10):  # ice slabs wedged around the hull
        px = x + (i - 4.5) * 40 * s + r.uniform(-8, 8)
        py = y + 58 * s + r.uniform(-8, 8)
        w = r.uniform(44, 76) * s
        p = skia.Path(); p.moveTo(px - w, py + 14 * s); p.lineTo(px - w * 0.5, py - 12 * s); p.lineTo(px + w * 0.4, py - 18 * s); p.lineTo(px + w, py + 10 * s); p.close()
        c.drawPath(p, fill(mix("#e8f4ff", "#0b1020", night * 0.55))); c.drawPath(p, stroke("#6a9ac0", 3 * s))
    c.save(); c.translate(x, y); c.scale(s, s)
    snow_caps(c, [(-170 + k * 38, -52 + k * 0.6) for k in range(10)], 16)
    icicles(c, -150, 150, -20, seed, 9, 38)
    c.restore()


def cannon(c, x, y, s=1.0, ice=True, angle=-8):
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(angle)
    b = skia.Path(); b.moveTo(-170, -26); b.lineTo(120, -40); b.quadTo(160, -40, 168, -8); b.lineTo(168, 18); b.quadTo(160, 44, 120, 40); b.lineTo(-170, 30); b.quadTo(-190, 0, -170, -26); b.close()
    sh = skia.GradientShader.MakeLinear([(0, -42), (0, 44)], [col("#8a8f9c"), col("#3f4452"), col("#1f222c")], [0, 0.5, 1])
    c.drawPath(b, fill(None, shader=sh)); c.drawPath(b, stroke(OUTLINE, 7))
    for xx in (-120, 40, 130):
        c.drawLine(xx, -38, xx, 36, stroke(OUTLINE, 9)); c.drawLine(xx, -38, xx, 36, stroke("#9aa0ae", 4))
    c.drawCircle(176, 4, 18, fill("#14161c")); c.drawCircle(176, 4, 18, stroke(OUTLINE, 5))
    c.drawCircle(-80, -52, 8, fill("#14161c"))
    c.drawLine(-120, -30, 60, -34, stroke("#ffffff", 5, 90))
    c.restore()
    c.save(); c.translate(x, y); c.scale(s, s)
    for wx in (-70, 70):  # carriage + wheels
        c.drawCircle(wx, 62, 42, fill("#5a3f25")); c.drawCircle(wx, 62, 42, stroke(OUTLINE, 6)); c.drawCircle(wx, 62, 8, fill("#1a1208"))
        for k in range(6):
            a = k * math.pi / 3
            c.drawLine(wx, 62, wx + math.cos(a) * 38, 62 + math.sin(a) * 38, stroke(OUTLINE, 5))
    if ice:
        icicles(c, -160, 160, 40, 3, 8, 34)
        snow_caps(c, [(-100 + k * 60, -40 + k * 2) for k in range(4)], 22)
    c.restore()


def campfire(c, x, y, s, t, seed=0):
    glow(c, x, y - 10 * s, 150 * s, "#ff8a2a", 200)
    for i in range(3):  # flame tongues
        ph = t * 7 + i * 2.1 + seed
        h = (46 + 10 * math.sin(ph)) * s * (1 - 0.18 * abs(i - 1))
        xx = x + (i - 1) * 14 * s + 3 * math.sin(ph * 1.3)
        p = skia.Path(); p.moveTo(xx - 12 * s, y); p.cubicTo(xx - 14 * s, y - h * 0.5, xx + 3 * s * math.sin(ph), y - h * 0.8, xx, y - h)
        p.cubicTo(xx + 5 * s, y - h * 0.7, xx + 14 * s, y - h * 0.45, xx + 12 * s, y); p.close()
        c.drawPath(p, fill("#ff9a2a" if i != 1 else "#ffd24a"))
    c.drawLine(x - 24 * s, y + 4 * s, x + 20 * s, y - 2 * s, stroke("#3a2410", 9 * s)); c.drawLine(x - 18 * s, y - 2 * s, x + 24 * s, y + 4 * s, stroke("#2a1808", 9 * s))
    for k in range(3):  # sparks
        ph = (t * 0.9 + k * 0.37 + seed) % 1.0
        c.drawCircle(x + math.sin(ph * 9 + k) * 18 * s, y - 40 * s - ph * 90 * s, 2.2 * s, fill("#ffd28a", int(255 * (1 - ph))))


def flag(c, x, y, w, h, t, kind="dutch", pole=True, wave=1.0):
    """Waving tricolour with its pole at x,y (top of pole)."""
    cols = DUTCH if kind == "dutch" else FRENCH
    if pole:
        c.drawLine(x, y - 20, x, y + h * 3.2, stroke(OUTLINE, 10)); c.drawLine(x, y - 20, x, y + h * 3.2, stroke("#6a4a2a", 5))
        c.drawCircle(x, y - 22, 9, fill("#e8c04a"))
    n = 14
    for band in range(3):
        top, bot = [], []
        for i in range(n + 1):
            f = i / n
            off = math.sin(f * 5.5 - t * 5.0) * 9 * f * wave
            sag = 10 * f * wave
            top.append((x + f * w, y + band * h / 3 + off + sag))
            bot.append((x + f * w, y + (band + 1) * h / 3 + off + sag))
        p = skia.Path(); p.moveTo(*top[0])
        for pt in top[1:]:
            p.lineTo(*pt)
        for pt in reversed(bot):
            p.lineTo(*pt)
        p.close()
        cc = cols[band] if kind == "dutch" else cols[band]
        c.drawPath(p, fill(cc))
    # outline
    ol = skia.Path(); ol.moveTo(x, y)
    for i in range(1, n + 1):
        f = i / n; ol.lineTo(x + f * w, y + math.sin(f * 5.5 - t * 5.0) * 9 * f * wave + 10 * f * wave)
    for i in range(n, -1, -1):
        f = i / n; ol.lineTo(x + f * w, y + h + math.sin(f * 5.5 - t * 5.0) * 9 * f * wave + 10 * f * wave)
    ol.close()
    c.drawPath(ol, stroke(OUTLINE, 5))
    # shade stripes for cloth feel
    c.save(); c.clipPath(ol, True)
    for i in range(6):
        xx = x + (i + 0.5) * w / 6 + math.sin(t * 5 - i) * 4
        c.drawRect(skia.Rect.MakeLTRB(xx - 6, y - 20, xx + 6, y + h + 30), fill("#000000", 22 + 10 * (i % 2)))
    c.restore()


def french_flag_vertical(c, x, y, w, h, t, wave=1.0):
    n = 14
    for band in range(3):
        top, bot = [], []
        for i in range(n + 1):
            f = i / n
            off = math.sin(f * 5.5 - t * 5.0) * 9 * f * wave
            top.append((x + (band + f * 0) * w / 3 + 0, 0))
        # draw each band as a wavy quad
        x0, x1 = x + band * w / 3, x + (band + 1) * w / 3
        p = skia.Path(); p.moveTo(x0, y + math.sin((band) * 1.4 - t * 5) * 6)
        p.lineTo(x1, y + math.sin((band + 1) * 1.4 - t * 5) * 6)
        p.lineTo(x1, y + h + math.sin((band + 1) * 1.4 - t * 5) * 6); p.lineTo(x0, y + h + math.sin(band * 1.4 - t * 5) * 6); p.close()
        c.drawPath(p, fill(FRENCH[band])); c.drawPath(p, stroke(OUTLINE, 4))


def scroll(c, x, y, s, t, text_lines=True, open_=1.0, stamp=False):
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(math.sin(t * 1.2) * 1.2)
    w, h = 300 * open_, 420
    p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-w / 2, -h / 2, w / 2, h / 2), 14, 14))
    sh = skia.GradientShader.MakeLinear([(-w / 2, 0), (w / 2, 0)], [col("#d8c08a"), col("#f2e3b8"), col("#d8c08a")], [0, 0.5, 1])
    c.drawPath(p, fill(None, shader=sh)); texture(c, p, (0.02, 0.02), 3, 5, 0.5)
    c.drawPath(p, stroke(OUTLINE, 6))
    for yy in (-h / 2 - 4, h / 2 + 4):
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-w / 2 - 14, yy - 14, w / 2 + 14, yy + 14), 14, 14), fill("#b88a44"))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-w / 2 - 14, yy - 14, w / 2 + 14, yy + 14), 14, 14), stroke(OUTLINE, 5))
    if text_lines:
        r = random.Random(4)
        for i in range(9):
            lw = w * r.uniform(0.55, 0.85)
            c.drawLine(-lw / 2, -h / 2 + 50 + i * 36, lw / 2, -h / 2 + 50 + i * 36, stroke("#5a4a30", 7, 190))
    c.restore()


def breath(c, x, y, t, s=1.0, seed=0):
    """cold breath puffs drifting up-forward from the mouth."""
    for k in range(3):
        ph = (t * 0.55 + k / 3 + seed) % 1.0
        c.drawCircle(x + ph * 60 * s + k * 3, y - ph * 40 * s, (10 + ph * 28) * s, fill("#eaf4ff", int(150 * (1 - ph)), blur=6 * s))


# ------------------------------------------------------------------ ice + sky
def ice_field(c, t, y0, y1, night=0.5, seed=1, cracks=True):
    top, bot = mix("#cfe6f5", "#0d1d38", night * 0.9), mix("#f2f9ff", "#1b3258", night * 0.85)
    c.drawRect(skia.Rect.MakeLTRB(-300, y0, W + 300, y1), fill(None, shader=lin(0, y0, 0, y1, [(top, 255, 0), (bot, 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-300, y0, W + 300, y1), (0.006, 0.05), 3, seed, 0.5)
    if cracks:
        r = random.Random(seed + 5)
        for i in range(16):
            x0 = r.uniform(-100, W + 100); yy = r.uniform(y0 + 10, y1 - 10)
            f = (yy - y0) / max(1, (y1 - y0))
            p = skia.Path(); p.moveTo(x0, yy)
            for k in range(5):
                x0 += r.uniform(-60, 60) * (0.3 + f); yy += r.uniform(-10, 18) * (0.4 + f)
                p.lineTo(x0, yy)
            c.drawPath(p, stroke(mix("#6a9ac0", "#0b1630", night * 0.7), 2 + 3 * f, 200))
            c.drawPath(p, stroke("#ffffff", 1, int(80 * (1 - night * 0.6))))
    r = random.Random(seed)
    for i in range(30):  # twinkles
        x, y = r.uniform(0, W), r.uniform(y0, y1)
        a = max(0, math.sin(t * 3 + i * 1.7))
        c.drawCircle(x, y, 1.5 + 2 * a, fill("#ffffff", int(230 * a), blend=KP))


def dunes(c, y, color, seed, amp=60, a=255, snow=True):
    r = random.Random(seed)
    p = skia.Path(); p.moveTo(-300, y + 400); p.lineTo(-300, y)
    x = -300
    while x < W + 300:
        x += r.uniform(80, 170)
        p.quadTo(x - 60, y - r.uniform(amp * 0.3, amp), x, y + r.uniform(-10, 20))
    p.lineTo(W + 300, y + 400); p.close()
    c.drawPath(p, fill(color, a))
    if snow:
        c.save(); c.clipPath(p, True)
        c.drawRect(skia.Rect.MakeLTRB(-300, y - amp - 20, W + 300, y + 40), fill("#e8f2ff", 90))
        c.restore()
    return p


def ice_harbor(c, t, mode="dusk", ships=5, fires=False, shift=0.0, closeship=False):
    pal = dict(dusk=("#1b2a55", "#7a5f8f", "#f0a56e", 0.25), night=("#040815", "#0b1634", "#1d3466", 0.8), dawn=("#3b4f8a", "#e9a07a", "#ffd9a0", 0.0))[mode]
    night = pal[3]
    sky(c, pal[0], pal[1], pal[2], 700)
    if mode == "night":
        stars(c, 5, 420, 80, 220, t); moon(c, 540, 190, 50, t)
        clouds(c, t, 200, 22, "#0b1426", 200, 8, 5, 1.2)
    elif mode == "dusk":
        stars(c, 9, 260, 25, 150, t)
        clouds(c, t, 260, 12, "#2c2748", 190, 10, 6, 1.4)
        c.drawCircle(560, 640, 70, fill("#ffe0a8", 230)); glow(c, 560, 640, 420, "#ffb870", 190)
    else:
        c.drawCircle(360, 720, 130, fill("#fff1c8")); glow(c, 360, 720, 620, "#ffd28a", 220)
        clouds(c, t, 250, 8, "#f3c9a8", 150, 6, 5, 1.3)
    dunes(c, 690, mix("#2a3358", "#0a1020", night), 3, 40, 255)
    ice_field(c, t, 690, 1700, night, seed=2)
    layout = [(90, 742, 0.26), (250, 748, 0.28), (420, 744, 0.27), (600, 750, 0.3), (170, 800, 0.4), (540, 810, 0.44), (360, 880, 0.6), (80, 930, 0.7), (650, 950, 0.78)]
    order = [0, 3, 1, 2, 4, 5, 6, 7, 8][:ships + 3]
    for i, (sx, sy, ss_) in enumerate(sorted([layout[k] for k in order], key=lambda v: v[1])):
        frozen_ship(c, sx + shift, sy, ss_, t, night * 0.8 + 0.1, i)
    if fires:
        for i, fx in enumerate((60, 190, 330, 470, 640)):
            campfire(c, fx, 705 + (i % 2) * 8, 0.55, t, i)
    snow = skia.Paint(); c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill(mix("#0a1a40", "#ffcf9a", 0.0 if mode != "dawn" else 0.5), 40 if mode != "dawn" else 20, blend=skia.BlendMode.kMultiply))


def far_shore(c, t, seed=3):
    """night view: dunes + campfires + soldier silhouettes, for POV from the ship."""
    sky(c, "#03060f", "#0a1430", "#1c2c58", 760)
    stars(c, 8, 500, 90, 230, t); moon(c, 150, 220, 44, t)
    dunes(c, 740, "#101a34", seed, 50)
    ice_field(c, t, 770, 1700, 0.85, seed=4, cracks=False)
    for i, (fx, fy, fs) in enumerate(((120, 740, 0.9), (310, 735, 0.7), (520, 745, 1.0), (650, 735, 0.6), (420, 730, 0.5))):
        campfire(c, fx, fy, fs, t, i)
        for k in range(2):  # sitting soldier silhouettes
            sx = fx + (k * 2 - 1) * 46 * fs
            c.drawOval(skia.Rect.MakeXYWH(sx - 9 * fs, fy - 22 * fs, 18 * fs, 18 * fs), fill("#07080d"))
            c.drawOval(skia.Rect.MakeXYWH(sx - 14 * fs, fy - 8 * fs, 28 * fs, 30 * fs), fill("#07080d"))
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#050a22", 50, blend=skia.BlendMode.kMultiply))


# ------------------------------------------------------------------ interiors / deck
def deck_night(c, t, cannon_on=True, lamp=True, snowy=True):
    sky(c, "#02040a", "#08101e", "#16263d", 640)
    stars(c, 6, 380, 60, 200, t)
    dunes(c, 600, "#0d1730", 4, 40)
    ice_field(c, t, 620, 790, 0.9, seed=7, cracks=False)
    for sx, sy, ss_ in ((520, 650, 0.3), (120, 640, 0.26)):
        frozen_ship(c, sx, sy, ss_, t, 0.85, int(sx))
    for fx in (90, 250, 470, 640):
        campfire(c, fx, 612, 0.4, t, fx)
    planks(c, 790, 1700, "#3b2a1c", 12, glowc=(150, 840, 420, "#ffb050"))
    if snowy:
        r = random.Random(11)
        for i in range(10):
            x, y = r.uniform(-50, W), r.uniform(840, 1500)
            c.drawOval(skia.Rect.MakeXYWH(x, y, r.uniform(40, 120), r.uniform(8, 20)), fill("#e8f2ff", 150, blur=3))
    # rail along the back
    c.drawRect(skia.Rect.MakeLTRB(-50, 760, W + 50, 800), fill("#2a1d12")); c.drawRect(skia.Rect.MakeLTRB(-50, 760, W + 50, 800), stroke(OUTLINE, 5))
    for k in range(9):
        px = -20 + k * 90
        c.drawRect(skia.Rect.MakeLTRB(px, 690, px + 18, 790), fill("#3a2a1a")); c.drawRect(skia.Rect.MakeLTRB(px, 690, px + 18, 790), stroke(OUTLINE, 4))
    snow_caps(c, [(-20 + k * 90 + 9, 690) for k in range(9)], 14)
    icicles(c, -20, W + 20, 800, 21, 22, 40)
    # mast + rigging
    c.drawRect(skia.Rect.MakeLTRB(60, -50, 120, 1050), fill("#2a1d12")); c.drawRect(skia.Rect.MakeLTRB(60, -50, 120, 1050), stroke(OUTLINE, 5))
    texture(c, rect_path(60, -50, 120, 1050), (0.1, 0.01), 3, 17, 0.6)
    for k in range(6):
        c.drawLine(90, 100 + k * 22, 700, 770 + (k % 2) * 20, stroke("#120b06", 3, 190))
    if lamp:
        sw = math.sin(t * 1.3) * 8
        c.drawLine(300, -50, 300 + sw, 250, stroke(OUTLINE, 6))
        lantern(c, 300 + sw, 270, 1.7, "#ffb050", 300, 230)
    if cannon_on:
        cannon(c, 560, 1010, 1.0)
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#0a0e22", 50, blend=skia.BlendMode.kMultiply))


def tent(c, t):
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 300, 1700), fill(None, shader=lin(0, 0, 0, 1280, [("#a58b63", 255, 0), ("#d4b887", 255, 0.5), ("#8a7048", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-300, -400, W + 300, 1700), (0.02, 0.02), 3, 31, 0.5)
    for k in range(-1, 8):  # canvas seams in perspective
        c.drawLine(360 + (k - 3) * 40, -100, 360 + (k - 3) * 170, 1280, stroke("#5a452a", 4, 110))
    c.drawRect(skia.Rect.MakeLTRB(340, -100, 380, 900), fill("#4a3320")); c.drawRect(skia.Rect.MakeLTRB(340, -100, 380, 900), stroke(OUTLINE, 5))
    c.drawRect(skia.Rect.MakeLTRB(-300, 960, W + 300, 1700), fill(None, shader=lin(0, 960, 0, 1700, [("#5a4630", 255, 0), ("#3a2c1c", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-300, 960, W + 300, 1700), (0.01, 0.06), 3, 14, 0.5)
    french_flag_vertical(c, 40, 420, 120, 190, t, 1.0)
    c.drawRect(skia.Rect.MakeLTRB(46, 410, 54, 1000), fill("#4a3320"))
    # table with map
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(90, 930, 700, 1010), 10, 10), fill("#6a4a2e")); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(90, 930, 700, 1010), 10, 10), stroke(OUTLINE, 5))
    mp = skia.Path(); mp.moveTo(150, 930); mp.lineTo(640, 930); mp.lineTo(610, 890); mp.lineTo(180, 890); mp.close()
    c.drawPath(mp, fill("#ecdcb0")); c.drawPath(mp, stroke(OUTLINE, 4))
    c.drawLine(200, 910, 330, 900, stroke("#2a4fa0", 6)); c.drawLine(330, 900, 470, 912, stroke("#2a4fa0", 6)); c.drawLine(470, 912, 560, 902, stroke("#c4283a", 6))
    c.drawCircle(560, 902, 9, fill("#c4283a"))
    for cx_ in (110, 650):
        c.drawRect(skia.Rect.MakeLTRB(cx_ - 8, 860, cx_ + 8, 930), fill("#f2e8c8")); c.drawRect(skia.Rect.MakeLTRB(cx_ - 8, 860, cx_ + 8, 930), stroke(OUTLINE, 3))
        fl = 1 + 0.12 * math.sin(t * 9 + cx_)
        p = skia.Path(); p.moveTo(cx_, 825); p.quadTo(cx_ + 10, 850, cx_, 860); p.quadTo(cx_ - 10, 850, cx_, 825)
        c.drawPath(p, fill("#ffd24a")); glow(c, cx_, 850, 220 * fl, "#ffb050", 190)
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#3a2008", 40, blend=skia.BlendMode.kMultiply))


def amsterdam(c, t):
    sky(c, "#1b2a55", "#7a6a96", "#f0b08a", 700)
    clouds(c, t, 240, 15, "#3a3358", 170, 8, 6, 1.3)
    r = random.Random(7)
    x = -40
    cols_ = ["#8a4a3a", "#b0674a", "#6a5a4a", "#9a5a40", "#7a4a44", "#a8724a"]
    while x < W + 60:  # gabled canal houses
        w = r.choice([150, 180, 210]); h = r.choice([520, 600, 680, 760]); col_ = r.choice(cols_)
        base = 880
        p = skia.Path(); p.moveTo(x, base); p.lineTo(x, base - h + 70)
        steps = 3
        for k in range(steps):
            p.lineTo(x + w * (0.15 + k * 0.1), base - h + 70 - k * 22); p.lineTo(x + w * (0.15 + k * 0.1), base - h + 48 - k * 22) if False else None
        p.lineTo(x + w * 0.5, base - h); p.lineTo(x + w, base - h + 70); p.lineTo(x + w, base); p.close()
        c.drawPath(p, fill(col_)); texture(c, p, (0.05, 0.05), 3, int(x) % 9 + 1, 0.4); c.drawPath(p, stroke(OUTLINE, 5))
        for ry in range(3):
            for rx in range(2):
                wx, wy = x + w * (0.22 + rx * 0.4), base - h + 150 + ry * 130
                c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(wx, wy, w * 0.22, 80), 8, 8), fill("#ffd98a" if (rx + ry + int(x)) % 3 else "#2a3550"))
                glow(c, wx + w * 0.11, wy + 40, 60, "#ffcf7a", 90)
                c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(wx, wy, w * 0.22, 80), 8, 8), stroke(OUTLINE, 4))
        c.drawPath(skia.Path.Line((x + 4, base - h + 70), (x + w - 4, base - h + 70)), stroke("#f2f8ff", 8, 220))
        x += w
    c.drawRect(skia.Rect.MakeLTRB(-300, 880, W + 300, 1700), fill(None, shader=lin(0, 880, 0, 1700, [("#8a97b0", 255, 0), ("#d6e0f0", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-300, 880, W + 300, 1700), (0.02, 0.05), 3, 12, 0.5)
    for i in range(20):  # cobbles
        c.drawLine(-100 + i * 60, 900, -400 + i * 120, 1700, stroke("#5a6680", 3, 90))
    flag(c, 590, 330, 110, 70, t, "french" if False else "dutch", True, 1.0)
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#1a1a44", 45, blend=skia.BlendMode.kMultiply))


def study(c, t):
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 300, 1700), fill(None, shader=lin(0, 0, 0, 1280, [("#4a3426", 255, 0), ("#6a4a34", 255, 0.6), ("#2e2018", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-300, -400, W + 300, 1700), (0.02, 0.04), 3, 41, 0.45)
    r = random.Random(9)
    for sy in (120, 330, 540):  # shelves with books
        c.drawRect(skia.Rect.MakeLTRB(-20, sy + 140, W + 20, sy + 160), fill("#2e1c10")); c.drawRect(skia.Rect.MakeLTRB(-20, sy + 140, W + 20, sy + 160), stroke(OUTLINE, 4))
        x = -10
        while x < W:
            bw = r.randint(22, 44); bh = r.randint(90, 136)
            cc = r.choice(["#8a2a30", "#2a4a7a", "#3a6a4a", "#a8782a", "#5a3a6a", "#7a5a3a"])
            c.drawRect(skia.Rect.MakeLTRB(x, sy + 140 - bh, x + bw, sy + 140), fill(cc)); c.drawRect(skia.Rect.MakeLTRB(x, sy + 140 - bh, x + bw, sy + 140), stroke(OUTLINE, 3))
            c.drawLine(x + 5, sy + 140 - bh + 18, x + bw - 5, sy + 140 - bh + 18, stroke("#e8c04a", 3))
            x += bw
    # window with snow
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(470, 150, 680, 520), 90, 90), fill("#12204a"))
    for i in range(24):
        sx_, sy_ = 480 + (i * 53 + t * 40) % 190, 160 + (i * 97 + t * 60) % 340
        c.drawCircle(sx_, sy_, 2.5, fill("#ffffff", 220))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(470, 150, 680, 520), 90, 90), stroke("#2a1c10", 12)); c.drawLine(575, 150, 575, 520, stroke("#2a1c10", 8)); c.drawLine(470, 330, 680, 330, stroke("#2a1c10", 8))
    # floor/rug + desk
    c.drawRect(skia.Rect.MakeLTRB(-300, 1000, W + 300, 1700), fill("#3a2616"))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-40, 1040, 760, 1400), 30, 30), fill("#7a2a2e")); texture(c, rect_path(-40, 1040, 760, 1400), (0.05, 0.05), 3, 8, 0.5)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-40, 1040, 760, 1400), 30, 30), stroke("#e8c04a", 8))
    c.drawRect(skia.Rect.MakeLTRB(-40, 920, W + 40, 1010), fill("#5a3a22")); c.drawRect(skia.Rect.MakeLTRB(-40, 920, W + 40, 1010), stroke(OUTLINE, 5))
    texture(c, rect_path(-40, 920, W + 40, 1010), (0.005, 0.1), 3, 22, 0.5)
    # globe, candle
    c.drawCircle(120, 860, 52, fill("#3a6a9a")); c.drawCircle(120, 860, 52, stroke(OUTLINE, 5)); c.drawRect(skia.Rect.MakeLTRB(108, 910, 132, 925), fill("#a8782a"))
    c.drawOval(skia.Rect.MakeXYWH(95, 840, 50, 26), fill("#4a8a4a", 200))
    c.drawRect(skia.Rect.MakeLTRB(612, 870, 640, 925), fill("#f2e8c8")); c.drawRect(skia.Rect.MakeLTRB(612, 870, 640, 925), stroke(OUTLINE, 4))
    p = skia.Path(); p.moveTo(626, 835); p.quadTo(644, 862, 626, 870); p.quadTo(608, 862, 626, 835); c.drawPath(p, fill("#ffd24a"))
    glow(c, 626, 860, 360 * (1 + 0.05 * math.sin(t * 8)), "#ffb050", 210)
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#2a1408", 35, blend=skia.BlendMode.kMultiply))


def book_scene(c, t, bookyr="1819"):
    """desk close-up: big old book, quill."""
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 300, 1700), fill(None, shader=lin(0, 0, 0, 1280, [("#3a2616", 255, 0), ("#6a4a2e", 255, 1)])))
    texture(c, skia.Rect.MakeLTRB(-300, -400, W + 300, 1700), (0.005, 0.08), 3, 22, 0.6)
    glow(c, 360, 500, 700, "#ffb050", 120)
    for sx in (-1, 1):  # pages
        p = skia.Path(); p.moveTo(360, 380); p.lineTo(360 + sx * 330, 400 + 0); p.lineTo(360 + sx * 320, 900); p.lineTo(360, 880); p.close()
        sh = skia.GradientShader.MakeLinear([(360, 0), (360 + sx * 330, 0)], [col("#cdb98a"), col("#f4e8c4")], [0, 1])
        c.drawPath(p, fill(None, shader=sh)); c.drawPath(p, stroke(OUTLINE, 6))
        rr = random.Random(3 + sx)
        for i in range(12):
            lw = rr.uniform(160, 270)
            c.drawLine(360 + sx * 30, 440 + i * 34, 360 + sx * (30 + lw), 440 + i * 34 + sx * 2, stroke("#4a3a24", 6, 190))
    c.drawLine(360, 380, 360, 880, stroke(OUTLINE, 8))
    # quill
    c.save(); c.translate(560 + math.sin(t * 2) * 6, 1000); c.rotate(-30)
    p = skia.Path(); p.moveTo(0, 0); p.quadTo(110, -230, 150, -430); p.quadTo(60, -250, 0, 0); c.drawPath(p, fill("#f2f0e6")); c.drawPath(p, stroke(OUTLINE, 5))
    c.restore()


# ------------------------------------------------------------------ cards
def card_bg(c, t, style="ice"):
    base, ray, mid = dict(ice=("#2a7fc4", "#4aa8e8", "#d8f0ff"), red=("#b02a30", "#d84a3a", "#ffd8c0"), gold=("#e08a1c", "#ffb13a", "#ffe08a"), night=("#142a5a", "#1f3c7c", "#7aa8ff"))[style]
    c.drawRect(skia.Rect.MakeWH(W, H), fill(base))
    n = 22
    for i in range(n):
        a0 = (i / n) * 2 * math.pi + t * 0.1
        a1 = a0 + math.pi / n
        p = skia.Path(); p.moveTo(360, 640); p.lineTo(360 + 1500 * math.cos(a0), 640 + 1500 * math.sin(a0)); p.lineTo(360 + 1500 * math.cos(a1), 640 + 1500 * math.sin(a1)); p.close()
        c.drawPath(p, fill(ray))
    c.drawRect(skia.Rect.MakeWH(W, H), fill(None, shader=rad(360, 640, 900, [(mid, 150, 0), (mid, 0, 0.6), ("#000000", 90, 1)])))


def draw_text(c, text, x, y, font, color="#ffffff", sw=18, scale=1.0, shadow=True):
    wd = font.measureText(text)
    c.save(); c.translate(x, y); c.scale(scale, scale)
    ost = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=sw); ost.setColor(col("#1b1b26")); ost.setStrokeJoin(skia.Paint.kRound_Join)
    if shadow:
        c.drawString(text, -wd / 2 + 5, 11, font, fill("#000000", 120))
    c.drawString(text, -wd / 2, 0, font, ost)
    c.drawString(text, -wd / 2, 0, font, fill(color))
    c.restore()


def hoof_scene(c, t, wrap=0.0):
    """close-up of a hoof on ice; cloth strips wrap round it as wrap goes 0 -> 1."""
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 300, 1700), fill(None, shader=lin(0, 0, 0, 1280, [("#1b2a55", 255, 0), ("#3a4a7a", 255, 0.45), ("#8fb4d8", 255, 0.5), ("#dff0ff", 255, 1)])))
    ice_field(c, t, 640, 1700, 0.45, seed=9)
    glow(c, 360, 600, 500, "#9ac4ff", 70)
    # fetlock/leg
    leg = skia.Path(); leg.moveTo(300, -100); leg.lineTo(420, -100); leg.lineTo(440, 640); leg.lineTo(280, 640); leg.close()
    sh = skia.GradientShader.MakeLinear([(280, 0), (440, 0)], [col("#6a4026"), col("#8a5a3a"), col("#5a3420")], [0, 0.5, 1])
    c.drawPath(leg, fill(None, shader=sh)); c.drawPath(leg, stroke(OUTLINE, 9))
    hoof = skia.Path(); hoof.moveTo(268, 640); hoof.lineTo(452, 640); hoof.lineTo(490, 860); hoof.quadTo(360, 900, 230, 860); hoof.close()
    c.drawPath(hoof, fill("#22222a")); c.drawPath(hoof, stroke(OUTLINE, 9)); c.drawLine(300, 700, 330, 840, stroke("#ffffff", 8, 60))
    n = 7
    for i in range(n):  # cloth bands wrapping up from the hoof
        if wrap > i / n:
            f = min(1.0, (wrap - i / n) * n)
            yy = 850 - i * 48
            ww = 220 - i * 9
            band = skia.Path(); band.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(360 - ww / 2 - (1 - f) * 200, yy - 26, 360 + ww / 2 + (1 - f) * 200, yy + 26), 14, 14))
            c.save(); c.translate(0, 0); c.rotate(-4 + (i % 2) * 8, 360, yy)
            c.drawPath(band, fill("#e9e2d0" if i % 2 else "#d8cfb4")); c.drawPath(band, stroke(OUTLINE, 6))
            c.drawLine(360 - ww / 2, yy - 6, 360 + ww / 2, yy - 6, stroke("#b8ad90", 4))
            c.restore()
    # drifting snow dust
    for k in range(14):
        ph = (t * 0.2 + k * 0.173) % 1.0
        c.drawCircle((k * 97) % 720, 400 + ph * 900, 3 + (k % 3), fill("#ffffff", 180))


def flag_scene(c, t, mode="dawn"):
    sky(c, "#3b4f8a", "#e9a07a", "#ffd9a0", 1000)
    c.drawCircle(540, 1000, 130, fill("#fff1c8")); glow(c, 540, 1000, 680, "#ffd28a", 220)
    clouds(c, t, 400, 9, "#f3c9a8", 150, 6, 5, 1.4)
    # mast top + yard
    c.drawRect(skia.Rect.MakeLTRB(80, -100, 130, 1500), fill("#3a281a")); c.drawRect(skia.Rect.MakeLTRB(80, -100, 130, 1500), stroke(OUTLINE, 6))
    texture(c, rect_path(80, -100, 130, 1500), (0.1, 0.01), 3, 17, 0.6)
    c.drawLine(105, 200, 105, 1400, stroke("#ffffff", 0, 0))
    flag(c, 130, 260, 460, 310, t, "dutch", False, 1.6)
    icicles(c, 80, 130, 120, 5, 4, 40)
    for k in range(6):
        c.drawLine(105, 120 + k * 30, 700, 900 + k * 40, stroke("#120b06", 3, 150))


def question_card(c, t):
    card_bg(c, t, "night")


# ------------------------------------------------------------------ screen-space
def snow_overlay(c, t, n=110, wind=60, a=200, seed=1):
    r = random.Random(seed)
    for i in range(n):
        z = r.random()
        x0, y0 = r.uniform(0, W + 200), r.uniform(0, H)
        sp = 90 + 220 * z
        x = (x0 - t * (wind * (0.4 + z)) + math.sin(t * 1.3 + i) * 12) % (W + 100)
        y = (y0 + t * sp) % (H + 40) - 20
        c.drawCircle(x, y, 1.2 + 3.4 * z, fill("#ffffff", int(a * (0.45 + 0.55 * z))))
