"""Code-generated music bed and SFX (numpy/scipy only, no samples, no downloads)."""
import numpy as np
import scipy.signal as ss

SR = 44100
RNG = np.random.default_rng(7)


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def env_ad(n, a, d, curve=3.0):
    """attack/decay envelope over n samples (a, d in seconds)."""
    t = np.arange(n) / SR
    att = np.clip(t / max(a, 1e-4), 0, 1)
    dec = np.exp(-curve * np.clip(t - a, 0, None) / max(d, 1e-4))
    return att * dec


def lp(x, fc, order=2):
    return ss.sosfilt(ss.butter(order, fc / (SR / 2), "low", output="sos"), x)


def hp(x, fc, order=2):
    return ss.sosfilt(ss.butter(order, fc / (SR / 2), "high", output="sos"), x)


def bp(x, f1, f2, order=2):
    return ss.sosfilt(ss.butter(order, [f1 / (SR / 2), min(f2, SR / 2 - 100) / (SR / 2)], "band", output="sos"), x)


def noise(n):
    return RNG.standard_normal(n)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


# ------------------------------------------------------------------ SFX
def whoosh(dur=0.35, f_start=400, f_end=5000, peak=0.9):
    n = int(dur * SR)
    x = noise(n)
    bands = np.geomspace(f_start, f_end, 7)
    out = np.zeros(n)
    t = np.linspace(0, 1, n)
    for i, fc in enumerate(bands):
        centre = (i + 0.5) / len(bands)
        g = np.exp(-((t - centre) ** 2) / (2 * 0.12 ** 2))
        out += bp(x, fc / 1.4, fc * 1.4) * g
    out *= np.sin(np.pi * t) ** 1.5
    return norm(out, peak)


def thunder(dur=2.6, peak=0.95):
    n = int(dur * SR)
    t = np.arange(n) / SR
    rumble = lp(np.cumsum(noise(n)) / 400, 140)  # brown-ish
    rumble = rumble / (np.max(np.abs(rumble)) + 1e-9)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * (3.0 * np.exp(-t / 1.2)) * t)
    env = np.minimum(t / 0.06, 1) * np.exp(-t / 0.9)
    crack = hp(noise(n), 1500) * np.exp(-t / 0.05) * 0.9
    return norm(rumble * mod * env + crack * 0.5, peak)


def clunk(peak=0.9):
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (60 + 90 * np.exp(-t / 0.04)) * t) * np.exp(-t / 0.12)
    click = bp(noise(n), 1500, 6000) * np.exp(-t / 0.008)
    ring = (np.sin(2 * np.pi * 710 * t) + 0.6 * np.sin(2 * np.pi * 1130 * t)) * np.exp(-t / 0.16) * 0.25
    return norm(body + click * 0.5 + ring, peak)


def powerdown(dur=0.9, peak=0.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 260 * np.exp(-t * 2.6) + 30
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sign(np.sin(3 * ph))
    return norm(x * np.exp(-t / 0.5), peak)


def boom(dur=1.3, peak=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (45 + 70 * np.exp(-t / 0.08)) * t) * np.exp(-t / 0.45)
    air = lp(noise(n), 800) * np.exp(-t / 0.25) * 0.5
    return norm(body + air, peak)


def pop(peak=0.7):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (500 + 1500 * t / 0.12) * t) * np.exp(-t / 0.03), peak)


def tick(peak=0.5):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return norm(bp(noise(n), 1800, 5000) * np.exp(-t / 0.004), peak)


def bell(peak=0.6, f=880):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d)
            for m, a, d in [(1, 1, 0.8), (2.76, 0.5, 0.5), (5.4, 0.3, 0.3), (8.9, 0.15, 0.2)])
    return norm(x, peak)


def creak(dur=0.7, peak=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 95 + 40 * np.sin(2 * np.pi * 2.1 * t) + 25 * t
    saw = ss.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    jitter = 0.6 + 0.4 * lp(noise(n), 30)
    x = bp(saw * jitter, 300, 1400)
    return norm(x * np.sin(np.pi * t / dur) ** 0.7, peak)


def crash(dur=1.4, peak=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = boom(dur, 0.9)[:n] * 0.8
    for _ in range(9):  # wood cracks
        s = int(RNG.uniform(0, 0.5) * SR)
        m = int(0.05 * SR)
        seg = bp(noise(m), 600, 4000) * np.exp(-np.arange(m) / SR / 0.012)
        x[s:s + m] += seg[: max(0, min(m, n - s))] * RNG.uniform(0.4, 0.9)
    x += lp(noise(n), 2500) * np.exp(-t / 0.5) * 0.35
    return norm(x, peak)


def drip(peak=0.3):
    n = int(0.15 * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (900 + 900 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.04), peak)


# ------------------------------------------------------------------ beds
def rain_bed(dur, level=0.5):
    n = int(dur * SR)
    x = bp(noise(n), 2500, 9000) * (0.7 + 0.3 * lp(noise(n), 3))
    return norm(x, level)


def wind_bed(dur, level=0.5):
    n = int(dur * SR)
    x = bp(noise(n), 120, 700) * (0.5 + 0.5 * np.abs(lp(noise(n), 0.6)) * 6)
    return norm(x, level)


def wave_bed(dur, level=0.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = lp(noise(n), 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t))
    return norm(x, level)


# ------------------------------------------------------------------ music
def midi_f(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def reverb(x, wet=0.25, rt=1.3):
    n = int(rt * SR)
    ir = noise(n) * np.exp(-np.arange(n) / SR / (rt / 4.5))
    ir = lp(ir, 5000)
    ir /= np.sqrt((ir ** 2).sum())
    w = ss.fftconvolve(x, ir)[: len(x)]
    return x * (1 - wet) + w * wet


def music_bed(dur, bpm=96, riser=None, hit_time=None):
    """Tense minor-key bed: pad + pulse bass + plucks + soft hats.
    riser=(t0,t1): noise riser; hit_time: low boom at this time (the last word)."""
    n = int(dur * SR)
    t = t_axis(dur)
    beat = 60.0 / bpm
    bar = 4 * beat
    # Am | F | C | G | Am | F | E | E   (midi chords, close voicing)
    prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [55, 60, 64]), (55, [55, 59, 62]),
            (57, [57, 60, 64]), (53, [53, 57, 60]), (52, [56, 59, 64]), (52, [56, 59, 64])]
    pad = np.zeros(n)
    bass = np.zeros(n)
    arp = np.zeros(n)
    hats = np.zeros(n)
    nbars = int(np.ceil(dur / bar))
    for b in range(nbars):
        root, notes = prog[b % len(prog)]
        s0 = int(b * bar * SR)
        s1 = min(n, int((b + 1) * bar * SR + 0.5 * SR))
        seg = np.arange(s1 - s0) / SR
        env = np.minimum(seg / 0.5, 1) * np.clip(1 - (seg - bar) / 0.5, 0, 1)
        for nt in notes:
            for det in (-0.12, 0.0, 0.1):
                f = midi_f(nt) * 2 ** (det / 12)
                pad[s0:s1] += ss.sawtooth(2 * np.pi * f * seg + RNG.uniform(0, 6)) * env * 0.12
        for k in range(4):  # bass pulses
            sb = s0 + int(k * beat * SR)
            m = min(int(beat * SR), n - sb)
            if m > 0:
                tt = np.arange(m) / SR
                bass[sb:sb + m] += np.sin(2 * np.pi * midi_f(root - 12) * tt) * np.exp(-tt / 0.28) * (1.0 if k % 2 == 0 else 0.6)
        pat = [0, 1, 2, 1, 2, 1, 0, 1]
        for k in range(8):  # eighth-note plucks
            sb = s0 + int(k * beat / 2 * SR)
            m = min(int(0.4 * SR), n - sb)
            if m > 0:
                tt = np.arange(m) / SR
                f = midi_f(notes[pat[k]] + 12)
                p = (np.sin(2 * np.pi * f * tt) + 0.4 * ss.sawtooth(2 * np.pi * f * tt)) * np.exp(-tt / 0.14)
                arp[sb:sb + m] += p * 0.5
            sh = s0 + int((k * beat / 2 + beat / 4) * SR)
            m = min(int(0.04 * SR), n - sh)
            if m > 0 and k % 2 == 1:
                hats[sh:sh + m] += hp(noise(m), 7000) * np.exp(-np.arange(m) / SR / 0.01) * 0.25
    pad = lp(pad, 900)
    pad *= 0.8 + 0.2 * np.sin(2 * np.pi * t / (bar * 2))
    arp_d = arp + 0.45 * np.concatenate([np.zeros(int(beat * 0.75 * SR)), arp])[:n]  # dotted-8th delay
    mus = reverb(pad * 0.9 + arp_d * 0.55, wet=0.3) + bass * 0.7 + hats * 0.5
    if riser:
        r0, r1 = riser
        s0, s1 = int(r0 * SR), min(n, int(r1 * SR))
        m = s1 - s0
        rn = noise(m)
        sweep = np.zeros(m)
        for i, fc in enumerate(np.geomspace(300, 7000, 6)):
            c = (i + 0.5) / 6
            g = np.exp(-((np.linspace(0, 1, m) - c) ** 2) / (2 * 0.18 ** 2))
            sweep += bp(rn, fc / 1.5, fc * 1.5) * g
        mus[s0:s1] += norm(sweep, 0.5) * np.linspace(0, 1, m) ** 2
        mus[s0:s1] *= 1.0  # keep
    if hit_time is not None:
        hb = boom(1.1, 0.9)
        s = int(hit_time * SR)
        m = min(len(hb), n - s)
        if m > 0:
            mus[s:s + m] += hb[:m] * 0.9
    return norm(mus, 0.8)


def to_stereo(x, width=0.0, pan=0.0):
    """pan -1..1; width adds a 12 ms Haas offset."""
    l = x * np.sqrt((1 - pan) / 2) * np.sqrt(2)
    r = x * np.sqrt((1 + pan) / 2) * np.sqrt(2)
    if width > 0:
        d = int(0.012 * SR)
        r = np.concatenate([np.zeros(d), r])[: len(x)] * (1 - width * 0.3) + r * width * 0.3
    return np.stack([l, r], 1)
