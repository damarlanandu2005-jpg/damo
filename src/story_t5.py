"""T5 - Why Parachutes Have a Hole. Rich rebuild: glossy assets, living backgrounds, real actions."""
import tcommon
LINES = tcommon.lines_from("t5_hole_in_parachute.txt")
RESPELL = {"rigger": "ringer", "canopies": "canopy"}
CAP = {}
GAP = 0.28
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import math
import skia
import engine as E
from tkit5 import *
from tkit import K as _K
import tkit5 as K5
import scenes4 as S4
import scenes5 as S5
from tkit import calendar, sfx_word
from scenes5 import confetti
from engine import walker
from rig import fill, stroke
from scenes3 import poly, rr
from scenes2 import draw_text

caption = tcommon.make_caption(y=0.865)
MUSIC = dict(bpm=104, wind=-70, gain=-30, semi=0)

K = lambda z0=1.0, z1=1.06, x0=360, x1=360, y0=780, y1=800: _K(z0, z1, x0, x1, y0 - 90, y1 - 90)
Y0 = 1090
BLUE = ("#3a6ad8", "#ffffff"); RED_ = ("#ff4a3a", "#fff4d0"); GOLD = ("#ffd23a", "#ffffff"); GREEN = ("#3ac860", "#ffffff")


def make_shots(tl, B):
    add = B.add; L = B.L; T = B.T
    BS = sx(S5.sewshop, "blue"); RS = sx(S5.sewshop, "red"); AF = sx(S5.airfield); FE = sx(S5.festival); WM = sx(S5.sewshop, "warm")
    BU = lambda c1="#ff8a2a", c2="#ffc23a", mid="#fff0b0": S(S4.burst, c1, c2, mid)
    SKYP = sx(S5.sky_fall, "day", 0, False); SKYF = lambda sp=70, gy=1500: sx(S5.sky_fall, "day", sp, True, gy)
    hero = lambda x=300, h=600, ex="smug", ar="hips", **k: act("hero5", x, h, ex, ar, 1, y=Y0, **k)
    boss = lambda x=560, h=600, ex="neutral", ar="hips", fl=-1, **k: act("boss_f", x, h, ex, ar, 2, flip=fl, y=Y0, **k)
    bossr = lambda x=500, h=620, ex="grin", ar="hips", fl=-1, **k: act("boss_r", x, h, ex, ar, 6, flip=fl, y=Y0, **k)
    rival = lambda x=560, h=600, ex="smug", ar="hips", fl=-1, **k: act("rival", x, h, ex, ar, 3, flip=fl, y=Y0, **k)
    cb = lambda x, h=520, ex="grin", ar="hips", s=11, fl=1: act("crew_b", x, h, ex, ar, s, flip=fl, y=Y0 + 10)
    cr = lambda x, h=520, ex="smug", ar="hips", s=14, fl=-1: act("crew_r", x, h, ex, ar, s, flip=fl, y=Y0 + 10)
    rope = lambda x, y0, y1: (lambda c, t, gt, f: c.drawLine(x, y0, x, y1, stroke(OUTLINE, 5)))
    bob_arrow = lambda x, y, col_="#ffd23a": (lambda c, t, gt, f: poly(c, [(x - 40, y - 60 + 14 * math.sin(gt * 6)), (x + 40, y - 60 + 14 * math.sin(gt * 6)), (x, y + 14 * math.sin(gt * 6))], col_, 6))
    # ---------------- L01 hook
    add("L01", 0, BS, K(1.0, 1.05, 330, 350, 800, 810), [hero(340, 640, "smug", "reach")],
        extras=[rope(520, 90, 600), hole_canopy(520, 740, 0.62, 0.95, 0.5, 60, *BLUE), scissors_cut(520, 600, 0.9, 0.15, 1.1), sparks(520, 570, 12, 3)])
    add("L01", 8, BS, K(1.0, 1.05, 360, 360, 780, 800), [hero(150, 520, "grin", "hips"), cb(600, 480, "grin", "cheer", 12, -1)],
        extras=[washline([(120, 0.3, 30, *RED_), (240, 0.3, 30, *BLUE), (360, 0.3, 30, *GOLD), (480, 0.3, 30, *GREEN), (600, 0.3, 30, *RED_)], 470)], overlay=[label("EVERY ONE HAS A HOLE", 230, "#4aa8ff")])
    add("L01", 10, BS, K(1.0, 1.1, 360, 360, 860, 900), [hero(360, 780, "smug", "hips")], overlay=[label("ON PURPOSE", 230)])
    # ---------------- L02 race
    add("L02", 0, sx(split_shops), K(1.0, 1.05, 360, 360, 780, 800), [cb(90, 540, "grin", "cheer", 11), hero(290, 600, "determined", "hips"), cr(440, 540, "smug", "cross", 14), rival(640, 600, "smug", "hips")],
        extras=[sm(190, 1070, 0.55, "#3a6ad8"), sm(530, 1070, 0.55, "#ff4a3a")])
    add("L02", 5, FE, K(1.0, 1.08, 360, 360, 880, 840), [], extras=[confetti(80, 3, 120)])
    add("L02", 9, BU(), K(1.0, 1.04, 360, 360, 700, 700), [], extras=[stopwatch(360, 720, 1.3)], overlay=[label("FIRST ONE WINS", 230)])
    add("L02", 13, SKYF(40, 1250), K(1.0, 1.06, 360, 360, 760, 800), [], extras=[jumper5(130, 420, 0.4, "crew_b", 0.03, 1.5, 28, *BLUE), jumper5(330, 300, 0.46, "kid", 0.03, 1.4, 28, *GOLD, seed=3), jumper5(540, 480, 0.4, "elder", 0.03, 1.7, 28, *GREEN, seed=4), jumper5(240, 760, 0.38, "citizen_w", 0.03, 1.3, 28, *RED_, seed=5), jumper5(600, 840, 0.34, "diner", 0.03, 1.6, 28, "#ff8ab8", "#ffffff", seed=6)], overlay=[label("EVERY JUMPER IN THE COUNTY", 230)])
    # ---------------- L03
    add("L03", 0, BS, K(1.0, 1.05, 360, 360, 800, 820), [cb(90, 520, "smug", "hips", 12), cb(250, 520, "grin", "cross", 13), hero(470, 560, "worry", "down"), cb(640, 520, "smug", "hips", 15, -1)], extras=[bob_arrow(470, 620)], overlay=[label("NEWEST RIGGER", 230)])
    add("L03", 3, BS, K(1.0, 1.08, 360, 360, 820, 860), [hero(360, 740, "worry", "hips")])
    # ---------------- L04
    add("L04", 0, BS, K(1.0, 1.06, 360, 360, 800, 820), [hero(170, 600, "determined", "hips"), boss(560, 620, "neutral", "hips")], extras=[rope(360, 90, 600), canopy_x(360, 800, 0.6, 60, *BLUE, 0.03, 300, False)])
    add("L04", 3, BS, K(1.0, 1.08, 400, 400, 800, 820), [hero(170, 600, "determined", "hips"), boss(560, 620, "shock", "raise_")], extras=[rope(360, 90, 600), canopy_x(360, 800, 0.6, 60, *BLUE, 0.03, 300, False), exclaim(560, 640, 1.0, 0.1)])
    add("L04", 5, BS, K(1.0, 1.12, 360, 360, 800, 820), [], extras=[rope(360, 90, 520), canopy_x(360, 780, 0.9, 60, *BLUE, 0.0, 300, False), bob_arrow(360, 440, "#ff4a3a")], overlay=[label("A HOLE?!", 230, "#ff6a5a")])
    add("L04", 6, BS, K(1.0, 1.08, 360, 360, 840, 860), [boss(360, 800, "shock", "raise_")], extras=[glasses_fog(360, Y0 - 800 * 0.77, 800)])
    # ---------------- L05 / L06
    add("L05", 0, BS, K(1.0, 1.08, 440, 440, 800, 820), [boss(520, 660, "shock", "finger", talk=(T("L05", 0), L["L05"]["end"])), hero(170, 600, "determined", "cross")], extras=[rope(330, 90, 600), canopy_x(330, 760, 0.55, 60, *BLUE, 0.03, 300, False)])
    add("L06", 0, SKYP, K(1.0, 1.05, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "solid", 0, 0.0, *BLUE)], overlay=[label("AIR GOES IN", 230)])
    add("L06", 3, SKYP, K(1.0, 1.05, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "hole", 0, 0.0, *BLUE), xmark(360, 500, 1.0, 0.1)], overlay=[label("NOT OUT?", 230, "#ff6a5a")])
    # ---------------- L07
    add("L07", 0, BS, K(1.0, 1.08, 360, 360, 800, 820), [hero(250, 640, "determined", "cross"), boss(560, 600, "sad", "hips")])
    add("L07", 3, BU("#ff3a2a", "#ff7a4a", "#ffd8c0"), K(1.0, 1.04, 360, 360, 700, 700), [], extras=[needle(360, 700, 1.5), xmark(360, 700, 1.7, 0.2)], overlay=[label("SEW IT SHUT?", 230)])
    # ---------------- L08 rival workshop
    add("L08", 0, RS, K(1.0, 1.06, 360, 360, 800, 820), [cr(110, 540, "grin", "cheer", 21), rival(520, 640, "smug", "cross"), cr(300, 520, "grin", "hips", 22)],
        extras=[washline([(110, 0.3, 0, *RED_), (240, 0.3, 0, "#ff8a3a", "#ffffff"), (370, 0.3, 0, *RED_), (500, 0.3, 0, "#ff8a3a", "#ffffff"), (630, 0.3, 0, *RED_)], 470), sm(210, 1040, 0.5, "#ff4a3a")])
    add("L08", 4, BU("#d84a3a", "#ff7a5a", "#ffd0c0"), K(1.0, 1.04, 360, 360, 700, 700), [], extras=[canopy_x(360, 860, 1.15, 0.0, *RED_, 0.0, 330)], overlay=[label("SOLID CANOPIES", 230)])
    add("L08", 7, BU("#d84a3a", "#ff7a5a", "#ffd0c0"), K(1.0, 1.04, 360, 360, 700, 700), [], extras=[canopy_x(360, 860, 1.15, 0.0, *RED_, 0.0, 330), no_hole(360, 860 - 230 * 1.15 * 0.795, 1.15, 0.3)], overlay=[label("NO HOLES AT ALL", 230)])
    add("L08", 11, S(calendar, "FINISHED", "EARLY"), cam(1.0), [])
    add("L08", 14, RS, K(1.0, 1.06, 360, 360, 800, 820), [cr(120, 540, "cheer", "raise_", 31), rival(360, 640, "cheer", "raise_", fl=1), cr(600, 540, "cheer", "raise_", 32)], extras=[confetti(60, 5, 150)])
    # ---------------- L09 / L10
    add("L09", 0, RS, K(1.0, 1.05, 300, 340, 800, 810), [rival(560, 620, "smug", "hips")], extras=[washline([(90, 0.32, 0, *RED_), (230, 0.32, 0, *RED_), (370, 0.32, 0, *RED_)], 480)])
    add("L09", 3, BU("#d84a3a", "#ff7a5a", "#ffd0c0"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[umbrella(360, 700, 1.15, "#d8352a", "#ffffff", 0.5), ], overlay=[label("PERFECT UMBRELLAS", 230)])
    add("L10", 0, BS, K(1.0, 1.06, 360, 360, 800, 820), [hero(170, 620, "sad", "down")], extras=[rope(520, 90, 520), canopy_x(520, 700, 0.6, 60, *BLUE, 0.03, 300, False)])
    add("L10", 4, BU("#ff8ab8", "#ffb0d0", "#fff0f8"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[topview(360, 700, 1.0, 60, *BLUE, 10, 0.0, 0.7)], overlay=[label("A DOUGHNUT", 230, "#ff6aa8")])
    # ---------------- L11 papers + festival
    add("L11", 0, S(S4.newspaper, "SWISS CHEESE CHUTE", "FESTIVAL LAUGHS"), cam(1.0), [], extras=[canopy_x(360, 960, 0.36, 60, *BLUE, 0.0, 300, False), cheese(470, 1010, 0.4)])
    add("L11", 5, BU("#ffd23a", "#ffe270", "#fff8c8"), K(1.0, 1.04, 360, 360, 700, 700), [], extras=[cheese(190, 870, 0.9, -0.1), canopy_x(520, 760, 0.62, 60, *BLUE, 0.03, 300, False)])
    add("L11", 10, FE, K(1.0, 1.06, 360, 360, 840, 820), [cb(70, 440, "sad", "down", 51), cb(170, 440, "worry", "down", 52), act("mayor", 340, 600, "cheer", "raise_", 5, y=Y0), cr(560, 520, "cheer", "raise_", 53, -1), cr(650, 500, "cheer", "cheer", 54, -1)],
        extras=[canopy_x(340, 440, 0.45, 0, *RED_, 0.02, 300, False), stamp(520, 560, "WINNER", 0.9, "#2aa84a", 0.7), confetti(40, 8, 100)])
    # ---------------- L12 test day
    add("L12", 0, AF, K(1.0, 1.06, 360, 360, 820, 830), [], extras=[walker("hero5", 60, 330, 1100, 600, "smug", "hips", 1, None, 2.2, 0.0, 0.8), crowd_far(7)], overlay=[label("TEST DAY", 230)])
    add("L12", 5, SKYF(40, 2000), K(1.0, 1.04, 360, 360, 780, 780), [], extras=[plane_fly(-200, 920, 520, 0.7, "#ffd23a", 1), qmarks()], overlay=[label("SOMETHING WEIRD...", 230, "#ffe45e")])
    add("L12", 7, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[faller(360, 200, 360, 720, 640, "hero5", "panic", "raise_", 4)])
    # ---------------- L13 floats down
    add("L13", 0, SKYF(120, 1160), K(1.0, 1.04, 360, 360, 780, 780), [], extras=[jumper5(360, 300, 0.8, "hero5", 0.0, 3.0, 60, "#ff4a3a", "#fff4d0", 470, "cheer", "cheer", 7, 0, 620), dashed(360, 280, 1300)], overlay=[label("STRAIGHT AND STEADY", 230, "#7ad05a")])
    add("L13", 4, SKYF(120, 1160), K(1.0, 1.04, 360, 360, 780, 780), [], extras=[jumper5(360, 520, 0.8, "hero5", 0.0, 3.0, 60, "#ff4a3a", "#fff4d0", 470, "grin", "cheer", 7, 0, 700), dashed(360, 280, 1300), checkmark(560, 380, 0.6, 0.3)])
    add("L13", 7, AF, K(1.0, 1.04, 360, 360, 760, 780), crowd(8, 1110, 6, 20, 700, 380, 470, cheer=True), extras=[jumper5(360, 260, 0.45, "hero5", 0.0, 3.0, 60, "#ff4a3a", "#fff4d0", 470, "grin", "cheer", 7, 0, 420), ha_texts(5, 8)], overlay=[label("EVERYONE LAUGHS", 230)])
    # ---------------- L14 / L15 / L16
    add("L14", 0, AF, K(1.0, 1.1, 360, 360, 840, 860), [boss(360, 700, "sad", "down", -1)], extras=[exclaim(520, 640, 1.0, 0.3, "...", "#ffffff")])
    add("L15", 0, BU("#7ad0ff", "#a8e4ff", "#f0fbff"), K(1.0, 1.04, 360, 360, 700, 700), [], extras=[bucket(360, 760, 1.2)], overlay=[label("A LEAKY BUCKET!", 230)])
    add("L16", 0, BS, K(1.0, 1.05, 360, 360, 800, 800), [hero(360, 700, "smug", "finger")], extras=[dim(150), spotlight(360, 120, 1260, 60, 300, 130)], overlay=[label("THE SECRET", 230)])
    # ---------------- L17 solid explainer
    add("L17", 0, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "solid", 0, 0.05, *RED_)], overlay=[label("SOLID CANOPY", 230)])
    add("L17", 3, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "solid", 1, 0.2, *RED_)], overlay=[label("AIR SPILLS OUT", 230, "#ffd23a")])
    add("L17", 7, SKYP, K(1.0, 1.06, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "solid", 1, 0.2, *RED_, glow_edges=True)], overlay=[label("FROM THE EDGES", 230, "#ff6a5a")])
    add("L17", 8, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "solid", 1, 0.25, *RED_)], overlay=[label("FIRST ONE SIDE", 230)])
    add("L17", 11, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "solid", -1, 0.25, *RED_)], overlay=[label("THEN THE OTHER", 230)])
    add("L17", 15, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "solid", 2, 0.4, *RED_, trail=True)], overlay=[label("SWINGS SIDE TO SIDE", 230, "#ff6a5a")])
    # ---------------- L18 hole explainer
    add("L18", 0, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "hole", 0, 0.0, *BLUE)], overlay=[label("A SMALL HOLE", 230)])
    add("L18", 6, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "hole", 0, 0.0, *BLUE, speed=1.4)], overlay=[label("AIR ESCAPES", 230, "#ffd23a")])
    add("L18", 9, SKYP, K(1.1, 1.25, 360, 360, 560, 520), [], extras=[air_view(360, 700, 1.0, "hole", 0, 0.0, *BLUE, speed=0.8)], overlay=[label("SMOOTHLY", 230, "#ffd23a")])
    add("L18", 12, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[air_view(360, 700, 1.0, "hole", 0, 0.0, *BLUE), checkmark(580, 420, 0.7, 0.9)], overlay=[label("HANGS STILL", 230, "#7ad05a")])
    # ---------------- L19 / L20
    add("L19", 0, BS, K(1.0, 1.1, 360, 360, 820, 850), [bossr(420, 780, "grin", "hips")], extras=[sparks(300, 900, 8, 4, "#ffe45e")])
    add("L20", 0, BU("#ff8a2a", "#ffc23a", "#fff0b0"), K(1.0, 1.04, 360, 360, 780, 780), [bossr(200, 640, "cheer", "raise_", 1), hero(540, 640, "cheer", "raise_", flip=-1)], extras=[confetti(80, 2, 220)])
    # ---------------- L21 festival day
    add("L21", 0, FE, K(1.0, 1.06, 360, 360, 860, 820), crowd(8, 1110, 8, 10, 710, 440, 520, cheer=True), extras=[confetti(60, 4, 100)])
    add("L21", 5, FE, K(1.0, 1.04, 360, 360, 840, 800), crowd(9, 1110, 9, 10, 710, 460, 540, cheer=True))
    add("L21", 7, FE, K(1.0, 1.04, 360, 360, 1000, 420), [], extras=[plane_fly(-150, 700, 360, 0.55, "#ffd23a", 1)], overlay=[label("EVERYONE LOOKS UP", 230)])
    # ---------------- L22 mayor
    add("L22", 0, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[plane_fly(-200, 920, 520, 0.8, "#d8352a", 1)])
    add("L22", 2, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[faller(360, 180, 360, 760, 640, "mayor", "shock", "raise_", 3, 0.2)], overlay=[label("THE MAYOR JUMPS", 230)])
    add("L22", 7, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[jumper5(360, 560, 0.95, "mayor", 0.05, 3.0, 0, "#ff4a3a", "#fff4d0", 470, "cheer", "cheer", 5), flash(0.0, 0.25)], overlay=[label("SOLID CANOPY", 230)])
    add("L22", 10, SKYP, K(1.0, 1.04, 360, 360, 780, 780), [], extras=[jumper5(360, 560, 0.95, "mayor", 0.2, 3.0, 0, "#ff4a3a", "#fff4d0", 470, "worry", "panic", 5)])
    add("L22", 11, SKYP, K(1.0, 1.06, 360, 360, 780, 780), [], extras=[jumper5(360, 560, 0.95, "mayor", 0.38, 3.0, 0, "#ff4a3a", "#fff4d0", 470, "worry", "panic", 5)], overlay=[label("WIDER...", 230, "#ffd23a")])
    add("L22", 13, SKYP, K(1.0, 1.08, 360, 360, 780, 780), [], extras=[jumper5(360, 560, 0.95, "mayor", 0.6, 3.0, 0, "#ff4a3a", "#fff4d0", 470, "panic", "panic", 5)], overlay=[label("AND WIDER...", 230, "#ff9a3a")])
    add("L22", 15, SKYP, K(1.0, 1.1, 360, 360, 780, 780), [], extras=[jumper5(360, 560, 0.95, "mayor", 0.85, 3.0, 0, "#ff4a3a", "#fff4d0", 470, "panic", "panic", 5)], overlay=[label("AND WIDER!", 230, "#ff6a5a")])
    add("L22", 18, SKYP, K(1.0, 1.1, 360, 360, 900, 900), [], extras=[jumper5(360, 560, 1.15, "mayor", 0.5, 3.4, 0, "#ff4a3a", "#fff4d0", 470, "cheer", "raise_", 5, talk=(T("L22", 19), L["L22"]["end"]))])
    add("L23", 0, S(S5.splash), K(1.0, 1.06, 440, 440, 900, 920), [], overlay=[word_pop("SPLASH!", 0.0)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    return [("crash", T("L23", 0), -9, {}), ("pop", T("L22", 7), -11, {}), ("pop", T("L01", 0) + 1.0, -12, {}), ("clunk", T("L04", 3), -13, {}), ("pop", T("L16", 0), -12, {}), ("pop", T("L12", 7), -12, {}), ("pop", T("L11", 10) + 0.9, -12, {})]
