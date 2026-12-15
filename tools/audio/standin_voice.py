#!/usr/bin/env python3
"""TEST ONLY. A synthetic stand-in voice (espeak-ng) so the audio stages can be exercised before the owner records the real voice. Never upload a film made with it.
   python3 tools/audio/standin_voice.py script.txt out.mp3 [--lang te] [--speed 135]"""
import argparse, ctypes as C, subprocess, wave, tempfile, os, numpy as np, espeakng_loader as E
ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('out'); ap.add_argument('--lang', default='te'); ap.add_argument('--speed', type=int, default=135); ap.add_argument('--total', type=float, default=0, help='spread the lines so the audio is about this many seconds long'); A = ap.parse_args()
lib = C.CDLL(E.get_library_path()); sr = lib.espeak_Initialize(2, 500, E.get_data_path().encode(), 0); buf = []
CB = C.CFUNCTYPE(C.c_int, C.POINTER(C.c_short), C.c_int, C.c_void_p)
def cb(w, n, ev):
    if w and n > 0: buf.append(np.ctypeslib.as_array(w, (n,)).copy())
    return 0
cbf = CB(cb); lib.espeak_SetSynthCallback(cbf); assert lib.espeak_SetVoiceByName(A.lang.encode()) == 0; lib.espeak_SetParameter(1, A.speed, 0)
parts = []
for line in [l.strip() for l in open(A.script, encoding='utf8') if l.strip()]:
    buf.clear(); b = line.encode() + b'\0'; lib.espeak_Synth(b, len(b), 0, 0, 0, 1, None, None); lib.espeak_Synchronize(); parts.append(np.concatenate(buf)); parts.append(np.zeros(int(sr * 0.5), np.int16))
if A.total:   # stretch the gaps between lines so the stand-in fills the film like a real recording would
    speech = sum(len(x) for x in parts[0::2]) / sr; gap = max(0.3, (A.total - speech) / len(parts[0::2])); parts[1::2] = [np.zeros(int(sr * gap), np.int16) for _ in parts[1::2]]
wav = tempfile.mktemp(suffix='.wav')
with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.concatenate(parts).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-b:a', '128k', A.out], check=True); os.remove(wav); print('wrote', A.out)
