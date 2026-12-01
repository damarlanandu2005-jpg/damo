"""Stage 1: voice. Kokoro per line (delivery tags -> speed/pitch/gain/treble), per-line forced alignment,
assembled at ~2.85 words/s overall (reference pace). Writes <out>/timeline.json, voice_fx.wav, env30.json.
python audio_story.py <outdir> [voice] [base_speed]"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
import scipy.signal as ss
import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
from story_script import LINES, TAGS, RESPELL

OUT = sys.argv[1]
VOICE = sys.argv[2] if len(sys.argv) > 2 else "am_fenrir"
BASE = float(sys.argv[3]) if len(sys.argv) > 3 else 0.86
TARGET_WPS = 2.85
os.makedirs(OUT, exist_ok=True)
SR = 44100


def words_of(t):
    return re.sub(r"[^a-z' ]", " ", t.lower()).split()


def align(audio, sr, text):
    from pocketsphinx import Decoder, get_model_path
    a16 = ss.resample_poly(audio, 16000, sr)
    pcm = (np.clip(a16, -1, 1) * 32767).astype("<i2").tobytes()
    cfg = Decoder.default_config(); mp = get_model_path()
    cfg.set_string("-hmm", os.path.join(mp, "en-us/en-us")); cfg.set_string("-dict", os.path.join(mp, "en-us/cmudict-en-us.dict"))
    cfg.set_string("-loglevel", "FATAL")
    d = Decoder(cfg)
    d.set_align_text(" ".join(RESPELL.get(w, w) for w in words_of(text)))
    d.start_utt(); d.process_raw(pcm, False, True); d.end_utt()
    segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word not in ("<sil>", "</s>", "<s>")]
    return segs


def trim(a, thr=0.012):
    i = np.where(np.abs(a) > thr)[0]
    return (a[i[0]: i[-1] + 1], i[0]) if len(i) else (a, 0)


def fx(a, sr, pitch, gain, treble):
    tin, tout = tempfile.mktemp(suffix=".wav"), tempfile.mktemp(suffix=".wav")
    sf.write(tin, a, sr)
    chain = []
    if abs(pitch) > 0.01:
        chain.append(f"rubberband=pitch={2 ** (pitch / 12):.4f}")
    chain += [f"equalizer=f=4500:t=q:w=0.8:g={treble}", f"volume={gain}dB"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tin, "-ar", str(SR), "-af", ",".join(chain), tout], check=True)
    r, _ = sf.read(tout)
    return r


from kokoro_onnx import Kokoro
K = Kokoro(os.environ.get("KOKORO_MODEL", "/home/claude/tts/kokoro.onnx"), os.environ.get("KOKORO_VOICES", "/home/claude/tts/voices.bin"))


def build(base):
    clips = []
    for lid, text, tag, pre in LINES:
        sp, pitch, gain, tre = TAGS[tag]
        a, sr = K.create(text, voice=VOICE, speed=base * sp, lang="en-us")
        a = a.astype(np.float64)
        a, _ = trim(a)
        segs = align(a, sr, text)
        a2 = fx(a, sr, pitch, gain, tre)
        ratio = len(a2) / len(a) / (SR / sr)  # rubberband keeps duration
        clips.append((lid, text, a2, segs, pre))
    return clips


def assemble(clips):
    t, parts, words, lines = 0.0, [], [], []
    for lid, text, a, segs, pre in clips:
        t += pre
        pad = np.zeros(int(round(t * SR)) - sum(len(p) for p in parts)) if parts else np.zeros(int(round(t * SR)))
        if len(pad) > 0:
            parts.append(pad)
        start = sum(len(p) for p in parts) / SR
        fade = int(0.006 * SR); a = a.copy(); a[:fade] *= np.linspace(0, 1, fade); a[-fade:] *= np.linspace(1, 0, fade)
        parts.append(a)
        dur = len(a) / SR
        wi0 = len(words)
        for w, s, e in segs:
            words.append(dict(word=re.sub(r"\(\d\)", "", w), start=round(start + s, 3), end=round(start + e, 3), line=lid))
        lines.append(dict(id=lid, text=text, start=round(start, 3), end=round(start + dur, 3), w0=wi0, w1=len(words)))
        t = start + dur
    return np.concatenate(parts), words, lines


clips = build(BASE)
v, words, lines = assemble(clips)
nw = len(words); dur = len(v) / SR
wps = nw / dur
print("pass1 base %.2f: %d words, %.1fs, %.2f w/s" % (BASE, nw, dur, wps))
if abs(wps - TARGET_WPS) / TARGET_WPS > 0.04:
    base2 = BASE * TARGET_WPS / wps  # need faster speech
    base2 = float(np.clip(base2, 0.6, 1.3))
    clips = build(base2)
    v, words, lines = assemble(clips)
    dur = len(v) / SR
    print("pass2 base %.2f: %d words, %.1fs, %.2f w/s" % (base2, len(words), dur, len(words) / dur))
    BASE = base2

# overall chain + end padding
tail = 0.3
v = np.concatenate([v, np.zeros(int(tail * SR))])
tmp = tempfile.mktemp(suffix=".wav"); sf.write(tmp, v, SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af",
                "highpass=f=85,equalizer=f=3000:t=q:w=1:g=2.5,acompressor=threshold=0.1:ratio=3:attack=5:release=90:makeup=3,alimiter=limit=0.9",
                f"{OUT}/voice_fx.wav"], check=True)
vx, _ = sf.read(f"{OUT}/voice_fx.wav")
D = len(vx) / SR
gaps = [round(words[i + 1]["start"] - words[i]["end"], 2) for i in range(len(words) - 1)]
print("duration %.2fs; max word gap %.2fs; words %d" % (D, max(gaps), len(words)))
json.dump(dict(words=words, lines=lines, duration=D, base_speed=BASE), open(f"{OUT}/timeline.json", "w"), indent=1)
hop = SR // 30
n_fr = int(np.ceil(D * 30))
pad = np.concatenate([vx, np.zeros(max(0, n_fr * hop + hop - len(vx)))])
rms = np.array([np.sqrt((pad[i * hop:(i + 1) * hop] ** 2).mean()) for i in range(n_fr)])
env = np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1.2)
json.dump([round(float(x), 3) for x in env], open(f"{OUT}/env30.json", "w"))
