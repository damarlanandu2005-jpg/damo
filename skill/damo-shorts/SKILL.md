---
name: damo-shorts
description: Write, gate and plan faceless 9:16 YouTube Shorts for the damo project (round-white-head 2D cartoon, ElevenLabs voice, skia pipeline). Use when the user asks for a new Short idea, script, rewrite, picture plan or a script check.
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

## 5. Build and QC (full steps: CLAUDE.md and docs/12_workflow.md)
Read CLAUDE.md first. Pipeline: ElevenLabs mp3 from the owner -> src/story_wNN.py (copy story_w18.py) -> align_el.py -> stills check -> mix_gen.py -> engine.py render -> qc_gate.py -> thumbnail.py + content/youtube/wNN.md -> tracker -> commit.
`engine.py story_module audio_dir out.mp4`, then `python3 src/qc_gate.py out.mp4` (9:16, -14 LUFS, silence, black/frozen frames). Update tracker status; after upload record views_48h, viewed_pct, avg_pct_watched and learn from them.
