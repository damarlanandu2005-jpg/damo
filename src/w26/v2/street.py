"""Night street for the walking beat, in layers for a following camera. python3 street.py outdir [--preview] [--only a,b]
Camera is level (lens shift), so each layer slides by f*dx/depth and the ground shears exactly."""
import bpy, math, random, sys, os, json
from mathutils import Vector
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../blender'))
import kit, sets
from kit import M, box, ball, lathe, tube, poly, point, area

F, HZ, H = 2613.0, 800, 1920           # focal in px, horizon row, frame height
CAMZ = 1.6
LAYERS = {'far': (1500, 40.0), 'house': (2500, 9.0), 'mid': (2600, 8.2), 'ground': (4300, 7.0)}
DOORS = (-1.8, 1.8)

def house(x, wall, trim, door_x, roof_h, flip=1):
    d = 9.0
    body = M(wall, 0.85)
    dw, dh = 0.92, 2.05
    x0, x1 = x - 1.75, x + 1.75
    sets.wall(x0, x1, d, roof_h, wall, holes=[(door_x - dw/2, door_x + dw/2, 0.0, dh), (x + flip*0.75, x + flip*1.5, 0.95, 1.95), (x - 1.3, x - 0.5, 2.55, 3.15), (x + 0.5, x + 1.3, 2.55, 3.15)])
    T = M(trim, 0.6)
    for fx in (door_x - dw/2 - 0.05, door_x + dw/2 + 0.05):
        box(fx, d - 0.08, dh/2, 0.1, 0.1, dh, T, 0.02)
    box(door_x, d - 0.08, dh + 0.05, dw + 0.2, 0.12, 0.1, T, 0.02)
    box(door_x, d - 0.28, dh + 0.3, 1.45, 0.6, 0.1, T, 0.03)              # sunshade
    for (a, b, z0, z1) in ((x + flip*0.75, x + flip*1.5, 0.95, 1.95), (x - 1.3, x - 0.5, 2.55, 3.15), (x + 0.5, x + 1.3, 2.55, 3.15)):
        lo, hi = min(a, b), max(a, b)
        warm = z0 < 2 or lo < x
        box((lo+hi)/2, d + 0.16, (z0+z1)/2, hi-lo, 0.04, z1-z0, M('#ffd27a' if warm else '#34508c', 0.9, emit=1.1 if warm else 0.15), 0)
        for k in range(1, 4):
            box(lo + (hi-lo)*k/4, d - 0.02, (z0+z1)/2, 0.022, 0.03, z1-z0, T, 0)
        box((lo+hi)/2, d - 0.02, (z0+z1)/2, hi-lo, 0.03, 0.025, T, 0)
        for zz in (z0 - 0.04, z1 + 0.04):
            box((lo+hi)/2, d - 0.07, zz, hi-lo+0.14, 0.14, 0.07, T, 0.015)
    # parapet, band, water tank
    box(x, d - 0.12, 2.38, 3.6, 0.28, 0.12, T, 0.03)
    box(x, d - 0.1, roof_h + 0.06, 3.62, 0.3, 0.14, T, 0.03)
    for i in range(17):
        box(x0 + 0.12 + i*0.205, d - 0.05, roof_h + 0.23, 0.07, 0.07, 0.2, body, 0.02)
    box(x, d - 0.05, roof_h + 0.36, 3.55, 0.12, 0.07, T, 0.02)
    tx = x - flip*1.0
    lathe(tx, d + 0.4, roof_h + 0.3, [(0, 0), (0.34, 0), (0.36, 0.42), (0.3, 0.52), (0.1, 0.56), (0, 0.56)], M('#26262e', 0.4), 32)
    sets.toranam(door_x - dw/2, door_x + dw/2, d - 0.16, dh - 0.02)
    # wall lamp
    ball(door_x + flip*0.68, d - 0.12, 1.75, 0.075, M('#ffcf70', 0.5, emit=1.6), seg=16)
    point(door_x + flip*0.68, d - 0.35, 1.75, 22, '#ffb860', 0.08)

def layer_house():
    house(-1.75, '#3f8fb0', '#f2e6c8', DOORS[0], 3.45, -1)
    house(1.75, '#e0894a', '#7a2f1c', DOORS[1], 3.25, 1)
    for x, c in ((-5.0, '#b8587a'), (5.0, '#6a9a58')):
        sets.wall(x - 1.2, x + 1.2, 9.4, 3.0, c, holes=[(x - 0.4, x + 0.4, 0.9, 1.9)])
        box(x, 9.5, 1.4, 0.8, 0.04, 1.0, M('#ffd27a', 0.9, emit=0.9), 0)
        box(x, 9.3, 3.06, 2.45, 0.3, 0.13, M('#f2e6c8', 0.7), 0.03)

def layer_ground():
    g = random.Random(4)
    sets.floor_tiles(-7.2, 7.2, 3.0, 7.9, 0.24, ['#6c5a86', '#77648f', '#62527c'], 0.85, 6)
    sets.floor_tiles(-7.2, 7.2, 8.0, 9.6, 0.4, ['#b7a6a0', '#c4b2a8'], 0.6, 8)
    box(0, 7.95, 0.0, 14.4, 0.12, 0.06, M('#d8c8b0', 0.7), 0.02)
    for x in DOORS:                                    # door step with rangoli
        box(x, 8.82, 0.02, 1.3, 0.35, 0.05, M('#c04a30', 0.6), 0.015)
        for r, c in ((0.3, '#ffffff'), (0.2, '#ffd23c'), (0.09, '#e0407a')):
            tube([(x + r*math.cos(a/24*6.283), 8.35 + r*0.7*math.sin(a/24*6.283), 0.014) for a in range(25)], 0.012, M(c, 0.7, emit=0.15), smooth_pts=False)
    for i in range(160):
        x, y = g.uniform(-7, 7), g.uniform(3.5, 7.9)
        ball(x, y, 0.004, g.uniform(0.01, 0.025), M(g.choice(['#8a769e', '#54466c', '#9a88a8']), 0.8), None, 0.006, seg=8)

def post(x, y):
    iron = M('#1f5a4a', 0.35, 0.6)
    tube([(x, y, 0.0), (x, y, 2.75)], 0.05, iron, smooth_pts=False)
    lathe(x, y, 0.0, [(0, 0), (0.13, 0), (0.12, 0.1), (0.07, 0.2), (0.05, 0.22)], iron, 20)
    tube([(x - 0.34, y, 2.55), (x, y, 2.75), (x + 0.34, y, 2.55)], 0.025, iron)
    for dx in (-0.34, 0.34):
        ball(x + dx, y, 2.43, 0.11, M('#ffd878', 0.5, emit=1.5), 0.11, 0.13, seg=16)
        lathe(x + dx, y, 2.53, [(0.15, 0), (0.02, 0.09), (0, 0.09)], iron, 20)
    point(x, y - 0.3, 2.4, 40, '#ffc070', 0.15)

def layer_mid():
    post(-0.12, 8.2)
    sets.plant(-3.45, 8.4, 0.0, 1.5, True, 3); sets.plant(-0.75, 8.55, 0.0, 1.1, True, 8)
    sets.plant(0.75, 8.55, 0.0, 1.2, True, 9); sets.plant(3.55, 8.4, 0.0, 1.5, True, 12)
    sets.cat(-2.75, 8.45, 0.0)
    # parked scooter between the houses
    red = M('#d8382e', 0.2, coat=0.6); tyre = M('#17171c', 0.6)
    sx, sy = 0.45, 8.05
    for dx in (-0.3, 0.3):
        tube([(sx + dx + 0.14*math.cos(a/16*6.283), sy, 0.15 + 0.14*math.sin(a/16*6.283)) for a in range(17)], 0.045, tyre, smooth_pts=False)
        ball(sx + dx, sy, 0.15, 0.06, M('#c8ccd8', 0.2, 0.9), seg=12)
    ball(sx - 0.18, sy, 0.38, 0.24, red, 0.13, 0.17)
    box(sx - 0.14, sy, 0.56, 0.36, 0.16, 0.07, M('#20181c', 0.5), 0.035)
    box(sx + 0.06, sy, 0.22, 0.26, 0.16, 0.05, red, 0.02)
    tube([(sx + 0.3, sy, 0.15), (sx + 0.22, sy, 0.72)], 0.04, red, smooth_pts=False)
    box(sx + 0.2, sy, 0.78, 0.07, 0.34, 0.05, M('#20181c', 0.4), 0.02)
    ball(sx + 0.27, sy - 0.02, 0.7, 0.05, M('#fff6d0', 0.3, emit=0.5), seg=12)

def layer_far():
    g = random.Random(31)
    for i in range(44):
        x = -13 + i*0.62 + g.uniform(-0.2, 0.2); h = g.uniform(1.6, 6.2); w = g.uniform(0.6, 1.2); y = 40 + g.uniform(-3, 3)
        box(x*1.0, y, h/2, w, 0.4, h, M(g.choice(['#3b4a8c', '#4a579a', '#55508c', '#334080']), 0.9), 0.02)
        for r in range(int(h/0.45)):
            for c in range(int(w/0.22)):
                if g.random() < 0.3:
                    box(x - w/2 + 0.14 + c*0.22, y - 0.22, 0.4 + r*0.45, 0.09, 0.01, 0.14, M('#ffd884', 0.8, emit=2.0), 0)
    sets.charminar(1.6, 33.0, 2.2, 0.0, '#c8a888', '#ffc870')

def render(name, out, preview):
    width, depth = LAYERS[name]
    os.makedirs(out, exist_ok=True)
    kit.reset()
    kit.world('#6d7fd0', 0.75) if hasattr(kit, 'world') else sets.world('#6d7fd0', 0.75)
    globals()['layer_' + name]()
    sc = bpy.context.scene
    kit.sun(math.radians(52), 0, math.radians(-28), 1.5, '#aac4ff', 0.2) if hasattr(kit, 'sun') else sets.sun(math.radians(52), 0, math.radians(-28), 1.5, '#aac4ff', 0.2)
    area(0.0, 3.5, 3.2, 90, '#c8d4ff', 3.0, (0, 8.5, 1.0))
    cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.lens = F*36/H
    cam.shift_y = -(H/2 - HZ)/H
    co = bpy.data.objects.new('c', cam); kit.link(co); sc.camera = co
    co.location = (0, 0, CAMZ); co.rotation_euler = (math.radians(90), 0, 0)
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'
    cy.samples = 6 if preview else 20; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.1 if preview else 0.05
    cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 4
    div = 3 if preview else 1
    sc.render.resolution_x, sc.render.resolution_y = width//div, H//div
    sc.view_settings.view_transform = 'Standard'
    sc.render.film_transparent = name != 'ground'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = f'{out}/{name}.png'
    bpy.context.view_layer.update()
    if name == 'house':
        from bpy_extras.object_utils import world_to_camera_view as w2c
        v = w2c(sc, co, Vector((0, 9, 0))); print('check ground row at depth 9:', (1 - v.y)*H, 'expect', HZ + F*CAMZ/9)
    bpy.ops.render.render(write_still=True)
    print('LAYER', name, flush=True)

if __name__ == '__main__':
    a = sys.argv[1:]; os.makedirs(a[0], exist_ok=True)
    for n in (a[a.index('--only')+1].split(',') if '--only' in a else LAYERS):
        render(n, a[0], '--preview' in a)
