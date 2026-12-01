"""Stage 2: music + SFX + cut whooshes + ducked mix + two-pass loudnorm to -14 LUFS.  python mix_story.py <audio_dir>"""
import json, os, subprocess, sys, re
import numpy as np, scipy.signal as ss, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__)); sys.argv = [sys.argv[0], sys.argv[-1]]
import audio_synth as S
import render_story as RS

OUT = sys.argv[1]
tl = json.load(open(f"{OUT}/timeline.json")); D = tl["duration"]; N = int(D * S.SR)
L = {l["id"]: l for l in tl["lines"]}; wd = tl["words"]
vx, _ = sf.read(f"{OUT}/voice_fx.wav"); vox = np.zeros(N); vox[:min(N, len(vx))] = vx[:N]
shots = RS.make_shots(tl)
W = lambda lid, i: wd[L[lid]["w0"] + i]["start"] if i else L[lid]["start"]

gen = dict(thunder=S.thunder, whoosh=S.whoosh, boom=S.boom, clunk=S.clunk, powerdown=S.powerdown, pop=S.pop, tick=S.tick, bell=S.bell, creak=S.creak, crash=S.crash)
cues = []  # (name, time, dB re unity)
for s in shots[1:]:
    cues.append(("whoosh", s["t0"] - 0.1, -17))
for s in shots:
    if s["card"]:
        cues.append(("pop", s["t0"], -6))
for k in range(14):  # warship counter
    cues.append(("tick", W("L07", 4) + 0.15 + k * 0.06, -12))
for k in range(18):  # guns counter
    cues.append(("tick", W("L07", 12) + 0.1 + k * 0.045, -13))
for k, i in enumerate((4, 6, 8)):  # cloth wrapping
    cues.append(("whoosh", W("L10", i), -14))
for k in range(4):  # spike hammering
    cues.append(("clunk", W("L13", 3) + 0.12 + k * 0.22, -7))
cues += [("bell", W("L19", 4) - 0.05, -10), ("powerdown", L["L22"]["start"], -8), ("pop", W("L21", 0) + 0.5, -8),
         ("creak", W("L12", 0), -14), ("bell", W("L25", 7) + 0.1, -12), ("boom", wd[L["L14"]["w0"] + 5]["start"], -6)]
bus = np.zeros((N, 2))
for name, t0, db in cues:
    x = gen[name]() * 10 ** (db / 20); s = int(max(0, t0) * S.SR); m = min(len(x), N - s)
    if m > 0:
        bus[s:s + m] += S.to_stereo(x[:m])
wind = S.wind_bed(D, 1.0) * 10 ** (-22 / 20); f = int(0.5 * S.SR); wind[:f] *= np.linspace(0, 1, f); wind[-f:] *= np.linspace(1, 0, f)
bus += S.to_stereo(wind[:N])
music = S.music_bed(D, bpm=84, riser=(L["L12"]["start"], wd[L["L14"]["w0"] + 5]["start"]), hit_time=wd[L["L14"]["w0"] + 5]["start"])
venv = S.lp(np.abs(vox), 12); venv = venv / (np.percentile(venv, 95) + 1e-9)
duck = ss.sosfilt(ss.butter(1, 3 / (S.SR / 2), "low", output="sos"), 1 - 0.5 * np.clip(venv, 0, 1))
mix = S.to_stereo(vox) + S.to_stereo(music * duck * 10 ** (-17 / 20), width=0.6) + bus
f = int(0.35 * S.SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write(f"{OUT}/mix_pre.wav", mix, S.SR)
p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{OUT}/mix_pre.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(p[p.rindex("{"):])
flt = (f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/mix_pre.wav", "-af", flt, "-ar", "44100", f"{OUT}/mix_final.wav"], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{OUT}/mix_final.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("duration %.2f" % D, " ".join(l.strip() for l in r[r.rindex("Summary"):].splitlines() if "I:" in l or "LRA:" in l or "Peak:" in l))
