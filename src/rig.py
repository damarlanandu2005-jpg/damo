"""Procedural 2D character rig (skia). Round white head, thick outline, costume layers,
shading + gloss, IK arms, blink/brow/mouth/sweat. Units: character height H = 1.0, y down, origin at feet."""
import math
import skia

OUTLINE = (27, 27, 38)


def col(h, a=255):
    if isinstance(h, tuple):
        return skia.ColorSetARGB(a, *h)
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return skia.ColorSetARGB(a, int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(c1, c2, t):
    a, b = rgb(c1), rgb(c2)
    return "#%02x%02x%02x" % tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def fill(color, a=255, shader=None, blur=0, blend=None):
    p = skia.Paint(AntiAlias=True, Style=skia.Paint.kFill_Style)
    if shader is not None:
        p.setShader(shader)
    else:
        p.setColor(col(color, a))
    if blur:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    if blend is not None:
        p.setBlendMode(blend)
    return p


def stroke(color, w, a=255, cap=skia.Paint.kRound_Cap):
    p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w)
    p.setColor(col(color, a))
    p.setStrokeCap(cap)
    p.setStrokeJoin(skia.Paint.kRound_Join)
    return p


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


# ------------------------------------------------------------------ specs
SPECS = {
    "keeper": dict(coat="#e8b923", coat2="#b88a12", pants="#2f3a4d", shoe="#2a2a2a", hat="sou", hatc="#f0c52a",
                   beard="#f2f2f2", mustache="#e6e6e6", brow="#d9d9d9", kind="keeper"),
    "captain": dict(coat="#27406e", coat2="#172a4c", pants="#1c2233", shoe="#222", hat="cap", hatc="#1f3560",
                    beard=None, mustache="#5a3b22", brow="#5a3b22", kind="captain"),
    "captain2": dict(coat="#6b2a32", coat2="#43161c", pants="#222a38", shoe="#222", hat="cap", hatc="#5b242b",
                     beard="#3a2a20", mustache="#3a2a20", brow="#3a2a20", kind="captain"),
    "captain3": dict(coat="#2f6b57", coat2="#1c4235", pants="#2b2f3a", shoe="#222", hat="cap", hatc="#245345",
                     beard=None, mustache="#a0703a", brow="#a0703a", kind="captain"),
    "general": dict(coat="#1f3a7a", coat2="#132250", pants="#e8e4d8", shoe="#17171c", hat="bicorn", hatc="#15161e",
                    beard=None, mustache="#6b4a2b", brow="#6b4a2b", kind="general"),
    "hussar": dict(coat="#2a4fa0", coat2="#1a3270", pants="#c4283a", shoe="#17171c", hat="shako", hatc="#3b2a22",
                   beard=None, mustache="#2f2118", brow="#2f2118", kind="hussar"),
    "hussar2": dict(coat="#8a2430", coat2="#5a141c", pants="#27345e", shoe="#17171c", hat="shako", hatc="#2b2b34",
                    beard=None, mustache="#a8743a", brow="#a8743a", kind="hussar"),
    "dutch_captain": dict(coat="#2c3250", coat2="#181c30", pants="#2a2a33", shoe="#1c1c20", hat="tricorn", hatc="#1b1b22",
                          beard=None, mustache="#a9a9a9", brow="#a9a9a9", kind="captain"),
    "sailor": dict(coat="#efeadb", coat2="#cfc8b4", pants="#3a3d4d", shoe="#2a2420", hat="knit", hatc="#2f4a7c",
                   beard=None, mustache=None, brow="#4a3a2a", kind="sailor", stripec="#2f4a7c"),
    "sailor2": dict(coat="#efeadb", coat2="#cfc8b4", pants="#4a3a30", shoe="#2a2420", hat="knit", hatc="#a8372c",
                    beard="#6a4a30", mustache="#6a4a30", brow="#4a3a2a", kind="sailor", stripec="#a8372c"),
    "historian": dict(coat="#6a4b8a", coat2="#46305f", pants="#33303c", shoe="#2a2420", hat=None, hatc="#000",
                      beard="#eeeeee", mustache="#e6e6e6", brow="#d8d8d8", kind="scholar", glasses=True),
    "pirate": dict(coat="#8b1e24", coat2="#5e1217", pants="#232027", shoe="#1e1a1a", hat="bandana", hatc="#b02a30",
                   beard=None, mustache="#2b2b2b", brow="#2b2b2b", kind="pirate", stubble=True, patch=True),
}

SH = (-0.145, -0.485)  # left shoulder (screen-left when not flipped); right = mirror
ARM_L = 0.155
HEAD_C = (0.0, -0.665)
HEAD_R = 0.215


def _ik(sx, sy, tx, ty, bend):
    dx, dy = tx - sx, ty - sy
    d = max(1e-4, math.hypot(dx, dy))
    d = min(d, 2 * ARM_L - 0.002)
    L = math.hypot(dx, dy)
    ux, uy = (dx / L, dy / L) if L > 1e-6 else (0.0, 1.0)
    h = math.sqrt(max(0.0, ARM_L ** 2 - (d / 2) ** 2))
    mx, my = sx + ux * d / 2, sy + uy * d / 2
    return (mx - uy * h * bend, my + ux * h * bend), (sx + ux * d, sy + uy * d)


def _teardrop(cx, cy, s):
    p = skia.Path()
    p.moveTo(cx, cy - s * 1.6)
    p.cubicTo(cx + s * 0.2, cy - s * 0.7, cx + s, cy - s * 0.1, cx + s, cy + s * 0.5)
    p.cubicTo(cx + s, cy + s * 1.3, cx - s, cy + s * 1.3, cx - s, cy + s * 0.5)
    p.cubicTo(cx - s, cy - s * 0.1, cx - s * 0.2, cy - s * 0.7, cx, cy - s * 1.6)
    p.close()
    return p


# ------------------------------------------------------------------ pose
def default_pose():
    return dict(tilt=0.0, head_tilt=0.0, bob=0.0, sx=1.0, sy=1.0,
                brow_l=(0.0, 0.0), brow_r=(0.0, 0.0), lid=0.0, look=(0.0, 0.0), pupil=1.0,
                mouth=0.0, smile=0.2, mouth_w=1.0, sweat=0.0, sweat_t=0.0,
                hand_l=(-0.2, -0.21), hand_r=(0.2, -0.21), bend_l=1, bend_r=-1, wet=0.0, lean=0.0)


def draw_character(canvas, spec_name, pose, x, y, H, flip=1, light=None, legs=True):
    """Draw at feet position (x,y), total height H px. light=(hex colour, (dx,dy) direction, strength)."""
    sp = SPECS[spec_name]
    canvas.saveLayer(None, None)
    canvas.save()
    canvas.translate(x, y)
    canvas.scale(flip * H * pose["sx"], H * pose["sy"])
    ow = 0.0155  # outline width (in H units) -> ~thick like refs
    # shadow handled by scene (ground); body sway about hips
    canvas.translate(pose["lean"], 0)
    canvas.save()
    canvas.translate(0, -0.30)
    canvas.rotate(pose["tilt"])
    canvas.translate(0, 0.30)
    if legs:
        _legs(canvas, sp, ow)
    _torso(canvas, sp, pose, ow)
    _arms(canvas, sp, pose, ow)
    canvas.save()
    canvas.translate(0, pose["bob"])
    canvas.translate(HEAD_C[0], HEAD_C[1] + 0.2)
    canvas.rotate(pose["head_tilt"])
    canvas.translate(-HEAD_C[0], -HEAD_C[1] - 0.2)
    _head(canvas, sp, pose, ow)
    canvas.restore()
    canvas.restore()
    canvas.restore()
    # scene light: tint only where the character has pixels (SrcATop), plus gloss already drawn
    if light:
        lc, (dx, dy), st = light
        r = skia.Rect.MakeXYWH(x - H, y - H * 1.2, H * 2, H * 1.4)
        n = math.hypot(dx, dy) or 1
        gx, gy = x - dx / n * H * 0.6, y - H * 0.6 - dy / n * H * 0.6
        sh = skia.GradientShader.MakeLinear([(gx, gy), (gx + dx / n * H * 1.2, gy + dy / n * H * 1.2)],
                                            [col(lc, int(140 * st)), col(lc, 0), col("#05060f", int(55 * st))],
                                            [0, 0.5, 1])
        canvas.drawRect(r, fill(None, shader=sh, blend=skia.BlendMode.kSrcATop))
    canvas.restore()


def _legs(c, sp, ow):
    for sx in (-1, 1):
        x = 0.072 * sx
        p = skia.Path(); p.moveTo(x, -0.24); p.lineTo(x, -0.035)
        c.drawPath(p, stroke(OUTLINE, 0.066 + ow * 2))
        c.drawPath(p, stroke(sp["pants"], 0.066))
        sh = skia.Path(); sh.addOval(skia.Rect.MakeXYWH(x - 0.052 + 0.012 * sx, -0.058, 0.104, 0.062))
        c.drawPath(sh, fill(sp["shoe"])); c.drawPath(sh, stroke(OUTLINE, ow))


def _torso(c, sp, pose, ow):
    rr = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.15, -0.53, 0.15, -0.2), 0.085, 0.085)
    sh = skia.GradientShader.MakeLinear([(0, -0.53), (0, -0.2)], [col(sp["coat"]), col(sp["coat2"])], [0, 1])
    c.drawRRect(rr, fill(None, shader=sh))
    c.save(); c.clipRRect(rr, True)
    k = sp["kind"]
    if k == "keeper":  # raincoat: collar, toggles, seams, belt, sheen
        c.drawLine(0, -0.5, 0, -0.2, stroke("#8f6a0c", 0.008))
        for yy in (-0.44, -0.36, -0.28):
            c.drawLine(-0.012, yy, 0.012, yy, stroke("#5a3f05", 0.022))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.31, 0.16, -0.285), fill("#4a3a1c"))
        c.drawRect(skia.Rect.MakeLTRB(-0.018, -0.318, 0.018, -0.278), fill("#d9b648"))
        c.drawLine(-0.1, -0.5, -0.07, -0.24, stroke("#ffffff", 0.012, 70))
    elif k == "captain":  # double-breasted coat, gold buttons, white shirt V, epaulets
        v = skia.Path(); v.moveTo(-0.045, -0.53); v.lineTo(0, -0.43); v.lineTo(0.045, -0.53); v.close()
        c.drawPath(v, fill("#f3f3f3"))
        for sx in (-1, 1):
            for yy in (-0.42, -0.35, -0.28):
                c.drawCircle(0.06 * sx, yy, 0.0165, fill("#e8c04a")); c.drawCircle(0.06 * sx, yy, 0.0165, stroke(OUTLINE, 0.004))
            c.drawLine(0.15 * sx, -0.515, 0.11 * sx, -0.5, stroke("#e8c04a", 0.03))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.255, 0.16, -0.23), fill("#e8c04a", 200))
    elif k == "pirate":  # striped shirt + open vest
        for i in range(8):
            c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.53 + i * 0.045, 0.16, -0.53 + i * 0.045 + 0.022), fill("#e9e2d0", 230))
        for sx in (-1, 1):
            vv = skia.Path(); vv.moveTo(0.015 * sx, -0.53); vv.lineTo(0.15 * sx, -0.53); vv.lineTo(0.15 * sx, -0.2); vv.lineTo(0.07 * sx, -0.2); vv.close()
            c.drawPath(vv, fill("#1d1a1f")); c.drawPath(vv, stroke(OUTLINE, 0.006))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.29, 0.16, -0.255), fill("#3a2616"))
        c.drawRect(skia.Rect.MakeLTRB(-0.025, -0.296, 0.025, -0.25), fill("#d8b04a"))
    elif k == "general":  # blue coat, white lapels, tricolour sash, gold epaulets
        for sx in (-1, 1):
            lp = skia.Path(); lp.moveTo(0.0, -0.53); lp.lineTo(0.11 * sx, -0.53); lp.lineTo(0.05 * sx, -0.30); lp.close()
            c.drawPath(lp, fill("#f1efe6")); c.drawPath(lp, stroke(OUTLINE, 0.005))
            for yy in (-0.44, -0.37, -0.30):
                c.drawCircle(0.025 * sx, yy, 0.014, fill("#e8c04a"))
            c.drawLine(0.15 * sx, -0.515, 0.10 * sx, -0.49, stroke("#e8c04a", 0.05)); c.drawLine(0.15 * sx, -0.515, 0.10 * sx, -0.49, stroke(OUTLINE, 0.006, 160))
        for i, cc in enumerate(("#2a4fa0", "#f4f4f4", "#c4283a")):  # diagonal sash
            sp_ = skia.Path(); sp_.moveTo(-0.15 + i * 0.045, -0.53); sp_.lineTo(-0.105 + i * 0.045, -0.53); sp_.lineTo(0.15, -0.28 + (2 - i) * 0.0); sp_.lineTo(0.15, -0.2 - 0.0)
            sp_.close()
        for i, cc in enumerate(("#2a4fa0", "#f4f4f4", "#c4283a")):
            c.drawLine(-0.15, -0.5 + i * 0.03, 0.15, -0.22 + i * 0.03, stroke(cc, 0.03))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.26, 0.16, -0.235), fill("#e8c04a", 220))
    elif k == "hussar":  # short jacket with gold frogging
        for yy in (-0.47, -0.40, -0.33, -0.26):
            c.drawLine(-0.12, yy, 0.12, yy, stroke("#f2c744", 0.018))
            for sx in (-1, 1):
                c.drawCircle(0.06 * sx, yy, 0.012, fill("#f2c744"))
        c.drawLine(0, -0.52, 0, -0.2, stroke("#f2c744", 0.01))
        for sx in (-1, 1):
            c.drawRect(skia.Rect.MakeLTRB(0.11 * sx - 0.03, -0.53, 0.11 * sx + 0.03, -0.2), fill("#e0b33a", 70))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.255, 0.16, -0.225), fill("#f2c744", 230))
    elif k == "sailor":  # horizontal stripes, scarf
        for i in range(7):
            c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.52 + i * 0.05, 0.16, -0.52 + i * 0.05 + 0.022), fill(sp["stripec"], 235))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.27, 0.16, -0.24), fill("#5a3f25"))
        sc = skia.Path(); sc.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.1, -0.55, 0.1, -0.49), 0.03, 0.03))
        c.drawPath(sc, fill("#c9a24a")); c.drawPath(sc, stroke(OUTLINE, 0.005))
    elif k == "scholar":  # waistcoat + cravat
        v = skia.Path(); v.moveTo(-0.07, -0.53); v.lineTo(0, -0.36); v.lineTo(0.07, -0.53); v.close()
        c.drawPath(v, fill("#e9dcc0")); c.drawPath(v, stroke(OUTLINE, 0.005))
        for yy in (-0.33, -0.27):
            c.drawCircle(0, yy, 0.012, fill("#d8b04a"))
        for sx in (-1, 1):
            c.drawLine(0.1 * sx, -0.52, 0.1 * sx, -0.22, stroke("#2a1c3a", 0.008, 120))
    elif k == "tabard":  # mail shirt + coloured tabard + emblem + belt
        for i in range(6):
            c.drawLine(-0.16, -0.5 + i * 0.05, 0.16, -0.5 + i * 0.05, stroke("#000000", 0.006, 40))
        tb = skia.Path(); tb.moveTo(-0.09, -0.53); tb.lineTo(0.09, -0.53); tb.lineTo(0.11, -0.2); tb.lineTo(-0.11, -0.2); tb.close()
        c.drawPath(tb, fill(sp["coat"])); c.drawPath(tb, stroke(OUTLINE, 0.006))
        em = sp.get("emblem", "#f2c744")
        c.drawCircle(0, -0.40, 0.045, fill(em)); c.drawCircle(0, -0.40, 0.045, stroke(OUTLINE, 0.006))
        c.drawLine(0, -0.44, 0, -0.36, stroke(sp["coat2"], 0.014)); c.drawLine(-0.04, -0.40, 0.04, -0.40, stroke(sp["coat2"], 0.014))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.285, 0.16, -0.255), fill("#3a2616"))
        c.drawRect(skia.Rect.MakeLTRB(-0.022, -0.29, 0.022, -0.25), fill("#d8b04a"))
        for sx in (-1, 1):
            c.drawCircle(0.14 * sx, -0.5, 0.05, fill("#9aa3b2")); c.drawCircle(0.14 * sx, -0.5, 0.05, stroke(OUTLINE, 0.005))
    elif k == "robe":  # long robe: trim down both sides, sash
        for sx in (-1, 1):
            c.drawRect(skia.Rect.MakeLTRB(0.03 * sx - 0.012, -0.53, 0.03 * sx + 0.012, -0.2), fill(sp.get("trim", "#e8c04a")))
        v = skia.Path(); v.moveTo(-0.05, -0.53); v.quadTo(0, -0.44, 0.05, -0.53); v.close()
        c.drawPath(v, fill(sp["coat2"]))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.30, 0.16, -0.25), fill(sp.get("sash", "#c4283a"))); c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.30, 0.16, -0.25), stroke(OUTLINE, 0.004))
        c.drawCircle(0.0, -0.275, 0.022, fill("#e8c04a"))
    elif k == "cloak":  # watchman's cloak: clasp, collar, lantern belt
        for sx in (-1, 1):
            c.drawLine(0.13 * sx, -0.53, 0.06 * sx, -0.2, stroke("#000000", 0.012, 50))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.53, 0.16, -0.47), fill(sp["coat2"]))
        c.drawCircle(0, -0.48, 0.022, fill("#d8b04a")); c.drawCircle(0, -0.48, 0.022, stroke(OUTLINE, 0.004))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.30, 0.16, -0.27), fill("#2a1c10"))
        c.drawRect(skia.Rect.MakeLTRB(-0.02, -0.305, 0.02, -0.265), fill("#d8b04a"))
        for i in range(4):
            c.drawLine(-0.1 + i * 0.07, -0.42, -0.1 + i * 0.07, -0.33, stroke("#000000", 0.006, 35))
    elif k == "thief":  # dark tunic, cross-strap, guild scarf
        c.drawLine(-0.15, -0.52, 0.15, -0.24, stroke("#3a2616", 0.04)); c.drawLine(-0.15, -0.52, 0.15, -0.24, stroke(OUTLINE, 0.005, 120))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.53, 0.16, -0.48), fill(sp.get("trim", "#7a5ab0")))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.285, 0.16, -0.255), fill("#17171c"))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(0.04, -0.33, 0.12, -0.22), 0.02, 0.02), fill("#6a4a2e")); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(0.04, -0.33, 0.12, -0.22), 0.02, 0.02), stroke(OUTLINE, 0.005))
    elif k == "bandit":  # vest, wide red sash, crossed belts
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.31, 0.16, -0.23), fill(sp.get("sash", "#a8372c"))); c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.31, 0.16, -0.23), stroke(OUTLINE, 0.004))
        for sx in (-1, 1):
            c.drawLine(0.15 * sx, -0.52, -0.1 * sx, -0.3, stroke("#3a2616", 0.032))
            vv = skia.Path(); vv.moveTo(0.015 * sx, -0.53); vv.lineTo(0.15 * sx, -0.53); vv.lineTo(0.15 * sx, -0.31); vv.lineTo(0.06 * sx, -0.31); vv.close()
            c.drawPath(vv, fill(sp["coat2"], 200))
        c.drawCircle(0, -0.4, 0.016, fill("#d8b04a"))
    elif k == "armor":  # plate segments, pauldrons, coloured surcoat strip
        for i in range(6):
            c.drawLine(-0.16, -0.5 + i * 0.05, 0.16, -0.5 + i * 0.05, stroke("#000000", 0.007, 70))
        c.drawRect(skia.Rect.MakeLTRB(-0.045, -0.53, 0.045, -0.2), fill(sp.get("emblem", "#d8b04a"), 230)); c.drawRect(skia.Rect.MakeLTRB(-0.045, -0.53, 0.045, -0.2), stroke(OUTLINE, 0.005))
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.285, 0.16, -0.255), fill("#2a1c10"))
        c.drawLine(-0.1, -0.5, -0.07, -0.26, stroke("#ffffff", 0.012, 60))
        for sx in (-1, 1):
            c.drawCircle(0.145 * sx, -0.505, 0.056, fill(mix(sp["coat"], "#9aa3b2", 0.5))); c.drawCircle(0.145 * sx, -0.505, 0.056, stroke(OUTLINE, 0.006))
    elif k == "apron":  # simple smock + apron + straps
        ap = skia.Path(); ap.moveTo(-0.09, -0.46); ap.lineTo(0.09, -0.46); ap.lineTo(0.12, -0.2); ap.lineTo(-0.12, -0.2); ap.close()
        c.drawPath(ap, fill(sp.get("apron", "#efe8d4"))); c.drawPath(ap, stroke(OUTLINE, 0.005))
        for sx in (-1, 1):
            c.drawLine(0.075 * sx, -0.46, 0.1 * sx, -0.53, stroke(sp.get("apron", "#efe8d4"), 0.02))
        c.drawRect(skia.Rect.MakeLTRB(-0.09, -0.34, 0.09, -0.32), fill("#000000", 30))
    # cloth folds + soft side shade
    for dx in (-0.06, 0.07):
        f = skia.Path(); f.moveTo(dx, -0.4); f.quadTo(dx + 0.02, -0.33, dx - 0.01, -0.24)
        c.drawPath(f, stroke("#000000", 0.007, 40))
    c.restore()
    c.drawRRect(rr, stroke(OUTLINE, ow))
    if sp.get("long"):  # long robe/dress over the legs
        sk = skia.Path(); sk.moveTo(-0.14, -0.30); sk.lineTo(0.14, -0.30); sk.lineTo(0.185, -0.045); sk.quadTo(0, -0.015, -0.185, -0.045); sk.close()
        shs = skia.GradientShader.MakeLinear([(0, -0.3), (0, -0.03)], [col(sp["coat"]), col(sp["coat2"])], [0, 1])
        c.drawPath(sk, fill(None, shader=shs)); c.drawPath(sk, stroke(OUTLINE, ow))
        c.drawLine(-0.18, -0.06, 0.18, -0.06, stroke(sp.get("trim", sp["coat2"]), 0.016))
        c.drawLine(0, -0.28, 0, -0.06, stroke("#000000", 0.006, 50))


def _arms(c, sp, pose, ow):
    for side, key, bend in ((-1, "hand_l", pose["bend_l"]), (1, "hand_r", pose["bend_r"])):
        sx, sy = 0.145 * side, SH[1]
        hx, hy = pose[key]
        (ex, ey), (px, py) = _ik(sx, sy, hx, hy, bend)
        p = skia.Path(); p.moveTo(sx, sy); p.quadTo(ex, ey, px, py)
        c.drawPath(p, stroke(OUTLINE, 0.068 + ow * 2))
        c.drawPath(p, stroke(sp["coat"], 0.068))
        cx, cy = px + (ex - px) * 0.18, py + (ey - py) * 0.18  # cuff
        q = skia.Path(); q.moveTo(px, py); q.lineTo(cx, cy)
        c.drawPath(q, stroke(OUTLINE, 0.07 + ow * 2)); c.drawPath(q, stroke(sp["coat2"], 0.07))
        c.drawCircle(px, py, 0.052, fill("#f6f6f8")); c.drawCircle(px, py, 0.052, stroke(OUTLINE, ow))
        c.drawCircle(px - 0.012, py - 0.014, 0.012, fill("#ffffff"))


def _eye(c, cx, cy, look, lid, pupil, r=0.047):
    e = skia.Path(); e.addCircle(cx, cy, r)
    c.drawPath(e, fill("#ffffff"))
    c.save(); c.clipPath(e, True)
    px, py = cx + look[0] * r * 0.45, cy + look[1] * r * 0.45
    c.drawCircle(px, py, r * 0.46 * pupil, fill("#15151c"))
    c.drawCircle(px - r * 0.12, py - r * 0.14, r * 0.13, fill("#ffffff"))
    if lid > 0:  # upper lid slides down
        top = cy - r + lid * 2 * r
        c.drawRect(skia.Rect.MakeLTRB(cx - r - 0.01, cy - r - 0.02, cx + r + 0.01, top), fill("#e9edf5"))
        c.drawLine(cx - r, top, cx + r, top, stroke(OUTLINE, 0.008, cap=skia.Paint.kButt_Cap))
    c.restore()
    c.drawPath(e, stroke(OUTLINE, 0.0085))


def _head(c, sp, pose, ow):
    cx, cy = HEAD_C
    r = HEAD_R
    # hat back layer (sou'wester back brim) first
    if sp["hat"] == "sou":
        b = skia.Path(); b.moveTo(cx - r * 0.85, cy - r * 0.2); b.quadTo(cx, cy + r * 0.62, cx + r * 0.85, cy - r * 0.2); b.lineTo(cx + r * 0.75, cy - r * 0.55); b.lineTo(cx - r * 0.75, cy - r * 0.55); b.close()
        c.drawPath(b, fill(sp["hatc"])); c.drawPath(b, stroke(OUTLINE, ow))
    # head
    sh = skia.GradientShader.MakeRadial((cx - 0.05, cy - 0.06), r * 1.35, [col("#ffffff"), col("#f2f4fa"), col("#cfd6e6")], [0, 0.55, 1])
    c.drawCircle(cx, cy, r, fill(None, shader=sh))
    # soft cheek/shade at bottom + wet sheen
    c.save(); hp = skia.Path(); hp.addCircle(cx, cy, r); c.clipPath(hp, True)
    c.drawOval(skia.Rect.MakeXYWH(cx - r, cy + r * 0.45, 2 * r, r), fill("#9aa6c4", 55, blur=0.02))
    c.restore()
    c.drawCircle(cx, cy, r, stroke(OUTLINE, ow * 1.15))
    # gloss highlight
    g = skia.Path(); g.addOval(skia.Rect.MakeXYWH(cx - r * 0.62, cy - r * 0.78, r * 0.5, r * 0.26))
    c.save(); c.translate(cx - r * 0.38, cy - r * 0.65); c.rotate(-32); c.translate(-(cx - r * 0.38), -(cy - r * 0.65))
    c.drawPath(g, fill("#ffffff", 190)); c.restore()

    # beard (under mouth, over chin)
    if sp.get("beard"):
        b = skia.Path(); b.moveTo(cx - r * 0.93, cy + r * 0.05)
        b.cubicTo(cx - r * 0.95, cy + r * 0.8, cx - r * 0.4, cy + r * 1.22, cx, cy + r * 1.24)
        b.cubicTo(cx + r * 0.4, cy + r * 1.22, cx + r * 0.95, cy + r * 0.8, cx + r * 0.93, cy + r * 0.05)
        b.cubicTo(cx + r * 0.6, cy + r * 0.38, cx - r * 0.6, cy + r * 0.38, cx - r * 0.93, cy + r * 0.05); b.close()
        c.drawPath(b, fill(sp["beard"])); c.drawPath(b, stroke(OUTLINE, ow))
        for i in range(5):
            xx = cx + (i - 2) * r * 0.28
            f = skia.Path(); f.moveTo(xx, cy + r * 0.55); f.quadTo(xx + 0.01, cy + r * 0.85, xx - 0.005, cy + r * 1.12)
            c.drawPath(f, stroke("#000000", 0.005, 35))
    if sp.get("stubble"):
        for i in range(34):
            a = (i * 2.399) % 6.283
            rr = r * (0.55 + 0.4 * ((i * 0.618) % 1))
            px, py = cx + math.cos(a) * rr * 0.9, cy + r * 0.35 + abs(math.sin(a)) * rr * 0.55
            c.drawCircle(px, py, 0.0035, fill("#333344", 160))

    # eyes
    lid = pose["lid"]
    ex = r * 0.38
    ey = cy + r * 0.02
    _eye(c, cx - ex, ey, pose["look"], lid, pose["pupil"])
    _eye(c, cx + ex, ey, pose["look"], lid, pose["pupil"])
    if sp.get("glasses"):
        for sx in (-1, 1):
            c.drawCircle(cx + sx * ex, ey, 0.062, stroke("#3a2a18", 0.009))
        c.drawLine(cx - ex + 0.062, ey, cx + ex - 0.062, ey, stroke("#3a2a18", 0.008))
        for sx in (-1, 1):
            c.drawLine(cx + sx * (ex + 0.062), ey, cx + sx * r * 0.98, ey - 0.01, stroke("#3a2a18", 0.007))
        g1 = skia.Path(); g1.moveTo(cx - ex - 0.03, ey - 0.03); g1.lineTo(cx - ex + 0.0, ey - 0.052)
        c.drawPath(g1, stroke("#ffffff", 0.007, 200))
    if sp.get("patch"):
        c.drawLine(cx - r * 0.95, cy - r * 0.42, cx + ex * 1.0, cy - r * 0.12, stroke("#15151c", 0.012))
        pe = skia.Path(); pe.addOval(skia.Rect.MakeXYWH(cx + ex - 0.058, ey - 0.052, 0.116, 0.1))
        c.drawPath(pe, fill("#15151c"))
    # brows
    bw = 0.017 if sp.get("beard") or sp["kind"] == "pirate" else 0.011
    for side, key in ((-1, "brow_l"), (1, "brow_r")):
        raise_, ang = pose[key]
        bx, by = cx + side * ex, ey - 0.082 - raise_
        c.save(); c.translate(bx, by); c.rotate(-ang * side)
        c.drawLine(-0.043, 0, 0.043, 0, stroke(sp["brow"], bw))
        if bw > 0.012:
            c.drawLine(-0.043, 0, 0.043, 0, stroke(OUTLINE, 0.004, 120))
        c.restore()
    # mustache
    if sp.get("mustache"):
        m = skia.Path(); m.moveTo(cx, cy + r * 0.3)
        m.cubicTo(cx - r * 0.2, cy + r * 0.2, cx - r * 0.55, cy + r * 0.22, cx - r * 0.62, cy + r * 0.46)
        m.cubicTo(cx - r * 0.35, cy + r * 0.4, cx - r * 0.12, cy + r * 0.45, cx, cy + r * 0.38)
        m.cubicTo(cx + r * 0.12, cy + r * 0.45, cx + r * 0.35, cy + r * 0.4, cx + r * 0.62, cy + r * 0.46)
        m.cubicTo(cx + r * 0.55, cy + r * 0.22, cx + r * 0.2, cy + r * 0.2, cx, cy + r * 0.3); m.close()
        mouth_dy = r * 0.2
        c.drawPath(m, fill(sp["mustache"])); c.drawPath(m, stroke(OUTLINE, ow * 0.8))
    # mouth (below mustache)
    _mouth(c, cx, cy + r * 0.6, pose, sp)
    # sweat
    if pose["sweat"] > 0.02:
        for k in range(2):
            ph = (pose["sweat_t"] * 0.9 + k * 0.5) % 1.0
            dy = -r * 0.5 + ph * r * 1.3
            a = int(255 * min(1, pose["sweat"]) * (1 - ph ** 3))
            tx = cx + r * (0.72 if k == 0 else -0.78)
            tdp = _teardrop(tx, cy + dy, 0.022 + 0.008 * k)
            c.drawPath(tdp, fill("#8fd6ff", a)); c.drawPath(tdp, stroke(OUTLINE, 0.005, a))
    if sp.get("mask"):  # cloth over nose + mouth: only the eyes show
        m = skia.Path(); m.moveTo(cx - r * 0.97, cy + r * 0.06); m.quadTo(cx, cy + r * 0.28, cx + r * 0.97, cy + r * 0.06)
        m.cubicTo(cx + r * 0.95, cy + r * 0.8, cx + r * 0.4, cy + r * 1.12, cx, cy + r * 1.1)
        m.cubicTo(cx - r * 0.4, cy + r * 1.12, cx - r * 0.95, cy + r * 0.8, cx - r * 0.97, cy + r * 0.06); m.close()
        c.drawPath(m, fill(sp["mask"])); c.drawPath(m, stroke(OUTLINE, ow))
        c.drawLine(cx - r * 0.7, cy + r * 0.42, cx + r * 0.7, cy + r * 0.46, stroke("#000000", 0.006, 45))
        c.drawLine(cx - r * 0.5, cy + r * 0.12, cx + r * 0.5, cy + r * 0.14, stroke("#ffffff", 0.008, 50))
    # hat (front layer)
    _hat(c, sp, cx, cy, r, ow, pose)


def _mouth(c, cx, cy, pose, sp):
    o = max(0.0, min(1.0, pose["mouth"]))
    sm = pose["smile"]
    hw = 0.052 * pose["mouth_w"] * (1 - 0.25 * o)
    mh = 0.085 * o
    corner = cy - sm * 0.028
    up_mid = cy - mh * 0.45 + (sm * 0.012 if sm > 0 else sm * 0.02)
    lo_mid = cy + mh * 0.55 + (sm * 0.03 if sm > 0 else sm * 0.01)
    up_c, lo_c = 2 * up_mid - corner, 2 * lo_mid - corner
    p = skia.Path(); p.moveTo(cx - hw, corner); p.quadTo(cx, up_c, cx + hw, corner); p.quadTo(cx, lo_c, cx - hw, corner); p.close()
    if o > 0.06:
        c.drawPath(p, fill("#4a1018"))
        c.save(); c.clipPath(p, True)
        c.drawOval(skia.Rect.MakeXYWH(cx - hw * 0.6, lo_mid - mh * 0.25, hw * 1.2, mh * 0.6), fill("#d9566b"))
        if sm > 0.3 and o > 0.15:
            c.drawRect(skia.Rect.MakeXYWH(cx - hw * 0.8, up_mid, hw * 1.6, mh * 0.25), fill("#ffffff", 235))
        c.restore()
    c.drawPath(p, stroke(OUTLINE, 0.0085))


def _hat(c, sp, cx, cy, r, ow, pose):
    h = sp["hat"]
    by = cy - r * 0.5  # hat edge sits above the brows
    if h == "sou":  # sou'wester: dome, rolled front brim, sheen
        d = skia.Path(); d.moveTo(cx - r * 1.0, by)
        d.cubicTo(cx - r * 1.08, cy - r * 1.42, cx + r * 1.08, cy - r * 1.42, cx + r * 1.0, by)
        d.quadTo(cx, by + r * 0.2, cx - r * 1.0, by); d.close()
        sh = skia.GradientShader.MakeLinear([(cx, cy - r * 1.35), (cx, by)], [col(mix(sp["hatc"], "#ffffff", 0.4)), col(sp["hatc"]), col(sp["coat2"])], [0, 0.55, 1])
        c.drawPath(d, fill(None, shader=sh)); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawLine(cx - r * 0.6, cy - r * 1.1, cx - r * 0.25, cy - r * 1.2, stroke("#ffffff", 0.016, 170))
    elif h == "cap":  # captain's cap: dome, white band, visor, badge
        d = skia.Path(); d.moveTo(cx - r * 0.98, by - r * 0.05)
        d.cubicTo(cx - r * 1.02, cy - r * 1.4, cx + r * 1.02, cy - r * 1.4, cx + r * 0.98, by - r * 0.05); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        band = skia.Rect.MakeLTRB(cx - r * 0.99, by - r * 0.27, cx + r * 0.99, by - r * 0.02)
        c.drawRect(band, fill("#f1f1f1")); c.drawRect(band, stroke(OUTLINE, ow * 0.8))
        v = skia.Path(); v.moveTo(cx - r * 0.75, by - r * 0.02); v.quadTo(cx, by + r * 0.3, cx + r * 0.75, by - r * 0.02); v.quadTo(cx, by + r * 0.06, cx - r * 0.75, by - r * 0.02)
        c.drawPath(v, fill("#161616")); c.drawPath(v, stroke(OUTLINE, ow * 0.8))
        c.drawCircle(cx, by - r * 0.15, 0.026, fill("#e8c04a")); c.drawCircle(cx, by - r * 0.15, 0.026, stroke(OUTLINE, 0.005))
        c.drawLine(cx - r * 0.55, cy - r * 1.1, cx - r * 0.2, cy - r * 1.2, stroke("#ffffff", 0.014, 110))
    elif h == "bandana":
        d = skia.Path(); d.moveTo(cx - r * 0.99, by + r * 0.05)
        d.cubicTo(cx - r * 1.04, cy - r * 1.3, cx + r * 1.04, cy - r * 1.3, cx + r * 0.99, by + r * 0.05)
        d.quadTo(cx, by - r * 0.12, cx - r * 0.99, by + r * 0.05); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        for i in range(6):
            c.drawCircle(cx + (i - 2.5) * r * 0.33, cy - r * (0.85 + 0.1 * ((i * 7) % 3) * 0.5), 0.011, fill("#f3e9d2"))
        kn = skia.Path(); kn.moveTo(cx + r * 0.95, by); kn.lineTo(cx + r * 1.4, by + r * 0.22); kn.lineTo(cx + r * 1.32, by - r * 0.16); kn.close()
        c.drawPath(kn, fill(sp["hatc"])); c.drawPath(kn, stroke(OUTLINE, ow))
    elif h == "bicorn":  # wide black crescent, gold edge, tricolour cockade
        d = skia.Path(); d.moveTo(cx - r * 1.45, by - r * 0.1)
        d.cubicTo(cx - r * 1.1, cy - r * 1.55, cx + r * 1.1, cy - r * 1.55, cx + r * 1.45, by - r * 0.1)
        d.quadTo(cx, by + r * 0.05, cx - r * 1.45, by - r * 0.1); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke("#e8c04a", ow * 1.6)); c.drawPath(d, stroke(OUTLINE, ow * 0.6))
        for i, cc in enumerate(("#2a4fa0", "#f4f4f4", "#c4283a")):
            c.drawCircle(cx + r * 1.1, by - r * 0.2, 0.03 - i * 0.009, fill(cc))
        c.drawLine(cx - r * 0.7, cy - r * 1.25, cx - r * 0.25, cy - r * 1.4, stroke("#ffffff", 0.012, 90))
    elif h == "shako":  # tall cylinder hat with plume, badge, chin strap
        d = skia.Path(); d.moveTo(cx - r * 0.85, by + r * 0.02); d.lineTo(cx - r * 0.72, cy - r * 1.75)
        d.quadTo(cx, cy - r * 1.9, cx + r * 0.72, cy - r * 1.75); d.lineTo(cx + r * 0.85, by + r * 0.02)
        d.quadTo(cx, by + r * 0.14, cx - r * 0.85, by + r * 0.02); d.close()
        sh = skia.GradientShader.MakeLinear([(cx - r, 0), (cx + r, 0)], [col(mix(sp["hatc"], "#ffffff", 0.18)), col(sp["hatc"]), col(mix(sp["hatc"], "#000000", 0.4))], [0, 0.5, 1])
        c.drawPath(d, fill(None, shader=sh)); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawLine(cx - r * 0.82, by - r * 0.02, cx + r * 0.82, by - r * 0.02, stroke("#e8c04a", 0.02))
        c.drawCircle(cx, cy - r * 1.05, 0.03, fill("#e8c04a")); c.drawCircle(cx, cy - r * 1.05, 0.03, stroke(OUTLINE, 0.004))
        pl = skia.Path(); pl.moveTo(cx + r * 0.1, cy - r * 1.8); pl.quadTo(cx + r * 0.45, cy - r * 2.5, cx + r * 0.05, cy - r * 2.7)
        pl.quadTo(cx - r * 0.1, cy - r * 2.3, cx + r * 0.1, cy - r * 1.8)
        c.drawPath(pl, fill("#d03030")); c.drawPath(pl, stroke(OUTLINE, ow * 0.8))
        c.drawLine(cx - r * 0.55, cy - r * 1.5, cx - r * 0.5, cy - r * 1.1, stroke("#ffffff", 0.012, 80))
    elif h == "tricorn":  # three-cornered hat, gold braid
        d = skia.Path(); d.moveTo(cx - r * 1.35, by + r * 0.05); d.lineTo(cx - r * 0.6, cy - r * 1.35); d.lineTo(cx + r * 0.6, cy - r * 1.35)
        d.lineTo(cx + r * 1.35, by + r * 0.05); d.quadTo(cx, by + r * 0.2, cx - r * 1.35, by + r * 0.05); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke("#e8c04a", ow * 1.4)); c.drawPath(d, stroke(OUTLINE, ow * 0.6))
        c.drawCircle(cx, by - r * 0.2, 0.026, fill("#e8c04a"))
    elif h == "knit":  # woolly cap with folded cuff + pom
        d = skia.Path(); d.moveTo(cx - r * 0.97, by + r * 0.02)
        d.cubicTo(cx - r * 1.0, cy - r * 1.5, cx + r * 1.0, cy - r * 1.5, cx + r * 0.97, by + r * 0.02); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        for i in range(5):
            c.drawLine(cx - r * 0.7 + i * r * 0.35, cy - r * 1.1, cx - r * 0.7 + i * r * 0.35, by - r * 0.3, stroke("#000000", 0.006, 50))
        cuff = skia.Rect.MakeLTRB(cx - r * 1.0, by - r * 0.22, cx + r * 1.0, by + r * 0.06)
        c.drawRRect(skia.RRect.MakeRectXY(cuff, 0.02, 0.02), fill(mix(sp["hatc"], "#ffffff", 0.25)))
        c.drawRRect(skia.RRect.MakeRectXY(cuff, 0.02, 0.02), stroke(OUTLINE, ow))
        c.drawCircle(cx + r * 0.1, cy - r * 1.42, 0.034, fill("#f1efe6")); c.drawCircle(cx + r * 0.1, cy - r * 1.42, 0.034, stroke(OUTLINE, 0.006))
    elif h == "helmet":  # kettle helmet: dome + wide brim + rivets
        d = skia.Path(); d.moveTo(cx - r * 0.95, by + r * 0.05)
        d.cubicTo(cx - r * 1.0, cy - r * 1.45, cx + r * 1.0, cy - r * 1.45, cx + r * 0.95, by + r * 0.05); d.close()
        sh = skia.GradientShader.MakeLinear([(cx - r, 0), (cx + r, 0)], [col(mix(sp["hatc"], "#ffffff", 0.45)), col(sp["hatc"]), col(mix(sp["hatc"], "#000000", 0.45))], [0, 0.45, 1])
        c.drawPath(d, fill(None, shader=sh)); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        br = skia.Rect.MakeLTRB(cx - r * 1.32, by - r * 0.08, cx + r * 1.32, by + r * 0.2)
        c.drawOval(br, fill(mix(sp["hatc"], "#000000", 0.2))); c.drawOval(br, stroke(OUTLINE, ow))
        c.drawLine(cx, cy - r * 1.35, cx, by - r * 0.05, stroke(OUTLINE, ow * 0.7, 140))
        for i in (-2, -1, 1, 2):
            c.drawCircle(cx + i * r * 0.32, by + r * 0.06, 0.011, fill("#e8e8ee"))
    elif h == "plume":  # open helm with nasal bar and optional crest
        if sp.get("plume"):
            pl = skia.Path(); pl.moveTo(cx - r * 0.2, cy - r * 1.3); pl.cubicTo(cx - r * 0.1, cy - r * 2.2, cx + r * 0.9, cy - r * 2.4, cx + r * 1.55, cy - r * 1.7)
            pl.cubicTo(cx + r * 1.0, cy - r * 1.75, cx + r * 0.75, cy - r * 1.5, cx + r * 0.5, cy - r * 1.25); pl.close()
            c.drawPath(pl, fill(sp["plume"])); c.drawPath(pl, stroke(OUTLINE, ow))
            for i in range(4):
                c.drawLine(cx + r * (0.1 + i * 0.3), cy - r * (1.75 - i * 0.05), cx + r * (0.2 + i * 0.28), cy - r * 1.35, stroke("#000000", 0.006, 60))
        d = skia.Path(); d.moveTo(cx - r * 0.98, by + r * 0.55)
        d.lineTo(cx - r * 0.98, by); d.cubicTo(cx - r * 1.0, cy - r * 1.4, cx + r * 1.0, cy - r * 1.4, cx + r * 0.98, by); d.lineTo(cx + r * 0.98, by + r * 0.55)
        d.lineTo(cx + r * 0.8, by + r * 0.55); d.lineTo(cx + r * 0.8, by + r * 0.1); d.lineTo(cx - r * 0.8, by + r * 0.1); d.lineTo(cx - r * 0.8, by + r * 0.55); d.close()
        sh = skia.GradientShader.MakeLinear([(cx - r, 0), (cx + r, 0)], [col(mix(sp["hatc"], "#ffffff", 0.4)), col(sp["hatc"]), col(mix(sp["hatc"], "#000000", 0.4))], [0, 0.45, 1])
        c.drawPath(d, fill(None, shader=sh)); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawLine(cx, by + r * 0.08, cx, cy + r * 0.2, stroke(sp["hatc"], 0.026)); c.drawLine(cx, by + r * 0.08, cx, cy + r * 0.2, stroke(OUTLINE, 0.005))
        c.drawLine(cx - r * 0.5, cy - r * 1.1, cx - r * 0.2, cy - r * 1.25, stroke("#ffffff", 0.012, 110))
    elif h == "spike":  # raider helm: dome with spike and cheek flaps
        d = skia.Path(); d.moveTo(cx - r * 0.98, by + r * 0.35)
        d.lineTo(cx - r * 0.98, by); d.cubicTo(cx - r * 0.9, cy - r * 1.4, cx - r * 0.2, cy - r * 1.6, cx, cy - r * 1.75)
        d.cubicTo(cx + r * 0.2, cy - r * 1.6, cx + r * 0.9, cy - r * 1.4, cx + r * 0.98, by); d.lineTo(cx + r * 0.98, by + r * 0.35); d.lineTo(cx + r * 0.75, by + r * 0.12); d.lineTo(cx - r * 0.75, by + r * 0.12); d.close()
        sh = skia.GradientShader.MakeLinear([(cx - r, 0), (cx + r, 0)], [col(mix(sp["hatc"], "#ffffff", 0.35)), col(sp["hatc"]), col(mix(sp["hatc"], "#000000", 0.5))], [0, 0.45, 1])
        c.drawPath(d, fill(None, shader=sh)); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawLine(cx, cy - r * 1.75, cx, cy - r * 2.2, stroke("#9aa3b2", 0.02)); c.drawLine(cx, cy - r * 1.75, cx, cy - r * 2.2, stroke(OUTLINE, 0.005))
        c.drawLine(cx - r * 0.95, by + r * 0.02, cx + r * 0.95, by + r * 0.02, stroke("#8a8f9c", 0.016))
    elif h == "hood":  # hood: ring around the face + pointed cowl
        out = skia.Path(); out.addCircle(cx, cy - r * 0.05, r * 1.2)
        out.moveTo(cx - r * 0.6, cy - r * 1.05); out.quadTo(cx - r * 0.2, cy - r * 1.8, cx + r * 0.7, cy - r * 1.75); out.quadTo(cx + r * 0.55, cy - r * 1.4, cx + r * 0.7, cy - r * 1.0); out.close()
        ring = skia.Path(); ring.addCircle(cx, cy - r * 0.05, r * 1.2)
        inner = skia.Path(); inner.addCircle(cx, cy + r * 0.04, r * 0.9)
        ring.addPath(inner); ring.setFillType(skia.PathFillType.kEvenOdd)
        c.drawPath(ring, fill(sp["hatc"])); c.drawPath(ring, stroke(OUTLINE, ow))
        tip = skia.Path(); tip.moveTo(cx - r * 0.5, cy - r * 1.1); tip.quadTo(cx - r * 0.1, cy - r * 1.9, cx + r * 0.8, cy - r * 1.8); tip.quadTo(cx + r * 0.5, cy - r * 1.45, cx + r * 0.62, cy - r * 1.05); tip.close()
        c.drawPath(tip, fill(sp["hatc"])); c.drawPath(tip, stroke(OUTLINE, ow))
        c.drawLine(cx - r * 0.9, cy - r * 0.7, cx - r * 0.6, cy - r * 1.0, stroke("#ffffff", 0.01, 50))
    elif h == "turban":  # wound turban with gem
        d = skia.Path(); d.moveTo(cx - r * 1.05, by + r * 0.12)
        d.cubicTo(cx - r * 1.2, cy - r * 1.7, cx + r * 1.2, cy - r * 1.7, cx + r * 1.05, by + r * 0.12)
        d.quadTo(cx, by + r * 0.0, cx - r * 1.05, by + r * 0.12); d.close()
        sh = skia.GradientShader.MakeLinear([(cx, cy - r * 1.7), (cx, by)], [col(mix(sp["hatc"], "#ffffff", 0.3)), col(sp["hatc"]), col(mix(sp["hatc"], "#000000", 0.3))], [0, 0.5, 1])
        c.drawPath(d, fill(None, shader=sh)); c.drawPath(d, stroke(OUTLINE, ow * 1.15))
        c.save(); c.clipPath(d, True)
        for i in range(5):
            yy = by - r * 0.12 - i * r * 0.3
            w_ = skia.Path(); w_.moveTo(cx - r * 1.3, yy + r * 0.35); w_.quadTo(cx, yy - r * 0.2, cx + r * 1.3, yy + r * 0.05)
            c.drawPath(w_, stroke(OUTLINE, 0.007, 130)); w2 = skia.Path(); w2.moveTo(cx - r * 1.3, yy + r * 0.29); w2.quadTo(cx, yy - r * 0.26, cx + r * 1.3, yy - r * 0.01)
            c.drawPath(w2, stroke("#ffffff", 0.006, 90))
        c.restore()
        c.drawCircle(cx, by - r * 0.1, 0.026, fill(sp.get("gem", "#2fb0a0"))); c.drawCircle(cx, by - r * 0.1, 0.026, stroke(OUTLINE, 0.005))
        c.drawCircle(cx - 0.006, by - r * 0.1 - 0.006, 0.007, fill("#ffffff", 200))
    elif h == "fez":  # fez with tassel
        d = skia.Path(); d.moveTo(cx - r * 0.78, by + r * 0.05); d.lineTo(cx - r * 0.6, cy - r * 1.45)
        d.quadTo(cx, cy - r * 1.55, cx + r * 0.6, cy - r * 1.45); d.lineTo(cx + r * 0.78, by + r * 0.05); d.quadTo(cx, by + r * 0.14, cx - r * 0.78, by + r * 0.05); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawLine(cx - r * 0.8, by + r * 0.0, cx + r * 0.8, by + r * 0.0, stroke(mix(sp["hatc"], "#000000", 0.35), 0.016))
        c.drawLine(cx + r * 0.1, cy - r * 1.5, cx + r * 0.95, cy - r * 1.1, stroke("#17171c", 0.01)); c.drawCircle(cx + r * 0.95, cy - r * 1.0, 0.018, fill("#e8c04a"))
        c.drawLine(cx - r * 0.5, cy - r * 1.3, cx - r * 0.42, cy - r * 0.95, stroke("#ffffff", 0.01, 80))
    elif h == "feltbrim":  # old watchman's felt hat: wide brim, soft crown
        br = skia.Rect.MakeLTRB(cx - r * 1.5, by - r * 0.1, cx + r * 1.5, by + r * 0.28)
        c.drawOval(br, fill(mix(sp["hatc"], "#000000", 0.25))); c.drawOval(br, stroke(OUTLINE, ow))
        d = skia.Path(); d.moveTo(cx - r * 0.85, by + r * 0.05)
        d.cubicTo(cx - r * 0.9, cy - r * 1.55, cx + r * 0.9, cy - r * 1.55, cx + r * 0.85, by + r * 0.05); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawRect(skia.Rect.MakeLTRB(cx - r * 0.86, by - r * 0.22, cx + r * 0.86, by + r * 0.03), fill("#17171c")); c.drawCircle(cx + r * 0.3, by - r * 0.1, 0.02, fill("#d8b04a"))
        c.drawLine(cx - r * 0.5, cy - r * 1.2, cx - r * 0.2, cy - r * 1.3, stroke("#ffffff", 0.01, 80))
    elif h == "council":  # floppy beret with gold band and feather
        d = skia.Path(); d.moveTo(cx - r * 1.05, by + r * 0.08)
        d.cubicTo(cx - r * 1.5, cy - r * 1.55, cx + r * 0.9, cy - r * 1.9, cx + r * 1.5, cy - r * 1.05); d.quadTo(cx + r * 1.2, by + r * 0.05, cx + r * 1.05, by + r * 0.08)
        d.quadTo(cx, by + r * 0.2, cx - r * 1.05, by + r * 0.08); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawLine(cx - r * 1.04, by + r * 0.06, cx + r * 1.06, by + r * 0.06, stroke("#e8c04a", 0.03))
        fe = skia.Path(); fe.moveTo(cx + r * 0.6, cy - r * 1.35); fe.quadTo(cx + r * 1.6, cy - r * 2.3, cx + r * 1.9, cy - r * 1.4); fe.quadTo(cx + r * 1.2, cy - r * 1.7, cx + r * 0.6, cy - r * 1.35)
        c.drawPath(fe, fill("#efe8d4")); c.drawPath(fe, stroke(OUTLINE, ow * 0.8))
    elif h == "scarf":  # headscarf tied under the chin with a knot
        d = skia.Path(); d.moveTo(cx - r * 1.0, cy + r * 0.45)
        d.cubicTo(cx - r * 1.25, cy - r * 1.4, cx + r * 1.25, cy - r * 1.4, cx + r * 1.0, cy + r * 0.45)
        d.cubicTo(cx + r * 0.95, cy + r * 0.0, cx + r * 0.8, cy - r * 0.55, cx, cy - r * 0.6)
        d.cubicTo(cx - r * 0.8, cy - r * 0.55, cx - r * 0.95, cy + r * 0.0, cx - r * 1.0, cy + r * 0.45); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        for i in range(7):
            c.drawCircle(cx + math.cos(i * 0.9) * r * 0.8, cy - r * 0.9 - abs(math.sin(i * 0.9)) * r * 0.3 + (i % 2) * 0.03, 0.01, fill(mix(sp["hatc"], "#ffffff", 0.7)))
        kn = skia.Path(); kn.moveTo(cx + r * 0.9, cy + r * 0.5); kn.lineTo(cx + r * 1.4, cy + r * 0.35); kn.lineTo(cx + r * 1.25, cy + r * 0.85); kn.close()
        c.drawPath(kn, fill(sp["hatc"])); c.drawPath(kn, stroke(OUTLINE, ow * 0.8))

def _sp(**k):
    base = dict(shoe="#1c1c20", beard=None, mustache=None, brow="#3a2a20", hat=None, hatc="#000")
    base.update(k); return base


SPECS.update({
    "tomas": _sp(coat="#6b4f2f", coat2="#47321c", pants="#2d2a30", shoe="#2a2420", hat="feltbrim", hatc="#3a3026", beard="#ececec", mustache="#dcdcdc", brow="#d0d0d0", kind="cloak"),
    "guard": _sp(coat="#3d5a8c", coat2="#2a3f66", pants="#2b2b35", hat="helmet", hatc="#9aa3b2", mustache="#5a3b22", brow="#5a3b22", kind="tabard", emblem="#f2c744"),
    "guard2": _sp(coat="#9a2a30", coat2="#6a181c", pants="#2b2b35", hat="helmet", hatc="#8a909e", mustache="#a8743a", brow="#a8743a", kind="tabard", emblem="#f1efe6"),
    "thief": _sp(coat="#2e2f3e", coat2="#1b1c28", pants="#232330", shoe="#17171c", hat="hood", hatc="#2a2b3a", mask="#4a4a5e", kind="thief", trim="#7a5ab0"),
    "thief2": _sp(coat="#25382f", coat2="#16241d", pants="#1e2622", shoe="#17171c", hat="hood", hatc="#24362c", mask="#3e5a4a", kind="thief", trim="#e0a830"),
    "thief3": _sp(coat="#3a2a2a", coat2="#241818", pants="#241c1c", shoe="#17171c", hat="hood", hatc="#3a2424", mask="#5a3a3a", kind="thief", trim="#d8d8e0"),
    "councilor": _sp(coat="#7a1f2b", coat2="#4d121a", pants="#222", hat="council", hatc="#2b2438", mustache="#9a9a9a", beard="#bdbdbd", brow="#9a9a9a", kind="robe", long=True, trim="#e8c04a", sash="#e8c04a"),
    "wife": _sp(coat="#b0674a", coat2="#8a4a3a", pants="#4a3a30", hat="scarf", hatc="#e8dcc0", brow="#6b4a2b", kind="apron", long=True, trim="#e8dcc0"),
    "idris": _sp(coat="#2f4a8c", coat2="#1f3068", pants="#2a2a33", hat="turban", hatc="#f2ead6", gem="#2fb0a0", beard=None, mustache="#1b1b22", brow="#1b1b22", kind="robe", long=True, trim="#e8c04a", sash="#c4283a"),
    "accountant": _sp(coat="#2f6b57", coat2="#1c4235", pants="#2b2f3a", hat="fez", hatc="#b02a30", mustache="#4a3a2a", brow="#4a3a2a", kind="scholar", glasses=True),
    "bandit": _sp(coat="#8a4a2a", coat2="#5a2e18", pants="#3a2a22", hat="turban", hatc="#a8372c", mask="#7a2a24", kind="bandit", gem="#e8c04a", sash="#a8372c"),
    "bandit2": _sp(coat="#5a6a3a", coat2="#3a4624", pants="#3a3a2a", hat="turban", hatc="#d8b04a", mask="#a8883a", kind="bandit", gem="#c4283a", sash="#2f4a8c"),
    "bandit3": _sp(coat="#6a3a5a", coat2="#44243a", pants="#2a2430", hat="turban", hatc="#2f6b8a", mask="#254a60", kind="bandit", gem="#f2c744", sash="#d8b04a"),
    "chief": _sp(coat="#7a2a1c", coat2="#4d180f", pants="#241a16", hat="turban", hatc="#1f1f28", mask="#1f1f28", kind="bandit", gem="#c4283a", sash="#e8c04a", patch=True),
    "raider": _sp(coat="#2a2c3a", coat2="#15161f", pants="#17171c", shoe="#0e0e12", hat="spike", hatc="#3a3d4a", mask="#15151c", kind="armor", emblem="#8a1c1c"),
    "raider2": _sp(coat="#3a2a2a", coat2="#1c1414", pants="#1a1414", shoe="#0e0e12", hat="spike", hatc="#4a2a2a", mask="#24181a", kind="armor", emblem="#c4a030"),
    "warlord": _sp(coat="#1c1d28", coat2="#0e0e14", pants="#101016", shoe="#0e0e12", hat="spike", hatc="#2a2c38", mask="#8a1c1c", kind="armor", emblem="#c4283a", mustache=None, brow="#c4a030"),
    "cguard": _sp(coat="#d8c8a0", coat2="#b8a880", pants="#4a3a2a", hat="turban", hatc="#2f4a8c", gem="#e8c04a", mustache="#2f2118", brow="#2f2118", kind="tabard", emblem="#2f4a8c"),
    "commander": _sp(coat="#2f6b57", coat2="#1c4235", pants="#2a2a33", hat="plume", hatc="#9aa3b2", beard="#5a3b22", mustache="#5a3b22", brow="#5a3b22", kind="armor", emblem="#f1efe6"),
    "general_e": _sp(coat="#6a1a1a", coat2="#3a0e0e", pants="#1c1c22", shoe="#0e0e12", hat="plume", hatc="#d8b04a", plume="#c4283a", mustache="#3a2a20", brow="#3a2a20", kind="armor", emblem="#d8b04a"),
    "soldier_e": _sp(coat="#7a2a2a", coat2="#4a1414", pants="#2a2024", hat="helmet", hatc="#7a808c", mustache="#4a3a2a", brow="#4a3a2a", kind="armor", emblem="#8a8f9c"),
    "soldier_e2": _sp(coat="#5a1c1c", coat2="#340c0c", pants="#241c20", hat="helmet", hatc="#6a707c", mustache="#a8743a", brow="#a8743a", kind="armor", emblem="#8a8f9c"),
    "citizen_m": _sp(coat="#8a6a3a", coat2="#5e4624", pants="#3a3026", hat="feltbrim", hatc="#6a4a2e", mustache="#4a3a2a", brow="#4a3a2a", kind="apron"),
    "citizen_w": _sp(coat="#a8556a", coat2="#7a3a4c", pants="#3a2a30", hat="scarf", hatc="#e8dcc0", brow="#4a3a2a", kind="apron", long=True, trim="#e8dcc0"),
    "citizen_w2": _sp(coat="#4a7a8a", coat2="#2e5260", pants="#2a3a40", hat="scarf", hatc="#b0603a", brow="#4a3a2a", kind="apron", long=True, trim="#b0603a"),
    "elder": _sp(coat="#6a6a72", coat2="#46464e", pants="#33333a", hat=None, beard="#eeeeee", mustache="#e6e6e6", brow="#d8d8d8", kind="apron"),
    "kid": _sp(coat="#c8a03a", coat2="#8a6a1c", pants="#3a3a4a", hat="knit", hatc="#2f4a7c", brow="#4a3a2a", kind="apron"),
})

SPECS.update({
    "merchant2": _sp(coat="#3a7a4a", coat2="#235030", pants="#2a2a33", hat="turban", hatc="#e08a2a", gem="#c4283a", beard="#3a2a1c", mustache="#3a2a1c", brow="#3a2a1c", kind="robe", long=True, trim="#e8c04a", sash="#efe8d4"),
    "merchant3": _sp(coat="#6a5a8a", coat2="#463a62", pants="#2a2a33", hat="fez", hatc="#7a2a2a", mustache="#8a8a8a", beard="#9a9a9a", brow="#8a8a8a", kind="robe", long=True, trim="#efe8d4", sash="#2f4a8c"),
})
