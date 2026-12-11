"""Small modelling kit on top of bpy: materials, bevelled boxes, lathed vessels, tubes, lights."""
import bpy, bmesh, math, random
from mathutils import Vector

rng = random.Random(7)


def lin(c):
    c = c.lstrip("#")
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(f(int(c[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


_M = {}


def M(color, rough=0.55, metal=0.0, emit=0.0, noise=0.0, scale=8.0, bump=0.0, coat=0.0, alpha=1.0, trans=0.0, var=0.0):
    """cached principled material; noise = tonal mottling, bump = surface grain"""
    key = (color, rough, metal, emit, noise, scale, bump, coat, alpha, trans, var)
    if key in _M:
        return _M[key]
    m = bpy.data.materials.new("m%d" % len(_M)); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    base = lin(color)
    b.inputs["Base Color"].default_value = base
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat: b.inputs["Coat Weight"].default_value = coat
    if trans: b.inputs["Transmission Weight"].default_value = trans
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    if emit:
        b.inputs["Emission Color"].default_value = base
        b.inputs["Emission Strength"].default_value = emit
    if noise or bump:
        tc = nt.nodes.new("ShaderNodeNewGeometry")
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 6
        nt.links.new(tc.outputs["Position"], n.inputs["Vector"])
        if noise:
            ramp = nt.nodes.new("ShaderNodeValToRGB")
            e = ramp.color_ramp.elements
            e[0].position = 0.35; e[0].color = tuple(v * (1 - noise) for v in base[:3]) + (1,)
            e[1].position = 0.68; e[1].color = tuple(min(1, v * (1 + noise) + noise * 0.02) for v in base[:3]) + (1,)
            nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"])
            nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
        if bump:
            bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.02
            nt.links.new(n.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    _M[key] = m
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _M.clear(); rng.seed(7)


def link(o, front=False):
    bpy.context.scene.collection.objects.link(o)
    if front:
        o["front"] = True
    return o


def obj(name, bm, mat, front=False, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), front)


def box(x, y, z, sx, sy, sz, mat, bevel=0.012, front=False, rz=0.0, rx=0.0, ry=0.0):
    """centre (x,y,z), full sizes"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    o = obj("box", bm, mat, front)
    o.location = (x, y, z); o.rotation_euler = (rx, ry, rz)
    b = min(bevel, 0.45 * min(sx, sy, sz))
    if b > 0.0005:
        md = o.modifiers.new("bv", "BEVEL"); md.width = b; md.segments = 3
        for p in o.data.polygons:
            p.use_smooth = True
        md.harden_normals = False
    return o


def ball(x, y, z, rx, mat, ry=None, rz=None, front=False, seg=32):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    bmesh.ops.scale(bm, vec=(rx, ry or rx, rz or rx), verts=bm.verts)
    o = obj("ball", bm, mat, front, True); o.location = (x, y, z)
    return o


def lathe(x, y, z, profile, mat, seg=40, front=False, scale=1.0, flat=False):
    """profile = [(radius, height), ...] revolved around z"""
    bm = bmesh.new(); rings = []
    for r, h in profile:
        rings.append([bm.verts.new((r * scale * math.cos(2 * math.pi * i / seg), r * scale * math.sin(2 * math.pi * i / seg), h * scale)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    o = obj("lathe", bm, mat, front, not flat); o.location = (x, y, z)
    return o


def tube(pts, r, mat, front=False, smooth_pts=True):
    cu = bpy.data.curves.new("tube", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER" if smooth_pts else "POLY")
    if smooth_pts:
        sp.bezier_points.add(len(pts) - 1)
        for p, co in zip(sp.bezier_points, pts):
            p.co = co; p.handle_left_type = p.handle_right_type = "AUTO"
    else:
        sp.points.add(len(pts) - 1)
        for p, co in zip(sp.points, pts):
            p.co = (*co, 1)
    cu.materials.append(mat)
    return link(bpy.data.objects.new("tube", cu), front)


def poly(pts, mat, front=False, thick=0.0):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in pts]; f = bm.faces.new(vs)
    if thick:
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)], vec=(0, thick, 0))
    return obj("poly", bm, mat, front)


def cloth(x0, x1, z0, z1, y, mat, folds=6, depth=0.06, front=False, sway=0.0):
    """hanging curtain with real folds"""
    bm = bmesh.new(); nx, nz = 60, 24; g = []
    for j in range(nz + 1):
        v = j / nz; row = []
        for i in range(nx + 1):
            u = i / nx
            yy = y + depth * math.sin(u * folds * 2 * math.pi) * (0.5 + 0.5 * (1 - v))
            xx = x0 + (x1 - x0) * u + sway * (1 - v) ** 2
            row.append(bm.verts.new((xx, yy, z0 + (z1 - z0) * v)))
        g.append(row)
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    return obj("cloth", bm, mat, front, True)


def area(x, y, z, energy, color, size=0.5, aim=None, size_y=None):
    l = bpy.data.lights.new("a", "AREA"); l.energy = energy; l.color = lin(color)[:3]; l.size = size
    if size_y:
        l.shape = "RECTANGLE"; l.size_y = size_y
    o = bpy.data.objects.new("a", l); link(o); o.location = (x, y, z)
    d = Vector(aim or (x, y, 0)) - Vector((x, y, z))
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o


def point(x, y, z, energy, color, radius=0.08):
    l = bpy.data.lights.new("p", "POINT"); l.energy = energy; l.color = lin(color)[:3]; l.shadow_soft_size = radius
    o = bpy.data.objects.new("p", l); link(o); o.location = (x, y, z)
    return o


def sun(rx, ry, rz, strength, color, angle=0.04):
    l = bpy.data.lights.new("s", "SUN"); l.energy = strength; l.color = lin(color)[:3]; l.angle = angle
    o = bpy.data.objects.new("s", l); link(o); o.rotation_euler = (rx, ry, rz)
    return o


def world(color, strength):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = lin(color); bg.inputs["Strength"].default_value = strength
