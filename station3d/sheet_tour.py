# python3 sheet_tour.py out.jpg t1 t2 ...  -> contact sheet of check/tNNN.jpg stills
import sys
from PIL import Image, ImageDraw
out, ts = sys.argv[1], [int(x) for x in sys.argv[2:]]
W, H, C = 400, 225, 4
im = Image.new('RGB', (W * C, H * ((len(ts) + C - 1) // C)))
for i, t in enumerate(ts):
    a = Image.open(f'check/t{t:03d}.jpg').resize((W, H)); d = ImageDraw.Draw(a); d.rectangle([0, 0, 40, 16], fill='black'); d.text((5, 3), f't={t}', fill='white'); im.paste(a, ((i % C) * W, (i // C) * H))
im.save(out, quality=88)
