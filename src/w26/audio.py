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

# hook and eating
for t in (0.15, 1.7, 11.0, 12.1, 14.9, 16.7, 52.3, 53.0, 59.9, 61.7, 62.6, 80.5): put(fx, t, clink(1900 + 500 * rng.random()), 0.10)
for t in np.arange(0.6, 3.0, 1.2): put(fx, t, plop(), 0.12)
# clocks
for a, b in ((3.38, 4.7), (29.1, 30.6)):
    for i, t in enumerate(np.arange(a, b, 0.5)): put(fx, t, tick(), 0.22 if i % 2 else 0.3)
put(fx, 3.5, bell(), 0.12); put(fx, 29.25, bell(), 0.12)
# steps while sleepwalking
for a, b in ((5.9, 7.2), (7.4, 8.9), (9.2, 10.4), (32.0, 33.1), (34.8, 37.8), (42.5, 44.8), (86.6, 87.7)):
    for t in np.arange(a, b, 0.52): put(fx, t, step(), 0.22)
put(fx, 5.8, creak(), 0.10); put(fx, 9.9, click(), 0.25)
# latch, fridge, bowls
put(fx, 33.9, click(), 0.45); put(fx, 34.15, click(), 0.3)
put(fx, 45.1, click(), 0.35); put(fx, 45.25, tone(90, 1.5, 0.8, ((1, 1.0), (2, 0.4))), 0.05)
put(fx, 47.1, clink(1500), 0.2); put(fx, 48.65, clink(1100), 0.22)
for t in np.arange(52.0, 53.9, 0.38): put(fx, t, plop(), 0.14)
# noise wakes the owner
put(fx, 54.15, clink(900), 0.3); put(fx, 54.6, clink(1300), 0.3)
# light switch
put(fx, 58.05 + 0.55 * 1.7, click(), 0.55); put(fx, 58.05 + 0.55 * 1.7 + 0.04, bell(), 0.18)
# surprise stings
for t, f in ((13.35, 620), (20.8, 700), (75.15, 560), (63.7, 330)): put(fx, t, pop(f), 0.2); put(fx, t + 0.09, pop(f * 1.5), 0.16)
# snores
for t in (25.9, 27.5, 37.9, 39.4, 54.1, 87.9): put(fx, t, snore(), 0.09)
# jar, mango pieces, water, leftovers
put(fx, 73.0, clink(700), 0.14)
sw = 78.35 + 0.6 * 2.0
put(fx, sw - 0.1, plop(), 0.4); put(fx, sw + 0.03, plop(), 0.4); put(fx, sw + 0.05, clink(1700), 0.12)
put(fx, 81.8, clink(2300), 0.15)
w = noise(1.15, 0.05, 700, 6000) * np.minimum(1, np.linspace(0, 8, int(1.15 * SR))) * np.minimum(1, np.linspace(8, 0, int(1.15 * SR)))
put(fx, 83.15, w, 0.09)
# phone, calendar, subscribe
for t in (89.65, 89.85): put(fx, t, tone(880, 0.16, 6), 0.14)
put(fx, 91.6, pop(700), 0.12)
for i in range(7): put(fx, 95.97 + i * 0.18, tick(), 0.35)
put(fx, 98.4, click(), 0.4); put(fx, 98.5, bell(), 0.2)
# crickets under the night scenes
t_all = np.arange(N) / SR
chirp = np.sin(2 * np.pi * 4300 * t_all) * (np.sin(2 * np.pi * 28 * t_all) > 0) * (np.sin(2 * np.pi * 1.4 * t_all) > 0.55)
night = np.zeros(N)
for a, b in ((0, 22.2), (25.8, 89.35)):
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
    day = 22.2 <= t < 25.8 or t >= 89.35
    ch = (chords_d if day else chords_n)[(k // 8) % 4]
    note = ch[[0, 2, 1, 2, 3, 2, 1, 2][k % 8]]
    put(bed, t, tone(hz(note), 0.7, 6, ((1, 1.0), (2, 0.25), (3, 0.08))), 0.035)
    if k % 8 == 0: put(bed, t, tone(hz(ch[0] - 12), 1.8, 2.2, ((1, 1.0), (2, 0.2)), 0.02), 0.05)
    t += beat / 2; k += 1

# duck the bed and effects under the voice
e = np.sqrt(np.convolve(voice ** 2, np.ones(2205) / 2205, mode="same"))
duck = 1 - 0.45 * np.clip(e / 0.06, 0, 1)
mix = voice + bed * duck + fx * (0.55 + 0.45 * duck) * 0.8
mix /= max(1.0, np.abs(mix).max() / 0.98)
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
