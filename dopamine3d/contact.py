# usage: python3 contact.py name t1,t2,...   (renders stills at scale 0.3 and joins them into /tmp/<name>.png, 4 per row)
import subprocess, sys, glob, os, shutil
from PIL import Image, ImageDraw
name, ts = sys.argv[1], sys.argv[2]
scale = sys.argv[3] if len(sys.argv) > 3 else '0.3'
shutil.rmtree('test', ignore_errors=True)
r = subprocess.run(['node', 'render.mjs', 'frames', ts, scale], capture_output=True, text=True)
print(r.stdout[-300:], r.stderr[-300:])
times = [float(x) for x in ts.split(',')]
ims = []
for t in times:
    n = round(t * 24); f = f'test/{n:04d}.jpg'
    if os.path.exists(f): ims.append((t, Image.open(f)))
cols = 4; w, h = ims[0][1].size; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (w * cols, h * rows), '#222')
for i, (t, im) in enumerate(ims):
    sheet.paste(im, ((i % cols) * w, (i // cols) * h)); ImageDraw.Draw(sheet).text(((i % cols) * w + 6, (i // cols) * h + 6), f'{t:.1f}s', fill='#fff')
sheet.save(f'/tmp/{name}.png'); print(sheet.size)
