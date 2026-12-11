# Sound for the weaver film, all synthesised (no whoosh), then mixed under the narration.
#   python3 audio.py voice.mp3 silent.mp4 out.mp4
import subprocess, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR, DUR, TEMPO = 44100, 41.8, 1.0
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


def thud(g=1.0, f=70):
    s = np.arange(int(SR * 0.35)) / SR
    return (tone(f, 0.35, 0.002, 11) * 1.0 + band(noise(0.35), None, 260) * np.exp(-s * 22) * 0.7) * g
def trumpet(d=0.9, f0=300, f1=420, g=1.0):
    s = np.arange(int(SR * d)) / SR; f = np.interp(s, [0, d * 0.25, d], [f0, f1, f0 * 0.9]) * (1 + 0.012 * np.sin(2 * np.pi * 7 * s))
    x = np.cumsum(f) / SR; w = sum(np.sin(2 * np.pi * x * k) / k for k in range(1, 9))
    return band(w, 200, 2600) * np.minimum(1, s / 0.05) * np.minimum(1, (d - s) / 0.15) * g * 0.5
def hee(at, n, g=0.12, base=900):
    for i in range(n): put(at + i * 0.13, chirp(base + 90 * (i % 2), base + 380 + 60 * (i % 3), 0.1), g)
def scratch(at, n):
    for i in range(n): put(at + i * 0.17, band(noise(0.1), 1500, 6000) * np.exp(-np.arange(int(SR * 0.1)) / SR * 30), 0.1)
air = band(noise(DUR), 150, 800)
mix += air * env([(0, .03), (9, .03), (9.4, .05), (41.8, .04)]) * (0.75 + 0.25 * np.sin(t * 1.1) * np.sin(t * 0.43 + 1))
for at in (0.6, 1.4, 2.2, 3.6, 4.1, 5.0, 6.0, 8.1, 8.6): call(at, 0.07, 3 + int(at) % 3, 3200 + 150 * int(at % 4))
cr = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 38 * t) > 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.1 * t)); mix += cr * env([(0, 0), (9.2, 0), (10, .02), (24, .02), (26, .03), (41.8, .035)])
for at in (11.0, 16.5, 36.8): put(at, tone(np.linspace(430, 380, int(SR * 0.5)), 0.5, 0.05, 3.5), 0.06); put(at + 0.7, tone(np.linspace(330, 300, int(SR * 0.6)), 0.6, 0.05, 3.2), 0.04)
for at in np.arange(0.35, 3.45, 0.72): put(at, thud(0.55, 62))
put(4.55, trumpet(0.8, 330, 460, 0.8), 0.22)
for at in np.arange(5.0, 5.9, 0.12): put(at, thud(0.2, 80))
for at in np.arange(5.95, 7.0, 0.35): put(at, rustle(0.25), 0.05)
put(7.62, thud(1.0, 55), 0.9); put(7.7, thud(0.6, 60), 0.5)
for at in np.arange(9.3, 12.4, 0.7): put(at, thud(0.55, 62))
for at in np.arange(17.15, 21.0, 0.34): put(at, thud(0.9, 58 + 4 * (at % 3)))
for at in (21.0, 21.35, 21.8): put(at, thud(0.5, 60))
for at in np.arange(34.5, 41.6, 0.8): put(at, thud(0.5 * (1 - (at - 34.5) / 9), 62))
d = 5.2; s = np.arange(int(SR * d)) / SR
put(10.2, (np.sin(2 * np.pi * 55 * s) + 0.5 * np.sin(2 * np.pi * 82.4 * s + np.sin(s * 3))) * np.minimum(1, s / 1.8) * np.minimum(1, (d - s) / 0.5) * 0.16)
hb = 12.2
while hb < 14.85: put(hb, thud(0.9, 48)); put(hb + 0.17, thud(0.6, 44)); hb += 0.95 - (hb - 12.2) * 0.2
put(14.35, tone(np.linspace(900, 500, int(SR * 0.5)), 0.5, 0.01, 4), 0.06)
put(14.9, trumpet(1.5, 380, 560, 1.0), 0.3)
scratch(18.55, 9); put(20.4, thud(0.25, 140), 0.5)
hee(20.45, 5, 0.11, 950)
for at in np.arange(21.5, 22.9, 0.5): put(at, chirp(700, 950, 0.1), 0.04)
for at in (28.2, 29.0, 30.0): put(at, chirp(620, 800, 0.12), 0.03)
hee(33.3, 4, 0.1, 1000); hee(36.5, 2, 0.07, 1000)
put(26.85, trumpet(0.5, 360, 520, 0.7), 0.16); put(37.6, trumpet(1.1, 340, 470, 0.9), 0.2)
put(26.3, rustle(0.4), 0.06)
def pad(a, b, freqs, g, swell=1.5):
    dd = b - a; s2 = np.arange(int(SR * dd)) / SR
    x = sum(np.sin(2 * np.pi * f * s2) + 0.3 * np.sin(2 * np.pi * f * 2.003 * s2) for f in freqs) / len(freqs)
    put(a, x * np.minimum(1, s2 / swell) * np.minimum(1, (dd - s2) / swell), g)
def pluck(f): return tone(f, 1.4, 0.004, 3.2) + 0.35 * tone(f * 2, 1.4, 0.004, 5)
pad(0, 9.4, (196, 246.9, 293.7), 0.05); pad(9.0, 25.5, (110, 130.8, 155.6), 0.055, 1.0); pad(25.3, 41.8, (174.6, 220, 261.6, 349.2), 0.07, 0.8)
for at, f in zip(np.arange(0.4, 8.8, 0.8), (392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587)): put(at, pluck(f), 0.04)
for at, f in zip(np.arange(26.4, 41.0, 0.6), (523, 659, 784, 659, 880, 784, 659, 784, 1047, 880, 784, 659) * 3): put(at, pluck(f), 0.05)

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
