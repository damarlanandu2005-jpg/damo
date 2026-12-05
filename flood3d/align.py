"""Stage 1 (own recording / ElevenLabs): align a recorded voice file to story_script.LINES.
python align_el.py <audio.mp3> <outdir>   (optional env TEMPO=1.08 speeds the voice up without changing pitch)  -> timeline.json, voice_fx.wav, env30.json"""
import json, os, re, subprocess, sys
import numpy as np, scipy.signal as ss, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__))
import importlib
M = importlib.import_module(os.environ.get('STORY', 'story_script'))
LINES, RESPELL = M.LINES, M.RESPELL
src, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
SR = 44100
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=70" + (f",atempo={os.environ['TEMPO']}" if os.environ.get("TEMPO") else ""), f"{OUT}/voice_fx_raw.wav"], check=True)
a, _ = sf.read(f"{OUT}/voice_fx_raw.wav")
words_of = lambda t: re.sub(r"[^a-z' ]", " ", t.lower()).split()
script = [(lid, w) for lid, text, _, _ in LINES for w in words_of(text)]
from pocketsphinx import Decoder, get_model_path
a16 = ss.resample_poly(a, 16000, SR); pcm = (np.clip(a16, -1, 1) * 32767).astype("<i2").tobytes()
cfg = Decoder.default_config(); mp = get_model_path()
cfg.set_string("-hmm", os.path.join(mp, "en-us/en-us")); cfg.set_string("-dict", os.path.join(mp, "en-us/cmudict-en-us.dict")); cfg.set_string("-loglevel", "FATAL")
d = Decoder(cfg); d.set_align_text(" ".join(RESPELL.get(w, w) for _, w in script))
d.start_utt(); d.process_raw(pcm, False, True); d.end_utt()
segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word not in ("<sil>", "</s>", "<s>")]
assert len(segs) == len(script), (len(segs), len(script))
words = [dict(word=re.sub(r"\(\d\)", "", w), start=round(s, 3), end=round(e, 3), line=lid) for (lid, _), (w, s, e) in zip(script, segs)]
lines, i = [], 0
for lid, text, _, _ in LINES:
    n = len(words_of(text)); ws = words[i:i + n]
    lines.append(dict(id=lid, text=text, start=ws[0]["start"], end=ws[-1]["end"], w0=i, w1=i + n)); i += n
# tighten long pauses (refs have no silent gap >= 0.25 s; keep dramatic beats a bit longer)
CAP = {"L02": 0.42, "L09": 0.45, "L10": 0.55, "L11": 0.45, "L12": 0.45, "L15": 0.55, "L19": 0.55, "L20": 0.50, "L21": 0.55, "L22": 0.46}
GAP = getattr(M, "GAP", 0.32)
pieces, t_new = [], 0.0
for k, l in enumerate(lines):
    r0, r1 = max(0.0, l["start"] - 0.10), min(len(a) / SR, l["end"] + 0.15)
    if k == 0:
        pre = 0.0
    else:
        pre = min(l["start"] - lines[k - 1]["end"], CAP.get(l["id"], GAP)) - 0.15 - 0.10  # region tails already hold 0.15 + 0.10
        pre = max(0.0, pre)
    if pre > 0:
        pieces.append(np.zeros(int(pre * SR))); t_new += pre
    seg = a[int(r0 * SR): int(r1 * SR)].copy(); f_ = int(0.01 * SR); seg[:f_] *= np.linspace(0, 1, f_); seg[-f_:] *= np.linspace(1, 0, f_)
    pieces.append(seg)
    off = t_new - r0
    for w in words[l["w0"]:l["w1"]]:
        w["start"] = round(w["start"] + off, 3); w["end"] = round(w["end"] + off, 3)
    l["start"] = round(l["start"] + off, 3); l["end"] = round(l["end"] + off, 3)
    t_new += len(seg) / SR
tail = 1.2
v = np.concatenate(pieces + [np.zeros(int(tail * SR))]); sf.write(f"{OUT}/voice_fx.wav", v, SR)
D = len(v) / SR
json.dump(dict(words=words, lines=lines, duration=D), open(f"{OUT}/timeline.json", "w"), indent=1)
hop = SR // 30; n_fr = int(np.ceil(D * 30)); pad = np.concatenate([v, np.zeros(max(0, n_fr * hop + hop - len(v)))])
rms = np.array([np.sqrt((pad[k * hop:(k + 1) * hop] ** 2).mean()) for k in range(n_fr)])
json.dump([round(float(x), 3) for x in np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1.2)], open(f"{OUT}/env30.json", "w"))
for l in lines: print(l["id"], l["start"], l["end"], round(l["end"] - l["start"], 2), l["text"][:50])
print("duration", round(D, 2), "words", len(words))
