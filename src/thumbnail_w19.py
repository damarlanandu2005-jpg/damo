"""w19 thumbnail (no spoiler): village clock tower + big clock face. python thumbnail_w19.py out.png "TOP1" "TOP2" "BOTTOM1" "BOTTOM2" """
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skia, render as R, scenes4 as S4, scenes6 as S6, scenes7 as S7
from PIL import Image, ImageDraw, ImageFont
out, t1, t2, b1, b2 = sys.argv[1:6]
surf = skia.Surface(720, 1280); c = surf.getCanvas()
S7.square(c, 0.0, "dawn", (8, 0), False)
S6.wall_clock(c, 360, 620, 270, 0.0, False, (8, 0), True)
S6.time_tag(360, 1000, "5 MIN SLOW", 0.0, "#ff9a6a", 1.1)(c, 5.0, 5.0, 1.0) if False else None
surf.makeImageSnapshot().save("/tmp/_thumb_base.png", skia.kPNG)
im = Image.open("/tmp/_thumb_base.png").convert("RGB").resize((1080, 1920), Image.LANCZOS)
d = ImageDraw.Draw(im)
def txt(t, y, size, fill):
    f = ImageFont.truetype(R.FONT, size); w = d.textlength(t, font=f)
    d.text(((1080 - w) / 2, y), t, font=f, fill=fill, stroke_width=14, stroke_fill="#101018")
txt(t1, 70, 120, "#ffffff"); txt(t2, 200, 120, "#ffe45e"); txt(b1, 1480, 150, "#ff6a5a"); txt(b2, 1650, 200, "#ffffff")
im.save(out)
