# Shot plan (schema 1 and 2; JSON schema in docs/shot_plan.schema.json)

One JSON file per film (`<project>/plan.json`). It is read by the film page (`main.js`), the validator and the orchestrator.

```
{ "schema": 1, "id": "name", "fps": 24, "size": [1080, 1920],
  "assets": [ {"as": "cow", "id": "cow_painted", "version": 1} ],        // only approved library versions
  "world":  { "sky": "#hex", "floor": "#hex", "light": "day|night|warm" },
  "shots":  [ { "id": "s1", "start": 0, "end": 3,                        // shots follow each other exactly, total <= 60 s
      "camera": { "from": {"pos": [x,y,z], "look": [x,y,z]}, "to": {"pos": [...], "look": [...]} },   // eased move, always moving
      "actors": [ { "as": "cow", "pos": [x,0,z], "yaw": 0, "move": {"to": [x,0,z]},
                    "actions": [ {"at": 0, "name": "walk"} ] } ] } ] }
```
Check: `node tools/plan/validate_plan.mjs <plan.json> [--require-tracker]`. Tests: `node tools/plan/validate_plan_test.mjs`.
Errors (stop the film): asset not retrievable for production, gaps or overlaps between shots, over 60 s, unknown actor, off the floor, feet would skate (move speed vs the measured gait speed in the asset's evidence), bodies overlap on the path, camera too fast / too close / at the floor, action outside its shot.
Warnings (a person looks): asset has no complete 3-round record, static camera, shot shorter than 1 s or longer than 6 s, actor outside the safe frame (bottom fifth and right strip stay clear), action name not in the card list (checked again at render time).

## Schema 2 additions (all optional except `scenes` when schema is 2)
`"story"` path to the story file; `"scenes": [{id, place, shots:[shot ids]}]` (every shot in exactly one scene); `"validation": {scene_records, shot_records, camera_records}` (true = a complete fresh 3-round record is required, see tools/checks/review_plan.mjs); per shot `"transition": {type: cut|travel|fade, reason, dur}` (fade only with reason time_jump), `"voice": [{line, speaker, dialogue, at}]` (the line must be in the story, spoken by that speaker, and must START inside the shot once the voice is aligned: tools/story/line_times.mjs), `"sound": [{name, at}]` (no whoosh). `talk` actions are an error unless that actor has a quoted-dialogue line in the shot. Unknown keys are rejected by the schema check.

## Later additions
Scenes: `"environment": "<kit id>"` (library kit such as kitchen_room), `"details": [names from the kit catalog]` and `"jokes": [text]`. Rules (`tools/plan/environment_rules.mjs`, errors for film3d plans, warnings for engine-authored plans): actors and camera inside the kit bounds and outside its walls, no overlap with furniture, 3+ local details in a scene, 2+ moving things in every shot, 1-2 jokes per scene.
Sound cue: `{name, at, db?}`; `name` must exist in `library/sounds` (23 original sounds) and may never be a whoosh; `db` overrides the mixer's default level.
Actions of animals and objects are checked against the asset card's own action list (people use the shared 44 names).
