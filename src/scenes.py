"""Procedural backgrounds: textures, real light sources (glow), props, depth. World = 720x1280."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE

W, H = 720, 1280
KP = skia.BlendMode.kPlus


def lin(x0, y0, x1, y1, stops):
    return skia.GradientShader.MakeLinear([(x0, y0), (x1, y1)], [col(c, a) for c, a, _ in stops], [p for _, _, p in stops])


def rad(cx, cy, r, stops):
    return skia.GradientShader.MakeRadial((cx, cy), r, [col(c, a) for c, a, _ in stops], [p for _, _, p in stops])


def glow(c, x, y, r, color, a=255):
    c.drawCircle(x, y, r, fill(None, shader=rad(x, y, r, [(color, a, 0), (color, int(a * 0.35), 0.4), (color, 0, 1)]), blend=KP))


def texture(c, path_or_rect, freq=(0.02, 0.02), octaves=3, seed=1, alpha=0.35, blend=skia.BlendMode.kSoftLight):
    sh = skia.PerlinNoiseShader.MakeFractalNoise(freq[0], freq[1], octaves, seed)
    p = skia.Paint(AntiAlias=True, Shader=sh)
    p.setAlphaf(alpha)
    p.setBlendMode(blend)
    c.save()
    if isinstance(path_or_rect, skia.Path):
        c.clipPath(path_or_rect, True)
        c.drawPaint(p)
    else:
        c.clipRect(path_or_rect)
        c.drawPaint(p)
    c.restore()


def rect_path(x0, y0, x1, y1):
    p = skia.Path(); p.addRect(skia.Rect.MakeLTRB(x0, y0, x1, y1)); return p


def sky(c, top, mid, bot, y1=900):
    c.drawRect(skia.Rect.MakeLTRB(-400, -600, W + 400, y1), fill(None, shader=lin(0, -300, 0, y1, [(top, 255, 0), (mid, 255, 0.55), (bot, 255, 1)])))


def stars(c, seed, ymax, n=70, a=200, t=0):
    r = random.Random(seed)
    for i in range(n):
        x, y = r.uniform(-100, W + 100), r.uniform(-200, ymax)
        tw = 0.6 + 0.4 * math.sin(t * 3 + i)
        c.drawCircle(x, y, r.uniform(0.8, 2.2), fill("#ffffff", int(a * tw)))


def clouds(c, t, y, seed, color, a, speed=12, n=7, scale=1.0):
    r = random.Random(seed)
    for i in range(n):
        x = (r.uniform(-200, W + 200) + t * speed * (0.6 + 0.8 * r.random())) % (W + 600) - 300
        yy = y + r.uniform(-90, 90)
        for k in range(5):
            c.drawOval(skia.Rect.MakeXYWH(x + k * 55 * scale - 130, yy + r.uniform(-20, 20), 230 * scale, 90 * scale), fill(color, a, blur=28))


def moon(c, x, y, rr, t=0):
    glow(c, x, y, rr * 4.2, "#9db8e8", 120)
    c.drawCircle(x, y, rr, fill("#eef3ff"))
    for (dx, dy, k) in ((-0.3, -0.2, 0.22), (0.25, 0.15, 0.3), (0.0, 0.45, 0.16)):
        c.drawCircle(x + dx * rr, y + dy * rr, k * rr, fill("#cfd8ee", 160))


def sea(c, t, hy, bot, ctop, cbot, amp=8, layers=6, speed=1.0, foam=True, seed=3):
    c.drawRect(skia.Rect.MakeLTRB(-400, hy, W + 400, bot), fill(None, shader=lin(0, hy, 0, bot, [(ctop, 255, 0), (cbot, 255, 1)])))
    r = random.Random(seed)
    for L in range(layers):
        f = L / max(1, layers - 1)
        y = hy + (bot - hy) * (f ** 1.6) * 0.95 + 6
        a = amp * (0.3 + f * 1.6)
        p = skia.Path(); p.moveTo(-400, bot)
        x = -400
        while x <= W + 400:
            p.lineTo(x, y + math.sin(x * (0.012 - f * 0.006) + t * (1.2 + f) * speed + L * 1.7) * a)
            x += 14
        p.lineTo(W + 400, bot); p.close()
        shade = mix(ctop, cbot, f * 0.8 + 0.1)
        c.drawPath(p, fill(shade, 130))
        if foam:
            q = skia.Path(); x = -400; q.moveTo(x, y + math.sin(x * (0.012 - f * 0.006) + t * (1.2 + f) * speed + L * 1.7) * a)
            while x <= W + 400:
                q.lineTo(x, y + math.sin(x * (0.012 - f * 0.006) + t * (1.2 + f) * speed + L * 1.7) * a); x += 14
            c.drawPath(q, stroke("#dfeaff", 1.5 + f * 3, int(70 + 90 * f)))


def rain(c, t, n=170, wind=0.25, a=110, length=46, speed=1900):
    r = random.Random(11)
    for i in range(n):
        x0, y0 = r.uniform(-100, W + 100), r.uniform(0, H)
        sp = speed * r.uniform(0.8, 1.2)
        y = (y0 + t * sp) % (H + 120) - 60
        x = x0 - (y - y0) * wind
        c.drawLine(x, y, x - wind * length, y + length, stroke("#cfe0ff", r.uniform(1.2, 2.4), a))


def flash_val(t, times):
    v = 0.0
    for t0 in times:
        for k, amp in ((0.0, 1.0), (0.13, 0.8)):
            d = t - (t0 + k)
            if d >= 0:
                v = max(v, amp * math.exp(-d / 0.06))
    return v


def bolt(c, x, y, seed, alpha):
    r = random.Random(seed)
    p = skia.Path(); p.moveTo(x, y)
    for i in range(9):
        x += r.uniform(-50, 50); y += r.uniform(50, 80); p.lineTo(x, y)
    c.drawPath(p, stroke("#cfe0ff", 14, int(80 * alpha), ) )
    c.drawPath(p, stroke("#ffffff", 4, int(255 * alpha)))


def vignette(c, a=150):
    c.drawRect(skia.Rect.MakeWH(W, H), fill(None, shader=rad(W / 2, H / 2, 900, [("#000000", 0, 0.45), ("#000000", a, 1)])))


# ------------------------------------------------------------------ props
def lighthouse(c, x, by, h, t, lamp=1.0, beam_a=0.0, dark=0.0):
    w0, w1 = h * 0.19, h * 0.12
    top = by - h
    body = skia.Path(); body.moveTo(x - w0, by); body.lineTo(x - w1, top); body.lineTo(x + w1, top); body.lineTo(x + w0, by); body.close()
    c.drawPath(body, fill("#e9e6df"))
    n = 5
    for i in range(n):  # red bands
        if i % 2 == 0:
            y0, y1 = by - h * (i + 1) / n, by - h * i / n
            f0, f1 = (by - y0) / h, (by - y1) / h
            band = skia.Path(); band.moveTo(x - (w0 + (w1 - w0) * f1), y1); band.lineTo(x - (w0 + (w1 - w0) * f0), y0)
            band.lineTo(x + (w0 + (w1 - w0) * f0), y0); band.lineTo(x + (w0 + (w1 - w0) * f1), y1); band.close()
            c.drawPath(band, fill("#b8312f"))
    texture(c, body, (0.05, 0.03), 3, 4, 0.5)
    c.drawPath(body, fill(None, shader=lin(x - w0, 0, x + w0, 0, [("#0a1226", int(120 + 80 * dark), 0), ("#0a1226", 0, 0.5), ("#05080f", 140, 1)])))
    c.drawPath(body, stroke(OUTLINE, 5))
    for k in range(3):  # windows
        wy = by - h * (0.2 + k * 0.22)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 9, wy, 18, 30), 9, 9), fill("#1b2336"))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 9, wy, 18, 30), 9, 9), stroke(OUTLINE, 3))
    # gallery + lantern room
    c.drawRect(skia.Rect.MakeLTRB(x - w1 - 18, top - 8, x + w1 + 18, top + 10), fill("#2a2f3d")); c.drawRect(skia.Rect.MakeLTRB(x - w1 - 18, top - 8, x + w1 + 18, top + 10), stroke(OUTLINE, 4))
    lr = skia.Rect.MakeLTRB(x - w1 * 0.8, top - h * 0.1, x + w1 * 0.8, top - 8)
    c.drawRect(lr, fill(mix("#2d3447", "#ffd88a", lamp * 0.9)))
    c.drawRect(lr, stroke(OUTLINE, 4))
    dome = skia.Path(); dome.moveTo(x - w1 * 0.9, top - h * 0.1); dome.quadTo(x, top - h * 0.2, x + w1 * 0.9, top - h * 0.1); dome.close()
    c.drawPath(dome, fill("#b8312f")); c.drawPath(dome, stroke(OUTLINE, 4))
    if lamp > 0.02:
        lx, ly = x, top - h * 0.05
        glow(c, lx, ly, h * 0.5, "#ffd27a", int(230 * lamp))
        for sgn in (-1, 1):  # rotating beam seen from the side: brighter when it points toward the viewer
            vis = 0.3 + 0.7 * max(0.0, math.cos(beam_a) * sgn)
            ln = 1000 * sgn
            p = skia.Path(); p.moveTo(lx, ly); p.lineTo(lx + ln, ly - 150 * vis - 40); p.lineTo(lx + ln, ly + 150 * vis + 40); p.close()
            c.drawPath(p, fill(None, shader=lin(lx, ly, lx + ln, ly, [("#ffe9a8", int(170 * lamp * vis), 0), ("#ffe9a8", int(40 * lamp * vis), 0.6), ("#ffe9a8", 0, 1)]), blend=KP))


def ship(c, x, y, s, t, kind="merchant", tilt=0.0, night=0.0, lit=True, torn=0.0, seed=0):
    bob = math.sin(t * 1.3 + seed) * 5 * s
    c.save(); c.translate(x, y + bob); c.rotate(tilt + math.sin(t * 0.9 + seed) * 1.5); c.scale(s, s)
    hull_c = "#4b2f1e" if kind == "merchant" else "#16141a"
    sail_c = "#e8dcc0" if kind == "merchant" else "#2b2a33"
    hull_c, sail_c = mix(hull_c, "#0b1020", night), mix(sail_c, "#0b1020", night * 0.8)
    hull = skia.Path(); hull.moveTo(-190, -40); hull.lineTo(190, -60); hull.cubicTo(170, 40, 100, 70, 0, 70); hull.cubicTo(-100, 70, -170, 40, -190, -40); hull.close()
    for mx, mh, sw in ((-90, 330, 120), (40, 400, 150), (150, 270, 90)):
        c.drawLine(mx, -50, mx, -50 - mh, stroke(OUTLINE, 14)); c.drawLine(mx, -50, mx, -50 - mh, stroke("#5a3b25" if kind == "merchant" else "#26222a", 8))
        sp = skia.Path(); sp.moveTo(mx - sw, -70 - mh * 0.85); sp.quadTo(mx, -70 - mh * 0.85 - 30, mx + sw, -70 - mh * 0.85)
        sp.quadTo(mx + sw + 20, -70 - mh * 0.4, mx + sw * 0.9, -70 - mh * 0.12); sp.quadTo(mx, -70 - mh * 0.12 + 28, mx - sw * 0.9, -70 - mh * 0.12)
        sp.quadTo(mx - sw - 20, -70 - mh * 0.4, mx - sw, -70 - mh * 0.85); sp.close()
        c.drawPath(sp, fill(sail_c)); texture(c, sp, (0.04, 0.02), 2, 9, 0.4)
        if kind == "pirate":
            for k in range(3):
                c.drawLine(mx - sw * 0.5 + k * sw * 0.45, -70 - mh * 0.3, mx - sw * 0.35 + k * sw * 0.45, -70 - mh * 0.12, stroke("#0b0b10", 5))
        c.drawPath(sp, stroke(OUTLINE, 5))
    c.drawPath(hull, fill(hull_c)); texture(c, hull, (0.02, 0.2), 2, 5, 0.5)
    c.drawPath(hull, stroke(OUTLINE, 6))
    for k in range(6):
        c.drawLine(-160 + k * 62, -22, -150 + k * 62, 30, stroke("#000000", 3, 60))
    if lit:
        lc = "#ffcf7a" if kind == "merchant" else "#ff5a3c"
        lx = 175 if kind == "pirate" else -175
        c.drawCircle(lx, -80, 11, fill(lc)); glow(c, lx, -80, 120, lc, 220)
    c.restore()


def rocks(c, pts, color="#141824", hi="#3a4a6a", seed=2, t=0, wet=True):
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    p.close()
    c.drawPath(p, fill(color)); texture(c, p, (0.03, 0.05), 3, seed, 0.6)
    c.drawPath(p, stroke(OUTLINE, 5))
    if wet:
        for a, b in zip(pts, pts[1:]):
            c.drawLine(a[0], a[1], b[0], b[1], stroke(hi, 3, 110))


def planks(c, y0, y1, color="#6b4a2e", seed=6, glowc=None):
    c.drawRect(skia.Rect.MakeLTRB(-200, y0, W + 200, y1), fill(None, shader=lin(0, y0, 0, y1, [(mix(color, "#000000", 0.45), 255, 0), (color, 255, 1)])))
    n = 11
    for i in range(1, n):  # perspective seams
        f = i / n
        x = W * f
        c.drawLine(360 + (x - 360) * 0.25, y0, 360 + (x - 360) * 2.4, y1, stroke("#1a0f08", 3, 170))
    for k in range(7):
        yy = y0 + (y1 - y0) * (k / 7) ** 1.5
        c.drawLine(-200, yy, W + 200, yy, stroke("#1a0f08", 2 + k * 0.7, 120))
    texture(c, skia.Rect.MakeLTRB(-200, y0, W + 200, y1), (0.004, 0.09), 3, seed, 0.55)
    if glowc:
        glow(c, glowc[0], glowc[1], glowc[2], glowc[3], 90)


def lantern(c, x, y, s=1.0, color="#ffcf7a", r=150, a=230):
    glow(c, x, y, r * s, color, a)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 11 * s, y - 14 * s, 22 * s, 30 * s), 5, 5), fill(color))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 11 * s, y - 14 * s, 22 * s, 30 * s), 5, 5), stroke(OUTLINE, 3))
    c.drawLine(x - 12 * s, y - 16 * s, x + 12 * s, y - 16 * s, stroke(OUTLINE, 5)); c.drawLine(x - 12 * s, y + 18 * s, x + 12 * s, y + 18 * s, stroke(OUTLINE, 5))


# ------------------------------------------------------------------ scenes
def s_storm(c, t, x):
    sky(c, "#050a18", "#10213d", "#2a4a6b", 930)
    stars(c, 1, 500, 40, 120, t)
    moon(c, 190, 250, 55, t)
    clouds(c, t, 200, 4, "#0b1426", 235, 18, 8, 1.4)
    clouds(c, t, 470, 8, "#16263f", 200, 28, 6, 1.6)
    sea(c, t, 930, 1700, "#12304a", "#05101e", 9, 7, 1.4)
    for i in range(3):  # far waves with caps
        pass
    lighthouse(c, 480, 960, 700, t, lamp=1.0, beam_a=t * 1.3)
    rocks(c, [(250, 1300), (300, 1040), (390, 985), (470, 1000), (560, 985), (640, 1030), (760, 1300)], seed=3)
    rocks(c, [(-40, 1300), (-30, 1110), (60, 1085), (150, 1140), (240, 1300)], seed=5)
    for k in range(7):  # spray
        r = random.Random(k)
        c.drawOval(skia.Rect.MakeXYWH(120 + r.random() * 540 + math.sin(t * 2 + k) * 14, 1010 + (r.random() * 40) - abs(math.sin(t * 1.6 + k)) * 40, 50, 22), fill("#ffffff", 120, blur=6))


def s_lamproom(c, t, x, lamp=1.0, cold=0.0, flash=0.0):
    wall = mix("#1b3a44", "#0e1a24", cold * 0.8)
    c.drawRect(skia.Rect.MakeLTRB(-300, -300, W + 300, 1000), fill(None, shader=lin(0, 0, 0, 1000, [(mix(wall, "#000", 0.25), 255, 0), (wall, 255, 1)])))
    for row in range(14):  # stone blocks
        for cc in range(7):
            ox = 60 if row % 2 else 0
            x0, y0 = -60 + cc * 140 + ox, -40 + row * 76
            c.drawRect(skia.Rect.MakeXYWH(x0, y0, 140, 76), stroke("#071016", 3, 130))
    texture(c, skia.Rect.MakeLTRB(-300, -300, W + 300, 1000), (0.012, 0.02), 4, 21, 0.7, skia.BlendMode.kOverlay)
    # arched storm windows with rain + flash
    for wx in (110, 610):
        win = skia.Path(); win.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(wx - 85, 160, 170, 430), 85, 85))
        c.drawPath(win, fill(None, shader=lin(0, 160, 0, 590, [(mix("#0d1a33", "#cfe0ff", flash), 255, 0), (mix("#27405f", "#ffffff", flash), 255, 1)])))
        c.save(); c.clipPath(win, True)
        r = random.Random(wx)
        for i in range(26):
            yy = (r.uniform(0, 500) + t * 420 * r.uniform(0.7, 1.2)) % 440 + 150
            c.drawLine(wx + r.uniform(-80, 80), yy, wx + r.uniform(-80, 80) - 3, yy + 26, stroke("#cfe0ff", 2, 130))
        c.restore()
        c.drawPath(win, stroke("#b8903d", 10)); c.drawPath(win, stroke(OUTLINE, 3))
    # fresnel lens
    lx, ly = 480, 560
    c.drawCircle(lx, ly, 245, fill("#2b2218")); c.drawCircle(lx, ly, 245, stroke(OUTLINE, 6))
    for i, rr in enumerate((225, 185, 145, 105, 65, 28)):
        lc = mix("#7c6a3e", "#ffe9a8", lamp * (0.4 + 0.1 * i))
        c.drawCircle(lx, ly, rr, fill(lc, 230)); c.drawCircle(lx, ly, rr, stroke("#2b2218", 5))
    glow(c, lx, ly, 520, "#ffcf7a", int(210 * lamp)); glow(c, lx, ly, 260, "#fff0c2", int(170 * lamp))
    for ang in range(0, 360, 30):
        c.drawLine(lx, ly, lx + 245 * math.cos(math.radians(ang)), ly + 245 * math.sin(math.radians(ang)), stroke("#2b2218", 4, 160))
    # brass rail + floor
    planks(c, 1000, 1700, "#5a3d25", 4)
    c.drawRect(skia.Rect.MakeLTRB(-200, 985, W + 200, 1008), fill("#a07a2e")); c.drawRect(skia.Rect.MakeLTRB(-200, 985, W + 200, 1008), stroke(OUTLINE, 4))
    for px in range(0, W + 1, 120):
        c.drawRect(skia.Rect.MakeLTRB(px - 7, 880, px + 7, 988), fill("#8a6a26")); c.drawRect(skia.Rect.MakeLTRB(px - 7, 880, px + 7, 988), stroke(OUTLINE, 3))
    # chart table + telescope prop (left)
    c.drawRect(skia.Rect.MakeLTRB(20, 800, 220, 830), fill("#6b4a2e")); c.drawRect(skia.Rect.MakeLTRB(20, 800, 220, 830), stroke(OUTLINE, 4))
    c.drawRect(skia.Rect.MakeLTRB(40, 830, 58, 985), fill("#4b321e")); c.drawRect(skia.Rect.MakeLTRB(190, 830, 208, 985), fill("#4b321e"))
    m = skia.Path(); m.moveTo(50, 800); m.lineTo(200, 800); m.lineTo(185, 770); m.lineTo(70, 770); m.close()
    c.drawPath(m, fill("#e6d5a8")); c.drawPath(m, stroke(OUTLINE, 3)); c.drawLine(80, 790, 170, 778, stroke("#a33", 3))
    # oil lamp on stand (this is what he snuffs)
    c.drawRect(skia.Rect.MakeLTRB(588, 820, 604, 990), fill("#a07a2e")); c.drawRect(skia.Rect.MakeLTRB(588, 820, 604, 990), stroke(OUTLINE, 3))
    c.drawOval(skia.Rect.MakeXYWH(560, 800, 72, 34), fill("#a07a2e")); c.drawOval(skia.Rect.MakeXYWH(560, 800, 72, 34), stroke(OUTLINE, 3))
    if lamp > 0.05:
        fl = 1 + 0.12 * math.sin(t * 30)
        fp = skia.Path(); fp.moveTo(596, 740 - 20 * lamp * fl); fp.quadTo(622, 786, 596, 806); fp.quadTo(570, 786, 596, 740 - 20 * lamp * fl)
        c.drawPath(fp, fill("#ffb73a")); glow(c, 596, 790, 190 * lamp, "#ffcf7a", 220)
    else:
        for k in range(4):  # smoke wisp
            c.drawOval(skia.Rect.MakeXYWH(590 + math.sin(t * 3 + k) * 8 + k * 4, 790 - k * 38, 14 + k * 5, 24), fill("#9aa3b5", 120 - k * 25, blur=5))
    # cold moon fill when dark
    if cold > 0:
        c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#0a1a40", int(90 * cold), blend=skia.BlendMode.kMultiply))


def s_harbor(c, t, x, night=1.0, lamp_out=True, flash=0.0):
    sky(c, "#070d1e", "#15263f", "#30506d", 700)
    stars(c, 2, 400, 40, 110, t)
    moon(c, 560, 200, 46, t)
    clouds(c, t, 160, 12, "#0b1426", 225, 14, 7, 1.3)
    sea(c, t, 700, 1000, "#16324c", "#06121f", 6, 6, 1.0, seed=9)
    lighthouse(c, 600, 720, 300, t, lamp=0.0, dark=1.0)
    for sx, sy, ss_, sd in ((130, 840, 0.62, 0), (470, 800, 0.45, 2), (330, 900, 0.8, 5)):
        ship(c, sx, sy, ss_, t, "merchant", night=0.55, seed=sd)
    planks(c, 930, 1700, "#6b4a2e", 8)
    for px, py in ((60, 940), (660, 950)):  # posts + lanterns
        c.drawRect(skia.Rect.MakeLTRB(px - 14, py - 180, px + 14, py + 20), fill("#3b2a1a")); c.drawRect(skia.Rect.MakeLTRB(px - 14, py - 180, px + 14, py + 20), stroke(OUTLINE, 4))
        lantern(c, px, py - 205, 1.3, "#ffcf7a", 190, 210)
    for bx in (150, 560):  # barrels
        b = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(bx, 1000, 80, 100), 22, 22)
        c.drawRRect(b, fill("#7a5230")); c.drawRRect(b, stroke(OUTLINE, 5))
        for yy in (1025, 1075): c.drawLine(bx, yy, bx + 80, yy, stroke("#2a1a0e", 5))
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#0a1a40", 70, blend=skia.BlendMode.kMultiply))


def s_ocean_pirate(c, t, x, flash=0.0):
    sky(c, "#03060f", "#0a1426", "#1b2f49", 820)
    clouds(c, t, 260, 31, "#050a14", 230, 20, 8, 1.5)
    moon(c, 130, 330, 40, t)
    sea(c, t, 820, 1700, "#0f2438", "#030812", 9, 7, 1.5, seed=2)
    lighthouse(c, 80, 840, 230, t, lamp=0.0, dark=1.0)
    ship(c, 380 + math.sin(t * 0.4) * 16, 900, 1.0, t, "pirate", night=0.1, tilt=-2, seed=1)
    for k in range(6):  # fog bands
        c.drawOval(skia.Rect.MakeXYWH(-200 + k * 190 + math.sin(t * 0.5 + k) * 40, 830 + (k % 3) * 40, 520, 80), fill("#8fa4c8", 38, blur=26))
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#050a22", 60, blend=skia.BlendMode.kMultiply))


def s_deck(c, t, x):
    sky(c, "#02040a", "#08101e", "#16263d", 700)
    sea(c, t, 560, 760, "#0b1b2c", "#02060d", 5, 4, 1.4, seed=4)
    for k in range(5):
        c.drawOval(skia.Rect.MakeXYWH(-200 + k * 200 + math.sin(t * 0.7 + k) * 50, 520 + (k % 2) * 30, 520, 90), fill("#9bb0d0", 34, blur=28))
    planks(c, 760, 1700, "#3b2a1c", 12, glowc=(530, 760 + 60, 420, "#ff6a3c"))
    # mast + rigging
    c.drawRect(skia.Rect.MakeLTRB(60, -50, 120, 1000), fill("#2a1d12")); c.drawRect(skia.Rect.MakeLTRB(60, -50, 120, 1000), stroke(OUTLINE, 5))
    texture(c, rect_path(60, -50, 120, 1000), (0.1, 0.01), 3, 17, 0.6)
    for k in range(7):
        c.drawLine(90, 120 + k * 20, 700, 780 + (k % 2) * 20, stroke("#120b06", 3, 190))
    # helm wheel (large, foreground-left)
    wx, wy = 250, 960
    ang = math.sin(t * 0.9) * 0.35
    c.save(); c.translate(wx, wy); c.rotate(math.degrees(ang))
    for k in range(8):
        a = k * math.pi / 4
        c.drawLine(0, 0, math.cos(a) * 180, math.sin(a) * 180, stroke(OUTLINE, 22)); c.drawLine(0, 0, math.cos(a) * 180, math.sin(a) * 180, stroke("#7a5230", 13))
        c.drawCircle(math.cos(a) * 205, math.sin(a) * 205, 17, fill("#7a5230")); c.drawCircle(math.cos(a) * 205, math.sin(a) * 205, 17, stroke(OUTLINE, 5))
    c.drawCircle(0, 0, 168, stroke(OUTLINE, 36)); c.drawCircle(0, 0, 168, stroke("#8a6038", 24)); c.drawCircle(0, 0, 36, fill("#a07a2e")); c.drawCircle(0, 0, 36, stroke(OUTLINE, 5))
    c.restore()
    sw = math.sin(t * 1.6) * 14  # swinging red lantern
    c.drawLine(560, -50, 560 + sw, 300, stroke(OUTLINE, 6))
    lantern(c, 560 + sw, 320, 1.8, "#ff6a3c", 330, 235)
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#0a0614", 50, blend=skia.BlendMode.kMultiply))


def s_card(c, t, x, k=0.0):
    c.drawRect(skia.Rect.MakeWH(W, H), fill("#f08a1c"))
    n = 22
    for i in range(n):
        a0 = (i / n) * 2 * math.pi + t * 0.08
        a1 = a0 + math.pi / n
        p = skia.Path(); p.moveTo(360, 640); p.lineTo(360 + 1500 * math.cos(a0), 640 + 1500 * math.sin(a0)); p.lineTo(360 + 1500 * math.cos(a1), 640 + 1500 * math.sin(a1)); p.close()
        c.drawPath(p, fill("#ffb13a", 255))
    c.drawRect(skia.Rect.MakeWH(W, H), fill(None, shader=rad(360, 640, 900, [("#ffe08a", 140, 0), ("#ffe08a", 0, 0.6), ("#7a2a00", 90, 1)])))


def s_dawn(c, t, x):
    sky(c, "#3b4f8a", "#e9a07a", "#ffd9a0", 780)
    c.drawCircle(360, 770, 150, fill("#fff1c8")); glow(c, 360, 770, 700, "#ffd28a", 220)
    for i in range(9):  # soft god rays
        a = -math.pi + (i + 0.5) * math.pi / 9
        p = skia.Path(); p.moveTo(360, 770); p.lineTo(360 + 1400 * math.cos(a - 0.05), 770 + 1400 * math.sin(a - 0.05)); p.lineTo(360 + 1400 * math.cos(a + 0.05), 770 + 1400 * math.sin(a + 0.05)); p.close()
        c.drawPath(p, fill("#fff0c0", 38, blur=10, blend=KP))
    clouds(c, t, 330, 40, "#ffb59a", 170, 6, 6, 1.4)
    sea(c, t, 780, 1300, "#f2b480", "#4d6b9a", 4, 5, 0.6, seed=5)
    r = random.Random(3)
    for i in range(40):  # sun glitter
        gx = 360 + r.uniform(-150, 150) * (0.4 + (i / 40)); gy = 790 + (i / 40) * 220
        c.drawLine(gx - 14, gy, gx + 14, gy, stroke("#fff6d8", 2.5, int(190 * (0.5 + 0.5 * math.sin(t * 5 + i)))))
    lighthouse(c, 80, 800, 420, t, lamp=0.0, dark=0.0)
    for sx, sy, ss_, sd in ((250, 860, 0.5, 1), (520, 880, 0.55, 3), (640, 820, 0.38, 4)):
        ship(c, sx, sy, ss_, t, "merchant", night=0.0, seed=sd, lit=False)
    planks(c, 1040, 1700, "#8b6a45", 8)
    for gx in (140, 430):  # gulls
        gy = 200 + math.sin(t * 2 + gx) * 12; gx2 = gx + t * 40 % 120
        p = skia.Path(); p.moveTo(gx2 - 18, gy); p.quadTo(gx2 - 8, gy - 12, gx2, gy); p.quadTo(gx2 + 8, gy - 12, gx2 + 18, gy)
        c.drawPath(p, stroke("#2b2f45", 4))


def s_reef(c, t, x, impact=0.0):
    sky(c, "#51608f", "#c98f84", "#f0c9a0", 760)
    c.drawCircle(480, 735, 80, fill("#fff0cc")); glow(c, 480, 735, 520, "#ffd0a0", 170)
    clouds(c, t, 300, 50, "#d89aa0", 150, 5, 6, 1.4)
    sea(c, t, 760, 1700, "#9a8fa5", "#2d3f66", 6, 6, 1.0, seed=7)
    ship(c, 360, 960 + impact * 20, 1.15, t, "pirate", night=-0.05, tilt=-24 - impact * 6, lit=False, seed=2)
    rocks(c, [(-60, 1300), (-40, 1000), (40, 960), (110, 1030), (190, 1010), (260, 1100), (330, 1300)], "#1a1f2d", "#5a6a8a", seed=7)
    rocks(c, [(390, 1300), (440, 1090), (520, 1040), (590, 1070), (650, 1010), (780, 1030), (780, 1300)], "#1a1f2d", "#5a6a8a", seed=8)
    for k in range(9):
        r = random.Random(k + 40)
        c.drawOval(skia.Rect.MakeXYWH(40 + r.random() * 640, 1080 + r.random() * 60 - abs(math.sin(t * 1.8 + k)) * 36, 80, 26), fill("#ffffff", 130, blur=5))
    c.drawRect(skia.Rect.MakeLTRB(-300, -400, W + 400, 1700), fill("#3a2a50", 28, blend=skia.BlendMode.kMultiply))
