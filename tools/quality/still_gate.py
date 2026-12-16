#!/usr/bin/env python3
"""Engine-neutral objective gate for preview stills (any engine): not blank, not one colour, not black/blown out, consistent size.
python3 tools/quality/still_gate.py <dir> [--min-count 1]     exit 1 on any FAIL. Cannot judge composition or story (a human or reviewer looks at the stills)."""
import glob, sys
import numpy as np
from PIL import Image
d = sys.argv[1]; n = int(sys.argv[sys.argv.index("--min-count") + 1]) if "--min-count" in sys.argv else 1
fs = sorted(glob.glob(d + "/*.png") + glob.glob(d + "/*.jpg")); bad = 0
if len(fs) < n: print(f"FAIL only {len(fs)} stills in {d}, need {n}"); sys.exit(1)
sizes = set()
for f in fs:
    a = np.asarray(Image.open(f).convert("RGB")).astype(float); sizes.add(a.shape[:2]); m = a.mean(); sd = a.std(); cols = len({tuple(c) for c in (a[::16, ::16].astype(int) // 24).reshape(-1, 3)})
    probs = [p for p, c in (("black", m < 18), ("blown out", m > 240), ("flat (std %.1f)" % sd, sd < 12), ("few colours (%d)" % cols, cols < 6)) if c]
    print(("FAIL " if probs else "PASS ") + f.split("/")[-1] + (": " + ", ".join(probs) if probs else f" mean {m:.0f} std {sd:.0f}")); bad += bool(probs)
if len(sizes) > 1: print("FAIL stills differ in size:", sizes); bad += 1
sys.exit(1 if bad else 0)
