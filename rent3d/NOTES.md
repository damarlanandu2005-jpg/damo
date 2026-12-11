# rent3d: "రెంట్ కట్టని సురేష్ - దెయ్యం ప్లాన్" (Suresh fakes a ghost so the miser owner pays him, Telugu, 97 s)
Script: `script.te.txt` (19 voice lines, line N = subtitle N), Tenglish subtitles in `script.js` (SUBS). Style: story3d (hand-drawn stickmen in a code-built 3D toon world), 1080x1920, 24 fps.
Sets (far apart on x): `room` Suresh's old rented room at x 0 (door at x -1.9 on the back wall, ceiling fan, hanging bulb with a point light, bed with the hidden speaker under it, calendar and clock redrawn), `house` the owner's bungalow at x 400 (TO-LET / FOR SALE boards shown from line 13).
The ghost is our own drawing (white saree, hair over the face, one red eye). It is shown only as the owner's fear (dashed cloud, line 10) and as the threat flying to his house (line 15).
Mouths move only in quoted lines: CUE.talk10 (Suresh), talk13 (owner), talk14/15 (Suresh), talk16/17 (owner).
Timing: measured from the owner's ElevenLabs mp3 with `python3 ../src/te_split.py script.te.txt voice.mp3 regions.json` -> `LINES`; the 15/16 boundary moved by hand to the 76.6-77.0 pause (silencedetect). Shared moments are `CUE` in script.js; audio.py reads them.
Sound: original synthesis only (no outside meme clips, no whoosh): the script's "meme audio drop" slots are our own stings (dun-dun, cha-ching, fanfare).
Commands: `node render.mjs frames 6,49 0.3` stills to `test/`; `python3 contact.py name t1,t2` contact sheet; `python3 audio.py` -> out/bed.wav.
GitHub renders on push (.github/workflows/render-rent3d.yml) -> branch claude/rent3d-result (silent.mp4).
Mix: voice apad 4 s + loudnorm -15, asplit (one copy keys the sidechain), bed x0.55 into sidechaincompress (threshold 0.04, ratio 3.5), amix normalize=0, loudnorm -14, trim to DURATION; mux with volume 1.3 dB + alimiter 0.84, yuv420p.
Lens shift: elements[8] -= 0.11 puts the camera's look target at 0.445 W (the safe-area centre).
