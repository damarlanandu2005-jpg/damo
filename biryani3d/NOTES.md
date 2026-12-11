# biryani3d: "Free biryani" (Telugu comedy, 16 lines, ~83 s estimated)
Script: `content/scripts/telugu/w28_free_biryani.te.txt` (line N = beat N). Style: story3d (hand-drawn stickmen in a code-built 3D toon world), 1080x1920, 24 fps.

Sets: `gate` (hall forecourt, dusk and night), `hall` (stage, 6 tables, starters counter, buffet with the big handi, ice-cream cart, EXIT).
Telugu signs use Baloo Tammudu 2 (npm `@fontsource/baloo-tammudu-2`, embedded). `node signs.mjs` renders every sign string alone with code points (round-1 check).

Commands (run in this folder):
- `node render.mjs frames 12.5,30 0.35` stills to `test/`; `VIEW='[x,y,z,lx,ly,lz,fov]'` overrides the camera
- `python3 contact.py name t1,t2,...` contact sheet in /tmp
- `node render.mjs <part> <parts>` full render to `out/bf/`; `python3 audio.py` writes the sfx/music bed `out/bf_bed.wav` (no voice, no whoosh)

Done 2026-12-07: timings measured from the owner's mp3 (97.2 s); safe-area survey (`survey.py`), prop views (`props.py`), ducked mix (see below).
Mix: voice loudnorm -15, bed x0.55 into sidechaincompress, amix normalize=0, loudnorm -14.

TODO before release: owner records the Telugu voice -> measure per-line times (src/te_split.py) and replace `LINES` in script.js (done, measured); ask a native Telugu reader to check the wording; mix voice + `out/bf_bed.wav` at -14 LUFS; run src/qc_gate.py and the review gate.
