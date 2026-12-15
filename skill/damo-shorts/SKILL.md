---
name: damo-shorts
description: Write, gate, plan and build faceless 9:16 YouTube Shorts for the damo project (Mani cast or stickman, ElevenLabs voice). Covers scripts, the library-first 3D pipeline (asset retrieval, three mandatory validation rounds, automatic approval, shot plan, orchestrated GitHub render, failure repair) and the older 2D engine. Use for a new Short idea, script, shot plan, asset check or video build.
---

# damo Shorts workflow
Repo: damarlanandu2005-jpg/damo (clone, branch main). Original content only; no paid services or sign-ups without asking; no whoosh sounds; mouths move only in in-story dialogue; one voice with delivery changes; wide framing, small characters; rich scenes.

## 1. Pick a format (content/formats/*.md)
why_question, rule_world, twist_story, family_story (English/Telugu), comedy_cast, rule_horror. Check content/tracker.csv so nothing repeats; never touch scripts already uploaded.

## 2. Write the script (25-35 s, 65-90 words)
- First sentence = the whole strange act or question, max 10 words, no throat-clearing.
- Describe the hero object, name it only at the reveal.
- One rule with a number as a clock; escalate in steps; one mocker, one joke.
- One everyday comparison. Last line answers the hook and loops back to its words.
- Facts must be true: add a `# SOURCE NOTE:` line.
- Save as content/scripts/<format>/wNN_name.txt and add a tracker row.

## 3. Gate
`python3 src/script_gate.py <file>` must show no FAIL. Push: the `script-check` workflow adds the text gate plus `src/yt_check.py` (needs secret YOUTUBE_API_KEY in damo). GO/MAYBE = continue; CROWDED = change angle or format. It measures topic demand, not retention.

## 4. Picture plan
Fill content/PICTURE_PLAN_TEMPLATE.md: one row per thing the voice names (what we see, close vs scene and why, feeling, effect, pieces). New picture every 2-3 s, a living detail in every shot, check a rough preview before the full render.

## 5. Build: pick the engine
- **Library 3D pipeline (new films, preferred)**: sections 6-11 below. Branch `pipeline` until the owner merges it.
- **Older 2D engine (w01-w25 style)**: read CLAUDE.md and docs/12_workflow.md. Pipeline: ElevenLabs mp3 from the owner -> src/story_wNN.py (copy story_w18.py) -> align_el.py -> stills check -> mix_gen.py -> engine.py render -> `python3 src/qc_gate.py out.mp4` -> thumbnail.py + content/youtube/wNN.md -> tracker -> commit. After upload record views_48h, viewed_pct, avg_pct_watched and learn from them.
- Ask which channel (Mani or stickman) if the owner did not say. Stickman has no library rig yet.

## 6. Library first (never build what exists)
Look in `library/` (characters, animals, objects, ...; `node tools/library/cli.mjs index`) before building. Retrieval for production (`retrieve(id,{version})`) works only for versions that are frozen, hash-identical, technically validated AND approved. Never edit a frozen version: a change is a new version (`cli.mjs new-version`) that needs its own rounds. Generate the film's asset glue with `node tools/library/project_glue.mjs films/<name>/library_glue.js id@ver ...` (only approved assets get in; `--check` finds staleness).

## 7. Three mandatory validation rounds (every new asset, scene, shot and camera move)
Round 1 alone (several angles, day/night/warm), round 2 in scene (size, shadow, floor contact, nothing cut off), round 3 moving (consecutive frames, sliding, popping, detached parts; following-camera strips via `tools/quality/motion_strip.mjs`). All three, in order, no skipping. Technical checks first (`tools/library/validate.mjs`). Rounds are judged by a separate reviewer agent from the builder, in a fresh context, from evidence images only (`tools/checks/review_bundle.mjs prepare <id>` builds the bundle and prompt; `ingest <id> report.json` records the verdict in `checks/records/` through `tools/checks/tracker.mjs`). "Uncertain" counts as fail. 3 failed attempts on a round block it until a repair is recorded; a new version does not reset that. Reviewers are the same model family as the builder: say so, and treat approval as strong evidence, not proof.

## 8. Automatic approval
`node tools/quality/auto_approve.mjs <id> <ver> [--commit]` writes the library approval only if: asset retrievable, tracker complete and fresh for this exact manifest hash, reviewers differ from builders, no open HIGH issue. Any change to the asset revokes it automatically (hash mismatch). Legacy assets must be migrated the same way before they enter a new production; the only alternative is a written, dated, expiring owner exception (`tools/checks/exceptions.mjs`). Never invent an exception or a record.

## 9. Shot plan and scene integration
Write `films/<name>/plan.json` (schema in docs/SHOT_PLAN.md) and run `node tools/plan/validate_plan.mjs films/<name>/plan.json` (STRICT by default; never use `--lenient` in a pipeline). It checks assets approved, shot timing, off-floor, skating (move speed vs measured gait), body overlap, camera speed/distance, safe frame. Composition rules learned the hard way: all actors on or near one depth plane unless one is meant to be behind (a figure behind a big prop disappears); camera 6-7 m for two-shots, about 10 m for wide, 1.2-1.4 m high; keep actors inside the safe frame (bottom 22% is covered by the app); avoid empty floor; keep positions consistent from shot to shot; check preview frames (`render.mjs <project> frames t1,t2,... 1`) and `tools/quality/frame_gate.mjs` before the full render. The frame gate catches technical defects, not bad composition: look at the stills.

## 10. Pipeline orchestration
Create `projects/<name>.json` (strict config for the shared `render-project` workflow, `parts` 20) and `pipelines/<name>.json` (stages: plan, glue, preview, render, voice, align, mix, qc, record). Run `node tools/orchestrate/run.mjs pipelines/<name>.json` (`--list`, `--from`, `--only`). It writes `runs/<name>/<run-id>/run.json` per attempt. The render stage (`tools/orchestrate/gh_render.mjs`) dispatches the existing 20-part GitHub workflow on the current branch, so push first. Voice is the owner's ElevenLabs mp3 (`films/<name>/voice.mp3`, gitignored); `tools/audio/standin_voice.py` makes a labelled synthetic stand-in for TESTS only: never upload a film made with it. Audio: `tools/audio/align_words.py`, `tools/captions/captions_ass.py`, `tools/audio/final_mix.py` (code-made music, ducking, two-pass loudness); then `tools/qc/qc_gate.py`.

## 11. Failure handling and repair
A stage failure is recorded with its output. A missing input (for example no voice mp3, an unapproved asset) is a BLOCKER: stop and tell the owner what is needed, do not fake it. A render part failure is retried once (`gh run rerun --failed`); a film-check failure (flicker, frozen frames) is NOT retried blindly: look at the frames named, fix the cause (plan, asset version) and re-run. Slice runs skip the flicker check, so only a full run proves a film. Fix the failing part, then re-run from that stage (`--from`). Never merge to main without the owner's yes. Final film review (story, composition, pacing, Telugu wording) stays a human-judged step, separate from asset approval. Repo is PUBLIC: no voice recordings, mp4s, third-party files; commits end with the Co-Authored-By line (and Claude-Session when a URL is given).
