# bus3d: "Window seat కోసం దొంగ నిద్ర" (Suresh fakes sleep in an RTC bus, Telugu, 90.8 s)
Script: `script.te.txt` (17 voice lines, line N = subtitle N), Tenglish subtitles in `script.js` (SUBS). Style: story3d (hand-drawn stickmen in a code-built 3D toon world), 1080x1920, 24 fps.
Sets (far apart on x): `bus` inside an RTC-style bus (forward is +x, Suresh in the window seat at x 0.3 z -0.92, roadside scenery moving past the windows, the "20 KM BACK" sign), `road` the bus outside and the speed breaker (our own livery, no real branding).
Mouths move only in quoted lines: line 8 conductor ("టికెట్! టికెట్!"), line 11 aunty ("పాపం..."). Suresh's line 7 thought is a thought cloud, his mouth stays shut.
Timing: measured from the owner's ElevenLabs mp3 with `python3 ../src/te_split.py script.te.txt voice.mp3 regions.json` -> `LINES`; lines 5-7 fixed by hand from silencedetect (te_split gave line 5 an impossible rate). Shared moments are `CUE` in script.js; audio.py reads them.
Commands: `node render.mjs frames 6,49 0.3` stills to `test/`; `python3 contact.py name t1,t2` contact sheet; `python3 audio.py` -> out/bed.wav.
GitHub renders on push (.github/workflows/render-bus3d.yml) -> branch claude/bus3d-result (silent.mp4).
Mix: voice apad 4 s + loudnorm -15, asplit (one copy keys the sidechain), bed x0.55 into sidechaincompress (threshold 0.04, ratio 3.5), amix normalize=0, loudnorm -14, trim to DURATION, +1.0 dB at mux.
Lens shift: elements[8] -= 0.11 puts the camera's look target at 0.445 W (the safe-area centre).
