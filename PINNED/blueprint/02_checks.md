# Checks  [PINNED]
## Three rounds for every NEW character, object, creature, world piece or camera move
1. **Alone**: on its own sheet from several angles (and under day, night, warm light). Does a stranger know what it is?
2. **In the scene**: next to a character, near and far. Size, light, shadow, feet touching the ground, nothing blocking or cut off.
3. **Moving**: consecutive frames. Jumps, clipping, wrong direction, physics (things fall, doors swing, cloth sways like real life).
Stop early when a round passes, at most 3 fix rounds, then say what is still weak.
## Reused library items
One check in the new scene: does it fit this script? If yes, pass. If not, save it as a new variant (never change the old one) and give it the 3 rounds.
## Creatures (animals, birds, insects)
Real 3D bodies, not flat cards. Each has a short action list (bird: perch, hop, flap, fly, peck, sleep, tilt head; cat: sit, walk, jump, lick, sleep; snake: slide, climb, coil, raise head). Expression comes from eyes, blinking, ears, tail, beak, head tilt and posture. Round 3 must check the gait or flap cycle.
## Every full render
- Furniture check: nobody walks through a table, chair or wall (code check, `src/live3d/shoot.mjs --check` for the live engine).
- Flicker check: `assets3d/flicker_check.py film.mp4 --seen <folder>/flicker_seen.txt` must end in PASS; `node scan.mjs` must print `pairs 0` where it exists.
- `python3 src/qc_gate.py out.mp4` (9:16, -14 LUFS, silence, black and frozen frames).
- Watch the moving film at full size; stills cannot judge motion or sound. Ask the owner to name seconds that look wrong.
## Review (Gemini, only if the key works)
Copy the mp4 to `review/<id>_rN.mp4`, push, read `review/<id>_rN.review.md`, pass = score >= 8 and no HIGH issue, max 3 rounds. Verify every note in the frames yourself. Delete the mp4 afterwards. Never put third-party sound in the review copy. (The earlier 3D blueprint said "no Gemini, no credits": use it only while it works.)
