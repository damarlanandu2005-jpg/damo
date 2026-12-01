"""T1 - Why Manhole Covers Are Round (original, T-series)."""
import tcommon
LINES = tcommon.lines_from("t1_round_manhole.txt")
RESPELL = {"brickton": "brick"}
CAP = {}
GAP = 0.28
RED = set()
DISPLAY = {}
CARDS = {}

import math
import skia
import engine as E
from tkit import *
import tkit as K_
import scenes4 as S4
from engine import exclaim, label

caption = tcommon.make_caption()
MUSIC = dict(bpm=108, wind=-60, gain=-16, semi=0)
SKIP = set()
LEG = lambda t, c1="#ff3a2a", c2="#ff9a3a": (c1, c2)


def make_shots(tl, B):
    add = B.add; L = B.L; T = B.T
    ST = lambda mode="day", bunting=False: S(S4.town_street, mode, False, bunting)
    BR = lambda c1="#ff8a2a", c2="#ffc23a", mid="#fff0b0": S(S4.burst, c1, c2, mid)
    WS = lambda wall="#d9a066": S(S4.workshop, wall)
    hero = lambda x=300, h=900, ex="smug", ar="hips", **k: act("hero1", x, h, ex, ar, 1, **k)
    boss = lambda x=500, h=880, ex="neutral", ar="hips", fl=-1, **k: act("boss", x, h, ex, ar, 2, flip=fl, **k)
    rival = lambda x=500, h=900, ex="smug", ar="hips", fl=-1, **k: act("rival", x, h, ex, ar, 3, flip=fl, **k)
    # ============================================================ L01 hook
    add("L01", 0, ST(), K(1.0, 1.08), [hero(250, 900, "smug", "hips")], extras=[P(S4.lid_round, 520, 1150, 300), P(S4.lid_round, 130, 1010, 200), P(S4.lid_round, 600, 1020, 180)])
    add("L01", 4, BR(), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(S4.lid_round, 360, 760, 640)], overlay=[label("ROUND LIDS", 230)])
    add("L01", 6, ST(), K(1.0, 1.1, 300, 320), [hero(300, 980, "grin", "reach")], extras=[P(S4.lid_round, 540, 1160, 300)])
    # ============================================================ L02 race
    add("L02", 0, S(S4.split_bg, ("#2a6ad0", "#1a3f8a"), ("#d84a3a", "#9a2a1e"), ("BLUE CREW", "RED CREW")), K(1.0, 1.04, 360, 360, 700, 700),
        [act("crew_b", 70, 640, "grin", "cheer", 11), hero(190, 760, "determined", "hips"), act("crew_b", 300, 640, "grin", "cheer", 12),
         act("crew_r", 440, 640, "smug", "hips", 13, flip=-1), rival(540, 760, "smug", "hips"), act("crew_r", 650, 640, "smug", "cross", 14, flip=-1)])
    add("L02", 6, ST(), K(1.0, 1.08, 300, 420), [], extras=[P(S4.lid_round, 150, 1150, 280, hole=True), P(S4.lid_round, 460, 1060, 220, hole=True), P(S4.lid_round, 620, 1200, 300, hole=True)], overlay=[label("NEW SEWERS", 230)])
    add("L02", 13, ST("gold", True), K(1.0, 1.1, 360, 360, 770, 800), [hero(180, 800, "cheer", "raise_"), rival(540, 800, "cheer", "raise_")], overlay=[label("EVERY STREET IN TOWN", 230)])
    # ============================================================ L03 welder
    add("L03", 0, WS(), K(1.0, 1.1, 360, 360, 800, 830), [hero(360, 1000, "determined", "reach")], extras=[P(S4.lid_round, 540, 1060, 300), sparks(480, 990, 16, 3)], overlay=[label("NEWEST WELDER", 230)])
    # ============================================================ L04 hat pops
    add("L04", 0, WS(), K(1.0, 1.08), [hero(180, 880, "determined", "reach"), boss(520, 880, "neutral", "hips")], extras=[P(S4.lid_round, 300, 1160, 280), P(S4.lid_round, 130, 1230, 200)])
    add("L04", 6, BR("#d84a3a", "#ff7a5a"), K(1.0, 1.12, 360, 360, 840, 860), [act("boss_b", 360, 1000, "shock", "raise_", 2)], extras=[flying_cap(300, 540, "#8a6238", 0.0, 1.0, 120, 420)], overlay=[flash(0.0, 0.2)])
    # ============================================================ L05 squares
    add("L05", 0, WS(), K(1.0, 1.2, 440, 440, 820, 860), [act("boss_b", 500, 1000, "shock", "finger", 2, flip=-1, talk=(T("L05", 0), T("L05", 1) + 0.1)), hero(160, 820, "determined", "cross")])
    add("L05", 2, WS(), K(1.0, 1.06), [boss(500, 900, "panic", "raise_", talk=(T("L05", 2), L["L05"]["end"]))], extras=[P(S4.lid_square, 200, 1100, 300), P(S4.lid_square, 140, 1210, 260)], overlay=[label("SQUARES = CHEAPER", 230)])
    add("L05", 6, BR("#2a7af0", "#5ab0ff", "#d0ecff"), K(1.0, 1.04, 360, 360, 700, 700), [], extras=[P(S4.lid_square, 360, 1000, 560), P(S4.lid_square, 360, 920, 560), P(S4.lid_square, 360, 840, 560), P(S4.lid_square, 360, 760, 560)], overlay=[label("STACKS IN A BOX", 230)])
    # ============================================================ L06 refuses
    add("L06", 0, ST(), K(1.0, 1.1, 340, 340, 790, 820), [hero(360, 980, "determined", "cross", talk=None)], extras=[P(S4.lid_round, 130, 1180, 240)])
    add("L06", 4, BR("#ff3a2a", "#ff7a4a"), K(1.0, 1.04, 360, 360, 660, 660), [], extras=[P(S4.lid_square, 360, 720, 480), P(checkx, 360, 760, 3.0)], overlay=[label("NO CORNERS", 230)])
    # ============================================================ L07 rival crew
    add("L07", 0, S(S4.workshop, "#c0584a", "#6a3a3a"), K(1.0, 1.08), [act("crew_r", 120, 780, "grin", "cheer", 21, flip=-1), act("crew_r", 260, 780, "smug", "carry", 22, flip=-1), rival(520, 900, "smug", "cross")],
        extras=[P(S4.lid_square, 200, 1180, 260), P(S4.lid_square, 360, 1110, 220), P(S4.lid_square, 480, 1210, 240)])
    add("L07", 7, S(S4.fact_card, "1000", "SQUARE LIDS", "FACTORY", "#d84a3a", "#f06a4a"), cam(1.0), [])
    add("L07", 11, S(calendar, "1 MONTH", "EARLY"), cam(1.0), [])
    # ============================================================ L08 / L09
    add("L08", 0, ST(), K(1.0, 1.1, 360, 340), [rival(540, 920, "smug", "hips")], extras=[P(S4.lid_square, 90 + 130 * i, 1150, 120) for i in range(5)] + [P(S4.lid_square, 90 + 130 * i, 1230, 120) for i in range(5)], overlay=[label("NEAT", 230, "#7ad05a")])
    add("L09", 0, ST(), K(1.0, 1.08), [hero(260, 900, "sad", "down")], extras=[P(S4.lid_round, 540, 1090, 220), P(S4.lid_round, 140, 1220, 180), P(S4.lid_round, 520, 1230, 260)], overlay=[label("WASTEFUL", 230, "#ff6a5a")])
    # ============================================================ L10 papers
    add("L10", 0, S(S4.newspaper, "THE PIZZA LIDS", "TOWN LAUGHS"), cam(1.0), [])
    add("L10", 6, ST("day", True), K(1.0, 1.08, 360, 420), crowd(7, 1260, 4, 20, 700) + [rival(560, 900, "cheer", "raise_"), act("mayor", 420, 900, "cheer", "raise_", 5)], overlay=[label("SQUARES WIN", 230)])
    # ============================================================ L11 weird
    add("L11", 0, ST("dusk"), K(1.0, 1.12, 330, 330, 800, 830), [hero(330, 1000, "confused", "hips")], extras=[exclaim(480, 560, 1.2, 0.2, "?", "#ffe45e")])
    # ============================================================ L12 kids
    add("L12", 0, ST("dusk"), K(1.0, 1.06), [act("kid", 200, 620, "grin", "reach", 31), act("kid", 340, 600, "grin", "reach", 32)], extras=[P(S4.lid_round, 270, 1200, 300, hole=True), P(S4.lid_round, 200, 1100, 240)])
    add("L12", 5, ST("dusk"), K(1.0, 1.06), [], extras=[lid_wheel(-100, 820, 1260, 110), lid_wheel(-300, 780, 1190, 90), walker_("kid", -400, 700, 1260, 620, 33), walker_("kid", -560, 560, 1260, 600, 34)])
    # ============================================================ L13 / L14
    add("L13", 0, ST("dusk"), K(1.0, 1.15, 360, 360, 800, 830), [act("boss", 360, 1000, "sad", "down", 2, flip=-1)], extras=[exclaim(500, 560, 1.0, 0.3, "...", "#ffffff")])
    add("L14", 0, ST("dusk"), K(1.0, 1.06), [], extras=[lid_wheel(820, -100, 1230, 120), lid_wheel(980, -40, 1150, 100), lid_wheel(1120, 100, 1260, 130), E.walker("boss", 700, -200, 1260, 800, "panic", "panic", 2, None, 3.2, flip=-1), exclaim(400, 520, 1.2, 0.2)])
    # ============================================================ L15 secret
    add("L15", 0, BR("#1f4fd0", "#2a7af0", "#bfe0ff"), cam(1.0), [], extras=[PT(lambda c, t=0: qmark_big(c, t))], overlay=[label("THE SECRET", 230)])
    # ============================================================ L16 geometry square
    add("L16", 0, S(geom_square, 0.28), cam(1.0), [])
    add("L16", 7, S(geom_square, 0.5), cam(1.0), [])
    add("L16", 13, S(geom_square, 1.0), cam(1.0), [])
    # ============================================================ L17 slip
    add("L17", 0, S(slip_hole, "square", 0.3), cam(1.0), [])
    add("L17", 5, S(slip_hole, "square", 0.8), cam(1.0), [], overlay=[flash(0.0, 0.15)])
    # ============================================================ L18 circle
    add("L18", 0, S(geom_circle), cam(1.0), [])
    # ============================================================ L19 never falls
    add("L19", 0, S(slip_hole, "round", 1.0), cam(1.0), [], overlay=[label("CAN'T FALL IN", 230, "#7ad05a")])
    # ============================================================ L20 / L21 rival boss
    add("L20", 0, ST("gold"), K(1.0, 1.12, 400, 400, 800, 830), [act("boss_r", 420, 1000, "grin", "hips", 6, flip=-1)])
    add("L21", 0, ST("gold"), K(1.0, 1.1), [act("boss_r", 200, 900, "smug", "cheer", 6), rival(540, 900, "smug", "cross")], extras=[P(S4.lid_square, 360, 1180, 260)])
    # ============================================================ L22 parade crowd
    add("L22", 0, ST("day", True), K(1.0, 1.1, 360, 360, 780, 820), crowd(10, 1260, 7, 10, 710, 640, 700), extras=[P(S4.string_flags, 0, 0, 0, 0, 0)] if False else [])
    add("L22", 5, ST("day", True), K(1.0, 1.06, 300, 420), crowd(8, 1270, 3, 10, 700, 600, 680, flip=1), extras=[MV(S4.parade_float, -300, 340, 1090, 0.5, t=0)])
    # ============================================================ L23 float over lid
    float_ = lambda x0, x1, f0=0.9: MV(S4.parade_float, x0, x1, 1120, f0)
    add("L23", 0, ST("day", True), K(1.0, 1.04, 360, 360, 780, 790), crowd(6, 1275, 9, 10, 700, 560, 620), extras=[P(S4.lid_square, 460, 1130, 240), float_(-250, 400), ride("mayor", -250, 400, 1050, 760, "cheer", "cheer", 5, 1, 4.0)])
    add("L23", 6, S(slip_hole, "square", 0.45), cam(1.0), [], overlay=[label("TILT...", 230, "#ff6a5a")])
    add("L23", 10, S(slip_hole, "square", 0.95), cam(1.0), [])
    # ============================================================ L24 CLANG
    add("L24", 0, S(sfx_word, "CLANG!", "#e0a020", "#ffd04a", "#fff6c0"), cam(1.0), [])
    # ============================================================ L25 float drops, mayor shouts
    add("L25", 0, ST("day", True), K(1.0, 1.1, 360, 360, 800, 840), [], extras=[P(S4.lid_square, 360, 1180, 360, hole=True), float_(300, 380), ride("mayor", 300, 380, 1020, 760, "panic", "raise_", 5, 1, 0.0)], overlay=[flash(0.0, 0.2)])
    add("L25", 4, BR("#1f4fd0", "#2a7af0", "#bfe0ff"), K(1.0, 1.15, 360, 360, 830, 860), [act("mayor", 360, 1000, "cheer", "raise_", 5, talk=(T("L25", 6), L["L25"]["end"]))])
    # ============================================================ L26 SPLASH
    add("L26", 0, S(sfx_word, "SPLASH!", "#1f8ae8", "#4ac0ff", "#d8f4ff"), cam(1.0), [])
    return B.sh


def walker_(spec, x0, x1, y, h, seed):
    return E.walker(spec, x0, x1, y, h, "grin", "cheer", seed, None, 3.0)


def sfx(tl, B, shots):
    T = B.T
    c = [("clunk", T("L24", 0), -3, {}), ("boom", T("L24", 0), -7, {}), ("pop", T("L07", 7), -8, {}), ("pop", T("L15", 0), -9, {}), ("clunk", T("L17", 5), -8, {}),
         ("crash", T("L26", 0), -6, {}), ("pop", T("L10", 0), -9, {}), ("pop", T("L04", 6), -8, {}), ("clunk", T("L02", 0), -12, {})]
    for k in range(6):
        c.append(("tick", T("L14", 0) + 0.2 + k * 0.28, -14, {}))
    return c
