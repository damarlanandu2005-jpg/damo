# Checks  [PINNED]
(Changed with the owner's agreement, 2026-12-16: asset approval is automatic and evidence-based. Final film review stays a separate, human-judged step.)

## 1. Asset approval: three mandatory rounds, for every character, object, creature, world piece, scene, shot and camera move that enters a new production
1. **Alone**: on its own sheet from several angles and under day, night and warm light. Does a stranger know what it is? Does it react to light the way its card says?
2. **In the scene**: next to a character, near and far, low eye level, close detail. Size, light, shadow, feet or base touching the ground (no floating, no pale ring, no sinking), nothing blocking or cut off.
3. **Moving**: consecutive frames of each action, with a following camera for travelling actions. Jumps, clipping, sliding, detached parts, wrong direction, physics (things fall, doors swing, cloth sways like real life). Creatures: the gait or flap cycle is checked.
All three rounds are mandatory and run in order. A round never passes early on the strength of another. At most 3 failed attempts per round, then the round is BLOCKED until a repair is recorded; a new version of the asset does not reset that limit (after 3 revisions the owner decides).

## 2. How approval is decided (no person is needed, but nothing is waved through)
- **Objective checks first**: `tools/library/validate.mjs` (builds and renders without errors, size range, floor contact, movement changes the picture, gait checks for walkers, no leg crossing, no skating, cycle closes). A technical fail stops everything.
- **Independent reviewer context**: each round is judged by a reviewer that did not build the asset, working from the evidence images only, in a fresh context that has not seen earlier verdicts. The reviewer must be a different identity from the builder; the tracker refuses a pass where they are the same.
- **Evidence-backed records**: every verdict is stored in `checks/records/` with the evidence files and their sha256, the issues (CRITICAL / HIGH / MEDIUM / LOW) and the reviewer name. A pass cannot carry a HIGH or CRITICAL issue.
- **Hash binding**: records and the library approval are bound to the asset's frozen `MANIFEST.sha256`. A frozen version is never edited; a change is a new version that needs its own three rounds.
- **Automatic revocation**: if the asset's files change, the hash no longer matches, the records go STALE and the approval stops counting, so retrieval for production fails.
- **Safe blocking**: a failed round, an "uncertain" verdict, a missing evidence file, a stale record, an open HIGH issue or a missing record all BLOCK. Missing records are never treated as approved.
- `tools/quality/auto_approve.mjs` writes the library approval (by `auto-gate:checks-1`) only when all of the above hold. The owner can still revoke any approval (`tools/library/cli.mjs revoke`).
- Production plans check this strictly (`tools/plan/validate_plan.mjs`, strict by default). The only way around a missing record is a written, dated, expiring exception approved by the owner (`checks/exceptions.json`, see docs/QUALITY_GATE.md). Legacy assets are brought in with `tools/checks/review_bundle.mjs`; only assets entering new production need it.

## 2b. Owner-visual approval (owner decision, 2026-12-17, chat)
The owner may approve an asset by looking at its three-view sheet, the in-scene check and the moving frames (the Hyderabad method) instead of independent AI reviewer rounds. It is recorded as a person's approval with basis `owner_visual` (`node tools/library/cli.mjs owner-approve ...`), is bound to the manifest hash like every other approval, and needs no `checks/records` file. The sections above describe the AI-reviewer path, which stays available but is not required. An agent or tool can never give an owner-visual approval. Objective checks (section 2, first bullet) still run first.

## 3. What this approval is NOT (limits, stated plainly)
- The reviewers are separate Claude agents of the same model family. They are NOT independent model providers, so they can share blind spots. Treat approval as strong evidence, not proof.
- Reviewers judge sampled still frames. Smooth motion, timing and sound are not proven by them.
- Asset approval says the asset is sound. It does NOT say a film is good.

## 4. Final film review (separate from asset approval, still needs appropriate judgement)
Storytelling, composition, pacing, humour, Telugu wording and whether the picture matches the script are reviewed on the finished film. Watch the moving film at full size; stills cannot judge motion or sound. Ask the owner to name seconds that look wrong. Scene, shot and camera plans also get the three rounds (plan validator plus a look at stills) before the full render.
Every full render:
- Furniture check: nobody walks through a table, chair or wall (code check, `src/live3d/shoot.mjs --check` for the live engine; the plan validator's body-overlap check for library films).
- Flicker check: `assets3d/flicker_check.py film.mp4 --seen <folder>/flicker_seen.txt` must end in PASS; `node scan.mjs` must print `pairs 0` where it exists. Slice runs skip it, so only a full run proves it.
- `python3 src/qc_gate.py out.mp4` or `tools/qc/qc_gate.py` (9:16, loudness, silence, black and frozen frames).

## 5. Reused library items
A reused, approved item still gets one check in the new scene: does it fit this script? If yes, pass. If not, save it as a new variant (never change the old one) and give it the three rounds.

## 6. Creatures (animals, birds, insects)
Real 3D bodies, not flat cards. Each has a short action list (bird: perch, hop, flap, fly, peck, sleep, tilt head; cat: sit, walk, jump, lick, sleep; snake: slide, climb, coil, raise head). Expression comes from eyes, blinking, ears, tail, beak, head tilt and posture. Round 3 must check the gait or flap cycle.

## 7. External model review (Gemini, only if the key works)
Copy the mp4 to `review/<id>_rN.mp4`, push, read `review/<id>_rN.review.md`, pass = score >= 8 and no HIGH issue, max 3 rounds. Verify every note in the frames yourself. Delete the mp4 afterwards. Never put third-party sound in the review copy.
