# Original sound bed for the epic motion test (all synthesised, no samples, no whoosh) -> out/bed.wav
import numpy as np, soundfile as sf, os
SR, DUR = 48000, 16.0
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(3)
t = np.arange(N) / SR
def put(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); j = min(N, i + len(sig)); s = sig[:j - i] * gain
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(n, a=0.005, d=0.2):
    x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def noise(sec): return rng.standard_normal(int(sec * SR))
def lowpass(x, k):  # one-pole
    y = np.empty_like(x); acc = 0.0; a = k
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
# drone: tanpura-like Sa-Pa with slow shimmer, plus a soft low pad
f0 = 110.0
drone = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.2 * t * (k + 1))) * g for k, (f, g) in enumerate([(f0, .5), (f0 * 1.5, .3), (f0 * 2, .25), (f0 * 3, .1), (f0 * 4.5, .05)]))
drone *= 0.06 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * t)); L += drone; R += drone
# footsteps on the path (0-3 s)
step = lowpass(noise(0.12), 0.08) * env(int(0.12 * SR), 0.003, 0.03) * 3
for k in range(6): put(step, 0.35 + k * 0.6, 0.35, -0.2)
# bow: creak while drawing, twang on release, thunk into the tree
cr = np.sin(2 * np.pi * (180 + 40 * np.linspace(0, 1, int(1.1 * SR))) * np.arange(int(1.1 * SR)) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 23 * np.arange(int(1.1 * SR)) / SR)))
cr = lowpass(cr, 0.2) * np.linspace(0.2, 1, len(cr)) * 0.12
def twang():
    n = int(0.6 * SR); x = np.arange(n) / SR; return (np.sin(2 * np.pi * 196 * x) + 0.5 * np.sin(2 * np.pi * 392 * x * (1 + 0.01 * np.exp(-x * 20)))) * env(n, 0.002, 0.15) * 0.5
thunk = (lowpass(noise(0.15), 0.15) * 2 + np.sin(2 * np.pi * 90 * np.arange(int(0.15 * SR)) / SR)) * env(int(0.15 * SR), 0.001, 0.04)
put(cr, 4.3, 1.0); put(twang(), 6.0, 0.9); put(thunk, 6.32, 0.8, 0.3)
# Kurukshetra: hooves (four beats per stride), wheel rumble, conch-like horn at the start, bow volley
stride = 1 / 2.3; hoof = lowpass(noise(0.07), 0.25) * env(int(0.07 * SR), 0.002, 0.02) * 2.5 + np.sin(2 * np.pi * 70 * np.arange(int(0.07 * SR)) / SR) * env(int(0.07 * SR), 0.002, 0.03)
k = 0
for s0 in np.arange(7.2, 16, stride):
    for off, g in [(0, 1), (0.09, .8), (0.22, .9), (0.30, .7)]: put(hoof, s0 + off + rng.uniform(0, .015), 0.5 * g * min(1, (s0 - 7.0) / 1.2), rng.uniform(-.3, .3))
rum = lowpass(noise(9.0), 0.02) * 1.5; rum *= np.minimum(1, np.arange(len(rum)) / SR / 1.5); put(rum, 7.0, 0.5)
hn = int(1.6 * SR); x = np.arange(hn) / SR; horn = sum(np.sin(2 * np.pi * 220 * h * x * (1 + 0.004 * np.sin(2 * np.pi * 5 * x))) / h for h in range(1, 7)) * np.minimum(1, x / 0.25) * np.minimum(1, (1.6 - x) / 0.5) * 0.12
put(horn, 7.3, 1.0)
put(cr[:int(1.1 * SR)], 12.5, 1.0)
for i in range(3): put(twang(), 14.0 + i * 0.18, 0.8, 0.2)
# drum pulse under the gallop
dn = int(0.25 * SR); drum = np.sin(2 * np.pi * 80 * np.arange(dn) / SR * (1 + 0.5 * np.exp(-np.arange(dn) / SR * 30))) * env(dn, 0.002, 0.12)
for s0 in np.arange(7.4, 15.8, stride * 2): put(drum, s0, 0.35)
fade = np.minimum(1, np.minimum(t / 0.3, (DUR - t) / 0.6)); L *= fade; R *= fade
m = max(np.abs(L).max(), np.abs(R).max()); L /= m / 0.8; R /= m / 0.8
os.makedirs('out', exist_ok=True); sf.write('out/bed.wav', np.stack([L, R], 1), SR); print('bed ok')
