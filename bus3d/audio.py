"""Sound bed for bus3d (no voice, no whoosh): bus engine and road rumble, passengers murmuring, the air brake,
footsteps, a warning beep, the speed-breaker thuds, the metallic TANG, ticket-machine beeps, a small fanfare,
snoring, a panic sting, fast clock ticks, the subscribe bell, soft pops for labels and a light original music pad.
Times come from script.js.  python3 audio.py  ->  out/bed.wav (44.1 kHz mono). Mix with the voice: see NOTES.md."""
import json, subprocess, wave, os
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[0],cue:s.CUE,at:{}};for(let n=1;n<=18;n++)o.S.push(s.S(n));
const f=(n,x)=>s.at(n,x),C=s.CUE;o.at={say8:f(8,0.5),say11:f(11,0.22),karma:f(15,0.45),pov:f(14,0.33)};
o.pops=[3.0,C.snap+0.6,s.S(4)+0.3,s.S(6)+2.3,s.S(7)+0.4,f(8,0.5),C.eye,C.pay,f(11,0.22),C.dance+0.3,C.dream,s.S(15)+0.4,C.sub,...[1,3,5,8,12,13,14,16].map(n=>s.S(n)+0.15)];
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
# --- the bus speed, same as main.js ------------------------------------------------------------------
def speed(x):
    if x < C['brake']: return 7
    if x < C['brake'] + 0.7: return 7 - 7 * (x - C['brake']) / 0.7
    if x < C['stop'] + 0.4: return 0
    if x < C['stop'] + 1.8: return 7 * (x - C['stop'] - 0.4) / 1.4
    if S[13] <= x < S[14]: return 10
    if S[14] <= x < S[15]: return 6
    return 7
sp = np.interp(t, np.arange(0, DUR, 0.02), [speed(x) for x in np.arange(0, DUR, 0.02)]) / 7
# --- engine: a low diesel hum that rises with speed, idles when the bus stops; road rumble -------------
f0 = 38 + 14 * sp; ph = 2 * np.pi * np.cumsum(f0) / SR
eng = sum(np.sin(ph * h + h) / h for h in range(1, 7)) * (0.7 + 0.3 * np.sin(ph / 2))
mix += lp(eng, 6) * 0.10 * (0.55 + 0.45 * sp)
mix += lp(rng.standard_normal(n), 120) * 1.6 * sp
rattle = hp(rng.standard_normal(n), 3) * (np.sin(2 * np.pi * 7.3 * t) > 0.75) * 0.012 * sp
mix += rattle
# --- passengers murmuring inside; louder in the packed return bus --------------------------------------
inside = np.maximum(win(2.5, S[5], 0.1), win(C['cutIn'], DUR, 0.1))
crowd = lp(hp(rng.standard_normal(n), 6), 14) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t) * np.sin(2 * np.pi * 1.9 * t + 1))
mix += crowd * 0.05 * inside * (1 + 1.2 * win(S[15], DUR, 0.3))
# --- the air brake: squeal and hiss; the aunty's footsteps ---------------------------------------------
x = np.arange(int(0.9 * SR)) / SR; add(np.sin(2 * np.pi * (2900 + 120 * np.sin(2 * np.pi * 9 * x)) * x) * np.sin(np.pi * x / 0.9) * 0.05, C['brake'])
add(hp(rng.standard_normal(int(0.8 * SR)), 2) * np.exp(-np.arange(int(0.8 * SR)) / SR * 4) * 0.08, C['stop'] - 0.4)
for s0 in np.arange(C['aunty'] - 1.2, C['stop'] - 0.2, 0.4): add(noise(0.07, 25) * np.hanning(int(0.07 * SR)) * 0.7, s0)
# --- THREAT: a two-tone warning beep -------------------------------------------------------------------
for i in range(6): add(tone(1250 if i % 2 == 0 else 950, 0.16, dec=4) * 0.06, C['stop'] + i * 0.2)
# --- the snap into fake sleep: a zap and a click -------------------------------------------------------
x = np.arange(int(0.25 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(1800 - 1400 * x / 0.25) / SR) * np.exp(-x * 12) * 0.08, C['snap'])
add(tone(2200, 0.03, dec=200) * 0.2, C['snap'] + 0.1)
# --- the speed breaker: two thuds and a rattle ---------------------------------------------------------
def thud(at_, g):
    x = np.arange(int(0.9 * SR)) / SR; add((np.sin(2 * np.pi * np.cumsum(45 + 60 * np.exp(-x * 14)) / SR) * np.exp(-x * 5) + lp(rng.standard_normal(len(x)), 30) * np.exp(-x * 9) * 2.5) * g, at_)
    add(hp(rng.standard_normal(int(0.5 * SR)), 2) * (np.sin(2 * np.pi * 23 * np.arange(int(0.5 * SR)) / SR) > 0.3) * np.exp(-np.arange(int(0.5 * SR)) / SR * 6) * 0.05 * g, at_ + 0.05)
thud(C['bump'], 0.9); thud(C['bump'] + 6.6 / 5, 0.7); thud(C['tang'] - 0.1, 0.6)
# --- TANG: a metallic ping, glass ring, then a dizzy whistle ------------------------------------------
x = np.arange(int(1.6 * SR)) / SR
add(sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) * g for f, d, g in [(1180, 3, 0.5), (2710, 4.5, 0.35), (4130, 6, 0.25), (5620, 8, 0.15)]) * 0.25, C['tang'])
add(hp(rng.standard_normal(int(0.06 * SR)), 2) * np.exp(-np.arange(int(0.06 * SR)) / SR * 60) * 0.4, C['tang'])
for i in range(3): x = np.arange(int(0.5 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(1500 + 500 * np.sin(2 * np.pi * 2 * x)) / SR) * np.sin(np.pi * x / 0.5) * 0.02, C['tang'] + 0.5 + i * 0.55)
# --- tears: a small sad slide -------------------------------------------------------------------------
for i, f in enumerate([392.0, 370.0, 349.2, 311.1]): add(tone(f, 0.5 if i < 3 else 1.0, 'tri', dec=3) * 0.05, S[6] + 0.3 + i * 0.45)
# --- the conductor: ticket machine beeps, the note, the ticket print -----------------------------------
for i in range(3): add(tone(2400, 0.07, dec=30) * 0.09, C['tap'] - 0.25 + i * 0.12)
add(noise(0.25, 3) * np.hanning(int(0.25 * SR)) * 0.06, C['pay'] + 0.15)
for i in range(8): add(tone(1600, 0.03, dec=100) * 0.07, C['pay'] + 0.45 + i * 0.03)
add(tone(1760, 0.3, dec=10) * 0.06, C['eye'])
# --- OSCAR: a little brass fanfare -------------------------------------------------------------------
def brass(f, at_, dur, g):
    x = np.arange(int(dur * SR)) / SR; y = sum(np.sin(2 * np.pi * f * h * x) / h ** 0.9 for h in range(1, 8))
    add(np.tanh(y * 1.5) * np.minimum(1, x / 0.03) * np.exp(-x * 1.5) * g, at_)
for i, f in enumerate([392.0, 523.3, 659.3]): brass(f, C['oscar'] + i * 0.12, 0.5 if i < 2 else 1.1, 0.05)
add(noise(0.2, 15) * np.exp(-np.arange(int(0.2 * SR)) / SR * 25), C['oscar'], 1.6)
# --- the aunty walks away; the victory dance in his head ---------------------------------------------
for s0 in np.arange(C['walk'], S[12] + 1.2, 0.42): add(noise(0.07, 25) * np.hanning(int(0.07 * SR)) * 0.5, s0)
mel = [523.3, 659.3, 784.0, 659.3, 784.0, 1046.5, 784.0, 1046.5]
for i, f in enumerate(mel): add(tone(f, 0.2, 'tri', dec=8) * 0.06, C['dance'] + 0.2 + i * 0.22); add(tone(f / 4, 0.2, dec=10) * 0.08, C['dance'] + 0.2 + i * 0.22)
for i in range(6): add(hp(rng.standard_normal(int(0.05 * SR)), 2) * np.exp(-np.arange(int(0.05 * SR)) / SR * 70) * 0.1, C['dance'] + 0.2 + i * 0.44)
# --- real sleep: snoring ------------------------------------------------------------------------------
for s0 in np.arange(C['dream'] - 0.3, S[14] + 0.2, 1.6):
    x = np.arange(int(0.9 * SR)) / SR; add(lp(rng.standard_normal(len(x)), 40) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 34 * x))) * np.sin(np.pi * x / 0.9) ** 2 * 1.4, s0)
    add(np.sin(2 * np.pi * 900 * np.arange(int(0.5 * SR)) / SR) * np.sin(np.pi * np.arange(int(0.5 * SR)) / SR / 0.5) * 0.012, s0 + 0.95)
# --- the wake-up: a panic sting; the sign: dun-dun ---------------------------------------------------
for f in [233.1, 246.9, 311.1, 329.6]: add(tone(f, 0.9, 'tri', dec=3) * 0.05, C['wake'])
for i, f in enumerate([98.0, 92.5]): brass(f, C['sign'] - 0.1 + i * 0.5, 0.45 if i == 0 else 1.3, 0.09)
# --- the return bus: fast clock ticks, the stamp -------------------------------------------------------
for k in range(int((S[16] - S[15] - 0.4) / 0.12)): add(tone(3000 if k % 2 else 2400, 0.015, dec=400) * 0.07, S[15] + 0.4 + k * 0.12)
add(noise(0.2, 15) * np.exp(-np.arange(int(0.2 * SR)) / SR * 25), A['karma'], 2.0); add(tone(120, 0.3, 'tri', dec=10), A['karma'], 0.3)
# --- the end: point sting, subscribe bell --------------------------------------------------------------
for i, f in enumerate([523.3, 659.3, 784.0]): add(tone(f, 0.5, dec=5) * 0.08, C['point'] + i * 0.08)
for i in range(2): add(tone(2093, 1.2, dec=3) * 0.1, C['bell'] + i * 0.35); add(tone(2637, 1.0, dec=4) * 0.06, C['bell'] + i * 0.35); add(tone(4186, 0.6, dec=6) * 0.03, C['bell'] + i * 0.35)
# --- UI pops ----------------------------------------------------------------------------------------------
for p in T['pops']: add(tone(660, 0.12, dec=30) * 0.14, p); add(tone(990, 0.08, dec=40) * 0.06, p)
# --- music pad: light and playful, tense for the fake sleep, dreamy for real sleep, bright at the end --------
beat = 60 / 100
def pad(freqs, a, b, g):
    m = win(a, b, 0.8); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(freqs)) / len(freqs)
    return y * m * g * (0.75 + 0.25 * np.sin(2 * np.pi * t / (beat * 4)))
mix += pad([196.0, 246.9, 293.7], 0, S[3], 0.04) + pad([146.8, 174.6, 220.0], S[3], S[8], 0.04) + pad([174.6, 220.0, 261.6], S[8], S[13], 0.04)
mix += pad([130.8, 164.8, 196.0, 246.9], S[13], S[14], 0.05) + pad([110.0, 130.8, 164.8], S[14], S[16], 0.04) + pad([196.0, 246.9, 293.7, 392.0], S[16], DUR, 0.05)
for b in range(int(DUR / beat)):
    bt = b * beat
    if bt < S[13] or bt > S[16]: add(tone(98.0 if bt < S[3] or bt > S[16] else 73.4, beat * 0.5, dec=9) * 0.07, bt)
    if (bt < S[3] or bt > S[16]) and b % 2 == 1: add(hp(rng.standard_normal(int(0.04 * SR)), 2) * np.exp(-np.arange(int(0.04 * SR)) / SR * 80) * 0.05, bt)
mix *= np.minimum(1, np.minimum(t / 0.3, (DUR - t) / 0.8)); mix = np.tanh(mix * 1.2); mix *= 0.7 / max(1e-6, np.abs(mix).max())
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bed.wav', round(DUR, 1), 's')
