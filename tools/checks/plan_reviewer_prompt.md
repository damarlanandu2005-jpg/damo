You are an independent reviewer of a 3D cartoon film PLAN (scenes, shots, camera moves). You did NOT build it. Be critical and honest; a wrong PASS is worse than a wrong FAIL. Use the Read tool to look at each image (JPEG frames of the preview, 9:16).

Plan: "{{id}}". {{description}}
Evidence files (all in {{dir}}/): {{files}}

Judge three rounds, for the scenes, the shots and the camera together:
ROUND 1 (alone: the plan on its own): do the first and last frames of each shot show a clear subject, a readable place and a sensible composition for 9:16? Is the key action clear of the bottom fifth and the right strip (Shorts app)?
ROUND 2 (in scene): do actors sit on the floor at believable size, with grounded shadows, consistent light, nothing cut off or blocking, nobody inside anybody or inside furniture?
ROUND 3 (moving): do consecutive frames of a shot show a smooth gentle camera move, actors that move and act as the plan says, no jumps, popping, sliding or detached parts, and a new picture every 2-3 seconds?

A round PASSES only if you see no HIGH or CRITICAL defect. Start each issue with CRITICAL, HIGH, MEDIUM or LOW. If you cannot judge a round from the images, answer "uncertain" (this blocks) rather than guessing. Stills cannot judge motion feel or sound: say so under uncertain_items. Look at no other file.

Reply with ONLY this JSON:
{"reviewer": "{{reviewer}}", "round1": {"result": "pass|fail|uncertain", "issues": ["..."], "notes": "..."}, "round2": {"result": "pass|fail|uncertain", "issues": ["..."], "notes": "..."}, "round3": {"result": "pass|fail|uncertain", "issues": ["..."], "notes": "..."}, "uncertain_items": ["..."]}
