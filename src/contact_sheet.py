"""Review tool: one still per shot (at 35% of the shot) in a labelled grid, plus the voice line under each.
python contact_sheet.py <story_module> <audio_dir> <out.png> [cols=5] [frac=0.35] [first_shot last_shot]"""
import importlib, json, sys, os
import skia
sys.path.insert(0, os.path.dirname(__file__))
import engine as E
from PIL import Image, ImageDraw, ImageFont
story, adir, out = sys.argv[1:4]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 5; frac = float(sys.argv[5]) if len(sys.argv) > 5 else 0.35
M = importlib.import_module(story)
tl = json.load(open(f"{adir}/timeline.json")); env = json.load(open(f"{adir}/env30.json")); E.ENV[:] = env
import render as R
tf = lambda n: skia.Font(skia.Typeface.MakeFromFile(R.FONT), n)
fonts = dict(cap=tf(54)); E.FONTS.update(big=tf(330), med=tf(150), txt=tf(78), small=tf(40)); fonts["cap2"] = tf(66)
try:
    import scenes4; scenes4.FONTS_T.update(tag=tf(44), vs=tf(70), sm=tf(48), med=tf(74), txt=tf(78), big=tf(330), head=tf(80))
except Exception:
    pass
B = E.Builder(tl); M.make_shots(tl, B); shots = B.done()
lo = int(sys.argv[6]) if len(sys.argv) > 6 else 0; hi = int(sys.argv[7]) if len(sys.argv) > 7 else len(shots) - 1
surf = skia.Surface(E.W, E.H)
lines = tl["lines"]
tw, th = 288, 512; pad = 70
sel = list(range(lo, hi + 1)); rows = (len(sel) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + pad)), (20, 20, 24)); dr = ImageDraw.Draw(sheet)
try:
    fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except Exception:
    fnt = ImageFont.load_default()
for n, i in enumerate(sel):
    s = shots[i]; T = s["t0"] + (s["t1"] - s["t0"]) * frac
    E.render_frame(surf, M, tl, env, shots, fonts, T)
    im = Image.fromarray(surf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)[:, :, :3]).resize((tw, th))
    x = (n % cols) * tw; y = (n // cols) * (th + pad); sheet.paste(im, (x, y))
    ln = next((l for l in lines if l["start"] - 0.05 <= T <= l["end"] + 0.35), None)
    w_ = next((w["word"] for w in tl["words"] if w["start"] <= T < w["end"] + 0.05), "")
    dr.text((x + 4, y + th + 3), f"S{i} t={T:.1f}s {ln['id'] if ln else '--'}  say: {w_}", fill=(255, 220, 120), font=fnt)
    dr.text((x + 4, y + th + 22), (ln["text"][:44] if ln else ""), fill=(200, 200, 210), font=fnt)
sheet.save(out); print("saved", out, len(sel), "shots")
