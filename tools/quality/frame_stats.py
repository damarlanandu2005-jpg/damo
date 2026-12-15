#!/usr/bin/env python3
"""Pixel statistics for the quality gate. stdin: JSON {"frame": path, "rects": {name: [x0,y0,x1,y1] in 0..1}, "floor": [x0,y0,x1,y1]}.
stdout: JSON per rect: mean luma, std, and for the whole frame the share of pixels near the mean colour."""
import sys, json
import numpy as np
from PIL import Image
spec = json.load(sys.stdin)
im = np.asarray(Image.open(spec['frame']).convert('RGB')).astype(float); H, W = im.shape[:2]
luma = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def crop(r):
    x0, y0, x1, y1 = [max(0.0, min(1.0, v)) for v in r]; a = im[int(y0 * H):max(int(y0 * H) + 1, int(y1 * H)), int(x0 * W):max(int(x0 * W) + 1, int(x1 * W))]; return a
def shadow(a, l):
    # share of pixels that have the floor's colour direction but are clearly darker than the normal floor in the same band (a cast shadow)
    flat = a.reshape(-1, 3); ll = l.reshape(-1); chroma = flat / np.maximum(flat.sum(axis=1, keepdims=True), 1)
    lit = ll >= np.percentile(ll, 50); ref = np.median(chroma[lit], axis=0); same = np.abs(chroma - ref).sum(axis=1) < 0.05
    norm = np.percentile(ll[same], 75) if same.any() else ll.mean()
    return {'shadow_share': float((same & (ll < 0.92 * norm)).mean())}
out = {}
for k, r in spec['rects'].items():
    a = crop(r); l = luma(a); out[k] = shadow(a, l) |  {'luma': float(l.mean()), 'std': float(l.std()), 'p10': float(np.percentile(l, 10)), 'p5': float(np.percentile(l, 5)), 'p75': float(np.percentile(l, 75)), 'px': int(l.size)}
fl = luma(crop(spec['floor'])) if spec.get('floor') else None
out['_floor'] = {'luma': float(fl.mean()) if fl is not None else None}
mean = im.reshape(-1, 3).mean(axis=0); out['_frame'] = {'near_mean_share': float((np.abs(im - mean).sum(axis=2) < 40).mean())}
print(json.dumps(out))
