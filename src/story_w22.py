"""W22 - Why does ice float (bilingual EN+TE, comic puzzle story). Scenes/props in scenes8.py. No burned captions, icons only."""
import os, math
import tcommon
_SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "scripts", "why_question", "w22_ice_floats.txt")
# one script line = one LINES entry (bilingual: line N must equal Telugu line N)
LINES = [(f"L{i + 1:02d}", l.strip(), "n", 0.0) for i, l in enumerate(x for x in open(_SCRIPT, encoding="utf8") if x.strip() and not x.lstrip().startswith("#"))]
RESPELL = {}
CAP = {}
GAP = 0.30
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import skia
import engine as E
from tkit5 import *
from rig import fill, stroke, SPECS, _sp
import scenes6 as S6
import scenes8 as S8
import scenes9 as S9


def caption(c, T, tl, fonts):
    pass   # bilingual: one picture, two audio tracks, no burned-in text
MUSIC = dict(bpm=76, wind=-70, gain=-27, semi=0)
Y = 1190
GY = 1010   # counter top


def make_shots(tl, B):
    L = B.L; T = B.T; wd = B.wd

    def add(line, w, scene, cm, actors=(), extras=(), **k):
        acts = [a for a in actors if hasattr(a, "x")]; walkers = [a for a in actors if not hasattr(a, "x")]
        B.add(line, w, scene, cm, acts, list(extras) + walkers, **k)
    kid = lambda x, ex="confused", ar="down", fl=-1, h=640, y=Y, seed=3, **k: act("kid", x, h, ex, ar, seed, flip=fl, y=y, **k)
    cit = lambda spec, x, ex="cheer", ar="cheer", fl=1, h=300, y=438, seed=5, **k: act(spec, x, h, ex, ar, seed, flip=fl, y=y, **k)
    KIT = S(S9.kitchen, "day")
    LAKE = S(S9.lake_cut, "day")

    # ============================================================== L01 why does ice float? ice is made from water!
    add("L01", 0, KIT, K(1.0, 1.07, 360, 360, 800, 820), [kid(610, "confused", "cross", -1, 680, seed=3)],
        extras=[S9.glass(290, GY, 1.5, 0.78, 1.0, 1.0)], front=[exclaim(600, 500, 1.0, 0.8, "?", "#ffffff"), exclaim(100, 600, 0.8, 1.3, "?", "#ffffff")])
    add("L01", 6, KIT, K(1.1, 1.16, 360, 360, 780, 780), [],
        extras=[S9.ice_tray(360, 900, 0.95, lambda t: smooth((t - 0.2) / 1.1)), S9.eq_drop_cube(360, 560, 1.15, 0.2)], overlay=[])

    # ============================================================== L02 frozen water should be heavier, right?
    add("L02", 0, KIT, K(1.0, 1.05, 360, 360, 800, 800), [kid(560, "confused", "cross", -1, 700, seed=3)],
        extras=[S9.glass(230, GY, 1.4, 0.78, 1.0, 0.0), S9.thought_ice(430, 470, 0.85, 0.3)], front=[exclaim(150, 640, 0.8, 1.2, "?", "#ffffff")])

    # ============================================================== L03 inside warm water, tiny molecules dance and bump
    add("L03", 0, KIT, K(1.0, 1.4, 360, 360, 820, 760), [],
        extras=[S9.glass(360, GY, 1.6, 0.78, 1.0, 1.0), S9.mol_lens(380, 640, lambda t: 70 + 40 * smooth(t / 1.2), 1.0, 0.0, 0.0, False, True, 0.5)], front=[S8.thermo(110, 560, 0.5, 0.85, True)])
    add("L03", 3, KIT, K(1.0, 1.04, 360, 360, 700, 700), [],
        extras=[S9.mol_lens(360, 700, 310, 1.0, 0.0, 0.0, True, False, 1.0, 1.25), S8.thermo(95, 330, 0.62, 0.85, True)], front=[])

    # ============================================================== L04 then it freezes: they slow down and hold hands in a wide, open ring
    mo_a = lambda t: 1.0 - 0.8 * smooth(t / 1.4)
    add("L04", 0, KIT, K(1.0, 1.04, 360, 360, 700, 700), [],
        extras=[S9.mol_lens(360, 700, 310, mo_a, 0.0, lambda t: 0.7 * smooth(t / 1.4), False, False, 1.0, 1.25), S8.thermo(95, 330, 0.62, lambda t: 0.85 - 0.65 * smooth(t / 1.4), False), S9.cold_flakes(10, 2, 200)])
    add("L04", 3, KIT, K(1.0, 1.05, 360, 360, 700, 700), [],
        extras=[S9.mol_lens(360, 700, 310, lambda t: 0.2 - 0.12 * smooth(t / 1.0), lambda t: 0.7 * smooth(t / 1.6), 0.7, False, False, 1.0), S8.thermo(95, 330, 0.62, 0.2, False), S9.cold_flakes(10, 3, 200)])
    add("L04", 9, KIT, K(1.0, 1.3, 360, 360, 700, 690), [],
        extras=[S9.mol_lens(360, 700, 310, 0.08, lambda t: 0.7 + 0.3 * smooth(t / 1.0), 0.8, False, False, 1.0), S8.thermo(95, 330, 0.62, 0.15, False), S9.cold_flakes(8, 4, 200)])

    # ============================================================== L05 every ring needs more room than the dancing crowd
    DG = S(S8.diagram_bg)
    add("L05", 0, DG, K(1.0, 1.08, 360, 360, 700, 700), [], extras=[S9.mol_box(360, 700, 440, 440, "ring", 0.0, 0.9, 0.0)])
    add("L05", 7, DG, K(1.0, 1.04, 360, 360, 700, 700), [],
        extras=[S9.mol_box(165, 800, 270, 300, "crowd", 0.0, 0.62, 1.0), S9.mol_box(500, 740, 380, 420, "ring", 0.0, 0.72, 0.0)])

    # ============================================================== L06 so frozen water takes up more space, and becomes lighter
    add("L06", 0, KIT, K(1.1, 1.2, 360, 360, 760, 740), [], extras=[S9.measure_cup(300, GY, 1.4, 0.5, 1.6), S9.cold_flakes(6, 6, 180)])
    add("L06", 7, KIT, K(1.0, 1.06, 360, 360, 760, 760), [], extras=[S9.balance(360, 844, 0.95, 0.4, 1.1)])

    # ============================================================== L07 that is why ice floats
    add("L07", 0, KIT, K(1.0, 1.1, 360, 360, 820, 800), [kid(610, "cheer", "cheer", -1, 680, seed=3)], extras=[S9.glass(290, GY, 1.5, 0.78, 1.0, 1.0, 0.0, 1.0)], overlay=[S6.warm_wash("#fff0b0", 25, 0.4)])

    # ============================================================== L08 but the real surprise is in winter lakes
    add("L08", 0, S(S9.winter_lake, "day"), K(1.0, 1.18, 360, 360, 860, 880), [cit("kid", 250, "cheer", "cheer", 1, 250, 985, 7), cit("citizen_w", 470, "cheer", "wave", -1, 270, 1020, 8)], extras=[])

    # ============================================================== L09 the ice stays on top, like a blanket
    add("L09", 0, LAKE, K(1.0, 1.08, 360, 360, 760, 780), [], extras=[S9.ice_layer(lambda t: smooth((t - 0.2) / 0.9)), S9.bubbles(40, 680, 600, 1100, 10, 3)])
    add("L09", 5, LAKE, K(1.9, 2.0, 330, 330, 520, 520), [], extras=[S9.ice_layer(1.0), S9.bubbles(40, 680, 600, 1100, 10, 3)])

    # ============================================================== L10 underneath, the water stays liquid
    add("L10", 0, LAKE, K(1.25, 1.32, 360, 360, 800, 820), [], extras=[S9.ice_layer(1.0), S9.bubbles(40, 680, 600, 1100, 22, 5), S8.thermo(615, 760, 0.7, 0.45, False)])

    # ============================================================== L11 fish swim safely below, while the lake above is frozen
    add("L11", 0, LAKE, K(1.35, 1.4, 360, 360, 830, 830), [], extras=[S9.ice_layer(1.0), S9.bubbles(40, 680, 600, 1100, 10, 6), S9.fish(300, 840, 1.5, 1, "happy", 120, 30, 1.4, "#ff9a2a", 0.0), S9.fish(520, 960, 1.1, -1, "happy", 90, 20, 1.0, "#ffc83a", 2.0)])
    add("L11", 4, LAKE, K(1.0, 1.05, 360, 360, 700, 700), [cit("kid", 190, "cheer", "cheer", 1, 300, 440, 7), cit("citizen_w", 520, "cheer", "wave", -1, 330, 440, 8)],
        extras=[S9.ice_layer(1.0), S9.bubbles(40, 680, 600, 1100, 8, 7), S9.fish(240, 800, 1.2, 1, "happy", 120, 25, 1.3, "#ff9a2a", 1.0), S9.fish(480, 930, 1.5, -1, "happy", 100, 30, 1.1, "#ffc83a", 3.0)])

    # ============================================================== L12 if ice sank, lakes would freeze from the bottom up
    add("L12", 0, LAKE, K(1.0, 1.05, 360, 360, 800, 800), [],
        extras=[S9.sinking_ice(0.1, 8, 5), S9.fish(260, 620, 1.1, 1, "worried", 40, 15, 2.0, "#ff9a2a", 0.0), S9.fish(480, 700, 1.0, -1, "worried", 40, 15, 2.2, "#ffc83a", 1.0)], overlay=[S9.gloom(60)])
    add("L12", 4, LAKE, K(1.0, 1.05, 360, 360, 820, 820), [],
        extras=[S9.sinking_ice(-3.0, 8, 5), S9.bottom_freeze(0.0, 2.2, 640), S9.fish(260, 600, 1.1, 1, "worried", 30, 12, 2.0, "#ff9a2a", 0.0), S9.fish(480, 640, 1.0, -1, "worried", 30, 12, 2.2, "#ffc83a", 1.0), xmark(360, 800, 1.3, 1.4)], overlay=[S9.gloom(70)])

    # ============================================================== L13 that is why ice floats, and why the fish are still alive (loops to the first shot)
    add("L13", 0, KIT, K(1.0, 1.07, 360, 360, 800, 820), [kid(610, "grin", "cheer", -1, 680, seed=3)], extras=[S9.glass(290, GY, 1.5, 0.78, 1.0, 1.0, 0.0, 1.0)], overlay=[S6.warm_wash("#ffc878", 35, 0.6)])
    add("L13", 5, LAKE, K(1.0, 1.05, 360, 360, 760, 780), [cit("kid", 190, "cheer", "cheer", 1, 300, 440, 7), cit("citizen_w", 520, "cheer", "wave", -1, 330, 440, 8)],
        extras=[S9.ice_layer(1.0), S9.bubbles(40, 680, 600, 1100, 8, 7), S9.fish(240, 800, 1.2, 1, "happy", 120, 25, 1.3, "#ff9a2a", 1.0), S9.fish(480, 930, 1.5, -1, "happy", 100, 30, 1.1, "#ffc83a", 3.0), S9.fish(380, 700, 0.9, 1, "happy", 80, 20, 1.6, "#ffa83a", 2.0)], overlay=[S6.warm_wash("#ffc878", 35, 0.6)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    out = [("drip", T("L01", 0) + 0.4, -22, {}), ("drip", T("L01", 6) + 0.6, -22, {}), ("tick", T("L04", 0) + 0.6, -20, {}), ("tick", T("L04", 9) + 0.5, -20, {})]
    out += [("clunk", T("L09", 0) + 1.0, -20, {}), ("drip", T("L10", 0) + 0.5, -24, {}), ("clunk", T("L12", 0) + 0.8, -22, {}), ("tick", T("L12", 4) + 1.4, -20, {})]
    out += [("bell", T("L13", 0) + 0.2, -22, {}), ("bell", T("L13", 5) + 0.2, -22, {})]
    return out
