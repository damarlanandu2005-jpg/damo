"""Word times: the repo aligner (tools/audio/align_words.py) run line by line, inside the known line slices. Usage: words.py <voice.wav>"""
import json, subprocess, sys, os, soundfile as sf
here = os.path.dirname(os.path.abspath(__file__)); root = here + '/../..'
L = json.load(open(here + '/lines.json')); T = json.load(open(here + '/timing.json')); x, sr = sf.read(sys.argv[1]); out = []
for i, (l, (a, b)) in enumerate(zip(L, T['lines'])):
    sf.write('/tmp/seg.wav', x[int(a * sr):int(b * sr)], sr); open('/tmp/seg.txt', 'w').write(l['t'].replace("'", ''))
    subprocess.run([sys.executable, root + '/tools/audio/align_words.py', '--script', '/tmp/seg.txt', '--voice', '/tmp/seg.wav', '--out', '/tmp/seg.json'], check=True, capture_output=True)
    w = json.load(open('/tmp/seg.json'))
    if w: w[-1][1] = min(w[-1][1], b - a - .05); w[-1][2] = b - a
    out += [[s, round(a + p, 2), round(a + q, 2)] for s, p, q in w]
json.dump(out, open(here + '/words.json', 'w'), ensure_ascii=False); print(len(out), 'words')
bad = [w for w in out if w[2] - w[1] < .08]; print('very short words:', len(bad))
