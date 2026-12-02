"""One picture, two voices. Re-lays the aligned English voice and the Telugu voice on ONE shared timeline.
Each line gets window = max(EN length, TE length / MAXSPD) so the picture fits both; Telugu lines longer than their window are sped up (pitch kept).
python bilingual_fit.py <en_audio_dir (from align_el.py)> <te_voice.mp3> <te_regions.json> <out_en_dir> <out_te_dir> [MAXSPD=1.12] [GAP=0.30]
Outputs: out_en_dir/{timeline.json,voice_fx.wav,env30.json}; out_te_dir/{timeline.json (same),voice_fx.wav,env30.json}; prints per-line speed-ups."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
SR = 44100
en_dir, te_mp3, reg_json, out_en, out_te = sys.argv[1:6]
MAXSPD = float(sys.argv[6]) if len(sys.argv) > 6 else 1.12
GAP = float(sys.argv[7]) if len(sys.argv) > 7 else 0.30
for d in (out_en, out_te): os.makedirs(d, exist_ok=True)
tl = json.load(open(f"{en_dir}/timeline.json")); ev, _ = sf.read(f"{en_dir}/voice_fx.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", te_mp3, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=70", f"{out_te}/te_raw.wav"], check=True)
tv, _ = sf.read(f"{out_te}/te_raw.wav"); regs = json.load(open(reg_json))
lines = tl["lines"]; assert len(regs) == len(lines), (len(regs), len(lines))
def fade(x):
    f = int(0.01 * SR); x = x.copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
def atempo(x, r):
    if abs(r - 1) < 0.005: return x
    sf.write("/tmp/_at_in.wav", x, SR); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_at_in.wav", "-af", f"atempo={r:.4f}", "/tmp/_at_out.wav"], check=True)
    return sf.read("/tmp/_at_out.wav")[0]
N0, win, starts, ten = 0.0, [], [], []
t = 0.0
for k, (l, (r0, r1)) in enumerate(zip(lines, regs)):
    en_len = l["end"] - l["start"]; te_len = r1 - r0
    w = max(en_len, te_len / MAXSPD); win.append(w); starts.append(t)
    t += w + GAP
D = t - GAP + 0.5
n = int(D * SR) + SR
ven, vte = np.zeros(n), np.zeros(n); words = []
for k, l in enumerate(lines):
    s0 = starts[k]
    a, b = max(0, l["start"] - 0.10), min(len(ev) / SR, l["end"] + 0.15)
    seg = fade(ev[int(a * SR): int(b * SR)]); i = int((s0 - 0.10) * SR) if s0 >= 0.10 else 0
    if s0 < 0.10: seg = seg[int((0.10 - s0 + 0) * SR):]  # first line starts at 0
    ven[i:i + len(seg)] += seg
    off = s0 - l["start"]
    for w in tl["words"][l["w0"]:l["w1"]]:
        w["start"] = round(w["start"] + off, 3); w["end"] = round(w["end"] + off, 3)
    l["start"] = round(l["start"] + off, 3); l["end"] = round(l["end"] + off, 3)
    r0, r1 = regs[k]; te_len = r1 - r0; ratio = max(1.0, te_len / win[k])
    seg2 = atempo(fade(tv[int(max(0, r0 - 0.10) * SR): int(min(len(tv) / SR, r1 + 0.15) * SR)]), ratio)
    j = int(max(0, s0 - 0.10) * SR); vte[j:j + len(seg2)] += seg2[:max(0, n - j)]
    print(f"L{k+1:02d} win {win[k]:.2f}s  TE {te_len:.2f}s  speed x{ratio:.2f}")
tl["duration"] = round(D, 3)
for d, v in ((out_en, ven), (out_te, vte)):
    v = v[:int(D * SR)]; sf.write(f"{d}/voice_fx.wav", v, SR); json.dump(tl, open(f"{d}/timeline.json", "w"), indent=1)
    hop = SR // 30; n_fr = int(np.ceil(D * 30)); pad = np.concatenate([v, np.zeros(max(0, n_fr * hop + hop - len(v)))])
    rms = np.array([np.sqrt((pad[k * hop:(k + 1) * hop] ** 2).mean()) for k in range(n_fr)])
    json.dump([round(float(x), 3) for x in np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1.2)], open(f"{d}/env30.json", "w"))
print("total duration %.2f s" % D)
