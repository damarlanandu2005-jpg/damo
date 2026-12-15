# 3D animal workflow: how it works today, and what we want reviewed

Written 2026-12-15 for an outside reviewer (another AI or person). It states plainly how animals are made now, with their weaknesses. Nothing here is polished marketing: the results are described as they are.

## 1. Goal and hard limits
- Goal: reusable 3D animals (monkey, elephant, cow, dog, goat, birds) for faceless YouTube Shorts: flat 2D cartoon characters (round white heads, thick outlines) standing in a 3D world.
- Free tools only: three.js in headless Chrome (software GL, no GPU), Node, Python. No paid services, no image-generation or 3D-generation services. Two CPU cores.
- Animals must be small code (no big model files), deterministic (same time gives same picture), and checkable by scripts.
- Animals must look like they belong with the 2D cartoon man.

## 2. The pieces
| Piece | Where |
|---|---|
| Old flat-colour animals (cow, dog, monkey, pigeons, crow, cat, goat) | `assets3d/animals.js` (not changed) |
| Reference-quality example (the one that looks good): weaver bird | `weaver3d/bird.js` |
| New animals built in this work | `assets3d/zebu_cow.js`, `assets3d/elephant.js`, `assets3d/macaque.js` |
| 2D cartoon animals (outlined skia drawings) | `src/animals2d.py`, sheet renderer `src/animals2d_sheet.py` |
| Library (cards, versions, checks, approval) | `library/`, `tools/library/` (docs: `docs/LIBRARY_PROOF.md`) |

An animal is one exported function returning a `THREE.Group` (nose to +x, feet on y=0) with `group.userData.update(t)` for its idle loop. The library wraps it in an adapter (`create() -> {object, update, setAction, actions, probe}`), stores a card (sizes, movements, hashes), and evidence sheets.

## 3. The workflow as actually run
1. **Declare** the animal in `tools/library/assets.mjs`: source file and export, expected size range, movement list (name, times, thresholds), rules.
2. **Build round 1** in a new file in `assets3d/`. Primitives: ellipsoids, tubes (struts), cylinders.
3. **Register** as a draft: `node tools/library/cli.mjs register <id>` (run from repo root). Draft = not frozen.
4. **Validate**: `cd tools/library && node validate.mjs <id> 1`. This renders in headless Chrome and writes into `library/animals/<id>/v1/evidence/`: `sheet_day.jpg`, `sheet_night.jpg`, `sheet_warm.jpg` (12 cells: 4 views alone, 4 views beside a cartoon man, 4 times) and `movement_day.jpg`, plus `technical.json`.
5. **Look at the sheet** (this is the only quality judgement), write down what is wrong.
6. **Round 2 / round 3**: edit the source, `node tools/library/cli.mjs rehash <id> 1` (drafts only: refreshes the hashes stored in the card), validate again, look again. Each round's sheets and source are copied to `evidence/rounds/`.
7. Card gets `repair_history` (what was wrong, what changed, who found it) and `visual.notes` (observations only; never counted as approval).
8. A person looks at the sheets and approves; only then freeze (`cli.mjs freeze`) and approve (`cli.mjs approve`). Production retrieval refuses unapproved assets.

Automatic checks (technical only, they cannot judge beauty): size within the declared range; feet on the floor (minY near 0); no floating parts; render is deterministic; no blank cells; movement changes the scene graph and moves at least the declared distance; `update(t)` is a pure function of t; declared static regions (legs) never move; lighting presets day, night and warm render without errors.

## 4. Two construction methods tried
**A. Flat primitives** (the old `animals.js` approach, used for my first cow/dog/monkey/goat/elephant/zebu cow): each part is a low-segment ellipsoid or cylinder with ONE flat colour. Result: reads as the animal from a distance but looks like a toy built from lumps; seams show; legs look like pipes; no fur/skin detail. The owner called it "really bad".

**B. Painted textures** (the weaver bird's approach, copied for the monkey only): few smooth spheres (32x24 segments), each with a canvas-painted texture (gradients, hundreds of short strokes for fur, painted face, painted banana), with a small emissive map so colours stay warm in shade. The monkey improved clearly (fur, readable face), but the owner still calls it weak.

## 5. Evidence (all in the repo, branch `library-animals`)
- Flat zebu cow, rounds 1-3: `library/animals/cow_zebu/v1/evidence/rounds/`
- Flat elephant, rounds 1-3: `library/animals/elephant/v1/evidence/rounds/`
- Monkey flat rounds 1-3 and painted rounds 1-3: `library/animals/monkey_macaque/v1/evidence/rounds/` (files `round*` = flat, `painted_round*` = painted)
- The good reference, the bird: `library/animals/weaver_bird/v1/evidence/sheet_day.jpg`
- 2D alternative, drawn in a quick pass: `src/animals2d.py` (the outlined 2D monkey and elephant matched the cartoon style much better than any 3D attempt)

## 6. Known weaknesses of the process itself (honest list)
- **No reference images were seen by the builder.** The image-search tool shows images to the user but returns only captions to the model, so proportions come from the model's memory of anatomy. The three-round "compare with real references" step is therefore weaker than intended.
- **Quality judgement is one model looking at a contact sheet**, with no metric for "looks good" or "matches the cartoon style".
- **Rounds are short** (three edits per animal) and the builder tends to fix the last thing it noticed.
- **Technical checks pass while the animal still looks poor**: all five animals pass 14-15 technical checks.
- **Style mismatch:** the 3D animals have soft shading and no outline, the characters have thick ink outlines. There is no outline or toon shader in the 3D animals.
- **Movement is a single idle loop**, driven by sin(t): no walk, run, climb, jump or flight cycle for any animal except what the bird film does. Legs of cow/elephant/dog/goat are static by design.
- **Painted texture workflow is hand-tuned in code** (stroke counts and widths by trial); no texture authoring tool.
- Size limits on the cards were set by the builder from measurements, not from reality.

## 7. Questions for the reviewer
1. Is "painted canvas textures on smooth spheres" the right direction for animals that sit beside a flat outlined 2D character, or should animals be 2D cards (as the main character already is) and only props stay 3D?
2. If 3D stays: what is the cheapest way (free, code-only) to get the outlined cartoon look: inverted-hull outlines, a toon ramp material, or post-process edge detection, and what are the costs of each in a software-GL renderer?
3. How should reference comparison work when the builder cannot see reference photos? (For example: the user supplies 2-3 reference images into the repo; a script puts them next to the render; a second model reviews the pair.)
4. What should a "round" contain so that three rounds really converge: a fixed checklist (silhouette, proportions, markings, face, hands/feet, motion), a numeric silhouette comparison against a reference outline, or something else?
5. How to build walk/run cycles for four-legged animals in a small-code, deterministic way (procedural gait with IK vs hand-keyed poses), and how to check them (foot sliding, leg crossing)?
6. Which parts of this process would you automate, which should stay a human look, and what would you remove?

## 8. What a useful answer looks like
A ranked plan with: the recommended construction method per animal type, the exact checks to add, a round-by-round checklist, and the first three things to change. Please say where you disagree with the way quality is judged today.
