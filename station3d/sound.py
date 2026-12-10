# The station's own sound, made from nothing but numbers (no recordings): city hum, crowd murmur, birds, the fountain,
# the auto, the arrival chime, the express (rumble, rail joints, horn, brakes), tea sellers' bell, pigeons' wings.
# python3 sound.py out.wav
import sys, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR, DUR, T0 = 44100, 176.0, 12.0    # the film opens T0 seconds before the story clock starts (see path.js)
N = int(SR * DUR); T = np.arange(N) / SR - T0; rng = np.random.default_rng(7)
L, R = np.zeros(N), np.zeros(N)
def band(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def noise(n): return rng.standard_normal(n)
def curve(pts): t, v = zip(*pts); return np.interp(T, t, v)
def put(sig, at, gain=1.0, pan=0.0):
    i = int((at + T0) * SR)
    if i >= N or i < 0: return
    s = sig[:N - i] * gain; L[i:i + len(s)] += s * (1 - max(0, pan)); R[i:i + len(s)] += s * (1 + min(0, pan))
def bed(sig, env, gain, spread=True):
    global L, R
    L += sig * env * gain; R += (np.roll(sig, int(0.013 * SR)) if spread else sig) * env * gain
def env(n, a=0.01, r=0.1):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e

# city hum and traffic, louder outside the building
outside = curve([(0, 1), (16, 1), (24, .35), (36, .45), (54, .8), (86, .9), (110, .7), (125, 1), (164, .9)])
bed(band(noise(N), 60, 420) * (1 + .3 * np.sin(T * .7)), outside, .07)
# crowd: many short voiced syllables, not words
def voice():
    n = int(rng.uniform(.09, .22) * SR); t = np.arange(n) / SR; f = rng.uniform(110, 260) * (1 + rng.uniform(-.15, .15) * t / t[-1])
    ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 9))
    return band(x, rng.uniform(300, 700), rng.uniform(1100, 2600)) * np.sin(np.pi * t / t[-1])
crowd = curve([(0, .25), (12, .5), (20, 1), (32, .8), (36, 1), (52, 1), (58, .55), (66, .35), (86, .3), (96, .6), (112, .8), (122, .7), (134, .9), (142, .35), (164, .25)])
syll = [voice() for _ in range(260)]
for _ in range(int(DUR * 26)):
    at = rng.uniform(-T0, DUR - T0); put(syll[rng.integers(len(syll))], at, .022 * crowd[int((at + T0) * SR)], rng.uniform(-.8, .8))
bed(band(noise(N), 250, 900), crowd, .018)
# sparrows and mynas
birds = curve([(0, 1), (16, .8), (22, .15), (36, .25), (54, .7), (86, 1), (110, .5), (140, .6), (164, 1)])
for at in rng.uniform(-T0, DUR - T0 - 1, 180):
    f0 = rng.uniform(2600, 4600)
    for k in range(rng.integers(2, 5)):
        n = int(rng.uniform(.04, .09) * SR); t = np.arange(n) / SR; f = f0 + rng.uniform(-900, 1400) * t / t[-1]
        put(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) ** 2, at + k * .11, .028 * birds[int((at + T0) * SR)], rng.uniform(-.9, .9))
# crows
for at in (3.4, 9.1, 57.2, 81.0):
    for k in range(2):
        n = int(.22 * SR); t = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * (620 - 500 * t) * t)) + noise(n) * .8
        put(band(x, 600, 2200) * env(n, .02, .1), at + k * .34, .03, .4)
# fountain water as the camera passes it
bed(band(noise(N), 1800, 7000) * (1 + .4 * np.sin(T * 13) * np.sin(T * 7.3)), curve([(0, 0), (5, .2), (12, 1), (16, .6), (20, 0), (86, 0)]), .022)
# the auto: putt-putt that slows at the gate, idles, then goes
rate = np.interp(T, [0, 3, 6, 13.5, 16, 22, 86], [38, 32, 14, 14, 30, 40, 40])
putt = np.maximum(0, np.sin(2 * np.pi * np.cumsum(rate) / SR)) ** 8
bed(band(noise(N) * putt + putt * .6, 80, 900), curve([(0, .15), (4, .8), (6, .6), (13.5, .5), (16, .8), (22, 0), (86, 0)]), .16, False)
# horns in the road traffic
def tone(freqs, d, a=.02, r=.12):
    n = int(d * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .2 * np.sin(6 * np.pi * f * t) for f in freqs) / len(freqs) * env(n, a, r)
for at, f, p in ((2.1, 440, -.6), (2.35, 440, -.6), (8.7, 390, .7), (15.2, 520, -.4), (78.5, 420, .5)):
    put(tone([f, f * 1.26], .18), at, .035, p)
# platform chime before announcements
for at in (21.0, 41.0):
    for k, f in enumerate((659, 880, 587)):
        n = int(1.4 * SR); t = np.arange(n) / SR
        put((np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)) * np.exp(-t * 3) * env(n, .005, .2), at + k * .42, .09)
# the express: rumble and rail joints follow its speed (in at 31 s, out from 64 s)
speed = np.where(T < 31, 12 * np.clip((31 - T) / 20, 0, 1), np.where(T < 64, 0, np.minimum(14, .84 * (T - 64))))
near = curve([(0, 0), (14, .15), (27, .7), (31, 1), (36, .8), (62, .8), (68, 1), (76, .5), (86, .15), (95, 0)])
moving = np.clip(speed / 5, 0, 1)
bed(band(noise(N), 35, 260), near * moving, .22)
bed(band(noise(N), 500, 1800), near * moving, .035)
pos = np.cumsum(speed) / SR
def clack():
    n = int(.09 * SR); t = np.arange(n) / SR
    return (band(noise(n), 200, 2400) + np.sin(2 * np.pi * 95 * t) * 1.2) * np.exp(-t * 55)
for off in (0, 1.45, 9.0, 10.45):          # two pairs of wheels to a coach
    marks = np.searchsorted(pos, np.arange(off + 1, pos[-1], 18.0))
    for i in marks:
        if i < N: put(clack(), i / SR, .13 * near[i] * min(1, .35 + speed[i] / 8))
# the goods train and the second express on the far side
far = curve([(0, 0), (80, 0), (90, .8), (96, 1), (104, .6), (112, .15), (122, .4), (130, 0)])
bed(band(noise(N), 30, 200), far, .17); bed(band(noise(N), 400, 1500), far, .025)
for at in np.arange(86, 108, 1.15):
    for off in (0, .17): put(clack(), at + off, .07 * far[int((at + T0) * SR)], -.3)
# the metro: an electric whine that rises as it leaves and falls as it comes in, and its door chime
for s0, g in ((38, .25), (74, .35), (110, 1.0), (136, .5), (146, .35)):
    n = int(14 * SR); t = np.arange(n) / SR - 7; sp = np.clip((np.abs(t) - 2) / 5, 0, 1); f = 180 + 520 * sp; ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(5.03 * ph)) * np.clip(sp * 3, 0, 1) * np.clip(1.3 - sp, 0, 1)
    put((x * .5 + band(noise(n), 200, 1400) * np.clip(sp * 2, 0, 1) * (1 - sp * .6)) * env(n, 1.5, 1.5), s0 - 7, .06 * g, .3)
    for k, f2 in enumerate((988, 784)):
        m = int(.5 * SR); tt = np.arange(m) / SR; put(np.sin(2 * np.pi * f2 * tt) * np.exp(-tt * 5) * env(m, .005, .1), s0 - 1.5 + k * .28, .05 * g, .2)
# the bus station: idling engines, horns, air brakes, the conductor's bell
bus = curve([(0, 0), (116, 0), (123, 1), (137, 1), (144, .25), (164, .12)])
idle = 1 + .6 * np.sin(2 * np.pi * 23 * T) * np.sin(2 * np.pi * 7.5 * T)
bed(band(noise(N), 45, 240) * idle, bus, .09)
for at, f, p in ((124.5, 233, .4), (125.0, 233, .4), (130.2, 196, -.5), (137.8, 262, .3), (143, 440, .6)):
    put(tone([f, f * 1.5], .3), at, .06, p)
for at in (132.2, 135.6, 136.4):
    n = int(.8 * SR); put(band(noise(n), 2000, 9000) * env(n, .02, .6), at, .04, .3)
for at in (123.6, 128.4, 135.0):
    for k in range(3):
        n = int(.4 * SR); t = np.arange(n) / SR; put((np.sin(2 * np.pi * 1760 * t) + .5 * np.sin(2 * np.pi * 4270 * t)) * np.exp(-t * 12), at + k * .16, .035, -.3)
# arrival chime and horns for platforms 4 and 5
for k, f in enumerate((659, 880, 587)):
    n = int(1.4 * SR); t = np.arange(n) / SR; put((np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)) * np.exp(-t * 3) * env(n, .005, .2), 88.5 + k * .42, .08)
for at, d, g in ((91.0, 1.3, .09), (99.0, .8, .05), (121.2, .6, .05)):
    put(tone([277, 330, 415], d, .08, .3), at, g, -.4)
# wind high over the city, at the start and the end
bed(band(noise(N), 150, 700) * (1 + .35 * np.sin(T * .9)), curve([(-12, 1), (-4, .6), (2, 0), (138, 0), (146, .7), (164, 1)]), .05)
# brakes squeal, air hiss, horn, guard's whistle
n = int(3.4 * SR); t = np.arange(n) / SR
put((np.sin(2 * np.pi * (2900 - 120 * t) * t) * .5 + band(noise(n), 2500, 5200)) * env(n, 1.2, 1.0), 27.4, .018)
for at in (31.0, 32.1, 62.6):
    n = int(.9 * SR); put(band(noise(n), 2000, 9000) * env(n, .02, .7), at, .045)
for at, d in ((17.0, 1.3), (28.0, .8), (63.0, .5), (63.8, 1.5)):
    put(tone([311, 370, 466], d, .08, .3), at, .11 if at > 20 else .05)
n = int(.7 * SR); t = np.arange(n) / SR
put(np.sin(2 * np.pi * 2350 * t + 3 * np.sin(2 * np.pi * 32 * t)) * env(n, .02, .08), 61.8, .06, .2)
# tea seller's glass clink while the train waits
for at in np.arange(34.5, 60, 2.7):
    for k in range(2):
        n = int(.35 * SR); t = np.arange(n) / SR
        put((np.sin(2 * np.pi * 3320 * t) + .6 * np.sin(2 * np.pi * 5110 * t)) * np.exp(-t * 16), at + k * .13 + rng.uniform(0, .3), .022, rng.uniform(-.4, .4))
# pigeons' wings
def flap():
    n = int(.045 * SR); return band(noise(n), 900, 4500) * np.hanning(n)
for t0 in (10.2, 27.5, 29.5):
    for k in range(70):
        u = rng.uniform(0, 1.8); put(flap(), t0 + u, .06 * (1 - u / 2), rng.uniform(-.6, .6))
# the plane, far away
bed(band(noise(N), 90, 600), curve([(0, 0), (52, 0), (62, 1), (74, 0), (86, 0)]), .035)

fade = np.clip((T + T0) / .8, 0, 1) * np.clip((DUR - T0 - T) / 1.5, 0, 1)
S = np.stack([L * fade, R * fade], 1); S /= np.abs(S).max() / .85
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'sound.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((S * 32767).astype('<i2').tobytes())
