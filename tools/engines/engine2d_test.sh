#!/usr/bin/env bash
# Focused test: engine A runs from a SHOT PLAN (src/story_plan.py) and draws a non-blank still for every shot start. No video is rendered.
# needs: python3 with skia-python, numpy, scipy, soundfile (pip install --break-system-packages skia-python soundfile scipy numpy)
set -euo pipefail; cd "$(dirname "$0")/../.."
D=$(mktemp -d); python3 - "$D" <<'PY'
import json, sys
s = json.load(open('films/pipe_2d/story.json')); t = 0; W = []
for l in s['lines']:
    for w in l['en'].split(): W.append([w, round(t, 2), round(t + 0.4, 2)]); t += 0.4
    t += 0.3
json.dump(W, open(sys.argv[1] + '/words.json', 'w'))
PY
node tools/engines/timeline_2d.mjs films/pipe_2d/story.json "$D/words.json" "$D/a" --lang en >/dev/null
python3 tools/audio/envelope.py --flat 600 "$D/a/env30.json"
for t in 1 3.4 5.0; do (cd src && PLAN_FILE=../films/pipe_2d/plan.json PRODUCTION_FILE=../productions/pipe_2d.json python3 engine.py story_plan "$D/a" --still $t "$D/s_$t.png" 2>/dev/null); done
python3 - "$D" <<'PY'
import sys, glob
from PIL import Image
import numpy as np
fs = sorted(glob.glob(sys.argv[1] + '/s_*.png')); assert len(fs) == 3, fs
imgs = [np.asarray(Image.open(f).convert('RGB')).astype(float) for f in fs]
for f, a in zip(fs, imgs):
    assert a.shape[:2] == (1280, 720), a.shape
    assert a.std() > 20, f'{f} looks blank'
assert np.abs(imgs[0] - imgs[1]).mean() > 1 and np.abs(imgs[1] - imgs[2]).mean() > 1, 'shots do not differ'
print('PASS engine A draws the plan: 3 shot starts, non-blank, different from each other')
PY
