"""Stage 2 mixer for the fiction Shorts: music + SFX (story.sfx) + ducked mix + two-pass loudnorm to -14 LUFS.
python mix_gen.py <story_module> <audio_dir>"""
import importlib, json, os, subprocess, sys
import numpy as np, scipy.signal as ss, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__))
import audio_synth as S
import engine as E

story, OUT = sys.argv[1], sys.argv[2]
M = importlib.import_module(story)
tl = json.load(open(f"{OUT}/timeline.json")); D = tl["duration"]; N = int(D * S.SR)
vx, _ = sf.read(f"{OUT}/voice_fx.wav"); vox = np.zeros(N); vox[:min(N, len(vx))] = vx[:N]
B = E.Builder(tl); M.make_shots(tl, B); shots = B.done()
gen = dict(thunder=S.thunder, whoosh=S.whoosh, boom=S.boom, clunk=S.clunk, powerdown=S.powerdown, pop=S.pop, tick=S.tick, bell=S.bell, creak=S.creak, crash=S.crash, drip=S.drip)
cues = list(M.sfx(tl, B, shots))
for s in shots:
    if s["card"]:
        cues.append(("pop", s["t0"], -6, {}))
bus = np.zeros((N, 2))
for name, t0, db, kw in cues:
    x = gen[name](**kw) * 10 ** (db / 20); s = int(max(0, t0) * S.SR); m = min(len(x), N - s)
    if m > 0:
        bus[s:s + m] += S.to_stereo(x[:m])
wind = S.wind_bed(D, 1.0) * 10 ** (M.MUSIC.get("wind", -24) / 20); f = int(0.5 * S.SR); wind[:f] *= np.linspace(0, 1, f); wind[-f:] *= np.linspace(1, 0, f)
bus += S.to_stereo(wind[:N])
mu = M.MUSIC
music = S.music_bed(D, bpm=mu["bpm"], riser=mu.get("riser"), hit_time=mu.get("hit"))
if mu.get("semi"):  # key change by resampling the bed (small shifts only)
    import scipy.signal as _ss
    r = 2 ** (mu["semi"] / 12); music = _ss.resample(music, int(len(music) / r)); music = np.pad(music, (0, max(0, N - len(music))))[:N]
venv = S.lp(np.abs(vox), 12); venv = venv / (np.percentile(venv, 95) + 1e-9)
duck = ss.sosfilt(ss.butter(1, 3 / (S.SR / 2), "low", output="sos"), 1 - 0.5 * np.clip(venv, 0, 1))
mix = S.to_stereo(vox) + S.to_stereo(music[:N] * duck * 10 ** (mu.get("gain", -17) / 20), width=0.6) + bus
f = int(0.4 * S.SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write(f"{OUT}/mix_pre.wav", mix, S.SR)
p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{OUT}/mix_pre.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(p[p.rindex("{"):])
flt = (f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/mix_pre.wav", "-af", flt, "-ar", "44100", f"{OUT}/mix_final.wav"], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{OUT}/mix_final.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("duration %.2f" % D, " ".join(l.strip() for l in r[r.rindex("Summary"):].splitlines() if "I:" in l or "LRA:" in l or "Peak:" in l))
