# Rough word times for a Telugu voice WITHOUT any speech-to-text: synthesise each word with espeak, align to the real voice (MFCC + DTW in C).
# Usage: python3 align_words.py script_te.txt voice.mp3     (needs ./dtw built from dtw.c; pip install espeakng-loader scipy numpy)
import sys, ctypes as C, re, subprocess, json, glob, numpy as np, espeakng_loader as E
from scipy.signal import resample_poly
from scipy.fft import dct
lib = C.CDLL(E.get_library_path())
data = E.get_data_path()
sr = lib.espeak_Initialize(2, 500, data.encode(), 0)
buf = []
CB = C.CFUNCTYPE(C.c_int, C.POINTER(C.c_short), C.c_int, C.c_void_p)
def cb(w, n, ev):
    if w and n > 0: buf.append(np.ctypeslib.as_array(w, (n,)).copy())
    return 0
cbf = CB(cb); lib.espeak_SetSynthCallback(cbf)
assert lib.espeak_SetVoiceByName(b'te') == 0
def say(s):
    buf.clear(); b = s.encode() + b'\0'
    lib.espeak_Synth(b, len(b), 0, 0, 0, 1, None, None); lib.espeak_Synchronize()
    x = np.concatenate(buf).astype(np.float32) / 32768
    nz = np.where(np.abs(x) > 0.01)[0]; x = x[nz[0]:nz[-1] + 1]
    return resample_poly(x, 16000, sr)
HOP, WIN = 160, 400
def mfcc(x):
    x = np.append(x[0], x[1:] - 0.97 * x[:-1]); x = np.pad(x, (WIN // 2, WIN // 2))
    fr = np.lib.stride_tricks.sliding_window_view(x, WIN)[::HOP] * np.hamming(WIN)
    p = np.abs(np.fft.rfft(fr, 512)) ** 2
    mel = lambda f: 2595 * np.log10(1 + f / 700); imel = lambda m: 700 * (10 ** (m / 2595) - 1)
    pts = np.floor(513 * imel(np.linspace(mel(80), mel(7600), 28)) / 16000).astype(int)
    fb = np.zeros((26, 257))
    for i in range(26):
        l, c, r = pts[i:i + 3]
        fb[i, l:c] = np.linspace(0, 1, c - l, endpoint=False); fb[i, c:r] = np.linspace(1, 0, r - c, endpoint=False)
    return dct(np.log(p @ fb.T + 1e-8), norm='ortho')[:, 1:13]
words = open(sys.argv[1]).read().split()
clean = [re.sub(r'[.,;:!?"—…]', '', w) for w in words]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
real = np.frombuffer(raw, np.float32)
R = mfcc(real)
# drop silent frames from the real voice, remember where each kept frame came from
rms = np.array([np.sqrt(np.mean(real[i * HOP:i * HOP + WIN] ** 2) + 1e-12) for i in range(len(R))])
loud = 20 * np.log10(rms) > -35
sil = np.zeros(len(R), bool); i = 0
while i < len(R):
    j = i
    while j < len(R) and not loud[j]: j += 1
    if j - i >= 10: sil[i:j] = True
    i = max(j, i + 1)
keep = np.where(~sil)[0]
syn, starts, pos = [], [], 0
for w in clean:
    x = say(w); starts.append(pos); syn.append(x); pos += len(x)
S = mfcc(np.concatenate(syn))
norm = lambda M, ref: (M - ref.mean(0)) / (ref.std(0) + 1e-6)
A = norm(R[keep], R[keep]).astype(np.float32); B = norm(S, S).astype(np.float32)
out = subprocess.run(['./dtw'], input=np.array([len(A), len(B), 12], np.int32).tobytes() + A.tobytes() + B.tobytes(), capture_output=True, check=True).stdout.split()
first = np.array(out, int)
t0 = [keep[first[min(s // HOP, len(B) - 1)]] / 100 for s in starts]
res = []
for k, w in enumerate(words):
    a = t0[k]; b = t0[k + 1] if k + 1 < len(words) else (keep[-1] + 1) / 100
    ai, bi = int(a * 100), int(b * 100)
    voiced = [f for f in range(ai, min(bi, len(R))) if not sil[f]]
    res.append([w, round(a, 2), round((voiced[-1] + 1) / 100 if voiced else b, 2)])
json.dump(res, open('words.json', 'w'), ensure_ascii=False)
for w, a, b in res: print(f'{a:6.2f} {b:6.2f} {w}')
