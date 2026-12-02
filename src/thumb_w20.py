"""w20 thumbnail (no spoiler): two pots + sand + wet cloth, question text. python thumb_w20.py out.png"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skia, render as R, scenes4 as S4, scenes8 as S8
from PIL import Image, ImageDraw, ImageFont
surf = skia.Surface(720, 1280); c = surf.getCanvas()
S8.market(c, 0.0, "day", 0.0)
S8.stall_table(360, 900, 1.6, 560)(c, 0, 0, 0)
S8.pot_pair(360, 930, 2.0, wet=1.0, cloth=0.0, drips=1.0)(c, 0.6, 0.6, 0)
surf.makeImageSnapshot().save("/tmp/_t20.png", skia.kPNG)
im = Image.open("/tmp/_t20.png").convert("RGB").resize((1080, 1920), Image.LANCZOS)
d = ImageDraw.Draw(im)
def txt(t, y, size, fill):
    f = ImageFont.truetype(R.FONT, size); w = d.textlength(t, font=f)
    d.text(((1080 - w) / 2, y), t, font=f, fill=fill, stroke_width=14, stroke_fill="#101018")
txt("WHY TWO POTS?", 90, 112, "#ffe45e"); txt("WHY WET SAND?", 230, 104, "#ffffff")
txt("SHE WAS LAUGHED AT", 1600, 84, "#ff6a5a")
im.save(sys.argv[1])
