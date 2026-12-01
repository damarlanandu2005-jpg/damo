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
    # cloth folds + soft side shade
    for dx in (-0.06, 0.07):
        f = skia.Path(); f.moveTo(dx, -0.4); f.quadTo(dx + 0.02, -0.33, dx - 0.01, -0.24)
        c.drawPath(f, stroke("#000000", 0.007, 40))
    c.restore()
    c.drawRRect(rr, stroke(OUTLINE, ow))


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
