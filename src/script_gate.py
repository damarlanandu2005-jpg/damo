"""Script gate: plain-code checks on a Short's script BEFORE we draw or voice it.

Rules come from docs/10_channel_study.md (2 Dec 2026). Heuristics, not a
guarantee: the real test is viewed-vs-swiped-away in YouTube Studio.
Usage: python3 script_gate.py script.txt [more.txt]   (exit 1 on FAIL)
"""
import re, sys

WPS = 2.9  # measured: old 190-220 word scripts ran 64-79 s (about 2.9 words/s with pauses)
BAD_OPEN = re.compile(r"^(in this video|today|hello|hi |welcome|once upon|let me tell|did you know|have you ever)", re.I)
HOOK_PATTERNS = [
    (r"^(everyone|nobody|no one|in (our|this) town|in this|every )", "weird rule / world"),
    (r"\b(everyone|nobody|no one|every night|every day|our town|in this town|here)\b.*\b(is|are|must|can't|cannot|never|always|only)\b", "weird rule / world"),
    (r"^(why|how)\b.*\?|^why\b", "why-question"),
    (r"\b(if|when)\b.*\b(don't|do not|never|stop|run)\b", "if X, don't Y"),
    (r"\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|forty|hundred|thousand)\b", "number"),
]

def clean(t):
    t = "\n".join(l for l in t.splitlines() if not l.lstrip().startswith("#"))  # notes
    t = re.sub(r"\[[^\]]*\]", " ", t)          # [short pause] style tags
    return re.sub(r"\s+", " ", t).strip()

def sentences(t):
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", t) if s.strip()]

def check(text):
    t = clean(text)
    words = t.split()
    sents = sentences(t)
    first = sents[0] if sents else ""
    res = []
    def add(ok, name, detail, warn=False):
        res.append(("PASS" if ok else ("WARN" if warn else "FAIL"), name, detail))
    secs = len(words) / WPS
    add(secs <= 55, "spoken length <= 55 s", f"{len(words)} words = ~{secs:.0f} s")
    add(secs >= 12, "spoken length >= 12 s", f"~{secs:.0f} s")
    fw = len(first.split())
    add(fw <= 10, "first sentence <= 10 words (hook is short)", f"{fw} words: {first[:70]}")
    add(not BAD_OPEN.search(first), "no throat-clearing opener", first[:40])
    kinds = [name for pat, name in HOOK_PATTERNS if re.search(pat, first, re.I)]
    add(bool(kinds), "hook matches a winning pattern", ", ".join(kinds) or "none (weird rule / why / if-don't / number)", warn=True)
    avg = len(words) / max(1, len(sents))
    add(avg <= 12, "average sentence <= 12 words", f"{avg:.1f}")
    add(len(sents) <= 18, "at most 18 sentences (one idea)", f"{len(sents)}")
    # loop: last sentence shares a content word with the first
    stop = set("the a an and of to in on is are it he she they his her at for with was be that this".split())
    fset = {w.lower().strip(".,!?") for w in first.split()} - stop
    lset = {w.lower().strip(".,!?") for w in (sents[-1].split() if sents else [])} - stop
    add(bool(fset & lset), "ending echoes the opening (loop)", ", ".join(sorted(fset & lset)) or "no shared word", warn=True)
    add(bool(re.search(r"[?!]", t)), "has a question or exclamation (emotion beat)", "", warn=True)
    return res

if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        print("==", p)
        for st, name, detail in check(open(p, encoding="utf-8").read()):
            print(f"  {st:4} {name}: {detail}")
            bad += st == "FAIL"
    sys.exit(1 if bad else 0)
