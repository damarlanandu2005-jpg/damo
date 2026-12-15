# Library proof (smallest phase) - results

Branch `library-proof`. Added files only; no film folder, engine, `station3d/*` or `characters/mani/rig.js` changed.

| Test | Result |
|---|---|
| Technical validation (3 lights + Alone/In Scene/Moving) | tea_stall 10/10, weaver_bird 48/48, mani_person 33/33 |
| Original `station3d/check.mjs tea_stall` sheet vs library day sheet | byte-identical (178748 bytes) |
| Direct vs library scene (3 shots x 3 times) | 9/9 PNG byte-identical |
| Scene-graph digests, action lists | equal (bird: 9 actions; Mani: 44) |
| Library scene imports no asset source | grep check passes |
| v2 creation / edit / freeze vs v1 | v1 manifest and hashes unchanged |
| Tamper, added file, draft, missing version, source drift | all detected/refused |

Visual quality: NOT approved for any asset (see card notes).

## Three separate states (v1.1)
| State | Meaning | Who/what sets it | Where it lives |
|---|---|---|---|
| **Technically validated** | The automatic checks passed (size, floating, lights, movement, deterministic render). Says nothing about looks. | `validate.mjs` | `card.json` > `validation.technical` |
| **Frozen** | The version is an immutable candidate: files read-only, `MANIFEST.sha256` written. Needs technical pass. Does NOT mean approved. | `cli.mjs freeze` | `MANIFEST.sha256` in the version folder |
| **Visually approved** | Accepted for production: either by a person (`cli.mjs approve`, owner approval) or automatically by the evidence gate (`tools/quality/auto_approve.mjs`, by `auto-gate:checks-1`) after three independent review rounds; see PINNED/blueprint/02_checks.md. | `cli.mjs approve <id> <ver> "<note>" "<name>"` | `library/<cat>/<id>/approvals/v<N>.json` (outside the frozen folder, bound to the manifest hash) |

Production retrieval (`retrieve(id,{version})`) requires all five: frozen, manifest identical, no source drift, technical pass, visual approval. If the frozen files ever differ, the approval stops counting. A new version always starts pending (no approval record, card says `pending_review`). Approval is per version and can be revoked (`cli.mjs revoke`).

Preview/test only: `retrieve(id,{version, previewUnapproved:true})` (glue: `makeGlue(specs,{previewUnapproved:true})`) waives ONLY the visual-approval condition; frozen, manifest, drift and technical pass are still enforced. It is never a default; only the proof scene (`equivalence.mjs`) uses it. None of the three real assets is approved; `library/index.json` shows `pending_review` for all.

Tests (temp copies): `approval_test.mjs` -> `library/proof/approval_gate.json`; `cli_approval_test.mjs` runs the real CLI (argument order `approve|revoke <id> <ver> "<note>" "<name>"`, missing/extra arguments rejected) -> `library/proof/cli_approval.json`.

## Limitations
- Bird floor tolerance is the original +-0.02 m (about 7% of a 0.2 m bird); toes sit about 1.5 cm below y=0.
- Bird has no walking gait; only perched/flying actions are checked.
- Mani is a camera-facing card (unlit): light presets change only the surroundings.
- Size expectations in cards were set by me from measurements; a person should confirm them.
- File-permission protection does not apply to root; the manifest check is the real guard.
- Wing detection in the bird probe depends on the rig's child layout.
- Validator is technical only; it cannot judge beauty.
