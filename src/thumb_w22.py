"""w22 thumbnail: glass with a floating ice cube. python thumb_w22.py out.png"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skia, render as R, scenes9 as S9
from PIL import Image, ImageDraw, ImageFont
surf = skia.Surface(720, 1280); c = surf.getCanvas()
S9.kitchen(c, 0.0, "day")
S9.glass(360, 1010, 2.1, 0.78, 1.0, 0.0, 0.0, 1.0)(c, 0.5, 0.5, 0)
surf.makeImageSnapshot().save("/tmp/_t22.png", skia.kPNG)
im = Image.open("/tmp/_t22.png").convert("RGB").resize((1080, 1920), Image.LANCZOS)
d = ImageDraw.Draw(im)
def txt(t, y, size, fill):
    f = ImageFont.truetype(R.FONT, size); w = d.textlength(t, font=f)
    d.text(((1080 - w) / 2, y), t, font=f, fill=fill, stroke_width=14, stroke_fill="#101018")
txt("WHY DOES", 90, 130, "#ffffff"); txt("ICE FLOAT?", 235, 165, "#ffe45e")
txt("IT IS MADE OF WATER!", 1640, 78, "#ff6a5a")
im.save(sys.argv[1])
