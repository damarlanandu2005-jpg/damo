"""Scenes + props for W23 (Hannibal's burning oxen, Ager Falernus 217 BC). World 720x1280. Scenes are f(c, t, mode); props are extras f(c, t, gt, f).
No burned text: icons and numerals only (2000), so one picture works for both audio tracks."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth, SPECS
from rig import _sp
from scenes import lin, rad, glow, stars, moon
from scenes3 import rr, poly, W, H
from scenes2 import campfire
from scenes8 import ell, val

KP = skia.BlendMode.kPlus

SPECS.update({
    "hannibal": _sp(coat="#5a2a7a", coat2="#3a1856", pants="#1c1822", shoe="#1c1418", hat="plume", hatc="#d8b04a", plume="#f2efe6", mustache="#1c1410", brow="#1c1410", kind="armor", emblem="#d8b04a"),
    "carth": _sp(coat="#2f6a8c", coat2="#1c4262", pants="#2a2a33", hat="helmet", hatc="#9aa3b2", mustache="#2a1c14", brow="#2a1c14", kind="tabard", emblem="#f2c744"),
    "carth2": _sp(coat="#2f8c7a", coat2="#1c5c4e", pants="#2a2a33", hat="helmet", hatc="#aab0bc", mustache="#4a3220", brow="#4a3220", kind="tabard", emblem="#f2c744"),
    "carth3": _sp(coat="#4a4a9a", coat2="#2c2c6a", pants="#2a2830", hat="turban", hatc="#e8dcc0", gem="#d8b04a", mustache="#1c1410", brow="#1c1410", kind="tabard", emblem="#f2c744"),
    "roman": _sp(coat="#b42a2a", coat2="#7a1818", pants="#3a2a28", shoe="#2a1c18", hat="helmet", hatc="#b8c0cc", mustache="#5a3b22", brow="#5a3b22", kind="armor", emblem="#d8b04a"),
    "roman2": _sp(coat="#a02424", coat2="#681414", pants="#3a2a28", shoe="#2a1c18", hat="helmet", hatc="#aab2be", mustache="#a8743a", brow="#a8743a", kind="armor", emblem="#d8b04a"),
    "carth4": _sp(coat="#8a5a2a", coat2="#5a3a1a", pants="#2a2830", hat="plume", hatc="#c89a4a", plume="#c42a2a", mustache="#1c1410", brow="#1c1410", kind="armor", emblem="#f2c744"),
    "romanc": _sp(coat="#c23a2a", coat2="#821c18", pants="#3a2a28", shoe="#2a1c18", hat="plume", hatc="#d8dde6", plume="#c42a2a", mustache="#3a2a20", brow="#3a2a20", kind="armor", emblem="#e8c04a"),
    "roman3": _sp(coat="#c23a2a", coat2="#821c18", pants="#3a2a28", shoe="#2a1c18", hat="plume", hatc="#b8c0cc", plume="#e8c04a", mustache="#3a2a20", brow="#3a2a20", kind="armor", emblem="#d8b04a"),
})


# ------------------------------------------------------------------ fire
def flame(c, x, y, s, t, seed=0.0, a=255):
    """one flame, base at (x, y), ~90*s tall"""
    ph = t * 9 + seed
    h = (92 + 14 * math.sin(ph)) * s
    sway = 8 * s * math.sin(ph * 0.8)
    for k, (colr, sc) in enumerate((("#ff7a22", 1.0), ("#ffb83a", 0.72), ("#fff2a0", 0.42))):
        hh = h * sc; w = 24 * s * (1.05 - 0.2 * k)
        p = skia.Path(); p.moveTo(x - w, y); p.cubicTo(x - w * 1.1, y - hh * 0.5, x + sway * 0.6, y - hh * 0.72, x + sway, y - hh)
        p.cubicTo(x + w * 0.5 + sway * 0.4, y - hh * 0.62, x + w * 1.1, y - hh * 0.4, x + w, y)
        p.close(); c.drawPath(p, fill(colr, a))


def fire_glow(c, x, y, r, a=190):
    glow(c, x, y, r, "#ff8a2a", a)


# ------------------------------------------------------------------ scenes
def night_sky(c, y1=820, t=0.0, moon_xy=(560, 230), mode="night", star_n=90):
    if mode == "dawn":
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [("#6a7ab8", 255, 0), ("#f0a888", 255, 0.65), ("#ffd890", 255, 1)])))
        glow(c, 360, y1 - 40, 420, "#ffe0a0", 190)
        return
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [("#060a22", 255, 0), ("#14224e", 255, 0.6), ("#2a3a72", 255, 1)])))
    stars(c, 11, y1 - 160, star_n, 210, t)
    if moon_xy:
        moon(c, moon_xy[0], moon_xy[1], 54, t)


def _ridge(c, pts, color, ow=5):
    p = skia.Path(); p.moveTo(-400, 1900)
    for q in pts:
        p.lineTo(*q)
    p.lineTo(1120, 1900); p.close()
    c.drawPath(p, fill(color))
    if ow:
        q = skia.Path(); q.moveTo(*pts[0])
        for pt in pts[1:]:
            q.lineTo(*pt)
        c.drawPath(q, stroke(OUTLINE, ow))


def valley(c, t, mode="night", fires=True):
    """a closed valley: dark cliffs left and right, camp floor, ONE road leading to a narrow pass in the far centre"""
    dawn = mode == "dawn"
    night_sky(c, 800, t, (560, 190), "dawn" if dawn else "night")
    c1, c2, c3 = (("#6a6a96", "#4a4a78", "#2c2c52") if dawn else ("#141c3a", "#0e1430", "#080c22"))
    _ridge(c, [(-400, 560), (-140, 470), (60, 520), (180, 610), (300, 700), (360, 740), (420, 700), (540, 610), (660, 520), (860, 470), (1120, 560)], c1)
    _ridge(c, [(-400, 700), (-120, 640), (40, 700), (170, 790), (290, 850), (360, 868), (430, 850), (550, 790), (680, 700), (860, 640), (1120, 700)], c2)
    # floor
    c.drawRect(skia.Rect.MakeLTRB(-400, 860, W + 400, 1900), fill(None, shader=lin(0, 860, 0, 1400, [("#2c3a2c" if not dawn else "#7a8a5a", 255, 0), ("#141c14" if not dawn else "#4a5a3a", 255, 1)])))
    # the road: wide at the bottom, narrow at the pass
    p = skia.Path(); p.moveTo(330, 748); p.lineTo(390, 748); p.lineTo(560, 1900); p.lineTo(160, 1900); p.close()
    c.drawPath(p, fill(None, shader=lin(0, 748, 0, 1400, [("#8a7a62" if not dawn else "#c8b090", 255, 0), ("#5a4e3c" if not dawn else "#9a8466", 255, 1)])))
    c.drawPath(p, stroke(OUTLINE, 4))
    for k in range(7):
        yy = 790 + k * 80; w0 = 8 + k * 14
        c.drawLine(360 - w0 * 0.1, yy, 360 + w0 * 0.1, yy + 28 + k * 6, stroke("#c8b896" if not dawn else "#fff0d0", 3 + k, 90))
    # grass tufts
    rnd = random.Random(4)
    for k in range(26):
        gx = rnd.uniform(-60, 780); gy = rnd.uniform(900, 1260)
        if 190 + (gy - 800) * 0.4 < gx < 530 - (gy - 800) * 0.0 and abs(gx - 360) < 120 + (gy - 750) * 0.28:
            continue
        for j in (-1, 0, 1):
            c.drawLine(gx + j * 6, gy, gx + j * 9, gy - 18 - abs(j) * 4, stroke("#3a5a38" if not dawn else "#7a9a58", 4))


def hill(c, t, mode="night"):
    """hillside seen from the Roman guard post: slope falling away, dark pines, Roman watch-fires on the ridge"""
    night_sky(c, 760, t, (140, 200), mode)
    _ridge(c, [(-400, 700), (-100, 640), (200, 600), (420, 560), (640, 520), (900, 470), (1120, 450)], "#0e1430")
    c.drawRect(skia.Rect.MakeLTRB(-400, 820, W + 400, 1900), fill(None, shader=lin(0, 700, 0, 1400, [("#243624", 255, 0), ("#101a12", 255, 1)])))
    p = skia.Path(); p.moveTo(-400, 1900); p.lineTo(-400, 960); p.quadTo(150, 900, 420, 820); p.quadTo(620, 760, 1120, 740); p.lineTo(1120, 1900); p.close()
    c.drawPath(p, fill(None, shader=lin(0, 740, 0, 1500, [("#34502e", 255, 0), ("#14200f", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 5))
    for (px, py, s) in ((60, 900, 0.8), (640, 770, 0.7), (700, 840, 0.9), (20, 1040, 1.0), (730, 1020, 1.1), (160, 940, 0.55)):
        _pine_dark(c, px, py, s)


def _pine_dark(c, x, y, s):
    c.drawRect(skia.Rect.MakeLTRB(x - 8 * s, y - 20 * s, x + 8 * s, y + 20 * s), fill("#2a1c10"))
    for k, (w, yy) in enumerate(((95, -40), (78, -105), (58, -165), (38, -215))):
        poly(c, [(x - w * s, y + yy * s + 60 * s), (x + w * s, y + yy * s + 60 * s), (x, y + (yy - 70) * s)], "#16361e", 5)


def pass_scene(c, t, mode="night"):
    """the narrow pass seen head-on: two cliffs and a road between them"""
    night_sky(c, 920, t, (160, 160), "dawn" if mode == "dawn" else "night")
    dawn = mode == "dawn"
    _ridge(c, [(-400, 520), (-100, 420), (120, 470), (230, 640), (300, 800), (330, 900), (400, 900), (430, 800), (500, 640), (610, 470), (840, 420), (1120, 520)], "#6a6a96" if dawn else "#141c3a")
    c.drawRect(skia.Rect.MakeLTRB(-400, 900, W + 400, 1900), fill(None, shader=lin(0, 900, 0, 1400, [("#2c3a2c" if not dawn else "#7a8a5a", 255, 0), ("#141c14", 255, 1)])))
    p = skia.Path(); p.moveTo(330, 900); p.lineTo(400, 900); p.lineTo(660, 1900); p.lineTo(60, 1900); p.close()
    c.drawPath(p, fill("#6a5e48" if not dawn else "#c8b090")); c.drawPath(p, stroke(OUTLINE, 5))


# ------------------------------------------------------------------ props
def tent(x, y, s=1.0, color="#cfc2a0", flap="#8a3a2a"):
    """army tent, base centre at (x, y)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        poly(c, [(-130, 0), (130, 0), (0, -150)], color, 6)
        poly(c, [(-40, 0), (40, 0), (0, -82)], "#2a1c14", 4)
        c.drawLine(0, -150, 0, -182, stroke(OUTLINE, 6)); poly(c, [(0, -182), (34, -172), (0, -162)], flap, 4)
        c.drawLine(-130, 0, -165, 20, stroke(OUTLINE, 5)); c.drawLine(130, 0, 165, 20, stroke(OUTLINE, 5))
        c.restore()
    return draw


def fire_at(x, y, s=1.0, seed=0):
    return lambda c, t, gt, f: campfire(c, x, y, s, gt, seed)


def sticks(c, x, y, s=1.0, rot=0.0):
    """bundle of dry sticks tied with a rope"""
    c.save(); c.translate(x, y); c.rotate(math.degrees(rot)); c.scale(s, s)
    for k in range(9):
        a = (k - 4) * 0.075
        c.drawLine(-10 * math.sin(a) * 4, 46, 62 * math.sin(a) * 2 + (k - 4) * 3, -46, stroke(OUTLINE, 11)); c.drawLine(-10 * math.sin(a) * 4, 46, 62 * math.sin(a) * 2 + (k - 4) * 3, -46, stroke(["#8a5a2a", "#a8743a", "#6a4220"][k % 3], 6))
    c.drawLine(-30, 6, 30, 6, stroke(OUTLINE, 11)); c.drawLine(-30, 6, 30, 6, stroke("#d8c48a", 6))
    c.restore()


def stick_pile(x, y, s=1.0):
    def draw(c, t, gt, f):
        for k, (dx, dy, r) in enumerate(((-60, 0, 1.2), (0, -6, 1.7), (64, 2, 1.3), (-24, -52, 1.6), (36, -58, 1.0))):
            sticks(c, x + dx * s, y + dy * s, s * 0.9, math.radians(80 + 15 * (k % 3) - 20))
    return draw


def hourglass(x, y, s=1.0, t0=0.0, dur=2.4):
    """sand running out = time is running out"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -70, -150, 70, -130, "#8a5a2a", 8, 6); rr(c, -70, 130, 70, 150, "#8a5a2a", 8, 6)
        poly(c, [(-56, -130), (56, -130), (8, 0), (56, 130), (-56, 130), (-8, 0)], "#e6f6ff", 6, 120)
        c.save(); p = skia.Path(); p.moveTo(-56, -130); p.lineTo(56, -130); p.lineTo(8, 0); p.lineTo(56, 130); p.lineTo(-56, 130); p.lineTo(-8, 0); p.close(); c.clipPath(p, skia.ClipOp.kIntersect, True)
        top = -130 + 130 * k * 0.95
        poly(c, [(-60, top), (60, top), (8, 0), (-8, 0)], "#e8b84a", 0)
        bot = 130 - 100 * k
        poly(c, [(-60, 140), (60, 140), (50, bot), (0, bot - 40 * k), (-50, bot)], "#e8b84a", 0)
        c.drawLine(0, 0, 0, 120, stroke("#e8b84a", 4, 255 if k < 0.95 else 0))
        c.restore()
        poly(c, [(-56, -130), (56, -130), (8, 0), (56, 130), (-56, 130), (-8, 0)], "#ffffff", 6, 0)
        c.restore()
    return draw


def thought_deadend(x, y, s=1.0, t0=0.0):
    """thought bubble: a road that ends at a wall, with a red cross"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.3)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s * (0.6 + 0.4 * k), s * (0.6 + 0.4 * k))
        for dx, dy, r in ((-90, 165, 10), (-120, 115, 16), (-150, 55, 22)):
            ell(c, dx, dy, r, r, "#ffffff", 4)
        ell(c, 0, -30, 215, 165, "#ffffff", 7)
        poly(c, [(-20, -90), (20, -90), (90, 70), (-90, 70)], "#b8a47c", 5)
        rr(c, -120, -110, 120, -80, "#8a8a98", 6, 6)
        for j in range(5):
            c.drawLine(-110 + j * 55, -108, -110 + j * 55, -82, stroke(OUTLINE, 3))
        a = int(255 * smooth((t - t0 - 0.35) / 0.3))
        c.drawLine(-55, -75, 55, 35, stroke(OUTLINE, 24, a)); c.drawLine(55, -75, -55, 35, stroke(OUTLINE, 24, a))
        c.drawLine(-55, -75, 55, 35, stroke("#d8261e", 14, a)); c.drawLine(55, -75, -55, 35, stroke("#d8261e", 14, a))
        c.restore()
    return draw


# ------------------------------------------------------------------ the ox
def ox(c, x, y, s=1.0, flip=1, t=0.0, run=0.0, bundle=0.0, fire=0.0, rot=0.0, seed=0.0, tone=0):
    """side view ox facing +x (flip=-1 faces left); feet at y. run 0 = standing, 1 = galloping. bundle = sticks on the horns (0..1). fire = flames (0..1)."""
    c.save(); c.translate(x, y); c.rotate(math.degrees(rot)); c.scale(s * flip, s)
    body, belly, dark = (("#8a5a34", "#b88a58", "#5a3a20"), ("#6a4a34", "#9a7a58", "#3e2a1c"))[tone % 2]
    gait = t * (9 + 5 * run) + seed
    bob = -6 * run * abs(math.sin(gait)) - 1.5 * math.sin(t * 2 + seed) * (1 - run)
    c.translate(0, bob)
    # far legs
    for ph in (0.0, 3.1):
        sw = 34 * run * math.sin(gait + ph + 1.0) + 4 * math.sin(t * 2 + ph)
        lift = max(0.0, math.sin(gait + ph + 1.0)) * 22 * run
        c.drawLine(-62 + ph * 8, -70, -62 + ph * 8 + sw, -6 - lift, stroke(OUTLINE, 28)); c.drawLine(-62 + ph * 8, -70, -62 + ph * 8 + sw, -6 - lift, stroke(dark, 18))
        c.drawLine(56 - ph * 6, -70, 56 - ph * 6 + sw, -6 - lift, stroke(OUTLINE, 28)); c.drawLine(56 - ph * 6, -70, 56 - ph * 6 + sw, -6 - lift, stroke(dark, 18))
    # tail
    tw = 20 * math.sin(gait * 0.8)
    p = skia.Path(); p.moveTo(-104, -122); p.quadTo(-142 + tw, -110, -138 + tw * 1.4, -62)
    c.drawPath(p, stroke(OUTLINE, 12)); c.drawPath(p, stroke(dark, 6))
    c.drawOval(skia.Rect.MakeXYWH(-152 + tw * 1.4, -82, 28, 42), fill(dark)); c.drawOval(skia.Rect.MakeXYWH(-152 + tw * 1.4, -82, 28, 42), stroke(OUTLINE, 5))
    # body
    c.drawOval(skia.Rect.MakeLTRB(-118, -168, 108, -52), fill(body)); c.drawOval(skia.Rect.MakeLTRB(-118, -168, 108, -52), stroke(OUTLINE, 7))
    c.drawOval(skia.Rect.MakeLTRB(-84, -112, 74, -58), fill(belly, 200))
    c.drawOval(skia.Rect.MakeLTRB(40, -190, 100, -138), fill(body)); c.drawOval(skia.Rect.MakeLTRB(40, -190, 100, -138), stroke(OUTLINE, 6))    # shoulder hump
    # near legs
    for ph in (1.6, 4.7):
        sw = 34 * run * math.sin(gait + ph + 1.0) + 4 * math.sin(t * 2 + ph)
        lift = max(0.0, math.sin(gait + ph + 1.0)) * 22 * run
        for lx in (-70 + (ph - 1.6) * 5, 62 - (ph - 1.6) * 4):
            c.drawLine(lx, -76, lx + sw, -8 - lift, stroke(OUTLINE, 30)); c.drawLine(lx, -76, lx + sw, -8 - lift, stroke(body, 20))
            c.drawOval(skia.Rect.MakeXYWH(lx + sw - 15, -22 - lift, 30, 20), fill("#2a1c10")); c.drawOval(skia.Rect.MakeXYWH(lx + sw - 15, -22 - lift, 30, 20), stroke(OUTLINE, 4))
    # head, neck
    nod = -5 * run * math.sin(gait * 1.0 + 0.5) + 6 * run
    p = skia.Path(); p.moveTo(70, -170); p.cubicTo(120, -176, 150, -156 + nod, 164, -122 + nod); p.lineTo(118, -86 + nod); p.cubicTo(104, -108, 80, -112, 58, -112); p.close()
    c.drawPath(p, fill(body)); c.drawPath(p, stroke(OUTLINE, 7))
    c.drawOval(skia.Rect.MakeLTRB(126, -128 + nod, 190, -84 + nod), fill("#d8b898")); c.drawOval(skia.Rect.MakeLTRB(126, -128 + nod, 190, -84 + nod), stroke(OUTLINE, 6))
    c.drawCircle(172, -112 + nod, 4.5, fill(OUTLINE)); c.drawCircle(160, -108 + nod, 3.5, fill(OUTLINE))
    c.drawCircle(128, -150 + nod, 10, fill("#ffffff")); c.drawCircle(128, -150 + nod, 10, stroke(OUTLINE, 3)); c.drawCircle(131, -149 + nod, 5, fill(OUTLINE))
    q = skia.Path(); q.moveTo(94, -168 + nod); q.quadTo(68, -150 + nod, 58, -164 + nod); q.quadTo(76, -184 + nod, 100, -176 + nod); q.close(); c.drawPath(q, fill(dark)); c.drawPath(q, stroke(OUTLINE, 4))
    # horns (curved up and forward)
    for hx0, up in ((100, 0), (84, -8)):
        hp = skia.Path(); hp.moveTo(hx0, -176 + nod + up); hp.cubicTo(hx0 + 4, -216 + nod + up, hx0 + 38, -238 + nod + up, hx0 + 70, -226 + nod + up)
        c.drawPath(hp, stroke(OUTLINE, 16)); c.drawPath(hp, stroke("#f4ecd4", 9))
    # sticks on the horns + flame
    b = val(bundle, t); fr = val(fire, t)
    if b > 0:
        for bx, by, rt in ((160, -226 + nod, 0.35), (124, -232 + nod, 0.2)):
            sticks(c, bx, by - 6 * (1 - b), 0.5 * (0.5 + 0.5 * b), rt)
    if fr > 0:
        for bx, by in ((160, -246 + nod), (124, -252 + nod)):
            fire_glow(c, bx, by - 20, 120 * fr, 170)
            flame(c, bx, by + 8, 0.82 * fr, t, bx * 0.1 + seed)
    c.restore()


def ox_prop(x, y, s=1.0, flip=1, run=0.0, bundle=0.0, fire=0.0, seed=0.0, tone=0, rot=0.0):
    return lambda c, t, gt, f: ox(c, x, y, s, flip, gt, val(run, t), bundle, fire, rot, seed, tone)


def herd(points, s=0.5, flip=1, run=1.0, bundle=1.0, fire=1.0, rot=0.0, seed=1.0):
    """several oxen at fixed (x, y) points"""
    def draw(c, t, gt, f):
        for k, (px, py) in enumerate(points):
            ox(c, px, py, s * (1 - 0.0 * k), flip, gt, val(run, t), val(bundle, t), val(fire, t), rot, seed + k * 1.7, k)
    return draw


def ox_stream(p0, p1, n=7, s=0.5, speed=0.35, flip=1, seed=1.0, bundle=1.0, fire=1.0, spread=70, rot=None, jitter=1.0):
    """a file of running oxen moving from p0 to p1 and looping (uphill run). f = shot progress."""
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0]) if rot is None else rot
    def draw(c, t, gt, f):
        rnd = random.Random(int(seed * 10))
        items = []
        for k in range(n):
            ph = (k / n + t * speed + rnd.uniform(-0.03, 0.03)) % 1.0
            off = rnd.uniform(-spread, spread) * jitter
            px = p0[0] + (p1[0] - p0[0]) * ph - math.sin(ang) * off * 0.4; py = p0[1] + (p1[1] - p0[1]) * ph + math.cos(ang) * off * 0.5
            items.append((py, px, ph, k))
        for py, px, ph, k in sorted(items):
            sc = s * (0.55 + 0.45 * (1 - ph)) if p1[1] < p0[1] else s
            fade = min(1.0, ph * 6, (1 - ph) * 6)
            ox(c, px, py, sc, flip, gt, 1.0, val(bundle, t), val(fire, t) * fade, ang * 0.35 * flip, seed + k, k)
    return draw


def fire_dots(paths, n=40, speed=0.22, size=1.0, seed=3, a=255):
    """'thousands of moving lights': many small flames travelling along curves"""
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        for k in range(n):
            pth = paths[k % len(paths)]
            ph = (rnd.random() + gt * speed * (0.7 + 0.6 * rnd.random())) % 1.0
            idx = ph * (len(pth) - 1); i0 = int(idx); fr_ = idx - i0
            x0, y0 = pth[i0]; x1, y1 = pth[min(i0 + 1, len(pth) - 1)]
            x = x0 + (x1 - x0) * fr_ + 14 * math.sin(gt * 3 + k); y = y0 + (y1 - y0) * fr_ + 8 * math.cos(gt * 2.4 + k)
            sc = size * (0.5 + 0.5 * (1 - ph * 0.0))
            fire_glow(c, x, y - 8 * sc, 46 * sc, int(a * 0.8))
            flame(c, x, y, 0.3 * sc, gt, k * 0.7, a)
    return draw


def hand_torch(x, y, s=1.0, t0=0.0, lit=1.0):
    """a torch held upright at (x, y) = hand"""
    def draw(c, t, gt, f):
        c.drawLine(x, y + 6 * s, x, y - 60 * s, stroke(OUTLINE, 11 * s)); c.drawLine(x, y + 6 * s, x, y - 60 * s, stroke("#6a4a2a", 6 * s))
        l = val(lit, t)
        if l > 0:
            fire_glow(c, x, y - 90 * s, 120 * s * l, 170)
            flame(c, x, y - 56 * s, 0.7 * s * l, gt, x * 0.1)
    return draw


def spear(x, y, s=1.0, lean=0.0):
    """spear planted at (x, y) = hand; shaft goes up and down a bit"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.rotate(math.degrees(lean)); c.scale(s, s)
        c.drawLine(0, 90, 0, -230, stroke(OUTLINE, 11)); c.drawLine(0, 90, 0, -230, stroke("#8a6a3a", 6))
        poly(c, [(0, -290), (14, -228), (-14, -228)], "#d8dde6", 5)
        poly(c, [(0, -214), (34, -202), (0, -190)], "#c42a2a", 4)
        c.restore()
    return draw


def shield(x, y, s=1.0, color="#b42a2a"):
    """round shield standing on the ground, centre (x, y)"""
    def draw(c, t, gt, f):
        c.drawCircle(x, y, 62 * s, fill(color)); c.drawCircle(x, y, 62 * s, stroke(OUTLINE, 6))
        c.drawCircle(x, y, 40 * s, stroke("#d8b04a", 6)); c.drawCircle(x, y, 14 * s, fill("#d8b04a")); c.drawCircle(x, y, 14 * s, stroke(OUTLINE, 4))
    return draw


def road_glints(a=0.0):
    return lambda c, t, gt, f: None


def moon_prop(x, y, r=60, travel=(0, 0)):
    def draw(c, t, gt, f):
        k = smooth(f)
        moon(c, x + travel[0] * k, y + travel[1] * k, r, gt)
    return draw


def dust(x, y, w=240, a=80, seed=2):
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        for k in range(10):
            ph = (gt * 0.8 + k * 0.17) % 1.0
            px = x + rnd.uniform(-w, w) * 0.5; py = y - ph * 60
            c.drawCircle(px, py, 18 + ph * 26, fill("#c8b898", int(a * (1 - ph)), blur=10))
    return draw


def sparks(x, y, n=10, a=230, seed=5, spread=120):
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        for k in range(n):
            ph = (gt * 1.2 + rnd.random()) % 1.0
            px = x + rnd.uniform(-spread, spread) + 26 * math.sin(gt * 3 + k); py = y - ph * 160
            c.drawCircle(px, py, 3 + rnd.random() * 2, fill("#ffd24a", int(a * (1 - ph))))
    return draw


def dim(a=90, color="#050a20"):
    return lambda c, t, gt, f: c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill(color, a))


def night_tint(a=70):
    return dim(a, "#0a1440")


def sunrise_wash(a=60):
    return lambda c, t, gt, f: c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill("#ffb070", a))


# ================================================================== v2 kit: slope, herds, army, map, shield wall, cape
SLOPE_A = 0.56      # rise per px of the hillside (side view, uphill = +x)


def slope_y(x):
    """ground line of the hillside: rises left to right, flattens on the Roman ridge near x=700"""
    return 1210 - SLOPE_A * (min(x, 700) + 100) - (0 if x < 700 else 0.0)


def slope(c, t, mode="night"):
    """side view of the hill the oxen climb: ground rises from lower-left to the ridge on the right where the Roman camp sits"""
    dawn = mode == "dawn"
    night_sky(c, 900, t, (150, 190), "dawn" if dawn else "night", 110)
    far = "#6a6a96" if dawn else "#141c3a"; mid = "#4a4a78" if dawn else "#0e1430"
    _ridge(c, [(-400, 640), (-150, 560), (60, 610), (250, 520), (480, 600), (700, 500), (900, 580), (1120, 520)], far)
    _ridge(c, [(-400, 760), (-200, 700), (20, 760), (260, 690), (520, 740), (780, 660), (1120, 700)], mid)
    g1, g2 = ("#7a8a58", "#4a5a38") if dawn else ("#34502e", "#0e180c")
    p = skia.Path(); p.moveTo(-400, 1900); p.lineTo(-400, slope_y(-400))
    for xx in range(-400, 701, 50):
        p.lineTo(xx, slope_y(xx))
    p.lineTo(1120, slope_y(700)); p.lineTo(1120, 1900); p.close()
    c.drawPath(p, fill(None, shader=lin(0, 620, 0, 1500, [(g1, 255, 0), (g2, 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 5))
    rnd = random.Random(8)
    for k in range(40):
        gx = rnd.uniform(-380, 1100); gy = slope_y(gx) + rnd.uniform(20, 560)
        for j in (-1, 0, 1):
            c.drawLine(gx + j * 6, gy, gx + j * 9, gy - 16 - abs(j) * 4, stroke("#3a5a38" if not dawn else "#8aa868", 4))
    for (px, s) in ((-300, 1.0), (-120, 0.8), (60, 0.9), (210, 0.75), (330, 0.7)):
        _pine_dark(c, px, slope_y(px) + 40, s * 0.9)


def roman_ridge(c, t, mode="night"):
    """the Roman guard post on the ridge top: slope falls away on the left, tents + watch-fires on a plateau"""
    slope(c, t, mode)
    for (tx, ty, s) in ((760, slope_y(700) + 30, 1.0), (930, slope_y(700) + 70, 1.1), (1060, slope_y(700) + 20, 0.9)):
        tent(tx, ty + 60, s * 0.9, "#cfc2a0", "#b42a2a")(c, t, t, 0)


def valley2(c, t, mode="night"):
    """closed valley seen head on: tall cliffs both sides, wide camp floor, one road narrowing into a notch pass"""
    dawn = mode == "dawn"
    night_sky(c, 860, t, (590, 170), "dawn" if dawn else "night", 120)
    c1, c2, c3 = (("#7a7aa6", "#5a5a88", "#3a3a68") if dawn else ("#141c3a", "#0e1430", "#080c22"))
    _ridge(c, [(-400, 460), (-120, 380), (80, 450), (200, 580), (290, 700), (335, 760), (385, 760), (430, 700), (520, 580), (640, 450), (840, 380), (1120, 460)], c1)
    _ridge(c, [(-400, 620), (-100, 560), (60, 640), (170, 760), (270, 840), (335, 862), (385, 862), (450, 840), (550, 760), (660, 640), (840, 560), (1120, 620)], c2, 6)
    for k in range(8):   # cliff face strata
        yy = 520 + k * 38
        c.drawLine(-60 + k * 14, yy + 40, 130 + k * 12, yy, stroke(c3, 5, 90)); c.drawLine(780 - k * 14, yy + 40, 590 - k * 12, yy, stroke(c3, 5, 90))
    c.drawRect(skia.Rect.MakeLTRB(-400, 860, W + 400, 1900), fill(None, shader=lin(0, 860, 0, 1400, [("#2c3a2c" if not dawn else "#8a9a64", 255, 0), ("#141c14" if not dawn else "#5a6a42", 255, 1)])))
    p = skia.Path(); p.moveTo(335, 862); p.lineTo(385, 862); p.lineTo(600, 1900); p.lineTo(120, 1900); p.close()
    c.drawPath(p, fill(None, shader=lin(0, 862, 0, 1400, [("#8a7a62" if not dawn else "#d0b894", 255, 0), ("#5a4e3c" if not dawn else "#a08a68", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 4))
    rnd = random.Random(14)
    for k in range(34):
        gx = rnd.uniform(-60, 780); gy = rnd.uniform(930, 1330)
        if abs(gx - 360) < 60 + (gy - 862) * 0.4:
            continue
        for j in (-1, 0, 1):
            c.drawLine(gx + j * 6, gy, gx + j * 9, gy - 16 - abs(j) * 4, stroke("#3a5a38" if not dawn else "#7a9a58", 4))
    # distant gap glow (the way out)
    glow(c, 360, 820, 70, "#c8d8ff" if not dawn else "#fff0c0", 70)


def pass2(c, t, mode="night"):
    """the pass up close: two rock walls, a narrow gap with the road going through into the far plain"""
    dawn = mode == "dawn"
    night_sky(c, 940, t, (170, 160), "dawn" if dawn else "night", 100)
    far = "#7a7aa6" if dawn else "#141c3a"
    c.drawRect(skia.Rect.MakeLTRB(-400, 700, W + 400, 1000), fill("#2a3a2a" if not dawn else "#8a9a64"))
    for (ax, bx, sgn) in ((-400, 300, -1), (1120, 420, 1)):
        p = skia.Path(); p.moveTo(ax, 330); p.lineTo(ax + (bx - ax) * 0.30, 300); p.lineTo(ax + (bx - ax) * 0.52, 400); p.lineTo(ax + (bx - ax) * 0.70, 380); p.lineTo(bx - sgn * 50, 560); p.lineTo(bx + sgn * 14, 700); p.lineTo(bx - sgn * 18, 900); p.lineTo(bx, 1300); p.lineTo(ax, 1300); p.close()
        c.drawPath(p, fill(None, shader=lin(0, 330, 0, 1300, [("#2a3250" if not dawn else "#9a8a9a", 255, 0), ("#10142a" if not dawn else "#6a5a6a", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 6))
        for k in range(7):
            yy = 450 + k * 100
            c.drawLine(ax + (bx - ax) * 0.2, yy, bx - sgn * 40, yy + 30, stroke(OUTLINE, 4, 90))
    rnd = random.Random(21)
    for (ax, bx) in ((-400, 300), (1120, 420)):   # rock facets + cracks on the walls
        for k in range(9):
            fx = ax + (bx - ax) * rnd.uniform(0.15, 0.85); fy = rnd.uniform(420, 950); sz = rnd.uniform(40, 90)
            poly(c, [(fx, fy - sz), (fx + sz * 0.8, fy + sz * 0.2), (fx - sz * 0.5, fy + sz * 0.6)], "#3a4468" if not dawn else "#b8a8b8", 0, 120)
        c.drawLine(ax + (bx - ax) * 0.5, 420, ax + (bx - ax) * 0.62, 700, stroke(OUTLINE, 4, 120))
    c.drawRect(skia.Rect.MakeLTRB(-400, 1000, W + 400, 1900), fill(None, shader=lin(0, 1000, 0, 1500, [("#2c3a2c" if not dawn else "#8a9a64", 255, 0), ("#141c14" if not dawn else "#5a6a42", 255, 1)])))
    p = skia.Path(); p.moveTo(300, 960); p.lineTo(420, 960); p.lineTo(760, 1900); p.lineTo(-40, 1900); p.close()
    c.drawPath(p, fill("#6a5e48" if not dawn else "#d0b894")); c.drawPath(p, stroke(OUTLINE, 5))
    q = skia.Path(); q.moveTo(352, 705); q.lineTo(370, 705); q.lineTo(420, 960); q.lineTo(300, 960); q.close()
    c.drawPath(q, fill("#6a5e48" if not dawn else "#d0b894"))
    for (bxx, byy, bs) in ((120, 1000, 1.3), (620, 990, 1.4), (30, 1090, 1.0), (700, 1100, 1.1)):
        boulder(bxx, byy, bs, "#3a4258" if not dawn else "#8a7a8a")(c, 0, 0, 0)


def red_shield(x, y, s=1.0, rot=0.0):
    """Roman scutum: wide rounded rectangle, gold rim, boss, lightning-wing motif"""
    def draw(c):
        c.save(); c.translate(x, y); c.rotate(math.degrees(rot)); c.scale(s, s)
        rr(c, -62, -78, 62, 78, "#a82424", 7, 20)
        c.drawRoundRect(skia.Rect.MakeLTRB(-52, -68, 52, 68), 14, 14, stroke("#e8c04a", 7))
        poly(c, [(-44, -8), (-10, -22), (-26, 0), (-44, 14)], "#f2e6c0", 3); poly(c, [(44, -8), (10, -22), (26, 0), (44, 14)], "#f2e6c0", 3)
        c.drawCircle(0, 0, 17, fill("#e8c04a")); c.drawCircle(0, 0, 17, stroke(OUTLINE, 4))
        c.restore()
    return draw


def shield_wall(x0, x1, y, s=0.5, k=1.0, seed=0, jitter=1.0):
    """front-layer row of Roman shields (drawn in front of the soldiers so only heads show); k = 0..1 closes the wall from the centre outwards"""
    def draw(c, t, gt, f):
        kk = val(k, t)
        n = max(2, int((x1 - x0) / (95 * s)))
        rnd = random.Random(seed)
        for i in range(n):
            xx = x0 + (x1 - x0) * (i + 0.5) / n
            lag = abs(i - n / 2) / max(1, n / 2)
            a = smooth((kk - lag * 0.6) / 0.4)
            if a <= 0:
                continue
            red_shield(xx, y + (1 - a) * 60 + rnd.uniform(-4, 4) * jitter, s * a)(c)
    return draw


def round_shield(c, x, y, r, color="#2f6a8c"):
    c.drawCircle(x, y, r, fill(color)); c.drawCircle(x, y, r, stroke(OUTLINE, r * 0.1))
    c.drawCircle(x, y, r * 0.62, stroke("#f2e6c0", r * 0.1)); c.drawCircle(x, y, r * 0.2, fill("#f2e6c0"))


def cape(a, color="#8a1c3c", sway=0.0, tone2="#5a1028"):
    """cloak drawn behind an actor (extras layer)"""
    def draw(c, t, gt, f):
        h = a.h; x = a.x; fl = a.flip
        sh = a.y - 0.52 * h; hem = a.y - 0.06 * h
        w = 0.16 * h; fl_ = 0.30 * h + 0.03 * h * math.sin(gt * 2.4 + sway)
        p = skia.Path(); p.moveTo(x - w, sh); p.lineTo(x + w, sh)
        p.cubicTo(x + w + fl_ * 0.5 * fl, sh + 0.2 * h, x + fl_ * fl, hem - 0.1 * h, x + fl_ * 0.9 * fl, hem)
        p.lineTo(x - fl_ * 0.9 * fl, hem); p.cubicTo(x - fl_ * fl, hem - 0.1 * h, x - w - fl_ * 0.5 * fl, sh + 0.2 * h, x - w, sh); p.close()
        c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, max(3, 0.012 * h)))
        c.drawLine(x - 0.05 * h, sh + 0.04 * h, x - 0.1 * h, hem - 0.04 * h, stroke(tone2, max(3, 0.012 * h), 160))
    return draw


def carry_bundle(c, x, y, HH, t):
    sticks(c, x + 6, y - 20, HH * 0.0015 + 0.45, 0.5)


def carry_torch(c, x, y, HH, t):
    c.drawLine(x, y + 8, x, y - 70, stroke(OUTLINE, 10)); c.drawLine(x, y + 8, x, y - 70, stroke("#6a4a2a", 5))
    fire_glow(c, x, y - 100, 90, 160); flame(c, x, y - 62, 0.6, t, x * 0.1)


def carry_spear(c, x, y, HH, t):
    c.save(); c.translate(x, y)
    c.drawLine(0, 120, 0, -240, stroke(OUTLINE, 9)); c.drawLine(0, 120, 0, -240, stroke("#8a6a3a", 5))
    poly(c, [(0, -290), (12, -236), (-12, -236)], "#d8dde6", 4)
    c.restore()


def tactical_map(stage=0, t0=0.0, x=360, y=640, s=1.0):
    """parchment map (no text). stage 0: valley with blue army inside, red wall closing the pass; 1: one narrow road highlighted; 2: red moves off to the hill (arrows), blue slips out the pass"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.3)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s * (0.8 + 0.2 * k), s * (0.8 + 0.2 * k))
        rr(c, -300, -380, 300, 380, "#e8d6a8", 8, 16)
        for j in range(9):   # paper stains
            c.drawCircle(-220 + j * 60, -300 + (j * 97) % 560, 40 + (j * 13) % 30, fill("#d8c490", 70, blur=12))
        # valley (oval with cliffs), pass at the top, hill at the right
        p = skia.Path(); p.moveTo(-170, -80); p.cubicTo(-210, 120, -120, 270, 0, 280); p.cubicTo(120, 270, 210, 120, 170, -80); p.lineTo(60, -230); p.lineTo(-60, -230); p.close()
        c.drawPath(p, fill("#9ab070")); c.drawPath(p, stroke("#5a4a2a", 8))
        for yy in range(-230, 290, 60):
            c.drawLine(-190, yy, -150, yy + 10, stroke("#6a5a38", 5)); c.drawLine(190, yy, 150, yy + 10, stroke("#6a5a38", 5))
        c.drawLine(0, -230, 0, -330, stroke("#c8a868", 30)); c.drawLine(0, -230, 0, -330, stroke("#5a4a2a", 4))
        if stage >= 2:   # hill on the right
            p2 = skia.Path(); p2.moveTo(150, -140); p2.cubicTo(180, -300, 270, -320, 280, -160); p2.close()
            c.drawPath(p2, fill("#7a8a5a")); c.drawPath(p2, stroke("#5a4a2a", 6))
        # blue army inside
        ph = t * 3
        for i in range(12):
            bx = -90 + (i % 4) * 60 + 5 * math.sin(ph + i); by = 40 + (i // 4) * 60
            if stage >= 2:
                bk = smooth((t - t0 - 0.6) / 1.6)
                bx = bx * (1 - bk) + 0 * bk; by = by * (1 - bk) + (-100 - (i * 22) % 250) * bk
            c.drawRect(skia.Rect.MakeXYWH(bx - 18, by - 12, 36, 24), fill("#2f6a8c")); c.drawRect(skia.Rect.MakeXYWH(bx - 18, by - 12, 36, 24), stroke(OUTLINE, 4))
        # red wall at the pass
        if stage == 0 or stage == 1:
            wk = smooth((t - t0 - 0.2) / 0.8)
            for i in range(6):
                rx = -70 + i * 28
                c.drawRect(skia.Rect.MakeXYWH(rx - 12, -250 + (1 - wk) * -60, 24, 30), fill("#b42a2a")); c.drawRect(skia.Rect.MakeXYWH(rx - 12, -250 + (1 - wk) * -60, 24, 30), stroke(OUTLINE, 4))
        else:
            rk = smooth((t - t0 - 0.2) / 1.5)
            for i in range(6):
                rx = -70 + i * 28 + (230 - (-70 + i * 28) + 0) * rk * 0.8; ry = -250 - (i % 3) * 14 + rk * -30
                c.drawRect(skia.Rect.MakeXYWH(rx - 12, ry, 24, 30), fill("#b42a2a")); c.drawRect(skia.Rect.MakeXYWH(rx - 12, ry, 24, 30), stroke(OUTLINE, 4))
            a = int(255 * rk)
            c.drawLine(-20, -255, 150, -255, stroke("#b42a2a", 12, a))
            poly(c, [(150, -275), (190, -255), (150, -235)], "#b42a2a", 0, a)
        if stage == 1:   # the one road, pulsing
            pulse = 0.6 + 0.4 * math.sin(t * 6)
            c.drawLine(0, -230, 0, -340, stroke("#ffe45e", 18, int(220 * pulse)))
        c.restore()
    return draw


def slope_herd(rows=3, per=9, s=0.4, speed=0.18, lit=1.0, bundle=1.0, seed=1.0, xrange=(-260, 780), row_gap=76, fade=True, ox_flip=1, lead=0.0):
    """oxen climbing the hillside: staggered rows parallel to the slope, front rows bigger and lower; they travel uphill (+x) and loop"""
    ang = -math.atan(SLOPE_A)
    def draw(c, t, gt, f):
        rnd = random.Random(int(seed * 7))
        items = []
        L = xrange[1] - xrange[0]
        for r in range(rows):
            for i in range(per):
                ph = ((i + (0.5 if r % 2 else 0.0)) / per + gt * speed * (0.92 + 0.16 * rnd.random()) + lead) % 1.0
                x = xrange[0] + L * ph + rnd.uniform(-14, 14)
                y = slope_y(x) + 22 + r * row_gap - r * 0.0 + rnd.uniform(-8, 8)
                sc = s * (0.8 + 0.14 * r)
                a = 1.0
                if fade:
                    a = min(1.0, ph * 8, (1 - ph) * 8)
                items.append((y, x, sc, i * 1.9 + r * 3.1 + seed, a, r))
        for y, x, sc, sd, a, r in sorted(items):
            ox(c, x, y, sc, ox_flip, gt, 1.0, val(bundle, t), val(lit, t) * a, ang * 0.8, sd, r + int(sd))
    return draw


def floor_herd(rows=4, per=9, x0=30, x1=690, y0=960, y1=1230, s0=0.30, s1=0.52, bundle=1.0, wave=None, seed=2.0, lit_all=None, settle=True):
    """a crowd of oxen standing in the camp floor, rows from far (small, high) to near (big, low). wave=(t0, dur): each ox catches fire one after another."""
    def draw(c, t, gt, f):
        rnd = random.Random(int(seed * 13))
        items = []
        for r in range(rows):
            yy = y0 + (y1 - y0) * (r / max(1, rows - 1)); sc = s0 + (s1 - s0) * (r / max(1, rows - 1))
            for i in range(per):
                x = x0 + (x1 - x0) * (i + 0.5 + (0.45 if r % 2 else 0.0)) / (per + 0.5) + rnd.uniform(-10, 10)
                items.append((yy + rnd.uniform(-6, 6), x, sc, i * 1.3 + r * 2.1))
        n = len(items)
        order = list(range(n)); rnd.shuffle(order)
        for k, (y, x, sc, sd) in enumerate(sorted(items)):
            lit = 0.0
            if wave is not None:
                tt = wave[0] + wave[1] * order[k] / n
                lit = smooth((t - tt) / 0.4)
            elif lit_all is not None:
                lit = val(lit_all, t)
            ox(c, x, y, sc, 1 if k % 3 else -1, gt, 0.0, val(bundle, t), lit, 0.0, sd, k)
    return draw


def lights_field(rows=6, per=26, seed=4, a=255, size=0.55, speed=0.14, xr=(-340, 760)):
    """hundreds of small flames climbing the slope (seen from far)"""
    ang = -math.atan(SLOPE_A)
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        L = xr[1] - xr[0]
        for r in range(rows):
            for i in range(per):
                ph = ((i + rnd.random()) / per + gt * speed * (0.9 + 0.2 * rnd.random())) % 1.0
                x = xr[0] + L * ph
                y = slope_y(x) + 14 + r * 46 + rnd.uniform(-14, 14) + 5 * math.sin(gt * 5 + i + r)
                sc = size * (0.7 + 0.06 * r) * min(1.0, ph * 10, (1 - ph) * 10)
                fire_glow(c, x, y - 18 * sc, 34 * sc + 10, int(a * 0.55)); flame(c, x, y, 0.28 * sc * 1.8, gt, i + r * 3, a)
    return draw


def sit_fire_group(cx, cy, s=1.0):
    """tiny log seats around a campfire (props only)"""
    def draw(c, t, gt, f):
        for dx in (-90, 90):
            c.drawRoundRect(skia.Rect.MakeXYWH(cx + dx * s - 30 * s, cy + 12 * s, 60 * s, 22 * s), 8, 8, fill("#6a4a2a")); c.drawRoundRect(skia.Rect.MakeXYWH(cx + dx * s - 30 * s, cy + 12 * s, 60 * s, 22 * s), 8, 8, stroke(OUTLINE, 4))
    return draw


def smoke_wisp(x, y, a=110, n=6, seed=1):
    def draw(c, t, gt, f):
        for k in range(n):
            ph = (gt * 0.3 + k / n) % 1.0
            c.drawCircle(x + 26 * math.sin(gt + k) + ph * 30, y - ph * 280, 18 + ph * 44, fill("#9a9aa6", int(a * (1 - ph)), blur=14))
    return draw


def crowd_row(specs, xs, y, h, expr="neutral", arms="down", fl=1, seed=1, jitter_y=6, hjit=0.06):
    """actor list for a row of soldiers"""
    from tkit import act
    r = random.Random(seed); out = []
    for i, x in enumerate(xs):
        out.append(act(specs[i % len(specs)], x, h * (1 + r.uniform(-hjit, hjit)), expr, arms, seed * 10 + i, flip=fl, y=y + r.uniform(-jitter_y, jitter_y)))
    return out


# ---- camp dressing
def banner(x, y, color="#2f6a8c", s=1.0, emblem="#f2c744"):
    """pole planted at (x, y) with a waving pennant"""
    def draw(c, t, gt, f):
        c.drawLine(x, y, x, y - 300 * s, stroke(OUTLINE, 10 * s)); c.drawLine(x, y, x, y - 300 * s, stroke("#8a6a3a", 5 * s))
        sw = 10 * s * math.sin(gt * 2.6)
        p = skia.Path(); p.moveTo(x, y - 296 * s); p.cubicTo(x + 40 * s, y - 290 * s + sw, x + 80 * s, y - 300 * s - sw, x + 120 * s, y - 286 * s)
        p.lineTo(x + 120 * s, y - 214 * s); p.cubicTo(x + 80 * s, y - 226 * s - sw, x + 40 * s, y - 216 * s + sw, x, y - 222 * s); p.close()
        c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, 5 * s))
        c.drawCircle(x + 58 * s, y - 256 * s + sw * 0.3, 18 * s, fill(emblem)); c.drawCircle(x + 58 * s, y - 256 * s + sw * 0.3, 18 * s, stroke(OUTLINE, 3 * s))
    return draw


def barrel(x, y, s=1.0):
    def draw(c, t, gt, f):
        rr(c, x - 34 * s, y - 70 * s, x + 34 * s, y, "#8a5a2a", 6, 14)
        for yy in (-52, -22):
            c.drawLine(x - 34 * s, y + yy * s, x + 34 * s, y + yy * s, stroke("#4a3220", 6 * s))
    return draw


def crate(x, y, s=1.0):
    def draw(c, t, gt, f):
        rr(c, x - 40 * s, y - 70 * s, x + 40 * s, y, "#a8743a", 6, 6)
        c.drawLine(x - 40 * s, y - 70 * s, x + 40 * s, y, stroke("#6a4220", 5 * s)); c.drawLine(x + 40 * s, y - 70 * s, x - 40 * s, y, stroke("#6a4220", 5 * s))
    return draw


def spear_rack(x, y, s=1.0):
    def draw(c, t, gt, f):
        for k in range(5):
            xx = x + (k - 2) * 22 * s
            c.drawLine(xx - (k - 2) * 8 * s, y, xx, y - 210 * s, stroke(OUTLINE, 9 * s)); c.drawLine(xx - (k - 2) * 8 * s, y, xx, y - 210 * s, stroke("#8a6a3a", 5 * s))
            poly(c, [(xx, y - 246 * s), (xx + 10 * s, y - 208 * s), (xx - 10 * s, y - 208 * s)], "#d8dde6", 3)
        c.drawLine(x - 70 * s, y - 70 * s, x + 70 * s, y - 70 * s, stroke("#6a4a2a", 8 * s))
    return draw


def boulder(x, y, s=1.0, color="#3a4258"):
    def draw(c, t, gt, f):
        p = skia.Path(); p.moveTo(x - 70 * s, y); p.lineTo(x - 58 * s, y - 50 * s); p.lineTo(x - 10 * s, y - 78 * s); p.lineTo(x + 46 * s, y - 60 * s); p.lineTo(x + 74 * s, y); p.close()
        c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, 5))
        c.drawLine(x - 30 * s, y - 50 * s, x - 4 * s, y - 20 * s, stroke(OUTLINE, 3, 110))
    return draw


def war_camp(level=1):
    """background dressing for the valley floor: stacked props, banner, tents on both flanks (list of extras)"""
    out = [boulder(30, 1000, 1.0), boulder(700, 990, 1.1), tent(60, 1040, 0.85), tent(660, 1050, 0.9)]
    if level >= 1:
        out += [banner(590, 1090, "#2f6a8c", 1.0), barrel(640, 1150, 0.9), crate(56, 1140, 0.9)]
    if level >= 2:
        out += [spear_rack(150, 1110, 0.8), barrel(110, 1150, 0.7)]
    return out


