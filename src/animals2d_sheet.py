"""Render a 2D animal sheet: the animal at 4 times, beside a man (keeper) for scale. python3 animals2d_sheet.py out_prefix [animal ...]"""
import sys, skia, rig, tcommon  # noqa
from animals2d import draw_monkey, draw_elephant, draw_cow
MAN = 230   # px for a 1.7 m man
SPEC = {"monkey": dict(fn=draw_monkey, L=int(MAN * 0.9 / 1.7 * 1.0), cw=400, cols=4, ch=360, times=[0.0, 0.9, 2.0, 3.5]),
        "elephant": dict(fn=draw_elephant, L=int(MAN * 3.0 / 1.7), cw=1000, cols=2, ch=470, times=[0.0, 0.9, 2.0, 3.5]),
        "cow": dict(fn=draw_cow, L=int(MAN * 2.1 / 1.7), cw=800, cols=2, ch=360, times=[0.0, 1.5, 3.5, 5.0])}
def sheet(prefix, n):
    sp = SPEC[n]; rows = (len(sp["times"]) + sp["cols"] - 1) // sp["cols"]; ch = sp["ch"]
    W, H = sp["cw"] * sp["cols"], ch * rows
    s = skia.Surface(W, H); c = s.getCanvas(); c.clear(skia.ColorSetRGB(238, 230, 214))
    for k, t in enumerate(sp["times"]):
        cx, cy = (k % sp["cols"]) * sp["cw"], (k // sp["cols"]) * ch; base = cy + ch - 30
        c.save(); c.clipRect(skia.Rect.MakeXYWH(cx, cy, sp["cw"], ch)); c.drawRect(skia.Rect.MakeXYWH(cx, base, sp["cw"], 40), rig.fill("#c9b896"))
        rig.draw_character(c, "keeper", rig.default_pose(), cx + 80, base, MAN)
        ax = cx + 150 + (sp["L"] * 0.56 if n != "monkey" else 40)
        sp["fn"](c, ax, base, sp["L"], t); c.restore()
        c.drawString(f"{n} t={t}", cx + 8, cy + 18, skia.Font(None, 15), rig.fill("#222222"))
    s.makeImageSnapshot().save(f"{prefix}_{n}.png", skia.kPNG)
if __name__ == "__main__":
    for n in (sys.argv[2:] or list(SPEC)): sheet(sys.argv[1], n)
