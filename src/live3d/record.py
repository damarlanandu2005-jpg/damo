"""Run the set builders of src/w26 with a stand-in for Blender that only records the shapes, and write them as JSON.
python3 record.py out/sets.json"""
import sys, os, json, types, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
OBJS, TAG = [], ['']

class V(list):
    x = property(lambda s: s[0], lambda s, v: s.__setitem__(0, v))
    y = property(lambda s: s[1], lambda s, v: s.__setitem__(1, v))
    z = property(lambda s: s[2], lambda s, v: s.__setitem__(2, v))

class Obj:
    def __init__(self, kind, mat, front=False, **kw):
        self.d = dict(k=kind, m=mat, tag=TAG[-1], front=bool(front), **kw)
        self._loc, self._rot, self._scale = V([0, 0, 0]), V([0, 0, 0]), V([1, 1, 1])
        OBJS.append(self)
    location = property(lambda s: s._loc, lambda s, v: setattr(s, '_loc', V(v)))
    rotation_euler = property(lambda s: s._rot, lambda s, v: setattr(s, '_rot', V(v)))
    scale = property(lambda s: s._scale, lambda s, v: setattr(s, '_scale', V(v)))
    def __setitem__(self, k, v): self.d[k] = v
    def __getitem__(self, k): return self.d[k]
    def json(self):
        r = lambda a: [round(float(x), 4) for x in a]
        return dict(self.d, p=r(self._loc), r=r(self._rot), s=r(self._scale))

kit = types.ModuleType('kit')
def M(color, rough=0.55, metal=0.0, emit=0.0, noise=0.0, scale=8.0, bump=0.0, coat=0.0, alpha=1.0, trans=0.0, var=0.0):
    return dict(c=color, rough=rough, metal=metal, emit=emit, noise=noise, coat=coat, alpha=alpha, trans=trans)
def box(x, y, z, sx, sy, sz, mat, bevel=0.012, front=False, rz=0.0, rx=0.0, ry=0.0):
    o = Obj('box', mat, front, size=[sx, sy, sz], bevel=min(bevel, 0.45 * min(sx, sy, sz))); o.location = (x, y, z); o.rotation_euler = (rx, ry, rz); return o
def ball(x, y, z, rx, mat, ry=None, rz=None, front=False, seg=32):
    o = Obj('ball', mat, front, rad=[rx, ry or rx, rz or rx], seg=seg); o.location = (x, y, z); return o
def lathe(x, y, z, profile, mat, seg=40, front=False, scale=1.0, flat=False):
    o = Obj('lathe', mat, front, prof=[[r * scale, h * scale] for r, h in profile], seg=seg); o.location = (x, y, z); return o
def tube(pts, r, mat, front=False, smooth_pts=True): return Obj('tube', mat, front, pts=[list(p) for p in pts], rad=r, smooth=smooth_pts)
def poly(pts, mat, front=False, thick=0.0): return Obj('poly', mat, front, pts=[list(p) for p in pts], thick=thick)
def cloth(x0, x1, z0, z1, y, mat, folds=6, depth=0.06, front=False, sway=0.0):
    return Obj('cloth', mat, front, box=[x0, x1, z0, z1, y], folds=folds, depth=depth)
def nothing(*a, **k): return types.SimpleNamespace(location=V([0, 0, 0]), rotation_euler=V([0, 0, 0]), scale=V([1, 1, 1]))
for n, f in dict(M=M, box=box, ball=ball, lathe=lathe, tube=tube, poly=poly, cloth=cloth, area=nothing, point=nothing, sun=nothing, world=nothing,
                 reset=nothing, link=lambda o, front=False: o, obj=nothing, lin=lambda c: c, rng=random.Random(7)).items():
    setattr(kit, n, f)
kit.__all__ = ['M', 'box', 'ball', 'lathe', 'tube', 'poly', 'cloth', 'area', 'point', 'sun', 'world', 'reset', 'link', 'obj', 'lin', 'rng']
bpy = types.ModuleType('bpy')
bpy.context = types.SimpleNamespace(scene=types.SimpleNamespace(collection=types.SimpleNamespace(objects=OBJS)))
for n, m in dict(kit=kit, bpy=bpy, bmesh=types.ModuleType('bmesh'), mathutils=types.SimpleNamespace(Vector=tuple)).items():
    sys.modules[n] = m
for p in ('../w26/blender', '../w26/v2'):
    sys.path.append(os.path.join(HERE, p))
import sets, rooms, street

def tagged(mod, name, tag):
    f = getattr(mod, name)
    def g(*a, **k):
        TAG.append(tag)
        try: return f(*a, **k)
        finally: TAG.pop()
    setattr(mod, name, g)
# things the animator draws itself, so that they can move
for mod in (sets, rooms):
    if hasattr(mod, 'ceiling_fan'): tagged(mod, 'ceiling_fan', 'fan')
sets.fridge = lambda *a, **k: None
sets.cat = lambda *a, **k: None
rooms.sets = sets

out = {}
def take(name, fn):
    OBJS.clear(); fn(); out[name] = [o.json() for o in OBJS if isinstance(o, Obj)]
    print(name, len(out[name]))
for pid in ('bed', 'k_lit', 'nbed', 'office', 'balc', 'morn'):
    take(pid, rooms.PLATES[pid][1])
take('street', lambda: [getattr(street, 'layer_' + n)() for n in ('far', 'house', 'mid', 'ground')])
os.makedirs(os.path.dirname(sys.argv[1]), exist_ok=True)
json.dump(out, open(sys.argv[1], 'w'), separators=(',', ':'))
