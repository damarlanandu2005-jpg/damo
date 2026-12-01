"""Cartoon horse (side view, faces +x) in the same flat/outlined style as the characters.
draw_horse(c, x, y, L, t, gait, ...) returns saddle position (world). Feet at y."""
import math
import skia
from rig import col, fill, stroke, mix, OUTLINE

COATS = {"bay": ("#8a5a3a", "#5a3822", "#2a1a12"), "grey": ("#b9bcc6", "#868a98", "#4a4c58"),
         "black": ("#3a3a46", "#22222c", "#101016"), "white": ("#f1eee6", "#c4c0b4", "#8a8678"),
         "chestnut": ("#a8582c", "#6e3518", "#2e1a10")}


def _leg(c, hx, hy, a1, a2, up, lo, w, colr, colr2, wrapped, ow):
    kx, ky = hx + math.sin(a1) * up, hy + math.cos(a1) * up
    fx, fy = kx + math.sin(a1 + a2) * lo, ky + math.cos(a1 + a2) * lo
    p = skia.Path(); p.moveTo(hx, hy); p.lineTo(kx, ky); p.lineTo(fx, fy)
    c.drawPath(p, stroke(OUTLINE, w + ow * 2)); c.drawPath(p, stroke(colr, w))
    h = skia.Path(); h.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(fx - w * 0.62, fy - w * 0.55, fx + w * 0.78, fy + w * 0.28), w * 0.3, w * 0.3))
    if wrapped:
        c.drawPath(h, fill("#e9e2d0")); c.drawPath(h, stroke(OUTLINE, ow))
        c.drawLine(fx - w * 0.5, fy - w * 0.2, fx + w * 0.65, fy - w * 0.2, stroke("#b8ad90", ow * 0.9))
        c.drawLine(fx - w * 0.5, fy + w * 0.05, fx + w * 0.65, fy + w * 0.05, stroke("#b8ad90", ow * 0.9))
    else:
        c.drawPath(h, fill("#1a1a20")); c.drawPath(h, stroke(OUTLINE, ow))
    return fx, fy


def draw_horse(c, x, y, L, t, gait=1.0, coat="bay", wrapped=False, flip=1, saddle_col="#b02a30", light=None, blanket=True, tail_swing=1.0):
    """L = body length in px. gait: 0 = standing, 1 = trot/gallop. Returns (saddle_x, saddle_y, rider_scale_hint)."""
    base, shade, dark = COATS[coat]
    ow = 0.014
    c.save(); c.translate(x, y); c.scale(flip * L, L)
    f = 2.4 * t * gait
    ph = 2 * math.pi * f
    bob = -0.018 * abs(math.sin(ph)) * gait
    c.translate(0, bob)
    # legs: (hip x, phase offset, far?)
    legs = [(-0.30, math.pi, True), (0.26, 0.0, True), (-0.34, 0.4, False), (0.30, math.pi + 0.4, False)]
    hy = -0.40
    for hx, off, far in legs:
        if not far:
            continue
        a1 = 0.55 * math.sin(ph + off) * gait
        a2 = -0.55 * max(0.0, math.sin(ph + off + 1.2)) * gait - 0.12 * gait
        _leg(c, hx, hy, a1, a2, 0.22, 0.22, 0.062, shade, dark, wrapped, ow)
    # tail
    tw = math.sin(ph * 0.5 + 1) * 0.16 * tail_swing * (0.4 + 0.6 * gait) + 0.05
    t_ = skia.Path(); t_.moveTo(-0.40, -0.63)
    t_.cubicTo(-0.55, -0.62 + tw * 0.3, -0.58 + tw, -0.40, -0.52 + tw * 1.3, -0.22)
    t_.cubicTo(-0.46 + tw, -0.4, -0.45, -0.52, -0.37, -0.55); t_.close()
    c.drawPath(t_, fill(dark)); c.drawPath(t_, stroke(OUTLINE, ow))
    # body
    b = skia.Path(); b.moveTo(-0.40, -0.62)
    b.cubicTo(-0.40, -0.76, -0.1, -0.78, 0.12, -0.76)
    b.cubicTo(0.28, -0.76, 0.38, -0.74, 0.40, -0.64)
    b.cubicTo(0.42, -0.5, 0.36, -0.4, 0.2, -0.38)
    b.cubicTo(0.0, -0.36, -0.2, -0.36, -0.34, -0.40)
    b.cubicTo(-0.44, -0.44, -0.44, -0.54, -0.40, -0.62); b.close()
    sh = skia.GradientShader.MakeLinear([(0, -0.78), (0, -0.36)], [col(mix(base, "#ffffff", 0.14)), col(base), col(shade)], [0, 0.5, 1])
    c.drawPath(b, fill(None, shader=sh))
    c.save(); c.clipPath(b, True)
    if blanket:  # saddle blanket + saddle
        bl = skia.Path(); bl.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.12, -0.78, 0.14, -0.50), 0.03, 0.03))
        c.drawPath(bl, fill(saddle_col)); c.drawPath(bl, stroke("#f2c744", 0.012))
        sd = skia.Path(); sd.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.09, -0.79, 0.10, -0.62), 0.05, 0.05))
        c.drawPath(sd, fill("#4a2c18")); c.drawPath(sd, stroke(OUTLINE, ow * 0.8))
    c.drawOval(skia.Rect.MakeLTRB(-0.3, -0.5, 0.3, -0.36), fill("#000000", 38))
    c.drawLine(-0.3, -0.7, 0.1, -0.74, stroke("#ffffff", 0.014, 60))
    c.restore()
    c.drawPath(b, stroke(OUTLINE, ow * 1.15))
    # neck + head
    hb = 0.04 * math.sin(ph + 0.8) * gait
    n = skia.Path(); n.moveTo(0.22, -0.76); n.cubicTo(0.30, -0.9, 0.36, -1.02 + hb, 0.50, -1.1 + hb)
    n.lineTo(0.64, -1.0 + hb); n.cubicTo(0.55, -0.9, 0.46, -0.72, 0.42, -0.62); n.close()
    c.drawPath(n, fill(base)); c.drawPath(n, stroke(OUTLINE, ow * 1.15))
    hd = skia.Path(); hd.moveTo(0.48, -1.12 + hb); hd.cubicTo(0.55, -1.16 + hb, 0.64, -1.12 + hb, 0.72, -0.98 + hb)
    hd.cubicTo(0.78, -0.88 + hb, 0.80, -0.82 + hb, 0.76, -0.8 + hb); hd.cubicTo(0.70, -0.78 + hb, 0.62, -0.88 + hb, 0.56, -0.95 + hb)
    hd.cubicTo(0.50, -1.0 + hb, 0.46, -1.06 + hb, 0.48, -1.12 + hb); hd.close()
    c.drawPath(hd, fill(base)); c.drawPath(hd, stroke(OUTLINE, ow * 1.15))
    c.drawCircle(0.62, -1.04 + hb, 0.026, fill("#ffffff")); c.drawCircle(0.63, -1.04 + hb, 0.014, fill(OUTLINE))
    c.drawCircle(0.755, -0.84 + hb, 0.011, fill(OUTLINE))
    ear = skia.Path(); ear.moveTo(0.52, -1.12 + hb); ear.lineTo(0.50, -1.24 + hb); ear.lineTo(0.58, -1.14 + hb); ear.close()
    c.drawPath(ear, fill(shade)); c.drawPath(ear, stroke(OUTLINE, ow))
    m = skia.Path(); m.moveTo(0.46, -1.12 + hb); m.cubicTo(0.34, -1.06 + hb, 0.26, -0.9, 0.2, -0.74)
    m.cubicTo(0.30, -0.84, 0.38, -0.98 + hb, 0.50, -1.04 + hb); m.close()
    c.drawPath(m, fill(dark)); c.drawPath(m, stroke(OUTLINE, ow))
    # near legs
    for hx, off, far in legs:
        if far:
            continue
        a1 = 0.55 * math.sin(ph + off) * gait
        a2 = -0.55 * max(0.0, math.sin(ph + off + 1.2)) * gait - 0.12 * gait
        _leg(c, hx, hy, a1, a2, 0.22, 0.22, 0.068, base, dark, wrapped, ow)
    c.restore()
    return x + flip * 0.0 * L, y + (bob - 0.74) * L, L


def rider_leg(c, x, y, L, t, pants="#c4283a", shoe="#17171c", gait=1.0, flip=1):
    """Boot + leg hanging on the near side of the saddle; call after drawing the rider."""
    c.save(); c.translate(x, y); c.scale(flip * L, L)
    bob = -0.018 * abs(math.sin(2 * math.pi * 2.4 * t * gait)) * gait
    for sx in (-1, 1):
        p = skia.Path(); p.moveTo(0.07 * sx, -0.70 + bob); p.lineTo(0.15 * sx, -0.47 + bob)
        c.drawPath(p, stroke(OUTLINE, 0.07)); c.drawPath(p, stroke(pants, 0.052))
        s = skia.Path(); s.addOval(skia.Rect.MakeLTRB(0.15 * sx - 0.05, -0.495 + bob, 0.15 * sx + 0.05, -0.43 + bob))
        c.drawPath(s, fill(shoe)); c.drawPath(s, stroke(OUTLINE, 0.012))
    c.restore()
