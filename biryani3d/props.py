# round 1 (alone): key props from two angles each, close, via the VIEW override.  python3 props.py -> /tmp/props.png
import subprocess, os, shutil
from PIL import Image, ImageDraw
V = [  # name, time (picks the set), view [x,y,z,lx,ly,lz,fov] in set coords
 ('handi A', 40, [7.4,2.2,-1.6, 7.4,1.3,-5.0, 40]), ('handi B', 40, [10.4,2.0,-2.4, 7.4,1.3,-5.0, 40]),
 ('ice cream A', 40, [-9.0,1.8,6.2, -11.2,1.3,3.6, 40]), ('ice cream B', 40, [-13.0,1.8,5.8, -11.2,1.3,3.6, 40]),
 ('stage/cradle A', 40, [0,2.2,-3.2, 0,1.5,-8.4, 50]), ('stage/cradle B', 40, [5.0,2.6,-2.0, 0,1.5,-8.4, 50]),
 ('podium A', 2, [3.2,1.8,3.4, 5.8,1.0,-0.6, 44]), ('podium B', 2, [8.4,2.4,2.6, 5.8,1.0,-0.6, 44]),
 ('gift table A', 90, [-2.5,1.6,4.0, -5.0,1.0,0.5, 44]), ('gift table B', 90, [-6.5,2.0,4.5, -5.0,1.0,0.5, 44]),
 ('starters A', 14, [-6.4,2.0,0.0, -8.4,1.2,-4.4, 44]), ('starters B', 14, [-10.8,2.2,-1.0, -8.4,1.2,-4.4, 44])]
ims = []
for name, t, v in V:
    shutil.rmtree('test', ignore_errors=True)
    subprocess.run(['node', 'render.mjs', 'frames', str(t), '0.3'], env={**os.environ, 'VIEW': str(v)}, capture_output=True)
    ims.append((name, Image.open(f'test/{round(t*24):04d}.jpg')))
w, h = ims[0][1].size; S = Image.new('RGB', (w * 4, h * 3), '#222'); d = ImageDraw.Draw(S)
for i, (n, im) in enumerate(ims): S.paste(im, ((i % 4) * w, (i // 4) * h)); d.text(((i % 4) * w + 6, (i // 4) * h + 6), n, fill='#fff')
S.save('/tmp/props.png'); print(S.size)
