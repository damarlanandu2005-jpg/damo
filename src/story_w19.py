"""W19 - The village clock five minutes slow (twist story, bilingual EN+TE test). Scenes in scenes7.py (clock tower, bus)."""
import os
import tcommon
LINES = tcommon.lines_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "scripts", "twist_story", "w19_slow_clock.txt"))
RESPELL = {"ramaiah": "rama", "ramaiah's": "rama"}
CAP = {}
GAP = 0.30
CAP = {}
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import skia
import engine as E
from tkit5 import *
from rig import fill, stroke, SPECS, _sp
import scenes6 as S6
import scenes7 as S7

def caption(c, T, tl, fonts):
    pass   # bilingual test: no burned-in captions (one picture, two audio tracks)
MUSIC = dict(bpm=66, wind=-70, gain=-27, semi=0)

SPECS.update({
    "ramaiah": _sp(coat="#d8c8a0", coat2="#b8a478", pants="#e8e2d0", shoe="#3a2a20", hat=None, glasses=True, mustache="#d0d0d0", brow="#c8c8c8", kind="waist"),
    "officer": _sp(coat="#b8a070", coat2="#8a7448", pants="#6a5a3a", shoe="#2a2018", hat="cap", hatc="#8a7448", mustache="#2a2018", brow="#2a2018", kind="suit", tie="#6a4a2a"),
    "daughter": _sp(coat="#e86a9a", coat2="#b8406c", pants="#b8406c", shoe="#2a2018", hat=None, brow="#3a2a20", kind="apron", long=True, trim="#ffffff"),
})
Y = 1190


def make_shots(tl, B):
    L = B.L; T = B.T

    def add(line, w, scene, cm, actors=(), extras=(), **k):
        acts = [a for a in actors if hasattr(a, "x")]; walkers = [a for a in actors if not hasattr(a, "x")]
        B.add(line, w, scene, cm, acts, list(extras) + walkers, **k)
    walk = E.walker
    ram = lambda x=330, ex="neutral", ar="down", fl=1, h=760, y=Y, seed=1, **k: act("ramaiah", x, h, ex, ar, seed, flip=fl, y=y, **k)
    off = lambda x=330, ex="neutral", ar="down", fl=1, h=780, y=Y, seed=2, **k: act("officer", x, h, ex, ar, seed, flip=fl, y=y, **k)
    dau = lambda x=330, ex="worry", ar="down", fl=1, h=560, y=Y, seed=5, **k: act("daughter", x, h, ex, ar, seed, flip=fl, y=y, **k)
    kid = lambda x, h=540, ex="worry", ar="down", s=11, fl=1, y=Y: act("kid", x, h, ex, ar, s, flip=fl, y=y)
    # ============================================================== L01 hook
    add("L01", 0, S(S7.square, "day", (8, 0)), K(1.0, 1.12, 360, 360, 740, 640), [], extras=[exclaim(560, 520, 1.1, 0.5, "?", "#ffffff")], overlay=[])
    add("L01", 4, S(S7.square, "day", (8, 0), False), K(1.0, 1.06, 360, 360, 700, 680), [], extras=[S7.clock_face(360, 640, 250, 0, 0, 0.0, 0.1, 8.0, True)], overlay=[S6.time_tag(360, 230, "5 MIN SLOW", 0.3, "#ff9a6a")])
    # ============================================================== L02 morning, climbs, turns the hands back
    add("L02", 0, S(S7.square, "dawn", (8, 5)), K(1.0, 1.05, 360, 360, 760, 740), [walk("ramaiah", 90, 330, Y, 700, "neutral", "down", 1, speed=2.0)], overlay=[label("EVERY MORNING", 230, "#ffb070")])
    add("L02", 4, S(S7.clock_room, "dawn"), K(1.0, 1.05, 360, 360, 760, 740), [ram(250, "determined", "lever", 1, 740)])
    add("L02", 8, S(S7.clock_room, "dawn"), K(1.0, 1.1, 360, 360, 700, 680), [], extras=[S7.clock_face(360, 640, 250, 5, 0, 0.3, 1.3, 8.0), S7.hand_on_hands(360, 640, 1.3, 0.3, 1.3, 30, 0)], overlay=[label("5 MINUTES BACK", 230, "#ffd84a")])
    # ============================================================== L03 villagers laughed
    n1 = act("citizen_w", 150, 720, "grin", "cross", 4, y=1180)
    n2 = act("citizen_m", 380, 700, "smug", "hips", 6, flip=-1, y=1190)
    n3 = act("citizen_w2", 590, 680, "grin", "cross", 7, flip=-1, y=1175)
    add("L03", 0, S(S7.square, "day", (8, 0)), K(1.0, 1.06, 360, 360, 780, 780), [n1, n2, n3], extras=[ha_texts(5, 8)])
    # ============================================================== L04 officer shouts
    o4 = off(230, "determined", "hips", 1, 800, talk=(T("L04", 3), L["L04"]["end"]))
    r4 = ram(560, "worry", "down", -1, 620)
    add("L04", 0, S(S7.square, "day", (8, 0)), K(1.0, 1.06, 360, 360, 760, 780), [o4, r4], extras=[exclaim(250, 560, 0.9, 0.8, "!", "#ff6a5a")])
    add("L04", 7, S(S7.clock_room, "day"), K(1.0, 1.1, 360, 360, 700, 700), [], extras=[S7.iron_key(360, 640, 1.6, -0.3, 1.0, 140)], overlay=[label("I WILL TAKE THE KEY!", 230, "#ff6a5a")])
    # ============================================================== L05 Ramaiah: please, leave it
    r5 = ram(400, "worry", "clutch", 1, 790, talk=(T("L05", 3), L["L05"]["end"]))
    add("L05", 0, S(S7.clock_room, "dawn"), K(1.0, 1.1, 360, 380, 760, 760), [r5], extras=[exclaim(540, 700, 0.5, 0.2, "...", "#ffffff")])
    # ============================================================== L06 officer took the key
    add("L06", 0, S(S7.square, "day", (8, 0)), K(1.0, 1.04, 360, 360, 780, 780), [walk("officer", 220, 620, Y, 780, "determined", "hips", 2, speed=2.2), ram(130, "worry", "beg", 1, 700)])
    add("L06", 4, S(S7.clock_room, "day"), K(1.0, 1.08, 360, 360, 700, 700), [], extras=[S6.hand_holding(360, 880, 1.7, 1.0), S7.iron_key(360, 640, 1.2, -0.4)])
    # ============================================================== L07 perfect clock, bus leaves on time
    add("L07", 0, S(S7.square, "dawn", (8, 0)), K(1.0, 1.1, 360, 360, 740, 640), [], overlay=[label("NEXT MORNING", 230, "#ffb070")])
    add("L07", 5, S(S7.clock_room, "day"), K(1.0, 1.06, 360, 360, 660, 660), [], extras=[S7.clock_face(360, 640, 250, 0, 0, 0.0, 0.1, 8.0, True), S6.shine_sparks(360, 640, 6, 3, 220)], overlay=[label("PERFECT TIME", 230, "#6ad8a0")])
    add("L07", 8, S(S7.tower_far, "day", (8, 0)), K(1.0, 1.05, 360, 360, 760, 760), [], extras=[S7.school_bus(620, -420, 1010, 0.62, 0.9, 3.0, -1)])
    # ============================================================== L08 children running, five minutes late
    ks = [walk("kid", -150, 190, Y, 540, "worry", "panic", 11, speed=4.0, end=0.9), walk("kid", -260, 120, Y, 520, "panic", "panic", 12, speed=4.2, end=0.9), walk("daughter", -360, 280, Y, 560, "worry", "panic", 5, speed=4.0, end=0.95), walk("kid", -460, 40, Y, 500, "worry", "panic", 13, speed=4.3, end=0.95)]
    add("L08", 0, S(S7.road, "day"), K(1.0, 1.04, 360, 360, 780, 780), ks)
    add("L08", 5, S(S7.road, "day"), K(1.0, 1.05, 360, 360, 740, 740), [kid(110, 540, "worry", "panic", 11), kid(260, 520, "panic", "panic", 12), dau(420, "worry", "panic", 1, 560), kid(580, 500, "worry", "panic", 13, -1)], overlay=[S6.time_tag(360, 230, "5 MIN LATE", 0.3, "#ff6a5a")])
    # ============================================================== L09 bus was gone
    add("L09", 0, S(S7.road, "day"), K(1.0, 1.06, 360, 360, 760, 760), [], extras=[S7.school_bus(300, -520, 880, 0.35, 0.0, 1.0, -1), exclaim(360, 800, 1.0, 0.8, "?", "#ffffff")])
    # ============================================================== L10 officer's daughter crying
    add("L10", 0, S(S7.road, "day"), K(1.0, 1.04, 360, 360, 780, 780), [kid(110, 540, "worry", "down", 11), kid(250, 520, "worry", "shrug", 12), dau(450, "worry", "down", 1, 580), kid(600, 500, "worry", "down", 13, -1)], extras=[S7.school_bag(60, 1110, 0.5, 20)])
    add("L10", 4, S(S7.road, "day"), K(1.2, 1.3, 440, 440, 880, 900), [dau(450, "worry", "down", 1, 600)], extras=[S7.tear(430, 1000, 0.3), S7.tear(485, 1005, 0.8)])
    add("L10", 9, S(S7.road, "dusk"), K(1.0, 1.05, 360, 360, 760, 780), [dau(360, "worry", "down", 1, 470, y=1260)], extras=[S7.school_bag(480, 1240, 0.55, -14)], overlay=[S6.dark_fade(30)])
    # ============================================================== L11 evening, officer asks why
    add("L11", 0, S(S7.square, "dusk", (8, 0)), K(1.0, 1.05, 360, 360, 780, 780), [walk("officer", 80, 320, Y, 780, "neutral", "down", 2, speed=2.0)], overlay=[label("THAT EVENING", 230, "#ffb070")])
    o11 = off(210, "confused", "down", 1, 780, talk=(T("L11", 9), L["L11"]["end"]))
    add("L11", 4, S(S7.clock_room, "dusk"), K(1.0, 1.06, 360, 380, 760, 760), [o11, ram(520, "neutral", "down", -1, 760)], extras=[exclaim(220, 560, 0.9, 2.0, "?", "#ffffff")])
    # ============================================================== L12 Ramaiah looks at the road
    add("L12", 0, S(S7.road, "dusk"), K(1.0, 1.1, 360, 360, 760, 740), [], extras=[], overlay=[S6.warm_wash("#ffb060", 30, 0.8)])
    # ============================================================== L13 my son missed that bus by one minute
    r13 = ram(400, "neutral", "clutch", 1, 790, talk=(T("L13", 0), B.wd[L["L13"]["w0"] + 8]["start"]))
    add("L13", 0, S(S7.clock_room, "dusk"), K(1.0, 1.1, 360, 380, 760, 760), [r13])
    boy = walk("kid", -150, 340, Y, 520, "worry", "panic", 14, speed=4.2, end=1.0)
    add("L13", 2, S(S7.road, "dusk"), K(1.0, 1.05, 360, 360, 780, 780), [boy], extras=[S7.school_bus(300, -520, 880, 0.35, 0.0, 1.0, -1)], overlay=[S6.sepia(70)])
    add("L13", 6, S(S7.road, "dusk"), K(1.0, 1.08, 360, 360, 760, 760), [kid(300, 540, "worry", "down", 14)], extras=[S7.school_bag(130, 1240, 0.55, 18)], overlay=[S6.sepia(70), S6.time_tag(360, 230, "1 MINUTE", 0.2, "#ffd84a")])
    # ============================================================== L14 he never came home
    add("L14", 0, S(S7.road, "dusk"), K(1.0, 1.06, 360, 360, 840, 800), [], extras=[S7.school_bag(360, 1230, 0.7, 14)], overlay=[S6.dark_fade(70), S6.sepia(50)])
    # ============================================================== L15 officer said nothing / L16 key back
    add("L15", 0, S(S7.clock_room, "dusk"), K(1.0, 1.06, 360, 380, 760, 760), [off(210, "neutral", "down", 1, 780), ram(520, "neutral", "down", -1, 760)])
    add("L16", 0, S(S7.clock_room, "dusk"), K(1.0, 1.1, 360, 360, 700, 700), [], extras=[S6.hand_holding(360, 900, 1.7, 1.0), S7.iron_key(360, 640, 1.3, -0.3, 1.0, 160), S6.ripple(360, 640, 0.3), S6.shine_sparks(360, 640, 6, 5, 200)], overlay=[S6.warm_wash("#ffc878", 45, 0.8)])
    # ============================================================== L17 never slow / L18 waiting for the children
    add("L17", 0, S(S7.square, "dusk", (8, 0)), K(1.08, 1.0, 360, 360, 680, 760), [], extras=[S6.shine_sparks(360, 580, 8, 4, 260)], overlay=[S6.warm_wash("#ffb060", 40, 0.6)])
    boys = [walk("kid", -150, 200, Y, 540, "grin", "cheer", 11, speed=4.0, end=0.8), walk("kid", -260, 330, Y, 520, "cheer", "cheer", 12, speed=4.2, end=0.85), walk("daughter", -360, 450, Y, 560, "grin", "cheer", 5, speed=4.0, end=0.9)]
    add("L18", 0, S(S7.tower_far, "dawn", (8, 0)), K(1.0, 1.06, 360, 360, 760, 760), boys, extras=[S7.school_bus(300, 300, 1000, 0.6, 0.0, 1.0, -1)], overlay=[S6.warm_wash("#ffc878", 40, 0.7)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    out = [("tick", T("L01", 0) + 0.3 + k * 0.6, -22, {}) for k in range(4)]
    out += [("clunk", T("L06", 4), -22, {}), ("bell", T("L16", 0), -20, {}), ("bell", T("L18", 0) + 0.2, -20, {})]
    return out
