"""SFX + music bed for biryani3d (no voice, no whoosh). Timings come from script.js, so retime after the real mp3 exists.
python3 audio.py  ->  out/bf_bed.wav (44.1 kHz mono, about -23 LUFS so the voice sits on top)."""
import json, subprocess, wave
import numpy as np
SR = 44100
T = json.loads(subprocess.run(['node', '--no-warnings', '-e', """
import('./script.js').then(s=>{const o={dur:s.DURATION,S:[],at:{}};for(let n=1;n<=16;n++)o.S.push(s.S(n));
const f=(n,x)=>s.at(n,x);o.at={tap:f(6,.62),gulp:f(6,.9),reveal:f(14,.5),bag:f(16,.5),shake:f(16,.36),eatA:f(15,.2),eatB:f(15,.6)};console.log(JSON.stringify(o))})"""], capture_output=True, text=True, check=True).stdout)
DUR, S, A = T['dur'] + 0.6, T['S'], T['at']
rng = np.random.default_rng(7)
n = int(DUR * SR); t = np.arange(n) / SR
mix = np.zeros(n)
def add(x, at, g=1.0):
    i = int(at * SR); j = min(n, i + len(x))
    if i < n and j > i: mix[i:j] += x[:j - i] * g
def lp(x, k):   # simple moving-average low-pass
    return np.convolve(x, np.ones(k) / k, mode='same')
def env(m, a=0.005, d=0.1):
    e = np.ones(m); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); nd = max(1, int(d * SR)); e[-nd:] = np.linspace(1, 0, nd); return e
def tone(f, dur, wave_='tri', a=0.005, d=0.08):
    x = np.arange(int(dur * SR)) / SR
    y = np.sin(2 * np.pi * f * x) if wave_ == 'sin' else 2 * np.abs(2 * ((f * x) % 1) - 1) - 1
    return y * env(len(x), a, d) * np.exp(-x * 3.0)
# --- ambience: warm crowd murmur in the hall, night air at the gate -------------------------------
hall0, hall1 = S[2], S[15]            # lines 3..15 are in the hall
noise = rng.standard_normal(n)
murmur = lp(noise, 40) * (1 + 0.4 * np.sin(2 * np.pi * 0.3 * t) + 0.3 * np.sin(2 * np.pi * 0.77 * t + 1))
w_hall = np.clip(np.minimum((t - hall0) / 0.6, (hall1 - t) / 0.6), 0, 1)
mix += murmur * (0.55 * w_hall + 0.2 * (1 - w_hall))
air = lp(rng.standard_normal(n), 300) * 2.5
mix += air * (1 - w_hall) * 0.25
# --- fans, steam sizzle at the buffet --------------------------------------------------------------
mix += np.sin(2 * np.pi * 52 * t) * 0.012 * w_hall
sizz = np.clip(np.minimum((t - S[4]) / 0.5, (S[11] - t) / 0.5), 0, 1)
mix += (rng.standard_normal(n) - lp(rng.standard_normal(n), 6)) * 0.03 * sizz * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * t))
# --- cutlery clinks: sparse bright pings in the hall; denser while eating ----------------------------
for at_, rate in ((hall0, 1.2), (A['eatA'], 3.0)):
    end = hall1 if at_ == hall0 else T['dur'] - 8
    for ct in np.arange(at_, end, 1 / rate):
        ct += rng.uniform(0, 0.8 / rate); f = rng.choice([2400, 3100, 3700, 4400]); x = np.arange(int(0.18 * SR)) / SR
        add(np.sin(2 * np.pi * f * x) * np.exp(-x * 28) * 0.05, ct)
# --- story hits (all short, all dry: no whoosh) --------------------------------------------------------
x = np.arange(int(0.22 * SR)) / SR
add(np.sin(2 * np.pi * 95 * x * np.exp(-x * 6)) * np.exp(-x * 14) * 0.7, A['tap'])                 # shoulder tap thud
add(lp(rng.standard_normal(int(0.1 * SR)), 12) * 0.15, A['tap'])
for k, (dt, f) in enumerate(((0, 180), (0.18, 140))):                                          # gulp
    y = np.arange(int(0.14 * SR)) / SR; add(np.sin(2 * np.pi * (f - 90 * y) * y) * np.exp(-y * 20) * 0.5, A['gulp'] + dt)
for dt, f in ((0, 520), (0.12, 780), (0.24, 1040)):                                            # the reveal sting: three rising plinks
    add(tone(f, 0.3, 'sin') * 0.45, A['reveal'] + dt)
add(tone(440, 0.5, 'tri') * 0.3, A['shake']); add(tone(660, 0.6, 'tri') * 0.3, A['shake'] + 0.01)  # handshake chime
for dt in (0, 0.07, 0.14): add(lp(rng.standard_normal(int(0.08 * SR)), 5) * np.exp(-np.arange(int(0.08 * SR)) / SR * 40) * 0.5, A['bag'] + dt)  # bag rustle
# --- a small original pizzicato bed, 104 bpm, C pentatonic, a bass on every second beat -----------------
beat = 60 / 104; scale = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3]
for b in range(int(DUR / beat)):
    bt = b * beat
    if bt < 0.4 or bt > T['dur'] - 0.5: continue
    amp = 0.7 if S[2] < bt < S[15] else 0.55
    if b % 2 == 0: add(tone(130.8 if (b // 8) % 2 == 0 else 98.0, beat * 0.9, 'sin', 0.004, 0.1), bt, 0.22 * amp)
    if b % 4 in (1, 3): add(tone(scale[(b * 3 + b // 4) % len(scale)], beat * 0.5, 'tri'), bt + beat * 0.5, 0.11 * amp)
# --- normalise (peak -3 dB, fade in/out) and write -----------------------------------------------------
mix *= np.minimum(1, np.minimum(t / 0.5, (DUR - t) / 0.8)); mix = np.tanh(mix * 1.1); mix *= 0.7 / max(1e-6, np.abs(mix).max())
import os; os.makedirs('out', exist_ok=True)
with wave.open('out/bf_bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote out/bf_bed.wav', round(DUR, 1), 's')
