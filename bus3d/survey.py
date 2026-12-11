# usage: python3 survey.py name t0 t1 step  -> /tmp/<name>_<k>.png sheets (6 per row) with Shorts safe-area boxes (bottom 20%, right 15%, top 8%)
import subprocess, sys, os, shutil
from PIL import Image, ImageDraw
name, t0, t1, step = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
ts = []; t = t0
while t <= t1 + 1e-6: ts.append(round(t, 2)); t += step
shutil.rmtree('test', ignore_errors=True)
subprocess.run(['node', 'render.mjs', 'frames', ','.join(map(str, ts)), '0.22'], capture_output=True)
ims = []
for t in ts:
    f = f'test/{round(t*24):04d}.jpg'
    if os.path.exists(f): ims.append((t, Image.open(f).convert('RGB')))
w, h = ims[0][1].size; per = 24
for k in range(0, len(ims), per):
    chunk = ims[k:k+per]; rows = (len(chunk) + 5) // 6
    sh = Image.new('RGB', (w * 6, h * rows), '#222'); d = ImageDraw.Draw(sh)
    for i, (t, im) in enumerate(chunk):
        x, y = (i % 6) * w, (i // 6) * h; sh.paste(im, (x, y))
        d.rectangle([x, y + int(h*.8), x + w, y + h], outline='red'); d.rectangle([x + int(w*.85), y, x + w, y + h], outline='red'); d.rectangle([x, y, x + w, y + int(h*.08)], outline='red')
        d.text((x + 4, y + 4), f'{t:.1f}', fill='#fff')
    sh.save(f'/tmp/{name}_{k//per}.png')
print(len(ims), (len(ims) + per - 1) // per)
