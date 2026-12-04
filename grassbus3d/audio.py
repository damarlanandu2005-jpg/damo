# Synthesized wind, grass, bus and footsteps on the same timeline as the picture. No recordings, no voice.
import numpy as np, wave
SR, DUR, ARRIVE = 44100, 11.0, 7.4
rng = np.random.default_rng(7)
N = int(SR * DUR); T = np.arange(N) / SR
mix = np.zeros((N, 2))
def noise(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    f *= 1 / (1 + (lo / (fr + 1)) ** 4) / (1 + (fr / hi) ** 4)
    s = np.fft.irfft(f, n); return s / np.sqrt(np.mean(s ** 2))
def put(t, s, g=1.0, pan=0.0):
    i = int(t * SR); s = s[:N - i]
    mix[i:i + len(s), 0] += s * g * (1 - max(0, pan)); mix[i:i + len(s), 1] += s * g * (1 + min(0, pan))
def smooth(points): return np.interp(T, *zip(*points))
def env(d, a=0.005, decay=30):
    t = np.arange(int(SR * d)) / SR; return np.minimum(1, t / a) * np.exp(-t * decay)

# wind: gusts rise and fall; each ear gets its own air
gust = 0.62 + 0.22 * np.sin(T * 2.4) + 0.16 * np.sin(T * 5.7 + 1) * np.sin(T * 0.9)
rush = smooth([(0, 1), (6.4, 1), (7.0, 1.6), (7.6, 1.1), (11, 0.85)])      # the bus pushes air ahead of itself
for ch in range(2):
    g = np.roll(gust, ch * 6000)
    mix[:, ch] += noise(N, 90, 420) * g * rush * 0.085 + noise(N, 380, 1300) * g ** 3 * rush * 0.045
    mix[:, ch] += noise(N, 2800, 8500) * g ** 2 * (0.75 + 0.25 * noise(N, 4, 14) / 2) * 0.017   # grass rustle

# engine: far and quiet, louder as it comes, then idling
v, brake = 11.0, 2.6
tb = ARRIVE - brake
speed = np.where(T < tb, v, np.where(T < ARRIVE, v - v * (T - tb) / brake, 0.0))
f = 31 + speed * 3.1 + np.sin(T * 13) * 0.6
ph = 2 * np.pi * np.cumsum(f) / SR
engine = sum(np.sin(ph * k + k) / k ** 0.9 for k in range(1, 9)) * (0.72 + 0.28 * np.sin(ph * 0.5) ** 2)
loud = smooth([(0, 0.004), (2, 0.012), (4.5, 0.045), (6.4, 0.12), (ARRIVE, 0.085), (7.9, 0.05), (11, 0.045)])
road = noise(N, 120, 1500) * speed / v * loud * 0.45
mix += (engine * loud * 0.8 + road)[:, None]

# two horn beeps with the headlight flashes
def horn(d):
    t = np.arange(int(SR * d)) / SR
    s = sum(np.sin(2 * np.pi * fq * k * t) / k ** 1.3 for fq in (311, 392) for k in range(1, 7))
    return s * np.minimum(1, t / 0.012) * np.minimum(1, (d - t) / 0.04)
put(4.55, horn(0.17), 0.055, -0.3); put(4.9, horn(0.22), 0.065, -0.3)

# brakes squeal, then a puff of air
d = 0.75; t = np.arange(int(SR * d)) / SR
sq = np.sin(2 * np.pi * np.cumsum(2150 - 380 * t + 25 * np.sin(2 * np.pi * 23 * t)) / SR)
put(6.7, sq * np.sin(np.pi * t / d) ** 1.5, 0.022)
put(ARRIVE + 0.02, noise(int(SR * 0.5), 1500, 9000) * env(0.5, 0.02, 8), 0.07)
# door: hiss, rattle of two leaves, a knock when open
put(ARRIVE + 0.42, noise(int(SR * 0.7), 2000, 10000) * env(0.7, 0.04, 5), 0.05, -0.2)
for k in range(7): put(ARRIVE + 0.5 + k * 0.1, noise(int(SR * 0.04), 500, 3500) * env(0.04, 0.002, 90), 0.05, -0.2)
def knock(f0, d=0.18):
    t = np.arange(int(SR * d)) / SR; return (np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 2.7 * t)) * env(d, 0.002, 28)
put(ARRIVE + 1.26, knock(120), 0.14, -0.2)
# footsteps on the road, then up the metal steps
for k, t0 in enumerate(np.arange(ARRIVE + 1.62, 10.2, 0.27)): put(t0, noise(int(SR * 0.08), 150, 1800) * env(0.08, 0.003, 55), 0.09, -0.1 * (k % 2))
for t0, fq in ((10.28, 260), (10.52, 235), (10.74, 210)): put(t0, knock(fq, 0.22), 0.11, -0.2)

mix *= np.minimum(1, np.minimum(T / 0.25, (DUR - T) / 0.2))[:, None]
mix *= 0.7 / np.abs(mix).max()
with wave.open('/home/claude/grass/snd/mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
