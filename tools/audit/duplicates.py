#!/usr/bin/env python3
"""List every copy of the shared-candidate files with hash, line count and group, as a markdown table.
   python3 tools/audit/duplicates.py [name ...]      (run from the repo root; reads only tracked files)
Files with the same group letter are byte-for-byte identical. Nothing is written or changed."""
import hashlib, subprocess, sys
NAMES = sys.argv[1:] or ['render.mjs', 'audio.py', 'stick.js', 'kit.js', 'person.js', 'captions.py', 'survey.py']
files = subprocess.run(['git', 'ls-files'], capture_output=True, text=True, check=True).stdout.split('\n')
for name in NAMES:
    found = [f for f in files if f.split('/')[-1] == name]
    groups, rows = {}, []
    for f in found:
        data = open(f, 'rb').read(); h = hashlib.sha256(data).hexdigest()[:12]
        g = groups.setdefault(h, chr(65 + len(groups))); rows.append((f, h, data.count(b'\n'), g))
    print(f'\n### {name}: {len(found)} copies, {len(groups)} distinct\n\n| path | sha256 (12) | lines | group |\n|---|---|---|---|')
    for f, h, n, g in rows: print(f'| {f} | {h} | {n} | {g} |')
