"""Story-agnostic renderer for the fiction Shorts.
  python engine.py <story_module> <audio_dir> <out.mp4>
  python engine.py <story_module> <audio_dir> --still <t> <out.png>
A story module provides: make_shots(tl, B) -> list of shots (using the Builder B), CARDS, RED, DISPLAY (word -> caption text), SKIP."""
import importlib, json, math, os, subprocess, sys
import skia

sys.path.insert(0, os.path.dirname(__file__))
import render as R
import render_story as RS
import scenes as SC
import scenes2 as S2
import scenes3 as S3
from rig import col, fill, stroke, default_pose, draw_character, smooth, SPECS, OUTLINE
from horse import draw_horse, rider_leg

W, H, FPS = 720, 1280, 30
CHAR, HMAX = RS.CHAR, RS.HMAX
state, Actor = R.state, R.Actor
R.ARMS.update(dict(
    listen=dict(hand_l=(-0.2, -0.22), hand_r=(0.22, -0.64)),
    shh=dict(hand_l=(-0.2, -0.22), hand_r=(0.05, -0.60)),
    finger=dict(hand_l=(-0.2, -0.22), hand_r=(0.20, -0.82)),
    reach=dict(hand_l=(-0.2, -0.22), hand_r=(0.30, -0.40)),
    watch=dict(hand_l=(-0.2, -0.22), hand_r=(0.12, -0.45)),
    carry=dict(hand_l=(-0.16, -0.62), hand_r=(0.16, -0.62)),
    cough=dict(hand_l=(-0.2, -0.22), hand_r=(0.06, -0.58)),
    raise_=dict(hand_l=(-0.30, -0.95), hand_r=(0.30, -0.95)),
    swordup=dict(hand_l=(-0.2, -0.22), hand_r=(0.26, -0.95)),
    pull=dict(hand_l=(-0.12, -0.62), hand_r=(0.12, -0.50)),
    paint=dict(hand_l=(-0.2, -0.22), hand_r=(0.34, -0.62)),
))
cold = RS.cold; warm = RS.warm; dusk = RS.dusk; dawn = RS.dawn
moon_l = ("#a8c0ff", (-1, -0.3), 0.7)
FONTS = RS.FONTS
ENV = []


def front_actor(a):
    """draw an actor in the front layer (after occluders such as tables)"""
    def draw(c, t, gt, f):
        env = ENV[min(len(ENV) - 1, int(gt * FPS))] if ENV else 0.0
        c.drawOval(skia.Rect.MakeXYWH(a.x - a.h * 0.28, a.y - a.h * 0.03, a.h * 0.56, a.h * 0.07), fill("#000000", 95, blur=a.h * 0.02))
        draw_character(c, a.spec, a.pose(t, gt, env), a.x, a.y, a.h, a.flip, a.light)
    return draw


def A(spec, x, y, h, expr="neutral", arms="down", seed=1, light=None, keys=None, flip=1, talk=None, **kw):
    ks = keys or [(0, state(expr, arms, **kw), False)]
    a = Actor(spec, x, min(y, 1260), min(h * CHAR, HMAX), ks, flip=flip, seed=seed, light=light)
    if talk:
        a.talk = True; a.win = talk
    return a


def real_h(h):
    return min(h * CHAR, HMAX)


def hand_xy(a, arms, side="r"):
    hx, hy = R.ARMS[arms]["hand_" + side]
    return a.x + a.flip * hx * a.h, a.y + hy * a.h


def holds(a, arms, fn, side="r"):
    """front-layer prop drawn at the actor's hand; fn(c, x, y, HH, t)"""
    def draw(c, t, gt, f):
        x, y = hand_xy(a, arms, side)
        fn(c, x, y, a.h, gt)
    return draw


def walker(spec, x0, x1, y, h, expr="neutral", arms="down", seed=1, light=None, speed=2.3, delay=0.0, end=1.0, carry=None, flip=None, bob=0.014, hold=None, fade=False):
    """character that walks from x0 to x1 over the shot (f = progress). carry(c, x, y, HH, t) draws a prop at hand."""
    HH = real_h(h); sp = SPECS[spec]
    ac = Actor(spec, 0, 0, 1, [(0, state(expr, arms), False)], seed=seed)
    fl = flip if flip else (1 if x1 >= x0 else -1)

    def draw(c, t, gt, f):
        ff = max(0.0, min(1.0, (f - delay) / max(1e-3, end - delay)))
        X = x0 + (x1 - x0) * ff
        moving = 1.0 if 0 < ff < 1 and x1 != x0 else 0.0
        step = math.sin(2 * math.pi * speed * gt + seed)
        lift = abs(step) * bob * HH * moving
        c.drawOval(skia.Rect.MakeXYWH(X - HH * 0.28, y - HH * 0.03, HH * 0.56, HH * 0.07), fill("#000000", 90, blur=HH * 0.02))
        for sx in (-1, 1):
            ang = 0.5 * step * sx * moving
            hx, hy = X + 0.072 * sx * HH, y - lift - 0.24 * HH
            fx, fy = hx + math.sin(ang) * 0.205 * HH, hy + math.cos(ang) * 0.205 * HH
            fy = min(fy, y - 0.0)
            c.drawLine(hx, hy, fx, fy, stroke(OUTLINE, 0.097 * HH)); c.drawLine(hx, hy, fx, fy, stroke(sp["pants"], 0.066 * HH))
            c.drawOval(skia.Rect.MakeXYWH(fx - 0.052 * HH + 0.012 * sx * HH * 0.5, fy - 0.045 * HH, 0.104 * HH, 0.062 * HH), fill(sp["shoe"])); c.drawOval(skia.Rect.MakeXYWH(fx - 0.052 * HH, fy - 0.045 * HH, 0.104 * HH, 0.062 * HH), stroke(OUTLINE, 0.0155 * HH))
        draw_character(c, spec, ac.pose(t, gt, 0.0), X, y - lift, HH, fl, light, legs=False)
        if carry:
            carry(c, X + fl * 0.12 * HH, y - lift - 0.45 * HH, HH, gt)
    return draw


def rider_x(spec, x0, x1, y, L, **kw):
    return RS.rider(spec, x0, x1, y, L, **kw)


def ring_waves(x, y, color="#ffe9a8", n=3, r1=520, period=1.1, a=170, width=9):
    def draw(c, t, gt, f):
        for k in range(n):
            ph = ((t / period) + k / n) % 1.0
            c.drawCircle(x, y, 40 + ph * r1, stroke(color, width * (1 - ph * 0.6), int(a * (1 - ph))))
    return draw


def exclaim(x, y, size=1.0, delay=0.0, txt="!", color="#ffe45e"):
    def draw(c, t, gt, f):
        k = smooth((t - delay) / 0.18)
        if k > 0:
            S2.draw_text(c, txt, x, y - 12 * math.sin(t * 4) * 0.4, FONTS["big"], color, 24, size * (0.6 + 0.4 * k), True)
    return draw


def label(txt, y=200, color="#e8c04a"):
    def draw(c, t, gt, f):
        a = smooth(t / 0.25)
        if a <= 0:
            return
        fnt = FONTS["small"]; w = min(640, fnt.measureText(txt) * 0.95 + 70)
        r = skia.Rect.MakeXYWH(360 - w / 2, y - 52, w, 82)
        c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), fill("#0b1020", int(215 * a))); c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), stroke(color, 4, int(255 * a)))
        S2.draw_text(c, txt, 360, y + 4, fnt, "#ffffff", 7, min(1.0, (w - 50) / max(1, fnt.measureText(txt))), False)
    return draw


def tint_overlay(color, a, blend=skia.BlendMode.kSrcOver, ramp=0.0):
    def draw(c, t, gt, f):
        k = a if not ramp else a * smooth(t / ramp)
        c.drawRect(skia.Rect.MakeWH(W, H), fill(color, int(k), blend=blend))
    return draw


def flash(t0=0.0, dur=0.25, color="#ffffff", a=200):
    def draw(c, t, gt, f):
        k = 1 - (t - t0) / dur
        if 0 < k <= 1:
            c.drawRect(skia.Rect.MakeWH(W, H), fill(color, int(a * k)))
    return draw


def world_fx(fn):
    """world-space helper to be drawn BEFORE actors (use as extras)"""
    return fn


def dust(x, y, w=400, n=10, seed=0, a=110, color="#d8b888"):
    def draw(c, t, gt, f):
        import random as _r
        r = _r.Random(seed)
        for k in range(n):
            ph = ((gt * 0.5) + r.random()) % 1.0
            px = x + r.uniform(-w / 2, w / 2) + ph * 120; py = y - ph * 120 + r.uniform(-20, 20)
            c.drawOval(skia.Rect.MakeXYWH(px - 60 * (0.5 + ph), py - 30 * (0.5 + ph), 120 * (0.5 + ph), 60 * (0.5 + ph)), fill(color, int(a * (1 - ph)), blur=18))
    return draw


def pocket_watch(c, x, y, HH, t):
    s = HH / 600
    c.drawLine(x, y, x - 10 * s, y + 70 * s, stroke(OUTLINE, 8 * s)); c.drawLine(x, y, x - 10 * s, y + 70 * s, stroke("#d8b04a", 4 * s))
    c.drawCircle(x, y, 30 * s, fill("#efe8d4")); c.drawCircle(x, y, 30 * s, stroke("#d8b04a", 9 * s)); c.drawCircle(x, y, 30 * s, stroke(OUTLINE, 3 * s))
    c.drawLine(x, y, x + 14 * s * math.sin(t * 2), y - 14 * s * math.cos(t * 2), stroke(OUTLINE, 4 * s)); c.drawLine(x, y, x + 20 * s * math.sin(t * 24), y - 20 * s * math.cos(t * 24), stroke("#c4283a", 3 * s))


def lantern_prop(c, x, y, HH, t):
    s = HH / 600
    c.drawLine(x, y - 34 * s, x, y - 4 * s, stroke(OUTLINE, 6 * s))
    S3.lantern(c, x, y + 26 * s, 1.4 * s * 1.3, "#ffcf7a", 220, 230)


def coin_purse(c, x, y, HH, t):
    s = HH / 600
    c.drawOval(skia.Rect.MakeXYWH(x - 26 * s, y - 20 * s, 52 * s, 52 * s), fill("#7a5a32")); c.drawOval(skia.Rect.MakeXYWH(x - 26 * s, y - 20 * s, 52 * s, 52 * s), stroke(OUTLINE, 5 * s))
    c.drawLine(x - 12 * s, y - 20 * s, x + 12 * s, y - 20 * s, stroke("#d8b04a", 6 * s))


def crate_prop(c, x, y, HH, t):
    s = HH / 520
    S3.crate(c, x, y + 40 * s, 0.9 * s, "x")


def sack_prop(c, x, y, HH, t):
    S3.sack(c, x, y + 50 * HH / 600, 0.7 * HH / 600)


def sword_prop(c, x, y, HH, t):
    S3.sword(c, x, y, HH / 320, 0.15)


def scimitar_prop(c, x, y, HH, t):
    S3.scimitar(c, x, y, HH / 320, 0.15)


def spear_prop(c, x, y, HH, t):
    s = HH / 600
    c.drawLine(x, y + 120 * s, x, y - 260 * s, stroke(OUTLINE, 11 * s)); c.drawLine(x, y + 120 * s, x, y - 260 * s, stroke("#8a5a32", 6 * s))
    S3.poly(c, [(x - 12 * s, y - 250 * s), (x, y - 310 * s), (x + 12 * s, y - 250 * s)], "#c8ccd8", 4)


def brush_prop(c, x, y, HH, t):
    s = HH / 600
    c.drawLine(x, y, x + 30 * s, y - 70 * s, stroke(OUTLINE, 9 * s)); c.drawLine(x, y, x + 30 * s, y - 70 * s, stroke("#8a5a32", 5 * s))
    c.drawOval(skia.Rect.MakeXYWH(x - 11 * s, y - 14 * s, 24 * s, 30 * s), fill("#c4182a")); c.drawOval(skia.Rect.MakeXYWH(x - 11 * s, y - 14 * s, 24 * s, 30 * s), stroke(OUTLINE, 3 * s))


def bucket_prop(c, x, y, HH, t):
    S3.paint_bucket(c, x, y + 60 * HH / 600, 0.9 * HH / 600)


def ledger_prop(c, x, y, HH, t):
    S3.treasure_ledger(c, x, y, 0.38 * HH / 600 * 1.6, t)


def bowl_prop(c, x, y, HH, t):
    s = HH / 600
    p = skia.Path(); p.moveTo(x - 36 * s, y - 14 * s); p.lineTo(x + 36 * s, y - 14 * s); p.quadTo(x + 30 * s, y + 34 * s, x, y + 36 * s); p.quadTo(x - 30 * s, y + 34 * s, x - 36 * s, y - 14 * s); p.close()
    c.drawPath(p, fill("#8a6a4a")); c.drawPath(p, stroke(OUTLINE, 5 * s))


def scroll_prop(c, x, y, HH, t):
    s = HH / 600
    S3.rr(c, x - 40 * s, y - 26 * s, x + 40 * s, y + 26 * s, "#efe8d4", 8 * s, 4)
    for k in range(3):
        c.drawLine(x - 26 * s, y - 12 * s + k * 12 * s, x + 26 * s, y - 12 * s + k * 12 * s, stroke("#3a2a14", 3 * s, 200))


# ------------------------------------------------------------------ cards
def draw_card_shot(c, t, d, cd):
    S2.card_bg(c, t, cd["style"])
    f = smooth(t / (d * 0.7)) if cd.get("count") else 1.0
    txt = cd["big"] if not cd.get("count") else str(int(round(cd["count"] * f)))
    if cd.get("fmt") and cd.get("count"):
        txt = cd["fmt"](int(round(cd["count"] * f)))
    pop = 1 + 0.16 * max(0.0, 1 - t / 0.12) ** 2
    font = FONTS[cd.get("bigfont", "big")]
    if cd.get("icon"):
        cd["icon"](c, t, f)
    yb = cd.get("y", 600)
    fit = min(1.0, 640 / max(1, font.measureText(txt)))
    S2.draw_text(c, txt, 360, yb, font, "#ffffff", 26, pop * fit)
    S2.draw_text(c, cd["small"], 360, yb + 140, FONTS["txt"], cd.get("smallcol", "#ffe45e"), 14, min(1.0, 640 / max(1, FONTS["txt"].measureText(cd["small"]))))


class Builder:
    def __init__(self, tl):
        self.tl = tl; self.L = {l["id"]: l for l in tl["lines"]}; self.wd = tl["words"]; self.sh = []

    def T(self, line, w=0):
        l = self.L[line]
        return l["start"] if w == 0 else self.wd[l["w0"] + w]["start"]

    def add(self, line, w, scene=None, cm=None, actors=(), extras=(), card=None, blur=0, vig=True, front=(), overlay=(), snow=False):
        t0 = 0.0 if not self.sh else self.T(line, w)
        self.sh.append(dict(t0=t0, scene=scene, cam=cm or RS.cam(1.0), actors=list(actors), extras=list(extras), front=list(front), overlay=list(overlay), card=card, blur=blur, vig=vig, snow=snow))

    def done(self):
        for i, s in enumerate(self.sh):
            s["t1"] = self.sh[i + 1]["t0"] if i + 1 < len(self.sh) else self.tl["duration"]
        return self.sh


cam = RS.cam


def render_frame(surface, M, tl, env, shots, fonts, T):
    c = surface.getCanvas()
    sh = shots[-1]
    for s in shots:
        if s["t0"] <= T < s["t1"]:
            sh = s; break
    t = T - sh["t0"]; d = sh["t1"] - sh["t0"]
    c.clear(skia.ColorBLACK)
    if sh["card"]:
        draw_card_shot(c, t, d, M.CARDS[sh["card"]] if isinstance(sh["card"], str) else sh["card"])
    else:
        z, cx, cy, rot = RS.cam_at(sh["cam"], t / d, t)
        z *= 1 + 0.025 * max(0.0, 1 - t / 0.12) ** 2
        c.save(); c.translate(W / 2, H / 2); c.rotate(rot); c.scale(z, z); c.translate(-cx, -cy)
        if sh["blur"]:
            bp = skia.Paint(); bp.setImageFilter(skia.ImageFilters.Blur(sh["blur"] * 0.6, sh["blur"] * 0.6))
            c.saveLayer(None, bp); sh["scene"](c, t); c.restore()
        else:
            sh["scene"](c, t)
        for ex in sh["extras"]:
            ex(c, t, T, t / d)
        e = env[min(len(env) - 1, int(T * FPS))]
        for a in sh["actors"]:
            c.drawOval(skia.Rect.MakeXYWH(a.x - a.h * 0.28, a.y - a.h * 0.03, a.h * 0.56, a.h * 0.07), fill("#000000", 95, blur=a.h * 0.02))
            draw_character(c, a.spec, a.pose(t, T, e), a.x, a.y, a.h, a.flip, a.light)
        for ex in sh["front"]:
            ex(c, t, T, t / d)
        c.restore()
        if sh["vig"]:
            SC.vignette(c, 110)
        for ov in sh["overlay"]:
            ov(c, t, T, t / d)
    wd = tl["words"]; skip = getattr(M, "SKIP", set())
    if hasattr(M, "caption"):
        M.caption(c, T, tl, fonts)
        wd = []
    for k, w in enumerate(wd):
        s0 = w["start"] if k > 0 else 0.0
        s1 = wd[k + 1]["start"] if k + 1 < len(wd) else tl["duration"]
        if s0 <= T < s1:
            word = M.DISPLAY.get(w["word"], w["word"])
            R.draw_caption(c, word.replace("'", "’"), T - s0, w["word"] in M.RED, fonts["cap"])
            break
    if T > tl["duration"] - 0.4:
        c.drawRect(skia.Rect.MakeWH(W, H), fill("#000000", int(255 * (T - (tl["duration"] - 0.4)) / 0.4)))


def main():
    story, audio_dir = sys.argv[1], sys.argv[2]
    M = importlib.import_module(story)
    tl = json.load(open(f"{audio_dir}/timeline.json")); env = json.load(open(f"{audio_dir}/env30.json")); ENV[:] = env
    tf = lambda n: skia.Font(skia.Typeface.MakeFromFile(R.FONT), n)
    fonts = dict(cap=tf(54))
    FONTS.update(big=tf(330), med=tf(150), txt=tf(78), small=tf(40))
    fonts["cap2"] = tf(66)
    try:
        import scenes4
        scenes4.FONTS_T.update(tag=tf(44), vs=tf(70), sm=tf(48), med=tf(74), txt=tf(78), big=tf(330), head=tf(80))
    except Exception:
        pass
    B = Builder(tl)
    M.make_shots(tl, B)
    shots = B.done()
    surface = skia.Surface(W, H)
    if sys.argv[3] == "--still":
        render_frame(surface, M, tl, env, shots, fonts, float(sys.argv[4])); surface.makeImageSnapshot().save(sys.argv[5], skia.kPNG); return
    out = sys.argv[3]
    n = int(round(tl["duration"] * FPS))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", f"{audio_dir}/mix_final.wav", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-shortest", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(n):
        render_frame(surface, M, tl, env, shots, fonts, min(f / FPS, tl["duration"] - 1e-3))
        p.stdin.write(surface.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
    p.stdin.close(); p.wait()
    print("rendered", n, "frames, shots:", len(shots))


if __name__ == "__main__":
    main()
