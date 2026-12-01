"""T3 - Why Skyscrapers Hide a Giant Ball (original, T-series)."""
import tcommon
LINES = [(a, b.replace("Taipei 101", "Taipei one oh one"), c, d) for a, b, c, d in tcommon.lines_from("t3_ball_in_tower.txt")]
RESPELL = {"sploosh": "splash", "sloshes": "slashes"}
CAP = {}
GAP = 0.28
RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()

import math
import skia
import engine as E
from tkit import *
import scenes4 as S4

caption = tcommon.make_caption()
MUSIC = dict(bpm=104, wind=-60, gain=-16, semi=0)


def make_shots(tl, B):
    add = B.add; L = B.L; T = B.T
    SK = lambda mode="day", sway=0.0: S(S4.skyline, mode, sway)
    RS = lambda mode="night": S(S4.restaurant, mode)
    BR = lambda c1="#ff8a2a", c2="#ffc23a", mid="#fff0b0": S(S4.burst, c1, c2, mid)
    hero = lambda x=300, h=900, ex="smug", ar="hips", **k: act("hero3", x, h, ex, ar, 1, **k)
    boss = lambda x=500, h=880, ex="neutral", ar="hips", fl=-1, **k: act("boss_f", x, h, ex, ar, 2, flip=fl, **k)
    bossr = lambda x=500, h=880, ex="grin", ar="hips", fl=-1, **k: act("boss_r", x, h, ex, ar, 6, flip=fl, **k)
    rival = lambda x=500, h=900, ex="smug", ar="hips", fl=-1, **k: act("rival", x, h, ex, ar, 3, flip=fl, **k)
    swing = lambda x0, amp, y0, r, rope_top=0, f=1.4: (lambda c, t, gt, f_: S4.ball_steel(c, x0 + amp * math.sin(gt * f), y0 + 40 * (1 - math.cos(gt * f)), r, rope_to=rope_top))
    still = lambda x0, y0, r: P(S4.ball_steel, x0, y0, r, 0)
    ball_fx = lambda x0=360, y0=620, r=130: swing(x0, 0, y0, r)
    # L01 hook
    add("L01", 0, SK("day"), K(1.0, 1.06, 360, 360, 790, 800), [hero(180, 800, "smug", "hips", y=1100)], extras=[P(S4.tower, 440, 960, 220, 720, "#7ab0e8"), P(S4.metal, 440, 330, 60)])
    add("L01", 4, BR("#8a98b0", "#b8c4d8", "#f0f4fa"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[P(S4.ball_steel, 360, 740, 290, 0)], overlay=[label("GIANT STEEL BALL", 230)])
    add("L01", 8, RS(), K(1.0, 1.08, 360, 360, 790, 810), [hero(180, 880, "grin", "reach", y=1260)], extras=[P(S4.ball_steel, 470, 640, 130, 0)])
    # L02 race
    add("L02", 0, S(S4.split_bg, ("#2a6ad0", "#1a3f8a"), ("#d84a3a", "#9a2a1e"), ("BLUE TOWER", "RED TOWER")), K(1.0, 1.04, 360, 360, 700, 700),
        [act("crew_b", 70, 640, "grin", "cheer", 11), hero(190, 760, "determined", "hips"), act("crew_b", 300, 640, "grin", "cheer", 12),
         act("crew_r", 440, 640, "smug", "hips", 13, flip=-1), rival(540, 760, "smug", "hips"), act("crew_r", 650, 640, "smug", "cross", 14, flip=-1)])
    add("L02", 7, SK("day"), K(1.0, 1.08, 360, 360, 790, 810), [], extras=[P(S4.tower, 220, 960, 200, 760, "#4a90e8"), P(S4.tower, 500, 960, 200, 760, "#e8503a")], overlay=[label("TALLEST TOWER", 230)])
    add("L02", 14, S(S4.harbor, "gold", True), K(1.0, 1.08, 360, 360, 800, 820), [hero(180, 800, "cheer", "raise_", y=1260), rival(540, 800, "cheer", "raise_")], overlay=[label("THE WATERFRONT", 230)])
    # L03
    add("L03", 0, S(S4.workshop, "#2a5aa0", "#3a3a4a"), K(1.0, 1.1, 360, 360, 790, 820), [hero(360, 1000, "determined", "reach")], extras=[P(S4.metal, 540, 700, 80)], overlay=[label("YOUNGEST ENGINEER", 230)])
    # L04 clipboard
    add("L04", 0, RS(), K(1.0, 1.08), [hero(170, 880, "determined", "reach"), boss(560, 880, "neutral", "hips")], extras=[P(S4.ball_steel, 360, 620, 140, 0)])
    add("L04", 6, BR("#8a4ac0", "#b07ae8", "#f0d8ff"), K(1.0, 1.12, 360, 360, 840, 860), [act("boss_f", 360, 1000, "shock", "raise_", 2)], extras=[clip_drop(300, 600, 0.1)], overlay=[flash(0.0, 0.2)])
    # L05 wrecking ball in a restaurant
    add("L05", 0, RS(), K(1.0, 1.1, 360, 360, 800, 820), [act("boss_f", 520, 960, "panic", "raise_", 2, flip=-1, talk=(T("L05", 0), L["L05"]["end"]))], extras=[P(S4.ball_steel, 260, 600, 150, 0), P(S4.table_set, 480, 1100, 0.6)], overlay=[label("WRECKING BALL?", 230)])
    add("L05", 3, RS(), K(1.0, 1.06), [act("diner", 150, 700, "worry", "cross", 41), act("diner2", 560, 680, "worry", "cross", 42, flip=-1)], extras=[P(S4.ball_steel, 360, 520, 170, 0), P(S4.table_set, 150, 1150, 0.6), P(S4.table_set, 570, 1130, 0.6)])
    # L06
    add("L06", 0, RS(), K(1.0, 1.1, 340, 340, 790, 820), [hero(250, 980, "determined", "cross")], extras=[P(S4.ball_steel, 480, 620, 160, 0)])
    # L07 rival early
    add("L07", 0, SK("day"), K(1.0, 1.06, 360, 360, 790, 800), [rival(180, 780, "smug", "cross", fl=1, y=1100)], extras=[P(S4.tower, 470, 960, 240, 760, "#e8503a", True), P(S4.tower, 640, 960, 120, 520, "#e8503a")])
    add("L07", 5, S(calendar, "OPENED", "EARLY"), cam(1.0), [])
    # L08 papers
    add("L08", 0, S(S4.newspaper, "WRECKING BALL TOWER", "CITY LAUGHS"), cam(1.0), [])
    add("L08", 6, SK("gold"), K(1.0, 1.08, 360, 420, 790, 810), crowd(7, 1260, 4, 20, 700) + [rival(560, 900, "cheer", "raise_"), act("mayor", 420, 900, "cheer", "raise_", 5)], extras=[P(S4.tower, 340, 960, 200, 560, "#e8503a")], overlay=[label("SOLID TOWER WINS", 230)])
    # L09 breeze
    add("L09", 0, SK("day", 0.3), K(1.0, 1.1, 340, 340, 790, 810), [hero(250, 900, "confused", "hips", y=1100)], extras=[P(S4.tower, 470, 960, 220, 720, "#7ab0e8"), exclaim(250, 480, 1.0, 0.3, "~", "#ffffff")])
    # L10 ball swings
    add("L10", 0, RS(), K(1.0, 1.06), [act("diner", 120, 640, "worry", "cross", 41), act("diner2", 600, 640, "worry", "cross", 42, flip=-1)], extras=[swing(360, 120, 560, 150, 0)])
    add("L11", 0, RS(), K(1.0, 1.15, 360, 360, 800, 830), [act("boss_f", 360, 1000, "sad", "down", 2, flip=-1)], extras=[exclaim(500, 560, 1.0, 0.3, "...", "#ffffff")])
    # L12 giant clock
    add("L12", 0, BR("#ffd23a", "#ffe27a", "#fff8d0"), K(1.0, 1.04, 360, 360, 640, 640), [], extras=[swing(360, 220, 700, 150, 0, 2.2)], overlay=[label("TICK  TOCK", 230)])
    # L13 secret
    add("L13", 0, BR("#1f4fd0", "#2a7af0", "#bfe0ff"), cam(1.0), [], extras=[PT(lambda c, t=0: qmark_big(c, t))], overlay=[label("THE SECRET", 230)])
    # L14 sway
    add("L14", 0, lambda c, t: S4.skyline(c, t, "day"), K(1.0, 1.06, 360, 360, 790, 800), [], extras=[lambda c, t, gt, f: S4.tower(c, 360, 960, 240, 780, "#7ab0e8", False, 0.9 * math.sin(gt * 2.4)), wind_lines()], overlay=[label("WIND = SWAY", 230)])
    # L15 damper view
    add("L15", 0, S(damper_view), cam(1.0), [])
    # L16 fact
    add("L16", 0, S(S4.fact_card, "660", "TONS|TAIPEI 101'S BALL", "REAL FACT", "#1f4fd0", "#2a7af0"), cam(1.0), [])
    # L17-19 rival tower sways
    rv = lambda: S(S4.restaurant, "night", 0.0)
    add("L17", 0, rv(), K(1.0, 1.06, 360, 360, 790, 800, ), [], extras=[lambda c, t, gt, f: S4.chandelier(c, 360, 150, 1.6, 0.35 * math.sin(gt * 2.6)), P(S4.table_set, 150, 1150, 0.7), P(S4.table_set, 560, 1140, 0.7)], overlay=[label("RIVAL TOWER", 230, "#ff6a5a")])
    add("L18", 0, rv(), K(1.0, 1.06), [], extras=[lambda c, t, gt, f: S4.fish_tank(c, 360, 800, 1.9, 1.0, gt)], overlay=[label("SLOSH", 230, "#4ac0ff")])
    add("L19", 0, rv(), K(1.0, 1.08), [act("diner", 150, 760, "panic", "panic", 43), act("diner2", 360, 740, "panic", "down", 44), act("diner", 570, 760, "shock", "cross", 45, flip=-1)], overlay=[tint_overlay("#5ad04a", 70, skia.BlendMode.kMultiply)])
    # L20/21
    add("L20", 0, SK("dusk"), K(1.0, 1.12, 400, 400, 800, 830), [bossr(420, 1000, "grin", "hips", y=1260)])
    add("L21", 0, RS("dusk"), K(1.0, 1.1), [bossr(200, 900, "grin", "cheer"), rival(540, 900, "smug", "cross")])
    # L22 storm gala
    add("L22", 0, SK("storm"), K(1.0, 1.1, 360, 360, 780, 800), [], extras=[P(S4.tower, 220, 960, 200, 700, "#4a90e8", True), P(S4.tower, 520, 960, 220, 740, "#e8503a", True), rain_x(), exclaim(360, 520, 1.4, 0.3, "!", "#ffe45e")], overlay=[flash(0.0, 0.25), label("BIGGEST STORM", 230)])
    # L23 mayor toast, building leans
    add("L23", 0, RS("storm"), cam(1.0, 1.04, (360, 790), (360, 790), (0, 0.0)), [act("mayor", 360, 940, "cheer", "raise_", 5)], extras=[P(S4.table_set, 560, 1130, 0.6)])
    add("L23", 6, RS("storm"), cam(1.0, 1.1, (360, 790), (360, 800), (0.0, 0.16)), [act("mayor", 360, 940, "shock", "raise_", 5), act("diner", 130, 700, "panic", "panic", 46)], extras=[rain_x(60)])
    # L24 still tower
    add("L24", 0, SK("storm"), K(1.0, 1.08, 360, 360, 780, 800), [], extras=[P(S4.tower, 240, 960, 220, 740, "#4a90e8", True), lambda c, t, gt, f: S4.tower(c, 520, 960, 220, 740, "#e8503a", True, 0.9 * math.sin(gt * 2.4)), rain_x(80)], overlay=[label("STANDS STILL", 230, "#7ad05a")])
    # L25 soup, mayor
    add("L25", 0, RS("storm"), K(1.0, 1.1, 360, 360, 800, 820), [act("diner", 140, 700, "panic", "panic", 47), act("diner2", 580, 700, "panic", "panic", 48, flip=-1)], extras=[lambda c, t, gt, f: S4.table_set(c, 360, 1060, 1.5, 1.0, gt)])
    add("L25", 6, BR("#1a2250", "#2a3a80", "#8aa8ff"), K(1.0, 1.15, 360, 360, 830, 860), [act("mayor", 360, 1000, "cheer", "raise_", 5, talk=(T("L25", 12), L["L25"]["end"]))])
    add("L26", 0, S(sfx_word, "SPLOOSH!", "#e8503a", "#ff8a4a", "#ffe0c0"), cam(1.0), [])
    return B.sh


def wind_lines():
    def draw(c, t, gt, f):
        for i in range(8):
            x = (i * 190 - gt * 380) % 900 - 100; y = 300 + i * 80
            c.drawLine(x, y, x + 120, y, stroke("#ffffff", 8, 200))
    return draw


def sfx(tl, B, shots):
    T = B.T
    c = [("crash", T("L26", 0), -5, {}), ("boom", T("L26", 0), -8, {}), ("pop", T("L16", 0), -7, {}), ("pop", T("L08", 0), -9, {}), ("pop", T("L07", 5), -9, {}), ("clunk", T("L04", 6), -10, {}),
         ("thunder", T("L22", 0), -14, {}), ("pop", T("L13", 0), -9, {}), ("pop", T("L15", 0), -9, {})]
    for k in range(5):
        c.append(("clunk", T("L12", 0) + 0.2 + k * 0.57, -16, {}))
    return c
