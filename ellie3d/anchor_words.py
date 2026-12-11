# snap each sentence break to its real pause, then share each stretch between the words by their spoken length
import re, json
exec(open('align_words.py').read().split("S = mfcc(np.concatenate(syn))")[0])
lens = [len(x) for x in syn]
P = re.compile(r'[.,;:!?"—…]$')
A = [(3.21,3.73),(4.45,4.62),(5.38,5.91),(8.52,9.13),(9.93,10.24),(14.31,14.86),(15.64,15.92),(16.78,17.07),(18.36,18.94),(20.43,20.95),(21.40,21.78),(23.17,23.53),(23.80,24.34),(25.70,26.25),(27.60,28.08),(31.76,32.09),(32.75,33.25),(34.21,34.37),(36.66,37.22),(37.67,38.12),(40.08,40.53),(41.47,41.47)]
idx = [k for k, w in enumerate(words) if P.search(w)]
assert len(idx) == len(A), (len(idx), len(A))
res, i0, t0 = [], 0, 0.0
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
