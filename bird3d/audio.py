# Sound made by code (no recordings): village air, birds, water, electric zaps, the blackout. Writes sfx.wav (mono 44.1 kHz).
import numpy as np, wave, sys
SR = 44100; D = 89; n = SR * D; t = np.arange(n) / SR; rng = np.random.default_rng(3); noise = rng.standard_normal(n)
lp = lambda x, k: np.convolve(x, np.ones(k) / k, 'same')
bp = lambda x, lo, hi: lp(x, max(1, SR // hi)) - lp(x, max(1, SR // lo))
win = lambda a, b, up=0.2, dn=0.3: np.clip((t - a) / up, 0, 1) * np.clip((b - t) / dn, 0, 1)
mix = bp(noise, 150, 900) * 0.12 * (0.7 + 0.3 * np.sin(t * 0.4))                       # soft wind
for k in range(40):                                                                      # little bird chirps
    c = 2 + k * 2.15 + rng.uniform(0, 1.2)
    if c < 82: f = 3200 + 600 * rng.random(); d = np.clip(t - c, 0, None); mix += np.sin(2 * np.pi * (f + 900 * np.sin(d * 40)) * d) * np.exp(-d * 14) * (t > c) * 0.06
mix += lp(bp(noise, 300, 3000), 3) * win(21.7, 24.4) * 0.2 + lp(bp(noise, 300, 3000), 3) * win(27.7, 30.5) * 0.2   # water running
def zap(a, b, g=0.5): return (bp(noise, 800, 9000) * (np.sin(t * 90) > -0.2) * 1.0 + np.sin(2 * np.pi * 120 * t) * 0.4) * win(a, b, 0.02, 0.2) * g
mix += zap(1.55, 2.15) + zap(49.3, 52.7, 0.45) + zap(63.3, 64.5, 0.5) + zap(81.6, 82.9, 0.5)
mix += 0.12 * np.sin(2 * np.pi * 50 * t) * (win(30.67, 53.0, 0.5, 0.5) + win(70, 79, 0.5, 0.5))              # mains hum while the line is live
d2 = np.clip(t - 82.7, 0, None); thump = np.sin(2 * np.pi * 45 * d2 * np.exp(-d2 * 2)) * np.exp(-d2 * 3) * (t > 82.7); mix += thump * 0.8    # breaker trip
mix *= np.where(t > 82.7, np.clip(1 - (t - 82.7) / 6, 0.3, 1), 1)
mix = np.tanh(mix * 1.4) * 0.7
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'sfx.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', D)
