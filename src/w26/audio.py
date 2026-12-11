"""python audio.py voice.mp3 out.wav : voice + quiet music bed + sound effects, loudness -14 LUFS. No whooshes."""
import subprocess, sys, json, os, wave
import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
voice_path, out_path = sys.argv[1], sys.argv[2]
dur = json.load(open(os.path.join(HERE, "timeline.json")))["duration"] + 0.25
N = int(dur * SR)
rng = np.random.default_rng(4)

raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", voice_path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
voice = np.zeros(N); v = np.frombuffer(raw, np.float32)[:N]; voice[:len(v)] = v

bed = np.zeros(N); fx = np.zeros(N)
def put(buf, t, x, g=1.0):
    i = int(t * SR)
    if 0 <= i < N:
        x = x[:N - i]; buf[i:i + len(x)] += x * g
def env(d, a=0.004, k=6.0):
    t = np.arange(int(d * SR)) / SR
    return t, np.minimum(1, t / a) * np.exp(-k * t)
def tone(f, d, k=8.0, partials=((1, 1.0),), a=0.003):
    t, e = env(d, a, k)
    return sum(g * np.sin(2 * np.pi * f * m * t) for m, g in partials) * e
def noise(d, k, lo, hi):
    t, e = env(d, 0.002, k)
    spec = np.fft.rfft(rng.standard_normal(len(t))); f = np.fft.rfftfreq(len(t), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    x = np.fft.irfft(spec, len(t)); return x / (np.abs(x).max() + 1e-9) * e

tick = lambda: noise(0.05, 120, 2000, 7000)
click = lambda: noise(0.07, 80, 900, 5000) + tone(1400, 0.07, 60)
clink = lambda f=2100: tone(f, 0.5, 11, ((1, 1.0), (2.76, 0.5), (5.4, 0.2)))
bell = lambda: tone(1250, 1.2, 4, ((1, 1.0), (2.0, 0.4), (3.01, 0.2)))
plop = lambda: tone(300, 0.14, 25) * 0.6 + np.pad(noise(0.1, 50, 200, 1500), (0, int(0.14 * SR) - int(0.1 * SR)))
step = lambda: noise(0.09, 45, 60, 450)
snore = lambda: noise(1.2, 0.1, 70, 380) * np.sin(np.linspace(0, np.pi, int(1.2 * SR))) ** 2
creak = lambda: np.sin(2 * np.pi * np.cumsum(np.linspace(260, 410, int(0.6 * SR)) + 60 * np.sin(np.linspace(0, 70, int(0.6 * SR)))) / SR) * np.sin(np.linspace(0, np.pi, int(0.6 * SR))) ** 2
pop = lambda f=520: tone(f, 0.18, 18, ((1, 1.0), (2, 0.3)))

# times follow the actions in v2/film.js
thud = lambda: noise(0.22, 22, 50, 500)
def hum(t): put(fx, t, tone(90, 1.5, 0.8, ((1, 1.0), (2, 0.4))), 0.05)
for t in (11.7, 12.6, 14.9, 16.9, 53.3, 53.95, 59.9, 61.7, 62.6, 80.55): put(fx, t, clink(1900 + 500 * rng.random()), 0.10)
put(fx, 5.25, click(), 0.4)
for a, b in ((3.4, 4.4), (29.2, 30.5)):
    for i, t in enumerate(np.arange(a, b, 0.5)): put(fx, t, tick(), 0.22 if i % 2 else 0.3)
put(fx, 3.5, bell(), 0.12); put(fx, 29.25, bell(), 0.12)
# footsteps
for a, b, g in ((0.15, 3.2, .2), (3.9, 5.0, .2), (5.5, 5.9, .2), (6.95, 9.4, .22), (14.95, 16.5, .18), (22.3, 23.5, .18), (32.2, 33.2, .22), (35.0, 37.9, .22), (39.9, 42.4, .2),
                (42.5, 44.65, .22), (49.55, 50.7, .2), (56.2, 57.3, .2), (57.3, 58.05, .2), (59.5, 60.4, .2), (76.1, 77.5, .18),
                (78.25, 79.05, .18), (83.2, 83.75, .2), (84.45, 84.9, .2), (86.2, 88.1, .22)):
    for t in np.arange(a, b, 0.48): put(fx, t, step(), g)
# doors, bolt, fridge, bowls
put(fx, 5.5, click(), 0.25); put(fx, 5.55, creak(), 0.10); put(fx, 6.05, creak(), 0.09); put(fx, 9.3, click(), 0.25)
put(fx, 10.85, click(), 0.35); hum(11.0)
put(fx, 33.75, click(), 0.45); put(fx, 34.1, click(), 0.3); put(fx, 34.3, creak(), 0.09)
put(fx, 45.9, click(), 0.35); hum(46.05)
put(fx, 47.65, clink(1500), 0.2); put(fx, 48.95, clink(1100), 0.22); put(fx, 50.5, clink(800), 0.2)
for t in np.arange(52.0, 53.0, 0.3): put(fx, t, plop(), 0.14)
put(fx, 54.25, clink(900), 0.3); put(fx, 54.65, clink(1300), 0.3)
# office: typing, the files landing
for t in np.arange(22.35, 25.0, 0.13): put(fx, t, tick(), 0.05 + 0.05 * rng.random())
put(fx, 23.8, thud(), 0.5)
# light switch
put(fx, 58.75, click(), 0.55); put(fx, 58.79, bell(), 0.18)
# surprise stings
for t, f in ((13.35, 620), (16.55, 520), (20.9, 700), (26.3, 480), (59.2, 600), (63.8, 330), (75.25, 560)): put(fx, t, pop(f), 0.2); put(fx, t + 0.09, pop(f * 1.5), 0.16)
for t in (25.9, 27.5, 37.9, 39.4, 54.2, 88.2): put(fx, t, snore(), 0.09)
# pickle jar, mango pieces, leftovers, tap water
put(fx, 71.55, bell(), 0.08); put(fx, 77.85, clink(700), 0.16)
put(fx, 79.3, plop(), 0.4); put(fx, 79.55, plop(), 0.4); put(fx, 79.58, clink(1700), 0.12)
put(fx, 81.8, clink(2300), 0.15)
w = noise(0.75, 0.05, 700, 6000) * np.minimum(1, np.linspace(0, 8, int(0.75 * SR))) * np.minimum(1, np.linspace(8, 0, int(0.75 * SR)))
put(fx, 83.72, w, 0.09)
# phone, calendar, subscribe
for t in (89.75, 89.95): put(fx, t, tone(880, 0.16, 6), 0.14)
put(fx, 90.95, bell(), 0.14); put(fx, 91.55, pop(700), 0.12)
for i in range(7): put(fx, 96.02 + i * 0.18, tick(), 0.35)
put(fx, 98.55, click(), 0.4); put(fx, 98.65, bell(), 0.2)
# the cat: yowl when stepped on, then a short spitting hiss
def meow(d, f0, f1, f2):
    t = np.arange(int(d * SR)) / SR; u = t / d
    f = np.interp(u, [0, 0.3, 1], [f0, f1, f2]) * (1 + 0.025 * np.sin(2 * np.pi * 11 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(g * np.sin(m * ph) for m, g in ((1, 1.0), (2, 0.7), (3, 0.5), (4, 0.2), (5, 0.1)))
    return x / 2.2 * np.minimum(1, u * 12) * np.minimum(1, (1 - u) * 4)
hiss = lambda: noise(0.32, 5, 2500, 7500) * (0.6 + 0.4 * np.sin(2 * np.pi * 42 * np.arange(int(0.32 * SR)) / SR))
put(fx, 44.68, meow(0.6, 620, 1050, 520), 0.3); put(fx, 45.35, hiss(), 0.13)
put(fx, 77.53, meow(0.75, 700, 1180, 430), 0.34); put(fx, 78.35, hiss(), 0.13)
put(fx, 51.75, meow(0.28, 380, 420, 300), 0.08)
# crickets under the night scenes
t_all = np.arange(N) / SR
chirp = np.sin(2 * np.pi * 4300 * t_all) * (np.sin(2 * np.pi * 28 * t_all) > 0) * (np.sin(2 * np.pi * 1.4 * t_all) > 0.55)
night = np.zeros(N)
for a, b in ((0, 22.2), (25.85, 89.4)):
    i, j = int(a * SR), int(b * SR); night[i:j] = 1
night = np.convolve(night, np.ones(SR // 4) / (SR // 4), mode="same")
bed += chirp * night * 0.006

# music: soft plucked pattern, sneaky at night, brighter for office and morning
A4 = 440.0
hz = lambda n: A4 * 2 ** ((n - 69) / 12)
beat = 60 / 92
chords_n = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]
chords_d = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]
k = 0; t = 0.0
while t < dur - 0.3:
    day = 22.2 <= t < 25.85 or t >= 89.4
    ch = (chords_d if day else chords_n)[(k // 8) % 4]
    note = ch[[0, 2, 1, 2, 3, 2, 1, 2][k % 8]]
    put(bed, t, tone(hz(note), 0.7, 6, ((1, 1.0), (2, 0.25), (3, 0.08))), 0.035)
    if k % 8 == 0: put(bed, t, tone(hz(ch[0] - 12), 1.8, 2.2, ((1, 1.0), (2, 0.2)), 0.02), 0.05)
    t += beat / 2; k += 1

if os.environ.get("NOBED"): bed = chirp * night * 0.006      # crickets only: the music is added by another mixer

# duck the bed and effects under the voice
e = np.sqrt(np.convolve(voice ** 2, np.ones(2205) / 2205, mode="same"))
duck = 1 - 0.45 * np.clip(e / 0.06, 0, 1)
mix = voice + bed * duck + fx * (0.55 + 0.45 * duck) * 0.8
mix /= max(1.0, np.abs(mix).max() / 0.98)
SPEED = 1.2                                              # same as v2/film.js
HOLDS = json.load(open(os.path.join(HERE, "holds.json")))
def faster(x):                                           # speed up one stretch, keeping the pitch, to an exact length
    n = int(round(len(x) / SPEED))
    y = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={SPEED}", "-f", "f32le", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(y, np.float32)[:n]
    return np.pad(y, (0, n - len(y)))
cuts = [0] + [int(h["t"] * SR) for h in HOLDS] + [len(mix)]
parts = []
for i in range(len(cuts) - 1):
    parts.append(faster(mix[cuts[i]:cuts[i + 1]]))
    if i < len(HOLDS): parts.append(np.zeros(int(round(HOLDS[i]["dur"] * SR))))
mix = np.concatenate(parts); dur = len(mix) / SR
tmp = out_path + ".raw.wav"
with wave.open(tmp, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype(np.int16).tobytes())
# two-pass loudness to -14 LUFS
r = subprocess.run(["ffmpeg", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", af, "-ar", "48000", "-ac", "2", out_path], check=True)
os.remove(tmp)
print("audio", round(dur, 2), "s")
