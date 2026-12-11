# Sound made by code (no recordings). Writes sfx.wav (mono 44.1 kHz) timed to the picture. The owner's voice is mixed in later.
import numpy as np, wave, sys, json, os
SR = 44100; W = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'warp.json'))); D = int(np.ceil(W['duration'])); n = SR * D; tv = np.arange(n) / SR
# the picture runs on 'story' time; the voice sets the final time, so convert once and use story time everywhere below
t = np.zeros(n)
for v0, v1, s0, k in W['rows']:
    m = (tv >= v0) & (tv < v1); t[m] = s0 + (tv[m] - v0) * k
rng = np.random.default_rng(7)
def env(a, b, up=0.3, down=0.3):  # smooth 0..1 window between seconds a and b
    return np.clip((t - a) / up, 0, 1) * np.clip((b - t) / down, 0, 1)
def lp(x, k):  # moving-average low-pass
    return np.convolve(x, np.ones(k) / k, 'same')
def bp(x, lo, hi):
    return lp(x, max(1, SR // hi)) - lp(x, max(1, SR // lo))
noise = rng.standard_normal(n)
# crowd: murmur all along, cheer swells at the start, gasp then silence at the crash, big cheer at the finish
murmur = bp(noise, 300, 2500) * 0.5
swell = 0.25 + 0.75 * (0.5 + 0.5 * np.sin(t * 2.1)) ** 2
crowd = murmur * (env(0, 12, 0.5, 2) * 1.0 * swell + env(12, 34, 2, 0.4) * 0.35 + env(34, 36.5, 0.2, 0.6) * 0.9 + env(36.5, 57, 1.5, 1.5) * 0.12 + env(57, 64, 0.3, 1.5) * 1.1 * swell)
# engines: grid idle, launch at 11.6, flat-out race, fading away after the crash; sawtooth with rising pitch
f = np.where(t < 11.6, 90 + 6 * np.sin(t * 7), 90 + np.clip((t - 11.6) / 7, 0, 1) * 330)
ph = np.cumsum(f) / SR; eng = (2 * (ph % 1) - 1) * 0.6 + np.sin(2 * np.pi * ph * 2) * 0.3
eng = lp(eng, 3) * (env(0, 12, 1, 0.5) * 0.15 + env(11.6, 34.5, 0.4, 0.2) * 0.5 + env(34.5, 64, 0.1, 6) * 0.12 * (t < 44) + env(44, 62, 1, 2) * 0.12)
# crash: tyre screech, big thump, scraping metal, a few clangs, then a slow rumble
crash = bp(noise, 1500, 6000) * env(33.8, 35.2, 0.1, 0.8) * 0.5
for tt, g in [(34.3, 1.0), (34.8, 0.6), (35.3, 0.7), (35.8, 0.5), (36.2, 0.4)]:
    thump = np.sin(2 * np.pi * 55 * (t - tt) * np.exp(-(t - tt) * 3)) * np.exp(-(t - tt) * 5) * (t > tt)
    crash += thump * g + bp(noise, 200, 3000) * np.exp(-(t - tt) * 9) * (t > tt) * g * 0.7
for tt in (34.6, 35.0, 35.5, 36.4, 37.0):  # metal clangs
    crash += np.sin(2 * np.pi * rng.uniform(700, 1500) * (t - tt)) * np.exp(-(t - tt) * 14) * (t > tt) * 0.25
mix = crowd + eng * 0.8 + crash
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.6) * 0.85
out = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'sfx.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('wrote', len(out) / SR, 's')
