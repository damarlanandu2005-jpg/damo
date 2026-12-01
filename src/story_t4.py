"""T4 - Why Ships Have a Bump on the Nose (original, T-series)."""
import tcommon
LINES = tcommon.lines_from("t4_bump_on_the_bow.txt")
RESPELL = {"fsssh": "fish"}
CAP = {}
GAP = 0.28
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import math
import skia
import engine as E
from tkit import *
import scenes4 as S4

caption = tcommon.make_caption()
MUSIC = dict(bpm=100, wind=-60, gain=-16, semi=0)


def make_shots(tl, B):
    add = B.add; L = B.L; T = B.T
    HB = lambda mode="day", pier=True: S(S4.harbor, mode, pier)
    BR = lambda c1="#ff8a2a", c2="#ffc23a", mid="#fff0b0": S(S4.burst, c1, c2, mid)
    hero = lambda x=300, h=900, ex="smug", ar="hips", **k: act("hero4", x, h, ex, ar, 1, **k)
    boss = lambda x=500, h=880, ex="neutral", ar="hips", fl=-1, **k: act("boss", x, h, ex, ar, 2, flip=fl, **k)
    bossr = lambda x=500, h=880, ex="grin", ar="hips", fl=-1, **k: act("boss_r", x, h, ex, ar, 6, flip=fl, **k)
    rival = lambda x=500, h=900, ex="smug", ar="hips", fl=-1, **k: act("rival", x, h, ex, ar, 3, flip=fl, **k)
    wv = lambda wl=930, a=175: (lambda c, t, gt, f: S4.waves_front(c, gt, wl, a=a))
    shipx = lambda x, wl=930, s=0.9, bulb=True, color="#d8352a", flip=1, sleek=False: (lambda c, t, gt, f: S4.ship(c, x, wl + 6 * math.sin(gt * 2.0), s, color, flip, 0.02 * math.sin(gt * 1.6), bulb, False, gt, sleek))
    # L01 hook
    add("L01", 0, HB(), K(1.0, 1.06, 360, 360, 800, 810), [hero(130, 820, "smug", "hips")], extras=[shipx(470, 930, 0.9, True), wv()])
    add("L01", 4, BR("#2a8ad8", "#5ab8f0", "#d8f2ff"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(S4.ship, 330, 760, 1.5, "#d8352a", 1, 0.0, True, False, 0.0), lambda c, t, gt, f: S4.waves_front(c, gt, 770, a=170)], overlay=[label("A BUMP ON THE NOSE", 230)])
    add("L01", 9, HB(), K(1.0, 1.1, 300, 320, 790, 810), [hero(300, 980, "grin", "reach")], extras=[shipx(560, 960, 0.7, True), wv(980)])
    # L02 race
    add("L02", 0, S(S4.split_bg, ("#2a6ad0", "#1a3f8a"), ("#d84a3a", "#9a2a1e"), ("BLUE YARD", "RED YARD")), K(1.0, 1.04, 360, 360, 700, 700),
        [act("crew_b", 70, 640, "grin", "cheer", 11), hero(190, 760, "determined", "hips"), act("crew_b", 300, 640, "grin", "cheer", 12),
         act("crew_r", 440, 640, "smug", "hips", 13, flip=-1), rival(540, 760, "smug", "hips"), act("crew_r", 650, 640, "smug", "cross", 14, flip=-1)])
    add("L02", 7, HB("day", False), K(1.0, 1.1, 520, 560, 780, 800), [], extras=[shipx(240, 960, 0.8, True), wv(990)], overlay=[label("MAIL TO LANTERN ISLAND", 230)])
    add("L02", 14, HB("gold", True), K(1.0, 1.08, 360, 360, 800, 820), [hero(180, 800, "cheer", "raise_"), rival(540, 800, "cheer", "raise_")], overlay=[label("WIN THE HARBOR", 230)])
    # L03
    add("L03", 0, HB(), K(1.0, 1.1, 360, 360, 790, 820), [hero(360, 1000, "determined", "reach")], extras=[shipx(620, 960, 0.5, True), wv(990)], overlay=[label("APPRENTICE SHIPWRIGHT", 230)])
    # L04 pipe
    add("L04", 0, HB(), K(1.0, 1.08), [hero(150, 880, "determined", "reach"), boss(520, 880, "neutral", "hips")], extras=[shipx(360, 920, 0.6, True), wv(950)])
    add("L04", 6, BR("#8a4ac0", "#b07ae8", "#f0d8ff"), K(1.0, 1.12, 360, 360, 840, 860), [act("boss", 360, 1000, "shock", "raise_", 2)], extras=[pipe_drop(300, 620, 0.1)], overlay=[flash(0.0, 0.2)])
    # L05/06
    add("L05", 0, HB(), K(1.0, 1.2, 440, 440, 820, 860), [act("boss", 500, 1000, "shock", "finger", 2, flip=-1, talk=(T("L05", 0), L["L05"]["end"])), hero(160, 820, "determined", "cross")], extras=[shipx(330, 900, 0.5, True), wv(930)], overlay=[label("A PIMPLE?", 230, "#ff6a5a")])
    add("L06", 0, BR("#2a7af0", "#5ab0ff", "#d0ecff"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(S4.ship, 330, 760, 1.4, "#d8352a", 1, 0.0, False, False, 0.0, True), lambda c, t, gt, f: S4.waves_front(c, gt, 770, a=240)], overlay=[label("SHIPS SHOULD BE SHARP", 230)])
    # L07
    add("L07", 0, HB(), K(1.0, 1.1, 340, 340, 790, 820), [hero(250, 980, "determined", "cross")], extras=[shipx(540, 960, 0.7, True), wv(990)])
    # L08 rival yard
    add("L08", 0, HB("day", True), K(1.0, 1.08), [act("crew_r", 120, 780, "grin", "cheer", 21, flip=-1), rival(520, 900, "smug", "cross")], extras=[shipx(330, 920, 0.6, False, "#3a6ad8", 1, True), wv(950, 230)])
    add("L08", 6, S(calendar, "FINISHED", "EARLY"), cam(1.0), [])
    # L09/10
    add("L09", 0, BR("#d84a3a", "#ff7a5a", "#ffd0c0"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(S4.ship, 330, 760, 1.4, "#3a6ad8", 1, 0.0, False, False, 0.0, True), lambda c, t, gt, f: S4.waves_front(c, gt, 770, a=240)], overlay=[label("A BLADE", 230)])
    add("L10", 0, HB(), K(1.0, 1.08, 360, 360, 800, 820), [hero(160, 800, "sad", "down")], extras=[shipx(480, 940, 0.8, True), wv(960), P(duck, 560, 940, 0.9)], overlay=[label("BATHTUB TOY", 230, "#ffd23a")])
    # L11 papers
    add("L11", 0, S(S4.newspaper, "THE PIMPLE BOAT", "TOWN LAUGHS"), cam(1.0), [])
    add("L11", 6, HB("day", True), K(1.0, 1.08, 360, 420), crowd(7, 1260, 4, 20, 700) + [rival(560, 900, "cheer", "raise_"), act("mayor", 420, 900, "cheer", "raise_", 5)], overlay=[label("THE BLADE WINS", 230)])
    # L12 trial
    add("L12", 0, HB("day", True), K(1.0, 1.06, 360, 360, 790, 800), [], extras=[shipx(200, 940, 0.7, True), shipx(540, 960, 0.7, False, "#3a6ad8", -1, True), wv(990, 230)], overlay=[label("TRIAL DAY", 230)])
    add("L13", 0, HB("day", True), K(1.0, 1.1, 340, 340, 790, 810), [hero(160, 800, "worry", "cross")], extras=[shipx(520, 940, 0.9, True), wv(970), exclaim(300, 520, 1.0, 0.3, "?", "#ffe45e")], overlay=[label("LOOKS SLOW", 230)])
    add("L14", 0, HB("day", True), K(1.0, 1.15, 360, 360, 800, 830), [act("boss", 360, 1000, "sad", "down", 2, flip=-1)], extras=[exclaim(500, 560, 1.0, 0.3, "...", "#ffffff")])
    add("L15", 0, BR("#c8985a", "#e0b070", "#fff0c8"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(potato, 360, 700, 2.0)], overlay=[label("FLOATING POTATO", 230)])
    # L16-17 explainer
    add("L16", 0, S(wave_view, False), cam(1.0), [])
    add("L17", 0, S(wave_view, False), cam(1.0), [])
    add("L17", 4, S(wave_view, True), cam(1.0), [])
    # L18-20
    add("L18", 0, HB("gold", True), K(1.0, 1.12, 400, 400, 800, 830), [bossr(420, 1000, "grin", "hips")])
    add("L19", 0, HB("gold", True), K(1.0, 1.15, 360, 360, 800, 830), [act("boss_r", 360, 1000, "cheer", "raise_", 6, talk=(T("L19", 0), L["L19"]["end"]))])
    add("L20", 0, HB("gold", True), K(1.0, 1.1), [bossr(200, 900, "cheer", "raise_"), rival(540, 900, "cheer", "cross")], extras=[shipx(380, 980, 0.5, False, "#3a6ad8", 1, True), wv(1000, 230)])
    # L21 race day
    add("L21", 0, HB("day", True), K(1.0, 1.08, 360, 360, 780, 820), crowd(9, 1260, 8, 10, 710, 640, 700), extras=[P(S4.string_flags, 0, 330, 720, 360, 12)])
    # L22-24 race
    race = lambda xb, xp, f_b0, f_b1: [MV(S4.ship, xb[0], xb[1], 960, 0.62, color="#3a6ad8", flip=1, sleek=True, bulb=False, t=0), MV(S4.ship, xp[0], xp[1], 1010, 0.62, color="#d8352a", flip=1, bulb=True, t=0), (lambda c, t, gt, f: S4.waves_front(c, gt, 1000, a=190))]
    add("L22", 0, HB("day", False, ), K(1.0, 1.04, 360, 360, 790, 800), [], extras=race((-100, 520), (-250, 180), 1, 0.4) + [fuel_gauge(150, 340, 1.0, 0.35)], overlay=[label("FUEL BURNS FAST", 230, "#ff6a5a")])
    add("L23", 0, HB("day", False), K(1.0, 1.08, 520, 520, 790, 800), [], extras=[MV(S4.ship, 480, 560, 960, 0.8, color="#3a6ad8", flip=1, sleek=True, bulb=False, t=0), MV(S4.ship, 80, 240, 1020, 0.62, color="#d8352a", flip=1, bulb=True, t=0), lambda c, t, gt, f: S4.waves_front(c, gt, 1000, a=190), fuel_gauge(520, 340, 0.3, 0.0, 1.2), exclaim(600, 560, 1.2, 0.5, "!", "#ff5a3a")])
    add("L24", 0, HB("day", False), K(1.0, 1.08, 520, 520, 790, 800), [], extras=[MV(S4.ship, 560, 575, 960, 0.8, color="#3a6ad8", flip=1, sleek=True, bulb=False, t=0), MV(S4.ship, 150, 420, 1020, 0.62, color="#d8352a", flip=1, bulb=True, t=0), lambda c, t, gt, f: S4.waves_front(c, gt, 1000, a=190), exclaim(540, 560, 0.45, 0.2, "PUTT", "#ffffff"), exclaim(640, 480, 0.45, 0.9, "PUTT", "#ffffff")])
    add("L24", 12, BR("#1a4a7a", "#2a7ab0", "#a8e0ff"), K(1.0, 1.15, 360, 360, 830, 860), [act("mayor", 360, 1000, "cheer", "raise_", 5, talk=(T("L24", 14), L["L24"]["end"]))])
    add("L25", 0, S(sfx_word, "FSSSH!", "#8a98b0", "#b8c4d8", "#f0f4fa"), cam(1.0), [])
    return B.sh


def sfx(tl, B, shots):
    T = B.T
    c = [("crash", T("L25", 0), -7, {}), ("pop", T("L11", 0), -9, {}), ("pop", T("L08", 6), -9, {}), ("clunk", T("L04", 6), -10, {}), ("pop", T("L16", 0), -9, {}), ("pop", T("L17", 4), -9, {}),
         ("clunk", T("L23", 0) + 1.2, -9, {}), ("clunk", T("L24", 0) + 0.1, -9, {}), ("clunk", T("L24", 0) + 0.9, -9, {})]
    return c
