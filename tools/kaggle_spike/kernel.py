# Feasibility spike (runs INSIDE a Kaggle notebook): does headless Chrome use the GPU for WebGL here, and is it faster?
# Prints everything; writes /kaggle/working/result.json, gpu.csv and the rendered frames. Needs internet on. No credentials used.
import json, os, re, subprocess, sys, time, glob, shutil
T0 = time.time(); COMMIT = '__COMMIT__'; BRANCH = '__BRANCH__'; VARIANT = '__VARIANT__'
OUT = '/kaggle/working'; R = {'variant': VARIANT, 'commit': COMMIT, 'steps': {}, 'probe': {}, 'runs': {}}
def sh(cmd, timeout=1800, quiet=False):
    t = time.time(); print('$', cmd, flush=True)
    try: p = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=timeout, executable='/bin/bash'); out = p.stdout + p.stderr; rc = p.returncode
    except subprocess.TimeoutExpired as e: out = 'TIMEOUT ' + str(e)[:200]; rc = 124
    if not quiet: print(out[-3000:], flush=True)
    return rc, out, time.time() - t
def step(name, cmd, **kw):
    rc, out, dt = sh(cmd, **kw); R['steps'][name] = {'rc': rc, 's': round(dt, 1)}; return rc, out
def save(): json.dump(R, open(f'{OUT}/result.json', 'w'), indent=1)
R['env'] = {'nproc': sh('nproc', quiet=True)[1].strip(), 'mem': sh("free -g | sed -n 2p", quiet=True)[1].strip(), 'gpu': sh('nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader', quiet=True)[1].strip(), 'cpu': sh("lscpu | grep 'Model name'", quiet=True)[1].strip()}
print(json.dumps(R['env'], indent=1), flush=True); save()

if VARIANT == 'gpu-diag':
    for c in ["nvidia-smi -L", "echo caps=$NVIDIA_DRIVER_CAPABILITIES", "ldconfig -p | grep -iE 'nvidia|libEGL|libGLX|libvulkan' | head -40", "ls /usr/share/vulkan/icd.d /etc/vulkan/icd.d /usr/share/glvnd/egl_vendor.d 2>&1", "ls /dev/dri /dev/nvidia* 2>&1", "find / -iname '*nvidia*icd*' -o -iname 'libEGL_nvidia*' -o -iname 'libnvidia-glcore*' 2>/dev/null | head", "which vulkaninfo eglinfo"]:
        rc, o, dt = sh(c, quiet=True); R['steps'][c[:40]] = o[-1500:]; print('>>', c, '\n', o[-1500:], flush=True)
    save(); sys.exit(0)
W = '/tmp/damo'; os.makedirs(W, exist_ok=True)
step('clone', f'cd {W} && git init -q && git fetch -q --depth 1 https://github.com/damarlanandu2005-jpg/damo.git {COMMIT} && git checkout -q FETCH_HEAD')
step('node', 'cd /tmp && curl -fsSL https://nodejs.org/dist/v22.12.0/node-v22.12.0-linux-x64.tar.xz | tar -xJ && ls /tmp/node-v22.12.0-linux-x64/bin')
os.environ['PATH'] = '/tmp/node-v22.12.0-linux-x64/bin:' + os.environ['PATH']
step('npm_ci', f'cd {W}/weaver3d && npm ci --no-audit --no-fund 2>&1 | tail -3')
step('chrome_deps', f'cd {W}/weaver3d && npx playwright install-deps chromium 2>&1 | tail -3', timeout=900)
rc, out = step('chrome', f'cd {W}/weaver3d && npx -y @puppeteer/browsers install chrome@158.0.8127.88 --path /tmp/cft 2>&1 | tail -2')
chrome = sh("find /tmp/cft -type f -name chrome | head -1", quiet=True)[1].strip(); R['chrome'] = chrome; print('chrome', chrome, flush=True)
R['steps']['setup_total_s'] = round(time.time() - T0, 1); save()
SETS = {
  'swiftshader': ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'],
  'egl': ['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--allow-file-access-from-files'],
  'vulkan': ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--allow-file-access-from-files'],
  'gl': ['--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist', '--allow-file-access-from-files'],
}
probe = r"""import {chromium} from 'playwright';
const args = JSON.parse(process.argv[3]); let out = {};
try { const b = await chromium.launch({executablePath: process.argv[2], args}); const p = await b.newPage();
  out = await p.evaluate(() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return {webgl: false}; const e = g.getExtension('WEBGL_debug_renderer_info'); return {webgl: true, vendor: e ? g.getParameter(e.UNMASKED_VENDOR_WEBGL) : g.getParameter(g.VENDOR), renderer: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)}; });
  await b.close(); } catch (e) { out = {error: String(e.message).slice(0, 300)}; }
console.log('PROBE ' + JSON.stringify(out));"""
open(f'{W}/weaver3d/probe.mjs', 'w').write(probe)
for k, a in SETS.items():
    rc, o, dt = sh(f"cd {W}/weaver3d && node probe.mjs '{chrome}' '{json.dumps(a)}' 2>&1 | grep PROBE", timeout=180)
    R['probe'][k] = json.loads(o.split('PROBE ', 1)[1]) if 'PROBE ' in o else {'error': o[-200:]}
save(); print(json.dumps(R['probe'], indent=1), flush=True)
TIMES = ','.join(str(i * 2.5) for i in range(24))      # 24 frames spread over the 60 s film, full size
def gpu_monitor():
    return subprocess.Popen('nvidia-smi --query-gpu=timestamp,utilization.gpu,memory.used --format=csv -l 1 > ' + OUT + '/gpu.csv 2>/dev/null', shell=True) if 'NVIDIA' in R['env']['gpu'].upper() or R['env']['gpu'] else None
for k, a in SETS.items():
    pr = R['probe'].get(k, {}); soft = re.search(r'swiftshader|llvmpipe|software', json.dumps(pr), re.I)
    if k != 'swiftshader' and (not pr.get('webgl') or soft): R['runs'][k] = {'skipped': 'no hardware WebGL', 'probe': pr}; continue
    cfg = json.load(open(f'{W}/projects/weaver3d.json')); cfg['project'] = f'weaver3d_{k}'; cfg['chrome_args'] = a
    json.dump(cfg, open(f'{W}/projects/weaver3d_{k}.json', 'w'))
    shutil.rmtree(f'{W}/weaver3d/test', ignore_errors=True)
    mon = gpu_monitor(); mon_file = f'{OUT}/gpu_{k}.csv'
    rc, o, dt = sh(f"cd {W} && CHROME='{chrome}' node tools/render3d/render.mjs weaver3d_{k} frames {TIMES} 1 2>&1 | tail -4", timeout=1500)
    if mon: mon.terminate(); os.system(f'mv {OUT}/gpu.csv {mon_file} 2>/dev/null')
    info = json.loads(next((l for l in o.splitlines() if l.startswith('{')), '{}') or '{}')
    R['runs'][k] = {'rc': rc, 'wall_s': round(dt, 1), 'info': info, 'frames_per_s': round(24 / info['frames_s'], 3) if info.get('frames_s') else None, 'probe': pr, 'tail': o[-600:]}
    d = f'{OUT}/frames_{k}'; shutil.rmtree(d, ignore_errors=True); shutil.copytree(f'{W}/weaver3d/test', d) if os.path.isdir(f'{W}/weaver3d/test') else None
    if os.path.exists(mon_file):
        u = [int(m.group(1)) for l in open(mon_file) for m in [re.search(r', (\d+) %', l)] if m]; R['runs'][k]['gpu_util_avg_max'] = [round(sum(u) / len(u), 1), max(u)] if u else None
    save()
R['total_s'] = round(time.time() - T0, 1); save(); print(json.dumps({k: (v.get('frames_per_s') or v.get('skipped')) for k, v in R['runs'].items()}), 'total', R['total_s'], flush=True)
