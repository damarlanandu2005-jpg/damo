"""W24 - Ghost Army (bilingual EN+TE). Scenes/props in scenes11.py. No burned captions, icons only."""
import os, math
import tcommon
_SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "scripts", "twist_story", "w24_ghost_army.txt")
# one script line = one LINES entry (bilingual: line N must equal Telugu line N)
LINES = [(f"L{i + 1:02d}", l.strip(), "n", 0.0) for i, l in enumerate(x for x in open(_SCRIPT, encoding="utf8") if x.strip() and not x.lstrip().startswith("#"))]
RESPELL = {}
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
from tkit import S
from tkit import K


def caption(c, T, tl, fonts):
    pass   # bilingual: one picture, two audio tracks, no burned-in text
MUSIC = dict(bpm=78, wind=-66, gain=-27, semi=-2)
Y = 1190
GIS = S11.GIS; GERS = S11.GERS


def river_view(c, t, mode="dusk"):
    """looking back across the river from the German side: the far (American) bank is a low strip with a tree line, water fills the front"""
    S11.sky_mode(c, 800, t, mode)
    far, tr = {"dusk": ("#4a5278", "#1c2a24"), "night": ("#0e1830", "#060c14"), "dawn": ("#7a82aa", "#3a5a3c")}[mode]
    S11._ridge(c, [(-400, 700), (-100, 668), (140, 712), (330, 678), (540, 720), (780, 674), (1120, 708)], far)
    import random as _r
    rr_ = _r.Random(9)
    for k in range(26):
        S11._tree(c, -330 + k * 50 + rr_.uniform(-10, 10), 812 + rr_.uniform(-4, 4), rr_.uniform(0.4, 0.62), tr)
    fb = {"dusk": "#3c5a34", "night": "#122018", "dawn": "#6a8a50"}[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, 812, S11.W + 400, 910), S11.fill(fb)); c.drawLine(-400, 812, S11.W + 400, 812, S11.stroke(S11.OUTLINE, 5))
    w0, w1 = {"dusk": ("#8a7aa8", "#34385e"), "night": ("#101e40", "#060c20"), "dawn": ("#c8a8b8", "#5a6a98")}[mode]
    c.drawRect(skia.Rect.MakeLTRB(-400, 910, S11.W + 400, 1900), S11.fill(None, shader=S11.lin(0, 910, 0, 1400, [(w0, 255, 0), (w1, 255, 1)])))
    c.drawLine(-400, 910, S11.W + 400, 910, S11.stroke(S11.OUTLINE, 4))
    for k in range(40):
        yy = rr_.uniform(930, 1300); xx = (rr_.uniform(-100, 820) + t * rr_.uniform(6, 14)) % 960 - 120
        c.drawLine(xx, yy, xx + rr_.uniform(30, 90) * (0.6 + (yy - 930) / 500), yy, S11.stroke(S11.mix(w0, "#ffffff", 0.5), 4, 120))
    S11.glow(c, 540, 900, 200, "#ffd890" if mode != "night" else "#9db8e8", 90)


def make_shots(tl, B):
    L = B.L; T = B.T

    def add(line, w, scene, cm, actors=(), extras=(), **k):
        acts = [a for a in actors if hasattr(a, "x")]; walkers = [a for a in actors if not hasattr(a, "x")]
        B.add(line, w, scene, cm, acts, list(extras) + walkers, **k)
    wk = lambda sp, x0, x1, y, h, ex, ar, sd, spd=1.6, dl=0.0, en=1.0, carry=None: E.walker(sp, x0, x1, y, h, ex, ar, sd, speed=spd, delay=dl, end=en, carry=carry)
    A_ = lambda spec, x, ex="neutral", ar="down", fl=1, h=330, y=Y, seed=3, **k: act(spec, x, h, ex, ar, seed, flip=fl, y=y, **k)
    row = S10.crowd_row
    MD = S(S11.meadow, "dusk"); MN = S(S11.meadow, "night"); MDAY = S(S11.meadow, "dawn")
    RD = S(S11.rhine, "dusk"); RN = S(S11.rhine, "night")
    VD = S(river_view, "dusk"); VN = S(river_view, "night")
    OFF = S(S11.office, "dusk"); TENT = S(S11.tent_int, "dusk"); BAR = S(S11.bar_int, "night"); ARC = S(S11.archive, "night"); MAP = S(S11.war_table, "dusk")
    NT = S10.night_tint
    WARM = lambda a=40: S11.warm_wash("#ffb070", a)
    HZ = S11.haze()
    FULL = lambda z0=1.0, z1=1.05, x=360, y0=640, y1=640: K(z0, z1, x, x, y0, y1)
    FAR = ((905, 0.22, 5, 30, 700), (962, 0.3, 4, 50, 690))
    FARX = ((905, 0.22, 6, 20, 700), (962, 0.3, 5, 30, 690), (1032, 0.4, 4, 40, 680))
    MIDR = FARX + ((1120, 0.52, 3, 70, 650),)
    fld = lambda rows=FAR, sd=3, **k: S11.tank_field(rows, sd, **k)

    def tiny(n, y0, y1, hs, seed, specs=GIS, ex="neutral", ar="down", xr=(30, 690)):
        import random as _r
        r = _r.Random(seed); out = []
        for i in range(n):
            y = y0 + (y1 - y0) * (i / max(1, n - 1)) + r.uniform(-6, 6); x = r.uniform(*xr)
            out.append(act(specs[i % len(specs)], x, hs * (0.7 + 0.4 * (y - y0) / max(1, y1 - y0)), ex, ar, seed * 7 + i, flip=1 if i % 2 else -1, y=y))
        return out

    # ==== L01 Eleven hundred men fought Hitler's army with inflatable tanks.   (hook: a tank being pumped up)
    t0b = S11.tank(430, 1160, 1.25, 1, 0.1, 1.8, 1.0, 0, True)
    add("L01", 0, MD, FULL(1.0, 1.05), [A_("gi", 70, "grin", "down", 1, 300, 1210, 3), A_("gi2", 620, "confused", "down", -1, 300, 1210, 4)],
        extras=fld(FAR, 3) + [t0b, S11.pump(110, 1200, 1.2, (166, 1058)), S11.air_puffs(150, 1070)], overlay=[WARM(30)], front=[exclaim(360, 300, 0.8, 0.15, "1100", "#ffe45e")])
    ger = [act(GERS[i % 2], 50 + i * 100, 150, "neutral", "hips", 20 + i, flip=-1, y=842) for i in range(7)]
    add("L01", 3, RD, K(2.2, 2.3, 360, 360, 790, 790), ger, extras=[S11.reeds(30, 842, 0.5, 6, 3), S11.reeds(690, 842, 0.5, 6, 4)], overlay=[WARM(15)])
    add("L01", 7, MD, K(1.15, 1.25, 360, 360, 880, 880), [A_("gi", 130, "confused", "reach", 1, 330, 1215, 5)], extras=fld(FAR, 3) + [S11.tank_front(430, 1160, 1.55, -1, None)], overlay=[WARM(30)], front=[exclaim(250, 600, 0.7, 0.3, "!", "#ffe45e")])

    # ==== L02 In 1944, America secretly formed this strange unit.
    desk = S11.table(250, 1180, 440)
    add("L02", 0, OFF, K(1.3, 1.36, 360, 360, 900, 900), [A_("gi_off", 210, "neutral", "hips", 1, 430, 1270, 6), A_("gi_off", 470, "worry", "cross", -1, 410, 1270, 7)], extras=[S11.us_flag(640, 1200, 1.1)], front=[desk, exclaim(360, 560, 0.9, 0.2, "1944", "#ffe45e")], overlay=[WARM(20)])
    add("L02", 3, MAP, K(1.0, 1.1, 360, 360, 640, 650), [], extras=[S11.folder(360, 640, 1.7, 0.45)])
    cast = [wk("artist", -80, 200, 1215, 330, "grin", "down", 11, 1.4, 0.0, 1.0), wk("actor", -200, 330, 1210, 330, "grin", "cheer", 12, 1.4, 0.05, 1.0), wk("sound", -320, 470, 1220, 330, "neutral", "down", 13, 1.4, 0.1, 1.0),
            wk("gi", -450, 600, 1215, 320, "confused", "down", 14, 1.4, 0.15, 1.0)]
    add("L02", 5, MD, FULL(1.0, 1.05), cast, extras=fld(FAR, 4) + [S10.tent(80, 1010, 0.8), S10.tent(640, 1020, 0.8), S10.banner(600, 1080, "#2f6a8c", 0.8)], overlay=[WARM(25)])

    # ==== L03 They were not tough soldiers. They were artists, actors, and sound engineers.
    add("L03", 0, MD, FULL(1.0, 1.04), [A_("gi", 160, "worry", "cross", 1, 340, 1215, 3), A_("gi2", 360, "sad", "down", -1, 340, 1215, 4), A_("gi3", 560, "worry", "down", -1, 340, 1215, 5)], extras=fld(FAR, 5), overlay=[WARM(25)])
    add("L03", 5, MD, K(1.12, 1.2, 380, 380, 900, 900), [A_("artist", 230, "grin", "reach", 1, 350, 1220, 6)], extras=fld(FAR, 6) + [S11.easel(470, 1220, 1.5), S11.palette(120, 1060, 1.2)], overlay=[WARM(25)])
    add("L03", 8, MD, K(1.12, 1.2, 380, 380, 900, 900), [A_("actor", 230, "cheer", "raise_", 1, 350, 1220, 7)], extras=fld(FAR, 7) + [S11.masks(520, 860, 1.7)], overlay=[WARM(25)])
    add("L03", 10, MD, K(1.12, 1.2, 380, 380, 900, 900), [A_("sound", 220, "neutral", "listen", 1, 350, 1220, 8)], extras=fld(FAR, 8) + [S11.reel_recorder(500, 1215, 1.5), S11.headphones(222, 1220 - 350 * 0.80, 1.1)], overlay=[WARM(25)])

    # ==== L04 Their weapons were rubber tanks, giant speakers, and fake radio messages.
    add("L04", 0, MD, K(1.1, 1.2, 360, 360, 940, 940), [A_("gi", 130, "confused", "down", 1, 330, 1215, 9)], extras=fld(FAR, 9) + [S11.tank(420, 1170, 1.4, 1, None, 1.6, 1.0, 0, False, 0.0)], overlay=[WARM(25)])
    add("L04", 3, MD, K(1.1, 1.2, 360, 360, 940, 940), [A_("gi", 110, "grin", "down", 1, 330, 1215, 9), A_("gi2", 620, "cheer", "cheer", -1, 320, 1215, 10)],
        extras=fld(FAR, 9) + [S11.tank(410, 1170, 1.4, 1, 0.2, 1.6, 1.0, 0, True), S11.pump(60, 1205, 1.1, (150, 1080)), S11.air_puffs(130, 1090)], overlay=[WARM(25)])
    add("L04", 5, MD, K(1.0, 1.08, 360, 360, 700, 700), [A_("gi", 130, "grin", "down", 1, 300, 1215, 11)], extras=fld(FAR, 11) + [S11.loud_truck(430, 1185, 1.15, 1, True)], overlay=[WARM(25)])
    add("L04", 8, TENT, FULL(1.0, 1.06, 360, 640, 660), [A_("sound", 170, "neutral", "listen", 1, 380, 1270, 12)], extras=[S11.radio_set(380, 1130, 1.5), S11.ring_waves(556, 540, "#ffe9a8", 3, 240)], front=[S11.table(300, 1130, 560)], overlay=[WARM(20)])

    # ==== L05 At night, they pumped up the tanks in an empty field.
    add("L05", 0, MN, FULL(1.0, 1.05), [wk("gi", -80, 320, 1215, 310, "neutral", "down", 21, 1.4, 0, 1.0), wk("gi2", -240, 220, 1220, 300, "neutral", "down", 22, 1.4, 0.1, 1.0), wk("gi3", -400, 120, 1210, 305, "neutral", "down", 23, 1.4, 0.2, 1.0)],
        extras=[S11.loud_truck(560, 1130, 0.55, -1, False), S11.fireflies()], overlay=[NT(40)])
    add("L05", 3, MN, K(1.05, 1.12, 360, 360, 900, 900), [A_("gi", 70, "grin", "down", 1, 320, 1215, 24), A_("gi2", 640, "worry", "down", -1, 320, 1215, 25)],
        extras=fld(((920, 0.3, 6, -20, 740), (990, 0.4, 5, 0, 720)), 13, t0=0.0, dur=1.3, stagger=1.0) + [S11.tank(400, 1170, 1.35, 1, 0.1, 1.6, 1.0, 0, True), S11.pump(150, 1205, 1.1, (222, 1050)), S11.air_puffs(210, 1070), S10.fire_at(80, 1180, 0.5, 2)], overlay=[NT(40)])
    add("L05", 7, MN, FULL(1.0, 1.06), tiny(10, 905, 1180, 70, 8), extras=fld(MIDR, 14, t0=0.0, dur=1.0, stagger=0.8) + [S11.fireflies()], overlay=[NT(40)])

    # ==== L06 Then loudspeakers played the roar of engines and marching men.
    add("L06", 1, MN, K(1.0, 1.08, 340, 340, 740, 740), [], extras=fld(FAR, 15) + [S11.loud_truck(330, 1170, 1.35, 1, True)], overlay=[NT(40)])
    add("L06", 4, MN, K(1.0, 1.1, 300, 300, 640, 640), [], extras=[S11.horn(300, 700, 2.0, 1, True), S11.sound_waves(360, 700, 1, 5, 520, 0.9, "#ffe9a8", 14)], overlay=[NT(30)])
    add("L06", 8, MN, FULL(1.0, 1.08, 400, 640, 700), [], extras=fld(MIDR, 16) + [S11.loud_truck(110, 1190, 0.8, 1, False), S11.sound_waves(180, 1010, 1, 5, 520, 1.3, "#ffe9a8", 10), S11.sound_waves(180, 1060, 1, 4, 440, 1.0, "#ffffff", 8)], overlay=[NT(40)])

    # ==== L07 German spies looked across the river and saw a huge army.
    sp1 = [A_("ger", 220, "neutral", "hips", 1, 190, 845, 30), A_("ger_off", 470, "neutral", "hips", 1, 190, 845, 31)]
    HH = lambda h: E.real_h(h)
    POV = lambda n, sd: S11.tank_field(((822, 0.11, 16, -20, 740), (842, 0.14, 13, -20, 740), (866, 0.18, 10, -10, 730), (894, 0.23, 8, -10, 730))[:n], sd)
    add("L07", 0, RD, K(2.2, 2.3, 345, 345, 790, 790), sp1, extras=[S11.reeds(110, 846, 0.6, 7, 6), S11.reeds(610, 846, 0.6, 7, 7)], front=[S11.binoc_front(220, 845, HH(190)), S11.binoc_front(470, 845, HH(190))], overlay=[WARM(20)])
    add("L07", 3, VD, K(1.5, 1.7, 360, 360, 850, 850), [], extras=POV(2, 31), overlay=[S11.binoc_mask(360, 800, 300, 150, 250)])
    add("L07", 7, RD, K(2.7, 2.8, 250, 250, 800, 800), [A_("ger", 250, "shock", "hips", 1, 190, 845, 33)], extras=[S11.reeds(100, 846, 0.6, 7, 6)], front=[S11.binoc_front(250, 845, HH(190)), exclaim(250, 590, 0.7, 0.15, "!", "#ffe45e")], overlay=[WARM(20)])
    add("L07", 10, VD, K(1.4, 1.6, 360, 360, 850, 850), [], extras=POV(4, 32) + [S11.haze(780, 900, 90), S11.fireflies(10, 3, 150)], overlay=[S11.binoc_mask(360, 800, 300, 150, 250)])

    # ==== L08 Fake officers sent radio orders to units that were not really there.
    add("L08", 0, TENT, K(1.3, 1.36, 360, 360, 900, 900), [A_("gi_off", 160, "neutral", "hips", 1, 430, 1270, 40), A_("sound", 560, "neutral", "listen", -1, 410, 1270, 41)], extras=[S11.radio_set(360, 1130, 1.4)], front=[S11.table(360, 1130, 660)], overlay=[WARM(20)])
    add("L08", 3, MN, K(1.0, 1.1, 360, 360, 760, 700), [A_("sound", 140, "neutral", "listen", 1, 280, 1215, 42)], extras=[S11.antenna_mast(430, 1180, 1.2), S10.tent(110, 1050, 0.7), S10.tent(620, 1050, 0.8)], overlay=[NT(40)])
    add("L08", 6, MAP, K(1.0, 1.06, 360, 360, 640, 650), [], extras=[S11.map_flags([100, 190, 280, 130, 220, 330], 560, 0.0, False, "#2a5ad8", 1.2), S11.map_flags([110, 210, 100, 200], 880, 0.0, False, "#d8261e", 1.5)], overlay=[exclaim(560, 360, 0.8, 1.2, "?", "#ffe45e")])

    # ==== L09 They even wore the badges of other divisions and chatted in local bars.
    add("L09", 0, TENT, K(1.0, 1.06, 360, 360, 760, 760), [A_("gi", 360, "grin", "down", 1, 760, 1330, 46)], extras=[], front=[S11.patch_swap(360 - 0.2 * E.real_h(760), 1330 - 0.54 * E.real_h(760), 1.6, (0, 1, 2, 3), 0.8), S11.sleeve(600, 330, 0.0, (0,), 1.0)], overlay=[WARM(15)])
    def badges(c, t, gt, f):
        for k in range(4):
            u = smooth((t - 0.05 - k * 0.18) / 0.3)
            c.save(); c.translate(180 + (k % 2) * 360, 430 + (k // 2) * 420); c.scale(2.2 * u, 2.2 * u)
            c.drawRect(skia.Rect.MakeLTRB(-48, -46, 48, 48), S11.fill(S11.OLIVE)); c.drawRect(skia.Rect.MakeLTRB(-48, -46, 48, 48), S11.stroke(S11.OUTLINE, 3))
            S11.patch(c, 0, 0, 1.0, k); c.restore()
    add("L09", 4, TENT, FULL(1.0, 1.04, 360, 640, 650), [], extras=[badges], overlay=[WARM(15)])
    add("L09", 8, BAR, K(1.35, 1.4, 360, 360, 960, 960), [A_("gi", 150, "grin", "cheer", 1, 440, 1270, 43), A_("local", 470, "confused", "down", -1, 400, 1270, 44), A_("local2", 620, "grin", "down", -1, 400, 1270, 45)],
        extras=[], front=[S11.table(380, 1140, 640), S11.mug(250, 1136, 1.7), S11.mug(420, 1136, 1.7), S11.mug(530, 1136, 1.7)], overlay=[WARM(15)])


    # ==== L10 In March 1945, they pretended to be two whole divisions on the Rhine.
    add("L10", 0, MAP, K(1.0, 1.06, 360, 360, 640, 640), [], extras=[S11.div_block(570, 330, 170, 230, "#6a7068", 0.0, True, 2, 3, 130), S11.div_block(570, 860, 170, 230, "#6a7068", 0.0, True, 2, 3, 130), S11.map_flags([90, 170], 780, 0.0, False, "#2a5ad8", None)], front=[exclaim(360, 330, 0.62, 0.1, "1945", "#ffe45e")])
    add("L10", 3, RD, K(1.0, 1.06, 360, 360, 760, 760), tiny(8, 1060, 1230, 150, 9), extras=fld(((1010, 0.5, 4, -10, 730), (1110, 0.66, 3, 40, 680)), 17, t0=0.1, dur=1.2, stagger=0.9) + [S11.haze()], overlay=[WARM(20)])
    add("L10", 6, MAP, FULL(1.0, 1.05), [], extras=[S11.div_block(170, 370, 240, 300, "#2a5ad8", 0.1), S11.div_block(170, 880, 240, 300, "#2a5ad8", 0.6)], front=[exclaim(540, 640, 1.3, 0.7, "2", "#ffe45e")])
    add("L10", 9, RD, K(1.0, 1.1, 360, 360, 740, 740), tiny(8, 1010, 1190, 110, 10), extras=fld(MIDR, 18) + [S11.haze()], overlay=[WARM(20)])

    # ==== L11 The Germans watched them closely, while the real army crossed somewhere else.
    gw = [act(GERS[i % 2], 50 + i * 105, 150, "worry", "hips", 50 + i, flip=1, y=842) for i in range(6)]
    add("L11", 0, RD, K(2.2, 2.3, 360, 360, 790, 790), gw, extras=[S11.reeds(30, 842, 0.5, 6, 3), S11.reeds(690, 842, 0.5, 6, 4)], front=[S11.binoc_front(50 + i * 105, 842, HH(150)) for i in range(0, 6, 2)], overlay=[WARM(15)])
    def boats(c, t, gt, f):
        for k, bx in enumerate((170, 370, 570)):
            S11.boat(bx, 1010 - 150 * f + (k % 2) * 34, 0.8, 1, 6)(c, t, gt, f)
    add("L11", 5, RN, K(1.25, 1.32, 360, 360, 900, 880), [], extras=[boats], overlay=[NT(35)])
    add("L11", 9, MAP, FULL(1.0, 1.05), [], extras=[S11.div_block(170, 370, 240, 300, "#2a5ad8", 0.0, True, 3, 5, 70), S11.div_block(170, 600, 240, 160, "#2a5ad8", 0.0, True, 2, 5, 70), S11.arrow(60, 1010, 560, 985, "#d8261e", 28, 0.3, 0.9)])

    # ==== L12 And one of those tanks? Four men could carry it.
    add("L12", 0, MD, K(1.15, 1.25, 360, 360, 880, 880), [A_("gi", 130, "grin", "reach", 1, 330, 1215, 60)], extras=fld(FAR, 19) + [S11.tank_front(430, 1160, 1.55, -1)], overlay=[WARM(25)], front=[exclaim(250, 560, 0.7, 0.2, "?", "#ffe45e")])
    car = [wk(GIS[i % 3], 70 + i * 105, 180 + i * 105, 1230 - (i % 2) * 14, 360, "grin", "raise_", 61 + i, 1.8, 0.0, 1.0) for i in range(4)]
    def ctank(c, t, gt, f):
        S11.tank(228 + 110 * f, 1050, 1.05, 1, None, 1.0, 0.0)(c, t, gt, f)
    add("L12", 5, MD, FULL(1.0, 1.04), car, extras=[ctank] + fld(FAR, 20), overlay=[WARM(25)])
    add("L12", 8, MD, K(1.3, 1.4, 360, 360, 900, 900), [A_(GIS[k % 3], x, "cheer", "raise_", 1 if x < 360 else -1, 330, 1215 - (k % 2) * 16, 66 + k) for k, x in enumerate((130, 270, 450, 590))], extras=[S11.tank(360, 1060, 1.0, 1, None, 1.0, 0.0)] + fld(FAR, 21), overlay=[WARM(25)])

    # ==== L13 The unit stayed secret for over fifty years.
    add("L13", 0, ARC, FULL(1.0, 1.06, 360, 640, 640), [], extras=[S11.vault_door(360, 700, 1.2), S11.cobweb(40, 60, 1.4), S11.dust_motes(130, 30)])
    add("L13", 5, ARC, FULL(1.0, 1.05, 360, 640, 660), [], extras=[S11.calendar(360, 780, 1.7, 0.15, 7, 0.26), S11.dust_motes(130, 30, 5)], front=[exclaim(360, 330, 1.0, 0.2, "50", "#ffe45e")])

    # ==== L14 That is how inflatable tanks fooled a real army.   (loops back to the opening field)
    add("L14", 0, MD, FULL(1.0, 1.05), [A_("gi", 70, "grin", "down", 1, 300, 1210, 3), A_("gi2", 620, "confused", "down", -1, 300, 1210, 4)], extras=fld(FAR, 3) + [S11.tank(430, 1160, 1.25, 1, None), S11.pump(110, 1200, 1.2, (166, 1058))], overlay=[WARM(30)])
    add("L14", 3, MD, K(1.15, 1.25, 360, 360, 880, 880), [A_("gi", 130, "confused", "reach", 1, 330, 1215, 5)], extras=fld(FAR, 3) + [S11.tank_front(430, 1160, 1.55, -1, None)], overlay=[WARM(30)], front=[exclaim(250, 600, 0.7, 0.2, "!", "#ffe45e")])
    add("L14", 5, RD, K(2.3, 2.4, 360, 360, 800, 800), [act(GERS[i % 2], 100 + i * 130, 150, "confused", "hips", 70 + i, flip=1, y=842) for i in range(4)], extras=[S11.reeds(30, 842, 0.5, 6, 3)], front=[exclaim(360, 560, 0.7, 0.2, "?", "#ffe45e")], overlay=[WARM(15)])
    add("L14", 7, MD, FULL(1.0, 1.08), tiny(10, 905, 1180, 80, 22), extras=fld(MIDR, 23) + [S11.haze()], overlay=[WARM(30)])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    return [("pop", T("L01", 7) + 0.4, -22, {}), ("tick", T("L04", 3) + 0.4, -22, {}), ("pop", T("L05", 3) + 0.5, -22, {}), ("boom", T("L06", 4) + 0.1, -26, {}),
            ("tick", T("L07", 7) + 0.2, -20, {}), ("clunk", T("L09", 0) + 0.3, -22, {}), ("clunk", T("L13", 0) + 0.5, -20, {}), ("bell", T("L14", 7) + 0.2, -24, {})]
