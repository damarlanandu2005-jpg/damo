# synthesized sound effects placed on the story timeline (no voice). Reads times.json written from the page.
import numpy as np, wave, json
T_ = json.load(open('times.json'))
W, LN, DUR = T_['words'], T_['lines'], T_['duration']
SR = 44100
rng = np.random.default_rng(11)
mix = np.zeros(int(SR * (DUR + 3)))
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
def bare(w): return ''.join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, word): return next(w['start'] for w in W if w['line'] == line - 1 and bare(w['text']) == word)
def L(i, u=0): return LN[i - 1]['start'] + u
def buzz(d, f=190, wob=7):
    t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.06 * np.sin(2 * np.pi * wob * t) + 0.03 * np.sin(2 * np.pi * 2.3 * t))) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 7)); return fade(s * (0.75 + 0.25 * np.sin(2 * np.pi * 23 * t)) / 2.2, 0.08, 0.15)
def drop(f0=900): t = T(0.12); return np.sin(2 * np.pi * (f0 * t - 2400 * t * t)) * np.exp(-t * 30)
def ha(f, g=1):                      # a cartoon laugh made of little "ha" tones
    t = T(0.11); s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in [(1, 1), (2, 0.6), (3, 0.45), (4, 0.2)]); return s * np.sin(np.pi * t / 0.11) ** 2 * g / 2
def laugh(start, n, f, gap=0.17, g=0.1):
    for i in range(n): put(start + i * gap, ha(f * (1 - 0.025 * i)), g)
step = lambda: noise(0.07, 100, 900) * np.exp(-T(0.07) * 60)
thud = lambda: tone([(62, 1), (93, 0.6), (131, 0.3)], 0.6, 8) + np.pad(noise(0.1, 100, 2500) * np.exp(-T(0.1) * 40), (0, int(SR * 0.6) - int(SR * 0.1))) * 0.7
ding = lambda f: tone([(f, 1), (f * 1.5, 0.5), (f * 2.76, 0.25)], 0.8, 6)
def wind(a, b, g): put(a, fade(noise(b - a, 120, 700) * (0.7 + 0.3 * np.sin(T(b - a) * 1.7)), 0.4, 0.4), g)
def crickets(a, b):
    for x in np.arange(a, b, 0.62):
        for k in range(3): put(x + k * 0.07, tone([(4300, 1)], 0.04, 50), 0.035)

wind(0, L(8), 0.035)
# honey dripping, then the town laughing
for x in np.arange(0.1, 5.4, 0.59): put(x, drop(), 0.16)
for s, n, f in [(2.3, 6, 330), (2.6, 5, 460), (3.0, 7, 250), (3.4, 5, 540), (4.1, 6, 380)]: laugh(s, n, f, g=0.09)
laugh(L(2, 0.2), 7, 220, 0.15, 0.17)
# a pat on the box wakes a faint buzz
for k in range(3): put(L(3, 0.35 + k * 0.24), thud(), 0.1)
put(L(3, 0.8), buzz(0.9), 0.07)
# poster
put(L(4, 2.15), tone([(196, 1), (233, 0.8), (294, 0.5)], 1.6, 2.2), 0.14)
# the lock lands
put(at(5, 'lock'), thud(), 0.75); put(at(5, 'lock') + 0.02, ding(310), 0.12)
# guards march in
for k, x in enumerate(np.arange(L(6, 0.05), L(6, 1.55), 0.19)): put(x, step(), 0.3); put(x + 0.03, step(), 0.18)
put(L(6, 1.9), noise(0.1, 600, 4000) * np.exp(-T(0.1) * 40), 0.2)
# the dog barks
def bark(): t = T(0.17); f = 330 - 700 * t; return (np.sign(np.sin(2 * np.pi * f * t)) * 0.35 + noise(0.17, 300, 1600) * 0.8) * np.sin(np.pi * t / 0.17)
for x in [at(7, 'meanest'), at(7, 'meanest') + 0.3, at(7, 'county'), at(7, 'county') + 0.24]: put(x, bark(), 0.26)
# asleep
for x in [L(8, 0.5), L(8, 1.9)]: put(x, fade(noise(0.8, 90, 450) * (0.6 + 0.4 * np.sin(T(0.8) * 190)), 0.3, 0.3), 0.14)
crickets(L(8, 1.0), L(11))
# fuse, then the blast
boom = T_['boom']
put(L(9, 0.3), fade(noise(boom - L(9, 0.3), 3000, 9000) * (rng.random(len(noise(boom - L(9, 0.3), 3000, 9000))) ** 3), 0.1, 0.05), 0.35)
put(boom, noise(1.5, 30, 600) * np.exp(-T(1.5) * 3.2), 1.0); put(boom, noise(0.5, 400, 6000) * np.exp(-T(0.5) * 11), 0.55); put(boom, tone([(48, 1), (71, 0.5)], 1.2, 3), 0.6)
for k in range(14): put(boom + 0.35 + rng.random() * 0.8, tone([(700 + rng.random() * 900, 1)], 0.05, 70), 0.09)
# snoring guards
for k in range(2):
    x = T_['snore'] + 0.2 + k * 0.95
    put(x, fade(noise(0.55, 70, 380) * (0.55 + 0.45 * np.sign(np.sin(T(0.55) * 175))), 0.2, 0.1), 0.3); put(x + 0.62, tone([(1200, 1)], 0.25, 9), 0.04)
# one sausage: chomps and a happy dog
d = T_['dog']
for k in range(5): put(d + 1.0 + k * 0.27, noise(0.08, 200, 2200) * np.exp(-T(0.08) * 45), 0.3)
put(d + 2.45, tone([(620, 1), (930, 0.3)], 0.2, 14), 0.15)
# grab, hop on, pump away
for x in np.arange(L(10, 0.1), L(10, 1.4), 0.2): put(x, step(), 0.26)
put(L(10, 1.5), thud(), 0.28)
x, gap = L(10, 1.75), 0.42
while x < L(11):
    k = (x - L(10, 1.75)) / (L(11) - L(10, 1.75))
    put(x, tone([(520, 1), (830, 0.6)], 0.07, 55), 0.18 * (1 - 0.7 * k)); put(x + 0.09, noise(0.08, 90, 1200) * np.exp(-T(0.08) * 45), 0.35 * (1 - 0.7 * k)); x += gap; gap = max(0.2, gap - 0.025)
# morning birds, shouting, the watch
def chirp(f): t = T(0.09); return np.sin(2 * np.pi * (f * t + 9000 * t * t)) * np.sin(np.pi * t / 0.09) ** 2
wind(L(11), L(15), 0.03)
for x, f in [(L(11, 0.2), 3100), (L(11, 0.36), 3500), (L(12, 0.15), 2900), (L(17, 0.1), 3200)]: put(x, chirp(f), 0.05)
for x in np.arange(L(12, 0.25), L(13), 0.5): put(x, noise(0.025, 3000, 9000) * np.exp(-T(0.025) * 200), 0.35); put(x + 0.25, noise(0.025, 2000, 6000) * np.exp(-T(0.025) * 200), 0.22)
# distant screaming, getting closer
def yell(f, d): t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.12 * np.sin(2 * np.pi * 8 * t))) / SR; return fade((np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph)) / 2, 0.06, 0.12)
for x, f, g in [(L(13, 0.4), 620, 0.05), (L(13, 1.0), 780, 0.07), (L(13, 1.6), 690, 0.1), (L(14, 0.2), 700, 0.15), (L(14, 0.8), 840, 0.14), (L(14, 1.7), 640, 0.12)]: put(x, yell(f, 0.55), g)
for x in np.arange(L(14, 0.1), at(14, 'locked'), 0.11): put(x, step(), 0.2)
put(L(13, 1.2), buzz(L(15) - L(13, 1.2), 200), 0.13); put(L(14), buzz(L(15) - L(14), 262, 11), 0.12)
slam = at(14, 'locked') + 0.4
put(slam, thud(), 0.6); put(slam, ding(430), 0.2)
# the memory: coins out, hive in, lid shut
swap = at(15, 'filled') - 0.2
for x in np.arange(L(15, 0.9), swap, 1.33): put(x, ding(1900), 0.07); put(x + 0.08, ding(2500), 0.05)
put(swap + 0.9, buzz(1.6, 175), 0.2); put(swap + 2.3, thud(), 0.3)
# the honey runs out
out = at(16, 'until') + 0.45
for x in np.arange(L(16, 0.1), out, 0.45): put(x, tone([(520, 1), (830, 0.6)], 0.07, 55), 0.1)
for x, f in [(L(16, 0.3), 900), (L(16, 1.0), 760), (L(16, 1.9), 640)]: put(x, drop(f), 0.2)
put(out - 1.3, buzz(1.3, 150, 4) * np.linspace(0.2, 1, len(T(1.3))), 0.18)
put(out, thud(), 0.35); put(out, buzz(L(17) - out, 240, 12), 0.34)
for x, f in [(out + 0.15, 760), (out + 0.35, 880)]: put(x, yell(f, 0.5), 0.12)
# the gold
tap = at(18, 'tapped') + 0.2
put(tap, tone([(180, 1), (260, 0.5)], 0.18, 20), 0.35); put(tap + 0.35, tone([(180, 1), (260, 0.5)], 0.18, 20), 0.35)
op = at(18, 'barrel') + 0.1
put(op, tone([(150, 1), (230, 0.6)], 0.2, 18), 0.3)
for i, f in enumerate([1047, 1319, 1568, 2093, 2637]): put(op + 0.2 + i * 0.09, ding(f), 0.09)
mem = at(18, 'one')
for x in np.arange(mem, at(18, 'twice') - 0.2, 0.23): put(x, step(), 0.22)
put(at(18, 'twice') + 0.2, ding(2093), 0.18); put(at(18, 'twice') + 0.34, ding(3136), 0.14)
laugh(at(18, 'twice') + 0.55, 1, 200)
mix = mix[:int(SR * DUR)]; mix = np.tanh(mix * 1.1); mix *= 0.8 / np.abs(mix).max()
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
