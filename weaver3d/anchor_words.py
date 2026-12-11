# snap each sentence break to its real pause, then share each stretch between the words by their spoken length
import re, json
exec(open('align_words.py').read().split("S = mfcc(np.concatenate(syn))")[0])
lens = [len(x) for x in syn]
plain = [re.sub(r'["]', '', w) for w in words]
A = [('సిద్ధమయ్యాడు', 3.05, 3.50), ('కానీ', 3.86, 4.29), ('చూశాడు', 8.58, 9.05), ('చేశాయి', 13.20, 13.58), ('బాధపడుతూ', 15.65, 16.04), ('వదిలేయవు', 18.97, 19.31), ('అన్నాడు', 19.87, 20.22),
     ('వదలలేదు', 22.48, 22.88), ('సేకరించి', 24.90, 25.15), ('ప్రారంభించింది', 27.36, 27.70), ('కూడా', 30.53, 30.79), ('నిర్మించుకుంది', 32.08, 32.53), ('గ్రహించాడు', 37.12, 37.58), ('లేదు', 39.21, 39.64),
     ('లేదు', 40.69, 41.07), ('లేదు', 43.19, 43.59), ('లేదు', 46.51, 46.94), ('వదులుకోవాలి', 50.06, 50.47), ('గుర్తుంచుకోండి', 51.20, 51.58), ('విరగ్గొట్టవచ్చు', 54.35, 54.74), ('ఓడించనివ్వకండి', 56.87, 57.26),
     ('పడండి', 59.60, 59.81), ('లేవండి', 60.44, 60.66), ('ప్రయత్నించండి', 61.76, 62.13), ('విలువైనది', 65.93, 66.19)]
res, i0, t0 = [], 0, 0.0
for key, end, nxt in A:
    # next punctuated word matching the key
    j = next(k for k in range(i0, len(clean)) if clean[k] == key and (k == len(clean) - 1 or re.search(r'[.,;:!?"—]$', words[k]) or key == 'కానీ'))
    tot = sum(lens[i0:j + 1]); a = t0
    for k in range(i0, j + 1):
        b = a + (end - t0) * lens[k] / tot; res.append([plain[k], round(a / 1.1, 3), round(b / 1.1, 3)]); a = b
    i0, t0 = j + 1, nxt
assert i0 == len(words), (i0, len(words))
json.dump(res, open('words.json', 'w'), ensure_ascii=False)
q1 = (words.index('"పాపం'), next(k for k, w in enumerate(words) if w.endswith('వదిలేయవు?"')))
q2 = (words.index('"ఈ'), next(k for k, w in enumerate(words) if w.endswith('వదులుకోవాలి?"')))
print('SPEECH', json.dumps([[r[1], r[2]] for q in (q1, q2) for r in res[q[0]:q[1] + 1]]))
for k, (w, a, b) in enumerate(res):
    if k == 0 or re.search(r'[.,;:!?—]$', res[k - 1][0]): print(f'\n{a:6.2f}', end=' ')
    print(w, end=' ')
print(f'\nend {res[-1][2]}')
