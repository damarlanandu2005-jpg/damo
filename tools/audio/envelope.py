#!/usr/bin/env python3
"""Voice loudness envelope at 30 fps (values 0..1.2), the format engine A (env30.json) and live3d (holds.json env) use for mouth movement.
python3 tools/audio/envelope.py <voice.mp3|wav> <out.json> [--fps 30]   (--flat N writes N zeros, only for tests without a voice)"""
import json, subprocess, sys
import numpy as np
a = sys.argv[1:]
if a[0] == "--flat":
    json.dump([0.0] * int(a[1]), open(a[2], "w")); sys.exit(0)
src, out = a[0], a[1]; fps = int(a[a.index("--fps") + 1]) if "--fps" in a else 30
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0; n = 16000 // fps
rms = np.sqrt(np.convolve(x * x, np.ones(n) / n, "same"))[::n]
json.dump([round(float(v), 3) for v in np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1.2)], open(out, "w"))
