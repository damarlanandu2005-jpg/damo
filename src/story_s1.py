"""S1 'The Silent Bell' - original fiction. Lines are spoken text (tags removed)."""
L = lambda i, t: (f"L{i:02d}", t, "n", 0.0)
LINES = [
    L(1, "Every thief in the city set their watch by one bell."),
    L(2, "One night, the watchman stopped ringing it."),
    L(3, "Old Tomas had rung that bell every hour for thirty years."),
    L(4, "And for thirty years, the thieves had listened too."),
    L(5, "They moved when it rang. They hid when it stopped."),
    L(6, "Then the council cut his pay."),
    L(7, "Half the guards were sent home."),
    L(8, "Crime kept rising, and Tomas knew he couldn't catch it all."),
    L(9, "So he made a plan."),
    L(10, "He told nobody. Not the guards. Not even his wife."),
    L(11, "At midnight, the bell stayed silent."),
    L(12, "The thieves noticed at once. No ring. No signal."),
    L(13, "They waited. Then, one by one, they panicked."),
    L(14, "Was the watchman dead? Was the city asleep? Was this their chance?"),
    L(15, "By two in the morning, every guild in the city had crept out at the same time."),
    L(16, "Every single one. Into the same market square."),
    L(17, "And that's where the guards were waiting."),
    L(18, "All of them. Even the ones who had been sent home."),
    L(19, "By dawn, forty thieves were in the cells."),
    L(20, "The council asked how he knew they would come."),
    L(21, "Tomas shrugged. For thirty years, he said, they never stopped listening."),
    L(22, "The next night, the bell rang right on time."),
    L(23, "And not one thief dared to move."),
]
RESPELL = {}
CAP = {"L02": 0.55, "L09": 0.40, "L11": 0.45, "L13": 0.34, "L17": 0.50, "L22": 0.55, "L23": 0.40}
GAP = 0.30



# =============================================================== visuals
import math
import skia
import engine as E
import render_story as RS
import scenes2 as S2
import scenes3 as S3
from engine import front_actor, A, cam, walker, holds, ring_waves, exclaim, label, tint_overlay, flash, pocket_watch, lantern_prop, moon_l, warm, cold, dusk, dawn

RED = {"thief", "thieves", "bell", "silent", "dead", "midnight", "forty", "guards", "never", "dared", "panicked", "plan", "nobody", "pay", "ring", "signal", "chance", "waiting"}
DISPLAY = {}
CARDS = {
    "years": dict(style="gold", big="30", small="YEARS", count=30),
    "pay": dict(style="red", big="-50%", small="PAY CUT", bigfont="big"),
    "crime": dict(style="red", big="CRIME", small="RISING", bigfont="med", y=470, icon=lambda c, t, f: _bars(c, t)),
    "twoam": dict(style="night", big="2 AM", small="NO BELL", bigfont="big"),
    "forty": dict(style="red", big="40", small="THIEVES CAUGHT", count=40),
    "tick": dict(style="night", big="12:00", small="MIDNIGHT", bigfont="big"),
}


def _bars(c, t):
    for i in range(7):
        k = max(0.0, min(1.0, (t * 1.6 - i * 0.12)))
        h = (80 + i * 55) * k
        c.drawRect(skia.Rect.MakeLTRB(60 + i * 90, 1200 - h, 130 + i * 90, 1200), skia.Paint(Color=skia.Color(255, 228, 94, 235)))
        c.drawRect(skia.Rect.MakeLTRB(60 + i * 90, 1200 - h, 130 + i * 90, 1200), E.stroke("#1b1b26", 6))


def clock_scene(c, t, kind="spin", dur=2.4):
    c.drawRect(S3.BIG, E.fill(None, shader=S3.lin(0, -200, 0, 1500, [("#0a1030", 255, 0), ("#1a2250", 255, 1)])))
    S3.stars(c, 5, 500, 60, 200, t)
    cx, cy, R_ = 360, 620, 310
    S3.glow(c, cx, cy, 520, "#6a8ad0", 70)
    c.drawCircle(cx, cy, R_ + 26, E.fill("#d8b04a")); c.drawCircle(cx, cy, R_ + 26, E.stroke("#1b1b26", 10))
    c.drawCircle(cx, cy, R_, E.fill("#efe8d4")); c.drawCircle(cx, cy, R_, E.stroke("#1b1b26", 8))
    for k in range(60):
        a = math.radians(k * 6); r0 = R_ - (36 if k % 5 == 0 else 18)
        c.drawLine(cx + r0 * math.sin(a), cy - r0 * math.cos(a), cx + (R_ - 6) * math.sin(a), cy - (R_ - 6) * math.cos(a), E.stroke("#1b1b26", 7 if k % 5 == 0 else 3))
    for n in range(1, 13):
        a = math.radians(n * 30)
        S2.draw_text(c, str(n), cx + 222 * math.sin(a), cy - 222 * math.cos(a) + 14, E.FONTS["small"], "#2a2a30", 0, 1.0, False)
    if kind == "spin":
        am, ah = t * 560, t * 46
    elif kind == "midnight":
        k = E.smooth(t / dur); am = 336 + 24 * k; ah = 358 + 2 * k
    else:  # two o'clock
        am, ah = 0, 60
    for ang, ln, w in ((ah, R_ * 0.5, 22), (am, R_ * 0.78, 14)):
        a = math.radians(ang)
        c.drawLine(cx, cy, cx + ln * math.sin(a), cy - ln * math.cos(a), E.stroke("#1b1b26", w + 8)); c.drawLine(cx, cy, cx + ln * math.sin(a), cy - ln * math.cos(a), E.stroke("#2a2a30", w))
    c.drawCircle(cx, cy, 22, E.fill("#c4283a")); c.drawCircle(cx, cy, 22, E.stroke("#1b1b26", 6))


def barrels_front(*pos):
    def draw(c, t, gt, f):
        for x, y, s in pos:
            S3.barrel(c, x, y, s)
    return draw


def crates_front(*pos):
    def draw(c, t, gt, f):
        for x, y, s in pos:
            S3.crate(c, x, y, s)
    return draw


def table_front(c, t, gt, f):
    S3.council_table(c, t)


def jail_bars(c, t, gt, f):
    for x0, x1 in ((20, 340), (380, 700)):
        S3.bars(c, x0, 380, x1, 1000, 7)


def make_shots(tl, B):
    add = B.add
    L = B.L
    ring = lambda c, t: S3.night_city(c, t, swing=14 * math.sin(t * 6))
    still = lambda c, t: S3.night_city(c, t)
    dark = lambda sp: (lambda c, t: S3.night_city(c, t, lit=max(0.0, 1 - t / sp)))
    tower_in = lambda sw: (lambda c, t: S3.tower_inside(c, t, sw(t) if callable(sw) else sw))
    alley = S3.alley
    mkt = S3.market_square
    cl = lambda c, t: S3.night_city(c, t)
    W0 = lambda ln, i: B.T(ln, i)
    # ---------------------------------------------------------------- L01
    add("L01", 0, ring, cam(1.0, 1.3, (360, 640), (540, 380)), extras=[ring_waves(560, 230)])
    th = [A("thief", 150, 1190, 760, "smug", "watch", 2, moon_l), A("thief2", 360, 1230, 800, "smug", "watch", 3, moon_l), A("thief3", 570, 1190, 760, "smug", "watch", 4, moon_l)]
    add("L01", 5, alley, cam(1.0, 1.08, (360, 700), (360, 720)), th, front=[holds(th[0], "watch", pocket_watch), holds(th[1], "watch", pocket_watch), holds(th[2], "watch", pocket_watch)])
    add("L01", 9, ring, cam(1.7, 2.1, (560, 260), (560, 240)), extras=[ring_waves(560, 215, n=4, r1=360)])
    # ---------------------------------------------------------------- L02
    add("L02", 0, still, cam(1.0, 1.12, (460, 540), (540, 460)))
    tm = A("tomas", 330, 1250, 1000, "neutral", "cross", 5, warm, keys=[(0, E.state("neutral", "cross"), False), (1.0, E.state("determined", "cross", look=(1, 0)), True)])
    add("L02", 3, lambda c, t: S3.tower_inside(c, t, 0), cam(1.0, 1.08, (360, 760), (350, 780)), [tm], [E.RS.dots(560, 760) if False else (lambda *a: None)])
    # ---------------------------------------------------------------- L03
    sw = lambda t: 16 * math.sin(t * 5)
    tm2 = A("tomas", 170, 1240, 1000, "determined", "pull", 5, warm)
    add("L03", 0, lambda c, t: S3.tower_inside(c, t, sw(t), 0.5 * math.sin(t * 5)), cam(1.0, 1.1, (300, 760), (300, 740)), [tm2])
    add("L03", 6, lambda c, t: clock_scene(c, t, "spin"), cam(1.0, 1.06, (360, 640), (360, 640)), extras=[ring_waves(360, 620, "#ffe9a8", 3, 700, 0.6)])
    add("L03", 9, card="years")
    # ---------------------------------------------------------------- L04
    th = [A("thief", 170, 1190, 700, "worry", "listen", 2, moon_l), A("thief2", 400, 1230, 760, "worry", "listen", 3, moon_l), A("thief3", 600, 1180, 640, "worry", "listen", 4, moon_l)]
    add("L04", 0, alley, cam(1.0, 1.1, (360, 720), (360, 700)), th, extras=[ring_waves(660, 120, "#ffe9a8", 3, 500, 1.0, 120)], front=[barrels_front((650, 1250, 1.2))])
    cs = A("thief2", 360, 1300, 1000, "worry", "listen", 3, moon_l)
    add("L04", 5, S3.night_city, cam(1.0, 1.12, (360, 700), (360, 680)), [A("thief", 130, 1250, 720, "worry", "listen", 2, moon_l), A("thief3", 330, 1200, 640, "worry", "listen", 4, moon_l), A("thief2", 560, 1250, 760, "worry", "listen", 3, moon_l)], extras=[ring_waves(560, 230, "#ffe9a8", 3, 600, 1.0, 130)])
    # ---------------------------------------------------------------- L05
    add("L05", 0, ring, cam(1.0, 1.05, (360, 700), (360, 720)), extras=[ring_waves(560, 230), walker("thief", -80, 820, 1140, 700, "smug", "carry", 2, moon_l, 3.0), walker("thief2", -300, 700, 1230, 800, "smug", "carry", 3, moon_l, 3.0), walker("thief3", 800, -200, 1100, 640, "smug", "carry", 4, moon_l, 3.0)])
    th = [A("thief", 140, 1150, 760, "worry", "down", 2, moon_l), A("thief2", 330, 1190, 800, "worry", "down", 3, moon_l)]
    add("L05", 5, alley, cam(1.0, 1.08, (360, 720), (360, 720)), th, front=[barrels_front((140, 1240, 1.5)), crates_front((420, 1250, 1.6))])
    # ---------------------------------------------------------------- L06 council cuts pay
    c1 = A("councilor", 190, 1100, 880, "smug", "hips", 6, warm); c2 = A("councilor", 530, 1100, 880, "smug", "hips", 7, warm)
    tmz = A("tomas", 360, 1250, 700, "sad", "beg", 5, warm)
    add("L06", 0, lambda c, t: S3.council_hall(c, t, False), cam(1.0, 1.06, (360, 700), (360, 720)), [c1, c2], front=[table_front], extras=[])
    add("L06", 3, card="pay")
    tsad = A("tomas", 120, 1260, 760, "sad", "down", 5, warm)
    add("L06", 5, lambda c, t: S3.council_hall(c, t, False), cam(1.0, 1.08, (360, 800), (360, 800)), [A("councilor", 360, 1100, 900, "smug", "hips", 6, warm)], front=[table_front, front_actor(tsad)])
    # ---------------------------------------------------------------- L07 half the guards sent home
    gs = [A("guard", 100 + i * 100, 1130 + (i % 2) * 70, 640, "neutral", "down", i + 1, moon_l) for i in range(6)]
    add("L07", 0, mkt, cam(1.0, 1.04, (360, 760), (360, 770)), gs[:3], extras=[walker("guard", 330, 780, 1150, 640, "sad", "carry", 11, moon_l, 2.0, carry=E.sack_prop), walker("guard2", 480, 800, 1220, 640, "sad", "carry", 12, moon_l, 2.0, carry=E.sack_prop), walker("guard", 620, 850, 1120, 640, "sad", "carry", 13, moon_l, 2.0, carry=E.sack_prop)])
    # ---------------------------------------------------------------- L08
    add("L08", 0, card="crime")
    add("L08", 4, S3.night_city, cam(1.0, 1.1, (360, 800), (360, 820)), [A("tomas", 360, 1250, 920, "worry", "cross", 5, warm)], front=[], extras=[walker("thief", -100, 900, 1050, 560, "smug", "carry", 2, moon_l, 3.0), walker("thief2", 900, -100, 1120, 600, "smug", "carry", 3, moon_l, 3.0)])
    add("L08", 7, alley, cam(1.0, 1.12, (360, 760), (360, 780)), [A("tomas", 150, 1250, 900, "panic", "panic", 5, warm)], extras=[walker("thief", 900, 100, 1140, 740, "grin", "carry", 2, moon_l, 3.4, flip=-1), walker("thief3", 900, 200, 1220, 760, "grin", "carry", 4, moon_l, 3.4, flip=-1, delay=0.2)])
    # ---------------------------------------------------------------- L09
    add("L09", 0, lambda c, t: S3.tower_inside(c, t, 0), cam(1.0, 1.35, (360, 800), (360, 880)), [A("tomas", 360, 1300, 1000, "smug", "finger", 5, warm, keys=[(0, E.state("worry", "cross"), False), (0.4, E.state("smug", "finger"), True)])], extras=[exclaim(560, 740, 1.4, 0.4)])
    # ---------------------------------------------------------------- L10
    add("L10", 0, alley, cam(1.0, 1.1, (360, 760), (360, 740)), [A("tomas", 360, 1260, 1000, "smug", "shh", 5, warm)])
    g3 = [A("guard", 170, 1220, 780, "confused", "shrug", 1, moon_l), A("guard2", 400, 1230, 800, "confused", "shrug", 2, moon_l), A("guard", 600, 1220, 740, "confused", "shrug", 3, moon_l)]
    add("L10", 3, mkt, cam(1.0, 1.05, (360, 780), (360, 780)), g3, [RS.qmark(170, 620, 0.9, 0.2), RS.qmark(400, 590, 0.9, 0.4), RS.qmark(600, 640, 0.9, 0.6)])
    wf = A("wife", 440, 1250, 960, "confused", "hips", 8, warm); tmw = A("tomas", 150, 1260, 760, "smug", "shh", 5, warm, flip=1)
    add("L10", 6, lambda c, t: S3.night_city(c, t), cam(1.0, 1.1, (360, 720), (360, 730)), [wf, tmw], extras=[RS.qmark(440, 560, 1.0, 0.3)])
    # ---------------------------------------------------------------- L11
    add("L11", 0, lambda c, t: clock_scene(c, t, "midnight", 2.2), cam(1.0, 1.05))
    add("L11", 3, lambda c, t: S3.night_city(c, t), cam(2.1, 2.3, (560, 250), (560, 240)))
    add("L11", 5, lambda c, t: S3.tower_inside(c, t, 0), cam(1.0, 1.06, (360, 780), (360, 780)), [A("tomas", 360, 1250, 960, "determined", "cross", 5, warm)], extras=[RS.dots(540, 700)])
    # ---------------------------------------------------------------- L12
    th = [A("thief", 150, 1200, 800, "shock", "down", 2, moon_l, keys=[(0, E.state("smug", "down"), False), (0.25, E.state("shock", "clutch"), True)]),
          A("thief2", 400, 1230, 860, "shock", "down", 3, moon_l, keys=[(0, E.state("smug", "down"), False), (0.4, E.state("shock", "clutch"), True)]),
          A("thief3", 600, 1200, 760, "shock", "down", 4, moon_l, keys=[(0, E.state("smug", "down"), False), (0.55, E.state("confused", "shrug"), True)])]
    add("L12", 0, alley, cam(1.0, 1.1, (360, 740), (360, 720)), th, extras=[RS.qmark(400, 540, 1.1, 0.8)])
    add("L12", 5, still, cam(2.0, 2.2, (560, 250), (560, 240)))
    th1 = A("thief2", 360, 1300, 1000, "confused", "watch", 3, moon_l)
    add("L12", 7, alley, cam(1.0, 1.12, (360, 780), (360, 800)), [th1], front=[holds(th1, "watch", pocket_watch)])
    # ---------------------------------------------------------------- L13
    th = [A("thief", 120, 1230, 780, "neutral", "cross", 2, moon_l), A("thief2", 330, 1250, 820, "neutral", "cross", 3, moon_l), A("thief3", 530, 1230, 760, "neutral", "cross", 4, moon_l), A("thief", 680, 1200, 700, "neutral", "cross", 5, moon_l)]
    add("L13", 0, alley, cam(1.0, 1.06, (360, 740), (360, 740)), th)
    add("L13", 3, S3.night_city, cam(1.0, 1.25, (360, 760), (180, 940)), [A("thief", 180, 1250, 900, "panic", "panic", 2, moon_l)])
    add("L13", 5, S3.market_square, cam(1.0, 1.25, (360, 800), (560, 940)), [A("thief3", 560, 1250, 900, "panic", "panic", 4, moon_l)])
    add("L13", 6, alley, cam(1.0, 1.04, (360, 740), (360, 740)), [], extras=[walker("thief", 100, 600, 1160, 760, "panic", "panic", 2, moon_l, 4.0), walker("thief2", 620, 120, 1230, 800, "panic", "panic", 3, moon_l, 4.0), walker("thief3", 160, 560, 1260, 780, "panic", "panic", 4, moon_l, 4.0, delay=0.2)])
    # ---------------------------------------------------------------- L14
    add("L14", 0, lambda c, t: S3.tower_inside(c, t, 0), cam(1.0, 1.2, (360, 640), (460, 520)), [], [RS.qmark(250, 600, 1.4, 0.6)])
    add("L14", 4, dark(2.2), cam(1.0, 1.1, (360, 700), (360, 700)))
    th = [A("thief", 190, 1230, 900, "grin", "beg", 2, moon_l), A("thief2", 520, 1240, 940, "grin", "beg", 3, moon_l)]
    add("L14", 8, alley, cam(1.0, 1.2, (360, 800), (360, 840)), th, extras=[exclaim(360, 520, 1.2, 0.5, "$", "#7ae070")])
    # ---------------------------------------------------------------- L15
    add("L15", 0, card="twoam")
    add("L15", 5, lambda c, t: S3.night_city(c, t), cam(1.0, 1.05, (360, 700), (360, 710)), extras=[walker("thief", -100, 360, 1130, 640, "smug", "carry", 2, moon_l, 2.6), walker("thief", -300, 200, 1230, 700, "smug", "carry", 6, moon_l, 2.6)], overlay=[label("THE PICKPOCKETS")])
    add("L15", 7, alley, cam(1.0, 1.05, (360, 760), (360, 760)), extras=[walker("thief2", 800, 300, 1180, 740, "smug", "carry", 3, moon_l, 2.6, carry=E.sack_prop), walker("thief2", 1000, 450, 1260, 780, "smug", "carry", 7, moon_l, 2.6, carry=E.sack_prop)], overlay=[label("THE BURGLARS")])
    add("L15", 10, S3.market_square, cam(1.0, 1.05, (360, 800), (360, 800)), extras=[walker("thief3", -200, 400, 1200, 700, "smug", "carry", 4, moon_l, 2.6), walker("thief3", 900, 330, 1250, 760, "smug", "carry", 8, moon_l, 2.6)], overlay=[label("THE SMUGGLERS")])
    add("L15", 13, S3.night_city, cam(1.0, 1.2, (360, 700), (360, 900)), extras=[walker("thief", -150, 330, 1120, 560, "grin", "carry", 2, moon_l, 2.8), walker("thief2", 900, 390, 1160, 600, "grin", "carry", 3, moon_l, 2.8), walker("thief3", 360, 360, 1330, 700, "grin", "carry", 4, moon_l, 2.8)])
    # ---------------------------------------------------------------- L16
    xs = [(-100, 130, 1160, 560, "thief"), (-400, 330, 1220, 620, "thief2"), (820, 560, 1170, 580, "thief3"), (1100, 250, 1250, 650, "thief"), (-200, 480, 1260, 680, "thief3"), (900, 120, 1230, 600, "thief2"), (-600, 600, 1190, 600, "thief"), (1200, 380, 1130, 540, "thief3")]
    add("L16", 0, S3.market_square, cam(1.0, 1.08, (360, 780), (360, 800)), extras=[walker(sp, a, b, y, h, "smug", "carry", i + 2, moon_l, 2.8) for i, (a, b, y, h, sp) in enumerate(xs)])
    add("L16", 3, S3.market_square, cam(1.0, 1.15, (360, 820), (360, 880)), [A(sp, b, y, h, "smug", "carry", i + 2, moon_l) for i, (a, b, y, h, sp) in enumerate(xs)])
    # ---------------------------------------------------------------- L17
    th = [A(sp, b, y, h, "shock", "clutch", i + 2, moon_l, keys=[(0, E.state("smug", "carry"), False), (0.2 + 0.03 * i, E.state("shock", "clutch"), True)]) for i, (a, b, y, h, sp) in enumerate(xs)]
    add("L17", 0, S3.market_square, cam(1.0, 1.06, (360, 800), (360, 820)), th, extras=[exclaim(360, 560, 1.5, 0.3)])
    # lantern reveal: guards ring
    def reveal(c, t, gt, f):
        k = E.smooth(t / 0.5)
        for gx, gy in ((60, 960), (200, 930), (500, 930), (660, 960), (360, 900), (130, 1010), (590, 1010)):
            S3.glow(c, gx, gy - 150, 260 * k, "#ffcf7a", int(190 * k))
    gd = [A("guard", 70, 1130, 700, "determined", "hips", 1, warm), A("guard2", 200, 1090, 640, "determined", "hips", 2, warm), A("guard", 520, 1090, 640, "determined", "hips", 3, warm), A("guard2", 650, 1130, 700, "determined", "hips", 4, warm), A("guard", 360, 1050, 560, "grin", "hips", 5, warm), A("tomas", 360, 1290, 940, "smug", "hips", 6, warm)]
    add("L17", 4, S3.market_square, cam(1.0, 1.12, (360, 840), (360, 900)), gd, extras=[reveal])
    # ---------------------------------------------------------------- L18
    ring_g = [A("guard" if i % 2 else "guard2", 60 + i * 100, 1110 + (i % 3) * 50, 620, "grin", "hips", i + 1, warm) for i in range(7)]
    add("L18", 0, S3.market_square, cam(1.0, 1.1, (200, 840), (520, 840)), ring_g)
    sh_ = [A("guard", 150, 1240, 800, "grin", "wave", 1, warm), A("guard2", 360, 1250, 840, "grin", "wave", 2, warm), A("guard", 570, 1240, 800, "grin", "wave", 3, warm)]
    add("L18", 3, S3.night_city, cam(1.0, 1.08, (360, 760), (360, 780)), sh_, overlay=[label("SENT HOME... BUT HERE")], extras=[])
    # ---------------------------------------------------------------- L19
    add("L19", 0, lambda c, t: S3.night_city(c, t, mode="dawn"), cam(1.0, 1.05, (360, 700), (360, 720)), [], extras=[walker("thief", -100, 800, 1100, 620, "sad", "down", 2, dawn, 1.6), walker("thief2", -260, 650, 1160, 640, "sad", "down", 3, dawn, 1.6), walker("guard", -380, 560, 1220, 700, "determined", "down", 1, dawn, 1.6), walker("thief3", -520, 440, 1160, 620, "sad", "down", 4, dawn, 1.6)])
    add("L19", 2, card="forty")
    c1 = [A("thief", 120, 960, 600, "sad", "down", 2, warm), A("thief2", 260, 975, 620, "sad", "cross", 3, warm), A("thief3", 450, 960, 600, "worry", "down", 4, warm), A("thief", 590, 975, 620, "sad", "down", 5, warm)]
    add("L19", 5, S3.jail, cam(1.0, 1.06, (360, 760), (360, 760)), c1, front=[jail_bars], extras=[])
    # ---------------------------------------------------------------- L20
    cn = [A("councilor", 150, 1100, 860, "confused", "shrug", 6, warm), A("councilor", 570, 1100, 860, "confused", "shrug", 7, warm)]
    tl20 = A("tomas", 360, 1260, 780, "smug", "hips", 5, warm)
    add("L20", 0, lambda c, t: S3.council_hall(c, t, False), cam(1.0, 1.1, (360, 800), (360, 820)), cn, [RS.qmark(150, 620, 1.0, 0.3), RS.qmark(570, 620, 1.0, 0.5)], front=[table_front, front_actor(tl20)])
    # ---------------------------------------------------------------- L21
    tt = (B.T("L21", 2), L["L21"]["end"] - 0.6)
    add("L21", 0, lambda c, t: S3.council_hall(c, t, False), cam(1.0, 1.1, (360, 800), (360, 800)), [A("tomas", 360, 1260, 1050, "smug", "shrug", 5, warm, keys=[(0, E.state("smug", "shrug"), True), (1.3, E.state("smug", "hips"), False)], talk=tt)], front=[])
    add("L21", 3, lambda c, t: S3.council_hall(c, t, False), cam(1.0, 1.2, (360, 840), (360, 860)), [A("councilor", 560, 1100, 800, "confused", "shrug", 6, warm)], front=[table_front, front_actor(A("tomas", 250, 1260, 1050, "smug", "hips", 5, warm, talk=tt))])
    th = [A("thief", 160, 1230, 780, "worry", "listen", 2, moon_l), A("thief2", 390, 1250, 820, "worry", "listen", 3, moon_l), A("thief3", 600, 1230, 760, "worry", "listen", 4, moon_l)]
    add("L21", 7, alley, cam(1.0, 1.1, (360, 760), (360, 740)), th, extras=[ring_waves(640, 120, "#ffe9a8", 3, 500, 1.0, 120)], front=[barrels_front((650, 1250, 1.2))])
    add("L21", 10, lambda c, t: S3.council_hall(c, t, False), cam(1.0, 1.15, (360, 840), (360, 850)), [A("tomas", 360, 1260, 1000, "grin", "hips", 5, warm)])
    # ---------------------------------------------------------------- L22
    add("L22", 0, lambda c, t: S3.night_city(c, t), cam(1.0, 1.1, (360, 700), (400, 640)))
    add("L22", 4, ring, cam(1.5, 2.0, (480, 300), (560, 240)), extras=[ring_waves(560, 215, n=4, r1=420)])
    add("L22", 6, lambda c, t: clock_scene(c, t, "midnight", 0.2), cam(1.0, 1.04), extras=[ring_waves(360, 620, "#ffe9a8", 3, 700, 0.9)])
    # ---------------------------------------------------------------- L23
    th = [A("thief", 120, 1130, 620, "shock", "clutch", 2, moon_l), A("thief2", 340, 1210, 700, "shock", "clutch", 3, moon_l), A("thief3", 590, 1140, 640, "shock", "clutch", 4, moon_l)]
    add("L23", 0, ring, cam(1.0, 1.05, (360, 740), (360, 760)), th, extras=[ring_waves(560, 230)])
    add("L23", 4, lambda c, t: S3.tower_inside(c, t, 12 * math.sin(t * 5)), cam(1.0, 1.1, (360, 800), (360, 760)), [A("tomas", 360, 1260, 960, "smug", "cross", 5, warm)])
    return B.sh


MUSIC = dict(bpm=76, wind=-23, gain=-17)


def sfx(tl, B, shots):
    T = B.T
    MUSIC['riser'] = (T('L11', 0), T('L17', 4)); MUSIC['hit'] = T('L17', 4)
    c = []
    c += [("bell", T("L01", 10) - 0.05, -7, dict(f=440)), ("bell", T("L03", 0) + 0.2, -9, dict(f=440)), ("bell", T("L03", 0) + 1.8, -10, dict(f=440)),
          ("bell", T("L05", 0) + 0.1, -13, dict(f=440)), ("clunk", T("L06", 3), -9, {}), ("pop", T("L09", 1) + 0.35, -8, {}),
          ("creak", T("L10", 0) + 0.2, -16, {}), ("boom", T("L17", 0), -9, {}), ("clunk", T("L19", 5), -8, {}), ("pop", T("L14", 8) + 0.5, -9, {}),
          ("bell", T("L22", 4) - 0.05, -5, dict(f=440)), ("bell", T("L22", 6), -8, dict(f=440)), ("bell", T("L23", 0) + 0.1, -9, dict(f=440)),
          ("bell", T("L22", 4) + 1.4, -9, dict(f=440))]
    for k in range(4):
        c.append(("tick", T("L11", 0) + 0.35 + k * 0.6, -9, {}))
    return c


