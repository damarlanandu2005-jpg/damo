# Sound for the haircut film (no voice): street hum, footsteps, snips, sparkle, coin, soft pops and a small tune.
# python3 audio.py  ->  out/bed.wav. Times follow main.js.
import numpy as np, wave, os, re
SR, DUR = 44100, 34.5
rng = np.random.default_rng(11); N = int(SR * DUR); mix = np.zeros(N)
def T(d): return np.arange(int(SR * d)) / SR
def put(at, x, g=1.0):
    i = int(at * SR); j = min(N, i + len(x))
    if j > i >= 0: mix[i:j] += x[:j - i] * g
def noise(d, lo, hi):
    n = int(SR * d); f = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR); f[(fr < lo) | (fr > hi)] = 0
    s = np.fft.irfft(f, n); return s / (np.abs(s).max() + 1e-9)
def tone(f, d, dec):
    t = T(d); s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * dec); s[:90] *= np.linspace(0, 1, 90); return s
put(0, noise(8.0, 80, 500) * np.minimum(1, np.minimum(T(8.0) / 0.4, (8.0 - T(8.0)) / 0.4)), 0.05)      # street
for t in np.arange(0.3, 7.6, 0.45): put(t, noise(0.08, 150, 1500) * np.exp(-T(0.08) * 55), 0.16)
snips = [float(x) for x in re.findall(r'[\d.]+', re.search(r'SNIPS\s*=\s*\[([^\]]*)\]', open('main.js').read()).group(1))]
for t in snips:
    for k in (0, 0.07): put(t - 0.04 + k, noise(0.035, 3000, 9000) * np.exp(-T(0.035) * 130), 0.3)
for i, f in enumerate([1319, 1568, 2093, 2637]): put(17.45 + i * 0.09, tone(f, 0.5, 8), 0.12)          # the new look
put(9.25, tone(660, 0.18, 18), 0.25); put(24.6, tone(440, 0.2, 14), 0.2)
for t in np.arange(25.5, 26.9, 0.32): put(t, noise(0.05, 700, 4000) * np.exp(-T(0.05) * 70), 0.22)      # claps
put(30.2, tone(2400, 0.5, 9), 0.2); put(31.45, tone(1760, 0.6, 7), 0.25); put(31.53, tone(2349, 0.6, 7), 0.18)
put(32.7, tone(660, 0.18, 18), 0.2)
notes = [392, 440, 523, 440, 392, 330, 392, 294]
for b in range(int(DUR / 0.5)): put(b * 0.5, tone(notes[b % 8] / 2 if b % 4 == 0 else notes[b % 8], 0.45, 7), 0.07)
t = np.arange(N) / SR; mix *= np.minimum(1, np.minimum(t / 0.3, (DUR - t) / 0.8)); mix *= 0.7 / np.abs(mix).max()
os.makedirs('out', exist_ok=True)
with wave.open('out/bed.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
