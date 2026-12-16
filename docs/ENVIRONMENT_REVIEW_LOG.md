# Environment and furniture library: review log (Phase 2)

First round of independent review (fresh reviewer per asset, 3 rounds each, same-family Claude agents). Findings are kept here because the rejected attempts were rebuilt before any commit.

| asset | R1 | R2 | R3 | outcome |
|---|---|---|---|---|
| fridge_old v1 | pass | pass | pass | kept, ingested |
| cupboard_wood v1 | pass | pass | pass | kept, ingested |
| chair_wood | pass | pass | uncertain (static, no motion sheet) | rebuilt with a real `pull_out` action |
| dining_table | pass | pass | uncertain (static) | rebuilt with a real `rattle` action |
| bed_cot | pass | pass | uncertain (static) | rebuilt with a real `bounce` action |
| stove_gas | FAIL (reads as a box, no oven door, grey back, tiny knobs) | pass | pass | rebuilt: oven door and handle, grate, knob rings, pot with handle and lid |
| lamp_hanging | FAIL (cone on a stick) | FAIL (hangs in air, no shadow) | FAIL | replaced by `lantern_kerosene` (stands on a surface, glass, flame, flicker) |
| kitchen_room, bedroom_room | pass | uncertain (man not visible beside the room) | uncertain (ambient motion too small to see) | rebuilt: larger ambient motion, a `door_open` action, scene framing for large kits |
| damo_painted (materials) | uncertain (swatches too small) | fail (no grounding) | uncertain (nothing moves) | rebuilt as one large material board with a turntable movement |

Honest limits: reviewers are same-family agents; contact sheets are small, so fine detail cannot be judged by them.
