# Phase 5 review log: animals, tea stall, stickman actions

Reviewers are fresh general-purpose Claude agents (same model family as the builder: a documented limit). Each saw only the evidence images and the prompt. Records: `checks/records/asset/<id>.json`; approvals: `library/<cat>/<id>/approvals/vN.json`.

| Asset | What happened |
|---|---|
| weaver_bird v1 | Had owner approval but no 3-round record. Reviewed: all three rounds pass (sing and tail_bob subtle, MEDIUM). Record added, auto-approval written next to the owner's. |
| tea_stall | v1's only motion was steam, so the movement sheet was black and round 3 came back "uncertain". v2 (kettle_rattle, bunting_sway) was too small to see. First v3 draft (bunting_sway kept, wobble added) failed round 3: the bunting swing is invisible (HIGH). Final v3: kettle_rattle and stall_wobble, bunting dropped (not faked). All rounds pass. The third word on the sign is Urdu "chai" by design (assets3d/props.js). v2 stays on disk as a never-approved version. |
| stickman_person | The old record judged 7 of 44 actions. New tool `tools/checks/action_sheets.mjs` renders every action. v1 evidence (first sheets) was clipped by narrow cells (my sheet bug, not the rig); after widening, real defects remained: cheer hands at the cheeks, facepalm over the mouth, pickup leaving the frame. v2 fixed those; its review failed on umbrella (HIGH: reads as a hat). v3: canopy above the head with a pole, bigger phone, book, cup, bag handle. v3 passes with no HIGH; MEDIUM items kept in the record (black hands on a black body hide namaste, folded; thumbsup, beg, shy, pickup weak; umbrella pole crosses the face). |
| cat_painted v1 (new) | First review failed: unpainted white leg segments (a missing material argument: my bug), thin low tail, scared barely changed. Second: stubby pegs, run barely different from walk, stretch lost the front legs. Third: passes. MEDIUM issues remain (crude legs, tail looks like a tube, scared has no arched back, meow mouth is a dot). Gait thresholds are scaled to the cat's size on the card. |
| snake_painted v1 (new) | Slither, rear_up, hiss, strike pass. The coil action failed two independent reviews (body length not convincing) and was removed from the adapter instead of being approved. MEDIUM: rear_up has a stiff kink, slither barely travels. |

Production connection: `tools/engines/compat.mjs` now refuses a film3d plan that gives an animal or object an action its library card does not list (error names the card's list). Tested in `tools/engines/engines_test.mjs`.

Not built: other birds, dog, buffalo, goat, hen; snake coil; meow and hiss sounds (the library has 23 sounds, none of them cat or snake).
