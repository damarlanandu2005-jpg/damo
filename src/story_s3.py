"""S3 'The Red Cross' - original fiction."""
L = lambda i, t: (f"L{i:02d}", t, "n", 0.0)
LINES = [
    L(1, "He painted one red cross on the gate."),
    L(2, "And five thousand soldiers turned around."),
    L(3, "The city of Marenholt was starving."),
    L(4, "The siege had lasted ninety days."),
    L(5, "The walls were cracking."),
    L(6, "The army outside was rested, fed, and ready to attack at dawn."),
    L(7, "The commander knew his people could never win that fight."),
    L(8, "So that night, he did something terrifying."),
    L(9, "He sent every citizen out through a hidden tunnel, one by one, into the forest."),
    L(10, "Then he picked up a bucket of red paint."),
    L(11, "And he painted a cross on the gate."),
    L(12, "In those days, a red cross meant one thing."),
    L(13, "Plague."),
    L(14, "At dawn, the enemy general rode up."),
    L(15, "He saw the mark. He saw the silent streets."),
    L(16, "A cough echoed from behind the wall."),
    L(17, "A fake cough, from the only man left."),
    L(18, "The general went pale."),
    L(19, "Five thousand soldiers stared at that gate."),
    L(20, "And not one of them would go near it."),
    L(21, "By noon, the army was gone."),
    L(22, "Not defeated. Terrified."),
    L(23, "Weeks later, the people walked home."),
    L(24, "The city had never won a battle."),
    L(25, "It had never even fought one."),
]
RESPELL = {"marenholt": "marathon"}
CAP = {"L02": 0.50, "L08": 0.40, "L13": 0.40, "L14": 0.55, "L18": 0.40, "L24": 0.50}
GAP = 0.30


# =============================================================== visuals
import math, random
import skia
import engine as E
import render_story as RS
import scenes2 as S2
import scenes3 as S3
from engine import front_actor, A, cam, walker, holds, ring_waves, exclaim, label, tint_overlay, flash, moon_l, warm, cold, dusk, dawn, bucket_prop, brush_prop, bowl_prop, sack_prop, lantern_prop, spear_prop, dust

RS.PANTS.update(dict(general_e="#1c1c22", soldier_e="#2a2024", commander="#2a2a33"))
sun = ("#fff0c8", (1, -0.3), 0.55)
RED = {"red", "cross", "plague", "gate", "starving", "terrifying", "fake", "pale", "never", "siege", "army", "five", "thousand", "terrified", "only", "gone", "painted", "tunnel", "hidden", "cough", "dawn"}
DISPLAY = {"marathon": "Marenholt"}


def _cross_icon(c, t, f):
    k = E.smooth(t / 0.3)
    S3.glow(c, 360, 560, 520 * k, "#ff2a3a", 120)
    c.drawRect(skia.Rect.MakeLTRB(300, 340, 420, 800), E.fill("#c4182a")); c.drawRect(skia.Rect.MakeLTRB(300, 340, 420, 800), E.stroke("#1b1b26", 10))
    c.drawRect(skia.Rect.MakeLTRB(150, 500, 570, 620), E.fill("#c4182a")); c.drawRect(skia.Rect.MakeLTRB(150, 500, 570, 620), E.stroke("#1b1b26", 10))
    c.drawRect(skia.Rect.MakeLTRB(302, 502, 418, 618), E.fill("#c4182a"))


def _tally(c, t, f):
    n = int(90 * f)
    for i in range(90):
        if i < n:
            x, y = 50 + (i % 18) * 34, 960 + (i // 18) * 58
            c.drawLine(x, y, x, y + 40, E.stroke("#1b1b26", 12)); c.drawLine(x, y, x, y + 40, E.stroke("#ffffff", 6))


CARDS = {
    "ninety": dict(style="night", big="90", small="DAYS OF SIEGE", count=90, icon=_tally),
    "fivek": dict(style="red", big="5,000", small="SOLDIERS", count=5000, fmt=lambda n: f"{n:,}"),
    "cross": dict(style="night", big="", small="MEANT ONE THING", icon=_cross_icon, y=900),
    "plague": dict(style="red", big="PLAGUE", small="", bigfont="med", y=640),
    "weeks": dict(style="gold", big="WEEKS", small="LATER", bigfont="med", y=600),
}


def make_shots(tl, B):
    add = B.add; L = B.L; T = B.T
    GATE = lambda cross, mode="dawn", g=0.0: (lambda c, t: S3.gate_front(c, t, cross, mode, g))
    PAINT = lambda mode, span: (lambda c, t: S3.gate_front(c, t, min(1.0, t / span), mode))
    SIEGE = lambda mode="dusk": (lambda c, t: S3.siege_city(c, t, mode))
    CAMP = lambda mode="dusk", **k: (lambda c, t: S3.enemy_camp(c, t, mode, **k))
    INSIDE = lambda mode="night": (lambda c, t: S3.city_inside_streets(c, t, mode))
    FIELD = lambda mode="dawn": (lambda c, t: S3.field(c, t, mode))
    com = lambda x, y, h, expr, arms, seed=1, light=moon_l, **k: A("commander", x, y, h, expr, arms, seed, light, **k)
    # ---------------------------------------------------------------- L01
    pc = A("commander", 560, 1230, 820, "determined", "paint", 1, dawn, flip=-1)
    add("L01", 0, PAINT("dawn", 2.2), cam(1.0, 1.3, (360, 840), (360, 800)), [pc], front=[holds(pc, "paint", brush_prop)])
    add("L01", 5, GATE(1.0, "dawn", 1.0), cam(1.5, 2.1, (360, 800), (360, 770)), [])
    # ---------------------------------------------------------------- L02
    add("L02", 0, FIELD("dawn"), cam(1.0, 1.08, (360, 800), (360, 820)), extras=[lambda c, t, gt, f: S3.army(c, t, -20, 740, 1020, 5, 0.9, "#7a2a2a", 3, 46, None)])
    add("L02", 4, FIELD("dawn"), cam(1.0, 1.1, (360, 800), (360, 800)), extras=[lambda c, t, gt, f: S3.army(c, t, -20, 740, 1020, 5, 0.9, "#7a2a2a", 3, 46, 0.1), dust(360, 1000, 700, 14, 3)])
    # ---------------------------------------------------------------- L03
    kid = A("kid", 120, 1250, 560, "sad", "down", 3, dusk); el = A("elder", 330, 1240, 800, "sad", "cross", 4, dusk); cw = A("citizen_w", 530, 1250, 820, "sad", "down", 5, dusk); cm = A("citizen_m", 690, 1240, 780, "sad", "cross", 6, dusk)
    add("L03", 0, lambda c, t: S3.starving_market(c, t), cam(1.0, 1.08, (360, 800), (360, 810)), [kid, el, cw, cm])
    kd = A("kid", 360, 1280, 860, "sad", "beg", 3, dusk)
    add("L03", 4, lambda c, t: S3.starving_market(c, t), cam(1.0, 1.15, (360, 860), (360, 880)), [kd], front=[holds(kd, "beg", bowl_prop)])
    # ---------------------------------------------------------------- L04
    add("L04", 0, SIEGE("dusk"), cam(1.0, 1.15, (360, 700), (360, 780)))
    add("L04", 4, card="ninety")
    # ---------------------------------------------------------------- L05
    add("L05", 0, lambda c, t: S3.wall_close(c, t, min(1.0, t / 1.2)), cam(1.0, 1.15, (360, 640), (360, 640), shake=4.0))
    # ---------------------------------------------------------------- L06
    ss = [A("soldier_e", 150, 1190, 760, "cheer", "cheer", 11, warm), A("soldier_e2", 360, 1230, 800, "grin", "hips", 12, warm), A("soldier_e", 580, 1190, 760, "cheer", "cheer", 13, warm)]
    add("L06", 0, CAMP("dusk"), cam(1.0, 1.08, (360, 800), (360, 820)), ss)
    se = A("soldier_e2", 360, 1270, 960, "grin", "carry", 12, warm)
    add("L06", 4, CAMP("dusk"), cam(1.0, 1.15, (360, 860), (360, 880)), [se], front=[holds(se, "carry", bowl_prop)])
    add("L06", 7, CAMP("dawn", tents=False), cam(1.0, 1.1, (360, 800), (360, 820)), extras=[lambda c, t, gt, f: S3.army(c, t, -20, 740, 1050, 5, 0.95, "#7a2a2a", 5, 46)], front=[])
    # ---------------------------------------------------------------- L07
    add("L07", 0, lambda c, t: S3.rampart(c, t), cam(1.0, 1.1, (360, 760), (360, 780)), [com(360, 1000, 820, "sad", "down", 1, dusk)])
    add("L07", 4, INSIDE("dusk"), cam(1.0, 1.08, (360, 820), (360, 830)), [A("citizen_w", 150, 1240, 800, "sad", "down", 5, dusk), A("kid", 280, 1250, 560, "sad", "down", 3, dusk), A("elder", 450, 1240, 800, "sad", "cross", 4, dusk), A("citizen_m", 600, 1250, 780, "sad", "down", 6, dusk)])
    add("L07", 6, lambda c, t: S3.rampart(c, t), cam(1.0, 1.3, (360, 840), (360, 860)), [com(360, 1000, 900, "sad", "down", 1, dusk, keys=[(0, E.state("sad", "down"), False), (1.0, E.state("sad", "cross"), True)])])
    # ---------------------------------------------------------------- L08
    add("L08", 0, INSIDE("night"), cam(1.0, 1.1, (360, 820), (360, 840)), [com(360, 1260, 900, "determined", "cross", 1, moon_l)])
    add("L08", 4, INSIDE("night"), cam(1.0, 1.35, (360, 880), (360, 900)), [com(360, 1290, 1000, "panic", "panic", 1, moon_l, keys=[(0, E.state("worry", "down"), False), (0.5, E.state("determined", "cross"), True)])])
    # ---------------------------------------------------------------- L09
    cits = [A("citizen_w", 130, 1250, 760, "worry", "down", 5, moon_l), A("kid", 260, 1260, 520, "worry", "down", 3, moon_l), A("elder", 390, 1250, 740, "worry", "down", 4, moon_l), A("citizen_m", 530, 1250, 760, "worry", "down", 6, moon_l), A("citizen_w2", 650, 1250, 780, "worry", "down", 7, moon_l)]
    add("L09", 0, INSIDE("night"), cam(1.0, 1.06, (360, 820), (360, 830)), cits, [], front=[])
    add("L09", 5, S3.tunnel, cam(1.0, 1.1, (360, 800), (360, 790)), extras=[walker("citizen_w", -150, 620, 1150, 780, "worry", "down", 5, warm, 1.6, delay=0.0), walker("kid", -420, 500, 1180, 520, "worry", "down", 3, warm, 1.6), walker("elder", -700, 400, 1190, 760, "worry", "down", 4, warm, 1.6), walker("citizen_m", -980, 280, 1170, 760, "worry", "down", 6, warm, 1.6)])
    add("L09", 9, S3.tunnel, cam(1.2, 1.5, (360, 820), (360, 800)), extras=[walker("citizen_w2", 900, 120, 1180, 700, "worry", "carry", 7, warm, 1.6, carry=sack_prop), walker("citizen_m", 1200, 330, 1190, 680, "worry", "carry", 6, warm, 1.6, carry=sack_prop)])
    add("L09", 12, S3.forest_night, cam(1.0, 1.06, (360, 800), (360, 810)), extras=[walker("citizen_w", -100, 800, 1150, 700, "worry", "carry", 5, moon_l, 1.8, carry=sack_prop), walker("elder", -380, 700, 1190, 700, "worry", "carry", 4, moon_l, 1.8), walker("kid", -640, 560, 1210, 460, "worry", "down", 3, moon_l, 1.8), walker("citizen_m", -920, 460, 1180, 700, "worry", "carry", 6, moon_l, 1.8, carry=sack_prop)])
    # ---------------------------------------------------------------- L10
    cb = com(360, 1260, 900, "determined", "carry", 1, moon_l)
    add("L10", 0, INSIDE("night"), cam(1.0, 1.1, (360, 820), (360, 840)), [cb], front=[holds(cb, "carry", bucket_prop)])
    add("L10", 5, INSIDE("night"), cam(1.0, 1.2, (360, 980), (360, 1040)), extras=[lambda c, t, gt, f: (S3.glow(c, 360, 1100, 300, "#ff2a3a", 60), S3.paint_bucket(c, 360, 1220, 3.0, E.smooth(t / 0.8)))])
    # ---------------------------------------------------------------- L11
    pc2 = A("commander", 560, 1230, 820, "determined", "paint", 1, moon_l, flip=-1)
    add("L11", 0, PAINT("night", 2.0), cam(1.0, 1.3, (360, 840), (360, 800)), [pc2], front=[holds(pc2, "paint", brush_prop)])
    # ---------------------------------------------------------------- L12
    add("L12", 0, lambda c, t: S2.scroll(c, 360, 620, 1.6, t, False, 1.0) if False else (S3.field(c, t, "dusk"), S3.rr(c, 40, 260, 680, 1020, "#e8d8b0", 24, 8), S3.poly(c, [(360 - 150, 560), (360 + 150, 560), (360 + 150, 700), (360 - 150, 700)], "#e8d8b0", 0), c.drawRect(skia.Rect.MakeLTRB(330, 380, 390, 780), E.fill("#c4182a")), c.drawRect(skia.Rect.MakeLTRB(230, 520, 490, 580), E.fill("#c4182a")), S3.skull(c, 360, 940, 2.0)), cam(1.0, 1.1, (360, 640), (360, 660)))
    add("L12", 4, card="cross")
    # ---------------------------------------------------------------- L13
    add("L13", 0, card="plague")
    # ---------------------------------------------------------------- L14
    add("L14", 0, CAMP("dawn"), cam(1.0, 1.1, (360, 800), (360, 820)), [A("soldier_e", 150, 1240, 760, "neutral", "down", 11, dawn), A("soldier_e2", 560, 1240, 760, "neutral", "cross", 13, dawn)])
    add("L14", 3, GATE(1.0, "dawn", 0.4), cam(1.0, 1.0, (360, 760), (360, 760)), extras=[RS.rider("general_e", 1000, 330, 1210, 640, 0.6, "black", seed=2, expr="determined", flip=-1), walker("soldier_e", 1300, 560, 1230, 560, "neutral", "down", 11, dawn, 1.6), walker("soldier_e2", 1450, 660, 1250, 560, "neutral", "down", 12, dawn, 1.6)])
    # ---------------------------------------------------------------- L15
    ge = A("general_e", 260, 1270, 900, "shock", "down", 21, dawn, keys=[(0, E.state("neutral", "down"), False), (0.9, E.state("shock", "clutch"), True)])
    add("L15", 0, GATE(1.0, "dawn", 1.0), cam(1.0, 1.15, (360, 860), (360, 880)), [ge])
    leaves = lambda c, t, gt, f: [S3.leaf(c, (-80 + gt * 260 + k * 150) % 900 - 60, 1080 + 90 * math.sin(gt * 3 + k) + k * 30, gt * 4 + k, 1.4) for k in range(7)]
    add("L15", 4, INSIDE("dawn"), cam(1.0, 1.15, (360, 880), (360, 900)), extras=[leaves])
    # ---------------------------------------------------------------- L16
    sj = [A("soldier_e", 130, 1250, 700, "shock", "clutch", 11, dawn, keys=[(0, E.state("neutral", "down"), False), (1.3, E.state("shock", "clutch"), True)]), A("soldier_e2", 590, 1250, 700, "shock", "clutch", 13, dawn, keys=[(0, E.state("neutral", "down"), False), (1.4, E.state("shock", "clutch"), True)])]
    add("L16", 0, GATE(1.0, "dawn", 0.6), cam(1.0, 1.05, (360, 760), (360, 760)), sj, extras=[ring_waves(360, 560, "#c8e8ff", 3, 600, 1.1, 150, 8)])
    add("L16", 3, GATE(1.0, "dawn", 0.6), cam(1.0, 1.3, (360, 700), (360, 640)), [A("general_e", 360, 1290, 760, "shock", "clutch", 21, dawn)], extras=[ring_waves(360, 560, "#c8e8ff", 3, 700, 1.1, 150, 8)])
    # ---------------------------------------------------------------- L17
    cc = A("commander", 360, 1290, 1000, "grin", "cough", 1, warm, keys=[(0, E.state("grin", "cough"), False), (0.7, E.state("grin", "cough", head_tilt=8), True), (1.4, E.state("grin", "cough", head_tilt=-4), False)])
    add("L17", 0, S3.gate_inside, cam(1.0, 1.12, (360, 840), (360, 860)), [cc])
    add("L17", 5, INSIDE("dawn"), cam(1.0, 1.1, (360, 860), (360, 880)), [com(360, 1130, 480, "smug", "hips", 1, dawn)])
    # ---------------------------------------------------------------- L18
    add("L18", 0, GATE(1.0, "dawn", 1.0), cam(1.0, 1.35, (360, 900), (360, 920)), [A("general_e", 360, 1290, 1000, "panic", "panic", 21, dawn)], overlay=[tint_overlay("#9ae8b8", 110, skia.BlendMode.kSrcOver, 0.6)])
    # ---------------------------------------------------------------- L19
    add("L19", 0, card="fivek")
    add("L19", 3, FIELD("dawn"), cam(1.0, 1.08, (360, 800), (360, 820)), extras=[lambda c, t, gt, f: S3.army(c, t, -20, 740, 1060, 6, 0.9, "#7a2a2a", 3, 46)])
    add("L19", 5, GATE(1.0, "dawn", 1.0), cam(1.0, 1.4, (360, 780), (360, 770)))
    # ---------------------------------------------------------------- L20
    sc = [A("soldier_e", 100, 1160, 640, "panic", "panic", 11, dawn), A("soldier_e2", 250, 1220, 700, "panic", "panic", 13, dawn), A("soldier_e", 480, 1220, 700, "panic", "panic", 12, dawn), A("soldier_e2", 630, 1160, 640, "panic", "panic", 14, dawn)]
    def zone(c, t, gt, f):
        c.save(); c.translate(360, 1130); c.scale(1.0, 0.28)
        c.drawCircle(0, 0, 330, E.stroke("#c4182a", 18, 200)); c.drawCircle(0, 0, 330, E.fill("#c4182a", 40)); c.restore()
    add("L20", 0, GATE(1.0, "dawn", 1.0), cam(1.0, 1.06, (360, 800), (360, 810)), sc, extras=[zone])
    # ---------------------------------------------------------------- L21
    add("L21", 0, CAMP("noon", tents=False), cam(1.0, 1.05, (360, 780), (360, 790)), extras=[lambda c, t, gt, f: S3.army(c, t, -20, 740, 1030 - 40 * t, 5, 0.9 - 0.12 * t, "#7a2a2a", 3, 46, None, 1), dust(360, 900, 800, 16, 3, 130)])
    # ---------------------------------------------------------------- L22
    add("L22", 0, FIELD("noon"), cam(1.0, 1.04, (360, 780), (360, 790)), extras=[RS.rider("general_e", 0, 1000, 1070, 560, 1.4, "black", seed=2, expr="panic", flip=1), walker("soldier_e", -200, 900, 1190, 640, "panic", "panic", 11, sun, 4.0), walker("soldier_e2", -420, 800, 1250, 660, "panic", "panic", 13, sun, 4.0), dust(300, 1060, 700, 14, 6)])
    add("L22", 2, FIELD("noon"), cam(1.0, 1.4, (360, 900), (360, 900)), [A("soldier_e", 360, 1290, 1000, "panic", "panic", 11, sun)])
    # ---------------------------------------------------------------- L23
    add("L23", 0, card="weeks")
    add("L23", 2, GATE(1.0, "noon"), cam(1.0, 1.06, (360, 800), (360, 810)), extras=[walker("citizen_w", -150, 460, 1180, 700, "grin", "carry", 5, sun, 1.7, carry=sack_prop), walker("elder", -380, 330, 1210, 700, "grin", "down", 4, sun, 1.7), walker("kid", -600, 640, 1230, 460, "cheer", "cheer", 3, sun, 1.7), walker("citizen_m", -820, 220, 1190, 700, "grin", "carry", 6, sun, 1.7, carry=sack_prop), walker("citizen_w2", -1050, 540, 1200, 700, "grin", "down", 7, sun, 1.7)])
    # ---------------------------------------------------------------- L24
    ch = [A("citizen_w", 120, 1250, 800, "cheer", "cheer", 5, dawn), A("kid", 260, 1260, 540, "cheer", "cheer", 3, dawn), A("elder", 400, 1250, 780, "cheer", "wave", 4, dawn), A("citizen_m", 540, 1250, 780, "cheer", "cheer", 6, dawn), A("citizen_w2", 660, 1250, 800, "cheer", "cheer", 7, dawn)]
    add("L24", 0, INSIDE("dawn"), cam(1.0, 1.08, (360, 820), (360, 830)), ch)
    # ---------------------------------------------------------------- L25
    bc = com(280, 1000, 860, "smug", "hips", 1, dusk)
    add("L25", 0, lambda c, t: S3.rampart(c, t, "dusk"), cam(1.0, 1.0, (360, 860), (360, 780)), [bc], extras=[lambda c, t, gt, f: S3.paint_bucket(c, 540, 1000, 1.1, 0.0)])
    return B.sh


MUSIC = dict(bpm=80, wind=-24, gain=-17, semi=-2)


def sfx(tl, B, shots):
    T = B.T
    MUSIC["riser"] = (T("L08", 0), T("L13", 0)); MUSIC["hit"] = T("L13", 0)
    c = [("crash", T("L05", 0), -12, {}), ("creak", T("L05", 0) + 0.4, -12, {}), ("boom", T("L13", 0), -4, {}), ("powerdown", T("L18", 0), -9, {}), ("creak", T("L11", 0) + 0.3, -15, {}),
         ("drip", T("L09", 5) + 0.3, -10, {}), ("drip", T("L09", 5) + 1.5, -10, {}), ("drip", T("L09", 9) + 0.4, -10, {}),
         ("pop", T("L16", 0) + 0.1, -10, {}), ("pop", T("L16", 3), -11, {}), ("clunk", T("L17", 0), -12, {}), ("boom", T("L22", 0), -12, {}),
         ("pop", T("L10", 5), -9, {})]
    return c
