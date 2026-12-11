# Place every clause of the script on the recorded voice: pauses in the recording are matched to punctuation.
# python3 voice_align.py voice.mp3 [tempo] [lead]  -> captions.json (film times) and /tmp-free voice.wav next to the mp3 argument
import json, re, subprocess, sys
import numpy as np, wave
mp3, tempo, lead = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); out_wav = sys.argv[4]
SR = 16000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
hop = SR // 100; e = np.sqrt([np.mean(a[i:i + hop] ** 2) + 1e-12 for i in range(0, len(a) - hop, hop)]); quiet = 20 * np.log10(e) < -35
gaps, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if j - i >= 12 and i > 20 and j < len(quiet) - 20: gaps.append((i / 100, j / 100))
        i = j
    else: i += 1
first = np.argmax(~quiet) / 100; last = (len(quiet) - np.argmax(~quiet[::-1])) / 100
paras = [l.strip() for l in open('script_te.txt', encoding='utf-8') if l.strip()]
clauses = []
for p, text in enumerate(paras):
    for c in re.findall(r'[^,.!?]+(?:\.\.\.|[,.!?])*"?', text):
        c = c.strip()
        if c: clauses.append((p, c))
# spoken length: Telugu letters that start a syllable (vowel signs and joined consonants add little)
def weight(s):
    t = re.sub(r'[^ఀ-౿ ]', '', s); w = 0.0
    for k, ch in enumerate(t):
        o = ord(ch)
        if 0x0c05 <= o <= 0x0c39 and not (k and ord(t[k - 1]) == 0x0c4d): w += 1
        elif o == 0x0c4d: w += .3
        elif 0x0c3e <= o <= 0x0c4c: w += .15
        elif o in (0x0c02, 0x0c01): w += .3
    return w
W = np.array([weight(c) for _, c in clauses]); n = len(clauses); m = len(gaps)
speech = (last - first) - sum(b - a_ for a_, b in gaps); rate = W.sum() / speech
end_mark = [1.0 if re.search(r'[.!?]"?$', c) else 0.0 for _, c in clauses]
# a segment is a run of clauses between two chosen gaps
starts = [first] + [b for _, b in gaps]; ends = [a_ for a_, _ in gaps] + [last]
def seg_cost(i, j, g0, g1):   # clauses i..j-1 spoken from gap g0 to gap g1
    dur = ends[g1] - starts[g0] - sum(b - a_ for a_, b in gaps[g0:g1]); exp = W[i:j].sum() / rate
    return ((dur - exp) ** 2) / (0.25 + 0.12 * exp)
INF = 1e18; best = np.full((n + 1, m + 2), INF); back = {}
best[0][0] = 0
for i in range(n):
    for g in range(m + 1):
        if best[i][g] >= INF: continue
        for j in range(i + 1, min(n, i + 4) + 1):
            for g1 in ([m] if j == n else range(g, min(m, g + 6))):
                c = best[i][g] + seg_cost(i, j, g, g1)
                if j < n:
                    length = gaps[g1][1] - gaps[g1][0]
                    c += -1.2 * min(length, .5) * (1 + end_mark[j - 1]) + (0.5 if not end_mark[j - 1] else 0)
                    if any(clauses[k][0] != clauses[k + 1][0] for k in range(i, j - 1)): c += 3
                c += 0.9 * (j - i - 1) * 0.3
                if c < best[j][g1 + 1]: best[j][g1 + 1] = c; back[(j, g1 + 1)] = (i, g)
assert best[n][m + 1] < INF
i, g = n, m + 1; segs = []
while i: i0, g0 = back[(i, g)]; segs.append((i0, i, g0, g - 1)); i, g = i0, g0
segs.reverse()
times = [None] * n
for i0, i1, g0, g1 in segs:
    t0, t1 = starts[g0], ends[g1]; tw = W[i0:i1].sum(); acc = 0
    for k in range(i0, i1): s = t0 + (t1 - t0) * acc / tw; acc += W[k]; times[k] = (s, t0 + (t1 - t0) * acc / tw)
F = lambda t: round(lead + (t - first) / tempo, 3)
caps = [dict(para=clauses[k][0], text=clauses[k][1], start=F(times[k][0]), end=F(times[k][1])) for k in range(n)]
dur = lead + (last - first) / tempo
json.dump(dict(lead=lead, tempo=tempo, voiceEnd=round(dur, 3), clauses=caps), open('captions.json', 'w'), ensure_ascii=False, indent=1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(max(0, first - .02)), '-i', mp3, '-af', f'atempo={tempo},adelay={int(lead * 1000)}:all=1', '-ar', '44100', '-ac', '2', out_wav], check=True)
for c in caps: print(c['para'], c['start'], c['end'], c['text'])
print('gaps', m, 'clauses', n, 'voice ends', round(dur, 2))
