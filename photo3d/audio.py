"""Sound bed for photo3d (memory-card camera) (no voice, no whoosh, no outside clips): room tone, the door slam and the banging, a calendar flip,
a ticking clock, a moth flutter, the idea ding, footsteps, a tense shiver, the anklet bells (our own synthesis) with an eerie pad,
light-switch clicks and buzz, the owner's jump sting, the bomb dun-dun, a freeze ring, cash rustle and cha-ching,
a small fanfare, soft pops for labels, the subscribe bell and a light original music pad.
Times come from script.js.  python3 audio.py  ->  out/bed.wav (44.1 kHz mono). Mix with the voice: see NOTES.md."""
import json, subprocess, wave, os
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[0],cue:s.CUE,at:{}};for(let n=1;n<=25;n++)o.S.push(s.S(n));
const f=(n,x)=>s.at(n,x),C=s.CUE;
o.clicks=s.CLICKS;o.pops=[C.slot+0.2,C.lakh,C.lakh+0.6,C.click5[0],f(7,0.45),C.counter,C.counter+0.6,C.dream+0.2,C.stand,C.give,s.S(24)+0.6,f(24,0.45),...[1,4,8,13,16,19,21,24].map(n=>s.S(n)+0.15)];
console.log(JSON.stringify(o))})"""], capture_output=True, text=True, check=True).stdout)
DUR, S, C, A = T['dur'] + 0.3, T['S'], T['cue'], T['at']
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

L1 = len(T['S']) - 1
def zone(a, b): return win(a, b, 0.6)
studio = (t < S[8]) | (t >= S[24]); hall = ~studio
# --- room tone (studio) and a hall murmur (wedding) ---------------------------------------------------------------------
mix += lp(rng.standard_normal(n), 200) * 1.0 * studio
mur = lp(rng.standard_normal(n), 60) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * t)); mix += hp(mur, 400) * 0.35 * hall
# --- the hook: a low mystery pulse and a spotlight shimmer ----------------------------------------------------------------
for k in range(5): add(tone(55, 0.6, dec=4) * 0.16, 0.2 + k * 1.2)
x = np.arange(int(2.0 * SR)) / SR; add(sum(np.sin(2 * np.pi * f * x) for f in [1318, 1760, 2093]) / 3 * np.sin(np.pi * x / 2.0) * 0.02, 0.3)
# --- NO CARD: two falling error beeps ----------------------------------------------------------------------------------------
def err(at_):
    for i, f in enumerate([880, 587]): add(np.sign(np.sin(2 * np.pi * f * np.arange(int(0.14 * SR)) / SR)) * np.hanning(int(0.14 * SR)) * 0.04, at_ + i * 0.17)
for e in [C['slot'] + 0.15, C['noCard6'] - 0.15, S[13] + 0.1 + (S[14] - S[13]) * 0.55, C['noCard18'] - 0.35]: err(e)
add(hp(noise(0.06, 2), 3) * 0.12, C['slot'] - 0.15)   # the little door clicks open
# --- every photo: flash charge whine, shutter (two quick clacks) --------------------------------------------------------------
for c0 in T['clicks']:
    x = np.arange(int(0.35 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(3000 + 3000 * x / 0.35) / SR) * np.sin(np.pi * x / 0.35) * 0.012, c0 - 0.4)
    for d, g in [(0, 0.35), (0.045, 0.25)]: add(hp(rng.standard_normal(int(0.025 * SR)), 2) * np.exp(-np.arange(int(0.025 * SR)) / SR * 220) * g, c0 + d)
# --- cash ----------------------------------------------------------------------------------------------------------------------
def chaching(at_):
    add(hp(noise(0.3, 2), 3) * np.hanning(int(0.3 * SR)) * 0.08, at_ - 0.25)
    add(tone(2093, 0.6, dec=6) * 0.08, at_); add(tone(2637, 0.6, dec=6) * 0.06, at_ + 0.07); add(tone(3136, 0.8, dec=5) * 0.05, at_ + 0.14)
chaching(C['lakh']); chaching(C['give'])
for i, f in enumerate([392.0, 523.3, 659.3, 784.0]): brass(f, C['lakh'] + 0.3 + i * 0.1, 0.4 if i < 3 else 1.0, 0.035)
# --- photos flying away: soft sparkles; a puzzled two-note -------------------------------------------------------------------
for k in range(10): add(tone(2400 + (k % 4) * 400, 0.2, dec=14) * 0.03, C['fly7'] + k * 0.45)
add(tone(330, 0.35, 'tri', dec=5) * 0.06, S[7] + 0.6); add(tone(311, 0.6, 'tri', dec=4) * 0.06, S[7] + 0.95)
# --- the wedding: a reed melody (nadaswaram-like, our own tune) over a drum, lively ----------------------------------------
beat = 60 / 112
def reed(f, at_, dur, g):
    x = np.arange(int(dur * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * x))) / SR
    y = sum(np.sin(ph * h) / h ** 0.7 for h in range(1, 9)); add(np.tanh(y * 0.9) * np.minimum(1, x / 0.04) * np.minimum(1, (dur - x) / 0.06) * g, at_)
SA = 293.66; scale = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2]
tune = [0, 2, 4, 4, 3, 2, 4, 5, 4, 2, 1, 0, 2, 3, 4, 2, 7, 6, 5, 4, 5, 4, 2, 0]
mel_zone = [(S[8], S[13]), (S[14], S[15]), (S[23], S[24] + 0.2)]
for a, b in mel_zone:
    k = 0; bt = a + 0.2
    while bt < b - 0.3:
        d = beat * (2 if k % 4 == 3 else 1); reed(SA * scale[tune[k % len(tune)]], bt, d * 0.95, 0.018); bt += d; k += 1
for b0 in np.arange(S[8], S[16], beat / 2):   # drum (thavil-like): low thump on beats, slap on off-beats
    i = int(round((b0 - S[8]) / (beat / 2)))
    if S[15] <= b0 < S[16]: continue
    if i % 2 == 0: thud(b0, 0.22 if i % 4 == 0 else 0.14, 90)
    else: add(hp(rng.standard_normal(int(0.05 * SR)), 2) * np.exp(-np.arange(int(0.05 * SR)) / SR * 60) * 0.06, b0)
steps(C['walk8'], S[9], 0.36, 0.5)
# --- clapping in line 14 ---------------------------------------------------------------------------------------------------------
for k in range(60): add(hp(rng.standard_normal(int(0.03 * SR)), 2) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120) * 0.08, S[14] + 0.3 + rng.uniform(0, S[15] - S[14] - 0.6))
# --- the dream: a wobbly low pad; angry murmurs (low filtered noise bursts) ------------------------------------------------------
mix += zone(C['dream'], S[16]) * (np.sin(2 * np.pi * 110 * t + 2 * np.sin(2 * np.pi * 3 * t)) + np.sin(2 * np.pi * 103.8 * t)) * 0.025
for k in range(6): add(lp(noise(0.3, 1), 30) * np.hanning(int(0.3 * SR)) * 0.5, C['dream'] + 0.2 + k * 0.55)
# --- the stranger: steps, a dun-dun when he asks; tense pulse; the idea ding ------------------------------------------------------
steps(C['enter'] + 0.2, C['ask'], 0.42, 0.6)
for i, f in enumerate([98.0, 92.5]): brass(f, C['ask'] + i * 0.5, 0.45 if i == 0 else 1.3, 0.07)
for k in range(int((S[19] - S[17]) / 0.6)): add(tone(65, 0.3, dec=8) * 0.1, S[17] + 0.2 + k * 0.6)
add(tone(1568, 1.0, dec=4) * 0.09, C['idea']); add(tone(2349, 0.8, dec=5) * 0.05, C['idea'] + 0.08)
# --- the hall laughs (our own synthetic laughter: voiced 'ha' bursts with formants) ------------------------------------------------
def ha(at_, f0, g):
    d = 0.16; x = np.arange(int(d * SR)) / SR; src = np.sign(np.sin(2 * np.pi * f0 * (1 - 0.15 * x / d) * x)) * 0.5 + lp(rng.standard_normal(len(x)), 2) * 0.6
    y = sum(np.convolve(src, np.sin(2 * np.pi * fm * np.arange(80) / SR) * np.exp(-np.arange(80) / SR * bw), 'same') for fm, bw in [(750, 800), (1200, 900), (2500, 1200)])
    add(y / (np.abs(y).max() + 1e-6) * np.hanning(len(x)) * g, at_)
for p in range(9):
    f0 = rng.uniform(150, 320); s0 = C['laugh'] + rng.uniform(0, 0.8)
    for k in range(int(rng.integers(5, 9))): ha(s0 + k * rng.uniform(0.19, 0.24), f0, 0.035)
# --- the reveal: a bright fanfare; the job offer; the wink ------------------------------------------------------------------------
for i, f in enumerate([392.0, 523.3, 659.3, 784.0]): brass(f, C['reveal'] + 0.4 + i * 0.12, 0.5 if i < 3 else 1.3, 0.05)
add(tone(2800, 0.15, dec=20) * 0.06, C['wink'])
# --- UI pops -----------------------------------------------------------------------------------------------------------------------
for p in T['pops']: add(tone(660, 0.12, dec=30) * 0.12, p); add(tone(990, 0.08, dec=40) * 0.05, p)
# --- a light playful pad under the studio parts and the ending -----------------------------------------------------------------
def pad(freqs, a, b, g):
    m = win(a, b, 0.8); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(freqs)) / len(freqs)
    return y * m * g * (0.75 + 0.25 * np.sin(2 * np.pi * t / (beat * 4)))
mix += pad([146.8, 174.6, 220.0], 0, S[4], 0.035) + pad([196.0, 246.9, 293.7], S[4], S[8], 0.035) + pad([196.0, 246.9, 293.7, 392.0], S[21], DUR, 0.04)
for b in range(int(S[8] / beat)):
    bt = b * beat
    if bt > S[4]: add(tone(98.0, beat * 0.5, dec=9) * 0.06, bt)
mix *= np.minimum(1, np.minimum(t / 0.3, (DUR - t) / 0.8)); mix = np.tanh(mix * 1.2); mix *= 0.7 / max(1e-6, np.abs(mix).max())
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bed.wav', round(DUR, 1), 's')
