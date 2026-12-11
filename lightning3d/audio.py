"""Sound bed for lightning3d (no voice, no whoosh): rain, thunder on every strike, electric crackle while current flows,
soft pops for the labels, plane hum, a calm evening at the end, and a small original music pad. Times come from script.js.
python3 audio.py  ->  out/bed.wav (44.1 kHz mono). Mix with the voice: see NOTES.md."""
import json, subprocess, wave, os
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[0],at:{},cue:s.CUE};for(let n=1;n<=29;n++)o.S.push(s.S(n));
const f=(n,x)=>s.at(n,x);o.pops=[s.S(4)+0.3,s.CUE.xmark+0.25,f(7,0.25),f(8,0.62),s.S(11)+0.2,s.CUE.safeX-0.4,s.S(18)+0.2,f(19,0.8),f(22,0)-0.35,f(22,0),f(22,0.5),f(23,0),f(24,0.5),s.CUE.card1,s.CUE.card2,s.CUE.cta+0.2,...[1,5,9,13,17,21,24,27].map(n=>s.S(n)+0.15)];
o.oks=[s.S(4)+0.5,f(22,0)+0.5,s.CUE.safeX-0.2,s.CUE.card2+0.1];o.nos=[s.CUE.xmark,f(22,0.5)+0.5,f(23,0)+0.5];console.log(JSON.stringify(o))})"""], capture_output=True, text=True, check=True).stdout)
DUR, S, C = T['dur'] + 0.3, T['S'], T['cue']
rng = np.random.default_rng(11)
n = int(DUR * SR); t = np.arange(n) / SR
mix = np.zeros(n)
def add(x, at, g=1.0):
    i = int(at * SR); j = min(n, i + len(x))
    if i < n and j > i: mix[i:j] += x[:j - i] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def hp(x, k): return x - lp(x, k)
def win(a, b, f=0.4):   # 0..1 window between times a and b with soft edges
    return np.clip(np.minimum((t - a) / f, (b - t) / f), 0, 1)
def tone(f, dur, kind='sin', dec=3.0, a=0.005):
    x = np.arange(int(dur * SR)) / SR; y = np.sin(2 * np.pi * f * x) if kind == 'sin' else 2 * np.abs(2 * ((f * x) % 1) - 1) - 1
    e = np.minimum(1, x / a) * np.exp(-x * dec); e[-200:] *= np.linspace(1, 0, 200); return y * e
# --- where it rains (storm road scenes) --------------------------------------------------------------
storm = np.maximum.reduce([win(0, S[9]), win(S[17], S[24]), np.zeros(n)])
rainN = hp(rng.standard_normal(n), 3) * 0.05 + lp(rng.standard_normal(n), 30) * 0.12
rainN *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.17 * t)
mix += rainN * storm
for k in range(int(DUR * 22)):   # individual drops ticking on the car and the road
    at_ = rng.uniform(0, DUR); i = int(at_ * SR)
    if i < n and storm[i] > 0.3: add(tone(rng.uniform(2500, 5200), 0.03, dec=160) * rng.uniform(0.02, 0.06), at_)
# --- the umbrella: drops tapping the canopy -----------------------------------------------------------
umb = win(S[9], S[13])
for k in range(int((S[13] - S[9]) * 26)):
    at_ = rng.uniform(S[9], S[13]); add(tone(rng.uniform(900, 1700), 0.05, dec=90) * rng.uniform(0.03, 0.08), at_)
mix += hp(rng.standard_normal(n), 4) * 0.02 * umb
# --- thunder: a sharp crack, then a long low rumble ------------------------------------------------------
def thunder(at_, g=1.0, far=False):
    L = int(4.5 * SR); x = np.arange(L) / SR
    crack = hp(rng.standard_normal(L), 2) * np.exp(-x * (40 if not far else 12)) * (0.2 if far else 1.0)
    rum = lp(rng.standard_normal(L), 300) * 18 * (np.minimum(1, x / 0.15)) * np.exp(-x * 0.9) * (1 + 0.5 * np.sin(2 * np.pi * 1.3 * x + 1) * np.sin(2 * np.pi * 0.4 * x))
    add((crack * 0.8 + rum) * g, at_ + (0.25 if far else 0.0))
for key, g, far in (('bolt1', 1.0, False), ('bolt2', 1.0, False), ('sky1', 0.8, True), ('sky2', 0.7, True), ('sky3', 0.6, True), ('boltX', 0.9, False), ('boltT', 1.0, False), ('boltP', 0.8, False)): thunder(C[key], g, far)
# --- electric crackle while the current runs ---------------------------------------------------------
def crackle(a, b, g=0.25):
    m = win(a, b, 0.15); buzz = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.3 + hp(rng.standard_normal(n), 2) * (rng.random(n) < 0.004) * 4
    return buzz * m * g
mix += crackle(C['flowX'] - 0.3, S[17] - 0.2, 0.18) + crackle(C['boltT'] + 0.1, C['jumpT'] + 1.8, 0.2) + crackle(C['boltP'], C['boltP'] + 2.0, 0.16) + crackle(C['bolt1'], C['bolt1'] + 2.4, 0.14)
x = np.arange(int(0.25 * SR)) / SR; add(hp(rng.standard_normal(len(x)), 2) * np.exp(-x * 18) * 0.9, C['jumpT'])        # the side-flash snap
# --- the plane: engine hum and wind -------------------------------------------------------------------
sky = win(S[24], S[27], 0.3)
mix += (lp(rng.standard_normal(n), 60) * 0.5 + np.sin(2 * np.pi * 92 * t) * 0.03 + np.sin(2 * np.pi * 184 * t) * 0.012) * sky
# --- the calm evening after: crickets ----------------------------------------------------------------
eve = win(S[27], DUR)
chirp = (np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0.3) * (np.sin(2 * np.pi * 1.1 * t) > 0.2)) * 0.02
mix += chirp * eve + lp(rng.standard_normal(n), 400) * 0.3 * eve
# --- UI: soft pops for labels, a bright double chime for a tick, a low buzz for a cross -------------------
for p in T['pops']: add(tone(660, 0.12, dec=30) * 0.18, p); add(tone(990, 0.08, dec=40) * 0.08, p)
for p in T['oks']: add(tone(880, 0.35, dec=8) * 0.18, p); add(tone(1320, 0.4, dec=7) * 0.16, p + 0.09)
for p in T['nos']: add(tone(150, 0.32, 'tri', dec=9) * 0.25 + tone(156, 0.32, 'tri', dec=9) * 0.2, p)
# --- music: a slow original pad; tense minor in the storm, warm major at the end -----------------------
beat = 60 / 84
def pad(freqs, a, b, g):
    m = win(a, b, 1.2); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(freqs)) / len(freqs)
    return y * m * g * (0.75 + 0.25 * np.sin(2 * np.pi * t / (beat * 4)))
mix += pad([110.0, 130.8, 164.8], 0, S[9], 0.05) + pad([146.8, 174.6, 220.0], S[9], S[13], 0.045) + pad([98.0, 116.5, 146.8], S[13], S[24], 0.05)
mix += pad([130.8, 164.8, 196.0], S[24], S[27], 0.045) + pad([130.8, 164.8, 196.0, 261.6], S[27], DUR, 0.06)
for b in range(int(DUR / beat)):   # a soft low pulse every beat
    bt = b * beat
    if 0.5 < bt < DUR - 1.0: add(tone(55 if bt < S[27] else 65.4, beat * 0.8, dec=6) * 0.12, bt)
# --- normalise (peak about -3 dB, fade in/out) and write --------------------------------------------------
mix *= np.minimum(1, np.minimum(t / 0.3, (DUR - t) / 0.8)); mix = np.tanh(mix * 1.2); mix *= 0.7 / max(1e-6, np.abs(mix).max())
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bed.wav', round(DUR, 1), 's')
