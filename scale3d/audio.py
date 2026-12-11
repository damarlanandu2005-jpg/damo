"""Sound bed for scale3d (no voice, no whoosh, no outside clips): all synthesised here. A light original tune, the machine's ding,
boings, an elephant call, cash, a record scratch, laughs, applause, a chair crash, a dun-dun, a sad trombone and the bell.
Times come from script.js.  python3 audio.py  ->  out/bed.wav (44.1 kHz mono). Mix with the voice: see NOTES.md."""
import json, subprocess, wave, os
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[0],cue:s.CUE};for(let n=1;n<=26;n++)o.S.push(s.S(n));console.log(JSON.stringify(o))})"""], capture_output=True, text=True, check=True).stdout)
DUR, S, C = T['dur'] + 0.2, T['S'], T['cue']
rng = np.random.default_rng(11)
n = int(DUR * SR); t = np.arange(n) / SR
mix = np.zeros(n)
def add(x, at, g=1.0):
    i = int(at * SR); j = min(n, i + len(x))
    if i < n and j > i: mix[i:j] += x[:j - i] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def hp(x, k): return x - lp(x, k)
def win(a, b, f=0.4): return np.clip(np.minimum((t - a) / f, (b - t) / f), 0, 1)
def tone(f, dur, kind='sin', dec=3.0, a=0.005):
    x = np.arange(int(dur * SR)) / SR; y = np.sin(2 * np.pi * f * x) if kind == 'sin' else 2 * np.abs(2 * ((f * x) % 1) - 1) - 1
    e = np.minimum(1, x / a) * np.exp(-x * dec); e[-200:] *= np.linspace(1, 0, 200); return y * e
def noise(dur, k=1): return lp(rng.standard_normal(int(dur * SR)), k)
def click(at_, g=0.25): add(hp(rng.standard_normal(int(0.02 * SR)), 2) * np.exp(-np.arange(int(0.02 * SR)) / SR * 300) * g, at_)
def thud(at_, g, f=60):
    x = np.arange(int(0.6 * SR)) / SR; add((np.sin(2 * np.pi * np.cumsum(f + 80 * np.exp(-x * 20)) / SR) * np.exp(-x * 9) + lp(rng.standard_normal(len(x)), 20) * np.exp(-x * 14) * 2.0) * g, at_)
def brass(f, at_, dur, g):
    x = np.arange(int(dur * SR)) / SR; y = sum(np.sin(2 * np.pi * f * h * x) / h ** 0.9 for h in range(1, 8))
    add(np.tanh(y * 1.5) * np.minimum(1, x / 0.03) * np.exp(-x * 1.5) * g, at_)
def steps(a, b, d=0.4, g=0.6):
    for s0 in np.arange(a, b, d): add(noise(0.07, 25) * np.hanning(int(0.07 * SR)) * g, s0)
def bells(at_, g=1.0):   # a small cluster of anklet bells: bright, slightly detuned, quick decay
    for k in range(5):
        f = 3200 + rng.uniform(-500, 900); x = np.arange(int(0.35 * SR)) / SR
        add((np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.76 * x)) * np.exp(-x * 14) * 0.03 * g, at_ + k * 0.018 + rng.uniform(0, 0.01))

def ha(at_, f0, g):
    d = 0.16; x = np.arange(int(d * SR)) / SR; src = np.sign(np.sin(2 * np.pi * f0 * (1 - 0.15 * x / d) * x)) * 0.5 + lp(rng.standard_normal(len(x)), 2) * 0.6
    y = sum(np.convolve(src, np.sin(2 * np.pi * fm * np.arange(80) / SR) * np.exp(-np.arange(80) / SR * bw), 'same') for fm, bw in [(750, 800), (1200, 900), (2500, 1200)])
    add(y / (np.abs(y).max() + 1e-6) * np.hanning(len(x)) * g, at_)

def ding(at_, g=1.0): add(tone(1568, 1.0, dec=4) * 0.11 * g, at_); add(tone(3136, 0.6, dec=7) * 0.035 * g, at_ + 0.01)
def pop(at_): add(tone(660, 0.12, dec=30) * 0.11, at_); add(tone(990, 0.08, dec=40) * 0.05, at_)
def boing(at_, f0=220, g=0.14, d=0.5):
    x = np.arange(int(d * SR)) / SR; f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * x) * np.exp(-x * 6)) * (1 + x * 0.6)
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7) * g, at_)
def slide(at_, f0, f1, d, g=0.1):
    x = np.arange(int(d * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (x / d)) / SR) * np.hanning(len(x)) * g, at_)
def cash(at_):
    for k, f in enumerate([2093, 2637, 3136]): add(tone(f, 0.5, dec=9) * 0.06, at_ + k * 0.07)
    for k in range(14): add(hp(rng.standard_normal(int(0.03 * SR)), 2) * np.exp(-np.arange(int(0.03 * SR)) / SR * 140) * 0.06, at_ + 0.2 + k * 0.035)
def trumpet(at_):   # an elephant call: a bright, wobbling horn that rises then falls
    d = 1.2; x = np.arange(int(d * SR)) / SR; f = np.interp(x, [0, 0.25, 0.8, 1.2], [300, 640, 560, 360]) * (1 + 0.04 * np.sin(2 * np.pi * 11 * x))
    ph = np.cumsum(f) / SR; y = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 9)); add(np.tanh(y * 1.6) * np.minimum(1, x / 0.06) * np.clip((d - x) / 0.3, 0, 1) * 0.13, at_)
def scratch(at_):   # a record scratch: two quick strokes of filtered noise with a moving pitch
    for k, d in enumerate([0.14, 0.2]):
        x = np.arange(int(d * SR)) / SR; f = 600 + 1400 * np.sin(np.pi * x / d)
        add((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + lp(rng.standard_normal(len(x)), 3)) * np.hanning(len(x)) * 0.13, at_ + k * 0.17)
def laughs(at_, n=6, g=0.03):
    for p in range(n):
        f0 = rng.uniform(150, 320); s0 = at_ + rng.uniform(0, 0.35)
        for k in range(int(rng.integers(3, 6))): ha(s0 + k * rng.uniform(0.17, 0.22), f0, g)
def clap(a, b, n):
    for k in range(n): add(hp(rng.standard_normal(int(0.03 * SR)), 2) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120) * 0.075, rng.uniform(a, b))
def trombone(at_):   # wah, wah, waaah
    for k, (f, d) in enumerate([(233, 0.28), (220, 0.28), (196, 0.8)]):
        x = np.arange(int(d * SR)) / SR; ph = np.cumsum(f * (1 + 0.015 * np.sin(2 * np.pi * 6 * x))) / SR; y = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 7))
        add(y * np.minimum(1, x / 0.04) * np.clip((d - x) / 0.08, 0, 1) * 0.07, at_ + k * 0.32)
def crash(at_):
    thud(at_, 0.8, 55); add(hp(rng.standard_normal(int(0.5 * SR)), 3) * np.exp(-np.arange(int(0.5 * SR)) / SR * 12) * 0.28, at_)
    for k in range(7): click(at_ + 0.05 + rng.uniform(0, 0.4), 0.35)

# headline pops
for n in [1, 2, 4, 7, 11, 12, 14, 16, 20, 24, 25]: pop(S[n] + 0.15)
# 1-3: the hook, anyone is 60, the elephant
cash(S[1] + 0.2); ding(S[2] + 0.1, 0.7)
for k in range(3): boing(S[2] + k * (S[3] - S[2]) / 3 + 0.02, 200 + k * 70, 0.1); ding(S[2] + k * (S[3] - S[2]) / 3 + 0.2, 0.8)
steps(S[3], S[3] + 0.6, 0.18, 1.2); thud(S[3] + 0.6, 0.6); trumpet(S[3] + 0.65); ding(S[3] + 1.9)
# 4-6: the shop
steps(S[4] + 0.1, S[4] + 2.4, 0.4, 0.6); add(tone(1568, 0.8, dec=5) * 0.07, S[6] + 0.45); add(tone(2349, 0.8, dec=5) * 0.05, S[6] + 0.55); ding(C['q6'][0] + 1.2, 0.8)
# 7-11: business
thud(S[7] + (S[8] - S[7]) * 0.3, 0.3, 90); steps(C['step8'] - 0.3, C['step8'] + 0.3, 0.2, 0.7); thud(C['step8'] + 0.3, 0.5); ding(C['see8'] - 0.2); cash(C['give8'] + 0.4)
boing(S[9] + 0.15); laughs(S[9] + 0.1, 5, 0.025)
boing(C['thin'] + 0.3, 330); ding(C['thin'] + 0.7); pop(C['sweets']); slide(C['sweets'] + 0.1, 500, 1100, 0.4, 0.07)
cash(C['twenty']); pop(C['twenty'] - 0.2)
# 12-15: the broker
steps(S[12] + 0.1, C['q12'][0] - 0.2, 0.34, 0.6); slide(C['kg110'], 420, 90, 0.7, 0.13); add(tone(1568, 0.7, dec=6) * 0.07, C['q13'][0])
steps(C['step14'] - 0.5, C['step14'], 0.2, 0.7); ding(C['sixty14'])
for i, f in enumerate([523.3, 659.3, 784.0, 1046.5]): brass(f, C['fix'] + i * 0.11, 0.45 if i < 3 else 0.9, 0.05)
clap(C['fix'] + 0.2, S[15], 45); scratch(S[15] + 0.05); laughs(S[16] - 0.8, 5)
# 16-19: the chair and the collar
crash(C['crash']); trombone(S[17] - 0.7)
for i, f in enumerate([98.0, 92.5]): brass(f, C['grab'] + i * 0.45, 0.4 if i == 0 else 1.1, 0.08)
thud(S[18] + 0.05, 0.6); brass(87.3, S[18] + 0.05, 1.5, 0.08); brass(130.8, S[18] + 0.05, 1.5, 0.05)
for k in range(int((C['sixty20'] - S[19]) / 0.62)): add(tone(70, 0.25, dec=10) * 0.1, S[19] + 0.2 + k * 0.62)
# 20-23: 60 again
steps(C['step20'] - 0.3, C['step20'] + 0.3, 0.2, 0.7); thud(C['step20'] + 0.25, 0.5); ding(C['sixty20']); scratch(S[21] + 0.02); laughs(C['q21'][1] - 0.3, 6); cash(C['money']); boing(S[23] + 0.1, 260); clap(S[23] + 0.1, S[24] - 0.1, 30)
# 24-25: the 120 machine and the gym
cash(C['buy2']); thud(C['step24'] + 0.35, 0.45); ding(C['kg120'] - 0.15); slide(C['kg120'], 300, 900, 0.35, 0.1)
for k in range(2): slide(S[25] + 1.55 + k * 1.5, 350, 900, 0.3, 0.07)
cash(C['gymMoney']); ding(C['gymMoney'] + 0.3, 0.7)
for k in range(2): add(tone(2100, 0.6, dec=7) * 0.07, C['sub'] + k * 0.22); add(tone(2660, 0.5, dec=8) * 0.04, C['sub'] + k * 0.22)

# our own little tune: a bouncing bass and plucks, quiet under the voice; it drops out for the collar scene
beat = 60 / 112
scale = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3]
tune = [0, 2, 3, 2, 4, 3, 2, 1, 0, 2, 4, 5, 4, 3, 2, 3]
for b in range(int(DUR / beat)):
    bt = b * beat
    if S[16] <= bt < S[22]: continue
    add(tone([130.8, 130.8, 174.6, 196.0][(b // 4) % 4], beat * 0.8, 'tri', dec=7) * 0.055, bt)
    add(tone(scale[tune[b % 16]], 0.22, 'tri', dec=14) * 0.04, bt + beat / 2)
    add(hp(rng.standard_normal(int(0.03 * SR)), 2) * np.exp(-np.arange(int(0.03 * SR)) / SR * 150) * 0.022, bt + beat / 2)
def pad(freqs, a, b, g):
    m = win(a, b, 0.8); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(freqs)) / len(freqs)
    return y * m * g
mix += pad([110.0, 130.8, 164.8], S[16], S[22], 0.03)
mix *= np.minimum(1, np.minimum(t / 0.2, (DUR - t) / 0.8)); mix = np.tanh(mix * 1.2); mix *= 0.7 / max(1e-6, np.abs(mix).max())
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bed.wav', round(DUR, 1), 's')
