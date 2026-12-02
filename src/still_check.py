"""Frame richness metrics for flat-2D shots (our own code; compare our stills with reference frames).
python still_check.py <image_or_video> [...]   -> one line of numbers per input (videos: median over ~12 sampled frames)
Metrics: edge (share of strong-edge pixels), shapes (distinct flat colour regions), empty (% of 6x10 cells with almost no detail, caption band masked),
chroma90 (colour strength, p90 of Lab chroma), layers (thirds of the frame, left to right and top to bottom bands, that carry detail), texture (detail inside flat regions)."""
import sys, json, numpy as np, cv2, subprocess, os, tempfile

def frames(path, n=12):
    if path.lower().endswith((".png", ".jpg", ".jpeg")):
        return [cv2.imread(path)]
    cap = cv2.VideoCapture(path); tot = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); out = []
    for k in range(n):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(tot * (0.04 + 0.92 * k / (n - 1)))); ok, f = cap.read()
        if ok: out.append(f)
    return out

def metrics(img):
    img = cv2.resize(img, (720, 1280), interpolation=cv2.INTER_AREA); H, W = img.shape[:2]
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY); band = slice(int(H * 0.64), int(H * 0.80))
    mask = np.ones((H, W), bool); mask[band, :] = False
    e = cv2.Canny(cv2.GaussianBlur(g, (3, 3), 0), 60, 140) > 0
    edge = e[mask].mean()
    q = (img // 24).astype(np.int32); key = q[..., 0] * 100 + q[..., 1] * 10 + q[..., 2]
    shapes = 0
    for v in np.unique(key[mask])[:400]:
        m = ((key == v) & mask).astype(np.uint8)
        if m.sum() < 120: continue
        n, _, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); shapes += int((st[1:, cv2.CC_STAT_AREA] >= 120).sum())
    gh, gw = H // 10, W // 6; empty = 0; tot = 0
    for r in range(10):
        for c in range(6):
            if r * gh >= band.start and (r + 1) * gh <= band.stop: continue
            cell = g[r * gh:(r + 1) * gh, c * gw:(c + 1) * gw]; ce = e[r * gh:(r + 1) * gh, c * gw:(c + 1) * gw]
            tot += 1; empty += int(ce.mean() < 0.012 and cell.std() < 9)
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32); C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    ch90 = float(np.percentile(C[mask], 90))
    layers = 0
    for a, b in ((0, H // 3), (H // 3, 2 * H // 3), (2 * H // 3, H)):
        sub = e[a:b] & mask[a:b]; layers += int(sub.mean() > 0.035)
    lap = np.abs(cv2.Laplacian(g, cv2.CV_32F)); texture = float((lap[mask] > 3).mean() - e[mask].mean())
    return dict(edge=edge, shapes=shapes, empty=100 * empty / tot, chroma90=ch90, layers=layers, texture=max(0.0, texture))

if __name__ == "__main__":
    for p in sys.argv[1:]:
        ms = [metrics(f) for f in frames(p)]
        med = {k: round(float(np.median([m[k] for m in ms])), 3) for k in ms[0]}
        print(os.path.basename(p)[:44].ljust(46), json.dumps(med))
