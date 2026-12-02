# Quality gap vs the reference videos (measured and compared 3 Dec 2026)
Reference videos (owner's uploads, NOT in the repo): 8 finished Shorts, e.g. "The Sailor Who Beat a Chess Champion...", "The Staircase That Bankrupted a King", "The Man Who Helped His Enemy Trap His Own Army". They are flat 2D cartoons like ours, so the target is reachable with our engine.

## Numbers (src/still_check.py, own code)
Edge detail, shapes, empty cells, colour strength and depth thirds are NOT different enough to separate us from them (ours edge 0.024-0.032 vs theirs 0.022-0.053; empty 23-35 % vs 10-38 %). The metric counts lines, not how well a room is furnished, so do not use it to judge quality. Use it only to catch a shot that is clearly bare.

## What the side-by-side shows (this is the gap)
1. Furnished rooms: doors, wall lamps, clock, plant, framed map, chess table, curtain, patterned floor; every item fits the story. Ours: a few big shapes and an empty floor.
2. 2-4 characters per frame in different costumes (hats, robes, uniform, tie) who interact. Ours: 1-2 plain characters.
3. Characters about half the frame height, clear acting. Ours are small (owner's rule: wide framing, small characters). Ask the owner before changing that rule.
4. Story props held or displayed (newspaper with the hero on it, coin pile, chest, amphora). Ours: key, bag.
5. Perspective and depth in backgrounds (spiral stairs, harbour with many ships, shaded walls). Ours: flat bands.
6. Ground never left empty (bottom third has rugs, floor pattern, objects).

## Plan (owner approved the direction, not yet built)
- Test on 3 w19 shots first: tower room and square furnished, distinct costumes for officer/villagers/children, a closer shot so faces read, textured ground. Compare new stills against reference frames side by side (view contact sheets), fix, repeat.
- Add reusable props to scenes7/scenes10 (shelves, lamps, rugs, doors, framed pictures, crates, patterned floors).
- Add an independent reviewer step: a second reviewer sees only the stills and script and lists what is missing, before every final render.
- Craft rules (ideas only) are in docs/12_workflow.md "Richer shots". Do not use the Ricks 3D camera numbers.
