# epic3d: Ramayana / Mahabharata motion test (16 s, no voice)
Our 3D engine (three.js world, like rent3d) with the sketch-style characters on drawn cards (`chars.js`, from `sketch/`).
- Shot 1 (0-7 s) `forest` set at x 0: Rama walks the ashram path, raises the bow, draws, shoots; the 3D arrow sticks in the tree.
- Shot 2 (7-16 s) `field` set at x 400 (Kurukshetra): the chariot (`makeChariot`: 12-spoke wheels, red/gold car, waving saffron flag) with four white horses (`makeHorse` + `gallop`, 3D legs with knees, tail, mane, bridle), Krishna holding the reins, Arjuna drawing and firing three arrows. Dust left behind, armies far away.
- Lines on the cards redraw 12 times a second (hand-drawn boil).
Commands: `python3 contact.py name 1,6,10` stills; `VIEW='[x,y,z,lx,ly,lz,fov]' node render.mjs frames 10 0.3` free camera; `python3 audio.py` -> out/bed.wav.
GitHub renders on push (.github/workflows/render-epic3d.yml) -> branch claude/epic3d-result (silent.mp4).
Our own designs; story facts to follow Valmiki / Vyasa.
