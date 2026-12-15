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

## Limitations
- Bird floor tolerance is the original +-0.02 m (about 7% of a 0.2 m bird); toes sit about 1.5 cm below y=0.
- Bird has no walking gait; only perched/flying actions are checked.
- Mani is a camera-facing card (unlit): light presets change only the surroundings.
- Size expectations in cards were set by me from measurements; a person should confirm them.
- File-permission protection does not apply to root; the manifest check is the real guard.
- Wing detection in the bird probe depends on the rig's child layout.
- Validator is technical only; it cannot judge beauty.
