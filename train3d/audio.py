"""Sound bed for train3d (Sankranthi train tricks): station ambience, whistle, stamp, kick, train chug, UI pops, cha-ching,
bulb ding, soft cheerful pad, bus bickering murmur. Original synthesis, no whoosh. python3 audio.py -> out/bed.wav"""
import json, subprocess, wave, os
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[0],cue:s.CUE};for(let n=1;n<=15;n++)o.S.push(s.S(n));console.log(JSON.stringify(o))})"""], capture_output=True, text=True, check=True).stdout)
DUR, S, C = T['dur'] + 0.3, T['S'], T['cue']
rng = np.random.default_rng(5)
n = int(DUR * SR); t = np.arange(n) / SR
mix = np.zeros(n)
def add(x, at, g=1.0):
    i = int(at * SR); j = min(n, i + len(x))
    if i < n and j > i: mix[i:j] += x[:j - i] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def hp(x, k): return x - lp(x, k)
def win(a, b, f=0.5): return np.clip(np.minimum((t - a) / f, (b - t) / f), 0, 1)
def tone(f, dur, dec=3.0, a=0.005):
    x = np.arange(int(dur * SR)) / SR; e = np.minimum(1, x / a) * np.exp(-x * dec); e[-200:] *= np.linspace(1, 0, 200); return np.sin(2 * np.pi * f * x) * e
def noise(dur, k=1): return lp(rng.standard_normal(int(dur * SR)), k)
def thud(at_, g, f=60):
    x = np.arange(int(0.6 * SR)) / SR; add((np.sin(2 * np.pi * np.cumsum(f + 80 * np.exp(-x * 20)) / SR) * np.exp(-x * 9) + lp(rng.standard_normal(len(x)), 20) * np.exp(-x * 14) * 2.0) * g, at_)
def brass(f, at_, dur, g):
    x = np.arange(int(dur * SR)) / SR; y = sum(np.sin(2 * np.pi * f * h * x) / h ** 0.9 for h in range(1, 8))
    add(np.tanh(y * 1.5) * np.minimum(1, x / 0.03) * np.exp(-x * 1.5) * g, at_)
def pop(at_, g=0.12): add(tone(660, 0.12, dec=30) * g, at_); add(tone(990, 0.08, dec=40) * g * 0.4, at_)
def chaching(at_):
    add(hp(noise(0.3, 2), 3) * np.hanning(int(0.3 * SR)) * 0.08, at_ - 0.25)
    for i, f in enumerate([2093, 2637, 3136]): add(tone(f, 0.7, dec=5.5) * (0.08 - 0.015 * i), at_ + 0.07 * i)
def ding(at_, g=0.09): add(tone(1568, 1.0, dec=4) * g, at_); add(tone(2349, 0.8, dec=5) * g * 0.5, at_ + 0.08)
def err(at_):
    for i, f in enumerate([880, 587]): add(np.sign(np.sin(2 * np.pi * f * np.arange(int(0.14 * SR)) / SR)) * np.hanning(int(0.14 * SR)) * 0.04, at_ + i * 0.17)
def tick(at_, g=0.1): add(hp(rng.standard_normal(int(0.02 * SR)), 2) * np.exp(-np.arange(int(0.02 * SR)) / SR * 300) * g, at_)
def whistle(at_, dur=0.9):
    x = np.arange(int(dur * SR)) / SR; f = 2600 + 120 * np.sin(2 * np.pi * 30 * x)
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, x / 0.03) * np.minimum(1, (dur - x) / 0.08) * 0.07, at_)
def steps(a, b, d=0.4, g=0.6):
    for s0 in np.arange(a, b, d): add(noise(0.07, 25) * np.hanning(int(0.07 * SR)) * g, s0)

plat = (t < S[4]) ; info = (t >= S[4]) & (t < S[14]); split = t >= S[14]
# station ambience: low murmur + distant engine rumble
mur = hp(lp(rng.standard_normal(n), 60), 400) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * t))
mix += mur * 0.35 * plat + lp(rng.standard_normal(n), 220) * 0.6 * plat * (0.8 + 0.2 * np.sin(2 * np.pi * 1.6 * t))
# hook beats
whistle(C['whistle']); thud(C['stamp'], 0.3, 70); err(C['alert'])
thud(C['kick'], 0.35, 55); add(tone(330, 0.4, dec=5) * 0.06, C['regret']); add(tone(247, 0.6, dec=4) * 0.06, C['regret'] + 0.3)
steps(S[1] + 0.3, S[1] + 2.0, 0.42, 0.5)
# info-world: soft pulse + UI
for k in range(int((S[14] - S[4]) / 0.5)): add(tone(98, 0.25, dec=9) * 0.05, S[4] + k * 0.5)
ding(C['bulb']); thud(C['card'], 0.2, 80); chaching(C['n34']); pop(C['dates']); [pop(x) for x in C['corr']]
pop(C['nroom']); err(C['nroom'] - 0.1); ding(C['charl'], 0.07); pop(C['shield']); pop(C['july'])
for x in [C['acClock'], C['slClock']]: [tick(x + 0.3 + i * 0.25) for i in range(6)]
err(C['barrier']); ding(C['tick'], 0.08); pop(C['alts'])
for i in range(12): tick(C['chartSpin'] + i * 0.3, 0.07)
thud(C['chartStamp'], 0.25, 70); pop(C['pnr']); ding(C['pnr'] + 0.1, 0.06)
# split: train chug left, bickering right, happy ending
for k in range(int((DUR - S[14]) / 0.45)): add(hp(noise(0.12, 6), 3) * np.hanning(int(0.12 * SR)) * 0.2, S[14] + k * 0.45)
add(tone(2800, 0.15, dec=20) * 0.06, C['peanut'])
for k in range(8): add(lp(noise(0.35, 1), 30) * np.hanning(int(0.35 * SR)) * 0.5, S[15] + k * 0.55 + rng.uniform(0, 0.2))
for i, f in enumerate([392.0, 523.3, 659.3, 784.0]): brass(f, C['seatFight'] + i * 0.12, 0.45 if i < 3 else 0.9, 0.03)
def pad(fr, a, b, g):
    return sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(fr)) / len(fr) * win(a, b, 0.8) * g
mix += pad([196.0, 246.9, 293.7], S[4], S[14], 0.03) + pad([220.0, 261.6, 329.6, 392.0], S[14], DUR, 0.035)
mix *= np.minimum(1, t / 0.2); mix = np.tanh(mix * 1.2); mix *= 0.7 / max(1e-6, np.abs(mix).max())
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bed.wav', round(DUR, 1), 's')
