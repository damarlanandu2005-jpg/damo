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
from tkit import crowd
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
    wk = lambda sp, x0, x1, y, h, ex, ar, sd, spd, dl, en, carry=None: E.walker(sp, x0, x1, y, h, ex, ar, sd, speed=spd, delay=dl, end=en, carry=carry)
    A_ = lambda spec, x, ex="neutral", ar="down", fl=1, h=330, y=Y, seed=3, **k: act(spec, x, h, ex, ar, seed, flip=fl, y=y, **k)
    row = S10.crowd_row
    NT = S10.night_tint
    WC = lambda lv=1: S10.war_camp(lv)
    SLOPE = S(S10.slope, "night"); SLOPED = S(S10.slope, "dawn")
    VAL = S(S10.valley2, "night"); VALD = S(S10.valley2, "dawn")
    PASS = S(S10.pass2, "night"); PASSD = S(S10.pass2, "dawn")
    RIDGE = S(S10.roman_ridge, "night")
    fc = lambda x, y, s=1.0, sd=0: S10.fire_at(x, y, s, sd)
    FULL = lambda z0=1.0, z1=1.04, x=360, y0=640, y1=640: K(z0, z1, x, x, y0, y1)
    CAMP = lambda z0=1.0, z1=1.06: K(z0, z1, 360, 360, 820, 840)
    CARTH = ["carth", "carth2", "carth3", "carth4"]
    ROMAN = ["roman", "roman2", "romanc", "roman3"]
    mk_h = lambda x, y, h, fl=1, ex="worry", ar="hips", sd=3: A_("hannibal", x, ex, ar, fl, h, y, sd)

    # ======================================================= L01 He tied burning torches to two thousand oxen.   (flash-forward)
    add("L01", 0, SLOPE, FULL(1.0, 1.06), [], extras=[S10.slope_herd(3, 9, 0.42, 0.12, 1.0, 1.0, 1.0)], overlay=[NT(30)])
    add("L01", 2, SLOPE, K(1.5, 1.6, 300, 300, 880, 880), [], extras=[S10.slope_herd(2, 4, 0.7, 0.10, 1.0, 1.0, 2.0, (-260, 700), 150)], overlay=[NT(20)])
    add("L01", 5, SLOPE, FULL(1.0, 1.05), [], extras=[S10.slope_herd(4, 11, 0.36, 0.09, 1.0, 1.0, 3.0, row_gap=70)], front=[exclaim(360, 330, 0.85, 0.2, "2000", "#ffe45e")], overlay=[NT(30)])
    add("L01", 7, SLOPE, K(1.9, 2.0, 220, 220, 920, 920), [], extras=[S10.slope_herd(1, 2, 1.1, 0.08, 1.0, 1.0, 5.0, (-160, 620), 0)], overlay=[NT(15)])

    # ======================================================= L02 It was night, and Hannibal's army was trapped in a valley.
    camp_tents = [S10.tent(90, 1010, 0.8), S10.tent(630, 1020, 0.85), S10.tent(220, 960, 0.6), S10.tent(520, 960, 0.6)]
    ring = row(CARTH, [150, 240, 330, 420, 510, 600], 1160, 250, "worry", "cross", 1, 11) + row(CARTH[::-1], [110, 210, 310, 410, 510, 610], 1010, 190, "sad", "down", -1, 12)
    add("L02", 0, VAL, FULL(1.0, 1.05, 360, 700, 760), ring, extras=camp_tents + [fc(360, 1090, 1.0), fc(130, 1000, 0.5), fc(590, 1000, 0.5)], overlay=[NT(20)])
    h2 = mk_h(300, 1190, 400, 1, "worry", "hips")
    add("L02", 3, VAL, K(1.35, 1.45, 360, 360, 900, 900), [h2, A_("carth", 520, "worry", "cross", -1, 340, 1180, 4), A_("carth2", 90, "worry", "down", 1, 330, 1170, 5)], extras=WC(2) + [S10.cape(h2, "#8a1c3c"), fc(420, 1120, 1.1)], overlay=[NT(25)])
    add("L02", 6, VAL, FULL(1.0, 1.0), [], extras=[S10.tactical_map(0, 0.0, 360, 640, 1.0)], overlay=[NT(40)])
    add("L02", 9, VAL, K(1.0, 1.35, 360, 360, 800, 560), [], extras=[fc(360, 1130, 0.7)], overlay=[NT(20)])

    # ======================================================= L03 Roman soldiers blocked the only road out.
    rows_r = row(ROMAN, [215, 265, 315, 365, 415, 465, 515], 930, 150, "determined", "down", 1, 21) + row(ROMAN[::-1], [240, 290, 340, 390, 440, 490], 905, 130, "determined", "down", -1, 22)
    add("L03", 0, VAL, K(1.7, 1.9, 360, 360, 900, 900), rows_r, extras=[fc(170, 970, 0.5), fc(560, 970, 0.5, 2)], front=[S10.shield_wall(190, 540, 900, 0.3, lambda t: 1.0, 3)], overlay=[NT(20)])
    add("L03", 2, VAL, K(1.7, 1.9, 360, 360, 900, 900), rows_r, extras=[fc(170, 970, 0.5), fc(560, 970, 0.5, 2)], front=[S10.shield_wall(190, 540, 900, 0.3, lambda t: smooth(t / 0.8), 3), xmark(360, 560, 0.9, 1.0)], overlay=[NT(20)])
    add("L03", 4, VAL, FULL(1.0, 1.0), [], extras=[S10.tactical_map(1, 0.0, 360, 640, 1.0)], overlay=[NT(40)])
    add("L03", 6, VAL, K(1.0, 1.1, 360, 360, 900, 900), [A_("carth", 150, "worry", "listen", 1, 360, 1190, 3), A_("carth3", 250, "worry", "down", 1, 340, 1200, 4)] + row(ROMAN, [330, 360, 390], 905, 90, "determined", "down", 1, 23),
        extras=[fc(540, 1150, 0.6)], front=[S10.shield_wall(310, 410, 880, 0.2, 1.0, 5)], overlay=[NT(25)])

    # ======================================================= L04 Hannibal could not fight them, and he could not wait.
    h4 = mk_h(360, 1200, 460, 1, "worry", "hips")
    add("L04", 0, VAL, K(1.2, 1.3, 360, 360, 900, 900), [h4], extras=WC(2) + [S10.cape(h4, "#8a1c3c"), fc(120, 1160, 0.9)], overlay=[NT(30)])
    add("L04", 3, VAL, K(1.0, 1.1, 360, 360, 900, 900), row(CARTH, [120, 185, 250], 1190, 220, "determined", "cheer", 1, 31) + row(ROMAN, [290, 340, 390, 440, 490, 540, 590], 930, 120, "determined", "down", -1, 32) + row(ROMAN[::-1], [315, 365, 415, 465, 515, 565], 905, 105, "determined", "down", -1, 33),
        extras=[], front=[S10.shield_wall(280, 620, 905, 0.25, 1.0, 6), xmark(360, 520, 1.0, 0.8)], overlay=[NT(20)])
    h4b = mk_h(250, 1190, 400, 1, "worry", "hips")
    add("L04", 6, VAL, K(1.0, 1.0, 360, 360, 640, 640), [h4b], extras=WC(1) + [S10.cape(h4b, "#8a1c3c"), S10.hourglass(540, 560, 1.0, 0.0, 3.0), fc(100, 1150, 0.8)], overlay=[NT(30)])
    add("L04", 9, VAL, K(1.0, 1.15, 360, 360, 640, 600), [h4b], extras=WC(1) + [S10.cape(h4b, "#8a1c3c"), S10.hourglass(540, 560, 1.2, 0.0, 1.5)], overlay=[NT(34)])

    # ======================================================= L05 His soldiers were terrified. They thought there was no way out.
    shake = row(CARTH, [90, 170, 250, 330, 410, 490, 570, 650], 1190, 260, "panic", "panic", 1, 41) + row(CARTH[::-1], [130, 210, 290, 370, 450, 530, 610], 1060, 200, "panic", "clutch", -1, 42)
    add("L05", 0, VAL, CAMP(1.0, 1.08), shake, extras=WC(2) + [fc(360, 1130, 0.8)], overlay=[NT(25)])
    add("L05", 3, VAL, K(1.5, 1.6, 360, 360, 1000, 1000), [A_("carth", 170, "panic", "panic", 1, 420, 1210, 3), A_("carth3", 540, "shock", "clutch", -1, 400, 1210, 5)], extras=[fc(360, 1190, 0.8), exclaim(170, 760, 0.9, 0.2, "!", "#ffffff")], overlay=[NT(25)])
    add("L05", 4, VAL, FULL(1.0, 1.0, 360, 900, 900), row(CARTH, [110, 210, 310, 410, 510, 610], 1190, 250, "sad", "down", 1, 43), extras=[S10.thought_deadend(360, 480, 1.1, 0.3), fc(360, 1150, 0.7)], overlay=[NT(30)])
    add("L05", 8, VAL, K(1.2, 1.3, 360, 360, 1000, 1000), row(CARTH, [140, 250, 360, 470, 580], 1200, 300, "sad", "down", 1, 44), extras=[fc(360, 1150, 0.6), xmark(360, 560, 1.0, 0.4)], overlay=[NT(38)])

    # ======================================================= L06 Instead, he gave a strange order, "Bring me the oxen."
    h6 = mk_h(300, 1190, 400, 1, "worry", "hips")
    add("L06", 0, VAL, K(1.2, 1.3, 360, 360, 900, 900), [h6], extras=WC(2) + [S10.cape(h6, "#8a1c3c"), fc(560, 1150, 0.9)], front=[], overlay=[NT(25)])
    h6b = mk_h(300, 1190, 400, 1, "determined", "raise_")
    add("L06", 1, VAL, K(1.25, 1.35, 360, 360, 900, 900), [h6b], extras=WC(2) + [S10.cape(h6b, "#8a1c3c"), fc(560, 1150, 0.9)], front=[exclaim(300, 450, 1.3, 0.3, "!", "#ffe45e")], overlay=[NT(18)])
    h6c = mk_h(250, 1190, 400, 1, "smug", "lever")
    add("L06", 4, VAL, K(1.0, 1.1, 360, 360, 900, 900), [h6c, A_("carth", 470, "confused", "shrug", -1, 340, 1190, 4), A_("carth2", 600, "confused", "down", -1, 330, 1180, 5)], extras=WC(1) + [S10.cape(h6c, "#8a1c3c"), fc(130, 1150, 0.8)], front=[exclaim(470, 640, 0.9, 0.5, "?", "#ffffff"), exclaim(600, 660, 0.8, 0.8, "?", "#ffffff")], overlay=[NT(25)])
    h6d = mk_h(290, 1190, 420, 1, "grin", "lever", 3)
    h6d = A_("hannibal", 290, "grin", "lever", 1, 420, 1190, 3, talk=(T("L06", 6), T("L06", 9) + 0.7))
    add("L06", 6, VAL, K(1.35, 1.45, 340, 340, 960, 940), [h6d, A_("carth", 560, "shock", "down", -1, 380, 1190, 4)], extras=WC(1) + [S10.cape(h6d, "#8a1c3c"), fc(110, 1150, 0.8)], overlay=[NT(22)])

    # ======================================================= L07 Soldiers tied dry sticks to the horns of two thousand oxen.
    add("L07", 0, VAL, FULL(1.0, 1.06, 360, 800, 820), [wk("carth", 40, 360, 1190, 300, "determined", "down", 3, 2.6, 0.0, 1.0), wk("carth2", -60, 270, 1200, 300, "determined", "down", 4, 2.6, 0.3, 1.0), wk("carth3", -160, 180, 1195, 300, "determined", "down", 5, 2.6, 0.6, 1.0)],
        extras=[S10.floor_herd(3, 9, 30, 690, 960, 1100, 0.3, 0.4, 0.0, None, 4.0), fc(80, 1030, 0.5)], overlay=[NT(25)])
    add("L07", 2, VAL, CAMP(1.0, 1.1), [wk("carth", 720, 330, 1195, 330, "determined", "down", 3, 2.6, 0.0, 1.0, S10.carry_bundle), wk("carth2", 820, 420, 1190, 320, "determined", "down", 4, 2.6, 0.3, 1.0, S10.carry_bundle), wk("carth3", 930, 520, 1200, 320, "determined", "down", 5, 2.6, 0.6, 1.0, S10.carry_bundle)],
        extras=[S10.stick_pile(180, 1190, 1.1), S10.floor_herd(3, 8, 30, 690, 980, 1100, 0.3, 0.4, 0.0, None, 4.0)], overlay=[NT(25)])
    s7 = A_("carth", 140, "determined", "reach", 1, 520, 1210, 3)
    add("L07", 4, VAL, K(1.25, 1.35, 400, 400, 1000, 1000), [A_("carth", 150, "determined", "reach", 1, 420, 1210, 3), A_("carth2", 650, "determined", "reach", -1, 400, 1220, 6)], extras=[S10.ox_prop(420, 1200, 1.55, -1, 0.0, lambda t: smooth((t - 0.4) / 1.4), 0.0, 1.0)], overlay=[NT(22)])
    add("L07", 8, VAL, FULL(1.0, 1.06, 360, 800, 820), row(CARTH, [90, 200, 310, 420, 530, 640], 1235, 250, "determined", "cheer", 1, 51),
        extras=[S10.floor_herd(5, 10, 20, 700, 930, 1180, 0.26, 0.42, 1.0, None, 5.0)], front=[exclaim(360, 470, 0.8, 0.3, "2000", "#ffffff")], overlay=[NT(30)])

    # ======================================================= L08 At midnight, they lit every one.
    add("L08", 0, VAL, FULL(1.0, 1.04, 360, 760, 780), [], extras=[S10.floor_herd(5, 10, 20, 700, 930, 1180, 0.26, 0.42, 1.0, None, 5.0), S10.moon_prop(360, 200, 80)], overlay=[NT(38)])
    s8 = A_("carth", 110, "determined", "reach", 1, 440, 1200, 3)
    add("L08", 3, VAL, K(1.25, 1.35, 400, 400, 1000, 1000), [A_("carth", 120, "determined", "reach", 1, 400, 1200, 3)], extras=[S10.hand_torch(200, 1060, 1.0, 0, 1.0), S10.ox_prop(430, 1200, 1.55, -1, 0.0, 1.0, lambda t: smooth((t - 0.5) / 0.7), 1.0), S10.sparks(480, 900, 8, 220, 3, 60)], overlay=[NT(15)])
    add("L08", 4, VAL, FULL(1.0, 1.05, 360, 800, 820), [], extras=[S10.floor_herd(5, 10, 20, 700, 930, 1180, 0.26, 0.42, 1.0, (0.1, 1.5), 5.0), S10.sparks(360, 1000, 14, 220, 6, 280)], overlay=[NT(12)])

    # ======================================================= L09 The oxen ran uphill, shaking their burning horns.
    add("L09", 0, VAL, FULL(1.0, 1.05, 360, 800, 780), [], extras=[S10.floor_herd(5, 10, 20, 700, 930, 1180, 0.26, 0.42, 1.0, None, 5.0, 1.0), S10.dust(360, 1180, 600, 110), S10.sparks(360, 1000, 14, 220, 6, 280)], overlay=[NT(12)])
    add("L09", 2, SLOPE, FULL(1.0, 1.06), [], extras=[S10.slope_herd(4, 9, 0.44, 0.16, 1.0, 1.0, 6.0), S10.dust(200, 1200, 500, 70)], overlay=[NT(18)])
    add("L09", 3, SLOPE, K(1.2, 1.3, 330, 330, 880, 900), [], extras=[S10.slope_herd(3, 6, 0.6, 0.15, 1.0, 1.0, 7.0, (-260, 700), 100), S10.dust(200, 1200, 500, 70)], overlay=[NT(18)])
    add("L09", 4, SLOPE, K(1.9, 2.0, 220, 220, 930, 930), [], extras=[S10.slope_herd(1, 2, 1.0, 0.10, 1.0, 1.0, 8.0, (-160, 620), 0), S10.sparks(300, 800, 12, 240, 8, 120)], overlay=[NT(15)])
    add("L09", 6, SLOPE, FULL(1.0, 1.05, 400), [], extras=[S10.slope_herd(4, 10, 0.4, 0.17, 1.0, 1.0, 9.0), S10.lights_field(3, 16, 2, 160, 0.4, 0.17)], overlay=[NT(22)])

    # ======================================================= L10 On the hill, the Roman guards saw thousands of moving lights.
    g1 = A_("roman", 640, "neutral", "down", -1, 340, 905, 3); g2 = A_("roman2", 780, "neutral", "cross", -1, 330, 900, 4)
    add("L10", 0, RIDGE, K(1.0, 1.05, 560, 560, 640, 650), [g1, g2], extras=[fc(710, 960, 0.8), fc(940, 900, 0.6, 3)], overlay=[NT(25)])
    g1b = A_("roman", 560, "confused", "listen", -1, 360, 930, 3); g2b = A_("roman2", 760, "neutral", "cross", -1, 330, 910, 4)
    add("L10", 3, RIDGE, K(1.1, 1.15, 560, 540, 700, 700), [g1b, g2b], extras=[fc(930, 940, 0.7)], front=[exclaim(540, 480, 0.9, 0.5, "?", "#ffffff")], overlay=[NT(25)])
    add("L10", 6, RIDGE, K(1.0, 1.05, 400, 400, 640, 640), [A_("roman", 520, "shock", "panic", -1, 440, 1210, 3), A_("roman2", 680, "shock", "clutch", -1, 420, 1210, 4)], extras=[S10.lights_field(6, 26, 4, 255, 0.55, 0.1)], front=[exclaim(520, 560, 1.0, 0.2, "!", "#ffe45e"), exclaim(680, 560, 1.0, 0.4, "!", "#ffe45e")], overlay=[NT(30)])
    add("L10", 7, SLOPE, FULL(1.0, 1.0), [], extras=[S10.lights_field(7, 30, 4, 255, 0.55, 0.1), S10.slope_herd(2, 8, 0.28, 0.13, 1.0, 1.0, 11.0, row_gap=110)], overlay=[NT(40)])
    add("L10", 9, SLOPE, K(1.5, 1.7, 220, 220, 820, 840), [], extras=[S10.lights_field(7, 30, 4, 255, 0.8, 0.1), S10.slope_herd(2, 5, 0.5, 0.13, 1.0, 1.0, 12.0, (-260, 700), 110)], overlay=[NT(40)])

    # ======================================================= L11 "The army is escaping over the mountain!" they shouted.
    t11a, t11b = T("L11", 0), T("L11", 8)
    gA = A_("roman", 200, "panic", "panic", 1, 430, 1200, 3, talk=(t11a, t11b)); gB = A_("roman2", 520, "panic", "cheer", -1, 410, 1210, 4, talk=(t11a + 0.3, t11b))
    add("L11", 0, RIDGE, K(1.0, 1.1, 360, 360, 740, 760), [gA, gB], extras=[S10.lights_field(4, 22, 5, 220, 0.5, 0.1)], front=[exclaim(360, 400, 1.2, 0.3, "!", "#ffffff")], overlay=[NT(32)])
    gC = A_("roman", 190, "panic", "panic", 1, 400, 1215, 3, talk=(T("L11", 3), T("L11", 8))); gD = A_("roman2", 540, "panic", "cheer", -1, 380, 1225, 4, talk=(T("L11", 3) + 0.2, T("L11", 8)))
    add("L11", 3, SLOPE, K(1.0, 1.05, 360, 360, 700, 700), [gC, gD], extras=[S10.lights_field(5, 24, 5, 230, 0.55, 0.12)], overlay=[NT(40)])
    add("L11", 7, RIDGE, K(1.5, 1.6, 360, 360, 1000, 1000), [A_("roman3", 360, "panic", "cheer", 1, 620, 1250, 3, talk=(T("L11", 7), T("L11", 8) + 0.5))], extras=[S10.lights_field(3, 16, 6, 200, 0.5, 0.12)], overlay=[NT(32)])

    # ======================================================= L12 They left the road to chase the fire.
    add("L12", 0, VAL, FULL(1.0, 1.0), [], extras=[S10.tactical_map(2, 0.0, 360, 640, 1.0)], overlay=[NT(40)])
    leave = [wk("romanc", 340, 30, 935, 140, "panic", "cheer", 11, 3.2, 0.05, 1.0), wk("roman3", 360, 700, 940, 140, "panic", "cheer", 12, 3.2, 0.15, 1.0), wk("roman2", 320, 660, 950, 145, "panic", "cheer", 13, 3.2, 0.25, 1.0), wk("roman", 350, 20, 940, 135, "panic", "cheer", 14, 3.2, 0.35, 1.0), wk("roman", 300, 90, 940, 150, "panic", "cheer", 3, 3.2, 0.0, 1.0), wk("roman2", 360, 640, 930, 150, "panic", "cheer", 4, 3.2, 0.1, 1.0), wk("roman3", 400, 130, 925, 140, "panic", "cheer", 5, 3.2, 0.2, 1.0), wk("roman", 330, 590, 945, 140, "panic", "cheer", 6, 3.2, 0.3, 1.0), wk("roman2", 380, 60, 935, 130, "panic", "cheer", 7, 3.2, 0.4, 1.0)]
    add("L12", 2, VAL, K(1.7, 1.9, 360, 360, 900, 900), leave, extras=[S10.dust(360, 960, 300, 80), fc(170, 970, 0.5), fc(560, 970, 0.5, 2)], overlay=[NT(22)])
    chase = [wk("roman", -60, 560, 1190, 400, "panic", "cheer", 3, 3.4, 0.0, 1.0), wk("roman2", -200, 460, 1210, 380, "panic", "cheer", 4, 3.4, 0.1, 1.0), wk("roman3", -330, 380, 1195, 390, "panic", "cheer", 5, 3.4, 0.2, 1.0)]
    add("L12", 5, SLOPE, FULL(1.0, 1.06), chase, extras=[S10.lights_field(6, 26, 7, 255, 0.55, 0.12)], overlay=[NT(34)])
    add("L12", 7, SLOPE, K(1.0, 1.1, 460, 460, 640, 640), [wk("roman", -200, 400, 1150, 330, "panic", "cheer", 6, 3.4, 0.0, 1.0), wk("roman2", -340, 300, 1170, 320, "panic", "cheer", 7, 3.4, 0.1, 1.0)], extras=[S10.lights_field(7, 30, 8, 255, 0.55, 0.12), S10.slope_herd(2, 7, 0.3, 0.14, 1.0, 1.0, 13.0, row_gap=100)], overlay=[NT(40)])

    # ======================================================= L13 Hannibal's real army slipped quietly through the open pass.
    h13 = mk_h(300, 1190, 400, 1, "smug", "shh")
    add("L13", 0, VAL, K(1.25, 1.3, 360, 360, 900, 900), [h13, A_("carth", 520, "neutral", "shh", -1, 340, 1190, 4)], extras=WC(1) + [S10.cape(h13, "#8a1c3c")], overlay=[NT(34)])
    add("L13", 1, VAL, FULL(1.0, 1.06, 360, 800, 820), row(CARTH, [70, 160, 250, 340, 430, 520, 610], 1215, 250, "neutral", "shh", 1, 61) + row(CARTH[::-1], [115, 205, 295, 385, 475, 565, 650], 1075, 195, "neutral", "shh", 1, 62), extras=[S10.tent(90, 1010, 0.7), S10.tent(640, 1010, 0.7)], overlay=[NT(34)])
    col = [wk(CARTH[i % 4], -140 + i * 10, 90 + i * 72, 1235 - (i % 3) * 85, 270 - (i % 3) * 38, "neutral", "shh", 70 + i, 1.1, 0.0, 1.0) for i in range(9)]
    add("L13", 3, VAL, FULL(1.0, 1.1, 360, 800, 780), col, extras=[], overlay=[NT(34)])
    col2 = [wk(CARTH[i % 4], 40 + i * 8, 170 + i * 52, 1250 - (i % 3) * 60, 300 - (i % 3) * 36, "neutral", "shh", 80 + i, 1.0, 0.06 * i, 1.0) for i in range(8)]
    add("L13", 5, PASS, K(1.0, 1.1, 360, 360, 900, 880), col2, overlay=[NT(34)])
    col3 = [wk(CARTH[i % 4], -20 + i * 14, 130 + i * 62, 1260 - (i % 3) * 60 - (i // 5) * 30, 300 - (i % 3) * 34, "neutral", "shh", 90 + i, 1.0, 0.05 * i, 1.0) for i in range(8)] + [wk("hannibal", 150, 380, 1215, 340, "smug", "shh", 99, 1.0, 0.0, 1.0)]
    add("L13", 7, PASS, K(1.1, 1.2, 360, 360, 900, 860), col3, extras=[], overlay=[NT(30)])

    # ======================================================= L14 By morning, he was gone, and Rome was still chasing oxen.
    add("L14", 0, VALD, FULL(1.0, 1.06, 360, 800, 780), [], extras=[S10.tent(90, 1010, 0.8), S10.tent(630, 1020, 0.85), S10.tent(220, 960, 0.6), S10.tent(520, 960, 0.6), S10.smoke_wisp(360, 1090), S10.smoke_wisp(130, 1000, 90, 4, 3), S10.sunrise_wash(35)])
    add("L14", 2, VALD, K(1.4, 1.55, 360, 360, 1000, 1000), [], extras=[S10.tent(130, 1090, 1.2), S10.tent(600, 1100, 1.25), S10.smoke_wisp(360, 1190, 120), S10.sunrise_wash(35)])
    add("L14", 5, SLOPED, K(1.0, 1.0, 400, 400, 640, 640), [A_("roman3", 160, "worry", "hips", 1, 380, 1180, 3), A_("roman", 270, "sad", "down", 1, 340, 1200, 4)], extras=[S10.slope_herd(1, 3, 0.35, 0.05, 0.0, 0.0, 14.0, (-100, 700), 90), S10.sunrise_wash(30)])
    tired = [wk("romanc", -520, 160, 1200, 320, "worry", "down", 8, 1.6, 0.3, 1.0), wk("roman2", -620, 90, 1210, 310, "sad", "down", 9, 1.6, 0.4, 1.0), wk("roman", -60, 520, 1190, 330, "worry", "down", 3, 1.6, 0.0, 1.0), wk("roman2", -200, 400, 1205, 320, "sad", "down", 4, 1.6, 0.1, 1.0), wk("roman3", -320, 300, 1195, 325, "worry", "down", 5, 1.6, 0.2, 1.0), wk("roman", -420, 220, 1210, 315, "sad", "down", 6, 1.6, 0.3, 1.0)]
    add("L14", 8, SLOPED, FULL(1.0, 1.04, 420), tired, extras=[S10.slope_herd(3, 7, 0.4, 0.07, 0.0, 0.0, 15.0, (-100, 760), 100), S10.sunrise_wash(28)])

    # ======================================================= L15 That is how two thousand oxen saved an army.  (loops to the burning herd of line one)
    add("L15", 0, SLOPE, FULL(1.0, 1.05), [], extras=[S10.slope_herd(3, 9, 0.42, 0.12, 1.0, 1.0, 1.0)], overlay=[NT(30)])
    add("L15", 3, SLOPE, FULL(1.0, 1.05), [], extras=[S10.slope_herd(4, 11, 0.36, 0.09, 1.0, 1.0, 3.0, row_gap=70)], front=[exclaim(360, 330, 0.85, 0.2, "2000", "#ffe45e")], overlay=[NT(30)])
    fin = [wk("hannibal", 40, 360, 1215, 340, "cheer", "cheer", 3, 1.5, 0.0, 1.0)] + [wk(CARTH[i % 4], -60 + i * 8, 70 + i * 52, 1255 - (i % 3) * 62, 300 - (i % 3) * 32, "cheer", "cheer", 4 + i, 1.5, 0.04 * i, 1.0) for i in range(12)]
    add("L15", 6, PASSD, K(1.0, 1.1, 360, 360, 900, 880), fin, extras=[S10.sunrise_wash(30)], overlay=[S6.warm_wash("#ffe0a0", 30, 0.6)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    out = [("drip", T("L02", 0) + 0.3, -24, {}), ("tick", T("L04", 6) + 0.4, -20, {}), ("tick", T("L04", 6) + 1.4, -20, {}), ("tick", T("L04", 9) + 0.2, -20, {}), ("clunk", T("L07", 4) + 0.8, -20, {}),
           ("bell", T("L08", 1) + 0.2, -22, {}), ("pop", T("L08", 3) + 0.6, -20, {}), ("pop", T("L08", 4) + 0.3, -20, {}), ("pop", T("L08", 4) + 0.8, -20, {}), ("thunder", T("L09", 0) + 0.2, -26, {}),
           ("boom", T("L10", 6) + 0.1, -26, {}), ("clunk", T("L12", 2) + 0.3, -22, {}), ("drip", T("L13", 3) + 0.4, -26, {}), ("bell", T("L15", 6) + 0.1, -22, {})]
    return out
