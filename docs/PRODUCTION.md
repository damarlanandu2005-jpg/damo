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

Engine status: `film3d` is proven end to end. `python2d` (src/engine.py) and `live3d` (src/live3d, w26 workflow) adapters only generate their documented commands; they were not run and they do not read the shot plan.

Guards in CI (`.github/workflows/shared-copy-check.yml`): no new copies of shared files, no media or files over 1 MB in git, compliance tracker consistent.
