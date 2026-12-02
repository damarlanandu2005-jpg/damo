"""W20 - Lakshmi and the two pots (bilingual EN+TE, comic puzzle story). Scenes/props in scenes8.py. No burned captions, icons only."""
import os, math
import tcommon
_SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "scripts", "twist_story", "w20_wet_sand_pots.txt")
# one script line = one LINES entry (bilingual: line N must equal Telugu line N)
LINES = [(f"L{i + 1:02d}", l.strip(), "n", 0.0) for i, l in enumerate(x for x in open(_SCRIPT, encoding="utf8") if x.strip() and not x.lstrip().startswith("#"))]
RESPELL = {"lakshmi": "luxury", "lakshmi's": "luxury", "brinjals": "bringle"}
CAP = {}
GAP = 0.30
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import skia
import engine as E
from tkit5 import *
from rig import fill, stroke, SPECS, _sp
import scenes6 as S6
import scenes8 as S8


def caption(c, T, tl, fonts):
    pass   # bilingual: one picture, two audio tracks, no burned-in text
MUSIC = dict(bpm=72, wind=-70, gain=-27, semi=0)

SPECS.update({
    "lakshmi": _sp(coat="#2fa070", coat2="#1f7050", pants="#8a2a5a", shoe="#3a2a20", hat="scarf", hatc="#f0a030", brow="#2a1a14", kind="apron", long=True, trim="#ffd23a"),
    "cook": _sp(coat="#f2efe6", coat2="#cfc8b0", pants="#ede6d0", shoe="#3a2a20", hat="cap", hatc="#f2efe6", mustache="#2a2018", brow="#2a2018", kind="waist"),
})
Y = 1190
TY = 1070          # table-top y of the stalls
SS = 1.35          # stall scale


def make_shots(tl, B):
    L = B.L; T = B.T; wd = B.wd

    def add(line, w, scene, cm, actors=(), extras=(), **k):
        acts = [a for a in actors if hasattr(a, "x")]; walkers = [a for a in actors if not hasattr(a, "x")]
        B.add(line, w, scene, cm, acts, list(extras) + walkers, **k)
    walk = E.walker
    lak = lambda x=525, ex="grin", ar="down", fl=-1, h=740, y=Y, seed=1, **k: act("lakshmi", x, h, ex, ar, seed, flip=fl, y=y, **k)
    sel = lambda spec, x, ex="neutral", ar="down", fl=1, h=720, y=Y, seed=3, **k: act(spec, x, h, ex, ar, seed, flip=fl, y=y, **k)
    cook = lambda x=100, ex="neutral", ar="down", fl=1, h=740, y=Y, seed=9, **k: act("cook", x, h, ex, ar, seed, flip=fl, y=y, **k)

    stall = lambda c1="#e8503a": [S8.stall_back(360, TY, SS, c1)]
    table = lambda: [S8.stall_table(360, TY, SS, 380)]
    POTX = 250

    def lak_pour(x=525, tx=300, ty=872, t0=0.0, dur=99.0, ex="grin", seed=1, s=0.8, tilt=-52):
        """Lakshmi with her arm up holding the brass vessel; returns (actor, [front props: vessel, stream])"""
        a = lak(x, ex, "wave", -1, seed=seed)
        hx, hy = E.hand_xy(a, "wave", "r")
        lx, ly = hx - 6, hy + 14; th = math.radians(tilt)
        mx = lx + s * (-34 * math.cos(th) + 86 * math.sin(th)); my = ly + s * (-34 * math.sin(th) - 86 * math.cos(th))
        return a, [S8.lota(lx, ly, s, tilt), S8.pour(mx, my, tx, ty, t0, dur)]

    # ============================================================== L01 hook: she keeps pouring water between two pots
    a, fr = lak_pour(t0=0.2)
    add("L01", 0, S(S8.market, "day"), K(1.0, 1.07, 360, 360, 800, 820), [a, sel("citizen_m", 55, "confused", "cross", 1, 640, seed=3), sel("citizen_w2", 675, "confused", "hips", -1, 630, seed=4)],
        extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=lambda t: smooth((t - 0.5) / 1.8)), exclaim(70, 800, 0.9, 0.6, "?", "#ffffff"), exclaim(650, 805, 0.9, 1.0, "?", "#ffffff")],
        front=table() + fr)
    a, fr = lak_pour(t0=0.0, s=1.0)
    add("L01", 4, S(S8.market, "day"), K(1.75, 1.85, 300, 300, 900, 890), [], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=lambda t: smooth(t / 1.6))],
        front=table() + [S8.lota(430, 700, 1.0, -52), S8.pour(344, 680, 305, 872, 0.0)])

    # ============================================================== L02 brinjals into a small pot, inside a bigger pot
    a = lak(525, "grin", "reach", -1)
    add("L02", 0, S(S8.market, "day"), K(1.0, 1.06, 360, 380, 800, 820), [a], extras=stall() + [S8.basket(430, TY, 0.9, 6, 0.0, 2), S8.clay_pot(POTX, TY, 0.8, 80, 150)], front=table())
    add("L02", 4, S(S8.market, "day"), K(1.35, 1.4, 340, 340, 930, 930), [lak(525, "grin", "reach", -1)], extras=stall() + [S8.clay_pot(POTX, TY, 1.0, 80, 150), S8.basket(430, TY, 0.8, 5, 0.0, 2), S8.toss(430, 960, 255, TY - 150, 0.1, 3, 0.0, 0.8, 80)], front=table())
    add("L02", 8, S(S8.market, "day"), K(1.55, 1.6, 255, 255, 900, 900), [], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, sand=0.0, drop=lambda t: smooth((t - 0.15) / 0.8))], front=table())

    # ============================================================== L03 sand in the gap, then water
    a = lak(525, "neutral", "wave", -1)
    hx, hy = E.hand_xy(a, "wave", "r"); bx, by = hx - 4, hy + 26
    lipx, lipy = S8.local_to_world(bx, by, 0.9, -58, -66, -16)
    add("L03", 0, S(S8.market, "day"), K(1.35, 1.4, 340, 340, 890, 890), [a], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, sand=lambda t: smooth((t - 0.4) / 1.3))],
        front=table() + [S8.sand_bowl(bx, by, 0.9, -58), S8.sand_pour(lipx, lipy, 290, 880, 0.1, 99)])
    a2, fr2 = lak_pour(t0=0.0)
    add("L03", 7, S(S8.market, "day"), K(1.5, 1.55, 290, 290, 880, 880), [a2], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=lambda t: smooth((t - 0.3) / 1.4))], front=table() + fr2)

    # ============================================================== L04 the other sellers laugh and mock
    add("L04", 0, S(S8.market, "day"), K(1.0, 1.05, 360, 360, 800, 810), [lak(455, "smug", "down", -1), sel("citizen_m", 60, "grin", "hips", 1, 680, seed=3), sel("citizen_w2", 675, "grin", "cross", -1, 660, seed=4)],
        extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0), ha_texts(5, 8)], front=table())
    sm_ = sel("citizen_m", 220, "grin", "hips", 1, 900, seed=3, talk=(T("L04", 4), L["L04"]["end"]))
    add("L04", 4, S(S8.market, "day"), K(1.3, 1.36, 340, 340, 860, 870), [sm_], extras=[S8.thought_plant(450, 600, 0.72, 0.5)])

    # ============================================================== L05 Lakshmi only smiles, covers pots with a wet cloth
    add("L05", 0, S(S8.market, "day"), K(1.8, 1.9, 525, 525, 860, 860), [lak(525, "grin", "down", -1, 1000)], extras=[], front=[])
    add("L05", 4, S(S8.market, "day"), K(1.55, 1.6, 255, 255, 900, 900), [], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0, cloth=lambda t: smooth((t - 0.15) / 0.9))], front=table())

    # ============================================================== L06 summer burns the whole market
    add("L06", 0, S(S8.market, "day", 1.0), K(1.0, 1.1, 360, 360, 650, 600), [], extras=[S8.big_sun(360, 430, 120, 0.4), S8.thermo(615, 640, 1.0, lambda t: 0.25 + 0.7 * smooth(t / 1.6), True)], overlay=[S8.heat_wash(70, 0.5)])
    sw = dict(sweat=0.9)
    add("L06", 3, S(S8.market, "day", 1.0), K(1.0, 1.05, 360, 360, 790, 800), [sel("citizen_m", 60, "worry", "cross", 1, 680, seed=3, **sw), sel("citizen_w2", 675, "worry", "down", -1, 650, seed=4, **sw), lak(525, "neutral", "down", -1, 740, seed=1)],
        extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0, cloth=1.0)], front=table(), overlay=[S8.heat_wash(70, 0.1)])

    # ============================================================== L07 day 3: every other seller's brinjals have gone soft
    add("L07", 0, S(S8.market, "day", 1.0), K(1.0, 1.06, 360, 360, 800, 810), [sel("citizen_m", 330, "worry", "cross", 1, 760, seed=3, sweat=0.7)],
        extras=stall("#2a8ac8") + [S8.basket(175, TY, 0.9, 6, 1.0, 5), S8.basket(520, TY, 0.9, 6, 0.9, 6), S8.flies(175, 900, 60, 5, 1), S8.flies(520, 900, 60, 5, 2)], front=table(), overlay=[S6.time_tag(360, 230, "DAY 3", 0.2, "#ffd84a"), S8.heat_wash(55, 0.1)])
    add("L07", 7, S(S8.market, "day", 1.0), K(1.9, 2.0, 360, 360, 940, 940), [], extras=[S8.basket(360, TY + 10, 1.5, 6, 1.0, 5), S8.flies(360, 800, 100, 7, 3)], overlay=[S8.heat_wash(45, 0.1)])

    # ============================================================== L08 they throw them all away
    tg = lambda x, sp, fl, sd: sel(sp, x, "worry", "raise_", fl, 700, seed=sd)
    add("L08", 0, S(S8.market, "day", 1.0), K(1.0, 1.04, 360, 360, 800, 810), [tg(70, "citizen_m", 1, 3), tg(300, "citizen_w2", 1, 4)],
        extras=[S8.dump(560, 1160, 1.0, 9, 0.9), S8.toss(120, 850, 560, 1120, 0.1, 4, 0.9, 0.7, 76), S8.toss(350, 860, 560, 1120, 0.35, 3, 0.9, 0.7, 76)], overlay=[S8.heat_wash(40, 0.1)])

    # ============================================================== L09 every morning she wets the sand again
    a, fr = lak_pour(t0=0.5)
    add("L09", 0, S(S8.market, "dawn"), K(1.0, 1.06, 360, 360, 800, 810), [a], extras=stall("#e8503a") + [S8.pot_pair(POTX, TY, 1.0, wet=lambda t: 0.5 + 0.5 * smooth((t - 0.6) / 1.2), cloth=0.0), S6.day_strip(360, 330, 0.0, 2.4)], front=table() + fr)
    a, fr = lak_pour(t0=0.0, s=1.0)
    add("L09", 3, S(S8.market, "dawn"), K(1.6, 1.65, 300, 300, 880, 880), [], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=lambda t: 0.5 + 0.5 * smooth(t / 1.4), cloth=0.0)], front=table() + [S8.lota(430, 700, 1.0, -52), S8.pour(344, 680, 305, 872, 0.0)])

    # ============================================================== L10 day 15: still firm and shiny
    add("L10", 0, S(S8.market, "day"), K(1.0, 1.06, 360, 360, 800, 810), [lak(525, "grin", "down", -1)], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0, cloth=1.0), S8.basket(430, TY, 0.9, 5, 0.0, 8)], front=table(), overlay=[S6.time_tag(360, 230, "DAY 15", 0.2, "#6ad8a0")])
    add("L10", 4, S(S8.market, "day"), K(1.6, 1.7, 360, 360, 900, 880), [], extras=[S8.brinjal_prop(360, 880, 360, 0.25, 0.0), S6.shine_sparks(360, 880, 8, 6, 260)], overlay=[S6.warm_wash("#fff0b0", 35, 0.4)])
    add("L10", 8, S(S8.market, "day"), K(1.35, 1.4, 360, 360, 900, 900), [], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0, cloth=0.0, shine=1.0), S8.basket(450, TY, 0.9, 5, 0.0, 8), S6.shine_sparks(430, 940, 8, 9, 220)], front=table())

    # ============================================================== L11 the day of the temple festival
    add("L11", 0, S(S8.temple, "day"), K(1.0, 1.08, 360, 360, 780, 830), [sel("citizen_w", 140, "cheer", "cheer", 1, 700, seed=5), sel("citizen_m", 580, "cheer", "wave", -1, 700, seed=6), sel("kid", 280, "cheer", "cheer", 1, 520, seed=7), sel("citizen_w2", 450, "grin", "down", -1, 690, seed=8)],
        extras=[])

    # ============================================================== L12 the cook needs a hundred brinjals, only Lakshmi has them
    add("L12", 0, S(S8.temple, "day"), K(1.0, 1.06, 360, 360, 800, 820), [cook(250, "determined", "hips", 1, 780)], extras=[S8.big_vessel(530, 1150, 1.15, 1.0), S6.time_tag(360, 250, "100", 0.5, "#ffd84a")], overlay=[])
    add("L12", 6, S(S8.market, "day", 1.0), K(1.0, 1.06, 360, 360, 800, 810), [sel("citizen_w2", 675, "worry", "shrug", -1, 650, seed=4), cook(75, "grin", "reach", 1, 700), lak(525, "cheer", "cheer", -1)],
        extras=stall() + [S8.pot_pair(POTX + 40, TY, 1.0, wet=1.0, cloth=0.0, shine=1.0), S6.shine_sparks(420, 880, 8, 4, 240)], front=table(), overlay=[S6.warm_wash("#ffe9a0", 25, 0.5)])

    # ============================================================== L13 the sellers line up and whisper
    add("L13", 0, S(S8.market, "day"), K(1.0, 1.05, 360, 360, 800, 810), [sel("citizen_m", 50, "confused", "shh", 1, 660, seed=3), sel("citizen_w2", 170, "confused", "listen", 1, 640, seed=4), sel("citizen_w", 290, "worry", "shh", 1, 620, seed=5), lak(560, "smug", "cross", -1)],
        extras=stall() + [S8.pot_pair(430, TY, 1.0, wet=1.0, cloth=1.0)], front=table())
    sq = sel("citizen_m", 200, "confused", "shh", 1, 880, seed=3, talk=(T("L13", 6), L["L13"]["end"]))
    add("L13", 6, S(S8.market, "day"), K(1.35, 1.4, 340, 340, 880, 880), [sq], extras=[S8.pot_pair(530, 1120, 1.0, wet=1.0, cloth=1.0), exclaim(420, 640, 1.0, 0.4, "?", "#ffffff")])

    # ============================================================== L14 she lifts the cloth, explains: evaporation carries heat away, inner pot cool
    t_b = T("L14", 4); t_c = T("L14", 9); t_d = T("L14", 13)
    add("L14", 0, S(S8.market, "day"), K(1.15, 1.3, 330, 330, 850, 880), [lak(525, "smug", "lever", -1)], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0, cloth=lambda t: 1 - smooth((t - 0.3) / 0.9), shine=lambda t: smooth((t - 1.1) / 0.8))], front=table())
    add("L14", 4, S(S8.diagram_bg), K(1.0, 1.04, 360, 360, 780, 780), [], extras=[S8.cutaway_pots(360, 1080, 1.2, 0.0)])
    add("L14", 9, S(S8.diagram_bg), K(1.0, 1.05, 360, 360, 820, 820), [], extras=[S8.cutaway_pots(360, 1080, 1.2, -(t_c - t_b)), S8.thermo(80, 520, 0.8, 0.9, True)])
    add("L14", 13, S(S8.diagram_bg), K(1.0, 1.05, 360, 360, 840, 840), [], extras=[S8.cutaway_pots(360, 1080, 1.2, -(t_d - t_b)), S8.thermo(80, 520, 0.8, 0.9, True), S8.thermo(640, 520, 0.8, 0.22, False)])

    # ============================================================== L15 nobody laughed this time
    add("L15", 0, S(S8.market, "day"), K(1.0, 1.05, 360, 360, 800, 800), [sel("citizen_m", 60, "shock", "down", 1, 680, seed=3), sel("citizen_w2", 675, "shock", "cross", -1, 650, seed=4), lak(525, "grin", "down", -1)],
        extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0, cloth=0.0, shine=1.0)], front=table())

    # ============================================================== L16 that is why Lakshmi poured water between two pots (loops to the first shot)
    a, fr = lak_pour(t0=0.2)
    add("L16", 0, S(S8.market, "gold"), K(1.0, 1.07, 360, 360, 800, 820), [a, sel("citizen_m", 55, "grin", "cheer", 1, 640, seed=3), sel("citizen_w2", 675, "cheer", "cheer", -1, 630, seed=4)],
        extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=lambda t: 0.6 + 0.4 * smooth(t / 1.0), shine=0.6)], front=table() + fr, overlay=[S6.warm_wash("#ffc878", 35, 0.6)])
    add("L16", 5, S(S8.market, "gold"), K(1.75, 1.85, 300, 300, 900, 890), [], extras=stall() + [S8.pot_pair(POTX, TY, 1.0, wet=1.0, shine=1.0), S6.shine_sparks(250, 900, 8, 11, 220)],
        front=table() + [S8.lota(430, 700, 1.0, -52), S8.pour(344, 680, 305, 872, 0.0)], overlay=[S6.warm_wash("#ffc878", 35, 0.6)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    out = [("drip", T("L01", 4) + 0.2 + k * 0.4, -20, {}) for k in range(3)]
    out += [("clunk", T("L02", 8) + 0.7, -22, {}), ("drip", T("L03", 7) + 0.3, -22, {}), ("drip", T("L05", 4) + 0.5, -22, {})]
    out += [("tick", T("L07", 0) + 0.3, -20, {}), ("tick", T("L10", 0) + 0.3, -20, {}), ("bell", T("L11", 0) + 0.2, -20, {}), ("bell", T("L14", 0) + 1.4, -20, {})]
    out += [("drip", T("L16", 0) + 0.4, -22, {}), ("bell", T("L16", 5) + 0.2, -22, {})]
    return out
