"""Sound bed for dopamine3d (no voice, no whoosh): night room tone and clock tick, an original 'mass BGM' hit at 2 AM,
the twin-bell alarm, the snooze click, the fast-forward ticking, the boulder thud, coins, waves, morning birds, the phone ring,
soft pops for labels, and a small original music pad. Times come from script.js.
python3 audio.py  ->  out/bed.wav (44.1 kHz mono). Mix with the voice: see NOTES.md."""
import json, subprocess, wave, os
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[0],cue:s.CUE};for(let n=1;n<=25;n++)o.S.push(s.S(n));
const f=(n,x)=>s.at(n,x),C=s.CUE;o.pops=[0.4,s.S(3)+0.1,s.S(7)+0.4,s.S(10)+0.5,s.S(10)+1.2,C.coins+0.1,C.web+0.3,s.S(17)+0.3,C.nose+0.1,s.S(19)+0.05,s.S(20)+0.2,s.S(20)+0.4,s.S(21)+0.3,C.arrow+0.4,f(23,0.35),f(23,0.72),C.cta+0.2,...[1,4,7,10,13,17,20,23].map(n=>s.S(n)+0.15)];
o.oks=[C.tick1,C.tick2,C.tick3,C.tick4,C.arrow+0.6];o.nos=[C.fake];console.log(JSON.stringify(o))})"""], capture_output=True, text=True, check=True).stdout)
DUR, S, C = T['dur'] + 0.3, T['S'], T['cue']
rng = np.random.default_rng(7)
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
night = np.maximum.reduce([win(0, S[4]), win(S[19], S[21]), win(S[23], DUR)])
day = np.maximum.reduce([win(S[7], S[10]), win(S[17], S[19]), win(S[21], S[23])])
# --- night: quiet room tone, crickets far away, a clock tick ---------------------------------------------
mix += lp(rng.standard_normal(n), 200) * 0.25 * night
mix += (np.sin(2 * np.pi * 4200 * t) * (np.sin(2 * np.pi * 26 * t) > 0.4) * (np.sin(2 * np.pi * 0.9 * t) > 0.3)) * 0.008 * night
for k in range(int(DUR)):
    if night[min(n - 1, int(k * SR))] > 0.5: add(tone(2600, 0.02, dec=300) * 0.05, k)
# --- morning: birds -------------------------------------------------------------------------------------
for k in range(int(DUR * 1.2)):
    at_ = rng.uniform(0, DUR)
    if day[min(n - 1, int(at_ * SR))] > 0.5:
        x = np.arange(int(0.12 * SR)) / SR; f0 = rng.uniform(2800, 4200); add(np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 14 * x)) * x) * np.sin(np.pi * x / 0.12) * 0.03, at_)
# --- the 2 AM 'mass BGM': a big drum hit, a brassy original riff over a pounding beat ----------------
def boom(at_, g=1.0):
    x = np.arange(int(1.2 * SR)) / SR; f = 50 + 70 * np.exp(-x * 18)
    add((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 4) + hp(rng.standard_normal(len(x)), 2) * np.exp(-x * 30) * 0.5) * g, at_)
def brass(f, at_, dur, g):
    x = np.arange(int(dur * SR)) / SR; y = sum(np.sin(2 * np.pi * f * h * x) / h ** 0.9 for h in range(1, 8))
    add(np.tanh(y * 1.5) * np.minimum(1, x / 0.03) * np.exp(-x * 1.2) * g, at_)
def mass(a, b):
    boom(a, 1.0); bt = 60 / 132; k = 0
    riff = [146.8, 146.8, 174.6, 196.0, 220.0, 196.0, 174.6, 146.8]
    while a + 0.4 + k * bt < b:
        tt = a + 0.4 + k * bt; boom(tt, 0.45 if k % 2 == 0 else 0.25)
        if k % 2 == 1: add(hp(rng.standard_normal(int(0.12 * SR)), 2) * np.exp(-np.arange(int(0.12 * SR)) / SR * 30) * 0.18, tt)
        brass(riff[k % 8], tt, bt * 0.9, 0.06); k += 1
mass(C['bgm1'], S[4] - 0.2); mass(C['bgm2'], S[20] - 0.2)
# --- 2 AM plan: soft synth arpeggio under the hologram --------------------------------------------
for k in range(int((S[7] - S[4]) / 0.25)):
    add(tone([440, 554, 659, 880][k % 4], 0.22, dec=10) * 0.035, S[4] + k * 0.25)
mix += lp(rng.standard_normal(n), 8) * 0.01 * win(S[4], S[7])
# --- the alarm: twin bells hammered fast, a click on snooze, then the fast-forward ticks -------------
ring = win(C['alarm'], C['snooze'], 0.02)
bell = (np.sin(2 * np.pi * 2350 * t) + 0.6 * np.sin(2 * np.pi * 3100 * t)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t)))
mix += bell * ring * 0.11
add(tone(1800, 0.04, dec=120), C['snooze'], 0.3); add(tone(400, 0.06, dec=60), C['snooze'], 0.3)
for k in range(int((S[10] - 0.3 - C['ff']) / 0.09)): add(tone(3000, 0.015, dec=400) * 0.08, C['ff'] + k * 0.09)
# --- boulder: lift strain, thud, crunch; promises: paper flaps -------------------------------------
x = np.arange(int(1.4 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-x * 8)) / SR) * np.exp(-x * 3) * 1.1 + lp(rng.standard_normal(len(x)), 40) * np.exp(-x * 5) * 3, C['land'])
for i in range(10): add(hp(rng.standard_normal(int(0.08 * SR)), 3) * np.hanning(int(0.08 * SR)) * 0.08, C['promises'] + i * 0.35)
# --- beach: waves and coins ------------------------------------------------------------------------
beach = win(S[13], S[17], 0.5)
mix += lp(rng.standard_normal(n), 60) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.14 * t)) * 0.9 * beach
for i in range(46):
    at_ = C['coins'] + i * 0.07 + 0.55
    if at_ < S[16] + 1: add(tone(rng.uniform(1900, 2600), 0.25, dec=14), at_, 0.05); add(tone(rng.uniform(3800, 4600), 0.18, dec=20), at_, 0.03)
# --- the phone on the desk: buzzing ring --------------------------------------------------------------
pr = win(C['ring'], C['off'], 0.02) * (np.sin(2 * np.pi * 0.8 * t) > -0.2)
mix += (np.sin(2 * np.pi * 880 * t) * 0.5 + np.sin(2 * np.pi * 1320 * t) * 0.3) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 12 * t))) * pr * 0.07 + np.sign(np.sin(2 * np.pi * 160 * t)) * pr * 0.03
add(tone(1500, 0.05, dec=90) * 0.25, C['off'])
for i, s0 in enumerate(np.arange(C['ring'] + 1.1, C['off'] - 0.2, 0.42)): add(lp(rng.standard_normal(int(0.07 * SR)), 25) * np.hanning(int(0.07 * SR)) * 0.6, s0)   # footsteps
# --- FAKE stamp, the clown honk, the 'caught you' sting ----------------------------------------------
add(lp(rng.standard_normal(int(0.2 * SR)), 15) * np.exp(-np.arange(int(0.2 * SR)) / SR * 25), C['fake'], 2.0); add(tone(120, 0.3, 'tri', dec=10), C['fake'], 0.3)
x = np.arange(int(0.35 * SR)) / SR; add(np.tanh(3 * np.sin(2 * np.pi * (330 - 60 * x) * x)) * np.sin(np.pi * x / 0.35) * 0.12, C['nose'])
for i, f in enumerate([523.3, 659.3, 784.0]): add(tone(f, 0.5, dec=5) * 0.1, C['caught'] + i * 0.08)
# --- UI pops and ticks -------------------------------------------------------------------------------
for p in T['pops']: add(tone(660, 0.12, dec=30) * 0.16, p); add(tone(990, 0.08, dec=40) * 0.07, p)
for p in T['oks']: add(tone(880, 0.35, dec=8) * 0.16, p); add(tone(1320, 0.4, dec=7) * 0.14, p + 0.09)
for p in T['nos']: add(tone(150, 0.32, 'tri', dec=9) * 0.22 + tone(156, 0.32, 'tri', dec=9) * 0.18, p)
# --- music pad: playful, minor at night, bright in the mornings and the fix ---------------------------
beat = 60 / 96
def pad(freqs, a, b, g):
    m = win(a, b, 0.8); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(freqs)) / len(freqs)
    return y * m * g * (0.75 + 0.25 * np.sin(2 * np.pi * t / (beat * 4)))
mix += pad([110.0, 130.8, 164.8], 0, C['bgm1'], 0.05) + pad([130.8, 164.8, 196.0], S[7], S[10], 0.04) + pad([146.8, 174.6, 220.0], S[10], S[13], 0.045)
mix += pad([174.6, 220.0, 261.6], S[13], S[17], 0.045) + pad([110.0, 130.8, 164.8], S[17], S[19], 0.04) + pad([130.8, 164.8, 196.0, 261.6], S[20], DUR, 0.05)
for b in range(int(DUR / beat)):
    bt = b * beat
    if (S[7] < bt < S[19] or S[20] < bt < DUR - 1.0): add(tone(65.4 if bt < S[20] else 73.4, beat * 0.6, dec=8) * 0.1, bt)
mix *= np.minimum(1, np.minimum(t / 0.3, (DUR - t) / 0.8)); mix = np.tanh(mix * 1.2); mix *= 0.7 / max(1e-6, np.abs(mix).max())
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bed.wav', round(DUR, 1), 's')
