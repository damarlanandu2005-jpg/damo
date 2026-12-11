"""Word timings for a Telugu voice track without a Telugu ASR model: Telugu letters are mapped to
English phones and force-aligned with pocketsphinx's bundled acoustic model.
python align.py <script.txt> <voice.mp3> <timeline.json>"""
import json, re, subprocess, sys
from pocketsphinx import Decoder

V = {"అ":"AH","ఆ":"AA","ఇ":"IH","ఈ":"IY","ఉ":"UH","ఊ":"UW","ఋ":"R IH","ఎ":"EH","ఏ":"EY","ఐ":"AY","ఒ":"OW","ఓ":"OW","ఔ":"AW"}
M = {"ా":"AA","ి":"IH","ీ":"IY","ు":"UH","ూ":"UW","ృ":"R IH","ె":"EH","ే":"EY","ై":"AY","ొ":"OW","ో":"OW","ౌ":"AW"}
C = dict(zip("కఖగఘఙచఛజఝఞటఠడఢణతథదధనపఫబభమయరఱలళవశషసహ",
  "K K G G NG CH CH JH JH N T T D D N T TH D D N P F B B M Y R R L L V SH SH S HH".split()))

def phones(w):
    out, pending = [], False          # pending = consonant waiting for its inherent vowel
    for ch in w:
        if ch in C:
            if pending: out.append("AH")
            out.append(C[ch]); pending = True
        elif ch in M: out += M[ch].split(); pending = False
        elif ch == "్": pending = False
        elif ch in V:
            if pending: out.append("AH")
            out += V[ch].split(); pending = False
        elif ch == "ం":
            if pending: out.append("AH")
            out.append("M" if w.endswith("ం") else "N"); pending = False
    if pending: out.append("AH")
    return " ".join(out)

def main(script, mp3, out):
    lines = [l.strip() for l in open(script, encoding="utf8") if l.strip() and not l.startswith("#")]
    words = []
    for li, l in enumerate(lines):
        for w in l.split():
            if phones(w): words.append(dict(w=w, line=li))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ar", "16000", "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout
    d = Decoder(samprate=16000, beam=1e-120, wbeam=1e-100, pbeam=1e-120, lm=None, loglevel="FATAL")
    for i, w in enumerate(words):
        d.add_word(f"w{i}", phones(w["w"]), i == len(words) - 1)
    d.set_align_text(" ".join(f"w{i}" for i in range(len(words))))
    d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
    got = 0
    for s in d.seg():
        m = re.match(r"w(\d+)", s.word)
        if m:
            i = int(m.group(1)); words[i]["t0"] = s.start_frame / 100; words[i]["t1"] = (s.end_frame + 1) / 100; got += 1
    assert got == len(words), (got, len(words))
    dur = len(raw) / 32000
    json.dump(dict(duration=dur, lines=lines, words=words), open(out, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    for li, l in enumerate(lines):
        ws = [w for w in words if w["line"] == li]
        print(f"{li:2} {ws[0]['t0']:6.2f}-{ws[-1]['t1']:6.2f}  {l}")

if __name__ == "__main__":
    main(*sys.argv[1:4])
