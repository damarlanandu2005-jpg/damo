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

# air and wind
air = band(noise(DUR), 150, 900)
mix += air * env([(0, .02), (23.5, .03), (26, .20), (31, .24), (34, .03), (35, .018), (60.2, .02)]) * (0.75 + 0.25 * np.sin(t * 1.3) * np.sin(t * 0.47 + 1))
# rain
rain = band(noise(DUR), 900, 8000)
mix += rain * env([(0, 0), (25.8, 0), (27.2, .13), (32.6, .13), (34.4, 0), (60.2, 0)])
for at in np.arange(26.2, 34.0, 0.045): put(at + rng.random() * 0.04, tone(1400 + rng.random() * 2200, 0.025, 0.001, 150), 0.045)
# thunder: a crack, then rolling rumble
for at, g in ((29.62, 1.0), (24.6, 0.35), (32.7, 0.3)):
    d = 2.6; s = np.arange(int(SR * d)) / SR
    put(at, band(noise(d), None, 140) * np.exp(-s * 1.4) * (0.7 + 0.3 * np.sin(s * 17)), 1.5 * g)
    put(at, band(noise(0.3), 200, 4000) * np.exp(-s[:int(SR * 0.3)] * 14), 0.35 * g)
# drips after the rain
for at in (34.5, 34.9, 35.6, 36.2, 37.1, 37.9, 39.4, 40.6, 41.9, 43.9): put(at, tone(np.linspace(900, 1500, int(SR * 0.09)), 0.09, 0.002, 40), 0.07)
# his steps and the hoe scraping
for at in np.arange(0.25, 8.0, 0.5): put(at, step(), 0.45); put(at + 0.12, band(noise(0.25), 1200, 4000) * np.sin(np.linspace(0, np.pi, int(SR * 0.25))), 0.03)
for at in (8.2, 8.7, 9.15): put(at, step(), 0.4)
put(9.72, band(noise(0.18), 100, 1500) * np.exp(-np.linspace(0, 8, int(SR * 0.18))), 0.5); put(9.72, tone(190, 0.3, 0.002, 18), 0.18)      # hoe drops
put(10.75, step(), 0.3)
for at in np.arange(56.6, 60.0, 0.45): put(at, step(), 0.42)
# the bird and the grass
for at, n in ((1.8, 2), (6.4, 3), (12.4, 3), (15.8, 5), (17.7, 4), (19.4, 3), (22.9, 4), (24.2, 2), (42.9, 3), (44.6, 4), (47.5, 2), (49.7, 4), (51.2, 5), (57.6, 4), (59.0, 5)): call(at, 0.11, n)
for at in np.arange(17.6, 25.0, 0.66): put(at, rustle(0.2), 0.07)
for at in np.arange(46.3, 52.6, 0.4): put(at, rustle(0.18), 0.075)
put(12.35, rustle(0.5), 0.05); put(14.35, rustle(0.15), 0.1)
for at, d in ((21.5, 1.1), (27.6, 3.8), (42.75, 0.6), (43.7, 0.8), (44.6, 1.6), (52.7, 0.5)): put(at, flap(d), 0.16)
call(21.45, 0.13, 3, 2800); call(29.95, 0.15, 5, 2900)
for at in (53.3, 54.7, 56.9, 58.4):                       # the finished-nest song
    for i, f in enumerate((3400, 4200, 3800, 4800, 4400, 5200)): put(at + i * 0.1, chirp(f, f * 1.12, 0.085), 0.1)
for at in (8.9, 28.0, 30.3, 31.1): put(at, rustle(0.5), 0.09)
# towel
put(26.9, rustle(0.4), 0.12); put(53.9, rustle(0.5), 0.14); put(54.7, rustle(0.45), 0.12)
# a soft bed of music: low and bare at first, warmer once the bird starts again, rising at dusk
def pad(a, b, freqs, g, swell=1.5):
    d = b - a; s = np.arange(int(SR * d)) / SR
    x = sum(np.sin(2 * np.pi * f * s) + 0.3 * np.sin(2 * np.pi * f * 2.003 * s) for f in freqs) / len(freqs)
    put(a, x * np.minimum(1, s / swell) * np.minimum(1, (d - s) / swell), g)
pad(0, 12.5, (110, 130.8, 164.8), 0.05); pad(12, 25, (130.8, 164.8, 196), 0.045); pad(34, 43, (110, 130.8, 164.8), 0.05)
pad(42.5, 49.8, (130.8, 164.8, 196), 0.055); pad(49.3, 54, (174.6, 220, 261.6), 0.065, 0.8); pad(53.5, 60.2, (196, 246.9, 293.7, 392), 0.075, 0.8)
def pluck(f): return tone(f, 1.4, 0.004, 3.2) + 0.35 * tone(f * 2, 1.4, 0.004, 5)
for at, f in zip(np.arange(43.2, 49.4, 0.8), (392, 440, 523, 440, 523, 587, 659, 587)): put(at, pluck(f), 0.045)
for at, f in zip(np.arange(49.6, 59.6, 0.5), (523, 659, 784, 659, 880, 784, 659, 784, 880, 1047, 880, 784, 1047, 880, 784, 659, 784, 880, 1047, 1175)): put(at, pluck(f), 0.05)

mix = np.tanh(mix * 1.2); mix *= 0.85 / np.abs(mix).max()
with wave.open('sfx.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
if len(sys.argv) > 3:
    voice, video, out = sys.argv[1:4]
    flt = (f'[0:a]atempo={TEMPO},loudnorm=I=-15:TP=-1.5:LRA=9,aresample=44100,apad,atrim=0:{DUR},asplit[v][key];'
           '[1:a]volume=0.55[s];[s][key]sidechaincompress=threshold=0.04:ratio=3.5:attack=15:release=250[d];'
           '[v][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5,aresample=44100[a]')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', 'sfx.wav', '-i', video, '-filter_complex', flt, '-map', '2:v', '-map', '[a]',
                    '-c:v', 'libx264', '-crf', '22', '-preset', 'medium', '-maxrate', '7M', '-bufsize', '14M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(DUR), '-movflags', '+faststart', out], check=True)
    print('wrote', out)
