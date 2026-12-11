# weaver3d: Ramaiah and the baya weaver (Telugu, 60 s)
Farmer Ramaiah gives up, watches a baya weaver lose its nest in a storm and weave it again, and walks back to his field.
- Files: main.js (acting, camera, nest and bird timing), world.js (path, neem, well, skies, rain), acting.js (his poses),
  stick.js (copy of assets3d/stick.js + dhoti, towel, age lines), bird.js, nest.js (weave + tear), script.js (scene times).
- Voice: not in git. `python3 audio.py voice.mp3 silent.mp4 out.mp4` (voice sped 1.1x, effects ducked under it).
- Stills: `node render.mjs frames 1,9.5 0.35` then `python3 survey.py`. Check sheet: `node sheet.mjs`.
- Open: scene times follow the voice's pauses only; move them to the words when the script text is available.
