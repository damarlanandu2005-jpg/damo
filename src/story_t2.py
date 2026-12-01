"""T2 - Why Stop Signs Have Eight Sides (original, T-series)."""
import tcommon
LINES = tcommon.lines_from("t2_eight_sided_sign.txt")
RESPELL = {"pinecrest": "pine", "octagons": "octagon"}
CAP = {}
GAP = 0.28
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import math
import skia
import engine as E
from tkit import *
import scenes4 as S4

caption = tcommon.make_caption()
MUSIC = dict(bpm=106, wind=-60, gain=-16, semi=0)


def make_shots(tl, B):
    add = B.add; L = B.L; T = B.T
    CR = lambda mode="day", snow=False: S(S4.crossroads, mode, snow)
    ST = lambda mode="day", snow=False, bunting=False: S(S4.town_street, mode, snow, bunting)
    BR = lambda c1="#ff8a2a", c2="#ffc23a", mid="#fff0b0": S(S4.burst, c1, c2, mid)
    WS = lambda wall="#8ab0d8": S(S4.workshop, wall)
    hero = lambda x=300, h=900, ex="smug", ar="hips", **k: act("hero2", x, h, ex, ar, 1, **k)
    boss = lambda x=500, h=880, ex="neutral", ar="hips", fl=-1, **k: act("boss_f", x, h, ex, ar, 2, flip=fl, **k)
    bossr = lambda x=500, h=880, ex="grin", ar="hips", fl=-1, **k: act("boss_r", x, h, ex, ar, 6, flip=fl, **k)
    rival = lambda x=500, h=900, ex="smug", ar="hips", fl=-1, **k: act("rival", x, h, ex, ar, 3, flip=fl, **k)
    SN = snowfall(80, 3)
    # L01 hook
    add("L01", 0, CR(), K(1.0, 1.08, 360, 360, 790, 810), [hero(250, 900, "smug", "hips")], extras=[P(S4.stop_sign, 520, 1180, 1.0), P(S4.stop_sign, 130, 1000, 0.7)])
    add("L01", 4, BR("#d8261e", "#ff5a3a", "#ffd0c0"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(S4.stop_sign, 360, 1130, 2.3)], overlay=[label("EIGHT SIDES", 230)])
    add("L01", 8, CR(), K(1.0, 1.1, 300, 320), [hero(300, 980, "confused", "hips")], extras=[P(S4.stop_sign, 560, 1200, 0.9), exclaim(470, 520, 1.2, 0.2, "?", "#ffe45e")])
    # L02 race
    add("L02", 0, S(S4.split_bg, ("#2a6ad0", "#1a3f8a"), ("#d84a3a", "#9a2a1e"), ("BLUE SHOP", "RED SHOP")), K(1.0, 1.04, 360, 360, 700, 700),
        [act("crew_b", 70, 640, "grin", "cheer", 11), hero(190, 760, "determined", "hips"), act("crew_b", 300, 640, "grin", "cheer", 12),
         act("crew_r", 440, 640, "smug", "hips", 13, flip=-1), rival(540, 760, "smug", "hips"), act("crew_r", 650, 640, "smug", "cross", 14, flip=-1)])
    add("L02", 7, CR(), K(1.0, 1.1, 360, 360, 780, 820), [], extras=[P(S4.stop_sign, 90, 1160, 0.9), P(S4.diamond_sign, 640, 1160, 0.9), P(S4.stop_sign, 250, 1000, 0.6), P(S4.diamond_sign, 500, 1000, 0.6)], overlay=[label("EVERY CORNER", 230)])
    add("L02", 14, ST("gold"), K(1.0, 1.1, 360, 360, 780, 800), [hero(180, 800, "cheer", "raise_"), rival(540, 800, "cheer", "raise_")], overlay=[label("THE WHOLE COUNTY", 230)])
    # L03 apprentice
    add("L03", 0, WS(), K(1.0, 1.1, 360, 360, 790, 820), [hero(360, 1000, "determined", "reach")], extras=[PT(lambda c, t=0: [oct_at(c, 540, 620, 0.35), oct_at(c, 600, 800, 0.3)]), P(S4.stop_sign, 150, 1180, 0.7)], overlay=[label("NEW APPRENTICE", 230)])
    # L04 glasses
    add("L04", 0, WS(), K(1.0, 1.08), [hero(180, 880, "determined", "reach"), boss(520, 880, "neutral", "hips")], extras=[P(S4.stop_sign, 330, 1210, 0.7, post=False) if False else P(oct_at, 330, 700, 0.5)])
    add("L04", 6, BR("#8a4ac0", "#b07ae8", "#f0d8ff"), K(1.0, 1.12, 360, 360, 840, 860), [act("boss_f", 360, 1000, "shock", "raise_", 2)], extras=[glasses_drop(300, 560, 0.1)], overlay=[flash(0.0, 0.2)])
    # L05 diamonds are easy
    add("L05", 0, WS(), K(1.0, 1.2, 440, 440, 820, 860), [act("boss_f", 500, 1000, "shock", "finger", 2, flip=-1, talk=(T("L05", 0), T("L05", 1) + 0.1)), hero(160, 820, "determined", "cross")])
    add("L05", 2, WS(), K(1.0, 1.06), [boss(500, 900, "panic", "raise_", talk=(T("L05", 2), L["L05"]["end"]))], extras=[P(S4.diamond_sign, 200, 1200, 0.8)], overlay=[label("DIAMONDS = EASY", 230)])
    # L06 cut paint done
    add("L06", 0, BR("#2a7af0", "#5ab0ff", "#d0ecff"), K(1.0, 1.04, 360, 360, 660, 660), [], extras=[P(S4.diamond_sign, 360, 1130, 2.3, 0.0, "")], overlay=[label("CUT", 230, "#ffd23a")])
    add("L06", 1, BR("#ffb02a", "#ffd04a", "#fff6c0"), K(1.0, 1.04, 360, 360, 660, 660), [], extras=[P(S4.diamond_sign, 360, 1130, 2.3, 0.0, "")], overlay=[label("PAINT", 230, "#ff6a5a")])
    add("L06", 2, BR("#2aa84a", "#5ad07a", "#d8ffe0"), K(1.0, 1.04, 360, 360, 660, 660), [], extras=[P(S4.diamond_sign, 360, 1130, 2.3, 0.0, "STOP"), P(checkx, 360, 640, 1.6, True)], overlay=[label("DONE", 230, "#7ad05a")])
    # L07 refuses
    add("L07", 0, ST(), K(1.0, 1.1, 340, 340, 790, 820), [hero(360, 980, "determined", "cross")], extras=[P(S4.stop_sign, 130, 1160, 0.7), P(S4.stop_sign, 590, 1190, 0.9)])
    add("L07", 4, BR("#ff3a2a", "#ff7a4a"), K(1.0, 1.04, 360, 360, 660, 660), [], extras=[P(S4.stop_sign, 360, 1130, 2.3)], overlay=[label("NO STRAIGHT EDGES", 230)])
    # L08 rival signs
    add("L08", 0, S(S4.workshop, "#c0584a", "#6a3a3a"), K(1.0, 1.08), [act("crew_r", 120, 780, "grin", "cheer", 21, flip=-1), act("crew_r", 270, 780, "smug", "carry", 22, flip=-1), rival(540, 900, "smug", "cross")],
        extras=[P(S4.diamond_sign, 200, 1180, 0.6), P(S4.diamond_sign, 360, 1150, 0.5), P(S4.diamond_sign, 470, 1200, 0.55)])
    add("L08", 4, S(S4.fact_card, "100", "DIAMOND SIGNS", "ALREADY", "#d84a3a", "#f06a4a"), cam(1.0), [])
    add("L08", 8, S(calendar, "FINISHED", "EARLY"), cam(1.0), [])
    # L09 papers
    add("L09", 0, S(S4.newspaper, "CUT-CORNER SIGNS", "TOWN LAUGHS"), cam(1.0), [])
    add("L09", 6, ST("day", False, True), K(1.0, 1.08, 360, 420), crowd(7, 1260, 4, 20, 700) + [rival(560, 900, "cheer", "raise_"), act("mayor", 420, 900, "cheer", "raise_", 5)], extras=[P(S4.diamond_sign, 120, 1000, 0.5)], overlay=[label("DIAMONDS WIN", 230)])
    # L10 blizzard
    add("L10", 0, CR("snow", True), K(1.0, 1.1, 360, 360, 790, 820), [hero(300, 900, "worry", "cross")], extras=[P(S4.stop_sign, 560, 1180, 0.9), SN])
    add("L10", 6, CR("snow", True), K(1.0, 1.12, 360, 360, 800, 840), [], extras=[SN, exclaim(360, 560, 1.4, 0.2, "?", "#ffe45e")])
    # L11 snow plasters signs
    add("L11", 0, CR("snow", True), K(1.0, 1.1, 360, 360, 780, 800), [], extras=[P(S4.stop_sign, 130, 1160, 0.9, 1.0), P(S4.diamond_sign, 330, 1150, 0.9, 1.0), P(S4.diamond_sign, 560, 1170, 0.9, 1.0), SN])
    # L12 letters vanish
    add("L12", 0, BR("#2a7af0", "#6ab4ff", "#e0f2ff"), K(1.0, 1.04, 360, 360, 660, 660), [], extras=[P(S4.diamond_sign, 360, 1130, 2.3, 0.0, "STOP")], overlay=[])
    add("L12", 3, BR("#2a7af0", "#6ab4ff", "#e0f2ff"), K(1.0, 1.04, 360, 360, 660, 660), [], extras=[P(S4.diamond_sign, 360, 1130, 2.3, 1.0, "STOP"), SN], overlay=[label("LETTERS GONE", 230, "#ff6a5a")])
    # L13 all the same
    add("L13", 0, CR("snow", True), K(1.0, 1.1, 360, 360, 780, 800), [], extras=[P(S4.diamond_sign, 130, 1160, 0.9, 1.0), P(S4.diamond_sign, 360, 1160, 0.9, 1.0), P(S4.diamond_sign, 590, 1160, 0.9, 1.0), SN, exclaim(130, 560, 1.0, 0.3, "?", "#ffe45e"), exclaim(360, 560, 1.0, 0.6, "?", "#ffe45e"), exclaim(590, 560, 1.0, 0.9, "?", "#ffe45e")], overlay=[label("STOP? YIELD? SLOW?", 230)])
    # L14 only stop signs
    add("L14", 0, BR("#d8261e", "#ff5a3a", "#ffd0c0"), K(1.0, 1.05, 360, 360, 640, 640), [], extras=[P(S4.stop_sign, 360, 1130, 2.3)], overlay=[label("ONLY STOP SIGNS", 230)])
    # L15 outline
    add("L15", 0, BR("#1a2250", "#2a3a80", "#8aa8ff"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(S4.stop_sign, 360, 1130, 2.3, 0.0, True, False)] if False else [P(S4.stop_sign, 360, 1130, 2.3, 0.0, True)], overlay=[label("KNOWN BY OUTLINE", 230)])
    add("L15", 5, CR("day"), K(1.0, 1.1, 360, 360, 790, 820), [], extras=[P(S4.stop_sign, 150, 1170, 1.1, 0.0, True), MV(S4.car, 800, 180, 1170, 0.9, flip=-1)], overlay=[label("EVEN FROM BEHIND", 230)])
    add("L15", 10, CR("snow", True), K(1.0, 1.1, 360, 360, 790, 820), [], extras=[P(S4.stop_sign, 360, 1170, 1.4, 1.0), SN], overlay=[label("EVEN UNDER SNOW", 230)])
    # L16-18 traffic
    add("L16", 0, CR("snow", True), K(1.0, 1.06, 360, 360, 790, 800), [], extras=[P(S4.diamond_sign, 590, 1000, 0.7, 1.0), MV(S4.truck, -300, 900, 1060, 0.9, color="#e8f4ff", flip=1, label="MILK"), SN])
    add("L17", 0, CR("snow", True), K(1.0, 1.06, 360, 360, 790, 800), [], extras=[P(S4.diamond_sign, 130, 1000, 0.7, 1.0), MV(S4.bus, 900, -300, 1080, 0.9, -1), SN, exclaim(360, 700, 1.4, 0.6, "!", "#ff5a3a")])
    add("L18", 0, CR("snow", True), K(1.0, 1.06, 360, 360, 790, 800), [], extras=[MV(S4.car, -300, 900, 1060, 0.9, "#8a4ac0"), MV(S4.truck, 900, -300, 1190, 0.8, color="#e8f4ff", flip=-1, label="MILK"), SN, exclaim(360, 720, 1.5, 0.5, "!!", "#ff5a3a")])
    # L19/20 rival boss
    add("L19", 0, ST("gold"), K(1.0, 1.12, 400, 400, 800, 830), [bossr(420, 1000, "smug", "shrug")])
    add("L20", 0, ST("gold"), K(1.0, 1.1), [bossr(200, 900, "grin", "cheer"), rival(540, 900, "smug", "cross")], extras=[P(S4.diamond_sign, 380, 1100, 0.6)])
    # L21 parade night
    add("L21", 0, ST("night", True, True), K(1.0, 1.1, 360, 360, 780, 820), crowd(9, 1260, 8, 10, 710, 640, 700), extras=[SN])
    # L22 collision
    add("L22", 0, CR("night", True), K(1.0, 1.06, 360, 360, 790, 800), [], extras=[MV(S4.plow, -300, 450, 1100, 1.0), SN])
    add("L22", 6, CR("night", True), K(1.0, 1.06, 360, 360, 790, 800), [], extras=[MV(S4.sleigh, 900, 300, 1080, 1.0, -1), SN])
    add("L22", 12, CR("night", True), K(1.0, 1.1, 360, 360, 800, 820), [], extras=[MV(S4.plow, 80, 280, 1100, 0.9), MV(S4.sleigh, 700, 430, 1130, 0.9, -1), SN, exclaim(360, 640, 1.6, 0.4, "!!", "#ff5a3a")])
    add("L23", 0, BR("#1a2250", "#2a3a80", "#8aa8ff"), K(1.0, 1.15, 360, 360, 830, 860), [act("mayor", 360, 1000, "cheer", "raise_", 5, talk=(T("L23", 3), L["L23"]["end"]))])
    add("L24", 0, S(sfx_word, "CRUNCH!", "#e0a020", "#ffd04a", "#fff6c0"), cam(1.0), [])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    c = [("crash", T("L24", 0), -4, {}), ("boom", T("L24", 0), -7, {}), ("pop", T("L08", 4), -8, {}), ("pop", T("L09", 0), -9, {}), ("pop", T("L08", 8), -9, {}),
         ("clunk", T("L04", 6), -10, {}), ("clunk", T("L18", 0) + 0.7, -8, {}), ("tick", T("L17", 0) + 0.6, -10, {})]
    return c
