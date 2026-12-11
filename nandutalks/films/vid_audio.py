# python3 vid_audio.py <name>  : all sound made here from numbers (no recordings, no voice), timed by the film's events,
# then joined to out/<name>_silent.mp4 -> out/<name>.mp4 at about -14 LUFS.
import numpy as np, wave, json, sys, subprocess
name = sys.argv[1]
info = json.load(open(f'out/{name}_events.json'))
SR, DUR = 44100, info['DUR']
N = int(SR * DUR); T = np.arange(N) / SR
rng = np.random.default_rng(11)
mix = np.zeros((N, 2)); music = np.zeros((N, 2))

def noise(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    f *= 1 / (1 + (lo / (fr + 1)) ** 4) / (1 + (fr / hi) ** 4)
    s = np.fft.irfft(f, n); return s / (np.sqrt(np.mean(s ** 2)) + 1e-9)
def put(t, s, g=1.0, pan=0.0, into=None):
    into = mix if into is None else into
    i = int(t * SR)
    if i < 0: s = s[-i:]; i = 0
    s = s[:max(0, N - i)]
    into[i:i + len(s), 0] += s * g * (1 - max(0, pan)); into[i:i + len(s), 1] += s * g * (1 + min(0, pan))
def tt(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.005, decay=30): t = tt(d); return np.minimum(1, t / a) * np.exp(-t * decay)
def tone(f, d, a=0.005, decay=10, harm=(1, 0.4, 0.2)):
    t = tt(d); f = np.broadcast_to(f, t.shape); ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(h * np.sin(ph * (k + 1)) for k, h in enumerate(harm)) * env(d, a, decay)
def pluck(f, d=0.7, soft=0.5):
    n = int(SR * d); p = int(SR / f); buf = rng.uniform(-1, 1, p)
    buf = np.convolve(buf, np.ones(5) / 5, 'same'); out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.996 * ((1 - soft) * buf[i % p] + soft * buf[(i + 1) % p])
    return out * np.minimum(1, (d - np.arange(n) / SR) / 0.05)

def ev(e):
    k, t = e['type'], e['t']
    if k == 'step': put(t, noise(int(SR * 0.08), 150, 1600) * env(0.08, 0.003, 55), 0.045, -0.2)
    elif k == 'run': put(t, noise(int(SR * 0.09), 120, 2200) * env(0.09, 0.002, 45), 0.07, 0.0)
    elif k == 'rip':
        for i in range(14): put(t + i * 0.009 + rng.random() * 0.006, noise(int(SR * 0.018), 1500, 9000) * env(0.018, 0.001, 160), 0.09 + 0.05 * rng.random(), -0.2)
    elif k == 'thud':
        v = min(1, e.get('v', 1) / 3.0)
        put(t, tone(150 * (1 - 0.35 * tt(0.14) / 0.14), 0.14, 0.002, 34), 0.11 * v + 0.02, rng.uniform(-0.4, 0.4)); put(t, noise(int(SR * 0.05), 200, 2500) * env(0.05, 0.001, 90), 0.04 * v)
    elif k == 'surprise': put(t, tone(420 + 900 * np.minimum(1, tt(0.35) / 0.2), 0.35, 0.01, 7), 0.07)
    elif k == 'wings':
        for i in range(26): put(t + i * 0.045 + rng.random() * 0.012, noise(int(SR * 0.03), 400, 3200) * env(0.03, 0.006, 90), 0.075 * (1 - i / 30), 0.4)
    elif k == 'horn':
        for dt in (0, 0.28):
            s = sum(np.sin(2 * np.pi * f * h * tt(0.18)) / h for f in (370, 466) for h in range(1, 6)) * np.minimum(1, np.minimum(tt(0.18) / 0.01, (0.18 - tt(0.18)) / 0.03))
            put(t + dt, s, 0.028, -0.5)
    elif k == 'bark':
        for dt in (0, 0.17):
            d = 0.13; x = tt(d); f = 520 - 260 * x / d
            put(t + dt, (tone(f, d, 0.008, 18, (1, 0.8, 0.6, 0.4)) + noise(len(x), 500, 3000) * env(d, 0.005, 30) * 0.5), 0.07, 0.2)
    elif k == 'pant':
        for i in range(2): put(t + i * 0.19, noise(int(SR * 0.14), 900, 4000) * env(0.14, 0.04, 18), 0.025)
    elif k == 'pop': put(t, tone(300 + 900 * tt(0.09) / 0.09, 0.09, 0.003, 30), 0.12)
    elif k == 'chime':
        for i, f in enumerate((784, 988, 1175, 1568)): put(t + i * 0.09, tone(f, 0.9, 0.003, 5), 0.045)
    elif k == 'bell':
        for dt in (0, 0.16): put(t + dt, tone(2093, 0.4, 0.002, 12, (1, 0.6, 0.35)), 0.035, 0.5)
    elif k == 'ding': put(t, tone(1319, 0.8, 0.003, 5), 0.07); put(t + 0.1, tone(1760, 0.8, 0.003, 5), 0.06)
    elif k == 'whistle':
        d = e['d']; x = tt(d); put(t, np.sin(2 * np.pi * np.cumsum(1500 - 900 * (x / d) ** 1.5) / SR) * np.minimum(1, x / 0.05), 0.045)
    elif k == 'bonk': put(t, tone(190 - 80 * tt(0.28) / 0.28, 0.28, 0.002, 14, (1, 0.7, 0.4)), 0.28); put(t, noise(int(SR * 0.04), 300, 2000) * env(0.04, 0.001, 100), 0.1)
    elif k == 'giggle':
        for i, f in enumerate((988, 880, 1047, 880, 1175)): put(t + i * 0.1, pluck(f, 0.25), 0.07, 0.2)
    elif k == 'splash':
        d = 0.35; put(t, noise(int(SR * d), 700, 6000) * env(d, 0.008, 14), 0.07 * e.get('v', 1), e.get('pan', 0))
        put(t, tone(500 - 280 * tt(0.12) / 0.12, 0.12, 0.002, 30), 0.05 * e.get('v', 1))
    elif k == 'thunder':
        d = 2.6; x = tt(d); put(t, noise(len(x), 25, 260) * np.minimum(1, x / 0.25) * np.exp(-x * 1.5) * (1 + 0.5 * np.sin(x * 17)), 0.13)
    elif k == 'gust':
        d = e.get('d', 1.2); x = tt(d); put(t, noise(len(x), 150, 900) * np.sin(np.pi * x / d) ** 2, 0.09, e.get('pan', 0))
    elif k == 'flap':
        for i in range(5): put(t + i * 0.08, noise(int(SR * 0.05), 300, 2600) * env(0.05, 0.004, 60), 0.07)
    elif k == 'frog':
        for dt in (0, 0.22): put(t + dt, tone(240 + 90 * np.sin(2 * np.pi * 38 * tt(0.16)), 0.16, 0.01, 12, (1, 0.8, 0.5)), 0.07, 0.4)
    elif k == 'horn2':
        for dt, d in ((0, 0.17), (0.35, 0.24)):
            x = tt(d); s = sum(np.sin(2 * np.pi * f * h * x) / h ** 1.3 for f in (311, 392) for h in range(1, 7)) * np.minimum(1, np.minimum(x / 0.012, (d - x) / 0.04))
            put(t + dt, s, 0.05, -0.3)
    elif k == 'brake':
        d = 0.75; x = tt(d); put(t, np.sin(2 * np.pi * np.cumsum(2150 - 380 * x + 25 * np.sin(2 * np.pi * 23 * x)) / SR) * np.sin(np.pi * x / d) ** 1.5, 0.02); put(t + 0.7, noise(int(SR * 0.5), 1500, 9000) * env(0.5, 0.02, 8), 0.06)
    elif k == 'door':
        put(t, noise(int(SR * 0.7), 2000, 10000) * env(0.7, 0.04, 5), 0.045, -0.2)
        for i in range(6): put(t + 0.08 + i * 0.1, noise(int(SR * 0.04), 500, 3500) * env(0.04, 0.002, 90), 0.05)
        put(t + 0.8, tone(120, 0.2, 0.002, 28, (1, 0.5)), 0.14)
    elif k == 'clang': put(t, tone(260, 0.25, 0.002, 20, (1, 0.5, 0.4, 0.3)), 0.09)

for e in info['EVENTS']: ev(e)

# the air of each place
if name == 'market':
    mix += noise(N, 150, 900)[:, None] * 0.006 + np.stack([noise(N, 200, 1200), noise(N, 200, 1200)], 1) * (0.004 + 0.002 * np.sin(T * 3.1))[:, None]
    for i, t0 in enumerate((0.3, 2.9, 5.1, 8.7, 11.2, 13.6)):
        for j in range(3): put(t0 + j * 0.13, tone(3200 + 900 * np.sin(np.pi * tt(0.09) / 0.09) + i * 90, 0.09, 0.008, 20, (1,)), 0.018, 0.6 if i % 2 else -0.6)
if name == 'rain':
    for ch in range(2):
        mix[:, ch] += noise(N, 900, 7000) * 0.030 + noise(N, 200, 900) * 0.016 + noise(N, 3500, 11000) * (0.008 + 0.003 * np.sin(T * 5 + ch))
    for i in range(int(DUR * 14)): put(rng.uniform(0, DUR), tone(rng.uniform(1400, 3200), 0.025, 0.001, 160, (1,)), rng.uniform(0.008, 0.03), rng.uniform(-0.8, 0.8))
if name == 'bus':
    ARR = next(e['t'] for e in info['EVENTS'] if e['type'] == 'brake') + 0.7
    gust = 0.62 + 0.22 * np.sin(T * 2.4) + 0.16 * np.sin(T * 5.7 + 1) * np.sin(T * 0.9)
    for ch in range(2):
        g = np.roll(gust, ch * 6000)
        mix[:, ch] += noise(N, 90, 420) * g * 0.05 + noise(N, 380, 1300) * g ** 3 * 0.025 + noise(N, 2800, 8500) * g ** 2 * 0.011
    v, br = 11.0, 2.6; tb = ARR - br
    speed = np.where(T < tb, v, np.where(T < ARR, v - v * (T - tb) / br, 0.0))
    ph = 2 * np.pi * np.cumsum(31 + speed * 3.1 + np.sin(T * 13) * 0.6) / SR
    engine = sum(np.sin(ph * k + k) / k ** 0.9 for k in range(1, 9)) * (0.72 + 0.28 * np.sin(ph * 0.5) ** 2)
    loud = np.interp(T, [0, 2, tb, ARR - 1, ARR, ARR + 0.6, DUR], [0.004, 0.01, 0.04, 0.085, 0.06, 0.035, 0.032])
    mix += (engine * loud * 0.55 + noise(N, 120, 1500) * speed / v * loud * 0.35)[:, None]

# a light plucked tune, our own, soft under everything
scale = [262, 294, 330, 392, 440, 523, 587, 659]
tunes = {'market': ([4, 5, 7, 5, 4, 2, 4, None, 3, 4, 5, 4, 2, 0, 2, None], 0.24), 'rain': ([2, None, 4, None, 5, 4, None, 2, 0, None, 2, None, 3, 2, None, None], 0.34), 'bus': ([0, 2, 3, 4, None, 3, 2, 0, 3, 4, 6, 7, None, 6, 4, None], 0.27)}
seq, step = tunes[name]
for i in range(int(DUR / step)):
    n = seq[i % len(seq)]
    if n is not None: put(i * step, pluck(scale[n], 0.6), 0.05, 0.15 * (-1) ** i, music)
    if i % 4 == 0: put(i * step, pluck(scale[[0, 3, 4, 0][(i // 4) % 4]] / 2, 1.0, 0.5), 0.07, 0, music)
mix += music
mix *= np.minimum(1, np.minimum(T / 0.12, (DUR - T) / 0.5))[:, None]
mix *= min(1.0, 0.9 / np.abs(mix).max())
with wave.open(f'out/{name}.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'out/{name}_silent.mp4', '-i', f'out/{name}.wav', '-c:v', 'copy', '-af', f'loudnorm=I={-14.4 if name == "bus" else -12.8}:TP=-1.2:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'out/{name}.mp4'], check=True)
subprocess.run(f"ffmpeg -hide_banner -i out/{name}.mp4 -af ebur128 -f null - 2>&1 | grep -A1 'Integrated loudness' | tail -1; ffprobe -v error -show_entries format=duration,size -of csv=p=0 out/{name}.mp4", shell=True)
