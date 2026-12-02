"""Scenes + props for W20 (Lakshmi and the two pots). World 720x1280. Scenes are f(c, t, mode); props are extras f(c, t, gt, f).
No burned text: icons only (thermometer, sun, numbers) so one picture works for both audio tracks."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth
from scenes import lin, rad, glow
from scenes3 import rr, poly, W, H
from scenes7 import gr
import scenes6 as S6

CLAY = ("#e08a50", "#b8602e", "#7a3c1c")      # light, mid, dark terracotta
CLAY_IN = ("#e8a070", "#c87440", "#8a4a26")


def val(v, t):
    """static number or f(t)"""
    return v(t) if callable(v) else v


def ell(c, cx, cy, rx, ry, colr, ow=5, a=255):
    r = skia.Rect.MakeLTRB(cx - rx, cy - ry, cx + rx, cy + ry)
    c.drawOval(r, fill(colr, a))
    if ow:
        c.drawOval(r, stroke(OUTLINE, ow))


def _lower_arc(cx, cy, rx, ry, n=24):
    return [(cx + rx * math.cos(math.pi * k / n), cy + ry * math.sin(math.pi * k / n)) for k in range(n + 1)]


# ------------------------------------------------------------------ scenes
def market(c, t, mode="day", heat=0.0):
    """open-air village market: shops behind, awning stalls far, dusty lane. heat 0..1 = summer bleach + dry ground"""
    S6.sky(c, t, mode, 760, sun=(130, 220), rays=False)
    for px, h, lean in ((40, 430, 0.1), (690, 470, -0.1)):
        S6.palm(c, px, 800, h, t, lean, 0.85)
    cols = ["#f6e2b0", "#ffc8a0", "#bfe6d0", "#f0d890", "#e8c0a0"]
    for k, x in enumerate((-90, 120, 330, 540, 750)):
        wd = 220; cc = cols[k % 5]
        S6.tiles_roof(c, x, x + wd, 610 + (k % 2) * 14, 700 + (k % 2) * 14, ["#c8503a", "#a8452e", "#c8603a"][k % 3])
        gr(c, x, 700 + (k % 2) * 14, x + wd, 900, cc, mix(cc, "#000000", 0.12), ow=5)
        rr(c, x + 30, 760, x + 100, 850, "#6a4a30", 6, 5); gr(c, x + 38, 768, x + 92, 842, "#9ad4ee", "#f6e8c0", ow=3)
        gr(c, x + 130, 770, x + 190, 900, "#8a5a30", "#6a3a20", ow=5, r=6)
    # small far stalls (awning + table) for a market feel
    for k, x in enumerate((90, 320, 590)):
        a1, a2 = [("#e8503a", "#fff2d0"), ("#2a8ac8", "#fff2d0"), ("#3aa24a", "#fff2d0")][k]
        _awning(c, x, 830, 0.42, a1, a2)
        rr(c, x - 70, 880, x + 70, 905, "#8a5a30", 4, 4)
    g0, g1 = ("#d8b888", "#a87a50") if heat < 0.3 else ("#e6c488", "#c89a5a")
    gr(c, -20, 900, 740, 1400, g0, g1)
    if heat > 0.3:
        rnd = random.Random(3)
        for k in range(22):
            x0 = rnd.uniform(-40, 740); y0 = rnd.uniform(940, 1300)
            p = skia.Path(); p.moveTo(x0, y0); p.lineTo(x0 + rnd.uniform(-30, 30), y0 + 14); p.lineTo(x0 + rnd.uniform(-40, 40), y0 + 30)
            c.drawPath(p, stroke("#7a5a38", 3, 150))
    for k in range(14):
        fx = (k * 61 + t * 14) % 760 - 20; c.drawCircle(fx, 960 + (k * 47) % 320, 2.2, fill("#fff0c8", 140))
    S6.tint(c, mode)


def _awning(c, x, ytop, s, c1, c2, pl=300):
    """striped awning (scalloped) with centre x, top y"""
    w = 330 * s; h = 80 * s
    n = 7
    for k in range(n):
        x0 = x - w / 2 + k * w / n; x1 = x0 + w / n
        poly(c, [(x0 + 6 * s, ytop), (x1 - 6 * s, ytop), (x1, ytop + h), (x0, ytop + h)], c1 if k % 2 == 0 else c2, max(2, int(4 * s)))
        pth = skia.Path(); pth.moveTo(x0, ytop + h); pth.quadTo((x0 + x1) / 2, ytop + h + 38 * s, x1, ytop + h); pth.close()
        c.drawPath(pth, fill(c1 if k % 2 == 0 else c2)); c.drawPath(pth, stroke(OUTLINE, max(2, 4 * s)))
    c.drawLine(x - w / 2, ytop, x - w / 2 - 6 * s, ytop + pl * s, stroke(OUTLINE, 10 * s)); c.drawLine(x + w / 2, ytop, x + w / 2 + 6 * s, ytop + pl * s, stroke(OUTLINE, 10 * s))


def stall_back(x, y, s=1.0, c1="#e8503a", c2="#fff2d0"):
    """awning + poles of a foreground stall; y = table-top y"""
    def draw(c, t, gt, f):
        _awning(c, x, y - 430 * s, s, c1, c2, 430 + 160)
    return draw


def stall_table(x, y, s=1.0, w=380):
    """table front (use in front=[...] so it hides the seller's legs)"""
    def draw(c, t, gt, f):
        hw = w * s / 2
        rr(c, x - hw, y, x + hw, y + 22 * s, "#c8964e", 6, 6)
        gr(c, x - hw + 8 * s, y + 22 * s, x + hw - 8 * s, y + 150 * s, "#9a6a34", "#6a4222", ow=6)
        for k in range(1, 4):
            xx = x - hw + (hw * 2) * k / 4
            c.drawLine(xx, y + 24 * s, xx, y + 148 * s, stroke("#3a2412", 3, 120))
    return draw


def temple(c, t, mode="day"):
    """festival temple gate: tiered tower, garlands, flags, rangoli on the ground"""
    S6.sky(c, t, mode, 900, sun=(600, 200), rays=False)
    for px, h, lean in ((40, 470, 0.1), (690, 500, -0.1)):
        S6.palm(c, px, 860, h, t, lean, 0.9)
    gr(c, -20, 860, 740, 1400, "#e0c898", "#b08a58")
    # base hall
    gr(c, 120, 640, 600, 900, "#f4e4c4", "#d8bc8a", ow=6)
    rr(c, 300, 720, 420, 900, "#3a1c10", 40, 7)
    glow(c, 360, 840, 120, "#ffc060", 120)
    for px in (150, 220, 500, 570):
        gr(c, px - 18, 680, px + 18, 900, "#e8c080", "#b88a50", ow=5)
    # tiers
    y = 640
    for k, (wd, h, cc) in enumerate(((440, 70, "#e8503a"), (360, 66, "#f0a030"), (290, 62, "#e8503a"), (220, 58, "#f0a030"), (150, 54, "#e8503a"))):
        poly(c, [(360 - wd / 2, y), (360 + wd / 2, y), (360 + wd / 2 - 18, y - h), (360 - wd / 2 + 18, y - h)], cc, 6)
        for j in range(5):
            xx = 360 - wd / 2 + 30 + j * (wd - 60) / 4
            rr(c, xx - 10, y - h + 14, xx + 10, y - 12, "#fff2c8", 5, 3)
        y -= h
    poly(c, [(300, y), (420, y), (360, y - 70)], "#c8503a", 6)
    c.drawLine(360, y - 70, 360, y - 120, stroke(OUTLINE, 6)); c.drawCircle(360, y - 126, 10, fill("#ffd23a")); c.drawCircle(360, y - 126, 10, stroke(OUTLINE, 4))
    # garlands + flags
    for yy, sag in ((700, 50), (760, 38)):
        p = skia.Path(); p.moveTo(-40, yy); p.quadTo(180, yy + sag * 2, 360, yy + sag); p.quadTo(540, yy + sag * 2, 760, yy)
        c.drawPath(p, stroke(OUTLINE, 14)); c.drawPath(p, stroke("#ff9a2a", 9))
        for k in range(16):
            u = k / 15; xx = -40 + u * 800; yo = yy + sag * (1 - (2 * u - 1) ** 2) * 1.6 + 8 * math.sin(t * 2 + k)
            poly(c, [(xx - 9, yo), (xx + 9, yo), (xx, yo + 26)], ["#e8503a", "#ffd23a", "#3aa24a", "#2a8ac8"][k % 4], 3)
    # rangoli
    for r_, cc in ((120, "#fff2d0"), (86, "#e8503a"), (52, "#ffd23a")):
        ell(c, 360, 1090, r_ * 1.4, r_ * 0.36, cc, 0)
    for k in range(10):
        a = k * math.pi / 5
        c.drawCircle(360 + 120 * 1.4 * math.cos(a) * 0.74, 1090 + 120 * 0.36 * math.sin(a) * 0.74, 7, fill("#3a6ad8"))
    S6.tint(c, mode)


def diagram_bg(c, t, mode="day"):
    """warm paper-like backdrop for the pot cross-section"""
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill(None, shader=lin(0, -200, 0, 1400, [("#fff1cc", 255, 0), ("#f4d8a0", 255, 0.6), ("#e0b878", 255, 1)])))
    for k in range(18):
        yy = -100 + k * 90
        c.drawLine(-400, yy, 1120, yy, stroke("#c89a58", 2, 60))
    for k in range(20):
        xx = -300 + k * 80
        c.drawLine(xx, -700, xx, 2000, stroke("#c89a58", 2, 45))
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill(None, shader=rad(360, 640, 900, [("#ffffff", 0, 0.4), ("#8a5a28", 90, 1)])))


# ------------------------------------------------------------------ props: brinjals
def brinjal(c, x, y, L=90, rot=0.0, wilt=0.0, shine=True):
    """one brinjal (aubergine); wilt 0 = glossy fresh, 1 = soft brown wrinkled"""
    c.save(); c.translate(x, y); c.rotate(rot)
    body = mix("#5a2a8c", "#6a5048", wilt); dark = mix("#3a1860", "#4a342c", wilt)
    sq = 1.0 - 0.18 * wilt
    p = skia.Path(); p.moveTo(-0.10 * L, -0.46 * L)
    p.cubicTo(-0.22 * L * sq, -0.1 * L, -0.40 * L * sq, 0.18 * L, -0.30 * L * sq, 0.40 * L)
    p.cubicTo(-0.18 * L * sq, 0.56 * L, 0.18 * L * sq, 0.56 * L, 0.30 * L * sq, 0.40 * L)
    p.cubicTo(0.40 * L * sq, 0.18 * L, 0.22 * L * sq, -0.1 * L, 0.10 * L, -0.46 * L); p.close()
    c.drawPath(p, fill(None, shader=lin(-0.35 * L, 0, 0.35 * L, 0, [(mix(body, "#ffffff", 0.16 * (1 - wilt)), 255, 0), (body, 255, 0.5), (dark, 255, 1)])))
    c.drawPath(p, stroke(OUTLINE, max(3, L * 0.05)))
    if shine and wilt < 0.5:
        sh = skia.Path(); sh.moveTo(-0.17 * L, -0.02 * L); sh.quadTo(-0.26 * L, 0.2 * L, -0.19 * L, 0.38 * L)
        c.drawPath(sh, stroke("#ffffff", max(3, L * 0.05), int(190 * (1 - wilt * 2))))
    if wilt > 0.2:
        for k in range(4):
            yy = (-0.05 + k * 0.14) * L
            c.drawLine(-0.2 * L, yy, 0.18 * L, yy + 0.03 * L, stroke("#2a1c18", max(2, L * 0.025), int(150 * wilt)))
    # calyx + stem
    cal = skia.Path(); cal.moveTo(-0.16 * L, -0.40 * L)
    for j, (dx, dy) in enumerate(((-0.2, -0.28), (-0.08, -0.3), (0, -0.36), (0.08, -0.3), (0.2, -0.28), (0.16, -0.40))):
        cal.lineTo(dx * L, dy * L)
    cal.close()
    gcol = mix("#3a9a4a", "#7a7a3a", wilt)
    c.drawPath(cal, fill(gcol)); c.drawPath(cal, stroke(OUTLINE, max(2, L * 0.04)))
    stem = skia.Path(); stem.moveTo(0, -0.38 * L); stem.quadTo(0.04 * L, -0.56 * L, 0.12 * L, -0.62 * L)
    c.drawPath(stem, stroke(OUTLINE, L * 0.10)); c.drawPath(stem, stroke(gcol, L * 0.06))
    c.restore()


def brinjal_prop(x, y, L=90, rot=0.0, wilt=0.0):
    return lambda c, t, gt, f: brinjal(c, x, y, L, rot, wilt)


def basket(x, y, s=1.0, n=6, wilt=0.0, seed=1, wide=150):
    """woven basket of brinjals; y = basket base"""
    def draw(c, t, gt, f):
        w = wide * s
        rr(c, x - w, y - 70 * s, x + w, y, "#c89a50", 16, 6)
        for k in range(1, 6):
            c.drawLine(x - w + 8, y - 70 * s + k * 12 * s, x + w - 8, y - 70 * s + k * 12 * s, stroke("#7a5424", 3, 150))
        rnd = random.Random(seed)
        for k in range(n):
            bx = x - w * 0.7 + (k + rnd.uniform(0.1, 0.9)) * (1.4 * w) / n
            brinjal(c, bx, y - 98 * s + rnd.uniform(-8, 10) * s, 92 * s, rnd.uniform(-1.2, 1.2), wilt)
        rr(c, x - w - 6 * s, y - 52 * s, x + w + 6 * s, y, "#d8aa5c", 14, 6)
        for k in range(1, 5):
            c.drawLine(x - w + 10 * s, y - 52 * s + k * 10 * s, x + w - 10 * s, y - 52 * s + k * 10 * s, stroke("#7a5424", 3, 140))
    return draw


def flies(x, y, r=60, n=5, seed=1):
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        for k in range(n):
            ph = rnd.uniform(0, 6.28); sp = rnd.uniform(2.0, 4.0)
            fx = x + r * math.cos(gt * sp + ph) * rnd.uniform(0.6, 1.0); fy = y + r * 0.6 * math.sin(gt * sp * 1.3 + ph)
            c.drawCircle(fx, fy, 5, fill("#1a1a1a")); c.drawOval(skia.Rect.MakeXYWH(fx - 7, fy - 9, 7, 5), fill("#ffffff", 180))
    return draw


# ------------------------------------------------------------------ props: pots
def _pot_body(c, cx, base, R, Hh, shade=CLAY):
    a = 0.64 * R; top = base - Hh
    p = skia.Path(); p.moveTo(cx - a, top)
    p.cubicTo(cx - 1.18 * R, top + 0.22 * Hh, cx - 1.12 * R, base - 0.18 * Hh, cx - 0.55 * R, base)
    p.lineTo(cx + 0.55 * R, base)
    p.cubicTo(cx + 1.12 * R, base - 0.18 * Hh, cx + 1.18 * R, top + 0.22 * Hh, cx + a, top); p.close()
    c.drawPath(p, fill(None, shader=lin(cx - R, 0, cx + R, 0, [(shade[0], 255, 0), (shade[1], 255, 0.45), (shade[2], 255, 1)])))
    c.drawPath(p, stroke(OUTLINE, max(4, R * 0.06)))
    # decorative band and shine
    by = top + 0.42 * Hh
    for dy, wv in ((0, 1.0), (0.09 * Hh, 0.96)):
        q = skia.Path(); q.moveTo(cx - 1.1 * R * wv, by + dy); q.quadTo(cx, by + dy + 0.16 * R, cx + 1.1 * R * wv, by + dy)
        c.drawPath(q, stroke(shade[2], max(3, R * 0.04), 150))
    sh = skia.Path(); sh.moveTo(cx - 0.78 * R, top + 0.3 * Hh); sh.quadTo(cx - 0.98 * R, top + 0.6 * Hh, cx - 0.62 * R, base - 0.2 * Hh)
    c.drawPath(sh, stroke("#ffe0b8", max(4, R * 0.06), 140))
    return top, a


def clay_pot(x, y, s=1.0, R=100, Hh=190, lid=False):
    """one clay pot (side view) with its mouth; y = base"""
    def draw(c, t, gt, f):
        top, a = _pot_body(c, x, y, R * s, Hh * s)
        ell(c, x, top, a * 1.08, a * 0.26, CLAY[0], 5)
        ell(c, x, top + 2, a * 0.86, a * 0.18, "#3a1c10", 0)
    return draw


def pot_pair(x, y, s=1.0, sand=1.0, wet=0.0, drop=None, brin=1.0, cloth=0.0, shine=0.0, drips=0.0, mist=0.0, R=112, Hh=200):
    """big pot with a small pot inside, a visible ring of sand in the gap, optional wet cloth on top.
    sand/wet/drop/cloth/brin/shine/mist may be numbers or f(t). drop: 1 = inner pot sits inside, 0 = lifted high above (descending anim = 0->1).
    y = base of the big pot."""
    def draw(c, t, gt, f):
        sk = val(sand, t); wetk = val(wet, t); dk = 1.0 if drop is None else val(drop, t); ck = val(cloth, t); bk = val(brin, t); shk = val(shine, t); mk = val(mist, t)
        Rb = R * s; Hb = Hh * s
        top, a = _pot_body(c, x, y, Rb, Hb)
        ry_o = a * 0.40; ry_i = a * 0.31
        ell(c, x, top, a * 1.14, ry_o, CLAY[0], 6)
        sandc = mix("#ecd29a", "#6a4a28", wetk)
        ell(c, x, top, a * 0.98, ry_i, mix("#2a1408", sandc, min(1.0, sk)), 0)
        if sk > 0.3:
            rnd = random.Random(7)
            for k in range(34):
                ang = rnd.uniform(0, 6.28); rr_ = rnd.uniform(0.3, 0.95)
                c.drawCircle(x + a * 0.98 * rr_ * math.cos(ang), top + ry_i * rr_ * math.sin(ang), 2.4 * s, fill(mix("#fff6d8", "#2a1a0a", wetk * 0.85), 170))
        # inner pot (smaller, so a ring of sand stays visible around it)
        Ri = Rb * 0.40; Hi = Hb * 0.66; lift = (1 - dk) * 380 * s
        ib = top + 0.26 * Hb - lift
        itop, ia = _pot_body(c, x, ib, Ri, Hi, CLAY_IN)
        ell(c, x, itop, ia * 1.12, ia * 0.30, CLAY_IN[0], 5)
        ell(c, x, itop + 1, ia * 0.90, ia * 0.22, "#2a1408", 0)
        if bk > 0 and ck < 0.6:
            for dx, rot in ((-0.45, -0.5), (0.0, 0.1), (0.45, 0.55)):
                brinjal(c, x + dx * ia, itop - 8 * s, 82 * s * 0.9, rot, 0.0, True)
        # front lip of the big pot (hides the base of the inner pot; sand ring shows behind/beside it)
        if dk > 0.5:
            outer = _lower_arc(x, top, a * 1.14, ry_o); inner = _lower_arc(x, top, a * 0.98, ry_i)[::-1]
            pth = skia.Path(); pth.moveTo(*outer[0])
            for q in outer[1:]: pth.lineTo(*q)
            for q in inner: pth.lineTo(*q)
            pth.close(); c.drawPath(pth, fill(CLAY[0])); c.drawPath(pth, stroke(OUTLINE, 5))
        # wet cloth over everything on top
        if ck > 0.01:
            cy_off = -(1 - smooth(ck)) * 320 * s
            cw = a * 1.62; yb = top + 0.34 * Hb + cy_off
            p = skia.Path(); p.moveTo(x - cw * 0.5, itop - 0.10 * Hi + cy_off)
            p.quadTo(x, itop - 0.30 * Hi + cy_off, x + cw * 0.5, itop - 0.10 * Hi + cy_off)
            p.quadTo(x + cw * 0.95, top - 0.05 * Hb + cy_off, x + cw, yb)
            for k in range(5):
                xa = x + cw - (k + 1) * cw * 0.4; p.quadTo(xa + cw * 0.2, yb + 24 * s, xa, yb - 4 * s)
            p.quadTo(x - cw * 0.95, top - 0.05 * Hb + cy_off, x - cw * 0.5, itop - 0.10 * Hi + cy_off); p.close()
            c.drawPath(p, fill(None, shader=lin(0, itop - 0.3 * Hi + cy_off, 0, yb + 30, [("#9cc4e4", 255, 0), ("#5f8ec0", 255, 0.7), ("#46709e", 255, 1)])))
            c.drawPath(p, stroke(OUTLINE, 6))
            for k in range(5):
                fx = x - cw * 0.62 + k * cw * 0.31
                q = skia.Path(); q.moveTo(fx, itop + cy_off); q.quadTo(fx + 8, (itop + yb) / 2, fx - 4, yb - 6 * s); c.drawPath(q, stroke("#3a5a84", 3, 150))
            for k in range(5):
                ph = (gt * 0.9 + k * 0.23) % 1.0
                c.drawOval(skia.Rect.MakeXYWH(x - cw * 0.85 + k * cw * 0.43 - 5, yb + 10 * s + ph * 70 * s, 10, 16), fill("#bfe6ff", int(235 * (1 - ph))))
        if mk > 0:
            for k in range(5):
                ph = (gt * 0.7 + k * 0.2) % 1.0
                wx = x - a * 1.0 + k * a * 0.5
                c.drawCircle(wx + 8 * math.sin(gt * 3 + k), top - 20 * s - ph * 150 * s, 10 + ph * 14, fill("#ffffff", int(110 * mk * (1 - ph))))
        if shk > 0:
            glow(c, x, itop, 200 * s, "#ffffff", int(90 * shk))
            for k in range(3):
                S6.sparkle(c, x + (k - 1) * ia * 1.2, itop - 40 * s - (k % 2) * 40 * s, 30 * s * shk, gt * 2.0 + k)
    return draw


def local_to_world(lx, ly, s, deg, X, Y):
    th = math.radians(deg)
    return lx + s * (X * math.cos(th) - Y * math.sin(th)), ly + s * (X * math.sin(th) + Y * math.cos(th))


def sand_bowl(x, y, s=1.0, tilt=0.0):
    """clay bowl full of sand; (x,y) = centre of the bowl; tilt in degrees"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.rotate(val(tilt, t)); c.scale(s, s)
        p = skia.Path(); p.moveTo(-66, -16); p.cubicTo(-62, 64, 62, 64, 66, -16); p.close()
        c.drawPath(p, fill(None, shader=lin(-66, 0, 66, 0, [("#e8a070", 255, 0), ("#c06a34", 255, 0.5), ("#8a4a26", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 6))
        ell(c, 0, -16, 66, 17, "#e2c58a", 6)
        for k in range(8):
            c.drawCircle(-40 + k * 11, -16 + 5 * math.sin(k * 2), 3, fill("#a8844a"))
        c.restore()
    return draw


def sand_pour(x0, y0, x1, y1, t0=0.0, dur=99.0):
    """granular stream of sand from (x0,y0) to (x1,y1)"""
    def draw(c, t, gt, f):
        if t < t0 or t > t0 + dur:
            return
        for j in range(40):
            ph = (gt * 2.4 + j / 40.0) % 1.0
            px = x0 + (x1 - x0) * ph + 6 * math.sin(j * 5.1); py = y0 + (y1 - y0) * ph * (0.4 + 0.6 * ph)
            c.drawCircle(px, py, 5.5, fill("#ecd29a")); c.drawCircle(px, py, 5.5, stroke("#8a6a3a", 2))
    return draw


def big_vessel(x, y, s=1.0, steam=1.0):
    """large brass cooking vessel for the temple kitchen; y = base"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        c.drawOval(skia.Rect.MakeXYWH(-150, -14, 300, 34), fill("#000000", 70, blur=8))
        p = skia.Path(); p.moveTo(-110, -150); p.cubicTo(-190, -130, -190, -10, -110, 0); p.lineTo(110, 0); p.cubicTo(190, -10, 190, -130, 110, -150); p.close()
        c.drawPath(p, fill(None, shader=lin(-170, 0, 170, 0, [("#ffe27a", 255, 0), ("#d8a830", 255, 0.5), ("#8a6418", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 7))
        ell(c, 0, -150, 112, 26, "#fff0a8", 7); ell(c, 0, -148, 92, 18, "#5a3a10", 0)
        for sx in (-1, 1):
            c.drawCircle(sx * 176, -100, 20, stroke(OUTLINE, 9)); c.drawCircle(sx * 176, -100, 20, stroke("#d8a830", 5))
        sh = skia.Path(); sh.moveTo(-130, -110); sh.quadTo(-146, -50, -100, -14); c.drawPath(sh, stroke("#fffbe0", 7, 170))
        for k in range(6):
            ph = (gt * 0.45 + k / 6.0) % 1.0
            c.drawCircle(-50 + 20 * k + 14 * math.sin(gt * 2 + k), -170 - ph * 230, 18 + ph * 26, fill("#ffffff", int(150 * steam * (1 - ph))))
        c.restore()
    return draw


def sand_scoop(x0, y0, x1, y1, t0=0.0, dur=1.0):
    """a handful of sand falling from (x0,y0) to (x1,y1) over [t0,t0+dur] with a small bowl"""
    def draw(c, t, gt, f):
        k = (t - t0) / dur
        rr(c, x0 - 52, y0 - 8, x0 + 52, y0 + 34, "#b88a4a", 12, 5)
        if 0 <= k <= 1.3:
            for j in range(18):
                ph = (k * 1.6 - j * 0.045)
                if 0 < ph < 1:
                    px = x0 + (x1 - x0) * ph + 10 * math.sin(j * 2.1); py = y0 + (y1 - y0) * ph * ph + 0 * ph
                    c.drawCircle(px, py, 5.5, fill("#e2c58a")); c.drawCircle(px, py, 5.5, stroke("#8a6a3a", 2))
    return draw


def lota(x, y, s=1.0, tilt=0.0):
    """brass water vessel; (x,y) = centre of the body; tilt in degrees (positive = pour to the right)"""
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.rotate(val(tilt, t)); c.scale(s, s)
        p = skia.Path(); p.moveTo(-34, -86); p.cubicTo(-92, -60, -96, 50, -56, 86); p.lineTo(56, 86); p.cubicTo(96, 50, 92, -60, 34, -86); p.close()
        c.drawPath(p, fill(None, shader=lin(-90, 0, 90, 0, [("#ffe27a", 255, 0), ("#d8a830", 255, 0.5), ("#8a6418", 255, 1)]))); c.drawPath(p, stroke(OUTLINE, 6))
        ell(c, 0, -86, 38, 12, "#fff0a8", 5)
        c.drawLine(-70, -10, 70, -10, stroke("#8a6418", 4, 160)); c.drawLine(-76, 30, 76, 30, stroke("#8a6418", 4, 160))
        sh = skia.Path(); sh.moveTo(-62, -40); sh.quadTo(-76, 10, -50, 60); c.drawPath(sh, stroke("#fffbe0", 6, 170))
        c.restore()
    return draw


def pour(x0, y0, x1, y1, t0=0.0, dur=99.0, w=14, splash=True):
    """water stream from (x0,y0) down to (x1,y1) with droplets and splash rings at the end"""
    def draw(c, t, gt, f):
        if t < t0 or t > t0 + dur:
            return
        k = min(1.0, (t - t0) / 0.18)
        ex = x0 + (x1 - x0) * k; ey = y0 + (y1 - y0) * k
        p = skia.Path(); p.moveTo(x0, y0); p.quadTo(x0 + (ex - x0) * 0.25, y0 + (ey - y0) * 0.55, ex, ey)
        c.drawPath(p, stroke("#2a6aa8", w + 6, 255)); c.drawPath(p, stroke("#8ad0ff", w, 255)); c.drawPath(p, stroke("#e8f8ff", w * 0.3, 200))
        for j in range(6):
            ph = (gt * 2.6 + j / 6.0) % 1.0
            c.drawCircle(x1 + 28 * math.sin(j * 2.3) * ph, y1 - 20 * math.sin(ph * 3.14) * 1.2 + 14 * ph, 5 * (1 - ph) + 1.5, fill("#bfe6ff", int(220 * (1 - ph))))
        if splash:
            for j in range(2):
                ph = (gt * 1.4 + j * 0.5) % 1.0
                c.drawOval(skia.Rect.MakeXYWH(x1 - 60 * ph - 8, y1 - 6 * ph - 4, 120 * ph + 16, 14 * ph + 6), stroke("#e8f8ff", 4, int(200 * (1 - ph))))
    return draw


# ------------------------------------------------------------------ props: heat and icons
def thermo(x, y, s=1.0, level=0.5, hot=True):
    """thermometer icon; level 0..1 (number or f(t)); hot = red mercury, else blue"""
    def draw(c, t, gt, f):
        lv = val(level, t)
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -22, -150, 22, 100, "#fff6e0", 22, 7)
        ell(c, 0, 108, 40, 40, "#fff6e0", 7)
        mc = "#ff3a2a" if hot else "#3a9aff"
        ell(c, 0, 108, 28, 28, mc, 0)
        h = 230 * lv
        rr(c, -9, 100 - h, 9, 108, mc, 8, 0)
        for k in range(5):
            c.drawLine(24, -130 + k * 45, 40, -130 + k * 45, stroke(OUTLINE, 5))
        c.restore()
    return draw


def big_sun(x, y, r=130, grow=0.0):
    def draw(c, t, gt, f):
        k = 1.0 + 0.1 * math.sin(gt * 4) + grow * smooth(t / 1.6)
        glow(c, x, y, r * 3 * k, "#ffb040", 150)
        for j in range(16):
            a0 = j * math.pi / 8 + gt * 0.4
            poly(c, [(x + r * 1.15 * k * math.cos(a0 - 0.1), y + r * 1.15 * k * math.sin(a0 - 0.1)), (x + r * 1.6 * k * math.cos(a0), y + r * 1.6 * k * math.sin(a0)), (x + r * 1.15 * k * math.cos(a0 + 0.1), y + r * 1.15 * k * math.sin(a0 + 0.1))], "#ffd23a", 5)
        ell(c, x, y, r * k, r * k, "#ffe45e", 8)
        ell(c, x, y, r * 0.75 * k, r * 0.75 * k, "#fff3a0", 0, 160)
    return draw


def heat_wash(a=70, ramp=0.5):
    """orange cast + rising wavy shimmer lines over the whole frame"""
    def draw(c, t, gt, f):
        k = smooth(t / ramp) if ramp else 1.0
        c.drawRect(skia.Rect.MakeWH(W, H), fill("#ff9a2a", int(a * k)))
        for j in range(9):
            y0 = 360 + j * 95 - (gt * 40 % 95)
            p = skia.Path(); p.moveTo(-20, y0)
            for xx in range(0, 760, 40):
                p.lineTo(xx, y0 + 8 * math.sin(xx * 0.03 + gt * 3 + j))
            c.drawPath(p, stroke("#fff0c0", 3, int(70 * k)))
    return draw


def toss(x0, y0, x1, y1, t0=0.0, n=5, wilt=0.9, dur=0.7, L=70):
    """brinjals thrown in arcs from (x0,y0) to (x1,y1)"""
    def draw(c, t, gt, f):
        for k in range(n):
            u = (t - t0 - k * 0.16) / dur
            if 0 < u < 1:
                px = x0 + (x1 - x0) * u + 18 * math.sin(k * 3.1); py = y0 + (y1 - y0) * u - 260 * math.sin(math.pi * u) * (0.8 + 0.1 * (k % 3))
                brinjal(c, px, py, L, 6.0 * u + k, wilt, False)
    return draw


def dump(x, y, s=1.0, n=9, wilt=0.9):
    """rubbish heap of wilted brinjals in a pit"""
    def draw(c, t, gt, f):
        ell(c, x, y + 8 * s, 190 * s, 40 * s, "#5a3a22", 6)
        rnd = random.Random(4)
        for k in range(n):
            brinjal(c, x - 130 * s + rnd.uniform(0, 260) * s, y - rnd.uniform(0, 36) * s, 66 * s, rnd.uniform(-1.6, 1.6), wilt, False)
        ell(c, x, y + 20 * s, 200 * s, 30 * s, "#5a3a22", 0, 90)
    return draw


def thought_plant(x, y, s=1.0, t0=0.0):
    """thought bubble with a silly brinjal plant growing from a heap of sand"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.3)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s * (0.6 + 0.4 * k), s * (0.6 + 0.4 * k))
        for dx, dy, r in ((-90, 150, 10), (-120, 100, 16), (-150, 40, 22)):
            ell(c, dx, dy, r, r, "#ffffff", 4)
        ell(c, 0, -30, 210, 150, "#ffffff", 7)
        ell(c, 0, 80, 110, 26, "#e2c58a", 5)
        grow = smooth((t - t0 - 0.3) / 0.9)
        c.drawLine(0, 72, 0, 72 - 120 * grow, stroke(OUTLINE, 12)); c.drawLine(0, 72, 0, 72 - 120 * grow, stroke("#3aa24a", 7))
        for sx, dy in ((-1, 30), (1, 55)):
            if grow > 0.4:
                ell(c, sx * 36, 72 - dy * 1.5, 34 * grow, 15 * grow, "#4ac25a", 4)
        if grow > 0.75:
            brinjal(c, -24, 4, 70, 0.3, 0.0, True); brinjal(c, 32, 12, 62, -0.3, 0.0, True)
        c.restore()
    return draw


def cutaway_pots(x, y, s=1.0, t0=0.0, W=190, Hh=360):
    """cross-section diagram (clear U-shaped walls): wet sand between two pots; water drops -> white evaporation lines (up) -> red heat arrows (out) -> inner pot turns cool blue.
    y = base of the big pot. Icons only. Animation clock = t - t0."""
    def draw(c, t, gt, f):
        k = t - t0
        Wd = W * s; H = Hh * s; top = y - H
        def ushape(xc, w, ytop, ybot):
            p = skia.Path(); p.moveTo(xc - w, ytop); p.lineTo(xc - w, ybot - 0.42 * (ybot - ytop))
            p.cubicTo(xc - w, ybot - 0.04 * (ybot - ytop), xc - 0.55 * w, ybot, xc, ybot)
            p.cubicTo(xc + 0.55 * w, ybot, xc + w, ybot - 0.04 * (ybot - ytop), xc + w, ybot - 0.42 * (ybot - ytop)); p.lineTo(xc + w, ytop); p.close()
            return p
        # outer pot: sand inside, thick clay wall
        po = ushape(x, Wd, top, y)
        c.drawPath(po, fill("#7a5834"))
        rnd = random.Random(5)
        for j in range(220):
            px = x + rnd.uniform(-1.0, 1.0) * Wd; py = top + rnd.uniform(0, 1) * H
            if po.contains(px, py):
                c.drawCircle(px, py, rnd.uniform(1.8, 3.8) * s, fill(rnd.choice(["#a07a48", "#5a4024", "#c8a068", "#8a6838"]), 220))
        c.drawPath(po, stroke(OUTLINE, 46 * s)); c.drawPath(po, stroke(CLAY[1], 34 * s))
        c.drawPath(po, stroke(CLAY[0], 8 * s, 180))
        rr(c, x - Wd - 26 * s, top - 14 * s, x - Wd + 26 * s, top + 10 * s, CLAY[0], 6, 5); rr(c, x + Wd - 26 * s, top - 14 * s, x + Wd + 26 * s, top + 10 * s, CLAY[0], 6, 5)
        # inner pot
        wi = Wd * 0.38; itop = top - 0.10 * H; ib = y - 0.12 * H
        pi_ = ushape(x, wi, itop, ib)
        cool = smooth((k - 3.3) / 1.2)
        c.drawPath(pi_, fill(mix("#fff2d0", "#bfe6ff", cool)))
        for dx, dy, rot in ((-0.45, 0.30, 0.5), (0.45, 0.34, -0.5), (-0.05, 0.52, 0.2), (0.0, 0.76, 1.3)):
            brinjal(c, x + dx * wi, itop + dy * (ib - itop), 78 * s, rot, 0.0, True)
        c.drawPath(pi_, stroke(OUTLINE, 32 * s)); c.drawPath(pi_, stroke(CLAY_IN[1], 22 * s)); c.drawPath(pi_, stroke(CLAY_IN[0], 6 * s, 170))
        rr(c, x - wi - 18 * s, itop - 12 * s, x - wi + 18 * s, itop + 8 * s, CLAY_IN[0], 5, 5); rr(c, x + wi - 18 * s, itop - 12 * s, x + wi + 18 * s, itop + 8 * s, CLAY_IN[0], 5, 5)
        if cool > 0:
            glow(c, x, (itop + ib) / 2, wi * 2.4, "#8ad0ff", int(170 * cool))
            for j in range(5):
                S6.sparkle(c, x + (j - 2) * wi * 0.4, itop + 0.2 * (ib - itop) + (j % 2) * 70 * s, 24 * s * cool, gt * 1.6 + j)
        # water drops in the sand gap (beat 1)
        wk = smooth(k / 0.8)
        for side in (-1, 1):
            for row in range(3):
                px = x + side * Wd * (0.66 + 0.1 * (row % 2)); py = top + (60 + row * 95) * s
                ell(c, px, py + 5 * math.sin(gt * 3 + row + side), 13 * wk * s, 19 * wk * s, "#8ad0ff", 3)
        # evaporation: wavy white lines rising from the wet sand (beat 2)
        ek = smooth((k - 1.2) / 0.8)
        if ek > 0:
            for side in (-1, 1):
                for j in range(3):
                    ph = (gt * 0.5 + j / 3.0) % 1.0
                    ax = x + side * Wd * (0.66 + (j - 1) * 0.1); ay = top - 22 * s - ph * 250 * s
                    wob = 16 * math.sin(gt * 4 + j * 2 + ph * 7)
                    wp = skia.Path(); wp.moveTo(ax + wob, ay)
                    for u in range(1, 6):
                        wp.lineTo(ax + wob * (-1) ** u * 0.85, ay + u * 26 * s)
                    al = int(240 * ek * (1 - ph * 0.7))
                    c.drawPath(wp, stroke("#3a7ac8", 15, al)); c.drawPath(wp, stroke("#ffffff", 9, al))
        # heat leaving: big red arrows pointing OUT of the pot (beat 3)
        hk = smooth((k - 2.3) / 0.8)
        if hk > 0:
            for side in (-1, 1):
                for j in range(2):
                    ph = (gt * 0.45 + j * 0.5) % 1.0
                    ax = x + side * (wi * 0.9 + ph * Wd * 1.0); ay = itop + (0.38 + 0.26 * j) * (ib - itop)
                    c.save(); c.translate(ax, ay); c.scale(side * 1.0, 1.0)
                    poly(c, [(-46 * s, -16 * s), (8 * s, -16 * s), (8 * s, -38 * s), (58 * s, 0), (8 * s, 38 * s), (8 * s, 16 * s), (-46 * s, 16 * s)], "#ff5a3a", 5, int(245 * hk * (1 - ph * 0.45)))
                    c.restore()
    return draw
