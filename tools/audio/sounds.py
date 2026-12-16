#!/usr/bin/env python3
"""Library sounds (library/sounds/<id>/card.json): every sound is ORIGINAL and made by code (src/audio_synth.py helpers + the shapes below). No sample, no third-party clip, no whoosh.
Each sound is deterministic (seeded per name), so the card carries the sha256 of its samples and the sound is rebuilt on demand instead of storing audio in git (rule: big/third-party files never in git).
  python3 tools/audio/sounds.py list
  python3 tools/audio/sounds.py render <id> out.wav [--db N]
  python3 tools/audio/sounds.py cards            write/refresh library/sounds/<id>/card.json (id, kind, length, peak, rms, sha256, checks)
  python3 tools/audio/sounds.py verify           regenerate every sound, compare with its card and run the objective checks (exit 1 on any failure)
Honest limit: the checks are objective (length, peak, silence, DC, NaN, banned name). An agent cannot listen; the owner listens before upload."""
import sys, os, json, hashlib, re, wave
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
sys.path.insert(0, os.path.join(ROOT, 'src')); import audio_synth as S
SR = S.SR
def _t(d): return np.arange(int(d * SR)) / SR
def _glide(f0, f1, d, curve=1.0):
    t = _t(d); k = (t / d) ** curve; f = f0 + (f1 - f0) * k; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def boing(): d = 0.7; t = _t(d); f = 220 + 160 * np.sin(2 * np.pi * 7 * t) * np.exp(-t / 0.25); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28); return S.norm(x, 0.8)
def slide_up(): d = 0.6; return S.norm(_glide(300, 1700, d, 1.6) * np.hanning(int(d * SR)) ** 0.5, 0.6)
def slide_down(): d = 0.7; return S.norm(_glide(1500, 220, d, 0.8) * np.hanning(int(d * SR)) ** 0.5, 0.6)
def bonk(): t = _t(0.28); x = np.sin(2 * np.pi * (180 - 90 * t / 0.28) * t) * np.exp(-t / 0.07) + 0.4 * S.bp(S.noise(len(t)), 400, 1500) * np.exp(-t / 0.02); return S.norm(x, 0.85)
def ding(): t = _t(0.9); x = (np.sin(2 * np.pi * 1318 * t) + 0.4 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t / 0.35); return S.norm(x, 0.55)
def womp_womp():
    out = np.zeros(int(1.5 * SR)); notes = [(233, 0.0, 0.3), (220, 0.34, 0.3), (208, 0.68, 0.3), (175, 1.02, 0.45)]
    for f, s, d in notes:
        t = _t(d); n = np.sin(2 * np.pi * f * t * (1 - 0.06 * t / d)) + 0.5 * np.sin(2 * np.pi * 2 * f * t); n = S.lp(n, 900) * np.minimum(1, t / 0.02) * np.exp(-t / (d * 1.2)); i = int(s * SR); out[i:i + len(n)] += n[:len(out) - i]
    return S.norm(out, 0.65)
def record_scratch():
    t = _t(0.5); f = 900 + 700 * np.sin(2 * np.pi * 5 * t) * (1 - t / 0.5); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + S.bp(S.noise(len(t)), 1500, 6000) * 0.7; return S.norm(x * np.exp(-t / 0.3) * np.minimum(1, t / 0.01), 0.6)
def tada():
    out = np.zeros(int(1.4 * SR))
    for f, s, d in [(523.25, 0.0, 0.18), (659.25, 0.18, 0.18), (783.99, 0.36, 0.9)]:
        t = _t(d); n = sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3)) * np.minimum(1, t / 0.01) * np.exp(-t / (0.5 if d > 0.5 else 0.3)); i = int(s * SR); out[i:i + len(n)] += n[:len(out) - i]
    return S.norm(out, 0.6)
def crickets():
    t = _t(2.0); gate = (np.sin(2 * np.pi * 2.2 * t) > 0.3) * (np.sin(2 * np.pi * 38 * t) > 0) ; x = np.sin(2 * np.pi * 4300 * t) * gate * 0.5 + np.sin(2 * np.pi * 4600 * t) * (np.roll(gate, 900)) * 0.3; return S.norm(S.lp(x, 6500) * np.minimum(1, t / 0.1) * np.minimum(1, (2 - t) / 0.1), 0.35)
def gasp(): t = _t(0.55); x = S.bp(S.noise(len(t)), 600, 3000) * (t / 0.25) ** 2 * np.exp(-((t - 0.25) / 0.12) ** 2 * 0.5) ; return S.norm(x, 0.5)
def stone_rumble(): t = _t(2.4); x = S.lp(S.noise(len(t)), 120) * 1.0 + 0.6 * np.sin(2 * np.pi * 38 * t) * (1 + 0.3 * np.sin(2 * np.pi * 3 * t)) + 0.15 * S.bp(S.noise(len(t)), 200, 800) * (np.sin(2 * np.pi * 9 * t) > 0.6); return S.norm(x * np.minimum(1, t / 0.3) * np.minimum(1, (2.4 - t) / 0.6), 0.85)
def cow_moo(): t = _t(1.3); f = 120 + 30 * np.sin(2 * np.pi * 4 * t) * 0.3 + 25 * np.sin(np.pi * t / 1.3); ph = np.cumsum(f) / SR; x = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 9)); x = S.bp(x, 150, 1100) * np.sin(np.pi * t / 1.3) ** 0.6; return S.norm(x, 0.7)
def laugh_hehe():
    out = np.zeros(int(1.2 * SR)); t = _t(0.14)
    for s, f in [(0.0, 420), (0.22, 400), (0.44, 380), (0.66, 360)]:
        n = S.bp(sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3, 4)), 300, 2500) * np.exp(-t / 0.05); i = int(s * SR); out[i:i + len(n)] += n
    return S.norm(out, 0.5)
# id -> (function, kind, what it is for). Names are plain English, never copies of a known clip.
SOUNDS = {
  'boing': (boing, 'meme', 'springy bounce: a jump, a surprise'), 'slide_up': (slide_up, 'meme', 'rising slide whistle: a plan going up, sneaking'), 'slide_down': (slide_down, 'meme', 'falling slide whistle: a fall, a failure'),
  'bonk': (bonk, 'meme', 'soft hollow hit on the head'), 'ding': (ding, 'meme', 'bright bell ping: an idea, a right answer'), 'womp_womp': (womp_womp, 'meme', 'four sad falling notes: disappointment'),
  'record_scratch': (record_scratch, 'meme', 'stop-the-music scratch: freeze, wait what'), 'tada': (tada, 'meme', 'short rising fanfare: reveal'), 'crickets': (crickets, 'meme', 'night insects: awkward silence'),
  'gasp': (gasp, 'meme', 'sharp breath in: shock'), 'laugh_hehe': (laugh_hehe, 'meme', 'four short giggles'), 'cow_moo': (cow_moo, 'effect', 'a cow low'),
  'stone_rumble': (stone_rumble, 'effect', 'low rolling rumble: boulder, earth'), 'thunder': (S.thunder, 'effect', 'storm thunder'), 'clunk': (S.clunk, 'effect', 'heavy wooden or metal knock'), 'powerdown': (S.powerdown, 'effect', 'machine winding down'),
  'boom': (S.boom, 'effect', 'big impact'), 'pop': (S.pop, 'effect', 'small bubble pop'), 'tick': (S.tick, 'effect', 'clock tick'), 'bell': (S.bell, 'effect', 'long bell'), 'creak': (S.creak, 'effect', 'door or wood creak'),
  'crash': (S.crash, 'effect', 'things falling and breaking'), 'drip': (S.drip, 'effect', 'single water drip'),
}
def finish(x):   # the same finishing for every library sound: no DC, 2 ms fade in, 30 ms fade out, padded to 50 ms, peak at 0.95 at most
    x = S.hp(x, 20) if len(x) > 200 else x; x = np.pad(x, (0, max(0, int(0.05 * SR) - len(x))))
    a, b = int(0.002 * SR), int(0.03 * SR); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 2
    pk = np.abs(x).max(); return x * (0.95 / pk) if pk > 0.95 else x
def make(name):
    if name not in SOUNDS: raise SystemExit(f'unknown sound "{name}" (have: {", ".join(SOUNDS)})')
    if re.search(r'whoosh|swoosh', name): raise SystemExit('whoosh sounds are banned')
    S.RNG = np.random.default_rng(int(hashlib.sha256(name.encode()).hexdigest()[:8], 16))   # seeded per name -> identical every time
    x = np.asarray(SOUNDS[name][0](), dtype=np.float64); return finish(x)
def pcm(x): return (np.clip(x, -1, 1) * 32767).astype('<i2')
def sha(x): return hashlib.sha256(pcm(x).tobytes()).hexdigest()
def checks(name, x):
    d = len(x) / SR; pk = float(np.abs(x).max()); rms = float(np.sqrt((x ** 2).mean())); dc = abs(float(x.mean()))
    C = {'finite': bool(np.isfinite(x).all()), 'length_0.05_to_6s': 0.05 <= d <= 6, 'peak_not_clipped(<=0.98)': pk <= 0.98, 'not_silent(rms>0.004)': rms > 0.004, 'no_dc_offset(<0.02)': dc < 0.02, 'fades_to_quiet_end(<0.05)': float(np.abs(x[-int(0.005 * SR):]).max()) < 0.05, 'name_not_whoosh': not re.search(r'whoosh|swoosh', name)}
    return C, {'length_s': round(d, 3), 'peak': round(pk, 3), 'rms': round(rms, 4)}
def cards():
    for n, (fn, kind, use) in SOUNDS.items():
        x = make(n); C, M = checks(n, x); d = os.path.join(ROOT, 'library/sounds', n); os.makedirs(d, exist_ok=True)
        card = {'schema': 1, 'id': n, 'category': 'sound', 'kind': kind, 'use': use, 'version': 1, 'source': f'original, generated by code: tools/audio/sounds.py ({fn.__name__}), helpers in src/audio_synth.py', 'licence': 'original (code-generated, no third-party material)', 'sample_rate': SR, **M, 'sha256_pcm16': sha(x), 'stored': 'not stored: rebuilt from code on demand (python3 tools/audio/sounds.py render <id> out.wav)', 'checks': C, 'review': 'objective checks only (no listening review possible by an agent); the owner listens before upload'}
        json.dump(card, open(os.path.join(d, 'card.json'), 'w'), indent=1); print('card', n, M)
def verify():
    bad = 0
    for n in SOUNDS:
        p = os.path.join(ROOT, 'library/sounds', n, 'card.json')
        if not os.path.exists(p): print('FAIL', n, 'no card'); bad += 1; continue
        card = json.load(open(p)); x = make(n); C, M = checks(n, x); ok = all(C.values()) and sha(x) == card['sha256_pcm16']
        print('PASS' if ok else 'FAIL', n, M, '' if ok else {k: v for k, v in C.items() if not v} or 'samples differ from the card'); bad += not ok
    if bad: sys.exit(1)
    print('all', len(SOUNDS), 'sounds verified')
def write_wav(path, x, db=0.0):
    y = pcm(x * 10 ** (db / 20))
    with wave.open(path, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
if __name__ == '__main__':
    a = sys.argv[1:]; cmd = a[0] if a else 'list'
    if cmd == 'list':
        for n, (_, k, u) in SOUNDS.items(): print(f'{n:16} {k:7} {u}')
    elif cmd == 'render': db = float(a[a.index('--db') + 1]) if '--db' in a else 0.0; write_wav(a[2], make(a[1]), db); print('wrote', a[2])
    elif cmd == 'cards': cards()
    elif cmd == 'verify': verify()
    else: sys.exit(__doc__)
