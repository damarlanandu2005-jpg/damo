"""Shot-writing helpers for the T-series (bright, fast cuts, big props on payoff beats)."""
import math, random
import skia
import engine as E
import rig_t  # noqa: F401  (registers cast)
import scenes4 as S4
from engine import A, cam, holds, exclaim, label, flash, tint_overlay
from rig import fill, stroke, mix, OUTLINE, smooth, draw_character, SPECS
import render as R
from render import Actor, state
from scenes3 import rr, poly
from scenes2 import draw_text
import tcommon

caption = tcommon.make_caption()
MUSIC = dict(bpm=104, wind=-60, gain=-17, semi=0)


def S(fn, *a, **k):
    return lambda c, t: fn(c, t, *a, **k)


def P(fn, *a, **k):
    """static prop extra: fn(c, *a, **k)"""
    return lambda c, t, gt, f: fn(c, *a, **k)


def PT(fn, *a, **k):
    """static prop extra that also gets time: fn(c, *a, t=t)"""
    return lambda c, t, gt, f: fn(c, *a, t=t, **k)


def MV(fn, x0, x1, y, *a, bob=0.0, bobf=7.0, ease=False, **k):
    """prop moving x0->x1 over the shot"""
    def draw(c, t, gt, f):
        ff = smooth(f) if ease else f
        fn(c, x0 + (x1 - x0) * ff, y, *a, bob=bob * math.sin(gt * bobf), **k)
    return draw


def K(z0=1.0, z1=1.06, x0=360, x1=360, y0=780, y1=800):
    return cam(z0, z1, (x0, y0), (x1, y1))


def act(spec, x, h, expr="neutral", arms="down", seed=1, flip=1, talk=None, y=1260, **kw):
    return A(spec, x, y, h, expr, arms, seed, None, flip=flip, talk=talk, **kw)


def ride(spec, x0, x1, y, h, expr="grin", arms="cheer", seed=1, flip=1, bob=0.0, bobf=7.0):
    """character standing on a moving prop"""
    HH = E.real_h(h)
    ac = Actor(spec, 0, 0, 1, [(0, state(expr, arms), False)], seed=seed)

    def draw(c, t, gt, f):
        X = x0 + (x1 - x0) * f; yy = y + bob * math.sin(gt * bobf)
        draw_character(c, spec, ac.pose(t, gt, 0.0), X, yy, HH, flip, None)
    return draw


def crowd(n, y=1260, seed=1, x0=30, x1=690, hmin=560, hmax=700, specs=("citizen_m", "citizen_w", "citizen_w2", "elder", "kid", "diner", "diner2", "driver"), cheer=True, flip=1):
    r = random.Random(seed); out = []
    for i in range(n):
        x = x0 + (x1 - x0) * (i + r.uniform(0.0, 0.7)) / n
        out.append(act(specs[(i + seed) % len(specs)], x, r.uniform(hmin, hmax), r.choice(["cheer", "grin", "smug"]) if cheer else "neutral", r.choice(["cheer", "down", "hips", "raise_"]) if cheer else "down", seed * 10 + i, flip=flip, y=y + r.uniform(-12, 18)))
    return out


def sparks(x, y, n=14, seed=1, color="#ffd23a"):
    r = random.Random(seed)
    items = [(r.uniform(-1, 1), r.uniform(0.5, 1.4), r.uniform(0, 1)) for _ in range(n)]

    def draw(c, t, gt, f):
        for dx, v, ph in items:
            k = (t * 1.6 + ph) % 1.0
            px = x + dx * 120 * k; py = y - 160 * v * k + 260 * k * k * 0.6
            c.drawCircle(px, py, 6 * (1 - k) + 2, fill(color, int(255 * (1 - k))))
    return draw


def flying_cap(x, y, color="#8a6238", t0=0.0, dur=0.9, vx=60, h=300):
    def draw(c, t, gt, f):
        k = (t - t0) / dur
        if k < 0 or k > 1.4:
            return
        px = x + vx * k * 1.4; py = y - h * 4 * k * (1 - k) + (k > 1) * 0
        c.save(); c.translate(px, py); c.rotate(k * 9)
        c.drawOval(skia.Rect.MakeXYWH(-46, -20, 92, 40), fill(color)); c.drawOval(skia.Rect.MakeXYWH(-46, -20, 92, 40), stroke(OUTLINE, 5))
        c.restore()
    return draw


def lid_wheel(x0, x1, y, r, color="#b8c2d6"):
    """round lid rolling on its edge (side view)"""
    def draw(c, t, gt, f, **kw):
        X = x0 + (x1 - x0) * f; ang = (X - x0) / r
        c.save(); c.translate(X, y - r); c.rotate(ang)
        S4.metal(c, 0, 0, r, "#d0d8e8", "#7c88a0")
        for k in range(3):
            c.drawLine(-r * 0.7, (k - 1) * r * 0.3, r * 0.7, (k - 1) * r * 0.3, stroke("#4a566e", 3, 190))
        c.restore()
    return draw


def sfx_word(c, t, text, c1="#ff3a2a", c2="#ff9a3a", mid="#fff0a0", col="#ffffff", size=210, tilt=-0.1):
    S4.burst(c, t, c1, c2, mid, 22, 0.3)
    k = 1 + 0.35 * max(0.0, 1 - t / 0.12) ** 2 + 0.02 * math.sin(t * 22)
    sh = 7 * max(0.0, 1 - t / 0.5) * math.sin(t * 60)
    c.save(); c.translate(360 + sh, 640 + sh * 0.6); c.rotate(tilt); c.scale(k, k)
    f = E.FONTS["big"]; fit = min(1.0, 640 / max(1, f.measureText(text)))
    draw_text(c, text, 0, 90 * fit, f, col, 30, fit, True)
    c.restore()


def qmark_big(c, t, color="#ffe45e"):
    k = 1 + 0.12 * math.sin(t * 5)
    draw_text(c, "?", 360, 760, E.FONTS["big"], color, 26, k * 1.5, True)


# ---------------------------------------------------------------- explainer visuals
def geom_square(c, t, prog=1.0, c1="#1f4fd0", c2="#2a7af0"):
    S4.burst(c, t, c1, c2, "#bfe0ff", 20, 0.08)
    x0, y0, s = 150, 360, 420
    c.drawRect(skia.Rect.MakeXYWH(x0 + 8, y0 + 12, s, s), fill("#000000", 90, blur=8))
    c.drawRect(skia.Rect.MakeXYWH(x0, y0, s, s), fill("#f6f1de")); c.drawRect(skia.Rect.MakeXYWH(x0, y0, s, s), stroke(OUTLINE, 9))
    k = smooth(min(1.0, prog * 3))
    for (px, py) in ((x0, y0), (x0 + s, y0), (x0, y0 + s), (x0 + s, y0 + s)):
        c.drawCircle(px, py, 22 * k, fill("#ff3a2a")); c.drawCircle(px, py, 22 * k, stroke(OUTLINE, 6))
    d = smooth((prog - 0.25) / 0.35)
    if d > 0:
        c.drawLine(x0, y0 + s, x0 + s * d, y0 + s - s * d, stroke(OUTLINE, 16)); c.drawLine(x0, y0 + s, x0 + s * d, y0 + s - s * d, stroke("#ffd23a", 9))
    b = smooth((prog - 0.6) / 0.3)
    if b > 0:
        yb = 930
        side = s * b; diag = s * 1.414 * b
        rr(c, 150, yb, 150 + side, yb + 50, "#7ad05a", 12, 6)
        rr(c, 150, yb + 90, 150 + diag, yb + 140, "#ffd23a", 12, 6)
        draw_text(c, "SIDE", 150 + side + 60, yb + 38, E.FONTS["small"], "#ffffff", 8, 1.2, False)
        draw_text(c, "CORNER TO CORNER", 360, yb + 190, E.FONTS["small"], "#ffe45e", 8, 1.15, False)
        if b > 0.95:
            draw_text(c, "LONGER!", 360, yb + 250, E.FONTS["txt"], "#ffffff", 14, 0.9)


def geom_circle(c, t, c1="#1f4fd0", c2="#2a7af0"):
    S4.burst(c, t, c1, c2, "#bfe0ff", 20, 0.08)
    cx, cy, r = 360, 560, 220
    c.drawCircle(cx + 8, cy + 12, r, fill("#000000", 90, blur=8))
    c.drawCircle(cx, cy, r, fill("#f6f1de")); c.drawCircle(cx, cy, r, stroke(OUTLINE, 9))
    for k in range(3):
        a = t * 1.2 + k * math.pi / 3
        c.drawLine(cx - r * math.cos(a), cy - r * math.sin(a), cx + r * math.cos(a), cy + r * math.sin(a), stroke(OUTLINE, 14)); c.drawLine(cx - r * math.cos(a), cy - r * math.sin(a), cx + r * math.cos(a), cy + r * math.sin(a), stroke(["#7ad05a", "#ffd23a", "#ff6a5a"][k], 7))
    for k in range(3):
        rr(c, 140, 900 + k * 70, 140 + 440, 940 + k * 70, ["#7ad05a", "#ffd23a", "#ff6a5a"][k], 10, 5)
    draw_text(c, "ALWAYS EQUAL", 360, 1170, E.FONTS["txt"], "#ffffff", 14, 0.85)


def slip_hole(c, t, shape="square", prog=1.0, mode="day"):
    """top-ish view of a road with a manhole; square lid tilts and drops in, round lid sits on the rim"""
    S4.town_street(c, t, mode)
    x, y, w = 360, 1130, 480
    S4.lid_round(c, x, y, w, hole=True) if shape == "round" else S4.lid_square(c, x, y, w, hole=True)
    if shape == "round":
        k = smooth(min(1.0, prog * 2))
        S4.lid_round(c, x, y - 120 * (1 - k) + 0, w * 1.06)
        if prog > 0.55:
            c.drawLine(x - 170, y - 300, x + 170, y - 140, stroke("#ff3a2a", 22)); c.drawLine(x + 170, y - 300, x - 170, y - 140, stroke("#ff3a2a", 22))
    else:
        tl_ = smooth(min(1.0, prog / 0.45)); dr = smooth((prog - 0.45) / 0.45)
        S4.lid_square(c, x, y - 40 * (1 - dr) + 90 * dr, w * (1 - 0.3 * dr), tilt=tl_ * 0.85, drop=0, a=int(255 * (1 - max(0, dr - 0.6) / 0.4)))
        if tl_ > 0.5 and dr < 0.1:
            poly(c, [(x + 240, y - 280), (x + 340, y - 280), (x + 290, y - 200)], "#ff3a2a", 6)


def checkx(c, x, y, s=1.0, ok=False):
    if ok:
        p = skia.Path(); p.moveTo(x - 60 * s, y); p.lineTo(x - 14 * s, y + 50 * s); p.lineTo(x + 70 * s, y - 60 * s); c.drawPath(p, stroke(OUTLINE, 30 * s)); c.drawPath(p, stroke("#4ad060", 18 * s))
    else:
        for sx in (-1, 1):
            c.drawLine(x - 60 * s, y - 60 * s * sx, x + 60 * s, y + 60 * s * sx, stroke(OUTLINE, 30 * s)); c.drawLine(x - 60 * s, y - 60 * s * sx, x + 60 * s, y + 60 * s * sx, stroke("#ff3a2a", 18 * s))


def calendar(c, t, text="1 MONTH", sub="EARLY", c1="#d84a3a"):
    S4.burst(c, t, c1, "#ff8a6a", "#ffe0c0", 18, 0.1)
    c.save(); c.translate(360, 640); c.rotate(-0.05); k = 1 + 0.15 * max(0, 1 - t / 0.15) ** 2; c.scale(k, k)
    rr(c, -250, -300, 250, 300, "#f6f1de", 24, 9); rr(c, -250, -300, 250, -170, "#d8261e", 24, 9)
    c.drawRect(skia.Rect.MakeLTRB(-248, -230, 248, -168), fill("#d8261e"))
    for sx in (-120, 120):
        c.drawRoundRect(skia.Rect.MakeLTRB(sx - 12, -340, sx + 12, -270), 8, 8, fill("#8a8e9a")); c.drawRoundRect(skia.Rect.MakeLTRB(sx - 12, -340, sx + 12, -270), 8, 8, stroke(OUTLINE, 5))
    draw_text(c, text, 0, -190, E.FONTS["txt"], "#ffffff", 10, 0.8, False)
    draw_text(c, sub, 0, 90, E.FONTS["med"], "#1b1b26", 0, 1.0, False)
    for i in range(4):
        for j in range(5):
            c.drawRect(skia.Rect.MakeXYWH(-210 + j * 86, -130 + i * 56 + 120 if False else -130 + i * 46, 62, 30), fill("#d8d2bc"))
    c.restore()


def snowfall(n=70, seed=1, speed=260, wind=60, a=230):
    r = random.Random(seed)
    items = [(r.uniform(-300, 760), r.uniform(0, 1400), r.uniform(3, 8), r.uniform(0.6, 1.4)) for _ in range(n)]

    def draw(c, t, gt, f):
        for x, y0, rad, v in items:
            y = (y0 + gt * speed * v) % 1500 - 100; xx = x + wind * math.sin(gt * 0.8 + y0) + gt * wind * 0.3 * v
            c.drawCircle(xx % 780 - 30, y, rad, fill("#ffffff", a))
    return draw


def glasses_drop(x, y, t0=0.0):
    def draw(c, t, gt, f):
        k = t - t0
        if k < 0:
            return
        yy = y + 380 * k * k; rot = 0.5 * k
        c.save(); c.translate(x, yy); c.rotate(rot)
        for sx in (-1, 1):
            c.drawCircle(sx * 34, 0, 28, stroke("#3a2a18", 7))
        c.drawLine(-6, 0, 6, 0, stroke("#3a2a18", 6)); c.restore()
    return draw


def oct_at(c, x, y, s=1.0, snow=0.0):
    S4.stop_sign(c, x, y + 360 * s, s, snow, post=False)


def dia_at(c, x, y, s=1.0, snow=0.0, text="STOP"):
    S4.diamond_sign(c, x, y + 360 * s, s, snow, text)


def clip_drop(x, y, t0=0.0):
    def draw(c, t, gt, f):
        k = t - t0
        if k < 0:
            return
        yy = y + 520 * k * k; c.save(); c.translate(x, yy); c.rotate(0.6 * k)
        rr(c, -34, -46, 34, 46, "#d8c8a0", 6, 5); rr(c, -16, -56, 16, -38, "#8a8e9a", 4, 4)
        for i in range(3):
            c.drawLine(-20, -18 + i * 18, 20, -18 + i * 18, stroke("#6a5a3a", 4))
        c.restore()
    return draw


def rain_x(n=120, seed=1):
    import scenes as SC
    return lambda c, t, gt, f: SC.rain(c, gt, n, 0.25, 130, 40, 1700)


def damper_view(c, t, prog=1.0):
    """schematic: wind pushes the tower one way, the ball swings the other way"""
    S4.burst(c, t, "#1f4fd0", "#2a7af0", "#bfe0ff", 20, 0.06)
    sw = math.sin(t * 2.4)
    base_y, w, h = 1180, 220, 860
    top_dx = 70 * sw
    q = [(360 - w / 2, base_y), (360 - w / 2 + top_dx, base_y - h), (360 + w / 2 + top_dx, base_y - h), (360 + w / 2, base_y)]
    poly(c, q, "#7ab0e8", 8)
    for i in range(1, 7):
        f = i / 7; ox = top_dx * f
        c.drawLine(360 - w / 2 + ox, base_y - h * f, 360 + w / 2 + ox, base_y - h * f, stroke("#5a90c8", 4))
    bx = 360 + top_dx * 0.88 - 90 * sw
    by = base_y - h + 300
    c.drawLine(360 + top_dx * 0.88, base_y - h + 40, bx, by - 70, stroke(OUTLINE, 12)); c.drawLine(360 + top_dx * 0.88, base_y - h + 40, bx, by - 70, stroke("#c8cdd8", 6))
    S4.metal(c, bx, by, 80)
    ad = 1 if sw > 0 else -1
    for (x, y, d, col_, tx) in ((360 + w / 2 + 130, base_y - h - 20, 1, "#ffe45e", "WIND"), (360 - w / 2 - 130, by + 40, -1, "#7ad05a", "BALL")):
        pass
    c.save(); c.translate(360, base_y - h - 90)
    p = skia.Path(); p.moveTo(-130 * ad, 0); p.lineTo(130 * ad, 0); c.drawPath(p, stroke(OUTLINE, 26)); c.drawPath(p, stroke("#ffe45e", 14))
    poly(c, [(130 * ad, -34), (130 * ad + 56 * ad, 0), (130 * ad, 34)], "#ffe45e", 6)
    c.restore()
    c.save(); c.translate(360, by + 170)
    p = skia.Path(); p.moveTo(130 * ad, 0); p.lineTo(-130 * ad, 0); c.drawPath(p, stroke(OUTLINE, 26)); c.drawPath(p, stroke("#7ad05a", 14))
    poly(c, [(-130 * ad, -34), (-130 * ad - 56 * ad, 0), (-130 * ad, 34)], "#7ad05a", 6)
    c.restore()
    draw_text(c, "WIND PUSHES", 360, 250, E.FONTS["small"], "#ffe45e", 8, 1.3, False)
    draw_text(c, "BALL SWINGS BACK", 360, 330, E.FONTS["small"], "#7ad05a", 8, 1.3, False)


def pipe_drop(x, y, t0=0.0):
    def draw(c, t, gt, f):
        k = t - t0
        if k < 0:
            return
        yy = y + 520 * k * k; c.save(); c.translate(x, yy); c.rotate(0.8 * k)
        c.drawLine(-50, 0, 30, 0, stroke(OUTLINE, 16)); c.drawLine(-50, 0, 30, 0, stroke("#8a5a2a", 9))
        rr(c, 22, -34, 62, 10, "#6a4020", 8, 5)
        c.restore()
    return draw


def potato(c, x, y, s=1.0):
    p = skia.Path(); p.addOval(skia.Rect.MakeXYWH(x - 130 * s, y - 80 * s, 260 * s, 160 * s))
    c.save(); c.translate(x, y); c.rotate(-0.2); c.translate(-x, -y)
    c.drawPath(p, fill("#c8985a")); c.drawPath(p, stroke(OUTLINE, 8))
    for dx, dy in ((-50, -20), (30, 20), (60, -30), (-20, 30)):
        c.drawCircle(x + dx * s, y + dy * s, 9 * s, fill("#9a6a3a"))
    c.drawCircle(x - 30 * s, y - 10 * s, 14 * s, fill("#ffffff")); c.drawCircle(x + 30 * s, y - 10 * s, 14 * s, fill("#ffffff"))
    c.drawCircle(x - 30 * s, y - 10 * s, 6 * s, fill(OUTLINE)); c.drawCircle(x + 30 * s, y - 10 * s, 6 * s, fill(OUTLINE))
    c.restore()


def duck(c, x, y, s=1.0):
    c.drawOval(skia.Rect.MakeXYWH(x - 60 * s, y - 40 * s, 120 * s, 80 * s), fill("#ffd23a")); c.drawOval(skia.Rect.MakeXYWH(x - 60 * s, y - 40 * s, 120 * s, 80 * s), stroke(OUTLINE, 6))
    c.drawCircle(x + 44 * s, y - 48 * s, 30 * s, fill("#ffd23a")); c.drawCircle(x + 44 * s, y - 48 * s, 30 * s, stroke(OUTLINE, 6))
    poly(c, [(x + 70 * s, y - 50 * s), (x + 100 * s, y - 44 * s), (x + 70 * s, y - 36 * s)], "#ff8a1c", 4)
    c.drawCircle(x + 50 * s, y - 56 * s, 5 * s, fill(OUTLINE))


def fuel_gauge(x, y, f0, f1, s=1.0):
    def draw(c, t, gt, f):
        v = f0 + (f1 - f0) * f
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -90, -36, 90, 36, "#1b1b26", 12, 5)
        col_ = "#4ad060" if v > 0.5 else "#ffd23a" if v > 0.22 else "#ff3a2a"
        c.drawRoundRect(skia.Rect.MakeLTRB(-80, -26, -80 + 160 * max(0.02, v), 26), 8, 8, fill(col_))
        draw_text(c, "FUEL", 0, -52, E.FONTS["small"], "#ffffff", 6, 0.8, False)
        c.restore()
    return draw


def wave_view(c, t, bulb=False):
    S4.burst(c, t, "#1f4fd0", "#2a7af0", "#bfe0ff", 20, 0.06)
    wl = 800
    S4.ship(c, 330, wl, 1.0, "#d8352a", 1, 0.0, bulb, False, t)
    c.save(); p = skia.Path(); p.moveTo(-300, 2200)
    x = -300
    while x <= 760:
        bow = 0.0
        d = x - 560
        if not bulb:
            bow = -70 * math.exp(-(d / 80) ** 2) if True else 0
        else:
            bow = -70 * math.exp(-(d / 80) ** 2) + 70 * math.exp(-((d - 40) / 80) ** 2) * 0.95
        p.lineTo(x, wl + math.sin(x * 0.03 - t * 3) * 6 + bow); x += 8
    p.lineTo(760, 2200); p.close(); c.drawPath(p, fill("#2a8ad8", 190)); c.drawPath(p, stroke("#aee4ff", 6)); c.restore()
    if not bulb:
        c.drawLine(560, 640, 400, 640, stroke(OUTLINE, 30)); c.drawLine(560, 640, 400, 640, stroke("#ff5a4a", 16))
        poly(c, [(400, 604), (340, 640), (400, 676)], "#ff5a4a", 6)
        draw_text(c, "BOW WAVE DRAGS BACK", 360, 1150, E.FONTS["txt"], "#ffffff", 14, 0.62)
    else:
        draw_text(c, "SECOND WAVE CANCELS IT", 360, 1150, E.FONTS["txt"], "#7ad05a", 14, 0.56)
        draw_text(c, "LESS FUEL BURNED", 360, 1250, E.FONTS["txt"], "#ffe45e", 14, 0.62)


def jumper_chute(x, y, s, spec, amp=0.0, freq=3.0, vent=True, col1="#ff4a3a", col2="#fff4d0", hh=520, expr="cheer", arms="cheer", seed=7, grow=0.0, fallto=None):
    """parachute + hanging character, swinging about the canopy centre"""
    ac = Actor(spec, 0, 0, 1, [(0, state(expr, arms), False)], seed=seed)

    def draw(c, t, gt, f):
        yy = y if fallto is None else y + (fallto - y) * f
        a = (amp + grow * t) * math.sin(gt * freq)
        c.save(); c.translate(x, yy); c.rotate(a)
        S4.parachute(c, 0, 0, s, vent, 0.0, col1, col2)
        HH = E.real_h(hh)
        draw_character(c, spec, ac.pose(t, gt, 0.0), 0, 330 * s + HH * 0.55, HH * s * 0.9, 1, None, legs=True)
        c.restore()
    return draw


def donut(c, x, y, s=1.0):
    c.drawCircle(x, y, 90 * s, fill("#d8a060")); c.drawCircle(x, y, 90 * s, stroke(OUTLINE, 8))
    c.drawCircle(x, y, 78 * s, fill("#ff8ab8"))
    c.drawCircle(x, y, 30 * s, fill("#ffe0a0")); c.drawCircle(x, y, 30 * s, stroke(OUTLINE, 6))
    for dx, dy, col_ in ((-300, -30, "#ffffff"), (30, -50, "#ffd23a"), (50, 20, "#7ad0ff"), (-20, 50, "#ffffff")):
        c.drawLine(x + dx * s, y + dy * s, x + (dx + 14) * s, y + (dy + 6) * s, stroke(col_, 6 * s))


def arrows_up(x, y0, y1, n=3, color="#7ad0ff", period=1.2, width=34):
    def draw(c, t, gt, f):
        for i in range(n):
            ph = ((gt / period) + i / n) % 1.0; yy = y0 + (y1 - y0) * ph; xx = x + (i - (n - 1) / 2) * 90
            a = int(255 * (1 - abs(ph - 0.5) * 1.6))
            poly(c, [(xx - width, yy + 20), (xx, yy - 40), (xx + width, yy + 20)], color, 5, max(0, a))
    return draw
