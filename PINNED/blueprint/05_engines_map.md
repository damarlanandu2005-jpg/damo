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

## Characters (updated 2026-12-12)
- **Mani channel:** the 18-person rig in `characters/mani/` (18 people, 24 outfits, 16 faces, 44 named actions). It is also the EXAMPLE for any new character: add a cast entry, outfit and faces the same way, then run the 3-round check. The live 3D engine (`src/live3d`) paints it.
- **Stickman channel:** the original stickman drawn by each 3D folder's `stick.js` (`drawStickman`). It has 18 faces and per-story hand and foot poses, a dog and a bee, but NO named action list yet. Building a stickman rig with the same 44 action names (so one scene works for either channel) is a later job.
- The older 5-person "Nandu" cast was removed from the shared engine. `haircut/legacy_char/` keeps a private copy only so the haircut reference video still renders; rewire it to the 18-person rig later, then delete that folder.
- Old 3D folders' end card still says "SUBSCRIBE to Nandutalks!" (the earlier channel name). End cards belong in `channels/<name>/channel.json`.
