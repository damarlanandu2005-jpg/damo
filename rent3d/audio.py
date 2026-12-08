"""Sound bed for rent3d (no voice, no whoosh, no outside clips): room tone, the door slam and the banging, a calendar flip,
a ticking clock, a moth flutter, the idea ding, footsteps, a tense shiver, the anklet bells (our own synthesis) with an eerie pad,
light-switch clicks and buzz, the owner's jump sting, the bomb dun-dun, a freeze ring, cash rustle and cha-ching,
a small fanfare, soft pops for labels, the subscribe bell and a light original music pad.
Times come from script.js.  python3 audio.py  ->  out/bed.wav (44.1 kHz mono). Mix with the voice: see NOTES.md."""
import json, subprocess, wave, os
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[0],cue:s.CUE,at:{}};for(let n=1;n<=20;n++)o.S.push(s.S(n));
const f=(n,x)=>s.at(n,x),C=s.CUE;
o.pops=[C.burst+0.4,C.cash,C.cash+0.7,f(4,0.55),C.calendar,C.pockets,s.S(7)+0.5,C.enter+1.4,C.talk10[0]+0.1,C.talk10[1]-0.6,C.tap,C.gajja+0.1,C.jump+0.2,s.S(13)+0.4,s.S(13)+0.9,C.lean,s.S(15)+0.4,C.house+0.2,C.talk16[0],C.deal,C.deal+0.9,C.deal+2.2,C.deal+3.5,C.give,s.S(19)+0.3,...[1,4,8,11,13,16].map(n=>s.S(n)+0.15)];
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
room = np.ones(n); room[(t > S[4]) & (t < S[5])] = 0   # the house scene is outdoors
# --- room tone, and birds outside the bungalow ----------------------------------------------------------
mix += lp(rng.standard_normal(n), 200) * 1.2 * room
for s0 in list(np.arange(S[4] + 0.5, S[5], 1.3)) + list(np.arange(C['house'] + 0.2, C['freeze'], 0.9)):
    x = np.arange(int(0.12 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(2600 + 900 * np.sin(2 * np.pi * 18 * x)) / SR) * np.sin(np.pi * x / 0.12) * 0.025, s0)
# --- the fan: a soft whirr in the room --------------------------------------------------------------------
mix += lp(rng.standard_normal(n), 30) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.6 * t)) * 0.05 * room
# --- 1. the door bursts open, angry steps; the flash-forward sparkle ------------------------------------
thud(C['burst'], 0.9, 55); click(C['burst'], 0.4); steps(C['burst'] + 0.2, 2.3, 0.33, 0.8)
for i in range(6): add(tone(1800 + i * 300, 0.25, dec=12) * 0.04, C['flash'] - 0.1 + i * 0.05)
# --- cash: rustle and a cha-ching ----------------------------------------------------------------------------
def chaching(at_):
    add(hp(noise(0.3, 2), 3) * np.hanning(int(0.3 * SR)) * 0.08, at_ - 0.25)
    add(tone(2093, 0.6, dec=6) * 0.08, at_); add(tone(2637, 0.6, dec=6) * 0.06, at_ + 0.07); add(tone(3136, 0.8, dec=5) * 0.05, at_ + 0.14)
chaching(C['cash']); chaching(C['give'])
# --- rewind: a quick tape squeal (falling chirps) ------------------------------------------------------------
for i in range(5): x = np.arange(int(0.1 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(2400 - 1600 * x / 0.1) / SR) * np.sin(np.pi * x / 0.1) * 0.04, C['rewind'] - 0.35 + i * 0.12)
# --- the miser's coins ----------------------------------------------------------------------------------------
for s0 in np.arange(S[4] + 0.6, S[5] - 0.3, 0.625): add(tone(3400, 0.2, dec=20) * 0.05, s0); add(tone(4700, 0.15, dec=25) * 0.03, s0 + 0.01)
# --- the calendar, the 6 AM clock, the banging -----------------------------------------------------------------
add(hp(noise(0.18, 2), 4) * np.hanning(int(0.18 * SR)) * 0.08, C['calendar'] - 0.1)
for k in range(int((C['bang'] - S[5]) / 0.5)): add(tone(2600, 0.02, dec=300) * 0.08, S[5] + 0.2 + k * 0.5)
for i, b in enumerate([0, 0.45, 0.9, 1.5]): thud(C['bang'] + b, 1.0, 50); click(C['bang'] + b + 0.01, 0.15)
# --- empty pockets: a sad two notes; the moth flutter ---------------------------------------------------------
add(tone(392, 0.4, 'tri', dec=4) * 0.05, C['pockets']); add(tone(311, 0.8, 'tri', dec=3) * 0.05, C['pockets'] + 0.35)
x = np.arange(int(1.5 * SR)) / SR; add(lp(rng.standard_normal(len(x)), 8) * (np.sin(2 * np.pi * 24 * x) > 0) * np.sin(np.pi * x / 1.5) * 0.08, C['moth'])
# --- worry: a low pulse; the idea: a ding -----------------------------------------------------------------------
for k in range(6): add(tone(65, 0.3, dec=8) * 0.12, S[7] + 0.3 + k * 0.62)
add(tone(1568, 1.0, dec=4) * 0.09, C['bulb']); add(tone(2349, 0.8, dec=5) * 0.05, C['bulb'] + 0.08)
# --- the owner comes in ---------------------------------------------------------------------------------------
click(C['enter'], 0.3); add(lp(noise(0.5, 3), 6) * np.hanning(int(0.5 * SR)) * 0.08, C['enter']); steps(C['enter'] + 0.2, C['enter'] + 2.2, 0.36, 0.7)
# --- the acting: a tense tremolo; the "ghost" shimmer; the meter and its fanfare ---------------------------------
tr = win(C['point'] - 0.2, S[11], 0.3) * np.sin(2 * np.pi * 9 * t) * (np.sin(2 * np.pi * 220 * t) + np.sin(2 * np.pi * 233 * t)) * 0.012
mix += tr
gh = C['talk10'][0] + 2.7; x = np.arange(int(2.5 * SR)) / SR
add(sum(np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 5 * x) * 3) for f in [880, 1108, 1318]) / 3 * np.sin(np.pi * x / 2.5) * 0.03, gh)
for i, f in enumerate([392.0, 523.3, 659.3]): brass(f, C['talk10'][1] + 0.8 + i * 0.12, 0.5 if i < 2 else 1.1, 0.045)
# --- the secret tap; the anklet bells from under the bed; the lights clicking and buzzing -------------------------
add(tone(1400, 0.05, dec=60) * 0.1, C['tap'])
for k in range(16):
    at_ = C['gajja'] + k * 0.36 + (0.1 if k % 2 else 0)
    if at_ < C['strobe'][1]: bells(at_, 1.0 if k % 4 < 2 else 0.6)
eer = win(C['gajja'], C['strobe'][1] + 0.4, 0.3); mix += eer * (np.sin(2 * np.pi * 110 * t) + np.sin(2 * np.pi * 116.5 * t) + 0.5 * np.sin(2 * np.pi * 164.8 * t)) * 0.02
prev = False
for x0 in np.arange(C['strobe'][0], C['strobe'][1], 1 / 48):
    d = (np.sin(x0 * 21) + np.sin(x0 * 6.3 + 1) > 0.35)
    if d != prev: click(x0, 0.2); prev = d
    if not d: add(np.sin(2 * np.pi * 120 * np.arange(int(SR / 48)) / SR) * 0.015, x0)
# --- the jump: a rising sting, a crash on landing; heart beats ---------------------------------------------------------
x = np.arange(int(0.5 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(300 + 1500 * x / 0.5) / SR) * np.sin(np.pi * x / 0.5) * 0.07, C['jump'] - 0.05)
thud(C['jump'] + 0.6, 0.8, 70); add(tone(3000, 0.4, dec=8) * 0.04, C['jump'] + 0.4)
for k in range(int((S[13] - C['jump'] - 0.8) / 0.4)): thud(C['jump'] + 0.9 + k * 0.4, 0.35 if k % 2 else 0.5, 45)
# --- the owner's fear: falling notes; the bomb: dun-dun; the ghost flies; the freeze ---------------------------------
for i, f in enumerate([523.3, 466.2, 415.3, 349.2]): add(tone(f, 0.5, 'tri', dec=4) * 0.045, S[13] + 0.4 + i * 0.35)
for i, f in enumerate([98.0, 92.5]): brass(f, C['lean'] + i * 0.5, 0.45 if i == 0 else 1.3, 0.08)
x = np.arange(int(1.4 * SR)) / SR; add(sum(np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 4 * x) * 4) for f in [660, 990]) / 2 * np.sin(np.pi * x / 1.4) * 0.03, C['house'] + 0.1)
bells(C['house'] + 0.4, 0.7); bells(C['house'] + 0.9, 0.7)
for f in [1760, 2217, 2637]: add(tone(f, 1.4, dec=2.5) * 0.03, C['freeze'])
# --- the begging: a soft violin-ish line; the deal ticks; shades; the wink -----------------------------------------------
for i in range(3): add(tone(880 + i * 220, 0.15, dec=20) * 0.08, C['deal'] + 0.9 + i * 1.3); add(tone(1320 + i * 220, 0.12, dec=25) * 0.05, C['deal'] + 0.97 + i * 1.3)
for i, f in enumerate([392.0, 523.3, 659.3, 784.0]): brass(f, C['shades'] - 0.1 + i * 0.1, 0.5 if i < 3 else 1.2, 0.04)
add(tone(2800, 0.15, dec=20) * 0.06, C['wink'])
for i in range(2): add(tone(2093, 1.2, dec=3) * 0.1, C['bell'] + i * 0.35); add(tone(2637, 1.0, dec=4) * 0.06, C['bell'] + i * 0.35); add(tone(4186, 0.6, dec=6) * 0.03, C['bell'] + i * 0.35)
# --- UI pops ----------------------------------------------------------------------------------------------------------------
for p in T['pops']: add(tone(660, 0.12, dec=30) * 0.14, p); add(tone(990, 0.08, dec=40) * 0.06, p)
# --- music pad: playful, tense for the plan and the ghost, bright at the end ----------------------------------------------
beat = 60 / 104
def pad(freqs, a, b, g):
    m = win(a, b, 0.8); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(freqs)) / len(freqs)
    return y * m * g * (0.75 + 0.25 * np.sin(2 * np.pi * t / (beat * 4)))
mix += pad([196.0, 246.9, 293.7], 0, S[4], 0.04) + pad([146.8, 174.6, 220.0], S[4], S[8], 0.04) + pad([174.6, 207.7, 261.6], S[8], S[11], 0.04)
mix += pad([138.6, 164.8, 207.7], S[11], S[16], 0.035) + pad([196.0, 246.9, 293.7, 392.0], S[16], DUR, 0.05)
for b in range(int(DUR / beat)):
    bt = b * beat; spooky = S[11] <= bt < S[16]
    if not spooky: add(tone(98.0 if bt < S[4] or bt > S[16] else 73.4, beat * 0.5, dec=9) * 0.07, bt)
    if (bt < S[4] or bt > S[16]) and b % 2 == 1: add(hp(rng.standard_normal(int(0.04 * SR)), 2) * np.exp(-np.arange(int(0.04 * SR)) / SR * 80) * 0.05, bt)
mix *= np.minimum(1, np.minimum(t / 0.3, (DUR - t) / 0.8)); mix = np.tanh(mix * 1.2); mix *= 0.7 / max(1e-6, np.abs(mix).max())
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bed.wav', round(DUR, 1), 's')
