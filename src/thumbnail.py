"""Make a 1080x1920 Shorts thumbnail from a prop drawn with scenes6 (no spoilers).
python thumbnail.py out.png "TOP LINE 1" "TOP LINE 2" "BOTTOM 1" "BOTTOM 2"
Edit the draw block to change the hero prop. Needs skia-python + Pillow."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skia, render as R, scenes4 as S4, scenes6 as S6
from PIL import Image, ImageDraw, ImageFont

out, t1, t2, b1, b2 = sys.argv[1:6]
tf = lambda n: skia.Font(skia.Typeface.MakeFromFile(R.FONT), n)
S4.FONTS_T.update(tag=tf(44), vs=tf(70), sm=tf(48), med=tf(74), txt=tf(78), big=tf(330), head=tf(80))
surf = skia.Surface(720, 1280); c = surf.getCanvas()
S6.macro_table(c, 0.0, "gold")
S6.old_watch(360, 560, 1.9, (4, 10), 0, -6, 0.6)(c, 0, 0.4, 0)      # hero prop: change per story
S6.shine_sparks(360, 560, 6, 3, 260)(c, 0, 0.7, 0)
surf.makeImageSnapshot().save("/tmp/_thumb_base.png", skia.kPNG)
im = Image.open("/tmp/_thumb_base.png").convert("RGB").resize((1080, 1920), Image.LANCZOS)
d = ImageDraw.Draw(im)
def txt(t, y, size, fill):
    f = ImageFont.truetype(R.FONT, size); w = d.textlength(t, font=f)
    d.text(((1080 - w) / 2, y), t, font=f, fill=fill, stroke_width=14, stroke_fill="#101018")
txt(t1, 70, 120, "#ffffff"); txt(t2, 200, 120, "#ffe45e"); txt(b1, 1480, 150, "#ff6a5a"); txt(b2, 1650, 200, "#ffffff")
im.save(out)
