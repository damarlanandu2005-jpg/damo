"""The Hyderabad world of w26 in 3D. Metres; floor z=0; back wall around y=+1.6; camera looks +y."""
import math, random
from kit import *

BW = 1.6          # back wall y


# ---------------------------------------------------------------- shared pieces
def floor_tiles(x0, x1, y0, y1, size, colors, rough=0.18, seed=1, z=0.0):
    """each tile its own bevelled slab with its own tone"""
    g = random.Random(seed)
    box((x0 + x1) / 2, (y0 + y1) / 2, z - 0.06, x1 - x0, y1 - y0, 0.08, M("#4a3a34", 0.9), 0)
    i, x = 0, x0
    while x < x1 - 1e-3:
        j, y = 0, y0
        while y < y1 - 1e-3:
            c = colors[(i + j) % len(colors)]
            tone = g.choice([0.0, 0.0, 0.06, 0.1])
            box(x + size / 2, y + size / 2, z - 0.015 + g.uniform(-0.0008, 0.0008), size - 0.006, size - 0.006, 0.03,
                M(c, rough, noise=0.16 + tone, scale=g.choice([14.0, 22.0]), coat=0.25), 0.004)
            y += size; j += 1
        x += size; i += 1


def wall(x0, x1, y, z1, color, holes=(), thick=0.12, z0=0.0, rough=0.85):
    """wall in the xz-plane with rectangular openings [(hx0,hx1,hz0,hz1)]"""
    mat = M(color, rough, noise=0.07, scale=5.0, bump=0.25)
    xs = sorted({x0, x1, *[h[0] for h in holes], *[h[1] for h in holes]})
    for a, b in zip(xs, xs[1:]):
        cuts = sorted([(h[2], h[3]) for h in holes if h[0] <= a + 1e-6 and h[1] >= b - 1e-6])
        z = z0
        for c0, c1 in cuts + [(z1, z1)]:
            if c0 - z > 1e-3:
                box((a + b) / 2, y + thick / 2, (z + c0) / 2, b - a, thick, c0 - z, mat, 0)
            z = max(z, c1)


def skirting(x0, x1, y, color="#6a3a24"):
    box((x0 + x1) / 2, y - 0.012, 0.05, x1 - x0, 0.025, 0.1, M(color, 0.4), 0.006)


def window_frame(x0, x1, z0, z1, y, color="#5a2e14", bars=3, grill=True):
    m = M(color, 0.35, noise=0.2, scale=30, coat=0.2)
    t = 0.05
    for (cx, cz, sx, sz) in (((x0 + x1) / 2, z0 - t / 2, x1 - x0 + 2 * t, t), ((x0 + x1) / 2, z1 + t / 2, x1 - x0 + 2 * t, t),
                             (x0 - t / 2, (z0 + z1) / 2, t, z1 - z0), (x1 + t / 2, (z0 + z1) / 2, t, z1 - z0)):
        box(cx, y - 0.01, cz, sx, 0.09, sz, m, 0.012)
    if grill:
        iron = M("#14141a", 0.35, 0.8)
        for k in range(1, bars + 1):
            x = x0 + (x1 - x0) * k / (bars + 1)
            tube([(x, y + 0.03, z0), (x, y + 0.03, z1)], 0.007, iron, smooth_pts=False)
        for z in (z0 + (z1 - z0) * 0.33, z0 + (z1 - z0) * 0.66):
            tube([(x0, y + 0.03, z), (x1, y + 0.03, z)], 0.007, iron, smooth_pts=False)
            for k in range(bars + 1):
                cx = x0 + (x1 - x0) * (k + 0.5) / (bars + 1)
                tube([(cx + 0.035 * math.cos(a), y + 0.03, z + 0.035 * math.sin(a)) for a in [i * math.pi / 8 for i in range(17)]], 0.005, iron, smooth_pts=False)
        box((x0 + x1) / 2, y - 0.05, z0 - t - 0.015, x1 - x0 + 0.16, 0.14, 0.035, M("#d8c0a0", 0.25, noise=0.25, scale=40), 0.008)


def charminar(x, y, s=1.0, z=0.0, color="#8a6a58", glow="#ffb860"):
    m = M(color, 0.8, noise=0.1, scale=3); g = M(glow, 0.6, emit=3.0); d = M("#4a3430", 0.8)
    box(x, y, z + 0.55 * s, 1.2 * s, 0.5 * s, 1.1 * s, m, 0.01 * s)
    box(x, y, z + 1.14 * s, 1.34 * s, 0.6 * s, 0.07 * s, d, 0.01)
    for dx in (-0.66, 0.66):
        lathe(x + dx * s, y - 0.22 * s, z, [(0.13, 0), (0.12, 1.5), (0.17, 1.52), (0.17, 1.6), (0.11, 1.62), (0.11, 2.0), (0.16, 2.02), (0.16, 2.1), (0.1, 2.12), (0.13, 2.25), (0.09, 2.38), (0.02, 2.48), (0.0, 2.6)], m, 20, scale=s)
        for hz in (1.56, 2.06):
            lathe(x + dx * s, y - 0.22 * s, z + hz * s, [(0.175, -0.02), (0.175, 0.02)], g, 20, scale=s)
    def arch(cx, cz, w, h, yy, mat):
        pts = [(cx - w, yy, cz), (cx - w, yy, cz + h * 0.55), (cx - w * 0.75, yy, cz + h * 0.82), (cx, yy, cz + h), (cx + w * 0.75, yy, cz + h * 0.82), (cx + w, yy, cz + h * 0.55), (cx + w, yy, cz)]
        poly(pts, mat)
    arch(x, z + 0.02, 0.3 * s, 0.85 * s, y - 0.251 * s, g)
    for i in range(-4, 5):
        arch(x + i * 0.125 * s, z + 0.9 * s, 0.04 * s, 0.16 * s, y - 0.251 * s, g)


def city(y0=7.0, base=-5.0, seed=11, wide=9.0, night=True, near=True):
    """layered towers with individually lit windows"""
    g = random.Random(seed)
    lit = [M(c, 0.5, emit=e) for c, e in (("#ffd070", 4.0), ("#ffb050", 3.0), ("#bfe0ff", 2.5), ("#fff0c0", 5.0))]
    for layer, (yy, hmin, hmax, colr) in enumerate(((y0 + 7, 5.0, 10.0, "#4a4470"), (y0 + 3.5, 3.5, 7.5, "#37305a"), (y0, 2.0, 5.2, "#2a2444"))):
        if not near and layer == 2:
            continue
        x = -wide
        while x < wide:
            w = g.uniform(0.7, 1.5); h = g.uniform(hmin, hmax)
            c = colr if night else g.choice(["#c8d4e4", "#e4d0c0", "#a8bcd8", "#d8c8dc"])
            box(x + w / 2, yy, base + h / 2, w, 0.8, h, M(c, 0.7), 0.02)
            box(x + w / 2, yy, base + h + 0.04, w * 1.05, 0.85, 0.08, M("#6a6490" if night else "#8a96a8", 0.6), 0.01)
            if g.random() < 0.35:
                tube([(x + w / 2, yy, base + h), (x + w / 2, yy, base + h + 0.6)], 0.012, M("#22202e", 0.5), smooth_pts=False)
                ball(x + w / 2, yy, base + h + 0.62, 0.03, M("#ff3040", 0.5, emit=12))
            z = base + 0.25
            while z < base + h - 0.2:
                xx = x + 0.14
                while xx < x + w - 0.12:
                    if night:
                        if g.random() < 0.3:
                            box(xx, yy - 0.405, z, 0.1, 0.01, 0.15, g.choice(lit), 0)
                    else:
                        box(xx, yy - 0.405, z, 0.12, 0.01, 0.17, M("#5a7a9a", 0.1, 0.3), 0)
                    xx += 0.22
                z += 0.32
            x += w + g.uniform(0.05, 0.25)


def sky_night(y=18.0, stars=140, moon=(1.6, 3.6), seed=3):
    g = random.Random(seed)
    for _ in range(stars):
        ball(g.uniform(-9, 9), y, g.uniform(1.5, 12), g.uniform(0.008, 0.022), M("#ffffff", 0.5, emit=g.choice([3, 6, 10])), seg=8)
    if moon:
        mx, mz = moon
        ball(mx, y - 1, mz, 0.42, M("#fff0c8", 0.9, emit=2.2, noise=0.18, scale=4))


def plant(x, y, z=0.0, s=1.0, flowers=True, seed=2, front=False):
    g = random.Random(seed)
    lathe(x, y, z, [(0.0, 0), (0.1, 0), (0.14, 0.2), (0.165, 0.22), (0.165, 0.27), (0.13, 0.27), (0.12, 0.23), (0.0, 0.23)], M("#b8552c", 0.7, noise=0.25, scale=20, bump=0.3), 28, front, s)
    greens = [M(c, 0.5, noise=0.2, scale=30) for c in ("#2f7a28", "#48962e", "#256a30")]
    for i in range(46):
        a = g.uniform(0, 6.28); rr = g.uniform(0.02, 0.2) * s; h = g.uniform(0.28, 0.72) * s
        lx, ly, lz = x + math.cos(a) * rr, y + math.sin(a) * rr * 0.7, z + h
        tube([(x, y, z + 0.22 * s), ((x + lx) / 2, (y + ly) / 2, lz - 0.02), (lx, ly, lz)], 0.005 * s, greens[2], front)
        o = ball(lx, ly, lz, 0.055 * s, g.choice(greens), 0.032 * s, 0.01 * s, front, 14)
        o.rotation_euler = (g.uniform(-0.6, 0.6), g.uniform(-0.6, 0.6), a)
        if flowers and i % 4 == 0:
            for k in range(5):
                ball(lx + math.cos(k * 1.26) * 0.018 * s, ly - 0.015, lz + 0.015 + math.sin(k * 1.26) * 0.018 * s, 0.014 * s, M("#fffaf0", 0.5, emit=0.15), front=front, seg=10)
            ball(lx, ly - 0.025, lz + 0.015, 0.009 * s, M("#ffcc20", 0.5), front=front, seg=8)


def steel():
    return M("#d8dee6", 0.16, 1.0)


def brass():
    return M("#e0a838", 0.24, 1.0, noise=0.08, scale=25)


def curd_bowl(x, y, z, front=False, s=1.0):
    lathe(x, y, z, [(0, 0), (0.07, 0), (0.1, 0.02), (0.125, 0.09), (0.133, 0.095), (0.122, 0.1), (0.112, 0.088), (0.09, 0.03), (0, 0.025)], steel(), 40, front, s)
    lathe(x, y, z, [(0, 0.082), (0.108, 0.08), (0.11, 0.074)], M("#fbf7ea", 0.28, coat=0.5), 40, front, s)
    ball(x - 0.02 * s, y, z + 0.082 * s, 0.045 * s, M("#fffdf4", 0.25, coat=0.6), 0.03 * s, 0.014 * s, front)


def rice_heap(x, y, z, r, h, n=260, seed=5, front=False):
    g = random.Random(seed)
    ball(x, y, z, r * 0.92, M("#f6f0dc", 0.6, noise=0.1, scale=90, bump=0.6), r * 0.92, h, front)
    white = [M(c, 0.35, coat=0.3) for c in ("#fffdf2", "#f4ecd4", "#fbf6e4")]
    for _ in range(n):
        a = g.uniform(0, 6.28); rr = r * math.sqrt(g.random())
        zz = z + h * math.sqrt(max(0.0, 1 - (rr / r) ** 2))
        o = ball(x + math.cos(a) * rr, y + math.sin(a) * rr, zz, 0.0085, g.choice(white), 0.0038, 0.0034, front, 8)
        o.rotation_euler = (g.uniform(-0.4, 0.4), g.uniform(-0.4, 0.4), g.uniform(0, 3.14))


def rice_vessel(x, y, z, front=False, s=1.0):
    lathe(x, y, z, [(0, 0), (0.1, 0), (0.15, 0.04), (0.165, 0.1), (0.14, 0.17), (0.12, 0.19), (0.135, 0.205), (0.115, 0.205), (0.105, 0.18), (0.13, 0.1), (0.11, 0.05), (0, 0.04)], steel(), 40, front, s)
    rice_heap(x, y, z + 0.165 * s, 0.105 * s, 0.05 * s, 150, 8, front)


def mango_piece(x, y, z, rz=0.0, front=False, s=1.0):
    red = M("#b81c08", 0.2, noise=0.35, scale=60, coat=0.8)
    o = box(x, y, z, 0.062 * s, 0.044 * s, 0.032 * s, red, 0.013 * s, front, rz, 0.2, 0.15)
    o2 = box(x + math.sin(rz) * 0.022 * s, y - math.cos(rz) * 0.022 * s, z - 0.003, 0.064 * s, 0.008 * s, 0.03 * s, M("#6a8420", 0.35, coat=0.6), 0.004, front, rz, 0.2, 0.15)
    for k in range(3):
        ball(x + (k - 1) * 0.015 * s, y - 0.004, z + 0.018 * s, 0.0045 * s, M("#f0a818", 0.3, coat=0.7), front=front, seg=8)


def meal_plate(x, y, z, rice=True, pickle=0, front=False):
    lathe(x, y, z, [(0, 0.004), (0.17, 0.004), (0.215, 0.022), (0.225, 0.03), (0.212, 0.03), (0.17, 0.014), (0, 0.012)], M("#c4ccd6", 0.34, 1.0, noise=0.05, scale=60), 56, front)
    if not rice:
        g0 = random.Random(9)
        for _ in range(26):
            o = ball(x + g0.gauss(0, 0.06), y + g0.gauss(0, 0.05), z + 0.017, 0.0085, M("#fbf4e0", 0.4), 0.0038, 0.003, front, 8)
            o.rotation_euler.z = g0.uniform(0, 3.14)
        for k in range(3):
            ball(x - 0.07 + k * 0.05, y + 0.04 - k * 0.03, z + 0.016, 0.01, M("#2c6a1c", 0.4), 0.004, 0.0015, front, 8)
    if rice:
        rice_heap(x - 0.02, y, z + 0.016, 0.11, 0.055, 380, 5, front)
        g = random.Random(4)
        for _ in range(14):
            a = g.uniform(0, 6.28); r = 0.09 * math.sqrt(g.random())
            o = ball(x - 0.02 + math.cos(a) * r, y + math.sin(a) * r, z + 0.016 + 0.055 * math.sqrt(1 - (r / 0.11) ** 2) + 0.002, 0.012, M("#2c6a1c", 0.4), 0.005, 0.002, front, 8)
            o.rotation_euler.z = a
    for i in range(pickle):
        mango_piece(x + 0.12 + i * 0.01, y - 0.05 + i * 0.07, z + 0.035, 0.5 + i, front, 1.15)


def jaadi(x, y, z, front=False, open_lid=False, s=1.0):
    cream = M("#efe0bc", 0.14, coat=0.8, noise=0.06, scale=12)
    brown = M("#7a2c0c", 0.12, coat=0.9, noise=0.25, scale=18)
    lathe(x, y, z, [(0, 0), (0.095, 0), (0.135, 0.05), (0.15, 0.12), (0.135, 0.19)], cream, 40, front, s)
    lathe(x, y, z, [(0.1352, 0.188), (0.11, 0.235), (0.08, 0.26), (0.078, 0.285)], brown, 40, front, s)
    for i in range(18):
        a = i * 6.283 / 18
        ball(x + 0.149 * s * math.cos(a), y + 0.149 * s * math.sin(a), z + 0.11 * s, 0.011 * s, brown, front=front, seg=8)
    if open_lid:
        lathe(x, y, z, [(0, 0.272), (0.072, 0.27)], M("#a81c08", 0.2, noise=0.4, scale=50, coat=0.8), 32, front, s)
        return
    red = M("#c81414", 0.75, noise=0.15, scale=40, bump=0.4)
    lathe(x, y, z, [(0, 0.335), (0.06, 0.332), (0.09, 0.31), (0.096, 0.285), (0.105, 0.255), (0.088, 0.275), (0.08, 0.27)], red, 40, front, s)
    tube([(x + 0.088 * s * math.cos(a), y + 0.088 * s * math.sin(a), z + 0.285 * s) for a in [i * math.pi / 8 for i in range(17)]], 0.008 * s, M("#e8b840", 0.45, 0.3), front, False)
    tube([(x + 0.06 * s, y - 0.07 * s, z + 0.285 * s), (x + 0.1 * s, y - 0.1 * s, z + 0.23 * s), (x + 0.09 * s, y - 0.11 * s, z + 0.17 * s)], 0.006 * s, M("#e8b840", 0.45, 0.3), front)


def brass_pot(x, y, z, s=1.0, front=False):
    lathe(x, y, z, [(0, 0), (0.07, 0), (0.06, 0.02), (0.135, 0.08), (0.15, 0.13), (0.12, 0.2), (0.062, 0.235), (0.058, 0.265), (0.09, 0.29), (0.078, 0.295), (0.048, 0.265), (0, 0.255)], brass(), 40, front, s)
    for hz in (0.1, 0.16):
        tube([(x + 0.148 * s * math.cos(a), y + 0.148 * s * math.sin(a), z + hz * s) for a in [i * math.pi / 12 for i in range(25)]], 0.004 * s, brass(), front, False)


def dabba(x, y, z, h=0.18, r=0.065, lid="#c8ccd4"):
    lathe(x, y, z, [(0, 0), (r * 0.96, 0), (r, 0.01), (r, h)], steel(), 28)
    lathe(x, y, z + h, [(r * 1.06, 0), (r * 1.06, 0.028), (r * 0.9, 0.034), (0, 0.034)], M(lid, 0.2, 1.0), 28)
    ball(x, y, z + h + 0.045, 0.014, brass(), seg=10)


def bananas(x, y, z, front=False):
    for i, a in enumerate((-0.5, -0.17, 0.17, 0.5)):
        tube([(x + a * 0.06, y, z + 0.16), (x + a * 0.17, y - 0.03, z + 0.09), (x + a * 0.2, y - 0.04, z + 0.025)], 0.024, M("#f4c820", 0.4, noise=0.12, scale=30), front)
        ball(x + a * 0.2, y - 0.04, z + 0.018, 0.012, M("#4a3010", 0.6), front=front, seg=8)
    box(x, y, z + 0.17, 0.05, 0.04, 0.04, M("#5a4a10", 0.7), 0.01, front)


def cat(x, y, z, awake=False, front=False):
    fur = M("#e08a34", 0.85, noise=0.35, scale=30, bump=0.5)
    ball(x, y, z + 0.09, 0.19, fur, 0.14, 0.09, front)
    hx, hz = x - 0.16, z + (0.16 if awake else 0.1)
    ball(hx, y - 0.06, hz, 0.082, fur, 0.075, 0.072, front)
    for s in (-1, 1):
        lathe(hx + s * 0.048, y - 0.06, hz + 0.052, [(0.032, 0), (0.016, 0.034), (0.0, 0.058)], fur, 10, front)
        if awake:
            ball(hx + s * 0.032, y - 0.128, hz + 0.01, 0.016, M("#c8f020", 0.2, emit=1.5), front=front, seg=10)
            ball(hx + s * 0.032, y - 0.143, hz + 0.01, 0.006, M("#080808", 0.2), 0.003, 0.014, front, 8)
        else:
            tube([(hx + s * 0.05, y - 0.127, hz + 0.012), (hx + s * 0.03, y - 0.136, hz + 0.0), (hx + s * 0.012, y - 0.132, hz + 0.012)], 0.003, M("#2a1408", 0.6), front)
    ball(hx, y - 0.133, hz - 0.015, 0.01, M("#e07080", 0.5), front=front, seg=8)
    tube([(x + 0.17, y, z + 0.08), (x + 0.28, y - 0.04, z + 0.05), (x + 0.2, y - 0.14, z + 0.03), (x + 0.05, y - 0.15, z + 0.03)], 0.027, fur, front)


def clock(x, y, z, r=0.17, hh=1, mm=0):
    ring = M("#7a3a16", 0.3, noise=0.2, scale=30, coat=0.4)
    tube([(x + r * math.cos(a), y - 0.03, z + r * math.sin(a)) for a in [i * math.pi / 24 for i in range(49)]], r * 0.11, ring, smooth_pts=False)
    face = lathe(x, y - 0.015, z, [(0, 0), (r, 0)], M("#fff6dc", 0.35, emit=0.12), 64); face.rotation_euler.x = math.pi / 2
    ink = M("#241410", 0.4)
    for i in range(12):
        a = i * math.pi / 6
        box(x + r * 0.8 * math.sin(a), y - 0.022, z + r * 0.8 * math.cos(a), r * 0.035, 0.006, r * (0.14 if i % 3 == 0 else 0.08), ink, 0, ry=a)
    for val, ln, w in (((hh % 12 + mm / 60) / 12, 0.48, 0.07), (mm / 60, 0.74, 0.04)):
        a = val * 2 * math.pi
        box(x + r * ln / 2 * math.sin(a), y - 0.03 - w * 0.02, z + r * ln / 2 * math.cos(a), r * w, 0.006, r * ln, ink, 0.002, ry=a)
    ball(x, y - 0.036, z, r * 0.06, M("#d82010", 0.3), seg=12)


def frame_pic(x, y, z, w, h, kind="family"):
    box(x, y - 0.02, z, w, 0.035, h, M("#b8802a", 0.3, 0.8), 0.012)
    box(x, y - 0.04, z, w - 0.06, 0.008, h - 0.06, M("#f4e4c0", 0.7), 0)
    if kind == "family":
        for dx, c, s in ((-0.22, "#2a5ab0", 1.0), (0.2, "#c04a70", 0.95), (0.0, "#2a9a58", 0.65)):
            ball(x + dx * w, y - 0.046, z - h * 0.2 + h * 0.04 * s, w * 0.1 * s, M(c, 0.6), 0.004, h * 0.15 * s)
            ball(x + dx * w, y - 0.048, z - h * 0.2 + h * 0.26 * s, w * 0.08 * s, M("#c8875a", 0.6), 0.004, w * 0.09 * s)
            ball(x + dx * w, y - 0.052, z - h * 0.2 + h * 0.26 * s + w * 0.05 * s, w * 0.082 * s, M("#1c120e", 0.5), 0.003, w * 0.05 * s)
    else:
        box(x, y - 0.045, z, w - 0.08, 0.004, h - 0.08, M("#ff9a58", 0.7, emit=0.15), 0)
        s = min(w, h) * 0.34
        box(x, y - 0.05, z - h * 0.12, s * 1.0, 0.004, s * 0.8, M("#8a4020", 0.7), 0)
        for dx in (-0.55, 0.55):
            box(x + dx * s, y - 0.052, z + h * 0.0, s * 0.14, 0.004, s * 1.5, M("#8a4020", 0.7), 0)
            ball(x + dx * s, y - 0.054, z + s * 0.78, s * 0.12, M("#8a4020", 0.7), 0.004)
        ball(x, y - 0.055, z - h * 0.18, s * 0.2, M("#ffe0a0", 0.5, emit=0.4), 0.004, s * 0.32)


def toranam(x0, x1, y, z):
    n = 13
    tube([(x0 + (x1 - x0) * i / 12, y - 0.02, z - 0.05 * math.sin(math.pi * i / 12)) for i in range(13)], 0.008, M("#7a2410", 0.7))
    for i in range(n):
        k = (i + 0.5) / n; x = x0 + (x1 - x0) * k; zz = z - 0.05 * math.sin(math.pi * k)
        leaf = M("#2f8a24" if i % 2 else "#4aa832", 0.4, noise=0.2, scale=40, coat=0.3)
        poly([(x, y - 0.03, zz), (x - 0.04, y - 0.035, zz - 0.07), (x, y - 0.03, zz - 0.17), (x + 0.04, y - 0.035, zz - 0.07)], leaf)
        fl = M("#ff8a10" if i % 2 else "#ffc018", 0.6, noise=0.25, scale=90, bump=0.8)
        ball(x, y - 0.045, zz, 0.033, fl)


def ceiling_fan(x, y, z, ang=0.3):
    metal = M("#d8c090", 0.25, 0.7)
    tube([(x, y, z + 0.35), (x, y, z)], 0.018, metal, smooth_pts=False)
    ball(x, y, z, 0.12, metal, 0.12, 0.06)
    for k in range(3):
        a = ang + k * 2.094
        o = box(x + math.cos(a) * 0.38, y + math.sin(a) * 0.38, z, 0.56, 0.15, 0.012, M("#6a3c20", 0.3, noise=0.2, scale=40, coat=0.3), 0.006, rz=a)
        o.rotation_euler.x = 0.12


def switchboard(x, y, z, on=False):
    box(x, y - 0.015, z, 0.2, 0.025, 0.26, M("#f4f0e6", 0.3), 0.012)
    for i, dx in enumerate((-0.045, 0.045)):
        for j, dz in enumerate((-0.06, 0.06)):
            up = on and i == 0 and j == 1
            box(x + dx, y - 0.034, z + dz, 0.055, 0.016, 0.085, M("#ffffff" if not up else "#fff0b0", 0.25), 0.006, rx=-0.18 if up else 0.18)
    ball(x + 0.045, y - 0.045, z + 0.095, 0.006, M("#ff3020", 0.4, emit=6), seg=8)


# ---------------------------------------------------------------- kitchen (hero set)
FRIDGE = (0.86, 1.18)      # x centre, y centre
TABLE_Z = 0.60


def kitchen(state="night", jar=True, chair_back=False, plate=None, pickle=0, vessels=True, fridge_open=False, table=True):
    world("#4a4a90" if state != "lit" else "#fff0d8", 0.10 if state != "lit" else 0.25)
    floor_tiles(-2.4, 2.4, -3.6, BW, 0.4, ["#d9b48a", "#b97a52"], 0.14, 3)
    wall(-2.4, 2.4, BW, 4.2, "#e8a850", holes=[(-0.98, -0.42, 1.55, 2.28), (-2.05, -1.32, 0.0, 2.05)])
    skirting(-1.3, 2.4, BW)
    # dark hall behind the doorway, door frame and toranam
    box(-1.7, BW + 0.9, 1.1, 1.0, 0.05, 2.4, M("#3a2a50", 0.9), 0)
    frame = M("#6a3414", 0.32, noise=0.3, scale=25, coat=0.3)
    for x in (-2.08, -1.29):
        box(x, BW - 0.01, 1.05, 0.08, 0.16, 2.12, frame, 0.015)
    box(-1.685, BW - 0.01, 2.12, 0.9, 0.16, 0.1, frame, 0.015)
    toranam(-2.04, -1.33, BW - 0.08, 2.06)
    window_frame(-0.98, -0.42, 1.55, 2.28, BW)
    city(7.0, -4.0, 31, 6.0); sky_night(18, 90, (-2.6, 5.4))
    # backsplash: every tile separate, with a painted motif
    g = random.Random(12)
    for i in range(14):
        for j in range(5):
            x = -1.22 + i * 0.13; z = 0.945 + j * 0.115
            if x > 0.52 or (z > 1.48 and -1.0 < x < -0.4):
                continue
            c = g.choice(["#58b0a4", "#62bcb0", "#4ea49c", "#6cc0b2"])
            box(x, BW - 0.006, z, 0.126, 0.014, 0.111, M(c, 0.08, coat=0.8, noise=0.1, scale=30), 0.005)
            if (i + j) % 3 == 0:
                for k in range(4):
                    ball(x + math.cos(k * 1.571) * 0.024, BW - 0.016, z + math.sin(k * 1.571) * 0.024, 0.017, M("#f4efdc", 0.12, coat=0.8), 0.003, 0.017, seg=10)
                ball(x, BW - 0.02, z, 0.011, M("#e0a020", 0.2, 0.6), 0.004, seg=10)
    # counter, cabinets, hardware
    wood = M("#8a4a1e", 0.35, noise=0.4, scale=14, coat=0.35)
    wood2 = M("#a45e28", 0.3, noise=0.35, scale=18, coat=0.4)
    box(-0.36, BW - 0.3, 0.43, 1.76, 0.58, 0.86, wood, 0.02)
    for i in range(4):
        x = -1.02 + i * 0.44
        box(x, BW - 0.6, 0.45, 0.39, 0.025, 0.66, wood2, 0.016)
        box(x, BW - 0.614, 0.45, 0.28, 0.012, 0.54, wood, 0.014)
        tube([(x + 0.13, BW - 0.63, 0.55), (x + 0.13, BW - 0.65, 0.6), (x + 0.13, BW - 0.63, 0.65)], 0.01, brass())
    box(-0.36, BW - 0.31, 0.885, 1.84, 0.66, 0.05, M("#2c2830", 0.07, noise=0.9, scale=75, coat=0.9), 0.014)
    # upper cabinets
    box(0.22, BW - 0.17, 1.98, 0.86, 0.33, 0.62, wood, 0.02)
    for x in (0.02, 0.43):
        box(x, BW - 0.345, 1.98, 0.38, 0.025, 0.55, wood2, 0.016)
        box(x, BW - 0.36, 1.98, 0.27, 0.012, 0.43, wood, 0.012)
        ball(x + (0.14 if x < 0.2 else -0.14), BW - 0.37, 1.9, 0.02, brass(), seg=12)
    # shelf with dabbas and brass
    box(0.2, BW - 0.1, 1.5, 0.82, 0.2, 0.03, wood2, 0.008)
    for k, x in enumerate((-0.12, 0.05, 0.21, 0.37, 0.52)):
        dabba(x, BW - 0.1, 1.515, 0.1 + 0.035 * (k % 3), 0.055, ("#c8ccd4", "#d89a30", "#c83820")[k % 3])
    # rail of ladles
    tube([(-0.3, BW - 0.05, 1.37), (0.5, BW - 0.05, 1.37)], 0.009, steel(), smooth_pts=False)
    for i, x in enumerate((-0.22, -0.06, 0.1, 0.26, 0.42)):
        tube([(x, BW - 0.06, 1.37), (x, BW - 0.06, 1.2)], 0.008, steel(), smooth_pts=False)
        if i % 2:
            box(x, BW - 0.06, 1.15, 0.065, 0.01, 0.11, steel(), 0.004)
        else:
            ball(x, BW - 0.06, 1.17, 0.04, steel(), 0.018, 0.042)
    # on the counter: stove, kettle, pots, fruit
    box(-0.98, BW - 0.33, 0.945, 0.46, 0.34, 0.07, M("#1a1a20", 0.12, 0.4), 0.02)
    for x in (-1.08, -0.87):
        lathe(x, BW - 0.33, 0.98, [(0.07, 0), (0.07, 0.012), (0.04, 0.014)], M("#101014", 0.4, 0.8), 24)
    lathe(-1.08, BW - 0.33, 0.99, [(0, 0), (0.08, 0), (0.095, 0.05), (0.08, 0.12), (0.03, 0.135), (0, 0.14)], steel(), 32)
    tube([(-1.15, BW - 0.33, 1.08), (-1.08, BW - 0.33, 1.2), (-1.01, BW - 0.33, 1.08)], 0.01, M("#16161c", 0.3))
    dabba(-0.56, BW - 0.22, 0.91, 0.24, 0.075); dabba(-0.38, BW - 0.2, 0.91, 0.17, 0.065, "#c83820")
    brass_pot(-0.1, BW - 0.26, 0.91, 1.15); brass_pot(0.14, BW - 0.2, 0.91, 0.8)
    bananas(0.4, BW - 0.3, 0.91)
    switchboard(-1.2, BW, 1.28, state == "lit")
    clock(-1.62, BW, 2.4, 0.16, 1, 0)
    # tube light fixture
    box(0.0, BW - 0.04, 2.55, 0.9, 0.07, 0.08, M("#d8d8dc", 0.3), 0.01)
    box(0.0, BW - 0.09, 2.54, 0.82, 0.04, 0.045, M("#ffffff", 0.3, emit=9.0 if state == "lit" else 0.0), 0.018)
    fridge(fridge_open, jar)
    # dining table (foreground pass) and chair
    if table:
        top = M("#a05a24", 0.16, noise=0.45, scale=9, coat=0.6)
        box(-0.12, -0.02, TABLE_Z - 0.03, 1.34, 0.72, 0.06, top, 0.02, True)
        box(-0.12, -0.02, TABLE_Z - 0.09, 1.2, 0.6, 0.07, M("#7a3c16", 0.3, noise=0.3, scale=20), 0.01, True)
        for sx in (-0.68, 0.44):
            for sy in (-0.3, 0.26):
                lathe(sx, sy, 0.0, [(0.0, 0), (0.034, 0), (0.042, 0.1), (0.03, 0.15), (0.047, 0.25), (0.036, 0.44), (0.044, 0.52), (0.044, 0.55)], M("#6a3012", 0.25, noise=0.3, scale=30, coat=0.5), 20, True)
    if chair_back:
        chair = M("#7a3a14", 0.28, noise=0.35, scale=22, coat=0.4)
        for x in (-0.36, 0.12):
            box(x, 0.56, 0.58, 0.05, 0.05, 1.16, chair, 0.014)
            ball(x, 0.56, 1.18, 0.038, chair)
        box(-0.12, 0.56, 1.06, 0.46, 0.035, 0.1, chair, 0.014)
        box(-0.12, 0.56, 0.88, 0.46, 0.03, 0.06, chair, 0.01)
    if vessels and table:
        curd_bowl(-0.55, -0.06, TABLE_Z, True)
        rice_vessel(0.3, 0.05, TABLE_Z, True, 0.9)
        lathe(0.46, -0.22, TABLE_Z, [(0, 0), (0.04, 0), (0.05, 0.13), (0.046, 0.13), (0.037, 0.01), (0, 0.008)], steel(), 24, True)
    if plate is not None and table:
        meal_plate(-0.12, -0.14, TABLE_Z, plate, pickle, True)
    cat(0.66, 0.45, 0.0, state == "lit")
    plant(-1.12, 0.62, 0.0, 1.05, False, 9)
    # mat
    box(-0.12, -0.1, 0.004, 1.9, 1.3, 0.008, M("#8a2432", 0.95, noise=0.2, scale=60, bump=0.8), 0.003)
    for k, x in enumerate((-0.98, -0.9, 0.66, 0.74)):
        box(x, -0.1, 0.01, 0.035, 1.3, 0.006, M("#e0a840" if k % 2 == 0 else "#f0e0c0", 0.9, bump=0.5, scale=80), 0.002)
    # lights
    if state == "lit":
        area(0.0, BW - 0.3, 2.45, 38, "#f4f6ff", 0.9, (0, 0, 0.6), 0.12)
        area(-1.6, -1.8, 2.6, 28, "#ffe6c0", 1.2, (0, 0.4, 0.8))
        area(1.8, -1.2, 1.6, 8, "#ffd8a0", 1.0, (0, 0.5, 1.0))
    else:
        area(-0.7, BW + 0.35, 2.0, 38, "#86a8ff", 0.5, (0.1, -0.4, 0.0))          # moon through the window
        area(-2.3, -1.2, 2.5, 22, "#6a78d8", 1.4, (0, 0.5, 0.8))
        area(1.6, -2.2, 1.4, 12, "#ffb070", 0.9, (0, 0.3, 1.0))
        point(-1.7, BW + 0.5, 1.7, 6, "#ffa860", 0.1)


def fridge(is_open, jar):
    fx, fy = FRIDGE
    body = M("#9ccad8", 0.18, 0.55, coat=0.6)
    inner = M("#f4fbff", 0.3, emit=0.0)
    chrome = M("#e8eef2", 0.1, 1.0)
    w, d, h = 0.66, 0.62, 1.72
    front_y = fy - d / 2
    box(fx - w / 2 + 0.02, fy, h / 2, 0.04, d, h, body, 0.014)
    box(fx + w / 2 - 0.02, fy, h / 2, 0.04, d, h, body, 0.014)
    box(fx, fy + d / 2 - 0.02, h / 2, w, 0.04, h, body, 0.01)
    box(fx, fy, h - 0.02, w, d, 0.04, body, 0.014)
    box(fx, fy, 0.04, w, d, 0.08, body, 0.01)
    box(fx, fy, 1.28, w, d, 0.04, body, 0.008)
    box(fx, front_y - 0.025, 1.5, w, 0.055, 0.4, body, 0.022)            # freezer door
    tube([(fx - 0.25, front_y - 0.06, 1.36), (fx - 0.25, front_y - 0.09, 1.45), (fx - 0.25, front_y - 0.06, 1.58)], 0.014, chrome)
    # inside
    for sx in (-1, 1):
        box(fx + sx * (w / 2 - 0.045), fy, 0.68, 0.01, d - 0.08, 1.18, inner, 0)
    box(fx, fy + d / 2 - 0.045, 0.68, w - 0.08, 0.01, 1.18, inner, 0)
    for z in (0.36, 0.66, 0.94):
        box(fx, fy, z, w - 0.1, d - 0.1, 0.012, M("#d8f4ff", 0.05, trans=0.85), 0.003)
        box(fx, front_y + 0.06, z, w - 0.1, 0.015, 0.025, chrome, 0.004)
    for k, (x, c) in enumerate(((-0.18, "#e06418"), (-0.07, "#2a9a38"), (0.19, "#c81c10"))):
        lathe(fx + x, fy - 0.1, 0.945, [(0, 0), (0.04, 0), (0.042, 0.16), (0.018, 0.2), (0.016, 0.23), (0, 0.23)], M(c, 0.1, trans=0.3, coat=0.5), 20)
        ball(fx + x, fy - 0.1, 1.18, 0.019, M("#f4f4f4", 0.3), seg=10)
    curd_bowl(fx - 0.1, fy - 0.14, 0.667)
    rice_vessel(fx + 0.15, fy - 0.1, 0.667, False, 0.72)
    for k in range(5):
        ball(fx - 0.2 + k * 0.085, fy - 0.12, 0.41, 0.042, M("#e82818" if k % 2 else "#ff9410", 0.25, coat=0.5))
    for k in range(3):
        ball(fx - 0.12 + k * 0.13, fy - 0.08, 0.14, 0.07, M("#6ab82c", 0.5, noise=0.3, scale=40), 0.07, 0.05)
    if is_open:
        point(fx, front_y + 0.12, 1.2, 9, "#e8f6ff", 0.05)
        area(fx, front_y + 0.04, 0.75, 6, "#dff2ff", 0.4, (fx - 0.6, front_y - 1.0, 0.7), 0.8)
        ang = math.radians(112)
        hx, hy = fx + w / 2, front_y - 0.028
        cx, cy = hx - math.cos(ang) * w / 2, hy - math.sin(ang) * w / 2
        box(cx, cy, 0.66, w, 0.056, 1.2, body, 0.022, rz=ang)
        for z in (0.4, 0.75, 1.05):
            box(cx - 0.05, cy, z, w - 0.14, 0.07, 0.1, inner, 0.01, rz=ang)
    else:
        box(fx, front_y - 0.028, 0.66, w, 0.056, 1.2, body, 0.022)
        tube([(fx - 0.25, front_y - 0.066, 0.82), (fx - 0.25, front_y - 0.095, 0.98), (fx - 0.25, front_y - 0.066, 1.14)], 0.014, chrome)
        for x, z, c in ((0.02, 1.05, "#e83a20"), (0.16, 0.96, "#ffc020"), (0.08, 0.84, "#20a060"), (0.2, 0.72, "#7a4ac0")):
            box(fx + x, front_y - 0.064, z, 0.07, 0.016, 0.055, M(c, 0.2, coat=0.6), 0.007)
        box(fx - 0.02, front_y - 0.06, 0.58, 0.18, 0.006, 0.2, M("#fff6dc", 0.7), 0)
        for k in range(5):
            box(fx - 0.02 - (k % 2) * 0.015, front_y - 0.065, 0.65 - k * 0.035, 0.12 - (k % 2) * 0.03, 0.003, 0.008, M("#4a5a80", 0.6), 0)
    if jar:
        jaadi(fx - 0.1, fy - 0.1, h, s=0.95)


# ---------------------------------------------------------------- the sleepwalker's bedroom
def bedroom(hh=1, lamp=True, blanket=True):
    world("#4a4a90", 0.1)
    floor_tiles(-2.4, 2.4, -3.6, BW, 0.4, ["#c89a74", "#bd8a66"], 0.16, 5)
    wall(-2.4, 2.4, BW, 4.2, "#6aa4b8", holes=[(0.36, 1.2, 1.1, 2.25)])
    skirting(-2.4, 2.4, BW, "#3a2a40")
    box(0, BW - 0.008, 2.55, 4.8, 0.016, 0.09, M("#e8c068", 0.5), 0.004)
    for i in range(34):
        ball(-2.2 + i * 0.135, BW - 0.02, 2.55, 0.022, M("#a03828", 0.5), 0.006, seg=10)
    window_frame(0.36, 1.2, 1.1, 2.25, BW)
    city(7.0, -4.2, 41, 6.0); sky_night(18, 100, (2.4, 5.0))
    tube([(0.2, BW - 0.1, 2.42), (1.36, BW - 0.1, 2.42)], 0.014, brass(), smooth_pts=False)
    cur = M("#d8541c", 0.75, noise=0.2, scale=40, bump=0.3)
    cloth(0.16, 0.42, 0.5, 2.4, BW - 0.11, cur, 3, 0.035)
    cloth(1.14, 1.42, 0.5, 2.4, BW - 0.11, cur, 3, 0.035)
    frame_pic(-0.9, BW, 1.95, 0.34, 0.42, "family"); frame_pic(-0.42, BW, 1.86, 0.34, 0.28, "charminar")
    clock(-0.02, BW, 2.2, 0.15, hh, 0)
    # almirah
    box(-1.35, BW - 0.28, 0.95, 0.62, 0.5, 1.9, M("#3c5a80", 0.25, 0.5, coat=0.4), 0.02)
    box(-1.35, BW - 0.54, 0.95, 0.012, 0.01, 1.8, M("#101820", 0.5), 0)
    for dx in (-0.06, 0.06):
        box(-1.35 + dx, BW - 0.55, 1.0, 0.022, 0.025, 0.16, brass(), 0.006)
    # cot with headboard, mattress, ikat sheet, pillow
    wood = M("#6a3414", 0.28, noise=0.4, scale=16, coat=0.4)
    box(-0.98, 0.62, 0.55, 0.09, 0.92, 1.1, wood, 0.03)
    for z in (0.55, 0.75, 0.95):
        box(-0.92, 0.62, z, 0.02, 0.7, 0.06, M("#8a4a1e", 0.3, noise=0.3, scale=20), 0.01)
    box(0.74, 0.62, 0.34, 0.09, 0.92, 0.68, wood, 0.03)
    for y in (0.18, 1.06):
        ball(-0.98, y, 1.13, 0.055, wood); ball(0.74, y, 0.71, 0.048, wood)
    box(-0.12, 0.62, 0.3, 1.66, 0.88, 0.12, wood, 0.02)
    for x in (-0.9, 0.68):
        for y in (0.24, 1.0):
            box(x, y, 0.13, 0.08, 0.08, 0.26, wood, 0.012)
    box(-0.12, 0.62, 0.43, 1.62, 0.86, 0.16, M("#f2e8d4", 0.9, bump=0.4, scale=60), 0.06)
    box(-0.12, 0.19, 0.38, 1.62, 0.02, 0.2, M("#1c3a78", 0.8, bump=0.4, scale=70), 0.008)
    for i in range(12):
        x = -0.86 + i * 0.134
        for s, c in ((0.07, "#f4ead4"), (0.046, "#c82818"), (0.022, "#f0b020")):
            box(x, 0.178 - s * 0.05, 0.385, s, 0.004, s, M(c, 0.75), 0, ry=math.pi / 4)
    ball(-0.7, 0.72, 0.57, 0.24, M("#fbf4ff", 0.85, bump=0.3, scale=50), 0.3, 0.09)
    if blanket:
        bl = M("#7a3a90", 0.9, noise=0.2, scale=60, bump=0.6)
        box(0.17, 0.2, 0.575, 1.02, 0.44, 0.27, bl, 0.12, True)
        box(-0.31, 0.195, 0.69, 0.1, 0.45, 0.07, M("#f4ead4", 0.9, bump=0.4, scale=60), 0.032, True)
        for i in range(6):
            box(-0.16 + i * 0.14, -0.022, 0.575, 0.03, 0.006, 0.17, M("#f0c860", 0.9), 0.002, True)
    # side table with lamp
    box(-1.12, 0.05, 0.24, 0.3, 0.3, 0.48, M("#7a4018", 0.3, noise=0.3, scale=20), 0.02)
    tube([(-1.12, 0.05, 0.48), (-1.12, 0.05, 0.68)], 0.012, brass(), smooth_pts=False)
    lathe(-1.12, 0.05, 0.66, [(0.15, 0), (0.09, 0.16)], M("#ffc070", 0.9, emit=2.6 if lamp else 0.05), 32)
    # study desk with laptop, files
    box(1.08, 0.55, 0.62, 0.72, 0.5, 0.045, M("#a45e28", 0.22, noise=0.35, scale=18, coat=0.5), 0.012)
    for x in (0.76, 1.4):
        for y in (0.34, 0.76):
            box(x, y, 0.3, 0.045, 0.045, 0.6, M("#5a2c10", 0.35), 0.008)
    box(0.96, 0.5, 0.652, 0.3, 0.2, 0.016, M("#8a8e9a", 0.2, 0.9), 0.006)
    box(0.96, 0.62, 0.75, 0.3, 0.014, 0.2, M("#22242e", 0.3, 0.5), 0.006, rx=-0.2)
    box(0.96, 0.61, 0.75, 0.27, 0.004, 0.17, M("#4a78c8", 0.4, emit=1.4), 0, rx=-0.2)
    for k in range(6):
        box(1.28 + (k % 2) * 0.015, 0.55, 0.66 + k * 0.036, 0.22, 0.28, 0.032, M(("#e8d8a8", "#d8442c", "#2a80c0", "#4aa860", "#f0e4c0", "#e89830")[k], 0.7), 0.004, rz=(k % 3 - 1) * 0.07)
    plant(1.38, 0.1, 0.0, 0.85, False, 4)
    ceiling_fan(0.0, 0.5, 2.75, 0.5)
    box(-0.1, -0.35, 0.006, 1.3, 0.7, 0.01, M("#2c6a6a", 0.95, noise=0.2, scale=60, bump=0.8), 0.004)
    area(0.8, BW + 0.4, 2.0, 42, "#86a8ff", 0.6, (-0.4, -0.3, 0.2))
    area(-2.2, -1.5, 2.4, 20, "#6a78d8", 1.4, (0, 0.5, 0.6))
    area(1.7, -2.2, 1.6, 9, "#ffc090", 0.9, (0, 0.3, 0.9))
    if lamp:
        point(-1.12, 0.05, 0.74, 14, "#ffa84c", 0.07)


# ---------------------------------------------------------------- hall with the main door
def hall(opened=False, latch=0.0, morning=False, door=True):
    world("#4a4a90" if not morning else "#ffe8c0", 0.1 if not morning else 0.55)
    floor_tiles(-2.4, 2.4, -3.6, BW, 0.4, ["#e6d2b4", "#b8704c"], 0.1, 7)
    wall(-2.4, 2.4, BW, 4.2, "#d87878" if not morning else "#f4c47c", holes=[(-0.56, 0.56, 0.0, 2.14)] if door else [(0.45, 1.35, 1.0, 2.1)])
    skirting(-2.4, -0.58, BW, "#5a2030"); skirting(0.58, 2.4, BW, "#5a2030")
    if door:
        frame = M("#5a2a10", 0.28, noise=0.35, scale=20, coat=0.4)
        for x in (-0.6, 0.6):
            box(x, BW - 0.01, 1.09, 0.09, 0.17, 2.18, frame, 0.016)
        box(0, BW - 0.01, 2.2, 1.29, 0.17, 0.11, frame, 0.016)
        toranam(-0.58, 0.58, BW - 0.09, 2.17)
        if opened:
            box(0, BW + 1.5, 1.0, 3.0, 0.05, 2.2, M("#2a2050", 0.9), 0)
            door_leaf(-0.56, 2.1, math.radians(-100), latch)
            point(0, BW + 0.8, 1.9, 22, "#7a98ff", 0.1)
        else:
            door_leaf(-0.56, 2.1, 0.0, latch)
        # muggu on the floor
        w = M("#fff8ec", 0.9, emit=0.08)
        for r in (0.16, 0.28):
            tube([(r * 1.35 * math.cos(a), 1.12 + r * math.sin(a), 0.004) for a in [i * math.pi / 24 for i in range(49)]], 0.007, w, smooth_pts=False)
        for k in range(8):
            a = k * math.pi / 4
            tube([(0, 1.12, 0.004), (0.46 * math.cos(a - 0.3), 1.12 + 0.34 * math.sin(a - 0.3), 0.004), (0.55 * math.cos(a), 1.12 + 0.4 * math.sin(a), 0.004), (0.46 * math.cos(a + 0.3), 1.12 + 0.34 * math.sin(a + 0.3), 0.004), (0, 1.12, 0.004)], 0.006, w)
            ball(0.62 * math.cos(a), 1.12 + 0.46 * math.sin(a), 0.01, 0.018, M("#e03818", 0.6), seg=10)
    else:
        window_frame(0.45, 1.35, 1.0, 2.1, BW, grill=True)
        city(7.0, -4.2, 51, 6.0, night=not morning)
    frame_pic(-1.0, BW, 1.75, 0.36, 0.46, "family"); frame_pic(1.0 if door else -0.35, BW, 1.7 if door else 1.9, 0.38, 0.3, "charminar")
    switchboard(0.82, BW, 1.2)
    # shoe rack with chappals
    wood = M("#7a3c16", 0.3, noise=0.35, scale=20, coat=0.3)
    if door:
        for z in (0.12, 0.34):
            box(-1.08, BW - 0.18, z, 0.62, 0.3, 0.03, wood, 0.008)
            for k, x in enumerate((-1.24, -1.12, -0.99, -0.87)):
                box(x, BW - 0.2, z + 0.03, 0.095, 0.22, 0.032, M(("#2a58b0", "#2a58b0", "#b03a68", "#b03a68")[k], 0.5), 0.015)
        for x in (-1.39, -0.77):
            box(x, BW - 0.18, 0.24, 0.04, 0.3, 0.48, wood, 0.01)
        brass_pot(-1.08, BW - 0.18, 0.36 + 0.05, 0.8)
    plant(1.16, 1.2, 0.0, 1.25, True, 8)
    clock(1.0, BW, 2.35, 0.14, 8 if morning else 1, 10 if morning else 0)
    if morning:
        sofa()
        sun(math.radians(52), 0, math.radians(38), 2.2, "#ffd8a0", 0.05)
        area(-1.8, -1.8, 2.4, 22, "#fff0d8", 1.4, (0, 0.4, 0.6))
        area(0.9, BW - 0.1, 1.6, 12, "#ffe0a8", 0.7, (0, -0.8, 0.5))
    else:
        area(-2.0, -1.4, 2.5, 18, "#6a78d8", 1.4, (0, 0.5, 0.8))
        point(-0.9, 0.9, 2.1, 20, "#ffb464", 0.12)
        area(1.7, -1.8, 1.5, 9, "#ffc090", 0.8, (0, 0.5, 1.0))
        area(0.0, 0.2, 2.8, 10, "#c8b8ff", 0.8, (0, 1.3, 0))


def door_leaf(hx, h, ang, latch):
    """door hinged at x=hx"""
    w = 1.12
    def place(u, z, dy):          # u along the door from the hinge, dy toward the camera
        return (hx + math.cos(ang) * u + math.sin(ang) * dy, BW + 0.04 + math.sin(ang) * u - math.cos(ang) * dy, z)
    wood = M("#8a4418", 0.24, noise=0.5, scale=11, coat=0.55)
    box(*place(w / 2, h / 2, 0), w - 0.01, 0.055, h - 0.01, wood, 0.01, rz=ang)
    for u in (w * 0.28, w * 0.72):
        for z0, z1 in ((0.14, 0.72), (0.82, 1.4), (1.5, 1.98)):
            box(*place(u, (z0 + z1) / 2, 0.032), w * 0.36, 0.02, z1 - z0, M("#9c5220", 0.22, noise=0.4, scale=14, coat=0.6), 0.014, rz=ang)
            box(*place(u, (z0 + z1) / 2, 0.048), w * 0.26, 0.02, z1 - z0 - 0.12, wood, 0.016, rz=ang)
            o = box(*place(u, (z0 + z1) / 2, 0.062), 0.09, 0.012, 0.09, brass(), 0.005, rz=ang); o.rotation_euler.y = math.pi / 4
    for z in (0.08, 0.77, 1.45, 2.02):
        for i in range(8):
            ball(*place(0.07 + i * 0.14, z, 0.034), 0.014, brass(), seg=10)
    # tower bolt near the free edge
    plate_u = w - 0.17
    box(*place(plate_u, 1.12, 0.036), 0.27, 0.014, 0.09, brass(), 0.008, rz=ang)
    for du in (-0.09, 0.07):
        box(*place(plate_u + du, 1.12, 0.052), 0.035, 0.03, 0.072, brass(), 0.008, rz=ang)
    bu = plate_u - 0.04 + 0.09 * (1 - latch)
    tube([place(bu - 0.11, 1.12, 0.062), place(bu + 0.11, 1.12, 0.062)], 0.017, M("#ffd060", 0.15, 1.0), smooth_pts=False)
    tube([place(bu, 1.12, 0.062), place(bu, 1.12, 0.1), place(bu, 1.07, 0.11)], 0.012, M("#ffd060", 0.15, 1.0))
    ball(*place(bu, 1.065, 0.11), 0.025, M("#ffd060", 0.15, 1.0), seg=14)


def sofa():
    teal = M("#1f7a7a", 0.85, noise=0.18, scale=70, bump=0.5)
    box(0, 0.85, 0.62, 1.6, 0.22, 0.72, teal, 0.1)
    box(0, 0.5, 0.28, 1.6, 0.72, 0.24, teal, 0.07)
    for x in (-0.38, 0.38):
        box(x, 0.46, 0.43, 0.74, 0.66, 0.14, M("#2a9090", 0.85, noise=0.15, scale=70, bump=0.5), 0.06)
    for x in (-0.86, 0.86):
        box(x, 0.52, 0.42, 0.2, 0.78, 0.52, teal, 0.09)
        box(x, 0.2, 0.05, 0.07, 0.07, 0.12, M("#4a2008", 0.4), 0.01)
    for x, c, r in ((-0.58, "#e8581c", 0.18), (0.6, "#e8b020", -0.2)):
        o = box(x, 0.68, 0.68, 0.34, 0.12, 0.34, M(c, 0.85, noise=0.2, scale=60, bump=0.5), 0.055); o.rotation_euler.y = r
    box(0.45, -0.1, 0.34, 0.6, 0.38, 0.04, M("#8a4a1c", 0.18, noise=0.35, scale=16, coat=0.5), 0.012, True)
    for x in (0.2, 0.7):
        for y in (-0.24, 0.04):
            box(x, y, 0.16, 0.04, 0.04, 0.32, M("#5a2c10", 0.4), 0.008, True)
    lathe(0.32, -0.1, 0.36, [(0, 0), (0.03, 0), (0.04, 0.1), (0.036, 0.1), (0.028, 0.008), (0, 0.008)], M("#e8f4ff", 0.03, trans=0.92), 20, True)
    lathe(0.32, -0.1, 0.368, [(0, 0), (0.027, 0), (0.035, 0.072), (0, 0.072)], M("#b86a24", 0.1, coat=0.5), 20, True)
    lathe(0.6, -0.1, 0.36, [(0, 0.004), (0.09, 0.006), (0.11, 0.018)], steel(), 28, True)
    for k, (dx, dy) in enumerate(((-0.03, 0), (0.04, 0.02), (0.0, -0.03))):
        lathe(0.6 + dx, -0.1 + dy, 0.372 + k * 0.008, [(0, 0), (0.036, 0), (0.034, 0.012), (0, 0.014)], M("#d89438", 0.7, noise=0.3, scale=60, bump=0.5), 16, True)


# ---------------------------------------------------------------- shared balcony
def balcony():
    world("#232860", 0.35)
    floor_tiles(-2.4, 2.4, -3.2, 1.1, 0.3, ["#8a8494", "#a29cac"], 0.12, 9)
    city(7.0, -5.0, 21, 9.0); sky_night(18, 220, (1.2, 4.3))
    charminar(-0.55, 5.4, 0.75, -1.3)
    # two flat fronts with doors
    for side, c in ((-1, "#c8603c"), (1, "#d89840")):
        x = side * 1.75
        wall(x - 0.65, x + 0.65, 0.85, 3.4, c, holes=[(x - side * 0.45 - 0.36, x - side * 0.45 + 0.36, 0.0, 2.05)])
        dx = x - side * 0.45
        box(dx, 1.5, 1.0, 0.9, 0.04, 2.1, M("#ffb860" if side < 0 else "#30284a", 0.8, emit=0.9 if side < 0 else 0.0), 0)
        frame = M("#4a2008", 0.3, noise=0.3, scale=20, coat=0.3)
        for fx in (dx - 0.39, dx + 0.39):
            box(fx, 0.83, 1.03, 0.07, 0.16, 2.06, frame, 0.012)
        box(dx, 0.83, 2.1, 0.86, 0.16, 0.08, frame, 0.012)
        box(x, 0.8, 2.5, 1.4, 0.2, 0.1, M("#f0dcb0", 0.5, noise=0.1), 0.016)
        box(x, 0.84, 0.06, 1.3, 0.04, 0.12, M("#6a3828", 0.4), 0.006)
        toranam(dx - 0.36, dx + 0.36, 0.76, 2.07)
    cloth(0.98, 1.24, 0.0, 2.05, 1.02, M("#8a4a9a", 0.75, noise=0.2, scale=40), 3, 0.03)
    # railing: steel posts, rail, glass
    chrome = M("#e0e6ee", 0.12, 1.0)
    box(0, 1.1, 0.05, 2.25, 0.12, 0.1, M("#b8a898", 0.4, noise=0.3, scale=50), 0.012)
    for i in range(6):
        x = -1.05 + i * 0.42
        tube([(x, 1.1, 0.08), (x, 1.1, 0.98)], 0.018, chrome, smooth_pts=False)
        ball(x, 1.1, 0.5, 0.026, chrome, seg=12)
    tube([(-1.12, 1.1, 0.99), (1.12, 1.1, 0.99)], 0.032, chrome, smooth_pts=False)
    for i in range(5):
        box(-0.84 + i * 0.42, 1.1, 0.54, 0.37, 0.008, 0.78, M("#c8e8ff", 0.02, trans=0.95, alpha=0.35), 0.002)
    # divider planter with gap on the camera side
    box(0.04, 0.66, 0.2, 0.22, 0.62, 0.4, M("#b8552c", 0.6, noise=0.3, scale=18, bump=0.3), 0.02)
    for k in range(3):
        for j in range(2):
            box(0.04 - 0.05 + j * 0.1, 0.34, 0.09 + k * 0.11, 0.092, 0.014, 0.095, M("#c8663a", 0.65, noise=0.35, scale=30), 0.008)
    g = random.Random(14)
    greens = [M(c, 0.5, noise=0.2, scale=30) for c in ("#2f7a28", "#48962e", "#256a30")]
    for i in range(90):
        o = ball(0.04 + g.uniform(-0.12, 0.12), 0.66 + g.uniform(-0.3, 0.3), 0.42 + g.uniform(0, 0.17), 0.055, g.choice(greens), 0.033, 0.012, seg=12)
        o.rotation_euler = (g.uniform(-0.8, 0.8), g.uniform(-0.8, 0.8), g.uniform(0, 3.1))
    for i in range(14):
        ball(0.04 + g.uniform(-0.12, 0.12), 0.66 + g.uniform(-0.32, 0.2), 0.52 + g.uniform(0, 0.1), 0.02, M("#fffaf0", 0.5, emit=0.4), seg=10)
    # tulasi kota with lamp
    tx, ty = 0.82, 0.55
    box(tx, ty, 0.05, 0.4, 0.4, 0.1, M("#d89a38", 0.5, noise=0.2), 0.012)
    box(tx, ty, 0.3, 0.28, 0.28, 0.42, M("#d84a24", 0.45, noise=0.2, scale=20), 0.016)
    box(tx, ty, 0.54, 0.36, 0.36, 0.07, M("#f0b030", 0.45), 0.012)
    ball(tx, ty - 0.145, 0.3, 0.05, M("#fff0b0", 0.5), 0.006, 0.07)
    ball(tx, ty - 0.153, 0.3, 0.018, M("#c01020", 0.4), 0.004)
    for i in range(110):
        o = ball(tx + g.gauss(0, 0.07), ty + g.gauss(0, 0.06), 0.66 + abs(g.gauss(0, 0.09)), 0.028, g.choice(greens), 0.019, 0.008, seg=10)
        o.rotation_euler = (g.uniform(-0.8, 0.8), g.uniform(-0.8, 0.8), g.uniform(0, 3.1))
    lathe(tx - 0.28, ty - 0.18, 0.0, [(0, 0), (0.045, 0), (0.07, 0.03), (0.062, 0.035), (0, 0.025)], M("#a04820", 0.6), 24)
    ball(tx - 0.28, ty - 0.18, 0.062, 0.015, M("#ffb020", 0.5, emit=18), 0.015, 0.03, seg=12)
    point(tx - 0.28, ty - 0.18, 0.11, 3.5, "#ffa030", 0.02)
    plant(-0.82, 0.8, 0.0, 1.15, True, 4); plant(-1.05, 0.35, 0.0, 0.8, True, 5)
    # cane chair
    cane = M("#c89048", 0.5, noise=0.35, scale=60, bump=0.5)
    cx, cy = -0.55, 0.78
    tube([(cx - 0.17, cy + 0.15, 0.0), (cx - 0.18, cy + 0.18, 0.5), (cx - 0.12, cy + 0.2, 0.82), (cx, cy + 0.21, 0.88), (cx + 0.12, cy + 0.2, 0.82), (cx + 0.18, cy + 0.18, 0.5), (cx + 0.17, cy + 0.15, 0.0)], 0.018, cane)
    lathe(cx, cy, 0.4, [(0, 0.02), (0.2, 0.02), (0.2, -0.02), (0, -0.02)], cane, 28)
    for dx in (-0.15, 0.15):
        tube([(cx + dx, cy - 0.12, 0.0), (cx + dx, cy - 0.12, 0.4)], 0.016, cane, smooth_pts=False)
    for i in range(-3, 4):
        tube([(cx + i * 0.04, cy + 0.17, 0.42), (cx + i * 0.036, cy + 0.2, 0.82)], 0.006, cane, smooth_pts=False)
    # towel on a line, chappals, CCTV
    tube([(-1.15, 0.7, 1.72), (-0.78, 0.72, 1.66), (-0.45, 0.7, 1.72)], 0.004, M("#d8d8e8", 0.4))
    cloth(-0.98, -0.66, 1.22, 1.69, 0.71, M("#2aa890", 0.9, noise=0.2, scale=50, bump=0.5), 2, 0.018)
    box(-0.82, 0.69, 1.3, 0.32, 0.004, 0.035, M("#f4eccc", 0.9), 0)
    for dx in (-0.07, 0.07):
        box(0.5 + dx, 0.15, 0.016, 0.09, 0.2, 0.026, M("#2a68c0", 0.5), 0.012, rz=dx)
        tube([(0.5 + dx - 0.035, 0.13, 0.03), (0.5 + dx, 0.19, 0.055), (0.5 + dx + 0.035, 0.13, 0.03)], 0.006, M("#f0e4c4", 0.5))
    box(1.12, 0.78, 2.28, 0.07, 0.14, 0.07, M("#c8d0d8", 0.25, 0.6), 0.01)
    box(1.04, 0.66, 2.24, 0.17, 0.22, 0.12, M("#f4f6fa", 0.2, 0.2, coat=0.5), 0.04, rz=-0.45)
    ball(0.99, 0.545, 2.24, 0.045, M("#0a0c14", 0.05, 0.6))
    ball(0.99, 0.51, 2.24, 0.018, M("#2a4a8a", 0.05, 0.5), seg=12)
    ball(1.1, 0.55, 2.29, 0.011, M("#ff1818", 0.4, emit=30), seg=8)
    point(1.08, 0.5, 2.3, 0.6, "#ff2020", 0.02)
    # lights
    area(1.5, 2.8, 3.6, 70, "#8aa8ff", 1.0, (0, 0.2, 0))
    area(-1.9, -1.8, 2.6, 26, "#7a80e0", 1.6, (0, 0.5, 0.7))
    area(-1.3, 0.45, 1.5, 12, "#ffb060", 0.6, (0.0, -0.1, 0.4))
    area(1.4, -1.5, 1.4, 9, "#ffc898", 0.8, (0, 0.4, 0.9))


# ---------------------------------------------------------------- neighbours' bedroom
def nbed():
    world("#4a4a90", 0.1)
    floor_tiles(-2.4, 2.4, -3.6, BW, 0.4, ["#b88a8c", "#a8787e"], 0.15, 13)
    wall(-2.4, 2.4, BW, 4.2, "#8a6aa8", holes=[(0.5, 1.34, 0.0, 2.15)])
    skirting(-2.4, 0.5, BW, "#3a2040")
    box(0, BW - 0.008, 2.55, 4.8, 0.016, 0.08, M("#e0b860", 0.5), 0.004)
    city(7.0, -4.2, 61, 6.0); sky_night(18, 90, (2.0, 4.6))
    frame = M("#4a2008", 0.3, noise=0.3, scale=20, coat=0.3)
    for x in (0.47, 1.37):
        box(x, BW - 0.01, 1.09, 0.08, 0.17, 2.18, frame, 0.012)
    box(0.92, BW - 0.01, 2.2, 0.98, 0.17, 0.1, frame, 0.012)
    chrome = M("#e0e6ee", 0.12, 1.0)
    tube([(0.45, BW + 0.45, 0.95), (1.4, BW + 0.45, 0.95)], 0.024, chrome, smooth_pts=False)
    for i in range(6):
        tube([(0.52 + i * 0.16, BW + 0.45, 0.0), (0.52 + i * 0.16, BW + 0.45, 0.95)], 0.012, chrome, smooth_pts=False)
    box(0.92, BW + 0.3, -0.02, 1.0, 0.6, 0.04, M("#8a8494", 0.2), 0)
    tube([(0.32, BW - 0.12, 2.34), (1.52, BW - 0.12, 2.34)], 0.014, brass(), smooth_pts=False)
    cur = M("#e8a428", 0.75, noise=0.2, scale=40, bump=0.3)
    cloth(0.3, 0.62, 0.04, 2.32, BW - 0.12, cur, 3, 0.04, sway=-0.2)
    cloth(1.26, 1.52, 0.04, 2.32, BW - 0.12, cur, 3, 0.04, sway=-0.08)
    frame_pic(-0.32, BW, 1.82, 0.44, 0.5, "family")
    clock(0.14, BW, 2.2, 0.13, 1, 5)
    box(-1.4, BW - 0.26, 0.95, 0.55, 0.48, 1.9, M("#7a4420", 0.28, noise=0.35, scale=18, coat=0.4), 0.02)
    box(-1.4, BW - 0.51, 1.1, 0.34, 0.012, 1.1, M("#c8e4f0", 0.02, 1.0), 0.006)
    # double cot seen from the foot side-on, blanket in the front pass
    wood = M("#5a2a0c", 0.28, noise=0.4, scale=16, coat=0.4)
    box(-1.02, 0.55, 0.52, 0.09, 1.0, 1.04, wood, 0.03)
    box(0.42, 0.55, 0.3, 0.08, 1.0, 0.6, wood, 0.03)
    box(-0.3, 0.55, 0.27, 1.4, 0.96, 0.12, wood, 0.02)
    box(-0.3, 0.55, 0.4, 1.38, 0.94, 0.15, M("#f2e8d4", 0.9, bump=0.4, scale=60), 0.06)
    for y in (0.35, 0.85):
        ball(-0.76, y + 0.06, 0.52, 0.19, M("#fbf4ff", 0.85, bump=0.3, scale=50), 0.2, 0.08)
    blanket = M("#2a7a6a", 0.9, noise=0.2, scale=60, bump=0.6)
    box(-0.12, 0.2, 0.55, 0.98, 0.44, 0.24, blanket, 0.11, True)
    for i in range(7):
        box(-0.52 + i * 0.13, 0.2, 0.673, 0.035, 0.44, 0.008, M("#f0c860", 0.9), 0.003, True)
    # stool with water jug, table fan
    lathe(0.62, -0.05, 0.0, [(0, 0), (0.13, 0), (0.11, 0.06), (0.11, 0.38), (0.16, 0.42), (0.16, 0.45), (0, 0.45)], wood, 24)
    brass_pot(0.62, -0.05, 0.45, 0.65)
    table_fan(0.95, 0.4)
    box(-0.1, -0.45, 0.006, 1.3, 0.6, 0.01, M("#7a2a48", 0.95, noise=0.2, scale=60, bump=0.8), 0.004)
    area(1.0, BW + 0.9, 2.2, 55, "#86a8ff", 0.7, (-0.2, -0.2, 0.2))
    area(-2.2, -1.4, 2.4, 18, "#6a78d8", 1.4, (0, 0.5, 0.6))
    area(1.8, -1.8, 1.6, 9, "#ffc090", 0.8, (-0.2, 0.3, 0.7))
    point(-1.1, 1.15, 1.35, 5, "#ffa84c", 0.06)


def table_fan(x, y):
    blue = M("#2a80c8", 0.2, 0.5, coat=0.5)
    lathe(x, y, 0.0, [(0, 0), (0.17, 0), (0.15, 0.05), (0.04, 0.07), (0, 0.07)], blue, 28)
    tube([(x, y, 0.06), (x, y, 0.62)], 0.022, steel(), smooth_pts=False)
    z = 0.72; yy = y - 0.08
    for r in (0.2, 0.14, 0.08):
        tube([(x + r * math.cos(a), yy, z + r * math.sin(a)) for a in [i * math.pi / 20 for i in range(41)]], 0.005, steel(), smooth_pts=False)
    for k in range(14):
        a = k * math.pi / 7
        tube([(x, yy, z), (x + 0.2 * math.cos(a), yy, z + 0.2 * math.sin(a))], 0.0035, steel(), smooth_pts=False)
    for k in range(3):
        a = k * 2.094 + 0.4
        o = ball(x + 0.08 * math.cos(a), yy + 0.03, z + 0.08 * math.sin(a), 0.085, M("#6ab8f0", 0.1, trans=0.6), 0.01, 0.05, seg=20); o.rotation_euler.y = -a
    ball(x, yy - 0.01, z, 0.04, blue); ball(x, y + 0.02, z, 0.08, blue)


# ---------------------------------------------------------------- office (day)
def office():
    world("#dceaff", 0.55)
    floor_tiles(-2.4, 2.4, -3.6, BW, 0.4, ["#8a94ac", "#9aa4ba"], 0.16, 17)
    wall(-2.4, 2.4, BW, 4.2, "#c4dcec", holes=[(-1.5, 1.5, 1.0, 2.55)])
    skirting(-2.4, 2.4, BW, "#3a4a60")
    city(7.0, -4.2, 71, 7.0, night=False)
    frame = M("#4a5a74", 0.25, 0.7)
    for x in (-1.5, -0.75, 0.0, 0.75, 1.5):
        box(x, BW, 1.775, 0.04, 0.1, 1.55, frame, 0.006)
    for z in (1.0, 2.55):
        box(0, BW, z, 3.04, 0.1, 0.045, frame, 0.006)
    desk = M("#b8844c", 0.2, noise=0.3, scale=14, coat=0.4)
    box(0, 0.05, 0.72, 1.7, 0.7, 0.05, desk, 0.016, True)
    box(0, 0.36, 0.4, 1.6, 0.03, 0.58, M("#6a7488", 0.4, 0.5), 0.008, True)
    for x in (-0.8, 0.8):
        box(x, 0.05, 0.36, 0.06, 0.6, 0.7, M("#4a5060", 0.3, 0.7), 0.012, True)
    cols = ("#e8d490", "#d8443c", "#2a84c8", "#42a060", "#f4e8c4", "#e89c34")
    g = random.Random(23)
    for px, n in ((-0.62, 16), (0.56, 21), (-0.4, 7)):
        for k in range(n):
            box(px + g.uniform(-0.02, 0.02), 0.05 + g.uniform(-0.02, 0.02), 0.762 + k * 0.034, 0.25, 0.32, 0.03, M(g.choice(cols), 0.7), 0.004, True, rz=g.uniform(-0.12, 0.12))
    box(0.2, 0.2, 0.755, 0.34, 0.02, 0.016, M("#22242c", 0.3, 0.6), 0.004, True)
    box(0.2, 0.22, 0.87, 0.34, 0.016, 0.22, M("#1c1e28", 0.3, 0.5), 0.006, True)
    lathe(-0.17, -0.18, 0.745, [(0, 0), (0.04, 0), (0.045, 0.09), (0.04, 0.09), (0.032, 0.01), (0, 0.01)], M("#e84a30", 0.2, coat=0.6), 24, True)
    box(0.27, -0.17, 0.762, 0.13, 0.17, 0.035, M("#20222a", 0.25), 0.012, True)
    tube([(0.22, -0.17, 0.8), (0.27, -0.2, 0.83), (0.32, -0.17, 0.8)], 0.016, M("#c82c20", 0.2), True)
    for x in (-1.3, 1.3):
        box(x, 0.9, 0.55, 0.55, 0.45, 0.04, desk, 0.01)
        box(x, 0.9, 0.74, 0.3, 0.025, 0.2, M("#1c1e28", 0.3, 0.5), 0.008)
        box(x, 0.885, 0.74, 0.27, 0.005, 0.17, M("#5aa0e8", 0.4, emit=0.8), 0)
        box(x, 0.9, 0.27, 0.05, 0.4, 0.54, M("#4a5060", 0.3, 0.7), 0.01)
    plant(1.12, 1.25, 0.0, 1.4, False, 12)
    clock(0.0, BW - 0.06, 2.75, 0.17, 7, 45)
    sun(math.radians(48), 0, math.radians(-32), 2.0, "#fff2dc", 0.05)
    area(-1.8, -1.8, 2.6, 24, "#dceaff", 1.5, (0, 0.4, 0.7))


# ---------------------------------------------------------------- wash basin corner
def sink():
    world("#fff0d8", 0.25)
    floor_tiles(-1.6, 1.6, -3.0, BW, 0.4, ["#d9b48a", "#b97a52"], 0.14, 3)
    wall(-2.4, 2.4, BW, 4.2, "#e8a850")
    g = random.Random(31)
    for i in range(22):
        for j in range(13):
            c = g.choice(["#58b0a4", "#62bcb0", "#4ea49c", "#6cc0b2"])
            box(-1.4 + i * 0.13, BW - 0.006, 0.6 + j * 0.115, 0.126, 0.014, 0.111, M(c, 0.08, coat=0.8, noise=0.1, scale=30), 0.005)
    cer = M("#f8fbff", 0.08, coat=0.9)
    lathe(0.25, BW - 0.3, 0.72, [(0, 0), (0.1, 0), (0.26, 0.12), (0.29, 0.16), (0.27, 0.17), (0.22, 0.14), (0.05, 0.06), (0, 0.06)], cer, 48, True)
    lathe(0.25, BW - 0.28, 0.0, [(0.12, 0), (0.07, 0.1), (0.06, 0.65), (0.09, 0.74)], cer, 32, True)
    chrome = M("#e8eef2", 0.1, 1.0)
    tube([(0.25, BW, 1.12), (0.25, BW - 0.2, 1.14), (0.25, BW - 0.26, 1.06)], 0.022, chrome)
    ball(0.25, BW - 0.04, 1.19, 0.03, chrome)
    tube([(0.25, BW - 0.26, 1.045), (0.25, BW - 0.265, 0.9), (0.25, BW - 0.27, 0.8)], 0.012, M("#d8f0ff", 0.02, trans=0.9, emit=0.15), True)
    box(0.25, BW - 0.04, 1.72, 0.5, 0.03, 0.62, M("#7a3c16", 0.3, noise=0.3, scale=20), 0.012)
    box(0.25, BW - 0.06, 1.72, 0.42, 0.008, 0.54, M("#a8d4e8", 0.05, 0.6, emit=0.25, noise=0.2, scale=3), 0)
    tube([(0.72, BW - 0.05, 1.3), (1.0, BW - 0.05, 1.3)], 0.012, chrome, smooth_pts=False)
    cloth(0.74, 0.98, 0.82, 1.3, BW - 0.07, M("#e05a3a", 0.9, noise=0.2, scale=50, bump=0.5), 2, 0.02)
    box(-0.3, BW - 0.12, 1.15, 0.4, 0.2, 0.025, M("#a45e28", 0.3, noise=0.3, scale=20), 0.006)
    box(-0.4, BW - 0.12, 1.2, 0.1, 0.07, 0.05, M("#e85a9a", 0.25, coat=0.6), 0.02)
    lathe(-0.22, BW - 0.12, 1.165, [(0, 0), (0.04, 0), (0.042, 0.13), (0.015, 0.16), (0.015, 0.19), (0, 0.19)], M("#2a80c0", 0.1, trans=0.4), 20)
    plant(-0.55, BW - 0.35, 0.0, 1.1, False, 15)
    area(0.0, 0.2, 2.6, 30, "#fff4e0", 0.9, (0.1, BW, 0.8))
    area(-1.7, -1.6, 2.0, 18, "#ffe6c0", 1.2, (0, 0.8, 0.8))
