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
