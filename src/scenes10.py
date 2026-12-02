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
