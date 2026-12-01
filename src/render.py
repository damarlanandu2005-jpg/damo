"""Render the test clip. python render.py <audio_dir> <out.mp4> | --still <t> <out.png>
Everything (cuts, captions, mouths, SFX) follows <audio_dir>/timeline.json + env30.json."""
import json, math, os, random, subprocess, sys
import numpy as np
import skia

sys.path.insert(0, os.path.dirname(__file__))
import scenes as SC
import rig
from rig import col, fill, stroke, default_pose, draw_character, smooth

W, H, FPS = 720, 1280, 30
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"

# ---------------------------------------------------------------- acting presets
EXPR = {
    "neutral": dict(brow_l=(0, 0), brow_r=(0, 0), lid=0.0, smile=0.15, mouth=0.0, pupil=1.0, sweat=0.0),
    "worry": dict(brow_l=(0.02, 16), brow_r=(0.02, 16), lid=0.0, smile=-0.45, mouth=0.0, pupil=0.85, sweat=0.5),
    "determined": dict(brow_l=(-0.012, -16), brow_r=(-0.012, -16), lid=0.22, smile=-0.1, mouth=0.0, pupil=0.9, sweat=0.0),
    "grin": dict(brow_l=(0.025, -10), brow_r=(0.03, -14), lid=0.3, smile=1.0, mouth=0.28, pupil=0.9, sweat=0.0),
    "panic": dict(brow_l=(0.04, 22), brow_r=(0.04, 22), lid=0.0, smile=-0.7, mouth=0.75, pupil=0.55, sweat=1.0),
    "beg": dict(brow_l=(0.03, 26), brow_r=(0.03, 26), lid=0.0, smile=-0.6, mouth=0.5, pupil=0.75, sweat=0.8),
    "smug": dict(brow_l=(0.02, -6), brow_r=(-0.004, -4), lid=0.38, smile=0.75, mouth=0.0, pupil=1.0, sweat=0.0),
    "confused": dict(brow_l=(0.04, 10), brow_r=(-0.012, -14), lid=0.1, smile=-0.25, mouth=0.18, pupil=0.8, sweat=0.7),
    "cheer": dict(brow_l=(0.035, -8), brow_r=(0.035, -8), lid=0.0, smile=1.0, mouth=0.7, pupil=1.0, sweat=0.0),
    "sad": dict(brow_l=(0.03, 22), brow_r=(0.03, 22), lid=0.18, smile=-0.9, mouth=0.1, pupil=0.7, sweat=0.4),
    "shock": dict(brow_l=(0.05, 8), brow_r=(0.05, 8), lid=0.0, smile=0.0, mouth=0.9, pupil=0.45, sweat=0.9),
}
ARMS = {
    "down": dict(hand_l=(-0.20, -0.20), hand_r=(0.20, -0.20)),
    "cross": dict(hand_l=(0.10, -0.40), hand_r=(-0.10, -0.36)),
    "panic": dict(hand_l=(-0.25, -0.80), hand_r=(0.25, -0.80)),
    "beg": dict(hand_l=(-0.03, -0.43), hand_r=(0.03, -0.43)),
    "hips": dict(hand_l=(-0.205, -0.30), hand_r=(0.205, -0.30)),
    "cheer": dict(hand_l=(-0.30, -0.98), hand_r=(0.30, -0.98)),
    "helm": dict(hand_l=(-0.24, -0.34), hand_r=(-0.09, -0.27)),
    "lever": dict(hand_l=(-0.2, -0.22), hand_r=(0.30, -0.42)),
    "snuff": dict(hand_l=(-0.2, -0.22), hand_r=(0.35, -0.47)),
    "shrug": dict(hand_l=(-0.34, -0.40), hand_r=(0.34, -0.40)),
    "wave": dict(hand_l=(-0.2, -0.22), hand_r=(0.30, -0.90)),
    "clutch": dict(hand_l=(-0.08, -0.62), hand_r=(0.08, -0.62)),
}


def state(expr, arms, **extra):
    d = {}
    d.update(EXPR[expr]); d.update(ARMS[arms]); d.update(extra)
    return d


def lerp(a, b, f):
    if isinstance(a, tuple):
        return tuple(lerp(x, y, f) for x, y in zip(a, b))
    return a + (b - a) * f


class Actor:
    def __init__(self, spec, x, y, h, keys, flip=1, talk=False, seed=0, light=None, gain=1.0):
        self.spec, self.x, self.y, self.h, self.flip, self.talk, self.seed, self.light, self.gain = spec, x, y, h, flip, talk, seed, light, gain
        self.win = None  # (start,end) global seconds when this character actually speaks
        self.keys = keys  # [(t, state_dict, pop?)]
        r = random.Random(seed)
        self.blinks, tt = [], r.uniform(0.3, 1.2)
        while tt < 30:
            self.blinks.append(tt); tt += r.uniform(1.6, 3.2)
        self.ph = [r.uniform(0, 6.28) for _ in range(4)]

    def pose(self, t, gt, env):
        p = default_pose()
        base = {**EXPR["neutral"], **ARMS["down"], "look": (0.0, 0.0), "tilt": 0.0, "head_tilt": 0.0}
        idx = -1
        for i, (tk, st, pop) in enumerate(self.keys):
            if t >= tk - 1e-6:
                idx = i
        pop_t = None
        if idx < 0:
            cur = prev = {**base, **self.keys[0][1]}; f = 1.0
        else:
            cur = {**base, **self.keys[idx][1]}
            prev = {**base, **self.keys[idx - 1][1]} if idx > 0 else cur
            f = smooth((t - self.keys[idx][0]) / 0.2)
            if self.keys[idx][2]:
                pop_t = t - self.keys[idx][0]
        for k in cur:
            if k in p:
                p[k] = lerp(prev.get(k, cur[k]), cur[k], f)
        # procedural life: breathing, sway, head bob
        ph = self.ph
        p["sy"] = 1 + 0.009 * math.sin(2 * math.pi * 0.42 * gt + ph[0])
        p["tilt"] += 1.3 * math.sin(2 * math.pi * 0.55 * gt + ph[1]) + (2.2 * math.sin(2 * math.pi * 3.0 * gt) if p["sweat"] > 0.9 else 0)
        p["head_tilt"] += 2.2 * math.sin(2 * math.pi * 0.38 * gt + ph[2])
        p["bob"] = 0.004 * math.sin(2 * math.pi * 0.8 * gt + ph[3])
        p["sweat_t"] = gt
        # blink
        lid0 = p["lid"]
        for tb in self.blinks:
            d = gt - tb
            if 0 <= d <= 0.15:
                p["lid"] = max(lid0, math.sin(math.pi * d / 0.15))
        # reaction pop (squash & stretch)
        if pop_t is not None and pop_t < 0.5:
            pulse = math.exp(-pop_t / 0.11) * math.cos(2 * math.pi * pop_t / 0.28)
            p["sy"] *= 1 + 0.09 * pulse
            p["sx"] = 1 - 0.07 * pulse
            p["brow_l"] = (p["brow_l"][0] + 0.02 * max(pulse, 0), p["brow_l"][1])
            p["brow_r"] = (p["brow_r"][0] + 0.02 * max(pulse, 0), p["brow_r"][1])
        # talking mouth from the voice envelope
        if self.talk and self.win and self.win[0] <= gt < self.win[1]:
            e = min(1.0, env * self.gain)
            base = p["mouth"]
            p["mouth"] = max(base * 0.4, min(1.0, 0.08 + 0.95 * e))
            p["mouth_w"] = 0.85 + 0.35 * (1 - e)
            if e < 0.06:
                p["mouth"] = base * 0.3
        return p


# ---------------------------------------------------------------- setup
def load(audio_dir):
    tl = json.load(open(f"{audio_dir}/timeline.json"))
    env = json.load(open(f"{audio_dir}/env30.json"))
    return tl, env


def make_shots(tl):
    wd = tl["words"]
    sh = tl["shots"]
    W_ = lambda k: wd[k]["start"] - sh[3]["start"] if False else wd[k]["start"]
    warm = ("#ffc66a", (1, -0.25), 0.9)
    cold = ("#7fa6ff", (-1, -0.3), 0.8)
    dawn = ("#ffcf8a", (0, -1), 0.6)
    S = {}
    tl_lamp = wd[15]["start"] - sh[3]["start"]  # lamp snuffed (word "lamp")
    tl_crash = wd[52]["start"] - sh[11]["start"]
    S[0] = dict(scene=lambda c, t: SC.s_storm(c, t, 0), cam=dict(z=(1.0, 1.13), c=((360, 640), (420, 520)), rot=(0, 0), shake=2.0),
                flash=[0.18], rain=True, actors=[], bolt=0.18)
    S[1] = dict(scene=lambda c, t: SC.s_lamproom(c, t, 0, 1.0, 0.0), cam=dict(z=(1.0, 1.12), c=((360, 700), (330, 690)), rot=(0, 0), shake=1.2),
                actors=[Actor("keeper", 300, 1090, 760, [(0, state("worry", "down", look=(0.9, -0.3)), False), (0.65, state("determined", "hips", look=(0, 0), head_tilt=-4), True)], talk=True, seed=1, light=warm, gain=1.0)])
    S[2] = dict(scene=lambda c, t: SC.s_lamproom(c, t, 0, 1.0, 0.0), blur=5, cam=dict(z=(2.9, 3.35), c=((300, 600), (300, 592)), rot=(0, 0), shake=2.5),
                actors=[Actor("keeper", 300, 1090, 760, [(0, state("worry", "hips"), False), (0.34, state("grin", "hips", head_tilt=5), True)], talk=True, seed=1, light=warm)])
    S[3] = dict(scene=lambda c, t: SC.s_lamproom(c, t, 0, 1.0 - smooth((t - tl_lamp) / 0.12), smooth((t - tl_lamp) / 0.4), 0.0),
                cam=dict(z=(1.05, 1.22), c=((430, 780), (450, 770)), rot=(0, 0), shake=1.5, hit=(tl_lamp, 16)),
                actors=[Actor("keeper", 330, 1100, 780, [(0, state("determined", "lever"), False), (tl_lamp - 0.18, state("determined", "snuff"), False),
                                                        (tl_lamp, state("smug", "snuff", head_tilt=-4), True)], talk=False, seed=1,
                              light=("#ffc66a", (1, -0.2), 0.9))], dark_after=tl_lamp)
    S[4] = dict(scene=lambda c, t: SC.s_harbor(c, t, 0), rain=True, cam=dict(z=(1.0, 1.12), c=((360, 700), (360, 770)), rot=(0, 0), shake=3.0),
                actors=[Actor("captain", 170, 1150, 480, [(0, state("worry", "down"), False), (0.25, state("panic", "panic"), True)], talk=True, seed=2, light=cold, gain=0.9),
                        Actor("captain2", 360, 1190, 500, [(0, state("worry", "down"), False), (0.4, state("panic", "panic"), True)], talk=True, seed=3, light=cold, gain=0.9),
                        Actor("captain3", 555, 1150, 470, [(0, state("worry", "down"), False), (0.55, state("panic", "panic"), True)], talk=True, seed=4, light=cold, gain=0.9)])
    S[5] = dict(scene=lambda c, t: SC.s_harbor(c, t, 0), blur=9, rain=True, cam=dict(z=(1.0, 1.06), c=((360, 640), (360, 650)), rot=(0, 0), shake=4.0),
                actors=[Actor("captain", 500, 1255, 1120, [(0, state("beg", "beg", head_tilt=6), True), (0.5, state("beg", "clutch", head_tilt=-6), False)], talk=True, seed=2, light=cold, gain=1.25)])
    S[6] = dict(scene=lambda c, t: SC.s_lamproom(c, t, 0, 0.0, 1.0, SC.flash_val(t, [0.3])), flash=[0.3],
                cam=dict(z=(1.0, 1.13), c=((360, 700), (360, 690)), rot=(0, 0), shake=1.0),
                actors=[Actor("keeper", 360, 1120, 800, [(0, state("determined", "cross", head_tilt=-5), True), (0.45, state("smug", "cross", head_tilt=5), False)], talk=True, seed=1, light=cold, gain=0.9)])
    S[7] = dict(scene=lambda c, t: SC.s_ocean_pirate(c, t, 0), rain=True, flash=[0.4], cam=dict(z=(1.0, 1.14), c=((360, 700), (390, 790)), rot=(0, -2), shake=2.0), actors=[])
    S[8] = dict(scene=lambda c, t: SC.s_deck(c, t, 0), cam=dict(z=(1.0, 1.1), c=((360, 720), (380, 700)), rot=(1.5, -1.5), shake=2.0),
                actors=[Actor("pirate", 470, 1240, 900, [(0, state("confused", "helm", look=(-1, 0.1), head_tilt=6), False), (0.7, state("confused", "helm", look=(1, -0.1), head_tilt=-6), False),
                                                        (1.3, state("worry", "helm", look=(-0.5, 0.3), head_tilt=3), True)], talk=True, seed=5, flip=1,
                              light=("#ff6a3c", (-1, -0.3), 0.9), gain=0.8)])
    S[9] = dict(card=True, cam=dict(z=(1.0, 1.0), c=((360, 640), (360, 640)), rot=(0, 0), shake=0), actors=[])
    S[10] = dict(scene=lambda c, t: SC.s_dawn(c, t, 0), cam=dict(z=(1.0, 1.1), c=((360, 750), (360, 740)), rot=(0, 0), shake=1.0),
                 actors=[Actor("captain", 140, 1190, 500, [(0, state("cheer", "cheer"), True)], talk=True, seed=2, light=dawn, gain=1.0),
                         Actor("captain3", 340, 1215, 520, [(0.1, state("cheer", "cheer"), True)], talk=False, seed=4, light=dawn),
                         Actor("keeper", 565, 1200, 540, [(0, state("smug", "cross", head_tilt=4), True)], talk=False, seed=1, light=dawn)])
    S[11] = dict(scene=lambda c, t: SC.s_reef(c, t, 0, smooth((t - tl_crash) / 0.12)), cam=dict(z=(1.3, 1.0), c=((360, 930), (360, 640)), rot=(0, 0), shake=1.0, hit=(tl_crash, 16)),
                 actors=[Actor("pirate", 150, 1150, 460, [(0, state("worry", "down"), False), (tl_crash, state("shock", "panic"), True), (tl_crash + 0.4, state("sad", "down"), False)], talk=False, seed=6, light=dawn),
                         Actor("pirate", 575, 1135, 440, [(0, state("worry", "clutch"), False), (tl_crash, state("shock", "panic"), True), (tl_crash + 0.4, state("sad", "shrug"), False)], talk=False, seed=7, flip=-1, light=dawn)])
    # only in-story dialogue moves a mouth: the captain's "Light it!" (words 22-23); narration is off-screen
    S[5]["actors"][0].win = (wd[22]["start"] - 0.05, wd[24]["start"])
    return S


# ---------------------------------------------------------------- drawing helpers
ZOOM_SCALE = 0.4


def cam_at(cam, f, t, hit=None):
    e = smooth(f)
    z = cam["z"][0] + (cam["z"][1] - cam["z"][0]) * e
    z = 1 + (z - 1) * ZOOM_SCALE  # global calm-down of zoom
    cx = cam["c"][0][0] + (cam["c"][1][0] - cam["c"][0][0]) * e
    cy = cam["c"][0][1] + (cam["c"][1][1] - cam["c"][0][1]) * e
    rot = cam["rot"][0] + (cam["rot"][1] - cam["rot"][0]) * e
    a = cam.get("shake", 0)
    sx = a * (math.sin(t * 37.1) + 0.6 * math.sin(t * 23.7 + 1.3)) * 0.5
    sy = a * (math.sin(t * 31.3 + 2) + 0.6 * math.sin(t * 19.1)) * 0.5
    if "hit" in cam:
        th, amp = cam["hit"]
        d = t - th
        if d >= 0:
            k = amp * math.exp(-d / 0.18)
            sx += k * math.sin(d * 70); sy += k * math.cos(d * 63)
    return z, cx + sx, cy + sy, rot


def draw_caption(c, word, tw, red, font, big=1.0):
    """word pops in (scale 1.2 -> 1 over 0.09 s), white fill + dark outline, lower-middle band (~70 % of height)."""
    k = 1.0 + 0.2 * max(0.0, 1 - tw / 0.09) ** 2
    txt = word
    wd = font.measureText(txt)
    cx, base = W / 2, H * 0.715
    c.save(); c.translate(cx, base - 22); c.scale(k * big, k * big); c.translate(-wd / 2, 22)
    c.drawString(txt, 3, 5, font, fill("#000000", 110))  # soft drop
    ost = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=9); ost.setColor(col("#101018")); ost.setStrokeJoin(skia.Paint.kRound_Join)
    c.drawString(txt, 0, 0, font, ost)
    c.drawString(txt, 0, 0, font, fill("#ff3b30" if red else "#ffffff"))
    c.restore()


def draw_card(c, t, tl, shot, wd, font_big, font_txt):
    SC.s_card(c, t, 0)
    d = shot["end"] - shot["start"]
    f = smooth(t / (d * 0.75))
    n = int(round(40 * f))
    pop = 1 + 0.18 * max(0.0, 1 - max(0.0, t - d * 0.75) / 0.1) ** 2 if t > d * 0.7 else 1
    s = str(n)
    wdth = font_big.measureText(s)
    c.save(); c.translate(360, 560); c.scale(pop, pop)
    ost = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=26); ost.setColor(col("#1b1b26")); ost.setStrokeJoin(skia.Paint.kRound_Join)
    c.drawString(s, -wdth / 2 + 6, 14, font_big, fill("#000000", 120))
    c.drawString(s, -wdth / 2, 0, font_big, ost)
    c.drawString(s, -wdth / 2, 0, font_big, fill("#ffffff"))
    c.restore()
    w2 = font_txt.measureText("SHIPS SAFE")
    ost2 = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=14); ost2.setColor(col("#1b1b26")); ost2.setStrokeJoin(skia.Paint.kRound_Join)
    c.drawString("SHIPS SAFE", 360 - w2 / 2, 700, font_txt, ost2)
    c.drawString("SHIPS SAFE", 360 - w2 / 2, 700, font_txt, fill("#ffe45e"))
    for i in range(5):  # little ships pop in one by one
        ti = 0.15 + i * 0.12
        if t > ti:
            sc_ = 0.2 * min(1.0, 0.6 + (t - ti) / 0.08) * (1 + 0.25 * max(0.0, 1 - (t - ti) / 0.1))
            SC.ship(c, 100 + i * 130, 1060, sc_, t, "merchant", night=0.0, seed=i, lit=False)


def draw_rain_overlay(c, t, a=1.0):
    SC.rain(c, t, 150, 0.25, int(95 * a), 46, 1900)


def render_frame(surface, tl, env, S, fonts, T):
    c = surface.getCanvas()
    sh = next(s for s in tl["shots"] if s["start"] <= T < s["end"]) if T < tl["duration"] else tl["shots"][-1]
    i = sh["i"]
    cfg = S[i]
    t = T - sh["start"]
    d = sh["end"] - sh["start"]
    c.clear(skia.ColorBLACK)
    e = env[min(int(T * FPS), len(env) - 1)]
    if cfg.get("card"):
        draw_card(c, t, tl, sh, tl["words"], fonts["big"], fonts["txt"])
    else:
        z, cx, cy, rot = cam_at(cfg["cam"], t / d, t, cfg["cam"].get("hit"))
        z *= 1 + 0.02 * max(0.0, 1 - t / 0.12) ** 2  # tiny punch-in on each cut
        c.save()
        c.translate(W / 2, H / 2); c.rotate(rot); c.scale(z, z); c.translate(-cx, -cy)
        if cfg.get("blur"):
            bp = skia.Paint(); bp.setImageFilter(skia.ImageFilters.Blur(cfg["blur"] * 1.2, cfg["blur"] * 1.2))
            c.saveLayer(None, bp)
            cfg["scene"](c, t)
            c.restore()
        else:
            cfg["scene"](c, t)
        for a in cfg["actors"]:  # ground shadow then character
            c.drawOval(skia.Rect.MakeXYWH(a.x - a.h * 0.28, a.y - a.h * 0.03, a.h * 0.56, a.h * 0.07), fill("#000000", 95, blur=a.h * 0.02))
            draw_character(c, a.spec, a.pose(t, T, e), a.x, a.y, a.h, a.flip, a.light)
        if cfg.get("bolt") is not None and t >= cfg["bolt"]:
            SC.bolt(c, 250, 0, 4, max(0.0, math.exp(-(t - cfg["bolt"]) / 0.08)))
        c.restore()
        # screen-space: rain, lightning flash, vignette
        if cfg.get("rain"):
            draw_rain_overlay(c, T, 1.0)
        fl = SC.flash_val(t, cfg.get("flash", []))
        if fl > 0:
            c.drawRect(skia.Rect.MakeWH(W, H), fill("#dfe9ff", int(150 * fl), blend=skia.BlendMode.kScreen))
        SC.vignette(c, 120)
    # captions (one word at a time, from the aligned voice)
    wd = tl["words"]
    for k, w in enumerate(wd):
        s0 = w["start"] if k > 0 else 0.0
        s1 = wd[k + 1]["start"] if k + 1 < len(wd) else tl["duration"]
        if s0 <= T < s1:
            draw_caption(c, w["word"].replace("'", "’"), T - s0, w["word"] in __import__("timeline").RED_WORDS, fonts["cap"])
            break


def main():
    argv = sys.argv[1:]
    still = None
    if argv and argv[0] == "--still":
        still, out_png = float(argv[1]), argv[2]; audio_dir = argv[3] if len(argv) > 3 else "/home/claude/build/out"
    else:
        audio_dir, out = argv[0], argv[1]
    tl, env = load(audio_dir)
    S = make_shots(tl)
    fonts = dict(cap=skia.Font(skia.Typeface.MakeFromFile(FONT), 54), big=skia.Font(skia.Typeface.MakeFromFile(FONT), 330), txt=skia.Font(skia.Typeface.MakeFromFile(FONT), 78))
    surface = skia.Surface(W, H)
    if still is not None:
        render_frame(surface, tl, env, S, fonts, still)
        img = surface.makeImageSnapshot()
        img.save(out_png, skia.kPNG)
        return
    n = int(round(tl["duration"] * FPS))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", f"{audio_dir}/mix_final.wav", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-shortest", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(n):
        render_frame(surface, tl, env, S, fonts, min(f / FPS, tl["duration"] - 1e-3))
        p.stdin.write(surface.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
    p.stdin.close(); p.wait()
    print("rendered", n, "frames")


if __name__ == "__main__":
    main()
