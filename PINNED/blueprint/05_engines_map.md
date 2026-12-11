# Engines map: which engine builds which video  [PINNED, update when a video is added]
Three ways of making videos exist. All were tested on branch `consolidate` (one frame each) on 2026-12-12.
| Engine | Method | Folders | Videos |
|---|---|---|---|
| A. 2D Python (skia) | `src/engine.py` + `scenes*.py` + `story_wNN.py`, voice aligned by `align_el.py`, `mix_gen.py`, `qc_gate.py` | `src/`, `content/` | w01-w25, s1-s3, t1-t5 (flat 2D, uploaded) |
| B. 3D per-video folders | three.js in headless Chrome, `main.js` + `world.js` + `stick.js` + `render.mjs`, split render on GitHub | one folder per video + `assets3d/` | see MANIFEST |
| C. Live 3D (sleepwalker) | three.js, rooms recorded from Blender-style code, characters painted as billboard cards with the Mani rig, camera moves, falling props | `src/live3d/`, `src/w26/` | w26 |
Reference quality (match these): `weaver3d`, `station3d`, `grassbus3d`, `haircut`. Needs more work: `traffic3d`.
Newest method (C) is the one for new videos; B objects get harvested into `library/`. Engine A stays for the flat 2D style.
Known mess (cleanup stage B): `audio.py` exists 16 times and `stick.js` 16 times in 7 versions; `render.mjs` in 6 versions. They should become one shared file each.
Not tested yet: `vehicles3d`, `station3d` (16:9 tour films with their own tools).
