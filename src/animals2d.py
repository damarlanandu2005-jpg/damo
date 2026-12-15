"""2D cartoon animals in the same flat, outlined style as the characters and the horse (src/horse.py).
Each draw_* faces +x, feet/seat at (x, y), L = reference length in px, t = seconds (idle loop driven only by t), flip = -1 to face left."""
import math
import skia
from rig import col, fill, stroke, mix, OUTLINE

OW = 0.014


def _o(c, path, colr, ow=OW, shade=None, hl=True):
    c.drawPath(path, fill(colr))
    if ow: c.drawPath(path, stroke(OUTLINE, ow))


def ell(c, cx, cy, rx, ry, colr, rot=0.0, ow=OW):
    c.save(); c.translate(cx, cy); c.rotate(math.degrees(rot))
    p = skia.Path(); p.addOval(skia.Rect.MakeLTRB(-rx, -ry, rx, ry)); _o(c, p, colr, ow); c.restore()


def limb(c, pts, w, colr, ow=OW):
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]: p.lineTo(*q)
    c.drawPath(p, stroke(OUTLINE, w + ow * 2)); c.drawPath(p, stroke(colr, w))


def curve(c, pts, w, colr, ow=OW):   # smooth quad/cubic through 4 points
    p = skia.Path(); p.moveTo(*pts[0]); p.cubicTo(*pts[1], *pts[2], *pts[3])
    c.drawPath(p, stroke(OUTLINE, w + ow * 2)); c.drawPath(p, stroke(colr, w))


def eye(c, cx, cy, r, look=0.0, lid=0.0):
    ell(c, cx, cy, r, r * (1 - lid * 0.8), "#ffffff", ow=OW * 0.8)
    ell(c, cx + r * 0.3 + look * r * 0.3, cy + r * 0.05, r * 0.52, r * 0.52 * (1 - lid * 0.8), "#17101a", ow=0)
    c.drawCircle(cx + r * 0.45 + look * r * 0.3, cy - r * 0.2, r * 0.16, fill("#ffffff"))


def _begin(c, x, y, L, flip):
    c.save(); c.translate(x, y); c.scale(flip * L, L)


def draw_monkey(c, x, y, L, t, flip=1, eat=None):
    """Sitting macaque eating a banana. L = height of the sitting animal."""
    fur, dark, pale, face = "#8f7b62", "#6a5844", "#c4b196", "#e3ae94"
    _begin(c, x, y, L, flip)
    e = max(0.0, math.sin(t * 1.8)) if eat is None else eat
    sway = math.sin(t * 1.5) * 0.07
    # tail
    curve(c, [(-0.22, -0.12), (-0.6, -0.04 + sway), (-0.62, -0.5), (-0.4, -0.68 + sway)], 0.045, fur)
    # far arm / leg
    limb(c, [(0.1, -0.52), (0.22, -0.36), (0.3, -0.42)], 0.07, dark)
    ell(c, -0.02, -0.13, 0.22, 0.12, dark)                       # far thigh
    ell(c, -0.02, -0.4, 0.22, 0.34, fur, rot=-0.15)              # body
    ell(c, 0.08, -0.37, 0.12, 0.25, pale, rot=-0.15)             # belly
    ell(c, 0.1, -0.05, 0.2, 0.06, face)                          # foot
    ell(c, 0.04, -0.13, 0.22, 0.12, fur)                         # near thigh
    ell(c, 0.28, -0.04, 0.1, 0.045, face)                        # near foot
    # head
    hx, hy = 0.1 + math.sin(t * 1.3) * 0.02, -0.8
    ell(c, hx - 0.03, hy - 0.04, 0.16, 0.14, fur)                # skull + hair
    ell(c, hx + 0.03, hy + 0.02, 0.13, 0.115, face)              # bare face
    ell(c, hx + 0.12, hy + 0.06, 0.07, 0.055, mix(face, "#ffffff", 0.2))  # muzzle
    ell(c, hx - 0.1, hy + 0.0, 0.05, 0.065, face)                # ear
    c.drawCircle(hx + 0.17, hy + 0.03, 0.01, fill("#17101a"))
    eye(c, hx + 0.07, hy - 0.02, 0.032, look=math.sin(t * 1.3))
    c.drawLine(hx + 0.03, hy - 0.07, hx + 0.11, hy - 0.055, stroke(OUTLINE, 0.016))
    c.drawLine(hx + 0.1, hy + 0.09, hx + 0.17, hy + 0.085 + 0.01 * e, stroke(OUTLINE, 0.008))
    # near arm with banana: hand moves between lap and mouth
    sx, sy = 0.1, -0.56
    hxn, hyn = 0.34 - e * 0.12, -0.36 - e * 0.36
    ex_, ey_ = (sx + hxn) / 2 + 0.03, (sy + hyn) / 2 + 0.1
    limb(c, [(sx, sy), (ex_, ey_), (hxn, hyn)], 0.07, fur)
    bp = skia.Path(); bp.moveTo(hxn - 0.05, hyn + 0.01); bp.cubicTo(hxn - 0.02, hyn - 0.12, hxn + 0.1, hyn - 0.1, hxn + 0.13, hyn + 0.0)
    bp.cubicTo(hxn + 0.08, hyn - 0.05, hxn + 0.0, hyn - 0.06, hxn - 0.05, hyn + 0.01); bp.close(); _o(c, bp, "#f4cc28")
    ell(c, hxn, hyn, 0.04, 0.04, face)
    c.restore()


def draw_elephant(c, x, y, L, t, flip=1):
    """Asian elephant. L = body length (about 1.0); standing height is about 0.78 L."""
    skin, dark, pale, pink, ivory = "#9a96a0", "#77727c", "#b4b0b8", "#d3a9ae", "#f2e8cf"
    _begin(c, x, y, L, flip)
    sw = math.sin(t * 1.1)
    def leg(cx, colr, w=0.17):
        limb(c, [(cx, -0.44), (cx + 0.005, -0.03)], w, colr)
        ell(c, cx + 0.02, -0.02, w * 0.62, 0.035, dark)
        for yy in (-0.22, -0.16): c.drawLine(cx - w * 0.4, yy, cx + w * 0.4, yy + 0.008, stroke(mix(colr, '#000000', 0.25), 0.006))
        for k in (-1, 0, 1): ell(c, cx + w * 0.55 + 0.01, -0.025, 0.018, 0.02, ivory, ow=OW * 0.7)
    leg(-0.28, dark); leg(0.3, dark)                              # far legs
    # tail
    curve(c, [(-0.5, -0.6), (-0.58, -0.45), (-0.58 + math.sin(t * 1.7) * 0.03, -0.3), (-0.56 + math.sin(t * 1.7) * 0.06, -0.2)], 0.025, dark)
    ell(c, -0.56 + math.sin(t * 1.7) * 0.06, -0.17, 0.025, 0.05, "#17101a", ow=OW * 0.6)
    ell(c, 0.0, -0.62, 0.55, 0.36, skin)                           # body
    ell(c, 0.02, -0.4, 0.4, 0.1, pale, ow=0)                       # belly highlight (no outline)
    leg(-0.2, skin); leg(0.38, skin)                              # near legs
    # head
    hx, hy = 0.54, -0.74 + math.sin(t * 0.8) * 0.01
    ell(c, hx, hy, 0.24, 0.27, skin)                              # head
    ell(c, hx + 0.02, hy - 0.22, 0.14, 0.1, skin)                 # forehead dome
    ell(c, hx - 0.08, hy - 0.02, 0.05, 0.05, skin, ow=0)
    # trunk: segment chain, sways
    segs = 7; px, py = hx + 0.17, hy + 0.1; ang = 0.15; pts = [(px, py)]
    for i in range(segs):
        ang += [0.2, 0.05, 0.0, 0.05, 0.12, 0.2, 0.3][i] * 0.5 + math.sin(t * 1.1 - i * 0.5) * 0.03
        px += math.sin(ang) * 0.085; py += math.cos(ang) * 0.085; pts.append((px, py))
    for i in range(segs):
        w = 0.15 - i * 0.012
        limb(c, [pts[i], pts[i + 1]], w, skin, ow=OW)
    for i in range(1, segs, 2):
        a, b = pts[i], pts[i + 1]; c.drawLine(a[0] - 0.05, a[1], a[0] + 0.05, a[1] + 0.005, stroke(dark, 0.007))
    ell(c, pts[-1][0] + 0.015, pts[-1][1] + 0.01, 0.05, 0.035, pink)
    limb(c, [(hx + 0.17, hy + 0.12), (hx + 0.3, hy + 0.2)], 0.045, ivory)    # tusk
    # ear (big flap, flaps in t)
    fl = math.sin(t * 2.4) * 0.12
    ep = skia.Path(); ep.moveTo(hx - 0.12, hy - 0.2); ep.cubicTo(hx - 0.42 - fl, hy - 0.32, hx - 0.46 - fl, hy + 0.22, hx - 0.18, hy + 0.3); ep.cubicTo(hx - 0.1, hy + 0.15, hx - 0.08, hy - 0.05, hx - 0.12, hy - 0.2); ep.close()
    _o(c, ep, mix(skin, "#000000", 0.04))
    ip = skia.Path(); ip.moveTo(hx - 0.15, hy - 0.14); ip.cubicTo(hx - 0.34 - fl, hy - 0.22, hx - 0.36 - fl, hy + 0.14, hx - 0.19, hy + 0.2); ip.close(); c.drawPath(ip, fill(pink, 140))
    eye(c, hx + 0.1, hy - 0.06, 0.03)
    c.drawLine(hx + 0.06, hy - 0.115, hx + 0.15, hy - 0.1, stroke(OUTLINE, 0.014))
    c.restore()


def draw_cow(c, x, y, L, t, flip=1):
    """Zebu cow. L = body length; hump top at about 0.75 L."""
    hide, patch, shade, pink, horn = "#ece3d3", "#a8683a", "#cfc2ad", "#e7a9a0", "#efe4c8"
    _begin(c, x, y, L, flip)
    graze = max(0.0, math.sin(t * 0.45)) * 0.55
    def leg(cx, colr, back=False):
        if back: limb(c, [(cx, -0.4), (cx - 0.05, -0.22), (cx + 0.0, -0.03)], 0.1, colr)
        else: limb(c, [(cx, -0.4), (cx + 0.005, -0.03)], 0.088, colr)
        ell(c, cx + 0.01, -0.015, 0.05, 0.028, "#3e302a")
    leg(-0.3, shade, True); leg(0.3, shade)
    sw = math.sin(t * 2.4) * 0.12
    curve(c, [(-0.46, -0.66), (-0.54, -0.5), (-0.52 + sw, -0.34), (-0.5 + sw, -0.22)], 0.022, hide)
    ell(c, -0.5 + sw, -0.18, 0.03, 0.06, "#4a3a30", ow=OW * 0.8)
    ell(c, 0.24, -0.84, 0.15, 0.1, hide, rot=0.3)                # hump (behind the body so the body outline closes it)
    body = skia.Path(); body.addOval(skia.Rect.MakeLTRB(-0.5, -0.82, 0.5, -0.36)); _o(c, body, hide)
    c.save(); c.clipPath(body, doAntiAlias=True)
    ell(c, -0.12, -0.72, 0.17, 0.12, patch, ow=0); ell(c, -0.38, -0.5, 0.1, 0.12, patch, ow=0); ell(c, 0.28, -0.46, 0.1, 0.08, patch, ow=0)
    c.restore(); c.drawPath(body, stroke(OUTLINE, OW))
    ell(c, -0.26, -0.4, 0.07, 0.06, pink)                          # udder
    leg(-0.4, hide, True); leg(0.4, hide)
    # neck + head (pivot at the shoulder; head lowers to graze)
    c.save(); c.translate(0.4, -0.62); c.rotate(math.degrees(graze) * 0.9)
    ell(c, 0.14, 0.0, 0.2, 0.14, hide, rot=0.1)
    ell(c, 0.15, 0.14, 0.14, 0.055, shade, ow=OW * 0.8)             # dewlap
    c.save(); c.translate(0.3, 0.02); c.rotate(math.degrees(0.1 + math.sin(t * 5) * 0.03))
    ell(c, 0.1, 0.0, 0.18, 0.105, hide, rot=0.35)
    ell(c, 0.24, 0.07, 0.09, 0.07, pink, rot=0.35)
    ell(c, 0.03, -0.02, 0.04, 0.1, patch, rot=0.9 + math.sin(t * 3.0) * 0.12)   # ear
    limb(c, [(0.02, -0.08), (-0.01, -0.17), (0.05, -0.24)], 0.034, horn, ow=OW * 0.8)
    eye(c, 0.14, -0.02, 0.026, look=0.3)
    c.drawCircle(0.28, 0.06, 0.008, fill("#17101a"))
    c.restore()
    ell(c, 0.2, 0.04, 0.028, 0.125, "#c0342c", rot=0.15, ow=OW * 0.8)   # collar
    ell(c, 0.22, 0.17, 0.028, 0.028, "#d8a840", ow=OW * 0.8)             # bell
    c.restore()
    c.restore()
