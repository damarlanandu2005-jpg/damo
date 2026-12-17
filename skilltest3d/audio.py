# Sound for a film: ALL synthesised with numpy (no downloaded sounds, no whoosh), mixed under the narration, captions burned in.
#   python3 audio.py voice.mp3 silent.mp4 out.mp4        (needs captions.ass from captions.py, ffmpeg, numpy, scipy)
# Set DUR to the voice length (TEMPO 1.0 = voice not sped up). Re-time every cue to the story times in script.js.
import subprocess, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR, DUR, TEMPO = 44100, 9.5, 1.0   # <- DUR: film seconds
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


def thud(g=1.0, f=70):                                   # footstep / heavy impact
    s = np.arange(int(SR * 0.35)) / SR
    return (tone(f, 0.35, 0.002, 11) * 1.0 + band(noise(0.35), None, 260) * np.exp(-s * 22) * 0.7) * g
def pad(a, b, freqs, g, swell=1.5):                      # soft music pad that swells in and out
    dd = b - a; s2 = np.arange(int(SR * dd)) / SR
    x = sum(np.sin(2 * np.pi * f * s2) + 0.3 * np.sin(2 * np.pi * f * 2.003 * s2) for f in freqs) / len(freqs)
    put(a, x * np.minimum(1, s2 / swell) * np.minimum(1, (dd - s2) / swell), g)
def pluck(f): return tone(f, 1.4, 0.004, 3.2) + 0.35 * tone(f * 2, 1.4, 0.004, 5)

# ---- CUES (stickman test film; story times from script.js) ----
mix += band(noise(DUR), 150, 800) * 0.03 * (0.75 + 0.25 * np.sin(t * 1.1))          # air / wind bed
for at in (0.8, 3.0, 4.6, 7.9): call(at, 0.07, 4, 3200)                             # birds by day
put(0.5, pluck(392) * 0.10); put(2.17, pluck(440) * 0.08); put(4.21, pluck(523) * 0.09)   # small chimes on each phrase start
put(5.72, thud(0.5, 70))                                                            # landing after the hop
for at in np.arange(7.6, 9.4, 0.42): put(at, step() * 0.9)                          # footsteps walking off
pad(0, DUR, (196, 246.9, 293.7), 0.05)                                              # music pad
# --------------------------------------------------------------------------------------------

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
