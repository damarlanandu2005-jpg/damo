"""Scenes + props for W22 (why does ice float). World 720x1280. Scenes are f(c, t, mode); props are extras f(c, t, gt, f).
No burned text: icons only (thermometer, arrows, question marks) so one picture works for both audio tracks."""
import math, random
import skia
from rig import col, fill, stroke, mix, OUTLINE, smooth
from scenes import lin, rad, glow
from scenes3 import rr, poly, W, H
import scenes6 as S6
from scenes8 import ell, val

ICE = ("#f4fcff", "#bfe6fa", "#7fbfe6")      # light, mid, dark ice
WATER = ("#6cc4f2", "#3a98dc", "#1f64b0")
MOL = "#3fa0ff"


def _clip_circle(c, x, y, r):
    p = skia.Path(); p.addCircle(x, y, r); c.clipPath(p, skia.ClipOp.kIntersect, True)


def _clip_rect(c, x0, y0, x1, y1):
    c.clipRect(skia.Rect.MakeLTRB(x0, y0, x1, y1), skia.ClipOp.kIntersect, True)


# ------------------------------------------------------------------ scenes
def kitchen(c, t, mode="day"):
    """wall with a window and a counter top; counter top surface at y=1000"""
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 1000), fill(None, shader=lin(0, -300, 0, 1000, [("#d8f0ff", 255, 0), ("#fff6e0", 255, 0.7), ("#ffe9c0", 255, 1)])))
    # window with a snowy sky
    rr(c, 90, 150, 630, 650, "#cfeaff", 18, 9)
    c.drawRect(skia.Rect.MakeLTRB(100, 160, 620, 640), fill(None, shader=lin(0, 160, 0, 640, [("#a8d8ff", 255, 0), ("#e8f6ff", 255, 1)])))
    for k in range(12):
        sx = 130 + (k * 97) % 460; sy = 190 + ((k * 61 + t * 40) % 420)
        c.drawCircle(sx, sy, 6 + k % 3, fill("#ffffff", 220))
    c.drawLine(360, 150, 360, 650, stroke(OUTLINE, 9)); c.drawLine(90, 400, 630, 400, stroke(OUTLINE, 9))
    # counter
    c.drawRect(skia.Rect.MakeLTRB(-400, 1000, W + 400, 1900), fill(None, shader=lin(0, 1000, 0, 1500, [("#c88a50", 255, 0), ("#8a5a30", 255, 1)])))
    c.drawRect(skia.Rect.MakeLTRB(-400, 1000, W + 400, 1018), fill("#e8b078"))
    c.drawLine(-400, 1018, W + 400, 1018, stroke(OUTLINE, 6))
    for k in range(9):
        c.drawLine(-300 + k * 150, 1040, -340 + k * 150, 1900, stroke("#6a4020", 3, 70))


def winter_lake(c, t, mode="day"):
    """wide snowy valley with pines and a frozen lake"""
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 760), fill(None, shader=lin(0, -300, 0, 760, [("#9fcdf0", 255, 0), ("#d8eefc", 255, 0.6), ("#f4faff", 255, 1)])))
    glow(c, 560, 230, 260, "#ffffff", 150)
    c.drawCircle(560, 230, 50, fill("#fffbe8")); c.drawCircle(560, 230, 50, stroke("#ffe9a8", 6))
    # far mountains
    poly(c, [(-400, 700), (-120, 470), (40, 600), (250, 430), (430, 620), (610, 480), (900, 700)], "#c4dcf0", 5)
    poly(c, [(-60, 470), (-120, 470), (-100, 500), (-70, 495)], "#ffffff", 0)
    poly(c, [(250, 430), (210, 490), (250, 480), (285, 495)], "#ffffff", 0)
    poly(c, [(610, 480), (570, 535), (610, 525), (645, 540)], "#ffffff", 0)
    # snowy ground
    c.drawRect(skia.Rect.MakeLTRB(-400, 690, W + 400, 1900), fill(None, shader=lin(0, 690, 0, 1400, [("#f8fcff", 255, 0), ("#dcecf8", 255, 1)])))
    c.drawLine(-400, 690, W + 400, 690, stroke(OUTLINE, 5))
    # frozen lake
    ell(c, 360, 960, 430, 190, "#cfeeff", 7)
    c.save(); p = skia.Path(); p.addOval(skia.Rect.MakeLTRB(-70, 770, 790, 1150)); c.clipPath(p, skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect.MakeLTRB(-70, 770, 790, 1150), fill(None, shader=lin(0, 770, 0, 1150, [("#e8f8ff", 255, 0), ("#9fd8f4", 255, 1)])))
    for (x0, y0, x1, y1) in ((120, 900, 260, 960), (260, 960, 350, 930), (440, 1010, 600, 1060), (500, 880, 620, 940)):
        c.drawLine(x0, y0, x1, y1, stroke("#ffffff", 4, 200))
    glow(c, 300, 880, 160, "#ffffff", 120)
    c.restore()
    c.drawOval(skia.Rect.MakeLTRB(-70, 770, 790, 1150), stroke(OUTLINE, 7))
    # pines
    for (px, py, s) in ((70, 780, 1.1), (650, 790, 1.15), (-10, 900, 0.9), (730, 905, 0.9), (150, 740, 0.7), (590, 745, 0.7)):
        _pine(c, px, py, s)
    # falling snow
    for k in range(34):
        sx = (k * 83 + 20) % 760 - 20; sy = ((k * 47 + t * (55 + k % 5 * 12)) % 1300) - 20
        c.drawCircle(sx, sy, 3 + k % 3, fill("#ffffff", 235))


def _pine(c, x, y, s):
    c.drawRect(skia.Rect.MakeLTRB(x - 9 * s, y - 20 * s, x + 9 * s, y + 20 * s), fill("#6a4426"))
    for k, (w, yy) in enumerate(((95, -40), (78, -105), (58, -165), (38, -215))):
        poly(c, [(x - w * s, y + yy * s + 60 * s), (x + w * s, y + yy * s + 60 * s), (x, y + (yy - 70) * s)], "#2a7a4a", 5)
        poly(c, [(x - w * 0.55 * s, y + yy * s + 22 * s), (x + w * 0.55 * s, y + yy * s + 22 * s), (x, y + (yy - 60) * s)], "#f4fbff", 0, 230)


WATER_TOP = 520
BED_Y = 1130


def lake_cut(c, t, mode="day"):
    """cross-section of a winter lake: sky + snowy bank behind, water from y=520, lake bed from y=1130"""
    c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, WATER_TOP + 10), fill(None, shader=lin(0, -300, 0, 520, [("#9fcdf0", 255, 0), ("#e4f3ff", 255, 1)])))
    poly(c, [(-400, 470), (-120, 300), (40, 400), (250, 270), (430, 410), (610, 300), (900, 470)], "#c4dcf0", 5)
    for (px, s) in ((60, 0.8), (150, 0.55), (600, 0.6), (670, 0.85)):
        _pine(c, px, 460, s)
    # water
    c.drawRect(skia.Rect.MakeLTRB(-400, WATER_TOP, W + 400, BED_Y + 40), fill(None, shader=lin(0, WATER_TOP, 0, BED_Y, [("#7cd0f6", 255, 0), ("#3a98dc", 255, 0.5), ("#1a5aa8", 255, 1)])))
    for k in range(6):
        x0 = -100 + k * 160 + 40 * math.sin(t * 0.6 + k)
        p = skia.Path(); p.moveTo(x0, WATER_TOP); p.lineTo(x0 + 70, WATER_TOP); p.lineTo(x0 + 190, BED_Y); p.lineTo(x0 + 40, BED_Y); p.close()
        c.drawPath(p, fill("#ffffff", 16))
    # lake bed
    c.drawRect(skia.Rect.MakeLTRB(-400, BED_Y, W + 400, 1900), fill(None, shader=lin(0, BED_Y, 0, 1400, [("#b89058", 255, 0), ("#6a4a28", 255, 1)])))
    c.drawLine(-400, BED_Y, W + 400, BED_Y, stroke(OUTLINE, 6))
    for k in range(9):
        c.drawCircle(-20 + k * 95 + (k * 37) % 40, BED_Y + 40 + (k * 29) % 70, 12 + k % 3 * 5, fill("#8a6a40"))
    for wx in (60, 250, 470, 650):
        for j in range(3):
            sway = 10 * math.sin(t * 1.6 + wx + j)
            p = skia.Path(); p.moveTo(wx + j * 14, BED_Y + 6); p.quadTo(wx + j * 14 + sway, BED_Y - 60, wx + j * 14 + sway * 1.6, BED_Y - 110 + j * 12)
            c.drawPath(p, stroke(OUTLINE, 11)); c.drawPath(p, stroke("#3ab060", 6))


# ------------------------------------------------------------------ props: ice, glass
def ice_cube(c, x, y, sz, rot=0.0, a=255):
    c.save(); c.translate(x, y); c.rotate(math.degrees(rot))
    rr(c, -sz / 2, -sz / 2, sz / 2, sz / 2, ICE[1], sz * 0.14, 6, a)
    rr(c, -sz / 2 + 6, -sz / 2 + 6, sz / 2 - 6, sz / 2 - 6, ICE[0], sz * 0.1, 0, int(a * 0.85))
    c.drawLine(-sz * 0.32, -sz * 0.28, -sz * 0.32, sz * 0.05, stroke("#ffffff", 7, a))
    c.drawLine(-sz * 0.2, -sz * 0.36, sz * 0.1, -sz * 0.36, stroke("#ffffff", 7, a))
    c.restore()


def glass(x, y, s=1.0, level=0.78, cube=1.0, bob=1.0, sink=0.0, sparkle=0.0, tint=0.0):
    """tumbler of water with an ice cube floating on it; y = base. cube: 0 none, 1 floating. sink 1 = cube lying at the bottom (what-if)."""
    TW, BW, HH = 130, 92, 330
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.scale(s, s)
        lv = val(level, t)
        wy = -HH * lv                                   # water surface y (local)
        wx = lambda yy, w0=BW, w1=TW: w0 + (w1 - w0) * (-yy / HH)
        # back of glass
        poly(c, [(-BW, 0), (BW, 0), (TW, -HH), (-TW, -HH)], "#e6f6ff", 0, 70)
        # water body
        wl = wx(wy)
        poly(c, [(-BW + 4, -4), (BW - 4, -4), (wl - 4, wy), (-wl + 4, wy)], WATER[0], 0, 215)
        c.drawRect(skia.Rect.MakeLTRB(-BW, -50, BW, -4), fill(WATER[1], 80))
        # cube
        k_c = val(cube, t)
        szc = 120
        if k_c > 0:
            bobv = 7 * math.sin(gt * 2.1) * val(bob, t)
            sk = val(sink, t)
            cy = (wy + szc * 0.41 + bobv) * (1 - sk) + (-szc * 0.5 - 6) * sk
            cx = 8 * math.sin(gt * 1.2) * (1 - sk)
            ice_cube(c, cx, cy, szc, 0.08 * math.sin(gt * 1.4) + 0.05, 240)
            if sk < 0.99:   # tint of the water in front of the submerged part
                c.save(); _clip_rect(c, -TW, wy + 2, TW, 0)
                poly(c, [(-BW + 4, -4), (BW - 4, -4), (wl - 4, wy), (-wl + 4, wy)], WATER[1], 0, 70)
                c.restore()
        # surface line
        c.drawLine(-wl + 4, wy, wl - 4, wy, stroke("#ffffff", 6, 230))
        for b in range(5):
            bx = -60 + b * 30; by = -30 - ((gt * 40 + b * 55) % (-wy - 40))
            c.drawCircle(bx, by, 4 + b % 3, fill("#ffffff", 170))
        # glass walls
        c.drawLine(-BW, 0, -TW, -HH, stroke(OUTLINE, 8)); c.drawLine(BW, 0, TW, -HH, stroke(OUTLINE, 8))
        c.drawLine(-BW, 0, BW, 0, stroke(OUTLINE, 8)); c.drawLine(-TW, -HH, TW, -HH, stroke(OUTLINE, 5, 150))
        c.drawLine(-BW + 22, -40, -TW + 22, -HH + 30, stroke("#ffffff", 9, 160))
        sp = val(sparkle, t)
        if sp > 0:
            for j in range(5):
                a0 = gt * 2 + j * 1.3; rx = 150 + 20 * (j % 2)
                c.drawCircle(rx * math.cos(a0) * 0.9, wy + 30 - 60 * abs(math.sin(a0 * 0.7)), 5 + (j % 2) * 3, fill("#ffffff", int(230 * sp)))
        c.restore()
    return draw


def ice_tray(x, y, s=1.0, frozen=0.0):
    """ice cube tray (top view, 2x3 wells); frozen 0..1 turns the water to ice"""
    def draw(c, t, gt, f):
        fz = val(frozen, t)
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -250, -170, 250, 170, "#9aa8b8", 30, 8)
        rr(c, -232, -152, 232, 152, "#b8c6d4", 24, 0)
        for r in range(2):
            for q in range(3):
                cx, cy = -150 + q * 150, -80 + r * 160
                rr(c, cx - 62, cy - 62, cx + 62, cy + 62, mix(WATER[0], ICE[0], fz), 16, 5)
                if fz < 0.6:
                    c.drawLine(cx - 34, cy - 20 + 6 * math.sin(gt * 2 + q), cx + 34, cy - 20 + 6 * math.sin(gt * 2 + q + 1), stroke("#ffffff", 5, int(200 * (1 - fz))))
                if fz > 0.3:
                    a_ = int(255 * min(1, (fz - 0.3) / 0.5))
                    c.drawLine(cx - 40, cy - 40, cx - 40, cy + 8, stroke("#ffffff", 8, a_)); c.drawLine(cx - 28, cy - 48, cx + 8, cy - 48, stroke("#ffffff", 8, a_))
        c.restore()
    return draw


def snowflake(x, y, r, a=255, rot=0.0):
    def draw(c, t, gt, f):
        c.save(); c.translate(x, y); c.rotate(math.degrees(rot + gt * 0.3))
        for k in range(6):
            c.save(); c.rotate(60 * k)
            c.drawLine(0, 0, 0, -r, stroke("#ffffff", 6, a)); c.drawLine(0, -r * 0.55, r * 0.22, -r * 0.8, stroke("#ffffff", 5, a)); c.drawLine(0, -r * 0.55, -r * 0.22, -r * 0.8, stroke("#ffffff", 5, a))
            c.restore()
        c.restore()
    return draw


def eq_drop_cube(x, y, s=1.0, t0=0.0):
    """water drop  =  ice cube  (pops in)"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.35)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s * (0.5 + 0.5 * k), s * (0.5 + 0.5 * k))
        p = skia.Path(); p.moveTo(-150, -70); p.quadTo(-205, 20, -150, 60); p.quadTo(-95, 100, -95, 20); p.quadTo(-95, -20, -150, -70); p.close()
        p = skia.Path(); p.moveTo(-150, -90); p.cubicTo(-150, -90, -215, 0, -215, 40); p.cubicTo(-215, 90, -85, 90, -85, 40); p.cubicTo(-85, 0, -150, -90, -150, -90); p.close()
        c.drawPath(p, fill(WATER[1])); c.drawPath(p, stroke(OUTLINE, 7))
        c.drawLine(-180, 30, -170, 60, stroke("#ffffff", 8, 220))
        c.drawLine(-30, -14, 30, -14, stroke(OUTLINE, 12)); c.drawLine(-30, 26, 30, 26, stroke(OUTLINE, 12))
        ice_cube(c, 150, 20, 120, 0.1)
        c.restore()
    return draw


# ------------------------------------------------------------------ props: molecules
def mol(c, x, y, s=1.0, rot=0.0, mood="happy", cold=0.0):
    """water molecule character: big blue O ball with a face, two small H balls"""
    c.save(); c.translate(x, y); c.rotate(math.degrees(rot)); c.scale(s, s)
    bodyc = mix(MOL, "#bfe6ff", cold * 0.6)
    for sx in (-1, 1):
        c.drawCircle(sx * 38, 36, 21, fill("#ffffff")); c.drawCircle(sx * 38, 36, 21, stroke(OUTLINE, 5))
    c.drawCircle(0, 0, 38, fill(bodyc)); c.drawCircle(0, 0, 38, stroke(OUTLINE, 6))
    c.drawCircle(-12, -16, 8, fill("#ffffff", 150))
    for sx in (-1, 1):
        c.drawCircle(sx * 13, -4, 8.5, fill("#ffffff")); c.drawCircle(sx * 13, -4, 8.5, stroke(OUTLINE, 2.5))
        c.drawCircle(sx * 13 + (2 if mood == "calm" else 0), -3, 4, fill(OUTLINE))
    if mood == "happy":
        p = skia.Path(); p.moveTo(-13, 12); p.quadTo(0, 28, 13, 12); c.drawPath(p, stroke(OUTLINE, 4.5))
    elif mood == "calm":
        c.drawLine(-9, 15, 9, 15, stroke(OUTLINE, 4.5))
    else:
        p = skia.Path(); p.moveTo(-12, 20); p.quadTo(0, 8, 12, 20); c.drawPath(p, stroke(OUTLINE, 4.5))
    c.restore()


def _honey(d, mirror=False):
    """3 hexagon honeycomb patch: vertex list and edge list (centered)"""
    centers = [(0.0, 0.0), (math.sqrt(3) * d, 0.0), (math.sqrt(3) * d / 2, 1.5 * d)]
    verts, edges = [], set()
    def vid(px, py):
        for i, (qx, qy) in enumerate(verts):
            if abs(qx - px) < 1 and abs(qy - py) < 1:
                return i
        verts.append((px, py)); return len(verts) - 1
    for cx, cy in centers:
        ids = [vid(cx + d * math.cos(math.radians(30 + 60 * k)), cy + d * math.sin(math.radians(30 + 60 * k))) for k in range(6)]
        for k in range(6):
            a, b = ids[k], ids[(k + 1) % 6]
            edges.add((min(a, b), max(a, b)))
    mx = sum(v[0] for v in verts) / len(verts); my = sum(v[1] for v in verts) / len(verts)
    return [(vx - mx, vy - my) for vx, vy in verts], sorted(edges)


HONEY_V, HONEY_E = _honey(78)


def mol_field(c, cx, cy, R, t, gt, motion=1.0, form=0.0, cold=0.0, mscale=1.0, spread=1.0, seed=4, mood=None):
    """13 molecules in a disc of radius R. motion 1 = dancing & bumping, 0 = still. form 0..1 = join hands into the honeycomb ring lattice."""
    rnd = random.Random(seed)
    n = len(HONEY_V)
    homes = []
    for i in range(n):
        a = rnd.uniform(0, 6.283); rr_ = R * 0.62 * math.sqrt(rnd.uniform(0.05, 1.0)) * spread
        homes.append((rr_ * math.cos(a), rr_ * math.sin(a), rnd.uniform(0, 6.283), rnd.uniform(0.8, 1.6)))
    pos = []
    fm = smooth(form)
    for i in range(n):
        hx, hy, ph, fr = homes[i]
        amp = (58 * motion + 5) * (1 - 0.8 * fm) * spread
        dx = amp * math.sin(gt * 2.4 * fr + ph); dy = amp * math.cos(gt * 2.0 * fr + ph * 1.3)
        lx, ly = HONEY_V[i][0] * (R / 270.0), HONEY_V[i][1] * (R / 270.0)
        pos.append(((hx + dx) * (1 - fm) + lx * fm, (hy + dy) * (1 - fm) + ly * fm))
    if fm > 0.02:    # joined hands (arms)
        for a, b in HONEY_E:
            ax, ay = cx + pos[a][0], cy + pos[a][1]; bx, by = cx + pos[b][0], cy + pos[b][1]
            al = int(255 * smooth((fm - 0.15) / 0.5))
            c.drawLine(ax, ay, bx, by, stroke(OUTLINE, 15 * mscale, al)); c.drawLine(ax, ay, bx, by, stroke("#fff4dc", 8 * mscale, al))
            mx_, my_ = (ax + bx) / 2, (ay + by) / 2
            c.drawCircle(mx_, my_, 9 * mscale, fill("#fff4dc", al)); c.drawCircle(mx_, my_, 9 * mscale, stroke(OUTLINE, 3, al))
    for i in range(n):
        wob = 0.35 * math.sin(gt * 3 + i) * (1 - fm * 0.9) * motion
        md = mood or ("happy" if fm < 0.5 and motion > 0.4 else "calm")
        mol(c, cx + pos[i][0], cy + pos[i][1], 0.9 * mscale, wob, md, cold)
    return pos


def mol_lens(x, y, r, motion=1.0, form=0.0, cold=0.0, bump=False, handle=True, mscale=1.0, spread=1.0):
    """magnifier lens full of molecules. motion/form/cold may be numbers or f(t)."""
    r0 = r
    def draw(c, t, gt, f):
        r = val(r0, t)
        mo, fo, co = val(motion, t), val(form, t), val(cold, t)
        if handle:
            c.drawLine(x + r * 0.7, y + r * 0.7, x + r * 1.35, y + r * 1.35, stroke(OUTLINE, 44)); c.drawLine(x + r * 0.7, y + r * 0.7, x + r * 1.35, y + r * 1.35, stroke("#c88a50", 30))
        c.save(); _clip_circle(c, x, y, r)
        c.drawRect(skia.Rect.MakeLTRB(x - r, y - r, x + r, y + r), fill(None, shader=lin(0, y - r, 0, y + r, [(mix("#8ad4ff", "#e4f6ff", co), 255, 0), (mix("#3a98dc", "#9fd8f4", co), 255, 1)])))
        mol_field(c, x, y, r, t, gt, mo, fo, co, mscale, spread)
        if bump and mo > 0.5:
            for k in range(3):
                ph = (gt * 1.7 + k * 0.33) % 1.0
                bx = x + (k - 1) * r * 0.5; by = y + (k % 2 * 2 - 1) * r * 0.3
                if ph < 0.35:
                    for j in range(8):
                        a0 = j * 0.785
                        c.drawLine(bx + 20 * math.cos(a0), by + 20 * math.sin(a0), bx + (20 + 34 * ph / 0.35) * math.cos(a0), by + (20 + 34 * ph / 0.35) * math.sin(a0), stroke("#ffe45e", 7, int(255 * (1 - ph / 0.35))))
        if co > 0.2:
            c.drawRect(skia.Rect.MakeLTRB(x - r, y - r, x + r, y + r), fill("#bfe6ff", int(70 * co)))
        c.restore()
        c.drawCircle(x, y, r, stroke(OUTLINE, 18)); c.drawCircle(x, y, r, stroke("#d8c8a0", 9))
        c.drawArc(skia.Rect.MakeLTRB(x - r * 0.82, y - r * 0.82, x + r * 0.82, y + r * 0.82), 200, 60, False, stroke("#ffffff", 8, 190))
    return draw


def cold_flakes(n=14, seed=2, a=230):
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        for k in range(n):
            x0 = rnd.uniform(-20, 740); y0 = rnd.uniform(-40, 1300); sp = rnd.uniform(40, 90); r = rnd.uniform(14, 30)
            yy = (y0 + gt * sp) % 1340 - 30
            snowflake(x0 + 20 * math.sin(gt + k), yy, r, a, k)(c, t, gt, f)
    return draw


def mol_box(x, y, w, h, kind="crowd", hot=0.0, mscale=0.62, glow_a=0.0):
    """a box holding the same 6 molecules: packed crowd (kind crowd) or one open ring (kind ring)"""
    def draw(c, t, gt, f):
        rr(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2, "#d8f2ff" if kind == "ring" else "#8ad4ff", 22, 8)
        if glow_a:
            c.drawRoundRect(skia.Rect.MakeLTRB(x - w / 2 - 8, y - h / 2 - 8, x + w / 2 + 8, y + h / 2 + 8), 26, 26, stroke("#ffe45e", 10, int(220 * glow_a)))
        if kind == "crowd":
            rnd = random.Random(9)
            cols = 2; rows = 3
            for i in range(6):
                gx = x - w * 0.22 + (i % cols) * w * 0.44 + 9 * math.sin(gt * 3 + i * 1.7)
                gy = y - h * 0.3 + (i // cols) * h * 0.3 + 9 * math.cos(gt * 2.6 + i)
                mol(c, gx, gy, mscale, 0.3 * math.sin(gt * 3 + i), "happy")
        else:
            R = min(w, h) * 0.34
            pts = [(x + R * math.cos(math.radians(-90 + 60 * k)), y + R * math.sin(math.radians(-90 + 60 * k))) for k in range(6)]
            for k in range(6):
                a, b = pts[k], pts[(k + 1) % 6]
                c.drawLine(a[0], a[1], b[0], b[1], stroke(OUTLINE, 13)); c.drawLine(a[0], a[1], b[0], b[1], stroke("#fff4dc", 7))
            for k in range(6):
                mol(c, pts[k][0], pts[k][1], mscale, math.radians(-90 + 60 * k + 90), "calm")
    return draw


def balance(x, y, s=1.0, t0=0.0, dur=1.2):
    """balance scale: left pan = a cube of water, right pan = the same size cube of ice. Water side drops, ice side rises (ice is lighter)."""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        ang = 0.30 * k + 0.02 * math.sin(gt * 1.5) * (1 - k)
        c.save(); c.translate(x, y); c.scale(s, s)
        rr(c, -16, -250, 16, 150, "#b8905a", 8, 6); rr(c, -120, 140, 120, 175, "#8a6a3a", 14, 6)
        c.save(); c.translate(0, -250); c.rotate(math.degrees(-ang))
        c.drawLine(-230, 0, 230, 0, stroke(OUTLINE, 22)); c.drawLine(-230, 0, 230, 0, stroke("#d8b070", 13))
        c.restore()
        c.drawCircle(0, -250, 22, fill("#ffd23a")); c.drawCircle(0, -250, 22, stroke(OUTLINE, 6))
        for side, kind in ((-1, "water"), (1, "ice")):
            ex = side * 230 * math.cos(ang); ey = -250 - side * 230 * math.sin(-ang) * -1
            ey = -250 + side * (-1) * 230 * math.sin(ang) * -1
            ey = -250 + (230 * math.sin(ang)) * (1 if side == -1 else -1)
            ex = side * 230 * math.cos(ang)
            for dx in (-70, 70):
                c.drawLine(ex, ey, ex + dx, ey + 170, stroke(OUTLINE, 6))
            rr(c, ex - 95, ey + 168, ex + 95, ey + 190, "#d8b070", 8, 6)
            if kind == "water":
                rr(c, ex - 62, ey + 60, ex + 62, ey + 168, WATER[1], 12, 6)
                c.drawLine(ex - 40, ey + 92 + 4 * math.sin(gt * 3), ex + 40, ey + 92 + 4 * math.sin(gt * 3 + 1), stroke("#ffffff", 6, 200))
            else:
                ice_cube(c, ex, ey + 114, 112, 0.05)
        c.restore()
    return draw


def measure_cup(x, y, s=1.0, t0=0.0, dur=1.6):
    """tall cup full of water up to a red line; when it freezes the ice rises ABOVE the line (takes more space)"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        c.save(); c.translate(x, y); c.scale(s, s)
        CW, CH, LINE = 110, 360, -250
        poly(c, [(-CW, 0), (CW, 0), (CW + 6, -CH), (-CW - 6, -CH)], "#e6f6ff", 0, 90)
        top = LINE - 28 * k
        fillc = mix(WATER[0], ICE[0], k)
        rr(c, -CW + 5, top, CW - 5, -5, fillc, 6, 0, 235)
        if k > 0.4:    # dome of ice above the red line
            p = skia.Path(); p.moveTo(-CW + 5, top); p.quadTo(0, top - 40 * k, CW - 5, top); p.close()
            c.drawPath(p, fill(ICE[0])); c.drawPath(p, stroke(OUTLINE, 5, int(255 * k)))
        c.drawLine(-CW + 6, top + 4, CW - 6, top + 4, stroke("#ffffff", 6, 220))
        c.drawLine(-CW, 0, -CW - 6, -CH, stroke(OUTLINE, 8)); c.drawLine(CW, 0, CW + 6, -CH, stroke(OUTLINE, 8)); c.drawLine(-CW, 0, CW, 0, stroke(OUTLINE, 8))
        for j in range(7):
            c.drawLine(CW - 28, -j * 50 - 20, CW, -j * 50 - 20, stroke(OUTLINE, 4, 160))
        c.drawLine(-CW - 22, LINE, CW + 22, LINE, stroke("#ff3a2a", 8))
        if k > 0.5:   # up arrow
            a_ = int(255 * min(1, (k - 0.5) * 2))
            ax = CW + 80
            c.drawLine(ax, LINE - 6, ax, LINE - 90, stroke(OUTLINE, 18, a_)); c.drawLine(ax, LINE - 6, ax, LINE - 90, stroke("#38c860", 10, a_))
            poly(c, [(ax - 28, LINE - 84), (ax + 28, LINE - 84), (ax, LINE - 126)], "#38c860", 5, a_)
        c.restore()
    return draw


def thought_ice(x, y, s=1.0, t0=0.0):
    """thought bubble: an ice cube sinking to the bottom of a glass, with a question mark"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / 0.3)
        if k <= 0:
            return
        c.save(); c.translate(x, y); c.scale(s * (0.6 + 0.4 * k), s * (0.6 + 0.4 * k))
        for dx, dy, r in ((-90, 165, 10), (-120, 115, 16), (-150, 55, 22)):
            ell(c, dx, dy, r, r, "#ffffff", 4)
        ell(c, 0, -30, 215, 165, "#ffffff", 7)
        g = glass(0, 80, 0.55, 0.8, 1.0, 0.0, smooth((t - t0 - 0.2) / 0.9))
        g(c, t, gt, f)
        c.restore()
    return draw


# ------------------------------------------------------------------ props: lake cutaway
def ice_layer(drop=1.0, y0=430, thick=100, quilt=True, tuck=0.0):
    """the ice sheet on top of the lake (white-blue slab with snow on top and quilt stitching = blanket). drop 0..1 lowers it into place."""
    def draw(c, t, gt, f):
        d = val(drop, t)
        oy = -(1 - smooth(d)) * 520
        if d <= 0:
            return
        c.save(); c.translate(0, oy)
        p = skia.Path(); p.moveTo(-400, y0)
        for k in range(0, 17):
            p.lineTo(-400 + k * 95, y0 + thick + (14 if k % 2 else -4) + 8 * math.sin(k))
        p.lineTo(1120, y0); p.close()
        c.drawPath(p, fill(None, shader=lin(0, y0, 0, y0 + thick + 20, [(ICE[0], 255, 0), (ICE[1], 255, 0.55), (ICE[2], 255, 1)])))
        c.drawPath(p, stroke(OUTLINE, 7))
        # snow cap
        sp = skia.Path(); sp.moveTo(-400, y0 + 2)
        for k in range(0, 17):
            sp.quadTo(-400 + k * 95 + 47, y0 - 34, -400 + (k + 1) * 95, y0 + 2)
        sp.close(); c.drawPath(sp, fill("#ffffff")); c.drawPath(sp, stroke(OUTLINE, 5))
        if quilt:
            for k in range(-4, 20):
                x0 = -400 + k * 70
                c.drawLine(x0, y0 + 8, x0 + 60, y0 + thick - 6, stroke("#ffffff", 4, 200)); c.drawLine(x0 + 60, y0 + 8, x0, y0 + thick - 6, stroke("#ffffff", 4, 200))
        c.restore()
    return draw


def fish(x, y, s=1.0, flip=1, mood="happy", sx=0.0, sy=0.0, sp=1.6, color="#ff9a2a", ph=0.0):
    def draw(c, t, gt, f):
        ox = sx * math.sin(gt * sp + ph); oy = sy * math.cos(gt * sp * 1.3 + ph)
        dirn = flip * (1 if math.cos(gt * sp + ph) >= 0 or sx == 0 else -1) if sx else flip
        c.save(); c.translate(x + ox, y + oy); c.scale(s * dirn, s)
        wag = 14 * math.sin(gt * 9 + ph)
        poly(c, [(-60, 0), (-112, -38 + wag), (-112, 38 + wag)], mix(color, "#c86010", 0.3), 6)
        p = skia.Path(); p.addOval(skia.Rect.MakeLTRB(-70, -44, 70, 44)); c.drawPath(p, fill(color)); c.drawPath(p, stroke(OUTLINE, 6))
        c.drawArc(skia.Rect.MakeLTRB(-30, -40, 30, 40), 90, 180, False, stroke("#ffe0a0", 8))
        poly(c, [(-10, -42), (14, -64), (30, -40)], mix(color, "#c86010", 0.3), 5)
        c.drawCircle(38, -10, 12, fill("#ffffff")); c.drawCircle(38, -10, 12, stroke(OUTLINE, 3)); c.drawCircle(41, -9, 5.5, fill(OUTLINE))
        if mood == "happy":
            pm = skia.Path(); pm.moveTo(44, 12); pm.quadTo(54, 22, 62, 10); c.drawPath(pm, stroke(OUTLINE, 4))
        else:
            pm = skia.Path(); pm.moveTo(44, 20); pm.quadTo(54, 8, 62, 18); c.drawPath(pm, stroke(OUTLINE, 4))
            c.drawLine(28, -30, 50, -22, stroke(OUTLINE, 4))
        c.restore()
    return draw


def bubbles(x0, x1, y0, y1, n=10, seed=3):
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        for k in range(n):
            bx = rnd.uniform(x0, x1); sp = rnd.uniform(40, 90); r = rnd.uniform(5, 13); ph = rnd.uniform(0, 100)
            by = y1 - ((gt * sp + ph * 20) % (y1 - y0))
            c.drawCircle(bx + 8 * math.sin(gt * 2 + k), by, r, fill("#ffffff", 70)); c.drawCircle(bx + 8 * math.sin(gt * 2 + k), by, r, stroke("#ffffff", 3, 200))
    return draw


def sinking_ice(t0=0.0, n=8, seed=5, y_start=560):
    """what-if: ice chunks sink to the lake bed and pile up"""
    def draw(c, t, gt, f):
        rnd = random.Random(seed)
        for k in range(n):
            x0 = rnd.uniform(40, 680); sz = rnd.uniform(70, 110); delay = rnd.uniform(0, 1.0)
            tt = max(0.0, t - t0 - delay)
            land = BED_Y - sz / 2 - 4 - (k % 3) * 18 * 0.0
            rest = land - (k // 3) * sz * 0.8
            fall = 0.5 * 420 * tt * tt
            yy = min(rest, y_start + fall)
            if t - t0 - delay < 0:
                continue
            ice_cube(c, x0, yy, sz, 0.25 * math.sin(k) * (1 - min(1, fall / 500)))
    return draw


def bottom_freeze(t0=0.0, dur=2.6, top_to=760):
    """a block of ice growing upward from the lake bed"""
    def draw(c, t, gt, f):
        k = smooth((t - t0) / dur)
        if k <= 0:
            return
        top = BED_Y - (BED_Y - top_to) * k
        p = skia.Path(); p.moveTo(-400, BED_Y + 4)
        for q in range(0, 17):
            p.lineTo(-400 + q * 70, top + (12 if q % 2 else -6))
        p.lineTo(1120, BED_Y + 4); p.close()
        c.drawPath(p, fill(None, shader=lin(0, top, 0, BED_Y, [(ICE[0], 255, 0), (ICE[2], 255, 1)])))
        c.drawPath(p, stroke(OUTLINE, 6))
        for q in range(8):
            c.drawLine(-40 + q * 110, top + 30, -10 + q * 110, top + 90, stroke("#ffffff", 4, 190))
    return draw


def gloom(a=90):
    def draw(c, t, gt, f):
        c.drawRect(skia.Rect.MakeLTRB(-400, -700, W + 400, 2000), fill("#0a1a3a", a))
    return draw
