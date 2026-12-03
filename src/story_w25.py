"""W25 - Siege of Leiden (bilingual EN+TE). Scenes/props in scenes12.py. No burned captions, icons only."""
import os, math
import tcommon
_SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "scripts", "twist_story", "w25_leiden_dikes.txt")
# one script line = one LINES entry (bilingual: line N must equal Telugu line N)
LINES = [(f"L{i + 1:02d}", l.strip(), "n", 0.0) for i, l in enumerate(x for x in open(_SCRIPT, encoding="utf8") if x.strip() and not x.lstrip().startswith("#"))]
RESPELL = {"leiden": "lyden"}
CAP = {}
GAP = 0.30
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import skia
import engine as E
from tkit5 import *
from tkit import crowd
from rig import fill, stroke, SPECS, _sp
import scenes6 as S6
import scenes10 as S10
import scenes11 as S11
import scenes12 as S12
from tkit import S
from tkit import K


def caption(c, T, tl, fonts):
    pass   # bilingual: one picture, two audio tracks, no burned-in text
MUSIC = dict(bpm=78, wind=-66, gain=-27, semi=-2)
Y = 1190



def make_shots(tl, B):
    L = B.L; T = B.T

    def add(line, w, scene, cm, actors=(), extras=(), **k):
        acts = [a for a in actors if hasattr(a, "x")]; walkers = [a for a in actors if not hasattr(a, "x")]
        B.add(line, w, scene, cm, acts, list(extras) + walkers, **k)
    wk = lambda sp, x0, x1, y, h, ex, ar, sd, spd=1.6, dl=0.0, en=1.0, carry=None: E.walker(sp, x0, x1, y, h, ex, ar, sd, speed=spd, delay=dl, end=en, carry=carry)
    A_ = lambda spec, x, ex="neutral", ar="down", fl=1, h=330, y=Y, seed=3, **k: act(spec, x, h, ex, ar, seed, flip=fl, y=y, **k)
    PD = S(S12.polder, "day"); PG = S(S12.polder, "grey"); PS = S(S12.polder, "storm")
    CG = S(S12.city, "grey"); ST = S(S12.street, "grey"); PT = S(S12.plan_table, "warm")
    COOL = S12.cool; WARM = S12.warm
    FULL = lambda z0=1.0, z1=1.05, x=360, y0=640, y1=640: K(z0, z1, x, x, y0, y1)
    DUT = S12.DUTCH; SPN = S12.SPAN; THN = S12.THIN
    HZ = S11.haze(840, 960, 70, "#d8e0e8")
    WATER = "#4a8ac0"

    def line_up(specs, xs, y, h, ex, ar, fl, seed, hj=0.06):
        import random as _r
        r = _r.Random(seed); out = []
        for i, x in enumerate(xs):
            out.append(act(specs[i % len(specs)], x, h * (1 + r.uniform(-hj, hj)), ex, ar, seed * 10 + i, flip=fl if not isinstance(fl, (list, tuple)) else fl[i % len(fl)], y=y + r.uniform(-6, 6)))
        return out

    def dig_crew(seed=3, hs=300, y=1210):
        return [A_("dutch", 140, "grin", "reach", 1, hs, y, seed), A_("dutch3", 290, "neutral", "reach", 1, hs, y + 14, seed + 1)]

    # ==== L01 The Dutch cut open their own dikes on purpose.   (hook: diggers hacking a dike open)
    def opening(d0=0.0):
        return [S12.breach(520, 1010, 1.35, 0.3, 1.2, 1.0, 1), S12.pickaxe(250, 1100, 1.2, 1.0, 1), S12.pickaxe(400, 1115, 1.2, 1.0, 1), S12.shovel_dirt(450, 1040, 1.2, 7, 4), S12.flood(1222, 0.4, 2.0, 24, WATER, flow=0.6)]
    add("L01", 0, PD, FULL(1.0, 1.06), [A_("dutch", 160, "grin", "reach", 1, 310, 1230, 3), A_("dutch3", 300, "neutral", "reach", 1, 310, 1240, 4)], extras=[S12.windmill(120, 880, 0.9, 0.5)] + opening(), overlay=[WARM(25)])
    add("L01", 3, PD, K(1.5, 1.7, 480, 480, 1030, 1010), [], extras=[S12.breach(480, 1190, 2.0, 0.0, 0.9, 1.2, 1), S12.shovel_dirt(380, 1170, 1.8, 8, 5)], overlay=[WARM(25)])
    add("L01", 6, PD, K(1.0, 1.1, 300, 300, 780, 800), [A_("farmer", 600, "shock", "raise_", -1, 300, 1215, 6), A_("farmer2", 470, "worry", "hips", -1, 290, 1225, 7)], extras=[S12.windmill(90, 880, 0.9, 0.6), S12.breach(180, 985, 1.0, 0.0, 0.5, 1.0, 1), S12.flood(1232, 0.0, 1.0, 14, WATER, flow=0.6)], front=[exclaim(540, 700, 0.8, 0.3, "!", "#ffe45e")], overlay=[WARM(20)])

    # ==== L02 It was 1574, and the city of Leiden was starving.
    add("L02", 0, CG, K(1.0, 1.08, 360, 360, 700, 720), [], extras=[HZ], front=[exclaim(360, 330, 0.7, 0.2, "1574", "#ffe45e")], overlay=[COOL(30)])
    add("L02", 5, ST, FULL(1.0, 1.06, 360, 640, 650), line_up(THN, (130, 290, 450, 600), 1215, 320, "sad", "down", (1, 1, -1, -1), 8), extras=[S12.bowl(210, 1240, 1.6), S12.bowl(520, 1245, 1.6)], overlay=[COOL(25)])

    # ==== L03 Spanish soldiers had surrounded it for almost a year, so their leader had a crazy plan: flood the farmland.
    add("L03", 0, CG, K(1.0, 1.12, 360, 360, 900, 900), line_up(SPN, (90, 220, 350, 480, 620), 1150, 190, "neutral", "hips", -1, 9), extras=[S12.spanish_camp(1, 1010, 4)], overlay=[COOL(15)])
    add("L03", 6, S(S12.city, "grey"), K(1.6, 1.75, 330, 330, 640, 640), [], extras=[S12.spanish_camp(1, 1020, 4), S11.calendar(560, 760, 0.9, 0.5, 5, 0.3)], overlay=[COOL(15)])
    add("L03", 9, PT, K(1.0, 1.06, 360, 360, 760, 760), [A_("prince", 130, "grin", "reach", 1, 430, 1320, 10), A_("dutch2", 600, "confused", "hips", -1, 400, 1320, 11)], extras=[], front=[S11.table(360, 1215, 720), S12.plan_map(360, 1100, 0.55, 0.6)], overlay=[WARM(25)])
    add("L03", 14, PD, FULL(1.0, 1.06), [], extras=[S12.windmill(110, 880, 0.9, 0.0), S12.windmill(600, 872, 0.9, 0.0), S12.flood(1030, 0.2, 2.2, 90, WATER, flow=0.4), S12.dash_arrow(80, 1180, 600, 1150, "#2a6ab8", 28, 0.4, 0.9)], overlay=[WARM(15)])

    # ==== L04 Farmers begged him to stop. Their homes would be underwater.
    add("L04", 0, PD, K(1.0, 1.1, 360, 360, 880, 880), [A_("farmer", 180, "beg", "raise_", 1, 330, 1215, 12), A_("farmer2", 350, "worry", "raise_", 1, 320, 1225, 13), A_("prince", 600, "neutral", "cross", -1, 330, 1215, 14)], extras=[S12.windmill(560, 880, 0.9, 0.0)], overlay=[WARM(20)])
    add("L04", 5, PD, K(1.15, 1.25, 360, 360, 940, 940), [A_("farmer", 120, "sad", "down", 1, 320, 1215, 15)], extras=[S12.farmhouse(480, 1090, 1.5, 90)], overlay=[WARM(15)])

    # ==== L05 He did it anyway, on the third of August.
    add("L05", 0, PD, FULL(1.0, 1.06, 360, 640, 650), [A_("prince", 90, "neutral", "reach", 1, 330, 1215, 16), A_("dutch", 250, "grin", "reach", 1, 310, 1225, 17), A_("dutch3", 400, "grin", "reach", 1, 300, 1235, 18)], extras=[S12.breach(590, 1010, 1.2, 0.0, 1.0, 0.5, 1), S12.pickaxe(300, 1100, 1.2, 1.0, 1), S12.pickaxe(440, 1110, 1.2, 1.0, 1), S12.shovel_dirt(470, 1030, 1.1, 6, 3)], front=[exclaim(360, 330, 1.0, 0.6, "AUG 3", "#ffe45e")], overlay=[WARM(20)])
    add("L05", 4, PD, K(1.3, 1.4, 420, 420, 1060, 1060), [A_("dutch", 250, "grin", "reach", 1, 330, 1245, 8)], extras=[S12.breach(480, 1030, 1.5, 0.0, 0.8, 0.5, 1), S12.pickaxe(350, 1130, 1.3, 1.0, 1), S12.shovel_dirt(420, 1010, 1.4, 7, 6)], overlay=[WARM(20)])

    # ==== L06 And nothing happened. The water barely rose.
    add("L06", 0, PG, K(1.0, 1.06, 360, 360, 880, 880), [A_("dutch", 130, "confused", "hips", 1, 310, 1215, 19), A_("prince", 300, "worry", "cross", 1, 330, 1215, 20), A_("farmer", 600, "grin", "hips", -1, 300, 1225, 21)], extras=[S12.puddles(1010, 6, 3), S12.windmill(500, 880, 0.9, 0.0)], front=[exclaim(220, 600, 0.7, 0.4, "?", "#ffe45e")], overlay=[COOL(15)])
    add("L06", 3, PG, K(1.2, 1.3, 360, 360, 1030, 1030), [], extras=[S12.flood(1170, 0.0, 2.0, 14, "#6a9ec0", flow=0.0, wave=0.6), S12.puddles(1020, 5, 4)], overlay=[COOL(15)])

    # ==== L07 The rescue boats sat stuck, just out of reach of the hungry city.
    add("L07", 0, PG, FULL(1.0, 1.05, 360, 640, 660), [], extras=[S12.mud_boat(150, 1070, 0.8, 1, 10), S12.mud_boat(360, 1110, 0.9, 1, -8), S12.mud_boat(560, 1070, 0.8, -1, 8), S12.puddles(1000, 5, 5), S12.windmill(600, 878, 0.9, 0.0)], overlay=[COOL(15)])
    add("L07", 6, CG, K(1.1, 1.18, 360, 360, 900, 900), [], extras=[S12.mud_boat(190, 1210, 0.75, 1, 10), S12.mud_boat(540, 1190, 0.75, -1, -9)] + [], front=[], overlay=[COOL(15)])
    add("L07", 9, CG, K(1.0, 1.06, 360, 360, 900, 900), line_up(THN, (110, 250, 400, 560), 1230, 290, "sad", "reach", 1, 22), extras=[S12.bowl(660, 1250, 1.3)], overlay=[COOL(20)])

    # ==== L08 Weeks went by. Then, around the first of October, the wind turned.
    add("L08", 0, PG, K(1.0, 1.05, 360, 360, 880, 880), [A_("prince", 200, "sad", "cross", 1, 330, 1215, 23)], extras=[S11.calendar(520, 900, 1.5, 0.3, 7, 0.4), S12.windmill(110, 880, 0.9, 0.0)], overlay=[COOL(20)])
    add("L08", 3, PG, K(1.0, 1.1, 360, 360, 820, 820), [], extras=[S12.windmill(300, 900, 1.0, 1.6), S12.windsock(600, 1180, 1.4, 1, 1.0, 0.3, 1.2), S12.wind_lines(300, 1000, 8, 1, 120, 0.6, "#ffffff", 3)], overlay=[COOL(10)])
    add("L08", 8, PS, K(1.0, 1.1, 360, 360, 820, 820), [A_("prince", 160, "shock", "hips", 1, 320, 1215, 24)], extras=[S12.windmill(540, 890, 1.0, 2.0), S12.wind_lines(250, 1100, 14, 1, 190, 1.0, "#ffffff", 4), S12.tree_bend(80, 1000, 1.4, 1.0)], front=[exclaim(160, 640, 0.8, 0.5, "!", "#ffe45e")])

    # ==== L09 It blew in from the sea and pushed the water across the fields.
    add("L09", 0, PS, K(1.0, 1.08, 360, 360, 900, 900), [], extras=[S12.sea_waves(900, "#3a6a9a", 0.0, 1.4), S12.wind_lines(250, 1200, 16, 1, 190, 1.4, "#ffffff", 5), S12.tree_bend(560, 960, 1.3, 1.0)], overlay=[COOL(15)])
    add("L09", 6, PS, FULL(1.0, 1.06, 360, 640, 660), [], extras=[S12.flood(1030, 0.0, 2.4, 150, WATER, flow=1.4, wave=1.6), S12.wind_lines(300, 1100, 12, 1, 170, 1.3, "#ffffff", 6), S12.dash_arrow(40, 1090, 640, 1120, "#ffffff", 26, 0.2, 0.8), S12.windmill(560, 878, 0.9, 2.0)], overlay=[COOL(10)])

    # ==== L10 Flat boats sailed right over the drowned farmland.
    add("L10", 0, PD, FULL(1.0, 1.05, 360, 640, 650), [], extras=[S12.flood(960, 0.0, 0.1, 0, WATER, flow=0.5, wave=1.2), S12.flatboat(120, 1070, 0.8, 1, 1.0, True, 2, 0.0, 330, 3.0), S12.flatboat(-60, 1180, 0.85, 1, 1.0, True, 2, 0.4, 600, 3.0), S12.windmill(600, 878, 0.9, 0.7)], overlay=[WARM(15)])
    add("L10", 3, PD, K(1.2, 1.3, 360, 360, 940, 940), [], extras=[S12.flood(960, 0.0, 0.1, 0, WATER, flow=0.5, wave=1.2), S12.farmhouse(150, 1040, 1.2, 70), S12.flatboat(100, 1160, 1.1, 1, 1.0, True, 2, 0.0, 600, 2.5)], overlay=[WARM(15)])
    add("L10", 6, PD, K(1.0, 1.1, 360, 360, 820, 820), [], extras=[S12.flood(940, 0.0, 0.1, 0, WATER, flow=0.5, wave=1.2), S12.flatboat(260, 1020, 0.6, 1, 1.0, True, 2, 0.0, 520, 2.0), S12.flatboat(560, 1090, 0.7, 1, 1.0, True, 2), S12.windmill(120, 876, 0.9, 0.7)], overlay=[WARM(15)])

    # ==== L11 The Spanish army watched the water creeping up and ran.
    sp_row = line_up(SPN, (90, 220, 360, 500, 630), 1190, 280, "worry", "hips", (1, -1), 30)
    add("L11", 0, PD, K(1.0, 1.06, 360, 360, 900, 900), sp_row, extras=[S12.flood(1300, 0.0, 2.4, 120, WATER, flow=0.5, wave=1.0)], overlay=[WARM(10)])
    add("L11", 5, PD, FULL(1.0, 1.06, 360, 640, 650), [wk(SPN[i % 2], 610 + i * 130 if False else 100 + i * 130, 760 + i * 120, 1215 + (i % 2) * 14, 300, "shock", "hips", 40 + i, 3.2, 0.1 * i, 1.0) for i in range(4)], extras=[S12.flood(1290, 0.0, 2.0, 60, WATER, flow=0.5, wave=1.0)], front=[exclaim(360, 400, 0.8, 0.3, "!", "#ffe45e")], overlay=[WARM(10)])
    add("L11", 8, CG, K(1.0, 1.1, 360, 360, 900, 900), [], extras=[S12.spanish_camp(1, 1010, 4), S12.flood(1090, 0.0, 2.0, 120, WATER, flow=0.5, wave=1.0)], overlay=[COOL(15)])

    # ==== L12 On October third, the boats reached Leiden with herring and white bread.
    add("L12", 0, CG, K(1.0, 1.08, 360, 360, 900, 900), [], extras=[S12.flood(1010, 0.0, 0.1, 0, WATER, flow=0.5, wave=1.0), S12.flatboat(-120, 1120, 1.0, 1, 1.0, True, 2, 0.0, 300, 3.0), S12.flatboat(-300, 1190, 1.0, 1, 1.0, True, 2, 0.3, 560, 3.0)], front=[exclaim(360, 330, 1.0, 0.2, "OCT 3", "#ffe45e")], overlay=[WARM(15)])
    add("L12", 6, ST, FULL(1.0, 1.06, 360, 640, 650), line_up(THN, (110, 250, 400, 560), 1230, 300, "cheer", "raise_", 1, 31), extras=[S12.herring_bread(520, 1260, 1.2), S12.bowl(660, 1255, 1.3, False)], overlay=[WARM(35)])
    add("L12", 9, ST, K(1.3, 1.4, 360, 360, 960, 960), [A_("thin", 140, "grin", "raise_", 1, 420, 1290, 32), A_("thin2", 560, "cheer", "raise_", -1, 400, 1290, 33)], extras=[S12.herring_bread(350, 1170, 1.6)], overlay=[WARM(35)])

    # ==== L13 As a reward for its courage, the city was given a university.
    add("L13", 0, CG, K(1.0, 1.06, 360, 360, 860, 860), line_up(THN + DUT, (90, 220, 360, 500, 630), 1200, 270, "cheer", "raise_", 1, 34), extras=[], overlay=[WARM(30)])
    add("L13", 7, CG, K(1.0, 1.06, 360, 360, 780, 780), [A_("prince", 140, "grin", "reach", 1, 320, 1200, 35)], extras=[S12.university(470, 1020, 1.25, 0.2, 0.8)], overlay=[WARM(30)])

    # ==== L14 That is how the Dutch cut open their own dikes, and saved a city.   (loops to the opening)
    add("L14", 0, PD, FULL(1.0, 1.06), [A_("dutch", 160, "grin", "reach", 1, 310, 1230, 3), A_("dutch3", 300, "neutral", "reach", 1, 310, 1240, 4)], extras=[S12.windmill(120, 880, 0.9, 0.5)] + opening(), overlay=[WARM(25)])
    add("L14", 5, CG, K(1.0, 1.08, 360, 360, 900, 900), line_up(THN + DUT, (90, 220, 360, 500, 630), 1200, 270, "cheer", "raise_", 1, 36), extras=[S12.university(470, 1000, 0.8, 0.0, 0.1)], overlay=[WARM(30)])
    add("L14", 9, PD, K(1.0, 1.1, 360, 360, 860, 860), [A_("dutch", 160, "grin", "reach", 1, 310, 1230, 3), A_("dutch3", 300, "neutral", "reach", 1, 310, 1240, 4)], extras=[S12.windmill(120, 880, 0.9, 0.5)] + opening(), overlay=[WARM(25)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    return [("clunk", T("L01", 3) + 0.2, -22, {}), ("clunk", T("L05", 4) + 0.2, -22, {}), ("pop", T("L06", 0) + 0.5, -24, {}), ("tick", T("L08", 3) + 0.2, -24, {}),
            ("boom", T("L09", 0) + 0.2, -28, {}), ("pop", T("L11", 5) + 0.2, -24, {}), ("bell", T("L12", 9) + 0.2, -24, {}), ("bell", T("L13", 7) + 0.3, -22, {})]
