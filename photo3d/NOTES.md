# photo3d: "మెమరీ కార్డు లేని కెమెరాతో ₹1 లక్ష సంపాదించాడు!"
Engine: rent3d style (three.js world + stick cards). Sets: STUDIO (x 0) and WED wedding hall (x 400).
- script.te.txt: 24 Telugu lines (owner's script + 3 payoff lines: pose director job). script.js: LINES timings (guessed until the mp3 arrives), SUBS, CUE, CLICKS.
- world.js sets/props, main.js shots + scenes + overlays, audio.py original synth bed (no whoosh) -> out/bed.wav.
- Stills: `node render.mjs frames 3,20 0.5` then `python3 contact.py name 1,5,9`.
- Render on GitHub: workflow render-photo3d (result branch claude/photo3d-result, silent.mp4), then mux bed (+ voice later).
- Voice later: owner records script.te.txt in ElevenLabs; retime LINES with src/te_split.py, re-render, mix voice over bed as in rent3d/NOTES.md.
