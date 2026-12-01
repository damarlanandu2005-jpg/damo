"""S2 'The Robbed Merchant' - original fiction."""
L = lambda i, t: (f"L{i:02d}", t, "n", 0.0)
LINES = [
    L(1, "Every month, a merchant paid bandits to rob his caravan."),
    L(2, "His accountant begged him to stop."),
    L(3, "Master Idris owned the richest salt route in the desert."),
    L(4, "And on the first day of every month, the same bandits stopped his caravan, took one crate, and rode away smiling."),
    L(5, "His accountant couldn't believe it."),
    L(6, "You're paying thieves to steal from you!"),
    L(7, "Idris only smiled. Wait."),
    L(8, "Other merchants had lost everything on that road."),
    L(9, "Ambushes. Burned wagons. Empty camps."),
    L(10, "But Idris never lost a single camel."),
    L(11, "Then one winter, a bigger gang rode in."),
    L(12, "Forty men. Fresh swords."),
    L(13, "They blocked the road and demanded everything."),
    L(14, "The guards froze."),
    L(15, "Idris stepped forward, calm as sand."),
    L(16, "You're late, he said. This road already belongs to someone."),
    L(17, "Behind the dunes, a hundred riders appeared."),
    L(18, "The same bandits he had been paying every month."),
    L(19, "They hadn't just taken a crate. They had taken a deal."),
    L(20, "His road was their income, so they guarded it like treasure."),
    L(21, "The new gang fled before sunset."),
    L(22, "And the accountant finally understood."),
    L(23, "Idris still lost one crate every month."),
    L(24, "It was the best deal in the desert."),
]
RESPELL = {"idris": "iris"}
CAP = {"L02": 0.45, "L14": 0.50, "L15": 0.40, "L17": 0.50, "L21": 0.40, "L22": 0.40, "L24": 0.50}
GAP = 0.30


# =============================================================== visuals
import math, random
import skia
import engine as E
import render_story as RS
import scenes2 as S2
import scenes3 as S3
from horse import draw_horse
from engine import front_actor, A, cam, walker, holds, exclaim, label, flash, moon_l, warm, cold, dusk, dawn, dust, coin_purse, crate_prop, sack_prop, scimitar_prop, ledger_prop

RS.PANTS.update(dict(bandit="#3a2a22", bandit2="#3a3a2a", bandit3="#2a2430", chief="#241a16", raider="#17171c", raider2="#1a1414", warlord="#101016"))
sun = ("#fff0c8", (1, -0.3), 0.55)
RED = {"bandits", "rob", "stop", "crate", "never", "forty", "swords", "blocked", "froze", "late", "hundred", "deal", "fled", "lost", "paid", "wait", "thieves", "steal", "everything"}
DISPLAY = {"iris": "Idris"}
CARDS = {
    "first": dict(style="gold", big="1ST", small="OF EVERY MONTH", bigfont="big", icon=lambda c, t, f: None),
    "one": dict(style="gold", big="1", small="CRATE", icon=lambda c, t, f: None),
    "forty": dict(style="night", big="40", small="MEN", count=40),
    "hundred": dict(style="red", big="100", small="RIDERS", count=100),
    "math": dict(style="gold", big="1<ALL", small="THE MATH", bigfont="big"),
}


def camel_x(x0, x1, y, L, coat="#c89a5a", load="crate", seed=0, blanket="#2f4a8c", gait=1.0, delay=0.0, flip=None):
    fl = flip if flip else (1 if x1 >= x0 else -1)

    def draw(c, t, gt, f):
        ff = max(0.0, min(1.0, f - delay)) / max(1e-3, 1 - delay)
        X = x0 + (x1 - x0) * ff
        c.drawOval(skia.Rect.MakeXYWH(X - L * 0.45, y - L * 0.03, L * 0.9, L * 0.08), E.fill("#000000", 70, blur=L * 0.02))
        S3.camel(c, X, y, L, gt, gait if x1 != x0 else 0.0, fl, coat, load, seed, blanket)
    return draw


def signpost(c, t, gt, f, x=560, base=1000):
    c.drawLine(x, base, x, base - 380, E.stroke("#1b1b26", 18)); c.drawLine(x, base, x, base - 380, E.stroke("#6a4a2a", 10))
    S3.rr(c, x - 150, base - 420, x + 150, base - 280, "#8a5a32", 8, 7)
    S2.draw_text(c, "ROAD TOLL", x, base - 360, E.FONTS["small"], "#efe8d4", 6, 0.9, False)
    S2.draw_text(c, "1 CRATE", x, base - 310, E.FONTS["small"], "#e8c04a", 6, 0.9, False)
    S3.skull(c, x + 190, base - 270, 0.7)


def ridge_riders(n, y=790, scale=170, spread=(0, 720), t_in=0.04, specs=("bandit", "bandit2", "bandit3", "chief"), flip=-1, seed=3, fade_in=True):
    r = random.Random(seed)
    items = [(spread[0] + (spread[1] - spread[0]) * (i + r.random() * 0.6) / n, y + r.uniform(-16, 16) + 18 * math.sin(i * 1.7), scale * r.uniform(0.85, 1.15), specs[i % len(specs)], ["bay", "grey", "black", "chestnut"][i % 4], i) for i in range(n)]

    def draw(c, t, gt, f):
        for x, yy, L, sp, coat, i in items:
            if t < i * t_in:
                continue
            k = min(1.0, (t - i * t_in) / 0.25)
            RS.rider(sp, x, x, yy, L, 0.0, coat, False, flip, "grin", None, i, None)(c, t, gt, 0.5)
    return draw


def make_shots(tl, B):
    add = B.add; L = B.L; T = B.T
    DAY = lambda c, t: S3.desert_road(c, t, "day")
    NOON = lambda c, t: S3.desert_road(c, t, "noon")
    DUSK = lambda c, t: S3.desert_road(c, t, "dusk")
    NIGHT = lambda c, t: S3.desert_road(c, t, "night")
    TENT = S3.merchant_tent_inside
    # ---------------------------------------------------------------- L01
    add("L01", 0, DAY, cam(1.0, 1.1, (360, 760), (360, 790)), extras=[camel_x(-200, 900, 900, 220, "#c89a5a", "crate", 1), camel_x(-520, 580, 960, 260, "#b8864a", "sacks", 2), camel_x(-900, 300, 1040, 320, "#c89a5a", "crate", 3)])
    idr = A("idris", 220, 1230, 840, "smug", "reach", 1, sun); bd = A("bandit", 500, 1230, 840, "smug", "reach", 2, sun, flip=-1)
    add("L01", 3, DAY, cam(1.0, 1.12, (360, 800), (360, 830)), [idr, bd], front=[holds(idr, "reach", coin_purse)])
    add("L01", 5, DAY, cam(1.0, 1.05, (360, 760), (360, 770)), extras=[camel_x(100, 130, 900, 260, "#c89a5a", "crate", 1, gait=0.3), dust(300, 960, 500, 12, 1), RS.rider("bandit", -400, 760, 1080, 620, 1.0, "bay", seed=2, expr="grin"), RS.rider("bandit2", -800, 560, 1000, 480, 1.0, "grey", seed=3, expr="grin")])
    # ---------------------------------------------------------------- L02
    acc = A("accountant", 200, 1250, 940, "beg", "beg", 4, warm, keys=[(0, E.state("beg", "beg"), False), (1.2, E.state("panic", "panic"), True)])
    add("L02", 0, TENT, cam(1.0, 1.06, (360, 800), (360, 800)), [acc, A("idris", 540, 1250, 856, "smug", "cross", 1, warm)])
    add("L02", 4, TENT, cam(1.0, 1.25, (260, 860), (240, 880)), [A("accountant", 240, 1260, 840, "panic", "panic", 4, warm)], extras=[RS.qmark(380, 640, 1.0, 0.3) if False else (lambda *a: None)])
    # ---------------------------------------------------------------- L03
    add("L03", 0, DUSK, cam(1.0, 1.15, (360, 860), (360, 900)), [A("idris", 360, 1260, 882, "smug", "hips", 1, dusk)])
    add("L03", 5, S3.salt_mine, cam(1.0, 1.08, (360, 780), (360, 790)), extras=[walker("citizen_m", 900, -100, 1110, 640, "neutral", "carry", 7, sun, 2.0, carry=sack_prop), walker("citizen_m", 1100, 60, 1220, 700, "neutral", "carry", 8, sun, 2.0, carry=sack_prop), camel_x(-200, 900, 1000, 260, "#c89a5a", "sacks", 4)])
    add("L03", 8, NOON, cam(1.0, 1.0, (260, 760), (460, 760)), extras=[camel_x(-100, 800, 830, 110, "#c89a5a", "crate", 1), camel_x(-260, 640, 840, 110, "#c89a5a", "sacks", 2), camel_x(-420, 500, 835, 110, "#c89a5a", "crate", 3)])
    # ---------------------------------------------------------------- L04
    add("L04", 0, card="first")
    add("L04", 9, DAY, cam(1.0, 1.1, (360, 780), (360, 800)), [A("chief", 150, 1100, 700, "smug", "hips", 5, sun), A("bandit", 300, 1180, 760, "smug", "hips", 6, sun), A("bandit2", 470, 1100, 700, "smug", "hips", 7, sun), A("bandit3", 600, 1180, 760, "smug", "hips", 8, sun)], extras=[camel_x(280, 290, 930, 200, "#c89a5a", "crate", 1, gait=0.0)])
    add("L04", 11, DAY, cam(1.0, 1.1, (360, 800), (360, 820)), [A("cguard", 130, 1250, 880, "shock", "raise_", 9, sun), A("cguard", 590, 1250, 880, "shock", "raise_", 10, sun), A("idris", 360, 1260, 806, "smug", "cross", 1, sun)], extras=[camel_x(30, 40, 900, 200, "#c89a5a", "crate", 1, gait=0.0), camel_x(690, 700, 900, 200, "#b8864a", "sacks", 2, gait=0.0, flip=-1)])
    add("L04", 14, DAY, cam(1.0, 1.2, (360, 820), (360, 860)), extras=[walker("chief", 100, 700, 1200, 900, "grin", "carry", 5, sun, 2.2, carry=crate_prop)])
    add("L04", 17, card="one")
    add("L04", 18, DUSK, cam(1.0, 1.05, (360, 780), (360, 780)), extras=[RS.rider("chief", 100, 900, 1060, 580, 1.0, "black", seed=2, expr="grin", flip=1), RS.rider("bandit", -150, 780, 1120, 520, 1.0, "bay", seed=3, expr="grin"), RS.rider("bandit2", -350, 620, 1000, 440, 1.0, "grey", seed=4, expr="grin"), dust(200, 1080, 600, 12, 5)])
    # ---------------------------------------------------------------- L05 / L06 / L07
    add("L05", 0, DAY, cam(1.0, 1.15, (360, 820), (360, 860)), [A("accountant", 360, 1270, 856, "shock", "clutch", 4, sun)], extras=[RS.qmark(520, 760, 1.2, 0.5)])
    ta = (T("L06", 0), L["L06"]["end"])
    add("L06", 0, DAY, cam(1.0, 1.2, (300, 840), (300, 870)), [A("accountant", 250, 1270, 873, "panic", "cheer", 4, sun, talk=ta), A("idris", 560, 1260, 900, "smug", "cross", 1, sun)])
    add("L06", 3, TENT, cam(1.0, 1.15, (360, 860), (360, 880)), [A("accountant", 360, 1270, 840, "panic", "panic", 4, warm, talk=ta)], front=[holds(A("accountant", 360, 1270, 1000), "panic", ledger_prop, "r")] if False else [])
    tw = (T("L07", 3), L["L07"]["end"])
    add("L07", 0, TENT, cam(1.0, 1.1, (360, 840), (360, 860)), [A("idris", 360, 1260, 882, "smug", "cross", 1, warm), A("accountant", 120, 1260, 720, "worry", "down", 4, warm)])
    add("L07", 3, TENT, cam(1.0, 1.25, (360, 880), (360, 900)), [A("idris", 360, 1270, 924, "smug", "finger", 1, warm, talk=tw)])
    # ---------------------------------------------------------------- L08 / L09 / L10
    mm = A("merchant2", 150, 1250, 860, "sad", "down", 11, sun)
    add("L08", 0, DAY, cam(1.0, 1.1, (360, 820), (360, 840)), [mm, A("merchant3", 580, 1250, 840, "sad", "cross", 12, sun)], extras=[lambda c, t, gt, f: S3.wagon(c, 360, 1000, 1.0, 0.9, t)])
    add("L08", 5, DUSK, cam(1.0, 1.1, (360, 800), (360, 800)), [A("merchant2", 200, 1260, 900, "beg", "beg", 11, dusk)], extras=[lambda c, t, gt, f: S3.wagon(c, 520, 1060, 0.9, 1.0, t)])
    add("L09", 0, DAY, cam(1.0, 1.1, (360, 780), (360, 800)), extras=[camel_x(100, 130, 950, 260, "#c89a5a", "crate", 1, gait=0.3), RS.rider("bandit2", 900, 150, 1060, 600, 1.0, "grey", seed=3, expr="grin", flip=-1), RS.rider("chief", 1200, 300, 1000, 520, 1.0, "black", seed=4, expr="grin", flip=-1), dust(300, 1020, 600, 12, 2)])
    add("L09", 1, NIGHT, cam(1.0, 1.1, (360, 800), (360, 830)), extras=[lambda c, t, gt, f: S3.wagon(c, 220, 1010, 1.1, 1.0, t), lambda c, t, gt, f: S3.wagon(c, 530, 1080, 0.9, 0.9, t + 1.3)])
    add("L09", 3, lambda c, t: S3.oasis_camp(c, t, "dusk"), cam(1.0, 1.1, (360, 780), (360, 800)), [], extras=[RS.qmark(360, 660, 1.1, 0.4)] if False else [])
    add("L10", 0, DAY, cam(1.0, 1.05, (360, 780), (360, 790)), [A("idris", 360, 1260, 840, "smug", "hips", 1, sun)], extras=[camel_x(-100, 160, 920, 220, "#c89a5a", "crate", 1, gait=1.0), camel_x(-340, 80, 880, 190, "#b8864a", "sacks", 2, gait=1.0), camel_x(820, 600, 940, 230, "#c89a5a", "crate", 3, gait=1.0, flip=-1), camel_x(1060, 700, 890, 190, "#b8864a", "sacks", 4, gait=1.0, flip=-1)])
    add("L10", 5, DAY, cam(1.0, 1.1, (360, 800), (360, 820)), extras=[camel_x(250, 260, 1180, 520, "#c89a5a", "crate", 5, gait=0.5)])
    # ---------------------------------------------------------------- L11 / L12 / L13 / L14
    add("L11", 0, NIGHT, cam(1.0, 1.1, (360, 760), (360, 780)), [A("idris", 150, 1230, 800, "neutral", "cross", 1, moon_l)], extras=[camel_x(320, 330, 1000, 280, "#c89a5a", "crate", 3, gait=0.3), camel_x(640, 650, 970, 260, "#b8864a", "sacks", 4, gait=0.3)])
    add("L11", 4, NIGHT, cam(1.0, 1.2, (360, 760), (360, 820)), extras=[ridge_riders(7, 780, 120, (60, 660), 0.07, ("raider", "raider2", "warlord"), 1), dust(360, 800, 700, 14, 3, 90, "#8a98b8")])
    add("L12", 0, card="forty")
    rr_ = [A("raider", 80, 1170, 740, "determined", "swordup", 31, moon_l), A("raider2", 230, 1230, 780, "determined", "swordup", 32, moon_l), A("warlord", 380, 1170, 800, "determined", "swordup", 33, moon_l), A("raider", 530, 1230, 780, "determined", "swordup", 34, moon_l), A("raider2", 660, 1170, 740, "determined", "swordup", 35, moon_l)]
    add("L12", 2, NIGHT, cam(1.0, 1.1, (360, 800), (360, 820)), rr_, front=[holds(a, "swordup", E.sword_prop) for a in rr_])
    add("L13", 0, NIGHT, cam(1.0, 1.05, (360, 780), (360, 790)), extras=[camel_x(150, 170, 1000, 260, "#c89a5a", "crate", 3, gait=0.0), RS.rider("warlord", 900, 100, 1090, 560, 1.0, "black", seed=2, expr="determined", flip=-1), RS.rider("raider", 1200, 500, 1180, 520, 1.0, "black", seed=3, expr="determined", flip=-1), RS.rider("raider2", 1500, 700, 1030, 460, 1.0, "grey", seed=4, expr="determined", flip=-1)])
    add("L13", 5, NIGHT, cam(1.0, 1.15, (360, 820), (360, 860)), [A("warlord", 500, 1260, 840, "determined", "point", 33, moon_l, flip=-1), A("cguard", 130, 1250, 800, "panic", "panic", 9, moon_l)])
    add("L14", 0, NIGHT, cam(1.0, 1.1, (360, 820), (360, 840)), [A("cguard", 120, 1250, 880, "shock", "raise_", 9, moon_l), A("cguard", 600, 1250, 880, "shock", "raise_", 10, moon_l), A("cguard", 360, 1260, 900, "shock", "raise_", 12, moon_l)], overlay=[E.tint_overlay("#8ad0ff", 55, skia.BlendMode.kSrcOver, 0.3)])
    # ---------------------------------------------------------------- L15 / L16
    add("L15", 0, NIGHT, cam(1.0, 1.15, (360, 820), (360, 860)), [A("cguard", 120, 1250, 800, "shock", "raise_", 9, moon_l), A("cguard", 610, 1250, 800, "shock", "raise_", 10, moon_l)], extras=[walker("idris", 360, 360, 1100, 880, "smug", "hips", 1, moon_l, 2.0)])
    add("L15", 3, NIGHT, cam(1.0, 1.1, (360, 800), (360, 800)), [A("warlord", 600, 1170, 760, "confused", "hips", 33, moon_l, flip=-1), A("raider", 120, 1170, 740, "confused", "hips", 31, moon_l)], extras=[walker("idris", 360, 360, 1200, 960, "smug", "hips", 1, moon_l, 2.0)])
    ti = (T("L16", 0), T("L16", 2) - 0.1); tj = (T("L16", 4), L["L16"]["end"])
    add("L16", 0, NIGHT, cam(1.0, 1.25, (360, 860), (380, 880)), [A("idris", 250, 1270, 907, "smug", "finger", 1, moon_l, talk=ti), A("warlord", 560, 1250, 800, "confused", "shrug", 33, moon_l, flip=-1)])
    add("L16", 4, NIGHT, cam(1.0, 1.1, (360, 820), (360, 840)), [A("idris", 200, 1270, 840, "smug", "wave", 1, moon_l, talk=tj), A("warlord", 600, 1250, 780, "confused", "shrug", 33, moon_l, flip=-1)], extras=[lambda c, t, gt, f: signpost(c, t, gt, f, 440, 960)])
    # ---------------------------------------------------------------- L17 / L18
    add("L17", 0, NIGHT, cam(1.0, 1.1, (360, 740), (360, 780)), extras=[ridge_riders(14, 760, 130, (30, 690), 0.12, ("bandit", "bandit2", "bandit3", "chief"), 1, 3), dust(360, 800, 700, 14, 4, 80, "#8a98b8")])
    add("L17", 3, card="hundred")
    add("L17", 5, NIGHT, cam(1.0, 1.1, (360, 760), (360, 800)), extras=[ridge_riders(26, 740, 150, (20, 700), 0.04, ("bandit", "bandit2", "bandit3", "chief"), 1, 7), ridge_riders(26, 800, 190, (20, 700), 0.04, ("bandit2", "bandit3", "bandit", "chief"), 1, 8), dust(360, 800, 700, 14, 4, 80, "#8a98b8")])
    add("L18", 0, NIGHT, cam(1.0, 1.2, (360, 860), (360, 880)), [A("chief", 160, 1260, 900, "smug", "hips", 5, moon_l), A("idris", 400, 1260, 880, "smug", "cross", 1, moon_l, flip=-1), A("accountant", 610, 1260, 760, "shock", "clutch", 4, moon_l, flip=-1)])
    # ---------------------------------------------------------------- L19
    H_ = E.real_h(840)
    add("L19", 0, NIGHT, cam(1.0, 1.1, (360, 820), (360, 850)), [A("idris", 360 - 0.30 * H_, 1260, 840, "smug", "reach", 1, moon_l), A("chief", 360 + 0.30 * H_, 1260, 840, "grin", "reach", 5, moon_l, flip=-1)])
    add("L19", 6, NIGHT, cam(1.2, 1.5, (360, 900), (360, 920)), [A("idris", 360 - 0.30 * H_, 1260, 840, "grin", "reach", 1, moon_l), A("chief", 360 + 0.30 * H_, 1260, 840, "grin", "reach", 5, moon_l, flip=-1)])
    # ---------------------------------------------------------------- L20
    add("L20", 0, lambda c, t: S3.oasis_camp(c, t, "dusk"), cam(1.0, 1.1, (360, 800), (360, 820)), [A("bandit", 150, 1230, 780, "smug", "cross", 6, dusk), A("bandit2", 600, 1230, 780, "smug", "cross", 7, dusk)], extras=[])
    add("L20", 6, DUSK, cam(1.0, 1.0, (360, 780), (360, 780)), extras=[ridge_riders(5, 790, 160, (40, 680), 0.0, ("bandit", "bandit2", "bandit3", "chief"), -1, 11)], front=[])
    gb = [A("bandit", 140, 1240, 880, "smug", "hips", 6, dusk), A("chief", 420, 1250, 900, "grin", "hips", 5, dusk), A("bandit3", 620, 1240, 860, "smug", "hips", 8, dusk)]
    add("L20", 9, DUSK, cam(1.0, 1.1, (360, 840), (360, 860)), gb, extras=[lambda c, t, gt, f: (S3.coins(c, 290, 1250, 1.6, 6), S3.crate(c, 540, 1250, 1.2))])
    # ---------------------------------------------------------------- L21 / L22 / L23 / L24
    add("L21", 0, DUSK, cam(1.0, 1.06, (360, 780), (360, 790)), extras=[RS.rider("raider", 0, 1000, 1120, 560, 1.4, "black", seed=2, expr="panic"), RS.rider("warlord", -300, 760, 1020, 480, 1.4, "black", seed=3, expr="panic"), RS.rider("raider2", -600, 560, 1060, 420, 1.4, "grey", seed=4, expr="panic"), dust(300, 1060, 700, 14, 6)])
    add("L21", 3, DUSK, cam(1.0, 1.0, (360, 780), (360, 780)), extras=[RS.rider("bandit", 100, 760, 1180, 560, 1.2, "bay", seed=5, expr="grin"), RS.rider("chief", 0, 700, 1090, 500, 1.2, "black", seed=6, expr="grin"), RS.rider("raider", 700, 1300, 1000, 280, 1.2, "black", seed=7, expr="panic"), RS.rider("raider2", 800, 1400, 980, 250, 1.2, "grey", seed=8, expr="panic")])
    add("L22", 0, DUSK, cam(1.0, 1.25, (360, 860), (360, 880)), [A("accountant", 360, 1270, 856, "confused", "cross", 4, dusk, keys=[(0, E.state("confused", "cross"), False), (1.2, E.state("cheer", "cheer"), True)])])
    add("L22", 3, card="math")
    add("L22", 4, DUSK, cam(1.0, 1.2, (360, 860), (360, 870)), [A("accountant", 250, 1270, 840, "cheer", "cheer", 4, dusk), A("idris", 540, 1260, 806, "smug", "cross", 1, dusk)], extras=[exclaim(250, 600, 1.2, 0.2)])
    add("L23", 0, DAY, cam(1.0, 1.1, (360, 800), (360, 830)), [A("idris", 150, 1260, 900, "grin", "wave", 1, sun)], extras=[walker("chief", 330, 760, 1160, 880, "grin", "carry", 5, sun, 2.2, carry=crate_prop)])
    add("L24", 0, DUSK, cam(1.0, 1.1, (360, 760), (360, 790)), extras=[camel_x(-200, 900, 940, 240, "#c89a5a", "crate", 1), camel_x(-500, 600, 980, 260, "#b8864a", "sacks", 2), camel_x(-800, 300, 1030, 300, "#c89a5a", "crate", 3)])
    add("L24", 4, DUSK, cam(1.0, 1.25, (360, 900), (360, 860)), [A("idris", 250, 1270, 840, "smug", "hips", 1, dusk), A("accountant", 480, 1270, 900, "smug", "hips", 4, dusk)])
    return B.sh


MUSIC = dict(bpm=88, wind=-22, gain=-17, semi=2)


def sfx(tl, B, shots):
    T = B.T
    MUSIC["riser"] = (T("L16", 0), T("L17", 3)); MUSIC["hit"] = T("L17", 3)
    c = [("clunk", T("L04", 14) + 0.4, -8, {}), ("boom", T("L12", 0), -6, {}), ("powerdown", T("L14", 0), -10, {}), ("pop", T("L22", 3), -7, {}),
         ("clunk", T("L19", 6), -9, {}), ("boom", T("L17", 3), -8, {}), ("crash", T("L09", 1), -14, {}), ("pop", T("L05", 0) + 0.5, -9, {}),
         ("clunk", T("L23", 0) + 0.4, -10, {})]
    for k in range(14):
        c.append(("tick", T("L12", 0) + 0.1 + k * 0.05, -13, {}))
    return c
