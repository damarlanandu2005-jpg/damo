# Production system (branch `pipeline`)

One production = one file `productions/<id>.json`. The central tool `tools/produce/produce.mjs` reads it, the channel config, the story and the shot plan, resolves assets library-first, picks an engine adapter, writes `pipelines/<id>.json` and runs it through the stage runner `tools/orchestrate/run.mjs`. No engine was replaced.

```
productions/<id>.json ─┐
channels/<ch>/channel.json ─┤  produce.mjs check   (no render, no voice needed)
films/<id>/story.json ─┤  produce.mjs pipeline (writes pipelines/<id>.json)
films/<id>/plan.json ─┘  produce.mjs run      (runs the stages; stops at a BLOCKER)
                                │
        engine adapter (tools/engines/adapters.mjs): film3d | python2d | live3d
                                │
 story > plan > assets > glue > preview > render(20 parts, GitHub) > voice* > align > mix > qc > record + delivery
                                                    * owner's recording; a missing mp3 is a BLOCKER
```

| Piece | Tool |
|---|---|
| Story, scripts EN/TE line for line, speakers, quoted-dialogue flags | `tools/story/compile_story.mjs`, `tools/story/line_times.mjs` |
| Shot plan (schema 2) | `docs/shot_plan.schema.json`, `docs/SHOT_PLAN.md`, `tools/plan/validate_plan.mjs` |
| Assets (library first, 3 rounds, auto approval) | `library/`, `tools/checks/*`, `tools/quality/auto_approve.mjs` |
| Scene / shot / camera 3 rounds | `tools/checks/review_plan.mjs` |
| Shared look | `library/styles/damo_look.json` |
| Render | `tools/orchestrate/gh_render.mjs` (existing 20-part workflow) |
| Audio | `tools/audio/*`, `tools/captions/captions_ass.py`, `tools/qc/qc_gate.py` |
| Failures | `tools/repair/classify.mjs` -> `repairs/<project>.json` |
| Delivery | `tools/orchestrate/record.mjs`, `tools/produce/deliver.mjs` -> `deliveries/<id>.json` |
| Compliance | `compliance/COMPLIANCE.md` (`node tools/compliance/check.mjs`) |

Engine status (what was actually run):
- `film3d`: proven end to end earlier (stone_road). Rooms from the library (`kitchen_demo`) were checked by validator and two rendered stills only.
- `python2d`: the story compiles to a plan, `src/story_plan.py` lets engine A draw from the plan; tested on stills (`bash tools/engines/engine2d_test.sh`: 3 shot starts, non-blank, different). Not rendered as a film through the pipeline.
- `live3d`: the film describes itself as a plan, inputs come from the story (`live3d_plan.mjs`, `live3d_inputs.mjs`); tested headless (`bash tools/engines/live3d_test.sh`: 16 shots, furniture check runs, 3 known collisions of the old film). The 20-part w26 workflow is the render step, not run in this work.
- `video3d` (older per-video 3D folders): joins the shared path (story, plan check, GitHub render, mix, qc, record). Not run.

Other pieces added in the later phases:
| Piece | Tool |
|---|---|
| Environments, furniture, kits, materials | `library/kits`, `library/objects`, `library/materials`; richness rules `tools/plan/environment_rules.mjs` |
| Sounds (23 original, code-made) and the mixer | `tools/audio/sounds.py`, `tools/audio/mix_plan.py` (meme -8 dB, effect -10 dB, music -19 dB with ducking, -14 LUFS, second language track) |
| Channel branding (logo, title pill, watermark, end card) | `tools/brand/brand.mjs` (owner-input fields that are TBD are skipped and reported) |
| Delivery to the private Kaggle dataset | `tools/delivery/*`, `.github/workflows/kaggle-upload.yml`, see `docs/DELIVERY.md` (never executed: owner key pair, secret and approval are missing) |
| Species actions | each animal card lists its actions; `tools/engines/compat.mjs` refuses an action the card does not list |
| All 44 actions in review | `tools/checks/action_sheets.mjs` |


Guards in CI (`.github/workflows/shared-copy-check.yml`, not yet run on GitHub): no new copies of shared files, no media or files over 1 MB in git, no new top-level folder, uploaded videos untouched, compliance tracker consistent, node unit tests.

## Asset workflow: the Hyderabad method (owner decision, 2026-12-17)
The Hyderabad station film is the quality reference. New 3D worlds are built the same way, and the owner's own look is the approval:
1. The AI decides from the story which assets and environment parts are needed (no fixed list). Story-critical and foreground things get detail; distant and minor things stay simple.
2. Build each asset on its own and check it in three steps, the same three as before: **alone** (three-view sheet, day/night/warm), **in the scene** (beside a character, scale, light, shadow, ground contact), **moving** (consecutive frames, clipping, sliding, detached parts).
3. Run the deterministic checks first, they cost no AI tokens: `node tools/library/validate.mjs` (technical), plus the Hyderabad scans (camera clearance, too-close-to-lens, coplanar surfaces, flicker). Only then show the sheets to the owner.
4. The owner looks and decides. Approval is recorded with `node tools/library/cli.mjs owner-approve <id> <ver> "<note>" "<owner name>"`. It is bound to the frozen manifest hash: any change to the asset voids it and the asset goes back to step 2.
5. Approved assets are reused (`node tools/efficiency/review_needed.mjs` lists REUSE / REVIEW): an unchanged approved asset is never checked or shown again.
6. Assemble the world from approved assets, add life, sound and camera tours, inspect the whole world (placement, light, clipping, flicker, continuity), then ONE final render on GitHub (20 parts) after the checks pass. Use lightweight stills while building and correcting.
The independent AI-reviewer path (`tools/checks/review_bundle.mjs`, `tools/quality/auto_approve.mjs`) still exists and still works; it is optional. An agent can never give an owner approval (CK-22). Final film review stays the owner's.

### One engine for 3D films (Hyderabad method, in the pipeline)
- **A film is a folder** with its own world, life (animation as a function of time), camera path, captions and a small entry file; it imports reusable assets from `assets3d/`. `station3d/` (Hyderabad) is the working example and the template: copy its structure, not its objects.
- **Render:** `projects/<film>.json` + the shared 20-part renderer (`tools/render3d/render.mjs`, `render-project.yml`). Hyderabad runs through it with `station3d/entry_shared.js` (a wrapper; the film files are unchanged) and gives a byte-identical frame to its own `render.mjs`.
- **Assets:** reusable code assets in `assets3d/` are approved by the owner's look, recorded in `assets3d/APPROVED.json`, bound to the file and everything it imports. `node tools/assets3d/approvals.mjs check <film>` lists NEW and CHANGED assets (the only ones to look at); `approve` records your decision. The 21 Hyderabad assets are registered as approved (owner statement, 2026-12-17).
- **Pipeline stage:** the `video3d` adapter runs this `assets` check before the render and stops with a plain message if an asset is new or changed.
- **Not yet true:** the near-lens, clearance and flicker scans are still inside `station3d/film.js`, so a new film copies them with the template; they are not yet a shared module. No new film has been built through this path yet.
