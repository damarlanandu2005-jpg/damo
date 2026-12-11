# Sound for the weaver film, all synthesised (no whoosh), then mixed under the narration.
#   python3 audio.py voice.mp3 silent.mp4 out.mp4
import subprocess, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR, DUR, TEMPO = 44100, 60.2, 1.1
N = int(SR * DUR); rng = np.random.default_rng(7)
mix = np.zeros(N)
t = np.arange(N) / SR
def put(at, x, g=1.0):
    i = int(at * SR)
    if i >= N: return
    x = x[:N - i]; mix[i:i + len(x)] += x * g
def band(x, lo=None, hi=None):
    if lo and hi: s = butter(2, [lo, hi], 'bandpass', fs=SR, output='sos')
    elif lo: s = butter(2, lo, 'highpass', fs=SR, output='sos')
    else: s = butter(2, hi, 'lowpass', fs=SR, output='sos')
    return sosfilt(s, x)
def noise(d): return rng.standard_normal(int(SR * d))
def env(keys): return np.interp(t, [k for k, _ in keys], [v for _, v in keys])
def tone(f, d, a=0.005, dec=6.0):
    x = np.arange(int(SR * d)) / SR
    f = np.broadcast_to(f, x.shape)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, x / a) * np.exp(-x * dec)
def chirp(f0, f1, d=0.09):
    x = np.arange(int(SR * d)) / SR
    return tone(f0 + (f1 - f0) * x / d, d, 0.008, 18) * np.sin(np.pi * x / d)
def call(at, g=0.12, n=4, base=3600):                     # weaver chatter
    for i in range(n): put(at + i * 0.11 + rng.random() * 0.02, chirp(base + rng.random() * 600, base + 1300 + rng.random() * 500, 0.07), g)
def step(): return band(noise(0.12), 80, 900) * np.exp(-np.arange(int(SR * 0.12)) / SR * 38)
def rustle(d=0.25): x = band(noise(d), 1800, 7000); return x * np.sin(np.linspace(0, np.pi, len(x))) * (0.4 + 0.6 * np.abs(np.sin(np.linspace(0, 40, len(x)))))
def flap(d, rate=14):
    x = band(noise(d), 300, 2500); s = np.arange(len(x)) / SR
    return x * np.maximum(0, np.sin(2 * np.pi * rate * s)) ** 3

# air; wind that rises for each blow
air = band(noise(DUR), 150, 900)
mix += air * env([(0, .02), (7.6, .03), (9.0, .20), (11.4, .24), (12.4, .03), (24.9, .025), (25.9, .18), (27.2, .17), (28.1, .02), (60.2, .02)]) * (0.75 + 0.25 * np.sin(t * 1.3) * np.sin(t * 0.47 + 1))
# rain
rain = band(noise(DUR), 900, 8000)
mix += rain * env([(0, 0), (8.5, 0), (9.6, .12), (11.8, .12), (12.5, 0), (25.2, 0), (25.9, .06), (27.2, .06), (27.9, 0), (60.2, 0)])
for at in np.r_[np.arange(8.9, 12.2, 0.05), np.arange(25.7, 27.5, 0.07)]: put(at + rng.random() * 0.04, tone(1400 + rng.random() * 2200, 0.025, 0.001, 150), 0.045)
# thunder: a crack, then rolling rumble
for at, g in ((10.66, 1.0), (8.3, 0.35), (26.5, 0.3)):
    d = 2.2; s = np.arange(int(SR * d)) / SR
    put(at, band(noise(d), None, 140) * np.exp(-s * 1.5) * (0.7 + 0.3 * np.sin(s * 17)), 1.5 * g)
    put(at, band(noise(0.3), 200, 4000) * np.exp(-s[:int(SR * 0.3)] * 14), 0.35 * g)
# drips after the wind
for at in (12.5, 13.1, 14.0, 15.4, 17.6, 18.8, 28.4, 29.9): put(at, tone(np.linspace(900, 1500, int(SR * 0.09)), 0.09, 0.002, 40), 0.07)
# his steps and the hoe
for at in np.arange(0.2, 2.9, 0.5): put(at, step(), 0.45); put(at + 0.12, band(noise(0.25), 1200, 4000) * np.sin(np.linspace(0, np.pi, int(SR * 0.25))), 0.03)
put(3.05, band(noise(0.18), 100, 1500) * np.exp(-np.linspace(0, 8, int(SR * 0.18))), 0.5); put(3.05, tone(190, 0.3, 0.002, 18), 0.18)      # hoe drops
put(4.1, step(), 0.3)
for at in np.arange(56.7, 60.0, 0.45): put(at, step(), 0.42)
# the bird and the grass
for at, n in ((1.0, 2), (4.6, 5), (5.8, 3), (7.2, 2), (18.5, 3), (20.9, 4), (23.0, 3), (28.0, 4), (34.3, 2), (40.0, 4), (42.4, 5), (52.1, 4), (55.2, 5)): call(at, 0.11, n)
for at in np.r_[np.arange(0.5, 7.9, 0.66), np.arange(22.9, 25.2, 0.45), np.arange(28.6, 42.2, 0.55)]: put(at, rustle(0.2), 0.065)
for at, d in ((8.3, 1.4), (9.8, 1.2), (18.4, 0.7), (19.6, 1.0), (20.6, 2.2), (25.6, 1.7), (27.9, 0.6), (42.3, 0.7), (53.7, 1.6)): put(at, flap(d), 0.15)
call(8.5, 0.13, 3, 2800); call(10.9, 0.14, 4, 2900); call(25.7, 0.13, 3, 2800); call(53.75, 0.12, 2, 2700)
for at in (43.4, 52.6, 55.6, 57.0, 58.5):                  # the finished-nest song
    for i, f in enumerate((3400, 4200, 3800, 4800, 4400, 5200)): put(at + i * 0.1, chirp(f, f * 1.12, 0.085), 0.09)
for at in (9.5, 10.2, 10.9, 25.9, 26.6): put(at, rustle(0.5), 0.09)
for at in (46.4, 47.4): put(at, rustle(0.5), 0.13)         # towel
# a soft bed of music: low and bare at first, warmer once the bird starts again, rising at dusk
def pad(a, b, freqs, g, swell=1.5):
    d = b - a; s = np.arange(int(SR * d)) / SR
    x = sum(np.sin(2 * np.pi * f * s) + 0.3 * np.sin(2 * np.pi * f * 2.003 * s) for f in freqs) / len(freqs)
    put(a, x * np.minimum(1, s / swell) * np.minimum(1, (d - s) / swell), g)
pad(0, 8.6, (110, 130.8, 164.8), 0.05); pad(12, 18.8, (110, 130.8, 164.8), 0.05); pad(18.3, 25.4, (130.8, 164.8, 196), 0.055)
pad(27.7, 34.4, (130.8, 164.8, 196), 0.05); pad(33.9, 43, (174.6, 220, 261.6), 0.055); pad(42.6, 49.9, (174.6, 220, 261.6), 0.065, 0.8); pad(49.4, 60.2, (196, 246.9, 293.7, 392), 0.075, 0.8)
def pluck(f): return tone(f, 1.4, 0.004, 3.2) + 0.35 * tone(f * 2, 1.4, 0.004, 5)
for at, f in zip(np.arange(18.5, 24.5, 0.8), (392, 440, 523, 440, 523, 587, 659, 587)): put(at, pluck(f), 0.045)
for at, f in zip(np.arange(49.8, 59.6, 0.5), (523, 659, 784, 659, 880, 784, 659, 784, 880, 1047, 880, 784, 1047, 880, 784, 659, 784, 880, 1047, 1175)): put(at, pluck(f), 0.05)

mix = np.tanh(mix * 1.2); mix *= 0.85 / np.abs(mix).max()
with wave.open('sfx.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
if len(sys.argv) > 3:
    voice, video, out = sys.argv[1:4]
    flt = (f'[0:a]atempo={TEMPO},loudnorm=I=-15:TP=-1.5:LRA=9,aresample=44100,apad,atrim=0:{DUR},asplit[v][key];'
           '[1:a]volume=0.55[s];[s][key]sidechaincompress=threshold=0.04:ratio=3.5:attack=15:release=250[d];'
           '[v][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5,aresample=44100[a]')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', 'sfx.wav', '-i', video, '-filter_complex', flt, '-map', '2:v', '-map', '[a]', '-vf', 'ass=captions.ass',
                    '-c:v', 'libx264', '-crf', '22', '-preset', 'medium', '-maxrate', '7M', '-bufsize', '14M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(DUR), '-movflags', '+faststart', out], check=True)
    print('wrote', out)
