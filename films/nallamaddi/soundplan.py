"""plan.json for tools/audio/mix_plan.py (library cues) and ambience.wav (water, rain, wind, birds, city: made by code, no whoosh)."""
import json, sys, numpy as np, soundfile as sf, scipy.signal as ss, os
here = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(here + '/timing.json')); L = [a for a, b in T['lines']]; D = float(sys.argv[1]); SR = 44100
cues = [('crickets', .1, -17), ('creak', 5.4, -14), ('clunk', 7.52, -6), ('gasp', 9.2, -12), ('pop', 9.12, -9), ('ding', 16.03, -18), ('ding', 16.62, -18), ('bell', 18.3, -15), ('ding', 23.66, -10),
        ('clunk', 26.82, -8), ('womp_womp', 27.75, -11), ('pop', 30.9, -10), ('pop', 32.5, -10), ('ding', 37.0, -15), ('thunder', L[9] - .05, -13), ('drip', 39.9, -12), ('drip', 41.6, -12), ('ding', 46.5, -15),
        ('pop', 49.0, -12), ('clunk', 53.6, -12)] + [('pop', L[12] + .15 + (i + .6) * .6, -13) for i in range(6)] + [('ding', 56.6, -12), ('record_scratch', 63.02, -11), ('slide_down', 64.6, -13), ('bell', 68.3, -14)]
json.dump({'shots': [{'start': 0, 'sound': [{'name': n, 'at': round(t, 2), 'db': d} for n, t, d in cues]}]}, open(here + '/plan.json', 'w'))
N = int(D * SR); t = np.arange(N) / SR; rng = np.random.default_rng(5)
def band(lo, hi): return ss.sosfilt(ss.butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), rng.standard_normal(N))
def gate(a, b, f=.35): return np.clip((t - a) / f, 0, 1) * np.clip((b - t) / f, 0, 1)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def lfo(hz): return ss.sosfilt(ss.butter(2, hz, fs=SR, output='sos'), rng.standard_normal(N))
# pouring water: bright noise with fast random ripple, plus bubble blips
water = norm(band(600, 3800) * (1 + 0.8 * norm(lfo(18))))
for tb in np.cumsum(rng.exponential(.045, int(D / .045))):
    if tb > D - .1: break
    n = int(.04 * SR); f = rng.uniform(500, 1400); i = int(tb * SR); k = np.arange(n) / SR; water[i:i + n] += .5 * np.sin(2 * np.pi * (f * k + 4000 * k * k)) * np.hanning(n)
w = gate(9.12, L[4], .1) + gate(18.3, L[6]) * .5 + gate(L[8], L[9]) * .45 + gate(L[12], 58.6) * .8 + gate(L[14], D, 1) * .35
rain = norm(band(1200, 7000)) * gate(L[9], L[10], .5)
wind = norm(band(150, 500) * (1 + .7 * norm(lfo(.6)))) * (gate(0, L[9], 1) + gate(L[10], L[11]) + gate(L[14], D, 1))
city = (norm(band(50, 260)) + .25 * np.sign(np.sin(2 * np.pi * 392 * t)) * (gate(61.6, 61.85, .02) + gate(62.05, 62.45, .02))) * gate(L[13], L[14], .2)
birds = np.zeros(N)
for a, b in [(0.3, L[4]), (L[4], L[5]), (L[5], L[9]), (L[11], L[13]), (L[14], D - .3)]:
    x = a + .4
    while x < b - .5:
        for j in range(int(rng.integers(2, 5))):
            n = int(.07 * SR); i = int((x + j * .11) * SR); k = np.arange(n) / SR; f = rng.uniform(2600, 3600); birds[i:i + n] += np.sin(2 * np.pi * (f * k + rng.uniform(-6000, 9000) * k * k)) * np.hanning(n)
        x += rng.uniform(1.4, 3.2)
mix = .085 * water * w + .05 * rain + .03 * wind + .045 * city + .035 * birds
sf.write(here + '/ambience.wav', np.clip(mix, -1, 1), SR)
print(len(cues), 'cues')
