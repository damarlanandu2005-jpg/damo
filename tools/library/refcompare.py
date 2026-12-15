#!/usr/bin/env python3
"""Compare a render with a reference picture the OWNER supplies (a photo or a drawing). Usage:
   refcompare.py render.png reference.png out_montage.png [--bg-tol 28]
Both pictures are reduced to a silhouette (pixels unlike the corner colour), cropped to their bounding box, scaled to the same height and compared:
silhouette IoU, bounding-box aspect ratio, and a left/right/top/bottom mass split (where the bulk is). It is a lead for the owner's eye, not a verdict:
a photo at another angle scores low for honest reasons. The builder cannot see real reference photos, so no animal has been compared yet; the script is tested on synthetic shapes (see refcompare_selftest.py)."""
import sys, json
import numpy as np
from PIL import Image
def sil(path, tol):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int)
    corners = np.array([a[0, 0], a[0, -1], a[-1, 0], a[-1, -1]]); bg = np.median(corners, axis=0)
    m = (np.abs(a - bg).sum(axis=2) > tol)
    ys, xs = np.where(m)
    if len(ys) == 0: raise SystemExit('empty silhouette in ' + path)
    return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1], im
def fit(m, h):
    w = max(1, round(m.shape[1] * h / m.shape[0])); return np.asarray(Image.fromarray((m * 255).astype('uint8')).resize((w, h), Image.NEAREST)) > 127
def split(m):
    t = m.sum(); return {'left': round(m[:, :m.shape[1] // 2].sum() / t, 3), 'top': round(m[:m.shape[0] // 2].sum() / t, 3)}
def compare(render, ref, tol=28, H=400):
    a, ia = sil(render, tol); b, ib = sil(ref, tol)
    asp = (a.shape[1] / a.shape[0], b.shape[1] / b.shape[0]); A, B = fit(a, H), fit(b, H); W = max(A.shape[1], B.shape[1])
    pad = lambda m: np.pad(m, ((0, 0), (0, W - m.shape[1])))
    A, B = pad(A), pad(B); iou = (A & B).sum() / max(1, (A | B).sum())
    return {'iou': round(float(iou), 3), 'aspect_render': round(asp[0], 3), 'aspect_reference': round(asp[1], 3), 'mass_render': split(a), 'mass_reference': split(b)}, A, B
if __name__ == '__main__':
    args = [x for x in sys.argv[1:] if not x.startswith('--')]; tol = int(sys.argv[sys.argv.index('--bg-tol') + 1]) if '--bg-tol' in sys.argv else 28
    if '--bg-tol' in sys.argv: args = [x for x in args if x != str(tol)]
    r, A, B = compare(args[0], args[1], tol)
    out = np.zeros(A.shape + (3,), 'uint8'); out[A & ~B] = (230, 60, 60); out[B & ~A] = (60, 90, 230); out[A & B] = (235, 235, 235)   # red = only in the render, blue = only in the reference
    Image.fromarray(out).save(args[2]); print(json.dumps(r))
