# Workflow in detail (learned building w17 and w18)

## Script rules (from the channel study + a pattern analysis, rewritten in our words)
- 45-57 s spoken (about 150-160 words at 2.9 words/s with the owner's voice), 12-18 sentences, average <= 12 words.
- First sentence = the whole strange act, <= 10 words. Describe the hero object, name it at the reveal.
- Scene narration, not talking heads: say what is happening; keep spoken character lines to 1-2 short ones.
- Emotion comes from a specific cost or love (e.g. the watch is his mother's last gift), not a coincidence. The mockers must laugh at something sacred without knowing it.
- Ending: a quiet reversal line that lands on a person, not on an object.
- Facts true; `# SOURCE NOTE:` line for factual formats. Gate: src/script_gate.py (WPS 2.9). YouTube demand check: src/yt_check.py via the script-check workflow (needs repo secret YOUTUBE_API_KEY).

## Audio
- Owner generates the voice in ElevenLabs (Brady J voice so far). Plain text and a v3 tagged text are both given; tags only work on v3.
- align_el.py forced-aligns with pocketsphinx; any word missing from the CMU dictionary needs a RESPELL entry in the story module (e.g. "amma": "mama"). CAP in the story module keeps dramatic pauses; GAP is the default tightened pause.
- Mix: music bpm ~66 gain -27, almost no sfx (soft tick, one bell). No whooshes.

## Picture plan then shots
- Fill content/PICTURE_PLAN_TEMPLATE.md first (see content/plans/w17_picture_plan.md).
- Shots are anchored to (line id, word index) of timeline.json so everything follows the voice; shots shorter than ~0.5 s feel jumpy.
- Kit: src/scenes6.py (veranda dawn/day/dusk, street, kitchen, office, watch shop, flashback room, macro table; props old_watch, old_watch_back, watch_flip, new_watch, watch_box, hand_holding, cloth, coin_jar, month_cards, envelope, baby, ghost_char, ripple, sparkle, time_tag, day_strip). Older kits: tkit5.py/scenes5.py (parachute style), rig.py/rig_t.py (characters).
- Characters are drawn at h*0.6 (CHAR). Spec list in rig.py and the SPECS.update block of each story. Use expressions "neutral", "grin", "cheer", "worry", "confused"; "sad" reads as angry with sweat, avoid. Arms: down, cross, hips, beg, watch, reach, cheer, raise_, shh, listen.
- Seated look: the rig has no sitting pose; use chair_front/chair_back from story_w17.py (armchair hides the legs). Characters' feet y about 1180-1215 on a veranda.
- Camera: scenes are 720 wide; keep camera x at 360 or you see black edges. ZSCALE damps zoom, so draw big props at large scale instead of zooming.
- In-story dialogue: act(..., talk=(t0, t1)) so the mouth moves only then. Memory scenes: sepia overlay; a translucent figure with S6.ghost_char.
- Quality: check the contact sheet for black edges, overlapping labels, props floating, sweaty faces.

## QC and delivery
- qc_gate.py: 9:16, fps, -14 LUFS, no silence/black/frozen frames. Length warning above 40 s is expected for 55 s stories.
- Ricks Clips skill's check_film.py is calibrated to 3D moving cameras; do not use its camera numbers on our 2D (cut rate is the only useful signal).
- Thumbnail: src/thumbnail.py (no spoilers). YouTube details file per video in content/youtube/.
- Learn loop: record views_48h, viewed %, avg % watched in content/tracker.csv.

## Open items
- YouTube API key lives as a secret in yt-auto; add YOUTUBE_API_KEY to damo secrets to enable the demand check.
- Telugu voice not yet tested. Pending scripts: w12-w16 (see tracker).

## Voice speed (checked 2 Dec 2026)
- ElevenLabs docs: the Speed slider (0.7-1.2) is NOT available on Eleven v3 (nor v4); it works on Flash v2/v2.5 and Multilingual v2. With v3 use TEMPO=1.06-1.10 when aligning (src/align_el.py) instead.
- Pace measured: reference Shorts about 2.85 words/s; w18 final about 2.74 (raw file 2.5).

## Telugu plan (not built yet)
- Eleven v3 lists Telugu (74 languages); a PVC English voice speaking Telugu is untested.
- Write the Telugu script as an adaptation (not literal), same shots. Needs: Telugu-capable caption font (not Poppins), a Telugu aligner (align_el.py is English pocketsphinx only; use ElevenLabs Scribe timestamps or a free multilingual forced aligner), and shots anchored by line + fraction instead of English word index.
- ElevenLabs automatic dubbing (90+ languages) is an option for a quick test but costs credits.

## Bilingual video (one picture, two audio tracks) - built for w19
- Picture has NO burned captions (story module defines caption() that draws nothing). Telugu viewers pick the Telugu audio track in the player; needs YouTube Multi-language audio (Studio > Settings > Upload defaults > Advanced settings).
- Scripts: content/scripts/<fmt>/wNN.txt (English) and content/scripts/telugu/wNN.te.txt (line N = English line N, same number of lines).
- Steps: (1) `STORY=story_wNN python3 align_el.py en.mp3 /tmp/wNNa`; (2) `python3 te_split.py <te.txt> te.mp3 regions.json` (splits the one-take Telugu file by pauses + akshara counts; check the per-line seconds it prints); (3) `python3 bilingual_fit.py /tmp/wNNa te.mp3 regions.json /tmp/wNNen /tmp/wNNte 1.12 0.30` (shared timeline: window = max(EN, TE/1.12); Telugu sped up only where needed, pitch kept); (4) `python3 mix_gen.py story_wNN /tmp/wNNen` and the same for /tmp/wNNte (copy timeline.json is done by the fit script); (5) render the video once with the EN dir; (6) Telugu track = /tmp/wNNte/mix_final.wav -> mp3 for upload.
- Write Telugu shorter than a literal translation; if a line needs more than x1.12 speed, rewrite it.
- No Telugu font on this machine yet, so Telugu thumbnails/captions are not possible here.

## Richer shots (ideas from the Ricks Clips craft rules, rewritten in our own words; no Ricks files here)
Plan gate, before any drawing:
- Every line names who does what and what comes of it. The first frame is the hook and must read with the sound off.
- 5-8 places and 2-3 light moods across the film. About a third to a half of the shots are "world" shots (characters tiny or absent) mixed with close-ups.
Build order: finish ONE hook shot first, look at it, then build the rest; show a rough whole-film pass early before polishing.
Per shot: render a still, list 5 specific details of the main object, fix, repeat. A shot is done when it looks right, not only when it runs.
Richness: big foreground props plus small objects in clusters (not lines); 3 details only this place and time would have, plus 1-2 small jokes; 2+ things moving in every shot (smoke, flags, birds, dust, leaves); 2+ visible light sources with glow at night/indoors; distance a little hazier than near; one loud accent colour per film; faces stay above the caption band.
Motion: characters are dead still on holds (blinks only); 1-2 smear frames for a fast move, never a long blur; effects land 0-3 frames BEFORE the word; one beat = one camera move; enter a move already moving and land it settled; hide a cut inside a big foreground pass.
Recipes: crowd or army = hold the crowd still and move the camera, with one fast mover through the foreground. Small object (coin, key, lever) = push in and glide back out inside the shot, no separate insert. Big reveal = low-to-high move with a push, subject fills two thirds of the height at the end. Impact = slow push toward it, contact just before the word, a small shake, then pull back on the aftermath.
Not for us: the 3D camera numbers (rolls, tracking %, long takes); our flat 2D wants a new picture every 2-3 s.


## Review gate (Gemini, last step before sending a video)
Setup: private repo, secret GEMINI_API_KEY, workflow .github/workflows/video-review.yml, script src/gemini_review.py (asks Gemini for JSON: score + issues with severity; picks the newest available flash model). Put the render in review/<id>_rN.mp4 and push; read review/<id>_rN.review.md after ~2 min (git pull). Pass mark 8 (env REVIEW_PASS), max 3 rounds. Verify each issue yourself before fixing.
