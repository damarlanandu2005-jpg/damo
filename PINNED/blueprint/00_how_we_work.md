# How we work (shared by both channels)  [PINNED: change only when the owner agrees]

## Owner's firm wishes
- Original stories, characters and art. Reference videos show a *look* only. Never commit third-party files.
- No paid services or sign-ups without asking. No whoosh sounds on cuts. Mouths move only when a character is being quoted.
- The owner records the voice (ElevenLabs). The repo is PUBLIC: never commit voice recordings or third-party sound clips.
- Title and thumbnail never show the twist. Do not touch already-uploaded videos.
- Talk in plain words, answer first, say honestly what was checked and what was not.
- Work in the cloud session, not on the owner's computer.

## Two channels, one set of engines
- Channels: `mani` (Mani cast) and `stickman`. Same 2D character style, same 3D world style, same checks, mostly Indian settings, Telugu voice and meme sounds.
- At the start of every video the owner says "Mani" or "stickman". If not said, ask which one before building.
- Only these differ per channel (see `channels/<name>/channel.json`): logo, watermark text, title heading, end card, character set.
- Both characters use the SAME action names (walk, sit, eat, talk ...) so one scene works with either.

## Pipeline (3D live-film method, current)
1. Script (English + Telugu line for line) -> owner sends voice mp3.
2. Shot and camera plan (short, for the owner to approve when the story needs new places or characters). List what each scene reuses from `library/` and 2-3 small living details (fan, steam, passer-by).
3. Build from library objects (retrieved only if frozen, hash-matching and approved). New objects go through the 3 mandatory rounds and automatic evidence-based approval first (see 02_checks.md); the shot plan is validated by `tools/plan/validate_plan.mjs` in strict mode.
4. Check stills, rough preview, then ONE full render on GitHub (split render, 20 parts).
5. Sound: voice + meme sounds + music + effects by code; -14 LUFS. Never commit third-party clips.
6. Final film review (see 02_checks.md section 4: story, composition and pacing are judged on the finished film, separately from asset approval), send the video, update `videos/MANIFEST.csv` and `content/tracker.csv`.
Older engines (2D Python in `src/`, per-video 3D folders) are kept and still work; see 05_engines_map.md.

## Git rules
- `main` is the truth. One short branch per video, merged when finished.
- Text and small previews in git. Anything over about 1 MB goes to the private Kaggle dataset. Never commit a big file and delete it later (history keeps it).
- A path check should fail if files land outside the agreed folders (see 04_storage.md).
