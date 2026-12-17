# Snap each sentence break to its real pause, then share each stretch between the words by their spoken length.
# Usage: python3 anchor_words.py script_te.txt voice.mp3 [voice_start_seconds] ; fill A below with (end of last word, start of next sentence) per punctuation-ending word,
# taken from `python3 pauses.py voice.mp3` (real silences). It also prints where the quoted lines are (for mouth movement).
import re, json, sys
T0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0   # optional 3rd argument: when the voice starts speaking (end of the leading silence)
sys.argv = sys.argv[:3]
exec(open('align_words.py').read().split("S = mfcc(np.concatenate(syn))")[0])
lens = [len(x) for x in syn]
P = re.compile(r'[.,;:!?"—…]$')
A = [(1.62, 2.17), (3.72, 4.21), (6.55, 6.55)]
idx = [k for k, w in enumerate(words) if P.search(w)]
assert len(idx) == len(A), (len(idx), len(A))
res, i0, t0 = [], 0, T0
for j, (end, nxt) in zip(idx, A):
    tot = sum(lens[i0:j + 1]); a = t0
    for k in range(i0, j + 1):
        b = a + (end - t0) * lens[k] / tot; res.append([words[k], round(a, 3), round(b, 3)]); a = b
    i0, t0 = j + 1, nxt
json.dump(res, open('words.json', 'w'), ensure_ascii=False)
def rng(a, b): return [[r[1], r[2]] for r in res[a:b + 1]]
q = [k for k, w in enumerate(words) if w.startswith('"')]; e = [k for k, w in enumerate(words) if w.endswith('"') or w.endswith('",')]
print('QUOTES', list(zip(q, e)))
for k, (w, a, b) in enumerate(res):
    if k == 0 or P.search(res[k - 1][0]): print(f'\n{a:6.2f}', end=' ')
    print(w, end=' ')
