"""2D vs 2.5D demo: renders one w24 shot twice (flat vs layered parallax) side by side."""
import sys, json, copy, subprocess, importlib
import skia
import engine as E
import story_w24 as M
import scenes11 as S11
tl = json.load(open("/tmp/w24en/timeline.json")); env = json.load(open("/tmp/w24en/env30.json")); E.ENV[:] = env
tf = lambda n: skia.Font(skia.Typeface.MakeFromFile(E.R.FONT), n)
fonts = dict(cap=tf(54)); E.FONTS.update(big=tf(330), med=tf(150), txt=tf(78), small=tf(40))
B = E.Builder(tl); M.make_shots(tl, B); shots = B.done()
base = shots[0]; D = 3.2
cam = M.K(1.0, 1.25, 280, 440, 700, 760)
flat = copy.copy(base); flat.update(t0=0.0, t1=D, cam=cam)
px = copy.copy(base); px.update(t0=0.0, t1=D, cam=cam, scene=S11.meadow_px("dusk", cam, D))
surf = skia.Surface(E.W, E.H)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{E.W*2}x{E.H}", "-r", "30", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", sys.argv[1]], stdin=subprocess.PIPE)
big = skia.Surface(E.W * 2, E.H)
for f in range(int(D * 30)):
    T = f / 30
    for k, s in enumerate((flat, px)):
        E.render_frame(surf, M, tl, env, [s], fonts, T)
        big.getCanvas().drawImage(surf.makeImageSnapshot(), k * E.W, 0)
    p.stdin.write(big.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
p.stdin.close(); p.wait(); print("done")
