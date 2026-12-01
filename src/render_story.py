"""Render the Den Helder 1795 Short. python render_story.py <audio_dir> <out.mp4> | --still <t> <out.png> <audio_dir>
Shots are anchored to (line id, word index) of <audio_dir>/timeline.json, so they follow the voice."""
import json, math, os, subprocess, sys
import skia

sys.path.insert(0, os.path.dirname(__file__))
import render as R
import scenes as SC
import scenes2 as S2
from rig import col, fill, stroke, default_pose, draw_character, smooth
from horse import draw_horse, rider_leg

W, H, FPS = 720, 1280, 30
FONT = R.FONT
R.ARMS.update(dict(
    ride=dict(hand_l=(-0.20, -0.30), hand_r=(0.20, -0.30)),
    point=dict(hand_l=(-0.2, -0.22), hand_r=(0.36, -0.55)),
    salute=dict(hand_l=(-0.2, -0.22), hand_r=(0.13, -0.84)),
    oath=dict(hand_l=(-0.2, -0.22), hand_r=(0.27, -0.88)),
    holdscroll=dict(hand_l=(-0.10, -0.42), hand_r=(0.10, -0.42)),
    hammer=dict(hand_l=(-0.2, -0.22), hand_r=(0.32, -0.36)),
    shake=dict(hand_l=(-0.2, -0.22), hand_r=(0.34, -0.40)),
    brace=dict(hand_l=(-0.1, -0.5), hand_r=(0.1, -0.5)),
))
state, Actor = R.state, R.Actor
cold = ("#7fa6ff", (-1, -0.3), 0.75)
warm = ("#ffc66a", (1, -0.25), 0.9)
dusk = ("#ffb070", (1, -0.2), 0.7)
dawn = ("#ffcf8a", (0, -1), 0.6)
PANTS = dict(hussar="#c4283a", hussar2="#27345e", general="#e8e4d8", sailor="#3a3d4d")
RED = {"ice", "froze", "frozen", "cold", "not", "shot", "blood", "maybe", "never", "cavalry", "hussars", "oath", "1795", "850", "fourteen", "negotiate"}


CHAR = 0.60   # characters are drawn smaller than before so the backgrounds read bigger (wider framing)
HMAX = 700    # tallest character in px
ZSCALE = 0.45  # global calm-down of camera zoom (1 + (z-1)*ZSCALE)


def A(spec, x, y, h, expr, arms, seed=1, light=None, keys=None, **kw):
    ks = keys or [(0, state(expr, arms, **kw), False)]
    return Actor(spec, x, min(y, 1245), min(h * CHAR, HMAX), ks, seed=seed, light=light)


def rider(spec, x0, x1, y, L, gait=1.0, coat="bay", wrapped=False, flip=1, expr="determined", pillion=None, seed=1, light=None, tilt=0.0):
    L = L * 0.62
    ac = A(spec, 0, 0, 1, expr, "ride", seed, light)
    pa = A(pillion, 0, 0, 1, "worry", "clutch", seed + 3, light) if pillion else None

    def draw(c, t, gt, f):
        X = x0 + (x1 - x0) * f
        c.drawOval(skia.Rect.MakeXYWH(X - L * 0.45, y - L * 0.03, L * 0.9, L * 0.08), fill("#000000", 70, blur=L * 0.02))
        sx, sy, _ = draw_horse(c, X, y, L, gt, gait, coat, wrapped, flip)
        RH = 0.9 * L
        if pa:
            draw_character(c, pillion, pa.pose(t, gt, 0), X - flip * 0.2 * L, sy + 0.24 * RH * 0.93 + 6, RH * 0.9, flip, light, legs=False)
        draw_character(c, spec, ac.pose(t, gt, 0), X + flip * 0.03 * L, sy + 0.24 * RH + 8, RH, flip, light, legs=False)
        rider_leg(c, X, y, L, gt, PANTS.get(spec, "#333"), flip=flip, gait=gait)
    return draw


def text_lower(txt, y=1090):
    def draw(c, t, gt, f):
        a = smooth(t / 0.3)
        if a <= 0:
            return
        r = skia.Rect.MakeXYWH(40, y - 58, 640, 92)
        c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), fill("#0b1020", int(200 * a))); c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), stroke("#e8c04a", 4, int(255 * a)))
        S2.draw_text(c, txt, 360, y + 6, FONTS["small"], "#ffffff", 7, min(1.0, 600 / max(1, FONTS["small"].measureText(txt))), False)
    return draw


def dots(x, y):
    def draw(c, t, gt, f):
        for i in range(3):
            if (t * 2.2) % 3.0 > i:
                c.drawCircle(x + i * 44, y, 15, fill("#ffffff")); c.drawCircle(x + i * 44, y, 15, stroke("#1b1b26", 4))
    return draw


def qmark(x, y, size=1.0, delay=0.0):
    def draw(c, t, gt, f):
        k = smooth((t - delay) / 0.2)
        if k <= 0:
            return
        S2.draw_text(c, "?", x, y - 20 * math.sin(t * 3) * 0.4, FONTS["big"], "#ffe45e", 24, size * (0.6 + 0.4 * k), True)
    return draw


def breath_on(a, s=1.0, seed=0):
    def draw(c, t, gt, f):
        S2.breath(c, a.x + 0.10 * a.h, a.y - 0.60 * a.h, gt, s * a.h / 600, seed)
    return draw


def spike_hit(c, t, gt, f):  # spike driven into the touch-hole by a hammer
    k = smooth(t / 0.5)
    c.save(); c.translate(660, 940 + 20 * (1 - k)); c.rotate(-20)
    c.drawRect(skia.Rect.MakeLTRB(-6, -70, 6, 30), fill("#9aa0ae")); c.drawRect(skia.Rect.MakeLTRB(-6, -70, 6, 30), stroke("#1b1b26", 4))
    c.restore()
    hy = 820 + 60 * abs(math.sin(t * 7))
    c.save(); c.translate(680, hy); c.rotate(30 * math.sin(t * 7))
    c.drawRect(skia.Rect.MakeLTRB(-8, -10, 8, 110), fill("#6a4a2e")); c.drawRect(skia.Rect.MakeLTRB(-8, -10, 8, 110), stroke("#1b1b26", 4))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-40, -50, 40, -6), 8, 8), fill("#6a6e7c")); c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-40, -50, 40, -6), 8, 8), stroke("#1b1b26", 5))
    c.restore()


def scroll_text(c, t, gt, f):
    S2.scroll(c, 360, 620, 1.55, t, False, 1.0)
    k = smooth(t / 0.25)
    S2.draw_text(c, "ORDERS", 360, 460, FONTS["txt"], "#3a2a14", 8, 0.8 * k, False)
    S2.draw_text(c, "DO NOT", 360, 640, FONTS["med"], "#3a2a14", 6, 0.82, False)
    S2.draw_text(c, "RESIST", 360, 750, FONTS["med"], "#3a2a14", 6, 0.82, False)
    ps = smooth((t - 0.5) / 0.12)
    if ps > 0:
        c.save(); c.translate(500, 930); c.rotate(-14); c.scale(1.4 - 0.4 * ps, 1.4 - 0.4 * ps)
        c.drawCircle(0, 0, 70, stroke("#b02a30", 10, int(230 * ps))); S2.draw_text(c, "SEALED", 0, 12, FONTS["small"], "#b02a30", 0, 1.0, False)
        c.restore()


def build_cards():
    return dict(
        date=dict(style="red", big="19 JAN 1795", bigfont="med", small="AMSTERDAM", flag="french"),
        gov=dict(style="gold", big="NEW", small="DUTCH GOVERNMENT", flag="dutch"),
        ships=dict(style="night", big="14", small="WARSHIPS", count=14),
        guns=dict(style="red", big="850", small="GUNS", count=850),
        zero=dict(style="night", big="NO", small="SHOTS FIRED", count=None, bigfont="med"),
        nocas=dict(style="ice", big="NO", small="CASUALTIES", count=None, bigfont="med"),
        later=dict(style="gold", big="DAYS", small="LATER", count=None, bigfont="med"),
        yr=dict(style="gold", big="1819", small="24 YEARS LATER", count=None),
    )


CARDS = build_cards()
FONTS = {}


def draw_card_shot(c, t, d, key):
    cd = CARDS[key]
    S2.card_bg(c, t, cd["style"])
    f = smooth(t / (d * 0.7))
    txt = cd["big"] if not cd.get("count") else str(int(round(cd["count"] * f)))
    pop = 1 + 0.16 * max(0.0, 1 - t / 0.12) ** 2
    font = FONTS[cd.get("bigfont", "big")]
    ypos = 640 if not cd.get("bigfont") else 600
    if cd.get("flag"):
        if cd["flag"] == "dutch":
            S2.flag(c, 120, 230, 480, 220, t, "dutch", False, 1.2)
        else:
            S2.french_flag_vertical(c, 210, 190, 300, 240, t, 1.0)
    fit = min(1.0, 620 / max(1, font.measureText(txt)))
    S2.draw_text(c, txt, 360, 560 + (60 if cd.get("flag") else 0), font, "#ffffff", 26, pop * fit)
    S2.draw_text(c, cd["small"], 360, 700 + (60 if cd.get("flag") else 0), FONTS["txt"], "#ffe45e", 14, min(1.0, 620 / max(1, FONTS["txt"].measureText(cd["small"]))))
    if key == "ships":
        for i in range(14):
            if f * 14 > i:
                SC.ship(c, 70 + (i % 5) * 145, 960 + (i // 5) * 120, 0.17, t, "merchant", night=0.0, seed=i, lit=False)
    if key == "guns":
        for i in range(int(f * 18)):
            c.drawCircle(70 + (i % 9) * 72, 1010 + (i // 9) * 74, 26, fill("#2a2d38")); c.drawCircle(70 + (i % 9) * 72, 1010 + (i // 9) * 74, 26, stroke("#1b1b26", 5))


def cam_at(cam, f, t, hit=None):
    e = smooth(f)
    z = cam["z"][0] + (cam["z"][1] - cam["z"][0]) * e
    z = 1 + (z - 1) * ZSCALE
    cx = cam["c"][0][0] + (cam["c"][1][0] - cam["c"][0][0]) * e
    cy = cam["c"][0][1] + (cam["c"][1][1] - cam["c"][0][1]) * e
    rot = cam.get("rot", (0, 0))
    rot = rot[0] + (rot[1] - rot[0]) * e
    a = cam.get("shake", 1.0)
    sx = a * (math.sin(t * 37.1) + 0.6 * math.sin(t * 23.7 + 1.3)) * 0.5
    sy = a * (math.sin(t * 31.3 + 2) + 0.6 * math.sin(t * 19.1)) * 0.5
    return z, cx + sx, cy + sy, rot


def cam(z0, z1=None, c0=(360, 640), c1=None, rot=(0, 0), shake=1.0):
    return dict(z=(z0, z1 if z1 is not None else z0), c=(c0, c1 or c0), rot=rot, shake=shake)


def make_shots(tl):
    L = {l["id"]: l for l in tl["lines"]}
    wd = tl["words"]
    sh = []

    def add(line, w, scene=None, cm=None, actors=(), extras=(), card=None, blur=0, snow=True, vig=True, front=()):
        l = L[line]
        t0 = l["start"] if w == 0 else wd[l["w0"] + w]["start"]
        sh.append(dict(t0=0.0 if not sh else t0, scene=scene, cam=cm or cam(1.0), actors=list(actors), extras=list(extras), front=list(front), card=card, blur=blur, snow=snow, vig=vig))

    harb = lambda mode, **k: (lambda c, t: S2.ice_harbor(c, t, mode, **k))
    # ---- L01
    add("L01", 0, harb("dusk"), cam(1.0, 1.08, (360, 700), (380, 720)), extras=[rider("hussar", -200, 900, 1060, 360, 1.0, "bay", seed=2), rider("hussar2", -500, 700, 1000, 300, 1.0, "grey", seed=3), rider("hussar", -750, 500, 960, 260, 1.0, "chestnut", seed=4)])
    add("L01", 5, harb("dusk"), cam(1.05, 1.12, (360, 760), (320, 790)), extras=[rider("hussar", -400, 1100, 1180, 640, 1.0, "bay", seed=2, light=dusk)], blur=5)
    add("L01", 8, harb("dusk", ships=5), cam(1.0, 1.12, (360, 760), (360, 820)))
    # ---- L02
    add("L02", 0, harb("dusk"), cam(2.3, 2.0, (330, 830), (360, 850)))
    add("L02", 3, lambda c, t: S2.hoof_scene(c, t, 0.0), cam(1.0, 1.1, (360, 700), (360, 740)))
    # ---- L03/L04
    s1 = A("sailor", 360, 1280, 1000, "sad", "cross", 5, cold)
    add("L03", 0, harb("dusk"), cam(1.0, 1.06, (360, 700), (360, 720)), [s1], front=[breath_on(s1, 1.5)], blur=7)
    s2 = A("sailor2", 360, 1480, 1500, "sad", "cross", 6, cold)
    add("L03", 3, harb("dusk"), cam(1.0, 1.05, (360, 700), (360, 700)), [s2], front=[breath_on(s2, 1.4, 1)], blur=9)
    add("L04", 0, harb("dusk"), cam(1.3, 1.3, (200, 790), (520, 790)))
    add("L04", 3, harb("night"), cam(2.6, 2.3, (190, 860), (230, 850)))
    # ---- L05 / L06
    add("L05", 0, card="date")
    add("L05", 3, lambda c, t: S2.amsterdam(c, t), cam(1.0, 1.06, (360, 700), (360, 730)), [
        A("hussar", 130, 1260, 560, "determined", "down", 2, dusk), A("general", 360, 1300, 640, "determined", "hips", 3, dusk), A("hussar2", 590, 1260, 560, "determined", "down", 4, dusk)])
    add("L05", 6, lambda c, t: S2.amsterdam(c, t), cam(1.5, 1.2, (560, 420), (460, 560)))
    add("L06", 0, card="gov")
    add("L06", 4, lambda c, t: S2.amsterdam(c, t), cam(1.0, 1.08, (360, 800), (360, 800)), [
        A("general", 200, 1250, 780, "grin", "shake", 3, dusk), A("dutch_captain", 520, 1250, 760, "smug", "shake", 8, dusk)])
    add("L06", 7, lambda c, t: S2.flag_scene(c, t), cam(1.0, 1.1, (360, 640), (380, 640)))
    # ---- L07
    add("L07", 0, harb("dusk", ships=6), cam(1.0, 1.15, (360, 800), (360, 860)))
    add("L07", 4, card="ships")
    add("L07", 7, lambda c, t: S2.deck_night(c, t), cam(2.2, 2.0, (560, 1000), (540, 1000)))
    add("L07", 12, card="guns")
    add("L07", 13, harb("night", ships=4), cam(2.4, 2.1, (310, 880), (330, 860)))
    add("L07", 17, harb("night", ships=6), cam(1.0, 1.1, (360, 760), (360, 760)), extras=[text_lower("DEN HELDER, NETHERLANDS")])
    # ---- L08 / L09
    add("L08", 0, lambda c, t: S2.tent(c, t), cam(1.0, 1.1, (400, 800), (420, 780)), [A("general", 420, 1300, 950, "determined", "point", 3, warm)])
    add("L08", 4, harb("dusk", ships=4), cam(1.0, 1.06, (360, 760), (360, 800)), extras=[rider("hussar", -300, 1000, 1010, 320, 1.0, "bay", seed=2), rider("hussar2", -600, 800, 960, 270, 1.0, "grey", seed=3), rider("hussar", -900, 600, 920, 230, 1.0, "chestnut", seed=4)])
    add("L09", 0, harb("dusk", ships=4), cam(1.0, 1.05, (360, 760), (360, 770)), extras=[rider("hussar", 130, 600, 1120, 560, 0.6, "bay", pillion="general", seed=2, light=dusk)], blur=4)
    add("L09", 4, harb("dusk", ships=4), cam(1.6, 1.8, (340, 880), (330, 880)), extras=[rider("hussar", 370, 330, 1230, 700, 0.5, "grey", pillion="hussar2", seed=5, light=dusk)], blur=6)
    # ---- L10 / L11
    add("L10", 0, harb("night", ships=4), cam(1.0, 1.1, (360, 800), (360, 840)), extras=[rider("hussar2", 100, 560, 1130, 520, 0.45, "grey", expr="worry", seed=7, light=cold)])
    add("L10", 4, lambda c, t: S2.hoof_scene(c, t, min(1.0, t / 1.6)), cam(1.0, 1.08, (360, 700), (360, 740)))
    add("L10", 9, lambda c, t: S2.hoof_scene(c, t, 1.0), cam(1.1, 1.0, (360, 760), (360, 720)))
    add("L10", 10, harb("night", ships=4), cam(1.0, 1.1, (360, 800), (360, 830)), extras=[rider("hussar", 60, 600, 1150, 560, 0.4, "grey", wrapped=True, expr="neutral", seed=8, light=cold)])
    add("L11", 0, harb("night", ships=6), cam(1.0, 1.2, (360, 820), (360, 800)), extras=[rider("hussar", 120, 360, 960, 220, 0.4, "black", wrapped=True, seed=9), rider("hussar2", 400, 600, 980, 240, 0.4, "black", wrapped=True, seed=10), rider("hussar", 230, 480, 930, 190, 0.4, "black", wrapped=True, seed=11)])
    add("L11", 4, harb("night", ships=4), cam(1.0, 1.05, (360, 780), (360, 780)), extras=[rider("hussar", 360, 380, 1260, 900, 0.3, "black", wrapped=True, expr="worry", seed=12, light=cold)]  , blur=5)
    # ---- L12 / L13
    add("L12", 0, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.1, (360, 760), (380, 780)), [A("dutch_captain", 330, 1280, 920, "worry", "down", 3, warm, keys=[(0, state("worry", "down", look=(-1, 0)), False), (0.9, state("worry", "clutch", look=(1, -0.1)), True)])])
    add("L12", 4, lambda c, t: S2.far_shore(c, t), cam(1.0, 1.3, (360, 740), (330, 740)))
    add("L12", 7, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.04, (360, 760), (360, 760)), [A("dutch_captain", 360, 1620, 1500, "shock", "clutch", 3, warm, look=(1, -0.1))], blur=8)
    add("L13", 0, lambda c, t: S2.deck_night(c, t), cam(1.0, 1.1, (400, 880), (420, 880)), [A("dutch_captain", 250, 1280, 860, "determined", "hammer", 3, warm)])
    add("L13", 3, lambda c, t: S2.deck_night(c, t), cam(3.0, 3.2, (690, 960), (700, 960)), extras=[spike_hit])
    add("L13", 6, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.06, (360, 800), (360, 800)), [A("sailor2", 200, 1260, 850, "determined", "hammer", 6, warm), A("sailor", 520, 1280, 880, "panic", "panic", 5, warm)])
    # ---- L14 / L15 / L16
    add("L14", 0, harb("night", ships=3), cam(1.0, 1.25, (360, 760), (360, 880)), extras=[rider("hussar", 150, 260, 900, 200, 0.5, "black", wrapped=True, seed=13), rider("hussar2", 470, 480, 920, 220, 0.5, "black", wrapped=True, seed=14), rider("hussar", 330, 360, 1000, 330, 0.5, "grey", wrapped=True, seed=15)])
    add("L14", 3, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.08, (360, 800), (360, 790)), [
        A("dutch_captain", 160, 1280, 860, "shock", "panic", 3, warm, keys=[(0, state("worry", "down"), False), (0.12, state("shock", "panic"), True)]),
        A("hussar", 540, 1290, 980, "determined", "salute", 2, cold)])
    add("L15", 0, lambda c, t: S2.deck_night(c, t), cam(2.2, 2.0, (560, 1010), (560, 1010)))
    add("L15", 2, card="zero")
    add("L16", 0, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.04, (360, 800), (360, 800)), [A("dutch_captain", 190, 1280, 880, "neutral", "down", 3, warm), A("hussar", 530, 1290, 960, "neutral", "down", 2, cold)])
    add("L16", 2, card="nocas")
    # ---- L17 / L18
    add("L17", 0, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.12, (360, 840), (360, 860)), [A("dutch_captain", 200, 1280, 900, "neutral", "shake", 3, warm), A("hussar", 520, 1290, 960, "grin", "shake", 2, cold)])
    add("L17", 4, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.05, (360, 800), (360, 800)), [A("dutch_captain", 190, 1280, 880, "confused", "shrug", 3, warm), A("hussar", 530, 1290, 960, "neutral", "cross", 2, cold)], [dots(130, 730)])
    add("L18", 0, lambda c, t: S2.amsterdam(c, t), cam(1.3, 1.0, (500, 520), (360, 700)), [A("general", 210, 1280, 680, "smug", "hips", 3, dusk), A("dutch_captain", 520, 1290, 660, "smug", "hips", 8, dusk)])
    add("L18", 4, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.05, (360, 640), (360, 640)), extras=[scroll_text], blur=6)
    add("L18", 9, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.06, (360, 840), (360, 830)), [A("dutch_captain", 360, 1330, 1000, "confused", "holdscroll", 3, warm)])
    # ---- L19 / L20
    add("L19", 0, card="later")
    add("L19", 3, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.08, (360, 840), (360, 830)), [
        A("sailor", 120, 1280, 700, "determined", "oath", 5, warm), A("dutch_captain", 280, 1290, 760, "determined", "oath", 3, warm), A("sailor2", 450, 1285, 720, "determined", "oath", 6, warm), A("sailor", 610, 1275, 680, "worry", "oath", 7, warm)])
    add("L19", 8, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.04, (360, 800), (360, 800)), [A("sailor2", 360, 1480, 1450, "determined", "oath", 6, warm)], blur=7)
    add("L20", 0, harb("dawn", ships=6), cam(1.0, 1.12, (360, 800), (360, 840)))
    add("L20", 3, lambda c, t: S2.flag_scene(c, t), cam(1.0, 1.12, (360, 640), (330, 640)))
    # ---- L21 - L25
    study = lambda c, t: S2.study(c, t)
    add("L21", 0, study, cam(1.0, 1.08, (360, 780), (360, 800)), [A("historian", 360, 1330, 1050, "confused", "holdscroll", 4, warm)], [qmark(520, 560, 1.2, 0.5)])
    add("L21", 5, harb("dusk", ships=4), cam(1.0, 1.05, (360, 760), (360, 790)), extras=[rider("hussar", -300, 1000, 1150, 520, 1.0, "bay", seed=2), qmark(560, 520, 1.4, 0.0)])
    add("L22", 0, study, cam(1.0, 1.1, (360, 760), (360, 760)), [A("historian", 360, 1500, 1500, "smug", "shrug", 4, warm)], blur=0)
    add("L23", 0, lambda c, t: S2.book_scene(c, t), cam(1.0, 1.12, (360, 640), (360, 620)))
    add("L23", 5, card="yr")
    add("L23", 8, study, cam(1.0, 1.06, (360, 800), (360, 800)), [A("historian", 360, 1330, 1000, "neutral", "holdscroll", 4, warm)])
    add("L24", 0, study, cam(1.05, 1.15, (360, 760), (360, 740)), [A("historian", 360, 1400, 1250, "determined", "point", 4, warm)])
    add("L24", 4, harb("dusk", ships=4), cam(1.0, 1.08, (360, 780), (360, 800)), extras=[rider("hussar", 100, 520, 1060, 520, 0.4, "grey", expr="neutral", seed=21)])
    add("L24", 8, lambda c, t: S2.deck_night(c, t, False), cam(1.0, 1.1, (360, 840), (360, 860)), [A("dutch_captain", 210, 1280, 900, "neutral", "shake", 3, warm), A("hussar", 520, 1290, 960, "neutral", "shake", 2, cold)])
    add("L25", 0, harb("night", ships=6), cam(1.0, 1.1, (360, 800), (360, 780)))
    add("L25", 3, lambda c, t: S2.deck_night(c, t), cam(2.0, 1.7, (560, 1010), (500, 1000)))
    add("L25", 6, harb("night", ships=6), cam(1.2, 1.0, (360, 760), (360, 700)), [])
    for i, s in enumerate(sh):
        s["t1"] = sh[i + 1]["t0"] if i + 1 < len(sh) else tl["duration"]
    return sh


def load(audio_dir):
    tl = json.load(open(f"{audio_dir}/timeline.json"))
    return tl, json.load(open(f"{audio_dir}/env30.json"))


def render_frame(surface, tl, shots, fonts, T):
    c = surface.getCanvas()
    sh = shots[-1]
    for s in shots:
        if s["t0"] <= T < s["t1"]:
            sh = s; break
    t = T - sh["t0"]; d = sh["t1"] - sh["t0"]
    c.clear(skia.ColorBLACK)
    if sh["card"]:
        draw_card_shot(c, t, d, sh["card"])
    else:
        z, cx, cy, rot = cam_at(sh["cam"], t / d, t)
        z *= 1 + 0.025 * max(0.0, 1 - t / 0.12) ** 2
        c.save(); c.translate(W / 2, H / 2); c.rotate(rot); c.scale(z, z); c.translate(-cx, -cy)
        if sh["blur"]:
            bp = skia.Paint(); bp.setImageFilter(skia.ImageFilters.Blur(sh["blur"] * 0.6, sh["blur"] * 0.6))
            c.saveLayer(None, bp); sh["scene"](c, t); c.restore()
        else:
            sh["scene"](c, t)
        for ex in sh["extras"]:
            ex(c, t, T, t / d)
        for a in sh["actors"]:
            c.drawOval(skia.Rect.MakeXYWH(a.x - a.h * 0.28, a.y - a.h * 0.03, a.h * 0.56, a.h * 0.07), fill("#000000", 95, blur=a.h * 0.02))
            draw_character(c, a.spec, a.pose(t, T, 0.0), a.x, a.y, a.h, a.flip, a.light)
        for ex in sh["front"]:
            ex(c, t, T, t / d)
        c.restore()
        if sh["snow"]:
            S2.snow_overlay(c, T, 90, 70, 190)
        if sh["vig"]:
            SC.vignette(c, 110)
    # captions
    wd = tl["words"]
    skip = {"ninety", "five"}
    for k, w in enumerate(wd):
        if w["word"] in skip and k > 0 and wd[k - 1]["word"] in ("seventeen", "ninety"):
            continue
        s0 = w["start"] if k > 0 else 0.0
        j = k + 1
        while j < len(wd) and wd[j]["word"] in skip and wd[j - 1]["word"] in ("seventeen", "ninety"):
            j += 1
        s1 = wd[j]["start"] if j < len(wd) else tl["duration"]
        if s0 <= T < s1:
            word = w["word"]
            if word == "seventeen":
                word = "1795"
            elif word == "fourteen":
                word = "14"
            elif word == "hazards":  # alignment respelling of "hussars"
                word = "hussars"
            R.draw_caption(c, word.replace("'", "’"), T - s0, word in RED, fonts["cap"])
            break
    # fade out at the very end
    if T > tl["duration"] - 0.35:
        c.drawRect(skia.Rect.MakeWH(W, H), fill("#000000", int(255 * (T - (tl["duration"] - 0.35)) / 0.35)))


def main():
    argv = sys.argv[1:]
    still = None
    if argv and argv[0] == "--still":
        still, out_png, audio_dir = float(argv[1]), argv[2], argv[3]
    else:
        audio_dir, out = argv[0], argv[1]
    tl, env = load(audio_dir)
    tf = lambda n: skia.Font(skia.Typeface.MakeFromFile(FONT), n)
    fonts = dict(cap=tf(54))
    FONTS.update(big=tf(330), med=tf(150), txt=tf(78), small=tf(40))
    shots = make_shots(tl)
    surface = skia.Surface(W, H)
    if still is not None:
        render_frame(surface, tl, shots, fonts, still); surface.makeImageSnapshot().save(out_png, skia.kPNG); return
    n = int(round(tl["duration"] * FPS))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", f"{audio_dir}/mix_final.wav", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-shortest", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(n):
        render_frame(surface, tl, shots, fonts, min(f / FPS, tl["duration"] - 1e-3))
        p.stdin.write(surface.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
    p.stdin.close(); p.wait()
    print("rendered", n, "frames, shots:", len(shots))


if __name__ == "__main__":
    main()
