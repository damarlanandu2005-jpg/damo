"""Add voice + music + cut SFX to an existing silent video whose burned-in captions already fix the timing.
Usage: python add_audio.py <chunks.json> <video_in.mp4> <video_out.mp4> <scenes_cuts.json key> [voice]
chunks.json = [[start_seconds, "text spoken starting at that time"], ...]  (read from the video's captions)
Each chunk is synthesised at the Kokoro speed that makes it fill its caption window, so voice and captions stay in sync
without time-stretching. Music bed ducks under the voice; whoosh on every scene cut; loudnorm to -14 LUFS."""
import json, os, subprocess, sys, tempfile
import numpy as np
import scipy.signal as ss
import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
import audio_synth as S

chunks_p, vin, vout, key = sys.argv[1:5]
VOICE = sys.argv[5] if len(sys.argv) > 5 else "am_fenrir"
chunks = json.load(open(chunks_p))
cuts = json.load(open("/home/claude/work/scenes.json"))[key]["cuts"]
D = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vin]))

from kokoro_onnx import Kokoro
k = Kokoro(os.environ.get("KOKORO_MODEL", "/home/claude/tts/kokoro.onnx"), os.environ.get("KOKORO_VOICES", "/home/claude/tts/voices.bin"))


def trim(a, sr, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a[idx[0]: idx[-1] + 1] if len(idx) else a


def synth(text, speed):
    a, sr = k.create(text, voice=VOICE, speed=speed, lang="en-us")
    return trim(a.astype(np.float64), sr), sr


SR_T = 24000
N = int(D * S.SR)
vox = np.zeros(N)
report = []
for i, (t0, text) in enumerate(chunks):
    t1 = chunks[i + 1][0] if i + 1 < len(chunks) else D
    win = max(0.4, t1 - t0 - 0.12)
    a, sr = synth(text, 1.0)
    sp = float(np.clip(len(a) / sr / (0.93 * win), 0.7, 1.4))
    a, sr = synth(text, sp)
    d = len(a) / sr
    if d > win:  # still too long: speed up the audio itself (pitch-preserving)
        tmp = tempfile.mktemp(suffix=".wav"); sf.write(tmp, a, sr)
        out = tmp + "_o.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"atempo={min(1.6, d / win):.3f}", out], check=True)
        a, sr = sf.read(out)
        d = len(a) / sr
    a = ss.resample_poly(a, S.SR, sr)
    s = int((t0 + 0.04) * S.SR)
    m = min(len(a), N - s)
    vox[s:s + m] += a[:m]
    report.append((round(t0, 2), round(win, 2), round(d, 2), round(sp, 2)))
print("chunks (start, window, voice_len, speed):"); [print(r) for r in report]

# voice chain
tmp = tempfile.mktemp(suffix=".wav"); sf.write(tmp, vox, S.SR)
tmp2 = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af",
                "highpass=f=85,equalizer=f=3000:t=q:w=1:g=2.5,acompressor=threshold=0.1:ratio=3:attack=5:release=90:makeup=3,alimiter=limit=0.9",
                tmp2], check=True)
vox, _ = sf.read(tmp2)
vox = vox[:N] if len(vox) >= N else np.pad(vox, (0, N - len(vox)))

# music + whoosh on each cut
music = S.music_bed(D, bpm=96)
sfx = np.zeros((N, 2))
for c in cuts:
    x = S.whoosh() * 10 ** (-15 / 20)
    s = int(max(0, c - 0.12) * S.SR); m = min(len(x), N - s)
    if m > 0:
        sfx[s:s + m] += S.to_stereo(x[:m])

venv = S.lp(np.abs(vox), 12); venv = venv / (np.percentile(venv, 95) + 1e-9)
duck = 1 - 0.5 * np.clip(venv, 0, 1)
duck = ss.sosfilt(ss.butter(1, 3 / (S.SR / 2), "low", output="sos"), duck)
mix = S.to_stereo(vox) + S.to_stereo(music * duck * 10 ** (-17 / 20), width=0.6) + sfx
f = int(0.25 * S.SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
pre = tempfile.mktemp(suffix=".wav"); sf.write(pre, mix, S.SR)

p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
j = json.loads(p[p.rindex("{"):])
flt = (f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
       f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
fin = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", flt, "-ar", "44100", fin], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vin, "-i", fin, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-shortest", vout], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", vout, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print(" ".join(l.strip() for l in r[r.rindex("Summary"):].splitlines() if "I:" in l or "Peak:" in l))
