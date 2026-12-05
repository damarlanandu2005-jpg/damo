# story3d: 3D world with 2D stick characters (separate from the 2D Shorts pipeline in src/)
First story: "Honey in the Keyhole". The 2D pipeline rules and tools in src/ do not apply here.

Look we want (a guide, not a gate):
- Big round head, a little wider than tall, thick hand-drawn line. Dot hands, thin black limbs, bean body with a curved hip, painted clothes. No nose or ears. Our own costumes and characters.
- Layered worlds (near, middle, far), one sun per time of day, soft shadow under feet, cast keeps its own brightness plus a little of the place colour.
- One moving camera; fly to the next place instead of cutting. Soft white fade only for jumps in time.
- Original stories only. No paid services. No whoosh sounds. Mouths move only for quoted dialogue. Title and thumbnail never show the twist.
- Checking: see BLUEPRINT_3D.md (alone, in the world, moving; the first two even for stills).

Files: script.js (lines and timing), stick.js (characters), world.js (town), main.js (acting and camera).
Stills: node render.mjs frames 1.5,10 0.35   Full render: GitHub workflow render-story3d.
