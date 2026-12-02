"""W18 - My Father's Last Gift (the watch is his mother's) (family story, ~57 s). Scenes/props live in scenes6.py.
Cast: father (grey moustache, glasses, white shirt), Amma (rose sari), narrator (son), kids, neighbours."""
import os, math
import tcommon
LINES = tcommon.lines_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "scripts", "family_story", "w18_fathers_last_gift.txt"))
RESPELL = {"amma": "mama"}
CAP = {"L09": 0.45, "L12": 0.55, "L14": 0.6}
GAP = 0.30
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import skia
import engine as E
from tkit5 import *
from rig import fill, stroke, SPECS, _sp
import scenes6 as S6
from scenes3 import rr, poly

caption = tcommon.make_caption(y=0.89)
MUSIC = dict(bpm=66, wind=-70, gain=-27, semi=0)

SPECS.update({
    "father": _sp(coat="#f2efe4", coat2="#d8d2c0", pants="#e8e2d0", shoe="#3a2a20", hat=None, glasses=True, mustache="#d0d0d0", brow="#c8c8c8", kind="waist"),
    "father_y": _sp(coat="#f2efe4", coat2="#d8d2c0", pants="#e8e2d0", shoe="#3a2a20", hat=None, mustache="#2a2018", brow="#2a2018", kind="waist"),
    "amma": _sp(coat="#c8456a", coat2="#8a2a48", pants="#8a2a48", shoe="#3a2a20", hat="scarf", hatc="#f0d8a0", brow="#3a2a20", kind="apron", long=True, trim="#f0d8a0"),
    "son": _sp(coat="#4a6a9a", coat2="#2e4468", pants="#2a2a33", shoe="#2a2420", hat=None, kind="suit", tie="#d8352a", brow="#3a2a20"),
    "grandma": _sp(coat="#e8e4f0", coat2="#b8b0c8", pants="#b8b0c8", shoe="#3a2a20", hat="scarf", hatc="#f4f0f8", brow="#d8d8d8", kind="apron", long=True, trim="#c8a0d8"),
    "shopkeeper": _sp(coat="#8a5a2a", coat2="#5a3a18", pants="#3a2a20", shoe="#2a2420", hat=None, glasses=True, mustache="#3a2a20", brow="#3a2a20", kind="waist"),
})

Y = 1215          # feet line on the veranda floor
VD = lambda m="day", **k: S(S6.veranda, m, **k)


def chair_back(x, top):
    """tall wooden armchair back with a cane panel (drawn behind the father)"""
    def draw(c, t, gt, f):
        rr(c, x - 112, top - 250, x + 112, top + 20, "#6a3e1c", 22, 7)
        rr(c, x - 92, top - 228, x + 92, top - 10, "#e0c080", 14, 5)
        for k in range(-3, 9):
            c.drawLine(x - 92, top - 228 + k * 28, x + 92, top - 228 + k * 28 + 40, stroke("#b8904a", 3, 190))
            c.drawLine(x - 92, top - 228 + k * 28 + 40, x + 92, top - 228 + k * 28, stroke("#b8904a", 3, 190))
        rr(c, x - 112, top - 250, x + 112, top - 222, "#7a4a24", 14, 6)
    return draw


def chair_front(x, top):
    """armchair front: armrests, cushion and a skirt to the floor (hides the legs so he looks seated)"""
    def draw(c, t, gt, f):
        for sg in (-1, 1):
            rr(c, x + sg * 112 - 24, top - 70, x + sg * 112 + 24, top + 205, "#7a4a24", 12, 6)
            rr(c, x + sg * 112 - 30, top - 82, x + sg * 112 + 30, top - 56, "#9a6234", 12, 6)
        rr(c, x - 104, top - 16, x + 104, top + 200, "#b8303a", 16, 6)
        rr(c, x - 104, top - 16, x + 104, top + 34, "#d84a52", 16, 6)
        for k in range(-2, 3):
            c.drawCircle(x + k * 40, top + 100, 7, fill("#7a1a22")); c.drawCircle(x + k * 40, top + 100, 7, stroke(OUTLINE, 3))
            c.drawLine(x + k * 40, top + 108, x + k * 40 - 8, top + 150, stroke("#8a2028", 3, 170))
        c.drawLine(x - 96, top + 36, x + 96, top + 36, stroke("#8a2028", 3, 180))
        for xx in (x - 112, x + 88):
            rr(c, xx, top + 196, xx + 24, top + 232, "#5a3216", 5, 5)
    draw.chair_x = x
    return draw


cot = chair_front


def hold(a, arms, fn, side="r"):
    return holds(a, arms, fn, side)


def make_shots(tl, B):
    L = B.L; T = B.T

    def add(*a, **k):
        for fr in (k.get("front") or []):
            if hasattr(fr, "chair_x"):
                k["extras"] = [chair_back(fr.chair_x, 995)] + list(k.get("extras") or [])
        B.add(*a, **k)
    # ---------- cast helpers (h is scaled x0.6 by the engine)
    fa = lambda x=330, ex="neutral", ar="down", fl=1, **k: act("father", x, 760, ex, ar, 1, flip=fl, y=1180, **k)
    son = lambda x=140, h=800, ex="neutral", ar="down", fl=1, y=Y, **k: act("son", x, h, ex, ar, 2, flip=fl, y=y, **k)
    am = lambda x=420, h=790, ex="neutral", ar="down", fl=1, y=Y - 20, **k: act("amma", x, h, ex, ar, 3, flip=fl, y=y, **k)
    kid = lambda x, h=520, ex="grin", ar="cheer", s=11, fl=1, y=Y: act("kid", x, h, ex, ar, s, flip=fl, y=y)
    # ===================================================== L01  hook
    add("L01", 0, S(S6.macro_table, "gold"), K(1.0, 1.05, 360, 360, 640, 650), [], extras=[S6.old_watch(360, 640, 1.7, (4, 10), shine=1.0, tilt=-8)])
    f1 = fa(330, "neutral", "down")
    add("L01", 4, VD("dawn"), K(1.0, 1.06, 340, 340, 700, 760), [f1], front=[cot(330, 995)], extras=[S6.shine_sparks(360, 960, 5, 2, 90)], overlay=[S6.time_tag(360, 190, "20 YEARS", 0.9)])
    # ===================================================== L02  Sunday cleaning
    f2 = fa(330, "neutral", "down")
    add("L02", 0, VD("dawn"), K(1.0, 1.04, 360, 360, 700, 700), [], overlay=[label("EVERY SUNDAY MORNING", 230, "#ffb070")])
    add("L02", 4, VD("dawn"), K(1.04, 1.0, 330, 340, 840, 760), [f2], front=[cot(330, 995)], extras=[S6.shine_sparks(360, 1040, 4, 3, 100)])
    add("L02", 10, S(S6.macro_table, "gold"), K(1.0, 1.04, 360, 360, 640, 650), [], extras=[S6.old_watch(400, 700, 1.5, (4, 10), tilt=6), S6.cloth(190, 520, 0.9, 0.0, -10)], overlay=[label("A SMALL CLOTH", 200, "#ffd84a")])
    add("L02", 14, S(S6.macro_table, "gold"), K(1.0, 1.05, 360, 360, 650, 640), [], extras=[S6.old_watch(380, 680, 1.55, (4, 10), tilt=4, shine=0.7), S6.cloth(380, 650, 0.75, 1.0, -6), S6.shine_sparks(380, 680, 9, 4, 170)])
    f3 = fa(340, "grin", "watch")
    add("L02", 18, VD("dawn"), K(1.0, 1.08, 340, 340, 760, 800), [f3], front=[cot(340, 995), hold(f3, "watch", lambda c, x, y, h, gt: S6.old_watch(x, y - 10, 0.16, (4, 10), 0.0, 0.0, 0.6)(c, 0, gt, 0)), hold(f3, "watch", lambda c, x, y, h, gt: S6.sparkle(c, x + 18, y - 40, 34, gt * 2.4))], extras=[S6.ripple(340, 940, 0.0)], overlay=[S6.warm_wash("#ffe090", 40, 0.6)])
    # ===================================================== L03  cracked glass, hands never moved
    runner = lambda c, t, gt, f: S6.wall_clock(c, 360, 250, 130, gt, True)
    add("L03", 0, S(S6.macro_table, "gold"), K(1.0, 1.1, 360, 330, 640, 600), [], extras=[S6.old_watch(300, 700, 2.7, (4, 10), tilt=0), S6.shine_sparks(260, 560, 4, 8, 90)], overlay=[S6.time_tag(360, 190, "CRACKED", 0.2, "#ff9a6a")])
    add("L03", 5, S(S6.macro_table, "gold"), K(1.0, 1.04, 360, 360, 640, 650), [], extras=[S6.old_watch(360, 840, 1.25, (4, 10), tilt=0, jitter=1.0), runner], overlay=[label("MOVING", 430, "#6ad8a0"), label("STUCK", 1010, "#ff6a5a")])
    # ===================================================== L04  neighbours smiled, children laughed
    n1 = act("citizen_w", 150, 720, "grin", "cross", 4, y=1140)
    n2 = act("citizen_m", 380, 700, "smug", "hips", 6, flip=-1, y=1150)
    n3 = act("citizen_w2", 590, 680, "grin", "cross", 7, flip=-1, y=1135)
    add("L04", 0, S(S6.street, "day"), K(1.0, 1.05, 360, 360, 700, 710), [n1, n2, n3], extras=[exclaim(150, 760, 0.5, 0.3, "...", "#ffffff"), exclaim(590, 760, 0.5, 0.6, "...", "#ffffff")])
    ks = [kid(120, 560, "cheer", "cheer", 11), kid(300, 520, "grin", "cheer", 12, -1), act("kid", 500, 560, "cheer", "cheer", 14, flip=-1, y=1170), kid(640, 480, "cheer", "cheer", 13, -1, y=1190)]
    add("L04", 4, S(S6.street, "day"), K(1.0, 1.06, 360, 360, 740, 760), ks, extras=[ha_texts(5, 8)], overlay=[label("WE CHILDREN LAUGHED", 230)])
    # ===================================================== L05  Amma: leave him
    ammal = act("amma", 380, 800, "neutral", "down", 3, flip=1, y=1190, talk=(T("L05", 3), L["L05"]["end"]))
    kk1 = act("kid", 130, 520, "neutral", "down", 16, y=1200); kk2 = act("kid", 600, 500, "neutral", "down", 17, flip=-1, y=1205)
    add("L05", 0, S(S6.kitchen, "day"), K(1.0, 1.06, 360, 380, 700, 720), [kk1, ammal, kk2])
    # ===================================================== L06  first job / saved / bought
    s8 = son(190, 800, "cheer", "cheer", 1, y=1200)
    add("L06", 0, S(S6.office, "day"), K(1.0, 1.05, 360, 360, 700, 700), [s8], extras=[S6.envelope(520, 640, 1.0, 0.8)], overlay=[label("FIRST JOB", 120, "#6ad8a0")])
    s8b = son(170, 780, "determined", "hips", 1, y=1200)
    add("L06", 6, S(S6.office, "day"), K(1.0, 1.05, 360, 360, 700, 700), [s8b], extras=[S6.month_cards(360, 330, 0.3, 0.9), S6.coin_jar(520, 880, 0.9, 1.0, 0.0, 3.0)])
    sk = act("shopkeeper", 520, 760, "grin", "hips", 9, flip=-1, y=1120)
    s8c = son(160, 800, "grin", "down", 1, y=1200)
    add("L06", 12, S(S6.watch_shop), K(1.0, 1.05, 360, 360, 700, 720), [sk, s8c], front=[S6.shop_counter], extras=[])
    add("L06", 15, S(S6.watch_shop), K(1.0, 1.08, 360, 360, 740, 700), [], extras=[S6.new_watch(360, 640, 1.5, 1.0, -8)], overlay=[label("A SHINY NEW WATCH", 200, "#ffd23a")])
    # ===================================================== L07  held it, smiled, wore it one day
    f9 = fa(350, "grin", "beg"); s9 = son(130, 700, "grin", "hips", -1, y=Y)
    add("L07", 0, VD("gold"), K(1.0, 1.06, 340, 350, 760, 780), [f9, s9], front=[cot(350, 995), hold(f9, "beg", lambda c, x, y, h, gt: S6.watch_box(x, y + 30, 0.55, 1.0, True)(c, 0, gt, 0))])
    add("L07", 5, VD("day"), K(1.0, 1.05, 360, 360, 700, 720), [], extras=[S6.hand_holding(360, 760, 1.5, 1.0), S6.new_watch(360, 960, 0.6, 1.0, 0)], overlay=[S6.day_strip(360, 250, 0.0, 2.2)])
    # ===================================================== L08  next Sunday: old watch back, new one in box
    add("L08", 0, VD("dawn"), K(1.0, 1.04, 360, 360, 700, 700), [], overlay=[label("THE NEXT SUNDAY", 230, "#ffb070")])
    add("L08", 4, S(S6.macro_table, "gold"), K(1.0, 1.05, 360, 360, 650, 650), [], extras=[S6.hand_holding(360, 760, 1.5, 1.0), S6.old_watch(360, 940, 0.6, (4, 10), 0.0, 0.0, 0.5), S6.cloth(560, 640, 0.7, 1.0, 8)])
    add("L08", 12, S(S6.macro_table, "dusk"), K(1.0, 1.06, 360, 360, 660, 640), [], extras=[S6.watch_box(360, 700, 1.7, 1.0, True, True)], overlay=[S6.dark_fade(60)])
    # ===================================================== L09-L10  why / he turned the watch over
    f11 = fa(420, "neutral", "down"); s11 = son(140, 760, "confused", "down", 1, y=Y)
    add("L09", 0, VD("gold"), K(1.0, 1.05, 330, 360, 760, 770), [f11, s11], front=[cot(420, 995)], extras=[exclaim(150, 780, 0.9, 0.3, "?", "#ffffff")])
    add("L10", 0, S(S6.macro_table, "gold"), K(1.0, 1.06, 360, 360, 650, 650), [], extras=[S6.hand_holding(360, 900, 1.7, 1.0), S6.old_watch(360, 700, 1.3, (4, 10), tilt=-6, shine=0.5)])
    add("L10", 6, S(S6.macro_table, "gold"), K(1.0, 1.08, 360, 360, 640, 640), [], extras=[S6.watch_flip(360, 640, 1.8, 0.1, 1.0)])
    add("L10", 9, S(S6.macro_table, "gold"), K(1.0, 1.1, 360, 360, 640, 640), [], extras=[S6.old_watch_back(360, 640, 1.9, 99.0, 1.0, False)])
    # ===================================================== L11-L12  the scratched words
    add("L11", 0, S(S6.macro_table, "gold"), K(1.0, 1.1, 360, 360, 640, 660), [], extras=[S6.old_watch_back(360, 640, 1.9, 99.0, 1.0, False), S6.shine_sparks(360, 640, 5, 12, 200)])
    add("L11", 5, S(S6.macro_table, "gold"), K(1.1, 1.18, 360, 360, 660, 650), [], extras=[S6.old_watch_back(360, 640, 1.9, 0.0, 1.0, True), S6.shine_sparks(360, 640, 5, 12, 200)])
    add("L12", 0, S(S6.macro_table, "gold"), K(1.18, 1.25, 360, 360, 650, 650), [], extras=[S6.old_watch_back(360, 640, 1.9, -9.0, 1.0, True, 1.0), S6.ripple(360, 640, 0.0), S6.shine_sparks(360, 640, 8, 3, 260)])
    # father speaks (in-story dialogue): "My mother gave me this the day before she died"
    f12 = fa(430, "neutral", "watch", talk=(T("L12", 1), B.wd[L["L12"]["w0"] + 11]["start"]))
    add("L12", 1, VD("gold"), K(1.0, 1.12, 400, 420, 760, 800), [f12], front=[cot(430, 995), hold(f12, "watch", lambda c, x, y, h, gt: S6.old_watch(x, y - 10, 0.16, (4, 10), 0.0, 0.0, 0.5)(c, 0, gt, 0))])
    # flashback: grandmother gives the watch the day before she died (gentle, no death shown)
    gm = act("grandma", 200, 740, "neutral", "reach", 21, flip=1, y=1110)
    fy = act("father_y", 470, 800, "neutral", "down", 5, flip=-1, y=1190)
    add("L12", 6, S(S6.hospital, "gold", False, False), K(1.0, 1.04, 360, 360, 700, 720), [gm, fy], front=[hold(gm, "reach", lambda c, x, y, h, gt: S6.old_watch(x + 10, y - 6, 0.17, (4, 10), 0.0, 0.0, 1.0, True, False)(c, 0, gt, 0))], extras=[S6.shine_sparks(300, 830, 6, 9, 140), S6.cot_bed], overlay=[S6.sepia(60)])
    add("L12", 11, VD("gold"), K(1.0, 1.04, 400, 420, 800, 800), [fa(430, "neutral", "watch")], front=[cot(430, 995)])
    # ===================================================== L13  the last thing her hands ever gave me
    f13 = fa(430, "neutral", "watch", talk=(T("L13", 0), L["L13"]["end"]))
    add("L13", 0, VD("gold"), K(1.0, 1.1, 400, 420, 780, 800), [f13], front=[cot(430, 995), hold(f13, "watch", lambda c, x, y, h, gt: S6.old_watch(x, y - 10, 0.16, (4, 10), 0.0, 0.0, 0.5)(c, 0, gt, 0))])
    add("L13", 6, S(S6.macro_table, "gold"), K(1.0, 1.08, 360, 360, 650, 650), [], extras=[S6.hand_holding(360, 900, 1.7, 1.0, "#e8c8a0"), S6.old_watch(360, 700, 1.3, (4, 10), tilt=-6, shine=1.0), S6.ripple(360, 700, 0.0), S6.shine_sparks(360, 700, 6, 4, 200)], overlay=[S6.warm_wash("#ffc878", 45, 0.8)])
    # ===================================================== L14  I never laughed again
    s17 = son(190, 780, "neutral", "down", 1, y=Y); f17 = fa(470, "neutral", "down", -1)
    add("L14", 0, VD("dusk"), K(1.0, 1.06, 340, 360, 760, 800), [s17, f17], front=[cot(470, 995)])
    # ===================================================== L15 never broken
    add("L15", 0, S(S6.macro_table, "dusk"), K(1.0, 1.06, 360, 360, 650, 650), [], extras=[S6.old_watch(360, 650, 1.8, (4, 10), tilt=-8, shine=1.0), S6.ripple(360, 650, 0.0, "#ffd878")], overlay=[S6.warm_wash("#ffb060", 40, 0.6)])
    # ===================================================== L16 it was holding her: grandmother's ghost hand on his shoulder
    f18 = fa(470, "neutral", "watch", -1)
    ghost = S6.ghost_char("grandma", 600, 1185, 780, flip=-1, alpha=130, seed=21)
    add("L16", 0, VD("dusk"), K(1.12, 1.0, 400, 380, 800, 700), [f18], front=[cot(470, 995), hold(f18, "watch", lambda c, x, y, h, gt: S6.old_watch(x, y - 10, 0.16, (4, 10), 0.0, 0.0, 0.8)(c, 0, gt, 0))], extras=[ghost, S6.shine_sparks(420, 900, 6, 5, 160)], overlay=[S6.warm_wash("#ffb060", 30, 1.0)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    out = [("tick", T("L03", 5) + 0.1 + k * 0.5, -22, {}) for k in range(5)]
    out += [("bell", T("L12", 6), -18, {}), ("pop", T("L08", 12), -20, {}), ("bell", T("L16", 0), -20, {})]
    return out
