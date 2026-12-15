#!/usr/bin/env python3
"""Flicker check for a finished film. Run it on every rendered mp4 before calling the video done.
It flags a patch that turns darker or lighter for a single frame and is back in the next one, even while the camera moves.
  python3 assets3d/flicker_check.py film.mp4 [--seen seen.txt] [--out flicker]
Prints the flagged moments, writes <out>.txt and <out>.jpg (before / flagged / after), and exits 1 if any are left.
A flag can be a real glitch or something fast passing the lens: LOOK at the sheet. Only after looking, put a false alarm
in the seen file, one per line: "1228-1231 pole passes the lens".  Needs ffmpeg, numpy, opencv."""
import argparse, re, subprocess, sys
import numpy as np
import cv2

W, H, FPS, LIMIT = 320, 180, 24, 400            # LIMIT: patch size in pixels of the 320x180 copy (about 0.7% of the frame)

def frames(path):
    global W, H, FPS
    q = lambda e: subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=' + e, '-of', 'csv=p=0', path], capture_output=True, text=True, check=True).stdout.strip()
    w, h = (int(v) for v in re.findall(r'\d+', q('width,height'))[:2]); n, d = (int(v) for v in re.findall(r'\d+', q('r_frame_rate'))[:2]); FPS = round(n / d)
    if h > w: W, H = 180, 320
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)

def scores(f):
    flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    xy = np.dstack(np.meshgrid(np.arange(W), np.arange(H))).astype(np.float32)
    def onto(src, dst):                           # move src so it lines up with dst (takes out the camera movement)
        return cv2.remap(src, xy + flow.calc(dst, src, None), None, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.int16)
    out = np.zeros(len(f), int)
    for i in range(1, len(f) - 1):
        a, b, c = onto(f[i - 1], f[i]), onto(f[i + 1], f[i]), f[i].astype(np.int16)
        for m in (np.minimum(a, b) - c > 18, c - np.maximum(a, b) > 18):
            m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
            n, _, st, _ = cv2.connectedComponentsWithStats(m)
            if n > 1: out[i] = max(out[i], st[1:, cv2.CC_STAT_AREA].max())
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('film'); ap.add_argument('--seen'); ap.add_argument('--out', default='flicker'); a = ap.parse_args()
    s = scores(frames(a.film)); seen = set()
    if a.seen:
        for line in open(a.seen):
            if line.strip() and not line.startswith('#'):
                lo, _, hi = line.split()[0].partition('-'); seen.update(range(int(lo), int(hi or lo) + 1))
    bad = [i for i in range(len(s)) if s[i] > LIMIT and i not in seen]
    report = [f'flicker check: {len(s)} frames, {len(bad)} flagged' + ('' if bad else ' -> PASS')]
    report += [f'  frame {i}  at {i / FPS:.2f} s  patch {s[i]}' for i in bad]
    open(a.out + '.txt', 'w').write('\n'.join(report) + '\n'); print('\n'.join(report))
    if bad:
        worst = sorted(sorted(bad, key=lambda i: -s[i])[:8])
        pick = '+'.join(f'between(n\\,{i - 1}\\,{i + 1})' for i in worst)   # may merge neighbours; the report has them all
        rows = len({j for i in worst for j in (i - 1, i, i + 1)})
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a.film, '-vf', f"fps={FPS},select='{pick}',scale=426:-1,tile=3x{-(-rows // 3)}", '-frames:v', '1', a.out + '.jpg'], check=True)
    sys.exit(1 if bad else 0)

main()
