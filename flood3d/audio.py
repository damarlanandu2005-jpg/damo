# Synthesized sound effects and a quiet drone, placed on the same timeline as the picture. No voice here.
import numpy as np, wave, json
TL = json.load(open('/home/claude/beer/aud/timeline.json'))
LN = [[l['start'], l['end']] for l in TL['lines']]
WD = [(int(w['line'][1:]), w['word'], w['start']) for w in TL['words']]
DUR = round(TL['duration'] + 0.6, 2)
SR = 44100
rng = np.random.default_rng(1814)
mix = np.zeros(int(SR * (DUR + 3)))
def S(n): return 0 if n <= 1 else DUR if n > len(LN) else LN[n - 1][0] - 0.12
def at(n, w): return next(t for l, x, t in WD if l == n and (x == w or w in x))
def T(d): return np.arange(int(SR * d)) / SR
def put(t, s, g=1.0):
    i = max(0, int(t * SR)); mix[i:i + len(s)] += s[:len(mix) - i] * g
def noise(d, lo, hi):
    n = rng.standard_normal(int(SR * d)); f = np.fft.rfft(n); fr = np.fft.rfftfreq(len(n), 1 / SR); f[(fr < lo) | (fr > hi)] = 0
    s = np.fft.irfft(f, len(n)); return s / (np.abs(s).max() + 1e-9)
def tone(freqs, d, decay):
    t = T(d); s = sum(a * np.sin(2 * np.pi * f * t) for f, a in freqs) * np.exp(-t * decay); s[:80] *= np.linspace(0, 1, 80); return s
def fade(s, a=0.05, b=0.1):
    n, m = int(SR * a), int(SR * b); s = s.copy(); s[:n] *= np.linspace(0, 1, n); s[-m:] *= np.linspace(1, 0, m); return s
thud = lambda: tone([(62, 1), (93, 0.6), (131, 0.3)], 0.6, 8) + np.pad(noise(0.1, 100, 2500) * np.exp(-T(0.1) * 40), (0, int(SR * 0.6) - int(SR * 0.1))) * 0.7
step = lambda: noise(0.07, 100, 900) * np.exp(-T(0.07) * 60)
ding = lambda f: tone([(f, 1), (f * 1.5, 0.5), (f * 2.76, 0.25)], 0.8, 6)
def drop(f0=900): t = T(0.12); return np.sin(2 * np.pi * (f0 * t - 2400 * t * t)) * np.exp(-t * 30)
def surge(a, b, g, rise=0.5, tail=0.3):        # moving liquid: a deep rumble, a wet hiss and bubbles
    d = b - a; t = T(d)
    s = noise(d, 35, 260) * (0.8 + 0.2 * np.sin(t * 9)) + noise(d, 500, 2600) * 0.28 * (0.6 + 0.4 * np.sin(t * 14 + 1))
    put(a, fade(s, min(rise, d * 0.6), min(tail, d * 0.35)), g)
    for x in np.arange(a + 0.1, b - 0.15, 0.09): put(x + rng.random() * 0.06, drop(350 + rng.random() * 600), g * 0.22 * rng.random())
def creak(t0, d, f, g):
    t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.25 * np.sin(2 * np.pi * 3.1 * t))) / SR
    put(t0, fade(np.sign(np.sin(ph)) * (rng.random(len(t)) ** 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t) ** 2), 0.05, 0.1), g)
def crash(t0, g=1.0):
    put(t0, noise(1.6, 30, 600) * np.exp(-T(1.6) * 3.0), g); put(t0, noise(0.5, 400, 6000) * np.exp(-T(0.5) * 11), g * 0.55); put(t0, tone([(48, 1), (71, 0.5)], 1.2, 3), g * 0.6)
    for k in range(18): put(t0 + 0.12 + rng.random() * 0.9, tone([(160 + rng.random() * 500, 1)], 0.09, 45) + np.pad(noise(0.02, 800, 5000), (0, int(SR * 0.09) - int(SR * 0.02))), g * 0.16)
def pad(a, b, notes, g):
    d = b - a; t = T(d); s = sum(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.004 * t) + 0.12 * np.sin(4 * np.pi * f * t) for f in notes) / len(notes)
    put(a, fade(s * (0.85 + 0.15 * np.sin(2 * np.pi * 0.21 * t)), min(1.2, d * 0.3), min(1.2, d * 0.3)), g)

# quiet drone under each part of the story
pad(0, S(4), [55, 82.4, 98], 0.07)
pad(S(4), at(10, 'exploded'), [73.4, 110, 146.8], 0.045)
pad(S(11), S(15), [55, 65.4, 82.4], 0.06)
pad(S(15), S(17), [146.8, 174.6, 220], 0.055)
pad(S(17), S(19), [98, 123.5, 146.8], 0.04)
pad(S(19), DUR, [110, 130.8, 164.8], 0.055)

# 1-3: the wave coming, people running, the tankard, the crash into the screen
surge(0, at(3, 'killed') + 0.4, 0.2, rise=2.5)
for x in np.arange(0.1, S(3), 0.14): put(x + rng.random() * 0.03, step(), 0.1)
put(at(3, 'beer') - 0.05, drop(520), 0.3); put(at(3, 'beer') + 0.02, tone([(190, 1), (410, 0.4)], 0.3, 14), 0.25)
surge(at(3, 'killed') - 0.1, S(4) + 0.2, 0.55, rise=0.5, tail=0.15); put(S(4) - 0.3, thud(), 0.5)
# 4-5: brewery, barrels arriving
for k in range(14): put(S(5) + 0.18 + k * 0.19, tone([(130 + (k % 4) * 17, 1), (260, 0.35)], 0.16, 24), 0.16)
# 6: the ring slips
slip = at(6, 'iron') - 0.1
creak(slip - 0.35, 0.4, 240, 0.16); put(slip + 0.3, ding(520), 0.2); put(slip + 0.3, thud(), 0.18)
# 7: chalk marks; 8: quill
for w in ['rings', 'two', 'three']: put(at(7, w), noise(0.14, 2000, 7000) * np.exp(-T(0.14) * 18), 0.1)
for x in np.arange(at(8, 'write'), S(9), 0.13): put(x, noise(0.07, 2500, 8000) * np.exp(-T(0.07) * 40), 0.05)
# 9: clock racing, timber groaning
x, gap = S(9) + 0.15, 0.2
while x < at(10, 'exploded'):
    put(x, noise(0.02, 2000, 7000) * np.exp(-T(0.02) * 220), 0.24); x += gap; gap = max(0.07, gap * 0.9)
creak(S(9) + 0.7, 0.8, 140, 0.15); creak(S(10), max(0.3, at(10, 'exploded') - S(10)), 190, 0.22)
# 10-11: the vat bursts, then the other containers
boom = at(10, 'exploded') + 0.02
crash(boom, 0.95); surge(boom, S(12), 0.34, rise=0.15, tail=0.4)
put(boom + 0.2, ding(260), 0.12); put(boom + 0.5, ding(340), 0.09)
crash(at(11, 'broke') + 0.15, 0.6)
# 12-13: spurts, the wall gives way, houses fall
burst = at(12, 'smashed') - 0.1
surge(S(12), burst, 0.12, rise=0.8, tail=0.05)
for x in np.arange(S(12) + 0.2, burst - 0.1, 0.28): creak(x, 0.22, 90 + rng.random() * 60, 0.1)
crash(burst, 0.9); surge(burst, S(14), 0.34, rise=0.2, tail=0.4)
creak(S(13) + 0.6, 0.7, 110, 0.18); crash(S(13) + 1.3, 0.45)
# 14: the room, cups rattling, water against the window, candle out
surge(S(14), S(15), 0.22, rise=1.6, tail=0.12)
for x in np.arange(S(14) + 0.5, S(15) - 0.5, 0.09): put(x + rng.random() * 0.04, tone([(2300 + rng.random() * 600, 1)], 0.05, 70), 0.025 + 0.04 * (x - S(14)) / (S(15) - S(14)))
put(S(15) - 0.5, noise(0.4, 500, 3000) * np.exp(-T(0.4) * 9), 0.12)
# 15: one soft bell note for each of the eight candles
for k in range(8):
    x = S(15) + 0.1 + (at(15, 'died') + 0.55 - S(15) - 0.1) * k / 7
    put(x, tone([(523.3, 1), (1046.6, 0.25)], 1.4, 3), 0.07)
# 16: the gavel
hit = at(16, 'accident') + 0.15
for d, g in [(0, 0.6), (0.24, 0.35)]: put(hit + d, tone([(210, 1), (340, 0.6), (90, 0.8)], 0.3, 18) + np.pad(noise(0.03, 900, 5000), (0, int(SR * 0.3) - int(SR * 0.03))), g)
# 17: coins leaving
out = at(17, 'paid')
for k in range(24): put(out + k * 0.05, ding(1700 + rng.random() * 900), 0.028)
# 18: the sack handed over, clapping
give = at(18, 'money') + 0.1
put(give, thud(), 0.2); put(give + 0.05, ding(1900), 0.07)
for x in np.arange(give + 0.1, S(19) - 0.1, 0.035): put(x + rng.random() * 0.02, noise(0.02, 800, 4000) * np.exp(-T(0.02) * 180), 0.07 * rng.random())
# 19: wind over the ruins
put(S(19), fade(noise(S(20) - S(19), 150, 800) * (0.7 + 0.3 * np.sin(T(S(20) - S(19)) * 1.6)), 0.4, 0.4), 0.07)
# 20: coins raining onto the desk
for k in range(34): put(S(20) + 0.3 + k * 0.05 + rng.random() * 0.03, ding(1500 + rng.random() * 1400), 0.035)
# 21-22: wind, one last coin
put(S(21), fade(noise(DUR - S(21), 150, 700) * (0.7 + 0.3 * np.sin(T(DUR - S(21)) * 1.3)), 0.5, 0.8), 0.06)
put(at(22, 'back') + 0.25, ding(2093), 0.2); put(at(22, 'back') + 0.4, ding(3136), 0.13)

mix = mix[:int(SR * DUR)]; mix = np.tanh(mix * 1.1); mix *= 0.8 / np.abs(mix).max()
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('sfx', round(DUR, 2))
