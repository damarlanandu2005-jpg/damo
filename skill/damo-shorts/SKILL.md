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

## 5. Build: pick the engine and start a production
- **Library 3D pipeline (new films, preferred)**: one production file drives everything: `node tools/produce/produce.mjs check|pipeline|run <id>` (details in docs/PRODUCTION.md). Branch `pipeline` until the owner merges it.
- **Older engines** (2D Python w01-w25, per-video 3D folders, live 3D w26): kept; the production file can name them (`engine`: python2d, live3d) both now read or describe the shot plan and are tested on stills and unit tests, but no film has been rendered through them in the pipeline (see docs/PRODUCTION.md for the exact status).
- Ask which channel (Mani or stickman) if the owner did not say. Channel config: `channels/<name>/channel.json`. Mani = `mani_person`, stickman = `stickman_person`; both have the same 44 action names, so a scene works with either by swapping the cast. Stickman logo, watermark and end card are owner inputs (never invent them).
- Production flow the tools run, in order: story (EN + TE line for line, speakers, quoted dialogue flags: `tools/story/compile_story.mjs`) > shot plan check > asset gates > project glue > preview + frame gate > 20-part GitHub render > voice (owner's mp3; missing = BLOCKER) > align + line timing vs shots > mix + captions > qc > record + delivery record.

## 6. Library first (never build what exists)
Look in `library/` (characters, animals, objects, ...; `node tools/library/cli.mjs index`) before building. Retrieval for production (`retrieve(id,{version})`) works only for versions that are frozen, hash-identical, technically validated AND approved. Never edit a frozen version: a change is a new version (`cli.mjs new-version`) that needs its own rounds. Generate the film's asset glue with `node tools/library/project_glue.mjs films/<name>/library_glue.js id@ver ...` (only approved assets get in; `--check` finds staleness).

## 7. Three mandatory validation rounds (every new asset, scene, shot and camera move)
Round 1 alone (several angles, day/night/warm), round 2 in scene (size, shadow, floor contact, nothing cut off), round 3 moving (consecutive frames, sliding, popping, detached parts; following-camera strips via `tools/quality/motion_strip.mjs`). All three, in order, no skipping. Technical checks first (`tools/library/validate.mjs`). Rounds are judged by a separate reviewer agent from the builder, in a fresh context, from evidence images only (`tools/checks/review_bundle.mjs prepare <id>` builds the bundle and prompt; `ingest <id> report.json` records the verdict in `checks/records/` through `tools/checks/tracker.mjs`). "Uncertain" counts as fail. 3 failed attempts on a round block it until a repair is recorded; a new version does not reset that. Reviewers are the same model family as the builder: say so, and treat approval as strong evidence, not proof.

## 8. Automatic approval
`node tools/quality/auto_approve.mjs <id> <ver> [--commit]` writes the library approval only if: asset retrievable, tracker complete and fresh for this exact manifest hash, reviewers differ from builders, no open HIGH issue. Any change to the asset revokes it automatically (hash mismatch). Legacy assets must be migrated the same way before they enter a new production; the only alternative is a written, dated, expiring owner exception (`tools/checks/exceptions.mjs`). Never invent an exception or a record.

## 9. Story, shot plan and scene integration
- Story: write ONE `films/<name>/story.json` (id, title, cast {name: library id}, twist words, lines [{id, speaker, dialogue, en, te}]). `node tools/story/compile_story.mjs films/<name>/story.json --gate` writes `script_en.txt` / `script_te.txt` (line N = line N), checks speakers, dialogue flags and that the title never contains a twist word, then runs `src/script_gate.py`.
- Plan: `films/<name>/plan.json`, schema 2 (`docs/SHOT_PLAN.md`, `docs/shot_plan.schema.json`): scenes, shots, camera from/to, actors with actions, per-shot `voice` (line + speaker), `sound`, `transition`, and `validation` flags for scene/shot/camera records. `node tools/plan/validate_plan.mjs films/<name>/plan.json` is STRICT by default (never `--lenient` in a pipeline). It checks the JSON schema, approved assets, shot timing, scenes cover all shots, fades only for time jumps, no whoosh names, `talk` only with a quoted-dialogue line by that actor, skating (speed vs measured gait), body overlap, camera speed and height, safe frame.
- Composition lessons: all actors near one depth plane unless one is meant to be behind; camera 6-7 m for two-shots, about 10 m wide, 1.2-1.4 m high; keep actors inside the safe frame; avoid empty floor; consistent positions shot to shot; look at the preview stills (`tools/quality/frame_gate.mjs` catches technical defects, not bad composition).
- Scene/shot/camera three rounds: `node tools/checks/review_plan.mjs prepare <plan> film3d/test`, a fresh reviewer agent reads the bundle, then `ingest <plan> <report.json> --bundle <dir>`. Set `validation.scene_records/shot_records/camera_records` to true in the plan to make the validator require them. Changing the plan makes the records stale. This tooling is tested with synthetic images only; it has not been used on a real film yet.
- Shared look (light, shadow, fog, lens) lives in `library/styles/damo_look.json`; the film page and the validator both read it.

## 10. Production orchestration
- One file per production: `productions/<id>.json` {id, channel, engine, story, plan, render_project, voice, lang, bilingual, branch, ...}. `node tools/produce/produce.mjs check <id>` (no render, no voice needed) reads the channel config, compiles the story, resolves every plan asset library-first (`ready` / `needs_approval` / `needs_creation`), checks the channel's character rule, validates the plan and the engine adapter. `pipeline <id>` writes `pipelines/<id>.json`; `run <id> [--from s] [--only s]` runs it through `tools/orchestrate/run.mjs`.
- Engines: `film3d` (shared film page + library + 20-part GitHub render, proven end to end), `python2d` (plan-driven, tested on stills) and `live3d` (describes itself as a plan, tested headless); neither has rendered a film through the pipeline yet. See `tools/engines/adapters.mjs`.
- The render stage (`tools/orchestrate/gh_render.mjs`) dispatches the existing 20-part workflow on the current branch, so push first. The voice is the owner's ElevenLabs mp3 (`films/<name>/voice.mp3`, never committed); a missing file is a BLOCKER. `tools/audio/standin_voice.py` makes a labelled synthetic stand-in for TESTS only: never upload a film made with it.
- Audio: sounds `tools/audio/sounds.py` (23 original), mixer `tools/audio/mix_plan.py` (meme -8 dB, effect -10 dB, music -19 dB with ducking, second language track), branding `tools/brand/brand.mjs`. Older pieces: `tools/audio/align_words.py`, `tools/story/line_times.mjs` (each line must start inside its shot), `tools/captions/captions_ass.py`, `tools/audio/final_mix.py` (voice + captions, two-pass loudness -14 LUFS). NOT built: meme sounds, music, effects and ducking, logo/watermark overlay, a second audio track.
- Finish: `tools/orchestrate/record.mjs` (MANIFEST + tracker rows) and `tools/produce/deliver.mjs` (`deliveries/<id>.json`: final hash, assets with manifest hashes, plan/story hashes, open repairs, open owner inputs, `upload_ready`). Big files go to the private Kaggle dataset; the orchestrator has no Kaggle upload stage yet.

## 11. Failure handling and repair
- Every failed stage is classified by `tools/repair/classify.mjs` (asset, scene, camera, animation, audio, renderer, script, owner_input, unknown) and written to `repairs/<project>.json` with the exact issue lines, evidence paths and the next action; a later passing full run marks it resolved and keeps the history.
- A missing input (no voice mp3, an unapproved asset) is a BLOCKER: stop and tell the owner, do not fake it. A render part failure is retried once; a film-check failure (flicker, frozen frames) is NOT retried blindly: look at the frames, fix the cause (plan or a NEW asset version, never edit an approved one) and re-run with `--from`. Retry limits: 3 failed attempts per round, then blocked until a repair is recorded; after 3 revisions the owner decides.
- Slice runs skip the flicker check, so only a full run proves a film. Final film review (story, composition, pacing, Telugu wording) is human-judged and separate from asset approval. Never merge to main without the owner's yes. The repo is PUBLIC: no voice recordings, mp4s or third-party files (`tools/ci/check_storage.mjs` guards it); commits end with the Co-Authored-By line (and Claude-Session when a URL is given).

## 12. Status honesty
`compliance/COMPLIANCE.md` lists every blueprint requirement with its real status (`node tools/compliance/check.mjs`). Do not say a feature exists when it is Missing or In progress there. Known gaps (see the tracker for the full list): no film has been rendered through the python2d or live3d pipeline; the Kaggle upload stage never ran (needs the owner's public key, a secret and a per-upload approval); stickman logo, watermark and end card, and the Mani end card are owner inputs; per-place light and metal/glass shine are not built; only 5 animal species (cow, elephant, monkey, cat, snake, weaver bird) and one more kinds of objects exist; reviewers are same-family Claude agents (Gemini has no credits); Telugu font and Telugu script review are not available on the runner.
