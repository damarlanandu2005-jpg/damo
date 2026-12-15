#!/usr/bin/env python3
"""Final sound for a film: the owner's voice over the silent render, a quiet music bed made by code (no third-party sound, no whoosh), ducked under the voice, loudness -14 LUFS.
   python3 tools/audio/final_mix.py silent.mp4 voice.mp3 out.mp4 [--captions captions.ass] [--no-music]
The film is the length of the silent video; the voice must not be longer than it (the check fails otherwise). Needs ffmpeg and numpy only."""
import argparse, subprocess, sys, wave, tempfile, os, json
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('voice'); ap.add_argument('out'); ap.add_argument('--captions'); ap.add_argument('--no-music', action='store_true'); A = ap.parse_args()
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, check=True).stdout)
vd, ad = dur(A.video), dur(A.voice)
if ad > vd + 0.3: sys.exit(f'voice is {ad:.1f}s but the film is {vd:.1f}s: lengthen the film or shorten the script')
tmp = tempfile.mkdtemp(); music = os.path.join(tmp, 'music.wav'); SR = 44100; t = np.arange(int(SR * vd)) / SR
# soft pad: a slow chord loop (A minor, F, C, G), sine with a little detune, slow fades per chord; level is low and the voice ducks it further
chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]]; x = np.zeros_like(t)
for i, f in enumerate(chords):
    seg = ((t // 4) % 4 == i); env = np.sin(np.pi * ((t % 4) / 4)) ** 2
    for h in f: x += seg * env * (np.sin(2 * np.pi * h * t) + 0.5 * np.sin(2 * np.pi * h * 1.003 * t)) / len(f)
x = x / max(1e-9, np.abs(x).max()) * 0.5
with wave.open(music, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
vf = ['-vf', (f"subtitles={A.captions}," if A.captions else '') + 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p']   # the frames come from JPEG (full range): convert to normal TV range yuv420p
if A.no_music: fc = '[1:a]aresample=44100,asplit=1[v];[v]@LN@,apad[a]'; ins = ['-i', A.video, '-i', A.voice]
else: fc = '[1:a]aresample=44100,asplit=2[vo][vk];[2:a]volume=0.22[m0];[m0][vk]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[md];[vo][md]amix=inputs=2:duration=longest:normalize=0[mx];[mx]acompressor=threshold=0.08:ratio=3:attack=5:release=120:makeup=2,@LN@,apad[a]'; ins = ['-i', A.video, '-i', A.voice, '-i', music]
import json, re, os   # two-pass loudness: measure the mix first, then apply exactly (a single pass lands quiet on sparse speech)
pre = fc.replace('@LN@,apad', 'apad'); m = subprocess.run(['ffmpeg', '-v', 'info', *ins, '-filter_complex', pre.replace('[a]', '[x]') + ';[x]loudnorm=I=-14:TP=-1.3:LRA=11:print_format=json[y]', '-map', '[y]', '-t', f'{vd:.3f}', '-f', 'null', '-'], capture_output=True, text=True)
j = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', m.stderr, re.S).group(0))
ln = f"loudnorm=I=-14:TP=-1.3:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
fc = fc.replace('@LN@', ln)
cmd = ['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', *vf, '-c:a', 'aac', '-b:a', '192k', '-t', f'{vd:.3f}', '-movflags', '+faststart', A.out]
subprocess.run(cmd, check=True); print('wrote', A.out, f'({vd:.1f}s)')
