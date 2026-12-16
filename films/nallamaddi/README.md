# Nallamaddi (w29): Telugu Short, channel mani
Files: main.js (shots, acting), world.js (places), actors.js (Mani rig + 4 costumes), lines.json (script), soundplan.py (cues, ambience).
Render config: projects/nallamaddi.json (shared renderer tools/render3d/render.mjs). Not run through tools/produce (its library approval rounds were not run for the new tree, places and costumes).

## Rebuild with the owner's voice (mp3 of lines.json, in order)
1. Put each line's start and end seconds into timing.json ({"duration": s, "lines": [[a, b], ...]}).
2. python3 films/nallamaddi/words.py voice.wav
3. python3 tools/captions/captions_ass.py --words films/nallamaddi/words.json --out films/nallamaddi/captions.ass --size 112 --margin-v 430 --max-words 1 --end <film seconds>
   then add the title style and line again (see the T style in the committed captions.ass).
4. Check the fixed times in main.js (shot table, strike 7.52, water 9.12) and soundplan.py: they are tuned to the stand-in voice and must move with the new timing.
5. npm ci in films/nallamaddi; node tools/render3d/render.mjs nallamaddi part 0 1; sh films/nallamaddi/finish.sh voice.wav out.mp4
