"""Stand-in narration (Piper te_IN venkatesh, CC-BY-4.0, AI4Bharat IndicVoices). NOT the owner's voice.
Writes <out>/voice.wav and timing.json (start and end of every line). Usage: voice_standin.py <model.onnx> <out_dir>"""
import json, sys, os, numpy as np, soundfile as sf
from piper import PiperVoice, SynthesisConfig
here = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(here + '/lines.json'))
m = PiperVoice.load(sys.argv[1]); sr = m.config.sample_rate; out = [np.zeros(int(.15 * sr))]; T = []; pos = .15
for l in L:
    text = l['t'].replace("'", '').replace('...', '.')
    x = np.concatenate([c.audio_float_array for c in m.synthesize(text, SynthesisConfig(length_scale=l['rate'] * .9, noise_scale=.55, noise_w_scale=.6))])
    nz = np.where(np.abs(x) > .008)[0]; x = x[max(0, nz[0] - 300):nz[-1] + 600]
    T.append([round(pos, 3), round(pos + len(x) / sr, 3)]); out += [x, np.zeros(int(l['gap'] * .85 * sr))]; pos += len(x) / sr + int(l['gap'] * .85 * sr) / sr
os.makedirs(sys.argv[2], exist_ok=True); sf.write(sys.argv[2] + '/voice.wav', np.concatenate(out), sr)
json.dump({'duration': round(pos, 3), 'lines': T}, open(here + '/timing.json', 'w'))
print(round(pos, 2), [round(b - a, 2) for a, b in T])
