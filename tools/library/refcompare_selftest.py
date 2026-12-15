#!/usr/bin/env python3
# synthetic test: identical shape -> IoU 1; shifted/squashed shape -> lower; different shape -> low
import os, sys, tempfile; sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image, ImageDraw; import refcompare as rc
d = tempfile.mkdtemp()
def img(name, f):
    im = Image.new('RGB', (300, 300), (200, 210, 220)); f(ImageDraw.Draw(im)); p = os.path.join(d, name); im.save(p); return p
box = lambda x0, y0, x1, y1: (lambda dr: (dr.rectangle([x0, y0, x1, y1], fill=(60, 40, 30)), dr.ellipse([x1 - 30, y0 - 40, x1 + 30, y0 + 20], fill=(60, 40, 30))))
a = img('a.png', box(60, 120, 220, 220)); b = img('b.png', box(30, 80, 190, 180)); c = img('c.png', box(80, 140, 150, 260))
same = rc.compare(a, b)[0]; diff = rc.compare(a, c)[0]
print('same shape moved', same['iou'], ' different shape', diff['iou'])
assert same['iou'] > 0.97 and diff['iou'] < 0.6, 'refcompare self-test failed'; print('selftest ok')
