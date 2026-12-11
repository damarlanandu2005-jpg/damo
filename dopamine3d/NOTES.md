# dopamine3d: "రాత్రి 2 గంటలకి CEO, పొద్దున్న 8 గంటలకి శవం" (night-brain dopamine scam, Telugu, 107.9 s)
Script: `script.te.txt` (24 voice lines, line N = subtitle N), Tenglish subtitles in `script.js` (SUBS). Style: story3d (hand-drawn stickmen and an original pink brain character in a code-built 3D toon world), 1080x1920, 24 fps.
Sets (far apart on x): `room` bedroom (bed left, desk with the phone ~10 ft right; night / dawn / day light), `stage` night side vs morning side with the hologram plan, the HARD WORK boulder and the sofa, `beach` the lazy brain, coins, the dusty dumbbell.
Mouths move only in quoted lines: line 3 ("చాలు ఈ బతుకు!"), lines 17-18 ("ఛీ... పక్కా!").
Timing: measured from the owner's ElevenLabs mp3 with `python3 ../src/te_split.py script.te.txt voice.mp3 regions.json` -> `LINES`. Shared moments are `CUE` in script.js; audio.py reads them.
Commands: `node render.mjs frames 6,49 0.3` stills to `test/`; `python3 contact.py name t1,t2` contact sheet; `python3 survey.py name 0 108 1` safe-area survey; `python3 audio.py` -> out/bed.wav.
GitHub renders on push (.github/workflows/render-dopamine3d.yml) -> branch claude/dopamine3d-result (silent.mp4).
Mix: voice apad 4 s + loudnorm -15, asplit (one copy keys the sidechain), bed x0.55 into sidechaincompress (threshold 0.04, ratio 3.5), amix normalize=0, loudnorm -14, trim to DURATION, +0.8 dB at mux.
Render log: pushed 2026-12-08.
