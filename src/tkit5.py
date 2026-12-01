"""Shot helpers for the rich T5 (parachute) build."""
import math, random
import skia
import engine as E
import scenes4 as S4
import scenes5 as S5
from tkit import *   # S, P, PT, MV, K, act, ride, crowd, label, flash, exclaim, holds ...
from rig import fill, stroke, mix, OUTLINE, smooth, draw_character
from render import Actor, state
from scenes3 import rr, poly
from scenes2 import draw_text
from scenes import lin, rad, glow


def ez(x):
    return smooth(x)


def sx(fn, *a, **k):
    """scene wrapper"""
    return lambda c, t: fn(c, t, *a, **k)


# ---------------------------------------------------------------- scenes
def split_shops(c, t, labels=True):
    c.save(); c.clipRect(skia.Rect.MakeLTRB(-300, -700, 360, 2300)); S5.sewshop(c, t, "blue", sign=True, window=True); c.restore()
    c.save(); c.clipRect(skia.Rect.MakeLTRB(360, -700, 1020, 2300)); S5.sewshop(c, t + 0.5, "red", sign=True, window=True); c.restore()
    c.drawRect(skia.Rect.MakeLTRB(352, -700, 368, 2300), fill("#ffffff")); c.drawRect(skia.Rect.MakeLTRB(352, -700, 368, 2300), stroke(OUTLINE, 4))
    c.drawCircle(360, 560, 54, fill("#ffd23a")); c.drawCircle(360, 560, 54, stroke(OUTLINE, 7)); c.drawCircle(344, 540, 14, fill("#ffffff", 150))
    draw_text(c, "VS", 360, 584, S4.FONTS_T["vs"], "#d8261e", 9, 0.9, False)


def sky_plain(c, t, mode="day"):
    S5.sky_fall(c, t, mode, speed=0, ground=False)


# ---------------------------------------------------------------- props (extras: f(c, t, gt, f))
def scissors_cut(x, y, s=1.0, t0=0.0, dur=1.0):
    def draw(c, t, gt, f):
        k = (t - t0) / dur
        if k < 0 or k > 1.6: return
        op = 0.5 + 0.5 * math.sin(t * 24)
        c.save(); c.translate(x - 120 * s * min(1, k) , y); c.rotate(math.degrees(0.5)); c.scale(s, s)
        for sg in (-1, 1):
            c.save(); c.rotate(math.degrees(sg * 0.25 * op)); poly(c, [(-6, 0), (6, 0), (12, -90), (0, -112)], "#e0e6f0", 4); c.restore()
            c.drawCircle(sg * 18, 40, 15, stroke("#d8352a", 8))
        c.restore()
    return draw


def hole_canopy(x, y, s, open_t0, open_dur=0.5, vmax=34, c1="#3a6ad8", c2="#ffffff", sway=0.0):
    def draw(c, t, gt, f):
        v = vmax * ez((t - open_t0) / open_dur)
        S5.canopy(c, x, y, s, v, sway * math.sin(gt * 2), c1, c2, risers=True, hang=300)
        k = (t - open_t0)
        if 0 < k < 0.6:
            for i in range(8):
                a = i * 0.785 + 0.3; rr_ = 70 * k * 2.2 * s
                c.drawCircle(x + math.cos(a) * rr_, y - 180 * s + math.sin(a) * rr_ * 0.6, 7 * (1 - k / 0.6), fill("#ffe45e"))
    return draw


def canopy_x(x, y, s, vent=0.0, c1="#ff4a3a", c2="#fff4d0", sway=0.0, hang=300, risers=True, panels=8, breath=0.0):
    def draw(c, t, gt, f):
        S5.canopy(c, x, y, s, vent, sway * math.sin(gt * 2.0), c1, c2, panels=panels, risers=risers, hang=hang, breath=breath * math.sin(gt * 3))
    return draw


def washline(items, y, t_amp=0.05):
    """row of hanging canopies (x, scale, vent, colors)"""
    def draw(c, t, gt, f):
        for i, (x, s, v, c1, c2) in enumerate(items):
            S5.canopy(c, x, y, s, v, t_amp * math.sin(gt * 1.6 + i), c1, c2, risers=False, panels=6)
    return draw


def umbrella(x, y, s=1.0, c1="#d8352a", c2="#ffffff", morph=None):
    def draw(c, t, gt, f):
        k = 1.0 if morph is None else ez((t - morph) / 0.5)
        S5.canopy(c, x, y, s, 0.0, 0.0, c1, c2, risers=False, panels=8)
        if k > 0:
            c.save(); c.translate(x, y); c.scale(s, s)
            p = skia.Path(); p.moveTo(0, 0); p.lineTo(0, 200 * k); p.quadTo(0, 250 * k, 34, 240 * k); p.quadTo(60, 230 * k, 56, 200 * k)
            c.drawPath(p, stroke(OUTLINE, 16)); c.drawPath(p, stroke("#8a5a2a", 9)); c.restore()
    return draw


def topview(x, y, s, vent, c1="#3a6ad8", c2="#ffffff", panels=10, t0=0.0, morph=None):
    def draw(c, t, gt, f):
        k = 0.0 if morph is None else ez((t - morph) / 0.6)
        r = 230 * s
        c.save(); c.translate(x, y)
        if k < 1:
            c.save(); c.clipPath(_circle(0, 0, r), True)
            for i in range(panels):
                a0 = i * 2 * math.pi / panels; a1 = (i + 1) * 2 * math.pi / panels
                p = skia.Path(); p.moveTo(0, 0); p.lineTo(math.cos(a0) * r * 1.1, math.sin(a0) * r * 1.1); p.lineTo(math.cos(a1) * r * 1.1, math.sin(a1) * r * 1.1); p.close()
                c.drawPath(p, fill(c1 if i % 2 == 0 else c2))
            c.drawCircle(0, 0, r, fill(None, shader=rad(-r * 0.3, -r * 0.3, r * 1.4, [("#ffffff", 70, 0), ("#000000", 0, 0.5), ("#000000", 90, 1)])))
            c.restore(); c.drawCircle(0, 0, r, stroke(OUTLINE, 9))
            c.drawCircle(0, 0, vent * s * 1.7, fill("#8ad4ff")); c.drawCircle(0, 0, vent * s * 1.7, stroke(OUTLINE, 7))
        if k > 0:
            a = int(255 * k)
            c.drawCircle(0, 0, r, fill("#e0a868", a)); c.drawCircle(0, 0, r, stroke(OUTLINE, 9, a)); c.drawCircle(0, 0, r * 0.86, fill("#ff8ab8", a))
            c.drawCircle(-r * 0.3, -r * 0.3, r * 0.2, fill("#ffffff", int(90 * k)))
            rg = random.Random(4)
            for i in range(18):
                aa = rg.uniform(0, 6.28); rd = rg.uniform(r * 0.42, r * 0.8); cc = ("#ffffff", "#ffd23a", "#7ad0ff", "#8aff8a")[i % 4]
                c.save(); c.translate(math.cos(aa) * rd, math.sin(aa) * rd); c.rotate(math.degrees(aa)); c.drawLine(-10, 0, 10, 0, stroke(cc, 7 * s * 1.3)); c.restore()
            c.drawCircle(0, 0, r * 0.3, fill("#8ad4ff", a)); c.drawCircle(0, 0, r * 0.3, stroke(OUTLINE, 8, a))
        c.restore()
    return draw


def _circle(x, y, r):
    p = skia.Path(); p.addCircle(x, y, r); return p


def cheese(x, y, s=1.0, rot=0.0):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.rotate(math.degrees(rot)); c.scale(s, s)
        p = skia.Path(); p.moveTo(-190, 80); p.lineTo(190, 80); p.lineTo(190, -10); p.quadTo(40, -150, -190, 80); p.close()
        c.drawPath(p, fill(None, shader=lin(0, -140, 0, 90, [("#fff08a", 255, 0), ("#ffc23a", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 9))
        poly(c, [(-190, 80), (190, 80), (190, 120), (-190, 120)], "#e8a020", 8)
        for hx, hy, hr in ((-80, 50, 20), (40, 30, 26), (120, 50, 14), (-10, -10, 14), (140, 0, 10)):
            c.drawOval(skia.Rect.MakeLTRB(hx - hr, hy - hr * 0.8, hx + hr, hy + hr * 0.8), fill("#d89a1a")); c.drawOval(skia.Rect.MakeLTRB(hx - hr, hy - hr * 0.8, hx + hr, hy + hr * 0.8), stroke(OUTLINE, 4))
        c.drawLine(-150, 70, -60, 20, stroke("#ffffff", 8, 150)); c.restore()
    return draw


def bucket(x, y, s=1.0):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        p = skia.Path(); p.moveTo(-150, -150); p.lineTo(150, -150); p.lineTo(110, 150); p.lineTo(-110, 150); p.close()
        c.drawPath(p, fill(None, shader=lin(-150, 0, 150, 0, [("#9aa8c0", 255, 0), ("#eef2fa", 255, 0.4), ("#7a88a4", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 9))
        c.drawOval(skia.Rect.MakeLTRB(-150, -176, 150, -124), fill("#5ab8f0")); c.drawOval(skia.Rect.MakeLTRB(-150, -176, 150, -124), stroke(OUTLINE, 8))
        c.drawLine(-110, -150, -80, 130, stroke("#ffffff", 8, 120))
        for i, (hx, hy) in enumerate(((-40, -40), (40, 20), (-20, 70), (60, -60))):
            c.drawCircle(hx, hy, 14, fill("#1b1b26"))
            for k in range(5):
                ph = (gt * 1.6 + k * 0.2 + i * 0.13) % 1.0; dx = (hx + 40 * ph) * (1 if hx > 0 else 1)
                c.drawOval(skia.Rect.MakeLTRB(hx + 24 * ph * (1 if hx > 0 else -1) - 9, hy + 330 * ph * ph - 14, hx + 24 * ph * (1 if hx > 0 else -1) + 9, hy + 330 * ph * ph + 14), fill("#8ad8ff", int(255 * (1 - ph))))
        c.restore()
    return draw


def stopwatch(x, y, s=1.0):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -22, -190, 22, -150, "#c8d0e0", 6, 6)
        c.drawCircle(0, 0, 150, fill(None, shader=lin(0, -150, 0, 150, [("#ffe45e", 255, 0), ("#e8a820", 255, 1)]))); c.drawCircle(0, 0, 150, stroke(OUTLINE, 10))
        c.drawCircle(0, 0, 122, fill("#fffdf0")); c.drawCircle(0, 0, 122, stroke(OUTLINE, 5))
        for i in range(12):
            a = i * math.pi / 6; c.drawLine(math.cos(a) * 100, math.sin(a) * 100, math.cos(a) * 118, math.sin(a) * 118, stroke(OUTLINE, 6 if i % 3 == 0 else 3))
        a = t * 7 - math.pi / 2; c.drawLine(0, 0, math.cos(a) * 100, math.sin(a) * 100, stroke("#d8261e", 8)); c.drawCircle(0, 0, 12, fill("#d8261e"))
        c.drawLine(-80, -90, -60, -110, stroke("#ffffff", 8, 160)); c.restore()
    return draw


def stamp(x, y, text, t0, color="#2aa84a", s=1.0, rot=-0.15):
    def draw(c, t, gt, f):
        k = (t - t0)
        if k < 0: return
        z = 1 + 1.6 * max(0, 1 - k / 0.12) ** 2
        c.save(); c.translate(x, y); c.rotate(math.degrees(rot)); c.scale(z * s, z * s)
        rr(c, -200, -52, 200, 52, "#ffffff", 14, 0); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-200, -52, 200, 52), 14, 14), stroke(color, 12)); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-186, -40, 186, 40), 8, 8), stroke(color, 4))
        draw_text(c, text, 0, 22, S4.FONTS_T["sm"], color, 0, 1.0, False); c.restore()
    return draw


def ha_texts(seed=3, n=7):
    r = random.Random(seed); items = [(r.uniform(60, 660), r.uniform(560, 900), r.uniform(0, 1.5), r.uniform(-0.3, 0.3), r.choice(("HA!", "HA HA!", "HEE HEE", "LOL"))) for _ in range(n)]

    def draw(c, t, gt, f):
        for x, y, d, rot, tx in items:
            k = (t - d * 0.4) / 0.2
            if k <= 0: continue
            z = min(1.0, k) * (1 + 0.1 * math.sin(gt * 9 + x))
            c.save(); c.translate(x, y - 20 * math.sin(gt * 5 + x)); c.rotate(math.degrees(rot)); c.scale(z, z); draw_text(c, tx, 0, 0, S4.FONTS_T["sm"], "#ffe45e", 10, 0.9, True); c.restore()
    return draw


def spotlight(x, y0, y1, w0=60, w1=260, a=110):
    def draw(c, t, gt, f):
        p = skia.Path(); p.moveTo(x - w0, y0); p.lineTo(x + w0, y0); p.lineTo(x + w1, y1); p.lineTo(x - w1, y1); p.close()
        c.drawPath(p, fill(None, shader=lin(0, y0, 0, y1, [("#ffffff", a, 0), ("#ffffff", int(a * 0.3), 1)]), blend=skia.BlendMode.kPlus))
        c.drawOval(skia.Rect.MakeLTRB(x - w1, y1 - 40, x + w1, y1 + 40), fill("#ffffff", int(a * 0.6)))
    return draw


def dim(a=140, color="#06102a"):
    def draw(c, t, gt, f):
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, 1100, 2300), fill(color, a))
    return draw


# ---------------------------------------------------------------- jumpers + air
def jumper5(x, y, s, spec, amp=0.0, freq=3.0, vent=0.0, c1="#ff4a3a", c2="#fff4d0", hh=480, expr="cheer", arms="cheer", seed=7, grow=0.0, fallto=None, xto=None, panels=8, hang=330, ampfn=None, breath=0.0, talk=None):
    ac = Actor(spec, 0, 0, 1, [(0, state(expr, arms), False)], seed=seed)
    if talk:
        ac.talk = True; ac.win = talk

    def draw(c, t, gt, f):
        yy = y if fallto is None else y + (fallto - y) * f
        xx = x if xto is None else x + (xto - x) * f
        a = (ampfn(f) * math.sin(t * 3.4) if ampfn else (amp + grow * t) * math.sin(gt * freq))
        c.save(); c.translate(xx, yy); c.rotate(math.degrees(a))
        S5.canopy(c, 0, 0, s, vent, 0.0, c1, c2, panels=panels, risers=True, hang=hang, breath=breath)
        HH = E.real_h(hh)
        draw_character(c, spec, ac.pose(t, gt, 0.0), 0, hang * s + HH * 0.55, HH * s * 0.9, 1, None, legs=True)
        c.restore()
    return draw


def faller(x0, y0, x1, y1, h, spec="mayor", expr="shock", arms="raise_", seed=3, spin=0.0):
    ac = Actor(spec, 0, 0, 1, [(0, state(expr, arms), False)], seed=seed)

    def draw(c, t, gt, f):
        xx = x0 + (x1 - x0) * f; yy = y0 + (y1 - y0) * f
        for i in range(7):
            lx = xx + (i - 3) * 46; c.drawLine(lx, yy - 380 - (i % 3) * 60, lx, yy - 240 - (i % 3) * 60 + 60 * math.sin(gt * 30 + i), stroke("#ffffff", 5, 150))
        c.save(); c.translate(xx, yy); c.rotate(math.degrees(spin * math.sin(gt * 4))); draw_character(c, spec, ac.pose(t, gt, 0.0), 0, 0, E.real_h(h), 1, None, legs=True); c.restore()
    return draw


def plane_fly(x0, x1, y, s=0.6, color="#ffd23a", flip=1):
    def draw(c, t, gt, f):
        xx = x0 + (x1 - x0) * f
        S5.plane(c, xx, y + 6 * math.sin(gt * 3), t, s, color, flip)
    return draw


def _plane(c, x, y, s, t, color, flip):
    S5.plane(c, x, y, t, s, color, flip)


def air_view(cx, cy, s, mode="solid", spill=0, swing=0.0, c1="#ff4a3a", c2="#fff4d0", spec="hero5", hh=470, vent=62, speed=1.0, trail=False, glow_edges=False):
    """big explainer: canopy + jumper + animated air. mode: solid | hole.  spill: 0 none, -1 left, 1 right, 2 alternate"""
    ac = Actor(spec, 0, 0, 1, [(0, state("panic" if mode == "solid" else "cheer", "cheer"), False)], seed=5)

    def draw(c, t, gt, f):
        sp = spill if spill != 2 else (1 if int(gt * 1.6) % 2 == 0 else -1)
        ang = swing * math.sin(gt * 3.0) if mode == "solid" else swing * 0.1 * math.sin(gt * 1.2)
        if mode == "solid" and spill in (-1, 1):
            ang = -spill * swing * 0.9 * (0.5 + 0.5 * math.sin(gt * 6))
        if trail and mode == "solid":
            for k in range(1, 4):
                c.save(); c.translate(cx, cy); c.rotate(math.degrees(ang * math.cos(gt * 3) * 0 + (swing * math.sin(gt * 3 - k * 0.35)))); S5.canopy(c, 0, 0, s, 0.0, 0.0, c1, c2, risers=False, hl=False)
                c.restore()
        c.save(); c.translate(cx, cy); c.rotate(math.degrees(ang))
        S5.canopy(c, 0, 0, s, vent if mode == "hole" else 0.0, 0.0, c1, c2, risers=True)
        HH = E.real_h(hh)
        draw_character(c, spec, ac.pose(t, gt, 0.0), 0, 330 * s + HH * 0.55, HH * s * 0.9, 1, None, legs=True)
        c.restore()
        r = 230 * s
        # incoming air from below: fat streaks + dots
        for i in range(9):
            ph = (gt * 0.8 * speed + i / 9.0) % 1.0; x = cx + (i - 4) * 38 * s + 8 * math.sin(gt * 3 + i); y = cy + 330 * s - ph * 330 * s
            a = int(255 * math.sin(ph * math.pi)); L_ = 44 * s
            c.drawLine(x, y + L_, x, y - L_, stroke("#0f5aa8", 17 * s, a)); c.drawLine(x, y + L_, x, y - L_, stroke("#ffffff", 10 * s, a))
        if mode == "solid" and sp != 0:
            for i in range(4):
                ph = (gt * 1.2 * speed + i / 4.0) % 1.0
                p = skia.Path(); sx0 = cx + sp * r * 0.97; sy0 = cy + 14 * s
                p.moveTo(sx0, sy0); p.cubicTo(sx0 + sp * 90 * s * ph, sy0 + 10 * s, sx0 + sp * 190 * s * ph, sy0 + 40 * s, sx0 + sp * (150 + 100 * ph) * s * ph, sy0 + (100 + 80 * ph) * s * ph)
                a = int(255 * (1 - ph)); c.drawPath(p, stroke("#0f5aa8", 20 * s * (1 - 0.5 * ph), a)); c.drawPath(p, stroke("#ffffff", 11 * s * (1 - 0.5 * ph), a))
            ax = cx + sp * (r * 1.12); ay = cy + 190 * s
            poly(c, [(ax + sp * 80, ay), (ax, ay - 50), (ax, ay + 50)], "#ffd23a", 7)
            c.drawLine(ax - sp * 90, ay, ax, ay, stroke(OUTLINE, 34)); c.drawLine(ax - sp * 90, ay, ax, ay, stroke("#ffd23a", 22))
        if mode == "solid" and glow_edges:
            for sg in (-1, 1): glow(c, cx + sg * r * 0.96, cy + 14, 100 * s, "#ff4a3a", 200)
        if mode == "hole":
            vy_ = cy - r * 0.795
            for i in range(5):
                ph = (gt * 0.9 * speed + i / 5.0) % 1.0; y = vy_ - 20 - ph * 300 * s; a = int(255 * math.sin(ph * math.pi)); w_ = (46 - 12 * ph) * s
                p = skia.Path(); p.moveTo(cx - w_, y + w_ * 0.7); p.lineTo(cx, y); p.lineTo(cx + w_, y + w_ * 0.7)
                c.drawPath(p, stroke(OUTLINE, 30 * s, a)); c.drawPath(p, stroke("#ffe45e", 19 * s, a))
            glow(c, cx, vy_, 150 * s, "#ffe45e", 150)
    return draw


def checkmark(x, y, s=1.0, t0=0.0, color="#2aa84a"):
    def draw(c, t, gt, f):
        k = ez((t - t0) / 0.25)
        if k <= 0: return
        c.save(); c.translate(x, y); c.scale(s * k, s * k)
        c.drawCircle(0, 0, 90, fill("#ffffff")); c.drawCircle(0, 0, 90, stroke(OUTLINE, 9))
        p = skia.Path(); p.moveTo(-44, 4); p.lineTo(-12, 38); p.lineTo(50, -34); c.drawPath(p, stroke(OUTLINE, 30)); c.drawPath(p, stroke(color, 20)); c.restore()
    return draw


def xmark(x, y, s=1.0, t0=0.0, color="#d8261e"):
    def draw(c, t, gt, f):
        k = ez((t - t0) / 0.2)
        if k <= 0: return
        c.save(); c.translate(x, y); c.scale(s * k, s * k)
        for a, b in (((-70, -70), (70, 70)), ((70, -70), (-70, 70))):
            c.drawLine(*a, *b, stroke(OUTLINE, 38)); c.drawLine(*a, *b, stroke(color, 26))
        c.restore()
    return draw


def sign_post(text, x, y, c1="#ffd23a"):
    def draw(c, t, gt, f):
        rr(c, x - 150, y - 40, x + 150, y + 40, c1, 12, 7); draw_text(c, text, x, y + 16, S4.FONTS_T["sm"], "#1b1b26", 0, 0.8, False)
    return draw


def sm(x, y, s, color="#ff4a3a"):
    return lambda c, t, gt, f: S5.sewing_machine(c, x, y, gt, s, color)


def glasses_fog(x, y, h):
    def draw(c, t, gt, f):
        k = ez(t / 0.45)
        for sg in (-1, 1):
            c.drawCircle(x + sg * 34, y, 27, fill("#ffffff", int(240 * k))); c.drawCircle(x + sg * 34, y, 27, stroke("#b8d8f0", 5, int(220 * k)))
        for i in range(7):
            ph = (gt * 0.8 + i / 7.0) % 1.0
            c.drawCircle(x + 60 * math.sin(i * 2.1 + ph * 3), y - 40 - ph * 150, 14 + 22 * ph, fill("#ffffff", int(190 * (1 - ph) * k)))
    return draw


def needle(x, y, s=1.0):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.rotate(math.degrees(-0.6)); c.scale(s, s)
        c.drawLine(0, -170, 0, 170, stroke(OUTLINE, 18)); c.drawLine(0, -170, 0, 170, stroke("#e8eef8", 9))
        c.drawOval(skia.Rect.MakeLTRB(-12, -150, 12, -96), fill("#3a3a4a"))
        p = skia.Path(); p.moveTo(0, -130); p.cubicTo(120, -80, -120, 40, 80, 140); c.drawPath(p, stroke(OUTLINE, 12)); c.drawPath(p, stroke("#ff4a3a", 6))
        c.restore()
    return draw


def no_hole(x, y, s, t0=0.0):
    def draw(c, t, gt, f):
        k = ez((t - t0) / 0.25)
        if k <= 0: return
        r = 60 * s * k
        c.drawCircle(x, y, r, stroke(OUTLINE, 18)); c.drawCircle(x, y, r, stroke("#d8261e", 11)); c.drawLine(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, stroke(OUTLINE, 18)); c.drawLine(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, stroke("#d8261e", 11))
    return draw


def crowd_far(n=7, seed=2):
    r = random.Random(seed); items = [(r.uniform(380, 700), r.choice(("#ff4a3a", "#ffd23a", "#3a9aff", "#4ac860", "#ff8ab8"))) for _ in range(n)]

    def draw(c, t, gt, f):
        for i, (x, cc) in enumerate(items):
            b = 6 * abs(math.sin(gt * 5 + i)); y = 1100 - b
            c.drawOval(skia.Rect.MakeLTRB(x - 18, y - 56, x + 18, y), fill(cc)); c.drawOval(skia.Rect.MakeLTRB(x - 18, y - 56, x + 18, y), stroke(OUTLINE, 4)); c.drawCircle(x, y - 70, 16, fill("#ffffff")); c.drawCircle(x, y - 70, 16, stroke(OUTLINE, 4))
            c.drawLine(x - 18, y - 40, x - 32, y - 70 - b, stroke(OUTLINE, 4)); c.drawLine(x + 18, y - 40, x + 32, y - 70 - b, stroke(OUTLINE, 4))
    return draw


def qmarks():
    def draw(c, t, gt, f):
        for i, (x, y) in enumerate(((140, 800), (600, 700), (360, 1000))):
            k = min(1, max(0, (t - 0.3 * i) / 0.2)); draw_text(c, "?", x, y + 12 * math.sin(gt * 5 + i), E.FONTS["txt"], "#ffe45e", 14, 1.3 * k, True)
    return draw


def dashed(x, y0, y1):
    def draw(c, t, gt, f):
        yy = y0 + (gt * 120) % 70
        while yy < y1:
            c.drawLine(x, yy, x, yy + 36, stroke("#ffffff", 7, 200)); yy += 70
    return draw


def word_pop(text, t0):
    def draw(c, t, gt, f):
        k = t - t0
        if k < 0: return
        z = 1 + 0.45 * max(0, 1 - k / 0.14) ** 2 + 0.02 * math.sin(k * 20)
        draw_text(c, text, 360, 420, E.FONTS["med"], "#ffffff", 22, z * 0.9, True)
    return draw


def mayor_fall():
    """canopy tilts away and mayor tumbles down to the lake"""
    ac = Actor("mayor", 0, 0, 1, [(0, state("panic", "raise_"), False)], seed=5)

    def draw(c, t, gt, f):
        # canopy drifting off up-left, tilted
        c.save(); c.translate(250 - 120 * f, 360 - 60 * f); c.rotate(math.degrees(-1.2 + 0.5 * f)); S5.canopy(c, 0, 0, 0.8, 0.0, 0.0, "#ff4a3a", "#fff4d0", risers=True, hang=260); c.restore()
        xx = 420 + 60 * f; yy = 300 + 640 * f * f + 80 * f
        c.save(); c.translate(xx, yy); c.rotate(math.degrees(2.4 * f + 0.4 * math.sin(gt * 9))); draw_character(c, "mayor", ac.pose(t, gt, 0.0), 0, 0, E.real_h(520), 1, None, legs=True); c.restore()
        draw_text(c, "WHAAA!", 560, 420 - 40 * f, E.FONTS["txt"], "#ffffff", 12, 0.8 + 0.1 * math.sin(gt * 12), True)
    return draw


def mayor_splash():
    ac = Actor("mayor", 0, 0, 1, [(0, state("shock", "raise_"), False)], seed=5)

    def draw(c, t, gt, f):
        cx, cy = 460, 1190
        rise = smooth(t / 0.25) * 150
        c.save(); c.clipRect(skia.Rect.MakeLTRB(-300, -700, 1100, cy + 6))
        c.translate(cx, cy + 30 - rise * 1.1); c.rotate(180 + 10 * math.sin(gt * 10)); draw_character(c, "mayor", ac.pose(t, gt, 0.0), 0, 0, E.real_h(520), 1, None, legs=True); c.restore()
        for i in range(3):
            rw = 60 + 160 * ((t * 1.2 + i * 0.3) % 1.0); c.drawOval(skia.Rect.MakeLTRB(cx - rw, cy - rw * 0.14, cx + rw, cy + rw * 0.14), stroke("#ffffff", 6, int(220 * (1 - ((t * 1.2 + i * 0.3) % 1.0)))))
    return draw
