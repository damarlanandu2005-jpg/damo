"""python3 sound.py film.mp4 voice_source.mp4 out.mp4
Adds an original, synthesised, instrumental music bed (no vocals) and a few sounds for things that happen on screen,
under the finished narration/meme track of voice_source.mp4. Loudness -14 LUFS."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000; SPEED = 1.2
HOLDS = json.load(open(os.path.join(HERE, 'holds.json')))
V = lambda t: t / SPEED + sum(h['dur'] for h in HOLDS if h['t'] < t)           # story time -> video time
start = lambda h: h['t'] / SPEED + sum(o['dur'] for o in HOLDS if o['t'] < h['t'])
film, voice_src, dst = sys.argv[1:4]
voice = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', voice_src, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
N = len(voice); rng = np.random.default_rng(5)
t_of = lambda n: np.arange(n) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def marimba(m, dur=0.5):
    t = t_of(int(dur * SR)); f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 28)) * np.minimum(1, t / 0.003)
def pluck(m, dur=0.45):                                   # soft upright bass
    t = t_of(int(dur * SR)); f = hz(m)
    return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.8 for k in (1, 2, 3, 4)) * np.exp(-t * 7) * np.minimum(1, t / 0.008)
def shaker(dur=0.07):
    n = int(dur * SR); x = np.diff(rng.standard_normal(n + 1)); return x * np.exp(-t_of(n) * 60) * np.minimum(1, t_of(n) / 0.01)
def wood(m=84):
    t = t_of(int(0.09 * SR)); return np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 70)

music = np.zeros(N)
def put(x, at, g, bus=music):
    i = int(at * SR)
    if 0 <= i < N: x = x[:N - i]; bus[i:i + len(x)] += x * g

# a sleepy, playful 8-bar tune at 104 bpm: C - Am - F - G
BPM = 104; beat = 60 / BPM
CHORDS = [(48, 55), (45, 52), (41, 48), (43, 50)]
TUNE = [[(0, 72), (1.5, 76), (2, 79), (3, 76)], [(0, 69), (0.5, 72), (2, 76), (3.5, 72)], [(0, 65), (1, 69), (1.5, 72), (3, 74)], [(0, 74), (1, 71), (2, 67), (3, 71)],
        [(0, 76), (1, 79), (1.5, 76), (2.5, 72)], [(0, 81), (1.5, 76), (2, 72)], [(0, 77), (1, 74), (2, 72), (2.5, 69)], [(0, 67), (1, 71), (2, 74), (3, 79)]]
bar = 4 * beat
for b in range(int(N / SR / bar) + 1):
    t0 = b * bar; root, fifth = CHORDS[b % 4]
    busy = V(42.45) <= t0 < V(54.2) or V(57.3) <= t0 < V(81.8)       # the kitchen comedy gets a fuller groove
    sleepy = t0 >= V(86.6) and t0 < V(89.4)
    put(pluck(root), t0, 0.5); put(pluck(fifth), t0 + 2 * beat, 0.42)
    if busy: put(pluck(root + 12, 0.25), t0 + 3.5 * beat, 0.25)
    for at, note in TUNE[b % 8]: put(marimba(note, 0.9 if sleepy else 0.55), t0 + at * beat, 0.26)
    if not sleepy:
        for k in range(8): put(shaker(), t0 + k * beat / 2, 0.05 if k % 2 else 0.028)
    if busy:
        for k in (1, 3): put(wood(), t0 + k * beat, 0.16)

fx = np.zeros(N)
def clink(f0=1850, dur=0.5):
    t = t_of(int(dur * SR)); return sum(np.sin(2 * np.pi * f0 * r * t) * a for r, a in ((1, 1), (2.32, 0.6), (3.87, 0.35))) * np.exp(-t * 11) * np.minimum(1, t / 0.001)
# steel glass: knocked off 0.3 s after the cat jumps, lands sqrt(2*0.874/9.8) later and bounces once (other sounds are in the voice track already)
land = V(44.65 + 0.3) + (2 * 0.874 / 9.8) ** 0.5 / SPEED
put(clink(), land, 0.2, fx); put(clink(2100, 0.3), land + 0.3 / SPEED, 0.1, fx)

rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12)
w = SR // 20; env = np.sqrt(np.convolve(voice.mean(1) ** 2, np.ones(w) / w, mode='same'))
speak = np.percentile(env[env > 0.01], 70)
sm = lambda x, s: np.convolve(x, np.ones(int(s * SR)) / int(s * SR), mode='same')
duck = 1 - 0.55 * np.clip(sm(env, 0.15) / (speak * 0.6), 0, 1)
gain = np.ones(N)
for h in HOLDS:                                           # nothing under the meme voices
    a, b = int(start(h) * SR), min(N, int((start(h) + h['dur']) * SR)); gain[a:b] = 0
gain = np.clip(sm(gain, 0.12), 0, 1)
music *= speak * 0.42 / rms(music)                        # gaps: about 8 dB under the voice; while speaking: about 15 dB under
music *= duck * gain
f = int(1.2 * SR); music[-f:] *= np.linspace(1, 0, f); music[:int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
mix = voice + (music + fx)[:, None]
mix /= max(1.0, np.abs(mix).max() / 0.98)
raw = dst + '.f32'; mix.astype(np.float32).tofile(raw)
inp = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw]
r = subprocess.run(['ffmpeg'] + inp + ['-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', film] + inp + ['-filter_complex', f'[1:a]{af}[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', dst], check=True)
os.remove(raw); print('mixed', dst, round(N / SR, 2), 's')
