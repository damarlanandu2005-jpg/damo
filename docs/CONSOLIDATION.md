# Consolidation (Dec 2026)
Branch `consolidate` = files only added, no engine changed.
- Base: `main` (2D pipeline `src/`, `content/`, `docs/`, `characters/mani`).
- From `nandutalks`: `assets3d/` and every 3D video folder, `BLUEPRINT_3D.md`, render workflows, `puppet2d/`, `haircut/`, `nandutalks/` (637 files).
- From `w26-sleepwalker`: `src/w26`, `src/live3d`, w26 workflows, w26 script/review/notes (the voice mp3 was left out: public repo).
- From `claude/weaver3d`: `weaver3d/` (self-contained, older character code) + its workflow.
- Tracker: main + scale3d row + w26 row.
Backup of every branch and 102 old render videos: private Kaggle dataset `damo-archive-2026-12` (git bundle `damo_all_branches.bundle`).
Storage rule: text and small previews in git; anything over about 1 MB goes to Kaggle. Never commit a big file and delete it later (history keeps it).
Not yet done: marking unused files, merging blueprints, shared copies of audio.py / stick.js / render.mjs, sample re-render test of each engine.

## Cleanup done on branch consolidate (2026-12-12)
Removed (all backed up in the Kaggle bundle): `epic3d/` (Rama and horse test, different theme) and its workflow; generated files (`bundle.js`, `page.html`, `__pycache__`, `src/live3d/out/sets.json`); 194 rendered frames in `rent3d/fr/`; about 55 scratch files in `vehicles3d/` (lab, scan, old stick copies, test views).
Added: `PINNED/blueprint/` (merged blueprint), `channels/`, `library/` skeleton, `videos/MANIFEST.csv`.
Next (stage B, needs re-render tests): one shared `audio.py` / `stick.js` / `render.mjs`, move engines under `PINNED/engine/`, harvest objects into `library/`, remove or archive per-video folders you no longer need, one render workflow instead of 20.
