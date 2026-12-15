#!/usr/bin/env python3
"""Join the rendered frames of one project into its silent video and check the result.
   python3 tools/render3d/assemble.py <project> <frames_parent> <result_dir> [--limit N] [--parts N] [--no-flicker]
<frames_parent> holds the project's frame folder (config frame_dir_full, e.g. out/wf) and part<i>.json files (merged from all parts).
Writes <result_dir>/<video.name> and <result_dir>/run.json (commands, checks, failures). Exit 1 if any check fails.
The ffmpeg settings come only from projects/<project>.json; missing values stop the run."""
import json, os, subprocess, sys, glob
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '../..'))
a = sys.argv[1:]
if len(a) < 3: sys.exit(__doc__)
project, parent, res = a[0], a[1], a[2]
limit = int(a[a.index('--limit') + 1]) if '--limit' in a else None
nparts = int(a[a.index('--parts') + 1]) if '--parts' in a else None   # only for slice runs; a full run must use the config value
run = {'project': project, 'checks': [], 'failures': [], 'commands': []}
def check(ok, name, detail):
    run['checks'].append({'name': name, 'ok': bool(ok), 'detail': str(detail)})
    if not ok: run['failures'].append(f'{name}: {detail}')
    print(('PASS ' if ok else 'FAIL ') + name, detail)
def sh(cmd, **kw):
    run['commands'].append(' '.join(cmd) if isinstance(cmd, list) else cmd)
    return subprocess.run(cmd, capture_output=True, text=True, **kw)
def finish():
    os.makedirs(res, exist_ok=True); json.dump(run, open(os.path.join(res, 'run.json'), 'w'), indent=1)
    sys.exit(1 if run['failures'] else 0)

p = sh(['node', os.path.join(here, 'render.mjs'), project, 'plan'])
if p.returncode: check(False, 'config', p.stderr.strip()); finish()
C = json.loads(p.stdout); run['config'] = C
fdir = os.path.join(parent, C['frame_dir_full'].removeprefix('out/'))   # artifacts of the parts keep the folder layout below out/
parts = sorted(glob.glob(os.path.join(parent, 'part*.json')))
infos = [json.loads(open(f).read()) for f in parts]
expect = nparts or C['parts']
check(len(infos) == expect, 'all parts reported', f'{len(infos)} of {expect}')
total = infos[0]['total'] if infos else 0
check(len({i['total'] for i in infos}) == 1, 'parts agree on total frames', {i['total'] for i in infos})
check(all(i['fps'] == C['fps'] for i in infos), 'parts rendered at the config fps', C['fps'])
want = min(total, limit) if limit else total
digits = C['frame_digits']
have = sorted(int(os.path.basename(f)[:-4]) for f in glob.glob(os.path.join(fdir, '*.jpg')))
check(have == list(range(want)), 'frames complete and numbered 0..N-1', f'{len(have)} found, {want} expected')
if run['failures']: finish()
os.makedirs(res, exist_ok=True)
V = C['video']; out = os.path.join(res, V['name'])
cmd = ['ffmpeg', '-v', 'error', '-y', '-framerate', str(C['fps']), '-i', os.path.join(fdir, f'%0{digits}d.jpg'), '-c:v', V['codec']]
if V['preset']: cmd += ['-preset', V['preset']]
cmd += ['-crf', str(V['crf'])]
if V['maxrate']: cmd += ['-maxrate', V['maxrate']]
if V['bufsize']: cmd += ['-bufsize', V['bufsize']]
cmd += ['-pix_fmt', V['pix_fmt'], out]
r = sh(cmd); check(r.returncode == 0, 'ffmpeg join', r.stderr.strip()[:300] or 'ok')
if run['failures']: finish()
q = sh(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames,pix_fmt,codec_name', '-of', 'json', out])
s = json.loads(q.stdout)['streams'][0]
n, d = (int(x) for x in s['r_frame_rate'].split('/'))
check((int(s['width']), int(s['height'])) == (C['width'], C['height']), 'size', f"{s['width']}x{s['height']}")
check(n / d == C['fps'], 'frame rate', s['r_frame_rate'])
check(int(s['nb_read_frames']) == want, 'video frame count = frames rendered', f"{s['nb_read_frames']} (duration {want / C['fps']:.3f}s)")
# ffmpeg builds differ: the one on GitHub tags JPEG input as full range (yuvj420p); the original render-weaver3d workflow produced the same (checked on its published silent.mp4)
check(s['pix_fmt'] in (V['pix_fmt'], V['pix_fmt'].replace('yuv', 'yuvj')), 'pixel format', f"{s['pix_fmt']} (config {V['pix_fmt']})")
run['video'] = {'file': V['name'], 'frames': int(s['nb_read_frames']), 'seconds': want / C['fps'], 'full_film': want == total}
if C['flicker_check'] and want == total and '--no-flicker' not in a:
    f = sh([sys.executable, os.path.join(root, 'tools/qc/flicker_check.py'), out, '--out', os.path.join(res, 'flicker')] + (['--seen', os.path.join(root, C['folder'], 'flicker_seen.txt')] if os.path.exists(os.path.join(root, C['folder'], 'flicker_seen.txt')) else []))
    check(f.returncode == 0, 'flicker check', (f.stdout + f.stderr).strip()[-300:])
else: run['checks'].append({'name': 'flicker check', 'ok': True, 'detail': 'skipped (slice run or disabled)'})
finish()
