"""Quality gate for finished Shorts. ffmpeg/ffprobe only, no third-party installs.

Usage: python3 qc_gate.py video.mp4 [more.mp4 ...]
Checks follow the public ideas in rendercheck (MIT), the Jenkins loudness gate
post and the pre-upload ffprobe checks post, plus our own rules from
docs/10_channel_study.md (length, 9:16, first seconds).
Exit code 1 if any FAIL.
"""
import json, re, subprocess, sys

def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.stdout, p.stderr

def probe(path):
    out, _ = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", path])
    return json.loads(out)

def check(path):
    res = []  # (status, name, detail)
    def add(ok, name, detail, warn=False):
        res.append(("PASS" if ok else ("WARN" if warn else "FAIL"), name, detail))
    info = probe(path)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    add(v is not None and a is not None, "has video+audio", f"video={bool(v)} audio={bool(a)}")
    if not (v and a):
        return res
    w, h = int(v["width"]), int(v["height"])
    add(h > w and abs(w / h - 9 / 16) < 0.01, "9:16", f"{w}x{h}")
    fr = eval(v["avg_frame_rate"])
    add(24 <= fr <= 60, "frame rate", f"{fr:.1f} fps")
    add(v.get("pix_fmt") == "yuv420p", "pixel format", v.get("pix_fmt"))
    add(dur <= 180, "length <= 180 s (Shorts limit since Oct 2024)", f"{dur:.1f} s")
    add(dur <= 40, "length <= 40 s (study: winners 15-40 s)", f"{dur:.1f} s", warn=True)
    # loudness + true peak
    _, err = run(["ffmpeg", "-nostdin", "-hide_banner", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"])
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", err, re.S)
    if m:
        j = json.loads(m.group(0))
        lufs, tp = float(j["input_i"]), float(j["input_tp"])
        add(-16 <= lufs <= -12, "loudness -16..-12 LUFS", f"{lufs:.1f} LUFS")
        add(tp <= -0.5, "true peak <= -0.5 dBTP", f"{tp:.1f} dBTP")
    # silence: dead air in the middle, long silence at start/end
    _, err = run(["ffmpeg", "-nostdin", "-i", path, "-af", "silencedetect=noise=-45dB:d=0.7", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    total = sum(e - s for s, e in zip(starts, ends))
    add(total / dur < 0.10, "silence < 10% of length", f"{total:.1f} s in {len(starts)} gaps")
    add(not (starts and starts[0] < 0.1), "no silence at the very start", f"first gap at {starts[0]:.1f}s" if starts else "none")
    # black frames and frozen picture
    _, err = run(["ffmpeg", "-nostdin", "-i", path, "-vf", "blackdetect=d=0.5:pix_th=0.05", "-an", "-f", "null", "-"])
    black = sum(float(x) for x in re.findall(r"black_duration:([\d.]+)", err))
    add(black / dur < 0.05, "black frames < 5%", f"{black:.1f} s")
    _, err = run(["ffmpeg", "-nostdin", "-i", path, "-vf", "freezedetect=n=0.003:d=2.0", "-an", "-f", "null", "-"])
    froz = sum(float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", err))
    add(froz / dur < 0.10, "frozen picture < 10% (picture must keep changing)", f"{froz:.1f} s", warn=True)
    # audio/video span match
    vd, ad = float(v.get("duration", dur)), float(a.get("duration", dur))
    add(abs(vd - ad) < 0.3, "audio and video same length", f"video {vd:.2f}s audio {ad:.2f}s")
    return res

if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        print("==", p)
        for st, name, detail in check(p):
            print(f"  {st:4} {name}: {detail}")
            bad += st == "FAIL"
    sys.exit(1 if bad else 0)
