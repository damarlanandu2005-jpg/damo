"""W23 - Hannibal's oxen (bilingual EN+TE, comic puzzle story). Scenes/props in scenes10.py. No burned captions, icons only."""
import os, math
import tcommon
_SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "scripts", "twist_story", "w23_torch_cows.txt")
# one script line = one LINES entry (bilingual: line N must equal Telugu line N)
LINES = [(f"L{i + 1:02d}", l.strip(), "n", 0.0) for i, l in enumerate(x for x in open(_SCRIPT, encoding="utf8") if x.strip() and not x.lstrip().startswith("#"))]
RESPELL = {"hannibal": "annabel", "hannibal's": "annabel"}
CAP = {}
GAP = 0.30
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import skia
import engine as E
from tkit5 import *
from rig import fill, stroke, SPECS, _sp
import scenes6 as S6
import scenes10 as S10


def caption(c, T, tl, fonts):
    pass   # bilingual: one picture, two audio tracks, no burned-in text
MUSIC = dict(bpm=70, wind=-66, gain=-27, semi=-2)
Y = 1190


def make_shots(tl, B):
    L = B.L; T = B.T

    def add(line, w, scene, cm, actors=(), extras=(), **k):
        acts = [a for a in actors if hasattr(a, "x")]; walkers = [a for a in actors if not hasattr(a, "x")]
        B.add(line, w, scene, cm, acts, list(extras) + walkers, **k)
    wk = lambda sp, x0, x1, y, h, ex, ar, sd, spd, dl, en: E.walker(sp, x0, x1, y, h, ex, ar, sd, speed=spd, delay=dl, end=en)
    A_ = lambda spec, x, ex="neutral", ar="down", fl=1, h=330, y=Y, seed=3, **k: act(spec, x, h, ex, ar, seed, flip=fl, y=y, **k)
    VAL = S(S10.valley, "night"); DAWN = S(S10.valley, "dawn")
    HILL = S(S10.hill, "night"); PASS = S(S10.pass_scene, "night"); PASSD = S(S10.pass_scene, "dawn")
    fire_camp = lambda x, y, s=1.0, sd=0: S10.fire_at(x, y, s, sd)
    cheer_mark = lambda x, y: exclaim(x, y, 1.0, 0.5, "!", "#ffe45e")

    # ===== L01 He tied burning torches to two thousand oxen.  (flash-forward of the finished trick)
    add("L01", 0, HILL, K(1.0, 1.1, 360, 360, 820, 840), [],
        extras=[S10.ox_stream((700, 1250), (90, 860), 6, 0.62, 0.3, -1, 2.0, 1.0, 1.0, 90)], overlay=[S10.night_tint(40)])
    add("L01", 3, HILL, K(1.0, 1.04, 360, 360, 900, 900), [],
        extras=[S10.ox_prop(330, 1130, 1.5, 1, 0.0, 1.0, lambda t: smooth((t - 0.3) / 0.8), 1.0)], front=[exclaim(560, 640, 0.9, 0.2, "?", "#ffffff")], overlay=[S10.night_tint(30)])
    add("L01", 5, HILL, K(1.0, 1.05, 360, 360, 820, 820), [],
        extras=[S10.herd([(160, 1010), (360, 1060), (560, 1000), (250, 1170), (470, 1190)], 0.55, 1, 0.0, 1.0, 1.0)], front=[exclaim(360, 540, 0.8, 0.3, "2000", "#ffe45e")], overlay=[S10.night_tint(35)])

    # ===== L02 It was night, and Hannibal's army was trapped in a valley.
    add("L02", 0, VAL, K(1.0, 1.05, 360, 360, 900, 900), [A_("carth", 250, "worry", "down", 1, 330, 1190, 4), A_("carth2", 470, "sad", "down", -1, 320, 1200, 5)], extras=[S10.tent(170, 1010, 0.8), S10.tent(580, 1020, 0.85), fire_camp(360, 1130, 1.0)], overlay=[S10.night_tint(25)])
    add("L02", 4, VAL, K(1.0, 1.08, 360, 360, 950, 960),
        [A_("hannibal", 300, "worry", "hips", 1, 360, Y, 3), A_("carth", 520, "worry", "cross", -1, 320, 1170, 4), A_("carth2", 130, "worry", "down", 1, 320, 1180, 5)],
        extras=[S10.tent(100, 1010, 0.7), S10.tent(640, 1010, 0.7), fire_camp(420, 1140, 1.1)], overlay=[S10.night_tint(25)])
    add("L02", 8, VAL, K(1.1, 1.5, 360, 360, 900, 840), [], extras=[S10.hand_torch(160, 1150, 1.0, 0, 1.0), S10.hand_torch(560, 1130, 0.9, 0, 1.0)], overlay=[S10.night_tint(20)])

    # ===== L03 Roman soldiers blocked the only road out.
    rm = lambda spec, x, y, h, fl=1, sd=3: A_(spec, x, "determined", "down", fl, h, y, sd)
    add("L03", 0, VAL, K(1.9, 2.3, 360, 360, 900, 900),
        [rm("roman", 300, 910, 200, 1, 3), rm("roman2", 360, 920, 205, 1, 4), rm("roman3", 420, 912, 200, -1, 5), rm("roman", 330, 880, 170, 1, 6), rm("roman2", 395, 882, 170, -1, 7)],
        extras=[S10.shield(250, 960, 0.5), S10.shield(470, 960, 0.5), S10.spear(250, 940, 0.5), S10.spear(470, 940, 0.5)], overlay=[S10.night_tint(15)])
    add("L03", 4, VAL, K(1.6, 1.9, 360, 360, 920, 920),
        [rm("roman", 330, 935, 175, 1, 3), rm("roman2", 390, 940, 175, -1, 4), rm("roman3", 360, 910, 150, 1, 5)],
        extras=[fire_camp(210, 1000, 0.5), fire_camp(520, 1000, 0.5, 2), S10.tent(100, 1130, 0.7), S10.tent(630, 1130, 0.7)], overlay=[S10.night_tint(20)])

    # ===== L04 Hannibal could not fight them, and he could not wait.
    add("L04", 0, VAL, K(1.4, 1.5, 360, 360, 1000, 1000), [A_("hannibal", 360, "worry", "hips", 1, 640, Y, 3)], extras=[fire_camp(110, 1150, 0.9)], overlay=[S10.night_tint(30)])
    add("L04", 5, VAL, K(1.0, 1.0, 360, 360, 900, 900), [A_("hannibal", 250, "worry", "clutch", 1, 400, Y, 3)],
        extras=[S10.hourglass(530, 560, 1.0, 0.0, 3.0), fire_camp(100, 1150, 0.8)], overlay=[S10.night_tint(30)])

    # ===== L05 His soldiers were terrified. They thought there was no way out.
    add("L05", 0, VAL, K(1.0, 1.1, 360, 360, 940, 960),
        [A_("carth", 140, "panic", "panic", 1, 400, 1190, 3), A_("carth2", 300, "panic", "clutch", 1, 360, 1170, 4), A_("carth3", 470, "worry", "panic", -1, 380, 1190, 5), A_("carth", 600, "panic", "panic", -1, 350, 1170, 6)],
        extras=[fire_camp(360, 1100, 0.9)], overlay=[S10.night_tint(25)])
    add("L05", 4, VAL, K(1.0, 1.0, 360, 360, 900, 900),
        [A_("carth", 150, "sad", "down", 1, 360, 1190, 3), A_("carth3", 570, "sad", "down", -1, 360, 1190, 5)], extras=[S10.thought_deadend(360, 470, 1.0, 0.3), fire_camp(360, 1180, 0.8)], overlay=[S10.night_tint(25)])

    # ===== L06 Instead, he gave a strange order, "Bring me the oxen."
    add("L06", 0, VAL, K(1.0, 1.08, 360, 360, 940, 960), [A_("hannibal", 300, "determined", "hips", 1, 460, Y, 3)], extras=[fire_camp(560, 1150, 0.9)],
        front=[exclaim(300, 600, 1.3, 0.35, "!", "#ffe45e")], overlay=[S10.night_tint(25)])
    t6 = T("L06", 6)
    add("L06", 4, VAL, K(1.2, 1.5, 330, 330, 1000, 960), [A_("hannibal", 330, "smug", "lever", 1, 640, Y, 3, talk=(t6, T("L06", 9) + 0.6)), A_("carth", 600, "confused", "down", -1, 380, 1190, 4)],
        extras=[fire_camp(110, 1160, 0.8)], overlay=[S10.night_tint(30)])

    # ===== L07 Soldiers tied dry sticks to the horns of two thousand oxen.
    pile = S10.stick_pile(470, 1190, 1.1)
    add("L07", 0, VAL, K(1.0, 1.1, 360, 360, 940, 960),
        [wk("carth", 90, 400, 1190, 340, "determined", "down", 3, 0.0, 0.0, 1.0), wk("carth2", 640, 330, 1180, 330, "determined", "down", 4, 0.0, 0.0, 1.0)],
        extras=[pile, S10.ox_prop(250, 1100, 0.7, 1, 0.0, 0.0, 0.0, 2.0), fire_camp(130, 1000, 0.5)], overlay=[S10.night_tint(25)])
    add("L07", 4, VAL, K(1.5, 1.7, 360, 360, 1060, 1060),
        [A_("carth", 150, "determined", "reach", 1, 520, 1210, 3)], extras=[S10.ox_prop(520, 1190, 1.8, -1, 0.0, lambda t: smooth((t - 0.5) / 1.2), 0.0, 1.0)], overlay=[S10.night_tint(25)])
    add("L07", 8, VAL, K(1.0, 1.08, 360, 360, 950, 960), [],
        extras=[S10.herd([(120, 1050), (310, 1010), (520, 1040), (210, 1160), (420, 1180), (600, 1170)], 0.5, 1, 0.0, 1.0, 0.0)], front=[exclaim(360, 620, 0.8, 0.3, "2000", "#ffffff")], overlay=[S10.night_tint(30)])

    # ===== L08 At midnight, they lit every one.
    add("L08", 0, VAL, K(1.0, 1.0, 360, 360, 900, 900), [], extras=[S10.moon_prop(360, 260, 70), S10.herd([(160, 1050), (360, 1020), (560, 1050), (250, 1180), (470, 1180)], 0.5, 1, 0.0, 1.0, 0.0)], overlay=[S10.night_tint(35)])
    add("L08", 3, VAL, K(1.4, 1.6, 360, 360, 1000, 1010),
        [A_("carth", 120, "determined", "reach", 1, 420, 1190, 3)],
        extras=[S10.hand_torch(210, 1010, 1.1, 0, 1.0), S10.ox_prop(420, 1190, 1.7, -1, 0.0, 1.0, lambda t: smooth((t - 0.6) / 0.9), 1.0), S10.sparks(480, 880, 8, 220, 3, 60)], overlay=[S10.night_tint(15)])
    add("L08", 4, VAL, K(1.0, 1.06, 360, 360, 950, 960), [],
        extras=[S10.herd([(120, 1050), (310, 1010), (520, 1040), (210, 1160), (420, 1180), (600, 1170)], 0.5, 1, 0.0, 1.0, lambda t: smooth(t / 1.4)), S10.sparks(360, 1000, 12, 220, 6, 260)], overlay=[S10.night_tint(15)])

    # ===== L09 The oxen ran uphill, shaking their burning horns.
    add("L09", 0, HILL, K(1.0, 1.08, 360, 360, 840, 860), [],
        extras=[S10.ox_stream((780, 1300), (-40, 850), 8, 0.66, 0.28, -1, 4.0, 1.0, 1.0, 110), S10.dust(360, 1250, 600, 70)], overlay=[S10.night_tint(30)])
    add("L09", 4, HILL, K(1.0, 1.05, 360, 360, 900, 900), [],
        extras=[S10.ox_prop(330, 1190, 1.9, 1, 1.0, 1.0, 1.0, 2.0), S10.dust(250, 1190, 300, 90)], overlay=[S10.night_tint(20)])

    # ===== L10 On the hill, the Roman guards saw thousands of moving lights.
    P1 = [(40, 700), (220, 640), (400, 590), (640, 560)]; P2 = [(80, 790), (260, 730), (460, 690), (700, 640)]; P3 = [(-20, 900), (180, 820), (420, 770), (720, 720)]
    add("L10", 0, HILL, K(1.0, 1.1, 360, 360, 860, 900),
        [A_("roman", 200, "neutral", "down", 1, 420, 1180, 3), A_("roman2", 520, "neutral", "down", -1, 400, 1190, 4)], extras=[fire_camp(360, 1150, 0.9), S10.spear(110, 1150, 0.9)], overlay=[S10.night_tint(30)])
    add("L10", 6, HILL, K(1.5, 1.7, 360, 330, 1000, 960), [A_("roman", 150, "shock", "clutch", 1, 540, 1230, 3), A_("roman2", 540, "shock", "panic", -1, 500, 1230, 4)],
        front=[exclaim(160, 500, 1.1, 0.2, "!", "#ffe45e"), exclaim(560, 460, 1.1, 0.4, "!", "#ffe45e")], overlay=[S10.night_tint(30)])
    add("L10", 7, HILL, K(1.0, 1.05, 360, 360, 760, 760), [], extras=[S10.fire_dots([P1, P2, P3], 46, 0.18, 1.1, 3)], overlay=[S10.night_tint(40)])

    # ===== L11 "The army is escaping over the mountain!" they shouted.
    t11 = T("L11", 0)
    add("L11", 0, HILL, K(1.0, 1.1, 360, 360, 900, 930),
        [A_("roman", 230, "panic", "panic", 1, 480, 1190, 3, talk=(t11, T("L11", 7))), A_("roman2", 510, "panic", "cheer", -1, 440, 1190, 4, talk=(t11 + 0.3, T("L11", 7)))],
        extras=[S10.fire_dots([P2, P3], 28, 0.15, 0.9, 5)], front=[exclaim(360, 480, 1.4, 0.3, "!", "#ffffff")], overlay=[S10.night_tint(30)])
    add("L11", 7, HILL, K(1.5, 1.6, 360, 360, 1000, 1000), [A_("roman3", 360, "panic", "cheer", 1, 620, 1250, 3, talk=(T("L11", 7), T("L11", 8) + 0.4))], extras=[S10.fire_dots([P1, P2], 14, 0.15, 1.2, 6)], overlay=[S10.night_tint(30)])

    # ===== L12 They left the road to chase the fire.
    add("L12", 0, VAL, K(1.2, 1.4, 360, 360, 820, 820),
        [wk("roman", 330, 90, 940, 190, "panic", "cheer", 3, 3.0, 0.0, 1.0), wk("roman2", 390, 640, 950, 190, "panic", "cheer", 4, 3.0, 0.2, 1.0), wk("roman3", 360, 600, 925, 160, "panic", "cheer", 5, 3.0, 0.4, 1.0)],
        extras=[S10.dust(360, 960, 260, 80)], overlay=[S10.night_tint(15)])
    add("L12", 4, HILL, K(1.0, 1.1, 360, 360, 880, 860),
        [wk("roman", 0, 560, 1190, 400, "panic", "cheer", 3, 3.2, 0.0, 1.0), wk("roman2", -150, 400, 1200, 380, "panic", "cheer", 4, 3.2, 0.0, 1.0)],
        extras=[S10.fire_dots([P1, P2, P3], 30, 0.2, 1.0, 8)], overlay=[S10.night_tint(30)])

    # ===== L13 Hannibal's real army slipped quietly through the open pass.
    add("L13", 0, VAL, K(1.0, 1.0, 360, 360, 900, 900), [A_("hannibal", 360, "smug", "shh", 1, 480, Y, 3)], extras=[S10.tent(110, 1020, 0.7)], overlay=[S10.night_tint(30)])
    add("L13", 3, VAL, K(1.0, 1.1, 360, 360, 920, 900),
        [wk("hannibal", 120, 330, 1190, 380, "neutral", "shh", 3, 1.3, 0.0, 1.0), wk("carth", 40, 300, 1200, 340, "neutral", "shh", 4, 1.3, 0.3, 1.0), wk("carth2", -40, 260, 1195, 340, "neutral", "shh", 5, 1.3, 0.6, 1.0), wk("carth3", -120, 210, 1205, 330, "neutral", "shh", 6, 1.3, 0.9, 1.0)],
        overlay=[S10.night_tint(30)])
    add("L13", 7, PASS, K(1.0, 1.15, 360, 360, 950, 980),
        [wk("carth", 150, 360, 1100, 260, "neutral", "shh", 3, 1.2, 0.0, 1.0), wk("carth2", 120, 340, 1150, 280, "neutral", "shh", 4, 1.2, 0.2, 1.0), wk("hannibal", 80, 350, 1200, 300, "neutral", "shh", 5, 1.2, 0.4, 1.0)],
        overlay=[S10.night_tint(30)])

    # ===== L14 By morning, he was gone, and Rome was still chasing oxen.
    add("L14", 0, DAWN, K(1.0, 1.08, 360, 360, 900, 900), [], extras=[S10.tent(170, 1010, 0.8), S10.tent(580, 1020, 0.85), fire_camp(360, 1140, 0.5, 0)], overlay=[S10.sunrise_wash(40)])
    add("L14", 4, S(S10.hill, "dawn"), K(1.0, 1.05, 360, 360, 880, 880),
        [wk("roman", -100, 520, 1190, 400, "panic", "cheer", 3, 2.6, 0.0, 1.0), wk("roman2", -220, 400, 1195, 380, "worry", "cheer", 4, 2.6, 0.0, 1.0)],
        extras=[S10.ox_stream((780, 1250), (80, 880), 3, 0.62, 0.25, -1, 6.0, 0.0, 0.0, 100)], overlay=[S10.sunrise_wash(30)])

    # ===== L15 That is how two thousand oxen saved an army.  (loop back to the burning oxen of line one)
    add("L15", 0, HILL, K(1.0, 1.06, 360, 360, 860, 860), [], extras=[S10.ox_stream((700, 1250), (90, 860), 6, 0.62, 0.3, -1, 2.0, 1.0, 1.0, 90)], front=[exclaim(360, 540, 0.8, 0.5, "2000", "#ffe45e")], overlay=[S10.night_tint(40)])
    add("L15", 6, PASSD, K(1.0, 1.08, 360, 360, 960, 960),
        [wk("hannibal", 90, 330, 1170, 380, "cheer", "cheer", 3, 1.6, 0.0, 1.0), wk("carth", 0, 250, 1190, 340, "cheer", "cheer", 4, 1.6, 0.3, 1.0), wk("carth2", -90, 180, 1195, 340, "cheer", "cheer", 5, 1.6, 0.6, 1.0)],
        overlay=[S10.sunrise_wash(30), S6.warm_wash("#ffe0a0", 30, 0.6)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    out = [("drip", T("L02", 0) + 0.3, -24, {}), ("tick", T("L04", 5) + 0.4, -20, {}), ("tick", T("L04", 5) + 1.4, -20, {}), ("clunk", T("L07", 4) + 0.8, -20, {}),
           ("bell", T("L08", 1) + 0.2, -22, {}), ("pop", T("L08", 3) + 0.6, -20, {}), ("pop", T("L08", 4) + 0.5, -20, {}), ("thunder", T("L09", 0) + 0.2, -26, {}),
           ("boom", T("L10", 6) + 0.1, -26, {}), ("clunk", T("L12", 0) + 0.5, -22, {}), ("drip", T("L13", 3) + 0.4, -26, {}), ("bell", T("L15", 6) + 0.1, -22, {})]
    return out
