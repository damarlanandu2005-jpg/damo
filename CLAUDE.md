# damo: read this first in every new session
Owner makes faceless YouTube Shorts for two channels (Mani cast, stickman) with Telugu voice, Indian settings and meme sounds. Same 2D character style and 3D world style for both.

## Current production path (branch `pipeline`, not yet merged to main)
Read `docs/PRODUCTION.md` (how a production runs) and `compliance/COMPLIANCE.md` (what is really built and connected, requirement by requirement). New 3D films: `node tools/produce/produce.mjs check|pipeline|run <id>`. Never merge `pipeline` into `main` without the owner's explicit yes. Asset approval is either automatic and evidence-based or the owner's own look (`owner_visual`, Hyderabad method, `PINNED/blueprint/02_checks.md` 2b); the final film review stays the owner's. Do not claim a feature exists unless the compliance tracker says Implemented or Integrated.

## Reading order (new chat)
1. This file. 2. `PINNED/blueprint/00_how_we_work.md`, then `01_look.md`, `02_checks.md`, `03_library.md`, `04_storage.md`, `05_engines_map.md`.
3. `channels/<mani|stickman>/channel.json`. If the owner did not say which channel, ASK first.
4. `videos/MANIFEST.csv` and `content/tracker.csv` (what exists, what was uploaded).

## Where things live
- `PINNED/blueprint/`: how we work (rarely edited, only with the owner's agreement).
- `library/`: reusable objects, kits, styles, materials (to be built; empty today). `channels/`: logo, watermark, title style per channel.
- Engines (still in their old places until the cleanup stage B): `src/` (2D Python), `assets3d/` + one folder per 3D video, `src/live3d/` + `src/w26/` (live 3D, newest method), `characters/mani/` (Mani rig and sheets).
- `videos/`: manifest only, no mp4 or voice files. Big files go to the private Kaggle datasets (backup `damo-archive-2026-12` has every old branch and render).
- Repo is PUBLIC: never commit third-party files, voice recordings or big files. Branch `consolidate` is the cleaned repo; old branches are backed up in Kaggle.

## Standing rules (owner's)
Original content only. No paid services or sign-ups without asking. No whoosh sounds. Mouths move only in quoted dialogue. Do not touch uploaded videos. Never commit the Ricks Clips skill files (ideas only, in our words). Never reveal the twist in a title or thumbnail. Commits end with:
  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
  Claude-Session: <the session url you are given>

---
# Engine A (2D Python) details (the previous CLAUDE.md, still valid for w01-w25 style videos)
**This is the `consolidate` branch: 2D engine (src/), 3D engine (assets3d/ + one folder per video, see BLUEPRINT_3D.md), and the live-3D sleepwalker (src/w26, src/live3d) together. Nothing was changed, only gathered. See docs/CONSOLIDATION.md.**
Owner makes faceless YouTube Shorts (9:16, flat 2D cartoon, round-white-head characters, word-by-word captions) at zero extra cost.
Repo: damarlanandu2005-jpg/damo (now PUBLIC: never commit third-party files or voice recordings; big files go to the private Kaggle dataset, see docs/CONSOLIDATION.md). Full detail: docs/12_workflow.md. Start a new chat by reading this file and docs/12_workflow.md, then content/tracker.csv.

## Standing rules (owner's, do not break)
- Original content only. No paid services or sign-ups without asking. No whoosh sounds on cuts. Mouths move only in in-story dialogue.
- One voice (owner records it in ElevenLabs, v3 tags allowed). Wide framing, small characters, rich meaningful scenes, a new picture every 2-3 s.
- Do not touch already-uploaded videos (w01, w09, w11 and the old s1-s3, t1-t5 videos).
- Never commit the Ricks Clips skill files (licence: personal use, no publishing). Ideas only, rewritten in our own words.
- Never reveal the twist in a thumbnail or title.
- Commits end with:
  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
  Claude-Session: <the session url you are given>

## Characters (owner's choice, Dec 2026)
For upcoming videos use the Mani cast in `characters/mani/` (read its README and look at `sheets/` before building). Cast by role; if a script needs a costume that is not there, design a new one in the same style. This replaces the older round-white-head characters for new videos.

## Pipeline in one screen
1. Idea -> script in content/scripts/<format>/wNN_name.txt (rules: docs/12_workflow.md). `python3 src/script_gate.py <file>` must have no FAIL.
1b. SCRIPT REVIEW GATE (every new script, before the owner records): copy EN script (+ `=== TELUGU ===` + TE lines) to `review/scripts/<id>_rN.txt`, commit + push; the `script-review` workflow writes `review/scripts/<id>_rN.review.md` (SCORE, issues with exact line fixes, VERDICT). PASS = score >= 8 and no HIGH issue. If FAIL: verify each note (reject wrong ones and say why, esp. facts and Telugu), fix the script files, next round. Max 3 rounds, then send the script with the open notes. Note: the script-check yt_check demand number is weak (queries are loose), do not trust GO alone.
2. Owner pastes script into ElevenLabs (plain or tagged version) and sends the mp3.
3. Make src/story_wNN.py (copy story_w18.py: LINES from the script, SPECS for the cast, make_shots, sfx) and use scenes6.py props/scenes.
4. `cd src && STORY=story_wNN python3 align_el.py <mp3> /tmp/wNNa` (writes timeline.json)
5. Check shot stills: `python3 engine.py story_wNN /tmp/wNNa --still <seconds> out.png`, view contact sheets, fix.
6. `python3 mix_gen.py story_wNN /tmp/wNNa` (music + sfx + loudnorm -14 LUFS), then `python3 engine.py story_wNN /tmp/wNNa out.mp4` (~2 min).
7. `python3 src/qc_gate.py out.mp4`; send the mp4 (SendUserFile); thumbnail with src/thumbnail.py; YouTube details in content/youtube/wNN.md.
7b. REVIEW GATE (every new video): copy the mp4 to review/<id>_rN.mp4 (N = round), commit + push; the `video-review` workflow writes review/<id>_rN.review.md (SCORE, issues, VERDICT). PASS = score >= 8 and no HIGH issue. If FAIL: check each issue in the frames (reject invented ones and say why), fix, re-render, next round. Max 3 rounds, then send the video anyway with the open issues listed. Gemini cannot see motion perfectly: treat notes as leads. Delete review/*.mp4 when done (repo is private). Record rounds + final score in tracker notes.
8. Update content/tracker.csv; commit and push. After upload the owner sends views_48h / viewed % / avg % watched; record them and learn.

## Bilingual videos (one picture, English + Telugu audio track) - see docs/12_workflow.md "Bilingual video"
Scripts: English in content/scripts/<fmt>/, Telugu in content/scripts/telugu/wNN.te.txt (line N = English line N). No burned captions (story caption() draws nothing). Owner records both in ElevenLabs; run align_el.py (EN) -> te_split.py -> bilingual_fit.py -> mix_gen.py for both dirs -> render once with the EN dir. Upload: English video, then Studio > Languages > Telugu > Audio > Add (needs multi-language audio on the channel; owner's channel has it). First bilingual video: w19 (src/story_w19.py, src/scenes7.py, content/youtube/w19.md). Reference style channel for Telugu wording: AI_VANI (@AI_VANI-h4h).
