# lightning3d: "పిడుగు పడితే కారులో safe, చెట్టు కింద danger?" (Faraday cage explainer, Telugu, 108.6 s)
Script: `script.te.txt` (29 voice lines, line N = beat N), Tenglish subtitles in `script.js` (SUBS). Style: story3d (hand-drawn stickmen in a code-built 3D toon world), 1080x1920, 24 fps.
Facts checked (2026-12-07): NWS "Lightning and cars" (metal shell, not tyres; windows up; don't touch metal), NWS/NOAA ~300 million volts, NWS/Airbus/FAA airliners hit about once a year.

Sets (far apart on x): `field` storm road with the lone tree, the parked red sedan and a village behind (storm / night / clear dusk light), `studio` umbrella, `xray` see-through sedan on a dark grid, `sky` airliner in a stormy sunset.
Timing: measured from the owner's ElevenLabs mp3 with `python3 ../src/te_split.py script.te.txt voice.mp3 regions.json` -> `LINES` in script.js. Shared moments (strikes, pops) are `CUE` in script.js; audio.py reads them.
Overlays (headers, badges, rules card, status card, word-by-word captions) are drawn in 2D after the 3D render, centred at 44.5% width, clear of the Shorts bottom fifth and right strip. Icons (tick, cross, bolt, tree, car, warning) are drawn, not emoji (the render machine has no emoji font).

Commands (run in this folder):
- `node render.mjs frames 6.3,49 0.35` stills to `test/`; `VIEW='[x,y,z,lx,ly,lz,fov]'` overrides the camera
- `python3 contact.py name t1,t2,...` contact sheet in /tmp; `python3 survey.py name 0 108 1` safe-area survey
- `node render.mjs <part> <parts>` full render to `out/fr/` (about 26 min for both halves on the 2-core cloud session)
- `python3 audio.py` writes `out/bed.wav` (rain, thunder, crackle, plane hum, pops, pad; no voice, no whoosh)
Mix: voice apad 4 s + loudnorm -15, bed x0.55 into sidechaincompress (threshold 0.04, ratio 3.5), amix normalize=0, loudnorm -14, trim to DURATION.
(apad matters: without it ffmpeg's loudnorm dropped the last 3 s of the voice.)
