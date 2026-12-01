"""T-series cast: new hats / torsos / shades patched onto rig.py (import once)."""
import math
import skia
import rig
from rig import col, fill, stroke, mix, OUTLINE, SPECS, _sp

_old_hat, _old_torso, _old_head = rig._hat, rig._torso, rig._head


def _hat(c, sp, cx, cy, r, ow, pose):
    h = sp["hat"]
    by = cy - r * 0.5
    if h == "hardhat":
        d = skia.Path(); d.moveTo(cx - r * 1.0, by + r * 0.05)
        d.cubicTo(cx - r * 1.05, cy - r * 1.5, cx + r * 1.05, cy - r * 1.5, cx + r * 1.0, by + r * 0.05); d.close()
        sh = skia.GradientShader.MakeLinear([(cx, cy - r * 1.4), (cx, by)], [col(mix(sp["hatc"], "#ffffff", 0.35)), col(sp["hatc"])], [0, 1])
        c.drawPath(d, fill(None, shader=sh)); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawLine(cx, cy - r * 1.38, cx, by - r * 0.02, stroke(mix(sp["hatc"], "#000000", 0.25), 0.02))
        br = skia.Rect.MakeLTRB(cx - r * 1.12, by - r * 0.02, cx + r * 1.12, by + r * 0.16)
        c.drawRRect(skia.RRect.MakeRectXY(br, 0.05, 0.05), fill(mix(sp["hatc"], "#000000", 0.12))); c.drawRRect(skia.RRect.MakeRectXY(br, 0.05, 0.05), stroke(OUTLINE, ow))
        c.drawLine(cx - r * 0.6, cy - r * 1.1, cx - r * 0.25, cy - r * 1.26, stroke("#ffffff", 0.014, 150))
    elif h == "flatcap":
        d = skia.Path(); d.moveTo(cx - r * 1.0, by + r * 0.1)
        d.cubicTo(cx - r * 1.1, cy - r * 1.28, cx + r * 0.7, cy - r * 1.42, cx + r * 1.12, by + r * 0.1)
        d.quadTo(cx, by + r * 0.24, cx - r * 1.0, by + r * 0.1); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        for k in range(4):
            c.drawLine(cx - r * 0.7 + k * r * 0.4, by - r * 0.05, cx - r * 0.5 + k * r * 0.5, cy - r * 1.18, stroke(mix(sp["hatc"], "#000000", 0.25), 0.008, 140))
        v = skia.Path(); v.moveTo(cx + r * 0.2, by + r * 0.14); v.quadTo(cx + r * 1.1, by + r * 0.42, cx + r * 1.5, by + r * 0.2); v.quadTo(cx + r * 1.0, by + r * 0.12, cx + r * 0.2, by + r * 0.08); v.close()
        c.drawPath(v, fill(mix(sp["hatc"], "#000000", 0.3))); c.drawPath(v, stroke(OUTLINE, ow * 0.9))
    elif h == "boater":
        br = skia.Rect.MakeLTRB(cx - r * 1.45, by - r * 0.04, cx + r * 1.45, by + r * 0.3)
        c.drawOval(br, fill("#f0dca0")); c.drawOval(br, stroke(OUTLINE, ow))
        d = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(cx - r * 0.8, cy - r * 1.4, cx + r * 0.8, by + r * 0.08), 0.05, 0.05)
        c.drawRRect(d, fill("#f6e6b0")); c.drawRRect(d, stroke(OUTLINE, ow * 1.1))
        c.drawRect(skia.Rect.MakeLTRB(cx - r * 0.8, by - r * 0.3, cx + r * 0.8, by + r * 0.0), fill(sp["hatc"]))
        c.drawRRect(d, stroke(OUTLINE, ow * 0.6))
    elif h == "goggles":
        d = skia.Path(); d.moveTo(cx - r * 1.0, by + r * 0.1)
        d.cubicTo(cx - r * 1.1, cy - r * 1.45, cx + r * 1.1, cy - r * 1.45, cx + r * 1.0, by + r * 0.1); d.close()
        c.drawPath(d, fill(sp["hatc"])); c.drawPath(d, stroke(OUTLINE, ow * 1.1))
        c.drawRect(skia.Rect.MakeLTRB(cx - r * 1.0, by - r * 0.12, cx + r * 1.0, by + r * 0.02), fill("#2a2a34"))
        c.drawLine(cx, cy - r * 1.4, cx, by - r * 0.12, stroke("#ffffff", 0.07 * r * 3, 230)); c.drawLine(cx - r * 0.55, cy - r * 1.2, cx - r * 0.2, cy - r * 1.34, stroke("#ffffff", 0.014, 170))
        for sx in (-1, 1):
            c.drawCircle(cx + sx * r * 0.42, by - r * 0.09, r * 0.28, fill("#7ad8ff", 230)); c.drawCircle(cx + sx * r * 0.42, by - r * 0.09, r * 0.28, stroke(OUTLINE, ow * 0.9))
            c.drawLine(cx + sx * r * 0.32, by - r * 0.2, cx + sx * r * 0.2, by - r * 0.1, stroke("#ffffff", 0.01, 200))
    else:
        _old_hat(c, sp, cx, cy, r, ow, pose)


def _torso(c, sp, pose, ow):
    _old_torso(c, sp, pose, ow)
    k = sp["kind"]
    if k not in ("vest", "suit", "overall", "waist", "jump", "tailor", "mayorsuit"):
        return
    rr = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.15, -0.53, 0.15, -0.2), 0.085, 0.085)
    c.save(); c.clipRRect(rr, True)
    if k == "vest":  # hi-vis vest with reflective stripes
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.53, 0.16, -0.2), fill(sp.get("trim", "#ff8a1c")))
        for yy in (-0.43, -0.31):
            c.drawRect(skia.Rect.MakeLTRB(-0.16, yy, 0.16, yy + 0.035), fill("#f4f0d0"))
        c.drawLine(0, -0.53, 0, -0.2, stroke(OUTLINE, 0.006, 160))
    elif k == "suit":  # shirt + tie + lapels
        v = skia.Path(); v.moveTo(-0.055, -0.53); v.lineTo(0, -0.38); v.lineTo(0.055, -0.53); v.close()
        c.drawPath(v, fill("#f6f6f6"))
        t = skia.Path(); t.moveTo(-0.014, -0.5); t.lineTo(0.014, -0.5); t.lineTo(0.022, -0.34); t.lineTo(0, -0.30); t.lineTo(-0.022, -0.34); t.close()
        c.drawPath(t, fill(sp.get("tie", "#d8352a"))); c.drawPath(t, stroke(OUTLINE, 0.004))
        for sx in (-1, 1):
            lp = skia.Path(); lp.moveTo(0.03 * sx, -0.53); lp.lineTo(0.12 * sx, -0.53); lp.lineTo(0.05 * sx, -0.33); lp.close()
            c.drawPath(lp, fill(mix(sp["coat"], "#000000", 0.15))); c.drawPath(lp, stroke(OUTLINE, 0.004))
            c.drawCircle(0.06 * sx, -0.27, 0.012, fill("#e8c04a"))
    elif k == "overall":  # dungarees over a shirt
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.53, 0.16, -0.2), fill(sp.get("shirt", "#f2efe4")))
        bib = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.09, -0.46, 0.09, -0.2), 0.02, 0.02)
        c.drawRRect(bib, fill(sp["coat"])); c.drawRRect(bib, stroke(OUTLINE, 0.005))
        for sx in (-1, 1):
            c.drawLine(0.075 * sx, -0.46, 0.105 * sx, -0.53, stroke(sp["coat"], 0.024))
        c.drawRect(skia.Rect.MakeLTRB(-0.05, -0.38, 0.05, -0.33), fill(mix(sp["coat"], "#000000", 0.2)))
    elif k == "waist":  # waistcoat over white shirt
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.53, 0.16, -0.2), fill("#f2efe4"))
        for sx in (-1, 1):
            w = skia.Path(); w.moveTo(0.0, -0.53); w.lineTo(0.15 * sx, -0.53); w.lineTo(0.15 * sx, -0.2); w.lineTo(0.0, -0.2); w.close()
            c.drawPath(w, fill(sp["coat"])); c.drawPath(w, stroke(OUTLINE, 0.005))
        for yy in (-0.44, -0.36, -0.28):
            c.drawCircle(0.0, yy, 0.012, fill("#e8c04a"))
    elif k == "jump":  # skydiver jumpsuit: harness straps, buckle, zip, patch
        c.drawLine(0, -0.53, 0, -0.2, stroke(mix(sp["coat"], "#000000", 0.35), 0.008))
        for sx in (-1, 1):
            c.drawLine(0.085 * sx, -0.53, -0.02 * sx, -0.22, stroke("#1b1b26", 0.03)); c.drawLine(0.085 * sx, -0.53, -0.02 * sx, -0.22, stroke("#3a3a4a", 0.02))
        c.drawLine(-0.1, -0.38, 0.1, -0.38, stroke("#1b1b26", 0.026)); c.drawRect(skia.Rect.MakeLTRB(-0.024, -0.405, 0.024, -0.355), fill("#ffd23a")); c.drawRect(skia.Rect.MakeLTRB(-0.024, -0.405, 0.024, -0.355), stroke(OUTLINE, 0.005))
        c.drawCircle(-0.1, -0.47, 0.026, fill("#ffffff")); c.drawCircle(-0.1, -0.47, 0.026, stroke(OUTLINE, 0.005)); c.drawCircle(-0.1, -0.47, 0.012, fill("#d8352a"))
        for sx in (-1, 1): c.drawRect(skia.Rect.MakeLTRB(0.06 * sx - 0.035, -0.29, 0.06 * sx + 0.035, -0.23), fill(mix(sp["coat"], "#000000", 0.18))); c.drawRect(skia.Rect.MakeLTRB(0.06 * sx - 0.035, -0.29, 0.06 * sx + 0.035, -0.23), stroke(OUTLINE, 0.004))
    elif k == "tailor":  # shirt + apron + measuring tape round the neck
        c.drawRect(skia.Rect.MakeLTRB(-0.16, -0.53, 0.16, -0.2), fill("#f6f2e6"))
        bib = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-0.11, -0.45, 0.11, -0.2), 0.02, 0.02); c.drawRRect(bib, fill(sp["coat"])); c.drawRRect(bib, stroke(OUTLINE, 0.005))
        c.drawRect(skia.Rect.MakeLTRB(-0.07, -0.37, 0.07, -0.29), fill(mix(sp["coat"], "#000000", 0.2))); c.drawRect(skia.Rect.MakeLTRB(-0.07, -0.37, 0.07, -0.29), stroke(OUTLINE, 0.004))
        for sx in (-1, 1):
            c.drawLine(0.05 * sx, -0.53, 0.07 * sx, -0.3, stroke(OUTLINE, 0.04)); c.drawLine(0.05 * sx, -0.53, 0.07 * sx, -0.3, stroke("#ffd23a", 0.03))
            for q in range(5): c.drawLine(0.05 * sx + 0.004 * q * sx, -0.5 + q * 0.04, 0.05 * sx + 0.02 * sx, -0.5 + q * 0.04, stroke(OUTLINE, 0.003))
        c.drawLine(-0.05, -0.53, 0.05, -0.53, stroke("#ffd23a", 0.03))
    elif k == "mayorsuit":  # suit + diagonal sash + medal
        v = skia.Path(); v.moveTo(-0.055, -0.53); v.lineTo(0, -0.38); v.lineTo(0.055, -0.53); v.close(); c.drawPath(v, fill("#f6f6f6"))
        for sx in (-1, 1):
            lp = skia.Path(); lp.moveTo(0.03 * sx, -0.53); lp.lineTo(0.12 * sx, -0.53); lp.lineTo(0.05 * sx, -0.33); lp.close(); c.drawPath(lp, fill(mix(sp["coat"], "#000000", 0.15))); c.drawPath(lp, stroke(OUTLINE, 0.004))
        c.drawLine(-0.12, -0.52, 0.12, -0.24, stroke(OUTLINE, 0.056)); c.drawLine(-0.12, -0.52, 0.12, -0.24, stroke("#ffd23a", 0.042)); c.drawLine(-0.12, -0.52, 0.12, -0.24, stroke("#2a8ad8", 0.012))
        c.drawCircle(0.05, -0.33, 0.034, fill("#ffe45e")); c.drawCircle(0.05, -0.33, 0.034, stroke(OUTLINE, 0.006)); c.drawCircle(0.05, -0.33, 0.014, fill("#d8352a"))
    c.restore()
    c.drawRRect(rr, stroke(OUTLINE, ow))


def _head(c, sp, pose, ow):
    _old_head(c, sp, pose, ow)
    if sp.get("shades"):
        cx, cy = rig.HEAD_C; r = rig.HEAD_R; ex = r * 0.38; ey = cy + r * 0.02
        for sx in (-1, 1):
            rr = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(cx + sx * ex - 0.075, ey - 0.05, cx + sx * ex + 0.075, ey + 0.05), 0.03, 0.03)
            c.drawRRect(rr, fill("#0d0d14")); c.drawRRect(rr, stroke(OUTLINE, 0.006))
            c.drawLine(cx + sx * ex - 0.05, ey - 0.03, cx + sx * ex - 0.015, ey - 0.012, stroke("#ffffff", 0.008, 190))
        c.drawLine(cx - ex + 0.075, ey - 0.01, cx + ex - 0.075, ey - 0.01, stroke(OUTLINE, 0.01))


rig._hat, rig._torso, rig._head = _hat, _torso, _head

SPECS.update({
    # recurring cast
    "boss": _sp(coat="#5c6a3a", coat2="#3a4624", pants="#3a3226", shoe="#2a2420", hat="flatcap", hatc="#8a6238", beard=None, mustache="#c8c8c8", brow="#c8c8c8", kind="waist"),
    "mayor": _sp(coat="#b82a3a", coat2="#7a1522", pants="#2a2a33", hat="boater", hatc="#b82a3a", beard=None, mustache="#f0f0f0", brow="#e0e0e0", kind="mayorsuit"),
    "rival": _sp(coat="#2a8a9a", coat2="#17606e", pants="#243040", shoe="#17171c", hat=None, kind="suit", tie="#f4f0d0", shades=True, brow="#2a2a2a"),
    "rival2": _sp(coat="#d84a3a", coat2="#9a2a1e", pants="#243040", shoe="#17171c", hat="hardhat", hatc="#f4f0d0", kind="vest", trim="#d84a3a", brow="#3a2a20"),
    "rival3": _sp(coat="#d84a3a", coat2="#9a2a1e", pants="#243040", shoe="#17171c", hat="hardhat", hatc="#f4f0d0", kind="vest", trim="#e8643a", brow="#3a2a20", mustache="#3a2a20"),
    # heroes (one per story)
    "hero1": _sp(coat="#2a6ad0", coat2="#1a3f8a", pants="#2a3a5a", shoe="#2a2420", hat="hardhat", hatc="#ffd23a", kind="vest", trim="#ff8a1c", brow="#4a3320"),
    "hero2": _sp(coat="#2a8a6a", coat2="#1a5a44", pants="#3a3a4a", shoe="#2a2420", hat="flatcap", hatc="#2a4a8a", kind="overall", shirt="#f2efe4", brow="#4a3320"),
    "hero3": _sp(coat="#3a6ac0", coat2="#24428a", pants="#2a2a33", shoe="#2a2420", hat="hardhat", hatc="#f6f6f6", kind="overall", shirt="#7ab8f0", glasses=True, brow="#4a3320"),
    "hero4": _sp(coat="#2a4a8a", coat2="#17305a", pants="#3a3a4a", shoe="#2a2420", hat="knit", hatc="#d8352a", kind="overall", shirt="#f2efe4", brow="#4a3320"),
    "hero5": _sp(coat="#ff8a1c", coat2="#d4600a", pants="#ff8a1c", shoe="#2a2420", hat="goggles", hatc="#ff4a3a", kind="jump", brow="#4a3320"),
    # rival crew workers
    "crew_b": _sp(coat="#2a6ad0", coat2="#1a3f8a", pants="#2a3a5a", hat="goggles", hatc="#4aa8ff", kind="jump"),
    "crew_r": _sp(coat="#d84a3a", coat2="#9a2a1e", pants="#3a2a2a", hat="goggles", hatc="#ff6a5a", kind="jump"),
    "boss_b": _sp(coat="#5c6a3a", coat2="#3a4624", pants="#3a3226", shoe="#2a2420", hat=None, mustache="#c8c8c8", brow="#c8c8c8", kind="waist"),
    "boss_r": _sp(coat="#8a2a3a", coat2="#5a1522", pants="#3a2a2a", shoe="#2a2420", hat="flatcap", hatc="#3a3a4a", mustache="#2a2a2a", brow="#2a2a2a", kind="waist"),
    "boss_f": _sp(coat="#8a4a8a", coat2="#5a2a5a", pants="#3a3226", shoe="#2a2420", hat="flatcap", hatc="#4a3a6a", glasses=True, kind="tailor", brow="#4a3a2a"),
    "diner": _sp(coat="#8a5ac0", coat2="#5a3a8a", pants="#2a2a33", kind="suit", tie="#4ac0d0"),
    "diner2": _sp(coat="#c04a8a", coat2="#8a2a5a", pants="#2a2a33", hat="scarf", hatc="#f0d0a0", kind="apron", long=True, trim="#f0d0a0"),
    "driver": _sp(coat="#4a8a4a", coat2="#2a5a2a", pants="#2a2a33", hat="flatcap", hatc="#3a3a4a", kind="overall", shirt="#f2efe4"),
})
