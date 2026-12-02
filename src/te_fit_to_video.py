"""Fit a Telugu (or any) one-take voice to an ALREADY RENDERED video's voice timing (video is not changed).
python te_fit_to_video.py <te.mp3> <plan.json> <out_dir> <timeline_with_raw_times.json>
plan.json = {"duration": 57.72, "items": [{"te": [start, end], "at": en_start_seconds}, ...]}  (merge uncertain Telugu lines into one item)
Placement: each Telugu item starts at its English start, or right after the previous item (gap 0.12) if that is later; if it would end late,
it is sped up (pitch kept) up to MAXSPD (env, default 1.12). Writes <out_dir>/{timeline.json, voice_fx.wav, env30.json}; then run mix_gen.py on <out_dir>."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
SR = 44100
te_mp3, plan_f, out, tl_f = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
MAXSPD = float(os.environ.get("MAXSPD", "1.12")); GAP = 0.12
plan = json.load(open(plan_f)); D = plan["duration"]; items = plan["items"]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", te_mp3, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=70", f"{out}/te_raw.wav"], check=True)
tv, _ = sf.read(f"{out}/te_raw.wav")
def fade(x):
    f = int(0.01 * SR); x = x.copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
def atempo(x, r):
    if abs(r - 1) < 0.005: return x
    sf.write("/tmp/_at_in.wav", x, SR); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_at_in.wav", "-af", f"atempo={r:.4f}", "/tmp/_at_out.wav"], check=True)
    return sf.read("/tmp/_at_out.wav")[0]
v = np.zeros(int((D + 1) * SR)); prev_end = 0.0
for k, it in enumerate(items):
    r0, r1 = it["te"]; dur = r1 - r0; at = it["at"]
    start = max(at, prev_end + GAP); late = start - at
    last = k == len(items) - 1
    limit = (D - 0.12) if last else None
    spd = 1.0
    nxt = items[k + 1]["at"] if k + 1 < len(items) else None
    if nxt is not None and dur > (nxt - start - GAP) * 1.02: spd = min(MAXSPD, dur / max(0.5, nxt - start - GAP))
    if late > 0.25 or (last and start + dur > limit): spd = MAXSPD
    if last and start + dur / spd > limit: spd = min(1.2, dur / (limit - start))
    seg = atempo(fade(tv[int(max(0, r0 - 0.05) * SR): int(min(len(tv) / SR, r1 + 0.10) * SR)]), spd)
    i = int(max(0, start - 0.05) * SR); v[i:i + len(seg)] += seg[:max(0, len(v) - i)]
    prev_end = start + dur / spd
    print(f"item {k+1:02d} EN@{at:6.2f}  TE {dur:5.2f}s  start {start:6.2f} (late {late:4.2f})  speed x{spd:.2f}  end {prev_end:6.2f}")
v = v[:int(D * SR)]; sf.write(f"{out}/voice_fx.wav", v, SR)
tl = json.load(open(tl_f)); tl["duration"] = D; json.dump(tl, open(f"{out}/timeline.json", "w"), indent=1)
hop = SR // 30; n_fr = int(np.ceil(D * 30)); pad = np.concatenate([v, np.zeros(max(0, n_fr * hop + hop - len(v)))])
rms = np.array([np.sqrt((pad[k * hop:(k + 1) * hop] ** 2).mean()) for k in range(n_fr)])
json.dump([round(float(x), 3) for x in np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1.2)], open(f"{out}/env30.json", "w"))
print("end of last Telugu word %.2f of %.2f" % (prev_end, D))
