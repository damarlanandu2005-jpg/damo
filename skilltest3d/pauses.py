# List the real pauses in the voice file, to anchor sentence ends:  python3 pauses.py voice.mp3 [min_seconds]
import re, subprocess, sys
d = sys.argv[2] if len(sys.argv) > 2 else '0.15'
o = subprocess.run(['ffmpeg', '-i', sys.argv[1], '-af', f'silencedetect=noise=-35dB:d={d}', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]
for a, b in zip(st, en): print(f'{a:6.2f} {b:6.2f}')
