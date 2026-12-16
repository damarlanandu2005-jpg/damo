#!/usr/bin/env python3
"""Shared final mixer for every engine: voice + plan sound cues (library/sounds, no whoosh) + a music bed made by code + ducking under the voice + loudness -14 LUFS,
optionally a second audio track (another language) mixed the same way, then mux (and burn captions) into the picture.
  python3 tools/audio/mix_plan.py --video silent.mp4 --voice voice.mp3 --plan plan.json --out final.mp4 [--captions c.ass] [--lang tel]
        [--alt-voice voice_en.mp3 --alt-lang eng] [--music-db -19] [--bpm 96] [--no-music] [--report mix_report.json]
  python3 tools/audio/mix_plan.py --duration 8 --voice v.mp3 --plan plan.json --audio-only out.m4a      (no picture: mix only)
Rules: sound cue = shot.start + cue.at; levels by kind (meme -8 dB, effect -10 dB, cue.db overrides); music -19 dB, ducked to about 30-45% while the voice speaks; effects ducked a little (x0.75) under the voice.
Each track also goes to <out>.<lang>.m4a so a separate YouTube language-audio upload is possible. Needs ffmpeg, numpy, scipy, soundfile."""
import argparse, json, os, re, subprocess, sys, tempfile
import numpy as np, scipy.signal as ss, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'src'))
import sounds as L; import audio_synth as S
SR = S.SR
ap = argparse.ArgumentParser(); ap.add_argument('--video'); ap.add_argument('--duration', type=float); ap.add_argument('--voice', required=True); ap.add_argument('--plan'); ap.add_argument('--out'); ap.add_argument('--audio-only')
ap.add_argument('--captions'); ap.add_argument('--lang', default='und'); ap.add_argument('--alt-voice'); ap.add_argument('--alt-lang', default='eng'); ap.add_argument('--music-db', type=float, default=-19.0); ap.add_argument('--bpm', type=int, default=96)
ap.add_argument('--no-music', action='store_true'); ap.add_argument('--report'); A = ap.parse_args()
def run(c, **k): return subprocess.run(c, check=True, capture_output=True, text=True, **k)
def dur(f): return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout)
D = dur(A.video) if A.video else A.duration
if not D: sys.exit('need --video or --duration')
N = int(D * SR); tmp = tempfile.mkdtemp()
def load_voice(path):
    w = os.path.join(tmp, os.path.basename(path) + '.wav'); run(['ffmpeg', '-y', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), w]); x, _ = sf.read(w)
    if len(x) > N + int(0.3 * SR): sys.exit(f'voice {os.path.basename(path)} is {len(x) / SR:.1f}s but the film is {D:.1f}s: lengthen the film or shorten the script')
    v = np.zeros(N); v[:min(N, len(x))] = x[:N]; return v
# --- cues from the plan (names must exist in library/sounds; whoosh is banned)
cues = []
if A.plan:
    plan = json.load(open(A.plan))
    for sh in plan['shots']:
        for so in sh.get('sound', []) or []:
            if re.search(r'whoosh|swoosh', so['name'], re.I): sys.exit(f'sound "{so["name"]}" is banned (no whoosh sounds)')
            if so['name'] not in L.SOUNDS: sys.exit(f'sound "{so["name"]}" is not in library/sounds (have: {", ".join(L.SOUNDS)})')
            cues.append((so['name'], sh['start'] + so['at'], so.get('db', -8 if L.SOUNDS[so['name']][1] == 'meme' else -10)))
bus = np.zeros(N)
for name, t0, db in cues:
    x = L.make(name) * 10 ** (db / 20); s = int(max(0, t0) * SR); m = min(len(x), N - s)
    if m > 0: bus[s:s + m] += x[:m]
music = np.zeros(N)
if not A.no_music:
    mu = S.music_bed(D, bpm=A.bpm); music[:min(N, len(mu))] = mu[:N] * 10 ** (A.music_db / 20)
def envelope(v):
    e = S.lp(np.abs(v), 12); return np.clip(e / (np.percentile(e, 95) + 1e-9), 0, 1)
def mix_track(voice_path, out_wav):
    v = load_voice(voice_path); env = envelope(v)
    duck_m = ss.sosfilt(ss.butter(1, 6 / (SR / 2), 'low', output='sos'), 1 - 0.7 * env); duck_s = ss.sosfilt(ss.butter(1, 6 / (SR / 2), 'low', output='sos'), 1 - 0.25 * env)
    m = v + music * duck_m + bus * duck_s; f = int(0.4 * SR); m[-f:] *= np.linspace(1, 0, f)
    pre = os.path.join(tmp, 'pre.wav'); sf.write(pre, m, SR)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.3:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r, re.S).group(0))
    flt = f"loudnorm=I=-14:TP=-1.3:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    run(['ffmpeg', '-y', '-v', 'error', '-i', pre, '-af', flt, '-ar', str(SR), '-ac', '2', out_wav])
    spk = float(np.mean(duck_m[env > 0.6])) if (env > 0.6).any() else 1.0; sil = float(np.mean(duck_m[env < 0.05])) if (env < 0.05).any() else 1.0
    return {'music_gain_while_voice': round(spk, 3), 'music_gain_in_silence': round(sil, 3), 'measured_input_lufs': float(j['input_i'])}
tracks = [(A.voice, A.lang)] + ([(A.alt_voice, A.alt_lang)] if A.alt_voice else []); wavs = []; rep = {'duration_s': round(D, 3), 'cues_placed': len(cues), 'cue_names': sorted({c[0] for c in cues}), 'music': not A.no_music, 'tracks': []}
for k, (vp, lang) in enumerate(tracks):
    w = os.path.join(tmp, f'mix{k}.wav'); info = mix_track(vp, w); wavs.append((w, lang)); rep['tracks'].append({'lang': lang, 'voice': os.path.basename(vp), **info})
def final_lufs(w):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', w, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
for t, (w, _) in zip(rep['tracks'], wavs): t['final_lufs'] = final_lufs(w)
if A.audio_only:
    run(['ffmpeg', '-y', '-v', 'error', '-i', wavs[0][0], '-c:a', 'aac', '-b:a', '192k', A.audio_only]); rep['out'] = A.audio_only
else:
    if not (A.video and A.out): sys.exit('need --video and --out (or --audio-only)')
    vf = ['-vf', (f"subtitles={A.captions}," if A.captions else '') + 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p']
    cmd = ['ffmpeg', '-y', '-v', 'error', '-i', A.video]
    for w, _ in wavs: cmd += ['-i', w]
    cmd += ['-map', '0:v'] + sum([['-map', f'{i + 1}:a'] for i in range(len(wavs))], []) + vf + ['-c:a', 'aac', '-b:a', '192k', '-t', f'{D:.3f}', '-movflags', '+faststart']
    for i, (_, lang) in enumerate(wavs): cmd += [f'-metadata:s:a:{i}', f'language={lang}', f'-disposition:a:{i}', 'default' if i == 0 else '0']
    run(cmd + [A.out]); rep['out'] = A.out
    for w, lang in wavs: run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'aac', '-b:a', '192k', f'{A.out}.{lang}.m4a'])
if A.report: json.dump(rep, open(A.report, 'w'), indent=1)
print(json.dumps(rep))
