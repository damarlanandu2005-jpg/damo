# Shot plan (schema 1)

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
