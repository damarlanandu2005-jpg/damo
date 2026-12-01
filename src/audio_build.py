"""Voice (Kokoro TTS) -> forced word timings -> music + SFX -> ducked mix -> -14 LUFS.
Usage: python audio_build.py <outdir> [voice] [speed]
Needs: kokoro-onnx, pocketsphinx, soundfile, scipy, ffmpeg. Models: see docs/03_pipeline_plan.md"""
import json, os, re, subprocess, sys
import numpy as np
import scipy.signal as ss
import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
import audio_synth as S
import timeline as TL
from script_text import TEXT

OUT = sys.argv[1] if len(sys.argv) > 1 else "build"
VOICE = sys.argv[2] if len(sys.argv) > 2 else "am_eric"
SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else 0.8
MODEL = os.environ.get("KOKORO_MODEL", "/home/claude/tts/kokoro.onnx")
VOICES = os.environ.get("KOKORO_VOICES", "/home/claude/tts/voices.bin")
os.makedirs(OUT, exist_ok=True)
MAX_PAUSE = 0.22  # refs have no silent gaps >= 0.25 s


def clean_words(txt):
    return re.sub(r"[^a-z' ]", " ", txt.lower()).split()


def align(audio, sr, text):
    from pocketsphinx import Decoder, get_model_path
    a16 = ss.resample_poly(audio, 16000, sr)
    pcm = (np.clip(a16, -1, 1) * 32767).astype("<i2").tobytes()
    cfg = Decoder.default_config()
    mp = get_model_path()
    cfg.set_string("-hmm", os.path.join(mp, "en-us/en-us"))
    cfg.set_string("-dict", os.path.join(mp, "en-us/cmudict-en-us.dict"))
    cfg.set_string("-loglevel", "FATAL")
    d = Decoder(cfg)
    d.set_align_text(" ".join(clean_words(text)))
    d.start_utt(); d.process_raw(pcm, False, True); d.end_utt()
    return [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg()]


# 1) TTS ---------------------------------------------------------------
from kokoro_onnx import Kokoro
k = Kokoro(MODEL, VOICES)
raw, sr = k.create(TEXT, voice=VOICE, speed=SPEED, lang="en-us")
raw = raw.astype(np.float64)

# 2) compact long pauses (and leading/trailing silence), then re-align -----
seg = align(raw, sr, TEXT)
pieces, cursor = [], 0.0
for w, s, e in seg:
    if w in ("<sil>", "</s>"):
        if w == "</s>":
            continue
        keep = 0.0 if s < 0.05 else min(e - s, MAX_PAUSE)
        a, b = int(s * sr), int((s + keep) * sr)
        if keep > 0:
            pieces.append(raw[a:b])
    else:
        pieces.append(raw[int(s * sr): int(e * sr)])
# rebuild using original contiguous spans so word onsets/offsets keep natural co-articulation
spans, last = [], 0
voice = []
for w, s, e in seg:
    a, b = int(s * sr), int(e * sr)
    if w == "<sil>":
        keep = 0 if s < 0.05 else min(e - s, MAX_PAUSE)
        voice.append(raw[a: a + int(keep * sr)])
    elif w != "</s>":
        voice.append(raw[a:b])
v = np.concatenate(voice)
fade = int(0.004 * sr)
v[:fade] *= np.linspace(0, 1, fade); v[-fade:] *= np.linspace(1, 0, fade)
sf.write(f"{OUT}/voice_raw.wav", v, sr)
seg2 = align(v, sr, TEXT)
words = [dict(word=re.sub(r"\(\d\)", "", w), start=s, end=e) for w, s, e in seg2 if w not in ("<sil>", "</s>")]
assert len(words) == len(clean_words(TEXT)), (len(words), len(clean_words(TEXT)))
tl = TL.build(words)
D = tl["duration"]
json.dump(dict(words=words, **tl), open(f"{OUT}/timeline.json", "w"), indent=1)

# 3) lip-sync envelope at 30 fps ----------------------------------------
hop = sr // 30
n_fr = int(np.ceil(D * 30))
pad = np.concatenate([v, np.zeros(n_fr * hop + hop - len(v) if n_fr * hop + hop > len(v) else 0)])
rms = np.array([np.sqrt((pad[i * hop:(i + 1) * hop] ** 2).mean()) for i in range(n_fr)])
rms = ss.savgol_filter(rms, 5, 2) if len(rms) > 5 else rms
env = np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1.2)
json.dump([round(float(x), 3) for x in env], open(f"{OUT}/env30.json", "w"))

# 4) voice chain -> 44.1 kHz ---------------------------------------------
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/voice_raw.wav", "-ar", "44100", "-af",
                "highpass=f=85,equalizer=f=3000:t=q:w=1:g=2.5,acompressor=threshold=0.1:ratio=3:attack=5:release=90:makeup=3,alimiter=limit=0.9",
                f"{OUT}/voice_fx.wav"], check=True)
vx, _ = sf.read(f"{OUT}/voice_fx.wav")
N = int(D * S.SR)
vox = np.zeros(N); m = min(N, len(vx)); vox[:m] = vx[:m]

# 5) music + sfx ----------------------------------------------------------
music = S.music_bed(D, bpm=96, riser=tl["riser"], hit_time=tl["hit"])
bed = np.zeros(N)
gen = dict(thunder=S.thunder, whoosh=S.whoosh, boom=S.boom, clunk=S.clunk, powerdown=S.powerdown, pop=S.pop,
           tick=S.tick, bell=S.bell, creak=S.creak, crash=S.crash)
sfx_bus = np.zeros((N, 2))
for name, t0, db in tl["sfx"]:
    g = 10 ** (db / 20)
    if name in ("rain", "wave", "wind"):
        dur = tl["rain_until"] + 0.4 if name == "rain" else D
        x = dict(rain=S.rain_bed, wave=S.wave_bed, wind=S.wind_bed)[name](dur, 1.0) * g
        f = int(0.3 * S.SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        pan = 0.0
    else:
        x = gen[name]() * g
        pan = {"whoosh": 0.0}.get(name, 0.0)
    s = int(max(0, t0) * S.SR)
    m = min(len(x), N - s)
    if m > 0:
        sfx_bus[s:s + m] += S.to_stereo(x[:m], pan=pan)

# 6) mix with sidechain ducking ------------------------------------------
venv = np.abs(vox)
venv = S.lp(venv, 12)  # ~12 Hz smoothing
venv = venv / (np.percentile(venv, 95) + 1e-9)
duck = 1 - 0.5 * np.clip(venv, 0, 1)
duck = ss.sosfilt(ss.butter(1, 3 / (S.SR / 2), "low", output="sos"), duck)  # slow release
music_st = S.to_stereo(music * duck * 10 ** (-17 / 20), width=0.6)  # bed ~ -17 dB re voice
vox_st = S.to_stereo(vox, pan=0.0)
mix = vox_st + music_st + sfx_bus
# end: short fade (refs stop right after last word)
f = int(0.12 * S.SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write(f"{OUT}/mix_pre.wav", mix, S.SR)

# 7) loudness: two-pass loudnorm to -14 LUFS, TP -1.5 ---------------------
def loudnorm(inp, outp, I=-14.0, TP=-1.5, LRA=7):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", inp, "-af",
                        f"loudnorm=I={I}:TP={TP}:LRA={LRA}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(p[p.rindex("{"):])
    flt = (f"loudnorm=I={I}:TP={TP}:LRA={LRA}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
           f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", inp, "-af", flt, "-ar", "44100", outp], check=True)

loudnorm(f"{OUT}/mix_pre.wav", f"{OUT}/mix_final.wav")
rep = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{OUT}/mix_final.wav", "-af", "ebur128=peak=true",
                      "-f", "null", "-"], capture_output=True, text=True).stderr
summ = rep[rep.rindex("Summary"):]
print("duration %.2fs" % D)
print(" ".join(l.strip() for l in summ.splitlines() if re.search(r"I:|LRA:|Peak:", l)))
