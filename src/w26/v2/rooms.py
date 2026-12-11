"""Bright, full rooms for w26 v2. python3 rooms.py outdir [--preview] [--only a,b] [--part i n]
Level camera at (0,0,1.5) looking +y: depth = y. Every room has floor, back wall, side walls and ceiling.
Each plate: <id>.png, optional <id>_front.png (things that cover legs), <id>.json for the 2D side."""
import bpy, math, random, sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../blender')); sys.path.insert(0, HERE)
import kit, sets, street
from kit import M, box, ball, lathe, tube, poly, cloth, point, area, sun, world, link
from sets import steel, brass

F, HZ, H, CZ = 2400.0, 700, 1920, 1.5

def shell(hw, back, wall_c, side_c, floor_cols, tile=0.45, ceil_c='#e8e0f0', top=3.2, holes=(), trim='#f4e6c4'):
    sets.floor_tiles(-hw, hw, 2.2, back, tile, floor_cols, 0.75, 3)
    sets.wall(-hw, hw, back, top, wall_c, holes=list(holes))
    for s in (-1, 1):
        box(s*(hw + 0.06), (2.2 + back)/2, top/2, 0.12, back - 2.2, top, M(side_c, 0.85, noise=0.06, scale=5), 0)
        box(s*(hw - 0.015), (2.2 + back)/2, 0.06, 0.03, back - 2.2, 0.12, M(trim, 0.6), 0.006)
        box(s*(hw - 0.015), (2.2 + back)/2, top - 0.2, 0.03, back - 2.2, 0.06, M(trim, 0.6), 0.006)
    box(0, (2.2 + back)/2 + 0.2, top + 0.05, 2*hw + 0.2, back - 2.2, 0.1, M(ceil_c, 0.9), 0)
    box(0, back - 0.02, top - 0.2, 2*hw, 0.04, 0.06, M(trim, 0.6), 0.006)
    for a, b in zip([-hw] + [v for h in sorted(holes) if h[2] < 0.05 for v in (h[0], h[1])], [v for h in sorted(holes) if h[2] < 0.05 for v in (h[0], h[1])] + [hw]):
        pass
    xs = [-hw] + [v for h in sorted(holes) if h[2] < 0.05 for v in (h[0], h[1])] + [hw]
    for a, b in zip(xs[::2], xs[1::2]):
        if b - a > 0.02:
            box((a + b)/2, back - 0.02, 0.06, b - a, 0.04, 0.12, M(trim, 0.6), 0.006)

def door_frame(x0, x1, y, h=2.05, c='#7a3a14'):
    m = M(c, 0.4, noise=0.25, scale=22)
    for x in (x0 - 0.045, x1 + 0.045):
        box(x, y - 0.01, h/2, 0.09, 0.18, h, m, 0.015)
    box((x0 + x1)/2, y - 0.01, h + 0.05, x1 - x0 + 0.2, 0.18, 0.1, m, 0.015)

def window(x0, x1, z0, z1, y, night=True, curtain=None, moon=True):
    sets.window_frame(x0, x1, z0, z1, y, '#f4e6c4', 3, True)
    box((x0 + x1)/2, y + 0.4, (z0 + z1)/2, x1 - x0 + 0.5, 0.03, z1 - z0 + 0.5, M('#2c3c8c' if night else '#a8d8f8', 0.9, emit=0.7 if night else 1.1), 0)
    g = random.Random(5)
    for i in range(6):
        bx = x0 + (i + 0.5)*(x1 - x0)/6; bh = g.uniform(0.15, 0.6)*(z1 - z0)
        box(bx, y + 0.34, z0 + bh/2 - 0.1, (x1 - x0)/7, 0.02, bh, M('#1c2460' if night else '#c8b8d0', 0.9), 0)
        for k in range(3):
            if g.random() < 0.55:
                box(bx, y + 0.32, z0 + bh*k/3, 0.05, 0.01, 0.06, M('#ffd870' if night else '#6890b0', 0.8, emit=2.0 if night else 0.0), 0)
    if night and moon:
        ball(x1 - 0.16, y + 0.33, z1 - 0.18, 0.09, M('#fff4c0', 0.9, emit=2.2))
    if curtain:
        tube([(x0 - 0.3, y - 0.14, z1 + 0.14), (x1 + 0.3, y - 0.14, z1 + 0.14)], 0.016, brass(), smooth_pts=False)
        c = M(curtain, 0.8, noise=0.12, scale=40)
        cloth(x0 - 0.28, x0 + 0.02, z0 - 0.4, z1 + 0.13, y - 0.14, c, 3, 0.035)
        cloth(x1 - 0.02, x1 + 0.28, z0 - 0.4, z1 + 0.13, y - 0.14, c, 3, 0.035)

def chair(x, y, seat=0.27, front=False, c='#a8602c'):
    m = M(c, 0.35, noise=0.25, scale=22)
    for dx in (-0.19, 0.19):
        box(x + dx, y + 0.14, 0.42, 0.045, 0.045, 0.84, m, 0.012, front)
        box(x + dx, y - 0.14, seat/2, 0.045, 0.045, seat, m, 0.012, front)
    box(x, y, seat, 0.46, 0.36, 0.045, m, 0.014, front)
    for z, h in ((0.8, 0.09), (0.62, 0.05)):
        box(x, y + 0.14, z, 0.42, 0.03, h, m, 0.01, front)

def ceiling_lamp(x, y, z, on=True, e=60, c='#fff0d0'):
    box(x, y, z - 0.03, 0.5, 0.5, 0.05, M('#f4f4f8', 0.4), 0.02)
    box(x, y, z - 0.06, 0.4, 0.4, 0.02, M(c, 0.4, emit=3.0 if on else 0.0), 0.008)
    if on:
        area(x, y, z - 0.1, e, c, 0.7, (x, y, 0))

def fill(night):
    area(0.0, 1.6, 2.8, 55 if night else 70, '#b8c4ff' if night else '#fff4e4', 3.0, (0, 5.6, 0.7))
    sun(math.radians(55), 0, math.radians(-30), 0.9 if night else 1.1, '#b0c0ff' if night else '#fff0d8', 0.3)

# ------------------------------------------------------------ his bedroom
def room_bed():
    world('#7080c8', 0.55)
    shell(1.9, 6.4, '#4f86c4', '#4274b0', ['#d8a878', '#cc9a6c'], holes=[(-0.55, 0.45, 1.05, 2.15), (0.85, 1.65, 0.0, 2.05)])
    window(-0.55, 0.45, 1.05, 2.15, 6.4, True, '#e8782c')
    door_frame(0.85, 1.65, 6.4)
    sets.frame_pic(-1.15, 6.4, 1.75, 0.44, 0.52, 'family')
    sets.clock(1.25, 6.4, 2.45, 0.2, 1, 0)
    sets.ceiling_fan(0.0, 5.0, 2.75, 0.5)
    # cot along the left, head at the left wall
    wood = M('#8a4a1c', 0.35, noise=0.3, scale=16)
    box(-1.72, 5.35, 0.42, 0.1, 0.9, 0.84, wood, 0.03); box(0.12, 5.35, 0.28, 0.09, 0.9, 0.56, wood, 0.03)
    box(-0.8, 5.35, 0.22, 1.82, 0.86, 0.12, wood, 0.02)
    for x in (-1.68, 0.08):
        for y in (4.98, 5.72):
            box(x, y, 0.09, 0.09, 0.09, 0.18, wood, 0.012)
    box(-0.8, 5.35, 0.34, 1.76, 0.82, 0.14, M('#f8f0dc', 0.9), 0.06)
    ball(-1.45, 5.4, 0.47, 0.22, M('#ffffff', 0.85), 0.3, 0.09)
    bl = M('#e0508c', 0.9, noise=0.12, scale=60, bump=0.4)
    box(-0.55, 4.97, 0.47, 1.22, 0.2, 0.22, bl, 0.09, True)
    box(-1.1, 4.95, 0.56, 0.1, 0.22, 0.07, M('#fff0d0', 0.9), 0.03, True)
    for i in range(7):
        box(-0.92 + i*0.15, 4.86, 0.47, 0.04, 0.01, 0.14, M('#ffd860', 0.9), 0.003, True)
    # desk, laptop, files
    box(1.5, 4.9, 0.6, 0.6, 0.75, 0.05, M('#b86c30', 0.3, noise=0.3, scale=18), 0.012)
    for x in (1.26, 1.76):
        for y in (4.58, 5.22):
            box(x, y, 0.29, 0.05, 0.05, 0.58, wood, 0.01)
    for k, c in enumerate(('#e8d8a8', '#d8442c', '#2a80c0', '#4aa860', '#e89830')):
        box(1.55, 5.05, 0.645 + k*0.036, 0.26, 0.3, 0.032, M(c, 0.7), 0.004, rz=(k % 3 - 1)*0.08)
    box(1.42, 4.72, 0.635, 0.3, 0.2, 0.018, M('#b8bcc8', 0.3, 0.8), 0.006)
    sets.plant(-1.68, 4.5, 0.0, 0.9, False, 4)
    box(0.35, 4.4, 0.006, 1.2, 0.7, 0.01, M('#2c9a8a', 0.95, noise=0.15, scale=60), 0.004)
    # bedside lamp on a stool
    box(0.42, 5.7, 0.22, 0.26, 0.26, 0.44, M('#8a4a1c', 0.4), 0.02)
    lathe(0.42, 5.7, 0.58, [(0.13, 0), (0.08, 0.15)], M('#ffc868', 0.9, emit=2.2), 28)
    tube([(0.42, 5.7, 0.44), (0.42, 5.7, 0.6)], 0.012, brass(), smooth_pts=False)
    point(0.42, 5.55, 0.75, 14, '#ffb060', 0.08)
    fill(True)

# ------------------------------------------------------------ neighbour's kitchen and dining
def kitchen(lit, fridge_open, jar):
    world('#fff0e0' if lit else '#6878c0', 0.55 if lit else 0.5)
    shell(1.9, 6.6, '#f0a848', '#d8883c', ['#e8c498', '#c8865c'], holes=[(-1.72, -0.98, 0.0, 2.05)], ceil_c='#fff0d8')
    box(-1.35, 7.4, 1.1, 1.3, 0.05, 2.4, M('#4a3a70', 0.9, emit=0.15), 0)
    door_frame(-1.72, -0.98, 6.6)
    sets.toranam(-1.68, -1.02, 6.5, 2.05)
    sets.switchboard(-0.8, 6.6, 0.7, lit)
    g = random.Random(12)
    for i in range(12):                                  # painted tiles behind the counter
        for j in range(4):
            x = -0.55 + i*0.13; z = 0.93 + j*0.115
            box(x, 6.592, z, 0.126, 0.014, 0.111, M(g.choice(['#38b8a8', '#48c4b4', '#2cac9c']), 0.2, noise=0.08, scale=30), 0.005)
            if (i + j) % 3 == 0:
                for k in range(4):
                    ball(x + math.cos(k*1.571)*0.024, 6.58, z + math.sin(k*1.571)*0.024, 0.017, M('#fff8e0', 0.3), 0.003, 0.017, seg=10)
                ball(x, 6.576, z, 0.011, M('#ffb820', 0.3), 0.004, seg=10)
    wood = M('#a85a24', 0.4, noise=0.3, scale=14); wood2 = M('#c0702c', 0.4, noise=0.3, scale=18)
    box(0.16, 6.3, 0.4, 1.46, 0.56, 0.8, wood, 0.02)
    for i in range(3):
        x = -0.32 + i*0.48
        box(x, 6.01, 0.41, 0.42, 0.025, 0.62, wood2, 0.016)
        ball(x + 0.14, 5.98, 0.52, 0.025, brass(), seg=12)
    box(0.16, 6.29, 0.825, 1.54, 0.64, 0.05, M('#54485c', 0.15, noise=0.6, scale=75), 0.014)
    box(0.2, 6.43, 1.95, 1.3, 0.33, 0.6, wood, 0.02)
    for x in (-0.22, 0.2, 0.62):
        box(x, 6.255, 1.95, 0.37, 0.025, 0.52, wood2, 0.016)
        ball(x + 0.13, 6.23, 1.8, 0.022, brass(), seg=12)
    box(-0.08, 6.5, 1.46, 0.9, 0.2, 0.03, wood2, 0.008)
    for k in range(6):
        sets.dabba(-0.44 + k*0.145, 6.5, 1.475, 0.1 + 0.035*(k % 3), 0.055, ('#c8ccd4', '#ffa830', '#e83828')[k % 3])
    box(-0.3, 6.27, 0.885, 0.42, 0.32, 0.06, M('#24242c', 0.2, 0.4), 0.02)
    lathe(-0.4, 6.27, 0.93, [(0, 0), (0.08, 0), (0.095, 0.05), (0.08, 0.12), (0.03, 0.135), (0, 0.14)], steel(), 32)
    sets.brass_pot(0.18, 6.32, 0.85, 1.1); sets.brass_pot(0.43, 6.38, 0.85, 0.75); sets.bananas(0.7, 6.25, 0.85)
    sets.clock(0.1, 6.6, 2.55, 0.18, 1, 0)
    if lit:
        box(1.2, 6.56, 2.55, 0.9, 0.07, 0.08, M('#ffffff', 0.3, emit=6.0), 0.01)
    else:
        box(1.2, 6.56, 2.55, 0.9, 0.07, 0.08, M('#c8c8d8', 0.3), 0.01)
    sets.FRIDGE = (1.34, 6.2)
    before = set(bpy.context.scene.collection.objects)
    sets.fridge(fridge_open, jar)
    k, pivot = 0.78, (1.34, 6.2, 0.0)
    for o in set(bpy.context.scene.collection.objects) - before:
        o.location = [pivot[n] + (o.location[n] - pivot[n])*k for n in range(3)]
        o.scale = [v*k for v in o.scale]
    # dining table in the middle, covering the legs of whoever sits behind it
    top = M('#b86c2c', 0.3, noise=0.3, scale=9)
    box(0.02, 4.95, 0.47, 1.12, 0.56, 0.055, top, 0.02, True)
    box(0.02, 4.95, 0.42, 1.0, 0.46, 0.06, M('#8a4a1c', 0.4), 0.01, True)
    for x in (-0.47, 0.51):
        for y in (4.74, 5.16):
            box(x, y, 0.21, 0.065, 0.065, 0.42, M('#7a3c14', 0.35), 0.016, True)
    chair(-0.08, 5.4)
    chair(-1.5, 4.7)
    # wash basin on the right wall
    box(1.74, 4.75, 0.55, 0.3, 0.46, 0.09, M('#f4f8fc', 0.15), 0.04)
    box(1.8, 4.75, 0.26, 0.14, 0.2, 0.52, M('#f4f8fc', 0.2), 0.04)
    tube([(1.88, 4.75, 0.7), (1.88, 4.75, 0.84), (1.72, 4.75, 0.84), (1.72, 4.75, 0.74)], 0.016, steel(), smooth_pts=False)
    box(1.89, 4.75, 1.25, 0.02, 0.4, 0.5, M('#c8e8ff', 0.05, 0.9), 0.006)
    sets.plant(-1.68, 5.6, 0.0, 0.95, False, 9)
    box(0.0, 4.9, 0.004, 1.9, 1.5, 0.008, M('#c03850', 0.95, noise=0.15, scale=60), 0.003)
    for x in (-0.88, -0.8, 0.8, 0.88):
        box(x, 4.9, 0.01, 0.035, 1.5, 0.006, M('#ffd060', 0.9), 0.002)
    if lit:
        area(0.0, 5.2, 3.0, 75, '#fff4dc', 1.4, (0, 5.4, 0))
        area(0.0, 1.8, 2.4, 40, '#ffe8c8', 2.5, (0, 5.5, 0.8))
    else:
        fill(True)
        area(1.4, 4.4, 2.6, 18, '#ffb878', 0.8, (0.8, 6.0, 0.8))

def room_k_night(): kitchen(False, False, True)
def room_k_open(): kitchen(False, True, True)
def room_k_lit(): kitchen(True, False, True)
def room_k_after(): kitchen(True, False, False)
def room_k_taken():
    keep = sets.curd_bowl, sets.rice_vessel
    sets.curd_bowl = sets.rice_vessel = lambda *a, **k: None
    kitchen(False, True, True)
    sets.curd_bowl, sets.rice_vessel = keep

# ------------------------------------------------------------ neighbours' bedroom
def room_nbed():
    world('#7078c0', 0.55)
    shell(1.9, 6.4, '#9a68b8', '#8454a4', ['#d0a070', '#c49264'], holes=[(-1.65, -0.8, 0.0, 2.1), (0.2, 1.0, 1.1, 2.05)])
    # balcony door left wide open: night sky, city and railing beyond
    box(-1.22, 7.3, 1.3, 1.9, 0.03, 2.8, M('#2c3c90', 0.9, emit=0.8), 0)
    g = random.Random(8)
    for i in range(6):
        x = -1.7 + i*0.2; h = g.uniform(0.5, 1.4)
        box(x, 7.24, h/2, 0.17, 0.02, h, M('#1c2460', 0.9), 0)
        for k in range(5):
            if g.random() < 0.45:
                box(x, 7.22, 0.2 + k*0.25, 0.05, 0.01, 0.07, M('#ffd870', 0.8, emit=2.0), 0)
    ball(-0.98, 7.2, 1.85, 0.1, M('#fff4c0', 0.9, emit=2.4))
    for i in range(6):
        box(-1.62 + i*0.16, 6.9, 0.42, 0.025, 0.025, 0.84, steel(), 0.004)
    box(-1.22, 6.9, 0.85, 0.95, 0.04, 0.04, steel(), 0.008)
    door_frame(-1.65, -0.8, 6.4, 2.1)
    cloth(-1.72, -1.42, 0.02, 2.15, 6.28, M('#40c0b0', 0.8, noise=0.1, scale=40), 3, 0.05)
    window(0.2, 1.0, 1.1, 2.05, 6.4, True, '#ffb030')
    sets.frame_pic(1.45, 6.4, 1.7, 0.36, 0.48, 'family')
    sets.ceiling_fan(0.2, 5.2, 2.75, 1.1)
    wood = M('#7a3c14', 0.35, noise=0.3, scale=16)
    box(1.82, 5.45, 0.45, 0.1, 1.2, 0.9, wood, 0.03); box(-0.12, 5.45, 0.25, 0.08, 1.2, 0.5, wood, 0.03)
    box(0.85, 5.45, 0.2, 1.9, 1.16, 0.12, wood, 0.02)
    box(0.85, 5.45, 0.32, 1.86, 1.12, 0.14, M('#f8f0dc', 0.9), 0.06)
    for y in (5.15, 5.75):
        ball(1.58, y, 0.44, 0.2, M('#ffffff', 0.85), 0.24, 0.08)
    bl = M('#e87830', 0.9, noise=0.12, scale=60, bump=0.4)
    box(0.55, 4.9, 0.46, 1.25, 0.2, 0.2, bl, 0.09, True)
    for i in range(8):
        box(0.05 + i*0.145, 4.795, 0.46, 0.04, 0.01, 0.14, M('#fff0c0', 0.9), 0.003, True)
    # standing fan
    tube([(-0.5, 6.0, 0.0), (-0.5, 6.0, 0.8)], 0.025, steel(), smooth_pts=False)
    lathe(-0.5, 6.0, 0.0, [(0, 0), (0.18, 0), (0.16, 0.04), (0, 0.05)], M('#2a80c0', 0.3), 28)
    for r in (0.06, 0.13, 0.2):
        tube([(-0.5 + r*math.cos(a/24*6.283), 5.94, 0.92 + r*math.sin(a/24*6.283)) for a in range(25)], 0.006, steel(), smooth_pts=False)
    for k in range(3):
        a = k*2.09 + 0.4
        ball(-0.5 + math.cos(a)*0.09, 5.97, 0.92 + math.sin(a)*0.09, 0.085, M('#2a98e0', 0.3), 0.012, 0.05)
    sets.plant(-1.7, 4.6, 0.0, 0.85, True, 6)
    fill(True)

# ------------------------------------------------------------ the office
def monitor(x, y, z, front=False, screen='#58a8ff'):
    box(x, y, z + 0.16, 0.34, 0.03, 0.22, M('#24262e', 0.3, 0.5), 0.008, front)
    box(x, y - 0.018, z + 0.16, 0.31, 0.006, 0.19, M(screen, 0.4, emit=0.9), 0, front)
    box(x, y, z + 0.03, 0.04, 0.03, 0.07, M('#24262e', 0.3, 0.5), 0.004, front)
    box(x, y, z + 0.005, 0.16, 0.11, 0.012, M('#24262e', 0.3, 0.5), 0.004, front)

def papers(x, y, z, n, seed, front=False):
    g = random.Random(seed)
    for k in range(n):
        box(x + g.uniform(-0.02, 0.02), y + g.uniform(-0.02, 0.02), z + 0.018 + k*0.034, 0.24, 0.3, 0.03, M(g.choice(['#ffe898', '#ff5848', '#38a0e8', '#58c070', '#fff8e0', '#ffa030']), 0.7), 0.004, front, rz=g.uniform(-0.12, 0.12))

def cubicle(x, y, seed, front=False):
    desk = M('#e8c088', 0.35, noise=0.2, scale=14); part = M('#4888b8', 0.9, noise=0.2, scale=60); alu = M('#d8dce8', 0.2, 0.9)
    box(x, y, 0.45, 1.1, 0.55, 0.045, desk, 0.012, front)
    box(x, y - 0.29, 0.28, 1.14, 0.035, 0.5, part, 0.008, front)
    box(x, y - 0.29, 0.54, 1.16, 0.05, 0.025, alu, 0.006, front)
    for s in (-1, 1):
        box(x + s*0.58, y - 0.02, 0.38, 0.035, 0.6, 0.72, part, 0.008, front)
        box(x + s*0.58, y - 0.02, 0.75, 0.045, 0.62, 0.025, alu, 0.006, front)
    monitor(x + 0.32, y + 0.12, 0.47, front)
    papers(x - 0.38, y + 0.05, 0.46, 2 + seed % 4, seed, front)
    lathe(x - 0.16, y - 0.1, 0.475, [(0, 0), (0.035, 0), (0.04, 0.08), (0.035, 0.08), (0.028, 0.01), (0, 0.01)], M(['#ff5030', '#30a0ff', '#ffc020'][seed % 3], 0.25), 20, front)

def room_office():
    world('#dce8ff', 0.75)
    shell(2.6, 8.6, '#d8e4f4', '#c4d4ec', ['#8894b4', '#98a4c4'], 0.5, '#f4f8ff', 3.2, holes=[(-2.25, 0.55, 1.05, 2.4)], trim='#5870a0')
    box(-0.85, 9.4, 1.7, 3.6, 0.03, 2.2, M('#a8d8ff', 0.9, emit=1.0), 0)
    g = random.Random(17)
    x = -2.4
    while x < 0.7:
        w = g.uniform(0.25, 0.5); h = g.uniform(0.6, 1.8)
        box(x + w/2, 9.3, 0.7 + h/2, w, 0.02, h, M(g.choice(['#b8a8d8', '#e8b8a8', '#98b8d8']), 0.9), 0)
        for r in range(int(h/0.16)):
            for c in range(int(w/0.1)):
                box(x + 0.07 + c*0.1, 9.27, 0.8 + r*0.16, 0.05, 0.01, 0.08, M('#587898', 0.4), 0)
        x += w + 0.05
    alu = M('#7888a8', 0.3, 0.7)
    for xx in (-2.25, -1.55, -0.85, -0.15, 0.55):
        box(xx, 8.58, 1.72, 0.05, 0.1, 1.36, alu, 0.006)
    for zz in (1.05, 2.4):
        box(-0.85, 8.58, zz, 2.85, 0.1, 0.05, alu, 0.006)
    # boss's glass cabin at the back right
    for xx in (0.9, 1.65, 2.4):
        box(xx, 7.7, 1.2, 0.05, 0.05, 2.4, alu, 0.006)
    box(1.65, 7.7, 2.4, 1.55, 0.06, 0.07, alu, 0.006); box(1.65, 7.7, 0.3, 1.5, 0.03, 0.6, M('#c8d4e8', 0.5), 0.004)
    box(1.65, 7.7, 1.5, 1.5, 0.008, 1.75, M('#c8f0ff', 0.02, trans=0.96, alpha=0.18), 0.001)
    box(1.65, 7.64, 2.2, 0.6, 0.02, 0.18, M('#2c3c68', 0.4), 0.006)
    # whiteboard with a chart, clock, water cooler, plants
    box(1.7, 8.56, 1.65, 1.0, 0.03, 0.7, M('#ffffff', 0.3), 0.012)
    for i, h in enumerate((0.15, 0.28, 0.22, 0.4, 0.5)):
        box(1.35 + i*0.16, 8.53, 1.4 + h/2, 0.08, 0.01, h, M(['#38a0e8', '#ff5848', '#58c070'][i % 3], 0.5), 0.002)
    sets.clock(0.0, 8.55, 2.75, 0.2, 7, 45)
    box(-2.35, 6.6, 0.45, 0.3, 0.3, 0.9, M('#f4f8fc', 0.3), 0.03)
    lathe(-2.35, 6.6, 0.9, [(0, 0), (0.1, 0), (0.13, 0.06), (0.13, 0.34), (0.06, 0.4), (0, 0.4)], M('#70c8ff', 0.05, trans=0.8), 28)
    sets.plant(2.3, 6.2, 0.0, 1.5, False, 12); sets.plant(-2.35, 4.4, 0.0, 1.2, False, 21)
    # back row of desks (coworkers), and Mani's desk in front
    for i, x in enumerate((-1.55, 0.0)):
        cubicle(x, 6.75, i + 1)
    cubicle(-1.75, 5.0, 4, True); cubicle(1.75, 5.0, 5, True)
    cubicle(0.0, 4.95, 6, True)
    papers(-0.34, 4.9, 0.47 + 0.0, 9, 31, True)
    papers(0.44, 4.82, 0.47, 6, 33, True)
    chair(0.0, 5.45, c='#30384c'); chair(-1.55, 7.15, c='#30384c'); chair(0.0, 7.15, c='#30384c')
    for x in (-1.5, 0.3, 2.0):
        for y in (5.2, 7.4):
            ceiling_lamp(x, y, 3.18, True, 22, '#f4f8ff')
    area(0.0, 2.0, 2.6, 45, '#fff4e8', 3.0, (0, 6, 0.6))

# ------------------------------------------------------------ shared balcony, outdoors
def balcony():
    world('#6070c0', 0.6)
    sets.floor_tiles(-4.2, 4.2, 3.6, 6.2, 0.35, ['#b8a8c8', '#a898bc'], 0.7, 9)
    for x0, c, trim, dx, lit in ((-4.2, '#3f8fb0', '#f4e6c4', -1.6, True), (0.0, '#e0894a', '#7a2f1c', 1.6, False)):
        sets.wall(x0, x0 + 4.2, 6.2, 2.75, c, holes=[(dx - 0.46, dx + 0.46, 0.0, 2.05), (dx + (0.75 if dx < 0 else -1.55), dx + (1.55 if dx < 0 else -0.75), 0.95, 1.85)])
        box(dx, 6.35, 1.02, 0.92, 0.04, 2.04, M('#ffc868' if lit else '#483c78', 0.9, emit=0.9 if lit else 0.25), 0)
        door_frame(dx - 0.46, dx + 0.46, 6.2, 2.05, trim)
        wx = dx + (1.15 if dx < 0 else -1.15)
        window(wx - 0.4, wx + 0.4, 0.95, 1.85, 6.2, True, moon=False)
        box(x0 + 2.1, 6.15, 2.78, 4.22, 0.3, 0.12, M(trim, 0.6), 0.03)
        sets.toranam(dx - 0.44, dx + 0.44, 6.1, 2.03)
    # night skyline above the parapet
    g = random.Random(3)
    for i in range(26):
        x = -9 + i*0.72; h = g.uniform(1.5, 5.5)
        box(x, 18, 1.5 + h/2, 0.62, 0.3, h, M(g.choice(['#3b4a8c', '#4a579a', '#55508c']), 0.9), 0.02)
        for r in range(int(h/0.42)):
            for k in range(3):
                if g.random() < 0.3:
                    box(x - 0.18 + k*0.18, 17.8, 1.7 + r*0.42, 0.08, 0.01, 0.13, M('#ffd884', 0.8, emit=2.0), 0)
    for _ in range(220):
        ball(g.uniform(-10, 10), 24, g.uniform(3, 11), g.uniform(0.012, 0.03), M('#ffffff', 0.5, emit=6), seg=8)
    ball(1.1, 16, 5.2, 0.45, M('#fff0c0', 0.9, emit=2.2, noise=0.15, scale=4))
    # things along the wall
    sets.plant(-3.2, 5.85, 0.0, 1.2, True, 4); sets.plant(0.0, 5.9, 0.0, 1.3, True, 5); sets.plant(3.1, 5.85, 0.0, 1.2, True, 7)
    box(-0.55, 5.95, 0.22, 0.32, 0.32, 0.44, M('#e04a28', 0.5), 0.02); ball(-0.55, 5.8, 0.52, 0.03, M('#ffb020', 0.5, emit=16), 0.03, 0.05, seg=12)
    point(-0.55, 5.7, 0.62, 5, '#ffa030', 0.03)
    chair(0.62, 5.8, c='#d89c50')
    for dx in (-1.6, 1.6):
        point(dx + 0.75, 5.7, 2.2, 16, '#ffbc70', 0.1)
        ball(dx + 0.68, 6.08, 2.2, 0.07, M('#ffd878', 0.5, emit=2.0), seg=16)
    # low railing nearest the camera
    for i in range(43):
        box(-4.2 + i*0.2, 4.05, 0.17, 0.028, 0.028, 0.34, steel(), 0.004, True)
    box(0, 4.05, 0.36, 8.4, 0.07, 0.045, M('#8a4a1c', 0.35), 0.016, True)
    box(0, 4.05, 0.0, 8.4, 0.1, 0.07, M('#f4e6c4', 0.6), 0.01, True)
    fill(True)

# ------------------------------------------------------------ next morning, his hall
def room_morn():
    world('#ffe8c8', 0.7)
    shell(1.9, 6.4, '#ffd088', '#f0b870', ['#e8d0b0', '#c88860'], holes=[(-1.45, -0.25, 1.0, 2.15), (0.9, 1.7, 0.0, 2.05)])
    window(-1.45, -0.25, 1.0, 2.15, 6.4, False, '#30b0a0')
    door_frame(0.9, 1.7, 6.4)
    box(1.3, 6.46, 1.02, 0.82, 0.04, 2.04, M('#b05828', 0.4, noise=0.3, scale=12), 0.01)
    for z in (0.55, 1.5):
        box(1.3, 6.43, z, 0.56, 0.02, 0.75, M('#c06c34', 0.4), 0.02)
    ball(1.05, 6.4, 1.05, 0.035, brass())
    sets.frame_pic(0.35, 6.4, 1.8, 0.6, 0.42, 'charminar')
    sets.clock(0.35, 6.4, 2.5, 0.18, 8, 10)
    sets.ceiling_fan(0.0, 5.0, 2.75, 0.2)
    teal = M('#20a8a0', 0.85, noise=0.12, scale=70, bump=0.4)
    box(-0.25, 5.75, 0.45, 1.7, 0.22, 0.62, teal, 0.1)
    box(-0.25, 5.4, 0.17, 1.7, 0.6, 0.18, teal, 0.07)
    for x in (-0.65, 0.15):
        box(x, 5.36, 0.29, 0.78, 0.54, 0.1, M('#34c0b4', 0.85, noise=0.1, scale=70), 0.045)
    for x in (-1.14, 0.64):
        box(x, 5.42, 0.28, 0.2, 0.66, 0.4, teal, 0.09)
    for x, c, r in ((-0.85, '#ff6a28', 0.2), (0.35, '#ffc028', -0.2)):
        o = box(x, 5.6, 0.52, 0.32, 0.11, 0.32, M(c, 0.85, noise=0.2, scale=60), 0.05); o.rotation_euler.y = r
    box(0.0, 4.6, 0.3, 0.75, 0.38, 0.04, M('#a85a24', 0.3, noise=0.3, scale=16), 0.012, True)
    for x in (-0.32, 0.32):
        for y in (4.46, 4.74):
            box(x, y, 0.14, 0.045, 0.045, 0.28, M('#6a3412', 0.4), 0.008, True)
    lathe(-0.18, 4.6, 0.32, [(0, 0), (0.03, 0), (0.042, 0.09), (0.036, 0.09), (0.028, 0.008), (0, 0.008)], M('#ff5838', 0.3), 20, True)
    sets.plant(1.62, 5.4, 0.0, 1.1, True, 8); sets.plant(-1.68, 5.0, 0.0, 1.0, False, 11)
    box(-0.2, 4.7, 0.004, 2.0, 1.4, 0.008, M('#d84858', 0.95, noise=0.15, scale=60), 0.003)
    sun(math.radians(50), 0, math.radians(35), 1.4, '#ffd8a0', 0.1)
    area(0.0, 1.8, 2.6, 55, '#fff0d8', 3.0, (0, 5.5, 0.7))

PLATES = {'bed': (2200, room_bed), 'k_night': (2200, room_k_night), 'k_open': (2200, room_k_open), 'k_lit': (2200, room_k_lit), 'k_after': (2200, room_k_after), 'k_taken': (2200, room_k_taken),
          'nbed': (2200, room_nbed), 'office': (2600, room_office), 'balc': (3800, balcony), 'morn': (2200, room_morn)}
STREET = list(street.LAYERS)
NO_FRONT = set()

def render(pid, out, preview, which='all'):
    width, build = PLATES[pid]
    kit.reset(); build()
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.lens = F*36/H
    cam.shift_y = -(H/2 - HZ)/H
    co = bpy.data.objects.new('c', cam); link(co); sc.camera = co
    co.location = (0, 0, CZ); co.rotation_euler = (math.radians(90), 0, 0)
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'
    cy.samples = 6 if preview else 24; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.12 if preview else 0.045
    cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 5; cy.sample_clamp_indirect = 6.0
    cy.caustics_reflective = cy.caustics_refractive = False
    div = 3 if preview else 1
    sc.render.resolution_x, sc.render.resolution_y = width//div, H//div
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -0.1
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.render.use_persistent_data = True
    has_front = any(o.get('front') for o in sc.collection.objects)
    if which != 'front':
        sc.render.filepath = f'{out}/{pid}.png'; bpy.ops.render.render(write_still=True)
    if has_front and which != 'bg':
        for o in sc.collection.objects:
            if o.type in ('MESH', 'CURVE') and not o.get('front'):
                o.is_holdout = True
        sc.render.film_transparent = True
        sc.render.filepath = f'{out}/{pid}_front.png'; bpy.ops.render.render(write_still=True)
    if which != 'front':
        json.dump(dict(w=width, h=H, f=F, hz=HZ, cz=CZ, front=has_front), open(f'{out}/{pid}.json', 'w'))
    print('PLATE', pid, which, flush=True)

def split(n):
    """Backgrounds and their front layers as separate jobs, heaviest first onto the lightest runner."""
    units = []
    for p, (w, _) in PLATES.items():
        units.append((w * (2 if p.startswith('k_') else 1), (p, 'bg')))
        if p not in NO_FRONT:
            units.append((w * 0.6, (p, 'front')))
    units += [(1800, ('st_' + s, 'all')) for s in STREET]
    bins = [[0, []] for _ in range(n)]
    for w, u in sorted(units, key=lambda x: -x[0]):
        b = min(bins, key=lambda x: x[0]); b[0] += w; b[1].append(u)
    return [b[1] for b in bins]

if __name__ == '__main__':
    a = sys.argv[1:]; out = a[0]; os.makedirs(out, exist_ok=True)
    every = list(PLATES) + ['st_' + n for n in STREET]
    if '--only' in a:
        jobs = [(p, 'all') for p in a[a.index('--only') + 1].split(',')]
    elif '--part' in a:
        i, n = int(a[a.index('--part') + 1]), int(a[a.index('--part') + 2])
        jobs = split(n)[i]
    else:
        jobs = [(p, 'all') for p in every]
    for p, which in jobs:
        if p.startswith('st_'):
            street.render(p[3:], os.path.join(out, 'street'), '--preview' in a)
        else:
            render(p, out, '--preview' in a, which)
