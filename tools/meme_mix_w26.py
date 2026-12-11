# SAVED COPY of the sleepwalker meme/effects mixer (2026-12-12). Needs clip files that are NOT in git (third-party, downloaded from Myinstants / Pixabay / Telugu meme sites into /tmp/w26v5/snd and trimmed meme voices in /tmp/w26v6/trim). Paths and cue list must be adapted for a new video.
"""python3 mix.py in.mp4 out.mp4 : lays the downloaded clips over the rendered film, -14 LUFS."""
import subprocess, sys, json, os
import numpy as np
SR = 48000; SPEED = 1.2; D = '/tmp/w26v5/snd'
HOLDS = json.load(open('/home/claude/damo/src/w26/holds.json'))
V = lambda t: t / SPEED + sum(h['dur'] for h in HOLDS if h['t'] < t)
start = lambda h: h['t'] / SPEED + sum(o['dur'] for o in HOLDS if o['t'] < h['t'])
src, dst = sys.argv[1], sys.argv[2]
def load(p, ss=0.0, dur=None):
    a = ['ffmpeg', '-loglevel', 'error', '-ss', str(ss)] + (['-t', str(dur)] if dur else []) + ['-i', p, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
base = load(src); N = len(base); fx = np.zeros_like(base)
# clip, story time, level (dB RMS of the loudest part), longest seconds, label
CUES = [
 ('vine-boom', 0.0, -14, 1.3, 'opening close-up'),
 ('dundun', 3.6, -21, 1.5, '1:00 AM'),
 ('vine-boom', 16.4, -18, 0.9, 'owner sees him'),
 ('cat', 44.68, -17, 1.6, 'cat tail stepped on'),
 ('vine-boom', 58.75, -17, 0.9, 'light on'),
 ('dundun', 63.9, -21, 2.0, 'stick raised'),
 ('scratch', 69.0, -19, 0.9, 'the order'),
 ('cat', 77.52, -17, 1.6, 'cat stepped on again'),
 ('cricket', 88.9, -22, 1.0, 'back to sleep'),
 ('violin', 94.4, -23, 3.0, 'ashamed'),
 ('ding', 98.0, -19, 1.3, 'subscribe'),
]
def put(x, t, g):
    i = int(t * SR); x = x[:max(0, N - i)]; fx[i:i + len(x)] += x * g
def level(x, db):
    w = SR // 10; r = max(np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, max(1, len(x) - w), w))
    return 10 ** (db / 20) / (r + 1e-9)
def fade(x, a=0.005, b=0.12):
    n = len(x); e = np.minimum(1, np.arange(n) / (a * SR)) * np.minimum(1, (n - np.arange(n)) / (b * SR)); return x * e[:, None]
for name, t, db, dur, _ in CUES:
    x = load(f'{D}/{name}.mp3'); nz = np.where(np.abs(x).max(1) > 0.02)[0]; x = x[nz[0] if len(nz) else 0:]   # skip leading silence
    x = fade(x[:int(dur * SR)]); put(x, V(t), level(x, db))
# funny music bed under the two comedy stretches
song = load(f'{D}/bgm2.mp3'); music = np.zeros_like(base)
for a, b in ((42.5, 57.0), (64.0, 82.0)):
    i, j = int(V(a) * SR), min(N, int(V(b) * SR)); x = np.resize(song, (j - i, 2)); x = fade(x, 0.4, 0.8)
    pass                                   # song removed: its vocals talked over the narration
# the meme lines: as loud as the narration, music out of their way
loud = lambda x: np.percentile([np.sqrt(np.mean(x[i:i + SR // 10] ** 2)) for i in range(0, max(1, len(x) - SR // 10), SR // 20)], 85)
voice_level = loud(base); memes = np.zeros_like(base)
for h in HOLDS:
    x = load(f"/tmp/w26v6/trim/{h['clip']}.wav"); x = fade(x, 0.005, 0.05) * min(voice_level / (loud(x) + 1e-9), 0.97 / np.abs(x).max() * 1.6)
    i = int((start(h) + 0.06) * SR); x = x[:N - i]; memes[i:i + len(x)] += x
    a, b = int(start(h) * SR), min(N, int((start(h) + h['dur']) * SR)); r = int(0.12 * SR)
    g = np.ones(N); g[a:b] = 0; g[max(0, a - r):a] = np.linspace(1, 0, a - max(0, a - r)); g[b:b + r] = np.linspace(0, 1, len(g[b:b + r])); music *= g[:, None]
    print(f"meme {start(h):6.2f}s {h['clip']}")
# keep the narration in front
w = SR // 20; env = np.sqrt(np.convolve(base.mean(1) ** 2, np.ones(w) / w, mode='same'))
duck = 1 - 0.45 * np.clip(env / 0.08, 0, 1)
mix = base + memes + music * duck[:, None] + fx * (0.7 + 0.3 * duck)[:, None]
mix /= max(1.0, np.abs(mix).max() / 0.98)
raw = dst + '.f32'; mix.astype(np.float32).tofile(raw)
inp = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw]
r = subprocess.run(['ffmpeg'] + inp + ['-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src] + inp + ['-filter_complex', f'[1:a]{af}[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', dst], check=True)
os.remove(raw); print('mixed', dst, round(N / SR, 2), 's')
